// Rosa Bonheur, Study for The Horse Fair (c. 1850), Gallery 124A. The word: trot.
//
// The horse market of Paris was held on the Boulevard de l'Hôpital, under the trees, and what a horse fair is for is
// this: the horses are trotted out, round and round in a ring, so that a buyer can see how each one moves. She went
// there twice a week for a year and a half to draw them. This canvas is one of the studies in which the great picture
// was worked out: not painted yet, drawn, with the brush, in thin umber and sienna on a bare tan ground. A dozen heavy horses come round
// from the right and go away at the left. Two greys in the middle are left as bare ground inside their contour, their
// tails put up in knots for the fair, a man astride the nearer one leaning back with his arm out along a rein. A dark
// horse rears beside them. A chestnut at the left is the most finished thing in it, mane and tail flying. Under each
// horse the shadow is a few strokes of thin umber dragged along the ground. Further back they are hardly there:
// a line for a back, a wash for a quarter. The museum gives it no note, only its subjects: horses, men, sketch, study.
//
// So what comes out is a drawing that moves, and what it does is trot. Look, and her ground comes out over the floor
// from under the wall, scumbled thin and dry, in the oval the hooves have beaten; and out of the wall under the picture
// the horses come at a trot, one after another, and go round on it as they go round in the picture: across in front of
// you from right to left, away round the bend, back along the wall. They are her line and nothing else: bare ground
// inside a brushed contour, a wash of sienna where she laid one, and each with her dragged shadow under it. The dark
// bay leads; then the two greys, the man on the near one, sitting the trot, his arm out along the rope to the head of
// the other, which he leads half a length behind; then the chestnut; and last a rose-coloured one she had hardly
// begun, drawn with a paler line than the rest. It is a heavy horse's trot, slow in the beat, two feet down together,
// the knee brought up high, the body rising and sinking, leaning into the turn at each end, and the floor rings with it.
// Then the moment of the picture: as the bay comes across the front it shortens, swings a little wide, gathers
// itself, brings its hind feet under it, and goes up, its back bending at the loins. It stands there on its hind legs
// with its forefeet folded and working, tail out, and the others come round behind it. It comes down with all its
// weight: the forefeet land, the body sinks on them and comes back, its head goes down, dust goes up from her ground,
// the floor booms. It shakes its mane, blows, and trots on after the others. While you keep looking they go on round,
// not in step and not evenly spaced (the bay goes faster, on the outside, and passes the string of them; they pass
// it when it stops), and the bay goes up again every second time it comes by.
//
// When you stop looking they stay while the toy is near, still trotting the ring. Drive in among them and each swings
// wide of the toy and comes back to its line, without hurry: a heavy horse is not alarmed by a toy. Then they wheel
// and trot home into the wall under the picture, and the ground draws back after them.
//
// No tune: nobody played at a horse market. The music is the trot itself, each horse its own two beats, and one deep
// note when the bay comes down.
//
// How it is made (src/life/linehorse.js). Two draw calls. One is the ground, a sheet on the floor in her tans with a
// smoke of umber in it, laid thin and uneven and soft at its edge. The other is every horse, the man, the shadows and the dust: each horse a
// skeleton with one card of her drawing on each bone, turned about the bone to face you and as wide as that part of a
// horse is from where you stand, so it is a drawing from every side and never a cut-out seen edge-on, and never a
// solid model either. The feet are placed on the ground by the stride and the legs worked back from them, so no
// foot slides. Nothing is solid: the toy drives through. Nothing stands higher than 0.82 m (the bay's ears at the top
// of its rear), half a metre under the foot of the frame; and it goes up to the left of the picture, not under it.
// With "Reduce motion and flashing" on: the bay lifts only a little way and sets its feet down gently, with no boom
// and no dust thrown, nothing shakes, and every hoofbeat is softer.
//
// Care. The man is one of the horse-dealers' men, at work: he rides the grey and leads its fellow, as he does in the
// picture, and that is all he does. The horses wear head collars and nothing else. The bay's rear is a strong horse
// showing itself, ears forward, and it goes back to the ring of its own accord.
//
// What it does not do: there is no whip, stick or raised hand anywhere, the men about the rearing horse stay in the
// picture and nobody holds or rides the bay (a man beside or on a rearing horse is a man at the edge of harm), no horse
// shies, bolts, falls or is frightened by another, by the toy or by you, and the man is not made to do anything for
// show, because the picture is about the weight and the going of horses, and about work.

