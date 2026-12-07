// William Sidney Mount, Bar-room Scene (1835), Gallery 161. The word: hat.
//
// A country tavern, its bare boards and plain plaster walls in a clear warm light from the left. In the middle a man
// in a torn grey coat dances, his back to us, a tin cup up in his hand; men sit round on rush chairs and urge him on,
// an old man with a pipe, a boy in a red cap; and in the far corner by the door a man stands apart with his cane. The
// museum's note: Mount was one of the first Americans to paint everyday life, his scenes "rich in narrative and
// humor"; here "the seated men encourage the drunken dance of the central figure, whose tattered clothes and inebriated
// state suggest a less fortunate position", and "the figure in the back corner, likely a free Black man, also
// frequents the tavern but does not participate fully or equally in this 1830s community."
//
// So who is in it decides what may move. The dancer is poor, drunk and the joke of the room: he is not brought out and
// his dance is not played, not as a figure, a shadow or a beat. The boy is a child. The men who urge him on are doing
// it at his expense, so their clapping is not played either. The man in the corner the museum reads as kept apart, and
// the show does not speak for him: nothing is put near his side of the picture, no light, no door, and the hat keeps to
// the left half of the floor, where it lies in the picture, from first to last. They all stay in
// the picture as Mount painted them, and nothing of the drink (the jug, the tin cup, the bottles), the pipe or the axe
// comes out. What is left is the room itself and what lies on its floor. And on the floor, at the left, by the foot of
// a chair, lies a hat: a dark beaver with a low bell crown, the hat of the man in the long pale coat, who has taken it off. It lies on
// its side, as a hat put down in a hurry does, which is the one way a hat can move by itself: it rolls.
//
// Look, and his floor is laid out under the left half of the picture, board by board from the middle to either side,
// with a soft knock now and then: narrow pale boards, fawn going to grey, running out from the wall into the room as they
// run in his, each its own length and tone, the joints fine and faint, the grain long drags of lighter and darker
// paint, and his warm light lying on them in a pool where the hat is. The hat lies on it as it lies in the picture,
// under the left of the frame, its crown to the right. A board creaks. It rocks, a little and then more, and goes: on
// the edge of its brim, round towards its crown as a hat must, out towards you, lolloping as the curl of its brim comes
// under it, its open side towards you as it comes past and its lining showing, then on round, once, at one even turn,
// back to where it lay, slowing. And as it slows it comes up: over the edge of its brim that is on the floor, the crown
// rising, with a soft knock as the brim lands; then round and round on that edge as a spun coin goes, faster and faster,
// leaning less and less, rattling on the boards, and down flat with a last soft clack: standing, right way up, as a hat
// set down on a table, where it lay, under the left of the picture. The eye goes up to where it came from. While you keep looking it
// stands there. When you stop, it goes over on its side again, as it lies in the picture, and the hat and the boards go,
// the furthest boards first. While the toy is near it all stays: drive into the hat and it goes over, away from you,
// rolls off round its crown (kept to his boards, on the left), knocks off the skirting or the toy, and stands itself up again.
//
// Made, as he made it, in his light. The hat is two and a half times life (his low bell crown, the band, the brim
// curled up at the sides and let down at front and back), with his light painted into it from the upper left and in
// front, as in the picture, not the room's: the felt a warm dark brown-grey, lighter where it turns to the light, a
// grey-olive sheen on its shoulders, the lining a warm dark brown, the leather band paler at the opening; and over the
// form lie some six hundred soft touches of paint in his browns and grey-olive lights, long ones up the crown as his
// brush went, and round the turn of the top and the brim's edge they reach past it, so its outline is his touches,
// broken and lost, not a turned edge. Its shadow lies on the boards to the right and back, as
// every shadow in the picture does. Its sounds are the boards and the felt: soft knocks, a creak, the low roll of the
// brim, the rattle and the clack. There is no music: the picture's only music is the one this show will not play.
// With "Reduce motion and flashing" it rocks less, goes round on its brim at half the speed and every sound is softer;
// nothing flashes at any setting.
//
// Where it stands: alone on the east wall of 161; the seven other living pictures in the room are on the west wall,
// twenty-three metres away, and nothing of theirs comes near. The boards reach from 1.3 m left of the picture's middle
// to under its middle, and 1.3 m out; the hat's round keeps between 0.26 and 0.9 m out and left of the middle, and it
// stands where it lay. It is never higher than 0.61 m (on its side), and the frame begins at 1.25 m, so nothing is ever in front of
// a picture, and a rolling hat is kept off the wall. Nothing is solid to the toy. Two draw calls: the boards (one shader)
// and the hat (one mesh). It is built a slice at a time (L.slices). The hat also gets out (src/escape/tophat.js); while
// it is out the boards are laid and nothing is on them.
//
// What it leaves out, and why: every person in the picture, the dance and the clapping, the drink and the man apart in
// the corner, because the scene's joke is at the expense of a poor man the worse for drink, and none of that is for a
// show to repeat or to answer for; it keeps to the one thing on the floor that no one is laughing at.

import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp } from '../paintlife.js';

const PI = Math.PI, TAU = PI * 2;

// ------------------------------------------------------------------ the hat --
// A bell-crowned beaver of the 1830s, in life metres (the mesh is scaled S): the crown's profile from the brim up, the
// band, the brim with its sides curled up and its front and back let down a little, and its bound edge.
export const S = 2.5;                                                        // two and a half times life, on the floor in front of you
const RC = 0.077, RB = 0.121, HH = 0.146, RT = 0.087;                       // band radius, brim edge, crown height, top edge
const OVAL = 0.93, OVB = 0.965;                                              // the crown is oval (side to side), the brim less so
// his low bell: in at the band, waisted a little, out to a wide top with a soft round edge
const CROWN = [[0.0768, 0], [0.0762, 0.012], [0.0752, 0.03], [0.0748, 0.045], [0.0758, 0.065], [0.0785, 0.088], [0.0818, 0.108], [0.0846, 0.124], [0.0866, 0.134], [0.0874, 0.14], [0.0866, 0.1442], [0.083, 0.1458], [0.06, 0.1466], [0.03, 0.147], [0, 0.1471]];
const BAND = [0.004, 0.031];
// lying on its side it rests on the edge of its brim and the edge of its crown's top, so its axis dips this much
// towards the crown; standing, on its brim
const BETA = Math.atan2(RB - RT, HH), LIE = PI / 2 + BETA;
const R_S = RB * S;                                                          // the brim's reach, scaled
// (for the hat that gets out, src/escape/tophat.js: the same hat)
export const HAT = { S, RB, HH, BETA, LIE, R: R_S, reach: th => S * RB * Math.hypot(Math.sin(th) * OVB, Math.cos(th)) };

