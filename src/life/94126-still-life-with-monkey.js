// Jean-Baptiste Oudry, Still Life with Monkey, Fruits, and Flowers (1724), Gallery 234 (east). The word: snatch.
//
// Louis XV gave him commission after commission, the museum says, for his animals and his still lifes, and here he puts
// the two together: "a monkey ... snatches a few grapes". On a stone ledge in a garden, before a sky going pink, a
// silver jardinière is heaped with red and white grapes, plums, peaches and a split pomegranate under vine leaves; a
// melon lies cut open beside it, peaches have rolled loose on the ground in front, and one lies halved, its stone
// showing. Above, an olive-brown monkey with a black face in a white ruff has come along the ledge behind it all,
// haunches high and tail up in an S; he crouches at the edge with his head low over the lip and his eyes on us, and
// one long arm goes down over the edge into the white grapes. That instant is the picture, and the word is the
// museum's own: snatch. It is a plain word for a dining room, which is where, it says, pictures like this one hung.
//
// Look at it and his brown ground comes out over the floor under the picture, and a rough stone ledge, the silver
// basket with its heap, the melon and the peaches gather up out of it, flake by flake, the shadows under them last.
// At the right end of the ledge a monkey gathers out of flakes of fur, all of him at once, and walks along the stone at
// a monkey's walk (feet put down one after another and kept where they are put), glances out at us once on the way,
// and comes to the place he was painted: turned a little to the front, the haunches high, his head low at the edge.
// He looks out at us; down at the grapes; at us again. He gathers himself, and the near hand goes down over the lip
// in one quick arc into the white grapes, closes on a bunch (the leaves rustle, the stalk snaps, three grapes drop and
// bounce away on the ground) and comes up with it. He sits back on his haunches turned more to us, the bunch hanging
// from his hand and swinging, and from then on he eats, his face to us all the while: plucks one, brings it up to his
// lips with the elbow down and the fingers coming up from below (his eyes stay clear), chews, looks at us, and plucks
// the next, a grape every few seconds for as long as you look. He chirrs twice, softly. When you stop, he turns back
// along the ledge, crouches, pushes off with his hind feet and is away in one bound with the bunch, the feet tucked up
// under him and then the forelegs reaching out ahead to land, going to flakes as he goes, and the still life sinks
// into the ground after him.
// There is no tune: the sounds are his feet on the stone, the leaves, the stalk, the grapes, his chewing and his chirr.
// Reduce motion (L.calm, read every frame) keeps the snatch but slows it into an ordinary reach, makes the bound home
// a slower leap, swings the bunch less, stills the working of his tail, makes his chewing smaller and halves his voice.
//
// How it is made: three draw calls. The ground is one flat mesh with one shader (his browns in short touches, the
// shadows of everything on it as ten soft spots in the same shader, so they cost no call of their own). The still
// life is one rig of nine parts: a stone ledge painted in low-contrast touches; the jardinière, a scalloped silver
// tub with a rolled rim, a band, a cartouche and a ring, lit as his silver is (old, tarnished dark in patches, giving
// back the earth and the fruit round it in browns and ochres); the heap, a core the olive-brown of shadowed leaves
// packed tight with grapes, under the two peaches too, and a vine leaf in the hollow the bunch he takes lies in, so
// nothing there reads as a hole when he has it; red at the left and white at the right, with hanging bunches, plums,
// two peaches, the pomegranate and five-lobed vine leaves going yellow and brown;
// the melon with its wedge out and the slice on its side (an ochre rind gone grey-green down its grooves and laced
// with netting under his touches; the cut faces soft orange in fibres from a darker hollow of pale seeds, paling and
// then green under the rind, wet where the light lies on them); the loose peaches, and the cut one, golden flesh with
// the red bleeding out from a furrowed brown stone. The grapes vary in size and between green, amber and red, and
// each has a soft touch of light, not a glint. The monkey is a rig of
// his own: a plain lofted core a shade darker than his coat (the trunk deep in the chest, slim at the waist, round in
// the haunch), over which lie about 700 of his soft strokes on the trunk alone, broad ones that close the form and
// finer lighter hairs over them, laid the way the hair runs and toned by his light from the upper left, so that the
// edge of the monkey is fur and never a line. The face is a flat dark mask with a short muzzle and amber eyes (each
// with one small light), a pale band over the brow and the white ruff swept back from the cheeks; the jaw is its own
// part, which is the chewing. Limbs are two bones each, placed by where the hand or foot is (so nothing slides while
// it is down); the tail is eleven pieces kept off the stone and out of the wall whatever its pose asks. The flakes
// are a discard in the two rigs' shader: the still life is kept below a level that rises, the monkey is a scatter of
// flakes that fills in (uGather). The ledge is 0.3 m high, the monkey about 0.28 m at the shoulder, and the tip of his
// tail stays below the frame. The look camera stands low (0.4 m) and back (2.05 m), aimed at 0.9 m with a 60-degree
// view, so that the whole canvas and its frame are in view, the painted monkey reaching into the grapes above ours.
// From it a few pixels of the show can come up over the bottom edge of the canvas (up to five in the checks), and the
// kit's guard trims those: it is the guard, not the framing, that keeps the canvas clear. What it costs: about
// 43,000 triangles drawn (23,000 the still life, 20,000 the monkey). The
// paint is spent where it is seen: the grapes on the back of the heap are left out and those turned from the eye are
// plain (twenty faces, rounded by their normals) with only the front ones full; the peaches' touches stop short of
// their undersides and backs, and the three loose ones are one shape, turned and sized; the fine hairs are kept for
// the trunk and the head, fewer on the limbs and the tail, where the broad strokes alone close the form. The update
// poses him and puts him once a frame, into vectors and matrices made once (nothing new but a sound's settings when
// one plays), and once he sits it skips the walk, the crouch and the snatch, which the sit covers.
//
// What gets out (src/escape/peach.js): the middle one of the loose peaches, rolled off; the show plays on with two.
//
// It leaves out the flowers (the vase of tulips and carnations on the plinth at the left, the hollyhocks at the right),
// the trees and the sky, and the blue and white bowl in the corner, and the monkey never takes anything but grapes.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, shape } from '../paintlife.js';
import { strokes } from './brush.js';
import { noise } from './stagecraft.js';

const TAU = Math.PI * 2, sm = ease.smooth, ss = THREE.MathUtils.smoothstep;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const hump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)));
const arc = (t, a, b) => sm(ramp(t, a, b));

// ---- the stage: u along the wall from the picture's middle (to the viewer's right), out from the canvas, y up from the floor
const TOP = 0.3;                                              // the top of his stone ledge: the monkey's ground
const LEDGE = { u0: -0.86, u1: 0.6, back: -0.045, front: 0.29, lip: 0.026, slab: 0.044 };
const JAR = { u: -0.3, out: 0.47, a: 0.215, b: 0.1, h: 0.1, foot: 0.022 };      // the silver basket: half length, half depth, height, its feet
const MELON = { u: 0.12, out: 0.56, r: [0.098, 0.086, 0.094] };
const PEACH = [[0.3, 0.5, 0.052], [0.39, 0.63, 0.055], [0.25, 0.71, 0.05]];   // the loose peaches: u, out, radius
const PR = 0.053, ESC = 1;                                                // the one that can get out (src/escape/peach.js)
const CUT = [-0.04, 0.8];                                     // the cut peach in front
const GRAB = V3(-0.165, 0.235, 0.5);                          // (u, y, out) the stalk of the white bunch he takes
const KEY_S = V3(-0.55, 0.74, 0.4).normalize();              // his light, from the upper left and a little from the room
const EYE_S = V3(0.15, 0.25, 1).normalize();                  // roughly where the eye is, for the lights on glossy things

// ---- the monkey, in his own metres (made at life size, then K times it): +z the way he faces, +x his left, y up from his ground
const K = 1.2, kk = a => a.map(x => (Array.isArray(x) ? kk(x) : x * K));
const HB = 0.235 * K;
const ROOT = kk([[0.05, -0.006, -0.128], [0.052, 0.01, 0.128], [-0.05, -0.006, -0.128], [-0.052, 0.01, 0.128]]);      // left hind, left fore, right hind, right fore
const LEN = kk([[0.152, 0.148], [0.142, 0.136], [0.152, 0.148], [0.142, 0.136]]);
const TRACK = kk([[0.047, -0.118], [0.045, 0.152], [-0.047, -0.118], [-0.045, 0.152]]);
const PHASE = [0, 0.75, 0.5, 0.25];                           // a monkey's walk: left hind, right fore, right hind, left fore
const DUTY = 0.64, STRIDE = 0.25 * K;
const NECK = kk([0, 0.032, 0.165]), PIVOT = kk([0, 0.05, 0.2]), HEADOFF = kk([0, 0.012, 0.045]);
const NL = 0.07 * K, TAILB = kk([0, 0.036, -0.178]), TN = 11, TL = 0.05 * K, TL0 = 0.05;
const TR = i => lerp(0.0155, 0.0042, Math.pow(i / TN, 0.85));   // the tail's thickness, root to tip (life size)

// ---- the way he comes: he gathers whole at the right end of the ledge and walks along it to the grapes
const WAY = [[0.44, 0.14], [0.32, 0.158], [0.18, 0.174], [0.04, 0.182], [-0.02, 0.182]];
// ---- the timeline (seconds of show)
const T_GO = 2.5, SPEED = 0.36;
const G_IN = [1.55, 2.35];                                    // (he gathers, flake by flake, all of him at once)
const T = {};                                                 // (filled in build, from the way's length)
const TS = [0.55, 0.45, 0.35, 0.25, 0.15, 0.1, 0.1, 0.25, 0.55, 0.9, 1.25];      // the S he carries his tail in: up from the root, level, the tip curled up
const CROUCH = [[0.15, 0.24], [-0.21, 0.315], [0.11, 0.08], [-0.25, 0.285]];   // where each foot goes at the edge (u, out): left hind, left fore (at the lip), right hind, right fore
const STEP = [2, 0, 3, 1];                                    // the order they step there in
const SITF = [[0, 0.07, 0.07, 0.0], [2, -0.07, 0.065, 0.12]]; // the hind feet as he sits: which, along, forward, delay
const BOUNCE = [[0, 1], [0.6 / 2.75 * 0.9, 0.4], [0.6 * 0.82 * 0.9, 0.15]];   // a fallen grape's bounces: when, how loud
const CHEW = [0.95, 1.2, 1.45, 1.7];
const past = (t1, t, T0) => t1 < T0 && t >= T0;      // (has the show just gone by T0)                          // the sounds of his chewing, in each grape's cycle

const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const n3 = (x, y, z) => {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), fx = x - xi, fy = y - yi, fz = z - zi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  const a = (i, j, k) => h3(xi + i, yi + j, zi + k);
  return lerp(lerp(lerp(a(0, 0, 0), a(1, 0, 0), u), lerp(a(0, 1, 0), a(1, 1, 0), u), v), lerp(lerp(a(0, 0, 1), a(1, 0, 1), u), lerp(a(0, 1, 1), a(1, 1, 1), u), v), w);
};
let TOLD = false;

