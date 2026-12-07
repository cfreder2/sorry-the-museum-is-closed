// Out of Renoir's Two Sisters (On the Terrace) (Gallery 201): the red ball of wool from the little sister's basket.
//
// The show (src/life/14655-two-sisters.js) tumbles the basket's balls out from under the frame, and each unwinds a strand
// of its colour as it rolls. This is the red one, the vermilion ball in the middle of the basket, got away for good.
// It rolls about the rooms a little way at a time, slowly, and as it goes it pays out its own strand along the floor
// behind it, so that it is always tied to its picture by a line of red wool: follow the line and the ball is at the end
// of it. The more it pays out the smaller it gets (a ball of wool 0.3 m across, down to about 0.17 m when some thirty
// metres of it are out), and where it rolls over its own strand the strand catches and it winds that loop back up,
// pulling it taut as it goes. That is its one habit, and what it is for: herded home by the toy, it does not take the
// short way but rolls back along its strand, winding it up as it goes and growing fat again, and goes in under the
// frame. A robot's lamp on it and it stops where it is (a ball of wool has no feelings about a lamp); sent home by the
// lamp it comes apart into his strokes while the strand reels itself back to the wall.
//
// Renoir's, not a modelled ball: a crimson core inside, and over it a few hundred of his soft feathery strokes (broad
// ones for its mass, long narrow ones on top for the threads), each one curved round the ball the way the wool is
// wound, in bands that cross (vermilion, coral, a rose-pink light,
// crimson in the shade), standing a little off one another so the edge is broken, with the light from above laid over
// them as he lays it, whichever way the ball has turned. The strand is a soft raised line in the same reds, its colour
// drifting along it. Two draw calls (the ball, the strand), about 5,200 triangles; the strand is written only where it
// changes, nothing is allocated a frame.
//
// It is never over a picture: the strand lies on the floor and never goes up a wall (it leaves from the foot of the
// wall under the basket, well below the frame), and every bit of it is under the escape kit's guard. The two sisters
// stay in the picture, and the green ball, which climbs the wall in the show, stays in the show.

import * as THREE from 'three';
import { escapeFor, paint, solid, merge, col, TAU, CELL, CELLS } from './kit.js';
import { rng, lifeOf } from '../paintlife.js';
import { lineClear, path } from '../guardplan.js';
import { LOWMEM } from '../budget.js';

const R0 = 0.15, RMIN = 0.085, LMAX = 30;              // metres: the ball full, the ball with LMAX metres of it out
const CW = (R0 ** 3 - RMIN ** 3) / LMAX;               // (a ball's wool goes as its volume)
const SEG = 0.08, MAXP = 440;                          // the strand: a point every SEG metres, at most MAXP of them
const HW = 0.011, RIDGE = 0.012, LIFT = 0.005;         // its half-width, how high it stands, and how far off the floor
const WOB = 0.014, WAVE = TAU / 0.9;                   // the slight curl of wool laid on a floor
const EAT = 1.4;                                       // metres a second it winds a loop back up
const SOLID_U = (CELL.solid + 0.5) / CELLS;
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const rOf = len => Math.max(RMIN, Math.cbrt(Math.max(0, R0 ** 3 - CW * len)));
const _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _ax = new THREE.Vector3(), _p = new THREE.Vector3(), _a = new THREE.Vector3(), _t = new THREE.Vector3(), _b = new THREE.Vector3();
const TMP = new Float32Array(512);                     // (a way across a floor, for joining the strand up)

// His colours for it, from the red ball in the basket: vermilion and orange-red in the middle tones, coral and a
// rose-pink where the light catches the wool, crimson going to wine in the shade.
const MID = ['#d24a32', '#dc5a3a', '#c8423a', '#e26446', '#d65038'], LIGHT = ['#f08a66', '#f4a585', '#ee7a58', '#f0a48a'], DARK = ['#b23a34', '#a83030', '#a4363a', '#943036'];

