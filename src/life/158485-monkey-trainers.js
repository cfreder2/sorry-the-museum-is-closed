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
// brush of its fur, then the line. At the right, under the harvest, the donkey is drawn walking, its sheaves swaying,
// and it plods in and stops to watch, as the crowd does. The monkey goes out on all fours to where its stick lies,
// takes it up, and stands: its stick held out and down, its tip curled, as it is painted. It looks up over its
// shoulder at the picture (the eye goes up to the trainer and his switch, who stay where they are); taps the stick on
// the ground twice; crouches, the arms swung back, the donkey's ears coming round; and goes up and over backwards,
// tucked, and down on both feet, and rises into the pose again. A chatter; the donkey blows through its nose and swishes
// its tail. Then it sits, scratches, looks about, and gets up to do it again, as long as you look; the donkey puts its
// head down to the grass. When you stop, the monkey goes down on all fours and back toward the wall as its line lifts
// and its wash dries out, the donkey is taken out the same way, and the strokes and the grass go back.
//
// Who is in it, and whose it is. The people are a people other than the painter's own, painted by him: so (the brief's
// Care 1 and 5) none of them is built or moved; the show keeps to the animals beside them, and sends the eye back up to
// the man with the switch. The monkey is a performing animal on a cord in the picture: here nobody holds it, it is not
// on a cord, nothing is aimed at it, and the trick is its own (Care 9). It does not copy anybody: the one gesture it
// makes that answers the trainer's is the one the picture gives it. No music: a tune to say "China" or "Japan" would be
// laid on (Care 5, 10); the sounds are its hands and feet, the stick on the ground, the air, the landing, its chatter,
// and the donkey's hooves, its straw and its nose. With Reduce motion (L.calm, read as each round begins) the
// somersault is a slow roll over backwards on the ground, at half the turn, the landing soft, the scratching slow.
//
// How it is made: two draw calls. The ground is one flat mesh with one shader (his level strokes and a breath of the
// paper's tone, from a texture painted once; the soft shadows of the two animals in the same shader). Everything else
// is one rig in one ink material (src/life/yasunobu.js, shared with the donkey that gets out): the monkey in nineteen
// parts (hips, chest, head, the two bones of each limb reached by the hands and feet, hands and feet, three of tail, the
// stick), the donkey in seventeen, and the grass. Each part is drawn, not modelled: a heavy black contour round every
// silhouette and wherever one part crosses another (the form's shell turned inside out and pushed out, swelling and
// thinning along its length as a brush line does); inside it one flat pale wash, darker only in a narrow band where it
// pools at the edge, uneven in broad pools and broken by thin dry streaks where the paper shows; and the dry brush laid
// on it as cards (the monkey's fur, the donkey's coat and mane, the straw). The room's lamps do not model it: ink on
// paper has no light and shade of its own. Its face is his: a pale mask
// under a low dark brow, a deep-set eye that is a dot and a lid line, a short muzzle. The whole is built a part at a
// time between frames. Nothing is solid; nothing climbs the wall; the somersault tops out below 0.8 m, well under the
// frame. What gets out: the donkey with its sheaves (src/escape/donkey.js); while it is out the monkey performs alone.
//
// What it leaves out: every person in the screen, and the cord, the trainer's switch and the trainer's hand on the
// monkey, because those are the parts of the picture that are not ours to move.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, canvasTexture } from '../paintlife.js';
import { noise } from './stagecraft.js';
import { Ink, ribbon, loft } from './gongbi.js';
import { sumiPaint, CELL, stickAt, monkeyGeosGen, MONKEY_PARTS, newMonkeyPose, poseMonkey, donkeyGeosGen, DONKEY_PARTS, newDonkeyPose, poseDonkey, donkeyWalk } from './yasunobu.js';
import { LOWMEM } from '../budget.js';

const TAU = Math.PI * 2;
const sm = (x, a, b) => ease.smooth(ramp(x, a, b));
const SCM = 1.06, SCD = 1.1;                         // the monkey (about 0.44 m to the crown standing), the donkey (0.48 m to the withers)
// Where things are on the floor (along the wall from the middle, to the right; out from the canvas plane), metres.
const HOME = [0.15, 0.3];                            // the monkey is drawn here, crouched, under its own place in the picture
const SPOT = [-0.02, 0.98];                          // where it performs, facing left as it stands in the picture
const D0 = [1.32, 0.86], D1 = [0.8, 0.8];              // the donkey: in from the right, under the harvest, to here, facing left
// The ground (u from GU0 to GU1, out from GO0 to GO1): the screen's own paper and its ink, as far as the action needs
const GU0 = -1.25, GU1 = 1.95, GO0 = -0.3, GO1 = 1.55;

// The timeline (show seconds).
const T_DRAW = [0.15, 1.6], T_DDRAW = [0.5, 2.1];   // drawn in: the monkey (wash, fur, line), the donkey
const T_OUT = [1.65, 3.05];                          // the monkey goes out on all fours to its spot
const T_DWALK = [1.0, 3.9];                          // the donkey walks in and stops
const RISE = 3.05;                                   // it picks up its stick and rises: the routine (below) starts here
const PER = 8.4;                                     // and repeats every so often while you look

