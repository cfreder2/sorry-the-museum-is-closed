// Whistler's night water, for his Nocturne: Blue and Gold—Southampton Water (src/life/56905-nocturne-blue-and-gold.js)
// and for what gets out of it (src/escape/moon.js): the water's paint, and the moon broken on it.
//
// The water: a sheet of his long level sweeps, a thin grey-green "sauce" laid in with a broad brush, one sweep beside the
// next, very close in tone; it wraps, so it can be tiled and drifted. Its alpha is each sweep's own number, so a shader
// can lay it in or take it up a sweep at a time.
//
// The moon on the water (MOON_GLSL): his moon is an orange disc cut across by level strokes; on the water under it, it is
// a few level touches of the same orange, broken and shifting. On the floor they lie across the line from the moon to the
// eye, as a moon's path on real water always runs to whoever is looking, nearer and thinner the further they reach.

import { strokesJob } from './brush.js';

// His grey-greens, as they are in the picture (sampled: the water #575a51, the far water #5a5d53, the near #52554b, the
// sky's light in it #686c63), with a cooler one or two for the blue that is in it at night.
export const WATER = [['#5a5d53', 3], ['#52554b', 2.6], ['#61655a', 2], ['#4b4f47', 1.8], ['#686c62', 1.1], ['#555c58', 1.5], ['#4f5553', 1.2], ['#5d625d', 1.0]];

// A sheet of his sweeps: long, level, thin; near(hex) mixes a colour towards the work's own palette.
export function* waterSheetJob({ size = 512, near = h => h, seed = 56906 } = {}) {
  const cs = WATER.map(([c, w]) => [near(c), w]);
  return yield* strokesJob({ size, seed, n: size >= 512 ? 1500 : 520, len: size >= 512 ? [60, 150] : [30, 75], width: size >= 512 ? [6, 16] : [3, 8],
    bend: 0.04, lift: 0.05, base: near('#565950'), colors: cs, angle: (x, y, r) => (r() - 0.5) * 0.06 });
}

// GLSL: a small hash and value noise, and the moon's broken touches.
//   vec2 moonBars(a, b, w, rs, tt, seed): a along the line from the moon's foot towards the eye (metres), b across it;
//   w the half width of the path there, rs the spacing of its touches along it, tt the time (already slowed for "Reduce
//   motion"). Returns (how much of a touch is here, 0..1; and the touch's own shade, 0..1).
export const MOON_GLSL = /* glsl */`
float wh1(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453); }
float wh2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float wn(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f); return mix(mix(wh2(i), wh2(i + vec2(1.0, 0.0)), u.x), mix(wh2(i + vec2(0.0, 1.0)), wh2(i + vec2(1.0, 1.0)), u.x), u.y); }
vec2 moonBars(float a, float b, float w, float rs, float tt, float seed) {
  float rowf = a / rs, row = floor(rowf);
  float h1 = wh1(row + seed), h2 = wh1(row * 1.7 + 3.1 + seed), h3 = wh1(row * 2.3 + 9.4 + seed), h4 = wh1(row * 3.9 + 5.3 + seed);
  float fr = (fract(rowf) - 0.5 - 0.4 * (h4 - 0.5)) * rs;           // (each row's touch set a little off its place: no ladder)
  float present = step(0.35, h1);
  // each touch: a level stroke, its length and its place across the path shifting slowly, its ends dry and ragged
  float len = w * (0.3 + 0.7 * h2) * (0.72 + 0.28 * sin(tt * (0.5 + 0.5 * h3) + h1 * 6.283));
  float off = w * 0.5 * (h3 - 0.5) + 0.008 * sin(tt * 0.45 + h2 * 6.283);
  float rag = 0.03 * (wn(vec2(b * 45.0, row * 3.0)) - 0.5) + 0.012 * (wn(vec2(b * 140.0, row * 5.0)) - 0.5);
  // its thickness: from a thin drag to a full touch, going and coming along it as a dragged brush's does; its edges broken
  float th = rs * mix(0.15, 0.55, wh1(row * 5.1 + 1.9 + seed)) * (0.6 + 0.6 * wn(vec2(b * 22.0 + h3 * 9.0, row * 1.3)));
  float edge = 0.008 * (wn(vec2(b * 55.0, row * 7.0)) - 0.5);
  float across = 1.0 - smoothstep(th * 0.3, th * 0.5 + 0.004, abs(fr + edge));
  float bar = present * (1.0 - smoothstep(len - 0.03, len, abs(b - off) + rag)) * across;
  // a second, shorter touch beside it, in one row in three
  float off2 = off + sign(h3 - 0.5) * (len + 0.02 + 0.03 * h2), len2 = len * 0.42;
  bar = max(bar, step(0.66, h2) * present * (1.0 - smoothstep(len2 - 0.02, len2, abs(b - off2) + rag)) * across);
  return vec2(bar, h2);
}
`;