// The ball's paint: the kit's, with the light from above laid over it in the room's own up and down, so the lit top and
// the crimson underside stay where they are as the ball turns over under them.
function woolPaint() {
  const m = paint({ glow: 0.46, rough: 0.92 }), was = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    was.call(m, sh, r);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <emissivemap_fragment>', `float wUp = dot(normal, normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz));
  float woolK = 0.55 + 0.62 * smoothstep(-0.85, 0.9, wUp);
  diffuseColor.rgb *= woolK; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.82, 0.7, 0.9), smoothstep(0.1, -0.8, wUp) * 0.5);
#include <emissivemap_fragment>`)
      .replace('totalEmissiveRadiance *= vColor.rgb;', 'totalEmissiveRadiance *= vColor.rgb * woolK;');
  };
  m.customProgramCacheKey = () => 'escapewool';
  return m;
}

// One of his strokes, curved round the ball as the wool is wound: centred at p (on the unit ball), going round axis a,
// span (radians), w (metres across), out (radius it lies at), in the cell's hand. Into the lists.
function arc(L, p, a, span, w, out, color, cell, K = 4) {
  const base = L.P.length / 3;
  for (let s = 0; s <= K; s++) {
    _p.copy(p).applyAxisAngle(a, (s / K - 0.5) * span);
    _t.crossVectors(a, _p).normalize(); _b.crossVectors(_p, _t).normalize();
    const v = 0.03 + (s / K) * 0.94, taper = 1 - 0.25 * Math.abs(s / K - 0.5) * 2;
    for (const e of [-1, 1]) {
      const q = _a.copy(_p).multiplyScalar(out).addScaledVector(_b, e * w * 0.5 * taper);
      L.P.push(q.x, q.y, q.z); L.N.push(_p.x, _p.y, _p.z); L.C.push(color.r, color.g, color.b);
      L.U.push((cell + 0.04 + (e * 0.5 + 0.5) * 0.92) / CELLS, v);
    }
  }
  for (let s = 0; s < K; s++) { const i = base + s * 2; L.I.push(i, i + 1, i + 2, i + 1, i + 3, i + 2); }
}

