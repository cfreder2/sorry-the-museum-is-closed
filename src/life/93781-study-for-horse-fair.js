// Rosa Bonheur, Study for The Horse Fair (c. 1850), Gallery 124A. The word: trot.
//
// The horse market of Paris was held on the Boulevard de l'Hôpital, under the trees, and what a horse fair is for is
// this: the horses are led out and trotted round, so that a buyer can see how each one moves. She went there twice a
// week for a year and a half to draw them. This canvas is one of the studies in which the great picture was worked out:
// not painted yet, drawn, with the brush, in thin umber and sienna on a bare tan ground. A dozen heavy horses go across
// it from left to right, every head to the right. Two greys at the right are left as bare ground inside their contour,
// their tails put up in knots for the fair, a man astride the nearer one leaning back with his arm out along a rope to
// the head of the one in front. A dark bay rears in the middle of them, facing the way they go. A chestnut at the left
// is the most finished thing in it, mane and tail flying. Under each horse the shadow is a few strokes of thin umber
// dragged along the ground; further back they are hardly there: a line for a back, a wash for a quarter. The museum's
// note on it: a dozen horses walking in a circle, some with riders, all of them shadowy.
//
// So what comes out is her drawing, walking and trotting round as the horses do at the fair. Look, and her ground comes
// out over the floor from under the wall, scumbled thin and dry, in the oval the hooves have beaten. Out of the wall at
// the right of the picture the horses are led in one after another at a walk, coming round along the wall, and each
// breaks into a trot as it gets going: away along the wall, round the far end, and across in front of you from left to
// right, the way every horse in the picture is going. They are her line and nothing else: bare ground inside a brushed
// contour, a wash of sienna or umber where she laid one, her dragged shadow under each. The dark bay leads; then the
// two greys together, the one led half a length behind the other's shoulder, as the man on the first leads it in the
// picture; then the chestnut; and last a rose-coloured one she had hardly begun. It is a heavy horse's trot, slow in
// the beat, two feet down together, the knee brought up, the body sinking onto each pair of feet and going up off
// them, the head nodding down with it, leaning into the turns; on the outside of a turn a horse reaches further at the
// same beat, on the inside it steps shorter. Each goes its own way about it: a little bigger or smaller, the head
// carried higher or lower, a longer or a shorter step, a little push and ease in its pace.
// Then the moment of the picture: the bay, trotting away along the wall to the left of the picture, shortens, gathers
// itself, brings its hind feet under it and goes up against the wall: its back bends at the loins, its forelegs fold
// under its breast and stay there, its tail goes out. It stands up there a moment while the greys trot by in front of
// it. It comes down with its weight: the forefeet land, the body sinks on them and comes back up, the head goes down,
// dust goes up from her ground, the floor gives one low note. It blows, shakes its mane, and trots on, faster than the
// others, and goes by them on the outside a lap later. It goes up once in a look, and only where it will not stand up
// over the toy: with the toy within a metre and a half of the place it trots on by, and it never goes up while the show
// is only lingering for the toy.
//
// When you stop looking they stay while the toy is near, still going round. Put the toy in their way and the one that
// comes to it is checked: it comes down to a walk and stands, and the string behind it walks up and stands too, nose
// to tail, as a string is held at a fair while a buyer looks; take the toy out of their way and they walk on and pick
// up the trot. When the toy goes, they come down to a walk and are led off one after another into the wall at the right
// of the picture, where they came in, and the ground draws back after them.
//
// No tune: nobody played at a horse market. The music is the hooves: each horse its own two beats at the trot and
// four at the walk, and one low note when the bay comes down.
//
// How it is made (src/life/linehorse.js). Two draw calls. One is the ground, a sheet on the floor in her tans with a
// smoke of umber in it, laid thin and uneven and soft at its edge. The other is every horse, the shadows and the dust:
// each horse a skeleton with one card of her drawing on each bone, turned about the bone to face you and as wide as
// that part of a horse is from where you stand, so it is a drawing from every side and never a cut-out seen edge-on,
// and never a solid model either. The feet are set down by the stride, held where they are put down while they are
// down, and the legs worked back from them, so no foot slides, in the turns either; on the outside of a turn a horse
// reaches further at the same beat. Nothing is solid: the toy drives through. Nothing stands higher than 0.85 m (the
// bay's ears at the top of its rear), more than half a metre under the foot of the frame, and it goes up close against
// the wall to the left of the picture, not under it. What comes right up to the camera fades before the camera's near
// plane can cut it off in a straight line.
// With "Reduce motion and flashing" on: the bay lifts only a little way and sets its feet down gently, with no low note
// and no dust thrown, nothing shakes, and every hoofbeat is softer.
//
// Care. The horses wear head collars and nothing else. The bay's rear is a strong horse showing itself, ears forward,
// forelegs folded, and it goes back to its trot of its own accord.
//
// What it does not do: the men stay in the picture (the one on the grey would have to be modelled as fully as the
// horses are, and a lesser figure would be worse than none), so nobody rides, leads, holds or drives a horse here, there
// is no whip, stick or raised hand anywhere, no horse shies, bolts, falls or is frightened by another, by the toy or by
// you, and the bay never rears over the toy or rears while the show is only lingering for it; because the picture is
// about the weight and the going of horses, and about work.

