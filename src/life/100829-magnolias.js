// Martin Johnson Heade, Magnolias on Light Blue Velvet Cloth (1885-95), Gallery 262. The word: open.
//
// Four magnolias laid on a fold of blue-green velvet against his warm dark, with their glossy leaves (two turned to
// show their rusty backs) and a cut twig. Look along them and they are one flower at three moments: at the bottom, a
// bud, still green, the white just showing at its tip; at the left, two half open; in the middle, one wide open, its
// pale green cone standing in the cup of its inner tepals. He painted them in Saint Augustine, where they grow, in a
// light the museum calls so sharp it has the intensity of a dream. What his row of flowers is about is the thing a
// magnolia does: it opens. Open is the word, and it is what you would say in a Florida parlour on a June morning: the
// magnolia has opened.
//
// Look at it and his dark comes down over the wall and the floor under the picture (the pictures and their labels keep
// their light), and in it, at the foot of the wall, is his velvet over a low ledge, spilling down onto the boards in
// folds on the left as it spills off his table, with the wide-open flower lying on it in its leaves and, in front of it,
// the bud on its stalk: two of his four, about four times the size he painted them, so that each reads from the look. His light comes on from the left
// and finds them. Then the bud stirs. It swells a little; its green outer tepals loosen and slivers of white show
// between them (the next whorl loosens with them, so there is cream in every gap, never a hole), and it waits. Then the outer three swing open and back, all but together, heavy, a little past and
// settling; the flower lifts, turned on its side as he lays them; the next three follow, then the inner three, which stay cupped round the cone; and
// the cone stands up in the middle with its cream ring of stamens, as it does in his big flower. Two open magnolias now
// lie on the velvet side by side. His light comes up on them a little, and for as long as you look they breathe, as a
// warm flower does. When you stop, the new one closes again into its bud (a magnolia closes at night), his light goes,
// and only then do the velvet and the flowers go into his dark, and the dark lifts.
//
// How it is made: two draw calls. Everything on the ledge is one mesh with one shader (src/life/magnolia.js, shared with
// the escapee): his velvet is a cloth laid over a box and let fall where it overhangs, in folds that deepen as it falls,
// painted with the nap catching his light in pale silvery blue on every fold that turns to it and at every glancing edge,
// crushed here and there; the flowers are nine tepals each, shaped on the GPU from how open each whorl is, so the opening
// costs the CPU nothing but a few numbers a frame; the leaves are glossy green or brown felt by which face you see; the
// twig is grey-brown with a pale cut end. His light, from the upper left, is in the paint, not the room's lamps (no light
// is added or taken away). The other call is his dark, one soft mesh on the wall, the skirting and the floor. The build
// is sliced (the kit's L.slices), the cloth a strip at a time.
//
// Where it stands: the ledge is 1.3 m long, 0.6 m out from the wall and 0.27 m high (the flowers on it at the toy's eye),
// its cloth running out over the boards about 0.45 m on the left; nothing stands higher than about 0.7 m, under a picture
// whose canvas begins at 1.43 m, so from no camera does any of it come near the canvas. Eastman Johnson's
// Husking Bee across the room (its hens and husks on the west wall's floor) never meets it. Nothing is solid: the toy
// drives through it.
//
// The sounds are its own and there is no music: the dark gathering, a faint waxy creak as the bud stirs, the soft rush
// of each whorl opening, a breath when it is open. With "Reduce motion and flashing" on (read as it runs) the bud opens
// more slowly, nothing swings past and back, the breathing is smaller and every sound softer.
// The line on screen: "The magnolia opens."
//
// What gets out: the wide-open flower (src/escape/magnolia.js), on its two leaves, sliding over the boards of the rooms
// near by. While it is out, the bud opens alone on the velvet.
//
// What it does not do: nothing is picked, cut, crushed or dropped, and the flowers never leave the velvet in the show,
// because the picture is a still life of a flower opening and nothing in it is about to fall or be taken.

import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp } from '../paintlife.js';
import { LOWMEM } from '../budget.js';
import { score } from './stagecraft.js';
import { surf, merge, pose, bloom, leaf, rod, disc, material, aim, NOISE, K_CLOTH, K_TWIG } from './magnolia.js';

