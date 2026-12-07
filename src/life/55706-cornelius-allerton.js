// Ammi Phillips, Cornelius Allerton (1821-22), Gallery 263. The word: saddled.
//
// A country doctor sits for a travelling limner: Dr Cornelius Allerton, in a black coat and a white stock and ruffle,
// in a painted yellow chair against a sober grey ground, his finger keeping his place in the first volume of Parr's
// Medical Dictionary, A to N. Phillips was a sign painter who taught himself portraits: the face hardly modelled, every
// detail of the man set down plainly. And at the left, on a strip of dark turf far off, as small as a toy, a grey horse
// stands in profile, saddled and bridled, its reins hanging slack: the museum says only that a tiny horse in the distance
// may tell of his means. A saddled horse with nobody on it is a horse that is waiting.
//
// So what comes out is the horse, and only the horse, out of the distance. Look, and a strip of his dark turf comes up
// along the foot of the wall under the picture, and far off at the left, at the foot of the wall, the grey horse is
// there, as small as he painted it; it walks out toward you along the wall and grows as it comes, as a horse does coming
// up out of the distance, its hooves on the boards growing nearer, until it is the size of the toy. It walks along under
// the picture, right, the way he painted it facing, and halts square under the doctor's hand on his book; the stirrup
// swings and settles. Then it lifts its head, ears up, and looks up at him, and gives a low nicker. That is all: it waits,
// saddled. It puts its head down and crops at his grass, swishes its tail, lifts its head again, paws once, rests a hind
// foot; then lifts its head and looks up at him again, as long as you look. When you stop, it walks on to the right and
// goes back into the distance at the foot of the wall, smaller and smaller, and the turf goes down after it.
//
// Who is in it, and whose it is: a real man, a portrait made for his family and given to the museum by his great-nephew.
// He is not built, moved or spoken for (Care 1, 11); the show is the thing beside him, the horse, and it sends the eye
// back up to him. Nothing says the horse is his or that he is going anywhere: the line says only what happens. No music
// (a portrait is quiet): the sounds are the horse's own, its hooves, a nicker, its tail, the stirrup, the grass.
// With Reduce motion (L.calm, read every frame) the tail swings slower and the pawing is gentler.
//
// How it is made: his drawing, not a model (src/life/phillips.js): each part of his horse painted once by the 2D canvas,
// in his outline (traced from his horse) and his greys, on flat cards turned to the eye and jointed like a paper horse,
// with an IK walk; from the front or behind it has drawings of that too, dissolving in. His grass in tufts on the same
// cards, and a dark wash of turf on the floor that also carries the horse's soft shadow: two draw calls. Built a slice at
// a time (L.slices). What gets out: the horse, saddled (src/escape/saddledhorse.js); while it is out the turf comes up empty
// and hooves are heard a long way off.
//
// What it leaves out: the doctor himself, his book, his hand and his chair, which are his, not ours to move; and any
// errand or rider for the horse, which the picture does not give.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp } from '../paintlife.js';
import { noise } from './stagecraft.js';
import { makeAtlas, sendUp, HorseCards, poseHorse, newPose, grassCard, MPP, STRIDE, HORSE_CARDS } from './phillips.js';
import { LOWMEM } from '../budget.js';