import * as THREE from 'three';
import { lifeFor, ease, clamp01, ramp } from '../paintlife.js';
import { noise } from './stagecraft.js';
import { cards, horse, atlasDone, HH, STRIDE_M, WALK_M } from './linehorse.js';

// ---- the ring, in the stage's terms (u along the wall, out from it): a back straight along the wall, a round end, a
// front straight they cross from left to right, a round end. Every horse goes round it `lane` metres outside its line,
// that is round a ring of radius R + lane. They are led in out of the wall at the right of the picture, coming round
// onto the back straight, and go home into the wall there again.
const U0 = -0.1, O0 = 1.05, R = 0.52, A = 0.7, RE = 0.36, IN = 0.28;
const WALK_IN = 0.75;      // how far from where it comes out of the wall a horse led in at a walk breaks into a trot
// the way in, for a horse going round at radius r: out of the wall (as far as the turn needs) and a quarter turn onto the
// back straight; its length (d runs from minus that to 0, where it joins the ring)
const inLen = r => IN + Math.max(0, O0 - r - RE) + Math.PI * RE / 2;
// where on the route a horse is, d metres along it. lane: metres outside the line. own: d is measured along its own lane
// (the bay's: it keeps its own pace); otherwise along the line, so that horses in different lanes keep abreast, and a
// horse outside the line goes further at the same beat. o = { u, out, hu, ho (its heading), turn (1 in the ends, -1 in
// the turn of the way in, the other way: it leans), r (its real speed for a metre of d: above 1 outside the line in the ends) }
function route(d, lane, own, o) {
  const rl = R + lane, rp = own ? rl : R, END = Math.PI * rp, LAP = 4 * A + 2 * END;
  let u, out, hu, ho, turn = 0, r = 1;
  if (d < 0) {
    const arc = Math.PI * RE / 2, top = O0 - rl - RE;
    if (d < -arc) { u = U0 + A + RE; out = top + (d + arc); hu = 0; ho = 1; }
    else { const a = (d + arc) / RE; u = U0 + A + RE * Math.cos(a); out = top + RE * Math.sin(a); hu = -Math.sin(a); ho = Math.cos(a); turn = -sm(Math.min(d + arc, -d) / 0.12); }
  } else {
    d -= Math.floor(d / LAP) * LAP;
    if (d < 2 * A) { u = U0 + A - d; out = O0 - rl; hu = -1; ho = 0; }
    else if (d < 2 * A + END) { const a = -Math.PI / 2 - (d - 2 * A) / rp; u = U0 - A + rl * Math.cos(a); out = O0 + rl * Math.sin(a); hu = Math.sin(a); ho = -Math.cos(a); r = rl / rp; turn = bend((d - 2 * A) / END); }
    else if (d < 4 * A + END) { u = U0 - A + (d - 2 * A - END); out = O0 + rl; hu = 1; ho = 0; }
    else { const a = Math.PI / 2 - (d - 4 * A - END) / rp; u = U0 + A + rl * Math.cos(a); out = O0 + rl * Math.sin(a); hu = Math.sin(a); ho = -Math.cos(a); r = rl / rp; turn = bend((d - 4 * A - END) / END); }
  }
  o.u = u; o.out = out; o.hu = hu; o.ho = ho; o.turn = turn; o.r = r;
  return o;
}
const sm = x => { x = clamp01(x); return x * x * (3 - 2 * x); }, hump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)));
const bend = f => sm(Math.min(f, 1 - f) * 6);

