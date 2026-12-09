// Pierre-Jacques Volaire, The Eruption of Vesuvius (1771), Gallery 219. The word: spectacle.
//
// A long night picture with two lights in it. On the left the mountain throws up a fountain of fire into a great
// lit cloud of smoke, and a river of lava comes down its left flank and spreads over the plain in orange sheets
// with dark crust on them; on the right, over the Bay of Naples, a cold moon looks through a hole in the cloud
// and lays a pale road on the water, with a far island on the horizon. Between the two lights and in front of
// them it is all dark ground, and on that ground stand the people the picture is really about: gentlemen in
// cocked hats on a rock, one with his arm up, a pale dog beside them, one sitting with his legs over the edge; a
// crowd on the headland in the middle, which is ochre on the side of the fire and dark on the side of the moon.
// The museum's own words for what they are doing are that they "observe the spectacle"; it says their small size
// is there to give the size of the mountain, and that pictures like this were sold to travellers who had come to
// see it. So the word is spectacle: a thing watched from a safe place, by people who came to watch.
// (Church's Cotopaxi in Gallery 161 has the word erupt and a column of smoke that goes up over its frame on a
// chord; Turner's Aosta has the avalanche and the thunder. This show's moment is neither a burst nor a bang: it
// is the people turning from one light to the other. Munch's Girl by the Window in Gallery 245 has moonlight too,
// the only light in a private room, which a cloud takes away and gives back; here the moon is the second of two
// lights, it lies on water, nobody's room is dark for it, and what you watch is the watchers turning round to it.)
//
// Look at it and his night comes out under the picture: his sky on the wall under the frames and his dark ground
// over the floor, laid in his brush, whose strokes run out one by one at their ends. Nothing rises out of the
// floor: the land is there in the dark, and the fire's light finds it, stroke by stroke, the high parts first. A
// glow starts in the crater, and the mountain is a dark mass against its own lit smoke, red down the flank the
// lava comes down. The fountain is a column of his strokes, red at its edges and gold inside, never white, with
// sparks thrown up and arching over and lit smoke rolling away to the left. The lava reaches the plain and creeps
// across it, crusting as it goes. On the rock near you three of his tourists are found by the light: one stands
// watching, one is turned to him, talking, his hand on his hip, one sits on the end of the rock; on the headland
// two knots of the crowd stand on the slope, leaning and turning to each other. The fountain sinks; for a moment the
// mountain holds its breath; then it goes up as high as it can go under the picture, the smoke goes gold, clots of
// fire fall on the flank, and the first gentleman puts his arm up at it. And while everyone is looking at that, the
// other light arrives: the bay goes from black to pale, the cloud on the wall takes a silver edge, a road of
// moonlight unrolls across the water, and everything dark takes a second, cold edge. Then the main moment: the
// watchers turn round to it. The second gentleman turns right round and points up at the painted moon; the first
// looks over his shoulder, drops his arm and turns too; the one who sits looks round; on the headland five turn,
// two pointing; the near cheeks that were dark take the moon. While you keep looking the fountain breathes, the
// lava creeps and the moon's road glitters. When you stop, the fire dies down, the lava cools through red to black,
// the moon goes in, the land and the people go back into the dark, and the night draws back under the picture.
//
// How it is made: three draw calls. The ground and the sky are one mesh with one shader: on the floor his dark
// earth in long dragged strokes of his browns, with an edge made of whole strokes laid along it; the lava (a river
// along a line, its crust in rafts that drift down it, bright along the rafts' edges, its light on the ground beside
// it) and the bay with the shoals and the moon's road; on the wall under the frames his sky, its top and its ends
// made of whole strokes dragged along the wall: night, the smoke with the fire in it on the left, the pale horizon
// and the moonlit cloud on the right. The land is a second: the mountain, the headland, the two rocks, a crag at
// the far left and the far island, smooth height fields broken by small ledges and notches (nothing is faceted),
// painted in the shader: dark earth in his touches, which the light picks out one from the next; lit warm only
// where the fire and the lava reach, edged cold along the crests from where the moon is; the lava down the flank,
// the flank's red and the cinders are painted there too. It is found by the light by throwing its pixels away
// stroke by stroke until it is all there. (It is drawn after the gallery's own pool of light on the floor, so
// that light does not land along its foot, and its foot breaks up into the ground's strokes.) Everything else is
// his touch, soft marks that face you, in one instanced mesh: the fountain's strokes and sparks (each lies along
// the way it is going), the smoke, the steam along the lava, the bush against the lava, and the people. His people
// are flat dark shapes with a hot rim, so here they are his painted figures: each man drawn as he drew them, in his
// paint on a card (a frock coat with its skirts flaring, breeches and pale stockings, a three-cornered hat seen from
// behind or in profile, an arm down, on the hip, pointing at the fire or at the moon; one seated), the card standing
// upright on the rock and turned towards the room, never further round than about 35 degrees from square to the wall,
// so no camera sees one edge-on (one a camera would see nearly edge-on fades away, leaving its shadow). A change of
// pose is two drawn poses crossfaded. The fire's rim and the moon's are laid on in the shader, on the edge of the
// shape that faces each light.
//
// Where it reaches. Nothing is solid and nothing stays out after the look. The ground lies from about 2.2 m left
// of the picture's middle to 2.1 m right of it and comes 1.8 m out from the wall. The sky on the wall has his
// cloud's billowing edge for its top, everywhere under 0.59 m: under the lowest thing on the wall it must clear (the
// numeral a woken work is given under its label, from 0.63 m; the label itself from 0.75 m), 30 cm under the lowest
// frame (the Loutherbourg's, 0.89 m); its left end stops 1.9 m from the middle, short of Milton's label. (As a guard
// it is also cut away round every label on this wall, its green ring and its numeral; along this wall that cut never
// touches it.) So nothing of the show is ever on a label, a numeral or a frame. The mountain is 0.5 m high and 0.33 m from the wall; its sparks top out at about 0.8 m, and
// the smoke stays under 0.7 m and no further left than 1.6 m from the middle. The gentlemen on the rock are 17 cm
// tall and the crowd on the headland 12 to 13 cm: his scale, small against the mountain, so no camera gets them large;
// the turn to the moon reads by the crowd's movement against the pale bay (five of six turn, two point) and by the
// gentleman who points. From the look camera nothing comes in front of any canvas.
//
// The sounds are the mountain's and one other: a low rumble and a hiss that rise and fall with the fountain
// (they swell, they do not bang), and, when the moon comes, three soft clear notes one after another, D, A and
// F sharp, ours and not a tune. The one line, when the great fountain goes up, says what is happening. With
// "Reduce motion and flashing" on (read as the show runs) the great fountain rises more slowly and not as high, its
// held breath is shallower and slower, the glow in the smoke follows it more slowly still, nothing flickers, fewer
// sparks come and each comes and goes softly, the clots of fire come in softly, the moon's road does not twinkle,
// the crust drifts at half speed and every sound is quieter and eased in. Nothing flashes at any setting.
//
// The people are his tourists: clothed, grown, at their ease, seen from behind as he shows them, doing what they do
// in the picture, which is look. Nobody runs and nobody is in danger; the fire stays on its mountain and the lava
// goes by below the rock. That they turn to the moon, and point at it, is the show's.
//
// What it does not do: the dog stays in the picture (brought out at this size it did not read as a dog, and a
// thing that is not quite a dog is worse than none), and so do the couple picking their way over the rough ground
// in the lower middle; nothing burns, nothing is thrown at the toy or the camera, no spark, ash or smoke leaves the
// mountain's own corner of the floor or comes near a canvas or a label, no light is laid on the room, and nothing
// of it gets out into the building.

import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, canvasTexture } from '../paintlife.js';
import { strokes } from './brush.js';
import { score } from './stagecraft.js';

const TAU = Math.PI * 2;
const sm = (x, a, b) => ease.smooth(ramp(x, a, b));
const hash = (a, b) => { const q = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return q - Math.floor(q); };

