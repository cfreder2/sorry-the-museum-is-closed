// Pierre-Jacques Volaire, The Eruption of Vesuvius (1771), Gallery 219. The word: spectacle.
//
// A long night picture with two lights in it. On the left the mountain throws up a fountain of fire into a great
// lit cloud of smoke, and a river of lava comes down its left flank and spreads over the plain in orange sheets
// with dark crust on them; on the right, over the Bay of Naples, a cold moon looks through a hole in the cloud
// and lays a pale road on the water, with a far island on the horizon. Between the two lights and in front of
// them it is all dark ground, and on that ground stand the people the picture is really about: three gentlemen in
// cocked hats on a rock, one with his arm up, a pale dog beside them, one sitting with his legs over the edge; a
// crowd on the headland in the middle, which is ochre on the side of the fire and dark on the side of the moon.
// The museum's own words for what they are doing are that they "observe the spectacle"; it says their small size
// is there to give the size of the mountain, and that pictures like this were sold to travellers who had come to
// see it. So the word is spectacle: a thing watched from a safe place, by people who came to watch.
// (Church's Cotopaxi in Gallery 161 has the word erupt and a column of smoke that goes up over its frame on a
// chord; Turner's Aosta has the avalanche and the thunder. This show's moment is neither a burst nor a bang: it
// is the second light. Munch's Girl by the Window in Gallery 245 has moonlight too, the only light in a private
// room, which a cloud takes away and gives back; here the moon is the second of two lights, it lies on water, a
// crowd turns to look at it, and once it is out no cloud crosses it.)
//
// Look at it and his night comes out under the picture: his sky on the wall beneath the frames, his dark ground
// over the floor, and the mountain heaving up out of it against the wall, on the left, under his mountain. A glow
// starts at its top, then the fountain: a spray of long strokes of fire, slow sparks thrown up and arching over,
// lit smoke rolling up and away to the left. The lava comes down the left flank, reaches the floor and creeps
// along the mountain's foot, crusting as it goes, rafts of dark drifting on it. Near you his rock has come up
// with a man sitting on its end; two gentlemen and their dog walk onto it out of the dark and stop, black against
// the lava with an orange edge; on the headland to the right his crowd stands small against the bay. The
// fountain sinks; for a moment the mountain holds its breath. Then it goes up as high as it can go under the
// picture, the smoke goes gold, clots of fire fall on the flank and lie there glowing, and the first gentleman
// puts his arm up at it. And while everyone is looking at that, the other light arrives: on the right the bay
// goes from black to pale, cloud on the wall takes a silver edge, a road of moonlight unrolls across the water
// from the wall towards you, straight under the painted moon, and everything dark gets a second edge, a cold one,
// on the side away from the fire. The second gentleman turns round and points up at the moon in the picture; so
// does one of the crowd; the dog's head goes round after its master's. While you keep looking the fountain
// breathes, the lava creeps and the moon's road glitters. When you stop, the fire dies down, the lava
// cools through red to black, the moon goes in, the land sinks and the night draws back under the picture.
//
// How it is made: three draw calls. The ground and the sky are one mesh with one shader: on the floor his dark
// earth with a ragged edge, the lava (a river along a line, its crust in rafts that drift down it, bright along
// the rafts' edges, its light on the ground beside it) and the bay with the shoals and the moon's road; on the
// wall under the frames his sky, with the ragged edge of the brush: night, the smoke with the fire in it on the
// left, the pale horizon and the moonlit cloud on the right. The land is a second: the mountain, the headland,
// the two rocks, a crag at the far left and the far island, all smooth height fields with their own clefts and
// gullies (nothing is faceted), painted in the shader: dark earth, lit warm from where the fire and the lava
// are, edged cold along the crests from where the moon is; the lava on the flank and the cinders are painted
// there too. (It is drawn after the gallery's own pool of light on the floor, so that light does not land along
// its foot.) Everything else is his touch, soft marks that face you, in one instanced mesh: the fountain's
// strokes and sparks (each lies along the way it is going), the smoke, the steam along the lava, the bush
// against the lava, and the people and the dog, each a few dark touches on a small frame of joints (a coat, a
// cocked hat, limbs that lie along their own direction), as he made them. Every dark mark takes an edge of each
// light on the side that faces it, from any camera. (The rule about a smooth body under a shell of dabs: there
// were dabs on the land, and on forms this dark and this small they read as things stuck on; the land is paint
// in the shader instead, and its outlines are broken by its own clefts.)
//
// Where it reaches. Nothing is solid and nothing stays out after the look. The ground lies from about 2.3 m left
// of the picture's middle to 2.2 m right of it and comes 1.9 m out from the wall; the sky on the wall is as wide
// and 0.88 m high. Nothing stands higher than that: the frame's rail is at 0.92 m and the canvas at 1.04 m, the
// Fuseli to the left comes down to 1.02 m and the Loutherbourg to the right to 0.99 m. The mountain is 0.43 m
// high and 0.33 m from the wall; its sparks top out at about 0.8 m, and the smoke runs along under the rails.
// The gentlemen on the rock are 19 cm tall, the crowd on the headland 11 to 12 cm, the dog 10 cm long. From the
// look camera nothing comes in front of any canvas.
//
// The sounds are the mountain's and one other: a low rumble and a hiss that rise and fall with the fountain
// (they swell, they do not bang), and, when the moon comes, three soft clear notes one after another, D, A and
// F sharp, ours and not a tune. With "Reduce motion and flashing" on (read as the show runs) the great fountain
// rises more slowly and not as high, the glow in the smoke follows it more slowly still, nothing flickers, the
// moon's road does not twinkle, the crust drifts at half speed and every sound is quieter and eased in. Nothing
// flashes at any setting.
//
// The people are his tourists: clothed, grown, at their ease, seen from behind as he shows them, doing what
// they do in the picture, which is look. Nobody runs and nobody is in danger; the fire stays on its mountain and
// the lava goes by behind the rock. The crowd on the headland is in the picture; that one of them points at the
// moon is the show's.
//
// What it does not do: the couple hurrying hand in hand across the lower middle of the picture stay in it, since
// brought out they would be two people running from a fire; nothing burns, nothing is thrown at the toy or the
// camera, no spark, ash or smoke leaves the mountain's own corner of the floor or comes near a canvas, no light
// is laid on the room, and nothing of it gets out into the building.

import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, canvasTexture } from '../paintlife.js';
import { strokes } from './brush.js';
import { score } from './stagecraft.js';

const TAU = Math.PI * 2;
const sm = (x, a, b) => ease.smooth(ramp(x, a, b));
const hash = (a, b) => { const q = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return q - Math.floor(q); };

// ---------------------------------------------------------------- the place (u along the wall, h up, o out from it)
// the land: middle (u, o), reach left/right and back/front, height, the grid (rings, spokes), and how its outline wanders
const MT = { k: 0, u: -0.6, o: 0.32, ax: [0.7, 0.98], az: [0.3, 0.36], H: 0.43, nr: 22, ns: 72, th0: 2.62, wob: [0.05, 1.0, 0.04, 2.2, 0.03, 0.4] };
const HILL = { k: 1, u: 0.44, o: 1.4, ax: [0.34, 0.56], az: [0.18, 0.19], H: 0.17, nr: 12, ns: 48, th0: 0, wob: [0.1, 0.4, 0.08, 1.9, 0.05, 3.0], gr: [0.05, 4, 0.7, 0.03, 9, 2.0] };
const ROCK = { k: 2, u: -1.0, o: 1.52, ax: [0.33, 0.3], az: [0.15, 0.17], H: 0.17, nr: 12, ns: 56, th0: 0, wob: [0.1, 2.0, 0.08, 0.3, 0.05, 1.1], gr: [0.12, 3.5, 0.4, 0.07, 8, 1.3] };
const STONE = { k: 3, u: -0.4, o: 1.58, ax: [0.2, 0.17], az: [0.1, 0.1], H: 0.08, nr: 8, ns: 36, th0: 0, wob: [0.14, 0.7, 0.1, 2.5, 0.06, 4.0], gr: [0.1, 3, 1.0, 0.06, 7, 0.2] };
const CRAG = { k: 4, u: -1.78, o: 1.04, ax: [0.26, 0.3], az: [0.22, 0.24], H: 0.46, nr: 16, ns: 56, th0: 0, wob: [0.1, 1.3, 0.08, 3.3, 0.06, 0.2], gr: [0.14, 3, 0.2, 0.08, 7, 2.2] };
const ISLE = { k: 5, u: 0.72, o: 0.035, ax: [0.36, 0.24], az: [0.07, 0.06], H: 0.09, nr: 5, ns: 24, th0: 0, wob: [0.05, 0, 0.04, 1, 0.02, 2] };
const LAND = [MT, HILL, ROCK, STONE, CRAG, ISLE];
const RISE = [[0.3, 1.55], [0.85, 1.7], [0.8, 1.6], [0.95, 1.65], [0.6, 1.65], [0.3, 1.2]];      // when each comes up
// (a rock's outline has corners in it: buttresses and clefts, where a sine is folded)
const fold = v => 1 - Math.abs(Math.sin(v));
const wobble = (m, th) => 1 + m.wob[0] * Math.sin(2 * th + m.wob[1]) + m.wob[2] * Math.sin(3 * th + m.wob[3]) + m.wob[4] * Math.sin(5 * th + m.wob[5]) + (m.gr ? m.gr[0] * (fold(m.gr[1] * th / 2 + m.gr[2]) - 0.5) + m.gr[3] * (fold(m.gr[4] * th / 2 + m.gr[5]) - 0.5) : 0);
// the crater: on the shoulder to the left of the top, where his fire comes from (from the mountain's middle)
const VX = -0.09, VZ = 0.012;
// how high the land is at (x, z) from a mound's middle
function landH(m, x, z) {
  const nx = x / (x < 0 ? m.ax[0] : m.ax[1]), nz = z / (z < 0 ? m.az[0] : m.az[1]), th = Math.atan2(nz, nx), r = Math.hypot(nx, nz) / wobble(m, th);
  if (r >= 1) return 0;
  let f;
  switch (m.k) {
    case 0: {
      f = Math.pow(1 - Math.pow(r, 1.12), 1.55);
      // gullies down it, deeper lower down
      f *= 1 + (0.11 * Math.sin(7 * th + 1.3) + 0.07 * Math.sin(12 * th + 4.0) + 0.045 * Math.sin(19 * th + 2.0) + 0.03 * Math.sin(31 * th + 0.7)) * 4 * r * (1 - r) * (0.35 + 0.65 * r);
      const dv = Math.hypot(x - VX, z - VZ); f -= 0.085 * Math.exp(-(dv * dv) / (0.05 * 0.05));      // the crater
      f += 0.03 * Math.exp(-(Math.pow((x - 0.34) / 0.2, 2) + Math.pow(z / 0.2, 2)));               // a shoulder on the long slope
      break;
    }
    case 1: f = Math.pow(1 - Math.pow(r, 2.0), 1.0) * (0.55 + 0.45 * Math.exp(-Math.pow((x + 0.06) / 0.2, 2))) * (1 + 0.1 * Math.sin(3 * th + 0.6) * r) + 0.22 * Math.exp(-Math.pow((x - 0.26) / 0.2, 2) - Math.pow((z + 0.02) / 0.11, 2)) * (1 - Math.pow(r, 4)); break;
    case 2: f = Math.pow(1 - Math.pow(r, 4.2), 0.55) * (0.9 + 0.07 * Math.sin(5 * th + 1.0) * r * r + 0.05 * Math.sin(9 * th + 2.4) * r * r) * (1 + 0.1 * nx); f -= 0.07 * Math.sin(f * 11) * r * r; break;
    case 3: f = Math.pow(1 - Math.pow(r, 2.6), 0.8) * (0.85 + 0.15 * Math.sin(4 * th + 0.3) * r); break;
    case 4: f = Math.pow(1 - Math.pow(r, 2.6), 0.62) * (0.74 + 0.16 * Math.sin(4 * th + 0.5) * r + 0.1 * Math.sin(7 * th + 2.0) * r) + 0.22 * Math.exp(-Math.pow((x - 0.07) / 0.08, 2) - Math.pow((z + 0.02) / 0.09, 2)); f -= 0.05 * Math.sin(f * 14 + 1) * Math.min(1, r * 2.5); break;
    default: f = Math.pow(1 - Math.pow(r, 1.3), 1.5);
  }
  // the rock's own lumps and clefts, small (never a facet)
  const lump = m.k === 0 ? 0.35 : m.k === 5 ? 0.25 : m.k === 2 ? 0.6 : 1;
  if (m.k === 1) f += 0.06 * (fold(x * 11 + z * 6 + 0.4) - 0.5) * Math.min(1, r * 2.2) * (1 - Math.pow(r, 5));
  if (m.k === 2 || m.k === 3 || m.k === 4) f += (0.07 * (fold(x * 17 + z * 8 + m.k) - 0.5) + 0.05 * (fold(x * 9 - z * 26 + 2 * m.k) - 0.5)) * Math.min(1, r * 2.2) * (1 - Math.pow(r, 5)) * (m.k === 2 ? 0.6 : 1);
  f += (0.04 * Math.sin(x * 29 + z * 17 + m.k * 2.1) + 0.035 * Math.sin(x * 13 - z * 27 + m.k * 1.3) + 0.02 * Math.sin(x * 53 + z * 47 + m.k)) * (1 - Math.pow(r, 5)) * lump;
  return m.H * Math.max(0, f);
}
const VENT = { u: MT.u + VX, o: MT.o + VZ, h: 0 };
VENT.h = landH(MT, VX, VZ) + 0.014;
// the lava's way over the floor: from the foot of the flank out round the mountain's left, then away across the plain
// to the right and towards you, to the headland's foot (it leaves the mountain: it is a river, not a ring round it)
const RIV = [[-1.21, 0.5], [-1.32, 0.8], [-1.0, 1.0], [-0.5, 1.07], [-0.08, 1.15], [0.16, 1.3]];
const rivAt = s => { const q = clamp01(s) * 5, i = Math.min(4, Math.floor(q)), f = q - i; return [lerp(RIV[i][0], RIV[i + 1][0], f), lerp(RIV[i][1], RIV[i + 1][1], f)]; };
const MOON_U = 0.82, MOON_H = 1.87;                    // the painted moon: along the wall, and above the floor
const GRAV = 1.2;                                      // the sparks fall slowly: it is a mountain, seen from far off
// the lights, as the land and the marks on it take them: over the crater; two low over the lava; the moon's way
const FIRE_S = [VENT.u, VENT.h + 0.22, VENT.o], LAVA_S = [[-1.1, 0.04, 0.9], [-0.3, 0.04, 1.08]], MOON_S = [0.52, 0.58, -0.62].map(v => v / Math.hypot(0.52, 0.58, 0.62));
// ---------------------------------------------------------------- the clock
const T_FIRE = 0.9, T_STREAM = 1.3, T_FLOW = 2.2, T_HUSH = 2.75, T_SWELL = 3.55, T_POINT = 4.0, T_MOON = 6.0, T_TURN = 6.8;
const N_SP = 130, N_SPRAY = 14, N_BOMB = 6, N_JET = 4, N_SM = 60, SM_LIFE = 7, N_ST = 12, N_BUSH = 4, N_HAZE = 4;
const NC = N_SP + N_SPRAY + N_BOMB + N_JET + N_SM + N_ST + N_BUSH + N_HAZE + 3 * 6 + 14 + 5 * 6 + 6;
// the crowd on the headland: where each stands on it (from its middle), how tall, when he turns to the moon (0: he does
// not), a turn of his own, and an arm (1: up at the fountain, 2: up at the moon)
const CROWD = [[-0.15, 0.0, 0.118, 0, 0.2, 1], [-0.085, 0.025, 0.125, 0.5, -0.1, 0], [-0.02, -0.01, 0.112, 0, 0.05, 0], [0.05, 0.02, 0.122, 0.2, -0.2, 2], [0.13, -0.005, 0.11, 0, 0.3, 0]];
const SIDES = [-1, 1];
// where the two gentlemen stop on the rock
const A1 = [ROCK.u - 0.14, ROCK.o + 0.0], B1 = [ROCK.u - 0.025, ROCK.o + 0.04];
// kinds of mark (cells of the atlas)
const K_SMOKE = 0, K_SOFT = 1, K_DAB = 2, K_SPARK = 3, K_COAT = 4, K_HEAD = 5, K_LIMB = 6, K_BUSH = 7;
const GLSL_LAVA = `vec3 lavaCol(float T) {
  vec3 c = mix(cCrust, cRed, smoothstep(0.12, 0.42, T));
  c = mix(c, cOrange, smoothstep(0.38, 0.66, T));
  c = mix(c, cYellow, smoothstep(0.62, 0.9, T));
  return mix(c, cWhite, smoothstep(0.9, 1.2, T));
}`;

