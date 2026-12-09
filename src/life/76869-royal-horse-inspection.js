// 'Aliquli Jabbadar, Royal Horse Inspection (Iran, probably Isfahan, Safavid, late 17th century), Gallery 143. The word:
// gather.
//
// Opaque watercolour and gold on paper, the painting 23 by 17 cm in its page of gold vine on blue. The museum says it shows
// the royal stables in Isfahan. Above, on a platform under looped curtains, the shah sits by the right-hand column with a
// gold halo, five courtiers kneel and attendants bring fruit; they pay no attention to what is below. Below, in the yard,
// is a roundup: the horses, every one with the trident-like royal brand on its flank, "move in a spiral that coils
// counterclockwise from the upper right", grooms with ropes are getting them in hand, a brawl breaks out at the lower
// left, and just right of the middle a man in a gold fur-lined jacket writes on a list: perhaps, the museum says, the
// supervisor of the royal stud, whose work was to inspect the stables and keep the count of the horses. It is painted
// as if seen that morning, every horse its own: dapple greys, a cream with grey patches, red bays, a dark one, duns, a
// pied one. What the picture is about is a herd wheeling round and being brought together to be counted. So the word is
// the thing the yard is doing: gather.
//
// Look at it and the herd comes out of the wall at the right of the picture, at a gallop, one after another, and runs
// his spiral on the floor: left along the wall under the picture, round towards you, back across in front, counter-
// clockwise as he painted it, and round again, tighter, each lap shorter and slower: the gallop on the long sides, a
// shorter, slower stride round the ends (no horse comes round faster than it could), and then the canter, the trot and
// the walk. Each leaves the last lap on its near side, already heading right, and walks on into its place, so they stand
// close together in a knot in front of the picture, all heads to the right, overlapping, as his herd stands in the lower
// right of the page. That is the moment: the coil closes and the herd stands still, between eight and nine seconds in
// (a little over nine with Reduce motion). As each pulls up it brings its dust with it, and it blows
// through its nose; the bay shakes itself from its ears to its tail, as a horse does after a run; a little of his pale
// earth settles where they stand. While you keep looking they stand as a herd stands: heads go down nearly to the floor (the muzzle 10 cm off it) and
// up again, a head comes round to the near side (towards the wall, never round to you), a tail swishes, a hind foot is
// rested. Bring the toy close and the nearest lift their heads and stand. When you stop, they walk off one after
// another, the right-hand one first, and go back into the wall at the right of the picture, and the earth goes with them.
//
// The horses (src/life/safavidhorse.js) are painted as he painted them, not modelled: fine-boned, long in the leg, deep in
// the chest, with high arched necks, small heads, short dark manes and long dark tails; his opaque colour, a smoke of
// darker colour worked along the back, the croup, the belly and down the legs, small pale dapples on the greys, the
// little trident on the quarter, and a fine dark line round every form. Each horse is a skeleton with one card of that
// painting on each bone, turned about the bone to face the eye and as wide as that part is from there (the breast, the
// quarters and the face drawn as he drew horses coming at you and going away), so it holds from every camera and is
// never a cut-out seen edge-on. The feet are set down by the stride (the canter's three beats and its moment in the air,
// the trot's two, the walk's four) and held where they are put down. His coats were measured on the screen against his
// page and their colours set so they come out as warm and as quiet as his are (the game's grade makes reds orange and
// darks black). Two draw calls: the herd with its shadows and dust, and the settled earth. Nothing is solid: the toy
// drives through. The build is made a slice at a time (the kit's L.slices), the frame's work allocates nothing, and no
// light is added. Nothing stands higher than half a metre (an ear at the gallop: 0.51 m); the herd comes out of the wall
// beside the frame and runs along under it half a metre out (nothing is nearer than 0.36 m to the wall within the canvas's
// width, and that only where it comes out), so the guard has nothing to cut from any camera (checked from
// the kit's nine and from the game's Low and Inside cameras, 1.3 to 2.3 m out and 0.9 m to each side).
//
// The sounds, all from the horses: their hooves on packed earth, a beat at a time, duller at a walk; and their breath
// blown through the nose as they pull up. No music: nothing in the yard plays, and no tune is added to say where the
// picture is from. With "Reduce motion and flashing" on (read as it runs), they come round at a canter, at most 0.7 of the
// pace, never faster round the ends than the gallop is, half the dust is thrown, the bay does not shake, the tails hardly swish,
// and every sound is softer; nothing here flashes at any setting. The line on screen: "The herd gathers."
//
// What gets out: the dapple grey, the first of the herd (src/escape/safavidgrey.js); while it is out the herd comes round
// without it.
//
// What it does not do: no person comes out or moves. The shah (a real ruler, under a halo), his courtiers and servants
// stay on their platform; the grooms with their ropes, the men brawling and the man thrown down among the hooves stay in
// the picture, because the rope on a horse, the fight and the fall are the parts of it that are not ours to act; so no
// rope, halter, whip or rider is built, no horse is caught, falls, rolls, rears at anyone or is frightened, and the herd
// gathers itself.
import * as THREE from 'three';
import { lifeFor, ease, clamp01, lerp } from '../paintlife.js';
import { noise } from './stagecraft.js';
import { cards, horse, atlasJob, HH, strideM } from './safavidhorse.js';

