// John Henry Twachtman's Icebound (c. 1889): what the show (src/life/72801-icebound.js) and the ice floe that gets out of
// it (src/escape/icefloe.js) share, so the floe loose in the rooms is the very floe of the show: its form, and his paint.
//
//   HUE                  his colours, read off the picture (the callers pull them a little towards the work's palette)
//   snowSheet(o)         a generator: a tiling sheet of his snow, thick creamy strokes laid every which way, cream,
//                        pearl, a breath of blue (alpha: each stroke's own number); yield* it in a slice, or run it
//   waterSheet(o)        the same for his open water: long level strokes of teal and green, darker and paler, a few
//                        flecks of white and of brown from the stones under it
//   floeGeometry(o)      the floe: a pan of shelf ice with a cushion of snow on it, lobed as his shelves are, its edge
//                        a band of green ice at the water. Local metres: x across, y up, z the other way
//   floeMaterial(o)      its paint: his snow on top (in the floe's own place, so the strokes go with it), lit from one
//                        side and lavender-blue in its shade, and the green of thick ice at its edge. userData.u.uGone
//                        takes it apart in specks (the escape kit's going home); uDim, uWarm for a lamp on it; uIce
//                        (0..1) how much its ice shows (0: snow all over, as it is while the snow still covers the water)
//
// Only the geometry and the paint are here; who moves it, and how, is the show's or the escapee's.

import * as THREE from 'three';
import { rng } from '../paintlife.js';

const TAU = Math.PI * 2;

// Read off the picture: the snow is never white paint alone but cream, pearl and a cold blue laid into each other; its
// shade is lavender; the open water is teal, pale and grey in the still pool, deep and green where it runs, with brown
// under it from the stones; the trees' leaves are orange flicks; the rocks a grey violet.
export const HUE = {
  snow: [['#f6f3e8', 5], ['#eeeee6', 3.5], ['#f4ecd8', 2.4], ['#e2e9ea', 2.4], ['#d5e2e8', 1.8], ['#dcd8e8', 1.8], ['#fcfaf3', 2], ['#c6d6e0', 0.9], ['#ebe0cc', 0.7], ['#cfcadf', 0.8]],
  snowBase: '#e8e8e2',
  lit: '#fff8ea', shade: '#9ea6cc', hollow: '#8691bd', refl: '#c9cee2', under: '#3f4f6e',
  rock: '#808f8f', rockDark: '#2e3434',
  pool: '#8db0ae', run: '#2a6460', deep: '#163a3a', brown: '#4f3f40',
  ice: '#8ea7a4', iceDeep: '#35524f',
  water: [['#2f6c68', 4], ['#3a7f79', 3.5], ['#4d918b', 2.4], ['#6aa7a0', 1.6], ['#85b8b0', 1.0], ['#22504f', 2.2], ['#1c4342', 1.0], ['#5b4a45', 0.5], ['#4a6f8a', 0.6], ['#b2d6cf', 0.45], ['#e2efe9', 0.22]],
  waterBase: '#2f6a66',
  leaf: ['#e1673a', '#ec8150', '#cd5330', '#f29b6a', '#d55c2e', '#e8743f'],
  bark: ['#66718a', '#58627c', '#7a8498', '#6a7488'],
  stalk: ['#9a6a4a', '#b07a54', '#8a5a40'],
};