// The strand's geometry: three corners a point (the two edges on the floor, the ridge between), every ring its own
// colour, set once; the corners are written as the strand changes.
function strandGeo(pal, R) {
  const NR = MAXP + 2, pos = new Float32Array(NR * 9), nor = new Float32Array(NR * 9), cl = new Float32Array(NR * 9), uv = new Float32Array(NR * 6), idx = new Uint16Array((NR - 1) * 12);
  const mids = MID.map(h => col(pal, h, 0.12)), lights = LIGHT.map(h => col(pal, h, 0.12)), darks = DARK.map(h => col(pal, h, 0.12)), c = new THREE.Color(), d = new THREE.Color();
  const ph = [R() * TAU, R() * TAU, R() * TAU];
  for (let j = 0; j < NR; j++) {
    // (its colour drifts along it, never jumps: from vermilion to coral to crimson and back, slowly)
    const a = 0.5 + 0.5 * Math.sin(j * 0.13 + ph[0]) * Math.sin(j * 0.047 + ph[1]), b = 0.5 + 0.5 * Math.sin(j * 0.09 + ph[2]);
    const m0 = mids[Math.floor(b * (mids.length - 0.001))];
    c.copy(m0); if (a > 0.7) c.lerp(lights[j % lights.length], (a - 0.7) * 1.4); else if (a < 0.4) c.lerp(darks[j % darks.length], (0.4 - a) * 1.8);
    for (let e = 0; e < 3; e++) { d.copy(c).multiplyScalar(e === 1 ? 1.12 : 0.74); cl.set([d.r, d.g, d.b], (j * 3 + e) * 3); uv.set([SOLID_U, 0.5], (j * 3 + e) * 2); }
  }
  for (let j = 0; j < NR - 1; j++) { const a = j * 3, b = a + 3; idx.set([a, b, a + 1, a + 1, b, b + 1, a + 1, b + 1, a + 2, a + 2, b + 1, b + 2], j * 12); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  g.setDrawRange(0, 0);
  return g;
}

// The strand itself, kept on the record (not the body), so that it is still there when the body is let go and made
// again: x, z of each point, the length along it to each, how many, and the floor.
function newWool(y) { return { x: new Float32Array(MAXP), z: new Float32Array(MAXP), s: new Float32Array(MAXP), n: 0, y, eat: -1, dirty: 0, wob: 0 }; }

escapeFor(14655, {
  name: 'the ball of wool', tag: 'WOOL',
  line: 'A ball of wool is out.',
  back: 'The wool is home.',
  count: 1, speed: 0.34, herd: 0.55, radius: 0.2, height: 0.3, need: 0.42, rest: [4, 9], react: 'still', hold: 2.2, chips: 30,
  colors: ['#d24a32', '#e26446', '#f08a66', '#f4a585', '#ee7a58', '#c8423a'],
  // his long, soft, feathery stroke
  mark: { cell: CELL.wet, w: [0.016, 0.026], long: [2.0, 3.0], turn: 0, jit: 0.9 },
  parts(E) { const r = (E.build && E.build.r) || R0; return [{ x: E.x, y: E.y + r, z: E.z, r }]; },

  async build(E, L, { group, pal }) {
    const B = E.build, R = rng(14655), yieldNow = () => new Promise(res => setTimeout(res, 0));
    // the core, dark: what shows between the strokes is the wool's shade
    const core = solid(new THREE.IcosahedronGeometry(R0 * 0.95, 2), 0xffffff, (x, y, z, o) => o.copy(col(pal, '#b23a32', 0.1)).lerp(col(pal, '#cc4836', 0.1), 0.5 + 0.5 * Math.sin(x * 60 + z * 41 + y * 23)).multiplyScalar(0.85));
    await yieldNow();
    // the strokes, wound round it in bands that cross: four ways round, each stroke going the way most nearly a great
    // circle through where it lies; the longest underneath, the shorter lighter ones on top
    const A = Array.from({ length: 4 }, () => new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize());
    const S = { P: [], N: [], C: [], U: [], I: [] }, n = LOWMEM ? 220 : 360, mids = MID.map(h => col(pal, h, 0.12)), lights = LIGHT.map(h => col(pal, h, 0.12)), darks = DARK.map(h => col(pal, h, 0.12)), c = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const y = 1 - 2 * (i + 0.5) / n, q = Math.sqrt(1 - y * y), t = i * 2.39996 + R() * 0.6, p = new THREE.Vector3(Math.cos(t) * q, y, Math.sin(t) * q);
      const a1 = A[Math.floor(R() * 4)], a2 = A[Math.floor(R() * 4)], ax = Math.abs(p.dot(a1)) < Math.abs(p.dot(a2)) ? a1 : a2;
      // (underneath, broad soft touches that make the ball's mass, in its middle reds and shade; over them, narrow long
      // ones, the threads of wound wool catching the light; the top ones a little off the ball, so its edge is broken)
      // (as in the basket: a soft vermilion mass, and over it a few pale coral threads looping round)
      const top = i % 4 === 3, k = R();
      if (!top) {
        c.copy(k < 0.8 ? mids[Math.floor(R() * mids.length)] : k < 0.96 ? lights[Math.floor(R() * lights.length)] : darks[Math.floor(R() * darks.length)]).multiplyScalar(0.94 + 0.1 * R());
        arc(S, p, ax, 0.5 + 0.3 * R(), R0 * (0.24 + 0.14 * R()), R0 * (1.0 + 0.02 * R()), c, CELL.dab);
      } else {
        c.copy(k < 0.2 ? mids[Math.floor(R() * mids.length)] : lights[Math.floor(R() * lights.length)]).multiplyScalar(0.96 + 0.1 * R());
        arc(S, p, ax, 1.0 + 0.6 * R(), R0 * (0.045 + 0.03 * R()), R0 * (1.03 + 0.03 * R()), c, R() < 0.6 ? CELL.wet : CELL.comma, 6);
      }
      if (i % 100 === 99) await yieldNow();
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(S.P, 3)); sg.setAttribute('normal', new THREE.Float32BufferAttribute(S.N, 3));
    sg.setAttribute('color', new THREE.Float32BufferAttribute(S.C, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(S.U, 2)); sg.setIndex(S.I);
    const ball = B.ball = new THREE.Mesh(merge([core, sg.toNonIndexed()]), woolPaint());
    group.add(ball);
    await yieldNow();
    // the strand, in the room's own space (the body's group moves and grows; the strand is undone from it every frame)
    const sm2 = paint({ glow: 0.5, rough: 1 }); sm2.userData.helper = true;      // (not part of the body: it does not come apart in specks, it reels in)
    sm2.polygonOffset = true; sm2.polygonOffsetFactor = -3; sm2.polygonOffsetUnits = -3;
    const st = B.strand = new THREE.Mesh(strandGeo(pal, R), sm2); st.matrixAutoUpdate = false; st.renderOrder = 5;
    group.add(st);
    B.q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), R() * TAU);
    B.r = E.wool ? rOf(E.wool.s[Math.max(0, E.wool.n - 1)]) : R0; B.rock = 0; B.was = false; B.rt = 0; B.side = -1; B.hold = E.emerge < 1 ? 0 : -1; B.onStrand = false; B.lo = 0; B.hi = 0;
    // (the foot of the wall under the basket, where the strand is tied: the show's own place for the red ball, if it is built)
    const Lf = lifeOf(E.id), a = E.art;
    B.ax = Lf && Lf.cx != null ? Lf.cx + Lf.tx * -0.24 + Lf.nx * 0.1 : a.x + a.nx * 0.1; B.az = Lf && Lf.cx != null ? Lf.cz + Lf.tz * -0.24 + Lf.nz * 0.1 : a.z + a.nz * 0.1;
  },

  pose(E, dt, k) {
    const B = E.build, g = E.group, F = k.G.escapes;
    // Just out: it waits, unseen, while the show's own red ball is still being reeled in (so there are never two), then
    // comes out from under the frame.
    if (B.hold >= 0) {
      const Lf = lifeOf(E.id), S = Lf && Lf.spec, b0 = S && S.balls && S.balls[0];
      const busy = Lf && Lf.state !== 'off' && b0 && (b0.n > 0 || b0.dropping);
      B.hold += dt;
      if (busy && B.hold < 5 && E.state === 'out') { E.emerge = 0; E.rest = Math.max(E.rest, 0.8); E.pn = 0; g.scale.setScalar(0.02); B.strand.visible = false; B.ball.visible = false; return; }
      B.hold = -1; B.ball.visible = true; B.strand.visible = true;
    }
    if (!E.wool || Math.abs(E.wool.y - E.y) > 0.05) { E.wool = newWool(E.y); add(E.wool, B.ax, B.az, false); }
    const W = E.wool, going = E.state === 'going', s = 0.02 + 0.98 * sm(E.emerge), fx = Math.sin(E.yaw), fz = Math.cos(E.yaw);
    const reel = !going && E.led > 0 && E.goal === 'home';
    // ---- the strand: paid out behind it as it goes; wound up along it, ahead of it, as it is herded home
    if (!going) {
      // (the end of it under the ball eases round from behind it to in front of it, and back)
      B.side += Math.max(-dt * 2.4, Math.min(dt * 2.4, (reel ? 1 : -1) - B.side));
      const r = B.r * s, cx = E.x + fx * B.side * 0.95 * r, cz = E.z + fz * B.side * 0.95 * r;
      if (reel) {
        // home along the strand, not the short way: the kit's way home is put back as the strand, reversed
        if (!B.onStrand) { B.onStrand = true; homeway(E, W, F); }
        // and what it has rolled over is wound up
        // (a point it has come to and passed: near it, and no longer ahead of where the wool goes onto it)
        while (W.n > 2 && Math.hypot(W.x[W.n - 1] - E.x, W.z[W.n - 1] - E.z) < r + 0.05 && (W.x[W.n - 1] - E.x) * fx + (W.z[W.n - 1] - E.z) * fz < 0.9 * r) { W.n--; mark(W, W.n - 1); }
        W.eat = -1;
      } else {
        B.onStrand = false;
        if (W.eat >= 0) eat(W, dt);
        else {
          const lx = W.x[W.n - 1], lz = W.z[W.n - 1], d = Math.hypot(cx - lx, cz - lz);
          if (d > 0.6) join(W, F, E, cx, cz);      // (it was moved while it had no body, or put somewhere: the strand follows it there across the floor)
          else if (d > SEG && E.v > 0.02) add(W, cx, cz, true, F, E);      // (only as it rolls: turning where it stands, the end just goes round under it)
        }
      }
      W.cx = cx; W.cz = cz;
      // its size: by how much of it is out
      const out = W.s[W.n - 1] + Math.hypot(cx - W.x[W.n - 1], cz - W.z[W.n - 1]);
      B.r += (rOf(out) - B.r) * Math.min(1, dt * 2.5);
    }
    // ---- the ball: rolling over the floor, as far round as it has gone
    const r = B.r, ball = B.ball, moving = E.v > 0.04;
    if (moving) { _ax.set(fz, 0, -fx); B.q.premultiply(_q.setFromAxisAngle(_ax, E.v * dt / r)); }
    if (B.was && !moving) { B.rock = 1; B.rt = 0; }
    B.was = moving; B.rt += dt; B.rock = Math.max(0, B.rock - dt * 0.7);
    const a = E.calm ? 0 : 0.16 * B.rock * B.rock * Math.sin(B.rt * 6);
    _ax.set(fz, 0, -fx); ball.quaternion.copy(B.q).premultiply(_r.setFromAxisAngle(_ax, a));
    ball.position.set(fx * a * r, r, fz * a * r); ball.scale.setScalar(r / R0);
    // (coming out: the kit grows the body; held back above, it grows from where it is now)
    g.scale.setScalar(s);
    // ---- the strand, drawn
    const st = B.strand, M = st.matrix.elements, ii = 1 / s;
    M[0] = ii; M[1] = 0; M[2] = 0; M[3] = 0; M[4] = 0; M[5] = ii; M[6] = 0; M[7] = 0; M[8] = 0; M[9] = 0; M[10] = ii; M[11] = 0; M[12] = -E.x * ii; M[13] = -E.y * ii; M[14] = -E.z * ii; M[15] = 1;
    draw(B, W, E, going, r * s, fx, fz);
  },

  // Going home by the toy or a lamp: the strand reels back to the wall as the ball comes apart.
  onHome(E) { E.wool = null; },
  onOut(E) { E.wool = null; },

  // The show, while it is out: the red ball stays in the basket (src/life/14655-two-sisters.js reads redOut).
  hide(L, S) { S.redOut = true; },

  // a soft roll over the boards, only while it rolls
  voice(E, k, vol) { if (E.v > 0.05) k.synth.noise(0.6, { vol: 0.009 * vol, lp: 200 }); },
});