const PI = Math.PI;
const sm = (x, a, b) => ease.smooth(ramp(x, a, b));

// ---------------------------------------------------------------- where everything is
// The still life's own metres: x along the wall (to the viewer's right) from the picture's middle, y up from the floor,
// z out from the picture's plane into the room.
const H = 0.27, X0 = -0.6, X1 = 0.68, Z1 = 0.56;            // the ledge under the cloth: its top, its ends, its front
const OUT = { left: 0.78, right: 0.4, front: 0.48 };          // how far the cloth runs beyond the ledge (over its edge and down)
const SUN = new THREE.Vector3(-0.78, 0.54, 0.34).normalize(); // the way to his light: upper left, a little in front
// the open flower (A, the one that gets out) and the bud (B): where the claws are, the axis, a turn about it, the size
const FA = { p: new THREE.Vector3(0.27, H + 0.145, 0.32), ax: new THREE.Vector3(0.16, 0.56, 0.81), spin: 0.5, size: 0.34 };
const FB = { p: new THREE.Vector3(-0.23, H + 0.105, 0.38), ax0: new THREE.Vector3(-0.92, 0.3, 0.3), ax1: new THREE.Vector3(-0.78, 0.5, 0.38), spin: 1.9, size: 0.33 };

// The show, in seconds from the start of the look's show (the kit's Wake is the first two).
const T = {
  dark: [0, 1.0], show: [0.3, 1.1], light: [0.8, 2.1], front: [0.9, 2.7],
  stir: [2.35, 2.95],          // the bud swells
  crack: [2.95, 3.4],          // its tips part: the white shows
  outer: [3.75, 4.95], mid: [4.65, 5.85], inner: [5.55, 6.85],
  lift: [3.75, 6.6],           // and it lifts its face
  bright: [6.5, 7.4],          // his light comes up on it
  breathe: 7.4, say: 7.2,
};

// (the bud's times, at full pace and with motion reduced: worked out once, so update() makes nothing)
const pace = sl => { const at = x => T.stir[0] + (x - T.stir[0]) * sl;
  return { s0: at(T.stir[0]), s1: at(T.stir[1]), c0: at(T.crack[0]), c1: at(T.crack[1]), a0: at(T.outer[0]), a1: at(T.outer[1]), m0: at(T.mid[0]), m1: at(T.mid[1]), i0: at(T.inner[0]), i1: at(T.inner[1]), br: T.breathe * sl }; };
const PACE = { full: pace(1), calm: pace(1.3) };
const swing = (q, calm) => (calm ? ease.inOut(q) : ease.outBack(q));