const TAU = Math.PI * 2;
const sm = (x, a, b) => ease.smooth(ramp(x, a, b));
const swing = (r, a, b) => { const q = ramp(r, a, b); return q > 0 && q < 1 ? Math.sin(Math.PI * q) : 0; };      // (one swing over a to b)
const FEET = [0.25, 0.75, 0, 0.5];                   // (the four feet's phases in the stride: when each comes down)
const SC = 1.3;                                      // the horse out on the floor: 0.38 m at the withers, 0.52 m to the ear tips
const FAR = 0.26;                                    // and in the distance, as he painted it (as a part of SC)
// Where (along the wall from the middle, to the right; out from the canvas plane), metres.
const COME = [[-1.25, 0.03], [-1.05, 0.12], [-0.85, 0.25], [-0.65, 0.4], [-0.5, 0.53], [-0.4, 0.585], [-0.3, 0.6]];      // out of the distance, along the wall, to the halt
const HALT = [-0.3, 0.6];                            // under the doctor's hand on his book: looking up, its head turns up toward his face
// The turf: his strip along the foot of the wall (u from GU0 to GU1, out to GO1), and his grass in tufts on it: [u, out, big, size]
const GU0 = -1.36, GU1 = 0.12, GO1 = 0.8;
// its front edge (out, metres) along it: ragged; and how far in from its ends it has come up (it fades out over 0.3 m)
const turfFront = u => 0.64 - 0.1 * Math.max(0, Math.abs(u + 0.6) - 0.55) + 0.05 * Math.sin(u * 11 + 0.7) + 0.03 * Math.sin(u * 29 + 2.1);
const turfEnds = u => { const q = Math.min(1, (u - GU0) / 0.3, (GU1 - u) / 0.3); return q <= 0 ? 0 : q * q * (3 - 2 * q); };
// (a ragged fringe of his grass along the turf's front edge, as along the top of his strip, and a few tufts in it)
const TUFTS = (() => {
  let s = 55706; const R = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646, o = [];
  for (let u = GU0 + 0.12; u < GU1 - 0.08; u += 0.085 + R() * 0.05) { const e = turfEnds(u); o.push([u, turfFront(u) * (0.55 + 0.45 * e) - 0.04 - R() * 0.06, R() < 0.55 ? 1 : 0, (0.6 + R() * 0.6) * (0.5 + 0.5 * e)]); }      // (on the turf, inside its front edge)
  for (let i = 0; i < 8; i++) { const u = GU0 + 0.3 + R() * (GU1 - GU0 - 0.6); o.push([u, 0.06 + R() * 0.45, R() < 0.5 ? 1 : 0, 0.5 + R() * 0.5]); }
  o.push([HALT[0] + 0.25, HALT[1] - 0.04, 1, 0.85], [HALT[0] + 0.33, HALT[1] - 0.1, 0, 0.8]);      // (where it crops)
  return o;
})();
// The timeline (show seconds)
const T_TURF = [0.05, 1.7];
const T_COME = [0.45, 4.3];                          // it walks out of the distance and halts
const T_SEEN = [0.45, 1.0];                          // (seen: it comes into sight, tiny, at the foot of the wall)
const T_LOOK = 4.75;                                 // it lifts its head and looks up at him: the routine starts here
const PER = 9.6;                                     // and goes round while you look
// The routine, from T_LOOK (seconds): looks up [0, 2.6]; head down to the grass [2.6, 3.3] and crops till 5.3; up again
// [5.3, 5.9]; paws once [6.2, 7.1]; rests a hind foot [7.4, 9.1]; looks up again as the round ends
const R_UP = [0, 0.75], R_DOWN = [2.6, 3.3], R_GRAZE = 5.3, R_RISE = [5.3, 5.9], R_PAW = [6.2, 7.1], R_REST = [7.4, 9.1];

