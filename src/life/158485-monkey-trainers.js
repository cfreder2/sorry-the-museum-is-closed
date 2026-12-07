// Kano Yasunobu, Monkey Trainers and Scenes of Chinese Life (耕作図屏風) (Edo period, 17th century), Gallery 108.
// The word: somersault.
//
// A six-panel screen in ink and light colours on paper, by a painter of the Kano school, of a Chinese
// village in the Japanese manner of painting Chinese things. At the left a thatched house under willows, a man at the
// door; in the middle a great tree and a crowd under it, a man sitting cross-legged in front to watch; at the right,
// farmers bringing the harvest home, one leading an ox and a donkey loaded with sheaves of rice straw (the screen's own
// title, 耕作図, means pictures of farming). And in the open ground between, the thing the crowd
// has come for: a monkey show. The trainer, in a fur hat, a bundle on his back, holds out a bamboo switch with its
// leaves still on; at the end of its cord the monkey has stood up on its hind legs and holds out a little stick of its
// own the same way, its tip curled over; a second man crouches by a second monkey with his hand on its back. The
// museum says nothing more about it. What the picture holds is that instant before the trick: everyone waiting.
//
// So the show is the trick. Look at it and his grass is drawn up out of the floor at either end, root to tip, his dry
// level strokes come out across the boards from the foot of the wall, and under its own place in the picture the
// monkey is drawn crouching, as he would draw it: the grey wash first, in pools that spread and meet, then the dry
// brush of its fur, then the line. At the right, under the harvest, the donkey is drawn walking, its sheaves on its back,
// and it plods in and stops to watch, as the crowd does. The monkey goes out on all fours to where its stick lies,
// takes it up, and stands: its stick held out and down, its tip curled, as it is painted. It looks up over its
// shoulder at the picture (the eye goes up to the trainer and his switch, who stay where they are); taps the stick on
// the ground twice; crouches, the arms swung back, the donkey's ears coming round; and goes up and over backwards,
// tucked, and down on both feet, and rises into the pose again. A chatter; the donkey blows through its nose and swishes
// its tail. Then it sits, scratches, looks about, and gets up to do it again, as long as you look; the donkey puts its
// head down to the grass. When you stop, the monkey goes down on all fours and back toward the wall as its line lifts
// and it is taken out (the dark marks first, the pale wash last), the donkey the same way, and the strokes and the grass
// go back.
//
// Who is in it, and whose it is. The people are a people other than the painter's own, painted by him: so (the brief's
// Care 1 and 5) none of them is built or moved; the show keeps to the animals beside them, and sends the eye back up to
// the man with the switch. The monkey is a performing animal on a cord in the picture: here nobody holds it, it is not
// on a cord, nothing is aimed at it, and the trick is its own (Care 9). It does not copy anybody: the one gesture it
// makes that answers the trainer's is the one the picture gives it. No music: a tune to say "China" or "Japan" would be
// laid on (Care 5, 10); the sounds are its hands and feet, the stick on the ground, the air, the landing, its chatter,
// and the donkey's hooves, its straw and its nose. With Reduce motion (L.calm, read at each somersault's start) the
// somersault is a slow roll over backwards on the ground, at half the turn, the landing soft, the scratching slow;
// switched on mid-round, it takes effect at the next somersault.
//
// How it is made: two draw calls. The ground is one flat mesh with one shader (his level strokes and a thin wash of the
// paper's tone, from a texture painted once; the soft shadows of the two animals in the same shader). The animals are
// his drawings, not models: each pose painted once, by the 2D canvas, into one sheet (src/life/yasunobu.js, shared with
// the donkey that gets out), and shown on flat cards turned to the eye, all of them (and the grass) in one instanced
// draw. The monkey is his soft blot of dark wash, darker on the back and the crown, paler down the chest in fine
// hatched hairs, furred a little at its edge, with hardly a hard line but the fingers and the small mid-toned face in
// profile (an overhanging dark brow, the eye a dash under it, the muzzle out); eleven drawings (two of the walk, crouched, standing as painted,
// looking up, tapping, gathered, tucked, landed, scratching, sitting and looking about) and the stick by itself. The
// somersault is the tucked drawing turned once round through the arc of the jump, about its own middle, the way it
// goes over backwards. The donkey is his grey wash under two great hourglass sheaves on each side, flared at the cut
// ends and the bowing heads from a dark roped waist, its head heavy, its ears long and set apart, an upright dark mane,
// a toned muzzle, its legs put in with a line that swells and thins; seven drawings from the side (standing, head up,
// grazing, four of the walk keyed to its gait), and its front and its back, dissolving in
// as it comes within 40 degrees of being seen straight on. The whole
// is built a part at a time between frames. Nothing is solid; nothing climbs the wall; the somersault tops out well
// under the frame. What gets out: the donkey with its sheaves (src/escape/donkey.js); while it is out the monkey
// performs alone.
//
// What it leaves out: every person in the screen, and the cord, the trainer's switch and the trainer's hand on the
// monkey, because those are the parts of the picture that are not ours to move.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, canvasTexture } from '../paintlife.js';
import { noise } from './stagecraft.js';
import { makeAtlas, Cards, viewOf, donkeyViews } from './yasunobu.js';
import { LOWMEM } from '../budget.js';