// ------------------------------------------------------------------ the strand --
// A point more at its end (with the curl of wool laid on a floor), and the loop it closes, if it has rolled over itself.
function add(W, x, z, curl, F, E) {
  if (W.n >= MAXP - 2) thin(W);
  const n = W.n;
  if (n > 0 && curl) {
    const dx = x - W.x[n - 1], dz = z - W.z[n - 1], dl = Math.hypot(dx, dz) || 1;
    const w = WOB * Math.sin((W.s[n - 1] + dl) * WAVE);
    x += -dz / dl * (w - W.wob); z += dx / dl * (w - W.wob); W.wob = w;
  }
  W.x[n] = x; W.z[n] = z; W.s[n] = n ? W.s[n - 1] + Math.hypot(x - W.x[n - 1], z - W.z[n - 1]) : 0; W.n = n + 1;
  mark(W, n - 1);
  // rolled over its own strand (not the last metre and a half of it): that loop catches, and is wound back up
  if (F && E && W.eat < 0 && n > 24) {
    for (let i = 1; i < n - 20; i++) {
      if (Math.abs(W.x[i] - x) > 0.2 || Math.abs(W.z[i] - z) > 0.2 || Math.hypot(W.x[i] - x, W.z[i] - z) > 0.2) continue;
      if (W.s[n] - W.s[i] > 14) continue;      // (not a loop right round a wall: it would be pulled through it)
      const g = F._grid(E); let ok = !!g;
      for (let j = i + 5; ok && j < n; j += 5) if (!lineClear(g, W.x[j], W.z[j], x, z, 0.04)) ok = false;
      if (ok) { W.eat = i; break; }
    }
  }
}
// Winding a loop back up: its end is drawn back along it, the line to the ball pulled straight.
function eat(W, dt) {
  let left = EAT * dt;
  while (left > 0 && W.n - 1 > W.eat) {
    const n = W.n, sg = W.s[n - 1] - W.s[n - 2];
    if (sg <= left) { W.n--; left -= sg; }
    else { const f = left / sg; W.x[n - 1] += (W.x[n - 2] - W.x[n - 1]) * f; W.z[n - 1] += (W.z[n - 2] - W.z[n - 1]) * f; W.s[n - 1] -= left; left = 0; }
  }
  mark(W, W.n - 2);
  if (W.n - 1 <= W.eat) W.eat = -1;
}
// Too many points (a long way out): every other one is let go, and the rest kept as they lie.
function thin(W) {
  let m = 1;
  for (let i = 2; i < W.n - 1; i += 2) { W.x[m] = W.x[i]; W.z[m] = W.z[i]; m++; }
  W.x[m] = W.x[W.n - 1]; W.z[m] = W.z[W.n - 1]; W.n = m + 1;
  for (let i = 1; i < W.n; i++) W.s[i] = W.s[i - 1] + Math.hypot(W.x[i] - W.x[i - 1], W.z[i] - W.z[i - 1]);
  W.dirty = 0; W.all = true;
}
function mark(W, i) { W.lo = Math.min(W.lo == null ? 1e9 : W.lo, Math.max(0, i)); }
// From the end of the strand to (x, z), across the floor the way a ball could go.
function join(W, F, E, x, z) {
  const g = F._grid(E), lx = W.x[W.n - 1], lz = W.z[W.n - 1];
  let m = 0;
  if (g && !lineClear(g, lx, lz, x, z, 0.05)) m = path(g, lx, lz, x, z, TMP, 0.2, 14000);
  if (m < 2) { TMP[0] = lx; TMP[1] = lz; TMP[2] = x; TMP[3] = z; m = 2; }
  else { TMP[m * 2 - 2] = x; TMP[m * 2 - 1] = z; }
  for (let i = 1; i < m; i++) {
    const ax = TMP[i * 2 - 2], az = TMP[i * 2 - 1], bx = TMP[i * 2], bz = TMP[i * 2 + 1], d = Math.hypot(bx - ax, bz - az), q = Math.max(1, Math.round(d / SEG));
    for (let j = 1; j <= q; j++) add(W, ax + (bx - ax) * j / q, az + (bz - az) * j / q, true, null, null);
  }
}
// Home along its strand: the way the kit has just found is put back as the strand from its end to the start, then the
// floor in front of its picture. (Every point of the strand is where it has rolled, so the way is clear.)
function homeway(E, W, F) {
  const spot = F._spot(E); if (!spot || W.n < 3) return;
  // (from the strand's end back to where it comes nearest the place in front of its picture)
  let stop = 0, best = 1e9;
  for (let i = 0; i < W.n; i++) { const d = Math.hypot(W.x[i] - spot.x, W.z[i] - spot.z); if (d < 0.6) { stop = i; best = 0; } else if (best > 0 && d < best) { best = d; stop = i; } }      // (the last time it passes close, else the nearest)
  const cnt = W.n - stop, step = Math.max(1, Math.ceil(cnt / 240));
  let m = 0; E.path[m++] = E.x; E.path[m++] = E.z;
  for (let i = W.n - 1; i > stop; i -= step) { E.path[m++] = W.x[i]; E.path[m++] = W.z[i]; }
  E.path[m++] = W.x[stop]; E.path[m++] = W.z[stop]; E.path[m++] = spot.x; E.path[m++] = spot.z;
  E.pn = m / 2; E.pk = 1;
}