// ---- the bay's rear, by its own clock q (seconds from when it begins to shorten): it slows to a stand by SLOW, goes up
// from UP0 over UP, holds, comes down from DOWN0 over DOWN, lands at LAND, and is going again from GO0 over GO.
const SLOW = 0.6, UP0 = 0.6, UP = 0.55, DOWN0 = 1.62, DOWN = 0.3, LAND = DOWN0 + DOWN, GO0 = 2.55, GO = 0.75, QEND = GO0 + GO;
const sfOf = q => (q < 0 ? 1 : q < SLOW ? 1 - sm(q / SLOW) : q < GO0 ? 0 : q < GO0 + GO ? sm((q - GO0) / GO) : 1);       // its pace, as a share of its trot
const V_BAY = 0.88, V = 0.7, V_WALK = 0.4, BAY_LANE = 0.2;
// where it goes up: along the back straight, against the wall, its middle at u = -0.68 (to the left of the picture: and
// so near the wall that from no camera does it stand up against the canvas)
const U_REAR = -0.68, D_REAR = U0 + A - U_REAR, D_GO = D_REAR - V_BAY * SLOW * 0.5;      // (it begins to shorten this far along)
const NEAR = 1.5;      // no rear with the toy nearer than this to where it would go up

lifeFor(93781, {
  title: /^Study for The Horse Fair/,
  word: 'trot',
  // (a small work hung high: the kit keeps all of it in view, and the camera stands low enough to see the horses against
  // the wall under it, and high enough to see her ground and her shadows on the floor)
  stage: { out: 2.0, half: 1.6, cam: { dist: 3.1, height: 0.58, side: 0.25, fov: 58, lookU: -0.15, lookOut: 0.8, lookH: 0.5, floorOut: 1.95 } },
  wake: 2.2, ret: 3.2,
  linger: { near: 4.5, max: 40 },

  build(L) {
    const P = L.pal, col = (h, a = 0.35) => P.near(h, a);
    this.T = 0; this.o = {}; this.V = new THREE.Vector3(); this.told = false; this.awayN = 0;
    // ---- her ground, on the floor: thin tan scumbled on dry and uneven, a smoke of umber in it, in the oval the
    // hooves have beaten and the ways in and out; soft at its edge, where it thins to nothing
    const GW = 3.3, GD = 2.3, GC = O0 + 0.05, v3 = c => new THREE.Vector3(c.r, c.g, c.b);
    const gm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false });
    this.GU = { uGrow: { value: 0 }, uA: { value: 0.52 }, uBr: { value: 0.42 }, uTanA: { value: v3(col('#94793f', 0.5)) }, uTanB: { value: v3(col('#b39a62', 0.5)) }, uUmb: { value: v3(col('#76573a', 0.4)) } };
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
  float m = 1.0 - smoothstep(0.3, 0.72, abs(ring - 1.03));                                  // the track, where the feet go
  m = max(m, 0.5 * (1.0 - smoothstep(0.3, 1.0, ring)));                                     // thinner inside it
  m = max(m, 0.9 * (1.0 - smoothstep(0.3, 1.0, length(vec2((gq.x - ${(A + RE * 0.75).toFixed(2)}) / 0.42, (gq.y - 0.12) / 0.42)))));      // the way in and out, at the right
  float n1 = gf(gq * 2.3 + 1.7), drag = gn(vec2(gq.x * 2.4 + 5.0, gq.y * 19.0)), fine = gn(gq * vec2(11.0, 70.0));
  float edge = m * 1.05 + (n1 - 0.5) * 1.3 + (drag - 0.5) * 0.55;
  float come = smoothstep(0.0, 0.4, uGrow * 2.8 - gq.y + (n1 - 0.5) * 0.8);                 // it comes out from the wall
  float ga = smoothstep(0.45, 0.88, edge) * come * (0.45 + 0.55 * drag) * (0.8 + 0.2 * fine);
  vec3 gc = mix(uTanA, uTanB, clamp(0.2 + 1.1 * (n1 - 0.3) + 0.4 * (fine - 0.5), 0.0, 1.0));
  gc = mix(gc, uUmb, 0.4 * smoothstep(0.52, 0.85, gn(gq * 1.4 + 11.0)));                    // a smoke of umber, as on her canvas
  diffuseColor = vec4(gc * uBr, ga * uA);`);
    };
    gm.customProgramCacheKey = () => 'horsefair-ground2';
    this.ground = L.decal({ w: GW, d: GD, u: U0, out: GC, material: gm }); this.ground.renderOrder = 5;
    // ---- the horses, the shadows, the dust: one draw call (in the room's dim light, a little greyed by it and darker
    // towards the floor, as the room's own things are)
    const M = this.M = cards(200, { ground: col('#ac9462', 0.5), ink: col('#4c2c16', 0.15), white: col('#e6dcc4', 0.3), bright: 0.6, low: 0.74, grey: 0.16, tint: '#f4f3f6' });
    M.U.uFloor.value = L.y;
    L.add(M.mesh);
    const coat = (wash, k, o = {}) => ({ wash: col(wash, o.near == null ? 0.3 : o.near), k, ink: 1, tail: 'tail', ...o });
    // (as they come in: the bay, which rears, on the outside and a little faster than the rest, its own pace; the grey and
    // the grey led beside it, half a length back on the inside; the chestnut, the one that can get out; the rose one,
    // hardly begun. Those four go in a string, each keeping its distance from the one in front.)
    // gap: how far behind the one in front it keeps (metres along the line); t0: when it is led in. sc, carry, bob,
    // reach: its size, its head carriage, how much it rises and falls, the length of its step.
    this.H = [
      { id: 'bay', h: horse(coat('#734526', 0.92)), v: V_BAY, t0: 0.1, lane: BAY_LANE, own: true, sc: 1.05, carry: 0.06, bob: 1.1, reach: 1.04, ph: 0.0 },
      { id: 'grey', h: horse(coat('#9c9178', 0.3, { white: 0.6, tail: 'knot', ink: 0.95 })), v: V, t0: 1.35, lane: 0.0, sc: 1.0, carry: -0.02, bob: 1.0, reach: 1.0, ph: 0.3, ahead: -1, gap: 0 },
      { id: 'grey2', h: horse(coat('#a3987f', 0.24, { white: 0.75, tail: 'knot', ink: 0.85 })), v: V, t0: 1.75, lane: -0.17, sc: 0.97, carry: -0.07, bob: 0.9, reach: 0.97, ph: 0.62, ahead: 1, gap: 0.24 },
      { id: 'chestnut', h: horse(coat('#8a5a32', 0.8)), v: V, t0: 2.75, lane: 0.02, sc: 1.02, carry: 0.04, bob: 1.15, reach: 1.03, ph: 0.15, ahead: 2, gap: 0.6 },
      { id: 'rose', h: horse(coat('#a87e5e', 0.38, { ink: 0.6 })), v: V, t0: 3.7, lane: -0.06, sc: 0.95, carry: -0.03, bob: 0.95, reach: 0.98, ph: 0.75, ahead: 3, gap: 0.6 },
    ];
    for (const q of this.H) q.st = { x: 0, y: L.y, z: 0, yaw: 0, phi: 0, go: 1, rear: 0, nod: 0, toss: 0, look: 0, ear: 1, tail: 0.4, lean: 0, sink: 0, sc: q.sc, carry: q.carry, bob: q.bob, stride: 1, walk: 1, al: 1, shadow: 1 };
    this.bay = this.H[0];
    this.dustC = [0, 0, 0, 0, 0, 0];
    this.reset(L);
  },

  reset() {
    this.T = 0; this.lastQ = -99; this.rq = -99; this.upK = 1; this.reared = false; this.tried = -1; this.cancel = null; this.rearBack = 0; this.slots = [0, 0, 0, 0, 0];
    for (const q of this.H) { q.d = -inLen(R + q.lane); q.spd = 0; q.gate = 1; q.walk = 1; q.phi = q.ph; q.beat = -1; q.home = null; q.leaveAt = 0; q.u = 0; q.out = -1; q.hu = 0; q.ho = 1; q.go = 0; }
  },

  start(L, resumed) {
    atlasDone();
    if (!resumed) { this.reset(L); return; }
    this.reared = false; this.tried = -1;      // (a second look: it may go up once again in this one)
  },

  update(L, dt) {
    const M = this.M, G = L.k.G, cam = G.camera, calm = L.calm, back = L.phase === 'return' || L.phase === 'after', looking = L.phase === 'wake' || L.phase === 'play';
    if (!back) this.T += dt;
    const t = this.T, away = this.awayN > 0; if (away) this.awayN--;
    // her ground: out from the wall as the show wakes, drawn back as it goes home
    this.GU.uGrow.value = back ? 1 - sm((L.ret - 0.5) / 0.5) : sm(t / 1.6);
    // the toy, in the stage's terms
    const v = G.vehicle, toyOn = !L.quiet && G.state === 'play' && v && v.group.visible && Math.abs(v.pos.y - L.y) < 0.5, toy = toyOn ? L.local(v.pos.x, v.pos.z) : null;
    this.upK += ((calm ? 0.3 : 1) - this.upK) * Math.min(1, dt * 2.2);      // (how high it goes up: eased, so that a change of the setting mid-rear does not snap it down)
    M.begin(cam);
    if (!back) this.ring(L, dt, t, toy, looking); else this.leave(L, dt, t);
    let clops = 0;
    const bay = this.bay, q0 = this.rq;
    for (const q of this.H) {
      const st = q.st, isBay = q === bay;
      if (q.id === 'chestnut' && away) continue;                           // (it is out in the building: the ring goes round without it)
      let rear = 0, sink = 0, nod = 0, toss = 0, gather = 0, tail = 0.3 + 0.25 * clamp01(q.spd / 0.75), ear = 1;
      if (isBay && !back && q0 > -1) {
        // up; held; down with its weight; a blow and a shake; and on
        rear = this.upK * sm((q0 - UP0) / UP) * (1 - ease.in(clamp01((q0 - DOWN0) / DOWN)));
        sink = 0.05 * hump(q0, 0.15, UP0 + 0.25) + (calm ? 0.03 : 0.14) * hump(q0, LAND - 0.02, LAND + 0.7) * (1 - 0.45 * ramp(q0, LAND, LAND + 0.7));       // it gathers itself; and gives under its own weight when it lands
        nod = -0.14 * hump(q0, 0.1, UP0 + 0.3) + (calm ? 0.12 : 0.45) * hump(q0, LAND - 0.03, LAND + 0.6);
        toss = calm ? 0 : 0.5 * Math.sin((q0 - LAND - 0.5) * 19) * hump(q0, LAND + 0.5, LAND + 1.1);
        tail = Math.max(tail, 0.9 * sm((q0 - UP0) / 0.45) * (1 - sm((q0 - LAND) / 0.6)));
        gather = sm((q0 - 0.05) / 0.5) * (1 - sm((q0 - GO0) / 0.6));                    // its hind feet come under it
      }
      let u = q.u, out = q.out, hu = q.hu, ho = q.ho, turn = q.turn || 0, sr = q.r || 1;
      if (back) { rear = isBay ? this.rearBack * (1 - sm(L.ret * L.retDur / 0.35)) : 0; gather = rear; sink = nod = toss = 0; }
      if (back && q.home) {
        // home: led off, coming down to a walk, along a curve from where it was into the wall at the right of the picture
        const hm = q.home, s = this.homeS(hm, (L.ret * L.retDur - hm.t0) / Math.max(0.1, L.retDur - hm.t0)), s2 = s * s, s3 = s2 * s;
        const h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2, g00 = 6 * s2 - 6 * s, g10 = 3 * s2 - 4 * s + 1, g01 = -6 * s2 + 6 * s, g11 = 3 * s2 - 2 * s;
        u = h00 * hm.u0 + h10 * hm.mu0 + h01 * hm.u1 + h11 * hm.mu1; out = h00 * hm.o0 + h10 * hm.mo0 + h01 * hm.o1 + h11 * hm.mo1;
        hu = g00 * hm.u0 + g10 * hm.mu0 + g01 * hm.u1 + g11 * hm.mu1; ho = g00 * hm.o0 + g10 * hm.mo0 + g01 * hm.o1 + g11 * hm.mo1; const hl = Math.hypot(hu, ho) || 1; hu /= hl; ho /= hl;
        const ds = Math.max(0, s - hm.s); hm.s = s;
        if (dt > 0) { q.spd = ds * hm.len / dt; q.walk += ((q.spd < 0.5 ? 1 : 0) - q.walk) * Math.min(1, dt * 2.5); }
        q.phi += ds * hm.len / ((q.walk * WALK_M + (1 - q.walk) * STRIDE_M) * q.reach * q.sc);
        turn = 0; sr = 1;
        q.u = u; q.out = out; q.hu = hu; q.ho = ho;
      }
      // drawn into being as it comes out of the wall, and gone into it again
      const al = sm((out + 0.02) / 0.24); if (al <= 0.004) { q.beat = -1; continue; }
      L.floor(u, out, this.V);
      st.x = this.V.x; st.z = this.V.z; st.y = L.y; st.yaw = L.yawOf(hu, ho); st.phi = q.phi; st.walk = q.walk; st.stride = sr * q.reach;
      st.go = clamp01(q.spd / 0.22) * (1 - clamp01(rear * 3)); st.rear = rear; st.sink = sink; st.nod = nod; st.toss = toss; st.tail = tail; st.ear = ear; st.gather = gather;
      st.lean = 0.08 * turn * clamp01((q.spd * sr - 0.3) / 0.5); st.al = al; st.shadow = sm((out - 0.1) / 0.3);
      q.h.pose(M, st);
      // hooves: two beats to a stride at the trot, four at the walk, each horse its own
      const beat = Math.floor(q.phi * (q.walk > 0.5 ? 4 : 2));
      if (beat !== q.beat && q.beat !== -1 && st.go > 0.3 && al > 0.5 && !L.quiet && clops < 3) { clops++; this.clop(L, (isBay ? 1.1 : q.id === 'rose' ? 0.6 : 0.9) * (q.walk > 0.5 ? 0.7 : 1), out, calm); }
      q.beat = beat;
    }
    // ---- the bay comes down: dust off her ground, and the floor's answer
    const sinceLand = q0 - LAND;
    if (!back && !calm && q0 > -1 && sinceLand > 0 && sinceLand < 1.5 && bay.st.al > 0.5) {
      const f0 = bay.h.feet[0], f2 = bay.h.feet[2], k = sinceLand / 1.5, gc = this.M.U.uGround.value;
      this.dustC[0] = gc.r; this.dustC[1] = gc.g; this.dustC[2] = gc.b; this.dustC[3] = 0; this.dustC[4] = 0; this.dustC[5] = 0.35;
      for (let i = 0; i < 9; i++) {
        const f = i % 2 ? f0 : f2, a = i * 2.4, r = (0.06 + 0.3 * ease.out(k)) * (0.6 + 0.4 * ((i * 37) % 10) / 10), part = M.parts.dust, sz = 0.55 + 1.0 * ease.out(k) + 0.08 * i;
        this.V.set(f.x + Math.cos(a) * r, L.y + 0.04 + (0.05 + 0.02 * i) * ease.out(k) * 3 * (1 - 0.4 * k), f.z + Math.sin(a) * r * 0.6);
        M.put(part.uv, this.V.x, this.V.y, this.V.z, (part.x1 - part.x0) * HH * sz * 1.25, 0, 0, 0, part.hw * 2 * HH * sz * 0.6, 1, 0, 0, 1, this.dustC, 0.6 * (1 - k) * (1 - k) * sm(k * 12), -0.02 - i * 0.004);
      }
    }
    if (!L.quiet && !back && q0 > -1) {
      if (this.lastQ < LAND && q0 >= LAND && q0 < LAND + 0.2) this.thud(L, calm);
      if (this.lastQ < LAND + 0.55 && q0 >= LAND + 0.55 && q0 < LAND + 0.75) this.blow(L, calm);
    }
    if (!L.quiet && !back && !this.told && t > 1.2) { this.told = true; L.k.say('The horses are trotted out.', 4); }
    this.lastQ = q0;
    M.end();
    L.voice().place();
  },

  // The ring, a frame of it: how fast each horse goes and where that takes it.
  ring(L, dt, t, toy, looking) {
    const o = this.o, bay = this.bay;
    // the bay's rear: once in a look, as it comes round onto the front; not while the show only lingers for the toy, and
    // not with the toy near the place (and called off, before it lifts, if the toy comes near)
    const lap = 4 * A + 2 * Math.PI * (R + BAY_LANE), dl = bay.d - Math.floor(bay.d / lap) * lap, n = Math.floor(bay.d / lap);
    let near = false;
    if (toy) { route(D_REAR, BAY_LANE, true, o); near = Math.hypot(toy.u - o.u, toy.out - o.out) < NEAR; }
    if (this.rq > -1) {
      this.rq += dt;
      if (this.rq < UP0 - 0.1 && (near || !looking)) { this.cancel = { sf: sfOf(this.rq) }; this.rq = -99; }      // (called off before it lifts: it trots on)
      else if (this.rq > QEND) { this.rq = -99; this.reared = true; }
    } else if (looking && !this.reared && !this.cancel && bay.d >= 0 && this.tried !== n && dl >= D_GO && dl < D_GO + 0.3) {
      this.tried = n;
      if (!near) this.rq = 0;
    }
    // a rear called off: it picks up its pace again
    if (this.cancel) { this.cancel.sf = Math.min(1, this.cancel.sf + dt * 1.6); if (this.cancel.sf >= 1) { this.cancel = null; this.rq = -99; } }
    for (const q of this.H) this.move(q, dt, t, toy);
  },
  // one horse, a frame: its pace (a walk as it is led in; checked by the toy in its way; keeping its distance in the
  // string), and where that takes it
  move(q, dt, t, toy) {
    const o = this.o, bay = this.bay;
    route(q.d, q.lane, q.own, o);
    let want = q.d < -inLen(R + q.lane) + WALK_IN ? V_WALK : q.v * (1 + 0.035 * Math.sin(t * 0.47 + q.ph * 9));      // (none of them quite steady: each its own push and ease)
    if (t < q.t0) want = 0;
    if (q === bay) want *= this.cancel ? this.cancel.sf : this.rq > -1 ? sfOf(this.rq) : 1;
    // the toy in its way, close ahead of it: it comes down to a walk and stands until the way is clear
    let block = false;
    if (toy && q.d > -inLen(R + q.lane) + IN) { const du = toy.u - o.u, dout = toy.out - o.out, ahead = du * o.hu + dout * o.ho, side = Math.abs(du * o.ho - dout * o.hu); block = ahead > 0.05 && ahead < 1.0 && side < 0.32; }
    q.gate += ((block ? 0 : 1) - q.gate) * Math.min(1, dt * (block ? 2.6 : 0.9));
    want *= q.gate < 0.98 ? sm((q.gate - 0.08) / 0.9) : 1;
    // in the string: it keeps its distance from the one in front of it (while that one is still on the ring)
    if (q.ahead != null && q.ahead >= 0) { const f = this.H[q.ahead]; if (!f.home) { const lim = f.spd + (f.d - q.d - q.gap - 0.05) * 2.2; if (lim < want) want = Math.max(0, lim); } }
    const acc = want > q.spd ? 0.9 : q === bay && this.rq > -1 ? 4 : 1.6;
    q.spd += Math.max(-acc * dt, Math.min(acc * dt, want - q.spd));
    q.d += q.spd * dt;
    route(q.d, q.lane, q.own, o);
    q.u = o.u; q.out = o.out; q.hu = o.hu; q.ho = o.ho; q.turn = o.turn; q.r = o.r;
    // at a walk below this pace, at a trot above it; and its strides at the same beat whatever the lane
    q.walk += ((q.spd < 0.5 ? 1 : 0) - q.walk) * Math.min(1, dt * 2.5);
    q.phi += q.spd * dt / ((q.walk * WALK_M + (1 - q.walk) * STRIDE_M) * q.reach * q.sc);
  },
  // The Return, a frame: each keeps going round until its turn comes, and is then led off (home()).
  leave(L, dt, t) {
    const rt = L.ret * L.retDur;
    for (const q of this.H) if (!q.home) { if (rt < q.leaveAt) this.move(q, dt, t, null); else this.home(L, q, rt); }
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
    v.note(62, 0.5, { vol: 0.15, type: 'sine', to: 40, attack: 0.006 }); noise(v, 0, { d: 0.22, vol: 0.1, lp: 190, attack: 0.004 }); noise(v, 0.01, { d: 0.05, vol: 0.03, bp: 1500, q: 2 });
    noise(v, 0.07, { d: 0.5, vol: 0.02, lp: 900, hp: 300, attack: 0.08 });                // (the dust)
  },
  // it blows through its nose: a soft flutter of breath
  blow(L, calm) { const v = L.voice(); for (let i = 0; i < 7; i++) noise(v, i * 0.045, { d: 0.06, vol: (calm ? 0.012 : 0.026) * (1 - i / 9), bp: 520 + 40 * i, q: 0.8, attack: 0.012 }); },

  // how far along its way home a horse is, r (0..1) through its own part of the Return: it sets off at the pace it had,
  // and comes in at a walk
  homeS(hm, r) { r = clamp01(r); const r2 = r * r, r3 = r2 * r; return Math.min(1, hm.m0 * (r - 2 * r2 + r3) + (3 * r2 - 2 * r3) + hm.m1 * (r3 - r2)); },
  // The look is over: they are led off one after another, into the wall at the right of the picture where they came in;
  // the one that has least far to go first (and the bay first of all if it is up), the rest going round until their turn.
  back(L) {
    const ex = U0 + A + 0.2, cost = q => (q === this.bay && q.st.rear > 0.02 ? -9 : 0) + Math.hypot(q.u - ex, q.out) + 0.5 * (1 - (q.hu * (ex - q.u) - q.ho * q.out) / Math.max(0.1, Math.hypot(ex - q.u, q.out)));
    this.H.slice().sort((a, b) => cost(a) - cost(b)).forEach((q, i) => { q.leaveAt = 0.32 * i; q.home = null; });
    this.rearBack = this.bay.st.rear; this.slots = [0, 0, 0, 0, 0];
    L.retDur = 4.2;
  },
  // its turn: a curve from where it is, the way it is going, to the nearest free place along the wall at the right
  home(L, q, rt) {
    let k = 0, best = 1e9;
    for (let i = 0; i < 5; i++) { const d = this.slots[i] ? 1e9 : Math.abs(U0 + A - 0.12 + 0.15 * i - (q.u + q.hu * 0.4)); if (d < best) { best = d; k = i; } }
    this.slots[k] = 1;
    const u1 = U0 + A - 0.12 + 0.15 * k, o1 = -0.45, len = Math.hypot(u1 - q.u, o1 - q.out) * 1.15 + 0.25, kk = len * 0.9, T = Math.max(0.6, L.retDur - rt);
    q.home = { u0: q.u, o0: q.out, u1, o1, mu0: q.hu * kk, mo0: q.ho * kk, mu1: 0, mo1: -kk * 0.8, len, t0: rt, s: 0,
      m0: Math.min(1.8, Math.max(0.15, q.spd * T / Math.max(0.3, len))), m1: Math.min(0.9, 0.36 * T / Math.max(0.3, len)) };
  },
  end(L) { for (const q of this.H) { q.home = null; q.leaveAt = 0; } this.M.begin(L.k.G.camera); this.M.end(); this.reset(L); },
});