const TAU = Math.PI * 2;
const sm = (x, a, b) => ease.smooth(ramp(x, a, b));
const SCM = 1.06, SCD = 0.93;                         // the monkey's drawings (about 0.46 m to the crown standing), the donkey's (0.53 m to the withers)
// Where things are on the floor (along the wall from the middle, to the right; out from the canvas plane), metres.
const HOME = [0.15, 0.32];                           // the monkey is drawn here, crouched, under its own place in the picture
const SPOT = [-0.02, 1.06];                          // where it performs, facing left as it stands in the picture
const D0 = [1.32, 0.86], D1 = [0.8, 0.8];            // the donkey: in from the right, under the harvest, to here, facing left
// The ground (u from GU0 to GU1, out from GO0 to GO1): the screen's own paper and its ink, as far as the action needs
const GU0 = -1.25, GU1 = 1.95, GO0 = -0.3, GO1 = 1.55;
// his grass, in clumps: [along, out, big]
const GRASS = [[-0.92, 0.52, 1], [-0.66, 0.74, 0], [-1.08, 0.36, 0], [1.38, 0.46, 1], [1.14, 0.3, 0], [0.44, 1.22, 0], [-0.4, 0.44, 0], [-0.32, 1.3, 0]];

// The timeline (show seconds).
const T_DRAW = [0.15, 1.6], T_DDRAW = [0.5, 2.1];   // drawn in: the monkey, the donkey (the pale wash first, the dark marks last)
const T_OUT = [1.65, 3.05];                          // the monkey goes out on all fours to its spot
const T_DWALK = [1.0, 3.9];                          // the donkey walks in and stops
const RISE = 3.05;                                   // it picks up its stick and rises: the routine (below) starts here
const PER = 8.4;                                     // and repeats every so often while you look
// The routine, from RISE (seconds into the round): it takes up its stick; stands, as painted; looks up at the picture;
// taps twice; gathers; the somersault (TJ to TJ + air); lands; holds the pose; sits, scratches, looks about.
const R_PICK = 0.48, R_UP = 0.95, R_LOOK = [1.75, 2.45], R_TAPS = [2.53, 2.83], R_GATHER = 2.95, TJ = 3.5, AIR = 0.52, AIR_CALM = 1.15, HOP = 0.18;
const C_MONKEY = 0, C_STICK = 1, C_DONKEY = 2, C_DONKEY_END = 3, C_GRASS = 4;
// (a point in the room in the floor's own terms: along the wall, and out from it)
const LU = (L, x, z) => (x - L.cx) * L.tx + (z - L.cz) * L.tz, LO = (x, z, L) => (x - L.cx) * L.nx + (z - L.cz) * L.nz;