lifeFor(57996, {
  title: /^The Eruption of Vesuvius/,
  word: 'spectacle',
  stage: { out: 1.95, half: 2.2, cam: { dist: 3.3, height: 0.92, side: 0.1, fov: 56, lookU: 0, lookOut: 0.5, lookH: 1.0, floorOut: 1.85 } },
  wake: 2, ret: 2.4,

  build(L) {
    const P = L.pal, col = (h, a = 0.25, g = 0.55) => P.near(h, a).multiplyScalar(g);      // (the game's finish shows a colour at about twice its own value: so each is laid in at about half, and only the lights higher)
    this.L = L; this.v = new THREE.Vector3();
    this.noise = this.makeNoise(L);
    this.rockTex = strokes({
      size: 256, seed: 57996, n: 1700, len: [8, 20], width: [4, 9], bend: 0.5, lift: 0.1, base: col('#1b1410', 0.2).getStyle(),
      colors: [['#1c1512', 4], ['#241a14', 3], ['#2c2018', 2], ['#382a1c', 1], ['#16110f', 2.5]].map(([c, w]) => [col(c, 0.2).getStyle(), w]),
      angle: (x, y, r) => (r() - 0.5) * 1.4,
    });
    this.lights = { fire: col('#f58c34', 0.12, 0.7), moon: col('#dfe3d2', 0.12, 0.7) };
    this.buildGround(L, col);
    this.buildLand(L, col);
    this.buildCards(L, col);
    this.bands = [this.makeScore(L, false), this.makeScore(L, true)]; this.band = this.bands[0]; this.wasCalm = false;
    this.rumble = L.voice().loop({ lp: 120 }); this.hiss = L.voice().loop({ lp: 3000, hp: 900 });
    this.glowK = 0; this.told = false;
    this.hideAll();
  },

  // A small tiling texture of noise: r, g two soft clouds; b a third, coarser; a fine grain.
  makeNoise(L) {
    const N = 128, d = new Uint8Array(N * N * 4), R = () => L.rand();
    const lattice = n => { const g = new Float32Array(n * n); for (let i = 0; i < n * n; i++) g[i] = R(); return g; };
    const value = (g, n, x, y) => {
      const fx = x * n, fy = y * n, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const a = g[(y0 % n) * n + (x0 % n)], b = g[(y0 % n) * n + ((x0 + 1) % n)], c = g[((y0 + 1) % n) * n + (x0 % n)], e = g[((y0 + 1) % n) * n + ((x0 + 1) % n)];
      return a + (b - a) * sx + (c - a) * sy + (a - b - c + e) * sx * sy;
    };
    const oct = [4, 8, 16, 32].map(n => [lattice(n), lattice(n), lattice(n), n]), fine = lattice(64);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x / N, v = y / N; let a = 0, b = 0, c = 0, w = 0.5;
      for (const [g1, g2, g3, n] of oct) { a += value(g1, n, u, v) * w; b += value(g2, n, u, v) * w; c += value(g3, n, u, v) * w; w *= 0.5; }
      const k = (y * N + x) * 4, st = q => 255 * clamp01((q / 0.9375 - 0.5) * 1.5 + 0.5);
      d[k] = st(a); d[k + 1] = st(b); d[k + 2] = st(c); d[k + 3] = 255 * value(fine, 64, u, v);
    }
    const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
    return t;
  },

  // ---------------------------------------------------------------- the ground, and his sky on the wall under the frames
  buildGround(L, col) {
    const pos = [], kind = [];
    const quad = (a, b, c, d, k) => { for (const p of [a, b, c, a, c, d]) { pos.push(p.x, p.y, p.z); kind.push(k); } };
    // (the wall's sheet hangs just behind the canvas's plane: in front of the skirting, and of the lamps' wash on the wall)
    const F = (u, o) => L.floor(u, o, new THREE.Vector3()).setY(L.y + 0.015), Wp = (u, h) => L.at(u, h - (L.cy - L.y), -0.004, new THREE.Vector3());
    quad(F(-2.6, -0.004), F(2.45, -0.004), F(2.45, 2.05), F(-2.6, 2.05), 0);
    quad(Wp(-2.6, 0), Wp(2.45, 0), Wp(2.45, 0.9), Wp(-2.6, 0.9), 1);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1));
    const u = this.gu = {
      uO: { value: L.floor(0, 0) }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) },
      uRiv: { value: RIV.map(p => new THREE.Vector2(p[0], p[1])) }, uVent: { value: new THREE.Vector3(VENT.u, VENT.h, VENT.o) }, uMoonU: { value: MOON_U },
      uTime: { value: 0 }, uSpread: { value: 0 }, uFlow: { value: 0 }, uHeat: { value: 0 }, uFire: { value: 0 }, uSmoke: { value: 0 }, uMoon: { value: 0 }, uPath: { value: 0 }, uVeil: { value: 0 }, uTwinkle: { value: 1 },
      tNoise: { value: this.noise }, tGround: { value: this.rockTex },
      cCrust: { value: col('#200e09', 0.15) }, cRed: { value: col('#a82410', 0.12, 0.6) }, cOrange: { value: col('#f2601a', 0.12, 0.62) }, cYellow: { value: col('#ffbe52', 0.1, 0.85) }, cWhite: { value: col('#fff0b8', 0.05, 1.25) },
      cG0: { value: col('#130f0c', 0.15) }, cG1: { value: col('#2a1e16', 0.2) }, cGlowG: { value: col('#d2641c', 0.15) },
      cBay0: { value: col('#161b1b', 0.2) }, cBay1: { value: col('#7d8475', 0.25, 0.72) }, cShoal: { value: col('#1f2526', 0.2) }, cMoonL: { value: col('#e9ead6', 0.12, 0.85) },
      cNight0: { value: col('#0e1113', 0.15) }, cNight1: { value: col('#1d2326', 0.2) }, cCloud: { value: col('#b4b092', 0.25, 0.8) }, cHorizon: { value: col('#8e9484', 0.25, 0.7) },
      cSmShade: { value: col('#33241b', 0.2) }, cSmMid: { value: col('#9c5a22', 0.2) }, cGlowRed: { value: col('#b24a18', 0.15) }, cGlowGold: { value: col('#e8962e', 0.12, 0.62) },
    };
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aKind; varying float vKind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vKind = aKind;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
uniform vec3 uO, uVent; uniform vec4 uAx; uniform vec2 uRiv[6]; uniform float uMoonU, uTime, uSpread, uFlow, uHeat, uFire, uSmoke, uMoon, uPath, uVeil, uTwinkle;
uniform sampler2D tNoise, tGround; uniform vec3 cCrust, cRed, cOrange, cYellow, cWhite, cG0, cG1, cGlowG, cBay0, cBay1, cShoal, cMoonL, cNight0, cNight1, cCloud, cHorizon, cSmShade, cSmMid, cGlowRed, cGlowGold;
varying float vKind; vec3 fCol; float fA;
${GLSL_LAVA}
// the lava's line: how far from it, how far along it (0..1), and which side
vec3 river(vec2 p) {
  float best = 1.0e3, s = 0.0, sd = 1.0;
  for (int i = 0; i < 5; i++) {
    vec2 a = uRiv[i], ab = uRiv[i + 1] - a; float h = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0), d = length(p - a - ab * h);
    if (d < best) { best = d; s = (float(i) + h) / 5.0; sd = sign(ab.x * (p.y - a.y) - ab.y * (p.x - a.x)); }
  }
  return vec3(best, s, sd);
}`)
        .replace('#include <map_fragment>', `#include <map_fragment>