const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
function crownR(y) {                                                         // the crown's radius at height y (life)
  for (let i = 1; i < CROWN.length; i++) if (y <= CROWN[i][1]) { const a = CROWN[i - 1], b = CROWN[i], k = (y - a[1]) / Math.max(1e-6, b[1] - a[1]); return a[0] + (b[0] - a[0]) * k; }
  return 0;
}
function brimAt(th, q, out) {                                                // a point of the brim (q 0 at the crown, 1 at its edge)
  const side = Math.sin(th) ** 2, rho = RC + (RB - RC) * q, ov = OVAL + (OVB - OVAL) * Math.min(1, q * 3);
  const y = 0.021 * side * Math.pow(q, 2.1) - 0.0045 * (1 - side) * q;
  return out.set(rho * Math.sin(th) * ov, y, rho * Math.cos(th));
}

// The hat's geometry (life metres, non-indexed): position, normal, color (a tone, multiplied into the felt) and aP
// (x: 0 crown, 1 brim, 2 a touch of paint; y, z: for the brim how far out, for a touch its corner; w: a seed).
export function hatGeometry(rand) {
  const parts = [];
  const put = (g, kind, tone = 1) => {
    if (g.index) g = g.toNonIndexed();
    const n = g.attributes.position.count, c = new Float32Array(n * 3), p = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { c[i * 3] = c[i * 3 + 1] = c[i * 3 + 2] = tone; p[i * 4] = kind; p[i * 4 + 1] = kind === 1 ? g.userData.q[i] : 0; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('aP', new THREE.BufferAttribute(p, 4));
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color', 'aP'].includes(k)) g.deleteAttribute(k);
    parts.push(g);
  };
  // the crown, sides and top in one turned surface (its inside is the lining)
  {
    const g = new THREE.LatheGeometry(CROWN.map(([r, y]) => new THREE.Vector2(r, y)), 56);
    const P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) { P.setX(i, P.getX(i) * OVAL); const nx = N.getX(i) / OVAL, ny = N.getY(i), nz = N.getZ(i), l = Math.hypot(nx, ny, nz) || 1; N.setXYZ(i, nx / l, ny / l, nz / l); }
    put(g, 0);
  }
  // the brim
  {
    const NS = 72, NR = 7, pos = [], qs = [], idx = [], v = new THREE.Vector3();
    for (let i = 0; i <= NS; i++) for (let j = 0; j <= NR; j++) { const q = j / NR; brimAt(i / NS * TAU, q, v); pos.push(v.x, v.y, v.z); qs.push(q); }
    for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = a + NR + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    // (its top faces up: the winding above makes it so; the q of each corner kept for the shader)
    const ix = g.index.array; g = g.toNonIndexed(); g.userData.q = Array.from(ix, k => qs[k]);
    put(g, 1);
  }
  // his touches: soft dabs lying on it, long ones up the crown as his brush went, round ones on the top, along the brim;
  // in his warm browns and grey-olive lights as well as the felt's own dark, and the ones at the turn of the top and at the
  // brim's edge reach past it, so that the hat's outline is his touches, broken and lost, not a turned edge
  {
    const list = [], n = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3(), p = new THREE.Vector3(), q0 = new THREE.Vector3(), q1 = new THREE.Vector3();
    const WARM = [1.1, 1.0, 0.88], OLIVE = [1.0, 1.04, 0.92], tint = (k, c) => [k * c[0], k * c[1], k * c[2]];
    const tone = () => { const r = rand(); return r < 0.08 ? tint(1.1 + rand() * 0.08, OLIVE) : r < 0.34 ? tint(0.99 + rand() * 0.07, WARM) : r < 0.6 ? tint(0.87 + rand() * 0.06, WARM) : tint(0.93 + rand() * 0.06, WARM); };
    const add = (pp, nn, tt, w, l, c, lift = 0.0018) => list.push({ p: pp.clone(), n: nn.clone().normalize(), t: tt.clone().normalize(), w, l, c, lift });
    const side = (th, y, w, l, c, lift) => {
      const r = crownR(Math.min(y, HH - 0.004)), dr = (crownR(Math.min(y + 0.004, HH - 0.002)) - crownR(Math.max(0, y - 0.004))) / 0.008;
      p.set(r * Math.sin(th) * OVAL, y, r * Math.cos(th)); n.set(Math.sin(th) / OVAL, -dr, Math.cos(th)); t.set(dr * Math.sin(th) * OVAL, 1, dr * Math.cos(th));
      add(p, n, t, w, l, c, lift);
    };
    for (let i = 0; i < 300; i++) {
      const w = 0.012 + rand() * 0.011, l = 1.8 + rand() * 1.3, hl = w / 2 * l, th = rand() * TAU, y = 0.032 + hl + rand() * Math.max(0, HH - 0.04 - 2 * hl);
      side(th, y, w, l, tone());
    }
    // (round the turn of the top: standing up past it, a broken edge against whatever is behind)
    for (let i = 0; i < 70; i++) { const w = 0.01 + rand() * 0.008, l = 1.3 + rand() * 0.5, th = (i + rand() * 0.8) / 70 * TAU; side(th, HH - 0.007 - w * l * 0.5 + 0.004 + rand() * 0.002, w, l, tone(), 0.0022); }
    for (let i = 0; i < 46; i++) {
      const w = 0.014 + rand() * 0.012, l = 1.3 + rand() * 0.5, a = rand() * TAU, r = Math.sqrt(rand()) * 0.082; p.set(r * Math.sin(a) * OVAL, HH + 0.0005, r * Math.cos(a)); n.set(0, 1, 0); t.set(Math.cos(a + 1.2 * rand()), 0, -Math.sin(a + 1.2 * rand()));
      add(p, n, t, w, l, tone());
    }
    // the brim: along it, and round its edge in place of a bound rim, each lying a little past it
    for (let i = 0; i < 100; i++) {
      const th = rand() * TAU, q = 0.22 + rand() * 0.55;
      brimAt(th, q, p); brimAt(th, q + 0.04, q0); brimAt(th + 0.02, q, q1);
      const dq = q0.clone().sub(p), dt = q1.clone().sub(p); n.crossVectors(dt, dq);
      if (n.y < 0) n.negate();
      add(p, n, dt, 0.009 + rand() * 0.007, 1.8 + rand() * 1.0, tone());
    }
    for (let i = 0; i < 84; i++) {
      const th = (i + rand() * 0.7) / 84 * TAU, q = 0.93 + rand() * 0.06;
      brimAt(th, q, p); brimAt(th, q + 0.04, q0); brimAt(th + 0.02, q, q1);
      const dq = q0.clone().sub(p), dt = q1.clone().sub(p); n.crossVectors(dt, dq);
      if (n.y < 0) n.negate();
      const r = rand(), c = r < 0.3 ? tint(1.2 + rand() * 0.2, OLIVE) : tone();      // (the bound edge, catching his light here and there)
      add(p, n, dt, 0.008 + rand() * 0.006, 2.2 + rand() * 1.2, c, 0.0015);
    }
    const P = new Float32Array(list.length * 18), N = new Float32Array(list.length * 18), C = new Float32Array(list.length * 18), A = new Float32Array(list.length * 24);
    const Q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
    list.forEach((d, i) => {
      b.crossVectors(d.n, d.t).normalize(); t.crossVectors(b, d.n).normalize();
      const seed = rand();
      Q.forEach(([qx, qy], j) => {
        const o = i * 18 + j * 3, w = d.w / 2, l = w * d.l;
        P[o] = d.p.x + b.x * qx * w + t.x * qy * l + d.n.x * d.lift; P[o + 1] = d.p.y + b.y * qx * w + t.y * qy * l + d.n.y * d.lift; P[o + 2] = d.p.z + b.z * qx * w + t.z * qy * l + d.n.z * d.lift;
        N[o] = d.n.x; N[o + 1] = d.n.y; N[o + 2] = d.n.z; C[o] = d.c[0]; C[o + 1] = d.c[1]; C[o + 2] = d.c[2];
        A[i * 24 + j * 4] = 2; A[i * 24 + j * 4 + 1] = qx; A[i * 24 + j * 4 + 2] = qy; A[i * 24 + j * 4 + 3] = seed;
      });
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
    g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('aP', new THREE.BufferAttribute(A, 4));
    parts.push(g);
  }
  // one geometry
  let count = 0; for (const g of parts) count += g.attributes.position.count;
  const out = new THREE.BufferGeometry(), names = { position: 3, normal: 3, color: 3, aP: 4 };
  for (const [k, sz] of Object.entries(names)) { const arr = new Float32Array(count * sz); let o = 0; for (const g of parts) { arr.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new THREE.BufferAttribute(arr, sz)); }
  for (const g of parts) g.dispose();
  return out;
}

// The hat's paint: his light painted into it (a light from the upper left and in front, as in the picture: uLd, in the
// world), not the room's. Black felt is a dark warm grey where it turns to the light, with a cool grey sheen on its
// shoulders; the band a little cooler and glossier; the brim's bound edge catching the light; the inside a warm dark
// brown, the leather sweatband paler at the opening. uK fades it in and out, a fine dither, as a solid thing dissolves.
export function hatMaterial(col, uLd, { floorY = 0 } = {}) {
  const u = {
    uLd: { value: uLd }, uK: { value: 1 }, uFloor: { value: floorY },
    uGone: { value: 0 }, uLamp: { value: 0 },
    uDark: { value: col('#17120e', 0.1) }, uMid: { value: col('#2a221b', 0.1) }, uLit: { value: col('#463c31', 0.1) }, uSheen: { value: col('#6d6a56', 0.1) },
    uLin: { value: col('#2b1e15', 0.12) }, uLeath: { value: col('#56402b', 0.15) }, uBoard: { value: col('#6e5a44', 0.2) },
  };
  // (drawn with the transparent things, after the gallery's lamp pools, though nothing of it is see-through: a pool's
  // polygon offset otherwise lands its light on the edge of a brim that stands a centimetre off the floor; give it
  // renderOrder 6)
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false, transparent: true, depthWrite: true });
  m.forceSinglePass = true;      // (one draw, not three's back-then-front pair: it is opaque, and the depth test sorts it)
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute vec4 aP;\nvarying vec4 vP; varying vec3 vWN; varying vec3 vLoc;\n' + sh.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vP = aP; vLoc = position;\n#ifdef USE_BATCHING\n  vWN = normalize(mat3(modelMatrix) * mat3(batchingMatrix) * normal);\n#else\n  vWN = normalize(mat3(modelMatrix) * normal);\n#endif');
    sh.fragmentShader = 'uniform vec3 uLd, uDark, uMid, uLit, uSheen, uLin, uLeath, uBoard; uniform float uK, uFloor, uGone, uLamp;\nvarying vec4 vP; varying vec3 vWN; varying vec3 vLoc;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `
  {
    // a touch: a soft dab, its edge broken by the bristles
    if (vP.x > 1.5) {
      vec2 d = vP.yz; float a = atan(d.y, d.x);
      float e = 0.78 + 0.1 * sin(a * 2.0 + vP.w * 31.0) + 0.06 * sin(a * 5.0 + vP.w * 57.0) + 0.05 * sin(d.y * 9.0 + vP.w * 13.0);
      if (length(d * vec2(1.0, 0.92)) > e) discard;
    }
    // fading in and out: a fine ordered dither
    if (uK < 0.999) { vec2 bq = mod(floor(gl_FragCoord.xy), 4.0); float bt = (mod(bq.x + bq.y * 2.0, 4.0) * 4.0 + mod(bq.x * 3.0 + bq.y, 4.0) + 0.5) / 16.0; if (uK < bt) discard; }
    // (out in the building, going home: specks of it go, as every escapee's do)
    if (uGone > 0.0) { vec2 gq = floor(gl_FragCoord.xy / 2.0); if (fract(sin(dot(gq, vec2(12.9898, 78.233))) * 43758.5453) < uGone * 1.02) discard; }
    // (a touch lies on the outside and takes the normal it was given; the turned surfaces, seen from behind, are their insides)
    vec3 N = normalize(vWN); bool back = !gl_FrontFacing && vP.x < 1.5; if (back) N = -N;
    vec3 V = normalize(cameraPosition - lifeP);
    float d = dot(N, uLd);
    vec3 c;
    if (back && vP.x < 0.5) {
      // the inside of the crown: the lining, darker the deeper; the sweatband round the opening
      float deep = smoothstep(0.0, 0.16, vLoc.y);
      c = mix(uLin, uDark * 0.7, deep * 0.85) * (0.75 + 0.35 * smoothstep(-0.4, 0.8, -dot(N, uLd)));
      c = mix(c, uLeath * (0.6 + 0.4 * smoothstep(-0.3, 0.7, -d)), (1.0 - smoothstep(0.022, 0.03, vLoc.y)) * 0.85);
    } else {
      c = mix(uDark, uMid, smoothstep(-0.35, 0.35, d));
      c = mix(c, uLit, smoothstep(0.3, 0.95, d));
      // the sheen of the felt, broad, on the shoulders that turn to the light and to you
      float sp = pow(max(dot(N, normalize(uLd + V)), 0.0), 7.0);
      c += uSheen * sp * 0.42;
      // the band: cooler, a ribbed silk, a narrower gleam
      if (vP.x < 0.5 && vLoc.y > ${BAND[0].toFixed(3)} && vLoc.y < ${BAND[1].toFixed(3)}) { c = mix(c, uDark * 0.8, 0.45) + uSheen * pow(max(dot(N, normalize(uLd + V)), 0.0), 16.0) * 0.5 * (0.7 + 0.3 * sin(vLoc.y * 2400.0)); }
      // the brim's bound edge catches the light; its underside is in shade
      if (vP.x > 0.5 && vP.x < 1.5) { c = mix(c, uLit * 1.15 + uSheen * 0.2, smoothstep(0.93, 1.02, vP.y) * smoothstep(-0.2, 0.6, d)); if (back) c *= 0.72; }
      c *= vColor;
      // the boards' warm light coming back up into whatever faces down
      c += uBoard * 0.16 * max(0.0, -N.y);
    }
    // darker where it nears the floor
    c *= mix(0.62, 1.0, smoothstep(0.0, 0.07, lifeP.y - uFloor));
    // (out in the building, in a robot's lamp: the felt takes its light)
    c = c * (1.0 + 1.6 * uLamp) + uSheen * 0.12 * uLamp;
    diffuseColor.rgb = c;
  }`);
  };
  m.customProgramCacheKey = () => 'mount-hat';
  return m;
}

// ------------------------------------------------------------------ the floor --
// His boards, as they run in his room: out from the wall into the room, narrow, pale fawn-grey, each its own length and
// tone, the joints faint, the grain a long drag of lighter and darker along each; his warm light lying in a pool where
// the hat is, and the hat's shadow on them, cast to the right and back as every shadow in the picture is. Only as much
// floor as the hat needs: under the left half of the picture, where his hat lies, and a little way beyond.
const BW = 0.17, FU = -0.52;             // a board's width (as the hat is, two and a half times his); the floor's middle, along the wall

// The path it rolls, (u, out) of the point of its brim that is on the floor: once round a circle on the left half, out
// towards you and round, from where it lies (its crown to the right and a little out, as in the picture, under the
// left of the frame) back to the same place. A round, so it turns at one even rate, never faster.
const RING = { u: -0.43, o: 0.58, r: 0.32, a0: 210 * PI / 180 };
const PATH = Array.from({ length: 25 }, (_, i) => { const a = RING.a0 - i / 24 * TAU; return [RING.u + RING.r * Math.cos(a), RING.o + RING.r * Math.sin(a)]; });
const T_R1 = 2.15, T_R2 = 2.58, T_ROLL = 3.2, D_ROLL = 2.9, T_SET = T_ROLL + D_ROLL, D_SET = 1.9;
const UP = 0.36, LEAN = 0.3;             // (of the settle: the part spent coming up onto its brim; how far it leans then, radians)
const V_END = 0.34, RHO = 0.5, PIVOT = 0.3;         // (m/s as it ends its roll; for the toy's pushes, the round it rolls on; how much of a true pivot over its brim's edge it makes coming up, so that it stands where it lay)

// a few points round its brim and its crown's top, scaled (to keep it off the wall)
const RIMS = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; RIMS.push(new THREE.Vector3(Math.sin(a) * RB * OVB, 0, Math.cos(a) * RB).multiplyScalar(S), new THREE.Vector3(Math.sin(a) * RT * OVAL, HH, Math.cos(a) * RT).multiplyScalar(S)); }
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion(), _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _e = new THREE.Euler(), _Y = new THREE.Vector3(0, 1, 0), _X = new THREE.Vector3(1, 0, 0);
const wrapA = a => Math.atan2(Math.sin(a), Math.cos(a));

lifeFor(30709, {
  title: /^Bar-room Scene/,
  word: 'hat',
  stage: { out: 1.2, half: 1.1, cam: { dist: 2.5, height: 1.25, side: -0.18, fov: 60, lookU: -0.22, lookOut: 0.45, lookH: 0.95, floorOut: 1.05 } },
  wake: 2, ret: 2.4,
  linger: { near: 3.6, max: 32 },

  build(L) {
    this.done = false; this.ready = false;
    const job = L.slices(this.make(L), () => this.finished(L));
    this.finish = () => job.finish();
  },
  finished(L) {
    this.done = true; this.ready = true;
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && G.camera && L.group) {
      const was = L.group.visible; L.group.visible = true; this.hat.visible = this.floor.visible = true;
      const p = G.warm ? G.warm(L.group) : r.compileAsync ? r.compileAsync(L.group, G.camera, G.scene) : null;
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2500); }
      L.group.visible = was;
    }
    this.rest(L);
  },
  live() { return this.done === true && this.ready !== false; },

  *make(L) {
    const P = L.pal, CC = new Map(), col = (h, a = 0.22) => { const k = h + '|' + a; let c = CC.get(k); if (!c) CC.set(k, c = P.near(h, a)); return c.clone(); };
    // his light, in the world: from the upper left, and from in front of the picture
    const lu = -0.55, lo = 0.5, ly = 0.78, ll = Math.hypot(lu, lo, ly);
    this.Ld = new THREE.Vector3((L.tx * lu + L.nx * lo) / ll, ly / ll, (L.tz * lu + L.nz * lo) / ll);
    this.v3 = new THREE.Vector3(); this.qq = new THREE.Quaternion();

    // ---------------------------------------------------------- the boards
    {
      const u = this.fu = {
        uO: { value: L.floor(0, 0) }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) }, uGrow: { value: 0 },
        uHat: { value: new THREE.Vector4(0, 0, 0, 0) }, uHatC: { value: new THREE.Vector4(1, 0, 0, 0) },
        uB0: { value: col('#6a5f52', 0.1) }, uB1: { value: col('#817566', 0.1) }, uB2: { value: col('#978b79', 0.1) }, uB3: { value: col('#4a3f33', 0.1) },
      };
      const g = new THREE.PlaneGeometry(3.6, 2.3 + L.wall); g.rotateX(-Math.PI / 2);
      const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false });
      m.onBeforeCompile = sh => {
        Object.assign(sh.uniforms, u);
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', `#include <common>
uniform vec3 uO; uniform vec4 uAx; uniform float uGrow; uniform vec4 uHat, uHatC; uniform vec3 uB0, uB1, uB2, uB3; vec3 fCol; float fA;
float bh1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float bh2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float bvn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(bh2(i), bh2(i + vec2(1.0, 0.0)), f.x), mix(bh2(i + vec2(0.0, 1.0)), bh2(i + vec2(1.0, 1.0)), f.x), f.y); }`)
          .replace('#include <map_fragment>', `#include <map_fragment>
{
  vec2 lq = lifeP.xz - uO.xz; float su = dot(lq, uAx.xy), so = dot(lq, uAx.zw);
  // the boards run out from the wall; each its own length, ends cut square, the further from the middle the shorter
  float jf = (su - ${FU.toFixed(3)} + 2.0 * ${BW.toFixed(3)} * 40.0) / ${BW.toFixed(3)}; float j = floor(jf), fo = fract(jf);
  float bu = (j + 0.5) * ${BW.toFixed(3)} - 2.0 * ${BW.toFixed(3)} * 40.0, hj = bh1(j + 3.7), hj2 = bh1(j + 9.1);
  float span = 1.0 - pow(bu / 0.74, 2.0);
  float len = span > 0.0 ? 1.18 * sqrt(span) + 0.16 * (hj - 0.5) : -1.0;
  if (len < 0.12 || so > len + 0.08) discard;
  // (each board's end is his paint running out along it: broken into streaks, not cut)
  float streak = bvn(vec2(fo * 9.0 + j * 3.3, so * 2.5)) * 0.7 + bvn(vec2(fo * 23.0 + j, so * 9.0)) * 0.3;
  float endA = smoothstep(0.0, 0.03, len - so + (streak - 0.5) * 0.16) * smoothstep(0.0, 0.3, span);
  // laid board by board, from the middle out to either side (and taken up the other way)
  float a = clamp((uGrow * 1.3 - abs(bu) / 0.8 - 0.12 * hj2) / 0.12, 0.0, 1.0) * endA;
  if (a <= 0.0) discard;
  // a butt joint here and there along a board
  float plank = 0.9 + 0.8 * hj2, pu = (so + hj * plank) / plank, fu = fract(pu), hk = bh2(vec2(j, floor(pu)));
  // the wood as he paints it: pale, greyed, each board its own tone, the grain long soft drags along it
  float tone = mix(0.93, 1.07, hk) * (0.97 + 0.06 * hj);
  float s1 = bvn(vec2(su * 26.0 + hk * 7.0, so * 1.1 + j)), s2 = bvn(vec2(su * 70.0 + j, so * 3.5 + hk * 5.0));
  vec3 c = mix(uB1, uB2, 0.2 + 0.45 * s1 + 0.2 * (s2 - 0.5)) * tone;
  c = mix(c, uB0, smoothstep(0.66, 0.95, bvn(vec2(fo * 3.0 + j * 5.0, so * 1.3 + hk * 9.0))) * 0.25);
  // the joints: fine, and as faint as his
  float jl = min(fo, 1.0 - fo) * ${BW.toFixed(3)}, je = min(fu, 1.0 - fu) * plank;
  c = mix(c, uB3, max((1.0 - smoothstep(0.0015, 0.006, jl)) * 0.32, (1.0 - smoothstep(0.0012, 0.005, je)) * 0.25));
  // a little darker at the board ends and the outer boards, as his floor is towards the corners
  c *= mix(0.8, 1.0, smoothstep(0.0, 0.35, len - so)) * mix(0.82, 1.0, smoothstep(0.0, 0.5, span));
  // his light: a warm pool where the hat is, from the left and in front
  float pool = exp(-pow((su + 0.42) / 0.62, 2.0) - pow((so - 0.55) / 0.5, 2.0));
  float lt = (0.62 + 0.36 * pool) * 0.72;                                    // (the gallery is lit for the night: his floor no brighter than its own)
  c *= lt * mix(vec3(1.0), vec3(1.08, 1.0, 0.86), pool);
  // the hat's shadow: lying, a long one along it with its cast to the right and back; standing, round under its brim
  vec2 p = vec2(su, so), hb = uHat.xy, cd = uHatC.xy, cp = vec2(-cd.y, cd.x), Ls = normalize(vec2(0.62, -0.5));
  vec2 m1 = hb + cd * 0.17, q1 = vec2(dot(p - m1, cd) / 0.22, dot(p - m1, cp) / 0.075);
  vec2 m1c = m1 + Ls * 0.17, q1c = vec2(dot(p - m1c, cd) / 0.28, dot(p - m1c, cp) / 0.2);
  float sh1 = max(1.0 - smoothstep(0.35, 1.0, length(q1)), (1.0 - smoothstep(0.15, 1.0, length(q1c))) * 0.62);
  vec2 m2c = hb + Ls * 0.19, q2c = vec2(dot(p - m2c, Ls) / 0.36, dot(p - m2c, vec2(-Ls.y, Ls.x)) / 0.25);
  float sh2 = max((1.0 - smoothstep(0.75, 1.08, length(p - hb) / ${R_S.toFixed(3)})) * 0.85, (1.0 - smoothstep(0.2, 1.0, length(q2c))) * 0.62);
  float sh = mix(sh1, sh2, uHat.z) * uHat.w;
  c *= 1.0 - 0.55 * sh;
  fCol = c; fA = a;
}`)
          .replace('#include <opaque_fragment>', '  outgoingLight = fCol; diffuseColor.a = fA;\n#include <opaque_fragment>');
      };
      m.customProgramCacheKey = () => 'mount-boards';
      const f = this.floor = new THREE.Mesh(g, m);
      L.floor(0, (2.3 - L.wall) / 2, f.position); f.position.y = L.y + 0.006; f.rotation.y = L.yawOut;
      f.renderOrder = 5; L.add(f);
    }
    yield;

    // ---------------------------------------------------------- the hat
    {
      const g = hatGeometry(() => L.rand());
      yield;
      const m = this.hm = hatMaterial(col, this.Ld, { floorY: L.y });
      const h = this.hat = new THREE.Mesh(g, m); h.scale.setScalar(S); h.renderOrder = 6; L.add(h);
    }
    yield;

    // ---------------------------------------------------------- the path, and where it ends
    {
      const c = this.path = new THREE.CatmullRomCurve3(PATH.map(([u, o]) => new THREE.Vector3(u, 0, o)), false, 'centripetal');
      c.arcLengthDivisions = 300; c.updateArcLengths(); this.len = c.getLength();
      const m = V_END * D_ROLL / this.len; this.fa = m - 2; this.fb = 3 - m;          // s(x) = len * (fa x³ + fb x²): from rest, V_END at the end
      // which way it spins (it turns towards its crown, always the same way on this path)
      const h0 = c.getTangentAt(0, new THREE.Vector3()), hw = this.toW(L, h0.x, h0.z, new THREE.Vector3()), cw = this.toW(L, h0.z, -h0.x, new THREE.Vector3());
      this.sgn = Math.sign(hw.z * cw.x - hw.x * cw.z) || 1;
      // the end of the roll, for the settle
      const E = this.endPose = {}; this.rollPose(L, this.len, E);
      const E2 = {}; this.rollPose(L, this.len - 0.01, E2);
      this.w0 = wrapA(E.psi - E2.psi) / (0.01 / V_END);
      const he = c.getTangentAt(1, new THREE.Vector3()); this.hEnd = [he.x, he.z];
    }
    this.pose = { bu: 0, bo: 0, by: 0, psi: 0, phi: LIE, sig: 0, vis: 0 };
    this.sim = { mode: 'stand', t: 0, v: 0, cu: 0, co: 0, h: [0, 0], c: [1, 0], hh: [0, 0], E: {}, w0: 0, v0: 0, ts: 1, calm: false };
    this.taps = 0; this.hidden = false;
  },

  // ---- where things are
  toW(L, du, dout, into) { return into.set(L.tx * du + L.nx * dout, 0, L.tz * du + L.nz * dout); },
  // the yaw that turns the hat's crown (lying) towards (cu, co), along and out of the wall
  yawTo(L, cu, co) { return Math.atan2(L.tx * cu + L.nx * co, L.tz * cu + L.nz * co); },
  // the crown's way, as (u, out), from a yaw
  crownOf(L, psi, into) { const x = Math.sin(psi), z = Math.cos(psi); into[0] = x * L.tx + z * L.tz; into[1] = x * L.nx + z * L.nz; return into; },
  // how far its brim reaches down from its middle where it touches (the brim is a little oval): a lollop as it rolls
  reach(th) { const s = Math.sin(th), c = Math.cos(th); return S * RB * Math.hypot(s * OVB, c); },

  // Rolling, at s metres along its path (s < 0: rocked back from where it lies).
  rollPose(L, s, P) {
    const c = this.path, h = _v, p = _w;
    if (s <= 0) { c.getPointAt(0, p); c.getTangentAt(0, h); p.addScaledVector(h, s); }
    else if (s >= this.len) { c.getPointAt(1, p); c.getTangentAt(1, h); p.addScaledVector(h, s - this.len); }
    else { c.getPointAt(s / this.len, p); c.getTangentAt(s / this.len, h); }
    const cu = h.z, co = -h.x, sb = Math.sin(BETA);                          // its crown, to the inside of the turn
    const sig = this.sgn * s / R_S, R = this.reach(sig);
    P.bu = p.x + cu * R * sb; P.bo = p.z + co * R * sb; P.by = R * Math.cos(BETA);
    P.psi = this.yawTo(L, cu, co); P.phi = LIE; P.sig = sig;
    return P;
  },
  // Settling: tau seconds after it began to (from the pose E, going h at v0, its crown going round at w0): it rises
  // onto its brim, going round faster and faster on the edge of it, and comes down flat with a last little clack.
  // Two beats. First it comes up onto its brim: it turns over the edge of the brim that is on the floor, which stays where
  // it is (so its middle comes away from where its crown was pointing), the crown rising, till it stands leaning a
  // little. Then it goes round on that edge as a spun coin does, faster and faster, leaning less and less, its brim
  // rattling on the boards, and comes down flat; its middle stays put while the edge that touches goes round.
  settlePose(L, tau, E, h, v0, w0, P, calm) {
    const x = clamp01(tau / D_SET), a = UP, lean = calm ? 0.2 : LEAN;
    const d = this.crownOf(L, E.psi, this._d || (this._d = [0, 0]));
    if (x < a) {
      const k = ease.inOut(x / a);
      P.phi = E.phi + (lean - E.phi) * k; P.psi = E.psi;
      P.sig = E.sig + this.sgn * (v0 / R_S) * tau * (1 - 0.5 * k);
    } else {
      const xb = (x - a) / (1 - a), sp = Math.sign(w0 || 1) * TAU * (calm ? 0.5 : 1);
      P.phi = lean * Math.pow(1 - xb, 0.8);
      P.psi = E.psi + sp * (1.0 * xb * xb + 1.6 * xb * xb * xb);
      P.sig = E.sig + this.sgn * (v0 / R_S) * D_SET * a * 0.5;
    }
    // (its middle comes away from where its crown pointed as it turns over the edge on the floor: PIVOT of a true pivot)
    const c = (Math.cos(E.phi) - Math.cos(x < a ? P.phi : lean)) * R_S * PIVOT;
    P.bu = E.bu + d[0] * c; P.bo = E.bo + d[1] * c;
    P.by = Math.max(0, R_S * Math.sin(P.phi)) + 0.0045 * S * (1 - Math.min(1, Math.sin(P.phi) * 4));
    P.x = x; P.up = x >= a;
    return P;
  },
  // A push tips it over: from standing (E) onto its side, its crown falling the way c (u, out) over tau seconds.
  tipPose(L, k, E, cu, co, P) {
    k = ease.inOut(k);
    const phi = E.phi + (LIE - E.phi) * k, psi = this.yawTo(L, cu, co);
    // it turns over the edge of its brim on that side, which stays where it was
    const R = R_S, cu0 = Math.cos(E.phi) * R;                              // (that edge from its middle, as it stood)
    const off = cu0 - Math.cos(phi) * R;
    P.bu = E.bu + cu * off; P.bo = E.bo + co * off; P.by = R * Math.sin(phi) + 0.0045 * S * (1 - Math.min(1, Math.sin(phi) * 4));
    // (from standing, its yaw and its spin are traded: the same hat, turned at once; tilted, it turns as it goes over)
    if (E.phi < 0.05) { P.psi = psi; P.sig = E.sig + wrapA(E.psi - psi); }
    else { P.psi = E.psi + wrapA(psi - E.psi) * k; P.sig = E.sig; }
    P.phi = phi;
    return P;
  },

  // Put the hat where the pose says, and its shadow on the boards.
  place(L, P) {
    const h = this.hat;
    _qa.setFromAxisAngle(_Y, P.psi); _qb.setFromAxisAngle(_X, P.phi); _q.setFromAxisAngle(_Y, P.sig);
    h.quaternion.copy(_qa).multiply(_qb).multiply(_q);
    // never into the wall: the nearest of its rims to the wall kept a few centimetres off it (a push can send it there)
    let near = 9; for (const s of RIMS) { _v.copy(s).applyQuaternion(h.quaternion); near = Math.min(near, _v.x * L.nx + _v.z * L.nz); }
    const gap = P.bo + near - 0.03;
    if (gap < 0) { P.bo -= gap; if (this.sim.mode === 'roll') { this.sim.co -= gap; this.bump = true; } }
    // and never over to the right half of the floor, under the man in the corner, however it is pushed
    if (this.sim.mode !== 'show' && P.bu > -0.12) { if (this.sim.mode === 'roll') this.sim.cu -= P.bu + 0.12; P.bu = -0.12; }
    L.floor(P.bu, P.bo, h.position); h.position.y = L.y + 0.008 + P.by;
    this.hm.userData.u.uK.value = P.vis;
    h.visible = P.vis > 0.004 && !this.hidden;
    const cr = this.crownOf(L, P.psi, this._c || (this._c = [0, 0]));
    this.fu.uHat.value.set(P.bu, P.bo, clamp01(1 - P.phi / LIE), this.hidden ? 0 : P.vis);
    this.fu.uHatC.value.set(cr[0], cr[1], 0, 0);
  },
  rest(L) { const P = this.pose; this.rollPose(L, 0, P); P.vis = 0; this.fu.uGrow.value = 0; this.floor.visible = false; this.hat.visible = false; this.sim.mode = 'stand'; },

  start(L, resumed) {
    this.off = 0;
    if (!this.live()) return;
    if (!resumed) { this.sim.mode = 'show'; this.taps = 0; this.knocks = 0; this.rolled = false; this.clacked = false; this.landed = false; this.creaked = false; }
  },
  back(L) {
    if (!this.done) return;
    const P = this.pose; this.from = { bu: P.bu, bo: P.bo, by: P.by, psi: P.psi, phi: P.phi, sig: P.sig, vis: P.vis };
    this.grow0 = this.fu.uGrow.value;
    // which way it goes over: standing, its crown to the right, as it lies in the picture; part way up, the way it leans
    this.tipC = P.phi < 0.05 ? [1, 0] : this.crownOf(L, P.psi, [0, 0]);
  },
  end(L) { if (this.done) this.rest(L); },
  reset(L) { if (this.done) this.rest(L); },

  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', calm = L.calm;
    if (this.done === false && L.quiet) this.finish();
    if (!this.live() && !(L.quiet && this.done === true)) { if (showing) this.off = L.t; return; }      // (not built yet: the picture still, and his time starts when it is)
    const P = this.pose, t = L.t - (showing && !L.quiet ? this.off || 0 : 0), floorLoud = !L.quiet && dt > 0, loud = floorLoud && !this.hidden;
    this.floor.visible = true;
    if (showing) {
      // ---- his floor, laid from under the picture outwards; the hat with it
      this.fu.uGrow.value = ease.out(ramp(t, 0.05, 1.9));
      P.vis = ease.smooth(ramp(t, 0.45, 1.25));
      if (floorLoud) this.layKnocks(L, t);
      if (t < T_SET) this.calmS = calm;
      if (t < T_ROLL) {
        // where it lies; then it rocks, a little and then more, and goes
        const r = (0.05 * Math.sin(PI * ramp(t, T_R1, T_R1 + 0.38)) - 0.085 * Math.sin(PI * ramp(t, T_R2, T_R2 + 0.6))) * (calm ? 0.6 : 1);
        this.rollPose(L, r, P);
        if (loud && !this.creaked && t > T_R1) { this.creaked = true; this.creak(L); }
      } else if (t < T_SET) {
        this.calmS = calm;      // (the setting as the spin begins holds for the spin: switched mid-spin, it does not jump)
        const x = (t - T_ROLL) / D_ROLL, s = this.len * (this.fa * x * x * x + this.fb * x * x);
        this.rollPose(L, s, P);
        if (loud && !this.rolled) { this.rolled = true; this.rumble(L); }
      } else {
        this.settlePose(L, t - T_SET, this.endPose, this.hEnd, V_END, this.w0, P, this.calmS);
        if (loud) this.rattle(L, P, this.endPose);
      }
      this.sim.mode = 'show';
    } else if (ph === 'linger') {
      this.fu.uGrow.value = 1; P.vis = 1;
      if (!this.hidden) this.play(L, dt, P, loud);
    } else if (ph === 'return') {
      const R = L.ret, F = this.from || P;
      // it goes over onto its side, as it lies in the picture; then it and the boards go, from the outside in
      if (F.phi < LIE - 0.02) { this.tipPose(L, ramp(R, 0.0, 0.32), F, this.tipC[0], this.tipC[1], P); }
      else Object.assign(P, F);
      P.vis = (F.vis == null ? 1 : F.vis) * (1 - ease.inOut(ramp(R, 0.38, 0.8)));
      this.fu.uGrow.value = (this.grow0 == null ? 1 : this.grow0) * (1 - ease.inOut(ramp(R, 0.42, 1)));
      if (loud && !this.fell && R > 0.25 && F.phi < LIE - 0.02) { this.fell = true; this.tap(L, 0.022, 150); }
    } else if (ph === 'after' || ph === 'off') {
      this.floor.visible = false; this.hat.visible = false; return;
    }
    if (ph !== 'return') this.fell = false;
    this.floor.visible = this.fu.uGrow.value > 0.002;
    this.place(L, P);
    L.voice().place();
    this.hidden = false;      // (while it is out in the building, src/escape/tophat.js says so again after every frame: hide)
  },

  // ---- the toy's turn: drive into it and it goes over, rolls round and stands itself up again
  play(L, dt, P, loud) {
    const sim = this.sim, veh = L.k.G.vehicle;
    if (sim.mode === 'show') sim.mode = 'stand';
    // (where the toy is, along and out of the wall: worked here, not with L.local, which makes an object a frame)
    const ex = veh.pos.x - L.cx, ez = veh.pos.z - L.cz, mu = ex * L.tx + ez * L.tz, mo = ex * L.nx + ez * L.nz;
    const vu = veh.vel.x * L.tx + veh.vel.z * L.tz, vo = veh.vel.x * L.nx + veh.vel.z * L.nz;
    const du = P.bu - mu, dO = P.bo - mo, dd = Math.hypot(du, dO) || 1, toward = (vu * du + vo * dO) / dd;
    const hit = dd < 0.62 && toward > 0.22 && Math.abs(veh.pos.y - L.y) < 0.4;
    const prev = P.psi;
    if (sim.mode === 'stand') {
      if (hit) {
        // over it goes, its crown away from the toy; it will roll off to the side the toy was going
        // (and a little towards the middle of his boards, so the round it rolls on is over them)
        const pu = FU - P.bu, po = 0.6 - P.bo, pl = Math.hypot(pu, po) || 1, cu0 = du / dd + 0.9 * pu / pl, co0 = dO / dd + 0.9 * po / pl, cl = Math.hypot(cu0, co0) || 1;
        sim.mode = 'tip'; sim.t = 0; sim.c[0] = cu0 / cl; sim.c[1] = co0 / cl;
        if (sim.c[1] < -0.3 && P.bo < 1.0) { sim.c[0] = pu < 0 ? -1 : 1; sim.c[1] = 0; }      // (pushed at the wall, it goes over along it)
        const psi = this.yawTo(L, sim.c[0], sim.c[1]); Object.assign(sim.E, P); sim.E.psi = psi; sim.E.sig = P.sig + wrapA(P.psi - psi);      // (standing, the same hat: its yaw and its spin traded)
        sim.v0 = Math.min(1.5, Math.max(0.55, toward * 1.05));
        // (the way the toy was going, unless that is into the wall)
        const sc = ts => { const hu = ts > 0 ? sim.c[1] : -sim.c[1], ho = ts > 0 ? -sim.c[0] : sim.c[0]; return hu * vu + ho * vo + (P.bo < 1.0 ? 3 * ho : 0); };
        sim.ts = sc(1) >= sc(-1) ? 1 : -1;
        if (loud) this.tap(L, 0.02, 170);
      }
      return;
    }
    if (sim.mode === 'tip') {
      sim.t += dt; this.tipPose(L, sim.t / 0.32, sim.E, sim.c[0], sim.c[1], P);
      if (sim.t >= 0.32) {
        // rolling: round its crown, which is to the inside of the turn (c is h turned a right angle, the ts way)
        sim.mode = 'roll'; sim.v = sim.v0; sim.h[0] = sim.ts * sim.c[1]; sim.h[1] = -sim.ts * sim.c[0];
        const sb = R_S * Math.sin(BETA); sim.cu = P.bu - sim.c[0] * sb; sim.co = P.bo - sim.c[1] * sb;      // the point of its brim on the floor
        sim.sg = this.spinSign(L, sim.h, sim.c); sim.sig = P.sig; sim.w = 0;
        if (loud) this.rumble(L, 2.2);
      }
      return;
    }
    if (sim.mode === 'roll') {
      if (hit && sim.v < toward) sim.v = Math.min(1.5, toward * 1.05);
      sim.v -= (0.32 + 0.18 * sim.v) * dt;
      // off the skirting, if it has rolled into the wall: it turns back out, slower, with a knock
      if (this.bump && sim.h[1] < 0) { sim.h[1] = -sim.h[1]; sim.v *= 0.7; if (loud) this.tap(L, 0.014, 160); }
      this.bump = false;
      // and off the toy, if it rolls into it standing there
      if (dd < 0.5) { const nu = du / dd, no = dO / dd, d = sim.h[0] * nu + sim.h[1] * no; if (d < 0) { sim.h[0] -= 2 * d * nu; sim.h[1] -= 2 * d * no; sim.v *= 0.8; if (loud) this.tap(L, 0.012, 175); } }
      // turning towards its crown; harder when it is heading off his boards (which lie under the left half of the picture)
      let k = 1 / RHO; const outw = sim.h[0] * (sim.cu - FU) + sim.h[1] * (sim.co - 0.55);
      if ((sim.cu > -0.15 || sim.cu < FU - 0.55 || sim.co > 0.95 || sim.co < 0.45) && outw > 0) k *= 3.2;
      // (and it never goes over to the right half: past the middle of the picture it is brought up short, as by a
      // board's edge, and turned back)
      if (sim.cu > -0.15 && sim.h[0] > 0) sim.v -= 1.6 * dt;
      let a = sim.ts * Math.max(0, sim.v) * k * dt;
      if (sim.cu > -0.15 && sim.h[0] > 0) a += (sim.h[1] >= 0 ? 1 : -1) * 3 * dt;      // (turned towards the left, the shorter way)
      const ca = Math.cos(a), sa = Math.sin(a), h0 = sim.h[0], h1 = sim.h[1];
      sim.h[0] = h0 * ca - h1 * sa; sim.h[1] = h0 * sa + h1 * ca;
      sim.c[0] = -sim.ts * sim.h[1]; sim.c[1] = sim.ts * sim.h[0];
      sim.cu += sim.h[0] * sim.v * dt; sim.co += sim.h[1] * sim.v * dt; sim.sig += sim.sg * sim.v * dt / R_S;
      const R = this.reach(sim.sig), sb = Math.sin(BETA);
      P.bu = sim.cu + sim.c[0] * R * sb; P.bo = sim.co + sim.c[1] * R * sb; P.by = R * Math.cos(BETA);
      P.psi = this.yawTo(L, sim.c[0], sim.c[1]); P.phi = LIE; P.sig = sim.sig;
      if (dt > 0) sim.w = wrapA(P.psi - prev) / dt;
      if (sim.v < V_END || sim.co < 0.36) {
        sim.mode = 'settle'; sim.t = 0; Object.assign(sim.E, P); sim.hh[0] = sim.h[0]; sim.hh[1] = sim.h[1]; sim.vv = Math.max(0, sim.v); sim.w0 = sim.w || 0.6; sim.calm = L.calm;
        this.taps = 0; this.clacked = false; this.landed = false;
      }
      return;
    }
    if (sim.mode === 'settle') {
      sim.t += dt; this.settlePose(L, sim.t, sim.E, sim.hh, sim.vv, sim.w0, P, sim.calm);
      if (loud) this.rattle(L, P, sim.E);
      if (sim.t >= D_SET) sim.mode = 'stand';
    }
  },
  spinSign(L, h, c) { const hw = this.toW(L, h[0], h[1], _v), cw = this.toW(L, c[0], c[1], _w); return Math.sign(hw.z * cw.x - hw.x * cw.z) || 1; },

  // ---- sounds: soft knocks as the boards go down, a creak, the roll on the boards, the rattle of its brim
  layKnocks(L, t) {
    const at = [0.3, 0.62, 0.9, 1.15, 1.42];
    while (this.knocks < at.length && t >= at[this.knocks]) { this.tap(L, 0.012 - this.knocks * 0.0012, 120 + this.knocks * 9); this.knocks++; }
  },
  tap(L, vol, f = 190) {
    const v = L.voice(), q = L.calm ? 0.6 : 1;
    v.note(f, 0.09, { vol: vol * q, type: 'sine', attack: 0.002 }); v.note(f * 2.7, 0.035, { vol: vol * 0.3 * q, type: 'triangle', attack: 0.002 });
  },
  creak(L) { const v = L.voice(); v.note(96, 0.5, { vol: 0.006, type: 'sawtooth', to: 82, attack: 0.08 }); v.note(143, 0.42, { vol: 0.004, type: 'sawtooth', to: 131, attack: 0.1, at: 0.05 }); },
  rumble(L, dur = D_ROLL) { L.k.synth.noise(dur, { vol: L.calm ? 0.008 : 0.012, lp: 230 }); },
  rattle(L, P, E) {
    // a knock as it comes up onto its brim; a tap each time the low side of the brim comes round, faster and faster; a
    // last soft clack
    if (P.up && !this.landed) { this.landed = true; this.tap(L, 0.02, 160); }
    const n = Math.floor(Math.abs(P.psi - E.psi) / PI);
    if (P.up && n > this.taps) { this.taps = n; this.tap(L, 0.005 + 0.012 * P.x, 200 + 40 * P.x); }
    if (P.x >= 1 && !this.clacked) { this.clacked = true; this.tap(L, 0.026, 150); }
  },
});
