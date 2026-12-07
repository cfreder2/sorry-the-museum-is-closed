// Out of George Inness's The Home of the Heron (Gallery 289): the heron, wading through the rooms on a small pool of its
// own evening water.
//
// It is the show's own heron (src/life/inness-heron.js): his soft dark marks on a small skeleton, no line and no drawn
// eye, the edges of it caught by the light under it. It carries a round of his marsh water with it, dark, with the last of
// his gold lying in it, and its reflection in that; so in a dark gallery at night it is found by a patch of sunset on the
// floor with a heron standing in it. Out in the rooms it does what a heron does with time: it stands, a long while, its
// neck drawn down into its shoulders as he painted it; then draws itself up and looks along the floor, turns its head,
// takes a few slow steps (each foot drawn up with its toes closed and set down again, a ring going out over its water),
// stands again; now and then it stretches its neck, or half opens its wings and settles them. It looks at the room and
// at where it is going, never at the player (if the toy is where its bill points, it looks the other way), and it does
// not come up to anyone. A robot's lamp on it and it draws itself up and walks off, unhurried, as a heron leaves a
// stranger, with longer strides, not faster feet; it is not chased, cornered or frightened, and it never flies or
// strikes. It leaves a few wet prints behind it, a faint gold where its water caught the light, which dry: follow them and it is at the end of them. Walked home by the
// toy it wades back in under its picture.
//
// Two draw calls: the heron and its reflection (about 300 cards, two triangles each), and its water.
import * as THREE from 'three';
import { escapeFor, CELL as KCELL } from './kit.js';
import { rng } from '../paintlife.js';
import { LOWMEM } from '../budget.js';
import { atlasJob, atlasTexture, cardMaterial, Cards, Heron, newPose, neckMix, gait, NECK } from '../life/inness-heron.js';

const TAU = Math.PI * 2, K = 1.3, POOL = 0.36;
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// its water, round, its edge ragged (q: metres from its middle)
const MASK = /* glsl */`
float waterIn(vec2 q) { float a = atan(q.y, q.x); return ${POOL.toFixed(2)} * (1.0 + 0.06 * sin(3.0 * a + 0.8) + 0.04 * sin(5.0 * a + 2.1) + 0.025 * sin(9.0 * a)) * 0.86 - length(q); }`;
// What it does when it has stopped: [neck, seconds, the turn of its head, what else]
const IDLE = [['hunch', 7, 0, ''], ['stand', 2.6, 0.7, ''], ['stand', 2.2, -0.6, ''], ['tall', 2.4, 0.2, ''], ['hunch', 9, 0, ''], ['stand', 2, 0.4, 'wings'], ['reach', 2.4, -0.3, ''], ['hunch', 8, 0, ''], ['stand', 2.4, -0.8, '']];