vec2 lq = lifeP.xz - uO.xz; float su = dot(lq, uAx.xy), so = dot(lq, uAx.zw);
if (vKind > 0.5) {
  // the wall under the frames: his sky. Night; on the left the smoke with the fire in it; on the right the pale
  // horizon under the moon, and cloud that takes its light. Its edge is the ragged end of the brush.
  float wh = lifeP.y - uO.y;
  vec4 ts = texture2D(tGround, vec2(su, wh * 1.15) / 0.8);
  float n = texture2D(tNoise, vec2(su * 0.2 + uTime * 0.004, wh * 0.4)).r, n2 = texture2D(tNoise, vec2(su * 0.5 - uTime * 0.007, wh * 0.95 + 0.3)).g, n3 = texture2D(tNoise, vec2(su * 1.3, wh * 2.2)).b;
  float ex = 1.0 - smoothstep(1.7, 2.3, abs(su + 0.08) + (n2 - 0.5) * 0.3), ey = 1.0 - smoothstep(0.6, 0.875, wh + (n - 0.5) * 0.12);
  float skyA = smoothstep(0.08, 0.55, ex * ey + (ts.a - 0.62) * 0.55 * (1.0 - ex * ey)) * smoothstep(0.0, 0.5, uVeil * 1.7 - 0.5 * (1.0 - ey) - 0.2 * abs(su) / 2.3);
  vec3 c = mix(cNight1, cNight0, smoothstep(0.0, 0.75, wh));
  float mx = exp(-pow((su - uMoonU) / 0.95, 2.0));
  c = mix(c, cHorizon, uMoon * mx * exp(-wh / 0.15) * 0.75);
  float cl = smoothstep(0.42, 0.72, n * 0.55 + n2 * 0.3 + n3 * 0.15 + 0.3 * smoothstep(0.25, 0.8, wh) - 0.12) * smoothstep(0.1, 1.2, su);
  c = mix(c, cCloud * (0.7 + 0.6 * n3) * (0.55 + 0.75 * smoothstep(0.45, 0.8, n2)), cl * (0.1 + 0.75 * uMoon * (0.35 + 0.65 * mx)));
  // the smoke: thick on the left, where the wind takes it; gold where the fountain is behind it
  float dvx = su - uVent.x + 0.05, dvy = wh - uVent.y - 0.12;
  float bil = n * 0.5 + n2 * 0.32 + n3 * 0.18;
  float env = (dvx < 0.0 ? 0.5 + 0.3 * exp(-pow(dvx / 1.2, 2.0)) : 0.8 * exp(-pow(dvx / 0.55, 2.0))) * (0.72 + 0.28 * smoothstep(0.15, 0.6, wh));
  float smk = smoothstep(0.2, 0.78, env + (bil - 0.5) * 0.85) * uSmoke;
  float glow = exp(-(dvx * dvx / 0.3 + dvy * dvy / 0.16)), lee = exp(-pow(max(-dvx, 0.0) / 1.1, 2.0)) * step(dvx, 0.0) + exp(-dvx * dvx / 0.3) * step(0.0, dvx);
  // (lit from under and from the fountain's side: the billows' lower, nearer faces are the warm ones)
  float face = smoothstep(0.35, 0.8, n2 * 0.55 + n3 * 0.45 - (wh - 0.4) * 0.25);
  vec3 smc = mix(cSmShade, cSmMid, face * lee * (0.15 + 0.85 * uFire));
  smc = mix(smc, cGlowGold * (0.8 + 0.4 * n3), clamp(glow * uFire * 1.25, 0.0, 1.0) * (0.35 + 0.65 * face));
  c = mix(c, smc, smk);
  c += cGlowRed * uFire * 0.5 * exp(-(dvx * dvx / 0.55 + dvy * dvy / 0.35)) * (0.5 + 0.7 * n2) * (1.0 - 0.6 * smk);
  c *= 0.86 + 0.32 * (ts.a - 0.5);
  fCol = c; fA = skyA;
} else {
  vec2 st = vec2(su, so);
  vec4 gk = texture2D(tGround, st * vec2(0.9, 1.7));
  float n1 = texture2D(tNoise, st * 0.33 + 0.17).r, n2 = texture2D(tNoise, st * 0.62 + 0.5).g, n3 = texture2D(tNoise, st * 1.7).b;
  // the ground's own ragged edge, coming out from under the picture
  float sa = 0.35 + 0.65 * uSpread, e = pow(pow(abs(su + 0.08) / (2.28 * sa), 3.0) + pow(max(so, 0.0) / (1.86 * uSpread + 0.001), 3.0), 1.0 / 3.0) - 1.0;
  e = e * 1.3 + (n1 - 0.5) * 0.34 + (gk.a - 0.6) * 0.17;
  float inG = step(0.001, uSpread) * (1.0 - smoothstep(-0.1, 0.03, e));
  vec3 c = mix(cG0, cG1, smoothstep(0.2, 0.8, n1 * 0.6 + n3 * 0.4)) * (0.85 + 0.4 * (gk.a - 0.5));
  // the lava: sheets of orange with rafts of dark crust drifting down them, bright along the rafts' edges and down the middle
  vec3 rv = river(st); float d = rv.x, s = rv.y, lat = d * rv.z;
  float w = mix(0.1, 0.34, smoothstep(0.0, 0.28, s)) * (1.0 - 0.45 * smoothstep(0.55, 1.0, s));
  float le = d - w * (0.45 + 1.0 * n2);
  float front = 1.0 - smoothstep(uFlow - 0.05, uFlow + 0.012, s + (n1 - 0.5) * 0.08);
  float lava = (1.0 - smoothstep(-0.016, 0.01, le)) * front * step(0.001, uFlow);
  float core = clamp(-le / (w * 0.7), 0.0, 1.0);
  vec2 fuv = vec2(s * 5.0 - uTime * 0.07, lat * 2.6);
  float a1 = texture2D(tNoise, fuv * vec2(0.3, 0.8) + 0.2).r, a2 = texture2D(tNoise, fuv * vec2(0.8, 2.0) + a1 * 0.4).g;
  float raft = a1 * 0.6 + a2 * 0.4, crust = smoothstep(0.5, 0.6, raft), seam = 1.0 - smoothstep(0.0, 0.06, abs(raft - 0.5));
  float streak = texture2D(tNoise, vec2(s * 1.1 - uTime * 0.03, lat * 7.0 + 0.3)).g;
  float chan = exp(-pow((lat - 0.05 * sin(s * 21.0)) / (w * 0.25), 2.0));
  float T = 0.44 + 0.14 * core - 0.34 * crust + 0.26 * seam + 0.26 * (streak - 0.5) + 0.2 * chan + 0.14 * (1.0 - s) + 0.16 * smoothstep(uFlow - 0.1, uFlow, s);
  T *= (0.5 + 0.5 * smoothstep(0.0, 0.12, core)) * uHeat;
  vec3 lc = lavaCol(T);
  // its light on the ground beside it, and the fire's own at the mountain's foot
  float gl = uHeat * exp(-max(le, 0.0) / 0.13) * front * step(0.001, uFlow);
  c += cGlowG * gl * (0.45 + 0.5 * gk.a + 0.5 * n3) * 0.4;
  c += cGlowG * uFire * 0.08 * exp(-length(st - uVent.xz) / 0.5) * (0.4 + gk.a);
  // the bay: black till the moon comes, then pale, with the moon's road on it and the dark shoals
  float bay = smoothstep(0.0, 0.04, su - (0.5 + 0.16 * so + 0.14 * (n1 - 0.5))) * smoothstep(0.0, 0.05, 1.2 + 0.36 * smoothstep(0.85, 1.25, su) + 0.06 * sin(su * 2.6 + 1.0) - so);
  float lit = uMoon * (0.3 + 0.7 * exp(-pow((su - uMoonU) / 0.85, 2.0))) * (0.5 + 0.5 * exp(-so / 0.8));
  vec3 wc = mix(cBay0, cBay1, lit);
  float sh = smoothstep(0.55, 0.7, texture2D(tNoise, vec2(su * 0.5 + 0.3, so * 2.7)).g) * smoothstep(0.1, 0.24, so);
  wc = mix(wc, cShoal, sh * 0.8);
  float pw = 0.05 + 0.2 * so, gp = exp(-pow((su - uMoonU) / pw, 2.0)), reveal = 1.0 - smoothstep(uPath * 1.4 - 0.2, uPath * 1.4, so);
  float d1 = texture2D(tNoise, vec2(su * 0.42 + so * 0.05, so * 2.1 - uTime * 0.012 * uTwinkle)).a, d2 = texture2D(tNoise, vec2(su * 0.5 + 0.4, so * 1.7 + uTime * 0.017 * uTwinkle)).a;
  float sp = smoothstep(0.5, 0.68, d1) * (0.35 + 1.3 * d2);
  wc += cMoonL * gp * reveal * uMoon * (0.24 + 1.5 * sp) * (1.0 - 0.6 * sh);
    c = mix(c, wc, bay);
  c += cMoonL * 0.03 * uMoon * smoothstep(-0.2, 1.4, su) * (0.4 + gk.a) * (1.0 - bay);
  fCol = mix(c, lc, lava);
  fA = inG * 0.985;
}`)
        .replace('#include <opaque_fragment>', '  outgoingLight = fCol; diffuseColor.a = fA;\n#include <opaque_fragment>');
    };
    m.customProgramCacheKey = () => 'vesuvius-ground';
    this.ground = new THREE.Mesh(g, m); this.ground.renderOrder = 5;
    L.add(this.ground);
  },

  // ---------------------------------------------------------------- the land: smooth height fields, painted in the shader
  buildLand(L, col) {
    const pos = [], nor = [], loc = [], idx = [];
    const P = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), N = new THREE.Vector3();
    for (const m of LAND) {
      const at = (r, ph, out) => {
        const th = m.th0 + ph, cs = Math.cos(th), sn = Math.sin(th), rr = r * wobble(m, th), x = rr * cs * (cs < 0 ? m.ax[0] : m.ax[1]), z = rr * sn * (sn < 0 ? m.az[0] : m.az[1]);
        return L.floor(m.u + x, m.o + z, out).setY(L.y + (r >= 0.999 ? -0.012 : landH(m, x, z)));
      };
      const base = pos.length / 3;
      for (let i = 0; i <= m.nr; i++) for (let j = 0; j <= m.ns; j++) {
        const r = Math.pow(i / m.nr, 0.85), ph = -Math.PI + TAU * j / m.ns, e = 0.004;
        at(r, ph, P);
        // the way it faces, from its neighbours on the same surface
        if (i === 0) N.set(0, 1, 0); else { at(Math.min(0.998, r + e), ph, A).sub(at(Math.max(0, r - e), ph, B)); at(r, ph + e * 2, B).sub(at(r, ph - e * 2, N)); N.copy(B.cross(A)).normalize(); if (N.y < 0) N.negate(); }
        pos.push(P.x, P.y, P.z); nor.push(N.x, N.y, N.z); loc.push(ph, r, m.k);
      }
      const W = m.ns + 1;
      for (let i = 0; i < m.nr; i++) for (let j = 0; j < m.ns; j++) { const a = base + i * W + j, b = a + 1, c = a + W, d = c + 1; idx.push(a, c, b, b, c, d); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aLoc', new THREE.Float32BufferAttribute(loc, 3));
    g.setIndex(idx);
    const S = a => new THREE.Vector3(a[0], a[1], a[2]);
    this.rocks = { c0: col('#17110e', 0.15), c1: col('#2e2118', 0.2), ochre: col('#6e5a30', 0.25), far: col('#1d2327', 0.25), warm: col('#b8843c', 0.2) };
    const u = this.lu = {
      uO: { value: L.floor(0, 0) }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) }, uY: { value: L.y },
      uRise: { value: LAND.map(() => 0) }, uVent: { value: new THREE.Vector3(VENT.u, VENT.h, VENT.o) }, uFireS: { value: S(FIRE_S) },
      uLavaS: { value: LAVA_S.map(S) }, uLavaI: { value: new THREE.Vector2(0, 0) }, uMoonS: { value: S(MOON_S) },
      uTime: { value: 0 }, uFire: { value: 0 }, uHeat: { value: 0 }, uStream: { value: 0 }, uMoon: { value: 0 }, uCinder: { value: 0 },
      tNoise: { value: this.noise }, tRock: { value: this.rockTex },
      cCrust: { value: col('#200e09', 0.15) }, cRed: { value: col('#a82410', 0.12, 0.6) }, cOrange: { value: col('#f2601a', 0.12, 0.62) }, cYellow: { value: col('#ffbe52', 0.1, 0.85) }, cWhite: { value: col('#fff0b8', 0.05, 1.25) },
      cFireL: { value: this.lights.fire }, cMoonL: { value: this.lights.moon }, cRock0: { value: this.rocks.c0 }, cRock1: { value: this.rocks.c1 }, cOchre: { value: this.rocks.ochre }, cFar: { value: this.rocks.far }, cWarm: { value: this.rocks.warm },
    };
    // (drawn with the things you see through, though you cannot see through it: the gallery lays a pool of light on the
    // floor under every picture, a hair in front of the floor, and it lands on the lowest row of anything solid drawn
    // before it; this is drawn after it)
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, side: THREE.DoubleSide, transparent: true, depthWrite: true });
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>\nattribute vec3 aLoc; uniform float uRise[${LAND.length}]; uniform float uY; varying vec3 vLoc; varying vec3 vNw; varying float vUp;`)
        .replace('#include <begin_vertex>', `float lr = uRise[int(aLoc.z + 0.5)];
  vec3 transformed = vec3(position.x, uY + (position.y - uY) * lr, position.z);
  vLoc = aLoc; vUp = lr; vNw = normalize(vec3(normal.x * lr, normal.y, normal.z * lr));`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
uniform vec3 uO, uVent, uFireS, uLavaS[2], uMoonS; uniform vec4 uAx; uniform vec2 uLavaI; uniform float uTime, uFire, uHeat, uStream, uMoon, uCinder;
uniform sampler2D tNoise, tRock; uniform vec3 cCrust, cRed, cOrange, cYellow, cWhite, cFireL, cMoonL, cRock0, cRock1, cOchre, cFar, cWarm;
varying vec3 vLoc; varying vec3 vNw; varying float vUp; vec3 fCol;
${GLSL_LAVA}`)
        .replace('#include <map_fragment>', `#include <map_fragment>
{
  vec2 lq = lifeP.xz - uO.xz; vec3 Ps = vec3(dot(lq, uAx.xy), lifeP.y - uO.y, dot(lq, uAx.zw));
  vec3 Nw = normalize(vNw); vec3 Ns = vec3(dot(Nw.xz, uAx.xy), Nw.y, dot(Nw.xz, uAx.zw));
  vec2 cq = cameraPosition.xz - uO.xz; vec3 Vs = normalize(vec3(dot(cq, uAx.xy), cameraPosition.y - uO.y, dot(cq, uAx.zw)) - Ps);
  if (dot(Ns, Vs) < 0.0) Ns = -Ns;
  float part = vLoc.z, ph = vLoc.x, r = vLoc.y;
  vec2 tuv = vec2(Ps.x + Ps.y * 0.6, Ps.z + Ps.y * 0.45);
  vec4 tk = texture2D(tRock, tuv / 0.7);
  float n1 = texture2D(tNoise, tuv * 0.9).r, n3 = texture2D(tNoise, tuv * 2.3 + 0.4).b;
  // its own colour: dark earth, in soft touches
  vec3 alb = mix(cRock0, cRock1, smoothstep(0.2, 0.8, n1 * 0.6 + n3 * 0.4)) * (0.85 + 0.4 * (tk.a - 0.5));
  float tex = 0.55 + 0.9 * n3 * (0.5 + tk.a);
  if (part < 0.5) { float gy = texture2D(tNoise, vec2(ph * 1.9, r * 0.2)).r, gz = texture2D(tNoise, vec2(ph * 4.3, r * 0.35 + 0.5)).g; alb *= 0.45 + 0.4 * gy + 0.25 * gz; tex *= 0.4 + 0.8 * gy + 0.6 * gz; }      // gullies, running down it
  if (part > 0.5 && part < 1.5) alb = mix(alb, cOchre * (0.55 + 0.7 * n1), 0.12);      // the headland: pale earth
  if (part > 4.5) alb = mix(alb, cFar, 0.85);                                          // the far island: the night's own blue
  float farK = part > 4.5 ? 0.1 : 1.0;
  vec3 c = alb * (0.5 + 0.55 * Ns.y);
  // the fire: a light over the crater. The lava: two low lights along the plain, and the crests against them glow
  vec3 Lf = uFireS - Ps; float df = length(Lf); Lf /= df;
  float wrapF = part < 0.5 ? 0.3 : 0.1;
  float lamF = max(dot(Ns, Lf) + wrapF, 0.0) / (1.0 + wrapF) / (1.0 + df * df / 0.07) * uFire;
  float lamL = 0.0, rimL = 0.0, fres = pow(1.0 - max(dot(Ns, Vs), 0.0), 3.0);
  for (int i = 0; i < 2; i++) {
    vec3 Ll = uLavaS[i] - Ps; float dl = length(Ll); Ll /= dl; float I = (i == 0 ? uLavaI.x : uLavaI.y) / (1.0 + dl * dl / 0.14);
    lamL += max(dot(Ns, Ll) + 0.12, 0.0) / 1.12 * I; rimL += fres * max(dot(Ns, Ll) + 0.5, 0.0) * I;
  }
  float hillK = part > 0.5 && part < 1.5 ? 1.0 : 0.0;
  // (the headland is lit as he lit it: from the lava, on its left, on the face you see)
  if (hillK > 0.5) { float gy = texture2D(tNoise, vec2(ph * 1.3, r * 0.3)).g; lamL = pow(max(dot(Ns, normalize(vec3(-0.88, 0.16, 0.36))), 0.0), 1.6) * uLavaI.y * 0.15 * (0.25 + 0.7 * n1 + 0.9 * gy) * smoothstep(-0.02, 0.1, Ps.y); rimL *= 0.4; }
  vec3 warm = mix(cFireL * 0.8, cWarm, hillK * 0.75);
  c += warm * (lamF * 0.7 + lamL * (part < 0.5 ? 0.13 : 0.3 + 0.9 * hillK)) * tex * farK + cFireL * rimL * 0.9 * farK;
  // the lit smoke overhead: a little warmth on whatever faces up towards it
  c += cFireL * uFire * 0.085 * max(dot(Ns, normalize(vec3(-0.3, 0.8, -0.5))), 0.0) * tex * farK * smoothstep(1.2, -0.6, Ps.x);
  // the moon: on what faces up and away to the right, and brightest along the crests against it
  float rim = fres * max(dot(Ns, uMoonS) + 0.45, 0.0), top = max(dot(Ns, uMoonS), 0.0);
  c += cMoonL * (top * 0.1 * tex + rim * 0.55) * uMoon * smoothstep(-1.5, 0.5, Ps.x);
  if (part < 0.5) {
    // the lava down the flank, from the crater to the foot; the crater's own heat; cinders lying on the slope
    float pc = 0.2 * sin(r * 4.2) * r, d = abs(ph - pc) * r * 0.5, w = 0.016 + 0.055 * r;
    float nz = texture2D(tNoise, vec2(ph * 0.9, r * 1.6)).g;
    float le = d - w * (0.6 + 0.8 * nz), reach = 1.0 - smoothstep(uStream - 0.08, uStream, r);
    float on = (1.0 - smoothstep(-0.006, 0.006, le)) * reach * smoothstep(0.05, 0.12, r) * step(0.001, uStream);
    vec2 fuv = vec2(ph * 1.2, r * 2.0 - uTime * 0.16);
    float a1 = texture2D(tNoise, fuv * vec2(1.0, 0.5)).r, raft = a1 * 0.6 + texture2D(tNoise, fuv * vec2(2.3, 1.1) + a1 * 0.3).g * 0.4;
    float T = 0.56 + 0.26 * clamp(-le / w, 0.0, 1.0) - 0.3 * smoothstep(0.52, 0.62, raft) + 0.22 * (1.0 - smoothstep(0.0, 0.06, abs(raft - 0.52))) + 0.22 * (1.0 - r);
    T *= uHeat;
    c = mix(c, lavaCol(T), on);
    c += cFireL * exp(-max(le, 0.0) / 0.04) * (1.0 - on) * reach * step(0.001, uStream) * uHeat * 0.32 * tex;
    c += cFireL * exp(-Ps.y / 0.035) * mix(uLavaI.x, uLavaI.y, smoothstep(-1.0, -0.2, Ps.x)) * smoothstep(-0.25, 0.1, Ns.z + 0.8 * max(-Ns.x, 0.0)) * smoothstep(-0.25, -0.75, Ps.x) * 0.3 * tex;
    float dv = length(Ps.xz - uVent.xz);
    c += lavaCol(0.45 + 0.55 * uFire) * exp(-pow(dv / 0.05, 2.0)) * uFire;
    float cz = texture2D(tNoise, vec2(Ps.x * 5.3 + Ps.y * 3.0, Ps.z * 5.1 + Ps.y * 4.0)).a;
    c += cOrange * smoothstep(0.82, 0.88, cz) * exp(-dv / 0.3) * uCinder * step(Ps.x - uVent.x, 0.15) * 1.6;
  }
  // its foot stands in the ground's own dark (the mountain's stands in the lava's light)
  fCol = mix(mix(cRock0, cRock1, 0.4) * 0.8, c, part < 0.5 ? 1.0 : smoothstep(0.0, 0.012 + 0.016 * n3, Ps.y));
  if (vUp < 0.02) discard;
}`)
        .replace('#include <opaque_fragment>', '  outgoingLight = fCol; diffuseColor.a = smoothstep(0.02, 0.2, vUp);\n#include <opaque_fragment>');
    };
    mat.customProgramCacheKey = () => 'vesuvius-land';
    this.land = new THREE.Mesh(g, mat); this.land.renderOrder = 5.5;
    L.add(this.land);
  },

  // ---------------------------------------------------------------- his touch: one instanced mesh of soft marks
  buildCards(L, col) {
    const R = () => L.rand();
    const atlas = canvasTexture(512, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      const blob = (x, y, r, a, lum = 255) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${lum},${lum},${lum},${a})`); gr.addColorStop(0.6, `rgba(${lum},${lum},${lum},${a * 0.6})`); gr.addColorStop(1, `rgba(${lum},${lum},${lum},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
      const cell = (cx, cy, draw) => { g.save(); g.beginPath(); g.rect(cx * 128, cy * 128, 128, 128); g.clip(); g.translate(cx * 128, cy * 128); draw(); g.restore(); };
      // 0: smoke, a heap of soft lumps (its red is how far each lump stands out)
      cell(0, 0, () => { blob(64, 66, 40, 0.42, 150); for (let i = 0; i < 30; i++) { const a = R() * TAU, rr = Math.sqrt(R()) * 33, y = 64 + Math.sin(a) * rr * 0.85; blob(64 + Math.cos(a) * rr * 1.05, y, 10 + R() * 16, 0.3, 120 + Math.floor(R() * 135)); } });
      // 1: a soft glow
      cell(1, 0, () => { blob(64, 64, 58, 0.75); blob(64, 64, 26, 0.5); });
      // 2: one dab of paint: a few loaded touches laid over each other, ragged at the edge (red: lit to shaded)
      cell(2, 0, () => {
        g.lineCap = 'round';
        for (let i = 0; i < 12; i++) {
          const y = 64 + (R() - 0.5) * 46, half = 36 * Math.sqrt(Math.max(0.05, 1 - Math.pow((y - 64) / 28, 2) * 0.85)), x0 = 64 - half * (0.55 + 0.45 * R()), x1 = 64 + half * (0.55 + 0.45 * R());
          const v = Math.floor(130 + 125 * clamp01(0.55 - (y - 64) / 70 + (R() - 0.5) * 0.4));
          g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 7 + R() * 8; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(64, y - 5 + R() * 10, x1, y + (R() - 0.5) * 8); g.stroke();
        }
      });
      // 3: a spark: a hot middle and a little halo
      cell(3, 0, () => { blob(64, 64, 58, 0.6); blob(64, 64, 36, 1); });
      // 4: a coat: square shoulders, a waist, long skirts a little full (a frock coat, to the knee)
      cell(0, 1, () => {
        g.filter = 'blur(1.5px)'; g.fillStyle = 'rgb(205,205,205)';
        g.beginPath(); g.moveTo(18, 16); g.quadraticCurveTo(64, 2, 110, 16); g.quadraticCurveTo(110, 36, 100, 56); g.quadraticCurveTo(110, 88, 116, 116); g.quadraticCurveTo(64, 124, 12, 116); g.quadraticCurveTo(18, 88, 28, 56); g.quadraticCurveTo(18, 36, 18, 16); g.fill();
        g.filter = 'none'; g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 5; g.lineCap = 'round';
        for (let i = 0; i < 6; i++) { const x = 34 + R() * 60; g.beginPath(); g.moveTo(x, 22 + R() * 20); g.quadraticCurveTo(x + (x - 64) * 0.1, 70, x + (x - 64) * 0.25, 108); g.stroke(); }
      });
      // 5: a head in a cocked hat, from behind: the brim wider than the head, its corners turned up; a queue
      cell(1, 1, () => {
        g.filter = 'blur(1.3px)'; g.fillStyle = 'rgb(215,215,215)';
        g.beginPath(); g.ellipse(64, 80, 20, 24, 0, 0, TAU); g.fill();
        g.beginPath(); g.moveTo(24, 56); g.quadraticCurveTo(34, 40, 50, 48); g.quadraticCurveTo(64, 28, 78, 48); g.quadraticCurveTo(94, 40, 104, 56); g.quadraticCurveTo(64, 72, 24, 56); g.fill();
        g.beginPath(); g.ellipse(64, 108, 6, 11, 0, 0, TAU); g.fill();
        g.filter = 'none';
      });
      // 6: a limb: one tapered touch, fuller at the top
      cell(2, 1, () => { g.filter = 'blur(1.6px)'; g.fillStyle = 'rgb(210,210,210)'; g.beginPath(); g.moveTo(16, 18); g.quadraticCurveTo(64, 0, 112, 18); g.quadraticCurveTo(106, 70, 92, 114); g.quadraticCurveTo(64, 126, 36, 114); g.quadraticCurveTo(22, 70, 16, 18); g.fill(); g.filter = 'none'; });
      // 7: his bush: thin stems that fork, and small leaves along them (you see the lava through it)
      cell(3, 1, () => {
        g.lineCap = 'round';
        const twig = (x, y, a, len, wd, depth) => {
          const x1 = x + Math.cos(a) * len, y1 = y + Math.sin(a) * len;
          g.strokeStyle = 'rgb(170,170,170)'; g.lineWidth = wd; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x1) / 2 + (R() - 0.5) * 6, (y + y1) / 2, x1, y1); g.stroke();
          const leaves = depth < 3 ? 6 : 2;
          for (let i = 0; i < leaves; i++) { const q = 0.35 + 0.65 * R(), lx = x + (x1 - x) * q + (R() - 0.5) * 10, ly = y + (y1 - y) * q + (R() - 0.5) * 10, v = 150 + Math.floor(R() * 105); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(lx, ly, 2.4 + R() * 2.6, 1.4 + R() * 1.6, R() * Math.PI, 0, TAU); g.fill(); }
          if (depth <= 0 || x1 < 8 || x1 > 120 || y1 < 10) return;
          const n = R() < 0.6 ? 2 : 3;
          for (let i = 0; i < n; i++) twig(x1, y1, a + (i - (n - 1) / 2) * (0.5 + 0.3 * R()) + (R() - 0.5) * 0.3, len * (0.62 + 0.2 * R()), Math.max(1, wd * 0.68), depth - 1);
        };
        twig(64, 124, -Math.PI / 2 - 0.25, 30, 3.6, 4); twig(64, 124, -Math.PI / 2 + 0.5, 24, 3, 4); twig(62, 124, -Math.PI / 2 - 0.9, 20, 2.6, 3);
      });
    }, false);
    atlas.anisotropy = 4;
    const n = NC, geo = new THREE.PlaneGeometry(1, 1);
    this.aInfo = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.aCol = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.aAxis = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aInfo', this.aInfo); geo.setAttribute('aCol', this.aCol); geo.setAttribute('aAxis', this.aAxis);
    const cu = this.cu = {
      tAtlas: { value: atlas }, uFireP: { value: new THREE.Vector3() }, uMoonD: { value: new THREE.Vector3() }, uFire: { value: 0 }, uMoon: { value: 0 },
      cFireL: { value: col('#ff9a3c', 0.1, 0.8) }, cMoonL: { value: col('#e4e8d8', 0.1, 0.8) },
      cSmShade: { value: col('#33241b', 0.2) }, cSmMid: { value: col('#a05c22', 0.2) }, cSmLit: { value: col('#f2a444', 0.15, 0.7) }, cSmHot: { value: col('#ffdc8c', 0.1, 0.95) },
    };
    this.W(FIRE_S[0], FIRE_S[1], FIRE_S[2], cu.uFireP.value);
    cu.uMoonD.value.set(L.tx * MOON_S[0] + L.nx * MOON_S[2], MOON_S[1], L.tz * MOON_S[0] + L.nz * MOON_S[2]);
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, cu);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec4 aInfo; attribute vec4 aCol; attribute vec3 aAxis; uniform vec3 uFireP, uMoonD; varying vec4 vInfo; varying vec4 vCol; varying vec2 vQ; varying vec2 vF; varying vec2 vM; varying vec3 vLv;')
        .replace('#include <project_vertex>', `vec4 mvPosition = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0);
  vec3 av = mat3(modelViewMatrix) * aAxis; float al = length(aAxis), fl = 1.0; vec2 ax;
  // a mark with a direction lies along it, as the eye sees it (and shortens as it turns towards the eye); one without faces you
  if (al > 0.001) { float pl = length(av.xy); ax = pl > 1.0e-5 ? av.xy / pl : vec2(0.0, 1.0); fl = max(pl / al, 0.3); }
  else ax = vec2(-sin(aInfo.z), cos(aInfo.z));
  vec2 px = vec2(ax.y, -ax.x);
  vec3 c0 = mvPosition.xyz;
  mvPosition.xy += px * (position.x * instanceMatrix[0][0]) + ax * (position.y * instanceMatrix[1][1] * fl);
  // where the two lights are, in the mark's own frame
  vec3 fv = (viewMatrix * vec4(uFireP, 1.0)).xyz - c0; vec2 f2 = normalize(fv.xy + vec2(1.0e-5));
  vF = vec2(dot(f2, px), dot(f2, ax)); vec3 fn = normalize(fv); vLv = vec3(dot(fn.xy, px), dot(fn.xy, ax), fn.z);
  vec2 m2 = normalize((viewMatrix * vec4(uMoonD, 0.0)).xy + vec2(1.0e-5)); vM = vec2(dot(m2, px), dot(m2, ax));
  // a mark that lies on the land stands a little towards the eye, so the land does not cut it
  float kd = aInfo.x, bias = (kd > 1.5 && kd < 2.5) || kd > 3.5 ? 0.035 : 0.0;
  mvPosition.xyz *= 1.0 - bias / max(-mvPosition.z, 0.2);
  vQ = position.xy + 0.5; vInfo = aInfo; vCol = aCol;
  gl_Position = projectionMatrix * mvPosition;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D tAtlas; uniform float uFire, uMoon; uniform vec3 cFireL, cMoonL, cSmShade, cSmMid, cSmLit, cSmHot; varying vec4 vInfo; varying vec4 vCol; varying vec2 vQ; varying vec2 vF; varying vec2 vM; varying vec3 vLv; float fAdd = 0.0;')
        .replace('#include <map_fragment>', `{
  float kd = vInfo.x; vec2 cell = vec2(mod(kd, 4.0), kd < 3.5 ? 1.0 : 0.0), sc = vec2(0.25, 0.5);
  vec2 lo = (cell + 0.03) * sc, hi = (cell + 0.97) * sc, uv = clamp((vQ + cell) * sc, lo, hi);
  vec4 tx = texture2D(tAtlas, uv);
  vec3 c; float a;
  if (kd < 0.5) {
    // smoke: lit from the fire, which is under it and inside it: gold where it is near, umber in its own shade
    vec2 q = vQ * 2.0 - 1.0;
    vec3 n = normalize(vec3(q * 0.6, 1.0 + 0.9 * (tx.r - 0.6)));
    float lam = clamp(dot(n, normalize(vLv)) * 0.5 + 0.5, 0.0, 1.0), heat = vInfo.w;
    c = mix(cSmShade, cSmMid, smoothstep(0.1, 0.75, lam) * (0.2 + 0.8 * heat));
    c = mix(c, cSmLit, smoothstep(0.3, 0.9, lam) * smoothstep(0.1, 0.75, heat));
    c = mix(c, cSmHot, smoothstep(0.5, 1.0, lam) * smoothstep(0.55, 1.0, heat));
    c *= vCol.rgb;
    a = smoothstep(0.03, 0.85, tx.a) * vInfo.y;
  } else if (kd < 1.5 || (kd > 2.5 && kd < 3.5)) { c = vCol.rgb; a = tx.a * vInfo.y; fAdd = vCol.a; }
  else {
    // a dark mark: its own colour, and an edge of each light on the side that faces it
    a = smoothstep(0.3, 0.6, tx.a) * vInfo.y;
    float ro = kd > 3.5 && kd < 4.5 ? 0.04 : 0.07, aF = texture2D(tAtlas, clamp(uv + vF * sc * ro, lo, hi)).a, aM = texture2D(tAtlas, clamp(uv + vM * sc * ro, lo, hi)).a;
    float rimF = clamp((tx.a - aF) * 2.0, 0.0, 1.0), rimM = clamp((tx.a - aM) * 2.0, 0.0, 1.0);
    c = vCol.rgb * (0.7 + 0.5 * tx.r) + cFireL * rimF * vInfo.w * (0.3 + 0.7 * uFire) * 0.36 + cMoonL * rimM * uMoon * vCol.a * 0.2;
  }
  if (a < 0.01) discard;
  diffuseColor = vec4(c, a);
}`)
        // (the colour is laid on already multiplied by how much of it there is, so one mesh can hold marks that cover
        // and marks that only add their light; the guard's own fade is on the colour too)
        .replace('#include <premultiplied_alpha_fragment>', 'gl_FragColor.rgb *= gl_FragColor.a * lifeK; gl_FragColor.a *= 1.0 - 0.82 * fAdd;');
    };
    m.customProgramCacheKey = () => 'vesuvius-cards';
    const mesh = this.cards = new THREE.InstancedMesh(geo, m, n);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.count = 0; mesh.renderOrder = 6;
    L.add(mesh);
    // scratch: one row per mark, then drawn far to near
    this.q = { x: new Float32Array(n), y: new Float32Array(n), z: new Float32Array(n), w: new Float32Array(n), l: new Float32Array(n), k: new Float32Array(n), a: new Float32Array(n), s: new Float32Array(n), t: new Float32Array(n), c: new Float32Array(n * 4), ax: new Float32Array(n * 3), dep: new Float32Array(n) };
    this.order = []; this.byDepth = (a, b) => this.q.dep[b] - this.q.dep[a]; this.n = 0;
    // each mark's own numbers
    this.SP = Array.from({ length: N_SP }, (_, i) => ({ i, P: 1.9 + 0.8 * R(), ph: R() }));
    this.SY = Array.from({ length: N_SPRAY }, (_, i) => ({ an: -0.1 + (i / (N_SPRAY - 1) - 0.5) * 0.62 + (R() - 0.5) * 0.06, len: 0.55 + 0.45 * R(), w: 0.6 + 0.6 * R(), om: 2.2 + 2.2 * R(), ph: R() * TAU, dz: (R() - 0.5) * 0.3 }));
    this.SM = Array.from({ length: N_SM }, (_, i) => ({ j: i / N_SM, a: R(), b: R(), c: R(), d: R() }));
    this.ST = Array.from({ length: N_ST }, (_, i) => { const s = 0.06 + 0.9 * (i + R() * 0.8) / N_ST, [ru, ro] = rivAt(s); return { s, ru, ro, a: R(), b: R(), c: R(), P: 2.6 + 1.4 * R() }; });
    this.HZ = Array.from({ length: N_HAZE }, (_, i) => { const s = 0.14 + 0.25 * i, [ru, ro] = rivAt(s); return { s, ru, ro }; });
    // the clots of fire: thrown at the great fountain, to land on the flank on our side and lie there
    this.BM = Array.from({ length: N_BOMB }, (_, i) => {
      const b = { t0: T_SWELL + 0.45 + 0.17 * i + 0.1 * R(), vu: -0.2 - 0.26 * R() + (i % 3 === 2 ? 0.36 : 0), vh: 0.6 + 0.2 * R(), vo: 0.1 + 0.14 * R() };
      for (let tau = 0.05; tau < 4; tau += 0.02) { const u = VENT.u + b.vu * tau, o = VENT.o + b.vo * tau, h = VENT.h + b.vh * tau - 0.5 * GRAV * tau * tau; if (tau > 0.3 && h <= landH(MT, u - MT.u, o - MT.o) + 0.008) { b.T = tau; b.lu = u; b.lo = o; b.lh = Math.max(0, h); break; } }
      if (b.T == null) { b.T = 1.5; b.lu = VENT.u - 0.3; b.lo = VENT.o + 0.2; b.lh = landH(MT, b.lu - MT.u, b.lo - MT.o); }
      return b;
    });
    this.cBush = col('#1a1410', 0.2);
    this.cCoat = [col('#1d1512', 0.15), col('#17181c', 0.15), col('#22150f', 0.15)]; this.cHat = col('#100c0b', 0.1); this.cLeg = col('#2c231c', 0.15);
    this.cDog = col('#a08458', 0.25, 0.17); this.cDogD = col('#70593c', 0.25, 0.17);
    this.cSpark = [col('#fff4c8', 0.05, 1.3), col('#ffc85a', 0.08, 1.0), col('#ff7a22', 0.1, 0.8), col('#c0300f', 0.12, 0.55), col('#3a120a', 0.15, 0.4)];
    this.cSteam = col('#dc9a54', 0.15); this.cHaze = col('#e2601c', 0.12); this.cWhite = new THREE.Color(1, 1, 1); this.kc = new THREE.Color();
    this.J = { a: new THREE.Vector3(), b: new THREE.Vector3(), c: new THREE.Vector3(), d: new THREE.Vector3(), e: new THREE.Vector3(), f: new THREE.Vector3(), g: new THREE.Vector3() };
    this.dg = { u: 0, o: 0, fu: 1, fo: 0, h0: 0, D: 0.125, bob: 0 }; this.pt = 0; this.pcalm = false;
  },

  makeScore(L, calm) {
    const s = score(L), v = calm ? 0.6 : 1;
    // the mountain waking, low
    s.note(T_FIRE, 55, 2.4, { type: 'sine', vol: 0.03 * v, attack: 0.9 });
    // the great fountain: a swell under the rumble (never a bang)
    s.note(T_SWELL, 49, 3.0, { type: 'sine', vol: 0.055 * v, attack: calm ? 1.5 : 0.85 }); s.note(T_SWELL + 0.1, 73.4, 2.6, { type: 'sine', vol: 0.02 * v, attack: calm ? 1.6 : 0.9 });
    s.hit(T_SWELL + 0.05, { d: 2.6, vol: 0.03 * v, lp: 420, hp: 60, attack: calm ? 1.4 : 0.8 });
    // the moon: three clear notes, one after another, each left to ring (D, A, F sharp)
    [[0.25, 587.3, 0.011], [0.95, 880, 0.009], [1.75, 1480, 0.0055]].forEach(([dt, f, vol]) => { s.note(T_MOON + dt, f, 3.4, { type: 'sine', vol: vol * v, attack: calm ? 0.9 : 0.5, over: 2, overVol: 0.12 }); });
    return s.done();
  },

  W(u, h, o, out) { const L = this.L; return out.set(L.cx + L.tx * u + L.nx * o, L.y + h, L.cz + L.tz * u + L.nz * o); },
  hideAll() {
    this.cards.count = 0; this.cards.visible = false; this.n = 0;
    const g = this.gu, l = this.lu;
    for (const k of ['uSpread', 'uFlow', 'uHeat', 'uFire', 'uSmoke', 'uMoon', 'uPath', 'uVeil']) g[k].value = 0;
    for (const k of ['uFire', 'uHeat', 'uStream', 'uMoon', 'uCinder']) l[k].value = 0;
    l.uRise.value.fill(0); l.uLavaI.value.set(0, 0);
    this.ground.material.visible = false; this.land.visible = false;
  },
  start(L, resumed) { if (!resumed) { this.hideAll(); this.glowK = 0; } this.band.from(L.t); this.ground.material.visible = true; this.land.visible = true; },
  back(L) {
    this.bT = L.t;
    const g = this.gu; this.b0 = { spread: g.uSpread.value, flow: g.uFlow.value, heat: g.uHeat.value, moon: this.moon0 || 0, path: g.uPath.value, veil: g.uVeil.value, stream: this.lu.uStream.value, rise: this.lu.uRise.value.slice() };
  },
  end(L) { this.hideAll(); this.rumble.set(0); this.hiss.set(0); },
  reset(L) { this.hideAll(); this.rumble.set(0); this.hiss.set(0); this.told = false; },

  // how high the fountain stands at show-time t (0..1): it comes up, breathes, holds its breath, goes up as high as it
  // can, and then breathes for as long as you look
  fount(t, calm) {
    const a = 0.7 * sm(t, T_FIRE, 2.0) * (1 + 0.1 * Math.sin(t * 2.3) * sm(t, 1.6, 2.4) * (1 - sm(t, 2.5, 2.9)));
    const hush = sm(t, T_HUSH, T_HUSH + 0.45) * (1 - sm(t, T_SWELL - 0.05, T_SWELL + 0.5));
    const f1 = a * (1 - 0.62 * hush);
    const big = calm ? 0.75 * sm(t, T_SWELL - 0.15, T_SWELL + 1.35) * (1 - sm(t, 5.6, 7.0)) : sm(t, T_SWELL, T_SWELL + 0.85) * (1 - sm(t, 5.4, 6.8));
    const f = f1 + (1 - f1) * big;
    return clamp01(f * (1 + 0.24 * Math.sin((t - 6.9) * 1.2) * sm(t, 6.9, 8.6)));
  },

  // one mark: where, how wide and long, which cell, how much of it, its turn, how the fire lights it, its colour
  // (ca: how much it only adds its light, for glows and sparks; how much of the moon it takes, for dark marks), and
  // the way it lies (a length of 0: it faces you)
  put(x, y, z, w, l, kind, a, spin, lit, c, ca, ax, ay, az) {
    const n = this.n, q = this.q; if (a <= 0.004 || w <= 0.0005 || n >= NC) return;
    q.x[n] = x; q.y[n] = y; q.z[n] = z; q.w[n] = w; q.l[n] = l; q.k[n] = kind; q.a[n] = a; q.s[n] = spin; q.t[n] = lit;
    q.c[n * 4] = c.r; q.c[n * 4 + 1] = c.g; q.c[n * 4 + 2] = c.b; q.c[n * 4 + 3] = ca;
    q.ax[n * 3] = ax || 0; q.ax[n * 3 + 1] = ay || 0; q.ax[n * 3 + 2] = az || 0; this.n = n + 1;
  },
  // a mark laid from world point p (its full end) to q
  limb(p, q, w, kind, a, lit, c, moon, grow = 1.12) {
    const dx = p.x - q.x, dy = p.y - q.y, dz = p.z - q.z, d = Math.hypot(dx, dy, dz) || 1e-4;
    this.put((p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2, w, d * grow, kind, a, 0, lit, c, moon, dx / d, dy / d, dz / d);
  },

  update(L, dt) {
    this.L = L;
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', back = ph === 'return', ret = L.ret;
    const calm = L.calm, cam = L.k.G.camera, gu = this.gu, lu = this.lu, cu = this.cu, b0 = this.b0;
    if (calm !== this.wasCalm) { this.wasCalm = calm; this.band = this.bands[calm ? 1 : 0]; this.band.from(L.t); }
    const t = showing ? L.t : this.bT + ret * 2.4;                 // the clock the fire and the smoke run on
    const dying = back ? 1 - sm(ret, 0, 0.22) : 1;                 // the fountain, when you stop looking
    const F = (showing || back ? this.fount(t, calm) : 0) * dying;
    // ---- what the ground and the land are told
    const spread = showing ? ease.out(ramp(L.t, 0.0, 1.5)) : back ? b0.spread * (1 - ease.inOut(ramp(ret, 0.62, 1))) : 0;
    const veil = showing ? sm(L.t, 0, 1.5) : back ? b0.veil * (1 - sm(ret, 0.55, 0.97)) : 0;
    const heat = showing ? 1 : back ? b0.heat * (1 - sm(ret, 0.08, 0.62)) : 0;
    const stream = showing ? ease.inOut(ramp(L.t, T_STREAM, T_FLOW + 0.25)) * 1.02 : back ? b0.stream : 0;
    const flow = showing ? 1.06 * (0.5 * ramp(L.t, T_FLOW, T_SWELL + 0.6) + 0.5 * ease.inOut(ramp(L.t, T_FLOW, T_MOON))) : back ? b0.flow : 0;
    // the moon: it comes out, and stays out
    const moon = showing ? sm(L.t, T_MOON, T_MOON + (calm ? 2.2 : 1.3)) : back ? b0.moon * (1 - sm(ret, 0.05, 0.5)) : 0;
    const path = showing ? ease.inOut(ramp(L.t, T_MOON + 0.35, T_MOON + 1.9)) : back ? b0.path : 0;
    this.moon0 = moon;
    // the glow on the wall follows the fountain; with Reduce motion on it follows slowly, and never jumps
    const want = (0.2 + 0.8 * F) * sm(t, T_FIRE, T_FIRE + 0.9) * heat, rate = calm ? 0.9 : 6;
    this.glowK += (want - this.glowK) * Math.min(1, dt * rate);
    const flick = calm ? 1 : 1 + 0.04 * Math.sin(t * 13.1) * Math.sin(t * 7.3);
    gu.uTime.value = lu.uTime.value = calm ? t * 0.5 : t; gu.uTwinkle.value = calm ? 0 : 1;
    gu.uSpread.value = spread; gu.uVeil.value = veil; gu.uHeat.value = heat; gu.uFlow.value = flow; gu.uMoon.value = moon; gu.uPath.value = path;
    gu.uFire.value = this.glowK * flick; gu.uSmoke.value = sm(t, T_FIRE + 0.3, 3.2) * (back ? 1 - sm(ret, 0.3, 0.9) : 1);
    const fireL = this.glowK * flick;
    lu.uFire.value = fireL; lu.uHeat.value = heat; lu.uStream.value = stream; lu.uMoon.value = moon;
    lu.uCinder.value = sm(t, T_SWELL + 0.6, T_SWELL + 1.6) * heat;
    const lavA = heat * sm(flow, 0.05, 0.4), lavB = heat * sm(flow, 0.45, 0.85);
    lu.uLavaI.value.set(lavA, lavB);
    cu.uFire.value = fireL; cu.uMoon.value = moon;
    const rise = lu.uRise.value;
    for (let i = 0; i < LAND.length; i++) rise[i] = showing ? ease.out(ramp(L.t, RISE[i][0], RISE[i][1])) : back ? b0.rise[i] * (1 - ease.inOut(ramp(ret, 0.36, 0.74))) : 0;

    // ---- the marks
    this.n = 0;
    const v = this.v, sC = this.cSpark, kc = this.kc;
    // the fountain's sparks: thrown up, slowly, arching over to the left; each a short streak along the way it goes
    if (F > 0.02 || back) for (const s of this.SP) {
      const cyc = t / s.P + s.ph, k = Math.floor(cyc), age = (cyc - k) * s.P, tb = t - age;
      if (tb < T_FIRE || (back && tb > this.bT + 0.25)) continue;
      const Fb = this.fount(tb, calm), r1 = hash(s.i, k), r2 = hash(s.i + 31.7, k), r3 = hash(s.i + 57.1, k), r4 = hash(s.i + 83.3, k);
      if (Fb < 0.04 || r1 > 0.35 + Fb) continue;
      const vh = (0.45 + 0.58 * Math.pow(r2, 0.6)) * Math.sqrt(Fb), vu = -0.09 + (r3 - 0.5) * 0.38 * (0.5 + 0.5 * r2), vo = 0.01 + (r4 - 0.5) * 0.14;
      const u = VENT.u + (r4 - 0.5) * 0.03 + vu * age, o = VENT.o + vo * age, h = VENT.h + 0.01 + vh * age - 0.5 * GRAV * age * age;
      if (h < landH(MT, u - MT.u, o - MT.o) + 0.004) continue;
      const life = 2 * vh / GRAV + 0.2, qa = age / life, vy = vh - GRAV * age, sp = Math.hypot(vu, vy, vo) || 1e-4;
      const ci = Math.min(3.999, qa * 4.4), c0 = sC[Math.floor(ci)], c1 = sC[Math.floor(ci) + 1]; kc.copy(c0).lerp(c1, ci - Math.floor(ci));
      const sz = (0.034 - 0.01 * qa) * (0.7 + 0.6 * r1), young = 1 - sm(age, 0.05, 0.4);
      this.W(u, h, o, v);
      this.put(v.x, v.y, v.z, sz * (0.6 + 0.3 * young), sz * (1.4 + 3.6 * sp) * (1 + 1.4 * young), K_SPARK, (1 - 0.5 * sm(qa, 0.6, 1.05)) * sm(age, 0, 0.08), 0, 0, kc, 0.9, (L.tx * vu + L.nx * vo) / sp, vy / sp, (L.tz * vu + L.nz * vo) / sp);
    }
    // the fountain itself: its glow in the air, a sheath of red fire, the yellow column in it, the white of the crater,
    // and the spray: long strokes fanned up out of the crater, leaning a little the way the wind goes, as he painted it
    { const on = sm(t, T_FIRE, T_FIRE + 0.5) * heat, fk = calm ? 1 : 1 + 0.06 * Math.sin(t * 15), top = 0.44 * F, ws = calm ? 0.5 : 1;
      this.W(VENT.u, VENT.h + 0.1, VENT.o - 0.02, v); this.put(v.x, v.y, v.z, 0.42 + 0.3 * F, 0.36 + 0.3 * F, K_SOFT, 0.07 * (0.25 + 0.75 * F) * on, 0, 0, sC[2], 1, 0, 0, 0);
      this.W(VENT.u - 0.014, VENT.h + 0.02 + top * 0.5, VENT.o, v); this.put(v.x, v.y, v.z, 0.12 + 0.07 * F, top * 1.15 + 0.07, K_SOFT, 0.34 * (0.3 + 0.7 * F) * on * fk, 0, 0, sC[2], 0.9, 0, 0, 0);
      this.W(VENT.u - 0.006, VENT.h + 0.015 + top * 0.36, VENT.o, v); this.put(v.x, v.y, v.z, 0.05 + 0.035 * F, top * 0.95 + 0.05, K_SOFT, 0.5 * (0.3 + 0.7 * F) * on * fk, 0, 0, sC[1], 1, 0, 0, 0);
      this.W(VENT.u, VENT.h + 0.02, VENT.o, v); this.put(v.x, v.y, v.z, 0.07 + 0.04 * F, 0.06 + 0.08 * F, K_SOFT, 0.7 * (0.35 + 0.65 * F) * on, 0, 0, sC[0], 1, 0, 0, 0);
      for (const y of this.SY) {
        const ln = 0.86 * top * y.len * (0.8 + 0.2 * Math.sin(t * y.om * ws + y.ph)) * (1 - 0.5 * Math.abs(y.an + 0.1) / 0.36), du = Math.sin(y.an), dh = Math.cos(y.an);
        if (ln < 0.02) continue;
        kc.copy(sC[1]).lerp(sC[2], clamp01(Math.abs(y.an + 0.1) * 2.6 + 0.15));
        this.W(VENT.u + du * (0.02 + ln * 0.55), VENT.h + 0.01 + dh * (0.02 + ln * 0.55), VENT.o + y.dz * 0.05, v);
        this.put(v.x, v.y, v.z, 0.026 * y.w * (0.6 + 0.4 * F), ln * 1.25, K_SPARK, 0.7 * on * (0.4 + 0.6 * F), 0, 0, kc, 0.9, L.tx * du + L.nx * y.dz * 0.2, dh, L.tz * du + L.nz * y.dz * 0.2);
      } }
    // clots of fire: over and down onto the flank, where they lie and cool
    for (const b of this.BM) {
      const tau = t - b.t0; if (tau < 0 || tau > b.T + 4.5 || (back && b.t0 > this.bT)) continue;
      if (tau < b.T) {
        const vy = b.vh - GRAV * tau, sp = Math.hypot(b.vu, vy, b.vo);
        this.W(VENT.u + b.vu * tau, VENT.h + b.vh * tau - 0.5 * GRAV * tau * tau, VENT.o + b.vo * tau, v);
        this.put(v.x, v.y, v.z, 0.04, 0.04 * (1.2 + 1.6 * sp), K_SPARK, 1, 0, 0, sC[1], 0.85, (L.tx * b.vu + L.nx * b.vo) / sp, vy / sp, (L.tz * b.vu + L.nz * b.vo) / sp);
      } else {
        const q = (tau - b.T) / 4.5; kc.copy(sC[1]).lerp(sC[3], sm(q, 0, 0.5));
        this.W(b.lu, b.lh + 0.012, b.lo, v);
        this.put(v.x, v.y, v.z, 0.04, 0.04, K_SPARK, (1 - sm(q, 0.45, 1)) * heat, 0, 0, kc, 0.8, 0, 0, 0);
      }
    }
    // the smoke: up out of the crater, lit from under, and away to the left under the frames
    for (const p of this.SM) {
      const cyc = (t - T_FIRE) / SM_LIFE - p.j; if (cyc < 0) continue;
      const tau = (cyc - Math.floor(cyc)) * SM_LIFE, tb = t - tau;
      if (tb < T_FIRE || (back && tb > this.bT)) continue;
      const E = 0.35 + 0.65 * this.fount(tb, calm);
      const r = Math.min(0.22, (0.065 + 0.036 * tau) * (0.85 + 0.3 * p.c));
      const u = VENT.u + (p.a - 0.5) * 0.06 - 0.27 * (tau - 1.3 * (1 - Math.exp(-tau / 1.3))) + 0.03 * Math.sin(t * 0.5 + 6 * p.d);
      const h = Math.min(0.83 - r * 0.7 - 0.13 * p.d, VENT.h + 0.06 + (0.3 + 0.14 * p.c) * (1 - Math.exp(-tau / 1.5)) * (0.75 + 0.25 * E) + 0.015 * Math.sin(t * 0.7 + 7 * p.a));
      const o = VENT.o - 0.05 + (p.b - 0.5) * 0.1 - 0.08 * (1 - Math.exp(-tau / 2));
      const a = sm(tau, 0, 0.4) * (0.6 - 0.3 * ramp(tau, 1.2, 6)) * (1 - ramp(tau, 5.0, SM_LIFE)) * E * (back ? 1 - sm(ret, 0.1, 0.8) : 1);
      const hot = (Math.exp(-tau / 1.6) * 0.95 + 0.12) * (0.25 + 0.75 * F) * heat + 0.04;
      this.W(u, h, o, v);
      this.put(v.x, v.y, v.z, r * 2.5, r * 1.9, K_SMOKE, a, p.a * TAU + tau * 0.06 * (p.c - 0.5), clamp01(hot), this.cWhite, 0, 0, 0, 0);
    }
    // steam where the lava meets the ground, and the lava's glow in the air over it
    for (const q of this.ST) {
      if (q.s > flow - 0.04 || heat < 0.05) continue;
      const age = (t / q.P + q.a) % 1;
      this.W(q.ru + (q.b - 0.5) * 0.12 - 0.07 * age, 0.03 + 0.16 * age, q.ro - 0.16 - 0.06 * q.c, v);
      this.put(v.x, v.y, v.z, 0.07 + 0.11 * age, 0.08 + 0.14 * age, K_SOFT, 0.2 * Math.sin(Math.PI * age) * heat, 0, 0, this.cSteam, 0.35, 0, 0, 0);
    }
    for (const q of this.HZ) {
      const k = sm(flow, q.s - 0.05, q.s + 0.2) * heat; if (k < 0.02) continue;
      this.W(q.ru, 0.05, q.ro, v); this.put(v.x, v.y, v.z, 0.8, 0.22, K_SOFT, 0.07 * k, 0, 0, this.cHaze, 1, 0, 0, 0);
    }
    // his bush, against the lava
    { const k = rise[STONE.k]; if (k > 0.03) for (let i = 0; i < N_BUSH; i++) {
      const s = (0.24 + 0.05 * (i % 2)) * (1 - 0.14 * i) * k, sway = (calm ? 0.5 : 1) * 0.03 * Math.sin(t * 1.3 + i);
      this.W(STONE.u - 0.15 + 0.08 * i, s * 0.5 + 0.005, STONE.o - 0.04 + 0.03 * (i % 2), v);
      this.put(v.x, v.y, v.z, s, s, K_BUSH, Math.min(1, k * 1.5), (i % 2 ? -0.12 : 0.1) + sway, 0.35, this.cBush, 0.12, 0, 0, 0);
    } }
    this.people(L, t, showing, back, ret, rise[ROCK.k], rise[HILL.k], F, calm);
    this.flush(cam);

    // ---- sound, and the one line
    if (showing) this.band.play(L.t);
    const near = Math.max(0, 1 - Math.hypot(cam.position.x - L.cx, cam.position.z - L.cz) / 12), q = L.quiet ? 0 : (calm ? 0.6 : 1) * near;
    this.rumble.set(0.05 * F * q, calm ? 0.6 : 0.3); this.hiss.set(0.011 * F * F * q, calm ? 0.6 : 0.3);
    if (showing && !this.told && !L.quiet && L.t > T_MOON + 0.5) { this.told = true; L.k.say('The moon comes out.', 3); }
  },

  // ---------------------------------------------------------------- the people on the rock, and the dog
  // Each is a few dark touches on a small frame of joints: a coat, a head in a cocked hat, two legs, two arms.
  // a standing man, S tall: where his feet are (and how high), the way he faces (fu, fo), how far through a step, an arm
  // up (0..1) at (tu, th, to)
  man(S, u, o, h0, fu, fo, walk, step, raise, tu, th, to, coat, a, moon) {
    const L = this.L, J = this.J, t = this.pt, calm = this.pcalm;
    if (a < 0.01) return;
    const fl = Math.hypot(fu, fo) || 1; fu /= fl; fo /= fl; const su = -fo, so = fu;
    const st = Math.sin(step) * 0.085 * S * walk, lift = Math.max(0, Math.cos(step)) * 0.03 * S * walk, bob = Math.abs(Math.cos(step)) * 0.012 * S * walk;
    const lean = 0.02 * Math.sin(t * 0.9 + u * 7) * (calm ? 0.5 : 1) + 0.03 * walk;
    this.W(u - su * 0.055 * S + fu * st, h0 + lift, o - so * 0.055 * S + fo * st, J.b); this.W(u - su * 0.05 * S + fu * lean * S, h0 + 0.46 * S + bob, o - so * 0.05 * S + fo * lean * S, J.c); this.limb(J.c, J.b, 0.13 * S, K_LIMB, a, 0.5, this.cLeg, moon);
    this.W(u + su * 0.055 * S - fu * st, h0 + Math.max(0, -Math.cos(step)) * 0.03 * S * walk, o + so * 0.055 * S - fo * st, J.b); this.W(u + su * 0.05 * S + fu * lean * S, h0 + 0.46 * S + bob, o + so * 0.05 * S + fo * lean * S, J.c); this.limb(J.c, J.b, 0.13 * S, K_LIMB, a, 0.5, this.cLeg, moon);
    this.W(u + fu * lean * 2.2 * S, h0 + 0.86 * S + bob, o + fo * lean * 2.2 * S, J.d);                          // shoulders
    this.W(u + fu * lean * 0.6 * S, h0 + 0.3 * S + bob, o + fo * lean * 0.6 * S, J.e); this.limb(J.d, J.e, 0.3 * S, K_COAT, a, 1, coat, moon, 1.05);
    // the arms: one hangs; the other goes up at what he is looking at
    for (const sd of SIDES) {
      this.W(u + su * sd * 0.115 * S + fu * lean * 2 * S, h0 + 0.8 * S + bob, o + so * sd * 0.115 * S + fo * lean * 2 * S, J.f);
      const up = sd > 0 ? raise : 0, sw = Math.sin(step) * 0.05 * S * walk * sd, du = (su * sd * 0.04 + fu * 0.02) * S + fu * sw, dq = (so * sd * 0.04 + fo * 0.02) * S + fo * sw;
      J.g.set(J.f.x + L.tx * du + L.nx * dq, J.f.y - 0.32 * S, J.f.z + L.tz * du + L.nz * dq);
      if (up > 0.001) { const tl = Math.hypot(tu, th, to) || 1, R = 0.34 * S / tl; J.b.set(J.f.x + (L.tx * tu + L.nx * to) * R, J.f.y + th * R, J.f.z + (L.tz * tu + L.nz * to) * R); J.g.lerp(J.b, up); J.g.y += Math.sin(Math.PI * up) * 0.06 * S; }
      this.limb(J.f, J.g, 0.085 * S, K_LIMB, a, 0.5, coat, moon);
    }
    this.W(u + fu * lean * 2.6 * S, h0 + 0.945 * S + bob, o + fo * lean * 2.6 * S, J.b);
    this.put(J.b.x, J.b.y, J.b.z, 0.29 * S, 0.29 * S, K_HEAD, a, 0.06 * Math.sin(t * 0.7 + o * 9), 1, this.cHat, moon, 0, 0, 0);
  },
  // a point of the dog: forward, up, to its side (from where it is, this.dg)
  dp(f, h, sd, out) { const g = this.dg; return this.W(g.u + g.fu * f * g.D - g.fo * sd * g.D, g.h0 + h * g.D + g.bob, g.o + g.fo * f * g.D + g.fu * sd * g.D, out); },

  people(L, t, showing, back, ret, rockUp, hillUp, F, calm) {
    const J = this.J, S = 0.19, fade = back ? 1 - sm(ret, 0.2, 0.55) : 1;
    this.pt = t; this.pcalm = calm;
    const tw = showing ? L.t : 99;
    // the crowd on the headland, as he has them: small against the bay, the fire on one side of them and the moon on
    // the other. They came up with it. One has an arm up at the fountain; when the moon comes two of them turn to it.
    if (hillUp > 0.05) for (let i = 0; i < CROWD.length; i++) {
      const q = CROWD[i], u = HILL.u + q[0], o = HILL.o + q[1], h0 = landH(HILL, q[0], q[1]) * hillUp + 0.003;
      const turn = q[3] && showing ? ease.inOut(ramp(L.t, T_TURN + q[3], T_TURN + q[3] + 0.9)) : q[3] && back ? 1 : 0;
      const a0 = Math.atan2(VENT.o + 0.5 - o, VENT.u - u) + q[4], a1 = Math.atan2(-o, MOON_U - u), an = a0 + Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)) * turn;
      const up = q[5] === 1 ? (showing ? ease.inOut(ramp(L.t, T_POINT + 0.3, T_POINT + 0.9)) * (1 - sm(L.t, 6.2, 7.2)) : 0) : q[5] === 2 ? (showing ? ease.inOut(ramp(L.t, T_TURN + q[3] + 0.5, T_TURN + q[3] + 1.2)) : back ? 1 - sm(ret, 0, 0.3) : 0) : 0;
      const tu = q[5] === 2 ? MOON_U - u : VENT.u - u, th = q[5] === 2 ? MOON_H - 0.3 : VENT.h + 0.1, to = q[5] === 2 ? -o : VENT.o - o;
      this.man(q[2], u, o, h0, Math.cos(an), Math.sin(an), turn > 0 && turn < 1 ? 0.4 : 0, t * 8 + i, up, tu, th, to, this.cCoat[i % 3], Math.min(1, hillUp * 1.4) * fade, 0.9);
    }
    if (rockUp < 0.05) return;
    // the first gentleman: walks on, stops, and puts his arm up at the fountain when it goes up
    {
      const k = ease.inOut(ramp(tw, 1.6, 3.0)), u = lerp(-1.5, A1[0], k), o = lerp(1.3, A1[1], k), moving = k > 0 && k < 1 ? Math.min(1, k * 6, (1 - k) * 6) : 0;
      const fu = lerp(0.36, VENT.u - u, sm(k, 0.7, 1)), fo = lerp(0.22, VENT.o - o, sm(k, 0.7, 1));
      const raise = showing ? ease.inOut(ramp(L.t, T_POINT, T_POINT + 0.55)) * (0.9 + 0.1 * Math.sin(t * 1.1)) : back ? 1 - sm(ret, 0, 0.3) : 0;
      this.man(S, u, o, landH(ROCK, u - ROCK.u, o - ROCK.o) * rockUp + 0.004, fu, fo, moving, tw * 9.5, raise, VENT.u - u, VENT.h + 0.3 - 0.25, VENT.o - o, this.cCoat[0], sm(tw, 1.6, 2.0) * fade, 0.55);
    }
    // the second: a step behind him; when the moon comes out he turns round to it and points up at it, in the picture
    {
      const k = ease.inOut(ramp(tw, 1.85, 3.25)), u = lerp(-1.56, B1[0], k), o = lerp(1.36, B1[1], k), moving = k > 0 && k < 1 ? Math.min(1, k * 6, (1 - k) * 6) : 0;
      const turn = showing ? ease.inOut(ramp(L.t, T_TURN, T_TURN + 0.8)) : back ? 1 : 0, mu = MOON_U - u, mo = -o;
      const a0 = Math.atan2(lerp(0.2, VENT.o - o, sm(k, 0.7, 1)), lerp(0.53, VENT.u - u, sm(k, 0.7, 1))), a1 = Math.atan2(mo, mu), an = a0 + Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)) * turn;
      const raise = showing ? ease.inOut(ramp(L.t, T_TURN + 0.5, T_TURN + 1.15)) : back ? 1 - sm(ret, 0, 0.3) : 0;
      this.man(S, u, o, landH(ROCK, u - ROCK.u, o - ROCK.o) * rockUp + 0.004, Math.cos(an), Math.sin(an), Math.max(moving, turn > 0 && turn < 1 ? 0.5 : 0), tw * 9.1 + 1.3, raise, mu, MOON_H - 0.35, mo, this.cCoat[1], sm(tw, 1.85, 2.25) * fade, 0.7);
    }
    // the one who sits on the end of the rock, legs over the edge, leaning back on a hand: he came up with it
    {
      const u = ROCK.u + 0.2, o = ROCK.o + 0.02, h0 = landH(ROCK, u - ROCK.u, o - ROCK.o) * rockUp + 0.006, a = Math.min(1, rockUp * 1.5) * fade, c = this.cCoat[2], moon = 0.75;
      const fu = 0.86, fo = -0.5, sway = 0.012 * Math.sin(t * 0.8) * (calm ? 0.5 : 1), kick = 0.03 * Math.sin(t * 1.7) * (calm ? 0.4 : 1);
      this.W(u, h0 + 0.02 * S, o, J.a); this.W(u - fu * (0.1 + sway) * S, h0 + 0.42 * S, o - fo * (0.1 + sway) * S, J.d);
      this.limb(J.d, J.a, 0.32 * S, K_COAT, a, 1, c, moon, 1.05);
      for (const sd of SIDES) {
        this.W(u + fu * 0.24 * S - fo * sd * 0.05 * S, h0 + 0.03 * S, o + fo * 0.24 * S + fu * sd * 0.05 * S, J.b); J.c.copy(J.a); this.limb(J.c, J.b, 0.1 * S, K_LIMB, a, 0.5, this.cLeg, moon);
        this.W(u + fu * (0.27 + kick * sd) * S - fo * sd * 0.05 * S, h0 - 0.2 * S, o + fo * (0.27 + kick * sd) * S + fu * sd * 0.05 * S, J.c); this.limb(J.b, J.c, 0.085 * S, K_LIMB, a, 0.5, this.cLeg, moon);
      }
      this.W(u - fu * 0.12 * S + fo * 0.1 * S, h0 + 0.37 * S, o - fo * 0.12 * S - fu * 0.1 * S, J.f); this.W(u - fu * 0.27 * S + fo * 0.12 * S, h0 + 0.015 * S, o - fo * 0.27 * S - fu * 0.12 * S, J.g);
      this.limb(J.f, J.g, 0.07 * S, K_LIMB, a, 0.5, c, moon);
      this.W(u - fu * (0.12 + sway) * S, h0 + 0.52 * S, o - fo * (0.12 + sway) * S, J.b);
      this.put(J.b.x, J.b.y, J.b.z, 0.29 * S, 0.29 * S, K_HEAD, a, 0.08, 1, this.cHat, moon, 0, 0, 0);
    }
    // their dog: trots on ahead of them, sits down between them and the one who sits, and watches too
    {
      const k = ease.inOut(ramp(tw, 1.35, 2.7)), u = lerp(-1.42, ROCK.u + 0.09, k), o = lerp(1.42, ROCK.o + 0.07, k), moving = k > 0 && k < 1 ? Math.min(1, k * 6, (1 - k) * 6) : 0;
      const sit = sm(tw, 2.85, 3.35), a = sm(tw, 1.35, 1.7) * fade, h0 = landH(ROCK, u - ROCK.u, o - ROCK.o) * rockUp + 0.004, D = 0.105, c = this.cDog, cd = this.cDogD, moon = 0.6;
      let fu = lerp(0.51, VENT.u - u, sm(k, 0.75, 1)), fo = lerp(0.17, VENT.o - o, sm(k, 0.75, 1)); const fl = Math.hypot(fu, fo); fu /= fl; fo /= fl;
      const trot = tw * 15, bob = Math.abs(Math.sin(trot)) * 0.035 * D * moving;
      const dg = this.dg; dg.u = u; dg.o = o; dg.fu = fu; dg.fo = fo; dg.h0 = h0; dg.D = D; dg.bob = bob;
      // its body is one touch: trotting, a long one from chest to rump; sitting, one that is narrow at the shoulders
      // and full at the haunches, leaning forward over its forelegs (so it is a sitting dog from behind as well)
      if (sit < 0.98) { this.dp(-0.36, 0.5, 0, J.a); this.dp(0.3, 0.54, 0, J.b); this.limb(J.b, J.a, 0.36 * D, K_LIMB, a * (1 - sit), 0.5, c, moon, 1.3); }
      this.dp(lerp(0.3, 0.14, sit), lerp(0.54, 0.6, sit), 0, J.b); this.dp(lerp(-0.36, -0.14, sit), lerp(0.5, 0, sit), 0, J.a);
      if (sit > 0.02) this.limb(J.b, J.a, 0.6 * D, K_COAT, a * sit, 0.5, c, moon, 1.08);
      for (const sd of SIDES) {
        const sw = Math.sin(trot + (sd > 0 ? 0 : Math.PI)) * 0.2 * moving;
        this.dp(lerp(0.3, 0.2, sit) + sw, 0, sd * 0.08, J.c); this.limb(J.b, J.c, 0.11 * D, K_LIMB, a, 0.4, cd, moon);                          // forelegs
        if (sit < 0.95) { this.dp(-0.36, 0.5, 0, J.d); this.dp(-0.38 - sw, 0, sd * 0.08, J.c); this.limb(J.d, J.c, 0.13 * D, K_LIMB, a * (1 - sit), 0.4, cd, moon); }      // hind legs, folded under when it sits
      }
      // the neck and the head: a long muzzle, towards the fire, and round to the moon after its master's; ears; the tail
      const look = showing ? sm(L.t, T_TURN + 0.3, T_TURN + 1.0) : 0, mx = lerp(1, 0.4, look), ms = lerp(0, 0.6, look), hx = lerp(0.46, 0.2, sit), hy = lerp(0.76, 0.84, sit);
      this.dp(hx, hy, 0, J.c); this.limb(J.b, J.c, 0.24 * D, K_LIMB, a, 0.4, c, moon, 1.15);
      this.dp(hx - 0.08, hy + 0.03, 0, J.c); this.dp(hx + 0.3 * mx, hy - 0.07, 0.3 * ms, J.d); this.limb(J.c, J.d, 0.26 * D, K_LIMB, a, 0.5, c, moon, 1.1);
      for (const sd of SIDES) { this.dp(hx - 0.04, hy + 0.05, sd * 0.07, J.c); this.dp(hx - 0.1, hy + 0.2, sd * 0.1, J.d); this.limb(J.c, J.d, 0.1 * D, K_LIMB, a, 0.3, cd, moon, 1.2); }
      const wag = Math.sin(t * (calm ? 3 : 7)) * 0.1 * (0.3 + 0.7 * sit);
      this.dp(lerp(-0.36, -0.2, sit), lerp(0.52, 0.06, sit), 0, J.c); this.dp(lerp(-0.68, -0.52, sit), lerp(0.68, 0.04, sit), wag, J.d); this.limb(J.c, J.d, 0.09 * D, K_LIMB, a, 0.3, c, moon);
    }
  },

  flush(cam) {
    const n = this.n, q = this.q, e = cam.matrixWorld.elements, fx = -e[8], fy = -e[9], fz = -e[10], cx = cam.position.x, cy = cam.position.y, cz = cam.position.z;
    const ord = this.order; ord.length = n;
    for (let i = 0; i < n; i++) { ord[i] = i; q.dep[i] = (q.x[i] - cx) * fx + (q.y[i] - cy) * fy + (q.z[i] - cz) * fz; }
    ord.sort(this.byDepth);
    const M = this.cards.instanceMatrix.array, I = this.aInfo.array, C = this.aCol.array, A = this.aAxis.array;
    for (let j = 0; j < n; j++) {
      const i = ord[j], m = j * 16;
      M[m] = q.w[i]; M[m + 5] = q.l[i]; M[m + 10] = 1; M[m + 15] = 1; M[m + 12] = q.x[i]; M[m + 13] = q.y[i]; M[m + 14] = q.z[i];
      I[j * 4] = q.k[i]; I[j * 4 + 1] = q.a[i]; I[j * 4 + 2] = q.s[i]; I[j * 4 + 3] = q.t[i];
      C[j * 4] = q.c[i * 4]; C[j * 4 + 1] = q.c[i * 4 + 1]; C[j * 4 + 2] = q.c[i * 4 + 2]; C[j * 4 + 3] = q.c[i * 4 + 3];
      A[j * 3] = q.ax[i * 3]; A[j * 3 + 1] = q.ax[i * 3 + 1]; A[j * 3 + 2] = q.ax[i * 3 + 2];
    }
    this.cards.count = n; this.cards.visible = n > 0;
    this.cards.instanceMatrix.needsUpdate = true; this.aInfo.needsUpdate = true; this.aCol.needsUpdate = true; this.aAxis.needsUpdate = true;
  },
});
