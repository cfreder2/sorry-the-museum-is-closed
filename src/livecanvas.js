// A canvas that paints itself, and then lives. The visitors paint by thinking (src/specimens.js): a blank canvas fills
// stroke by stroke (big strokes blocking the picture in, then the small ones), a lavender sheen on the paint still wet,
// and once it is done the picture lives a little: its brushwork breathes, its highlights shimmer, and what the painter
// marked to move does (stars twinkle, branches and banners sway, figures bob). Slow and small, nothing that flashes.
//
// It is a picture of its own, made by them: never laid over one of the museum's works.
//
//   const c = livingCanvas();                 // { mesh (1 x 1, scale it to the picture), mat, set(tex, mask), reveal, life }
//   c.set(texture, maskTexture?)              // the picture (and what in it moves: R sway, G twinkle, B bob)
//   each frame: c.mat.uniforms.uT.value = t; uReveal (0..1, how much is painted), uLife (0..1), uWet (the sheen)
//   paintMoonAndToy(G)  -> { tex, mask, aspect }  the Moon, the Earth over it, and the toy as it is tonight
//   paintHome()         -> { tex, mask, aspect }  a family of them holding hands outside a museum, at home
//
// (Unlit, and in the linear colour the composer expects: the textures are sRGB and decoded as they are read.)

import * as THREE from 'three';

const TAU = Math.PI * 2;

// ---------------------------------------------------------------- the order the strokes come in
// A grey for every pixel: when the stroke over it is laid down (0 first, 1 last). Big strokes first, covering it all,
// working down from the top; then smaller ones anywhere, in no order. Later strokes cover earlier ones, as paint does.
let _order = null;
export function strokeOrder() {
  if (_order) return _order;
  const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d');
  let seed = 11; const r = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  g.fillStyle = '#000'; g.fillRect(0, 0, N, N); g.lineCap = 'round';
  const stroke = (x, y, len, wid, ang, v) => {
    const c = Math.round(Math.max(0, Math.min(1, v)) * 255); g.strokeStyle = `rgb(${c},${c},${c})`; g.lineWidth = wid;
    const dx = Math.cos(ang) * len / 2, dy = Math.sin(ang) * len / 2, bend = (r() - 0.5) * len * 0.4;
    g.beginPath(); g.moveTo(x - dx, y - dy); g.quadraticCurveTo(x - dy * bend / len, y + dx * bend / len, x + dx, y + dy); g.stroke();
  };
  // the blocking in: a stroke over every cell, row by row from the top, each row a little later
  const cells = [];
  for (let y = 0; y < N + 24; y += 22) for (let x = -10; x < N + 20; x += 30) cells.push({ x: x + r() * 18, y: y + r() * 10, v: 0.03 + (y / N) * 0.42 + r() * 0.08 });
  cells.sort((a, b) => a.v - b.v);
  for (const c of cells) stroke(c.x, c.y, 50 + r() * 40, 26 + r() * 16, (r() - 0.5) * 0.8, c.v);
  // the detail: smaller strokes anywhere, later and later
  const det = Array.from({ length: 420 }, () => ({ x: r() * N, y: r() * N, v: 0.5 + r() * 0.46 })).sort((a, b) => a.v - b.v);
  for (const d of det) stroke(d.x, d.y, 14 + r() * 26, 5 + r() * 9, (r() - 0.5) * 1.6 + (r() < 0.3 ? Math.PI / 2 : 0), d.v);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return (_order = t);
}
let _black = null;
const black = () => _black || (_black = (() => { const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); t.needsUpdate = true; return t; })());