lifeFor(158485, {
  title: /^Monkey Trainers/,
  word: 'somersault',
  stage: { out: 1.5, half: 1.6, cam: { dist: 2.25, side: 0.3, height: 0.42, fov: 64, lookU: 0.25, lookOut: 0.6, lookH: 0.8 } },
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
      const was = L.group.visible; L.group.visible = true; this.ground.visible = true;
      const p = G.warm ? G.warm(L.group) : r.compileAsync(L.group, G.camera, G.scene);
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2000); }
      L.group.visible = was; this.ground.visible = false;
    }
  },
  live() { return this.done === true && this.ready !== false; },

  *make(L) {
    const P = L.pal, col = (h, a = 0.15) => P.near(h, a);
    this.tmp = new THREE.Vector3(); this.Rm = new THREE.Matrix4(); this.Rd = new THREE.Matrix4(); this.Ms = new THREE.Matrix4();
    this.q = new THREE.Quaternion(); this.e = new THREE.Euler(0, 0, 0, 'YXZ'); this.s3 = new THREE.Vector3();

    // ---------------------------------------------------------- the ground: his paper and its ink, on the floor
    const W = LOWMEM ? 512 : 1024, H = LOWMEM ? 288 : 576;
    yield;
    const tex = canvasTexture(W, H, (g) => this.paintGround(g, W, H, col));
    yield;
    tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.anisotropy = 4;
    // (its pixels sent to the graphics card now, each in a slice of its own, not in the show's first frame)
    const Gr = L.k && L.k.G && L.k.G.renderer, up = t => { if (Gr && Gr.initTexture) Gr.initTexture(t); };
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

    // ---------------------------------------------------------- the rig: the monkey, the donkey, and the set
    const mat = this.mat = sumiPaint({ glow: 0.55, edge: 0.6 }); yield; up(mat.map); yield;
    this.U = mat.userData.u;
    const mg = yield* monkeyGeosGen(col), dg = yield* donkeyGeosGen(col), set = this.setGeo(L, col); yield;
    let verts = set.attributes.position.count; for (const k of MONKEY_PARTS) verts += mg[k].attributes.position.count; for (const k of DONKEY_PARTS) verts += dg[k].attributes.position.count;
    this.tris = Math.round(verts / 3);
    const rig = this.rig = L.rig(MONKEY_PARTS.length + DONKEY_PARTS.length + 2, verts + 64, mat);
    this.mid = {}; for (const k of MONKEY_PARTS) { this.mid[k] = rig.add(rig.geo(mg[k])); rig.show(this.mid[k], false); yield; }
    this.did = {}; for (const k of DONKEY_PARTS) { this.did[k] = rig.add(rig.geo(dg[k])); rig.show(this.did[k], false); yield; }
    this.setId = rig.add(rig.geo(set)); rig.show(this.setId, false);
    // the set stands where it is drawn: its geometry is in the floor's own terms (along, up, out), placed once
    rig.put(this.setId, L.floor(0, 0).x, L.y, L.floor(0, 0).z, L.yawOut, 0, 0, 1);
    this.MP = newMonkeyPose(); this.DP = newDonkeyPose(); this.A = newMonkeyPose(); this.B = newMonkeyPose();
    this.mroot = { u: 0, out: 0, yaw: 0, lift: 0 };
    // the walk out: a curve from where it is drawn to its spot, ending facing left
    const C3 = pts => { const c = new THREE.CatmullRomCurve3(pts.map(([u, o]) => new THREE.Vector3(u, 0, o)), false, 'centripetal'); c.arcLengthDivisions = 200; c.updateArcLengths(); return c; };
    this.outPath = C3([HOME, [0.2, 0.55], [0.14, 0.86], [0.04, 0.97], SPOT]); this.outLen = this.outPath.getLength();
    this.pv = new THREE.Vector3(); this.tg = new THREE.Vector3();
    // the spot's frame (where its stick lies until it takes it up)
    L.floor(SPOT[0], SPOT[1], this.tmp); this.e.set(0, L.yawOf(-1, 0), 0); this.q.setFromEuler(this.e);
    this.Rspot = new THREE.Matrix4().compose(this.tmp.setY(L.y), this.q, new THREE.Vector3(SCM, SCM, SCM));
  },

  // ---------------------------------------------------------------- the ground, painted
  // His ground is the paper itself, with a few broad grey strokes laid level, darker touches at the foot of a rock, tufts
  // flicked in and dots of moss. Here: a wash of the paper's tone so thin it is hardly there, under where they stand
  // and walk; his level strokes, dry and grey, broken at their ends; a few dots of moss at the foot of the grass.
  paintGround(g, W, H, col) {
    let s = 158485; const R = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    const X = u => (u - GU0) / (GU1 - GU0) * W, Y = o => (o - GO0) / (GO1 - GO0) * H, sx = W / (GU1 - GU0), sy = H / (GO1 - GO0);
    const paper = col('#cdbda2', 0.1), ink = col('#2c2620', 0.05), grey = col('#6f675c', 0.1);
    const rgba = (c, a) => `rgba(${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)},${a})`;
    const pc = paper.clone().convertLinearToSRGB(), ic = ink.clone().convertLinearToSRGB(), gc = grey.clone().convertLinearToSRGB();
    g.clearRect(0, 0, W, H);
    // the wash: a few soft pools of thin paper-coloured wash, barely there, under where they stand and walk
    const pools = [[-0.25, 0.95, 0.9, 0.35], [0.85, 0.72, 0.9, 0.3], [-0.85, 0.52, 0.45, 0.25]];
    for (let i = 0; i < 36; i++) {
      const p = pools[i % pools.length], u = p[0] + (R() - 0.5) * p[2], o = p[1] + (R() - 0.5) * p[3], rx = (0.12 + R() * 0.2) * sx, ry = (0.05 + R() * 0.08) * sy;
      const gr = g.createRadialGradient(X(u), Y(o), 0, X(u), Y(o), rx); gr.addColorStop(0, rgba(pc, 0.05)); gr.addColorStop(0.7, rgba(pc, 0.025)); gr.addColorStop(1, rgba(pc, 0));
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
    level(-0.5, 0.45, 1.08, 0.035, 0.42); level(-0.3, 0.18, 1.17, 0.02, 0.32); level(0.45, 1.6, 0.8, 0.03, 0.38); level(0.6, 1.25, 0.88, 0.016, 0.3);
    level(-1.05, -0.45, 0.62, 0.03, 0.4); level(-0.2, 0.5, 0.42, 0.02, 0.22); level(1.1, 1.75, 0.55, 0.022, 0.3);
    // moss dots, in little clusters, as he puts them along a bank
    const dots = (u0, o0, n, spread) => { for (let i = 0; i < n; i++) { const u = u0 + (R() - 0.5) * spread, o = o0 + (R() - 0.5) * spread * 0.5, r = (0.0025 + R() * 0.003) * sx; g.fillStyle = rgba(ic, 0.55 + R() * 0.3); g.beginPath(); g.ellipse(X(u), Y(o), r, r * 0.7, R(), 0, TAU); g.fill(); } };
    dots(-0.9, 0.5, 6, 0.2); dots(1.36, 0.42, 4, 0.16);
  },

  // ---------------------------------------------------------------- the set: his grass, drawn root to tip
  setGeo(L, col) {
    const G = new Ink(); let s = 1613; const R = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    const V3 = (x, y, z) => new THREE.Vector3(x, y, z), INK = col('#2a231c', 0.05), GRASS = [col('#3d3a2e', 0.1), col('#5a5644', 0.1), col('#7c7560', 0.1)];
    // (the set's frame: x along the wall to the right, y up, z out of the wall)
    // grass, as he flicks it in at the foot of a tree or a bank: clumps of tufts, each tuft two crossed cards standing,
    // drawn up from the root; a big clump at the left and one at the right where the donkey comes in, a few on their own
    const tuft = (x, z, h, b0) => { const t0 = R() * TAU; for (const a of [t0, t0 + Math.PI / 2]) { const c = GRASS[Math.floor(R() * 3)]; ribbon(G, [V3(x, 0, z), V3(x, h * 0.5, z), V3(x + (R() - 0.5) * 0.03, h, z + (R() - 0.5) * 0.02)], [h * 0.38, h * 0.5, h * 0.58], V3(Math.cos(a), 0, Math.sin(a)), CELL.tuft, c, { birth: [b0, b0 + 0.3] }); } };
    const clump = (x0, z0, n, h, spread, b0) => { for (let i = 0; i < n; i++) { const a = R() * TAU, r = Math.sqrt(R()) * spread; tuft(x0 + Math.cos(a) * r, z0 + Math.sin(a) * r * 0.7, h * (0.55 + 0.6 * R()) * (1 - 0.4 * r / spread), b0 + R() * 0.2); } };
    clump(-0.92, 0.52, 9, 0.15, 0.17, 0.15); clump(-0.62, 0.74, 3, 0.08, 0.06, 0.3); clump(1.36, 0.44, 7, 0.13, 0.14, 0.2); clump(1.12, 0.3, 2, 0.07, 0.04, 0.35);
    for (const [x, z, h] of [[0.44, 1.2, 0.06], [-0.4, 0.42, 0.05], [0.62, 1.02, 0.045], [-0.3, 1.28, 0.05]]) tuft(x, z, h, 0.3 + R() * 0.3);
    // (the set's frame is the floor's: x along, z out; put in the rig with the wall's yaw, so x and z come out right)
    return G.geo();
  },

  hideAll() { if (!this.rig || this.done !== true) return; for (const k of MONKEY_PARTS) this.rig.show(this.mid[k], false); for (const k of DONKEY_PARTS) this.rig.show(this.did[k], false); this.rig.show(this.setId, false); this.ground.visible = false; },

  start(L, resumed) { this.lastT = -1; this.calmAt = {}; this.off = 0; this.shown = false; if (!resumed) this.hideAll(); },
  back(L) { this.hurry = false; this.k0 = { t: this.lastShow || 0 }; },
  end(L) { this.hurry = false; this.hideAll(); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hideAll(); this.lastShow = 0; this.off = 0; },

  // ---------------------------------------------------------------- the monkey: where, and how it stands, at show-time t
  monkeyAt(L, t, P, root) {
    root.lift = 0;
    // drawn in, crouched at home, facing out; then out on all fours along its curve to the spot
    if (t < RISE) {
      const k = clamp01((t - T_OUT[0]) / (T_OUT[1] - T_OUT[0])), e = ease.inOut(k), d = e * this.outLen;
      this.outPath.getPointAt(clamp01(d / this.outLen), this.pv); this.outPath.getTangentAt(Math.min(0.999, clamp01(d / this.outLen)), this.tg);
      root.u = this.pv.x; root.out = this.pv.z; root.yaw = L.yawOf(this.tg.x, this.tg.z);
      const go = t < T_OUT[0] ? 0 : Math.min(1, Math.sin(Math.PI * k) * 2.2);
      this.quad(P, d / 0.17, go, t);
      return;
    }
    root.u = SPOT[0]; root.out = SPOT[1]; root.yaw = L.yawOf(-1, 0);
    const r = (t - RISE) % PER, n = Math.floor((t - RISE) / PER);
    this.routine(L, r, n, P, root, t);
  },
  // On all fours: phase ph (strides), go 0 standing to 1 walking. A primate's walk: hind, the other side's fore, the other
  // hind, this side's fore; the back level, the head up, the tail hanging in a curve.
  quad(P, ph, go, t) {
    copyPose(P, POSE.quad);
    const off = [0.0, 0.5, 0.25, 0.75];       // hands L, R; feet L, R
    for (let i = 0; i < 4; i++) {
      const q = ((ph + off[i]) % 1 + 1) % 1, st = q < 0.6, s = st ? q / 0.6 : (q - 0.6) / 0.4;
      const z = go * (st ? 0.05 - 0.1 * s : -0.05 + 0.1 * (0.5 - 0.5 * Math.cos(Math.PI * s))), y = st ? 0 : go * 0.028 * Math.sin(Math.PI * s);
      const v = i < 2 ? P.hand[i] : P.foot[i - 2]; v[2] += z; v[1] += y;
    }
    P.hip[1] += go * 0.006 * Math.cos(ph * TAU * 2); P.roll = go * 0.04 * Math.sin(ph * TAU);
    P.head[0] += 0.05 * Math.sin(ph * TAU * 2) * go; P.tail[3] = 0.15 * Math.sin(ph * TAU) * go + 0.08 * Math.sin(t * 1.3);
  },
  // The routine at its spot, from r = 0 (it has just arrived): it takes up its stick and rises into the pose in the
  // picture; looks up at the picture; taps the stick twice; gathers; the somersault; lands, back in the pose; holds it;
  // sits down, scratches, looks about; and (r runs on to PER) rises again for the next.
  routine(L, r, n, P, root, t) {
    const calm = this.calmFor(L, n), F = calm ? 1.15 : 0.52;      // the somersault's time in the air (calm: a roll on the ground)
    // the keyframes, in order: [time, pose, easing]
    const T1 = 0.55, T2 = 1.3, T3 = 1.75, T4 = 2.45, T5 = 2.62, T6 = 2.92, T7 = 3.25, TJ = 3.5, TL = TJ + F, T8 = TL + 0.32, T9 = TL + 0.95, T10 = T9 + 1.2, T11 = T10 + 0.7;
    if (r < T1) { mixPose(P, POSE.quad, POSE.pick, ease.inOut(r / T1)); }
    else if (r < T2) { mixPose(P, POSE.pick, POSE.stand, ease.inOut((r - T1) / (T2 - T1))); P.hip[1] += -0.012 * Math.sin(Math.PI * (r - T1) / (T2 - T1)); }
    else if (r < T3) { copyPose(P, POSE.stand); this.breathe(P, r); }
    else if (r < T4) { const q = (r - T3) / (T4 - T3), e = Math.sin(Math.PI * Math.min(1, q * 1.15)); mixPose(P, POSE.stand, POSE.look, ease.smooth(Math.min(1, e * 1.4))); }
    else if (r < T6) {
      // two taps of the stick on the ground, a beat apart
      copyPose(P, POSE.stand); const q = (r - T4) / (T6 - T4), tap = Math.max(0, Math.sin(Math.PI * ((q * 2) % 1)));
      P.stick[0] += 0.85 * tap; P.hand[0][1] -= 0.09 * tap; P.hand[0][2] -= 0.02 * tap; P.chest[0] += 0.12 * tap; P.hip[1] -= 0.01 * tap;
    }
    else if (r < T7) { mixPose(P, POSE.stand, POSE.gather, ease.inOut((r - T6) / (T7 - T6))); }
    else if (r < TJ) { copyPose(P, POSE.gather); const q = (r - T7) / (TJ - T7); P.hip[1] -= 0.012 * Math.sin(Math.PI * q * 0.5); }
    else if (r < TL) {
      // the somersault: up off both feet, tucked, over backwards, and down
      const q = (r - TJ) / F;
      if (!calm) {
        const h = 0.32 * 4 * q * (1 - q), turn = ease.inOut(clamp01((q - 0.06) / 0.86));
        mixPose(P, POSE.gather, POSE.tuck, ease.out(clamp01(q / 0.3))); if (q > 0.62) mixPose(P, POSE.tuck, POSE.land, ease.inOut((q - 0.62) / 0.38));
        P.spin = -TAU * turn; P.spinAt[1] = 0.2; P.spinAt[2] = 0.0; root.lift = h; root.back = 0.12 * q;
      } else {
        // reduced motion: a roll over backwards along the ground, at half the turn
        const turn = ease.inOut(q);
        const tk = ease.out(clamp01(q / 0.2)) * (1 - ease.inOut(clamp01((q - 0.78) / 0.22)));
        mixPose(P, POSE.gather, POSE.tuck, ease.out(clamp01(q / 0.2))); if (q > 0.78) mixPose(P, POSE.tuck, POSE.land, ease.inOut((q - 0.78) / 0.22));
        // (curled low, a ball turning on the ground about its own middle)
        const dn = 0.085 * tk; P.hip[1] -= dn; for (let i = 0; i < 2; i++) { P.hand[i][1] -= dn; P.foot[i][1] -= dn; }
        P.spin = -TAU * turn; P.spinAt[1] = 0.16; P.spinAt[2] = 0.05; root.back = 0.2 * turn;
      }
    }
    else if (r < T8) { mixPose(P, POSE.land, POSE.land, 0); const q = (r - TL) / (T8 - TL); P.hip[1] -= 0.03 * Math.sin(Math.PI * q); root.back = calm ? 0.16 : 0.12; }
    else if (r < T9) { mixPose(P, POSE.land, POSE.stand, ease.outBack((r - T8) / (T9 - T8)) * 0.92 + 0.08 * ease.inOut((r - T8) / (T9 - T8))); root.back = lerp(calm ? 0.16 : 0.12, 0, ease.inOut((r - T8) / (T9 - T8))); }
    else if (r < T10) { copyPose(P, POSE.stand); this.breathe(P, r); P.chest[0] -= 0.06 * Math.sin(Math.PI * clamp01((r - T9) / 0.6)); }
    else if (r < T11) { mixPose(P, POSE.stand, POSE.sit, ease.inOut((r - T10) / (T11 - T10))); }
    else {
      // sitting: it scratches its side with a hind foot, looks about, and (near the end of the round) gets up again
      const q = r - T11, rest = PER - T11;
      copyPose(P, POSE.sit);
      const sc = clamp01(q / 0.3) * (1 - clamp01((q - 1.6) / 0.3));
      if (sc > 0) { mixPose(P, P, POSE.scratch, sc); P.foot[0][1] += 0.012 * Math.sin(q * (calm ? 9 : 22)) * sc; P.foot[0][2] += 0.008 * Math.sin(q * (calm ? 9 : 22) + 1) * sc; }
      P.head[1] += 0.5 * Math.sin(q * 0.9) * clamp01((q - 1.8) / 0.5); P.head[0] -= 0.12 * clamp01((q - 2.0) / 0.4);
      if (q > rest - 0.5) mixPose(P, P, POSE.quad, ease.inOut((q - (rest - 0.5)) / 0.5));
    }
    if (r >= T2 && r < T6) this.breathe(P, r);
  },
  breathe(P, r) { P.chest[0] += 0.012 * Math.sin(r * 3.1); P.tail[3] += 0.12 * Math.sin(r * 1.4); P.head[2] += 0.03 * Math.sin(r * 0.9); },
  // reduced motion, as it was when this round began (a round already under way keeps its trick)
  calmFor(L, n) { if (!(n in this.calmAt)) this.calmAt[n] = !!L.calm; return this.calmAt[n]; },

  update(L, dt) {
    if (this.done === false && L.quiet) this.finish();
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', ret = ph === 'return';
    // (not built yet: the picture stays still, and the show's clock waits for it)
    if (!this.live() && !(L.quiet && this.done === true)) { this.hurry = !ret; if (showing) this.off = L.t; this.hideAll(); return; }
    this.hurry = false;
    if (ret && !this.shown) { this.hideAll(); return; }      // (it went back before it was ever seen)
    if (showing) this.shown = true;
    const t = showing ? L.t - this.off : (this.k0 ? this.k0.t : this.lastShow || 0);
    if (showing) this.lastShow = t;
    const U = this.U, rig = this.rig, calm = L.calm;
    // ---- the ground, and the set drawn root to tip
    const spread = showing ? ease.out(ramp(t, 0.05, 1.7)) : ret ? 1 - ease.inOut(ramp(L.ret, 0.45, 1)) : 0;
    this.gu.uSpread.value = spread; this.ground.visible = spread > 0.002;
    U.uDraw.value = showing ? ramp(t, 0.35, 1.9) : ret ? 1 - ramp(L.ret, 0.3, 0.85) : 0;
    rig.show(this.setId, U.uDraw.value > 0.001);
    // ---- the monkey
    const P = this.MP, root = this.mroot; root.back = 0;
    let showA;
    if (ret) {
      // going back: down on all fours, and back toward the foot of the picture as the line lifts and the wash dries
      const r0 = this.k0.t; this.monkeyAt(L, r0, this.B, this.rootB || (this.rootB = {}));
      const k = ease.inOut(ramp(L.ret, 0, 0.3)), go = ramp(L.ret, 0.15, 0.4) * (1 - ramp(L.ret, 0.85, 1));
      const rb = this.rootB, dist = ease.inOut(ramp(L.ret, 0.2, 1)) * 0.42;
      const du = HOME[0] - rb.u, dout = HOME[1] - rb.out, dl = Math.hypot(du, dout) || 1;
      this.quad(this.A, dist / 0.17, go, t + L.ret * 2);
      if (this.B.spin < -0.01) this.B.spin = -TAU;      // (a somersault under way finishes its turn rather than unwinding)
      mixPose(P, this.B, this.A, k);
      root.u = rb.u + du / dl * dist; root.out = rb.out + dout / dl * dist; root.yaw = rb.yaw + angDiff(rb.yaw, L.yawOf(du, dout)) * k; root.lift = (rb.lift || 0) * (1 - k);
      showA = 1 - ramp(L.ret, 0.25, 0.9);
    } else {
      this.monkeyAt(L, t, P, root);
      showA = ramp(t, T_DRAW[0], T_DRAW[1]);
    }
    U.uShowA.value = showA;
    const on = showA > 0.001 && (showing || ret);
    for (const k of MONKEY_PARTS) rig.show(this.mid[k], on);
    if (on) {
      const bu = root.back ? root.back : 0;      // (the somersault carries it back a little, the way it faces is -u: back is +u)
      L.floor(root.u + bu, root.out, this.tmp);
      this.e.set(0, root.yaw, 0); this.q.setFromEuler(this.e);
      this.Rm.compose(this.tmp.setY(L.y + (root.lift || 0)), this.q, this.s3.setScalar(SCM));
      poseMonkey(rig, this.mid, P, this.Rm);
      // the stick: on the ground at its place until the monkey takes it up
      const r = t - RISE, held = ret || (t >= RISE && (r >= 0.48 || t >= RISE + PER));
      if (!held) { stickAt(this.Ms, this.Rspot, 0.045, 0.005, 0.13, 0.0, 0.25); rig.mat(this.mid.stick, this.Ms); }
    }
    // ---- the donkey
    const DP = this.DP, dOut = this.dOut = !!this.donkeyOut; this.donkeyOut = false;      // (the donkey is out in the building: src/escape/donkey.js)
    let showB = dOut ? 0 : ret ? 1 - ramp(L.ret, 0.15, 0.8) : ramp(t, T_DDRAW[0], T_DDRAW[1]);
    U.uShowB.value = showB;
    const dOn = showB > 0.001 && (showing || ret);
    for (const k of DONKEY_PARTS) rig.show(this.did[k], dOn);
    if (dOn) this.donkeyAt(L, t, DP, ret ? L.ret : -1, calm);
    // ---- the shadows on the ground
    const S = this.gu.uSh.value;
    // (along and out, from a point in the room: the floor's own terms, as the ground's shader reads them)
    const lu = (x, z) => (x - L.cx) * L.tx + (z - L.cz) * L.tz, lo = (x, z) => (x - L.cx) * L.nx + (z - L.cz) * L.nz;
    if (on) { const x = this.Rm.elements[12], z = this.Rm.elements[14], h = root.lift || 0; S[0].set(lu(x, z), lo(x, z), 0.13 * SCM * (1 + h * 1.2), 0.5 * showA * (1 - Math.min(0.7, h * 2))); } else S[0].w = 0;
    if (dOn) { for (let i = 0; i < 2; i++) { this.tmp.set(0, 0, i ? -0.13 : 0.12).applyMatrix4(this.Rd); S[1 + i].set(lu(this.tmp.x, this.tmp.z), lo(this.tmp.x, this.tmp.z), 0.15, 0.55 * showB); } } else { S[1].w = 0; S[2].w = 0; }
    S[3].w = 0;
    // ---- sounds, as things happen
    if (showing && !L.quiet && this.lastT >= 0) this.sounds(L, this.lastT, t, calm);
    L.voice().place();
    this.lastT = showing ? t : this.lastT;
  },

  donkeyAt(L, t, P, ret, calm) {
    const W = this.Rd;
    // in along a straight way from the right, slowing to a stop; it stands broadside, facing left, its head turned to the
    // monkey; ears and tail at the somersault; then it puts its head down to the grass at its feet
    const k = clamp01((t - T_DWALK[0]) / (T_DWALK[1] - T_DWALK[0])), e = 1 - Math.pow(1 - k, 1.6);
    const u = lerp(D0[0], D1[0], e), o = lerp(D0[1], D1[1], e), dist = Math.hypot(D1[0] - D0[0], D1[1] - D0[1]) * e;
    const go = t < T_DWALK[0] ? 0 : clamp01(Math.min((t - T_DWALK[0]) / 0.3, (T_DWALK[1] - t) / 0.7)) * (ret >= 0 ? 0 : 1);
    Object.assign(P, newDonkeyPoseInto(P));
    donkeyWalk(P, dist / 0.34, go, calm);
    // after it stops: the head round to the monkey, watching; at the gather the ears come forward; at the leap the head
    // comes up; when it lands a toss of the head and a swish of the tail; then the head goes down to the grass
    const r = t - RISE, n = Math.max(0, Math.floor(r / PER)), rr = r - n * PER;
    const watch = sm(t, 3.4, 4.4);
    P.neck = -0.05 * watch; P.neckYaw = 0.22 * watch; P.head = 0.15 * watch; P.headYaw = 0.12 * watch;
    if (r > 0) {
      const ears = sm(rr, 2.6, 2.95) * (1 - sm(rr, 5.2, 5.8)), up = sm(rr, 3.3, 3.6) * (1 - sm(rr, 4.3, 4.9)), toss = Math.sin(Math.PI * clamp01((rr - 4.15) / 0.5));
      P.ears[0][0] = P.ears[1][0] = 0.45 * ears; P.ears[0][1] = P.ears[1][1] = -0.35 * ears;
      P.neck -= 0.24 * up; P.head -= 0.16 * up + 0.14 * toss * (calm ? 0.5 : 1); P.neckYaw += 0.12 * up;
      P.tail[0] = (calm ? 0.2 : 0.4) * toss * Math.sin(rr * 9);
      // grazing, in the sitting part of the monkey's round
      const graze = sm(rr, 6.0, 6.8) * (1 - sm(rr, PER - 0.6, PER - 0.1));
      P.neck += 0.75 * graze; P.head += 0.45 * graze; P.neckYaw *= 1 - graze; P.headYaw *= 1 - graze;
      P.head += 0.05 * graze * Math.sin(rr * 5);
    }
    // always: the ears turning a little, now one and now the other, the tail now and then
    P.ears[0][1] += 0.12 * Math.sin(t * 0.7) * Math.max(0, Math.sin(t * 0.31)); P.ears[1][1] += 0.12 * Math.sin(t * 0.9 + 1) * Math.max(0, Math.sin(t * 0.27 + 2));
    P.tail[0] += 0.12 * Math.sin(t * 1.1) * Math.max(0, Math.sin(t * 0.4));
    L.floor(u, o, this.tmp); this.e.set(0, L.yawOf(-1, 0.04), 0); this.q.setFromEuler(this.e);
    W.compose(this.tmp.setY(L.y), this.q, this.s3.setScalar(SCD));
    poseDonkey(this.rig, this.did, P, W);
  },

  // ---------------------------------------------------------------- sounds: only what is there makes a sound
  sounds(L, t0, t1, calm) {
    const v = L.voice(), dk = !this.dOut;
    // the monkey's hands and feet on the ground, going out; the donkey's hooves, walking in, and its straw
    for (let i = 0; i < 10; i++) { const x = T_OUT[0] + 0.12 + i * 0.13; if (x < T_OUT[1] && t0 < x && t1 >= x) noise(v, 0, { d: 0.03, vol: 0.004, bp: 1800, q: 1.5 }); }
    if (dk) for (let i = 0; i < 12; i++) { const x = T_DWALK[0] + 0.15 + i * 0.24; if (x < T_DWALK[1] - 0.2 && t0 < x && t1 >= x) { noise(v, 0, { d: 0.05, vol: 0.008, bp: 900, q: 2 }); v.note(280, 0.05, { vol: 0.004, type: 'triangle', to: 200, attack: 0.003 }); if (i % 2) noise(v, 0.02, { d: 0.14, vol: 0.003, hp: 3500 }); } }
    const r0 = t0 - RISE, r1 = t1 - RISE; if (r1 < 0) return;
    const n = Math.floor(r1 / PER), b = n * PER, F = this.calmFor(L, n) ? 1.15 : 0.52, TJ = 3.5, TL = TJ + F, a0 = r0 - b, a1 = r1 - b;
    if (a0 < 0.45 && a1 >= 0.45) v.chirp(700, 900, 0.16, { vol: 0.012 });                                    // a coo as it takes up the stick
    if (a0 < 1.2 && a1 >= 1.2) v.chirp(820, 620, 0.12, { vol: 0.01 });
    if ((a0 < 2.53 && a1 >= 2.53) || (a0 < 2.83 && a1 >= 2.83)) { noise(v, 0, { d: 0.03, vol: 0.016, bp: 2600, q: 4 }); v.note(1500, 0.04, { vol: 0.006, type: 'triangle', attack: 0.002 }); }      // the stick on the ground
    if (a0 < TJ - 0.02 && a1 >= TJ - 0.02) { noise(v, 0, { d: 0.05, vol: 0.006, bp: 1400, q: 1.5 }); if (!calm) noise(v, 0.06, { d: 0.32, vol: 0.006, bp: 700, q: 0.8, attack: 0.12 }); }      // the push off; the air
    if (a0 < TL && a1 >= TL) { noise(v, 0, { d: 0.08, vol: calm ? 0.007 : 0.014, lp: 500, attack: calm ? 0.02 : 0.002 }); v.note(110, 0.09, { vol: calm ? 0.005 : 0.01, type: 'sine', to: 70, attack: calm ? 0.02 : 0.004 }); }      // down on both feet
    if (a0 < TL + 0.55 && a1 >= TL + 0.55) for (let i = 0; i < 4; i++) v.chirp(900 + i * 60, 1150 + i * 40, 0.06, { at: i * 0.08, vol: calm ? 0.006 : 0.011 });      // pleased with itself
    if (dk && a0 < TL + 0.45 && a1 >= TL + 0.45) noise(v, 0.0, { d: 0.32, vol: calm ? 0.005 : 0.01, bp: 520, q: 1.2, attack: 0.05 });      // the donkey blows through its nose
  },
});