import * as THREE from 'three';
import { lifeFor, ease, clamp01, ramp } from '../paintlife.js';
import { noise } from './stagecraft.js';
import { cards, horse, rider, HH, STRIDE_M } from './linehorse.js';

const TAU = Math.PI * 2;
// The ring, in the stage's terms (u along the wall, out from it): two straights and two round ends, which the horses
// go round so as to cross the front from right to left, as they do in the picture. They come onto it out of the wall
// under the picture's left edge, round a quarter turn (RE), and join it at the middle of the back straight.
const U0 = -0.1, O0 = 1.0, R = 0.42, A = 0.58, RE = 0.4, IN = 0.3;      // its middle; the ends' radius; half a straight
const ARC = Math.PI * RE / 2, LE = IN + (O0 - R - RE) + ARC;           // the way in: so far inside the wall, out to the turn, the turn
const END = Math.PI * R, LAP = 4 * A + 2 * END;
// where on the route a horse is, d metres along it (0: joining the ring; less: on the way in), `lane` metres outside
// the line (they come out of the wall in file, and take their lanes as they come round onto the ring):
// o = { u, out, hu, ho (its heading), turn (how hard it is turning, to the right: 0 on the straights), round (how far
// its heading has come round so far, radians: a horse `lane` outside the line has gone lane * round further than d) }
const bend = (f, r) => { const x = clamp01(Math.min(f, 1 - f) * 5); return x * x * (3 - 2 * x) * R / r; };      // (eased in and out of each turn)
function route(d, lane, o) {
  let u, out, hu, ho, turn = 0, round = 0;
  if (d < -ARC) { u = -RE; out = O0 - R - RE + (d + ARC); hu = 0; ho = 1; lane *= 0.15; }
  else if (d < 0) { const f = (d + ARC) / ARC, a = Math.PI - (d + ARC) / RE; u = RE * Math.cos(a); out = O0 - R - RE + RE * Math.sin(a); hu = Math.sin(a); ho = -Math.cos(a); turn = bend(f, RE) * 0.7; round = -f * Math.PI / 2; lane *= 0.15 + 0.85 * f * f * (3 - 2 * f); }
  else {
    const laps = Math.floor(d / LAP); d -= laps * LAP; round = -Math.PI / 2 + laps * 2 * Math.PI;
    if (d < A) { u = d; out = O0 - R; hu = 1; ho = 0; }
    else if (d < A + END) { const a = -Math.PI / 2 + (d - A) / R; u = A + R * Math.cos(a); out = O0 + R * Math.sin(a); hu = -Math.sin(a); ho = Math.cos(a); turn = bend((d - A) / END, R); round += (d - A) / R; }
    else if (d < 3 * A + END) { u = A - (d - A - END); out = O0 + R; hu = -1; ho = 0; round += Math.PI; }
    else if (d < 3 * A + 2 * END) { const a = Math.PI / 2 + (d - 3 * A - END) / R; u = -A + R * Math.cos(a); out = O0 + R * Math.sin(a); hu = -Math.sin(a); ho = Math.cos(a); turn = bend((d - 3 * A - END) / END, R); round += Math.PI + (d - 3 * A - END) / R; }
    else { u = -A + (d - 3 * A - 2 * END); out = O0 - R; hu = 1; ho = 0; round += 2 * Math.PI; }
  }
  o.u = U0 + u + ho * lane; o.out = out - hu * lane; o.hu = hu; o.ho = ho; o.turn = turn; o.round = round;
  return o;
}
const sm = x => { x = clamp01(x); return x * x * (3 - 2 * x); }, F = x => { x = clamp01(x); return x * x * x - x * x * x * x / 2; }, hump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)));
// The bay's rear, by its own clock q (seconds from when it begins to shorten): it slows to a stand in SLOW, is up from
// UP0 to DOWN1, lands at LAND, and is going again by GO0 + GO.
const SLOW = 0.55, UP0 = 0.62, UP = 0.62, DOWN0 = 2.02, DOWN = 0.3, LAND = DOWN0 + DOWN, GO0 = 2.95, GO = 0.8, LOST = SLOW * 0.5 + (GO0 - SLOW) + GO * 0.5;
const lost = q => (q <= 0 ? 0 : q < SLOW ? SLOW * F(q / SLOW) : q < GO0 ? SLOW * 0.5 + (q - SLOW) : q < GO0 + GO ? SLOW * 0.5 + (GO0 - SLOW) + GO * ((q - GO0) / GO - F((q - GO0) / GO)) : LOST);
const V_BAY = 0.9, T_BAY = 0.15, WHERE = A + END + A + 0.24;      // (where on the ring it goes up, in metres round it: a little left of the middle of the front, as it is in the picture)