lifeFor(158485, {
  title: /^Monkey Trainers/,
  word: 'somersault',
  stage: { out: 1.5, half: 1.6, cam: { dist: 2.25, side: 0.3, height: 0.42, fov: 64, lookU: 0.25, lookOut: 0.6, lookH: 0.72 } },
  wake: 2, ret: 2.2,

  // The build is done a little at a time, in slices between frames (the kit asks for it as the toy comes into the next
  // room); a look that comes before it is done waits for it with the picture still (see update); only a test finishes it
  // at once.
  build(L) {
    this.done = false; this.ready = false; this.stepMs = [];
    const job = this.job = this.make(L);
    let end = 0, frame = 16;
    const step = () => {
      if (this.job !== job || this.done) return;
      const t0 = performance.now(); if (end && t0 - end > 8) frame = frame * 0.8 + Math.min(200, t0 - end) * 0.2;
      const cap = this.hurry ? Math.max(8, frame * 0.5) : Math.min(8, Math.max(3, frame * 0.12));
      let r; do r = job.next(); while (!r.done && performance.now() - t0 < cap);
      end = performance.now(); this.stepMs.push(end - t0);
      if (r.done) this.finished(L); else next();
    };
    // (the next slice as the next task: the browser draws its frames between them)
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
      const was = L.group.visible; L.group.visible = true; this.ground.visible = true; this.cards.mesh.count = 1;
      const p = G.warm ? G.warm(L.group) : r.compileAsync(L.group, G.camera, G.scene);
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2000); }
      L.group.visible = was; this.ground.visible = false; this.cards.mesh.count = 0;
    }
  },
  live() { return this.done === true && this.ready !== false; },

  *make(L) {
    const P = L.pal, col = (h, a = 0.15) => P.near(h, a);
    this.tmp = new THREE.Vector3(); this.pv = new THREE.Vector3(); this.tg = new THREE.Vector3(); this.tg2 = new THREE.Vector3();
    this.mo = { u: 0, out: 0, hu: -1, ho: 0, frame: 'crouch', lift: 0, back: 0, turn: 0, pivot: 0, bob: 0, walk: 0 };
    this.mr = { u: 0, out: 0, hu: -1, ho: 0, frame: 'crouch', lift: 0, back: 0, turn: 0, pivot: 0, bob: 0, walk: 0 };
    this.calmAt = {};
    const Gr = L.k && L.k.G && L.k.G.renderer, up = t => { if (Gr && Gr.initTexture) Gr.initTexture(t); };
    // ---------------------------------------------------------- the ground: his paper and its ink, on the floor
    const W = LOWMEM ? 512 : 1024, H = LOWMEM ? 288 : 576;
    yield;
    const tex = canvasTexture(W, H, (g) => this.paintGround(g, W, H, col));
    tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = 4;
    yield; up(tex); yield;
    {
      const F = (u, o) => L.floor(u, o).toArray(), pos = [];
      const a = F(GU0, GO0), b = F(GU1, GO0), c = F(GU1, GO1), d = F(GU0, GO1);
      pos.push(...a, ...b, ...c, ...a, ...c, ...d);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      const u = this.gu = {
        uSpread: { value: 0 }, tGround: { value: tex }, uO: { value: L.floor(0, 0) }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) },
        uBox: { value: new THREE.Vector4(GU0, GO0, GU1 - GU0, GO1 - GO0) }, uSh: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0.1, 0)) },
      };
      const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, u);
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uSpread; uniform vec3 uO; uniform vec4 uAx, uBox; uniform vec4 uSh[4]; uniform sampler2D tGround;')
          .replace('#include <map_fragment>', /* glsl */`#include <map_fragment>
  vec2 lq = lifeP.xz - uO.xz; float su = dot(lq, uAx.xy), so = dot(lq, uAx.zw);
  vec2 gv = vec2((su - uBox.x) / uBox.z, (so - uBox.y) / uBox.w);
  vec4 gt = texture2D(tGround, vec2(gv.x, 1.0 - gv.y));
  // it comes out from under the picture: from the foot of the wall outwards, the edge broken by the marks themselves
  float n1 = sin(su * 9.0 + 1.3) * 0.5 + sin(su * 23.0 + so * 7.0) * 0.25 + sin(su * 41.0 - so * 31.0) * 0.12;
  float reach = uSpread * 1.85 - 0.25;
  float show = smoothstep(0.0, 0.12, reach - so - 0.08 * n1 - 0.06 * gt.a);
  // the soft shadows of what stands on it (centre along/out, radius, darkness): a wash of grey, as he puts one under a foot
  float shd = 0.0;
  for (int i = 0; i < 4; i++) { vec2 dd = (vec2(su, so) - uSh[i].xy) / max(uSh[i].z, 1.0e-3); shd = max(shd, uSh[i].w * exp(-dot(dd, dd) * 2.4)); }
  vec3 gc = mix(gt.rgb, vec3(0.16, 0.14, 0.12), shd * 0.85);
  float ga = max(gt.a, shd * 0.55) * show;
  diffuseColor = vec4(gc, ga);`);
      };
      m.forceSinglePass = true; m.customProgramCacheKey = () => 'yasunobu-ground';
      this.ground = new THREE.Mesh(g, m); this.ground.position.y = 0.014; this.ground.renderOrder = 5; L.add(this.ground);
    }
    // ---------------------------------------------------------- his drawings, and the cards they are shown on
    const atlas = this.atlas = yield* makeAtlas(col, { low: LOWMEM });
    yield; up(atlas.tex); yield;
    this.F = atlas.F;
    this.cards = new Cards(C_GRASS + GRASS.length, atlas.tex);
    // (the guard on them with a narrow soft edge: the kit's 8 cm fade for things that are see-through made the donkey,
    // whose top is seen just under the frame from low and to the side, half transparent there, and so pale)
    L.mat(this.cards.mesh.material, { soft: 0.015 }); L.add(this.cards.mesh);
    // (where the grass stands, and when each clump is drawn up)
    this.grass = GRASS.map(([u, o, big], i) => ({ p: L.floor(u, o), f: atlas.F[big ? 'grassA' : 'grassB'], s: big ? 0.46 : 0.38, t0: 0.3 + ((i * 0.37) % 0.6), flip: i % 2 === 1 }));
    // the walk out: a curve from where it is drawn to its spot, ending facing left
    const C3 = pts => { const c = new THREE.CatmullRomCurve3(pts.map(([u, o]) => new THREE.Vector3(u, 0, o)), false, 'centripetal'); c.arcLengthDivisions = 200; c.updateArcLengths(); return c; };
    this.outPath = C3([HOME, [0.2, 0.6], [0.14, 0.94], [0.04, 1.04], SPOT]); this.outLen = this.outPath.getLength();
  },

  // ---------------------------------------------------------------- the ground, painted
  // His ground is the paper itself, with a few broad grey strokes laid level, tufts flicked in and dots of moss. Here: a
  // thin wash of the paper's tone under where they stand and walk; his level strokes, dry and grey, broken at their
  // ends; a few dots of moss at the foot of the grass.
  paintGround(g, W, H, col) {
    let s = 158485; const R = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    const X = u => (u - GU0) / (GU1 - GU0) * W, Y = o => (o - GO0) / (GO1 - GO0) * H, sx = W / (GU1 - GU0), sy = H / (GO1 - GO0);
    const paper = col('#cdbda2', 0.1), ink = col('#2c2620', 0.05), grey = col('#6f675c', 0.1);
    const rgba = (c, a) => `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`;
    const pc = paper.clone().convertLinearToSRGB(), ic = ink.clone().convertLinearToSRGB(), gc = grey.clone().convertLinearToSRGB();
    g.clearRect(0, 0, W, H);
    // the wash: soft pools of thin paper-coloured wash, under where they stand and walk
    const pools = [[-0.25, 1.0, 1.0, 0.4], [0.85, 0.74, 0.95, 0.34], [-0.85, 0.52, 0.5, 0.28], [0.15, 0.5, 0.6, 0.3]];
    for (let i = 0; i < 56; i++) {
      const p = pools[i % pools.length], u = p[0] + (R() - 0.5) * p[2], o = p[1] + (R() - 0.5) * p[3], rx = (0.12 + R() * 0.22) * sx, ry = (0.05 + R() * 0.09) * sy;
      const gr = g.createRadialGradient(X(u), Y(o), 0, X(u), Y(o), rx); gr.addColorStop(0, rgba(pc, 0.11)); gr.addColorStop(0.7, rgba(pc, 0.05)); gr.addColorStop(1, rgba(pc, 0));
      g.save(); g.translate(X(u), Y(o)); g.scale(1, ry / rx); g.translate(-X(u), -Y(o)); g.fillStyle = gr; g.beginPath(); g.arc(X(u), Y(o), rx, 0, TAU); g.fill(); g.restore();
    }
    // a dry level stroke: set down, dragged, the bristles parting toward its end
    const level = (u0, u1, o, w, a, c = gc) => {
      const n = 7 + Math.floor(R() * 5);
      for (let k = 0; k < n; k++) {
        const off = (k / (n - 1) - 0.5) * w * sy, end = u1 - (R() * 0.25) * (u1 - u0) * (Math.abs(off) / (w * sy * 0.5 + 1e-3));
        g.strokeStyle = rgba(c, a * (0.55 + 0.45 * R())); g.lineWidth = Math.max(1, w * sy / n * (1.2 + R())); g.lineCap = 'round';
        g.beginPath(); g.moveTo(X(u0 + R() * 0.03), Y(o) + off); g.bezierCurveTo(X(u0 + (end - u0) * 0.33), Y(o) + off + (R() - 0.5) * 4, X(u0 + (end - u0) * 0.66), Y(o) + off + (R() - 0.5) * 4, X(end), Y(o) + off + (R() - 0.5) * 3); g.stroke();
      }
    };
    level(-0.55, 0.5, 1.16, 0.04, 0.55); level(-0.3, 0.2, 1.26, 0.022, 0.42); level(0.45, 1.6, 0.84, 0.034, 0.5); level(0.6, 1.25, 0.92, 0.018, 0.4);
    level(-1.05, -0.45, 0.62, 0.032, 0.5); level(-0.2, 0.5, 0.46, 0.022, 0.32); level(1.1, 1.75, 0.55, 0.024, 0.4); level(-0.7, -0.1, 0.9, 0.02, 0.35);
    // moss dots, in little clusters, as he puts them along a bank
    const dots = (u0, o0, n, spread) => { for (let i = 0; i < n; i++) { const u = u0 + (R() - 0.5) * spread, o = o0 + (R() - 0.5) * spread * 0.5, r = (0.0025 + R() * 0.003) * sx; g.fillStyle = rgba(ic, 0.55 + R() * 0.3); g.beginPath(); g.ellipse(X(u), Y(o), r, r * 0.7, R(), 0, TAU); g.fill(); } };
    dots(-0.9, 0.5, 6, 0.2); dots(1.36, 0.42, 4, 0.16);
  },

  hideAll() { if (this.done !== true) return; this.cards.mesh.count = 0; for (let i = 0; i < this.cards.n; i++) this.cards.off(i); this.ground.visible = false; },

  start(L, resumed) { this.lastT = -1; this.calmAt = {}; this.off = 0; this.shown = false; if (!resumed) this.hideAll(); },
  back(L) { this.hurry = false; this.k0 = this.lastShow || 0; },
  end(L) { this.hurry = false; this.hideAll(); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hideAll(); this.lastShow = 0; this.off = 0; this.calmAt = {}; },

  // Reduce motion, as it was when this round's somersault began (switched on mid-round, it takes effect at the next one)
  calmFor(L, n, r) { const a = this.calmAt[n]; if (a !== undefined) return a; const c = !!L.calm; if (r >= TJ) this.calmAt[n] = c; return c; },

  // ---------------------------------------------------------------- the monkey: where, and which drawing, at show-time t
  monkeyAt(L, t, o) {
    o.lift = 0; o.back = 0; o.turn = 0; o.bob = 0; o.walk = 0;
    if (t < RISE) {
      // drawn in, crouched at home; then out on all fours along its curve to the spot
      const k = clamp01((t - T_OUT[0]) / (T_OUT[1] - T_OUT[0])), d = ease.inOut(k) * this.outLen, s = clamp01(d / this.outLen);
      this.outPath.getPointAt(s, this.pv); this.outPath.getPointAt(Math.min(1, s + 0.01), this.tg); this.outPath.getPointAt(Math.max(0, s - 0.01), this.tg2);
      o.u = this.pv.x; o.out = this.pv.z; o.hu = this.tg.x - this.tg2.x; o.ho = this.tg.z - this.tg2.z;
      if (t < T_OUT[0] + 0.02) { o.frame = 'crouch'; return o; }
      const ph = d / 0.085; o.frame = Math.floor(ph) % 2 ? 'walkB' : 'walkA'; o.bob = 0.006 * Math.abs(Math.sin(ph * Math.PI)); o.walk = 1;
      return o;
    }
    o.u = SPOT[0]; o.out = SPOT[1]; o.hu = -1; o.ho = 0;
    const r = (t - RISE) % PER, n = Math.floor((t - RISE) / PER), calm = this.calmFor(L, n, r), air = calm ? AIR_CALM : AIR, TL = TJ + air;
    if (r < R_UP) o.frame = 'crouch';
    else if (r < R_LOOK[0]) { o.frame = 'stand'; o.bob = 0.004 * Math.sin(r * 3.1); }
    else if (r < R_LOOK[1]) o.frame = r > R_LOOK[0] + 0.12 && r < R_LOOK[1] - 0.12 ? 'look' : 'stand';
    else if (r < R_GATHER) o.frame = (r > R_TAPS[0] - 0.07 && r < R_TAPS[0] + 0.1) || (r > R_TAPS[1] - 0.07 && r < R_TAPS[1] + 0.1) ? 'tap' : 'stand';
    else if (r < TJ) { o.frame = 'gather'; o.bob = -0.008 * sm(r, R_GATHER, TJ); }
    else if (r < TL) {
      // the somersault: up off both feet, tucked, over backwards, and down (with Reduce motion: rolled over on the ground,
      // at half the turn)
      const q = (r - TJ) / air, turn = ease.inOut(clamp01((q - 0.05) / 0.88));
      o.frame = q < 0.08 ? 'gather' : q > 0.92 ? 'land' : 'tuck';
      o.turn = turn; o.pivot = 0.27 * SCM; o.lift = calm ? 0 : HOP * 4 * q * (1 - q); o.back = (calm ? 0.2 : 0.12) * turn;
    }
    else if (r < TL + 0.6) { o.frame = 'land'; o.back = calm ? 0.2 : 0.12; o.bob = -0.006 * Math.sin(Math.PI * clamp01((r - TL) / 0.35)); }
    else if (r < TL + 1.1) { o.frame = r < TL + 0.85 ? 'land' : 'stand'; o.back = lerp(calm ? 0.2 : 0.12, 0, ease.inOut((r - TL - 0.6) / 0.5)); }
    else if (r < TL + 2.3) { o.frame = 'stand'; o.bob = 0.004 * Math.sin(r * 3.1); }
    else {
      // sitting: it scratches its side with a hind foot, looks about, and (near the end of the round) gets up again
      const q = r - TL - 2.3, rest = PER - TL - 2.3;
      o.frame = q < 0.3 ? 'crouch' : q < 1.7 ? 'scratch' : q < rest - 0.45 ? 'sitLook' : 'walkA';
      if (o.frame === 'scratch') o.bob = 0.003 * Math.sin(q * (calm ? 9 : 22));
    }
    return o;
  },

  update(L, dt) {
    if (this.done === false && L.quiet) this.finish();
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', ret = ph === 'return';
    // (not built yet: the picture stays still, and the show's clock waits for it)
    if (!this.live() && !(L.quiet && this.done === true)) { this.hurry = !ret; if (showing) this.off = L.t; this.hideAll(); return; }
    this.hurry = false;
    if (ret && !this.shown) { this.hideAll(); return; }      // (it went back before it was ever seen)
    if (showing) this.shown = true;
    const t = showing ? L.t - this.off : (this.k0 || this.lastShow || 0);
    if (showing) this.lastShow = t;
    const C = this.cards, F = this.F, calm = L.calm, cam = L.k.G.camera.position, Y = L.y;
    // ---- the ground, and his grass drawn up root to tip
    const spread = showing ? ease.out(ramp(t, 0.05, 1.7)) : ret ? 1 - ease.inOut(ramp(L.ret, 0.45, 1)) : 0;
    this.gu.uSpread.value = spread; this.ground.visible = spread > 0.002;
    for (let i = 0; i < this.grass.length; i++) {
      const G = this.grass[i], s = showing ? ramp(t, G.t0, G.t0 + 1.0) : ret ? 1 - ramp(L.ret, 0.3, 0.85) : 0;
      if (s <= 0.002) { C.off(C_GRASS + i); continue; }
      const v = viewOf(G.p.x, G.p.z, 1, 0, cam.x, cam.z);
      C.put(C_GRASS + i, G.p.x, Y + 0.004, G.p.z, v.yaw, 0, 0, G.f, G.s, G.flip, s);
    }
    // ---- the monkey
    const o = this.mo; let showA;
    if (ret) {
      // going back: down on all fours, back toward the foot of the picture, as it is taken out (the dark marks first)
      const rb = this.monkeyAt(L, this.k0 || 0, this.mr), dist = ease.inOut(ramp(L.ret, 0.15, 1)) * 0.42;
      const du = HOME[0] - rb.u, dout = HOME[1] - rb.out, dl = Math.hypot(du, dout) || 1;
      o.u = rb.u + rb.back * -rb.hu + du / dl * dist; o.out = rb.out + dout / dl * dist; o.hu = du; o.ho = dout; o.lift = rb.lift * (1 - ramp(L.ret, 0, 0.15)); o.back = 0; o.bob = 0;
      o.turn = rb.turn > 0.001 ? 1 : 0; o.pivot = rb.pivot;
      o.frame = L.ret < 0.12 ? rb.frame : Math.floor(dist / 0.085) % 2 ? 'walkB' : 'walkA';
      showA = 1 - ramp(L.ret, 0.25, 0.9);
    } else {
      this.monkeyAt(L, t, o);
      showA = showing ? ramp(t, T_DRAW[0], T_DRAW[1]) : 0;
    }
    let mx = 0, mz = 0;
    if (showA > 0.001) {
      const bu = o.u - o.hu / (Math.hypot(o.hu, o.ho) || 1) * o.back, bo = o.out - o.ho / (Math.hypot(o.hu, o.ho) || 1) * o.back;
      L.floor(bu, bo, this.tmp); mx = this.tmp.x; mz = this.tmp.z;
      const hx = L.tx * o.hu + L.nx * o.ho, hz = L.tz * o.hu + L.nz * o.ho, v = viewOf(mx, mz, hx, hz, cam.x, cam.z);
      // (his drawings face to the right of their card: mirrored when it heads to the eye's left; the somersault goes over
      // backwards, so its turn is the way the drawing faces)
      const right = v.flip, roll = (right ? 1 : -1) * TAU * o.turn;
      C.put(C_MONKEY, mx, Y + o.lift + o.bob, mz, v.yaw, roll, o.pivot, F[o.frame], SCM, !right, showA);
    } else C.off(C_MONKEY);
    // the stick, lying at the spot until it is taken up
    if (showA > 0.001 && !ret && t < RISE + R_PICK) {
      L.floor(SPOT[0] - 0.16, SPOT[1] + 0.03, this.tmp); const v = viewOf(this.tmp.x, this.tmp.z, L.tx, L.tz, cam.x, cam.z);
      C.put(C_STICK, this.tmp.x, Y + 0.002, this.tmp.z, v.yaw, 0, 0, F.stick, SCM, false, showA);
    } else C.off(C_STICK);
    // ---- the donkey
    const dOut = this.dOut = !!this.donkeyOut; this.donkeyOut = false;      // (the donkey is out in the building: src/escape/donkey.js)
    const showB = dOut ? 0 : ret ? 1 - ramp(L.ret, 0.15, 0.8) : showing ? ramp(t, T_DDRAW[0], T_DDRAW[1]) : 0;
    let dx = 0, dz = 0;
    if (showB > 0.001) {
      const tt = ret ? this.k0 || 0 : t, k = clamp01((tt - T_DWALK[0]) / (T_DWALK[1] - T_DWALK[0])), e = 1 - Math.pow(1 - k, 1.6);
      const u = lerp(D0[0], D1[0], e), oo = lerp(D0[1], D1[1], e), dist = Math.hypot(D1[0] - D0[0], D1[1] - D0[1]) * e;
      const walking = !ret && tt > T_DWALK[0] && tt < T_DWALK[1] - 0.25;
      let state = walking ? 'walk' : 'stand';
      const r = tt - RISE, rr = r - Math.max(0, Math.floor(r / PER)) * PER;
      if (!walking && r > 0) { if (rr > 2.6 && rr < 4.9) state = 'up'; else if (rr > 6.0 && rr < PER - 0.4) state = 'graze'; }
      L.floor(u, oo, this.tmp); dx = this.tmp.x; dz = this.tmp.z;
      const hx = -L.tx + 0.04 * L.nx, hz = -L.tz + 0.04 * L.nz, v = viewOf(dx, dz, hx, hz, cam.x, cam.z);
      const dv = donkeyViews(state, dist / 0.36, v.along), bob = walking ? 0.006 * Math.abs(Math.sin(dist / 0.36 * TAU)) : 0;
      // (seen near head on, its front drawing dissolves in as the side one goes)
      if (dv.k < 0.999) C.put(C_DONKEY, dx, Y + bob, dz, v.yaw, 0, 0, F[dv.a], SCD, !v.flip, showB * (1 - dv.k)); else C.off(C_DONKEY);
      if (dv.b) C.put(C_DONKEY_END, dx, Y + bob, dz, v.yaw, 0, 0, F[dv.b], SCD, false, showB * dv.k); else C.off(C_DONKEY_END);
    } else { C.off(C_DONKEY); C.off(C_DONKEY_END); }
    C.flush(cam.x, cam.z);
    // ---- the shadows on the ground
    const S = this.gu.uSh.value;
    if (showA > 0.001) S[0].set(LU(L, mx, mz), LO(mx, mz, L), 0.12 * SCM * (1 + o.lift * 1.5), 0.5 * showA * (1 - Math.min(0.7, o.lift * 2.5))); else S[0].w = 0;
    if (showB > 0.001) { S[1].set(LU(L, dx, dz) + 0.12, LO(dx, dz, L), 0.16, 0.5 * showB); S[2].set(LU(L, dx, dz) - 0.14, LO(dx, dz, L), 0.16, 0.5 * showB); } else { S[1].w = 0; S[2].w = 0; }
    S[3].w = 0;
    // ---- sounds, as things happen
    if (showing && !L.quiet && this.lastT >= 0) this.sounds(L, this.lastT, t, calm);
    L.voice().place();
    this.lastT = showing ? t : this.lastT;
  },

  // ---------------------------------------------------------------- sounds: only what is there makes a sound
  sounds(L, t0, t1, calm) {
    const v = L.voice(), dk = !this.dOut;
    // the monkey's hands and feet on the ground, going out; the donkey's hooves, walking in, and its straw
    for (let i = 0; i < 10; i++) { const x = T_OUT[0] + 0.12 + i * 0.13; if (x < T_OUT[1] && t0 < x && t1 >= x) noise(v, 0, { d: 0.03, vol: 0.004, bp: 1800, q: 1.5 }); }
    if (dk) for (let i = 0; i < 12; i++) { const x = T_DWALK[0] + 0.15 + i * 0.24; if (x < T_DWALK[1] - 0.2 && t0 < x && t1 >= x) { noise(v, 0, { d: 0.05, vol: 0.008, bp: 900, q: 2 }); v.note(280, 0.05, { vol: 0.004, type: 'triangle', to: 200, attack: 0.003 }); if (i % 2) noise(v, 0.02, { d: 0.14, vol: 0.003, hp: 3500 }); } }
    const r0 = t0 - RISE, r1 = t1 - RISE; if (r1 < 0) return;
    const n = Math.floor(r1 / PER), b = n * PER, a0 = r0 - b, a1 = r1 - b, cl = this.calmFor(L, n, a1), TL = TJ + (cl ? AIR_CALM : AIR);
    if (a0 < 0.45 && a1 >= 0.45) v.chirp(700, 900, 0.16, { vol: 0.012 });                                    // a coo as it takes up the stick
    if (a0 < 1.2 && a1 >= 1.2) v.chirp(820, 620, 0.12, { vol: 0.01 });
    if ((a0 < R_TAPS[0] && a1 >= R_TAPS[0]) || (a0 < R_TAPS[1] && a1 >= R_TAPS[1])) { noise(v, 0, { d: 0.03, vol: 0.016, bp: 2600, q: 4 }); v.note(1500, 0.04, { vol: 0.006, type: 'triangle', attack: 0.002 }); }      // the stick on the ground
    if (a0 < TJ - 0.02 && a1 >= TJ - 0.02) { noise(v, 0, { d: 0.05, vol: 0.006, bp: 1400, q: 1.5 }); if (!calm) noise(v, 0.06, { d: 0.32, vol: 0.006, bp: 700, q: 0.8, attack: 0.12 }); }      // the push off; the air
    if (a0 < TL && a1 >= TL) { noise(v, 0, { d: 0.08, vol: calm ? 0.007 : 0.014, lp: 500, attack: calm ? 0.02 : 0.002 }); v.note(110, 0.09, { vol: calm ? 0.005 : 0.01, type: 'sine', to: 70, attack: calm ? 0.02 : 0.004 }); }      // down on both feet
    if (a0 < TL + 0.55 && a1 >= TL + 0.55) for (let i = 0; i < 4; i++) v.chirp(900 + i * 60, 1150 + i * 40, 0.06, { at: i * 0.08, vol: calm ? 0.006 : 0.011 });      // pleased with itself
    if (dk && a0 < TL + 0.45 && a1 >= TL + 0.45) noise(v, 0.0, { d: 0.32, vol: calm ? 0.005 : 0.01, bp: 520, q: 1.2, attack: 0.05 });      // the donkey blows through its nose
  },
});
