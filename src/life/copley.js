// Copley's satin ribbon, for Mrs. Daniel Hubbard (Mary Greene) (src/life/59787-mrs-daniel-hubbard.js) and for the
// ribbon that gets out of it (src/escape/ribbon.js): one ribbon, a strip of cloth laid along a line, and the bow it ties.
//
//   bow(k)                 the bow as a line, in its own metres (x to its right, y up, z towards you, the knot at 0):
//                          { P, W, G, n, len }: points, the way across the ribbon at each, how gathered it is there (1:
//                          its full width), evenly along it; k 0 as it is first laid, 1 pulled tight
//   bowShade(x, y, z, back) how much of his light reaches that point of the bow, seen from in front of it (or behind)
//   ribbon(ns, col, key)   the ribbon itself: { mesh, u (uniforms), P, W, G, AO (fill these: ns points, head first; AO two
//                          to a point, seen from in front of the bow and from behind it; u.uFront the way the bow faces), write(ds, hw)
//
// The ribbon is a strip four points across, laid every frame from ns points along its middle (the processor fills them;
// write() turns them into the strip, a little cupped across, with its normals smoothed along it). It is painted as he
// painted the ribbons at her breast, her sleeves and her waist: no colour of its own but his warm pearl in the light,
// a grey half tone, and a deep warm dark where it turns away, laid in planes with crisp but soft edges, a satin sheen
// along the run of the weave where it bends to his light (from the upper left, in front), long touches along it, and the
// cut ends frayed as his two hanging ends are. It takes no light from the room: his light is in the paint.
import * as THREE from 'three';

export const HW = 0.043, CUP = 0.1;      // the ribbon's half width (metres; a toy's size, as the rest of the shows), and how much it cups across

const BOW = [      // the bow as a line: [x, y, z, the way across (x, y, z), gather], from the end laid last (the left tail's tip) round to the other: the left tail up into the knot, the left loop out in front and back behind, across behind the knot, the right loop out behind and back in front, round over the knot (the band on its front) and down the right tail
  [-0.040, -0.259, 0.018, 1, 0, 0.15, 0.94],
  [-0.042, -0.174, 0.030, 1, 0, 0.05, 0.92],
  [-0.030, -0.093, 0.034, 1, 0, 0, 0.84],
  [-0.016, -0.034, 0.029, 1, 0, 0, 0.64],
  [-0.016, -0.004, 0.028, 0.5, 0.5, 0, 0.52],
  [-0.044, 0.012, 0.038, 0, 1, 0, 0.55],
  [-0.096, 0.026, 0.046, 0, 1, 0, 0.86],
  [-0.142, 0.036, 0.036, 0, 1, 0, 0.99],
  [-0.166, 0.040, 0.000, 0, 1, 0, 1],
  [-0.142, 0.036, -0.035, 0, 1, 0, 0.99],
  [-0.090, 0.022, -0.040, 0, 1, 0, 0.84],
  [-0.036, 0.008, -0.030, 0, 1, 0, 0.55],
  [0.000, 0.000, -0.024, 0, 1, 0, 0.46],
  [0.036, 0.008, -0.030, 0, 1, 0, 0.55],
  [0.090, 0.024, -0.040, 0, 1, 0, 0.84],
  [0.142, 0.038, -0.035, 0, 1, 0, 0.99],
  [0.166, 0.042, 0.000, 0, 1, 0, 1],
  [0.142, 0.037, 0.036, 0, 1, 0, 0.99],
  [0.096, 0.027, 0.046, 0, 1, 0, 0.86],
  [0.044, 0.012, 0.040, 0, 1, 0, 0.55],
  [0.016, 0.026, -0.030, 0.5, 0.5, 0, 0.5],
  [0.000, 0.050, 0.004, 1, 0, 0, 0.58],
  [0.000, 0.022, 0.054, 1, 0, 0, 0.62],
  [0.006, -0.030, 0.056, 1, 0, 0, 0.64],
  [0.020, -0.081, 0.050, 1, 0, -0.5, 0.82],
  [0.036, -0.140, 0.044, 1, 0, -1.1, 0.88],
  [0.052, -0.204, 0.040, 1, 0, -0.8, 0.92],
];
function tight([x, y, z, wx, wy, wz, g], k) {      // pulled tight: the loops a little shorter and fuller, lifted at their ends, the knot pinched, the tails longer
  const loop = wy > 0.75 ? 1 : 0, tail = y < -0.045 ? 1 : 0;
  if (loop) { const e = Math.abs(x) / 0.166; return [x * (1 - 0.1 * k), y + 0.014 * k * e * e, z * (1 + 0.45 * k * e), wx, wy, wz, g * (1 - 0.16 * k * (1 - e))]; }
  if (tail) return [x * (1 + 0.04 * k), y * (1 + 0.1 * k) - 0.01 * k, z, wx, wy, wz, g];
  return [x * (1 - 0.22 * k), y * (1 - 0.22 * k), z * (1 - 0.15 * k), wx, wy, wz, g * (1 - 0.14 * k)];
}

