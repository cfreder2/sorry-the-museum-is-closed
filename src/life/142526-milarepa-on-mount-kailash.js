// Tibet, Milarepa on Mount Kailash (c. 1500), Gallery 140. The word: unfurl.
//
// A thangka, pigment and gold on cotton, a little under half a metre high, and one of the earliest surviving pictures
// of Milarepa, whom the museum calls a beloved Tibetan singer poet, mystic, teacher and Buddhist saint. He sits in his
// cave on Kailash in his white cotton cloth with its gold flowers, a red band over his shoulder, a quiet half-smile;
// his disciples stand on either side, his teacher Marpa is in a medallion over him, and the Five Sisters of Long Life
// are round the edge. Lake Manasarovar runs in wavy green and blue bands under him, and snow peaks frame each figure.
// Over all of it is the sky, laid in a deep, worn indigo and full of his clouds: dusty pink, vermilion, crimson, green,
// grey, cream; each a cluster of round lobes inside one line of gold, a curl in every lobe drawn as a dark hairline
// with a gold line beside it, and a ribbon of a tail streaming from it as if in wind, often curling over at its end.
// The museum says the cloth was made to be rolled up and carried; it is unrolled where it is to be seen. And every one
// of his clouds is a curl in the act of opening. So the word is unfurl, which is what is done with the cloth in the
// room it was made for, and the show is his clouds, unfurling, round the picture.
//
// Look at it and the wall round it goes down, slowly, to the indigo of his sky: lit by the picture's own lamp near the
// frame, going into the dark of the room further off. Then, one after another, from behind the frame's edges, small
// tight curls slip out on the wall and drift away from it, and as each goes it opens: the first lobe swells round its
// curl, the next buds from it, and the next, until it is one of his clouds, and last its tail streams out behind it.
// Nearest first: pink and green at his shoulders, then crimson and cream below, grey, pink, green, crimson above,
// vermilion and grey furthest out. The last is the largest, pink like the great cloud over his peaks: it comes up from
// behind the top of the frame, past the lamp, and opens over the picture, its tail streaming across; as it does, the
// light round the frame warms a little. Then nothing hurries. The clouds drift slowly outward and up, rising and
// falling a little, their tails waving, and the eye comes back to the still picture among them. While you keep looking,
// now and then a cloud far out thins into the sky and a new curl comes out from behind the frame and opens. When you
// stop, they furl up again, tails first, and slip back behind the frame, and the wall comes back to its lamp. Nothing
// is said on the screen.
//
// How it is made: one draw call, an instanced card for the sky and one for each cloud, flat on the wall a few
// millimetres off it. The canvas stands four centimetres out from the wall and the label one centimetre, so nothing is
// ever in front of the picture or of its label from any camera (the guard has nothing to cut), and the frame hides a
// curl until it comes out from behind it. Each cloud is drawn by its shader as he drew it, so it can grow, open and
// close at any size: seven round lobes opening one after another into one broad flat shape, a deeper tone inside the
// line, the gold line round the whole with a dark hairline inside it, in each lobe its curl (only the front lobe's
// where they overlap, and the edge of a front lobe drawn on where it lies over one behind), the tail a ribbon with the
// same line, ending in its hook; a little wobble in every line, his pigment rubbed paler and darkened in patches, and
// the grain of the cotton. Their colours are his, read from the picture, and matched to its palette. The sky is his
// indigo, rubbed and streaked with the weave; its unevenness is worked out once, into a small texture, a few rows at a
// time (the kit's L.slices: two or three milliseconds a slice), so the frame the toy comes into the next room is not
// lengthened. On the screen it costs nothing measurable in the room's frame on this machine; its update is a few
// microseconds and makes nothing.
//
// With "Reduce motion and flashing" on (read as the show runs): everything comes and goes at six tenths of the pace,
// the clouds drift and their tails wave more slowly, and the wind is softer and eased in. Nothing flashes. Sound: only
// the air, a faint wind that rises as the clouds come out and falls when they go. No music: the picture's own tradition
// sings Milarepa's songs with their words, and nothing synthesised stands in for that.
//
// Who is in it: a saint, his teacher, his disciples, the five goddesses; every one of them is holy to many people, so
// none of them comes out, moves or is drawn, in any form (the brief's Care 2), and nothing of the picture is a thing to
// push, drive through or play with: nothing is on the floor, nothing is solid. Nothing gets loose from it either: it is
// a devotional picture, in a room kept quiet (src/escapes.js), and the animals of its meadow, the goddesses' mounts and
// the dragon stay in it. What the show does not do: it moves no figure, plays no music and lets nothing out or over the
// picture, because this is a sacred image, and only its sky may come out round it.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp } from '../paintlife.js';
import { LOWMEM } from '../budget.js';

const TAU = Math.PI * 2;