lifeFor(55706, {
  title: /^Cornelius Allerton/,
  word: 'saddled',
  stage: { out: 1.2, half: 1.1, cam: { dist: 2.0, side: 0.25, height: 0.7, fov: 54, lookU: -0.12, lookOut: 0.35, lookH: 1.0 } },
  wake: 2, ret: 2.6,

  // Built a slice at a time in the kit's build budget (L.slices); a look before it is done waits, the picture still.
  build(L) {
    this.done = false; this.ready = false;
    const sl = this.sl = L.slices(this.make(L), () => this.finished(L));
    this.finish = () => sl.finish();
  },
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
    const P = L.pal, col = (h, a = 0.04) => P.near(h, a);
    this.pose = newPose(); this.eye = new THREE.Vector3(); this.tmp = new THREE.Vector3(); this.tg = new THREE.Vector3();
    const Gr = L.k && L.k.G && L.k.G.renderer;
    // ---------------------------------------------------------- the turf: his strip of grass on the floor, and the horse's shadow
    {
      const W = LOWMEM ? 512 : 1024, H = LOWMEM ? 256 : 512, o0 = -L.wall - 0.02;
      yield;
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const g2 = cv.getContext('2d', { willReadFrequently: true });
      const paint = this.paintTurf(g2, W, H, col, o0);
      while (!paint.next().done) yield;
      // (sent up a strip a slice, as his drawings are, so no frame carries the whole of it; as the canvas keeps it, its
      // colours multiplied by their alpha and not turned over: the shader takes that into account)
      const ct = new THREE.CanvasTexture(cv); ct.colorSpace = THREE.SRGBColorSpace; ct.premultiplyAlpha = true; ct.flipY = false;
      const tex = Gr && Gr.copyTextureToTexture ? yield* sendUp(Gr, { tex: ct }, 8) : ct;
      yield;
      const F = (u, o) => L.floor(u, o).toArray(), pos = [];
      const a = F(GU0, o0), b = F(GU1, o0), c = F(GU1, GO1), d = F(GU0, GO1);
      pos.push(...a, ...b, ...c, ...a, ...c, ...d);
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      const u = this.gu = {
        uSpread: { value: 0 }, uO: { value: L.floor(0, 0) }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) }, tTurf: { value: tex },
        uBox: { value: new THREE.Vector4(GU0, o0, GU1 - GU0, GO1 - o0) }, uSh: { value: new THREE.Vector4(0, 0, 0.1, 0) }, uSh2: { value: new THREE.Vector4(0, 0, 0.1, 0) },
      };
      const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, u);
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform float uSpread; uniform vec3 uO; uniform vec4 uAx, uBox, uSh, uSh2; uniform sampler2D tTurf;')
          .replace('#include <map_fragment>', /* glsl */`#include <map_fragment>
  vec2 lq = lifeP.xz - uO.xz; float su = dot(lq, uAx.xy), so = dot(lq, uAx.zw);
  vec2 gv = vec2((su - uBox.x) / uBox.z, (so - uBox.y) / uBox.w);
  vec4 tt = texture2D(tTurf, gv); tt.rgb /= max(tt.a, 1.0e-3);
  // it comes up out from the foot of the wall, its front edge broken by its own blades
  float n1 = sin(su * 9.0 + 1.3) * 0.5 + sin(su * 23.0 + so * 7.0) * 0.25;
  float show = smoothstep(0.0, 0.08, uSpread * 1.2 - 0.1 - gv.y - 0.06 * n1 - 0.05 * tt.a);
  // the soft shadow of the horse (its middle, along and out; its length; how dark) and of the head when it is down
  vec2 dd = vec2(su - uSh.x, so - uSh.y) / vec2(uSh.z, uSh.z * 0.32);
  float shd = uSh.w * exp(-dot(dd, dd) * 2.2);
  vec2 d2 = vec2(su - uSh2.x, so - uSh2.y) / vec2(uSh2.z, uSh2.z * 0.6);
  shd = max(shd, uSh2.w * exp(-dot(d2, d2) * 2.2));
  vec3 gc = mix(tt.rgb, vec3(0.012, 0.014, 0.01), shd * 0.75);
  diffuseColor = vec4(gc, max(tt.a, shd * 0.55) * show);`);
      };
      m.forceSinglePass = true; m.customProgramCacheKey = () => 'phillips-turf';
      this.ground = new THREE.Mesh(g, m); this.ground.position.y = 0.012; this.ground.renderOrder = 5; L.add(this.ground);
    }
    yield;
    // ---------------------------------------------------------- his drawings, and the cards they are shown on
    const atlas = this.atlas = yield* makeAtlas(col, { low: LOWMEM });
    yield; atlas.gpu = yield* sendUp(Gr, atlas, 16); yield;
    this.F = atlas.F;
    this.cards = new HorseCards(HORSE_CARDS + TUFTS.length, atlas.gpu);
    L.mat(this.cards.mesh.material, { soft: 0.015 }); L.add(this.cards.mesh);
    this.tufts = TUFTS.map(([u, o, big, k], i) => ({ p: L.floor(u, o), f: atlas.F[big ? "grassA" : "grassB"], s: (big ? 1.0 : 0.9) * SC * k, t0: 0.15 + ((i * 0.37) % 0.9), mir: i % 2 === 1, d: 0 }));
    // the walk out of the distance: a curve along the floor, and (for the stride) how far along it and how big, by time
    const C3 = pts => { const c = new THREE.CatmullRomCurve3(pts.map(([u, o]) => new THREE.Vector3(u, 0, o)), false, 'centripetal'); c.arcLengthDivisions = 200; c.updateArcLengths(); return c; };
    this.come = C3(COME); this.comeLen = this.come.getLength(); this.endH = this.come.getTangentAt(0.999);      // (and it stands the way it came in)
    this.comeH = new Float32Array(2 * 201); for (let i = 0; i <= 200; i++) { const d = this.come.getTangentAt(Math.min(0.999, i / 200)); this.comeH[i * 2] = d.x; this.comeH[i * 2 + 1] = d.z; }      // (its heading along the way, looked up)
    // (the stride's phase at each moment of the walk: the distance walked over the stride's length at the size it is then)
    const N = 160, ph = this.comePh = new Float32Array(N + 1); let acc = 0, d0 = 0;
    for (let i = 0; i <= N; i++) { const t = T_COME[0] + (T_COME[1] - T_COME[0]) * i / N, d = this.comeD(t) * this.comeLen, s = this.comeS(t); if (i) acc += (d - d0) / (STRIDE * MPP * SC * Math.max(0.05, s)); ph[i] = acc; d0 = d; }
  },
  // how far along the walk out (0..1) and how big (0..1 of SC) at show time t
  comeD(t) { return ease.inOut(ramp(t, T_COME[0], T_COME[1])); },
  comeS(t) { const q = ramp(t, T_COME[0], T_COME[1] - 0.6); return lerp(FAR, 1, 1 - Math.pow(1 - q, 1.7)); },
  comePhase(t) { const N = this.comePh.length - 1, x = ramp(t, T_COME[0], T_COME[1]) * N, i = Math.min(N - 1, Math.floor(x)); return lerp(this.comePh[i], this.comePh[i + 1], x - i); },

  // ---------------------------------------------------------------- his turf, painted
  // His strip of grass is a dark green ground with blades flicked up along it, darkest at its foot, a few lighter blades
  // catching the light. Here: a ground of his dark green laid along the foot of the wall, its front edge ragged with
  // blades, and his blades over it in short flicks laid the way the eye reads them as standing (out from the wall), more
  // and longer toward the front. A generator: a slice of strokes at a time.
  *paintTurf(g, W, H, col, o0) {
    let s = 263; const R = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    const X = u => (u - GU0) / (GU1 - GU0) * W, Yo = o => (o - o0) / (GO1 - o0) * H, sx = W / (GU1 - GU0), sy = H / (GO1 - o0);
    const rgba = (c, a) => { const q = c.clone().convertLinearToSRGB(); return `rgba(${Math.round(q.r * 255)},${Math.round(q.g * 255)},${Math.round(q.b * 255)},${a})`; };
    const dark = col('#2c3022', 0.03), deep = col('#212519', 0.03), mid = col('#384126', 0.03), light = col('#4f6031', 0.03), lit = col('#62743a', 0.03);      // (his olive greens, lifted a little: the grade sits them near black)
    // where the front edge is, along the strip (out, metres): ragged, a little further out under the picture
    const front = u => turfFront(u) * (0.55 + 0.45 * turfEnds(u));
    g.clearRect(0, 0, W, H);
    // the ground: dark, soft at its ends and its front (laid at an eighth of the size and drawn up: a soft edge for nothing)
    {
      const sw = W >> 3, shh = H >> 3, sc = document.createElement('canvas'); sc.width = sw; sc.height = shh; const s2 = sc.getContext('2d');
      s2.fillStyle = rgba(dark, 0.92); s2.beginPath(); s2.moveTo(X(GU0 + 0.06) / 8, 0);
      for (let u = GU0 + 0.06; u <= GU1 - 0.06; u += 0.02) s2.lineTo(X(u) / 8, Yo(front(u)) / 8);
      s2.lineTo(X(GU1 - 0.06) / 8, 0); s2.closePath(); s2.fill();
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(sc, 0, 0, W, H);
      g.getImageData(0, 0, 1, 1); yield;      // (a slice for the ground, and one for rubbing out its ends)
      g.save(); g.globalCompositeOperation = 'destination-out'; for (const [a, b] of [[X(GU0), X(GU0 + 0.3)], [X(GU1), X(GU1 - 0.3)]]) { const gr = g.createLinearGradient(a, 0, b, 0); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(Math.min(a, b), 0, Math.abs(b - a), H); } g.restore();
    }
    g.getImageData(0, 0, 1, 1); yield;
    // deeper patches in it, at the foot of the wall
    for (let i = 0; i < 26; i++) { if (i === 13) { g.getImageData(0, 0, 1, 1); yield; } const u = GU0 + 0.1 + R() * (GU1 - GU0 - 0.2), o = R() * 0.35, r = (0.06 + R() * 0.12) * sx; const gr = g.createRadialGradient(X(u), Yo(o), 0, X(u), Yo(o), r); gr.addColorStop(0, rgba(deep, 0.5)); gr.addColorStop(1, rgba(deep, 0)); g.fillStyle = gr; g.beginPath(); g.arc(X(u), Yo(o), r, 0, Math.PI * 2); g.fill(); }
    yield;
    // his blades: short flicks out from the wall (standing, as the eye reads them), longer and lighter toward the front
    g.lineCap = 'round';
    const N = LOWMEM ? 1400 : 2600;
    for (let i = 0; i < N; i++) {
      const u = GU0 + 0.06 + R() * (GU1 - GU0 - 0.12), f = front(u), o = f * Math.pow(R(), 0.7);
      const nearF = o / Math.max(0.05, f), len = (0.012 + 0.03 * nearF * R() + (nearF > 0.9 ? 0.03 * R() : 0)) * sy, lean = (R() - 0.5) * 0.7;
      const band = nearF > 0.8 ? 0.35 : 0, c = R() < 0.55 - band ? dark : R() < 0.7 - band ? mid : R() < 0.8 ? light : lit, a = (0.55 + 0.4 * R()) * (0.4 + 0.6 * turfEnds(u));      // (a lighter band of blades along its front, as along the foot of his strip)
      g.strokeStyle = rgba(c, a); g.lineWidth = Math.max(1, (0.8 + R() * 1.4) * W / 1024);
      const x = X(u), y = Yo(o); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + lean * len * 0.3, y + len * 0.5, x + lean * len, y + len); g.stroke();
      if (i % 150 === 149) { g.getImageData(0, 0, 1, 1); yield; }      // (drawn now, in this slice, not all at once when it goes up)
    }
    g.getImageData(0, 0, 1, 1);
  },

  hideAll() { if (this.done !== true) return; this.cards.mesh.count = 0; this.ground.visible = false; },
  start(L, resumed) { this.lastT = -1; this.off = 0; this.shown = false; this.told = false; if (!resumed) this.hideAll(); },
  back(L) { this.hurry = false; this.k0 = this.lastShow || 0; this.from = null; this.retPh = null; },
  end(L) { this.hurry = false; this.hideAll(); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hideAll(); this.lastShow = 0; this.off = 0; },

  // ---------------------------------------------------------------- the horse at show time t: into P (u, out, heading)
  horseAt(L, t, P, o) {
    const calm = L.calm;
    P.neck = 0; P.head = 0; P.nod = 0; P.tail = 0; P.swish = 0; P.paw = 0; P.rest = 0; P.stir = 0; P.pitch = 0; P.bob = 0; P.walk = 0; P.reach = 0;
    if (t < T_COME[1] + 0.02) {
      const s = this.comeD(t);
      this.come.getPointAt(s, this.tmp); const hi = s * 200, h0 = Math.min(199, Math.floor(hi)), hf = hi - h0, H = this.comeH;
      o.u = this.tmp.x; o.out = this.tmp.z; o.hu = lerp(H[h0 * 2], H[h0 * 2 + 2], hf); o.ho = lerp(H[h0 * 2 + 1], H[h0 * 2 + 3], hf);
      P.scale = SC * this.comeS(t);
      const going = ramp(t, T_COME[0], T_COME[0] + 0.5) * (1 - ramp(t, T_COME[1] - 0.45, T_COME[1]));
      P.walk = going; P.phase = this.comePhase(t);
      const ph = P.phase * TAU * 2; P.nod = 0.045 * Math.sin(ph + 0.6) * going; P.bob = 1.2 * Math.cos(ph) * going; P.tail = 0.08 * going;
      P.stir = 0.12 * Math.sin(P.phase * TAU) * going;
      // halting: it rocks back onto its quarters, the stirrup swings on
      const h = t - (T_COME[1] - 0.35); if (h > 0) { P.pitch = 0.025 * Math.sin(Math.PI * clamp01(h / 0.6)); P.stir += 0.16 * Math.exp(-h * 2.2) * Math.sin(h * 9); }
      return o;
    }
    o.u = HALT[0]; o.out = HALT[1]; o.hu = this.endH.x; o.ho = this.endH.z; P.scale = SC; P.phase = this.comePhase(T_COME[1]);
    { const h = t - (T_COME[1] - 0.35); P.stir = 0.16 * Math.exp(-h * 2.2) * Math.sin(h * 9); P.pitch = h < 0.6 ? 0.025 * Math.sin(Math.PI * clamp01(h / 0.6)) : 0; }
    const breathe = Math.sin(t * 1.7) * 0.012;
    if (t < T_LOOK) { P.neck = breathe; return o; }
    const n = Math.floor((t - T_LOOK) / PER), r = (t - T_LOOK) - n * PER;
    // the look up: neck raised, nose up, ears forward, toward the man above (from the second round on it starts up, as the
    // last round ended)
    const up = (n === 0 ? sm(r, R_UP[0], R_UP[1]) : 1) * (1 - sm(r, R_DOWN[0], R_DOWN[1])) + sm(r, PER - 0.7, PER);
    // grazing: neck down to the grass, the shoulders let down, a forefoot on, the head working at it
    const down = sm(r, R_DOWN[0], R_DOWN[1]) * (1 - sm(r, R_RISE[0], R_RISE[1]));
    const nib = 0.05 * Math.sin(r * 9) * sm(down, 0.85, 1) * (1 - sm(r, R_GRAZE - 0.45, R_GRAZE - 0.05));
    P.neck = 0.18 * up - 1.55 * down + breathe * (1 - down);
    P.head = 0.22 * up + 0.42 * down + nib;      // (looking up, the nose stays below level: up at him, not at the sky)
    P.pitch += -0.06 * down; P.reach = down;
    // the tail: a swish while it grazes and while it rests a foot (slower with Reduce motion)
    const sp = calm ? 1.6 : 1;
    P.swish = Math.max(swing(r, 3.9, 3.9 + 0.8 * sp), swing(r, 8.0, 8.0 + 0.8 * sp)); P.tail = 0.1 * P.swish;
    // paws once: the near forefoot up, forward, and drawn back along the ground (gentler with Reduce motion)
    if (r > R_PAW[0] && r < R_PAW[1]) { P.paw = ramp(r, R_PAW[0], R_PAW[1]); P.pawK = calm ? 0.6 : 1; }
    // rests a hind foot
    P.rest = sm(r, R_REST[0], R_REST[0] + 0.5) * (1 - sm(r, R_REST[1] - 0.5, R_REST[1]));
    return o;
  },

  update(L, dt) {
    if (this.done === false && L.quiet) this.finish();
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', ret = ph === 'return';
    if (!this.live() && !(L.quiet && this.done === true)) { this.hurry = !ret; if (showing) this.off = L.t; this.hideAll(); return; }
    this.hurry = false;
    if (ret && !this.shown) { this.hideAll(); return; }
    if (showing) this.shown = true;
    const t = showing ? L.t - this.off : (this.k0 || this.lastShow || 0);
    if (showing) this.lastShow = t;
    const C = this.cards, F = this.F, cam = L.k.G.camera.position, Y = L.y, P = this.pose, o = this.o || (this.o = { u: 0, out: 0, hu: 1, ho: 0 });
    const away = this.horseOut; this.horseOut = false;      // (the horse is out in the building: src/escape/saddledhorse.js)
    // ---- the turf, and his grass
    const spread = showing ? ease.out(ramp(t, T_TURF[0], T_TURF[1])) : ret ? 1 - ease.inOut(ramp(L.ret, 0.5, 1)) : 0;
    this.gu.uSpread.value = spread; this.ground.visible = spread > 0.002;
    // ---- the horse
    let show = 0;
    if (!away) {
      if (ret) {
        // going back: it walks on to the right and into the distance at the foot of the wall, smaller and smaller
        if (!this.from) {
          this.horseAt(L, this.k0 || 0, P, o);
          const hl = Math.hypot(o.hu, o.ho) || 1;
          this.from = { u: o.u, out: o.out, hu: o.hu / hl, ho: o.ho / hl, s: P.scale, ph: P.phase, show: this.lastShowA || 0, neck: P.neck, head: P.head, rest: P.rest };
          const f = this.from; f.u2 = Math.min(GU1 - 0.02, f.u + 0.62); f.o2 = -L.wall + 0.03;
          f.cu = f.u + Math.max(0.12, f.hu * 0.3); f.co = f.out + f.ho * 0.3;      // (a curve on from the way it was going)
          f.len = Math.hypot(f.u2 - f.u, f.o2 - f.out) * 1.15;
        }
        const f = this.from, q = ease.inOut(ramp(L.ret, 0.12, 1)), w = 1 - q;
        o.u = w * w * f.u + 2 * w * q * f.cu + q * q * f.u2; o.out = w * w * f.out + 2 * w * q * f.co + q * q * f.o2;
        o.hu = 2 * w * (f.cu - f.u) + 2 * q * (f.u2 - f.cu); o.ho = 2 * w * (f.co - f.out) + 2 * q * (f.o2 - f.co);
        P.scale = lerp(f.s, SC * FAR, ease.inOut(ramp(L.ret, 0.15, 1)));
        // (the stride: the distance over the stride's length at its mean size on the way)
        P.phase = f.ph + q * f.len / (STRIDE * MPP * (f.s + P.scale) * 0.5);
        const lift = sm(L.ret, 0, 0.3);      // (head up and feet square before it walks: eased, never snapped)
        P.walk = sm(L.ret, 0.1, 0.28); P.neck = f.neck * (1 - lift); P.head = f.head * (1 - lift); P.paw = 0; P.rest = f.rest * (1 - sm(L.ret, 0, 0.2)); P.swish = 0; P.tail = 0.08 * P.walk;
        const ph2 = P.phase * TAU * 2; P.nod = 0.045 * Math.sin(ph2 + 0.6) * P.walk; P.bob = 1.2 * Math.cos(ph2) * P.walk; P.stir = 0.12 * Math.sin(P.phase * TAU) * P.walk; P.pitch = 0;
        show = f.show * (1 - ramp(L.ret, 0.8, 1));
      } else {
        this.horseAt(L, t, P, o);
        show = showing ? ramp(t, T_SEEN[0], T_SEEN[1]) : 0;
        this.lastShowA = show;
      }
    }
    C.begin();
    let hx = 0, hz = 0;
    // (the grass behind the horse first, the horse, then the grass in front of it)
    if (show > 0.001) { L.floor(o.u, o.out, this.tmp); hx = this.tmp.x; hz = this.tmp.z; }
    const ed = show > 0.001 ? (hx - cam.x) ** 2 + (hz - cam.z) ** 2 : -1;
    for (let i = 0; i < this.tufts.length; i++) { const G = this.tufts[i]; G.d = (G.p.x - cam.x) ** 2 + (G.p.z - cam.z) ** 2; if (G.d >= ed) this.tuft(L, C, G, i, t, showing, ret, cam); }
    if (show > 0.001) {
      P.x = hx; P.y = Y; P.z = hz; P.hx = L.tx * o.hu + L.nx * o.ho; P.hz = L.tz * o.hu + L.nz * o.ho; P.show = show;
      // (held still for a test: as it would settle, if the camera has been moved; else as it was, so a film stepped a frame at a
      // time shows the end view coming in as play does)
      const cut = this.eye.distanceToSquared(cam) > 0.0025;      // (a cut: 5 cm in a frame)
      this.eye.copy(cam); poseHorse(C, F, P, this.eye, L.quiet && !(dt > 0) ? (cut ? undefined : 0) : dt);
    }
    for (let i = 0; i < this.tufts.length; i++) { const G = this.tufts[i]; if (G.d < ed) this.tuft(L, C, G, i, t, showing, ret, cam); }
    C.end();
    // ---- its shadow on the turf (and on the floor beyond it)
    const S = this.gu.uSh.value, S2 = this.gu.uSh2.value;
    if (show > 0.001) {
      const k = P.scale / SC; S.set(o.u + 0.0, o.out, 0.2 * k * SC, 0.55 * show);
      const hd = Math.max(0, -P.neck); S2.set(o.u + (o.hu >= 0 ? 1 : -1) * 0.2 * k * SC, o.out, 0.06 * k * SC, 0.45 * show * clamp01(hd));
    } else { S.w = 0; S2.w = 0; }
    // ---- the line, once
    if (!L.quiet && !this.told && showing && !away && t > T_LOOK + 0.5) { this.told = true; L.k.say('The horse is saddled.', 3); }
    // ---- sounds, as things happen
    if (showing && !L.quiet && this.lastT >= 0) this.sounds(L, this.lastT, t, away);
    if (ret && !L.quiet && !away) this.retSounds(L);
    L.voice().place();
    this.lastT = showing ? t : this.lastT;
  },

  // one tuft of his grass, drawn up as the turf comes, and down again after
  tuft(L, C, G, i, t, showing, ret, cam) {
    const s = showing ? sm(t, G.t0, G.t0 + 0.9) : ret ? 1 - sm(L.ret, 0.45 + (i % 5) * 0.06, 0.85 + (i % 5) * 0.03) : 0;
    if (s > 0.002) grassCard(C, G.f, G.p.x, L.y + 0.002, G.p.z, cam, G.s * (0.4 + 0.6 * s), G.mir, Math.min(1, s * 1.4));
  },

  // ---------------------------------------------------------------- sounds: only what is there makes a sound
  sounds(L, t0, t1, away) {
    const v = L.voice(), calm = L.calm;
    if (away) {
      // the horse is out: its hooves a long way off, now and then
      for (let i = 0; i < 4; i++) { const x = 1.2 + i * 0.42; if (t0 < x && t1 >= x) noise(v, 0, { d: 0.05, vol: 0.0016, bp: 600, q: 2 }); }
      return;
    }
    // hooves on the boards as it comes, nearer and louder as it grows (each foot as it comes down)
    if (t1 < T_COME[1] + 0.1) {
      const p0 = t0 > T_COME[0] ? this.comePhase(t0) : 0, p1 = this.comePhase(Math.min(t1, T_COME[1]));
      for (let f = 0; f < 4; f++) { const off = FEET[f];
        const k0 = Math.floor(p0 + off), k1 = Math.floor(p1 + off);
        if (k1 > k0 && t1 > T_COME[0] + 0.3) { const s = this.comeS(t1), vol = 0.0025 + 0.007 * s * s; noise(v, 0, { d: 0.05, vol, bp: 700 + 300 * (1 - s), q: 2 }); v.note(170, 0.05, { vol: vol * 0.5, type: 'triangle', to: 120, attack: 0.003 }); }
      }
    }
    // the halt: the saddle creaks, the stirrup clinks
    const H = T_COME[1] - 0.3;
    if (t0 < H && t1 >= H) { noise(v, 0, { d: 0.22, vol: 0.004, bp: 420, q: 6 }); v.note(2300, 0.09, { vol: 0.0025, type: 'triangle', attack: 0.002, at: 0.1 }); v.note(3100, 0.07, { vol: 0.0015, type: 'triangle', attack: 0.002, at: 0.16 }); }
    const r0 = t0 - T_LOOK, r1 = t1 - T_LOOK; if (r1 < 0) return;
    const n = Math.floor(r1 / PER), a0 = r0 - n * PER, a1 = r1 - n * PER;
    // a low nicker as it looks up: a few soft pulses of breath through the nose, low in the throat
    if ((a0 < 0.55 && a1 >= 0.55)) { const vol = n ? 0.004 : 0.006; for (let i = 0; i < 6; i++) { v.note(118 - i * 4, 0.075, { vol: vol * (1 - i * 0.09), type: 'sawtooth', attack: 0.012, at: i * 0.085, to: 104 - i * 4 }); noise(v, i * 0.085, { d: 0.07, vol: vol * 0.35, lp: 700 }); } }
    // cropping the grass: short tearing pulls
    for (let i = 0; i < 6; i++) if ((a0 < R_DOWN[1] + 0.25 + i * 0.33 && a1 >= R_DOWN[1] + 0.25 + i * 0.33)) noise(v, 0, { d: 0.06, vol: 0.0035, bp: 2600, q: 1.2 });
    // the tail's swish
    if ((a0 < 3.95 && a1 >= 3.95) || (a0 < 8.05 && a1 >= 8.05)) noise(v, 0, { d: calm ? 0.5 : 0.32, vol: 0.0028, hp: 2800, attack: 0.08 });
    // the paw: a scrape along the boards and the foot set down
    if ((a0 < R_PAW[0] + 0.55 && a1 >= R_PAW[0] + 0.55)) noise(v, 0, { d: 0.16, vol: calm ? 0.002 : 0.0035, bp: 1600, q: 0.8, attack: 0.02 });
    if ((a0 < R_PAW[1] - 0.12 && a1 >= R_PAW[1] - 0.12)) { noise(v, 0, { d: 0.05, vol: 0.005, bp: 700, q: 2 }); v.note(160, 0.05, { vol: 0.0025, type: 'triangle', to: 120, attack: 0.003 }); }
    // a blow through the nose while it rests
    if ((a0 < R_REST[0] + 0.9 && a1 >= R_REST[0] + 0.9)) noise(v, 0, { d: 0.4, vol: 0.003, bp: 500, q: 1, attack: 0.06 });
  },
  retSounds(L) {
    // hooves going away, quieter as it gets smaller
    const f = this.from; if (!f) return;
    const P = this.pose, p = P.phase, last = this.retPh == null ? p : this.retPh; this.retPh = L.ret >= 0.999 ? null : p;
    const v = L.voice();
    for (let f = 0; f < 4; f++) if (Math.floor(p + FEET[f]) > Math.floor(last + FEET[f])) { const s = P.scale / SC, vol = 0.0015 + 0.006 * s * s; noise(v, 0, { d: 0.05, vol, bp: 700 + 300 * (1 - s), q: 2 }); }
  },
});