escapeFor(64724, {
  name: 'the heron', tag: 'HERON', tall: true,
  line: 'The heron is out.',
  back: 'The heron is home.',
  count: 1, speed: 0.18, herd: 0.42, radius: 0.5, height: 0.75, need: 0.5, rest: [8, 16], react: 'off', hold: 2.6, shade: 1.3, chips: 30,
  rooms: ['G289'],
  colors: ['#24150a', '#33210f', '#2a1a0c', '#3a2814', '#b0722e', '#5a3610'],
  // his soft dabs, laid any way
  mark: { cell: KCELL.dab, w: [0.03, 0.05], long: [1.1, 1.6], turn: 0, jit: 1.2 },
  parts(E) { const y = E.build.yaw || 0; return [{ x: E.x, y: E.y + 0.4 * K, z: E.z, r: 0.15, ry: 0.1 }, { x: E.x + Math.sin(y) * 0.1, y: E.y + 0.58 * K, z: E.z + Math.cos(y) * 0.1, r: 0.06, ry: 0.12 }]; },

  async build(E, L, { group, pal }) {
    const B = E.build, col = (h, k = 0.15) => (pal ? pal.near(h, k) : new THREE.Color(h)), low = LOWMEM;
    // the atlas of his marks: made already if the show has been built; else made here, a little at a time
    if (!atlasTexture()) { const aj = atlasJob(low); let r; do { const t0 = performance.now(); do r = aj.next(); while (!r.done && performance.now() - t0 < 4); if (!r.done) await new Promise(res => setTimeout(res, 0)); } while (!r.done); }
    // the heron and its reflection
    const mat = B.mat = cardMaterial({ map: atlasTexture(), mask: MASK }), mu = mat.userData.u;
    mu.uLight.value.set(0, -1, 0); mu.uGold.value.copy(col('#e0a048', 0.2)); mu.uWaterTone.value.copy(col('#1c1007', 0.15)); mu.uForm.value = 1; mu.uMist.value = 0;
    const C = B.C = new Cards(low ? 320 : 400, mat, low);
    const um = col('#24150a', 0.1), hc = { body: um, back: um, belly: um, plume: um, bill: col('#4a3418', 0.15), leg: um, wing: um };      // (one dark umber, as his heron is one dark blot; the bill a little warmer)
    B.H = new Heron(C, { K, colors: hc, low, seed: 64724 });
    C.mesh.count = C.used; C.done(); C.mesh.renderOrder = 6; group.add(C.mesh);
    // its water: dark, the gold lying in it, a ring from each step
    const u = B.wu = { uT: { value: 0 }, uGlow: { value: 0.8 }, uGrow: { value: 1 }, uGone: { value: 0 }, uRing: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uGold: { value: col('#b0722e', 0.2) }, uDeep: { value: col('#170d05', 0.1) }, uDusk: { value: col('#2e1b0c', 0.15) } };
    const wm = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    wm.userData.u = u;
    wm.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = 'varying vec2 vQ; varying vec3 vW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vQ = position.xz * ' + POOL.toFixed(2) + '; vW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'uniform float uT, uGlow, uGrow, uGone; uniform vec4 uRing[2]; uniform vec3 uGold, uDeep, uDusk;\nvarying vec2 vQ; varying vec3 vW; vec3 hCol; float hA;\n' + MASK + sh.fragmentShader
        .replace('#include <map_fragment>', /* glsl */`#include <map_fragment>
  {
    vec2 q = vQ / max(uGrow, 0.02);
    float wi = waterIn(q), n = fract(sin(dot(floor(vQ * 90.0), vec2(12.9898, 78.233))) * 43758.5453);
    float a = smoothstep(0.0, 0.03, wi + (n - 0.5) * 0.012) * step(0.02, uGrow);
    vec3 V = normalize(cameraPosition - vW); float fres = pow(1.0 - clamp(V.y, 0.0, 1.0), 1.5);
    float rip = 0.93 + 0.07 * sin(vQ.y * 97.0 + 4.0 * sin(vQ.x * 5.0 + uT * 0.45) + uT * 1.3);
    float gl = uGlow * (0.35 + 0.65 * fres) * rip * (0.55 + 0.45 * smoothstep(0.38, 0.0, length(vQ - vec2(0.0, -0.06))));
    vec3 c = mix(mix(uDeep, uDusk, n * 0.4), uGold, clamp(gl * 0.45, 0.0, 1.0));
    for (int i = 0; i < 2; i++) { vec4 R = uRing[i]; if (R.w <= 0.0) continue; vec2 rq = vQ - R.xy; float d = length(rq) - R.z, an = atan(rq.y, rq.x); c += uGold * R.w * (0.45 + 0.55 * smoothstep(-0.3, 0.8, sin(an * 3.0 + R.x * 17.0))) * (exp(-pow(d / 0.0045, 2.0)) * 0.6 - exp(-pow((d + 0.011) / 0.007, 2.0)) * 0.25); }
    c += uGold * 0.12 * uGlow * exp(-pow(wi / 0.007, 2.0));
    hCol = c; hA = a * 0.96;
    if (uGone > 0.0) hA *= 1.0 - uGone;
  }`)
        .replace('#include <opaque_fragment>', '  outgoingLight = hCol; diffuseColor.a = hA;\n#include <opaque_fragment>');
    };
    wm.customProgramCacheKey = () => 'inness-heron-pool';
    const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2);
    B.pool = new THREE.Mesh(g, wm); B.pool.scale.set(POOL, 1, POOL); B.pool.position.y = 0.013; B.pool.renderOrder = 5; group.add(B.pool);
    B.P = newPose(); B.R = rng(64724); B.yaw = E.yaw; B.dist = 0; B.go = 0; B.i = 0; B.it = 0; B.ny = 0; B.lit = 0; B.sign = 1; B.wing = 0;
    B.from = NECK.hunch.slice(); B.rings = [{ t: -9, x: 0, z: 0 }, { t: -9, x: 0, z: 0 }]; B.ri = 0; B.lastN = [0, 0]; B.wide = 1;
  },

  pose(E, dt, k) {
    const B = E.build, P = B.P, calm = E.calm, t = E.t, moving = E.v > 0.03, lit = E.lit > 0.02, mu = B.mat.userData.u, wu = B.wu;
    B.yaw += wrap(E.yaw - B.yaw) * Math.min(1, dt * (moving ? 2.6 : 1.4));
    // its walk: the stride lengthens with its pace, so its feet never hurry
    const stride = Math.min(0.42, 0.24 + 0.5 * Math.max(0, E.v - 0.18));
    B.dist += E.v * dt; B.go += ((moving ? 1 : 0) - B.go) * Math.min(1, dt * 3); const go = sm(B.go);
    // standing: one thing after another, each eased in from the last
    if (!moving && !lit) { B.it += dt; if (B.it > IDLE[B.i][1]) { for (let j = 0; j < 6; j++) B.from[j] = P.neck[j]; B.i = (B.i + 1 + (B.R() < 0.25 ? 1 : 0)) % IDLE.length; B.it = 0; B.sign = B.R() < 0.5 ? 1 : -1; } }
    else if (B.it > 0) { for (let j = 0; j < 6; j++) B.from[j] = P.neck[j]; B.i = 0; B.it = 0; }
    const cur = IDLE[B.i], e = sm(B.it / 0.9), want = moving ? (lit ? 'tall' : 'walk') : lit ? 'tall' : cur[0];
    B.lit += ((lit ? 1 : 0) - B.lit) * Math.min(1, dt * 2.5);
    neckMix(P, want, 1);
    const ew = moving ? Math.min(1, B.go * 1.2) : e;
    for (let j = 0; j < 6; j++) P.neck[j] = B.from[j] + (P.neck[j] - B.from[j]) * ew;
    if (moving) for (let j = 0; j < 6; j++) B.from[j] = P.neck[j];
    const hunch = !moving && !lit && cur[0] === 'hunch' ? e : 0;
    P.fluff = hunch; P.short = hunch; P.pitch = 0.3 + 0.2 * hunch + 0.25 * B.lit - 0.08 * go; P.by = 0.31 - 0.012 * hunch;
    // the wings: now and then half opened and settled again
    const wo = cur[3] === 'wings' && !moving && !lit ? Math.sin(Math.PI * Math.min(1, B.it / 2)) * (calm ? 0.35 : 0.5) : 0;
    B.wing += (wo - B.wing) * Math.min(1, dt * 4); P.wing = B.wing; P.fan = B.wing; P.droop = 0.1; mu.uOpen.value = B.wing;
    // where its head turns: its own way; never to the player (if the toy is near where its bill points, the other way)
    let turn = moving || lit ? 0 : cur[2] * B.sign * e;
    const v = k.G.vehicle;
    if (v) { const toy = wrap(Math.atan2(v.pos.x - E.x, v.pos.z - E.z) - B.yaw); if (Math.abs(toy) < 2.2 && Math.abs(wrap(toy - turn)) < 0.7) turn = Math.max(-1.3, Math.min(1.3, toy + (toy >= 0 ? -1.05 : 1.05))); }
    B.ny += (turn - B.ny) * Math.min(1, dt * 2.2); P.nYaw = B.ny; P.head = 0.04 * B.lit;
    // (in the group's own space: the kit stands the group where it is)
    P.x = 0; P.y = 0; P.z = 0; P.yaw = B.yaw;
    const bob = gait(P, B.dist, go, stride, K); P.by += bob / K;
    P.breathe = Math.sin(t * 1.5);
    // a ring from each footfall
    for (let j = 0; j < 2; j++) { const n = Math.floor(B.dist / stride + j * 0.5); if (n > B.lastN[j]) { B.lastN[j] = n; if (go > 0.5) { const r = B.rings[B.ri = 1 - B.ri]; r.t = t; r.x = P.feet[j].x; r.z = P.feet[j].z; } } }
    const RL = calm ? 3.6 : 2.4;
    for (let i = 0; i < 2; i++) { const r = B.rings[i], age = t - r.t, U = wu.uRing.value[i]; if (age < 0 || age > RL) { U.w = 0; continue; } const kk = age / RL; U.set(r.x, r.z, 0.2 * Math.pow(kk, 0.6) + 0.01, 0.5 * (1 - kk) * (1 - kk) * (calm ? 0.55 : 1)); }
    // its water: narrower through a doorway, draining under a lamp, and as it comes apart
    B.wide += ((0.6 + 0.4 * sm(((E.clear == null ? 1 : E.clear) - 0.5) / 0.5)) - B.wide) * Math.min(1, dt * 1.5);
    wu.uGrow.value = B.wide * (1 - 0.3 * sm(E.lit)) * (1 - sm(E.gone / 0.9)); wu.uT.value = calm ? t * 0.5 : t; wu.uGone.value = E.gone;
    mu.uT.value = wu.uT.value; mu.uGlow.value = 0.75; mu.uFloor.value = E.y; mu.uMaskO.value.set(E.x, E.y, E.z); mu.uMirror.value = wu.uGrow.value > 0.3 ? 1 : wu.uGrow.value / 0.3;
    B.C.floorY = 0;
    B.H.pose(P); B.C.flush();
  },

  // The show, while it is out: the marsh, the light and the haze, and no heron.
  hide(L, S2) { S2.out = true; if (S2.heron && S2.done === true) { S2.heron.hide(); S2.cards.flush(); } },

  // a wet print now and then, left and right, that dries
  trail(E) { return { color: '#8a6a3c', size: 0.026, long: 1.3, cell: KCELL.dab, every: 0.24, life: 10, side: 0.03, turn: 0 }; },

  // the water at its feet; and now and then, far down in its throat, a heron's low croak, quietly
  voice(E, k, vol) {
    if (E.v > 0.03) { k.synth.note(760, 0.09, { type: 'sine', vol: 0.012 * vol, to: 420, attack: 0.006 }); return; }
    if (E.lit > 0.02 || Math.random() > 0.35) return;
    const a = E.calm ? 0.05 : 0.02; k.synth.note(150, 0.22, { type: 'triangle', vol: 0.016 * vol, to: 118, attack: a }); k.synth.note(300, 0.18, { type: 'sine', vol: 0.004 * vol, to: 236, attack: a });
  },
});