// ---------------------------------------------------------------- his clouds
// Each kind, in the cloud's own units (its body is about one unit across, its anchor the middle of the body; +x is the
// way its tail streams): seven lobes, back to front, [x, y, radius, which way its curl turns (0: none)]; the tail, a curve from a
// through b to c, its width at the root and the size of the hook it curls into; and his four colours, the flat ground, the deeper
// tone along the lines, the dark of the hairlines and the gold of the line round it.
const KINDS = [
  { name: 'pink',      // the great cloud over the peaks, upper left, broad, and its tail curling over
    lobes: [[-0.39, 0.0, 0.14, 0], [0.41, 0.04, 0.13, 0], [0.0, 0.2, 0.19, 0], [-0.21, 0.1, 0.19, 1], [0.2, 0.12, 0.2, -1], [-0.15, -0.11, 0.15, -1], [0.16, -0.1, 0.14, 1]],
    tail: [[0.26, -0.2], [0.62, -0.4], [1.0, -0.14], 0.085, 0.06], col: ['#8d6347', '#74483a', '#2e1a14', '#9a7838'] },
  { name: 'vermilion',  // the red clouds on the summits, with their long streaming tails
    lobes: [[-0.4, -0.02, 0.13, 0], [0.42, 0.0, 0.12, 0], [0.01, 0.15, 0.17, 0], [-0.2, 0.07, 0.18, -1], [0.21, 0.08, 0.18, 1], [-0.13, -0.1, 0.14, 1], [0.15, -0.1, 0.13, -1]],
    tail: [[0.3, -0.08], [0.72, -0.04], [1.2, 0.05], 0.075, 0.0], col: ['#a04a30', '#7c3222', '#2e140c', '#a07c3a'] },
  { name: 'green',     // sage green, the curls in a dark green, high in the sky
    lobes: [[-0.38, 0.02, 0.14, 0], [0.4, 0.0, 0.14, 0], [-0.02, 0.19, 0.18, 0], [-0.19, 0.11, 0.19, -1], [0.18, 0.1, 0.19, 1], [-0.12, -0.11, 0.15, 1], [0.17, -0.1, 0.14, -1]],
    tail: [[0.26, -0.17], [0.6, 0.02], [0.98, -0.2], 0.08, 0.055], col: ['#7d9480', '#566c5a', '#18221c', '#a89a66'] },
  { name: 'grey',      // the grey ones, high on the right, the colour of the snow in shadow
    lobes: [[-0.4, 0.0, 0.13, 0], [0.4, 0.02, 0.14, 0], [0.0, 0.18, 0.18, 0], [-0.2, 0.1, 0.2, 1], [0.2, 0.09, 0.19, -1], [-0.15, -0.11, 0.14, -1], [0.14, -0.11, 0.15, 1]],
    tail: [[0.26, -0.14], [0.6, 0.08], [0.96, -0.06], 0.078, 0.06], col: ['#9a9e92', '#757a70', '#252a26', '#a89c70'] },
  { name: 'crimson',   // the deep red one on the central peak
    lobes: [[-0.38, -0.01, 0.13, 0], [0.41, 0.03, 0.13, 0], [0.0, 0.18, 0.17, 0], [-0.2, 0.09, 0.18, 1], [0.19, 0.11, 0.19, -1], [-0.14, -0.11, 0.14, -1], [0.15, -0.1, 0.14, 1]],
    tail: [[0.26, -0.12], [0.62, -0.3], [0.98, -0.07], 0.078, 0.05], col: ['#86352f', '#652424', '#2c1010', '#92723a'] },
  { name: 'cream',     // the small cream ones low among the peaks
    lobes: [[-0.39, 0.0, 0.14, 0], [0.4, 0.01, 0.13, 0], [0.0, 0.19, 0.18, 0], [-0.2, 0.1, 0.19, -1], [0.19, 0.11, 0.19, 1], [-0.13, -0.11, 0.15, 1], [0.16, -0.11, 0.14, -1]],
    tail: [[0.25, -0.17], [0.6, -0.34], [0.96, -0.1], 0.08, 0.055], col: ['#a48d6c', '#86705a', '#3c2e22', '#927540'] },
];
// Where they go: u along the wall from the picture's centre (to the viewer's right), v up from it, in metres; s, the
// body's width; the kind; which way the tail streams (1, to the right; -1, to the left: always away from the picture);
// when, in show seconds, each comes out from behind the frame, and how long it takes to open. At his scale: none
// wider than half the canvas. Three, not a ring: the first and largest at the left, two smaller later at the right,
// clear of the label below and of the lamp over the frame.
const CLOUDS = [
  { u: -0.4, v: 0.17, s: 0.165, k: 0, f: -1, at: 1.2, dur: 3.8, main: true },      // the one that matters: out at his left hand
  { u: 0.38, v: 0.0, s: 0.13, k: 2, f: 1, at: 3.4 },
  { u: 0.36, v: 0.5, s: 0.12, k: 3, f: 1, at: 5.0 },
];
const N = CLOUDS.length, NL = 7;      // (clouds; lobes in each kind)
const EMERGE = 3.0;                       // seconds for a curl to come out and open (unless it says)
const OFF_WALL = 0.007, SKY_OFF = 0.003;  // how far off the wall the clouds and the sky lie (the label is 0.01 m off it)
const SKY = { v: 0.2, rx: 2.4, ry: 1.5 };      // his sky: a field round the picture (the lamp's pool and a little more): middle, half width, half height