lifeFor(93781, {
  title: /^Study for The Horse Fair/,
  word: 'trot',
  // (a small work hung high: the kit keeps all of it in view, and the camera stands low enough to see the horses against
  // the wall under it, and high enough to see her ground and her shadows on the floor)
  stage: { out: 2.0, half: 1.6, cam: { dist: 3.1, height: 0.58, side: 0.25, fov: 58, lookU: -0.15, lookOut: 0.8, lookH: 0.5, floorOut: 1.95 } },
  wake: 2.2, ret: 2.6,
  linger: { near: 4.5, max: 40 },

  build(L) {
    const P = L.pal, col = (h, a = 0.35) => P.near(h, a);
    this.T = 0; this.awayN = 0; this.o = {}; this.V = new THREE.Vector3(); this.told = false;
    // ---- her ground, on the floor: thin tan scumbled on dry and uneven, a smoke of umber in it, in the oval the
    // hooves have beaten; soft at its edge, where it thins to nothing
    const GW = 3.2, GD = 2.2, GC = O0 + 0.05, v3 = c => new THREE.Vector3(c.r, c.g, c.b);
    const gm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false });
    this.GU = { uGrow: { value: 0 }, uA: { value: 0.56 }, uBr: { value: 0.44 }, uTanA: { value: v3(col('#96783f', 0.5)) }, uTanB: { value: v3(col('#b89c62', 0.5)) }, uUmb: { value: v3(col('#7a5632', 0.4)) } };
    gm.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, this.GU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vG = uv;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uGrow, uA, uBr; uniform vec3 uTanA, uTanB, uUmb; varying vec2 vG;
float gh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gh(i), gh(i + vec2(1.0, 0.0)), f.x), mix(gh(i + vec2(0.0, 1.0)), gh(i + vec2(1.0, 1.0)), f.x), f.y); }
float gf(vec2 p) { return 0.5 * gn(p) + 0.3 * gn(p * 2.3 + 3.1) + 0.2 * gn(p * 5.1 + 7.7); }`)
        .replace('#include <map_fragment>', `
  vec2 gq = vec2((vG.x - 0.5) * ${GW.toFixed(2)}, ${GC.toFixed(2)} + (0.5 - vG.y) * ${GD.toFixed(2)});
  float ring = length(vec2(max(abs(gq.x) - ${A.toFixed(2)}, 0.0), gq.y - ${O0.toFixed(2)})) / ${R.toFixed(2)};
  float m = 1.0 - smoothstep(0.2, 0.86, abs(ring - 1.16));                                  // the track, where the feet go (the bay's a little outside the others')
  m = max(m, 0.5 * (1.0 - smoothstep(0.3, 1.05, ring)));                                    // thinner inside it
  m = max(m, 0.9 * (1.0 - smoothstep(0.3, 1.0, length(vec2((gq.x + ${RE.toFixed(2)}) / 0.55, (gq.y - 0.22) / 0.5)))));      // and the way out from under the picture
  float n1 = gf(gq * 2.3 + 1.7), drag = gn(vec2(gq.x * 2.4 + 5.0, gq.y * 19.0)), fine = gn(gq * vec2(11.0, 70.0));
  float edge = m * 1.05 + (n1 - 0.5) * 1.3 + (drag - 0.5) * 0.55;
  float come = smoothstep(0.0, 0.4, uGrow * 2.7 - gq.y + (n1 - 0.5) * 0.8);                 // it comes out from the wall
  float ga = smoothstep(0.45, 0.88, edge) * come * (0.45 + 0.55 * drag) * (0.8 + 0.2 * fine);
  vec3 gc = mix(uTanA, uTanB, clamp(0.2 + 1.1 * (n1 - 0.3) + 0.4 * (fine - 0.5), 0.0, 1.0));
  gc = mix(gc, uUmb, 0.4 * smoothstep(0.52, 0.85, gn(gq * 1.4 + 11.0)));                    // a smoke of umber, as on her canvas
  diffuseColor = vec4(gc * uBr, ga * uA);`);
    };
    gm.customProgramCacheKey = () => 'horsefair-ground';
    this.ground = L.decal({ w: GW, d: GD, u: U0, out: GC, material: gm }); this.ground.renderOrder = 5;
    // ---- the horses, the man, the shadows, the dust: one draw call
    const M = this.M = cards(230, { ground: col('#b0945a', 0.5), ink: col('#4a2812', 0.15), white: col('#ece2c8', 0.3), bright: 0.65 });
    L.add(M.mesh);
    const coat = (wash, k, o = {}) => ({ wash: col(wash, o.near == null ? 0.3 : o.near), k, ink: 1, tail: 'tail', ...o });
    // (as they come out: the bay, which rears, on the outside and faster than the rest, so that it goes by them between
    // one rear and the next and they go by it while it is up; the grey the man rides and the grey he leads, inside it and
    // half a length back; the chestnut, the one that can get out; the rose one, hardly begun. Those four keep one pace,
    // in a string, so none of them trots through another.) lane: metres outside the ring's line.
    this.H = [
      { id: 'bay', h: horse(coat('#6c3820', 1.25)), v: V_BAY, t0: T_BAY, lane: 0.22, ph: 0.0, surge: 0 },
      { id: 'grey', h: horse(coat('#a08a68', 0.34, { white: 0.75, tail: 'knot', ink: 0.95 })), v: 0.72, t0: 1.4, lane: 0.0, ph: 0.3, surge: 0.03, man: true },
      { id: 'grey2', h: horse(coat('#a89474', 0.26, { white: 0.9, tail: 'knot', ink: 0.85 })), v: 0.72, t0: 1.92, lane: -0.25, ph: 0.55, surge: 0.03, led: true },
      { id: 'chestnut', h: horse(coat('#96562f', 0.95)), v: 0.72, t0: 2.95, lane: 0.04, ph: 0.15, surge: 0.05 },
      { id: 'rose', h: horse(coat('#b0775a', 0.42, { ink: 0.6 })), v: 0.72, t0: 3.85, lane: -0.11, ph: 0.7, surge: 0.04 },
    ];
    for (const q of this.H) { q.push = 0; q.beat = -1; q.st = { x: 0, y: L.y, z: 0, yaw: 0, phi: 0, go: 1, rear: 0, paw: 0, nod: 0, toss: 0, look: 0, ear: 1, tail: 0.4, lean: 0, sink: 0, sc: 1, al: 1, shadow: 1 }; q.home = null; q.turn = 0; q.u = 0; q.out = 0; q.hu = 0; q.ho = 1; q.d = 0; }
    this.bay = this.H[0];
    // the bay goes up as it comes across the middle of the front, and again every second time round
    const dRear = WHERE;
    this.T0 = T_BAY + (dRear + LE) / V_BAY - SLOW * 0.5; this.PER = 2 * LAP / V_BAY + LOST;
    // his colours: a wash for his skin and hair, a pale smock (the blouse of the picture, not yet blue), dark trousers
    const c6 = (c, k, ink, wh) => [c.r, c.g, c.b, k, ink, wh];
    this.skin = c6(col('#6a3e24', 0.25), 0.95, 1, 0); this.smock = c6(col('#8a6444', 0.3), 0.55, 1, 0.45); this.cloth = c6(col('#6e4a30', 0.3), 0.95, 1, 0);
    this.dustC = [0, 0, 0, 0, 0, 0];
  },

  start(L, resumed) {
    if (resumed) return;
    this.T = 0; this.lastQ = -99;
    for (const q of this.H) { q.push = 0; q.beat = -1; q.home = null; }
  },

  // the bay's clock: seconds into its rear (negative: before it), whichever time round this is
  bayQ(t) { const n = Math.max(0, Math.floor((t - this.T0 + 1.2) / this.PER)); this.bn = n; return t - this.T0 - n * this.PER; },
  // how far along its route a horse is at show-time t
  dist(q, t) {
    let tt = t - q.t0;
    if (q === this.bay) { const bq = this.bayQ(t); tt -= this.bn * LOST + lost(bq); }
    return -LE + q.v * tt + q.surge * Math.sin(t * 0.55 + q.ph * 9);
  },

  update(L, dt) {
    const M = this.M, G = L.k.G, cam = G.camera, calm = L.calm, back = L.phase === 'return' || L.phase === 'after';
    if (!back) this.T += dt;
    const t = this.T, away = this.awayN > 0; if (away) this.awayN--;
    // her ground: out from the wall as the show wakes, drawn back as it goes home
    this.GU.uGrow.value = back ? 1 - sm((L.ret - 0.45) / 0.55) : sm(t / 1.5);
    // the toy, in the stage's terms (the horses swing wide of it)
    const v = G.vehicle, toyOn = !L.quiet && G.state === 'play' && v && v.group.visible && Math.abs(v.pos.y - L.y) < 0.5, toy = toyOn ? L.local(v.pos.x, v.pos.z) : null;
    const q0 = this.bayQ(t);
    M.begin(cam);
    let clops = 0;
    for (const q of this.H) {
      const st = q.st, o = this.o, isBay = q === this.bay;
      if (q.id === 'chestnut' && away) continue;                           // (it is out in the building: the ring goes round without it)
      let d = this.dist(q, t), sp = (this.dist(q, t + 0.03) - this.dist(q, t - 0.03)) / 0.06, lane = q.lane, rear = 0, sink = 0, nod = 0, toss = 0, gather = 0, tail = 0.35 + 0.25 * clamp01(sp / 0.8), ear = 1, paw = 0;
      if (isBay) {
        // out of the ring towards you as it shortens; up; down with its weight; a shake; and on
        lane += 0.1 * sm((q0 + 0.9) / 1.3) * (1 - sm((q0 - GO0) / 1.6));
        const up = calm ? 0.3 : 1;
        rear = up * sm((q0 - UP0) / UP) * (1 - ease.in((q0 - DOWN0) / DOWN)) * (1 + 0.035 * Math.sin((q0 - UP0) * 5.2) * (calm ? 0 : 1));
        sink = 0.05 * hump(q0, 0.15, UP0 + 0.25) + (calm ? 0.015 : 0.075) * hump(q0, LAND - 0.02, LAND + 0.5) * (1 - 0.5 * ramp(q0, LAND, LAND + 0.5));       // it gathers itself; and gives under its own weight when it lands
        nod = -0.12 * hump(q0, 0.1, UP0 + 0.3) + (calm ? 0.1 : 0.42) * hump(q0, LAND - 0.03, LAND + 0.55);
        toss = calm ? 0 : 0.55 * Math.sin((q0 - LAND - 0.45) * 21) * hump(q0, LAND + 0.45, LAND + 1.15);
        tail = Math.max(tail, 0.95 * sm((q0 - UP0) / 0.5) * (1 - sm((q0 - LAND) / 0.7))); paw = (q0 - UP0) * 1.45;
        gather = sm((q0 - 0.05) / 0.5) * (1 - sm((q0 - GO0) / 0.6));                    // its hind feet come under it
      }
      // the toy in its way: it swings wide, and comes back to its line
      route(d, lane, o);
      let want = 0;
      if (toy) { const du = o.u - toy.u, dout = o.out - toy.out, dd = Math.hypot(du, dout); if (dd < 0.62) { const side = du * o.ho - dout * o.hu; want = (side >= 0 ? 1 : -1) * (0.62 - dd) * 1.1; } }
      q.push += (want - q.push) * Math.min(1, dt * 3.5);
      if (Math.abs(q.push) > 1e-4) route(d, lane + q.push, o);
      let u = o.u, out = o.out, hu = o.hu, ho = o.ho, phi = (d + LE + q.lane * o.round) / STRIDE_M + q.ph; q.turn = o.turn;      // (its strides by the ground it really covers: more of it on the outside of a turn)
      if (back && q.home) {
        // home: a curve from where it was to the wall under the picture, and in
        const hm = q.home, s = hm.m0 * (L.ret - 2 * L.ret * L.ret + L.ret * L.ret * L.ret) + (3 * L.ret * L.ret - 2 * L.ret * L.ret * L.ret) + 0.9 * (L.ret * L.ret * L.ret - L.ret * L.ret), s2 = s * s, s3 = s2 * s;
        const h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2, g00 = 6 * s2 - 6 * s, g10 = 3 * s2 - 4 * s + 1, g01 = -6 * s2 + 6 * s, g11 = 3 * s2 - 2 * s;
        u = h00 * hm.u0 + h10 * hm.mu0 + h01 * hm.u1; out = h00 * hm.o0 + h10 * hm.mo0 + h01 * hm.o1 + h11 * hm.mo1;
        hu = g00 * hm.u0 + g10 * hm.mu0 + g01 * hm.u1; ho = g00 * hm.o0 + g10 * hm.mo0 + g01 * hm.o1 + g11 * hm.mo1; const hl = Math.hypot(hu, ho) || 1; hu /= hl; ho /= hl;
        phi = hm.phi + s * hm.len / STRIDE_M; sp = 0.9; rear = hm.rear * (1 - sm(L.ret / 0.2)); gather = rear; sink = 0; nod = 0; toss = 0; tail = 0.55;
      }
      q.u = u; q.out = out; q.hu = hu; q.ho = ho; q.d = d; q.rearNow = rear;
      // drawn into being as it comes out of the wall, and gone into it again
      const al = sm((out + 0.02) / 0.24); if (al <= 0.004) { q.beat = Math.floor(phi * 2); continue; }
      L.floor(u, out, this.V);
      st.x = this.V.x; st.z = this.V.z; st.y = L.y; st.yaw = L.yawOf(hu, ho); st.phi = phi; st.go = clamp01(sp / 0.45) * (1 - clamp01(rear * 3)); st.rear = rear; st.paw = paw; st.sink = sink; st.nod = nod; st.toss = toss; st.tail = tail; st.ear = ear; st.gather = gather; st.lean = back ? 0 : -0.085 * q.turn * clamp01(sp / 0.8); st.al = al; st.shadow = sm((out - 0.1) / 0.3);
      q.h.pose(M, st);
      if (q.man) {
        // the man: astride the grey, his near arm out to the head of the one he leads
        const led = this.H[2]; rider(M, q.h, st, this.skin, this.smock, this.cloth, al, led.st.al > 0.3 ? led.h.mouth : null);
      }
      // hooves: two beats to a stride, each horse its own
      const beat = Math.floor(phi * 2);
      if (beat !== q.beat && q.beat !== -1 && st.go > 0.35 && al > 0.5 && !L.quiet && clops < 3) { clops++; this.clop(L, isBay ? 1.15 : q.id === 'rose' ? 0.6 : 0.9, out, calm); }
      q.beat = beat;
    }
    // ---- the bay comes down: dust off her ground, and the floor's answer
    const bay = this.bay, sinceLand = q0 - LAND;
    if (!back && !calm && sinceLand > 0 && sinceLand < 1.5 && bay.st.al > 0.5) {
      const f0 = bay.h.feet[0], f2 = bay.h.feet[2], k = sinceLand / 1.5, gc = this.M.U.uGround.value;
      this.dustC[0] = gc.r; this.dustC[1] = gc.g; this.dustC[2] = gc.b; this.dustC[3] = 0; this.dustC[4] = 0; this.dustC[5] = 0.35;
      for (let i = 0; i < 9; i++) {
        const f = i % 2 ? f0 : f2, a = i * 2.4, r = (0.06 + 0.3 * ease.out(k)) * (0.6 + 0.4 * ((i * 37) % 10) / 10), part = M.parts.dust, sz = 0.55 + 1.0 * ease.out(k) + 0.08 * i;
        this.V.set(f.x + Math.cos(a) * r, L.y + 0.04 + (0.05 + 0.02 * i) * ease.out(k) * 3 * (1 - 0.4 * k), f.z + Math.sin(a) * r * 0.6);
        M.put(part.uv, this.V.x, this.V.y, this.V.z, (part.x1 - part.x0) * HH * sz * 1.25, 0, 0, 0, part.hw * 2 * HH * sz * 0.6, 1, 0, 0, 1, this.dustC, 0.72 * (1 - k) * (1 - k) * sm(k * 12), -0.02 - i * 0.004);
      }
    }
    if (!L.quiet && !back) {
      if (this.lastQ < LAND && q0 >= LAND && q0 < LAND + 0.2) this.thud(L, calm);
      if (this.lastQ < LAND + 0.5 && q0 >= LAND + 0.5 && q0 < LAND + 0.7) this.blow(L, calm);
      if (!this.told && t > 1.2) { this.told = true; L.k.say('The horses are trotted out.', 4); }
    }
    this.lastQ = q0;
    M.end();
    L.voice().place();
  },

  // a heavy hoof on a hard floor: the weight, and the iron
  clop(L, k, out, calm) {
    const v = L.voice(), g = (calm ? 0.55 : 1) * k * (0.75 + 0.25 * clamp01(out / 1.8)), j = L.rand();
    noise(v, 0, { d: 0.085, vol: 0.042 * g, lp: 300 + 120 * j, attack: 0.004 });
    noise(v, 0.004, { d: 0.03, vol: 0.014 * g, bp: 1700 + 500 * j, q: 2.2, attack: 0.002 });
  },
  thud(L, calm) {
    if (calm) return;
    const v = L.voice();
    v.note(62, 0.5, { vol: 0.16, type: 'sine', to: 40, attack: 0.006 }); noise(v, 0, { d: 0.22, vol: 0.11, lp: 190, attack: 0.004 }); noise(v, 0.01, { d: 0.05, vol: 0.03, bp: 1500, q: 2 });
    noise(v, 0.07, { d: 0.5, vol: 0.02, lp: 900, hp: 300, attack: 0.08 });                // (the dust)
  },
  // it blows through its nose: a soft flutter of breath
  blow(L, calm) { const v = L.voice(); for (let i = 0; i < 7; i++) noise(v, i * 0.045, { d: 0.06, vol: (calm ? 0.012 : 0.026) * (1 - i / 9), bp: 520 + 40 * i, q: 0.8, attack: 0.012 }); },

  // The look is over: each horse wheels where it is and trots home, into the wall under the picture.
  back(L) {
    let far = 0;
    this.H.forEach((q, i) => {
      const u1 = -0.4 + 0.17 * i, o1 = -0.5, du = u1 - q.u, dout = o1 - q.out, len = Math.hypot(du, dout) * 1.12 + 0.2, k = len * 0.9;
      q.home = { u0: q.u, o0: q.out, u1, o1, mu0: q.hu * k, mo0: q.ho * k, mo1: -k * 0.9, len, phi: q.st.phi, rear: q.rearNow || 0, m0: 0 };
      far = Math.max(far, len);
    });
    // (as long as the furthest of them needs at a good trot, and no longer than 3.2 s)
    L.retDur = Math.max(1.7, Math.min(3.2, far / 1.05));
    for (const q of this.H) q.home.m0 = Math.min(1.6, 0.8 * L.retDur / Math.max(0.3, q.home.len));
  },
  end(L) { for (const q of this.H) q.home = null; this.M.begin(L.k.G.camera); this.M.end(); },
});