export function along(rows, n, dense = 40) {      // points along a line through rows [[x, y, z, wx, wy, wz, g]], evenly by length: n of them, with W (square to the line) and G; dense: samples a segment while measuring
  const pts = rows.map(r => new THREE.Vector3(r[0], r[1], r[2]));
  const c = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const m = (rows.length - 1) * dense, D = [], S = [0];
  const p = new THREE.Vector3(), q = new THREE.Vector3();
  for (let i = 0; i <= m; i++) { c.getPoint(i / m, p); D.push(p.clone()); if (i) S.push(S[i - 1] + p.distanceTo(D[i - 1])); }
  const len = S[m], P = new Float32Array(n * 3), W = new Float32Array(n * 3), G = new Float32Array(n), F = new Float32Array(n);
  const w = new THREE.Vector3(), t = new THREE.Vector3();
  const sm = x => x * x * (3 - 2 * x);
  let j = 0;
  for (let i = 0; i < n; i++) {
    const s = (len * i) / (n - 1);
    while (j < m - 1 && S[j + 1] < s) j++;
    const f = Math.min(1, Math.max(0, (s - S[j]) / Math.max(1e-9, S[j + 1] - S[j])));
    p.lerpVectors(D[j], D[j + 1], f);
    const u = ((j + f) / m) * (rows.length - 1), a = Math.min(rows.length - 2, Math.floor(u)), e = sm(u - a), A = rows[a], B = rows[a + 1];
    w.set(A[3] + (B[3] - A[3]) * e, A[4] + (B[4] - A[4]) * e, A[5] + (B[5] - A[5]) * e);
    t.subVectors(D[Math.min(m, j + 1)], D[Math.max(0, j)]).normalize();
    w.addScaledVector(t, -w.dot(t)).normalize();
    P[i * 3] = p.x; P[i * 3 + 1] = p.y; P[i * 3 + 2] = p.z; W[i * 3] = w.x; W[i * 3 + 1] = w.y; W[i * 3 + 2] = w.z;
    G[i] = A[6] + (B[6] - A[6]) * e; F[i] = u;
  }
  return { P, W, G, F, n, len };
}
export function bowRows(k = 0) { return BOW.map(r => tight(r, k)); }
export function bow(k, n) { return along(bowRows(k), n); }
export function bowShade(x, y, z, back = false) {      // how much of his light reaches a point of the bow (its own metres): the far half of each loop is in the near half's shade, the band's back and the gathered middle are deep, the right tail hangs in the left one's shade
  const ax = Math.abs(x), sm = (a, b, v) => { const q = Math.min(1, Math.max(0, (v - a) / (b - a))); return q * q * (3 - 2 * q); };
  if (back) z = -z;
  let a = 1;
  if (ax > 0.03 && y > -0.05) a *= (1 - 0.85 * sm(0.006, -0.03, z)) * (1 - 0.35 * (1 - sm(0.03, 0.1, ax)));
  else if (y > -0.06) a *= 1 - 0.45 * sm(0.03, -0.01, z);
  if ((back ? -x : x) > 0.006 && y < -0.05) a *= 0.7;
  return a;
}

const VS = /* glsl */`
attribute vec3 aT; attribute vec2 aUV, aAO;
varying vec3 vN, vT, vW; varying vec2 vUV, vAO;
void main() {
  vAO = aAO;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vT = normalize(mat3(modelMatrix) * aT); vUV = aUV;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FS = c => /* glsl */`