const sm = x => { x = clamp01(x); return x * x * (3 - 2 * x); }, hump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)));
const CU = -0.12, CO = 1.18, A0 = 0.55, R0 = 0.54, A1 = 0.12, R1 = 0.3, LAPS = 1.5;      // the coil, counterclockwise from above: its middle, the half-length of its long sides and the radius of its ends at the start and after LAPS laps
const OMEGA = 2.3, BRAKE = 2.4;      // a horse comes round no faster than this (radians a second: it slows for the tighter ends), and slows for a turn ahead this hard (m/s/s)
const VMAX = 1.95, DEC = 0.46, ACC = 2.2;      // a gallop (m/s); how hard they come down from it (m/s/s, the square root of what is left); how fast they get going
const NS = 260;      // points along a horse's way
const GU0 = -0.3, GW = 3.5, GO0 = 1.12, GD = 2.6, TW = 224, TH = 168;      // the beaten ground: where its sheet lies and its texture's size

const HERD = [      // The herd, in his coats: the dapple grey (the one that gets out), the white with grey patches, the red bay, the dark one, the dun, the pied, the blue-grey and the brown. t0: when it comes out; lane: metres outside the coil's line; end: where it stands at the last (u, out, heading: radians from facing right, positive towards you); sc: its size.
  { coat: 0, t0: 0.50, lane: 0.0, end: [0.45, 1.32, -0.15], sc: 1.04, ph: 0.0 },
  { coat: 2, t0: 0.68, lane: 0.1, end: [0.18, 1.48, -0.05], sc: 1.0, ph: 0.4 },
  { coat: 1, t0: 0.86, lane: -0.1, end: [0.38, 1.66, 0.08], sc: 0.98, ph: 0.7 },
  { coat: 3, t0: 1.04, lane: 0.05, end: [-0.05, 1.3, 0.1], sc: 1.02, ph: 0.2 },
  { coat: 4, t0: 1.22, lane: 0.15, end: [-0.02, 1.76, -0.08], sc: 0.97, ph: 0.55 },
  { coat: 5, t0: 1.40, lane: -0.05, end: [-0.46, 1.64, 0.0], sc: 1.0, ph: 0.85 },
  { coat: 6, t0: 1.58, lane: 0.09, end: [-0.36, 1.48, 0.15], sc: 0.99, ph: 0.3 },
  { coat: 7, t0: 1.76, lane: -0.02, end: [-0.8, 1.5, 0.05], sc: 1.01, ph: 0.65 },
];