// ---------------------------------------------------------------- the material
export function livingMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uMap: { value: null }, uMask: { value: black() }, uOrder: { value: strokeOrder() }, uReveal: { value: 0 }, uT: { value: 0 }, uLife: { value: 0 }, uWet: { value: 1 }, uHas: { value: 0 } },
    vertexShader: /* glsl */`varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`
      uniform sampler2D uMap; uniform sampler2D uMask; uniform sampler2D uOrder; uniform float uReveal; uniform float uT; uniform float uLife; uniform float uWet; uniform float uHas;
      varying vec2 vUv;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main() {
        vec2 uv = vUv;
        vec4 M = texture2D(uMask, uv);
        float L = uLife;
        // the brushwork breathing
        uv += L * 0.0016 * vec2(sin(uv.y * 23.0 + uT * 0.9) + sin(uv.x * 11.0 - uT * 0.6), cos(uv.x * 19.0 + uT * 0.8) + cos(uv.y * 13.0 + uT * 0.5));
        // what the painter meant to move: sway (R), bob (B)
        uv.x += L * M.r * 0.007 * sin(uT * 1.3 + vUv.y * 9.0 + vUv.x * 3.0);
        uv.y += L * M.b * 0.006 * sin(uT * 2.1 + floor(vUv.x * 7.0) * 1.9);
        vec3 col = texture2D(uMap, clamp(uv, 0.001, 0.999)).rgb;
        // twinkle (G), and the bright parts shimmering
        float h = hash(floor(vUv * 90.0));
        col *= 1.0 + L * M.g * 0.9 * max(0.0, sin(uT * (1.5 + h * 2.0) + h * 6.283));
        float lum = dot(col, vec3(0.3, 0.59, 0.11));
        col *= 1.0 + L * 0.09 * smoothstep(0.35, 0.8, lum) * sin(uT * 1.2 + vUv.x * 14.0 - vUv.y * 9.0);
        // a slow wash of light across it now and then
        float band = vUv.x + vUv.y * 0.45 - (fract(uT * 0.045) * 3.0 - 0.8);
        col *= 1.0 + 0.07 * L * exp(-band * band * 14.0);
        // the blank canvas under it, and the strokes coming in
        vec3 linen = vec3(0.58, 0.55, 0.49) * (0.93 + 0.07 * sin(vUv.x * 420.0) * sin(vUv.y * 420.0));
        float o = texture2D(uOrder, vUv).r;
        float a = uHas * smoothstep(o - 0.012, o + 0.012, uReveal * 1.03);
        float wet = uHas * uWet * exp(-pow((uReveal * 1.03 - o) * 26.0, 2.0)) * step(o, uReveal * 1.03);
        col = mix(linen, col * 1.12, a) + vec3(0.55, 0.42, 0.95) * wet * 0.35;
        // the edge of the stretched canvas, a touch darker
        vec2 e = min(vUv, 1.0 - vUv); col *= 0.88 + 0.12 * smoothstep(0.0, 0.03, min(e.x, e.y));
        gl_FragColor = vec4(col, 1.0);
      }`,
    fog: false,
  });
}

/** A canvas on its stretcher: the painted face (1 x 1, front +z), and the wooden edge behind. Scale `mesh` to the picture. */
export function livingCanvas() {
  const mat = livingMaterial(), g = new THREE.Group();
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); face.position.z = 0.016; g.add(face);
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.992, 0.992, 0.024), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.34, 0.25, 0.16) })); g.add(edge);
  return {
    mesh: g, mat, face,
    set(tex, mask) { mat.uniforms.uMap.value = tex; mat.uniforms.uMask.value = mask || black(); mat.uniforms.uHas.value = tex ? 1 : 0; },
    size(w, h) { g.scale.set(w, h, 1); },
    tick(t, reveal, life, wet = 1) { const u = mat.uniforms; u.uT.value = t; u.uReveal.value = reveal; u.uLife.value = life; u.uWet.value = wet; },
    mats: [mat, edge.material],
  };
}

// ---------------------------------------------------------------- painting helpers
const canvas2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const tex = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const maskTex = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace; return t; };
function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
// Dabs of colour over an area, so a flat fill reads as painted.
function dabs(g, x0, y0, w, h, cols, n, r, size = [6, 16], alpha = 0.35) {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = alpha * (0.5 + r() * 0.5); g.strokeStyle = cols[(r() * cols.length) | 0]; g.lineWidth = size[0] + r() * (size[1] - size[0]); g.lineCap = 'round';
    const x = x0 + r() * w, y = y0 + r() * h, a = (r() - 0.5) * 0.9, l = 6 + r() * 16;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  g.globalAlpha = 1;
}
// The toy as it is tonight, from the side: its own meshes flattened onto the canvas far side first, each triangle in its
// own colour, a little lighter where it faces up and towards us. Its nose to the right. Into a 200-pixel square.
export function drawToy(g, G) {
  const V = G && G.vehicle, grp = V && V.group;
  if (!grp) { g.fillStyle = '#c8261c'; g.fillRect(30, 110, 140, 40); g.fillStyle = '#111'; g.beginPath(); g.arc(60, 152, 16, 0, TAU); g.arc(140, 152, 16, 0, TAU); g.fill(); return; }
  grp.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(grp.matrixWorld).invert(), M = new THREE.Matrix4(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), tris = [];
  grp.traverse(o => {
    if (!o.isMesh || !o.visible || !o.geometry || !o.geometry.attributes.position || o.isInstancedMesh || o.userData.notToy) return;
    const mat = Array.isArray(o.material) ? o.material[0] : o.material; if (!mat || (mat.transparent && mat.opacity < 0.4)) return;
    M.multiplyMatrices(inv, o.matrixWorld); const P = o.geometry.attributes.position, I = o.geometry.index, C = mat.vertexColors && o.geometry.attributes.color, base = mat.color || new THREE.Color(0.8, 0.2, 0.2);
    const n3 = (I ? I.count : P.count) / 3, stepT = Math.max(1, Math.floor(n3 / 6000));
    for (let t = 0; t < n3; t += stepT) {
      const ia = I ? I.getX(t * 3) : t * 3, ib = I ? I.getX(t * 3 + 1) : t * 3 + 1, ic = I ? I.getX(t * 3 + 2) : t * 3 + 2;
      a.fromBufferAttribute(P, ia).applyMatrix4(M); b.fromBufferAttribute(P, ib).applyMatrix4(M); c.fromBufferAttribute(P, ic).applyMatrix4(M);
      n.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a)).normalize();
      const col = C ? new THREE.Color(C.getX(ia), C.getY(ia), C.getZ(ia)).multiply(base) : base.clone();
      tris.push({ p: [a.z, a.y, b.z, b.y, c.z, c.y], x: (a.x + b.x + c.x) / 3, col, f: 0.62 + 0.3 * Math.max(0, n.y) + 0.22 * Math.max(0, -n.x) });
    }
  });
  if (!tris.length) return;
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const T2 of tris) for (let q = 0; q < 6; q += 2) { u0 = Math.min(u0, T2.p[q]); u1 = Math.max(u1, T2.p[q]); v0 = Math.min(v0, T2.p[q + 1]); v1 = Math.max(v1, T2.p[q + 1]); }
  const sc = Math.min(190 / (u1 - u0), 150 / (v1 - v0)), ox = 100 - (u0 + u1) / 2 * sc, oy = 100 + (v1 - v0) * sc / 2;
  tris.sort((p2, q2) => q2.x - p2.x);
  for (const T2 of tris) { g.fillStyle = T2.col.clone().multiplyScalar(Math.min(1.25, T2.f)).getStyle(); g.strokeStyle = g.fillStyle; g.lineWidth = 0.6; g.beginPath(); g.moveTo(ox + T2.p[0] * sc, oy - (T2.p[1] - v0) * sc); g.lineTo(ox + T2.p[2] * sc, oy - (T2.p[3] - v0) * sc); g.lineTo(ox + T2.p[4] * sc, oy - (T2.p[5] - v0) * sc); g.closePath(); g.fill(); g.stroke(); }
}

// ---------------------------------------------------------------- the elder's picture: the Moon, and your toy on it
export function paintMoonAndToy(G) {
  const W = 512, H = 384, [cv, g] = canvas2(W, H), [mv, m] = canvas2(W, H), r = rng(29);
  m.fillStyle = '#000'; m.fillRect(0, 0, W, H);
  // the black sky, a little blue in it, and stars (they twinkle)
  const sky = g.createLinearGradient(0, 0, 0, H * 0.62); sky.addColorStop(0, '#05060f'); sky.addColorStop(1, '#141a33'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  dabs(g, 0, 0, W, H * 0.6, ['#0b0f22', '#1a2140', '#0a0c18'], 260, r, [8, 22], 0.5);
  for (let i = 0; i < 120; i++) { const x = r() * W, y = r() * H * 0.58, s = r() < 0.12 ? 2.6 : 1.3; g.fillStyle = r() < 0.2 ? '#cfe0ff' : '#fff8e8'; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); m.fillStyle = 'rgb(0,255,0)'; m.beginPath(); m.arc(x, y, s + 1.5, 0, TAU); m.fill(); }
  // the Earth, high on the right: blue, its lands, its clouds, the night side dark
  const ex = 392, ey = 92, er = 52;
  { const at = g.createRadialGradient(ex, ey, er * 0.9, ex, ey, er * 1.35); at.addColorStop(0, 'rgba(120,170,255,0.45)'); at.addColorStop(1, 'rgba(120,170,255,0)'); g.fillStyle = at; g.beginPath(); g.arc(ex, ey, er * 1.35, 0, TAU); g.fill(); }
  g.save(); g.beginPath(); g.arc(ex, ey, er, 0, TAU); g.clip();
  g.fillStyle = '#2a63b8'; g.fillRect(ex - er, ey - er, er * 2, er * 2);
  dabs(g, ex - er, ey - er, er * 2, er * 2, ['#3f7fd0', '#1f4f9a'], 50, r, [5, 12], 0.5);
  g.fillStyle = '#4f8a3a'; for (const [x, y, rx, ry, a] of [[-14, -10, 20, 14, 0.4], [10, 12, 14, 20, -0.3], [22, -20, 10, 8, 0.2], [-24, 18, 9, 6, 0]]) { g.beginPath(); g.ellipse(ex + x, ey + y, rx, ry, a, 0, TAU); g.fill(); }
  dabs(g, ex - 30, ey - 28, 60, 60, ['#8a7a42', '#3d7030'], 30, r, [3, 7], 0.5);
  g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { g.lineWidth = 3 + r() * 4; g.beginPath(); const y = ey - er + 10 + r() * er * 1.8, x = ex - er + r() * er; g.moveTo(x, y); g.quadraticCurveTo(x + 18, y - 6, x + 34 + r() * 20, y + (r() - 0.5) * 8); g.stroke(); }
  const night = g.createLinearGradient(ex - er, 0, ex + er, 0); night.addColorStop(0, 'rgba(3,5,14,0.82)'); night.addColorStop(0.42, 'rgba(3,5,14,0.25)'); night.addColorStop(0.6, 'rgba(3,5,14,0)'); g.fillStyle = night; g.fillRect(ex - er, ey - er, er * 2, er * 2);
  g.restore();
  m.fillStyle = 'rgb(0,90,0)'; m.beginPath(); m.arc(ex, ey, er * 1.3, 0, TAU); m.fill();        // (a faint shimmer on its air)
  // the Moon's ground: grey, rolling, pocked with craters, lit from the left
  const hy = x => H * 0.6 + Math.sin(x * 0.012) * 10 + Math.sin(x * 0.031 + 1) * 5;
  g.fillStyle = '#8d8a85'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, hy(x)); g.lineTo(W, H); g.fill();
  dabs(g, 0, H * 0.6, W, H * 0.4, ['#a09d97', '#76736e', '#b5b1aa', '#68655f'], 520, r, [5, 14], 0.45);
  for (let i = 0; i < 14; i++) { const x = r() * W, y = H * 0.66 + r() * H * 0.3, rx = 12 + r() * 30, ry = rx * (0.22 + (y / H - 0.6) * 0.4); g.fillStyle = 'rgba(70,68,64,0.55)'; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(200,196,188,0.5)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y + 1, rx, ry, 0, 0.1, Math.PI - 0.1); g.stroke(); }
  // the toy's tracks, curving in from the back, and the dust it kicks up (that drifts)
  g.strokeStyle = 'rgba(60,58,54,0.7)'; g.lineWidth = 3; for (const o of [-9, 9]) { g.beginPath(); g.moveTo(40, hy(40) + 8 + o * 0.4); g.bezierCurveTo(120, H * 0.7 + o, 170, H * 0.86 + o, 210, H * 0.88 + o); g.stroke(); }
  for (let i = 0; i < 26; i++) { const x = 150 + r() * 70, y = H * 0.8 + r() * 30, s = 4 + r() * 9; g.fillStyle = `rgba(205,200,190,${0.18 + r() * 0.25})`; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); m.fillStyle = 'rgb(255,0,0)'; m.beginPath(); m.arc(x, y, s + 3, 0, TAU); m.fill(); }
  // the toy, as it is tonight (from its own meshes), big in the front, its shadow under it
  { const [tc, tg] = canvas2(200, 200); drawToy(tg, G); const tw = 250, tx = 214, ty = H * 0.56;
    g.fillStyle = 'rgba(10,10,12,0.55)'; g.beginPath(); g.ellipse(tx + tw / 2, ty + tw * 0.62, tw * 0.42, 14, 0, 0, TAU); g.fill();
    g.drawImage(tc, tx, ty - tw * 0.15, tw, tw);
    m.fillStyle = 'rgb(0,0,140)'; m.fillRect(tx + 10, ty, tw - 20, tw * 0.6); }
  // a few strokes of light over the lot, and the painter's mark, small, bottom left (a crest of three)
  dabs(g, 0, 0, W, H, ['rgba(180,170,255,0.5)'], 40, r, [2, 4], 0.25);
  g.fillStyle = '#b7a6ff'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(24 + i * 7, H - 20 - i * 3, 3, 8 - i, 0.4, 0, TAU); g.fill(); }
  return { tex: tex(cv), mask: maskTex(mv), aspect: W / H, cv };
}

// ---------------------------------------------------------------- the young one's picture: home
// A family of them, holding hands, outside a museum of their own under a violet sky: a ringed world rising, two small
// moons, a dome of glowing glass between towers with banners. Two of the mice at their feet. The stars twinkle, the
// banners and the glowing plants sway, the family swings their hands.
export function paintHome() {
  const W = 512, H = 384, [cv, g] = canvas2(W, H), [mv, m] = canvas2(W, H), r = rng(47);
  m.fillStyle = '#000'; m.fillRect(0, 0, W, H);
  const sky = g.createLinearGradient(0, 0, 0, H * 0.72); sky.addColorStop(0, '#1b0d3a'); sky.addColorStop(0.55, '#4a2a78'); sky.addColorStop(1, '#2f7f8c'); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  dabs(g, 0, 0, W, H * 0.7, ['#2a1650', '#5b3790', '#3a6f88'], 280, r, [10, 24], 0.4);
  for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H * 0.42, s = r() < 0.15 ? 2.4 : 1.2; g.fillStyle = '#fff6ff'; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); m.fillStyle = 'rgb(0,255,0)'; m.beginPath(); m.arc(x, y, s + 1.5, 0, TAU); m.fill(); }
  // the ringed world, low on the left, and two little moons
  { const px = 92, py = 120, pr = 58; const pg = g.createRadialGradient(px - 18, py - 20, 6, px, py, pr); pg.addColorStop(0, '#f3c98a'); pg.addColorStop(0.7, '#c87a5a'); pg.addColorStop(1, '#6a3a4a'); g.fillStyle = pg; g.beginPath(); g.arc(px, py, pr, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(160,90,80,0.5)'; g.lineWidth = 5; for (const k of [-0.4, 0, 0.35]) { g.beginPath(); g.ellipse(px, py + k * pr, pr * Math.sqrt(1 - k * k), 3, 0, 0, TAU); g.stroke(); }
    g.strokeStyle = 'rgba(240,220,190,0.75)'; g.lineWidth = 4; g.beginPath(); g.ellipse(px, py, pr * 1.7, pr * 0.34, -0.25, 0, TAU); g.stroke(); g.lineWidth = 2; g.beginPath(); g.ellipse(px, py, pr * 1.9, pr * 0.4, -0.25, 0, TAU); g.stroke(); }
  for (const [x, y, s, c] of [[300, 54, 13, '#e8f4ff'], [350, 92, 8, '#ffd8f0']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill(); }
  // the museum: a glowing dome of glass between two towers, steps up to its doors, banners hung from the towers
  const mx = 300, gy = H * 0.66;
  g.fillStyle = '#d9d0f0'; g.fillRect(mx - 120, gy - 70, 240, 70);                        // the hall
  dabs(g, mx - 120, gy - 70, 240, 70, ['#c8bde6', '#eee6ff', '#b0a4d8'], 90, r, [4, 9], 0.5);
  for (let i = 0; i < 7; i++) { g.fillStyle = '#f6f0ff'; g.fillRect(mx - 106 + i * 34, gy - 66, 10, 62); }             // columns
  { const dg = g.createRadialGradient(mx, gy - 74, 10, mx, gy - 74, 78); dg.addColorStop(0, '#fff6c8'); dg.addColorStop(0.6, '#9be8d0'); dg.addColorStop(1, '#4fa5b8'); g.fillStyle = dg; g.beginPath(); g.ellipse(mx, gy - 70, 76, 64, 0, Math.PI, TAU); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 2; for (let i = -3; i <= 3; i++) { g.beginPath(); g.ellipse(mx, gy - 70, Math.abs(i) * 22 + 1, 64, 0, Math.PI, TAU); g.stroke(); } }
  for (const s of [-1, 1]) {
    const tx = mx + s * 148; g.fillStyle = '#cfc4ec'; g.fillRect(tx - 14, gy - 150, 28, 150); g.fillStyle = '#9be8d0'; g.beginPath(); g.arc(tx, gy - 150, 15, Math.PI, TAU); g.fill();
    g.fillStyle = s < 0 ? '#e0566e' : '#f0b640'; g.beginPath(); g.moveTo(tx - 10, gy - 128); g.lineTo(tx + 10, gy - 128); g.lineTo(tx + 10, gy - 72); g.lineTo(tx, gy - 80); g.lineTo(tx - 10, gy - 72); g.fill();
    m.fillStyle = 'rgb(255,0,0)'; m.fillRect(tx - 12, gy - 130, 24, 62);
  }
  g.fillStyle = '#fff2b0'; g.fillRect(mx - 16, gy - 40, 32, 40);                             // the open door, lit
  g.fillStyle = '#b8aedc'; for (let i = 0; i < 3; i++) g.fillRect(mx - 60 - i * 12, gy + i * 5, 120 + i * 24, 5);
  // the ground: a soft path, lavender grass, glowing plants that sway
  g.fillStyle = '#3f6e6a'; g.fillRect(0, gy, W, H - gy); dabs(g, 0, gy, W, H - gy, ['#5d8f84', '#2f5752', '#7aa89a', '#6a5a9a'], 420, r, [5, 13], 0.5);
  g.fillStyle = '#c9bfa0'; g.beginPath(); g.moveTo(mx - 60, gy + 15); g.lineTo(mx + 60, gy + 15); g.lineTo(mx + 150, H); g.lineTo(mx - 150, H); g.fill();
  dabs(g, mx - 120, gy + 15, 240, H - gy, ['#d8cfb0', '#b3a986'], 90, r, [4, 9], 0.5);
  for (let i = 0; i < 16; i++) { const x = r() < 0.5 ? r() * 130 : W - r() * 90, y = gy + 10 + r() * (H - gy - 20), h = 14 + r() * 22; g.strokeStyle = '#7dffb0'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y - h / 2, x + 2, y - h); g.stroke(); g.fillStyle = r() < 0.5 ? '#b6ffd6' : '#ffd0f4'; g.beginPath(); g.arc(x + 2, y - h, 4, 0, TAU); g.fill(); m.fillStyle = 'rgb(255,120,0)'; m.fillRect(x - 6, y - h - 6, 16, h + 8); }
  // the family: two tall, two small, holding hands, seen from behind a little (they are looking at the museum) and
  // turned so we see their faces: big heads, almond eyes, the crest; a coat, a dress, a jumper, a little one in red
  const fam = [{ x: 150, h: 118, c: '#1d6a74', sk: '#9a8fc4' }, { x: 204, h: 92, c: '#b0284a', sk: '#a8b4d8' }, { x: 248, h: 74, c: '#e0a030', sk: '#b6c0e0' }, { x: 296, h: 112, c: '#5a2a82', sk: '#9a90c8' }];
  const fy = H - 24;
  // hands held: arms from each to the next
  g.strokeStyle = '#8f86bc'; g.lineWidth = 5; g.lineCap = 'round';
  for (let i = 0; i < fam.length - 1; i++) { const a = fam[i], b = fam[i + 1], ya = fy - a.h * 0.52, yb = fy - b.h * 0.52, mxh = (a.x + b.x) / 2, my = Math.max(ya, yb) + 10; g.beginPath(); g.moveTo(a.x + 12, ya); g.quadraticCurveTo(mxh, my + 8, b.x - 12, yb); g.stroke(); g.fillStyle = '#a89fd4'; g.beginPath(); g.arc(mxh, my + 3, 5, 0, TAU); g.fill(); }
  for (const f of fam) {
    const hr = f.h * 0.2, top = fy - f.h;
    g.fillStyle = f.c; g.beginPath(); g.moveTo(f.x - f.h * 0.16, fy - 8); g.lineTo(f.x - f.h * 0.1, top + hr * 2.1); g.lineTo(f.x + f.h * 0.1, top + hr * 2.1); g.lineTo(f.x + f.h * 0.16, fy - 8); g.fill();        // coat/dress
    g.fillStyle = '#2a2440'; g.fillRect(f.x - f.h * 0.08, fy - 9, f.h * 0.06, 9); g.fillRect(f.x + f.h * 0.02, fy - 9, f.h * 0.06, 9);       // feet
    g.fillStyle = f.sk; g.beginPath(); g.ellipse(f.x, top + hr, hr * 0.9, hr * 1.08, 0, 0, TAU); g.fill();                                  // head
    g.beginPath(); g.ellipse(f.x, top + hr * 1.65, hr * 0.45, hr * 0.45, 0, 0, TAU); g.fill();                                               // chin
    g.fillStyle = '#7a5cc0'; g.beginPath(); g.ellipse(f.x, top + hr * 0.02, hr * 0.12, hr * 0.42, 0, 0, TAU); g.fill();                       // crest
    g.fillStyle = '#0c0b16'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(f.x + sd * hr * 0.4, top + hr * 1.05, hr * 0.34, hr * 0.18, -sd * 0.4, 0, TAU); g.fill(); }
    g.fillStyle = '#ffffff'; for (const sd of [-1, 1]) { g.beginPath(); g.arc(f.x + sd * hr * 0.33, top + hr * 0.98, hr * 0.06, 0, TAU); g.fill(); }
    g.strokeStyle = '#3b2c50'; g.lineWidth = 1.5; g.beginPath(); g.arc(f.x, top + hr * 1.45, hr * 0.14, 0.2, Math.PI - 0.2); g.stroke();        // smiling
    g.fillStyle = 'rgba(200,180,255,0.9)'; g.beginPath(); g.arc(f.x, top + hr * 0.6, 2.4, 0, TAU); g.fill();                                    // the glow at the brow
    m.fillStyle = 'rgb(0,0,255)'; m.fillRect(f.x - f.h * 0.2, top - 4, f.h * 0.4, f.h - 4);
  }
  // their pets: two little glowing green mice at their feet
  for (const [x, s] of [[110, 1], [330, -1]]) {
    g.fillStyle = 'rgba(120,255,160,0.35)'; g.beginPath(); g.ellipse(x, fy - 4, 22, 8, 0, 0, TAU); g.fill();
    g.fillStyle = '#9dffb8'; g.beginPath(); g.ellipse(x, fy - 9, 12, 7, 0, 0, TAU); g.fill(); g.beginPath(); g.arc(x + s * 11, fy - 13, 6, 0, TAU); g.fill();
    g.beginPath(); g.arc(x + s * 9, fy - 20, 4, 0, TAU); g.arc(x + s * 15, fy - 19, 4, 0, TAU); g.fill();
    g.strokeStyle = '#9dffb8'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - s * 11, fy - 8); g.quadraticCurveTo(x - s * 24, fy - 2, x - s * 28, fy - 14); g.stroke();
    m.fillStyle = 'rgb(0,0,255)'; m.fillRect(x - 30, fy - 26, 60, 26);
  }
  dabs(g, 0, 0, W, H, ['rgba(255,240,220,0.5)', 'rgba(180,255,220,0.5)'], 50, r, [2, 4], 0.2);
  g.fillStyle = '#d8ccff'; for (let i = 0; i < 2; i++) { g.beginPath(); g.ellipse(W - 30 + i * 7, H - 18 - i * 3, 3, 7, 0.4, 0, TAU); g.fill(); }      // the painter's mark: a crest of two
  return { tex: tex(cv), mask: maskTex(mv), aspect: W / H, cv };
}