lifeFor(94126, {
  title: /^Still Life with Monkey, Fruits/,
  word: 'snatch',
  stage: { out: 1.2, half: 1.0, cam: { dist: 2.05, height: 0.4, side: 0.25, fov: 60, lookU: 0.0, lookOut: 0.3, lookH: 0.9 } },
  wake: 2, ret: 2.3,

  // The build is long for one frame (the heap alone is some 250 grapes, each painted, and the monkey 1,500 strokes of fur),
  // so it is done a slice at a time (the kit's L.slices: a few ms of every drawn frame, from when the toy comes into the
  // next room). A look that comes before it is done waits for it, the picture still, and his time starts when it is (off);
  // a test posing it has it finished at once.
  build(L) {
    this.done = false; this.ready = false; this.off = 0;
    const job = this.job = L.slices(this.make(L), () => this.finished(L));
    this.finish = () => job.finish();
  },
  finished(L) {
    this.done = true; this.ready = true;
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && G.camera && L.group) {
      const was = L.group.visible; L.group.visible = this.earth.visible = true;      // (all of it, as it is drawn: a compile skips what is hidden)
      const p = G.warm ? G.warm(L.group) : r.compileAsync ? r.compileAsync(L.group, G.camera, G.scene) : null;
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2500); }      // (a show waits for its shaders too: drawn before they are ready, they would compile in its first frame)
      L.group.visible = was;
    }
    this.hideAll();      // (as start() would have, had it been built then)
  },
  live() { return this.done === true && this.ready !== false; },
  *make(L) {
    // (his colours looked up once each: the silver alone asked for six of them at every one of its vertices, 190 ms of the
    // build; and the sequence of chances taken as the build began, so a test that seeds L.rand again part way through
    // builds him the same)
    const P = L.pal, CC = new Map(), col = (h, a = 0.16) => { const k = h + '|' + a; let c = CC.get(k); if (!c) CC.set(k, c = P.near(h, a)); return c.clone(); }, rand = L.rand, R = () => rand();
    this.s = { tb: new THREE.Vector3(), root: new THREE.Matrix4(), loc: new THREE.Matrix4(), body: new THREE.Matrix4(), head: new THREE.Matrix4(), t: new THREE.Matrix4(), t2: new THREE.Matrix4(), e: new THREE.Euler(), q: new THREE.Quaternion(),
      a: V3(), b: V3(), c: V3(), d: V3(), H: V3(), J: V3(), F: V3(), lat: V3(), fwd: V3(), x: V3(), y: V3(), z: V3(), sc: V3(), up: V3(0, 1, 0), wo: { x: 0, z: 0, yaw: 0 }, w2: { x: 0, z: 0, yaw: 0 }, hand: [new THREE.Matrix4(), new THREE.Matrix4()] };
    const u0 = { uO: { value: L.floor(0, 0) }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) }, uLevel: { value: 9 }, uGather: { value: 0 }, uSpread: { value: 0 }, uSpots: { value: Array.from({ length: 10 }, () => new THREE.Vector4()) } };
    this.gu = u0;

    // ---------------------------------------------------------- his ground, spilled out under the picture
    {
      const earth = strokes({
        size: 256, seed: 94126, n: 1300, len: [3, 8], width: [3, 6], bend: 0.35, lift: 0.05, base: col('#5d4a33', 0.12).getStyle(),
        colors: [['#6b5436', 3], ['#5a4630', 3], ['#7a6442', 2], ['#4c3c29', 2], ['#8a7552', 0.8], ['#62604a', 1.6], ['#535540', 1.2], ['#3b3024', 1]].map(([c, w]) => [col(c, 0.12).getStyle(), w]),
        angle: (x, y, r) => (r() - 0.5) * 1.2,
      });
      const F = (u, o) => L.floor(u, o, V3()).toArray(), pos = [];
      const a = F(-1.15, LEDGE.back), b = F(1.05, LEDGE.back), c = F(1.05, 1.25), d = F(-1.15, 1.25);
      pos.push(...a, ...b, ...c, ...a, ...c, ...d);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      const u = { ...u0, tEarth: { value: earth } };
      const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, u);
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uSpread; uniform vec3 uO; uniform vec4 uAx; uniform vec4 uSpots[10]; uniform sampler2D tEarth; vec3 fCol; float fA;')
          .replace('#include <map_fragment>', `#include <map_fragment>
{
  vec2 lq = lifeP.xz - uO.xz; float su = dot(lq, uAx.xy), so = dot(lq, uAx.zw);
  vec4 s1 = texture2D(tEarth, vec2(su, so) / 0.62), s2 = texture2D(tEarth, vec2(su, so) / 1.6 + 0.37);
  // an irregular round under the still life, and a tongue of it back to the wall under the picture
  vec2 d = vec2((su + 0.06) / 1.02, (so - 0.42) / 0.62); float ang = atan(d.y, d.x), rr = length(d);
  float wob = 1.0 + 0.09 * sin(3.0 * ang + 0.4) + 0.06 * sin(5.0 * ang + 2.1) + 0.04 * sin(9.0 * ang + 0.9);
  float e = rr / wob - 0.45 * exp(-max(so, 0.0) / 0.3) * exp(-pow(su / 0.9, 2.0)) + (s1.a - 0.55) * 0.24;
  float core = 1.0 - smoothstep(0.62, 0.8, e), rim = 1.0 - smoothstep(0.84, 0.97, e);
  vec3 c = mix(s1.rgb, s2.rgb, 0.4);
  // darker under the ledge's lip and in the shade of each thing on it (his shadows lie to the right, from a light at the upper left)
  float sh = smoothstep(0.42, 0.29, so) * step(-0.9, su) * step(su, 0.64) * 0.5;
  for (int i = 0; i < 10; i++) { vec4 s = uSpots[i]; if (s.w <= 0.0) continue; vec2 q = vec2(su - s.x, so - s.y) / s.z; q.x -= 0.25; sh = max(sh, s.w * (1.0 - smoothstep(0.35, 1.0, length(q)))); }
  c *= 1.0 - 0.55 * sh;
  float grow = length(vec2(su / 1.0, so / 0.9));
  fA = smoothstep(0.0, 0.04, uSpread * 1.55 - (grow * 0.85 + s1.a * 0.15)) * rim * mix(0.7, 0.96, core);
  fCol = c * mix(0.82, 1.0, core);
}`)
          .replace('#include <opaque_fragment>', '  outgoingLight = fCol; diffuseColor.a = fA;\n#include <opaque_fragment>');
      };
      m.customProgramCacheKey = () => 'oudry-earth';
      this.earth = new THREE.Mesh(g, m); this.earth.position.y = 0.016; this.earth.renderOrder = 5; L.add(this.earth);
    }

    yield;
    // ---------------------------------------------------------- shapes: smooth forms under soft dabs of paint
    const own = (g, c) => {
      g = g.index ? g.toNonIndexed() : g;
      for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n);
      if (!g.attributes.normal) g.computeVertexNormals();
      const a = new Float32Array(g.attributes.position.count * 3), cc = new THREE.Color(c);
      for (let i = 0; i < a.length; i += 3) { a[i] = cc.r; a[i + 1] = cc.g; a[i + 2] = cc.b; }
      g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
    };
    const GREY = new THREE.Color(0.5, 0.5, 0.5);
    const ell = (C, Rr, detail = 2) => own(shape.move(new THREE.IcosahedronGeometry(1, detail), C[0], C[1], C[2], 0, 0, 0, Rr[0], Rr[1], Rr[2]), GREY);
    // a limb's core from its top (0,0,0) down its own -y for len, r0 to r1 thick
    const bone = (len, r0, r1, seg = 9) => { const g = own(new THREE.CylinderGeometry(r0, r1, len, seg, 3, true), GREY); g.translate(0, -len / 2, 0); return g; };
    // A form lofted along z through stations [z, y, w, hu, hd, e]: one skin, closed at each end.
    const cat = (a, b, c, d, t) => 0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
    const station = (st, f) => { const n = st.length, i = Math.max(0, Math.min(n - 2, Math.floor(f))), t = f - i; return [0, 1, 2, 3, 4, 5].map(k => cat(st[Math.max(i - 1, 0)][k], st[i][k], st[i + 1][k], st[Math.min(i + 2, n - 1)][k], t)); };
    const ring = (st, f, a, into) => { const [z, y, w, hu, hd, e] = station(st, f * (st.length - 1)), cs = Math.cos(a), sn = Math.sin(a), pw = 2 / Math.max(1.5, e); return into.set(Math.max(0, w) * Math.sign(cs) * Math.pow(Math.abs(cs), pw), y + Math.max(0, sn > 0 ? hu : hd) * Math.sign(sn) * Math.pow(Math.abs(sn), pw), z); };
    const loft = (st, rings = 24, seg = 18) => {
      const pos = [], idx = [], p = V3();
      for (let i = 0; i <= rings; i++) for (let j = 0; j < seg; j++) { ring(st, i / rings, (j / seg) * TAU, p); if (i === 0 || i === rings) { p.x = 0; p.y = station(st, (i / rings) * (st.length - 1))[1]; } pos.push(p.x, p.y, p.z); }
      for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * seg + j, b = i * seg + (j + 1) % seg, d = a + seg, f = b + seg; idx.push(a, b, d, b, f, d); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      return own(g, GREY);
    };
    const skinAt = st => (f, a) => { const p = ring(st, f, a, V3()), d1 = ring(st, f + 0.012, a, V3()).sub(ring(st, f - 0.012, a, V3())), d2 = ring(st, f, a + 0.06, V3()).sub(ring(st, f, a - 0.06, V3())), n = d2.cross(d1).normalize(); if (n.x * p.x + n.y * (p.y - station(st, f * (st.length - 1))[1]) < 0) n.negate(); return { p, n }; };
    const vpaint = (g, fn) => { const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, v = V3(), nn = V3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); nn.fromBufferAttribute(n, i); const k = fn(v, nn); c.setXYZ(i, k.r, k.g, k.b); } c.needsUpdate = true; return g; };
    // Dabs: soft lozenges of paint lying along a surface, a little raised in the middle, the loaded end lifted off it
    // and lighter. list: { p, n, dir, l, w, lift, lean, c, tip, tipTo }
    const dabs = list => {
      const pos = [], nor = [], cl = [], side = V3(), cen = V3(), rim = Array.from({ length: 6 }, () => V3()), lc = new THREE.Color(), tc = new THREE.Color();
      const RIM = [[-0.44, 0, 0], [-0.04, -0.5, 0.05], [0.42, -0.36, 0.6], [0.6, 0, 1], [0.42, 0.36, 0.6], [-0.04, 0.5, 0.05]];
      for (let q = list.length - 1; q >= 0; q--) {
        const s = list[q]; side.crossVectors(s.n, s.dir).normalize();
        cen.copy(s.p).addScaledVector(s.dir, s.l * 0.08).addScaledVector(s.n, 0.0016 + s.lift * s.l * 0.2);
        RIM.forEach(([a, b, h], i) => rim[i].copy(s.p).addScaledVector(s.dir, s.l * a).addScaledVector(side, s.w * b + (s.lean || 0) * s.l * h).addScaledVector(s.n, 0.0004 + s.lift * s.l * h));
        lc.copy(s.c).multiplyScalar(1.03); if (s.tipTo) tc.copy(s.c).lerp(s.tipTo, s.tip == null ? 0.12 : s.tip); else tc.copy(s.c).multiplyScalar(1 + (s.tip == null ? 0.08 : s.tip));
        const rg = s.w < 0.006 ? [0, 1, 3, 5] : [0, 1, 2, 3, 4, 5], m = rg.length;
        for (let a = 0; a < m; a++) { const i = rg[a], j = rg[(a + 1) % m]; for (const [qq, k] of [[cen, lc], [rim[i], i >= 2 && i <= 4 ? tc : s.c], [rim[j], j >= 2 && j <= 4 ? tc : s.c]]) { pos.push(qq.x, qq.y, qq.z); nor.push(s.n.x, s.n.y, s.n.z); cl.push(k.r, k.g, k.b); } }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
      return g;
    };
    const D = { flow: V3(0, -0.6, -1), l: [0.016, 0.026], w: [0.008, 0.013], lift: [0.03, 0.12], lean: 0.12, jit: 0.14, pj: 0, swirl: 0.3, shift: 0 };
    const dab = (p, n, o) => {
      const f = (typeof o.flow === 'function' ? o.flow(p, n) : o.flow).clone(); f.addScaledVector(n, -f.dot(n)); if (f.lengthSq() < 1e-8) return null; f.normalize();
      if (o.swirl) f.applyAxisAngle(n, (R() - 0.5) * 2 * o.swirl);
      const c = o.tone(p, n, (R() - 0.5) * o.jit + o.shift).clone();
      return { p, n, dir: f, l: lerp(o.l[0], o.l[1], R()), w: lerp(o.w[0], o.w[1], R()), lift: lerp(o.lift[0], o.lift[1], R()), lean: (R() - 0.5) * 2 * o.lean, c, tip: o.tip, tipTo: o.tipTo };
    };
    const coatSkin = (at, n, o = {}) => { o = { ...D, f: [0.03, 0.97], ...o }; const list = []; for (let i = 0; i < n; i++) { const f = lerp(o.f[0], o.f[1], R()), s = at(f, R() * TAU); if (o.keep && !o.keep(s.p, s.n, f)) continue; const d = dab(s.p, s.n, o); if (d) list.push(d); } return list; };
    const coatEll = (C, Rr, n, o = {}) => {
      o = { ...D, ...o }; const list = [];
      for (let i = 0; i < n; i++) {
        const y = 1 - 2 * R(), ph = R() * TAU, s = Math.sqrt(Math.max(0, 1 - y * y)), p = V3(C[0] + Rr[0] * s * Math.cos(ph), C[1] + Rr[1] * y, C[2] + Rr[2] * s * Math.sin(ph));
        const nn = V3((p.x - C[0]) / (Rr[0] * Rr[0]), (p.y - C[1]) / (Rr[1] * Rr[1]), (p.z - C[2]) / (Rr[2] * Rr[2])).normalize();
        if (o.keep && !o.keep(p, nn)) continue; const d = dab(p, nn, o); if (d) list.push(d);
      }
      return list;
    };
    // round a bone (from its top down -y), r0 to r1
    const coatBone = (len, r0, r1, n, o = {}) => {
      o = { ...D, flow: V3(0, -1, 0), ...o }; const list = [];
      for (let i = 0; i < n; i++) { const t = R(), ph = R() * TAU, nn = V3(Math.cos(ph), 0, Math.sin(ph)), p = V3(0, -t * len, 0).addScaledVector(nn, lerp(r0, r1, t) * 1.02); if (o.keep && !o.keep(p, nn, t)) continue; const d = dab(p, nn, o); if (d) list.push(d); }
      return list;
    };

    // ---------------------------------------------------------- his colours, and his light on them
    const T4 = (hi, mid, lo, deep, a = 0.14) => ({ hi: col(hi, a), mid: col(mid, a), lo: col(lo, a), deep: col(deep, a) });
    const TMP = new THREE.Color();
    const tone4 = (Tn, k, into) => (k < -0.25 ? into.copy(Tn.deep).lerp(Tn.lo, ss(k, -0.9, -0.25)) : k < 0.3 ? into.copy(Tn.lo).lerp(Tn.mid, ss(k, -0.25, 0.3)) : into.copy(Tn.mid).lerp(Tn.hi, ss(k, 0.3, 0.95)));
    const lit = (key, n, j = 0, amb = 0.12) => n.dot(key) * 0.85 + amb * n.y + j;

    yield;
    // ================================================================ THE STILL LIFE (one rig)
    const STILL = {};
    // ---- the stone ledge: the top step of his plinth, a warm grey stone with its lip catching the light
    {
      const Sn = T4('#c2b99c', '#9c937a', '#726b56', '#463f32', 0.1), Sg = T4('#9c9a78', '#77765a', '#55543f', '#33332a', 0.1);
      const stone = (p, n, j = 0) => {
        const k = lit(KEY_S, n, j, 0.1) + (n3(p.x * 7, p.y * 7, p.z * 7) - 0.5) * 0.22 - (n.y > 0.5 ? 0 : 0.06);
        const g = ss(n3(p.x * 3 + 3, p.y * 5, p.z * 3) + (1 - p.y / TOP) * 0.2, 0.6, 0.9);       // (a faint green of weather low on the face)
        return tone4(Sn, k, new THREE.Color()).lerp(tone4(Sg, k, TMP), g * 0.35);
      };
      const W = LEDGE.u1 - LEDGE.u0, cu = (LEDGE.u0 + LEDGE.u1) / 2;
      const body = own(new THREE.BoxGeometry(W - 0.02, TOP - LEDGE.slab, LEDGE.front - LEDGE.back, 16, 4, 1), GREY); body.translate(cu, (TOP - LEDGE.slab) / 2, (LEDGE.front + LEDGE.back) / 2);
      const sd = LEDGE.front + LEDGE.lip - LEDGE.back, slab = own(new THREE.BoxGeometry(W + 2 * LEDGE.lip, LEDGE.slab, sd, 20, 3, 5), GREY); slab.translate(cu, TOP - LEDGE.slab / 2, LEDGE.back + sd / 2);
      // (the slab's front edge a little rounded and worn, not a sharp arris)
      { const p = slab.attributes.position, fz = LEDGE.front + LEDGE.lip; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), y = p.getY(i); if (z > fz - 0.001) { const tY = (y - (TOP - LEDGE.slab)) / LEDGE.slab; p.setZ(i, z - 0.006 * Math.pow(Math.abs(tY * 2 - 1), 3)); } } slab.computeVertexNormals(); }
      vpaint(body, (v, n) => stone(v, n).multiplyScalar(0.93)); vpaint(slab, (v, n) => stone(v, n).multiplyScalar(0.96));
      // his brush over it: broad flat strokes along the face, short ones on the lip, the lit edge broken
      const ws = [];
      for (let i = 0; i < 80; i++) { const p = V3(lerp(LEDGE.u0 + 0.02, LEDGE.u1 - 0.02, R()), lerp(0.02, TOP - LEDGE.slab - 0.01, R()), LEDGE.front + 0.0015), n = V3(0, 0, 1); const d = dab(p, n, { ...D, tone: (pp, nn, j) => stone(pp, nn, j), flow: V3(1, 0.1 * (R() - 0.5), 0), l: [0.07, 0.14], w: [0.025, 0.04], lift: [0, 0.005], swirl: 0.08, jit: 0.12 }); if (d) ws.push(d); }
      for (let i = 0; i < 70; i++) { const p = V3(lerp(LEDGE.u0 - LEDGE.lip + 0.01, LEDGE.u1 + LEDGE.lip - 0.01, R()), lerp(TOP - LEDGE.slab + 0.004, TOP - 0.004, R()), LEDGE.front + LEDGE.lip + 0.0015), n = V3(0, 0, 1); const d = dab(p, n, { ...D, tone: (pp, nn, j) => stone(pp, nn, j), flow: V3(1, 0, 0), l: [0.05, 0.1], w: [0.01, 0.018], lift: [0, 0.005], swirl: 0.05, jit: 0.14 }); if (d) ws.push(d); }
      for (let i = 0; i < 60; i++) { const p = V3(lerp(LEDGE.u0 - LEDGE.lip + 0.01, LEDGE.u1 + LEDGE.lip - 0.01, R()), TOP + 0.0012, lerp(LEDGE.back + 0.02, LEDGE.front + LEDGE.lip - 0.01, R())), n = V3(0, 1, 0); const d = dab(p, n, { ...D, tone: (pp, nn, j) => stone(pp, nn, j + 0.03), flow: V3(1, 0, 0.15 * (R() - 0.5)), l: [0.07, 0.13], w: [0.02, 0.035], lift: [0, 0.004], swirl: 0.1, jit: 0.12 }); if (d) ws.push(d); }
      for (let i = 0; i < 80; i++) { const u = lerp(LEDGE.u0 - LEDGE.lip, LEDGE.u1 + LEDGE.lip, R()), p = V3(u, TOP - 0.001, LEDGE.front + LEDGE.lip - 0.003), n = V3(0, 0.75, 0.66).normalize(); const d = dab(p, n, { ...D, tone: (pp, nn, j) => stone(pp, nn, 0.2 + j), flow: V3(1, 0, 0), l: [0.03, 0.08], w: [0.004, 0.008], lift: [0, 0.01], swirl: 0.06, jit: 0.25 }); if (d) ws.push(d); }
      STILL.ledge = shape.merge([dabs(ws), body, slab]);
    }
    yield;
    // ---- the silver basket: an oblong tub, flared, its rim in scallops, a cartouche on its front, on four scrolled feet
    const silver = (p, n, j = 0) => {
      // his silver is old and dull: a warm grey gone dark with tarnish in patches, giving back the earth and the fruit
      // round it in browns and ochres, lighter only where it turns up to the sky, and his window as one small warm touch
      const h = V3().copy(KEY_S).add(EYE_S).normalize(), spec = Math.pow(Math.max(0, n.dot(h)), 30), band = n.y;
      const tn = n3(p.x * 26 + 4, p.y * 26, p.z * 26), tn2 = n3(p.x * 70, p.y * 70 + 7, p.z * 70);
      const c = new THREE.Color(col('#7a7262', 0.05)).lerp(col('#342f26', 0.05), ss(-band, -0.2, 0.8) * 0.8).lerp(col('#a49a80', 0.05), ss(band, 0.15, 0.9) * 0.55);
      c.lerp(col('#8a6036', 0.06), 0.55 * ss(-n.dot(KEY_S), -0.3, 0.6) * (0.6 + 0.6 * tn));      // (the warm of the earth and the fruit in it)
      c.lerp(col('#b07a40', 0.06), 0.45 * ss(tn2, 0.5, 0.8) * ss(n.dot(EYE_S), 0.1, 0.8));       // (and of the peaches, here and there)
      c.multiplyScalar((0.68 + 0.45 * tn) * (0.92 + 0.16 * tn2) + j);                               // (the tarnish, in patches)
      return c.lerp(col('#efe4c6', 0.02), Math.min(0.85, spec * 1.2 + 0.18 * Math.pow(Math.max(0, n.dot(KEY_S)), 4)));
    };
    {
      const SEG = 48, RW = 10, pos = [], idx = [], top = a => JAR.h + 0.012 * Math.pow(Math.abs(Math.sin(a * 3)), 0.6) - 0.004;
      const pt = (a, f, into) => {
        const y = JAR.foot + f * (top(a) - JAR.foot * 0.2), fl = lerp(0.8, 1.04, Math.pow(f, 0.8)) + 0.03 * Math.sin(f * Math.PI);
        const c = Math.cos(a), s = Math.sin(a), e = 0.35;
        return into.set(JAR.a * fl * Math.sign(c) * Math.pow(Math.abs(c), e), y, JAR.b * fl * Math.sign(s) * Math.pow(Math.abs(s), e));
      };
      const p = V3();
      for (let i = 0; i <= RW; i++) for (let j = 0; j < SEG; j++) { pt((j / SEG) * TAU, i / RW, p); pos.push(p.x, p.y, p.z); }
      for (let i = 0; i < RW; i++) for (let j = 0; j < SEG; j++) { const a = i * SEG + j, b = i * SEG + (j + 1) % SEG, d = a + SEG, f = b + SEG; idx.push(a, d, b, b, d, f); }
      const base = pos.length / 3; pos.push(0, JAR.foot, 0); for (let j = 0; j < SEG; j++) idx.push(base, j, (j + 1) % SEG);
      let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g = own(g, GREY);
      vpaint(g, (v, n) => silver(v, n));
      // a rolled rim, the cartouche, the feet
      const parts = [g];
      const rim = []; for (let j = 0; j < SEG; j++) { const a = (j / SEG) * TAU; pt(a, 1, p); rim.push(p.clone()); }
      { const rc = new THREE.CatmullRomCurve3(rim, true); parts.push(vpaint(own(new THREE.TubeGeometry(rc, 66, 0.0055, 5, true), GREY), (v, n) => silver(v, n, 0.06))); }
      const mid = []; for (let j = 0; j < SEG; j++) { pt((j / SEG) * TAU, 0.18, p); mid.push(p.clone()); }
      { const rc = new THREE.CatmullRomCurve3(mid, true); parts.push(vpaint(own(new THREE.TubeGeometry(rc, 56, 0.004, 4, true), GREY), (v, n) => silver(v, n, 0.03))); }
      const car = ell([0, JAR.h * 0.55, JAR.b * 1.01], [0.034, 0.03, 0.008], 2); vpaint(car, (v, n) => silver(v, n, 0.08)); parts.push(car);
      const ring2 = own(new THREE.TorusGeometry(0.028, 0.0035, 5, 18), GREY); ring2.scale(1.1, 1, 1); ring2.translate(0, JAR.h * 0.55, JAR.b * 1.03); parts.push(vpaint(ring2, (v, n) => silver(v, n, 0.1)));
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const f1 = ell([sx * JAR.a * 0.8, JAR.foot * 0.55, sz * JAR.b * 0.72], [0.022, 0.014, 0.016], 1); vpaint(f1, (v, n) => silver(v, n, -0.1).multiplyScalar(0.55)); parts.push(f1);
        const f2 = own(new THREE.TorusGeometry(0.011, 0.004, 4, 8, Math.PI * 1.4), GREY); f2.rotateY(Math.PI / 2); f2.translate(sx * JAR.a * 0.86, JAR.foot * 0.75, sz * JAR.b * 0.8); parts.push(vpaint(f2, (v, n) => silver(v, n, -0.1).multiplyScalar(0.6)));
      }
      const gj = shape.merge(parts.map(q => (q.index ? q.toNonIndexed() : q))); gj.translate(JAR.u, 0, JAR.out);
      STILL.jar = gj;
    }
    yield;
    // ---- grapes, plums, peaches, the pomegranate and the leaves, heaped in it
    const grapeBase = own(new THREE.IcosahedronGeometry(1, 1), GREY), grapeLo = own(new THREE.IcosahedronGeometry(1, 0), GREY);
    { const q = grapeLo.attributes.position, nn = grapeLo.attributes.normal; for (let i = 0; i < q.count; i++) { const l = Math.hypot(q.getX(i), q.getY(i), q.getZ(i)); nn.setXYZ(i, q.getX(i) / l, q.getY(i) / l, q.getZ(i) / l); } }      // (round, not cut like a gem)
    const WG = T4('#e2e2b2', '#b2b67e', '#737b4c', '#40472c', 0.08), RG = T4('#e2b0a4', '#b87470', '#7c3e46', '#43222a', 0.08), PL = T4('#97a3c2', '#53608e', '#2f3862', '#191d38', 0.08);
    WG.vars = [WG, T4('#e8d8a0', '#c0a668', '#7e6c40', '#463a24', 0.08), T4('#d6dcae', '#a2ae76', '#66744a', '#3a432a', 0.08)];      // (amber ones and greener ones among them)
    RG.vars = [RG, T4('#d49a98', '#a05a62', '#683040', '#3a1c26', 0.08), T4('#ecc2a8', '#c88a76', '#8a5046', '#4c2a26', 0.08)];
    const grapeTone = (G0, n, j, glow) => { const k = n.dot(KEY_S) * 0.9 + 0.12 + j; const c = tone4(G0, k, new THREE.Color()); if (glow) c.lerp(G0.mid, glow * ss(-n.dot(KEY_S), 0.1, 0.8) * 0.5); return c; };      // (light comes through a grape on the side away from it)
    // one grape: its body, and the window as a small round touch where the light comes to the eye
    const HL = V3().copy(KEY_S).add(EYE_S).normalize();
    const grape = (c, r, G0, glow = 0.8, j = 0, lo = false) => {
      if (G0.vars) G0 = G0.vars[Math.floor(R() * 3)];
      const g = (lo ? grapeLo : grapeBase).clone(); g.scale(r, r * 1.08, r); g.translate(c.x, c.y, c.z);
      vpaint(g, (v, n) => grapeTone(G0, n, j, glow));
      const q = V3().copy(c).addScaledVector(HL, r * 1.0);
      const hl = dabs([{ p: q, n: HL, dir: V3(1, 0.5, 0).addScaledVector(HL, -V3(1, 0.5, 0).dot(HL)).normalize(), l: r * 0.36, w: r * 0.24, lift: 0, lean: 0, c: G0.hi.clone().lerp(new THREE.Color(1, 1, 0.94), 0.15), tip: 0 }]);      // (a soft touch, not a pearl's glint)
      return [g, hl];
    };
    // a bunch hanging from its stalk at top, along dir: a cone of grapes, fullest near the top
    const bunch = (top, dir, len, wid, n, G0, glow) => {
      const out = [], d = dir.clone().normalize(), s1 = V3().crossVectors(Math.abs(d.y) > 0.9 ? V3(1, 0, 0) : V3(0, 1, 0), d).normalize(), s2 = V3().crossVectors(d, s1);
      for (let i = 0; i < n; i++) {
        const t = (i + R() * 0.7) / n, rad = wid * Math.sin(Math.PI * Math.min(1, 0.25 + t * 0.95)) * (0.75 + 0.25 * R()), a = i * 2.39996 + R() * 0.4;
        const face = s1.x * Math.cos(a) * EYE_S.x + s1.y * Math.cos(a) * EYE_S.y + s1.z * Math.cos(a) * EYE_S.z + (s2.x * EYE_S.x + s2.y * EYE_S.y + s2.z * EYE_S.z) * Math.sin(a);
        out.push(...grape(top.clone().addScaledVector(d, 0.012 + t * len).addScaledVector(s1, Math.cos(a) * rad).addScaledVector(s2, Math.sin(a) * rad), lerp(0.0094, 0.0136, R()), G0, glow, (R() - 0.5) * 0.12, face < 0.7));
      }
      return out;
    };
    const PE = T4('#f7dfb6', '#e9bb88', '#bd8258', '#734634', 0.1), BL = T4('#f0a28c', '#d4705e', '#a0403c', '#5c2226', 0.1);
    // a peach: its cleft, its yellow going to rose on the side he turns to the light, and his soft broad touches over it
    const peach = (c, r, blushAt, nDabs = 70) => {
      const g = own(new THREE.IcosahedronGeometry(1, 2), GREY); g.scale(r, r * 0.94, r); g.translate(c.x, c.y, c.z);
      const cleft = V3(0.3, 0.2, 1).normalize(), bl = blushAt.clone().normalize(), cn = V3().crossVectors(cleft, V3(0, 1, 0)).normalize();
      const tone = (p, n, j = 0) => {
        const k = n.dot(KEY_S) * 0.85 + 0.12 + j, d = V3().subVectors(p, c).normalize();
        const b = ss(d.dot(bl) + (n3(p.x * 55, p.y * 55, p.z * 55) - 0.5) * 0.7, -0.15, 0.85) * 0.8;
        const cc = tone4(PE, k, new THREE.Color()).lerp(tone4(BL, k, TMP), b);
        const cl = 1 - ss(Math.abs(d.dot(cn)), 0.0, 0.08);      // (the cleft, a soft dark seam)
        return cc.multiplyScalar(1 - 0.2 * cl * ss(d.y, -0.4, 0.4));
      };
      vpaint(g, (v, n) => tone(v, n).multiplyScalar(0.95));
      const ws = coatEll([c.x, c.y, c.z], [r, r * 0.94, r], nDabs, { tone, flow: (p, n) => V3(0, 1, 0).cross(n).add(V3(0, 0.3, 0)), l: [r * 0.45, r * 0.75], w: [r * 0.28, r * 0.42], lift: [0, 0.03], swirl: 0.7, jit: 0.2, keep: (p, n) => n.y > -0.35 && n.dot(EYE_S) > -0.45 });
      ws.push({ p: V3().copy(c).addScaledVector(HL, r * 1.0), n: HL, dir: V3(1, 0.2, 0).normalize(), l: r * 0.34, w: r * 0.22, lift: 0, lean: 0, c: col('#fae6cc', 0.04), tip: 0 });
      return [g, dabs(ws)];
    };
    // a vine leaf: five lobes, a little cupped, its veins lighter, going yellow and then brown at the edges; and a tendril
    const LV = T4('#9fa060', '#6c6e3c', '#454828', '#272a1a', 0.1), LY = T4('#d2b25c', '#a8843e', '#6e5228', '#3a2a18', 0.1), LBr = T4('#a86a3a', '#7c4628', '#52301e', '#2c1a12', 0.1);
    const vineLeaf = (c, n, dir, s, age) => {
      const side = V3().crossVectors(n, dir).normalize(), d = V3().crossVectors(side, n).normalize(), pos = [], cl = [], nor = [], NA = 30, NR = 3;
      const edge = a => { const lobe = Math.pow(Math.abs(Math.cos(a * 2.5)), 2.2), tooth = 0.06 * Math.pow(Math.abs(Math.sin(a * 19)), 3); return s * (0.42 + 0.58 * lobe - tooth) * (a > 2.75 || a < -2.75 ? 0.35 : 1); };
      const P3 = (a, f) => { const r = edge(a) * f, x = Math.sin(a) * r, y = Math.cos(a) * r, cup = -0.18 * s * (f * f) + 0.06 * s * Math.sin(a * 2.5) * f; return c.clone().addScaledVector(side, x).addScaledVector(d, y).addScaledVector(n, cup); };
      const tone = (a, f, k) => { const vein = Math.pow(Math.abs(Math.cos(a * 2.5)), 30) * (1 - f) * 0.5; const g = tone4(LV, k, new THREE.Color()).lerp(tone4(LY, k, TMP), ss(f + age * 0.9 - 0.6, 0, 0.6) * Math.min(1, age * 1.4)); if (age > 0.5) g.lerp(tone4(LBr, k, TMP), ss(f, 0.75, 1) * (age - 0.5) * 1.6); return g.lerp(tone4(LY, k + 0.3, TMP), vein); };
      const nn = n.clone(), k0 = nn.dot(KEY_S) * 0.8 + 0.1;
      for (let i = 0; i < NA; i++) for (let j = 0; j < NR; j++) {
        const a0 = -Math.PI + TAU * i / NA, a1 = -Math.PI + TAU * (i + 1) / NA, f0 = j / NR, f1 = (j + 1) / NR;
        const q = [[a0, f0], [a1, f0], [a1, f1], [a0, f1]];
        for (const k of [0, 1, 2, 0, 2, 3]) { const [a, f] = q[k], p = P3(a, f), cc = tone(a, f, k0 + (h3(i, j, 3) - 0.5) * 0.2 + 0.1 * Math.cos(a * 2.5) * f); pos.push(p.x, p.y, p.z); nor.push(nn.x, nn.y, nn.z); cl.push(cc.r, cc.g, cc.b); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
      return g;
    };
    const tendril = (pts, r = 0.0018) => vpaint(own(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 4, false), GREY), (v, n) => tone4(LY, n.dot(KEY_S) * 0.7 + 0.1, new THREE.Color()));
    {
      const parts = [], J = V3(JAR.u, 0, JAR.out);
      // the mound the fruit lies on: a dark core, seen only between them
      const MC = [JAR.u, 0.085, JAR.out], MR = [JAR.a * 0.92, 0.125, JAR.b * 0.9];
      const core = ell(MC, MR, 2); vpaint(core, (v, n) => new THREE.Color(col('#5a5432', 0.1)).lerp(col('#6e5a34', 0.1), n3(v.x * 60, v.y * 60, v.z * 60)).multiplyScalar(0.75 + 0.4 * ss(n.y, -0.2, 1))); parts.push(core);      // (shadowed leaves, not a hole)
      // where things lie on it, by where they are (x: along it from its middle; z: towards the front)
      const kind = (x, z, y) => (Math.hypot((x - 0.04) / 0.06, (y - 0.2) / 0.06) < 1 && z > -0.02 ? 'peach' : x < -0.13 && z > 0.035 && y < 0.15 ? 'plum' : x < -0.04 ? 'red' : 'white');
      const took = (p) => p.distanceTo(V3(GRAB.x, GRAB.y - 0.045, GRAB.z + 0.015)) < 0.055;      // (where the bunch he takes lies, a hollow in the heap)
      const placed = [], PCH = [[V3(JAR.u + 0.04, 0.235, JAR.out + 0.015), 0.046], [V3(JAR.u + 0.12, 0.185, JAR.out + 0.045), 0.042]];
      for (let i = 0; i < 8000 && placed.length < 240; i++) {
        const y = R() * 0.98, ph = R() * TAU, s = Math.sqrt(1 - y * y), n = V3(s * Math.cos(ph) / MR[0], y / MR[1], s * Math.sin(ph) / MR[2]).normalize();
        const p = V3(MC[0] + MR[0] * s * Math.cos(ph), MC[1] + MR[1] * y, MC[2] + MR[2] * s * Math.sin(ph));
        if (p.y < JAR.h + 0.004) continue;
        let k = kind(p.x - J.x, p.z - J.z, p.y); if (k === 'plum' || took(p)) continue;
        const r = lerp(0.0094, 0.0136, R()), c = p.clone().addScaledVector(n, r * 0.55);
        if (k === 'peach') { if (PCH.some(([q, pr]) => q.distanceTo(c) < pr + r * 0.5)) continue; k = 'white'; }      // (round and under the two peaches too)
        if (placed.some(q => q.distanceToSquared(c) < (r * 1.72) ** 2)) continue;
        placed.push(c); const fe = n.dot(EYE_S); if (fe < -0.2 && n.y < 0.45) continue;      // (the back of the heap, against the stone: never seen)
        parts.push(...grape(c, r, k === 'red' ? RG : WG, k === 'red' ? 0.3 : 0.9, (R() - 0.5) * 0.14 + (k === 'white' ? 0.02 : 0), fe < 0.82));
        if (placed.length % 40 === 0) yield;
      }
      // bunches hanging over the rim: white at the front, red over the left end
      parts.push(...bunch(V3(JAR.u + 0.03, 0.15, JAR.out + 0.075), V3(0.1, -1, 0.55), 0.11, 0.03, 26, WG, 0.9));
      parts.push(...bunch(V3(JAR.u - 0.16, 0.16, JAR.out + 0.03), V3(-0.8, -1, 0.3), 0.1, 0.028, 22, RG, 0.3));
      parts.push(...bunch(V3(JAR.u - 0.07, 0.24, JAR.out - 0.02), V3(-0.4, 0.15, 0.6), 0.09, 0.03, 18, RG, 0.3));
      yield;
      // the plums at the front left, and their bloom
      for (const [du, dy, dz] of [[-0.16, 0.115, 0.06], [-0.105, 0.112, 0.072], [-0.19, 0.12, 0.0], [-0.13, 0.135, 0.02]]) {
        const c = V3(JAR.u + du, dy, JAR.out + dz), g = own(new THREE.IcosahedronGeometry(1, 2), GREY); g.scale(0.024, 0.027, 0.024); g.translate(c.x, c.y, c.z);
        vpaint(g, (v, n) => tone4(PL, n.dot(KEY_S) * 0.9 + 0.08, new THREE.Color()).lerp(col('#a3adc6', 0.05), 0.3 * ss(n.dot(HL), 0.4, 0.95))); parts.push(g);
      }
      // two peaches on top, and the pomegranate split open behind them
      parts.push(...peach(V3(JAR.u + 0.04, 0.235, JAR.out + 0.015), 0.046, V3(-0.6, 0.5, 0.6), 40));
      parts.push(...peach(V3(JAR.u + 0.12, 0.185, JAR.out + 0.045), 0.042, V3(-0.4, 0.3, 0.8), 34));
      {
        const c = V3(JAR.u - 0.035, 0.275, JAR.out - 0.045), g = own(new THREE.IcosahedronGeometry(1, 2), GREY); g.scale(0.04, 0.038, 0.038); g.translate(c.x, c.y, c.z);
        const PG = T4('#c99a62', '#9a6a3c', '#643c22', '#352014', 0.1), split = V3(0.2, 0.75, 0.62).normalize();
        vpaint(g, (v, n) => { const d = V3().subVectors(v, c).normalize(), open = ss(d.dot(split), 0.6, 0.72); return tone4(PG, n.dot(KEY_S) * 0.9 + 0.08, new THREE.Color()).lerp(col('#9c2a36', 0.06).multiplyScalar(0.75 + 0.5 * h3(Math.round(v.x * 400), Math.round(v.y * 400), Math.round(v.z * 400))), open); });
        const crown = ell([c.x - 0.006, c.y + 0.036, c.z - 0.004], [0.009, 0.011, 0.009], 1); vpaint(crown, (v, n) => tone4(PG, n.dot(KEY_S) * 0.8 - 0.1, new THREE.Color()));
        parts.push(g, crown);
      }
      yield;
      // vine leaves round it, as he lays them: one at the left going yellow, one up behind, one at the right, one fallen
      parts.push(vineLeaf(V3(JAR.u - 0.27, 0.14, JAR.out + 0.05), V3(-0.35, 0.55, 0.75).normalize(), V3(-1, 0.25, 0.2).normalize(), 0.075, 0.85));
      parts.push(vineLeaf(V3(JAR.u - 0.12, 0.3, JAR.out - 0.07), V3(-0.15, 0.4, 0.9).normalize(), V3(-0.3, 1, 0).normalize(), 0.07, 0.35));
      parts.push(vineLeaf(V3(JAR.u + 0.2, 0.22, JAR.out - 0.03), V3(0.45, 0.45, 0.77).normalize(), V3(0.8, 0.6, 0).normalize(), 0.062, 0.2));
      parts.push(vineLeaf(V3(GRAB.x + 0.005, GRAB.y - 0.05, GRAB.z + 0.01), V3(0.1, 0.75, 0.65).normalize(), V3(0.4, 0.3, -1).normalize(), 0.062, 0.3));      // (a leaf in the hollow under the bunch he takes, so it is not a hole when he has it)
      parts.push(vineLeaf(V3(JAR.u - 0.33, 0.02, JAR.out + 0.16), V3(-0.1, 0.95, 0.3).normalize(), V3(-1, 0, 0.5).normalize(), 0.07, 0.95));
      parts.push(tendril([V3(JAR.u - 0.2, 0.26, JAR.out - 0.06), V3(JAR.u - 0.24, 0.31, JAR.out - 0.04), V3(JAR.u - 0.27, 0.33, JAR.out - 0.02), V3(JAR.u - 0.285, 0.31, JAR.out - 0.025), V3(JAR.u - 0.275, 0.3, JAR.out - 0.035)]));
      parts.push(tendril([V3(JAR.u + 0.17, 0.2, JAR.out + 0.0), V3(JAR.u + 0.23, 0.24, JAR.out + 0.02), V3(JAR.u + 0.27, 0.23, JAR.out + 0.03), V3(JAR.u + 0.28, 0.21, JAR.out + 0.02), V3(JAR.u + 0.27, 0.205, JAR.out + 0.01)]));
      STILL.heap = shape.merge(parts.map(q => (q.index ? q.toNonIndexed() : q)));
    }
    yield;
    // ---- the melon, cut: a slice out of it at the front, and the slice laid by it with its orange flesh to the room
    {
      const MS = T4('#ccb27a', '#98834e', '#615532', '#332d1c', 0.1), MV = T4('#a8a668', '#777840', '#4e5029', '#2c2e18', 0.1), MF = T4('#fac088', '#ee9a58', '#c06a36', '#74381e', 0.06);
      const ribs = 10, rx = MELON.r[0], ry = MELON.r[1], rz = MELON.r[2], W0 = 0.6, W1 = 1.25, WM = (W0 + W1) / 2;      // (the wedge out of it, between these angles)
      const skinAt = (a, b) => { const rib = 1 - 0.035 * Math.pow(Math.abs(Math.cos(a * ribs / 2)), 0.6); return V3(Math.cos(a) * Math.sin(b) * rx * rib, Math.cos(b) * ry, Math.sin(a) * Math.sin(b) * rz * rib); };
      // (the rind: ochre over grey-green, greener down the grooves between the ribs, and the netting a pale lace over it)
      const net = p => { const a = Math.abs(Math.sin(p.x * 210 + 1.7 * Math.sin(p.y * 90))), b = Math.abs(Math.sin(p.z * 210 + 1.7 * Math.sin(p.x * 80))), c = Math.abs(Math.sin(p.y * 210 + 1.7 * Math.sin(p.z * 70))); return ss(1 - Math.min(a, b, c), 0.86, 0.99); };
      const skinCol = (p, n, j = 0) => {
        const k = n.dot(KEY_S) * 0.9 + 0.08 + j, gv = Math.pow(Math.abs(Math.cos(Math.atan2(p.z, p.x) * ribs / 2)), 3), m = n3(p.x * 34 + 2, p.y * 34, p.z * 34);
        return tone4(MS, k, new THREE.Color()).lerp(tone4(MV, k, TMP), ss(gv * 0.8 + (m - 0.5) * 0.9, 0.2, 0.75) * 0.85).lerp(col('#e6dbb0', 0.05), 0.42 * net(p) * ss(n.dot(KEY_S), -0.4, 0.5));
      };
      // (the flesh, by where it is on a cut face: u out from the middle, v up. Orange in fibres from the hollow, paling
      // and then green under the rind; the hollow darker, its seeds pale, and the flesh wet)
      const fleshCol = (u, v, k0) => {
        const e = Math.hypot(u, v), fib = n3(Math.atan2(v, u) * 11, e * 2.2, 3.1), k = k0 + (fib - 0.5) * 0.45, c = tone4(MF, k, new THREE.Color());
        c.lerp(col('#f8c48a', 0.04), ss(e, 0.74, 0.88) * 0.45).lerp(col('#e4d8a0', 0.04), ss(e, 0.87, 0.95) * 0.9).lerp(tone4(MV, k0 + 0.2, TMP), ss(e, 0.975, 1.0) * 0.8);
        return c.lerp(col('#c0682a', 0.05), (1 - ss(e, 0.3, 0.42)) * (0.65 + 0.35 * fib));
      };
      const piece = (a0, a1, NA) => {
        const pos = [], col3 = [], NB = 14, NR = 7, n = V3(), ws = [];
        const push = (q, c) => { pos.push(q.x, q.y, q.z); col3.push(c.r, c.g, c.b); };
        for (let i = 0; i < NA; i++) for (let j = 0; j < NB; j++) {
          const a = [a0 + (a1 - a0) * i / NA, a0 + (a1 - a0) * (i + 1) / NA], b = [Math.PI * j / NB, Math.PI * (j + 1) / NB];
          const q = [skinAt(a[0], b[0]), skinAt(a[1], b[0]), skinAt(a[1], b[1]), skinAt(a[0], b[1])];
          for (const k of [0, 2, 1, 0, 3, 2]) { n.copy(q[k]).divide(V3(rx * rx, ry * ry, rz * rz)).normalize(); push(q[k], skinCol(q[k], n)); }
        }
        // the two cut faces, in rings out from the axis so the flesh can change across them; then his touches on them
        for (const [a, s] of [[a0, -1], [a1, 1]]) {
          const fn = V3(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(s), k0 = fn.dot(KEY_S) * 0.4 + 0.12, H = V3(Math.cos(a) * rx, 0, Math.sin(a) * rz);
          const at = (j, f) => { const b = Math.PI * j / NB, q = skinAt(a, b); return { q: V3(q.x * f, q.y, q.z * f), c: fleshCol(f * Math.sin(b), Math.cos(b), k0) }; };
          for (let j = 0; j < NB; j++) for (let i = 0; i < NR; i++) {
            const A = at(j, i / NR), B2 = at(j, (i + 1) / NR), C = at(j + 1, (i + 1) / NR), E = at(j + 1, i / NR);
            for (const [x, y, z] of [[A, B2, C], [A, C, E]]) for (const w of (s > 0 ? [x, z, y] : [x, y, z])) push(w.q, w.c);
          }
          const on = (u, v) => V3().copy(H).multiplyScalar(u).setY(v * ry);
          for (let i = 0; i < 26; i++) {      // (the fibres, out from the hollow)
            const e = lerp(0.42, 0.86, R()), th = (R() - 0.5) * Math.PI * 0.92, u = e * Math.cos(th), v = e * Math.sin(th), p = on(u, v);
            ws.push({ p, n: fn, dir: on(Math.cos(th), Math.sin(th)).normalize(), l: lerp(0.012, 0.02, R()), w: lerp(0.0025, 0.0045, R()), lift: 0, lean: 0, c: fleshCol(u, v, k0 + (R() - 0.3) * 0.35), tip: 0.06 });
          }
          for (let i = 0; i < 11; i++) {      // (the seeds, lying in to the middle)
            const e = lerp(0.16, 0.34, R()), th = (R() - 0.5) * Math.PI * 0.85, p = on(e * Math.cos(th), e * Math.sin(th));
            ws.push({ p, n: fn, dir: on(Math.cos(th), Math.sin(th)).normalize(), l: lerp(0.008, 0.011, R()), w: 0.0036, lift: 0, lean: 0, c: col('#eedcaa', 0.06), tip: -0.1 });
          }
          for (let i = 0; i < 4; i++) {      // (and where it is wet, the light lying on it)
            const e = lerp(0.45, 0.75, R()), th = lerp(0.1, 0.9, R()), p = on(e * Math.cos(th), e * Math.sin(th));
            ws.push({ p, n: fn, dir: on(-Math.sin(th), Math.cos(th)).normalize(), l: lerp(0.008, 0.014, R()), w: 0.003, lift: 0, lean: 0, c: col('#ffdcb2', 0.03), tip: 0 });
          }
        }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col3, 3)); g.computeVertexNormals();
        return shape.merge([g, dabs(ws)]);
      };
      const body = piece(W1, W0 + TAU, 40);
      const ws = coatEll([0, 0, 0], [rx, ry, rz], 190, { tone: skinCol, flow: () => V3(0, 1, 0), l: [0.02, 0.042], w: [0.008, 0.014], lift: [0, 0.02], swirl: 0.35, jit: 0.3, keep: p => { const a = ((Math.atan2(p.z, p.x) % TAU) + TAU) % TAU; return !(a > W0 - 0.08 && a < W1 + 0.08) && p.y > -ry * 0.6; } });
      ws.push({ p: V3(HL.x * rx, HL.y * ry, HL.z * rz).multiplyScalar(1.01), n: HL, dir: V3(1, 0.3, 0).normalize(), l: 0.022, w: 0.011, lift: 0, lean: 0, c: col('#ece2c0', 0.04), tip: 0 });
      const g = shape.merge([dabs(ws), body]); g.rotateY(-0.15); g.translate(MELON.u, ry * 0.96, MELON.out);
      STILL.melon = g;
      // the slice: turned so that one cut face looks out to the room, tipped back a little, laid against the melon's right
      const sl = piece(W0, W1, 8); sl.translate(-Math.cos(WM) * rx * 0.35, 0, -Math.sin(WM) * rz * 0.35);
      sl.rotateY(W1 - 0.25); sl.rotateX(-0.25); sl.translate(MELON.u + 0.085, ry * 0.9, MELON.out + 0.075);
      STILL.slice = sl;
    }
    yield;
    // ---- the loose peaches, and the cut one in front, its stone and its red heart
    STILL.peach = shape.merge(peach(V3(0, 0.94, 0).multiplyScalar(PR), PR, V3(-0.35, 0.4, 0.8), 46).map(q => (q.index ? q.toNonIndexed() : q)));      // (one shape for the three loose ones)
    {
      const r = 0.046, g = own(new THREE.SphereGeometry(r, 20, 10, 0, TAU, 0, Math.PI / 2), GREY); g.scale(1, 0.85, 1);
      const sk = own(new THREE.RingGeometry(0.0004, r, 24, 7), GREY); sk.rotateX(-Math.PI / 2);
      vpaint(g, (v, n) => tone4(PE, -n.y * 0.5 + n.dot(KEY_S) * 0.4, new THREE.Color()).lerp(tone4(BL, n.dot(KEY_S) * 0.6, TMP), 0.6)); g.rotateX(Math.PI); g.translate(0, r * 0.85, 0);
      // (its cut face: golden flesh, paler under the skin, the red bleeding out from the stone in streaks; and the
      // stone in it, brown and furrowed)
      vpaint(sk, (v) => {
        const rr = Math.hypot(v.x, v.z) / r, an = Math.atan2(v.z, v.x), m = n3(Math.cos(an) * 2.2 + 5, Math.sin(an) * 2.2, rr * 2.5), fib = Math.pow(0.5 + 0.5 * Math.sin(an * 11 + m * 6), 2);
        const red = (1 - ss(rr, 0.3, 0.5 + 0.28 * m)) * (0.5 + 0.5 * fib);
        return new THREE.Color(col('#efbc6c', 0.05)).lerp(col('#f6d898', 0.04), ss(rr, 0.62, 0.9) * 0.7).lerp(col('#dc7c48', 0.04), ss(red, 0.05, 0.5) * 0.7).lerp(col('#a8302c', 0.04), ss(red, 0.5, 1) * 0.85).lerp(col('#c4644a', 0.04), ss(rr, 0.93, 0.99));
      });
      sk.translate(0, r * 0.85 + 0.001, 0);
      const stone = ell([0.004, r * 0.85 + 0.004, 0.002], [r * 0.3, r * 0.13, r * 0.4], 2);
      { const q = stone.attributes.position, C0 = V3(0.004, r * 0.85 + 0.004, 0.002), v = V3(); for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i).sub(C0); v.multiplyScalar(1 + 0.22 * (n3(v.x * 700 + 9, v.y * 700, v.z * 700) - 0.5)).add(C0); q.setXYZ(i, v.x, v.y, v.z); } stone.computeVertexNormals(); }
      vpaint(stone, (v, n) => tone4(T4('#a0603e', '#764028', '#4c2a1a', '#28160e', 0.06), n.dot(KEY_S) * 0.8 + 0.1 - 0.35 * n3(v.x * 900, v.y * 900, v.z * 900), new THREE.Color()));
      const tilt = new THREE.Matrix4().makeRotationX(0.32); g.applyMatrix4(tilt); sk.applyMatrix4(tilt); stone.applyMatrix4(tilt);
      STILL.cut = shape.merge([g, sk, stone]);
    }

    yield;
    // ---------------------------------------------------------- the still life's rig
    const stillMat = this.makeMat(L, 'oudry-still', false);
    let sv = 0; const sGeos = [STILL.ledge, STILL.jar, STILL.heap, STILL.melon, STILL.slice, STILL.peach, STILL.cut];
    for (const g of sGeos) sv += g.attributes.position.count;
    const rig = this.rig = L.rig(16, sv + 16, stillMat);
    rig.mesh.position.copy(L.floor(0, 0)); rig.mesh.rotation.y = L.yawOut;
    const sadd = g => { const i = rig.add(typeof g === 'number' ? g : rig.geo(g)); rig.show(i, false); return i; }, pg = rig.geo(STILL.peach);
    this.I = { ledge: sadd(STILL.ledge), jar: sadd(STILL.jar), heap: sadd(STILL.heap), melon: sadd(STILL.melon), slice: sadd(STILL.slice), peaches: PEACH.map(() => sadd(pg)), cut: sadd(STILL.cut) };
    this.I.peach = this.I.peaches[ESC];
    const M = this.s.t;
    for (const k of ['ledge', 'jar', 'heap', 'melon', 'slice']) rig.mat(this.I[k], M.identity());
    PEACH.forEach(([u, o, r], i) => rig.mat(this.I.peaches[i], M.makeRotationY([0.1, -0.5, 0.7][i]).scale(this.s.c.setScalar(r / PR)).setPosition(u, 0, o)));
    rig.mat(this.I.cut, M.makeRotationY(0.3).setPosition(CUT[0], 0, CUT[1]));
    this.sAll = [this.I.ledge, this.I.jar, this.I.heap, this.I.melon, this.I.slice, ...this.I.peaches, this.I.cut];

    yield;
    // ================================================================ THE MONKEY (a rig of his own)
    // His coat as Oudry paints it: an olive brown, darker along the back and down the legs, the light catching a dull gold
    // on the shoulders and the flank; grizzled; the belly and the inside of the limbs a paler grey-buff; the hands and feet
    // dark; the face black, with a pale band over the brow and a white ruff round the cheeks.
    const KEY_M = KEY_S.clone().applyAxisAngle(V3(0, 1, 0), -(-Math.PI / 2 + 0.3));      // (his light, in his own terms as he crouches at the edge)
    const FUR = T4('#b39858', '#7e693a', '#4d4024', '#282114'), GOLD = T4('#cdb26c', '#a08746', '#6a5630', '#382e1a'), BELLY = T4('#aaa088', '#7e7660', '#555040', '#2e2b22');
    const DARK = T4('#62584a', '#3e372e', '#26211c', '#141110'), FACE = T4('#6c645b', '#3d3833', '#221f1c', '#100e0d', 0.05), RUFF = T4('#efeadc', '#cdc7b6', '#9a9484', '#605c52', 0.05);
    const furTone = (p, n, j = 0, into = new THREE.Color()) => {
      const k = lit(KEY_M, n, j, 0.25) + (n3(p.x * 40 + 3, p.y * 40 + 1, p.z * 40 + 5) - 0.5) * 0.24;
      tone4(FUR, k, into);
      const gold = ss(n.y + (n3(p.x * 25, p.y * 25 + 7, p.z * 25) - 0.5) * 0.8, 0.1, 0.8) * ss(p.z, -0.2, 0.08) * 0.6;      // (gold over the shoulders and forequarters)
      if (gold > 0.01) into.lerp(tone4(GOLD, k, TMP), gold);
      const bel = ss(-n.y, 0.25, 0.75); if (bel > 0.01) into.lerp(tone4(BELLY, k + 0.15, TMP), bel * 0.75);
      return into;
    };
    const limbTone = (k0, inner) => (p, n, j = 0) => { const k = lit(KEY_M, n, j, 0.2) + k0 + (n3(p.x * 50, p.y * 50, p.z * 50) - 0.5) * 0.2; const c = tone4(FUR, k, new THREE.Color()); if (inner) c.lerp(tone4(BELLY, k, TMP), inner * ss(-n.x * inner, 0.2, 0.8)); return c; };
    const M_ = {};
    const vp = (g, fn) => vpaint(g, (v, n) => fn(v, n).multiplyScalar(0.88));
    // (his fur, as Oudry lays it: long soft strokes along the lie of the hair that close the form, and over them finer, lighter
    // hairs; only along the spine and under the belly does it stand off him)
    const FURA = { l: [0.026, 0.04], w: [0.008, 0.012], lift: [0.01, 0.05], swirl: 0.22, jit: 0.1, tip: 0.06 };
    const FURB = { l: [0.02, 0.034], w: [0.0022, 0.0038], lift: [0.03, 0.1], swirl: 0.3, shift: 0.07, jit: 0.18, tip: 0.16 };
    // ---- the trunk: a narrow deep chest, a slim waist, round haunches; the hair running back and down
    {
      const ST = [[-0.19, 0.012, 0, 0, 0, 2], [-0.176, 0.014, 0.042, 0.04, 0.044, 2.2], [-0.145, 0.014, 0.064, 0.058, 0.06, 2.3], [-0.095, 0.01, 0.066, 0.06, 0.06, 2.2],
        [-0.03, 0.004, 0.056, 0.054, 0.056, 2.1], [0.035, 0.006, 0.058, 0.058, 0.068, 2.1], [0.095, 0.01, 0.064, 0.062, 0.076, 2.2], [0.145, 0.014, 0.06, 0.058, 0.07, 2.2], [0.182, 0.02, 0.045, 0.045, 0.05, 2.1], [0.2, 0.024, 0, 0, 0, 2]];
      const at = skinAt(ST), parts = [vp(loft(ST, 22, 16), furTone)];
      const bumps = [[[0.046, 0.02, 0.135], [0.03, 0.04, 0.04]], [[-0.046, 0.02, 0.135], [0.03, 0.04, 0.04]], [[0.044, 0.004, -0.13], [0.03, 0.05, 0.05]], [[-0.044, 0.004, -0.13], [0.03, 0.05, 0.05]]];
      for (const [C, Rr] of bumps) parts.push(vp(ell(C, Rr, 1), furTone));
      const flow = (p, n) => V3(0.3 * Math.sign(p.x) * Math.max(0, n.y), -0.35 - 0.6 * ss(-n.y, -0.2, 0.6), -1);
      const ws = [];
      ws.push(...coatSkin(at, 390, { tone: furTone, flow, ...FURA, w: [0.0105, 0.015] }));
      ws.push(...coatSkin(at, 190, { tone: furTone, flow, ...FURB }));
      for (const [C, Rr] of bumps) ws.push(...coatEll(C, Rr, 22, { tone: furTone, flow, ...FURA, keep: (p, n) => n.y > -0.4 }));
      ws.push(...coatSkin(at, 60, { tone: furTone, f: [0.06, 0.95], keep: (p, n) => n.y > 0.8, flow: V3(0, 0.2, -1), l: [0.018, 0.028], w: [0.0025, 0.0045], lift: [0.1, 0.25], swirl: 0.4 }));
      ws.push(...coatSkin(at, 44, { tone: furTone, f: [0.15, 0.85], keep: (p, n) => n.y < -0.75, flow: V3(0, -1, -0.4), l: [0.022, 0.034], w: [0.003, 0.006], lift: [0.15, 0.35], swirl: 0.35, shift: -0.04 }));
      parts.unshift(dabs(ws));
      M_.trunk = shape.merge(parts.map(q => (q.index ? q.toNonIndexed() : q)));
    }
    yield;
    // ---- the neck: from the shoulders, along +z, NL long at rest (scaled to reach the head)
    {
      const ST = [[-0.03, -0.01, 0, 0, 0, 2], [-0.012, -0.008, 0.044, 0.046, 0.05, 2.2], [0.03, -0.004, 0.04, 0.042, 0.046, 2.2], [0.07, 0, 0.036, 0.038, 0.04, 2.1], [0.085, 0.002, 0, 0, 0, 2]];
      const at = skinAt(ST), flow = () => V3(0, -0.5, -1);
      const ws = coatSkin(at, 100, { tone: furTone, flow, ...FURA, w: [0.0095, 0.014] });
      ws.push(...coatSkin(at, 50, { tone: furTone, flow, ...FURB }));
      M_.neck = shape.merge([dabs(ws), vp(loft(ST, 8, 12), furTone)]);
    }
    yield;
    // ---- the head, from its middle, +z the face: a round crown; the face black and narrow, the muzzle short; a pale band
    // over the brow; the eyes amber, close under it; and the white ruff about the cheeks, swept back
    {
      const KH = V3(-0.35, 0.65, 0.68).normalize();      // (the light on his face as he looks out to us)
      const faceAmt = v => ss(v.z, 0.004, 0.028) * (1 - ss(v.y, 0.018, 0.03)) * (1 - ss(Math.abs(v.x), 0.022, 0.032));
      const faceTone = (n, j = 0) => tone4(FACE, n.dot(KH) * 0.9 + 0.12 * n.y + j, new THREE.Color());
      const headTone = (v, n, j = 0) => { const c = furTone(v, n, j), f = faceAmt(v), cap = ss(v.z, -0.03, 0.02) * ss(v.y, 0.0, 0.025) * 0.5; if (cap > 0) c.lerp(tone4(DARK, n.dot(KH) * 0.8 + j, TMP), cap); if (f > 0) c.lerp(faceTone(n, j + 0.05), f); return c; };
      const crown = ell([0, 0.012, -0.012], [0.043, 0.041, 0.046], 3); vpaint(crown, headTone);
      const muz = ell([0, -0.014, 0.033], [0.0135, 0.0115, 0.0115], 2); vpaint(muz, (v, n) => faceTone(n, 0.08));
      const bridge = ell([0, -0.003, 0.033], [0.0095, 0.016, 0.0095], 2); vpaint(bridge, (v, n) => faceTone(n, 0.12));
      const brow = ell([0, 0.015, 0.03], [0.026, 0.008, 0.011], 2); vpaint(brow, (v, n) => faceTone(n, 0.2));
      const cheeks = [1, -1].map(sx => { const g = ell([sx * 0.016, -0.006, 0.024], [0.0135, 0.0145, 0.0105], 1); return vpaint(g, (v, n) => faceTone(n, 0.04)); });
      // the eyes: an amber almond, a dark pupil, one small light, set in under the brow
      const eyes = [];
      for (const sx of [1, -1]) {
        const E0 = [sx * 0.0122, 0.0058, 0.0372], g = own(new THREE.SphereGeometry(1, 12, 8), GREY); g.scale(0.0068, 0.0056, 0.0036); g.rotateZ(sx * 0.2); g.translate(E0[0], E0[1], E0[2]);
        vpaint(g, v => { const d = Math.hypot((v.x - E0[0]) / 0.0068, (v.y - E0[1]) / 0.0056); return new THREE.Color(col('#c4963a', 0.04)).lerp(col('#6e4418', 0.04), ss(d, 0.45, 0.95) * 0.6).lerp(col('#100a06', 0.02), 1 - ss(d, 0.26, 0.4)); });
        eyes.push(g, dabs([{ p: V3(E0[0] - 0.0018, E0[1] + 0.0016, E0[2] + 0.0036), n: V3(0, 0.2, 1).normalize(), dir: V3(1, 0.3, 0).normalize(), l: 0.0019, w: 0.0016, lift: 0, lean: 0, c: col('#f2eee0', 0.02), tip: 0 }]));
      }
      const ears = [1, -1].map(sx => vpaint(ell([sx * 0.041, 0.014, -0.012], [0.006, 0.012, 0.01], 1), (v, n) => tone4(DARK, n.dot(KH) * 0.7, new THREE.Color())));
      const ws = [];
      // the crown and the back of the head: short olive hair, laid back
      const keepCrown = p => faceAmt(p) < 0.15 && (p.z < 0.018 || p.y > 0.024 || Math.abs(p.x) > 0.03);
      ws.push(...coatEll([0, 0.012, -0.012], [0.043, 0.041, 0.046], 190, { tone: headTone, flow: () => V3(0, 0.15, -1), l: [0.013, 0.02], w: [0.005, 0.008], lift: [0.02, 0.07], swirl: 0.3, jit: 0.1, keep: keepCrown }));
      ws.push(...coatEll([0, 0.012, -0.012], [0.045, 0.043, 0.048], 90, { tone: headTone, flow: () => V3(0, 0.1, -1), l: [0.012, 0.019], w: [0.0018, 0.0032], lift: [0.04, 0.12], swirl: 0.4, shift: 0.07, jit: 0.18, keep: keepCrown }));
      // the pale band over the brow
      for (let i = 0; i < 34; i++) { const a = (i / 33 - 0.5) * 1.7, p = V3(Math.sin(a) * 0.034, 0.025 + 0.002 * R(), Math.cos(a) * 0.03 - 0.002), n = V3(Math.sin(a), 0.7, Math.cos(a)).normalize(); const d = dab(p, n, { ...D, tone: (pp, nn, j) => tone4(RUFF, nn.dot(KH) * 0.7 + 0.15 + j, new THREE.Color()), flow: V3(Math.cos(a) * Math.sign(a || 1), 0.3, -0.3), l: [0.008, 0.012], w: [0.0022, 0.0035], lift: [0.02, 0.08], swirl: 0.25, jit: 0.12 }); if (d) ws.push(d); }
      // the white ruff: long pale hairs from the cheeks, swept back and out round the jaw, the light on the near ones
      for (const sx of [1, -1]) for (let i = 0; i < 66; i++) {
        const a = lerp(-1.25, 0.85, R()), rr = 0.028 + 0.008 * R(), p = V3(sx * (rr * Math.cos(a) + 0.002), -0.006 + rr * 0.8 * Math.sin(a), 0.017 - 0.016 * R()), n = V3(sx * Math.cos(a), Math.sin(a) * 0.6, 0.3).normalize();
        const d = dab(p, n, { ...D, tone: (pp, nn, j) => tone4(RUFF, nn.dot(KH) * 0.75 + 0.14 + j, new THREE.Color()), flow: V3(sx * 0.55, -0.15 + 0.4 * Math.sin(a), -1), l: [0.02, 0.034], w: [0.0025, 0.0055], lift: [0.08, 0.22], swirl: 0.2, jit: 0.2 }); if (d) ws.push(d);
      }
      ws.push(...coatEll([0, -0.03, 0.012], [0.022, 0.011, 0.02], 34, { tone: (pp, nn, j) => tone4(RUFF, nn.dot(KH) * 0.55 + j - 0.05, new THREE.Color()), flow: V3(0, -0.6, -1), l: [0.014, 0.022], w: [0.0022, 0.0045], lift: [0.08, 0.22], keep: (p, n) => n.y < 0 }));
      M_.head = shape.merge([dabs(ws), crown, muz, bridge, brow, ...cheeks, ...eyes, ...ears].map(q => (q.index ? q.toNonIndexed() : q)));
      M_.jaw = vpaint(ell([0, -0.024, 0.028], [0.0105, 0.006, 0.011], 2), (v, n) => faceTone(n, 0));
    }
    yield;
    // ---- limbs: two bones each, the joint rounded; dark hands and feet with their long fingers
    {
      const limb = (len, r0, r1, n, tone) => {
        const core = vp(bone(len, r0 * 0.9, r1 * 0.9, 8), tone), knob = vp(ell([0, 0, 0], [r0 * 0.95, r0 * 0.95, r0 * 0.95], 1), tone);
        const ws = coatBone(len, r0 * 0.9, r1 * 0.9, n, { tone, flow: V3(0, -1, -0.15), ...FURA, l: [0.024, 0.036], w: [0.009, 0.013] });
        ws.push(...coatBone(len, r0 * 0.92, r1 * 0.92, Math.round(n * 0.3), { tone, flow: V3(0, -1, -0.1), ...FURB, lift: [0.02, 0.07] }));
        ws.push(...coatEll([0, 0, 0], [r0, r0, r0], 12, { tone, flow: V3(0, -1, 0), ...FURA, l: [0.018, 0.026] }));
        return shape.merge([dabs(ws), core, knob].map(q => (q.index ? q.toNonIndexed() : q)));
      };
      M_.upF = limb(LEN[1][0] / K, 0.021, 0.015, 72, limbTone(0.02, 0.6)); M_.loF = limb(LEN[1][1] / K, 0.015, 0.0105, 56, limbTone(-0.08, 0.5));
      M_.upH = limb(LEN[0][0] / K, 0.031, 0.018, 90, limbTone(0.0, 0.6)); M_.loH = limb(LEN[0][1] / K, 0.017, 0.0115, 60, limbTone(-0.1, 0.5));
      const handTone = (v, n) => tone4(DARK, n.dot(V3(-0.3, 0.8, 0.5).normalize()) * 0.8 + 0.08, new THREE.Color());
      // a hand, from the wrist: +z the fingers, +y its back; the fingers together, a little curled
      const hand = (L0, W0, fl) => {
        const parts = [vpaint(ell([0, 0.003, L0 * 0.34], [W0, 0.0068, L0 * 0.38], 1), handTone)];
        for (let i = 0; i < 4; i++) {
          const x = lerp(-W0 * 0.7, W0 * 0.7, i / 3), ln = L0 * (0.34 + 0.08 * (1 - Math.abs(i - 1.5) / 1.5)), z0 = L0 * 0.62, c = new THREE.CatmullRomCurve3([V3(x, 0.002, z0), V3(x, 0.0, z0 + ln * 0.55), V3(x, -fl * 0.6, z0 + ln * 0.9), V3(x, -fl, z0 + ln)]);
          parts.push(vpaint(own(new THREE.TubeGeometry(c, 5, 0.0033, 5, false), GREY), handTone));
        }
        const th = new THREE.CatmullRomCurve3([V3(W0 * 0.9, 0, L0 * 0.3), V3(W0 * 1.25, -0.003, L0 * 0.46), V3(W0 * 1.15, -0.006, L0 * 0.58)]);
        parts.push(vpaint(own(new THREE.TubeGeometry(th, 4, 0.0035, 5, false), GREY), handTone));
        // the fur comes down over the back of the wrist
        const ws = coatEll([0, 0.006, 0.0], [W0 * 1.1, 0.011, 0.016], 16, { tone: limbTone(-0.1, 0), flow: V3(0, 0, 1), ...FURA, l: [0.014, 0.02], keep: (p, n) => n.y > -0.2 });
        parts.push(dabs(ws));
        return shape.merge(parts.map(q => (q.index ? q.toNonIndexed() : q)));
      };
      M_.hand = hand(0.05, 0.0125, 0.008); M_.foot = hand(0.075, 0.014, 0.007);
    }
    yield;
    // ---- the tail: one tapering length per segment, the hair laid towards its tip, darker towards the end
    const tailGeos = [];
    for (let i = 0; i < TN; i++) {
      const r0 = TR(i), r1 = TR(i + 1), len = TL0 * 1.18, k0 = -0.05 - 0.25 * i / TN;
      const tone = (p, n, j = 0) => { const c = limbTone(k0, 0)(p, n, j); return c.multiplyScalar(1 - 0.25 * i / TN); };
      const core = vp(bone(len, r0 * 0.9, r1 * 0.9, 6), tone), knob = vp(ell([0, 0, 0], [r0 * 0.92, r0 * 0.92, r0 * 0.92], 0), tone);
      const ws = coatBone(len, r0 * 0.9, r1 * 0.9, Math.round(lerp(22, 11, i / TN)), { tone, flow: V3(0, -1, 0), l: [0.018, 0.028], w: [lerp(0.008, 0.0045, i / TN), lerp(0.012, 0.0065, i / TN)], lift: [0.04, 0.14], swirl: 0.25 });
      ws.push(...coatBone(len, r0 * 0.92, r1 * 0.92, Math.round(lerp(12, 6, i / TN)), { tone, flow: V3(0, -1, 0), l: [0.014, 0.022], w: [0.0025, 0.004], lift: [0.08, 0.22], swirl: 0.35, shift: 0.04, jit: 0.2 }));
      tailGeos.push(shape.merge([dabs(ws), core, knob].map(q => (q.index ? q.toNonIndexed() : q))));
    }
    yield;
    // ---- the white bunch he takes, from its stalk; and single grapes (four he will eat, three that fall)
    {
      const parts = [], top = V3(0, 0, 0);
      const st = new THREE.CatmullRomCurve3([V3(0, 0.012, 0), V3(0.004, 0.004, 0.002), V3(0, -0.012, 0)]); parts.push(vpaint(own(new THREE.TubeGeometry(st, 4, 0.0022, 4, false), GREY), () => col('#6a5a34', 0.08)));
      for (let i = 0; i < 34; i++) {
        const t = Math.pow((i + R() * 0.8) / 34, 0.85), rad = 0.032 * (1 - 0.7 * t) * Math.sqrt(0.4 + 0.6 * R()), a = i * 2.4 + R() * 0.6, r = lerp(0.0105, 0.0125, R());
        parts.push(...grape(V3(Math.cos(a) * rad, -0.012 - t * 0.1, Math.sin(a) * rad), r, WG, 0.9, (R() - 0.5) * 0.12, i % 3 !== 0));      // (a third of them full: the bunch is small, and moving)
      }
      parts.push(dabs([{ p: V3(0.012, 0.0, 0.0), n: V3(0.3, 0.6, 0.7).normalize(), dir: V3(1, 0.4, 0).normalize(), l: 0.04, w: 0.024, lift: 0.1, lean: 0.2, c: col('#8a7a3e', 0.1), tip: 0.1 }]));
      M_.bunch = shape.merge(parts.map(q => (q.index ? q.toNonIndexed() : q)));
      M_.grape = shape.merge(grape(V3(0, 0, 0), 0.012, WG, 0.9, 0).map(q => (q.index ? q.toNonIndexed() : q)));
      M_.grapeLo = shape.merge(grape(V3(0, 0, 0), 0.012, WG, 0.9, 0, true).map(q => (q.index ? q.toNonIndexed() : q)));
    }

    yield;
    // ---------------------------------------------------------- the monkey's rig
    for (const n of ['trunk', 'neck', 'head', 'jaw', 'upH', 'loH', 'upF', 'loF', 'hand', 'foot']) M_[n].scale(K, K, K);
    for (const g of tailGeos) g.scale(K, K, K);
    const monMat = this.makeMat(L, 'oudry-monkey', true);
    const NAMES = ['trunk', 'neck', 'head', 'jaw', 'upH', 'loH', 'upF', 'loF', 'hand', 'foot', 'bunch', 'grape', 'grapeLo'];
    let mv = 0; for (const n of NAMES) mv += M_[n].attributes.position.count; for (const g of tailGeos) mv += g.attributes.position.count;
    const mon = this.mon = L.rig(48, mv + 16, monMat);
    mon.mesh.position.copy(L.floor(0, 0)); mon.mesh.rotation.y = L.yawOut;
    const gi = {}; for (const n of NAMES) gi[n] = mon.geo(M_[n]);
    const inst = n => { const i = mon.add(gi[n]); mon.show(i, false); return i; };
    const tg = tailGeos.map(g => mon.geo(g));
    this.M = { trunk: inst('trunk'), neck: inst('neck'), head: inst('head'), jaw: inst('jaw'),
      up: [inst('upH'), inst('upF'), inst('upH'), inst('upF')], lo: [inst('loH'), inst('loF'), inst('loH'), inst('loF')], end: [inst('foot'), inst('hand'), inst('foot'), inst('hand')],
      tail: tg.map(g => { const i = mon.add(g); mon.show(i, false); return i; }), bunch: inst('bunch'), eat: [inst('grape'), inst('grape'), inst('grape'), inst('grape')], fall: [inst('grapeLo'), inst('grapeLo'), inst('grapeLo')] };
    this.mAll = [this.M.trunk, this.M.neck, this.M.head, this.M.jaw, ...this.M.up, ...this.M.lo, ...this.M.end, ...this.M.tail];
    // the way he comes
    const c = new THREE.CatmullRomCurve3(WAY.map(([u, o]) => V3(u, 0, o)), false, 'centripetal'); c.arcLengthDivisions = 200; c.updateArcLengths();
    this.way = { curve: c, len: c.getLength() };
    const Ls = STRIDE; this.way.off = 0.012 - (this.way.len / Ls) % 1;
    T.arr = T_GO + this.way.len / SPEED;
    T.set = T.arr + 0.55; T.look = T.arr + 0.25; T.peek = T.arr + 1.15; T.look2 = T.arr + 1.6; T.coil = T.arr + 1.7; T.sn = T.arr + 2.05;
    T.grip = T.sn + 0.17; T.up = T.sn + 0.27; T.held = T.sn + 0.6; T.sit = [T.sn + 0.5, T.sn + 1.35]; T.eat = T.sn + 1.55; T.EAT = 2.6;
    this.P = { x: 0, z: 0, yaw: 0, bx: 0, by: HB, bz: 0, pitch: 0, roll: 0, feet: [V3(), V3(), V3(), V3()], free: [0, 0, 0, 0], pole: [V3(0, 0, 1), V3(0, 0, -1), V3(0, 0, 1), V3(0, 0, -1)],
      head: { yaw: 0, pitch: 0.2, roll: 0 }, look: { x: 0, y: 0, z: 0, w: 0 }, jaw: 0, tail: Array.from({ length: TN }, () => [0, 0]), vis: false, bunch: 0, eat: -1, eatK: 0 };
    this.tv = [0, 0];
    this.fallen = [[-0.2, 0.0, 0.62, 0.0], [-0.12, 0.0, 0.66, 0.0], [-0.16, 0.0, 0.58, 0.0]];
    this.cam = V3(this.stage.cam.side, this.stage.cam.height, this.stage.cam.dist);
  },

  // The paint both rigs are drawn with: his colours, a matt surface, glowing a little in itself (the gallery is dark at
  // night). The still life rises out of the ground in flakes of paint (uLevel: everything above that height, give or take a
  // flake, is not there yet); the monkey gathers in flakes all over at once, and goes the same way (uGather: how much of him).
  makeMat(L, key, gate) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xffffff, emissiveIntensity: 0.36, side: THREE.DoubleSide });
    const u = this.gu;
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, { uO: u.uO, uAx: u.uAx, uLevel: u.uLevel, uGather: u.uGather });
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uO; uniform vec4 uAx; uniform float uLevel, uGather;')
        .replace('#include <map_fragment>', `#include <map_fragment>
  { vec2 lq = lifeP.xz - uO.xz; float su = dot(lq, uAx.xy), so = dot(lq, uAx.zw), hy = lifeP.y - uO.y;
    vec3 cell = floor(lifeP * 190.0); float hs = fract(sin(dot(cell, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
    if (hy > uLevel + (hs - 0.5) * 0.07) discard;
    ${gate ? 'if (hs > uGather) discard;' : ''} }`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= vColor.rgb;');
    };
    m.customProgramCacheKey = () => key;
    return m;
  },

  hideAll() {
    if (this.done !== true) return;
    for (const i of this.sAll) this.rig.show(i, false);
    for (const i of [...this.mAll, this.M.bunch, ...this.M.eat, ...this.M.fall]) this.mon.show(i, false);
    this.sOn = false; this.mOn = false;
    this.earth.visible = false; this.gu.uSpread.value = 0; this.gu.uLevel.value = 9; this.gu.uGather.value = 0;
  },
  start(L) {
    this.off = 0; this.hideAll(); this.lastT = -1; this.lastShow = 0; this.leap = null; this.lastN = [-99, -99, -99, -99];
    // (no caption over the show: it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
  },
  back(L) {
    // where he is now, so the leap home can start from there
    const P = this.P; if (!P || !this.live()) { this.leap = null; return; }
    this.leap = { x: P.x, z: P.z, yaw: P.yaw, by: P.by, pitch: P.pitch, vis: P.vis && (this.lastShow || 0) > G_IN[1] };
  },
  end(L) { this.hideAll(); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hideAll(); TOLD = false; },

  // ---------------------------------------------------------------- walking
  wayAt(w, s, o) {
    // (the tangent by two points either side, into vectors of our own: three's getTangentAt makes two new ones a call)
    const S = this.s, c = w.curve, u = c.getUtoTmapping(clamp01(s / w.len)); c.getPoint(u, S.a);
    c.getPoint(Math.min(1, u + 1e-4), S.b); c.getPoint(Math.max(0, u - 1e-4), S.tb); S.b.sub(S.tb).normalize();
    if (s < 0) S.a.addScaledVector(S.b, s); else if (s > w.len) S.a.addScaledVector(S.b, s - w.len);
    o.x = S.a.x; o.z = S.a.z; o.yaw = Math.atan2(S.b.x, S.b.z); return o;
  },
  print(w, j, n, into) {
    const Ls = STRIDE, o = this.wayAt(w, (n - w.off - PHASE[j]) * Ls, this.s.w2), lx = TRACK[j][0], lz = TRACK[j][1] + DUTY * Ls / 2, c = Math.cos(o.yaw), s = Math.sin(o.yaw);
    return into.set(o.x + c * lx + s * lz, TOP, o.z - s * lx + c * lz);
  },
  feet(w, s, P) {
    const Ls = STRIDE; this.nowN = this.nowN || [0, 0, 0, 0];
    for (let j = 0; j < 4; j++) {
      const x = s / Ls + w.off + PHASE[j], n = Math.floor(x), c = x - n, f = P.feet[j];
      this.print(w, j, n, f);
      if (c > DUTY) { const q = (c - DUTY) / (1 - DUTY); f.lerp(this.print(w, j, n + 1, this.s.c), sm(q)); f.y = TOP + (j % 2 ? 0.03 : 0.026) * Math.sin(Math.PI * q); }
      this.nowN[j] = n;
    }
    return s / Ls + w.off;
  },

  // ---------------------------------------------------------------- the monkey, put where his pose says
  ik(H, F, a, b, pole, J) {
    const S = this.s, dir = S.x.subVectors(F, H); let d = dir.length(); dir.multiplyScalar(1 / Math.max(d, 1e-5));
    const far = (a + b) * 0.998, near = Math.abs(a - b) + 0.004; if (d > far) { d = far; F.copy(H).addScaledVector(dir, d); } else if (d < near) { d = near; F.copy(H).addScaledVector(dir, d); }
    const d1 = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - d1 * d1)), perp = S.y.copy(pole).addScaledVector(dir, -pole.dot(dir));
    if (perp.lengthSq() < 1e-8) perp.set(0, 0, 1); perp.normalize();
    return J.copy(H).addScaledVector(dir, d1).addScaledVector(perp, h);
  },
  boneY(M, o, dir, lat, k = 1) { const S = this.s, y = S.y.copy(dir).normalize().negate(), x = S.x.copy(lat).addScaledVector(y, -lat.dot(y)).normalize(), z = S.z.crossVectors(x, y); return M.makeBasis(x, y, z).scale(S.sc.setScalar(k)).setPosition(o); },
  // a hand or foot at o: lying flat with its fingers the way he faces (free 0), or carried on along the forearm (free 1)
  endMat(M, o, fwdFlat, along, free) {
    const S = this.s, z = S.z.copy(fwdFlat).lerp(along, free).normalize(), x = S.x.crossVectors(S.up, z); if (x.lengthSq() < 1e-6) x.set(1, 0, 0); x.normalize();
    const y = S.y.crossVectors(z, x).normalize(); return M.makeBasis(x, y, z).setPosition(o);
  },
  put(L) {
    const S = this.s, P = this.P, rig = this.mon, I = this.M;
    if (P.vis !== this.mOn) { this.mOn = P.vis; for (let i = 0; i < this.mAll.length; i++) rig.show(this.mAll[i], P.vis); }
    if (!P.vis) return;
    S.root.makeRotationY(P.yaw).setPosition(P.x, TOP, P.z);
    S.loc.makeRotationFromEuler(S.e.set(P.pitch, 0, P.roll, 'YXZ')).setPosition(P.bx, P.by, P.bz);
    S.body.multiplyMatrices(S.root, S.loc); rig.mat(I.trunk, S.body);
    const lat = S.lat.setFromMatrixColumn(S.root, 0).normalize(), fwd = S.fwd.setFromMatrixColumn(S.root, 2).normalize();
    for (let j = 0; j < 4; j++) {
      const H = S.H.set(ROOT[j][0], ROOT[j][1], ROOT[j][2]).applyMatrix4(S.body), F = S.F.copy(P.feet[j]);
      const pole = S.d.copy(P.pole[j]).applyAxisAngle(S.up, P.yaw);
      this.ik(H, F, LEN[j][0], LEN[j][1], pole, S.J);
      rig.mat(I.up[j], this.boneY(S.t, H, S.a.subVectors(S.J, H), lat));
      rig.mat(I.lo[j], this.boneY(S.t, S.J, S.a.subVectors(F, S.J), lat));
      const M = j === 1 ? S.hand[0] : j === 3 ? S.hand[1] : S.t;
      this.endMat(M, F, fwd, S.a.subVectors(F, S.J).normalize(), P.free[j]);
      rig.mat(I.end[j], M);
    }
    // the neck from the shoulders to the head; the head, held level as he moves, turned to what he looks at
    const N0 = S.a.set(NECK[0], NECK[1], NECK[2]).applyMatrix4(S.body), PV = S.b.set(PIVOT[0], PIVOT[1], PIVOT[2]).applyMatrix4(S.body), hd = P.head;
    let hy = P.yaw + hd.yaw, hp = hd.pitch;
    if (P.look.w > 0.001) {
      const dx = P.look.x - PV.x, dy = P.look.y - PV.y, dz = P.look.z - PV.z, ty = Math.atan2(dx, dz), tp = -Math.atan2(dy, Math.hypot(dx, dz));
      const rel = Math.max(-1.45, Math.min(1.45, wrap(ty - P.yaw)));
      hy = P.yaw + lerp(hd.yaw, rel, P.look.w); hp = lerp(hd.pitch, tp, P.look.w);
    }
    S.head.makeRotationFromEuler(S.e.set(hp, hy, hd.roll, 'YXZ'));
    S.c.set(HEADOFF[0], HEADOFF[1], HEADOFF[2]).applyMatrix4(S.t2.extractRotation(S.head)).add(PV); S.head.setPosition(S.c); rig.mat(I.head, S.head);
    S.t2.makeRotationX(0.32 * P.jaw).setPosition(0, -0.006 * P.jaw, 0); rig.mat(I.jaw, S.t.multiplyMatrices(S.head, S.t2));
    { const z = S.z.subVectors(S.c, N0), len = z.length(); z.multiplyScalar(1 / Math.max(1e-4, len)); const x = S.x.set(0, 1, 0).cross(z).normalize(), y = S.y.crossVectors(z, x);
      S.t.makeBasis(x, y, z).scale(S.sc.set(1, 1, Math.max(0.3, len / NL))).setPosition(N0); rig.mat(I.neck, S.t); }
    this.mouth = this.mouth || V3(); this.mouth.set(0, -0.022 * K, 0.05 * K).applyMatrix4(S.head);
    // the tail, segment by segment, each its elevation and its turn from straight back (in his own level frame)
    const base = S.H.set(TAILB[0], TAILB[1], TAILB[2]).applyMatrix4(S.body), dir = S.d;
    for (let i = 0; i < TN; i++) {
      const el = P.tail[i][0], az = P.tail[i][1], ce = Math.cos(el), rr = TR(i + 1) * K;
      dir.set(Math.sin(az) * ce, Math.sin(el), -Math.cos(az) * ce).applyAxisAngle(S.up, P.yaw);
      // (it lies on what is under it, and never goes into the wall)
      const ex = base.x + dir.x * TL, ez = base.z + dir.z * TL, gy = (ex > LEDGE.u0 - LEDGE.lip && ex < LEDGE.u1 + LEDGE.lip && ez < LEDGE.front + LEDGE.lip ? TOP : 0) + rr + 0.002;
      if (base.y + dir.y * TL < gy) { dir.y = Math.max(-1, Math.min(1, (gy - base.y) / TL)); const h = Math.hypot(dir.x, dir.z), f = Math.sqrt(Math.max(0, 1 - dir.y * dir.y)) / Math.max(1e-5, h); dir.x *= f; dir.z *= f; }
      const wz = LEDGE.back + 0.03 + rr; if (base.z + dir.z * TL < wz) { dir.z = Math.max(-1, Math.min(1, (wz - base.z) / TL)); const h = Math.hypot(dir.x, dir.y), f = Math.sqrt(Math.max(0, 1 - dir.z * dir.z)) / Math.max(1e-5, h); dir.x *= f; dir.y *= f; }
      rig.mat(I.tail[i], this.boneY(S.t, base, dir, lat)); base.addScaledVector(dir, TL);
    }
  },

  // ---------------------------------------------------------------- what he does, at show-time t (r: seconds into the Return)
  // The tail's shapes, as (elevation, turn) per segment: 0 walking (a: the stride's phase, b: how much he walks), 1 at the
  // edge (a: time, b: how much it works), 2 sitting (a: time, b: how much it works), 3 bounding off. Written in place.
  tailAt(shape, i, a, b, out) {
    const q = i / (TN - 1);
    if (shape === 0) { out[0] = TS[i] - 0.1 + 0.06 * Math.sin(TAU * a + i * 0.5) * b; out[1] = 0.1 * Math.sin(TAU * a * 0.5 + i * 0.35); }
    else if (shape === 1) { out[0] = TS[i] + b * Math.sin(a * 1.3 + i * 0.6); out[1] = 0.42 + 0.12 * q; }
    else if (shape === 2) { out[0] = i === 0 ? -0.9 : i === 1 ? -0.5 : (q > 0.8 ? 1.1 * (q - 0.8) / 0.2 : -0.05); out[1] = 0.9 + 1.4 * ss(q, 0.05, 0.85) + b * Math.sin(a * 0.9 + i * 0.4); }
    else { out[0] = 0.25 + 0.35 * q; out[1] = 0; }
    return out;
  },
  tailSet(shape, a, b) { const A = this.P.tail; for (let i = 0; i < TN; i++) this.tailAt(shape, i, a, b, A[i]); },
  tailMix(k, shape, a, b) { if (k <= 0.0005) return; const A = this.P.tail, v = this.tv; for (let i = 0; i < TN; i++) { this.tailAt(shape, i, a, b, v); A[i][0] = lerp(A[i][0], v[0], k); A[i][1] = lerp(A[i][1], v[1], k); } },
  // a point lx along his left and lz ahead of him, on the stone (in the stage's terms), by his yaw now
  atMe(lx, lz, into) { const P = this.P, cy = Math.cos(P.yaw), sy = Math.sin(P.yaw); return into.set(P.x + cy * lx + sy * lz, TOP, P.z - sy * lx + cy * lz); },
  pose(L, t, r) {
    const P = this.P, S = this.s, calm = L.calm, w = this.way, sl = calm ? 0.5 : 1;
    // (once he is sat and eating, the sit covers every part of the walk, the crouch and the snatch, so they are not
    // worked out again: that is most of the time anyone watches)
    const sat = !r && t > T.sit[1] + 0.6;
    if (sat) { P.vis = true; P.bunch = 1; P.bx = 0; P.roll = 0; P.free[0] = P.free[2] = 0; P.head.roll = 0; P.jaw = 0; }
    else {
      const tau = T.arr - t, Dd = 0.5;
      const s = Math.max(0, tau <= 0 ? w.len : tau >= Dd ? w.len - SPEED * (tau - Dd / 2) : w.len - SPEED * tau * tau / (2 * Dd)), walk = tau <= 0 ? 0 : Math.min(1, tau / Dd) * ss(t, T_GO - 0.3, T_GO);
      const o = this.wayAt(w, s, S.wo);
      P.vis = t > G_IN[0];
      if (!P.vis && !r) return;
      P.x = o.x; P.z = o.z; P.yaw = o.yaw;
      const ph = this.feet(w, s, P), c2 = Math.cos(TAU * 2 * ph), s1 = Math.sin(TAU * ph);
      for (let j = 0; j < 4; j++) { P.free[j] = 0; P.pole[j].set(0, 0.2, j % 2 ? -1 : 1); }
      // walking: low and careful, the haunches a little higher than the shoulders
      P.bx = 0.006 * s1 * walk; P.by = HB - 0.012 + 0.006 * walk * c2; P.bz = 0; P.pitch = 0.07 + 0.015 * walk * Math.sin(TAU * 2 * ph + 0.8); P.roll = 0.03 * s1 * walk;
      P.head.yaw = 0.1 * Math.sin(TAU * ph * 0.5) * walk; P.head.pitch = 0.32; P.head.roll = 0; P.jaw = 0; P.look.w = 0;
      this.tailSet(0, ph, walk);
      // halfway along, he looks out at us, once
      const g1 = hump(t, T.arr - 1.4, T.arr - 0.55); if (g1 > 0) { P.look.x = this.cam.x; P.look.y = this.cam.y; P.look.z = this.cam.z; P.look.w = sm(g1) * 0.8; }

      // ---- the crouch at the edge, as he is painted: turned a little to the front, the haunches high, the head low over the lip
      const cr = arc(t, T.arr - 0.05, T.set);
      if (cr > 0) {
        const yaw0 = P.yaw, yaw1 = -Math.PI / 2 + 0.36;
        P.yaw = lerp(yaw0, yaw1, cr); P.x = lerp(P.x, -0.03, cr); P.z = lerp(P.z, 0.17, cr);
        P.by = lerp(P.by, HB - 0.05, cr); P.pitch = lerp(P.pitch, 0.5, cr); P.bz = lerp(0, 0.01, cr);
        // each foot steps to its place, one after another
        for (let j = 0; j < 4; j++) {
          const k = arc(t, T.arr + 0.07 * STEP[j], T.arr + 0.07 * STEP[j] + 0.3);
          if (k <= 0) continue;
          const f = P.feet[j]; S.c.set(CROUCH[j][0], TOP + (j === 1 ? 0.004 : 0), CROUCH[j][1]); f.lerp(S.c, k); f.y = lerp(f.y, S.c.y, k) + 0.025 * Math.sin(Math.PI * k);
        }
        P.free[1] = 0.25 * cr; P.free[3] = 0.15 * cr;
        this.tailMix(cr, 1, t, calm ? 0 : 0.05);
        P.head.pitch = lerp(P.head.pitch, 0.35, cr);
        // he looks out at us; down at the grapes; at us again
        const lk = arc(t, T.look, T.look + 0.35) * (1 - arc(t, T.peek, T.peek + 0.2)) + arc(t, T.look2, T.look2 + 0.25) * (1 - arc(t, T.sn - 0.1, T.sn));
        const pk = arc(t, T.peek, T.peek + 0.2) * (1 - arc(t, T.look2, T.look2 + 0.25)) + arc(t, T.sn - 0.12, T.sn) * (1 - arc(t, T.held, T.held + 0.3));
        if (lk > pk) { P.look.x = this.cam.x; P.look.y = this.cam.y; P.look.z = this.cam.z; P.look.w = lk; }
        else if (pk > 0) { P.look.x = GRAB.x; P.look.y = GRAB.y; P.look.z = GRAB.z; P.look.w = pk; }
        // the coil before he goes: lower, forward, the haunches up, the tail's tip working
        const coil = arc(t, T.coil, T.sn) * (1 - arc(t, T.up, T.sit[0] + 0.3));
        P.by -= 0.025 * coil; P.pitch += 0.12 * coil; P.bz += 0.02 * coil;
        if (coil > 0 && !calm) for (let i = TN - 4; i < TN; i++) P.tail[i][0] += 0.25 * coil * Math.sin(t * 9 + i);
      }
      // ---- the snatch: the near hand drops to the bunch, takes it, and comes up with it
      P.bunch = 0;
      if (t > T.coil) {
        const H = P.feet[1], lip = S.c.set(-0.21, TOP + 0.004, 0.315);
        const cock = arc(t, T.coil + 0.1, T.sn) * 0.03;
        const down = calm ? ease.inOut(ramp(t, T.sn, T.grip + 0.08)) : ease.in(ramp(t, T.sn, T.grip));
        const upk = calm ? ease.inOut(ramp(t, T.up, T.held + 0.1)) : ease.out(ramp(t, T.up, T.held));
        // (down over the lip in an arc, so the arm never goes through the stone)
        const hx = lerp(lip.x, GRAB.x, down), hz = lerp(lip.z, GRAB.z + 0.005, ss(down, 0, 0.45)), hy = lerp(lip.y + cock, GRAB.y + 0.012, ss(down, 0.25, 1)) + 0.03 * Math.sin(Math.PI * down);
        H.set(hx, hy, hz);
        if (upk > 0) { S.d.set(-0.16, TOP + 0.16, 0.25); H.lerp(S.d, upk); H.y += 0.04 * Math.sin(Math.PI * upk); H.z += 0.05 * Math.sin(Math.PI * upk); }
        P.free[1] = lerp(0.25, 0.95, Math.max(ss(down, 0, 0.3), 0)) * (1 - 0.5 * upk);
        P.pole[1].set(0.6, 0.3, -1);
        if (t > T.grip) P.bunch = 1;
        // the body goes with the reach
        const rch = hump(t, T.sn - 0.05, T.held);
        P.pitch += 0.12 * rch; P.by -= 0.02 * rch;
      }
    }
    // ---- he sits back on his haunches with it, turned more to us
    const st = arc(t, T.sit[0], T.sit[1]);
    if (st > 0) {
      P.yaw = lerp(P.yaw, -0.62, st); P.x = lerp(P.x, -0.02, st); P.z = lerp(P.z, 0.15, st);
      P.pitch = lerp(P.pitch, -1.12, st); P.by = lerp(P.by, 0.155, st); P.bz = lerp(P.bz, 0.0, st);
      // the hind feet come forward under him, the knees up; the far hand comes off the stone to the front of his chest
      for (let m = 0; m < 2; m++) { const F = SITF[m], j = F[0], d0 = F[3], k = arc(t, T.sit[0] + d0, T.sit[0] + d0 + 0.45); if (k > 0) { this.atMe(F[1], F[2], S.c); P.feet[j].lerp(S.c, k); P.feet[j].y = TOP + 0.03 * Math.sin(Math.PI * k); } P.pole[j].set(j ? -0.4 : 0.4, 0.5, 1); }
      // the near hand holds the bunch up before him, the elbow down at his side, as a monkey holds a thing
      { this.atMe(0.05, 0.12, S.c); S.c.y = TOP + 0.21; P.feet[1].lerp(S.c, st); P.free[1] = lerp(P.free[1], 0.8, st); P.pole[1].set(0.25, -1, 0.15); }
      { const k = arc(t, T.sit[0] + 0.2, T.sit[1] + 0.1); this.atMe(-0.045, 0.13, S.c); S.c.y = TOP + 0.17; P.feet[3].lerp(S.c, k); P.free[3] = lerp(P.free[3], 0.85, k); P.pole[3].set(-0.2, -1, 0.25); }
      P.head.pitch = lerp(P.head.pitch, 0.1, st); P.head.yaw = lerp(P.head.yaw, 0, st);
      // the tail comes round beside him along the stone, its tip lifting
      this.tailMix(st, 2, t, calm ? 0 : 0.04);
      // and eats: the far hand to the bunch, a grape, to his mouth; he chews; he looks at us between
      P.eat = -1;
      if (t > T.eat) {
        const e = (t - T.eat) % T.EAT, n = Math.floor((t - T.eat) / T.EAT);
        const toB = arc(e, 0, 0.35) * (1 - arc(e, 0.45, 0.8)), toM = arc(e, 0.45, 0.8) * (1 - arc(e, 1.0, 1.4));
        S.d.copy(P.feet[1]); S.d.y -= 0.03; S.d.x += 0.01;
        if (toB > 0) P.feet[3].lerp(S.d, toB);
        // (it is the grape that goes to his lips, not the wrist: the wrist goes to the lips less the grape's place in the hand,
        // by last frame's hand, so the fingers come up to his mouth from below and never cross his eyes)
        if (toM > 0 && this.mouth) { const hm = S.hand[1].elements; S.c.set(0, -0.012 * K, 0.062 * K).applyMatrix4(S.hand[1]); S.c.x -= hm[12]; S.c.y -= hm[13]; S.c.z -= hm[14]; S.c.subVectors(this.mouth, S.c); P.feet[3].lerp(S.c, toM); }
        P.eat = n % 4; P.eatK = e;
        P.jaw = e > 0.85 && e < 2.0 ? (calm ? 0.5 : 1) * Math.max(0, Math.sin((e - 0.85) * TAU * 2.4 * sl)) * (1 - ss(e, 1.7, 2.0)) : 0;
        const pk = arc(e, 0, 0.25) * (1 - arc(e, 0.8, 1.1));
        // (a glance down to the bunch between us and it: the eyes drop, the face never turns from us)
        S.d.copy(this.cam).lerp(P.feet[1], 0.22 * pk); S.d.y -= 0.12 * pk;
        P.look.x = S.d.x; P.look.y = S.d.y; P.look.z = S.d.z; P.look.w = 1;
        P.head.roll = 0.12 * (1 - pk) * arc(e, 1.1, 1.4) * (1 - arc(e, 2.3, 2.6)) * Math.sin(n * 1.7 + 0.5);
      } else {
        const lk = arc(t, T.sit[1] - 0.3, T.sit[1]); if (lk > 0) { P.look.x = this.cam.x; P.look.y = this.cam.y; P.look.z = this.cam.z; P.look.w = lk; }
      }
    } else P.eat = -1;

    // ---- the Return: he turns along the ledge the way he came and is off in one bound with the grapes, going to flakes
    if (r > 0) {
      const lp = this.leap; if (!lp || !lp.vis) { P.vis = false; return; }
      const sp = calm ? 1.5 : 1;
      // he turns along the ledge, down onto his hands (the near one still round the bunch), and gathers himself
      const k1 = arc(r, 0, 0.3 * sp), dy = wrap(Math.PI / 2 + 0.1 - P.yaw) * k1; P.yaw += dy;
      for (let j = 0; j < 4; j++) { const f = P.feet[j], dx = f.x - P.x, dz = f.z - P.z, c = Math.cos(dy), s2 = Math.sin(dy); f.x = P.x + c * dx + s2 * dz; f.z = P.z - s2 * dx + c * dz; }
      P.pitch = lerp(P.pitch, 0.22, k1); P.by = lerp(P.by, HB - 0.06, k1);
      for (let j = 1; j < 4; j += 2) { this.atMe(ROOT[j][0] * 0.9, ROOT[j][2] + (j === 1 ? 0.06 : 0.03), S.c); S.c.y = TOP + (j === 1 ? 0.13 : 0); P.feet[j].lerp(S.c, k1); P.free[j] = lerp(P.free[j], j === 1 ? 0.8 : 0, k1); P.pole[j].set(j === 1 ? 0.25 : 0, j === 1 ? -1 : 0.2, j === 1 ? 0.15 : -1); }      // (the near hand keeps the bunch up off the stone: he goes on three)
      for (let j = 0; j < 4; j += 2) { this.atMe(ROOT[j][0], ROOT[j][2] + 0.05, S.c); P.feet[j].lerp(S.c, k1); P.pole[j].set(0, 0.2, 1); }
      const crouch = arc(r, 0.12 * sp, 0.3 * sp), push = ramp(r, 0.3 * sp, 0.42 * sp), fl = ramp(r, 0.36 * sp, 0.85 * sp);
      P.by -= 0.035 * crouch * (1 - push); P.pitch += 0.1 * crouch * (1 - push);
      // off: the hind legs drive (they stay on the stone while the body goes forward and up), then all four leave it
      const go = 0.05 * ease.in(push) + 0.36 * fl, fx = Math.sin(P.yaw), fz = Math.cos(P.yaw);
      P.x += fx * go; P.z += fz * go;
      P.by += 0.03 * push + 0.07 * Math.sin(Math.PI * fl); P.pitch += -0.3 * push * (1 - fl) + 0.1 * fl;
      const lift = ss(r, 0.3 * sp, 0.42 * sp), tuck = ss(r, 0.4 * sp, 0.55 * sp), land = ss(fl, 0.45, 0.85);
      P.pitch += 0.14 * land;      // (and coming down, the head first)
      for (let j = 0; j < 4; j++) {
        const hind = j % 2 === 0, k = hind ? tuck : lift;
        if (k <= 0) continue;
        // (in the air: the hind feet drawn up under the belly, the forefeet reaching on ahead, the bunch held in; then,
        // in the second half, the forelegs stretch out ahead and down to land)
        this.atMe(ROOT[j][0] * 0.85, ROOT[j][2] + (hind ? 0.07 - 0.03 * land : j === 1 ? 0.08 + 0.07 * land : 0.15 + 0.11 * land), S.c);
        S.c.y = TOP + P.by - (hind ? 0.11 : j === 1 ? 0.07 + 0.05 * land : 0.1 + 0.08 * land);
        P.feet[j].lerp(S.c, k);
      }
      this.tailMix(Math.max(crouch * 0.5, fl), 3, 0, 0);
      P.vis = r < 1.0 * sp;
    }
  },

  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', ret = ph === 'return';
    if (this.done === false && L.quiet) this.finish();
    if (!this.live() && !(L.quiet && this.done === true)) { if (showing) this.off = L.t; return; }      // (not built yet: the picture still, and his time starts when it is)
    const st = L.t - (this.off || 0);
    if (showing) this.lastShow = st;
    const r = ret ? L.ret * L.retDur : 0, t = showing ? st : (this.lastShow || 0), calm = L.calm, rig = this.rig, mon = this.mon, S = this.s, u = this.gu;
    // ---- the ground: out from under the picture; in again at the end, after him
    const spread = (showing || ret ? ease.out(ramp(t, 0.02, 1.7)) : 0) * (ret ? 1 - ease.inOut(ramp(r, 0.95, 2.25)) : 1);
    u.uSpread.value = spread; this.earth.visible = spread > 0.002;
    // ---- the still life comes up out of it, flake by flake; and goes down again
    const level = (showing || ret ? lerp(-0.05, 0.62, ease.out(ramp(t, 0.35, 1.9))) : -1) - (ret ? 0.7 * ease.in(ramp(r, 0.7, 1.95)) : 0);
    u.uLevel.value = level >= 0.6 ? 9 : level;
    const on = level > -0.04;
    if (on !== this.sOn) { this.sOn = on; for (let i = 0; i < this.sAll.length; i++) rig.show(this.sAll[i], on); }
    const sp = u.uSpots.value, lk = ramp(level, 0, 0.15);
    sp[0].set(JAR.u + 0.03, JAR.out + 0.03, 0.27, 0.75 * lk); sp[1].set(MELON.u + 0.02, MELON.out + 0.02, 0.12, 0.8 * lk);
    for (let i = 0; i < 3; i++) sp[2 + i].set(PEACH[i][0] + 0.01, PEACH[i][1] + 0.01, PEACH[i][2] * 1.3, 0.75 * lk * (i === ESC && this.peachOut ? 0 : 1));
    sp[5].set(CUT[0], CUT[1], 0.055, 0.6 * lk);
    for (let ns = 6; ns < 10; ns++) sp[ns].set(0, 0, 1, 0);
    this.peachOut = false;
    // ---- he gathers out of flakes at the end of the ledge, and goes back to flakes as he bounds off
    u.uGather.value = (showing || ret ? sm(ramp(t, G_IN[0], G_IN[1])) : 0) * (ret ? 1 - sm(ramp(r, 0.35, 0.95)) : 1) * 1.02;
    // ---- the monkey
    const P = this.P;
    this.pose(L, t, r); this.put(L);      // (once a frame: the grape goes to where his mouth was last frame, which is near enough)
    // the bunch: in its place on the heap until it is taken; then in his hand, hanging and swinging
    const B = this.M.bunch;
    mon.show(B, on);
    if (on) {
      if (!P.bunch || !P.vis) S.t.makeRotationFromEuler(S.e.set(0.55, -0.5, 0.25, 'YXZ')).setPosition(GRAB.x, GRAB.y, GRAB.z);
      else {
        const hm = S.hand[0], tsw = t - T.grip, sw = (calm ? 0.2 : 0.55) * Math.exp(-tsw * 2.2) * Math.sin(tsw * 9) ;
        S.c.set(0, -0.006 * K, 0.05 * K).applyMatrix4(hm);
        S.t.makeRotationFromEuler(S.e.set(sw, P.yaw, 0.6 * sw, 'YXZ')).setPosition(S.c);
      }
      mon.mat(B, S.t);
    }
    // the grapes he eats: four on the bunch's foot, each taken in turn
    const nE = P.eat >= 0 ? Math.floor((t - T.eat) / T.EAT) : -1;
    for (let i = 0; i < 4; i++) {
      const g = this.M.eat[i], inHand = nE >= 0 && nE % 4 === i && P.eatK > 0.4 && P.eatK < 0.95, onBunch = !(nE > i || (nE === i && P.eatK >= 0.4));
      if (!on || !(inHand || onBunch) || (P.bunch && !P.vis)) { mon.show(g, false); continue; }
      mon.show(g, true);
      if (inHand) { S.c.set(0, -0.012 * K, 0.062 * K).applyMatrix4(S.hand[1]); mon.mat(g, S.t2.makeTranslation(S.c.x, S.c.y, S.c.z)); }
      else { const a = i * 1.7, rr = 0.018; S.c.set(Math.cos(a) * rr, -0.1 + 0.012 * i, Math.sin(a) * rr).applyMatrix4(S.t); mon.mat(g, S.t2.makeTranslation(S.c.x, S.c.y, S.c.z)); }
    }
    // three that fall as he takes it, and bounce and roll a little on the earth
    for (let i = 0; i < 3; i++) {
      const g = this.M.fall[i], t0 = T.grip + 0.03 + 0.07 * i, f = this.fallen[i];
      if (!on) { mon.show(g, false); continue; }
      mon.show(g, true);
      const st = GRAB, k = t - t0, R0 = 0.012;
      if (k <= 0) { S.c.set(st.x + 0.02 * (i - 1), st.y - 0.05 - 0.02 * i, st.z + 0.03); }
      else {
        const dur = 0.95, q = Math.min(1, k / dur), x = lerp(st.x + 0.02 * (i - 1), f[0], ease.out(q)), z = lerp(st.z + 0.03, f[2], ease.out(q));
        const y0 = st.y - 0.05 - 0.02 * i; S.c.set(x, R0 + (y0 - R0) * ease.bounce(Math.min(1, k / 0.6)), z);
      }
      mon.mat(g, S.t2.makeRotationY(i * 2.1 + Math.min(3, Math.max(0, k)) * 4).setPosition(S.c));
    }
    // ---- what you hear
    if (showing && !L.quiet && this.lastT >= 0) {
      const t1 = this.lastT, v = L.voice();
      if (past(t1, t, 0.15)) noise(v, 0, { d: 1.3, vol: 0.008, lp: 700, attack: 0.5 });
      if (past(t1, t, T.look + 0.1)) this.chirr(L, 2);
      if (past(t1, t, T.sn + 0.02)) noise(v, 0, { d: 0.22, vol: calm ? 0.01 : 0.022, bp: 2600, q: 0.7, attack: calm ? 0.05 : 0.008 });
      if (past(t1, t, T.grip + 0.02)) noise(v, 0, { d: 0.02, vol: calm ? 0.01 : 0.02, hp: 2500, attack: 0.002 });
      for (let i = 0; i < 3; i++) for (let m = 0; m < 3; m++) { const k = BOUNCE[m][1]; if (past(t1, t, T.grip + 0.03 + 0.07 * i + 0.6 / 2.75 + BOUNCE[m][0])) { v.note(560 + 60 * i, 0.06, { vol: 0.012 * k * (calm ? 0.6 : 1), type: 'sine', to: 380, attack: 0.004 }); noise(v, 0, { d: 0.025, vol: 0.006 * k, bp: 1500, attack: 0.002 }); } }
      if (past(t1, t, T.sit[1] - 0.1)) this.chirr(L, 3);
      if (t > T.eat) { const e0 = t1 < T.eat ? -1 : (t1 - T.eat) % T.EAT, e1 = (t - T.eat) % T.EAT; for (let m = 0; m < 4; m++) if (e0 < CHEW[m] && e1 >= CHEW[m] && e1 > e0) noise(v, 0, { d: 0.04, vol: 0.005, bp: 1300, q: 1.2, attack: 0.004 }); }
      // his feet on the stone as he comes
      if (this.nowN && t < T.arr + 0.1) for (let j = 0; j < 4; j++) { if (this.nowN[j] > this.lastN[j] && this.lastN[j] > -90 && P.feet[j].z > 0) noise(v, 0, { d: 0.025, vol: 0.004, bp: 1700, q: 1, attack: 0.003 }); this.lastN[j] = this.nowN[j]; }
    }
    L.voice().place();
    this.lastT = showing ? t : this.lastT;
  },
  // a monkey's soft chirr: a few quick little rising chirps, close and quiet
  chirr(L, n) { const v = L.voice(), k = L.calm ? 0.5 : 1; for (let i = 0; i < n; i++) v.chirp(2100 + 180 * i, 2700 + 120 * i, 0.045, { at: i * 0.075, vol: 0.006 * k }); },
});