lifeFor(100829, {
  title: /^Magnolias on Light Blue Velvet Cloth/,
  word: 'open',
  stage: { out: 1.2, half: 1.2, cam: { dist: 2.4, height: 1.05, side: 0.22, fov: 58, lookU: -0.04, lookOut: 0.3, lookH: 0.95, floorOut: 0.85 } },
  wake: 2, ret: 2.0,

  // Built a slice at a time (the kit's L.slices): the cloth a strip at a time, then the flowers, leaves and twig, then the
  // merge, the material and his dark. A look that comes before it is done holds the picture still; the show's time starts
  // when it is.
  build(L) {
    this.done = false; this.ready = false; this.mesh = null; this.soft = null;
    const job = L.slices(this.make(L), () => this.finished(L));
    this.finish = () => job.finish();
  },
  finished(L) {
    this.done = true; this.ready = true;
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && G.camera && L.group) {
      const was = L.group.visible; L.group.visible = true; this.mesh.visible = this.soft.visible = true;      // (all of it, as it is drawn: a compile skips what is hidden)
      const p = G.warm ? G.warm(L.group) : r.compileAsync ? r.compileAsync(L.group, G.camera, G.scene) : null;
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2500); }
      L.group.visible = was;
    }
    this.hideAll();
  },
  live() { return this.done === true && this.ready !== false; },

  *make(L) {
    const P = L.pal, col = (h, a = 0.06) => P.near(h, a), C = (h, a) => { const c = col(h, a); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
    const f3 = x => x.toFixed(4);
    const B = this.B = new THREE.Matrix4().makeBasis(new THREE.Vector3(L.tx, 0, L.tz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(L.nx, 0, L.nz)).setPosition(L.floor(0, 0));
    const wall = this.wall = L.wall, Zb = -wall + 0.004;
    const parts = [];

    // ------------------------------------------------------------ his velvet, over the ledge and down
    // A point of the cloth laid flat (px, pz) goes where it falls: on the ledge's top if it is over it; otherwise over the
    // nearest edge (a soft round), straight down the side, and out over the floor. Folds grow as it falls, deepest on the
    // left where most of it spills.
    const RR = 0.1, ARC = PI / 2 * RR, SLANT = 0.22, SIDE = (H - RR - 0.024) / Math.cos(Math.atan(SLANT));
    const fold = (t, k) => Math.sin(t * (21 - 7 * k) + 1.4 * Math.sin(t * 6.3 + 1)) * 0.62 + Math.sin(t * 41 + 2.2) * 0.14 * (1 - k) + Math.sin(t * 8.1 + 0.4) * 0.34 * k;
    const clothAt = (px, pz, o) => {
      const qx = Math.min(X1, Math.max(X0, px)), qz = Math.min(Z1, Math.max(Zb, pz)), dx = px - qx, dz = pz - qz, e = Math.hypot(dx, dz);
      // the top: a few soft swells, and a little hollow where the flowers lie
      if (e < 1e-6) {
        const ed = Math.min(px - X0, X1 - px, Z1 - pz), k = sm(ed, 0, 0.08);      // (the swells die away at the edge, so the top runs on into the round)
        const sw = 0.006 * Math.sin(px * 7.3 + pz * 3.1) * Math.sin(pz * 5.2 - px * 1.7) + 0.003 * Math.sin(px * 19 + pz * 13);
        o.p.set(px, H + k * (sw - 0.006 * Math.exp(-((px - 0.1) ** 2 / 0.08 + (pz - 0.28) ** 2 / 0.04))), pz);
        return;
      }
      const nx = dx / e, nz = dz / e, left = clamp01(-nx), k = 0.35 + 0.65 * left;
      const t = px * Math.abs(nz) + pz * Math.abs(nx);
      let h, y;
      if (e < ARC) { const a = e / RR; h = RR * Math.sin(a); y = H - RR + RR * Math.cos(a); }
      else if (e < ARC + SIDE) { const s = (e - ARC) / SIDE * (H - RR - 0.024); h = RR + s * SLANT; y = H - RR - s; }      // (the side falls a little outward, as cloth does)
      else { const f = e - ARC - SIDE; h = RR + (H - RR - 0.024) * SLANT + f * (0.72 + 0.28 * Math.sin(t * 4.3 + 1.1) * Math.sin(t * 1.7)); y = 0.022 + 0.008 * Math.exp(-f * 20); }      // (the hem not quite straight; and the cloth stands clear of the lamp's pool on the boards)
      const grow = sm(e, ARC * 0.4, ARC + SIDE * 0.9) * (1 - 0.8 * 2 * Math.abs(nx * nz)), amp = (0.012 + 0.03 * k) * grow, fl = fold(t, k);      // (less at a corner, where the two sides' folds meet)
      h += amp * fl;
      if (e >= ARC + SIDE) { const f = e - ARC - SIDE; y += (0.006 + 0.03 * k) * clamp01(f / 0.12 + 0.3) * (0.5 + 0.5 * fl) * Math.exp(-f * 2.2); }
      o.p.set(qx + nx * h, y, qz + nz * h);
    };
    const XA = X0 - OUT.left, XB = X1 + OUT.right, ZA = Zb, ZB = Z1 + OUT.front, STRIPS = 10, step = LOWMEM ? 0.03 : 0.021;
    const nz = Math.max(8, Math.round((ZB - ZA) / step));
    for (let s = 0; s < STRIPS; s++) {
      const xa = lerp(XA, XB, s / STRIPS), xb = lerp(XA, XB, (s + 1) / STRIPS), nx = Math.max(4, Math.round((xb - xa) / step));
      // (v runs from the front back, so the cloth's top is the front face)
      parts.push(surf(nx, nz, (u, v, o) => clothAt(lerp(xa, xb, u), lerp(ZB, ZA, v), o), K_CLOTH, 0, 0));
      yield;
    }

    // ------------------------------------------------------------ the two flowers: the open one (0) and the bud (1)
    for (const g of bloom(0, FA.size, 0.31)) parts.push(g);
    for (const g of bloom(1, FB.size, 0.77)) parts.push(g);
    yield;

    // ------------------------------------------------------------ their leaves, and the twig they are on
    // [x, z, height of the stalk end above the cloth, yaw (deg: 0 to the right, 90 back to the wall, -90 out to you), pitch
    // (deg, tip up), roll (deg; 180: its brown back up), length, width, fold, arch, twist]
    const LEAVES = [
      [0.1, 0.22, 0.06, 25, 28, 0, 0.44, 0.19, 0.22, 0.05, 0.2],
      [-0.06, 0.24, 0.05, 160, 14, 180, 0.42, 0.18, 0.24, 0.07, -0.25],
      [0.36, 0.2, 0.04, 8, 12, 180, 0.42, 0.18, 0.18, 0.04, -0.3],
      [0.46, 0.28, 0.03, -22, 4, 10, 0.38, 0.16, 0.2, 0.05, 0.2],
      [0.24, 0.36, 0.02, -35, -8, 6, 0.4, 0.17, 0.2, 0.05, 0.25],
      [-0.08, 0.33, 0.025, -150, -4, -8, 0.42, 0.18, 0.24, 0.05, -0.2],
      [-0.14, 0.24, 0.04, 172, -6, 12, 0.42, 0.18, 0.2, 0.06, 0.3],
    ];
    for (const [x, z, hy, yaw, pit, roll, len, wid, fo, ar, tw] of LEAVES) {
      parts.push(leaf(pose(x, H + hy, z, yaw * PI / 180, pit * PI / 180, roll * PI / 180), len * 1.4, wid * 1.4, { fold: fo, arch: ar, twist: tw, nu: LOWMEM ? 4 : 6, nv: LOWMEM ? 8 : 12 }));
    }
    yield;
    // the twig: from behind the flowers off to the right, its cut end pale; and the bud's own stalk off it
    const TW = [[-0.08, H + 0.04, 0.24], [0.2, H + 0.05, 0.22], [0.48, H + 0.04, 0.26], [0.74, H + 0.03, 0.3]];
    parts.push(rod(TW, v => 0.011 * (1 - 0.25 * v), 8, 14, K_TWIG, 0, 0));
    const end = TW[3], d3 = [TW[3][0] - TW[2][0], TW[3][1] - TW[2][1], TW[3][2] - TW[2][2]];
    parts.push(disc(end, d3, 0.0085));
    const bClaw = FB.p.clone().addScaledVector(FB.ax0.clone().normalize(), -0.012);
    parts.push(rod([[-0.06, H + 0.042, 0.25], [-0.1, H + 0.058, 0.31], [bClaw.x, bClaw.y, bClaw.z]], 0.0075, 6, 8, K_TWIG, 0, 2));
    const aClaw = FA.p.clone().addScaledVector(FA.ax.clone().normalize(), -0.03);
    parts.push(rod([[0.14, H + 0.05, 0.22], [0.2, H + 0.1, 0.24], [aClaw.x, aClaw.y, aClaw.z]], 0.008, 6, 8, K_TWIG, 0, 2));
    yield;

    // ------------------------------------------------------------ his paint on all of it: one material, one draw call
    const geo = merge(parts); parts.length = 0;
    this.tris = geo.index.count / 3; this.verts = geo.attributes.position.count;
    yield;
    const m = this.mat = material({ nb: 2, col, cloth: true, key: 'heade-100829' });
    const u = this.u = m.userData.u;
    const sunW = new THREE.Vector3(L.tx * SUN.x + L.nx * SUN.z, SUN.y, L.tz * SUN.x + L.nz * SUN.z).normalize();
    u.uSun.value.copy(sunW); u.uLx.value.set(1, 0, 0); u.uLight.value = 0; u.uFront.value = -2; u.uShow.value = 0;
    aim(u.uBM.value[0], FA.p, FA.ax, FA.spin); u.uOp.value[0].set(1, 1, 1, 1);
    aim(u.uBM.value[1], FB.p, FB.ax0, FB.spin); u.uOp.value[1].set(0, 0, 0, 0);
    const mesh = this.mesh = new THREE.Mesh(geo, m); mesh.name = 'heade-still-life'; mesh.visible = false;
    mesh.matrixAutoUpdate = false; mesh.matrix.copy(B); mesh.matrixWorldNeedsUpdate = true; mesh.frustumCulled = false; mesh.renderOrder = 6;
    L.add(mesh);
    // (the balls the flowers' shade is thrown from, in the room)
    this.occA = FA.p.clone().addScaledVector(FA.ax.clone().normalize(), 0.08).applyMatrix4(B);
    this.occB = new THREE.Vector3();
    u.uOcc.value[0].set(this.occA.x, this.occA.y, this.occA.z, 0.24);
    yield;

    // ------------------------------------------------------------ his dark: on the wall under the picture, the skirting and the floor
    const soft = [];
    const Rm = L.room; let left = 3.0, right = 3.0, deep = 3.2, upY = 3.6;
    if (Rm) {
      const a = Math.abs(L.tx) > 0.5 ? [(Rm.x0 - L.cx) * L.tx, (Rm.x1 - L.cx) * L.tx] : [(Rm.z0 - L.cz) * L.tz, (Rm.z1 - L.cz) * L.tz];
      left = Math.min(left, -Math.min(a[0], a[1]) - 0.08); right = Math.min(right, Math.max(a[0], a[1]) - 0.08);
      deep = Math.min(deep, (Math.abs(L.nx) > 0.5 ? Math.max((Rm.x0 - L.cx) * L.nx, (Rm.x1 - L.cx) * L.nx) : Math.max((Rm.z0 - L.cz) * L.nz, (Rm.z1 - L.cz) * L.nz)) - 0.05);
      upY = Math.min(upY, (Rm.ceil || Rm.h || 4) - 0.25);
    }
    this.room = { left, right, deep };
    soft.push(surf(1, 1, (uu, vv, o) => o.p.set(lerp(-left, right, uu), 0.006, lerp(deep, -wall + 0.01, vv)), 1));
    soft.push(surf(1, 1, (uu, vv, o) => o.p.set(lerp(-left, right, uu), lerp(0.012, upY, vv), -wall + 0.005), 0));
    soft.push(surf(1, 1, (uu, vv, o) => o.p.set(lerp(-left, right, uu), lerp(0.012, 0.25, vv), -wall + 0.038), 0));      // (on the skirting's face: it is 0.24 m tall and stands 0.035 m off the wall)
    // (the wall labels keep their light, and a little of the wall round them)
    const labels = [];
    try {
      const cards = L.k.museum.cards, Mx = new THREE.Matrix4(), Pp = new THREE.Vector3(), Qq = new THREE.Quaternion(), Sc = new THREE.Vector3();
      for (const a of L.k.museum.arts) {
        if (a.room !== L.art.room || a.i == null || labels.length >= 6) continue;
        cards.getMatrixAt(a.i, Mx); Mx.decompose(Pp, Qq, Sc); if (Sc.x < 0.01) continue;
        const q = L.local(Pp.x, Pp.z); if (Math.abs(q.out) > 0.3 || q.u < -left - 0.3 || q.u > right + 0.3) continue;
        labels.push(new THREE.Vector4(q.u, Pp.y - L.y, Sc.x / 2 + 0.045, Sc.y / 2 + 0.045));
      }
    } catch (e) { /* (no labels to keep) */ }
    while (labels.length < 6) labels.push(new THREE.Vector4(99, 99, 1, 1));
    const gu = this.gu = { uDk: { value: 0 }, uLight: u.uLight, uFront: u.uFront, uLabel: { value: labels } };
    const gm = new THREE.MeshBasicMaterial({ vertexColors: false, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, forceSinglePass: true,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor });
    gm.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, gu);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aK; varying vec3 vOP; varying float vPart;`).replace('#include <begin_vertex>', `#include <begin_vertex>
  vOP = position; vPart = aK.x;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uDk, uLight, uFront; uniform vec4 uLabel[6];
varying vec3 vOP; varying float vPart;${NOISE}
float lightAt(float x) { return uLight * smoothstep(x - 0.3, x + 0.5, uFront); }
vec3 gCol; float gA;`)
        .replace('#include <color_fragment>', `#include <color_fragment>
  if (vPart < 0.5) {
    // his ground, warm and dark, laid on the wall under and round the picture, broken at its edge; a little lighter, a warm
    // olive-brown, at the upper left where his light comes in
    float x = vOP.x, y = vOP.y, n1 = mN(vec2(x, y) * 1.7) - 0.5, n2 = mN(vec2(x * 13.0, y * 8.0));
    float d = length(vec2(x / 2.7, (y - 0.5) / (y > 0.5 ? 4.0 : 1.3))), sh = 1.0 - smoothstep(0.2, 1.0, d + 0.06 * n1);
    sh *= 1.0 - smoothstep(${f3(upY - 0.7)}, ${f3(upY)}, y);
    float halo = 1.0;
    for (int i = 0; i < 6; i++) { vec2 lq = abs(vec2(x, y) - uLabel[i].xy) - uLabel[i].zw; float ld = length(max(lq, 0.0)) + min(max(lq.x, lq.y), 0.0); halo *= mix(0.15, 1.0, smoothstep(-0.03, 0.12, ld)); }
    gA = 1.0 - exp(-6.0 * uDk * halo * sh * sh);
    float warm = smoothstep(0.9, -0.7, x - 0.5 * (y - 0.5) + 0.25 * n1) * smoothstep(0.0, 0.7, y);
    gCol = mix(${C('#150f0a', 0.05)}, ${C('#3a2d1c', 0.06)}, 0.8 * warm * lightAt(x)) * (0.85 + 0.3 * n2);
  } else {
    // the floor goes down into the same dark, deepest at the wall's foot; under the ledge and its cloth, the shade it
    // stands in, longer to the right, away from his light
    float n1 = mN(vOP.xz * 1.9 + 5.0) - 0.5;
    float foot = 1.0 - smoothstep(0.2, 1.0, length(vec2(vOP.x / 2.7, max(vOP.z, 0.0) / 2.9)) + 0.14 * n1);
    float dusk = 1.0 - exp(-5.0 * uDk * foot * foot);
    vec2 q = vec2(vOP.x - 0.08, vOP.z);
    vec2 e = abs(q - vec2(${f3((X0 + X1) / 2 - 0.1)}, ${f3((Z1 + OUT.front * 0.5 - wall) / 2)})) - vec2(${f3((X1 - X0) / 2 + 0.35)}, ${f3((Z1 + OUT.front * 0.5 + wall) / 2)});
    float dist = length(max(e, 0.0)) + min(max(e.x, e.y), 0.0);
    float shade = 0.7 * (1.0 - smoothstep(-0.02, 0.22, dist)) * uDk;
    gA = 1.0 - (1.0 - dusk) * (1.0 - shade); gCol = ${C('#0d0a07', 0.04)};
  }
  diffuseColor = vec4(gCol * gA, gA);`)
        .replace('#include <opaque_fragment>', '  outgoingLight = diffuseColor.rgb;\n#include <opaque_fragment>');
    };
    gm.customProgramCacheKey = () => 'heade-100829-dark';
    const sg = new THREE.BufferGeometry(), sgm = merge(soft);
    for (const k of ['position', 'aK']) sg.setAttribute(k, sgm.getAttribute(k)); sg.setIndex(sgm.getIndex());
    this.soft = new THREE.Mesh(sg, gm); this.soft.name = 'heade-dark'; this.soft.visible = false;
    this.soft.matrixAutoUpdate = false; this.soft.matrix.copy(B); this.soft.matrixWorldNeedsUpdate = true; this.soft.renderOrder = 9; this.soft.frustumCulled = false;
    L.add(this.soft);
    yield;

    // ------------------------------------------------------------ the sounds, and what update() needs
    this.bands = [this.makeScore(L, false), this.makeScore(L, true)];
    this.band = this.bands[0];
    this.tmp = { ax: new THREE.Vector3(), p: new THREE.Vector3(), o: new THREE.Vector4() };
    this.hideAll();
  },

  // ---------------------------------------------------------------- sound: the dark, the bud, the opening
  makeScore(L, calm) {
    const s = score(L), v = calm ? 0.55 : 1, sl = calm ? 1.3 : 1, P = calm ? PACE.calm : PACE.full;
    s.hit(0.05, { d: 1.4, vol: 0.006 * v, lp: 380, attack: 0.6 });                                        // the dark, gathering
    s.note(P.s0 + 0.05, 150, 0.5, { type: 'sine', vol: 0.0035 * v, to: 128, attack: 0.12 });               // the bud stirs: a waxy creak
    s.hit(P.c0 + 0.05, { d: 0.12, vol: 0.0035 * v, bp: 2400, q: 2, attack: 0.02 });                       // its tips part
    s.hit(P.c0 + 0.25, { d: 0.08, vol: 0.0022 * v, bp: 3100, q: 2, attack: 0.02 });
    const whoosh = (t0, vol) => s.hit(t0, { d: 0.9 * sl, vol: vol * v, bp: 900, q: 0.8, attack: 0.35 * sl });
    whoosh(P.a0, 0.006); whoosh(P.m0, 0.0045); whoosh(P.i0, 0.004);                                       // each whorl opening: a soft rush
    s.hit(P.i1 - 0.1, { d: 1.3, vol: 0.004 * v, lp: 700, attack: 0.5 });                                  // a breath, when it is open
    return s.done();
  },

  hideAll() { if (!this.done) return; this.mesh.visible = false; this.soft.visible = false; },
  start(L, resumed) { this.off = 0; this.shown = false; this.waited = !this.live(); if (!this.waited) this.band.from(L.t); this.k0 = null; if (!resumed && this.done) this.hideAll(); },
  back(L) { this.k0 = null; this.k0t = L.t - (this.off || 0); },
  end() { this.hideAll(); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hideAll(); this.told = false; this.off = 0; },

  // How open the bud's three whorls are at show time t (outer, middle, inner), into v (a Vector4; w: how much it breathes).
  openAt(t, calm, v) {
    const P = calm ? PACE.calm : PACE.full;
    // the stir and the crack: the outer whorl loosens a little, its tips part, and it waits, trembling a hair
    // (the next whorl loosens with it, so the cream of it fills the gap: white slivers between the green, as in his bud)
    const cv = 0.025 * sm(t, P.s0, P.s1) + 0.035 * ease.out(ramp(t, P.c0, P.c1));
    let o1 = cv;
    if (t > P.c1) o1 += (calm ? 0 : 0.004) * Math.sin((t - P.c1) * 23) * Math.exp(-(t - P.c1) * 2.5);
    // then each whorl swings open (a little past and back, unless motion is reduced)
    if (t > P.a0) o1 = cv + (1 - cv) * swing(ramp(t, P.a0, P.a1), calm);
    const sM = swing(ramp(t, P.m0, P.m1), calm), sI = swing(ramp(t, P.i0, P.i1), calm);
    const o2 = (0.6 * cv + 0.05 * sm(t, P.a0, P.a1)) * (1 - sM) + sM, o3 = (0.35 * cv + 0.04 * sm(t, P.m0, P.m1)) * (1 - sI) + sI;
    return v.set(o1, o2, o3, sm(t, P.br, P.br + 1.5) * (calm ? 0.4 : 1));
  },

  update(L, dt) {
    if (this.done === false && L.quiet) this.finish();
    if (!this.live() && !(L.quiet && this.done === true)) { if (L.phase !== 'return') this.off = L.t; if (this.done) this.hideAll(); return; }
    const ret = L.phase === 'return';
    if (ret && !this.shown) { this.hideAll(); return; }
    const Lt = L.t - (this.off || 0);
    if (!ret) { this.shown = true; if (this.waited) { this.waited = false; this.band.from(Lt); } }
    const calm = L.calm; if (calm !== this.calm) { this.calm = calm; this.band = this.bands[calm ? 1 : 0]; this.band.from(Lt); }
    const U = this.u, Wt = this.tmp;
    // (a change of the setting is eased in over a second, so nothing jumps: ck runs 0 to 1 towards reduced motion)
    if (this.ck == null || L.quiet) this.ck = calm ? 1 : 0; else this.ck += ((calm ? 1 : 0) - this.ck) * Math.min(1, dt * 3);
    const ck = this.ck;
    if (ret && !this.k0) this.k0 = { t: this.k0t != null ? this.k0t : Lt, light: U.uLight.value, dk: this.gu.uDk.value, show: U.uShow.value };
    const t = ret ? this.k0.t : Lt, Rr = ret ? L.ret : 0;
    this.mesh.visible = true; this.soft.visible = true;
    // his dark, and the still life in it; his light from the left
    const slow = 1 + 0.35 * ck;
    let dk = sm(t, T.dark[0], T.dark[1] * slow), show = sm(t, T.show[0], T.show[1] * slow);
    let light = sm(t, T.light[0], T.light[1]) * (1 + 0.16 * sm(t, T.bright[0], T.bright[1]));
    const front = lerp(-1.6, 1.6, ease.inOut(ramp(t, T.front[0], T.front[1])));
    // (while you keep looking, the light breathes a very little)
    if (!ret && t > T.bright[1]) light *= 1 - 0.03 * (0.5 - 0.5 * Math.cos((t - T.bright[1]) * 0.7));
    // the bud
    const op = U.uOp.value[1];
    this.openAt(t, false, op); if (ck > 0) op.lerp(this.openAt(t, true, Wt.o), ck);
    let lift = sm(t, T.lift[0] * (1 + 0.15 * ck), T.lift[1] * (1 + 0.2 * ck));
    if (ret) {
      // it closes again, as a magnolia does at night; then the still life goes, and the dark lifts
      const cl = 1 - sm(Rr, 0, 0.45);
      op.x *= cl; op.y *= cl; op.z *= cl; op.w *= cl; lift *= cl;
      // (his light goes first, and only then does the still life dither away into the dark: never a dither over the lit flower)
      light = this.k0.light * (1 - sm(Rr, 0.25, 0.6));
      show = Math.min(this.k0.show, 1 - sm(Rr, 0.6, 0.85));
      dk = this.k0.dk * (1 - sm(Rr, 0.65, 1));
    }
    // (the stagger within a whorl is the shader's; above 1 it is the swing past)
    Wt.ax.copy(FB.ax0).lerp(FB.ax1, lift).normalize();
    aim(U.uBM.value[1], Wt.p.copy(FB.p).addScaledVector(Wt.ax, 0.004 * lift), Wt.ax, FB.spin);
    // (the open flower, which breathes, and its shade; while it is out in the rooms, the escapee's hide() takes both away, after this)
    U.uVis.value.x = 1; U.uOp.value[0].w = sm(t, 1.5, 3);
    U.uOcc.value[0].w = 0.24;
    Wt.p.copy(FB.p).addScaledVector(Wt.ax, 0.05 + 0.03 * op.y).applyMatrix4(this.B);
    U.uOcc.value[1].set(Wt.p.x, Wt.p.y, Wt.p.z, 0.11 + 0.12 * clamp01(op.x));
    U.uLight.value = light; U.uFront.value = front; U.uShow.value = show; this.gu.uDk.value = dk;
    U.uT.value = (ret ? this.k0.t + L.r : t) * (1 - 0.5 * ck);
    // the line, once a night
    if (!L.quiet && !this.told && !ret && t > T.say * (calm ? 1.25 : 1)) { this.told = true; L.k.say('The magnolia opens.', 3); }
    if (!ret) this.band.play(Lt);
  },
});