const VERT_HEAD = /* glsl */`
attribute vec4 aI; attribute vec4 aJ;
varying vec2 vQ; varying vec4 vI; varying vec4 vJ;
`;
const FRAG_HEAD = /* glsl */`
varying vec2 vQ; varying vec4 vI; varying vec4 vJ;
uniform vec4 uLobe[${KINDS.length * NL}];
uniform vec4 uTailA[${KINDS.length}]; uniform vec4 uTailB[${KINDS.length}];
uniform vec3 uCol[${KINDS.length * 4}];
uniform vec3 uSkyA, uSkyB, uSkyC, uWarm;
uniform vec3 uO; uniform vec4 uAx; uniform vec4 uSkyShape;
uniform float uT, uSky, uGlow;
uniform sampler2D tSky;
float mhash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float mnoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mhash(i), mhash(i + vec2(1.0, 0.0)), f.x), mix(mhash(i + vec2(0.0, 1.0)), mhash(i + vec2(1.0, 1.0)), f.x), f.y); }
float mfbm(vec2 p) { return 0.55 * mnoise(p) + 0.3 * mnoise(p * 2.03 + 7.1) + 0.15 * mnoise(p * 4.11 + 3.7); }
// distance to an opening spiral (from radius r0, growing k a radian, turned through th1), turning one way or the
// other; and how far along the line the nearest point of it is (0..1)
vec2 mspiral(vec2 q, float r0, float k, float th1, float dir) {
  float rho = length(q), ph = mod(atan(q.y, q.x * dir) + 6.2832, 6.2832);
  float n = floor((rho - r0 - k * ph) / (6.2832 * k) + 0.5), th = ph + 6.2832 * n;
  if (th < 0.0) th = ph; if (th > th1) th = th1;
  float d = abs(rho - (r0 + k * th));
  vec2 e = (r0 + k * th1) * vec2(cos(th1) * dir, sin(th1));      // (and the end of the line)
  return vec2(th >= th1 ? min(d + 0.004, length(q - e)) : d, th / th1);
}
`;
// A cloud, as he drew it: the tail behind, then the lobes back to front, each with its core and rim, its curl and its
// gold line. p in the cloud's units; kind, how far it has opened (0..1), its phase.
const FRAG_CLOUD = /* glsl */`
vec4 mcloud(vec2 p0, int ty, float unf, float ph, float px) {
  // (a hand's line: nothing quite round, nothing quite even)
  vec2 p = p0 + 0.03 * vec2(mnoise(p0 * 4.0 + ph), mnoise(p0 * 4.8 + ph + 4.3)) - 0.015;
  vec3 fill = uCol[ty * 4], deep = uCol[ty * 4 + 1], ink = uCol[ty * 4 + 2], gold = uCol[ty * 4 + 3];
  float lw = max(0.01 + 0.007 * mnoise(p0 * 7.0 + ph * 3.0), px * 1.1);      // his gold line round it, thin and not quite even
  float hw = max(0.0045, px * 0.7);                                          // and the dark hairline inside it
  // ---- the body: the lobes, opening one after another, as one flat shape
  float dU = 1e3; float dk[${NL}]; float rk[${NL}];
  for (int k = 0; k < ${NL}; k++) {
    vec4 Lb = uLobe[ty * ${NL} + k];
    // (from the middle out: the lobes nearest the middle open first, the knobs at its ends last)
    float g0 = length(Lb.xy) * 0.9, g = smoothstep(g0, g0 + 0.45, unf);
    // (closed, a lobe is small and drawn in to the middle, so a cloud not yet open is one small curl, never a string of beads)
    rk[k] = Lb.z * (0.18 + 0.82 * g);
    dk[k] = g > 0.001 ? length(p - Lb.xy * (0.12 + 0.88 * g)) - rk[k] : 1e3;
    dU = min(dU, dk[k]);
  }
  // ---- the tail: a ribbon along a curve, streaming and waving, growing out from the body, its end drawn to a point
  float dT = 1e3, tg = smoothstep(0.5, 1.0, unf);
  if (tg > 0.0) {
    vec4 A = uTailA[ty], B = uTailB[ty];
    float wv = uT * 0.9 + ph;
    vec2 a0 = A.xy * (0.3 + 0.7 * tg), b0 = A.zw + vec2(0.0, 0.05 * sin(wv)), c0 = B.xy + vec2(0.02 * sin(wv * 0.7 + 0.4), 0.09 * sin(wv - 1.3));
    // (along the curve, then, where his tails do, curling over at the end into a small hook)
    float hk = B.w * (0.75 + 0.25 * sin(wv * 0.8 + 1.0)), nseg = hk > 0.0 ? 13.0 : 8.0;
    float best = 1e3, bt = 0.0; vec2 prev = a0, tan0 = vec2(1.0, 0.0), cen = vec2(0.0);
    for (int j = 1; j <= 13; j++) {
      vec2 cur;
      if (j <= 8) {
        float s = float(j) / 8.0; cur = mix(mix(a0, b0, s), mix(b0, c0, s), s);
        cur.y += 0.05 * sin(s * 6.0 - wv * 1.3) * s;      // (a ripple travels down it)
        if (j == 8) { tan0 = normalize(cur - prev); cen = cur + vec2(-tan0.y, tan0.x) * hk; }
      } else {
        if (hk <= 0.0) break;
        float c = float(j - 8) / 5.0, an = atan(-tan0.x, tan0.y) + c * 3.8, rr = hk * (1.0 - 0.45 * c);
        cur = cen + rr * vec2(cos(an), sin(an));
      }
      vec2 pa = p - prev, ba = cur - prev; float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
      float d = length(pa - ba * h); if (d < best) { best = d; bt = (float(j) - 1.0 + h) / nseg; }
      prev = cur;
    }
    float w = B.z * (0.08 + 0.92 * pow(1.0 - bt, 1.15)) * (1.0 - smoothstep(tg - 0.22, tg + 0.02, bt)) * smoothstep(-0.05, 0.1, bt + 0.05);
    // (where it has drawn down to nothing it is not there: no hair of a line left on its own)
    dT = best - w + (1.0 - smoothstep(0.004, 0.016, w)) * 0.06;
  }
  float dS = min(dU, dT);
  if (dS > px) return vec4(0.0);
  float a = 1.0 - smoothstep(-px, px, dS);
  // flat, as he laid it, a little deeper in tone along the inside of the line and round the curls
  vec3 col = fill;
  // ---- the curls: in each lobe that has one, a line from near its edge winding in, drawn twice as he draws it, a dark
  // hairline and a gold line beside it; and a little of the deeper tone along them
  // (the lobes overlap, the later in front: only the front one's curl shows, and where its edge lies over one behind
  // it, his line shows it, the contour running on into the cloud)
  float cl = 1e3, cg = 1e3, inner = 1e3; int own = -1;
  for (int k = ${NL - 1}; k >= 0; k--) { if (own < 0 && dk[k] < 0.0) own = k; }
  for (int k = 0; k < ${NL}; k++) {
    if (k != own) continue;
    vec4 Lb = uLobe[ty * ${NL} + k];
    float r = rk[k];
    if (Lb.w != 0.0) {
      vec2 sq = p - Lb.xy * (0.12 + 0.88 * clamp(r / Lb.z * 1.22 - 0.22, 0.0, 1.0)) - vec2(0.1 * r * Lb.w, -0.14 * r);
      float g = clamp(r / Lb.z, 0.0, 1.0);
      vec2 sp = mspiral(sq, 0.08 * r, 0.088 * r, 6.2832 * (0.25 + 0.85 * g), Lb.w);
      cl = sp.x; cg = abs(sp.x - 0.03 * r - hw * 2.2);
    }
    // (his scallops: the top of a front lobe drawn on where it lies over one behind it, not its underside)
    float up = smoothstep(-0.35, 0.05, (p.y - Lb.y * (0.12 + 0.88 * clamp(r / Lb.z * 1.22 - 0.22, 0.0, 1.0))) / max(r, 1e-3));
    for (int j = 0; j < ${NL}; j++) if (j < k && dk[j] < -lw) inner = min(inner, abs(dk[k] + hw) + (1.0 - up) * 0.05);
  }
  cl = min(cl, inner);
  col = mix(col, deep, 0.45 * (1.0 - smoothstep(0.0, 0.05, cl)) + 0.4 * (1.0 - smoothstep(0.0, 0.035, -dS - lw)));
  col = mix(col, gold, (1.0 - smoothstep(hw * 1.1, hw * 1.1 + px * 1.5, cg)) * 0.85);
  col = mix(col, ink, 1.0 - smoothstep(hw, hw + px * 1.5, cl));
  // ---- the line round the whole of it: gold, the dark hairline just inside
  col = mix(col, ink, 0.9 * (1.0 - smoothstep(hw * 0.8, hw * 0.8 + px * 1.5, abs(-dS - lw - hw))));
  col = mix(col, mix(deep, gold, 0.45 + 0.55 * smoothstep(0.3, 0.6, mnoise(p0 * 13.0 + ph))), smoothstep(-lw - px * 1.6, -lw + px * 1.6, dS));      // (broken: rubbed thin in places)
  // his pigment, five hundred years on: rubbed paler in patches, darkened in others, and the grain of the cotton
  float wear = mnoise(p0 * 9.0 + ph * 1.7) * 0.6 + mnoise(p0 * 23.0 - ph) * 0.4, grime = mnoise(p0 * 2.1 - ph);
  col *= 0.9 + 0.14 * wear;
  col = mix(col, vec3(dot(col, vec3(0.3, 0.55, 0.15))), 0.15);      // (a little of the colour gone out of it)
  col *= 1.0 - 0.18 * smoothstep(0.55, 0.9, grime);
  col *= 0.88 + 0.12 * mnoise(p0 * vec2(90.0, 14.0) + ph);
  return vec4(col, a);
}
`;
const FRAG_BODY = /* glsl */`
{
  vec4 o = vec4(0.0);
  if (vI.x < -0.5) {
    // ---- his sky on the wall: indigo, mottled and worn, inside a soft uneven edge that grows from behind the frame
    vec2 lq = lifeP.xz - uO.xz; float u = dot(lq, uAx.xy), v = lifeP.y - uO.y;
    // (it comes up all at once, the whole of it, and spreads a little at its far edges: a shape growing round the picture
    // read, half grown, as a shadow standing behind it)
    // (a field round the picture, laid OVER the wall's own light, multiplied into it: the lamp's pool stays, lighting his
    // indigo near the frame and fading with it; outside the field the wall is as it was)
    vec2 s = vec2(u / uSkyShape.z, (v - uSkyShape.y) / (uSkyShape.w * (v < uSkyShape.y ? 2.0 : 1.0)));      // (down behind the skirting)
    vec4 tx = texture2D(tSky, vQ);      // (its unevenness, worked out once when it was built: see the build)
    float e = length(s) + (tx.r - 0.5) * 0.35 + (tx.a - 0.5) * 0.08;
    float al = (1.0 - smoothstep(0.4, 1.0, e)) * uSky;
    // (flat, as he laid it; rubbed paler in places, and the weave of the cotton showing through in fine level streaks)
    vec3 c = mix(uSkyB, uSkyA, 0.72 + 0.28 * smoothstep(0.3, 0.7, tx.g));
    c = mix(c, uSkyC, 0.3 * smoothstep(0.6, 0.8, tx.b));
    c *= 0.9 + 0.1 * mnoise(vec2(u * 9.0, v * 140.0));
    // and as the first cloud opens, the lamp's warmth comes back a little round the frame
    float dw = length(vec2(u, (v - 0.02) * 1.2));
    al *= 1.0 - uGlow * 0.4 * exp(-dw * 4.0);
    o = vec4(mix(vec3(1.0), c, al), 1.0);
  } else {
    // ---- a cloud (vQ across its card; the anchor, the middle of its body, is 0.45 of a unit in from the card's middle)
    vec2 p = vec2((vQ.x - 0.5) * 2.0 * vI.w + 0.45, vQ.y - 0.5);      // (vI.w: which way it faces; mirrored here, not by the card)
    float px = max(fwidth(p.x), fwidth(p.y)) * 0.75;
    o = mcloud(p, int(vI.x + 0.5), vI.y, vJ.x, px);
    // thinning into the sky: broken up, not faded evenly
    float dis = vJ.y;
    if (dis > 0.0) o.a *= smoothstep(dis * 1.15 - 0.15, dis * 1.15, mfbm(p * 3.2 + vJ.x));
    o.a *= vI.z;
  }
  if (o.a < 0.004) discard;
  diffuseColor = vec4(o.rgb, o.a);
}
`;