// Write what has changed: the rings from the first that moved to the end, and the end (to the ball) every frame.
const _side = { x: 0, z: 0 };
function sideAt(W, j, ex, ez) {
  const n = W.n, ax = W.x[Math.max(0, j - 1)], az = W.z[Math.max(0, j - 1)], bx = j + 1 < n ? W.x[j + 1] : ex, bz = j + 1 < n ? W.z[j + 1] : ez;
  let dx = bx - ax, dz = bz - az; const l = Math.hypot(dx, dz); if (l < 1e-5) { dx = 1; dz = 0; } else { dx /= l; dz /= l; }
  _side.x = dz; _side.z = -dx; return _side;
}
function ring(P, Nn, j, x, y, z, sx, sz, k = 1) {
  const o = j * 9, w = HW * k, h = RIDGE * k;
  P[o] = x + sx * w; P[o + 1] = y; P[o + 2] = z + sz * w; P[o + 3] = x; P[o + 4] = y + h; P[o + 5] = z; P[o + 6] = x - sx * w; P[o + 7] = y; P[o + 8] = z - sz * w;
  Nn[o] = sx * 0.7; Nn[o + 1] = 0.71; Nn[o + 2] = sz * 0.7; Nn[o + 3] = 0; Nn[o + 4] = 1; Nn[o + 5] = 0; Nn[o + 6] = -sx * 0.7; Nn[o + 7] = 0.71; Nn[o + 8] = -sz * 0.7;
}
function draw(B, W, E, going, r, fx, fz) {
  const g = B.strand.geometry, Pa = g.attributes.position, Na = g.attributes.normal, P = Pa.array, Nn = Na.array, y = W.y + LIFT;
  let rings, lo = W.all ? 0 : W.lo == null ? W.n - 1 : Math.min(W.lo, W.n - 1);
  W.all = false; W.lo = null;
  if (!going) {
    // its points, then the two at the ball: down on the floor at the ball's foot, and up onto the ball
    const ex = W.cx, ez = W.cz;
    for (let j = Math.max(0, lo); j < W.n; j++) { const sd = sideAt(W, j, ex, ez); ring(P, Nn, j, W.x[j], y, W.z[j], sd.x, sd.z); }
    const sx = fz, sz = -fx, b = B.side, n = W.n;
    ring(P, Nn, n, ex, y, ez, sx, sz);
    ring(P, Nn, n + 1, E.x + fx * b * 0.78 * r, W.y + r * 0.34, E.z + fz * b * 0.78 * r, sx, sz, 0.9);
    rings = n + 2; lo = Math.max(0, Math.min(lo, n - 1));
    B.going = 0;
  } else {
    // reeled back to the wall, from its end, as the ball comes apart (the start of it, under the frame, goes last)
    const Q = E.going, f = 1 - sm(Q.t / Math.max(0.5, Q.T * 0.92)), len = W.s[W.n - 1] * f;
    if (!B.going) { B.going = 1; lo = 0; }
    let n = 1; while (n < W.n && W.s[n] < len) n++;
    if (len <= 0.02 || W.n < 2) { g.setDrawRange(0, 0); return; }
    const j = Math.min(n, W.n - 1), sg = Math.max(1e-5, W.s[j] - W.s[j - 1]), t = Math.min(1, (len - W.s[j - 1]) / sg);
    const ex = W.x[j - 1] + (W.x[j] - W.x[j - 1]) * t, ez = W.z[j - 1] + (W.z[j] - W.z[j - 1]) * t;
    const keep = W.n; W.n = j;      // (the points up to the end as it is now, then the end itself)
    lo = Math.max(0, Math.min(lo, j - 2));
    for (let q = lo; q < j; q++) { const sd = sideAt(W, q, ex, ez); ring(P, Nn, q, W.x[q], y, W.z[q], sd.x, sd.z); }
    const sd = sideAt(W, j - 1, ex, ez); ring(P, Nn, j, ex, y, ez, sd.x, sd.z, 0.85);
    W.n = keep; rings = j + 1; lo = Math.max(0, j - 2);
  }
  const from = lo * 9, count = Math.max(0, rings * 9 - from);
  Pa.clearUpdateRanges(); Na.clearUpdateRanges(); Pa.addUpdateRange(from, count); Na.addUpdateRange(from, count);
  Pa.needsUpdate = true; Na.needsUpdate = true;
  g.setDrawRange(0, Math.max(0, rings - 1) * 12);
}