// ------------------------------------------------------------------ poses --
// In the monkey's own frame (z ahead, y up, x its left); see newMonkeyPose in yasunobu.js. stand is the picture's.
const P0 = newMonkeyPose();
const pose = o => { const p = JSON.parse(JSON.stringify(P0)); return Object.assign(p, JSON.parse(JSON.stringify(o))); };
const POSE = {
  quad: pose({ hip: [0, 0.148, -0.07], pitch: 1.2, chest: [0.28, 0, 0], head: [-1.2, 0, 0], hand: [[0.045, 0, 0.13], [-0.045, 0, 0.13]], foot: [[0.05, 0, -0.035], [-0.05, 0, -0.035]], handTurn: [[-1.45, 0, 0], [-1.45, 0, 0]], tail: [1.1, 0.5, 0.25, 0], stick: [1.3, 0.2, 0] }),
  pick: pose({ hip: [0, 0.12, -0.03], pitch: 0.75, chest: [0.25, 0, 0], head: [-0.6, 0, 0], hand: [[0.04, 0.01, 0.12], [-0.05, 0.04, 0.09]], foot: [[0.05, 0, -0.005], [-0.05, 0, -0.01]], handTurn: [[-1.0, 0, 0], [-1.2, 0, 0]], tail: [0.8, 0.4, 0.2, 0], stick: [0.02, 0.25, 0] }),
  stand: pose({ hip: [0, 0.178, 0], pitch: 0.28, chest: [0.14, 0, 0], head: [-0.38, 0, 0], hand: [[0.04, 0.26, 0.15], [-0.045, 0.19, 0.075]], foot: [[0.045, 0, 0.045], [-0.04, 0, -0.03]], handTurn: [[-0.2, 0, 0], [-0.5, 0, 0]], tail: [0.35, 0.2, 0.12, 0], stick: [0.42, 0.05, 0] }),
  look: pose({ hip: [0, 0.18, 0], pitch: 0.12, yaw: -0.3, chest: [-0.05, -0.32, 0], head: [-0.75, -0.55, 0.12], hand: [[0.05, 0.22, 0.12], [-0.04, 0.18, 0.07]], foot: [[0.045, 0, 0.045], [-0.04, 0, -0.03]], handTurn: [[-0.3, 0, 0], [-0.5, 0, 0]], tail: [0.4, 0.25, 0.1, 0.2], stick: [0.5, 0.1, 0] }),
  gather: pose({ hip: [0, 0.118, -0.012], pitch: 0.6, chest: [0.28, 0, 0], head: [-0.75, 0, 0], hand: [[0.06, 0.15, -0.07], [-0.06, 0.15, -0.07]], foot: [[0.045, 0, 0.03], [-0.045, 0, 0.0]], handTurn: [[0.2, 0, 0], [0.2, 0, 0]], tail: [0.5, 0.3, 0.2, 0], stick: [1.0, 0.5, 0] }),
  tuck: pose({ hip: [0, 0.2, 0.0], pitch: 0.55, chest: [0.45, 0, 0], head: [0.15, 0, 0], hand: [[0.05, 0.22, 0.1], [-0.05, 0.22, 0.1]], foot: [[0.04, 0.13, 0.08], [-0.04, 0.13, 0.08]], handTurn: [[-0.6, 0, 0], [-0.6, 0, 0]], footTurn: [[0.6, 0, 0], [0.6, 0, 0]], tail: [0.3, 0.6, 0.6, 0], stick: [0.2, 0.3, 0] }),
  land: pose({ hip: [0, 0.13, -0.01], pitch: 0.5, chest: [0.18, 0, 0], head: [-0.6, 0, 0], hand: [[0.07, 0.2, 0.13], [-0.07, 0.18, 0.12]], foot: [[0.05, 0, 0.03], [-0.05, 0, 0.0]], handTurn: [[-0.4, 0, 0], [-0.4, 0, 0]], tail: [0.2, 0.15, 0.1, 0], stick: [0.3, 0.2, 0] }),
  sit: pose({ hip: [0, 0.052, -0.02], pitch: -0.12, chest: [0.3, 0, 0], head: [-0.25, 0, 0], hand: [[0.05, 0.065, 0.085], [-0.045, 0.02, 0.1]], foot: [[0.055, 0, 0.075], [-0.05, 0, 0.07]], handTurn: [[-0.6, 0, 0], [-1.2, 0, 0]], tail: [1.4, 0.1, 0.0, 0.5], stick: [1.25, 0.5, 0] }),
  scratch: pose({ hip: [0, 0.052, -0.02], pitch: -0.05, roll: -0.15, chest: [0.25, 0.1, -0.12], head: [-0.15, 0.4, 0.1], hand: [[0.05, 0.065, 0.085], [-0.06, 0.01, 0.06]], foot: [[0.09, 0.09, -0.02], [-0.05, 0, 0.07]], handTurn: [[-0.6, 0, 0], [-1.2, 0, 0]], footTurn: [[0.9, 0.4, 0], [0, 0, 0]], tail: [1.4, 0.1, 0.0, 0.5], stick: [1.25, 0.5, 0] }),
};
function copyPose(o, a) { mixPose(o, a, a, 0); }
// o = a + (b - a) * k, field by field (o may be a)
function mixPose(o, a, b, k) {
  for (const key of Object.keys(a)) {
    const x = a[key], y = b[key];
    if (typeof x === 'number') o[key] = x + (y - x) * k;
    else if (Array.isArray(x)) { if (!o[key]) o[key] = JSON.parse(JSON.stringify(x)); for (let i = 0; i < x.length; i++) { if (typeof x[i] === 'number') o[key][i] = x[i] + (y[i] - x[i]) * k; else for (let j = 0; j < x[i].length; j++) o[key][i][j] = x[i][j] + (y[i][j] - x[i][j]) * k; } }
  }
  return o;
}
const angDiff = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
function newDonkeyPoseInto(P) { P.lift = 0; P.pitch = 0; P.roll = 0; P.neck = 0; P.neckYaw = 0; P.head = 0; P.headYaw = 0; for (let i = 0; i < 2; i++) { P.ears[i][0] = 0; P.ears[i][1] = 0; } for (let i = 0; i < 4; i++) { P.legs[i][0] = 0; P.legs[i][1] = 0; } P.tail[0] = 0; P.tail[1] = 0; P.sheaf = 0; return P; }