uniform vec3 uSun, uFront; uniform float uLen, uGone, uLift, uCrease, uView, uSoft;
varying vec3 vN, vT, vW; varying vec2 vUV, vAO;
float h1(float x) { return fract(sin(x * 91.3458) * 47453.5453); }
float n1(float x) { float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h1(i), h1(i + 1.0), f); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); float a = h1(i.x + i.y * 57.0), b = h1(i.x + 1.0 + i.y * 57.0), cc = h1(i.x + (i.y + 1.0) * 57.0), d = h1(i.x + 1.0 + (i.y + 1.0) * 57.0); return mix(mix(a, b, f.x), mix(cc, d, f.x), f.y); }
void main() {
  float e = min(vUV.x, uLen - vUV.x), th = floor((vUV.y + 1.0) * 26.0);      // the cut ends, frayed: threads of the weft standing out a little unevenly
  if (e < 0.004 + 0.011 * h1(th) * h1(th * 1.7 + 3.0)) discard;
  if (uGone > 0.0) { vec2 gq = floor(gl_FragCoord.xy / 2.0); if (fract(sin(dot(gq, vec2(12.9898, 78.233))) * 43758.5453) < uGone * 1.02) discard; }
  vec3 V = normalize(cameraPosition - vW), N = normalize(vN), T = normalize(vT);
  if (dot(N, V) < 0.0) N = -N;
  vec3 Wc = cross(N, T);
  float cr = n1(vUV.x * 6.1 + 3.1) - 0.5, fc = smoothstep(0.2, 0.65, abs(dot(N, V)));      // broad creases across it, as the satin breaks where it is tied and bent (gone where it is seen edge on, so it never bunches into pleats)
  vec3 Nf = normalize(N + T * 0.9 * cr * uCrease * fc + Wc * 0.18 * (n1(vUV.x * 3.1) - 0.5));
  vec3 Lv = normalize(-0.5 * vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]) + 0.66 * vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]) + 0.56 * vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]));      // (his light is in the paint: from the upper left as you see it, as in his picture)
  vec3 Ls = normalize(mix(uSun, Lv, uView));
  float ao = mix(vAO.y, vAO.x, smoothstep(-0.3, 0.3, dot(uFront, V)));      // (the far half of each loop in the near half's shade, whichever side you see it from)
  float tch = n2(vec2(vUV.x * 1.1, vUV.y * 2.6 + 2.0)), tch2 = n2(vec2(vUV.x * 2.6 + 5.0, vUV.y * 4.2));      // his touches: long strokes laid along the run, each a little lighter or darker than the next
  float l = dot(Nf, Ls) - 1.6 * (1.0 - ao) + uLift + (tch - 0.5) * 0.06;
  l = mix(0.12 + 0.5 * abs(dot(normalize(vN), Ls)), l, smoothstep(0.02, 0.1, abs(dot(N, V))));      // (seen just edge on, the strip keeps its own light, without its face flipping from light to dark across it)
  vec3 col = mix(${c.deep}, ${c.dark}, smoothstep(-0.3 - uSoft, -0.18 + uSoft, l));      // his planes: deep, dark, half, light and pearl, edges crisp but not hard; a large share in his half tone and dark
  col = mix(col, ${c.half}, smoothstep(0.02 - uSoft, 0.14 + uSoft, l));
  col = mix(col, ${c.light}, smoothstep(0.42 - uSoft, 0.52 + uSoft, l));
  col = mix(col, ${c.pearl}, smoothstep(0.8 - uSoft, 0.88 + uSoft, l));      // (uSoft: the edges of his planes softened while it flies, so no plane's edge draws a shape on the moving cloth)
  vec3 H = normalize(Ls + V); float th2 = dot(T, H), sh = pow(max(0.0, 1.0 - th2 * th2), 48.0);      // satin: one narrow streak of sheen across the weave, on the half tone, where it bends to his light
  col = mix(col, ${c.sheen}, 0.6 * smoothstep(0.5, 0.9, sh) * smoothstep(-0.05, 0.15, l) * (1.0 - smoothstep(0.5, 0.75, l)));
  col *= 1.0 - 0.2 * smoothstep(0.84, 1.0, abs(vUV.y)) * smoothstep(0.0, 0.5, l);      // the selvedge, a thin darker line at each edge
  col *= 0.86 + 0.18 * tch + 0.1 * (tch2 - 0.5);      // and the touches, to be seen from a metre off
  gl_FragColor = vec4(col, 1.0);
}`;

export function ribbon(ns, col, key, { sun = new THREE.Vector3(-0.5, 0.66, 0.56) } = {}) {      // col(hex): a colour, the work's palette near it; the hexes are what must go in for the game's grade (src/finish.js) to bring out his on the screen
  const NA = 4, A = [-1, -1 / 3, 1 / 3, 1];
  const g = new THREE.BufferGeometry(), nv = ns * NA;
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), tan = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), ao = new Float32Array(nv * 2).fill(1);
  for (const [name, arr, k] of [['position', pos, 3], ['normal', nor, 3], ['aT', tan, 3], ['aAO', ao, 2]]) { const a = new THREE.BufferAttribute(arr, k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); }
  g.setAttribute('aUV', new THREE.BufferAttribute(uv, 2));
  const idx = [];
  for (let i = 0; i < ns - 1; i++) for (let j = 0; j < NA - 1; j++) { const a = i * NA + j, b = a + NA; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  g.setIndex(idx);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
  const C = h => { const c = col(h); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
  const pal = { deep: C('#2c2627'), dark: C('#413b3e'), half: C('#65625f'), light: C('#979581'), pearl: C('#aaa58c'), sheen: C('#cdc7ab') };      // (on the screen, measured through src/finish.js: #1c171b, #3b3238, #7a756f, #c0bca5, #d0cbb4, #e2dfd0: his ribbons, the darks a little lilac)
  const u = { uSun: { value: sun.clone().normalize() }, uLen: { value: 1 }, uGone: { value: 0 }, uLift: { value: 0 }, uCrease: { value: 0.65 }, uSoft: { value: 0 }, uView: { value: 0.6 }, uFront: { value: new THREE.Vector3(0, 0, 1) } };
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS(pal), side: THREE.DoubleSide });
  m.customProgramCacheKey = () => 'copley-ribbon-' + key;
  m.userData.u = u;
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 6; mesh.name = 'copley-ribbon';
  const P = new Float32Array(ns * 3), W = new Float32Array(ns * 3), G = new Float32Array(ns).fill(1), AO = new Float32Array(ns * 2).fill(1);
  const T = new THREE.Vector3(), Wv = new THREE.Vector3(), Nv = new THREE.Vector3(), n = new THREE.Vector3();
  const R = { mesh, u, P, W, G, AO, ns,
    write(ds, hw = HW, cup = CUP) {      // the strip, from P, W, G and AO (cup: how much it cups across); ds: metres between the points (for the length along it)
      u.uLen.value = ds * (ns - 1);
      for (let i = 0; i < ns; i++) {
        const a = Math.max(0, i - 1) * 3, b = Math.min(ns - 1, i + 1) * 3, o = i * 3;
        T.set(P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]); const tl = T.length(); if (tl > 1e-9) T.multiplyScalar(1 / tl); else T.set(0, 0, 1);
        Wv.set(W[o], W[o + 1], W[o + 2]); Wv.addScaledVector(T, -Wv.dot(T)); const wl = Wv.length(); if (wl > 1e-6) Wv.multiplyScalar(1 / wl); else Wv.set(1, 0, 0);
        Nv.crossVectors(T, Wv);
        const w = hw * G[i];
        for (let j = 0; j < NA; j++) {
          const v = (i * NA + j) * 3, q = A[j], c = cup * (1 - q * q) * w;
          pos[v] = P[o] + Wv.x * q * w + Nv.x * c; pos[v + 1] = P[o + 1] + Wv.y * q * w + Nv.y * c; pos[v + 2] = P[o + 2] + Wv.z * q * w + Nv.z * c;
          n.copy(Nv).addScaledVector(Wv, 2 * cup * q).normalize();
          nor[v] = n.x; nor[v + 1] = n.y; nor[v + 2] = n.z; tan[v] = T.x; tan[v + 1] = T.y; tan[v + 2] = T.z; ao[(i * NA + j) * 2] = AO[i * 2]; ao[(i * NA + j) * 2 + 1] = AO[i * 2 + 1];
          if (!R.uvDone) { uv[(i * NA + j) * 2] = ds * i; uv[(i * NA + j) * 2 + 1] = q; }
        }
      }
      if (!R.uvDone || R.uvDs !== ds) { if (R.uvDone) for (let i = 0; i < ns; i++) for (let j = 0; j < NA; j++) uv[(i * NA + j) * 2] = ds * i; R.uvDone = true; R.uvDs = ds; g.attributes.aUV.needsUpdate = true; }
      g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.attributes.aT.needsUpdate = true; g.attributes.aAO.needsUpdate = true;
    },
  };
  return R;
}