// ---------------------------------------------------------------- the sky's unevenness, worked out once
// Value noise as the shader's, for the sky's texture: its edge (r), its mottle (g), its rubbed places (b), a finer
// unevenness of the edge (a); over the sky's card, from its own place on the wall.
const hash2 = (x, y) => { let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
function vnoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y); let fx = x - ix, fy = y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
const vfbm = (x, y) => 0.55 * vnoise(x, y) + 0.3 * vnoise(x * 2.03 + 7.1, y * 2.03 + 7.1) + 0.15 * vnoise(x * 4.11 + 3.7, y * 4.11 + 3.7);
const SKY_CARD = { w: SKY.rx * 1.25, h: SKY.ry * 2.5 };      // the sky card's half width and its height, metres (the plane is 2 x 1)

lifeFor(142526, {
  title: /^Milarepa on Mount Kailash/,
  word: 'unfurl',
  // (the picture whole, a little below the middle, with its sky round it: from low, as a child or the toy sees it)
  stage: { out: 1.2, half: 1.6, cam: { dist: 1.55, side: 0.2, height: 1.15, fov: 50, lookU: 0, lookOut: 0, lookH: 1.8, whole: false } },
  wake: 2, ret: 2.6,

  // Built a slice at a time (the kit's L.slices): the cards and their material at once, then the sky's texture a few rows
  // a slice. A look that comes before it is done holds the picture still, and the show's time starts when it is.
  build(L) {
    this.done = false; this.ready = false; this.mesh = null; this.air = null;
    const job = L.slices(this.make(L), () => this.finished(L));
    this.finish = () => job.finish();
  },
  finished(L) {
    this.done = true; this.ready = true;
    this.skyTex.needsUpdate = true;
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && G.camera && L.group) {
      const was = L.group.visible; L.group.visible = true; this.mesh.visible = this.sky.visible = true;      // (all of it, as it is drawn: a compile skips what is hidden)
      const p = G.warm ? G.warm(L.group) : r.compileAsync ? r.compileAsync(L.group, G.camera, G.scene) : null;
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2500); }
      L.group.visible = was;
    }
    this.hideAll();
  },
  live() { return this.done === true && this.ready !== false; },

  *make(L) {
    const col = (h, a = 0.12) => L.pal.near(h, a);
    // ---- the cards: one plane, drawn once for the sky and once for each cloud
    const geo = new THREE.PlaneGeometry(2, 1, 1, 1);
    const n = N + 1, mesh = new THREE.InstancedMesh(geo, null, n);
    this.aI = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.aJ = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aI', this.aI); geo.setAttribute('aJ', this.aJ);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    const lobes = [], ta = [], tb = [], cols = [];
    for (const K of KINDS) {
      for (const [x, y, r, d] of K.lobes) lobes.push(new THREE.Vector4(x, y, r, d));
      ta.push(new THREE.Vector4(K.tail[0][0], K.tail[0][1], K.tail[1][0], K.tail[1][1]));
      tb.push(new THREE.Vector4(K.tail[2][0], K.tail[2][1], K.tail[3], K.tail[4]));
      for (const h of K.col) { const c = col(h); cols.push(new THREE.Vector3(c.r, c.g, c.b)); }
    }
    // the sky's texture (filled below, a few rows a slice)
    const TW = LOWMEM ? 128 : 256, TH = LOWMEM ? 96 : 192, data = new Uint8Array(TW * TH * 4);
    const tex = this.skyTex = new THREE.DataTexture(data, TW, TH, THREE.RGBAFormat);
    tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true;
    const v3 = c => new THREE.Vector3(c.r, c.g, c.b);
    const u = this.u = {
      uLobe: { value: lobes }, uTailA: { value: ta }, uTailB: { value: tb }, uCol: { value: cols },
      uSkyA: { value: v3(new THREE.Color('#6880bf')) }, uSkyB: { value: v3(new THREE.Color('#5c72ad')) }, uSkyC: { value: v3(new THREE.Color('#8094c8')) }, uWarm: { value: v3(col('#d9b27c', 0.06)) },
      uO: { value: new THREE.Vector3(L.cx, L.cy, L.cz) }, uAx: { value: new THREE.Vector4(L.tx, L.tz, L.nx, L.nz) },
      uSkyShape: { value: new THREE.Vector4(0, SKY.v, SKY.rx, SKY.ry) },
      uT: { value: 0 }, uSky: { value: 0 }, uGlow: { value: 0 }, tSky: { value: tex },
    };
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false });
    const patch = this.patch = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_HEAD)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vQ = uv; vI = aI; vJ = aJ;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG_HEAD + FRAG_CLOUD)
        .replace('#include <map_fragment>', FRAG_BODY);
    };
    m.onBeforeCompile = patch; m.customProgramCacheKey = () => 'life142526sky';
    mesh.material = m;
    mesh.name = 'kailash-clouds'; mesh.renderOrder = 6;      // (after the room's own washes of light on the wall, which would bleach them)
    L.add(mesh);
    this.mesh = mesh;
    // the sky: the same shader on a card of its own, multiplied into the wall (its colour times what is there), so the
    // lamp's light on the wall stays and only takes his indigo; a second draw call
    const sg = new THREE.PlaneGeometry(2, 1, 1, 1);
    sg.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array([-1, 0, 1, 1]), 4));
    sg.setAttribute('aJ', new THREE.InstancedBufferAttribute(new Float32Array(4), 4));
    const sm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, toneMapped: false,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor,
      blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    sm.onBeforeCompile = patch;      // (its own copy of the patch: the guard wraps each material once) sm.customProgramCacheKey = () => 'life142526sky-mul';
    const sky = this.sky = new THREE.InstancedMesh(sg, sm, 1);
    sky.name = 'kailash-sky'; sky.renderOrder = 5; sky.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    L.add(sky);
    // ---- where each card is, and the scratch the frame uses (nothing made per frame)
    this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), L.yawOut);
    this.P = new THREE.Vector3(); this.S = new THREE.Vector3(); this.Z = new THREE.Matrix4().makeScale(0, 0, 0);
    this.st = CLOUDS.map((C, i) => {
      // behind the frame: where it starts (at the frame's side for those beside it, under its top for those over it)
      const hu = Math.sign(C.u) * 0.12, hv = Math.max(-0.2, Math.min(0.24, C.v * 0.6));
      const len = Math.hypot(C.u, C.v - 0.1) || 1;
      return { C, i, hu, hv, du: C.u / len, dv: (C.v - 0.1) / len * 0.6 + 0.4, ph: L.rand() * TAU,
        life: 26 + 8 * L.rand(), speed: 0.004 + 0.002 * L.rand(), bob: 0.6 + 0.5 * L.rand(),
        // (now, and as it was when the look ended, for the way back)
        cu: 0, cv: 0, cs: 0, cunf: 0, ca: 0, cdis: 0, bu: 0, bv: 0, bs: 0, bunf: 0, ba: 0, bdis: 0 };
    });
    this.clock = 0; this.sT = 0; this.bT = 0; this.skyB = 0; this.glowB = 0;
    yield;
    // ---- the sky's unevenness, over its card, a few rows at a time
    for (let j = 0; j < TH; j++) {
      const v = SKY.v + ((j + 0.5) / TH - 0.5) * SKY_CARD.h;
      for (let i = 0; i < TW; i++) {
        const uu = ((i + 0.5) / TW * 2 - 1) * SKY_CARD.w, k = (j * TW + i) * 4;
        data[k] = 255 * vfbm(uu * 1.6 + 3, v * 1.6 + 3); data[k + 1] = 255 * vfbm(uu * 5 + 11, v * 5 + 11);
        data[k + 2] = 255 * vfbm(uu * 4.5 + 5, v * 6 + 5); data[k + 3] = 255 * vnoise(uu * 3.1 + 1.7, v * 3.1 + 1.7);
      }
      if (j % 3 === 2) yield;
    }
  },

  // The air: noise through a band, on the work's own voice (so it is placed at the picture, softer further off); made the
  // first time it is wanted, a target set only when it changes, and let go after it has been silent a few seconds.
  blow(L, vol, tau) {
    const w = this.air;
    if (!L) { if (w) { try { w.g.gain.setTargetAtTime(0, w.c.currentTime, tau); w.src.stop(w.c.currentTime + tau * 8); } catch { /* stopped */ } this.air = null; } return; }
    const v = L.voice(), c = v.ctx;
    if (!c) return;
    if (!w || w.c !== c) {
      if (vol <= 0.0004) return;
      const out = v.out(); if (!out) return;
      const n = c.sampleRate * 2, buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let i = 0, b = 0; i < n; i++) { b = 0.97 * b + 0.03 * (Math.random() * 2 - 1); d[i] = b * 6; }      // (a soft, rounded noise)
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 160;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
      const g = c.createGain(); g.gain.value = 0;
      src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(out); src.start();
      this.air = { c, src, g, vol: 0, idle: 0 };
    }
    const a = this.air;
    if (Math.abs(vol - a.vol) > 0.0004 || (vol === 0 && a.vol !== 0)) { a.g.gain.setTargetAtTime(vol, c.currentTime, tau); a.vol = vol; }
    a.idle = vol > 0.0004 ? 0 : a.idle + 1;
    if (a.idle > 300) { try { a.src.stop(); } catch { /* stopped */ } a.src.disconnect(); a.g.disconnect(); this.air = null; }
    v.place();
  },

  hideAll() { if (!this.mesh) return; this.mesh.visible = false; if (this.sky) this.sky.visible = false; for (let i = 0; i <= N; i++) this.mesh.setMatrixAt(i, this.Z); this.mesh.instanceMatrix.needsUpdate = true; this.blow(null, 0, 0.3); },
  start() { this.clock = 0; this.sT = 0; },
  back(L) {
    this.bT = this.sT; this.airB = this.airB || 0; this.skyB = this.u ? this.u.uSky.value : 0; this.glowB = this.u ? this.u.uGlow.value : 0;
    if (this.st) for (const s of this.st) { s.bu = s.cu; s.bv = s.cv; s.bs = s.cs; s.bunf = s.cunf; s.ba = s.ca; s.bdis = s.cdis; }
  },
  end() { this.hideAll(); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.clock = 0; this.sT = 0; this.hideAll(); },

  // One cloud at show time t (seconds from its first coming out, in a cycle: out and opening, drifting, thinning away,
  // gone a moment; then out again from behind the frame). Into s.cu, cv, cs, cunf, ca, cdis.
  place(s, t) {
    const C = s.C, dur = C.dur || EMERGE, first = t - C.at;
    if (first < 0) { s.ca = 0; return; }
    const cyc = s.life + dur + 4.5, n = Math.floor(first / cyc), tc = first - n * cyc;
    const q = clamp01(tc / dur), e = ease.inOut(q);
    // out along a bowed path from behind the frame to its place
    const mu = (s.hu + C.u) / 2 - (C.v - s.hv) * 0.12 * Math.sign(C.u || 1), mv = (s.hv + C.v) / 2 + Math.abs(C.u - s.hu) * 0.1;
    const a1 = 1 - e;
    let u = a1 * a1 * s.hu + 2 * a1 * e * mu + e * e * C.u, v = a1 * a1 * s.hv + 2 * a1 * e * mv + e * e * C.v;
    // then drifting, slowly, outward and up, and rising and falling a little
    const drift = Math.max(0, tc - dur * 0.6), sp = s.speed;
    u += s.du * sp * drift; v += s.dv * sp * drift * 0.8;
    v += 0.006 * Math.sin(this.clock * 0.33 * s.bob + s.ph) * ease.smooth(ramp(tc, dur * 0.5, dur + 1.5));
    s.cu = u; s.cv = v;
    s.cs = C.s * (0.4 + 0.6 * ease.out(ramp(q, 0, 0.85))) * (1 + 0.015 * Math.sin(this.clock * 0.27 + s.ph));
    s.cunf = ease.inOut(ramp(tc, dur * 0.12, dur + 0.5));
    s.ca = ease.smooth(ramp(tc, 0, 0.7));      // (in gently, behind the frame: from a steep side nothing pops in at its edge)
    const thin = tc - (dur + s.life);
    s.cdis = thin > 0 ? Math.min(1, thin / 3.2) : 0;
    if (s.cdis >= 1) s.ca = 0;
  },

  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', back = ph === 'return';
    if (this.done === false && L.quiet) this.finish();
    if (!this.live()) return;      // (not built yet: the picture still; its time starts when it is)
    if (!showing && !back) return;
    // The show's own clock: everything that comes and goes runs on it, slower (0.6) while motion is reduced, so a change
    // of the setting changes the pace from then on and nothing jumps.
    const calm = L.calm, u = this.u, pace = calm ? 0.6 : 1;
    this.clock += dt * pace; u.uT.value = this.clock;
    if (showing) this.sT += dt * pace;
    const t = showing ? this.sT : this.bT, r = back ? L.ret * L.retDur : 0;
    // ---- the sky: the wall round the picture goes to his indigo, and back at the end, after the clouds
    if (showing) {
      u.uSky.value = ease.inOut(ramp(t, 0.05, 1.9));
      u.uGlow.value = ease.inOut(ramp(t, 3.6, 6.4)) * (0.88 + 0.12 * Math.sin((t - 6.8) * (TAU / 13)));
    } else {
      u.uSky.value = this.skyB * (1 - ease.inOut(ramp(r, 1.0, 2.55)));
      u.uGlow.value = this.glowB * (1 - ease.smooth(ramp(r, 0, 1.2)));
    }
    // ---- the clouds
    const I = this.aI.array, J = this.aJ.array, M = this.M, P = this.P, S = this.S, Q = this.Q;
    const out = -L.wall + OFF_WALL;
    let live = 0;
    for (const s of this.st) {
      const i = s.i + 1;
      if (showing) this.place(s, t);
      else {
        // furling up, tails first, and slipping back behind the frame: the nearest a little first
        // (it closes where it is first, then goes home behind the frame, closed)
        const d0 = 0.2 * s.i, kf = ease.inOut(ramp(r, d0, d0 + 1.3)), k = ease.inOut(ramp(r, d0 + 0.45, d0 + 2.0));
        s.cu = lerp(s.bu, s.hu, k); s.cv = lerp(s.bv, s.hv, k); s.cs = lerp(s.bs, s.C.s * 0.4, k);
        s.cunf = s.bunf * (1 - kf); s.ca = s.ba * (1 - ramp(k, 0.9, 1)); s.cdis = s.bdis;
      }
      if (s.ca <= 0.001) { this.mesh.setMatrixAt(i, this.Z); continue; }
      live++;
      const f = s.C.f, sc = s.cs;
      // (the card's middle is 0.45 of a unit from the anchor, the way the tail streams)
      L.at(s.cu + 0.45 * sc * f, s.cv, out, P);
      M.compose(P, Q, S.set(sc, sc, 1)); this.mesh.setMatrixAt(i, M);
      I[i * 4] = s.C.k; I[i * 4 + 1] = s.cunf; I[i * 4 + 2] = s.ca; I[i * 4 + 3] = f;
      J[i * 4] = s.ph; J[i * 4 + 1] = s.cdis;
    }
    // ---- the sky's card (instance 0): behind all of them
    this.mesh.setMatrixAt(0, this.Z);
    this.mesh.instanceMatrix.needsUpdate = true; this.aI.needsUpdate = true; this.aJ.needsUpdate = true;
    this.mesh.visible = live > 0;
    this.sky.visible = u.uSky.value > 0.001;
    if (this.sky.visible) { L.at(0, SKY.v, -L.wall + SKY_OFF, P); M.compose(P, Q, S.set(SKY_CARD.w, SKY_CARD.h, 1)); this.sky.setMatrixAt(0, M); this.sky.instanceMatrix.needsUpdate = true; }
    // ---- the air: a faint wind as they come out, and as they go
    if (!L.quiet) {
      const air = showing ? ease.smooth(ramp(t, 0.6, 3.5)) * (0.75 + 0.25 * Math.sin(this.clock * 0.21)) : this.airB * (1 - ease.smooth(ramp(r, 0, 2.4)));
      if (showing) this.airB = air;
      this.blow(L, (calm ? 0.005 : 0.008) * air, calm ? 0.9 : 0.45);
    }
  },
});