lifeFor(76869, {
  title: /^Royal Horse Inspection/,
  word: 'gather',
  stage: { out: 2.3, half: 1.7, cam: { dist: 3.25, height: 0.92, side: 0.3, fov: 56, lookU: -0.15, lookOut: 1.05, lookH: 0.66 } },
  wake: 2, ret: 3.4,
  linger: { near: 4.5, max: 30 },

  build(L) {
    this.done = false; this.ready = false;
    const job = this.job = L.slices(this.make(L), () => this.finished(L));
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
  },
  live() { return this.done === true && this.ready !== false; },

  *make(L) {
    const P = L.pal, C = (h, k = 0.05) => P.near(h, k);
    this.V = new THREE.Vector3(); this.T = 0; this.awayN = 0; this.told = false;
    yield* atlasJob();
    const coats = [      // the coats (his colours, measured on screen against his page and set to come out as they are there)
      { base: C('#a79d8e'), shade: C('#5f5a52'), light: C('#e8ddcc'), hair: C('#5e554a'), dapple: 0.55, smoke: 1 },
      { base: C('#f6e4cc'), shade: C('#c8b4a0'), light: C('#fff4e4'), patch: C('#b8a898'), hair: C('#9a8c7e'), patchy: 0.7, smoke: 0.8 },
      { base: C('#bd7668'), shade: C('#8f5448'), light: C('#d8b098'), hair: C('#4a3a30'), smoke: 1 },
      { base: C('#604c42'), shade: C('#3c2f29'), light: C('#8e8478'), hair: C('#3e3128'), smoke: 1 },
      { base: C('#d2b08e'), shade: C('#a8866a'), light: C('#ece2d2'), hair: C('#6a5644'), dapple: 0.4, smoke: 1 },
      { base: C('#f2e4d2'), shade: C('#b0a090'), light: C('#fff6ea'), patch: C('#5b4d40'), hair: C('#5b4d40'), patchy: 1, smoke: 0.35 },
      { base: C('#a2998d'), shade: C('#5d5850'), light: C('#ddd3c3'), hair: C('#544c42'), dapple: 0.45, smoke: 1 },
      { base: C('#af8f72'), shade: C('#866a50'), light: C('#cbb69e'), hair: C('#4a3a2e'), smoke: 1 },
      { base: C('#85745f'), shade: C('#85745f'), light: C('#85745f'), smoke: 0 },      // 8: the shadows
      { base: C('#cbb8a6'), shade: C('#cbb8a6'), light: C('#cbb8a6'), smoke: 0 },      // 9: the dust
    ];
    const M = this.M = cards(260, { coats, ink: C('#4a3626', 0), bright: 0.66, low: 0.8, grey: 0.08, tint: '#f6f2ea' });
    M.U.uFloor.value = L.y;
    yield;
    this.H = HERD.map((q, i) => ({ ...q, i, h: horse(q.coat, 8), pu: new Float32Array(NS), po: new Float32Array(NS), ps: new Float32Array(NS), cap: new Float32Array(NS), st: { x: 0, y: L.y, z: 0, yaw: 0, phi: 0, g: 2, go: 1, sc: q.sc, al: 1, shadow: 1, tail: 0.6, carry: 0, look: 0, ear: 1, lean: 0 } }));      // each horse's way: out of the wall at the right of the picture, round the coil, and in to where it stands
    for (const q of this.H) { this.way(q); yield; }
    const tex = yield* this.groundTex();      // the ground the hooves beat: his yard's pale earth, where they have gone, and thickest where they stand
    const gm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false });
    const v3 = c => new THREE.Vector3(c.r, c.g, c.b);
    this.GU = { uTrack: { value: tex }, uProg: { value: 0 }, uFade: { value: 0 }, uA: { value: v3(C('#c6ad96')) }, uB: { value: v3(C('#bda48a')) }, uDk: { value: v3(C('#aa957b')) }, uBr: { value: 0.5 }, uOp: { value: 0.4 } };
    gm.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, this.GU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vG = uv;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D uTrack; uniform float uProg, uFade, uBr, uOp; uniform vec3 uA, uB, uDk; varying vec2 vG;
float gh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gh(i), gh(i + vec2(1.0, 0.0)), f.x), mix(gh(i + vec2(0.0, 1.0)), gh(i + vec2(1.0, 1.0)), f.x), f.y); }`)
        .replace('#include <map_fragment>', `
  vec2 gq = vec2((vG.x - 0.5) * ${GW.toFixed(2)}, (0.5 - vG.y) * ${GD.toFixed(2)});
  vec4 tr = texture2D(uTrack, vec2(vG.x, 1.0 - vG.y));
  float n1 = gn(gq * 3.1 + 2.0), n2 = gn(gq * 9.0 + 7.0), n3 = gn(gq * vec2(23.0, 31.0));
  float laid = smoothstep(tr.g - 0.01, tr.g + 0.06, uProg);
  float cov = smoothstep(0.12, 0.85, tr.r * (0.55 + 0.9 * n1) + (n2 - 0.5) * 0.3) * laid * (1.0 - uFade);
  vec3 gc = mix(uA, uB, clamp(n1 * 1.2 - 0.1 + (n3 - 0.5) * 0.3, 0.0, 1.0));
  gc = mix(gc, uDk, 0.35 * smoothstep(0.55, 0.85, gn(gq * 1.7 + 11.0)));
  diffuseColor = vec4(gc * uBr, cov * uOp * (0.85 + 0.15 * n3));`);
    };
    gm.customProgramCacheKey = () => 'jabbadar-ground';
    this.ground = L.decal({ w: GW, d: GD, u: GU0, out: GO0, material: gm }); this.ground.renderOrder = 5;
    L.add(M.mesh);
    this.dust = Array.from({ length: 48 }, () => ({ x: 0, z: 0, t0: -9, s: 1, k: 1 })); this.dustN = 0;
    this.reset(L);
  },

  way(q) {      // A horse's way, NS points with how far along it each is: out of the wall at the right of the picture, curving round to run left under it; the coil, counterclockwise, tightening; and in along a gentle curve to where it will stand (the coil left on its near side, already heading right, at the place from which the turn in is least)
    const pts = [], lane = q.lane, entry = [0.72 + 0.06 * (q.i % 3), -0.32], top = [CU, CO - (R0 + lane)];
    const herm = (a, ta, b, tb, n, skipFirst) => { for (let j = skipFirst ? 1 : 0; j <= n; j++) { const s = j / n, s2 = s * s, s3 = s2 * s, h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2; pts.push([h00 * a[0] + h10 * ta[0] + h01 * b[0] + h11 * tb[0], h00 * a[1] + h10 * ta[1] + h01 * b[1] + h11 * tb[1]]); } };
    const d0 = Math.hypot(top[0] - entry[0], top[1] - entry[1]);
    herm(entry, [-0.35 * d0, 1.0 * d0], top, [-1.1 * d0, 0], 24, false);
    const coil = (ph, o) => {      // a point of the coil ph laps round from the middle of its far side: [u, out, hu, ho]; long straight sides and round ends, shrinking as it goes
      const k = clamp01(ph / LAPS), A = lerp(A0, A1, k), R = lerp(R0, R1, k) + lane, Lp = 4 * A + 2 * Math.PI * R, d = (ph - Math.floor(ph)) * Lp;
      let x, y, hx, hy;
      if (d < A) { x = -d; y = -R; hx = -1; hy = 0; }
      else if (d < A + Math.PI * R) { const a = (d - A) / R; x = -A - R * Math.sin(a); y = -R * Math.cos(a); hx = -Math.cos(a); hy = Math.sin(a); }
      else if (d < 3 * A + Math.PI * R) { x = -A + (d - A - Math.PI * R); y = R; hx = 1; hy = 0; }
      else if (d < 3 * A + 2 * Math.PI * R) { const a = (d - 3 * A - Math.PI * R) / R; x = A + R * Math.sin(a); y = R * Math.cos(a); hx = Math.cos(a); hy = -Math.sin(a); }
      else { x = A - (d - 3 * A - 2 * Math.PI * R); y = -R; hx = -1; hy = 0; }
      o[0] = CU + x; o[1] = CO + y; o[2] = hx; o[3] = hy; return o;
    };
    const e = q.end, he = [Math.cos(e[2]), Math.sin(e[2])], c = [0, 0, 0, 0], ang = (ax, ay, bx, by) => Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by));
    let phEnd = 1.3, best = 1e9;
    for (let ph = 1.0; ph <= 1.8; ph += 0.005) {
      coil(ph, c); const dx = e[0] - c[0], dy = e[1] - c[1], dl = Math.hypot(dx, dy); if (dl < 0.3 || dl > 1.1) continue;
      const cost = ang(c[2], c[3], dx, dy) + ang(dx, dy, he[0], he[1]) + 0.3 * Math.abs(dl - 0.6); if (cost < best) { best = cost; phEnd = ph; }
    }
    const n2 = 170; for (let j = 1; j <= n2; j++) { coil(phEnd * j / n2, c); pts.push([c[0], c[1]]); }
    coil(phEnd, c); const b = [c[0], c[1]], tl = Math.hypot(e[0] - b[0], e[1] - b[1]) * 1.1;
    herm(b, [c[2] * tl, c[3] * tl], [e[0], e[1]], [he[0] * tl, he[1] * tl], 40, true);
    let len = 0; const raw = [0]; for (let j = 1; j < pts.length; j++) { len += Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]); raw.push(len); }
    for (let j = 0; j < NS; j++) {      // (resampled evenly by length)
      const d = len * j / (NS - 1); let a = 0; while (a < raw.length - 2 && raw[a + 1] < d) a++;
      const f = clamp01((d - raw[a]) / Math.max(1e-6, raw[a + 1] - raw[a])); q.pu[j] = lerp(pts[a][0], pts[a + 1][0], f); q.po[j] = lerp(pts[a][1], pts[a + 1][1], f); q.ps[j] = d;
    }
    q.len = len; q.turnIn = best;
    const ds = len / (NS - 1), hd = j => Math.atan2(q.po[Math.min(NS - 1, j + 1)] - q.po[Math.max(0, j - 1)], q.pu[Math.min(NS - 1, j + 1)] - q.pu[Math.max(0, j - 1)]);
    for (let j = 0; j < NS; j++) { const a = hd(Math.max(0, j - 2)), b2 = hd(Math.min(NS - 1, j + 2)), da = Math.abs(Math.atan2(Math.sin(b2 - a), Math.cos(b2 - a))), k = da / Math.max(1e-4, ds * (Math.min(NS - 1, j + 2) - Math.max(0, j - 2))); q.cap[j] = Math.min(VMAX, OMEGA / Math.max(1e-4, k)); }      // how fast it may go here, for the turn it is in
    for (let j = NS - 2; j >= 0; j--) q.cap[j] = Math.min(q.cap[j], Math.sqrt(q.cap[j + 1] * q.cap[j + 1] + 2 * BRAKE * ds));      // and for the turn ahead of it
  },
  at(q, d, o) {      // where along its way d metres takes it: o.u, o.out, o.hu, o.ho (its heading)
    const f = clamp01(d / q.len) * (NS - 1), j = Math.min(NS - 2, Math.floor(f)), k = f - j;
    o.u = lerp(q.pu[j], q.pu[j + 1], k); o.out = lerp(q.po[j], q.po[j + 1], k);
    const j0 = Math.max(0, j - 1), j1 = Math.min(NS - 1, j + 2), du = q.pu[j1] - q.pu[j0], dout = q.po[j1] - q.po[j0], l = Math.hypot(du, dout) || 1; o.hu = du / l; o.ho = dout / l;
    return o;
  },
  *groundTex() {      // the beaten ground: R where the hooves go (soft, ragged), G how far round the coil it is beaten (so it appears behind them)
    const cov = new Float32Array(TW * TH), prog = new Float32Array(TW * TH).fill(1), r = 0.13, o = {};
    for (const q of this.H) for (let j = Math.floor(NS * 0.8); j < NS; j++) {
      const u = q.pu[j], out = q.po[j], pr = j / (NS - 1), w = 1 + 1.2 * sm((j - NS * 0.8) / (NS * 0.2)), x0 = (u - GU0) / GW + 0.5, y0 = (out - GO0) / GD + 0.5;
      const rx = r * w / GW * TW, ry = r * w / GD * TH, cx = x0 * TW, cy = y0 * TH;
      for (let y = Math.max(0, Math.floor(cy - ry)); y <= Math.min(TH - 1, Math.ceil(cy + ry)); y++) for (let x = Math.max(0, Math.floor(cx - rx)); x <= Math.min(TW - 1, Math.ceil(cx + rx)); x++) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry); if (d >= 1) continue;
        const i = y * TW + x, c = (1 - d * d) * (1 - d * d); if (c > cov[i]) cov[i] = c; if (c > 0.15 && pr < prog[i]) prog[i] = pr;
      }
      if (j % 13 === 0) yield;
    }
    const data = new Uint8Array(TW * TH * 4);
    for (let i = 0; i < TW * TH; i++) { data[i * 4] = Math.round(Math.min(1, cov[i] * 1.1) * 255); data[i * 4 + 1] = Math.round(prog[i] * 255); data[i * 4 + 3] = 255; }
    const t = new THREE.DataTexture(data, TW, TH, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
    return t;
  },

  reset() {
    if (!this.H) return;
    this.T = 0; this.told = false; this.shook = false;
    for (const q of this.H) { q.d = 0; q.v = 0; q.phi = q.ph; q.beat = -1; q.home = null; q.leaveAt = 0; q.stopAt = -1; q.u = 0; q.out = -1; q.hu = 0; q.ho = 1; q.yaw = null; q.look = 0; q.nod = 0; q.g = 2; q.turnK = 0; q.alert = 0; q.sq = 0; q.go2 = 0; }
    for (const p of this.dust) p.t0 = -9;
  },
  start(L, resumed) {
    if (this.done === false && L.quiet) this.finish();
    if (!resumed) this.reset(L);
  },

  update(L, dt) {
    if (this.done === false && L.quiet) this.finish();
    if (!this.live()) return;
    const M = this.M, G = L.k.G, cam = G.camera, calm = L.calm, back = L.phase === 'return' || L.phase === 'after';
    if (!back) this.T += dt;
    const t = this.T, away = this.awayN > 0; if (away) this.awayN--;
    M.begin(cam);
    const o = this.o || (this.o = {}), vh = G.vehicle, toyOn = !L.quiet && G.state === 'play' && vh && vh.group.visible && Math.abs(vh.pos.y - L.y) < 0.5, tdx = toyOn ? vh.pos.x - L.cx : 0, tdz = toyOn ? vh.pos.z - L.cz : 0, tu = tdx * L.tx + tdz * L.tz, tout = tdx * L.nx + tdz * L.nz;      // (the toy in the stage's terms, worked out here: nothing made a frame)
    let prog = 0, clops = 0;
    for (const q of this.H) {
      if (q.i === 0 && away) continue;
      const st = q.st;
      if (back && !q.home && L.ret * L.retDur >= q.leaveAt) this.home(L, q, L.ret * L.retDur);
      const pu = q.hu, po = q.ho;
      if (!q.home) {      // its pace: off as it comes out, at a gallop round the coil, and down through the canter, the trot and the walk to a stand
        const left = q.len - q.d, cap = q.cap[Math.min(NS - 1, Math.round(q.d / q.len * (NS - 1)))], want = t < q.t0 ? 0 : Math.min(VMAX * (calm ? 0.7 : 1) * (1 + 0.03 * Math.sin(t * 0.9 + q.ph * 7)), cap, Math.sqrt(2 * DEC * Math.max(0, left)) * (calm ? 0.85 : 1));
        q.v += Math.max(-3 * dt, Math.min(ACC * dt, want - q.v));
        q.d = Math.min(q.len, q.d + q.v * dt);
        if (q.d >= q.len - 0.012 && q.stopAt < 0) { q.stopAt = t; q.d = q.len; q.v = 0; this.puff(q, t, calm, 0); this.puff(q, t, calm, 2); }      // pulled up: the dust it brings with it
        this.at(q, q.d, o); q.u = o.u; q.out = o.out; q.hu = o.hu; q.ho = o.ho;
      } else {      // going home
        const hm = q.home, r = clamp01((L.ret * L.retDur - hm.t0) / Math.max(0.1, L.retDur - hm.t0)), s = this.homeS(hm, r), s2 = s * s, s3 = s2 * s;
        const h00 = 2 * s3 - 3 * s2 + 1, h10 = s3 - 2 * s2 + s, h01 = -2 * s3 + 3 * s2, h11 = s3 - s2, g00 = 6 * s2 - 6 * s, g10 = 3 * s2 - 4 * s + 1, g01 = -6 * s2 + 6 * s, g11 = 3 * s2 - 2 * s;
        q.u = h00 * hm.u0 + h10 * hm.mu0 + h01 * hm.u1 + h11 * hm.mu1; q.out = h00 * hm.o0 + h10 * hm.mo0 + h01 * hm.o1 + h11 * hm.mo1;
        const hu = g00 * hm.u0 + g10 * hm.mu0 + g01 * hm.u1 + g11 * hm.mu1, ho = g00 * hm.o0 + g10 * hm.mo0 + g01 * hm.o1 + g11 * hm.mo1, hl = Math.hypot(hu, ho); if (hl > 1e-4) { q.hu = hu / hl; q.ho = ho / hl; }
        const ds = Math.max(0, s - hm.s); hm.s = s; if (dt > 0) q.v = ds * hm.len / dt;
      }
      if (dt > 0) { const lr = -(pu * q.ho - po * q.hu) / dt; q.turnK += (Math.max(-0.12, Math.min(0.12, 0.05 * lr * q.v)) - q.turnK) * Math.min(1, dt * 5); }      // it leans into a turn
      prog = Math.max(prog, q.d / q.len);
      const g = clamp01((q.v - 0.28) / 0.38) + clamp01((q.v - 0.9) / 0.4);      // its gait, from its pace; its legs go round by the length of its stride
      q.g += (g - q.g) * Math.min(1, dt * 6);
      const stride = strideM(q.g, q.sc) * (1 + 0.22 * clamp01((q.v - 1.2) / 0.6));
      q.phi += q.v * dt / stride;
      const yaw = L.yawOf(q.hu, q.ho); if (q.yaw == null) q.yaw = yaw; else { let dy = yaw - q.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)) * Math.min(1, dt * 9); const mx = 2.3 * dt; q.yaw += dy < -mx ? -mx : dy > mx ? mx : dy; }      // (and never faster than 2.3 radians a second: no whip round)
      const still = 1 - clamp01(q.v / 0.12), ts = q.stopAt >= 0 ? t - q.stopAt : -1, sid = 1;      // standing: it blows, puts its head down, looks about (away from you, to the side it was given), swishes its tail; (its head goes round only to its near side, towards the wall: never round to you)
      let nod = 0, look = 0, toss = 0, lean = 0, carry = 0, swish = 0, rest = 0;
      if (ts >= 0 && !back) {
        carry = 0.12 * hump(ts, 0, 2.2);      // its head up as it pulls up, blowing
        const cyc = (ts + q.ph * 6) % 9;
        nod = 1.35 * sm(hump(cyc, 3.4, 8.2) * 1.8) * sm((ts - 1.5) / 1.2);      // and then down nearly to the floor
        look = 0.32 * sid * sm(hump((ts + q.ph * 4) % 11, 0.8, 4.0) * 1.6);
        rest = q.i % 3 === 1 ? sm(hump((ts + q.ph * 5) % 13, 4, 11) * 2) : 0;      // a hind foot rested
        if (!L.quiet && q.i % 2 === 0 && ts - dt < 0.35 && ts >= 0.35) this.blow(L, calm, q.i);
        swish = (calm ? 0.06 : 0.16) * Math.sin(ts * 3.1 + q.ph * 5) * hump((ts + q.ph * 3) % 6, 0, 1.6);
        if (q.coat === 2 && !calm) { const k = ts - 1.0; if (k > 0 && k < 1.3) { const e = Math.sin(Math.PI * k / 1.3); lean = 0.11 * Math.sin(k * 38) * e; look = 0.4 * sid * e * (0.5 + 0.5 * Math.sin(k * 38 + 1)); toss = 0.4 * e * Math.sin(k * 38 + 0.5); } }      // the bay shakes itself, as a horse does after a run
      }
      const near = toyOn && q.stopAt >= 0 ? 1 - sm((Math.hypot(tu - q.u, tout - q.out) - 0.45) / 0.6) : 0;      // the toy close: its head comes up, its ears go to it
      q.alert += (near - q.alert) * Math.min(1, dt * 3); nod *= 1 - q.alert; carry += 0.16 * q.alert; rest *= 1 - q.alert;
      q.nod += (nod - q.nod) * Math.min(1, dt * 2.5); q.look += (look - q.look) * Math.min(1, dt * 4);
      L.floor(q.u, q.out, this.V);
      const al = sm((q.out + 0.05) / 0.3); if (al < 0.004) { q.beat = -1; continue; }
      st.x = this.V.x; st.z = this.V.z; st.y = L.y; st.yaw = q.yaw; st.phi = q.phi; st.g = q.g; q.sq += (still - q.sq) * Math.min(1, dt * 5); q.go2 += (clamp01(q.v / 0.2) - q.go2) * Math.min(1, dt * 5); st.go = q.go2; st.square = q.sq;      // (eased: the feet settle under it, and lift again, over a few frames)
      st.nod = q.nod; st.look = q.look; st.toss = toss; st.lean = lean + q.turnK; st.carry = carry; st.swish = swish; st.al = al; st.shadow = sm((q.out - 0.05) / 0.3);
      st.tail = 0.15 + 0.6 * clamp01((q.v - 0.3) / 1.2); st.ear = 1; st.rest = rest;
      q.h.pose(M, st);
      const nb = q.g > 1.5 ? 3 : q.g > 0.5 ? 2 : 4, beat = Math.floor(q.phi * nb);      // hooves on his packed earth, a beat at a time; and a little of it thrown up behind a horse at the gallop
      if (beat !== q.beat && q.beat !== -1 && st.go > 0.3 && al > 0.5) {
        if (!L.quiet && clops < 3) { clops++; this.clop(L, q.g, calm); }
        if (q.g > 1.2 && beat % nb === 0) this.puff(q, t, calm);
      }
      q.beat = beat;
    }
    const dc = M.parts.dust;      // the dust thrown up: pale and low, spreading and settling
    for (const p of this.dust) {
      const k = (t - p.t0) / 1.6; if (k < 0 || k >= 1 || back) continue;
      const sz = p.s * (0.5 + 1.1 * ease.out(k)), y = L.y + 0.03 + 0.08 * ease.out(k) * p.s;
      M.put(dc.uv, p.x, y, p.z, (dc.x1 - dc.x0) * HH * sz, 0, 0, 0, dc.hw * 2 * HH * sz * 0.55, 1, 0, 0, 1, 9, p.k * 0.5 * (1 - k) * (1 - k) * sm(k * 10), -0.02);
    }
    this.GU.uProg.value = Math.max(this.GU.uProg.value * (back ? 1 : 0), prog);
    this.GU.uFade.value = back ? sm((L.ret - 0.45) / 0.55) : 0;
    // (no caption over the show: it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    M.end();
    L.voice().place();
  },
  puff(q, t, calm, foot = 1) {
    if (calm && (this.dustN & 1)) { this.dustN++; return; }
    const p = this.dust[this.dustN++ % this.dust.length], f = q.h.feet[foot];
    p.x = f.x; p.z = f.z; p.t0 = t; p.s = 0.8 + 0.4 * ((this.dustN * 37) % 10) / 10; p.k = calm ? 0.5 : 1;
  },
  clop(L, g, calm) {      // a hoof on packed earth: dull, the gallop's louder
    const v = L.voice(), k = (calm ? 0.5 : 1) * (g > 1.5 ? 1 : g > 0.5 ? 0.75 : 0.5), j = L.rand();
    noise(v, 0, { d: 0.07, vol: 0.03 * k, lp: 240 + 90 * j, attack: 0.004 });
    noise(v, 0.003, { d: 0.025, vol: 0.006 * k, bp: 900 + 300 * j, q: 1.5, attack: 0.002 });
  },
  blow(L, calm, i) { const v = L.voice(); for (let k = 0; k < 7; k++) noise(v, k * 0.05, { d: 0.07, vol: (calm ? 0.01 : 0.02) * (1 - k / 9), bp: 480 + 30 * k + 40 * (i % 3), q: 0.8, attack: 0.014 }); },      // it blows through its nose: a soft flutter of breath
  homeS(hm, r) { r = clamp01(r); const r2 = r * r, r3 = r2 * r; return Math.min(1, hm.m0 * (r - 2 * r2 + r3) + (3 * r2 - 2 * r3) + hm.m1 * (r3 - r2)); },
  back(L) {
    this.H.slice().sort((a, b) => b.u - a.u).forEach((q, i) => { q.leaveAt = 0.22 * i; q.home = null; });
    L.retDur = 3.4;
  },
  home(L, q, rt) {      // its turn to go: a curve from where it stands, the way it faces, into the wall at the right of the picture
    const u1 = 0.7 + 0.05 * (q.i % 3), o1 = -0.36, len = Math.hypot(u1 - q.u, o1 - q.out) * 1.2 + 0.2, kk = len * 0.9, T = Math.max(0.6, L.retDur - rt);
    q.home = { u0: q.u, o0: q.out, u1, o1, mu0: q.hu * kk, mo0: q.ho * kk, mu1: 0, mo1: -kk * 0.8, len, t0: rt, s: 0, m0: Math.min(1.6, Math.max(0.15, q.v * T / Math.max(0.3, len))), m1: Math.min(0.9, 0.5 * T / Math.max(0.3, len)) };
  },
  end(L) { if (!this.H) return; for (const q of this.H) { q.home = null; q.leaveAt = 0; } this.M.begin(L.k.G.camera); this.M.end(); this.GU.uProg.value = 0; this.reset(L); },
});