// ---------------------------------------------------------------- the place (u along the wall, h up, o out from it)
// the land: middle (u, o), reach left/right and back/front, height, the grid (rings, spokes), and how its outline wanders
const MT = { k: 0, u: -0.6, o: 0.32, ax: [0.7, 0.98], az: [0.3, 0.36], H: 0.5, nr: 26, ns: 96, th0: 2.62, wob: [0.05, 1.0, 0.04, 2.2, 0.03, 0.4] };
const HILL = { k: 1, u: 0.44, o: 1.4, ax: [0.34, 0.56], az: [0.18, 0.19], H: 0.17, nr: 22, ns: 96, th0: 0, wob: [0.1, 0.4, 0.08, 1.9, 0.05, 3.0], gr: [0.05, 4, 0.7, 0.03, 9, 2.0] };
const ROCK = { k: 2, u: -0.9, o: 1.6, ax: [0.33, 0.3], az: [0.15, 0.17], H: 0.17, nr: 20, ns: 96, th0: 0, wob: [0.1, 2.0, 0.08, 0.3, 0.05, 1.1], gr: [0.12, 3.5, 0.4, 0.07, 8, 1.3] };
const STONE = { k: 3, u: -0.3, o: 1.6, ax: [0.2, 0.17], az: [0.1, 0.1], H: 0.08, nr: 12, ns: 56, th0: 0, wob: [0.14, 0.7, 0.1, 2.5, 0.06, 4.0], gr: [0.1, 3, 1.0, 0.06, 7, 0.2] };
const CRAG = { k: 4, u: -1.78, o: 1.04, ax: [0.26, 0.3], az: [0.22, 0.24], H: 0.46, nr: 22, ns: 80, th0: 0, wob: [0.1, 1.3, 0.08, 3.3, 0.06, 0.2], gr: [0.14, 3, 0.2, 0.08, 7, 2.2] };
const ISLE = { k: 5, u: 0.72, o: 0.035, ax: [0.36, 0.24], az: [0.07, 0.06], H: 0.09, nr: 5, ns: 24, th0: 0, wob: [0.05, 0, 0.04, 1, 0.02, 2] };
const LAND = [MT, HILL, ROCK, STONE, CRAG, ISLE];
const FOUND = [[0.35, 1.7], [0.95, 2.3], [0.6, 1.85], [0.85, 2.1], [0.45, 1.9], [0.3, 1.5]];      // when the light finds each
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
  const lump = m.k === 0 ? 0.35 : m.k === 5 ? 0.25 : 1;
  if (m.k === 1) f += 0.06 * (fold(x * 11 + z * 6 + 0.4) - 0.5) * Math.min(1, r * 2.2) * (1 - Math.pow(r, 5));
  if (m.k === 2 || m.k === 3 || m.k === 4) f += (0.07 * (fold(x * 17 + z * 8 + m.k) - 0.5) + 0.05 * (fold(x * 9 - z * 26 + 2 * m.k) - 0.5)) * Math.min(1, r * 2.2) * (1 - Math.pow(r, 5));
  f += (0.04 * Math.sin(x * 29 + z * 17 + m.k * 2.1) + 0.035 * Math.sin(x * 13 - z * 27 + m.k * 1.3) + 0.02 * Math.sin(x * 53 + z * 47 + m.k)) * (1 - Math.pow(r, 5)) * lump;
  // and broken: small sharp ledges and notches, so no outline of it is a smooth loaf (the mountain's only along its crater rim)
  if (m.k >= 1 && m.k <= 4) f += (m.k === 1 ? 0.45 : m.k === 2 ? 1.3 : 1) * (0.075 * (fold(x * 38 + z * 21 + m.k * 1.7) - 0.5) + 0.05 * (fold(x * 71 - z * 43 + m.k) - 0.5) + 0.03 * (fold(x * 113 + z * 89 + 2 * m.k) - 0.5)) * Math.min(1, r * 3) * (1 - Math.pow(r, 6));
  if (m.k === 0) f += 0.05 * (fold(x * 47 + z * 31) - 0.5) * Math.exp(-Math.pow(Math.hypot(x - VX, z - VZ) / 0.12, 2));
  return m.H * Math.max(0, f);
}
const VENT = { u: MT.u + VX, o: MT.o + VZ, h: 0 };
VENT.h = landH(MT, VX, VZ) + 0.014;
// the lava's way over the floor: from the foot of the flank out round the mountain's left, then away across the plain
// to the right and towards you, to the headland's foot (it leaves the mountain: it is a river, not a ring round it)
const RIV = [[-1.21, 0.5], [-1.32, 0.8], [-1.0, 1.0], [-0.5, 1.07], [-0.08, 1.15], [0.16, 1.3]];
const rivAt = s => { const q = clamp01(s) * 5, i = Math.min(4, Math.floor(q)), f = q - i; return [lerp(RIV[i][0], RIV[i + 1][0], f), lerp(RIV[i][1], RIV[i + 1][1], f)]; };
const MOON_U = 0.81, MOON_H = 1.65;                    // the painted moon: along the wall, and above the floor
const GRAV = 1.2;                                      // the sparks fall slowly: it is a mountain, seen from far off
// the lights, as the land and the marks on it take them: over the crater; two low over the lava; the moon's way
const FIRE_S = [VENT.u, VENT.h + 0.22, VENT.o], LAVA_S = [[-1.1, 0.04, 0.9], [-0.3, 0.04, 1.08]], MOON_S = [0.52, 0.58, -0.62].map(v => v / Math.hypot(0.52, 0.58, 0.62));
// ---------------------------------------------------------------- the clock
const T_FIRE = 0.9, T_STREAM = 1.3, T_FLOW = 2.2, T_HUSH = 2.75, T_SWELL = 3.55, T_POINT = 4.0, T_MOON = 6.0, T_TURN = 6.8;
const N_SP = 80, N_SPRAY = 26, N_BOMB = 6, N_SM = 48, SM_LIFE = 7, N_ST = 12, N_BUSH = 4, N_HAZE = 4;
const NC = 420;                                        // (the marks are counted as they are laid; about 360 at the most)
const TOPF = 0.3;                                      // how high the fountain's column goes at its greatest
// the crowd on the headland, in two knots: where each stands on it (from its middle), how tall, a turn of his own from
// the fire (towards a neighbour), when he turns to the moon (0: he does not), an arm (1: up at the fountain, 2: up at the
// moon, 3: on his hip), and a lean to his side
const CROWD = [
  [-0.15, 0.015, 0.126, 0.35, 0.7, 1, 0.0], [-0.085, 0.045, 0.120, -1.1, 0.35, 2, 0.04], [-0.04, -0.01, 0.129, 0.9, 0.55, 0, -0.03],
  [0.27, 0.06, 0.124, -0.5, 0.15, 0, 0.03], [0.33, 0.02, 0.133, 0.2, 0.05, 2, 0.0], [0.385, 0.075, 0.118, 1.3, 0.4, 0, -0.04],
];
const SIDES = [-1, 1];
// the three on the rock: the one who points at the fountain, the one who turns to the moon, the one who sits
const A1 = [ROCK.u - 0.09, ROCK.o - 0.02], B1 = [ROCK.u + 0.03, ROCK.o + 0.035], C1 = [ROCK.u + 0.2, ROCK.o + 0.03];
// kinds of mark (cells of the atlas); a kind + 8 is the same mark lit by itself (fire)
const K_SMOKE = 0, K_SOFT = 1, K_DAB = 2, K_SPARK = 3, K_STROKE = 4, K_TOUCH = 5, K_LIMB = 6, K_BUSH = 7, K_FIRE = 12, K_FIG = 16;      // (K_FIG + n: his painted figure card n)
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
  // Where the wall's labels are, and the numeral a woken work is given under its label (src/twenty.js), on this wall:
  // the sky is cut away round each, with room for the label's green ring, so nothing of the show is ever on one.
  labelRects(L) {
    const out = [], mu = L.k && L.k.museum, cards = mu && mu.cards, M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
    const rel = (x, y, z) => [(x - L.cx) * L.tx + (z - L.cz) * L.tz, y - L.y, (x - L.cx) * L.nx + (z - L.cz) * L.nz];
    const GAP = 0.06 + 0.03;                    // the label's green ring (0.06), and clear wall beyond it
    for (const a of (mu && mu.arts) || []) {
      if (a.room !== L.art.room || a.nx == null || Math.abs(a.nx - L.nx) + Math.abs(a.nz - L.nz) > 0.01) continue;
      const [au, , ao] = rel(a.x, a.y, a.z); if (Math.abs(ao) > 0.3 || Math.abs(au) > 3.2) continue;
      let lu = au, lh = a.y - a.h / 2 - (a.reach || a.frame || 0.1) - 0.2 - L.y, hw = 0.08, hh = 0.055;
      if (cards && a.i != null) { cards.getMatrixAt(a.i, M); M.decompose(P, Q, S); if (S.x > 0.01) { const r = rel(P.x, P.y, P.z); lu = r[0]; lh = r[1]; hw = S.x / 2; hh = S.y / 2; } }
      // the numeral under it (0.1 m, 2.2 cm below), or over it if the label is low on the wall: one rect holds both
      const nb = lh - hh - 0.022 - 0.1, nt = lh + hh + 0.022 + 0.1, low = nb < 0.3;
      const b = low ? lh - hh - GAP : nb - 0.02, t = (low ? nt : lh + hh) + GAP;
      out.push(new THREE.Vector4(lu, (b + t) / 2, Math.max(hw, 0.05) + GAP, (t - b) / 2));
    }
    while (out.length < 4) out.push(new THREE.Vector4(99, 99, 0, 0));
    return out.slice(0, 4);
  },
  buildGround(L, col) {
    const pos = [], kind = [];
    const quad = (a, b, c, d, k) => { for (const p of [a, b, c, a, c, d]) { pos.push(p.x, p.y, p.z); kind.push(k); } };
    // (the wall's sheet hangs just behind the canvas's plane: in front of the skirting, and of the lamps' wash on the wall;
    // it is cut away round the labels in its shader, and it stops well under the frames)
    const F = (u, o) => L.floor(u, o, new THREE.Vector3()).setY(L.y + 0.015), Wp = (u, h) => L.at(u, h - (L.cy - L.y), -0.004, new THREE.Vector3());
    quad(F(-2.45, -0.004), F(2.35, -0.004), F(2.35, 1.95), F(-2.45, 1.95), 0);
    quad(Wp(-2.1, 0), Wp(2.25, 0), Wp(2.25, 0.8), Wp(-2.1, 0.8), 1);
    this.cuts = this.labelRects(L);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1));
    // his brush, dragged: long strokes, a little curved, in the browns of his ground (their alpha numbers each stroke)
    this.dragTex = strokes({
      size: 256, seed: 1771, n: 900, len: [26, 64], width: [5, 10], bend: 0.35, lift: 0.14, base: col('#1a130f', 0.2).getStyle(),
      colors: [['#1d1510', 4], ['#2a1e15', 3], ['#3a2a1c', 2], ['#4c3622', 1], ['#15100d', 2.5], ['#5a3a1e', 0.6]].map(([c, w]) => [col(c, 0.2).getStyle(), w]),
      angle: (x, y, r) => (r() - 0.5) * 0.5,
    });
    const u = this.gu = {
      uO: { value: L.floor(0, 0) }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) }, uCut: { value: this.cuts },
      uRiv: { value: RIV.map(p => new THREE.Vector2(p[0], p[1])) }, uVent: { value: new THREE.Vector3(VENT.u, VENT.h, VENT.o) }, uMoonU: { value: MOON_U },
      uTime: { value: 0 }, uSpread: { value: 0 }, uFlow: { value: 0 }, uHeat: { value: 0 }, uFire: { value: 0 }, uSmoke: { value: 0 }, uMoon: { value: 0 }, uPath: { value: 0 }, uVeil: { value: 0 }, uTwinkle: { value: 1 },
      tNoise: { value: this.noise }, tGround: { value: this.rockTex }, tDrag: { value: this.dragTex },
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
uniform vec3 uO, uVent; uniform vec4 uAx; uniform vec4 uCut[4]; uniform vec2 uRiv[6]; uniform float uMoonU, uTime, uSpread, uFlow, uHeat, uFire, uSmoke, uMoon, uPath, uVeil, uTwinkle;
uniform sampler2D tNoise, tGround, tDrag; uniform vec3 cCrust, cRed, cOrange, cYellow, cWhite, cG0, cG1, cGlowG, cBay0, cBay1, cShoal, cMoonL, cNight0, cNight1, cCloud, cHorizon, cSmShade, cSmMid, cGlowRed, cGlowGold;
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
  // horizon under the moon, and cloud that takes its light. Its edges are his brush, dragged along the wall: each
  // stroke ends where it ends, so the top and the two ends are made of whole strokes.
  float wh = lifeP.y - uO.y;
  vec4 dr = texture2D(tDrag, vec2(su, wh * 1.1) / 0.62), dr2 = texture2D(tDrag, vec2(su * 0.8 + 0.37, wh * 1.6 + 0.21) / 0.62);
  float id = dr.a;
  float n = texture2D(tNoise, vec2(su * 0.2 + uTime * 0.004, wh * 0.4)).r, n2 = texture2D(tNoise, vec2(su * 0.5 - uTime * 0.007, wh * 0.95 + 0.3)).g, n3 = texture2D(tNoise, vec2(su * 1.3, wh * 2.2)).b;
  // (its top is his cloud's edge: billows along it, broken by the strokes; nowhere does it reach the lowest thing on
  // the wall it must clear, a numeral under a label at 0.63 m)
  float bill = texture2D(tNoise, vec2(su * 0.55, 0.37)).r * 0.6 + texture2D(tNoise, vec2(su * 1.4, 0.71)).g * 0.4;
  float topL = min(0.592, 0.5 + 0.1 * smoothstep(0.25, 0.8, bill) - 0.02 + 0.025 * sin(su * 2.3 + 0.6) + 0.04 * (id - 0.65));
  float reach = abs(su - 0.07) - (1.95 + 0.12 * (n2 - 0.5) + 0.34 * (id - 0.65));
  float skyA = (1.0 - smoothstep(-0.004, 0.004, wh - topL)) * (1.0 - smoothstep(-0.006, 0.006, reach));
  // (the last strokes out are thinner paint: the brush running dry)
  skyA *= 1.0 - 0.35 * smoothstep(-0.07, 0.0, max(wh - topL, reach * 0.4)) * (1.0 - id);
  // it comes stroke by stroke, from low in the middle outwards and up
  skyA *= smoothstep(0.0, 0.06, uVeil * 1.7 - 0.28 * abs(su) / 2.0 - 0.35 * wh - 0.45 * id);
  // and never on a label, its ring or its numeral
  for (int i = 0; i < 4; i++) { vec4 r = uCut[i]; vec2 dd = max(abs(vec2(su, wh) - r.xy) - r.zw, 0.0); skyA *= smoothstep(0.0, 0.02, length(dd) + 0.03 * (id - 0.65)); }
  vec3 c = mix(cNight1, cNight0, smoothstep(0.0, 0.7, wh));
  float mx = exp(-pow((su - uMoonU) / 0.95, 2.0));
  c = mix(c, cHorizon, uMoon * mx * exp(-wh / 0.15) * 0.75);
  float cl = smoothstep(0.42, 0.72, n * 0.55 + n2 * 0.3 + n3 * 0.15 + 0.3 * smoothstep(0.2, 0.65, wh) - 0.12) * smoothstep(0.1, 1.2, su);
  c = mix(c, cCloud * (0.7 + 0.6 * n3) * (0.55 + 0.75 * smoothstep(0.45, 0.8, n2)), cl * (0.1 + 0.75 * uMoon * (0.35 + 0.65 * mx)));
  // the smoke: thick on the left, where the wind takes it; gold where the fountain is behind it
  float dvx = su - uVent.x + 0.05, dvy = wh - uVent.y - 0.08;
  float bil = n * 0.5 + n2 * 0.32 + n3 * 0.18;
  float env = (dvx < 0.0 ? 0.5 + 0.3 * exp(-pow(dvx / 1.1, 2.0)) : 0.8 * exp(-pow(dvx / 0.55, 2.0))) * (0.72 + 0.28 * smoothstep(0.15, 0.55, wh));
  float smk = smoothstep(0.2, 0.78, env + (bil - 0.5) * 0.85) * uSmoke;
  float glow = exp(-(dvx * dvx / 0.3 + dvy * dvy / 0.12)), lee = exp(-pow(max(-dvx, 0.0) / 1.1, 2.0)) * step(dvx, 0.0) + exp(-dvx * dvx / 0.3) * step(0.0, dvx);
  // (lit from under and from the fountain's side: the billows' lower, nearer faces are the warm ones)
  float face = smoothstep(0.35, 0.8, n2 * 0.55 + n3 * 0.45 - (wh - 0.35) * 0.25);
  vec3 smc = mix(cSmShade, cSmMid, face * lee * (0.15 + 0.85 * uFire));
  smc = mix(smc, cGlowGold * (0.8 + 0.4 * n3), clamp(glow * uFire * 1.2, 0.0, 1.0) * (0.35 + 0.65 * face));
  c = mix(c, smc, smk);
  c += cGlowRed * uFire * 0.5 * exp(-(dvx * dvx / 0.55 + dvy * dvy / 0.3)) * (0.5 + 0.7 * n2) * (1.0 - 0.6 * smk);
  // his strokes in it: each one a little lighter or darker than its neighbour, along the way the brush went
  c *= 0.84 + 0.36 * (dr2.a - 0.6) + 0.18 * (dot(dr.rgb, vec3(0.33)) / max(dot(cG1, vec3(0.33)), 0.01) - 1.0) * 0.25;
  fCol = c; fA = skyA;
} else {
  vec2 st = vec2(su, so);
  float n1 = texture2D(tNoise, st * 0.33 + 0.17).r, n2 = texture2D(tNoise, st * 0.62 + 0.5).g, n3 = texture2D(tNoise, st * 1.7).b;
  // the ground's edge, coming out from under the picture: his brush again, each stroke laid along the edge
  float sa = 0.35 + 0.65 * uSpread, A = 2.15 * sa, B = 1.8 * uSpread + 0.001, x = su + 0.05;
  float e = pow(pow(abs(x) / A, 3.0) + pow(max(so, 0.0) / B, 3.0), 1.0 / 3.0) - 1.0;
  vec2 nv = normalize(vec2(sign(x) * pow(abs(x) / A, 2.0) / A, pow(max(so, 0.0) / B, 2.0) / B) + 1.0e-4);
  vec4 de = texture2D(tDrag, st * vec2(1.0, 2.2) / 0.62);
  float em = e * 1.9 - (0.08 + 0.08 * abs(nv.y)) * (de.a - 0.62) - 0.05 * (n1 - 0.5);
  float inG = step(0.001, uSpread) * (1.0 - smoothstep(-0.004, 0.004, em));
  // (the last strokes, thinner)
  inG *= 1.0 - 0.3 * smoothstep(-0.12, 0.0, em) * (1.0 - de.a);
  // its paint: his browns in long strokes laid across, darker away from the fires
  vec4 gk = texture2D(tDrag, st * vec2(1.0, 1.9) / 0.62 + 0.3);
  vec3 c = mix(cG0, cG1, smoothstep(0.2, 0.8, n1 * 0.6 + n3 * 0.4));
  c = mix(c, gk.rgb, 0.55) * (0.9 + 0.3 * (gk.a - 0.6));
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
  // its light on the ground beside it, caught by his strokes (the ones standing proud take more), and the fire's at the mountain's foot
  float gl = uHeat * exp(-max(le, 0.0) / 0.15) * front * step(0.001, uFlow);
  c += cGlowG * gl * (0.45 + 0.5 * smoothstep(0.55, 0.9, gk.a) + 0.4 * n3) * 0.42;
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
    this.rocks = { c0: col('#140f0c', 0.15), c1: col('#2a1e16', 0.2), ochre: col('#6e5a30', 0.25), far: col('#1d2327', 0.25), warm: col('#b8843c', 0.2) };
    const u = this.lu = {
      uO: { value: L.floor(0, 0) }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) }, uY: { value: L.y },
      uRise: { value: LAND.map(() => 0) }, uVent: { value: new THREE.Vector3(VENT.u, VENT.h, VENT.o) }, uFireS: { value: S(FIRE_S) },
      uLavaS: { value: LAVA_S.map(S) }, uLavaI: { value: new THREE.Vector2(0, 0) }, uMoonS: { value: S(MOON_S) },
      uTime: { value: 0 }, uFire: { value: 0 }, uHeat: { value: 0 }, uStream: { value: 0 }, uMoon: { value: 0 }, uCinder: { value: 0 },
      tNoise: { value: this.noise }, tRock: { value: this.rockTex }, tDrag: { value: this.dragTex },
      cCrust: { value: col('#200e09', 0.15) }, cRed: { value: col('#a82410', 0.12, 0.6) }, cOrange: { value: col('#f2601a', 0.12, 0.62) }, cYellow: { value: col('#ffbe52', 0.1, 0.85) }, cWhite: { value: col('#fff0b8', 0.05, 1.25) },
      cFireL: { value: this.lights.fire }, cMoonL: { value: this.lights.moon }, cRock0: { value: this.rocks.c0 }, cRock1: { value: this.rocks.c1 }, cOchre: { value: this.rocks.ochre }, cFar: { value: this.rocks.far }, cWarm: { value: this.rocks.warm },
      cLavaRed: { value: col('#c23a12', 0.12, 0.62) },
    };
    // (drawn with the things you see through, though you cannot see through it: the gallery lays a pool of light on the
    // floor under every picture, a hair in front of the floor, and it lands on the lowest row of anything solid drawn
    // before it; this is drawn after it)
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, side: THREE.DoubleSide, transparent: true, depthWrite: true });
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>\nattribute vec3 aLoc; uniform float uRise[${LAND.length}]; varying vec3 vLoc; varying vec3 vNw; varying float vUp;`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
  vLoc = aLoc; vUp = uRise[int(aLoc.z + 0.5)]; vNw = normal;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
uniform vec3 uO, uVent, uFireS, uLavaS[2], uMoonS; uniform vec4 uAx; uniform vec2 uLavaI; uniform float uTime, uFire, uHeat, uStream, uMoon, uCinder;
uniform sampler2D tNoise, tRock, tDrag; uniform vec3 cCrust, cRed, cOrange, cYellow, cWhite, cFireL, cMoonL, cRock0, cRock1, cOchre, cFar, cWarm, cLavaRed;
varying vec3 vLoc; varying vec3 vNw; varying float vUp; vec3 fCol;
${GLSL_LAVA}`)
        .replace('#include <map_fragment>', `#include <map_fragment>
{
  if (vUp < 0.01) discard;
  vec2 lq = lifeP.xz - uO.xz; vec3 Ps = vec3(dot(lq, uAx.xy), lifeP.y - uO.y, dot(lq, uAx.zw));
  vec3 Nw = normalize(vNw); vec3 Ns = vec3(dot(Nw.xz, uAx.xy), Nw.y, dot(Nw.xz, uAx.zw));
  vec2 cq = cameraPosition.xz - uO.xz; vec3 Vs = normalize(vec3(dot(cq, uAx.xy), cameraPosition.y - uO.y, dot(cq, uAx.zw)) - Ps);
  if (dot(Ns, Vs) < 0.0) Ns = -Ns;
  float part = vLoc.z, ph = vLoc.x, r = vLoc.y;
  // his touches on it: the light picks out some and not their neighbours
  vec2 tuv = vec2(Ps.x + Ps.y * 0.6, Ps.z + Ps.y * 0.45);
  vec4 tk = texture2D(tRock, tuv / 0.9 + 0.1 * part);
  float q = clamp((tk.a - 0.31) / 0.69, 0.0, 1.0), proud = smoothstep(0.35, 0.85, q);
  // found by the light: stroke by stroke, the high parts first, the foot last; it is never lifted out of the floor
  if (vUp * 1.3 - q * 0.9 - 0.3 * (1.0 - smoothstep(0.0, 0.1, Ps.y)) < 0.0) discard;
  // its foot breaks up into the ground's own strokes
  if (part < 4.5 && Ps.y < 0.02 * (q + 0.15)) discard;
  float n1 = texture2D(tNoise, tuv * 0.9).r, n3 = texture2D(tNoise, tuv * 2.3 + 0.4).b;
  // its own colour: dark earth, in his touches
  vec3 alb = mix(cRock0, cRock1, smoothstep(0.2, 0.8, n1 * 0.6 + n3 * 0.4)) * (0.8 + 0.45 * (tk.a - 0.5));
  float tex = 0.5 + 0.9 * n3 * (0.5 + tk.a);
  tex *= 0.6 + 0.8 * proud;
  if (part < 0.5) { float gy = texture2D(tNoise, vec2(ph * 1.9, r * 0.2)).r, gz = texture2D(tNoise, vec2(ph * 4.3, r * 0.35 + 0.5)).g; alb *= 0.5 + 0.35 * gy + 0.2 * gz; tex *= 0.4 + 0.8 * gy + 0.6 * gz; }      // gullies, running down it
  if (part > 0.5 && part < 1.5) alb = mix(alb, cOchre * (0.55 + 0.7 * n1), 0.12) * (0.7 + 0.6 * proud);      // the headland: pale earth, in his touches
  if (part > 4.5) alb = mix(alb, cFar, 0.85);                                          // the far island: the night's own blue
  float farK = part > 4.5 ? 0.1 : 1.0;
  // (the mountain is a dark mass against its own lit smoke: very little of it takes the night's light)
  vec3 c = alb * (part < 0.5 ? 0.28 + 0.22 * Ns.y : (0.45 + 0.5 * Ns.y) * (0.7 + 0.6 * proud));
  // the fire: a light just over the crater, which reaches its rim and little else. The lava: two low lights along the plain
  vec3 Lf = uFireS - Ps; float df = length(Lf); Lf /= df;
  float wrapF = part < 0.5 ? 0.25 : 0.1;
  float lamF = max(dot(Ns, Lf) + wrapF, 0.0) / (1.0 + wrapF) / (1.0 + df * df / (part < 0.5 ? 0.012 : 0.07)) * uFire;
  float lamL = 0.0, rimL = 0.0, fres = pow(1.0 - max(dot(Ns, Vs), 0.0), 3.0);
  for (int i = 0; i < 2; i++) {
    vec3 Ll = uLavaS[i] - Ps; float dl = length(Ll); Ll /= dl; float I = (i == 0 ? uLavaI.x : uLavaI.y) / (1.0 + dl * dl / 0.14);
    lamL += max(dot(Ns, Ll) + 0.12, 0.0) / 1.12 * I; rimL += fres * max(dot(Ns, Ll) + 0.5, 0.0) * I;
  }
  float hillK = part > 0.5 && part < 1.5 ? 1.0 : 0.0;
  // (the headland is lit as he lit it: from the lava, on its left, on the face you see)
  if (hillK > 0.5) { float gy = texture2D(tNoise, vec2(ph * 1.3, r * 0.3)).g; lamL = pow(max(dot(Ns, normalize(vec3(-0.88, 0.16, 0.36))), 0.0), 1.6) * uLavaI.y * 0.15 * (0.25 + 0.7 * n1 + 0.9 * gy) * smoothstep(-0.02, 0.1, Ps.y); rimL *= 0.4; }
  vec3 warm = mix(cFireL * 0.8, cWarm, hillK * 0.75);
  c += warm * (lamF * (part < 0.5 ? 0.9 : 0.7) + lamL * (part < 0.5 ? 0.05 : 0.3 + 0.9 * hillK)) * tex * farK + cFireL * rimL * (part < 0.5 ? 0.35 : 0.9) * farK * (0.5 + 0.8 * proud);
  // the moon: on what faces up and away to the right, and brightest along the crests against it
  float rim = fres * max(dot(Ns, uMoonS) + 0.45, 0.0), top = max(dot(Ns, uMoonS), 0.0);
  c += cMoonL * (top * 0.08 * tex + rim * (hillK > 0.5 ? 0.22 : 0.5) * (0.4 + 0.9 * proud)) * uMoon * smoothstep(-1.5, 0.5, Ps.x);
  if (part < 0.5) {
    // the lava down the flank, from the crater to the foot; its red on the flank beside it; the crater's own heat; cinders
    float pc = 0.2 * sin(r * 4.2) * r, d = abs(ph - pc) * r * 0.5, w = 0.016 + 0.055 * r;
    float nz = texture2D(tNoise, vec2(ph * 0.9, r * 1.6)).g;
    float le = d - w * (0.6 + 0.8 * nz), reach = 1.0 - smoothstep(uStream - 0.08, uStream, r);
    float on = (1.0 - smoothstep(-0.006, 0.006, le)) * reach * smoothstep(0.05, 0.12, r) * step(0.001, uStream);
    vec2 fuv = vec2(ph * 1.2, r * 2.0 - uTime * 0.16);
    float a1 = texture2D(tNoise, fuv * vec2(1.0, 0.5)).r, raft = a1 * 0.6 + texture2D(tNoise, fuv * vec2(2.3, 1.1) + a1 * 0.3).g * 0.4;
    float T = 0.56 + 0.26 * clamp(-le / w, 0.0, 1.0) - 0.3 * smoothstep(0.52, 0.62, raft) + 0.22 * (1.0 - smoothstep(0.0, 0.06, abs(raft - 0.52))) + 0.22 * (1.0 - r);
    T *= uHeat;
    c = mix(c, lavaCol(T), on);
    // (the flank the river runs down takes its red: in strokes, down the slope)
    float flank = exp(-max(le, 0.0) / 0.09) * (1.0 - on) * reach * step(0.001, uStream) * uHeat;
    c += cLavaRed * flank * (0.25 + 0.75 * proud) * 0.55 * (0.5 + 0.5 * tex);
    c += cLavaRed * exp(-Ps.y / 0.05) * mix(uLavaI.x, uLavaI.y, smoothstep(-1.0, -0.2, Ps.x)) * smoothstep(-0.25, 0.1, Ns.z + 0.8 * max(-Ns.x, 0.0)) * smoothstep(-0.2, -0.75, Ps.x) * 0.45 * (0.4 + 0.8 * proud);
    float dv = length(Ps.xz - uVent.xz);
    c += lavaCol(0.4 + 0.4 * uFire) * exp(-pow(dv / 0.045, 2.0)) * uFire;
    float cz = texture2D(tNoise, vec2(Ps.x * 5.3 + Ps.y * 3.0, Ps.z * 5.1 + Ps.y * 4.0)).a;
    c += cOrange * smoothstep(0.82, 0.88, cz) * exp(-dv / 0.3) * uCinder * step(Ps.x - uVent.x, 0.15) * 1.6;
  }
  // dark first: the light finds it
  c *= smoothstep(0.0, 0.7, vUp);
  // its foot stands in the ground's own dark (the mountain's stands in the lava's light)
  fCol = mix(mix(cRock0, cRock1, 0.4) * 0.8, c, part < 0.5 ? 1.0 : smoothstep(0.0, 0.012 + 0.016 * n3, Ps.y));
}`)
        .replace('#include <opaque_fragment>', '  outgoingLight = fCol; diffuseColor.a = 1.0;\n#include <opaque_fragment>');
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
      // (a stroke of his brush, laid pixel by pixel: its bristles run out one by one at each end, its sides are ragged,
      // its grooves lighter and darker; prof(v) is its width along it, from its thin end, v 0, to its full end, v 1)
      const brushCell = (cx, cy, prof, seed) => {
        const N = 128, img = g.createImageData(N, N), d = img.data;
        for (let y = 0; y < N; y++) {
          const v = 1 - (y + 0.5) / N, wob = 0.025 * Math.sin(y * 0.08 + seed), wv = Math.max(0.01, prof(v));
          for (let x = 0; x < N; x++) {
            const xn = ((x + 0.5) / N - 0.5) * 2 + wob, k = Math.abs(xn) / wv;
            const a = clamp01((1 - k) * wv * 6);
            const lum = 0.8 + 0.16 * clamp01(1 - k) + 0.05 * Math.sin(xn * 7 + v * 3 + seed);
            const i = (y * N + x) * 4; d[i] = d[i + 1] = d[i + 2] = Math.round(255 * clamp01(lum)); d[i + 3] = Math.round(255 * a);
          }
        }
        g.putImageData(img, cx * 128, cy * 128);
      };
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
      // 4: a soft touch of his: a lozenge of paint, a little irregular, its edge soft (neither a clean line nor a fringe),
      // one tone inside it, so touches of one colour laid over each other fuse into one shape
      cell(0, 1, () => {
        g.filter = 'blur(4.5px)'; g.fillStyle = 'rgb(212,212,212)'; g.beginPath();
        for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, c = Math.cos(a), sn = Math.sin(a), w = 33 * (1 + 0.1 * Math.sin(3 * a + 1.3) + 0.06 * Math.sin(5 * a + 0.4)) * Math.pow(Math.abs(c), 0.85) * Math.sign(c), hgt = 50 * (1 + 0.05 * Math.sin(4 * a)) * sn; i ? g.lineTo(64 + w, 64 + hgt) : g.moveTo(64 + w, 64 + hgt); }
        g.fill(); g.filter = 'none';
      });
      // 5: a small low cocked hat, as it looks from any side: a dark wedge of brim under a low crown
      cell(1, 1, () => {
        g.filter = 'blur(1.4px)'; const gr = g.createLinearGradient(0, 40, 0, 84); gr.addColorStop(0, 'rgb(240,240,240)'); gr.addColorStop(1, 'rgb(190,190,190)'); g.fillStyle = gr;
        g.beginPath(); g.moveTo(12, 72); g.quadraticCurveTo(30, 60, 42, 56); g.quadraticCurveTo(50, 42, 64, 40); g.quadraticCurveTo(78, 42, 86, 56); g.quadraticCurveTo(98, 60, 116, 72);
        g.quadraticCurveTo(64, 86, 12, 72); g.fill(); g.filter = 'none';
      });
      brushCell(2, 1, v => 0.88 * (0.62 + 0.38 * v) * Math.pow(Math.sin(Math.PI * clamp01(v)), 0.16), 4.1);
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
        g.filter = 'blur(1.6px)';
        twig(64, 124, -Math.PI / 2 - 0.25, 30, 3.6, 4); twig(64, 124, -Math.PI / 2 + 0.5, 24, 3, 4); twig(62, 124, -Math.PI / 2 - 0.9, 20, 2.6, 3);
        g.filter = 'none';
      });
    }, false);
    atlas.anisotropy = 4;
    const n = NC, geo = new THREE.PlaneGeometry(1, 1);
    this.aInfo = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.aCol = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.aAxis = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aInfo', this.aInfo); geo.setAttribute('aCol', this.aCol); geo.setAttribute('aAxis', this.aAxis);
    const cu = this.cu = {
      tAtlas: { value: atlas }, tFig: { value: this.figAtlas(L) }, uFireP: { value: new THREE.Vector3() }, uMoonD: { value: new THREE.Vector3() }, uFire: { value: 0 }, uMoon: { value: 0 },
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
  vec3 av = mat3(modelViewMatrix) * aAxis; float al = length(aAxis), fl = 1.0; vec2 ax, px;
  vec3 c0 = mvPosition.xyz;
  if (aInfo.x > 15.5) {
    // a painted figure: a card standing upright in the room, its width along aAxis (mirrored if its width is negative)
    vec3 wp = instanceMatrix[3].xyz + aAxis * (position.x * instanceMatrix[0][0]) + vec3(0.0, position.y * instanceMatrix[1][1], 0.0);
    mvPosition = modelViewMatrix * vec4(wp, 1.0);
    vec2 up2 = (mat3(modelViewMatrix) * vec3(0.0, 1.0, 0.0)).xy; ax = normalize(up2 + vec2(1.0e-5));
    px = normalize(av.xy + vec2(1.0e-5)) * sign(instanceMatrix[0][0]);
  } else {
  // a mark with a direction lies along it, as the eye sees it (and shortens as it turns towards the eye); one without faces you
  if (al > 0.001) { float pl = length(av.xy); ax = pl > 1.0e-5 ? av.xy / pl : vec2(0.0, 1.0); fl = max(pl / al, 0.3); }
  else ax = vec2(-sin(aInfo.z), cos(aInfo.z));
  px = vec2(ax.y, -ax.x);
  mvPosition.xy += px * (position.x * instanceMatrix[0][0]) + ax * (position.y * instanceMatrix[1][1] * fl);
  }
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
        .replace('#include <common>', '#include <common>\nuniform sampler2D tAtlas, tFig; uniform float uFire, uMoon; uniform vec3 cFireL, cMoonL, cSmShade, cSmMid, cSmLit, cSmHot; varying vec4 vInfo; varying vec4 vCol; varying vec2 vQ; varying vec2 vF; varying vec2 vM; varying vec3 vLv; float fAdd = 0.0;')
        .replace('#include <map_fragment>', `{
  float kd = vInfo.x, kc = kd > 7.5 ? kd - 8.0 : kd; vec2 cell = vec2(mod(kc, 4.0), kc < 3.5 ? 1.0 : 0.0), sc = vec2(0.25, 0.5);
  vec2 lo = (cell + 0.03) * sc, hi = (cell + 0.97) * sc, uv = clamp((vQ + cell) * sc, lo, hi);
  vec4 tx = texture2D(tAtlas, uv);
  vec3 c; float a;
  if (kd > 15.5) {
    // his painted figure: its own paint; the fire's hot rim and the moon's cold one on the edges that face them
    float ci = kd - 16.0; vec2 lo2 = vec2((ci + 0.01) / 8.0, 0.005), hi2 = vec2((ci + 0.99) / 8.0, 0.995), fu = clamp(vec2((vQ.x + ci) / 8.0, vQ.y), lo2, hi2);
    vec4 fx = texture2D(tFig, fu);
    vec2 off = vec2(3.5 / 1024.0, 3.5 / 320.0);
    float aF = texture2D(tFig, clamp(fu + vF * off, lo2, hi2), 0.8).a, aM = texture2D(tFig, clamp(fu + vM * off, lo2, hi2), 0.8).a;
    float rimF = clamp((fx.a - aF) * 1.8, 0.0, 1.0), rimM = clamp((fx.a - aM) * 1.8, 0.0, 1.0);
    a = smoothstep(0.15, 0.75, fx.a) * vInfo.y;
    c = fx.rgb * vCol.rgb + cFireL * rimF * vInfo.w * (0.3 + 0.7 * uFire) * 0.5 + cMoonL * rimM * uMoon * vCol.a * 0.42;
  } else if (kd < 0.5) {
    // smoke: lit from the fire, which is under it and inside it: gold where it is near, umber in its own shade
    vec2 q = vQ * 2.0 - 1.0;
    vec3 n = normalize(vec3(q * 0.6, 1.0 + 0.9 * (tx.r - 0.6)));
    float lam = clamp(dot(n, normalize(vLv)) * 0.5 + 0.5, 0.0, 1.0), heat = vInfo.w;
    c = mix(cSmShade, cSmMid, smoothstep(0.1, 0.75, lam) * (0.2 + 0.8 * heat));
    c = mix(c, cSmLit, smoothstep(0.3, 0.9, lam) * smoothstep(0.1, 0.75, heat));
    c = mix(c, cSmHot, smoothstep(0.5, 1.0, lam) * smoothstep(0.55, 1.0, heat));
    c *= vCol.rgb;
    a = smoothstep(0.03, 0.85, tx.a) * vInfo.y;
  } else if (kd < 1.5 || (kd > 2.5 && kd < 3.5) || kd > 7.5) {
    // what gives its own light: glows, sparks, and the fire's strokes (these in his touch, their grooves hotter and cooler)
    c = vCol.rgb * (kd > 7.5 ? 0.75 + 0.45 * tx.r : 1.0); a = (kd > 7.5 ? smoothstep(0.2, 0.75, tx.a) : tx.a) * vInfo.y; fAdd = vCol.a;
  } else {
    // a dark mark: its own colour, and an edge of each light on the side that faces it
    a = (kd > 6.5 ? smoothstep(0.08, 0.75, tx.a) : kd > 3.5 && kd < 4.5 ? smoothstep(0.06, 0.6, tx.a) : smoothstep(0.25, 0.65, tx.a)) * vInfo.y;
    float ro = kd > 3.5 && kd < 4.5 ? 0.05 : 0.07, aF = texture2D(tAtlas, clamp(uv + vF * sc * ro, lo, hi)).a, aM = texture2D(tAtlas, clamp(uv + vM * sc * ro, lo, hi)).a;
    // (the rims are taken from the stroke's softer, wider footprint, so a ragged bristle end is not a fringe of light)
    float aS = texture2D(tAtlas, uv, 1.5).a; aF = texture2D(tAtlas, clamp(uv + vF * sc * ro, lo, hi), 1.5).a; aM = texture2D(tAtlas, clamp(uv + vM * sc * ro, lo, hi), 1.5).a;
    float rimF = clamp((aS - aF) * 1.6, 0.0, 1.0) * step(0.5, tx.a), rimM = clamp((aS - aM) * 1.6, 0.0, 1.0) * step(0.5, tx.a);
    c = vCol.rgb * (kd > 3.5 && kd < 4.5 ? 0.9 : 0.7 + 0.25 * tx.r) + cFireL * rimF * vInfo.w * (0.3 + 0.7 * uFire) * 0.55 + cMoonL * rimM * uMoon * vCol.a * 0.4;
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
    // the column's strokes: packed close, fanning a little, the long ones in the middle
    this.SY = Array.from({ length: N_SPRAY }, (_, i) => { const x = i / (N_SPRAY - 1) - 0.5; return { an: -0.08 + x * 0.5 + (R() - 0.5) * 0.08, len: (0.55 + 0.45 * R()) * (1 - 0.5 * Math.abs(x)), w: 0.6 + 0.6 * R(), om: 1.6 + 1.6 * R(), ph: R() * TAU, dz: (R() - 0.5) * 0.3, hot: R() }; });
    this.SM = Array.from({ length: N_SM }, (_, i) => ({ j: i / N_SM, a: R(), b: R(), c: R(), d: R() }));
    this.ST = Array.from({ length: N_ST }, (_, i) => { const s = 0.06 + 0.9 * (i + R() * 0.8) / N_ST, [ru, ro] = rivAt(s); return { s, ru, ro, a: R(), b: R(), c: R(), P: 2.6 + 1.4 * R() }; });
    this.HZ = Array.from({ length: N_HAZE }, (_, i) => { const s = 0.14 + 0.25 * i, [ru, ro] = rivAt(s); return { s, ru, ro }; });
    // the clots of fire: thrown at the great fountain, to land on the flank on our side and lie there
    this.BM = Array.from({ length: N_BOMB }, (_, i) => {
      const b = { t0: T_SWELL + 0.45 + 0.17 * i + 0.1 * R(), vu: -0.2 - 0.26 * R() + (i % 3 === 2 ? 0.36 : 0), vh: 0.5 + 0.18 * R(), vo: 0.1 + 0.14 * R() };
      for (let tau = 0.05; tau < 4; tau += 0.02) { const u = VENT.u + b.vu * tau, o = VENT.o + b.vo * tau, h = VENT.h + b.vh * tau - 0.5 * GRAV * tau * tau; if (tau > 0.3 && h <= landH(MT, u - MT.u, o - MT.o) + 0.008) { b.T = tau; b.lu = u; b.lo = o; b.lh = Math.max(0, h); break; } }
      if (b.T == null) { b.T = 1.5; b.lu = VENT.u - 0.3; b.lo = VENT.o + 0.2; b.lh = landH(MT, b.lu - MT.u, b.lo - MT.o); }
      return b;
    });
    this.cBush = col('#1a1410', 0.2);
    // his tourists' colours: coats in dark umber, slate and a dull red, waistcoats and stockings paler, hats black;
    // faces and hands a warm dark that the lights find
    this.cCore = col('#0c0908', 0.1, 0.5);
    this.cTint = [[0.46, 0.4, 0.36], [0.36, 0.38, 0.44], [0.5, 0.38, 0.32], [0.42, 0.4, 0.36]].map(([r, g, b]) => new THREE.Color(r, g, b).multiplyScalar(0.14));      // (the card's paint is laid in at its own value; this brings it to his night)
    this.cCoat = [[col('#2a1d15', 0.15), col('#3a281b', 0.15)], [col('#1e2026', 0.15), col('#2c2e36', 0.15)], [col('#3a1e14', 0.15), col('#4c2a1a', 0.15)], [col('#26221c', 0.15), col('#363026', 0.15)]];
    this.cLeg = [col('#463e32', 0.2, 0.45), col('#2a241e', 0.15)]; this.cHat = col('#0e0b0a', 0.1); this.cHair = col('#2c2724', 0.15, 0.5); this.cSkin = col('#6a4632', 0.2, 0.5);
    this.cSpark = [col('#fff4c8', 0.05, 1.3), col('#ffc85a', 0.08, 1.0), col('#ff7a22', 0.1, 0.8), col('#c0300f', 0.12, 0.55), col('#3a120a', 0.15, 0.4)];
    this.cFire = [col('#ffb648', 0.08, 0.95), col('#f26a1e', 0.1, 0.8), col('#c8340f', 0.12, 0.62), col('#7a180a', 0.15, 0.5)];
    this.cSteam = col('#dc9a54', 0.15); this.cHaze = col('#e2601c', 0.12); this.cWhite = new THREE.Color(1, 1, 1); this.kc = new THREE.Color(); this.kc2 = new THREE.Color();
    this.J = {}; for (const k of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'hipL', 'hipR', 'knL', 'knR', 'anL', 'anR', 'shL', 'shR', 'elL', 'elR', 'wrL', 'wrR', 'neck', 'waist', 'head', 'hemL', 'hemR', 'hem']) this.J[k] = new THREE.Vector3();
    this.pt = 0; this.pcalm = false;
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
  // can, and then breathes for as long as you look (with Reduce motion on, the held breath is shallower and slower)
  fount(t, calm) {
    const a = 0.7 * sm(t, T_FIRE, 2.0) * (1 + 0.1 * Math.sin(t * 2.3) * sm(t, 1.6, 2.4) * (1 - sm(t, 2.5, 2.9)));
    const hush = calm ? sm(t, T_HUSH - 0.4, T_HUSH + 0.8) * (1 - sm(t, T_SWELL - 0.3, T_SWELL + 1.0)) : sm(t, T_HUSH, T_HUSH + 0.45) * (1 - sm(t, T_SWELL - 0.05, T_SWELL + 0.5));
    const f1 = a * (1 - (calm ? 0.3 : 0.62) * hush);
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
    const veil = showing ? sm(L.t, 0, calm ? 2.8 : 1.5) : back ? b0.veil * (1 - sm(ret, 0.55, 0.97)) : 0;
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
    this.fireK = fireL; this.moonK = moon;
    // the land is not lifted out of the floor: it is there in the dark, and the light finds it, stroke by stroke
    const rise = lu.uRise.value;
    for (let i = 0; i < LAND.length; i++) rise[i] = showing ? ease.inOut(ramp(L.t, FOUND[i][0], FOUND[i][1])) : back ? b0.rise[i] * (1 - ease.inOut(ramp(ret, 0.3, 0.8))) : 0;

    // ---- the marks
    this.n = 0;
    const v = this.v, sC = this.cSpark, fC = this.cFire, kc = this.kc;
    // the fountain's sparks: thrown up, slowly, arching over to the left; each a short streak along the way it goes,
    // gold when it leaves and red as it falls (with Reduce motion on, fewer, and each comes and goes softly)
    if (F > 0.02 || back) for (const s of this.SP) {
      const cyc = t / s.P + s.ph, k = Math.floor(cyc), age = (cyc - k) * s.P, tb = t - age;
      if (tb < T_FIRE || (back && tb > this.bT + 0.25)) continue;
      const Fb = this.fount(tb, calm), r1 = hash(s.i, k), r2 = hash(s.i + 31.7, k), r3 = hash(s.i + 57.1, k), r4 = hash(s.i + 83.3, k);
      if (Fb < 0.04 || r1 > (0.3 + Fb) * (calm ? 0.55 : 1)) continue;
      const vh = (0.4 + 0.5 * Math.pow(r2, 0.6)) * Math.sqrt(Fb), vu = -0.09 + (r3 - 0.5) * 0.34 * (0.5 + 0.5 * r2), vo = 0.01 + (r4 - 0.5) * 0.14;
      const u = VENT.u + (r4 - 0.5) * 0.03 + vu * age, o = VENT.o + vo * age, h = VENT.h + 0.01 + vh * age - 0.5 * GRAV * age * age;
      const gnd = landH(MT, u - MT.u, o - MT.o);
      if (h < gnd + 0.004) continue;
      const life = 2 * vh / GRAV + 0.2, qa = age / life, vy = vh - GRAV * age, sp = Math.hypot(vu, vy, vo) || 1e-4;
      const ci = Math.min(3.999, 1 + qa * 3.2), c0 = sC[Math.floor(ci)], c1 = sC[Math.min(4, Math.floor(ci) + 1)]; kc.copy(c0).lerp(c1, ci - Math.floor(ci));
      const sz = (0.03 - 0.01 * qa) * (0.7 + 0.6 * r1), young = 1 - sm(age, 0.05, 0.4);
      const fadeIn = sm(age, 0, calm ? 0.45 : 0.08), fadeOut = 1 - sm(h - gnd, 0.03, 0.004) * sm(qa, 0.5, 1);
      this.W(u, h, o, v);
      this.put(v.x, v.y, v.z, sz * (0.6 + 0.3 * young), sz * (1.4 + 3.2 * sp) * (1 + 1.2 * young), K_SPARK, (1 - 0.5 * sm(qa, 0.6, 1.05)) * fadeIn * fadeOut * (calm ? 0.7 : 1), 0, 0, kc, 0.8, (L.tx * vu + L.nx * vo) / sp, vy / sp, (L.tz * vu + L.nz * vo) / sp);
    }
    // the fountain itself, as he painted it: a column of fire with weight, red at its edges and gold inside (never white),
    // made of his strokes, packed close, fanned a little and leaning the way the wind goes; a low red glow round it
    { const on = sm(t, T_FIRE, T_FIRE + 0.5) * heat, fk = calm ? 1 : 1 + 0.05 * Math.sin(t * 11), top = TOPF * F, ws = calm ? 0.45 : 1;
      this.W(VENT.u, VENT.h + 0.08, VENT.o - 0.02, v); this.put(v.x, v.y, v.z, 0.34 + 0.22 * F, 0.3 + 0.26 * F, K_SOFT, 0.08 * (0.25 + 0.75 * F) * on, 0, 0, sC[3], 1, 0, 0, 0);
      this.W(VENT.u - 0.012, VENT.h + 0.02 + top * 0.45, VENT.o, v); this.put(v.x, v.y, v.z, 0.13 + 0.07 * F, top * 1.1 + 0.06, K_SOFT, 0.26 * (0.3 + 0.7 * F) * on * fk, 0, 0, fC[2], 0.85, 0, 0, 0);
      this.W(VENT.u - 0.006, VENT.h + 0.015 + top * 0.32, VENT.o, v); this.put(v.x, v.y, v.z, 0.045 + 0.025 * F, top * 0.7 + 0.04, K_SOFT, 0.3 * (0.3 + 0.7 * F) * on * fk, 0, 0, fC[1], 0.85, 0, 0, 0);
      for (const y of this.SY) {
        const ln = 0.86 * top * y.len * (0.82 + 0.18 * Math.sin(t * y.om * ws + y.ph)), du = Math.sin(y.an), dh = Math.cos(y.an);
        if (ln < 0.015) continue;
        // (hot in the middle and low down, red at the edges and at the tips; it covers, as paint does, more than it adds)
        const edge = clamp01(Math.abs(y.an + 0.08) * 3.2);
        kc.copy(fC[0]).lerp(fC[1], clamp01(edge * 0.9 + 0.35 * y.hot)).lerp(fC[2], clamp01(edge - 0.35) * 0.9);
        this.W(VENT.u + du * (0.012 + ln * 0.5), VENT.h + 0.008 + dh * (0.012 + ln * 0.5), VENT.o + y.dz * 0.04, v);
        this.put(v.x, v.y, v.z, 0.046 * y.w * (0.65 + 0.35 * F), ln * 1.1, K_FIRE, 0.85 * on * (0.45 + 0.55 * F), 0, 0, kc, 0.3, L.tx * du + L.nx * y.dz * 0.2, dh, L.tz * du + L.nz * y.dz * 0.2);
        // and where it turns over at the top, a darker red touch falling away to the left
        if (y.len > 0.75 && ln > 0.08) { this.W(VENT.u + du * (0.02 + ln * 1.02) - 0.02, VENT.h + dh * (0.02 + ln * 1.02) - 0.01, VENT.o + y.dz * 0.04, v); this.put(v.x, v.y, v.z, 0.024 * y.w, ln * 0.3, K_FIRE, 0.6 * on * F, 0, 0, fC[3], 0.25, -L.tx * 0.7, -0.7, -L.tz * 0.7); }
      }
      this.W(VENT.u, VENT.h + 0.012, VENT.o, v); this.put(v.x, v.y, v.z, 0.05 + 0.02 * F, 0.04 + 0.03 * F, K_SOFT, 0.45 * (0.35 + 0.65 * F) * on, 0, 0, fC[1], 0.9, 0, 0, 0);
    }
    // clots of fire: over and down onto the flank, where they lie and cool (each comes in softly, and its streak
    // shortens to a dot as it lands, with no jump)
    for (const b of this.BM) {
      const tau = t - b.t0; if (tau < 0 || tau > b.T + 4.5 || (back && b.t0 > this.bT)) continue;
      if (tau < b.T) {
        const vy = b.vh - GRAV * tau, sp = Math.hypot(b.vu, vy, b.vo);
        this.W(VENT.u + b.vu * tau, VENT.h + b.vh * tau - 0.5 * GRAV * tau * tau, VENT.o + b.vo * tau, v);
        this.put(v.x, v.y, v.z, 0.036, 0.036 * (1.2 + 1.6 * sp * (1 - sm(tau, b.T - 0.3, b.T))), K_SPARK, sm(tau, 0, calm ? 0.5 : 0.15), 0, 0, sC[1], 0.8, (L.tx * b.vu + L.nx * b.vo) / sp, vy / sp, (L.tz * b.vu + L.nz * b.vo) / sp);
      } else {
        const q = (tau - b.T) / 4.5; kc.copy(sC[1]).lerp(sC[3], sm(q, 0, 0.5));
        this.W(b.lu, b.lh + 0.012, b.lo, v);
        this.put(v.x, v.y, v.z, 0.036, 0.036 * 1.2, K_SPARK, (1 - sm(q, 0.45, 1)) * heat, 0, 0, kc, 0.8, 0, 0, 0);
      }
    }
    // the smoke: up out of the crater, lit from under, and away to the left under the frames (never as far as the
    // next label, and never higher than the sky on the wall)
    for (const p of this.SM) {
      const cyc = (t - T_FIRE) / SM_LIFE - p.j; if (cyc < 0) continue;
      const tau = (cyc - Math.floor(cyc)) * SM_LIFE, tb = t - tau;
      if (tb < T_FIRE || (back && tb > this.bT)) continue;
      const E = 0.35 + 0.65 * this.fount(tb, calm);
      const r = Math.min(0.2, (0.06 + 0.033 * tau) * (0.85 + 0.3 * p.c));
      const u = Math.max(-1.62 + r, VENT.u + (p.a - 0.5) * 0.06 - 0.2 * (tau - 1.3 * (1 - Math.exp(-tau / 1.3))) + 0.03 * Math.sin(t * 0.5 + 6 * p.d));
      const h = Math.min(0.7 - r * 0.8 - 0.1 * p.d, VENT.h + 0.06 + (0.2 + 0.1 * p.c) * (1 - Math.exp(-tau / 1.5)) * (0.75 + 0.25 * E) + 0.015 * Math.sin(t * 0.7 + 7 * p.a));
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
      const s = (0.24 + 0.05 * (i % 2)) * (1 - 0.14 * i), sway = (calm ? 0.5 : 1) * 0.03 * Math.sin(t * 1.3 + i);
      this.W(STONE.u - 0.15 + 0.08 * i, s * 0.5 + 0.005, STONE.o - 0.04 + 0.03 * (i % 2), v);
      this.put(v.x, v.y, v.z, s, s, K_BUSH, sm(k, 0.3, 0.9), (i % 2 ? -0.12 : 0.1) + sway, 0.14, this.cBush, 0.08, 0, 0, 0);
    } }
    this.people(L, t, showing, back, ret, rise[ROCK.k], rise[HILL.k], F, calm);
    this.flush(cam);

    // ---- sound, and the one line
    if (showing) this.band.play(L.t);
    const near = Math.max(0, 1 - Math.hypot(cam.position.x - L.cx, cam.position.z - L.cz) / 12), q = L.quiet ? 0 : (calm ? 0.6 : 1) * near;
    this.rumble.set(0.05 * F * q, calm ? 0.6 : 0.3); this.hiss.set(0.011 * F * F * q, calm ? 0.6 : 0.3);
    if (showing && !this.told && !L.quiet && L.t > T_SWELL + 0.6) { this.told = true; L.k.say('Vesuvius is erupting.', 3); }
  },

  // ---------------------------------------------------------------- his tourists
  // His people are flat dark shapes with a hot rim: so they are painted figures, each drawn as he drew them, in his
  // paint on a card that stands upright on the rock and is turned towards the room (never further round than a little,
  // so no camera sees one edge-on; a card a camera would see nearly edge-on fades away to its shadow). Each card holds
  // a man in a pose: a frock coat to the knee with its skirts flaring, breeches and pale stockings, a three-cornered
  // hat, an arm down, on his hip, pointing at the fire or at the moon; seated on the rock's end; turned to the moon.
  // A change of pose is two drawn poses crossfaded. The fire's rim and the moon's are laid on in the shader, on the
  // edge of the shape that faces each light.
  // Cells, 128 x 320 each: 0 back, arms down; 1 back, pointing up at the fountain (left); 2 turned right, pointing up at
  // the moon; 3 back, hand on hip; 4 turned right, arms down; 5 seated, from behind; 6 seated, looking round to the
  // right; 7 back, with a cane, his weight on one leg.
  figAtlas(L) {
    const R = () => L.rand();
    return canvasTexture(1024, 320, (g) => {
      g.clearRect(0, 0, 1024, 320);
      // a rough outline: each edge broken into short steps that wander a little, as his brush leaves an edge
      const rough = (pts, j = 1.1) => { g.beginPath(); for (let i = 0; i < pts.length; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 6)); for (let k = 0; k < n; k++) { const f = k / n, x = x0 + (x1 - x0) * f + (R() - 0.5) * j, y = y0 + (y1 - y0) * f + (R() - 0.5) * j; i || k ? g.lineTo(x, y) : g.moveTo(x, y); } } g.closePath(); g.fill(); };
      const limb = (x0, y0, x1, y1, w0, w1) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; rough([[x0 + nx * w0 / 2, y0 + ny * w0 / 2], [x1 + nx * w1 / 2, y1 + ny * w1 / 2], [x1 - nx * w1 / 2, y1 - ny * w1 / 2], [x0 - nx * w0 / 2, y0 - ny * w0 / 2]]); g.beginPath(); g.ellipse(x1, y1, w1 / 2, w1 / 2, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(x0, y0, w0 / 2, w0 / 2, 0, 0, TAU); g.fill(); };
      const COAT = 'rgb(72,50,36)', COAT2 = 'rgb(54,38,28)', LEG = 'rgb(104,88,68)', BREECH = 'rgb(60,46,36)', HAT = 'rgb(26,19,15)', HAIR = 'rgb(62,54,48)', SKIN = 'rgb(112,78,58)';
      // a man standing, from behind or turned to his right (tr 0..1), in cell c; arms: [left, right] each 'down', 'hip',
      // 'up' (pointing up and out to that side), 'cane'
      const man = (c, tr, arms, weight = 0) => {
        g.save(); g.translate(c * 128, 0); g.filter = 'blur(0.7px)';
        const cx = 64, hw = 25 - 6 * tr, ww = 18 - 3 * tr, hm = 31 - 4 * tr, hx = cx + 3 * tr;
        // legs: breeches to the knee, stockings, shoes
        for (const s of [-1, 1]) {
          const lx = cx + s * 9 + (s === weight ? 0 : weight * 3);
          g.fillStyle = BREECH; limb(lx, 200, lx + s * 1, 250, 15, 11);
          g.fillStyle = LEG; limb(lx + s * 1, 248, lx + s * 2 + (s === weight ? 0 : s * 3), 300, 11, 8);
          g.fillStyle = HAT; g.beginPath(); g.ellipse(lx + s * 2 + 3 * tr + (s === weight ? 0 : s * 3), 304, 8, 4, 0, 0, TAU); g.fill();
        }
        // arms behind the coat on the far side first, then the coat
        const arm = (s, kind) => {
          const sx = cx + s * (hw - 3), sy = 90;
          g.fillStyle = COAT2;
          if (kind === 'down') { limb(sx, sy, sx + s * 3, 172, 13, 9); g.fillStyle = SKIN; g.beginPath(); g.ellipse(sx + s * 3, 177, 4.5, 6, 0, 0, TAU); g.fill(); }
          else if (kind === 'hip') { limb(sx, sy, sx + s * 15, 132, 13, 10); limb(sx + s * 15, 132, cx + s * 17, 152, 10, 8); }
          else if (kind === 'cane') { limb(sx, sy, sx + s * 9, 168, 13, 9); g.fillStyle = HAT; limb(sx + s * 9, 170, sx + s * 16, 304, 3.5, 3); }
          else { const ex = sx + s * 30, ey = 34; limb(sx, sy, sx + s * 14, 60, 13, 10); limb(sx + s * 14, 60, ex, ey, 10, 8); g.fillStyle = SKIN; g.beginPath(); g.ellipse(ex + s * 3, ey - 4, 4.5, 5.5, s * 0.6, 0, TAU); g.fill(); }
        };
        arms.forEach((k, i) => { if (k === 'hip') arm(i ? 1 : -1, k); });
        // the coat: shoulders, fitted to the waist, the skirts flaring to the knee, a split up the back
        g.fillStyle = COAT;
        rough([[cx - hw + 4, 82], [cx - 10, 76], [cx + 10, 76], [cx + hw - 4, 82], [cx + hw, 96], [cx + ww, 150], [cx + hm, 210], [cx + hm - 6, 216], [cx + 4 + 8 * tr, 212], [cx - 4, 214], [cx - hm + 6, 216], [cx - hm, 210], [cx - ww, 150], [cx - hw, 96]]);
        g.globalCompositeOperation = 'source-atop'; g.lineCap = 'round';
        for (let i = 0; i < 7; i++) { const x = cx - hw + 6 + R() * (2 * hw - 12), v = R() < 0.5 ? 'rgba(110,80,56,0.5)' : 'rgba(30,20,14,0.5)'; g.strokeStyle = v; g.lineWidth = 3 + R() * 4; g.beginPath(); g.moveTo(x, 88 + R() * 30); g.quadraticCurveTo(x + (R() - 0.5) * 8, 160, x + (x - cx) * 0.25, 206); g.stroke(); }
        g.strokeStyle = 'rgba(22,15,11,0.8)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx + 2 * tr, 168); g.lineTo(cx + 3 * tr, 213); g.stroke();
        g.globalCompositeOperation = 'source-over';
        arms.forEach((k, i) => { if (k !== 'hip') arm(i ? 1 : -1, k); });
        // the neck, the head, the hair tied back; turned, the near cheek and the nose
        g.fillStyle = HAIR; limb(hx, 66, hx, 80, 11, 12);
        g.beginPath(); g.ellipse(hx, 56, 11, 13, 0, 0, TAU); g.fill();
        if (tr > 0.5) { g.fillStyle = SKIN; g.beginPath(); g.ellipse(hx + 6, 58, 5, 9, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(hx + 9, 53); g.lineTo(hx + 14, 60); g.lineTo(hx + 9, 62); g.fill(); }
        g.fillStyle = HAT; limb(hx - 2 * (1 - tr), 64, hx - 3 + tr, 78, 4, 3);
        // the cocked hat: from behind, a broad brim with its two side corners a little up and its back corner coming
        // down towards you; turned, in profile, its front point forward and the turned-up side brim above
        g.fillStyle = HAT;
        if (tr < 0.5) rough([[hx - 25, 41], [hx - 20, 35], [hx - 10, 33], [hx - 9, 27], [hx, 24], [hx + 9, 27], [hx + 10, 33], [hx + 20, 35], [hx + 25, 41], [hx + 12, 44], [hx, 50], [hx - 12, 44]], 0.6);
        else rough([[hx - 21, 40], [hx - 15, 31], [hx - 4, 27], [hx + 8, 28], [hx + 15, 33], [hx + 27, 43], [hx + 12, 47], [hx - 2, 48], [hx - 14, 46]], 0.6);
        g.restore();
      };
      // a man seated on an edge, from behind, leaning back on his left hand; looking round to his right (look 1)
      const seated = (c, look) => {
        g.save(); g.translate(c * 128, 0); g.filter = 'blur(0.7px)';
        const cx = 62, hx = cx + 4 * look;
        for (const s of [-1, 1]) { g.fillStyle = LEG; limb(cx + s * 11, 244, cx + s * 13 + 4, 300, 11, 8); g.fillStyle = HAT; g.beginPath(); g.ellipse(cx + s * 13 + 6, 304, 8, 4, 0, 0, TAU); g.fill(); }
        g.fillStyle = COAT2; limb(cx - 20, 150, cx - 40, 236, 12, 9);
        g.fillStyle = COAT; rough([[cx - 20, 142], [cx - 8, 136], [cx + 10, 136], [cx + 22, 144], [cx + 24, 160], [cx + 20, 196], [cx + 34, 236], [cx + 20, 246], [cx - 20, 246], [cx - 34, 236], [cx - 20, 196], [cx - 24, 160]]);
        g.globalCompositeOperation = 'source-atop';
        for (let i = 0; i < 5; i++) { const x = cx - 18 + R() * 36; g.strokeStyle = R() < 0.5 ? 'rgba(110,80,56,0.5)' : 'rgba(30,20,14,0.5)'; g.lineWidth = 3 + R() * 4; g.beginPath(); g.moveTo(x, 146); g.quadraticCurveTo(x + (R() - 0.5) * 8, 200, x + (x - cx) * 0.3, 242); g.stroke(); }
        g.globalCompositeOperation = 'source-over';
        g.fillStyle = COAT2; limb(cx + 20, 150, cx + 26, 210, 12, 9); g.fillStyle = SKIN; g.beginPath(); g.ellipse(cx + 26, 214, 4.5, 6, 0, 0, TAU); g.fill();
        g.fillStyle = HAIR; limb(hx, 120, hx, 134, 11, 12); g.beginPath(); g.ellipse(hx, 112, 11, 13, 0, 0, TAU); g.fill();
        if (look > 0.5) { g.fillStyle = SKIN; g.beginPath(); g.ellipse(hx + 6, 114, 5, 9, 0, 0, TAU); g.fill(); }
        g.fillStyle = HAT;
        if (look < 0.5) rough([[hx - 25, 97], [hx - 20, 91], [hx - 10, 89], [hx - 9, 83], [hx, 80], [hx + 9, 83], [hx + 10, 89], [hx + 20, 91], [hx + 25, 97], [hx + 12, 100], [hx, 106], [hx - 12, 100]], 0.6);
        else rough([[hx - 21, 96], [hx - 15, 87], [hx - 4, 83], [hx + 8, 84], [hx + 15, 89], [hx + 27, 99], [hx + 12, 103], [hx - 2, 104], [hx - 14, 102]], 0.6);
        g.restore();
      };
      man(0, 0, ['down', 'down']); man(1, 0, ['up', 'down']); man(2, 1, ['down', 'up']); man(3, 0, ['down', 'hip']);
      man(4, 1, ['down', 'down']); seated(5, 0); seated(6, 1); man(7, 0, ['down', 'cane'], -1);
    }, false);
  },

  // one of his painted figures: its card (and the one it is turning to, k of the way), standing at (u, o, h0), S tall,
  // mirrored if flip; its tint, how much of it; the moon on its edge
  figure(L, f) {
    const v = this.v, cam = L.k.G.camera;
    // turned towards the room, and towards the camera, but never more than about 35 degrees from square to the wall
    const cu = (cam.position.x - L.cx) * L.tx + (cam.position.z - L.cz) * L.tz - f.u, co = (cam.position.x - L.cx) * L.nx + (cam.position.z - L.cz) * L.nz - f.o;
    const th = Math.atan2(cu, co), tc = Math.max(-0.6, Math.min(0.6, th)), ru = Math.cos(tc), ro = -Math.sin(tc);
    const edge = 1 - sm(Math.abs(th - tc), 0.8, 1.15), a = f.a * edge;
    const rx = L.tx * ru + L.nx * ro, rz = L.tz * ru + L.nz * ro;
    const H = f.S * 320 / 288, W = H * 128 / 320 * (f.flip ? -1 : 1);
    this.W(f.u, f.h0 + H / 2 - H * 12 / 320, f.o, v);
    const k = f.k || 0;
    if (a > 0.01) {
      if (k < 0.999) this.put(v.x, v.y, v.z, W, H, K_FIG + f.c0, a * (k > 0 ? 1 - sm(k, 0.35, 1) : 1), 0, 1, f.tint, f.moon, rx, 0, rz);
      if (k > 0.001) this.put(v.x, v.y, v.z, W, H, K_FIG + f.c1, a * sm(k, 0, 0.65), 0, 1, f.tint, f.moon, rx, 0, rz);
    }
    // his shadow at his feet, on the rock (it stays when a card fades at the edge)
    this.W(f.u, f.h0 + 0.004, f.o, v); this.put(v.x, v.y, v.z, f.S * 0.42, f.S * 0.1, K_STROKE, f.a * 0.85, Math.PI / 2, 0, this.cCore, 0, 0, 0, 0);
  },

  people(L, t, showing, back, ret, rockUp, hillUp, F, calm) {
    const S = 0.17, fade = back ? 1 - sm(ret, 0.15, 0.5) : 1, X = calm ? 1.6 : 1;      // (with Reduce motion on, poses change more slowly)
    const after = (t0, d) => showing ? ease.inOut(ramp(L.t, t0, t0 + d * X)) : back ? 1 : 0;
    // the crowd on the headland, as he has them: two knots on its slope, small against the bay, the fire on one side of
    // them and the moon on the other. One points at the fountain; when the moon comes five of them turn to it, one by
    // one, and two point up at it.
    const ka = sm(hillUp, 0.55, 1) * fade;
    if (ka > 0.01) for (let i = 0; i < CROWD.length; i++) {
      const q = CROWD[i], u = HILL.u + q[0], o = HILL.o + q[1], h0 = landH(HILL, q[0], q[1]) - 0.004, base = i % 3 === 1 ? 7 : i === 3 ? 3 : 0;
      let c0 = base, c1 = base, k = 0;
      if (q[5] === 1) { const up = showing ? ease.inOut(ramp(L.t, T_POINT + 0.3, T_POINT + 0.9)) : 0, tn = after(T_TURN + q[4], 0.8); if (tn > 0) { c0 = 1; c1 = 4; k = tn; } else { c0 = base; c1 = 1; k = up; } }
      else if (q[5] === 2) { c1 = 2; k = after(T_TURN + q[4] + 0.3, 0.8); }
      else if (q[4]) { c1 = 4; k = after(T_TURN + q[4], 0.8); }
      this.figure(L, { S: q[2], u, o, h0: h0 + 0.002 * Math.sin(t * 0.6 + i), c0, c1, k, flip: !q[4] && i % 2 === 0, tint: this.cTint[i % 4], a: ka, moon: 0.95 });
    }
    if (rockUp < 0.35) return;
    const ra = sm(rockUp, 0.55, 1) * fade;
    // the first gentleman: watching the fire; when the great fountain goes up he points at it; when his friend turns to
    // the moon, he turns too
    { const u = A1[0], o = A1[1], h0 = landH(ROCK, u - ROCK.u, o - ROCK.o) - 0.004, up = showing ? ease.inOut(ramp(L.t, T_POINT, T_POINT + 0.5 * X)) : 0, tn = after(T_TURN + 1.2, 0.8);
      this.figure(L, tn > 0 ? { S, u, o, h0, c0: 1, c1: 4, k: tn, tint: this.cTint[2], a: ra, moon: 0.6 } : { S, u, o, h0, c0: 0, c1: 1, k: up, tint: this.cTint[2], a: ra, moon: 0.6 }); }
    // the second: his hand on his hip; when the moon comes out he turns right round to it and points up at it
    { const u = B1[0], o = B1[1], h0 = landH(ROCK, u - ROCK.u, o - ROCK.o) - 0.004;
      this.figure(L, { S: S * 0.98, u, o, h0, c0: 3, c1: 2, k: after(T_TURN, 0.8), tint: this.cTint[1], a: ra, moon: 0.8 }); }
    // the one who sits on the end of the rock, leaning back on a hand; he looks round
    { const u = C1[0], o = C1[1], h0 = landH(ROCK, u - ROCK.u, o - ROCK.o) - 0.004;
      this.figure(L, { S: S * 0.97, u, o, h0: h0 - 0.2 * S, c0: 5, c1: 6, k: after(T_TURN + 0.5, 0.8), tint: this.cTint[3], a: ra, moon: 0.7 }); }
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