// A tiling sheet of strokes (as src/life/brush.js paints them: alpha, each stroke's own number), laid a few at a time: a
// one-pixel read every twenty strokes makes the canvas lay what it has so far, so no slice has the whole sheet to lay at
// once when it is read back; and it is read back in strips. (brush.js's strokesJob reads the whole sheet in one step: some
// 10 ms here, each of the two reads.)
function* sheetJob({ size = 512, base = '#777', n = 2400, colors = [['#999', 1]], len = [10, 26], width = [3, 7], angle = () => 0, bend = 0.25, seed = 1, lift = 0.16 } = {}) {
  const W = size, H = size, rand = rng(seed);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
  const iv = document.createElement('canvas'); iv.width = W; iv.height = H; const gi = iv.getContext('2d', { willReadFrequently: true });
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  gi.fillStyle = 'rgb(90,90,90)'; gi.fillRect(0, 0, W, H);
  let total = 0; for (const c of colors) total += c[1];
  const pick = () => { let r = rand() * total; for (const c of colors) if ((r -= c[1]) <= 0) return c[0]; return colors[0][0]; };
  const light = new THREE.Color(), col = new THREE.Color(), white = new THREE.Color(1, 1, 1);
  for (let i = 0; i < n; i++) {
    if (i % 20 === 19) { g.getImageData(0, 0, 1, 1); gi.getImageData(0, 0, 1, 1); yield; }
    const x = rand() * W, y = rand() * H, a = angle(x / W, y / H, rand), l = len[0] + rand() * (len[1] - len[0]), w = width[0] + rand() * (width[1] - width[0]);
    const dx = Math.cos(a) * l / 2, dy = Math.sin(a) * l / 2, b = (rand() - 0.5) * bend * l, mx = -Math.sin(a) * b, my = Math.cos(a) * b;
    col.set(pick()); light.copy(col).lerp(white, 0.35);
    const id = 80 + Math.floor(rand() * 175);
    // (every stroke drawn again across each edge it crosses, so the sheet tiles)
    for (const ox of [-W, 0, W]) for (const oy of [-H, 0, H]) {
      if (x + ox < -l || x + ox > W + l || y + oy < -l || y + oy > H + l) continue;
      const x0 = x + ox - dx, y0 = y + oy - dy, x1 = x + ox + dx, y1 = y + oy + dy, cx = x + ox + mx, cy = y + oy + my;
      for (const [ctx, style, lw, off] of [[g, col.getStyle(), w, 0], [g, light.getStyle(), w * 0.32, w * 0.24], [gi, `rgb(${id},${id},${id})`, w, 0]]) {
        if (ctx === g && off && lift <= 0) continue;
        ctx.save(); if (off) { ctx.globalAlpha = lift * 2.2; ctx.translate(-Math.sin(a) * off, Math.cos(a) * off); }
        ctx.strokeStyle = style; ctx.lineWidth = lw; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke(); ctx.restore();
      }
    }
  }
  yield;
  const out = new Uint8Array(W * H * 4);
  for (let y0 = 0; y0 < H; y0 += 64) {
    const h = Math.min(64, H - y0), c = g.getImageData(0, y0, W, h).data; yield;
    const d = gi.getImageData(0, y0, W, h).data, o = y0 * W * 4;
    for (let i = 0; i < c.length; i += 4) { out[o + i] = c[i]; out[o + i + 1] = c[i + 1]; out[o + i + 2] = c[i + 2]; out[o + i + 3] = d[i]; }
    yield;
  }
  const t = new THREE.DataTexture(out, W, H, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

// his snow: thick, loaded, creamy strokes, mostly lying level, curling with the forms
export function* snowSheet({ size = 512, seed = 72801, near = h => h } = {}) {
  const k = size / 512;
  return yield* sheetJob({ size, seed, n: Math.round(2100 * k * k), len: [18 * k, 46 * k], width: [8 * k, 17 * k], bend: 0.75, lift: 0.4, base: near(HUE.snowBase),
    colors: HUE.snow.map(([c, w]) => [near(c), w]), angle: (x, y, r) => (r() - 0.5) * 1.3 + (r() < 0.2 ? Math.PI / 2 : 0) });
}
// his open water: long level strokes, dragged; a few flecks
// (round: shorter, broader strokes, for a small patch of it whose edge breaks up stroke by stroke: the long ones made a
// star of its edge)
export function* waterSheet({ size = 512, seed = 72802, near = h => h, round = false } = {}) {
  const k = size / 512;
  return yield* sheetJob({ size, seed, n: Math.round((round ? 1500 : 1100) * k * k), len: round ? [16 * k, 36 * k] : [30 * k, 96 * k], width: round ? [10 * k, 20 * k] : [7 * k, 17 * k], bend: 0.25, lift: 0.2, base: near(HUE.waterBase),
    colors: HUE.water.map(([c, w]) => [near(c), w]), angle: (x, y, r) => (r() - 0.5) * 0.22 });
}

// ---------------------------------------------------------------- the floe
// Its outline: lobed, longer one way than the other, its edge broken small (his sinuous curves, chipped), and one side
// straight and cracked: the side it broke off the shelf by (local -x, the back). out(a) -> radius; out.ph (six phases)
// and out.cut (where the straight side is) are there for a shader that draws the same outline.
export function floeOutline(seed = 72801, rx = 0.15, rz = 0.12) {
  const R = rng(seed), ph = [R() * TAU, R() * TAU, R() * TAU, R() * TAU, R() * TAU, R() * TAU], cut = 0.8 * rx;
  const out = a => {
    const e = 1 + 0.09 * Math.sin(2 * a + ph[0]) + 0.06 * Math.sin(3 * a + ph[1]) + 0.035 * Math.sin(5 * a + ph[2]) + 0.02 * Math.sin(7 * a + ph[3]) + 0.026 * Math.sin(11 * a + ph[4]) + 0.016 * Math.sin(17 * a + ph[5]);
    const c = Math.cos(a), s = Math.sin(a);
    let r = e / Math.hypot(c / rx, s / rz);
    if (c < -0.05) r = Math.min(r, cut * (1 + 0.012 * Math.sin(29 * a)) / -c);
    return r;
  };
  out.ph = ph; out.cut = cut;
  return out;
}
// The pan: a slab of shelf ice, flat and uneven on top, with a thin crust of snow lying on it in drifts and hollows
// (highest at one end, a dip near the other); round most of its edge the snow comes to the edge, and in places it stops
// short and a ledge of grey ice shows. Its sides go straight down, cut sharp: no rounded rim. aSide: 0 snow, 1 ice; aL:
// where on the floe (for the strokes).
export function floeGeometry({ rx = 0.15, rz = 0.12, cap = 0.02, rim = 0.022, under = 0.005, seed = 72801, rings = 9, segs = 64 } = {}) {
  const out = floeOutline(seed, rx, rz), R = rng(seed + 3), q = Array.from({ length: 8 }, () => R() * TAU);
  // (q[6], q[7]: the thickness of its sides round the way)
  const P = [], S = [], Lc = [], I = [], N = [];
  // (how far out the snow comes, by the way round: mostly to the edge, short of it in two or three places)
  const snowTo = a => Math.min(0.975, 0.82 + 0.2 * Math.max(0, 0.35 + 0.65 * Math.sin(2 * a + q[0]) * Math.sin(3 * a + q[1])) + (Math.cos(a) < -0.6 ? 0.1 : 0));
  // (how thick it stands out of the water, by the way round: thin in places, thicker in others, never one band)
  const rimAt = a => rim * (0.45 + 0.65 * (0.5 + 0.5 * Math.sin(3 * a + q[6])) * (0.75 + 0.25 * Math.sin(7 * a + q[7])));
  // (the top: drifts and hollows, a little higher at one end, never a dome)
  const top = (g, a, x, z) => rimAt(a) + cap * Math.pow(Math.max(0, 1 - g * g), 0.3) * Math.max(0.25, 0.7 + 0.3 * Math.sin(x * 29 + q[2]) * Math.sin(z * 33 + q[3]) + 0.25 * Math.sin(x * 61 + z * 17 + q[4]) + 0.25 * Math.cos(a - q[5]) * g);
  const rows = [];
  for (let i = 0; i <= rings; i++) rows.push({ k: 'snow', g: i / rings });
  rows.push({ k: 'ledge' }, { k: 'edge' }, { k: 'face' }, { k: 'water' }, { k: 'under' });
  for (const row of rows) for (let j = 0; j < segs; j++) {
    const a = j / segs * TAU, ro = out(a), st = snowTo(a), ca = Math.cos(a), sa = Math.sin(a), rh = rimAt(a), over = st > 0.96;
    let f, y, side, nx = 0, ny = 1, nz = 0;
    if (row.k === 'snow') { f = st * row.g; const x = ca * ro * f, z = sa * ro * f; y = top(row.g, a, x, z); side = 0; nx = NaN; }
    // (where the snow comes to the edge it hangs a little over it; where it stops short, a ledge of ice shows: a break)
    // (the ledge's top faces up and the edge faces out: no half-turned normal between them for the pale ledge colour to
    // spread down the side as a stripe)
    else if (row.k === 'ledge') { f = over ? 1.0 : 0.985; y = rh + (over ? 0.004 : 0.002); side = over ? 0 : 0.6; if (over) nx = NaN; }
    // (where the snow comes to the edge it rounds over a little and its lip faces out, in shade; then the dark ice below)
    else if (row.k === 'edge') { f = over ? 1.006 : 1.0; y = over ? rh - 0.001 : rh; side = over ? 0.2 : 1; nx = ca; ny = 0; nz = sa; }
    else { f = row.k === 'under' ? 0.99 : 1.0; y = row.k === 'face' ? rh * 0.55 : row.k === 'water' ? 0 : -under; side = 1; nx = ca; ny = 0; nz = sa; }
    const r = ro * f, x = ca * r, z = sa * r;
    P.push(x, y, z); S.push(side); Lc.push(x, z); N.push(nx, ny, nz);
  }
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < segs; j++) {
    const a = i * segs + j, b = i * segs + (j + 1) % segs, c = (i + 1) * segs + j, d = (i + 1) * segs + (j + 1) % segs;
    // (wound so it faces up, and out on the sides; the middle ring is all one point: a fan)
    if (i === 0) { I.push(a, d, c); continue; }
    I.push(a, b, d, a, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('aSide', new THREE.Float32BufferAttribute(S, 1));
  g.setAttribute('aL', new THREE.Float32BufferAttribute(Lc, 2));
  g.setIndex(I); g.computeVertexNormals();
  // (the sides face straight out, so the edge is cut sharp, not rounded over: shading, not shape, was the float's)
  const n = g.attributes.normal; for (let i = 0; i < n.count; i++) if (!Number.isNaN(N[i * 3])) n.setXYZ(i, N[i * 3], N[i * 3 + 1], N[i * 3 + 2]);
  g.userData.outline = out;
  return g;
}

// The paint. light: the way to the light (world, normalised). The snow's strokes are his (tSnow, from snowSheet).
export function floeMaterial({ tSnow, light, expose = 0.82, near = h => h } = {}) {
  const C = h => new THREE.Color(near(h));
  const u = {
    tSnow: { value: tSnow }, uLight: { value: light.clone() }, uExpose: { value: expose }, uGone: { value: 0 }, uDim: { value: 1 }, uWarm: { value: 0 }, uIce: { value: 1 },
    cLit: { value: C(HUE.lit) }, cShade: { value: C(HUE.shade) }, cIce: { value: C(HUE.ice) }, cIceDeep: { value: C(HUE.iceDeep) },
  };
  // (drawn in the transparent pass, after the gallery's lamp pools: they are additive and lifted a little off the floor,
  // and drawn after an opaque floe they lit its foot as a pale band all round. Opaque in effect: alpha 1, depth written.)
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, depthWrite: true });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aSide; attribute vec2 aL; varying float vSide; varying vec2 vL; varying vec3 vWN; varying float vY;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vSide = aSide; vL = aL; vY = position.y; vWN = normalize(mat3(modelMatrix) * normal);');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tSnow; uniform vec3 uLight, cLit, cShade, cIce, cIceDeep; uniform float uExpose, uGone, uDim, uWarm, uIce;
varying float vSide; varying vec2 vL; varying vec3 vWN; varying float vY;`)
      .replace('#include <map_fragment>', `{
  if (uGone > 0.0) { vec2 gq = floor(gl_FragCoord.xy / 2.0); if (fract(sin(dot(gq, vec2(12.9898, 78.233))) * 43758.5453) < uGone * 1.02) discard; }
  vec3 n = normalize(vWN) * (gl_FrontFacing ? 1.0 : -1.0);
  vec4 s = texture2D(tSnow, vL / 0.62 + 0.37);
  float lam = dot(n, uLight);
  // (his strokes break the edge between light and shade, as on the banks)
  float k = smoothstep(0.02, 0.82, lam + (s.a - 0.62) * 0.42);
  vec3 snow = s.rgb * mix(cShade, cLit, k);
  // (a few of his lavender shade strokes laid across it, and colder where it dips)
  float lav = smoothstep(0.5, 0.85, sin(dot(vL, vec2(21.0, 8.0)) + s.a * 3.4 + 1.3)) * smoothstep(0.45, 0.8, s.a);
  snow = mix(snow, snow * cShade * 0.93, 0.55 * lav);
  snow = mix(snow, snow * cShade, 0.3 * smoothstep(0.03, 0.022, vY) * step(vSide, 0.5));
  // (where the snow hangs over the edge its underside is in deep shade, not a pale line round the floe)
  snow *= mix(0.5, 1.0, smoothstep(-0.1, 0.55, n.y));
  // the ice: its sides dark and grey, near the deep colour, the same in light and shade (no pale band); paler only on a
  // ledge where the snow has broken off (side 0.6 to 0.7, facing up)
  vec3 face = cIceDeep * (0.95 + 0.25 * s.r) * mix(0.85, 1.0, k) * mix(0.8, 1.0, smoothstep(0.0, 0.02, vY));
  vec3 ledge = mix(cIceDeep, cIce, 0.75) * (0.8 + 0.25 * s.r) * mix(0.8, 1.0, k);
  vec3 ice = mix(face, ledge, smoothstep(0.4, 0.85, n.y) * (1.0 - smoothstep(0.75, 0.95, vSide)));
  vec3 c = mix(snow, ice, smoothstep(0.1, 0.4, vSide) * uIce);
  // (below the waterline, seen through the water: dark as the deep water, never a pale band at its foot)
  c = mix(c, cIceDeep * 0.45, smoothstep(0.0005, -0.002, vY));
  // a lamp on it: warm, and a little brighter (src/escape/icefloe.js)
  c *= uDim; c = mix(c, c * vec3(1.18, 1.06, 0.9), uWarm);
  diffuseColor = vec4(c * uExpose, 1.0);
}`);
  };
  m.customProgramCacheKey = () => 'twachtman-floe';
  return m;
}
