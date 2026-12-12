// The Grand Staircase (Gallery 200), drawn: what src/grandplan.js lays out (read it first: the photographs, and what is where).
//   * the arcade across the head of the return flights: three round arches on pairs of pink marble columns with white
//     Corinthian capitals, an entablature block over each pair, the wall over them up to the skylight, a keystone in each;
//   * the loggia behind it: a coffered barrel vault over each bay, a globe lamp on a chain in each, a moulded lunette on the
//     back wall over a glazed screen and a band of entablature;
//   * the balustrades (plan.balus): turned stone balusters on the balcony; elsewhere grey iron bars with a rosette now and
//     then and a polished wooden handrail, on a stone string, stone newels at the ends; Christmas garland on all of them;
//   * a stone string down each side of every flight, and under the two that float a smooth soffit;
//   * under the balcony on the ground floor a beam on two square piers; over the well a skylight on white steel trusses.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as TX from './textures.js';
import { Geo } from './geo.js';
import { GRAND } from './grandplan.js';

const S = 1.3;      // a stone texture's tile, in metres (as museum.js _buildLevels lays its dressed stone)

// A block whose top and bottom may slope along it: `ax` the axis it runs along, u along that, c across, heights at each end.
function prism(G, ax, u0, u1, c0, c1, b0, t0, b1, t1) {
  const P = (u, c, y) => (ax === 'x' ? [u, y, c] : [c, y, u]), n = v => (ax === 'x' ? [0, 0, v] : [v, 0, 0]), e = v => (ax === 'x' ? [v, 0, 0] : [0, 0, v]);
  const su = Math.sign(u1 - u0) || 1, sc = Math.sign(c1 - c0) || 1, L = Math.abs(u1 - u0) / S, W = Math.abs(c1 - c0) / S;
  G.quad(P(u0, c0, t0), P(u1, c0, t1), P(u1, c1, t1), P(u0, c1, t0), [0, 1, 0], [[0, 0], [L, 0], [L, W], [0, W]]);
  G.quad(P(u0, c0, b0), P(u1, c0, b1), P(u1, c1, b1), P(u0, c1, b0), [0, -1, 0], [[0, 0], [L, 0], [L, W], [0, W]]);
  for (const [c, s] of [[c0, -sc], [c1, sc]]) G.quad(P(u0, c, b0), P(u1, c, b1), P(u1, c, t1), P(u0, c, t0), n(s), [[0, b0 / S], [L, b1 / S], [L, t1 / S], [0, t0 / S]]);
  for (const [u, s, b, t] of [[u0, -su, b0, t0], [u1, su, b1, t1]]) G.quad(P(u, c0, b), P(u, c1, b), P(u, c1, t), P(u, c0, t), e(s), [[0, b / S], [W, b / S], [W, t / S], [0, t / S]]);
}

function cofferTex() {
  const [c, g] = TX.canvas(256, 256);
  g.fillStyle = '#c9bfab'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#ddd4c2'; g.fillRect(0, 0, 256, 26); g.fillRect(0, 0, 26, 256);                       // the ribs
  g.fillStyle = '#a99e88'; g.fillRect(40, 40, 202, 202);                                                // the coffer, set back
  g.fillStyle = '#b8ad97'; g.fillRect(58, 58, 166, 166);
  g.fillStyle = '#8f846f'; g.fillRect(40, 40, 202, 8); g.fillRect(40, 40, 8, 202);                       // its shadowed edges
  g.fillStyle = '#d4c9b2'; g.beginPath(); g.arc(141, 141, 22, 0, Math.PI * 2); g.fill();                // a rosette in each
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}

// Limestone in courses: a block 1.3 m long and 0.65 high to a tile of the texture (S), joints a shade darker, a little mottle.
function limeTex() {
  const [c, g] = TX.canvas(512, 512), r = TX.rng(23);
  g.fillStyle = '#e6dfcf'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '150,140,120' : '255,252,240'},${0.04 + r() * 0.05})`; const s = 2 + r() * 10; g.fillRect(r() * 512, r() * 512, s, s * (0.4 + r())); }
  g.fillStyle = '#c4bba7'; for (const y of [0, 256]) g.fillRect(0, y, 512, 3);
  g.fillRect(0, 0, 3, 256); g.fillRect(256, 256, 3, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
// Polished marble: pale, with long soft veins; the material's colour makes it pink or white.
function veinTex() {
  const [c, g] = TX.canvas(512, 512), r = TX.rng(31);
  g.fillStyle = '#f4efe8'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(${120 + r() * 40},${100 + r() * 30},${90 + r() * 30},${0.06 + r() * 0.14})`; g.lineWidth = 0.6 + r() * 2.4; g.beginPath(); let x = r() * 512, y = r() * 512; g.moveTo(x, y); for (let k = 0; k < 6; k++) { const nx = x + (r() - 0.5) * 160, ny = y + 40 + r() * 90; g.quadraticCurveTo(x + (r() - 0.5) * 120, (y + ny) / 2, nx, ny); x = nx; y = ny; } g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}

function skyTex() {
  const [c, g] = TX.canvas(256, 256);
  g.fillStyle = '#c9ced3'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const x = 3 + i * 128, y = 3 + j * 128, gr = g.createLinearGradient(x, y, x + 122, y + 122);
    gr.addColorStop(0, '#2a4a92'); gr.addColorStop(0.55, '#1a3170'); gr.addColorStop(1, '#13265a');
    g.fillStyle = gr; g.fillRect(x, y, 122, 122);
    g.fillStyle = 'rgba(190,210,255,0.08)'; g.fillRect(x, y + 50, 122, 2);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}

const lathe = (pts, seg = 18) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const at = (geo, x, y, z, rx = 0, ry = 0, rz = 0) => geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
const instance = (geo, mat, list, parent) => {      // list: [x, y, z, ry]
  if (!list.length) return null;
  const m = new THREE.InstancedMesh(geo, mat, list.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), Y = new THREE.Vector3(0, 1, 0);
  list.forEach(([x, y, z, ry = 0], i) => m.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), Q.setFromAxisAngle(Y, ry), one)));
  m.computeBoundingSphere(); m.computeBoundingBox && m.computeBoundingBox(); parent.add(m); return m;
};

// The Grand Staircase's own steps (museum.js _buildLevels lays them): plain pale stone treads, limestone risers and ends.
let STEP = null;
export function stepMaterials() {
  if (STEP) return STEP;
  const v = veinTex(), l = limeTex();
  return (STEP = {
    tread: new THREE.MeshStandardMaterial({ map: v, color: 0xe9e4da, roughness: 0.4, emissiveMap: v, emissive: new THREE.Color(0.62, 0.6, 0.57), emissiveIntensity: 0.34 }),
    riser: new THREE.MeshStandardMaterial({ map: l, color: 0xe2dbcc, roughness: 0.8, emissiveMap: l, emissive: new THREE.Color(0.6, 0.57, 0.52), emissiveIntensity: 0.3 }),
  });
}

export function buildGrandStair(parent, plan) {
  const A = plan.grand; if (!A) return;
  const g = new THREE.Group(); g.name = 'grandstair'; parent.add(g);
  const G = A.G, D = A.D, d = A.depth;
  const dressed = limeTex(), marble = veinTex();
  const M = {
    lime: new THREE.MeshStandardMaterial({ map: dressed, color: 0xf2ece0, roughness: 0.8, emissiveMap: dressed, emissive: new THREE.Color(0.7, 0.67, 0.62), emissiveIntensity: 0.42 }),
    pink: new THREE.MeshStandardMaterial({ map: marble, color: 0xe8b8a0, roughness: 0.22, metalness: 0.05, emissiveMap: marble, emissive: new THREE.Color(0.62, 0.44, 0.36), emissiveIntensity: 0.4 }),
    white: new THREE.MeshStandardMaterial({ map: marble, color: 0xf1ede4, roughness: 0.45, emissiveMap: marble, emissive: new THREE.Color(0.6, 0.6, 0.58), emissiveIntensity: 0.36 }),
    coffer: (() => { const t = cofferTex(); return new THREE.MeshStandardMaterial({ map: t, color: 0xf0e6d4, roughness: 0.85, emissiveMap: t, emissive: new THREE.Color(0.78, 0.7, 0.58), emissiveIntensity: 0.55 }); })(),
    iron: new THREE.MeshStandardMaterial({ color: 0x7d8186, roughness: 0.45, metalness: 0.55, emissive: 0x2b2e31, emissiveIntensity: 0.7 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x6a3519, roughness: 0.3, metalness: 0.05, emissive: 0x2e1407, emissiveIntensity: 0.7 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x1b242c, roughness: 0.12, metalness: 0.4, emissive: 0x0c1419, emissiveIntensity: 0.8 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xb48c3c, roughness: 0.35, metalness: 0.8, emissive: 0x3c2c0c, emissiveIntensity: 0.8 }),
    globe: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.45, 1.05) }),
    steel: new THREE.MeshStandardMaterial({ color: 0xdfe2e4, roughness: 0.5, metalness: 0.3, emissive: 0x6c7074, emissiveIntensity: 0.55 }),
    sky: new THREE.MeshBasicMaterial({ map: skyTex(), color: new THREE.Color(0.3, 0.33, 0.44) }),
    green: new THREE.MeshStandardMaterial({ color: 0x1f4a2a, roughness: 0.9, emissive: 0x0c2412, emissiveIntensity: 0.9 }),
    red: new THREE.MeshStandardMaterial({ color: 0xb3141b, roughness: 0.5, emissive: 0x5a0608, emissiveIntensity: 0.8 }),
    fairy: new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.4, 0.8) }),
  };
  const lime = new Geo(), white = new Geo(), iron = new Geo(), wood = new Geo(), glass = new Geo(), coffer = new Geo(), sky = new Geo(), steel = new Geo();
  const put = (geo, mat) => { if (geo instanceof Geo) { if (!geo.empty) g.add(geo.mesh(mat)); } else g.add(new THREE.Mesh(geo, mat)); };

  // ------------------------------------------------------------------ the strings and soffits of the flights
  for (const q of plan.ramps) {
    if (!q.stairs || q.room !== GRAND || q.axis !== 'x') continue;
    const lo = Math.min(q.y0, q.y1), room = plan.byId[q.room], floats = lo > room.y + 0.5, h = u => q.y0 + (q.y1 - q.y0) * (u - q.x0) / (q.x1 - q.x0);
    if (lo < room.y - 0.05) continue;      // (not the stair down to the lower level: it is not the Grand Staircase's)
    const bot = u => (floats ? h(u) - 0.62 : lo);
    const u0 = q.x0 + 0.006, u1 = q.x1 - 0.006;      // (a hair short of each end: the end of the top step lay in the plane of the string's)
    for (const [c0, c1] of [[q.z0 - 0.02, q.z0 + 0.22], [q.z1 - 0.22, q.z1 + 0.02]]) prism(lime, 'x', u0, u1, c0, c1, bot(u0), h(u0) - 0.2, bot(u1), h(u1) - 0.2);
    if (floats) prism(lime, 'x', q.x0, q.x1, q.z0 + 0.22, q.z1 - 0.22, h(q.x0) - 0.62, h(q.x0) - 0.5, h(q.x1) - 0.62, h(q.x1) - 0.5);
  }

  // ------------------------------------------------------------------ the balustrades
  const balusters = [], bars = [], roses = [], lights = [], garland = [], bows = [];
  for (const B of plan.balus || []) {
    const stone = B.src && B.src.id === 'G200-west', h = u => B.hA + (B.hB - B.hA) * (u - B.u0) / (B.u1 - B.u0 || 1), C = t => B.fixed + B.dir * t;
    const ry = B.ax === 'x' ? 0 : Math.PI / 2, pos = (u, y, t) => (B.ax === 'x' ? [u, y, C(t)] : [C(t), y, u]);
    const newel = (u, base) => { const y = h(u); prism(lime, B.ax, u - 0.19, u + 0.19, C(-0.05), C(0.33), y + base, y + 1.0, y + base, y + 1.0); prism(lime, B.ax, u - 0.23, u + 0.23, C(-0.09), C(0.37), y + 1.0, y + 1.07, y + 1.0, y + 1.07); };
    for (const [p, q] of B.segs) {
      if (q - p < 0.8) continue;      // (a scrap between a flight's head and a corner: the pier stands there)
      if (stone) {
        prism(lime, B.ax, p, q, C(-0.04), C(0.3), h(p) - 0.03, h(p) + 0.17, h(q) - 0.03, h(q) + 0.17);
        prism(white, B.ax, p, q, C(-0.06), C(0.32), h(p) + 0.8, h(p) + 0.97, h(q) + 0.8, h(q) + 0.97);
        const n = Math.max(1, Math.round((q - p) / 2.6)), posts = Array.from({ length: n + 1 }, (_, i) => p + (q - p) * i / n);
        for (const u of posts) newel(u, -0.03);
        for (let i = 0; i < n; i++) for (let u = posts[i] + 0.36; u < posts[i + 1] - 0.3; u += 0.24) balusters.push([...pos(u, h(u) + 0.17, 0.13), ry]);
      } else {
        prism(lime, B.ax, p, q, C(-0.045), C(0.3), h(p) - 0.22, h(p) + 0.1, h(q) - 0.22, h(q) + 0.1);
        prism(iron, B.ax, p, q, C(0.11), C(0.15), h(p) + 0.1, h(p) + 0.14, h(q) + 0.1, h(q) + 0.14);
        prism(iron, B.ax, p, q, C(0.11), C(0.15), h(p) + 0.8, h(p) + 0.84, h(q) + 0.8, h(q) + 0.84);
        prism(wood, B.ax, p + 0.2, q - 0.2, C(0.06), C(0.2), h(p + 0.2) + 0.84, h(p + 0.2) + 0.95, h(q - 0.2) + 0.84, h(q - 0.2) + 0.95);
        newel(p, -0.22); newel(q, -0.22);
        let k = 0; for (let u = p + 0.3; u < q - 0.26; u += 0.12, k++) { bars.push([...pos(u, h(u) + 0.12, 0.13), ry]); if (k % 5 === 2) roses.push([...pos(u + 0.06, h(u + 0.06) + 0.47, 0.13), ry]); }
      }
      // Christmas: a swag of evergreen hung on the stair side of the rail, a red bow wherever two swags meet, a string of lights in it.
      const n = Math.max(1, Math.round((q - p - 0.4) / 1.5)), a = p + 0.2, L = (q - p - 0.4) / n, pts = [];
      for (let i = 0; i <= n * 10; i++) { const u = a + L * i / 10, f = (i % 10) / 10; pts.push(new THREE.Vector3(...pos(u, h(u) + 0.9 - 0.26 * Math.sin(Math.PI * f), 0.34))); if (i % 3 === 1) lights.push([...pos(u, h(u) + 0.9 - 0.26 * Math.sin(Math.PI * f) - 0.05, 0.37), 0]); }
      garland.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 16, 0.055, 6, false));
      for (let i = 1; i < n; i++) { const u = a + L * i; bows.push([...pos(u, h(u) + 0.86, 0.36), ry]); }
    }
  }
  const bal = lathe([[0, 0], [0.075, 0], [0.075, 0.05], [0.05, 0.08], [0.085, 0.2], [0.095, 0.28], [0.06, 0.38], [0.035, 0.44], [0.05, 0.5], [0.04, 0.54], [0.065, 0.56], [0.065, 0.61], [0, 0.61]], 12);
  instance(bal, M.white, balusters, g);
  instance(new THREE.BoxGeometry(0.02, 0.68, 0.02).translate(0, 0.34, 0), M.iron, bars, g);
  instance(new THREE.TorusGeometry(0.055, 0.011, 6, 16), M.iron, roses, g);
  if (garland.length) put(mergeGeometries(garland), M.green);
  { const bow = mergeGeometries([new THREE.BoxGeometry(0.1, 0.07, 0.05), at(new THREE.ConeGeometry(0.06, 0.12, 6), -0.08, 0, 0, 0, 0, Math.PI / 2), at(new THREE.ConeGeometry(0.06, 0.12, 6), 0.08, 0, 0, 0, 0, -Math.PI / 2), at(new THREE.BoxGeometry(0.035, 0.2, 0.012), -0.03, -0.12, 0.01, 0, 0, 0.25), at(new THREE.BoxGeometry(0.035, 0.2, 0.012), 0.03, -0.12, 0.01, 0, 0, -0.25)].map(x => x.index ? x.toNonIndexed() : x));
    instance(bow, M.red, bows, g); }
  instance(new THREE.SphereGeometry(0.018, 6, 4), M.fairy, lights, g);

  // The undersides of the galleries round the well and of the landing: coffered, not bare slab.
  for (const k of plan.decks) if (k.room === GRAND) { const y = k.y - k.thick - 0.012, x1 = k === A.deck ? A.under.x0 - 0.004 : k.x1; coffer.quad([k.x0, y, k.z0], [x1, y, k.z0], [x1, y, k.z1], [k.x0, y, k.z1], [0, -1, 0], [[k.x0 / 1.3, k.z0 / 1.3], [x1 / 1.3, k.z0 / 1.3], [x1 / 1.3, k.z1 / 1.3], [k.x0 / 1.3, k.z1 / 1.3]]); }      // (the balcony's stops at the beam under its edge)

  // ------------------------------------------------------------------ the arcade
  const PED = A.PED, foot = D + PED, capH = 0.5, shaftH = A.YI - capH - foot - 0.16;
  for (const p of A.piers) {
    lime.box(p.x - A.PD / 2, p.x + A.PD / 2, D, foot - 0.06, p.z - A.PW / 2, p.z + A.PW / 2, S);
    lime.box(p.x - A.PD / 2 - 0.04, p.x + A.PD / 2 + 0.04, foot - 0.06, foot, p.z - A.PW / 2 - 0.04, p.z + A.PW / 2 + 0.04, S);
    // the entablature block over the pair: architrave, frieze, cornice
    white.box(p.x - 0.42, p.x + 0.42, A.YI, A.YI + 0.2, p.z - A.PW / 2 + 0.04, p.z + A.PW / 2 - 0.04, S);
    lime.box(p.x - 0.44, p.x + 0.44, A.YI + 0.2, A.YI + 0.4, p.z - A.PW / 2 + 0.02, p.z + A.PW / 2 - 0.02, S);
    white.box(p.x - 0.56, p.x + 0.56, A.YI + 0.4, A.YS, p.z - A.PW / 2 - 0.1, p.z + A.PW / 2 + 0.1, S);
    for (let k = 0; k < 9; k++) { const z = p.z - A.PW / 2 + 0.1 + k * (A.PW - 0.2) / 8; for (const s of [-1, 1]) white.box(p.x + s * 0.44 - 0.03, p.x + s * 0.44 + 0.03, A.YI + 0.34, A.YI + 0.4, z - 0.03, z + 0.03, S); }      // dentils
  }
  // where the entablature runs on past the end piers to the side walls
  for (const [a, b] of [[G.z0, A.piers[0].z - A.PW / 2 - 0.1], [A.piers[3].z + A.PW / 2 + 0.1, G.z1]]) if (b - a > 0.05) { white.box(A.AX - 0.42, A.AX + 0.42, A.YI, A.YI + 0.2, a, b, S); lime.box(A.AX - 0.44, A.AX + 0.44, A.YI + 0.2, A.YI + 0.4, a, b, S); white.box(A.AX - 0.56, A.AX + 0.56, A.YI + 0.4, A.YS, a, b, S); }
  // The columns: a pair on each pedestal, side by side along the arcade.
  {
    const base = mergeGeometries([new THREE.BoxGeometry(0.5, 0.06, 0.5).translate(0, 0.03, 0), lathe([[0, 0.06], [0.25, 0.06], [0.25, 0.09], [0.22, 0.11], [0.235, 0.13], [0.205, 0.16], [0, 0.16]])].map(x => x.toNonIndexed()));
    const cap = [lathe([[0, 0], [0.185, 0], [0.2, 0.03], [0.19, 0.06], [0.21, 0.25], [0.25, 0.4], [0.27, 0.44], [0, 0.44]])];
    for (let row = 0; row < 2; row++) for (let i = 0; i < 8; i++) { const a = (i + row * 0.5) / 8 * Math.PI * 2, r = 0.2 + row * 0.02, y = 0.12 + row * 0.13; cap.push(at(new THREE.BoxGeometry(0.1, 0.2, 0.025), Math.sin(a) * r, y, Math.cos(a) * r, -0.35, a, 0)); }
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; cap.push(at(new THREE.TorusGeometry(0.05, 0.016, 6, 12), Math.sin(a) * 0.26, 0.38, Math.cos(a) * 0.26, 0, a + Math.PI / 2, 0)); }
    cap.push(new THREE.BoxGeometry(0.6, 0.06, 0.6).translate(0, 0.47, 0));
    const capG = mergeGeometries(cap.map(x => x.index ? x.toNonIndexed() : x)), shaft = new THREE.CylinderGeometry(0.175, 0.2, shaftH, 24).translate(0, shaftH / 2, 0);
    const cols = A.piers.flatMap(p => [-1, 1].map(s => [p.x, foot, p.z + s * 0.36]));
    instance(base, M.white, cols, g);
    instance(shaft, M.pink, cols.map(([x, y, z]) => [x, y + 0.16, z]), g);
    instance(capG, M.white, cols.map(([x, y, z]) => [x, y + 0.16 + shaftH, z]), g);
  }
  // The wall over the arches, up to the skylight, and the arches cut in it; an archivolt round each and a keystone.
  const toWorld = (geo, x) => { geo.applyMatrix4(new THREE.Matrix4().makeRotationY(-Math.PI / 2).premultiply(new THREE.Matrix4().makeTranslation(x, 0, 0))); const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / S, uv.getY(i) / S); return geo; };
  {
    const top = A.ceil - 0.01, sh = new THREE.Shape(); sh.moveTo(G.z0, top); sh.lineTo(G.z0, A.YS);
    for (const b of A.bays) { sh.lineTo(b.a, A.YS); for (let k = 1; k <= 32; k++) { const t = Math.PI * k / 32; sh.lineTo(b.c - b.r * Math.cos(t), A.YS + b.r * Math.sin(t)); } }
    sh.lineTo(G.z1, A.YS); sh.lineTo(G.z1, top); sh.closePath();
    put(toWorld(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false, curveSegments: 1 }), A.AX + d / 2), M.lime);
    const rings = [];
    for (const b of A.bays) {
      const ring = new THREE.Shape(), R0 = b.r, R1 = b.r + 0.3;
      ring.moveTo(b.c + R1, A.YS); for (let k = 1; k <= 32; k++) { const t = Math.PI * k / 32; ring.lineTo(b.c + R1 * Math.cos(t), A.YS + R1 * Math.sin(t)); }
      ring.lineTo(b.c - R0, A.YS); for (let k = 31; k >= 0; k--) { const t = Math.PI * k / 32; ring.lineTo(b.c + R0 * Math.cos(t), A.YS + R0 * Math.sin(t)); }
      ring.closePath();
      rings.push(toWorld(new THREE.ExtrudeGeometry(ring, { depth: d + 0.12, bevelEnabled: false, curveSegments: 1 }), A.AX + d / 2 + 0.06));
      white.box(A.AX - d / 2 - 0.1, A.AX + d / 2 + 0.1, A.YS + b.r - 0.05, A.YS + b.r + 0.45, b.c - 0.17, b.c + 0.17, S);      // the keystone
    }
    put(mergeGeometries(rings), M.white);
  }

  // ------------------------------------------------------------------ the loggia
  const xb = A.back, xa = A.AX - d / 2;
  for (const b of A.bays) {
    const N = 24, arc = Math.PI * b.r;
    for (let k = 0; k < N; k++) {
      const t0 = Math.PI * k / N, t1 = Math.PI * (k + 1) / N, p0 = [b.c - b.r * Math.cos(t0), A.YS + b.r * Math.sin(t0)], p1 = [b.c - b.r * Math.cos(t1), A.YS + b.r * Math.sin(t1)], tm = (t0 + t1) / 2;
      coffer.quad([xb, p0[1], p0[0]], [xa, p0[1], p0[0]], [xa, p1[1], p1[0]], [xb, p1[1], p1[0]], [0, -Math.sin(tm), Math.cos(tm)], [[0, arc * k / N], [xa - xb, arc * k / N], [xa - xb, arc * (k + 1) / N], [0, arc * (k + 1) / N]]);
    }
    // the lunette on the back wall: a moulded ring inside the vault's end
    const ring = new THREE.Shape(), R0 = b.r - 0.34, R1 = b.r - 0.02;
    ring.moveTo(b.c + R1, A.YS); for (let k = 1; k <= 32; k++) { const t = Math.PI * k / 32; ring.lineTo(b.c + R1 * Math.cos(t), A.YS + R1 * Math.sin(t)); }
    ring.lineTo(b.c - R0, A.YS); for (let k = 31; k >= 0; k--) { const t = Math.PI * k / 32; ring.lineTo(b.c + R0 * Math.cos(t), A.YS + R0 * Math.sin(t)); }
    ring.closePath(); put(toWorld(new THREE.ExtrudeGeometry(ring, { depth: 0.12, bevelEnabled: false, curveSegments: 1 }), xb + 0.125), M.white);
    // a globe on a chain, from the crown of the vault
    const gx = (xb + xa) / 2, gy = A.YI + 0.1, top = A.YS + b.r - 0.02;
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.21, 20, 14), M.globe); globe.position.set(gx, gy, b.c); g.add(globe);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.212, 0.018, 6, 24), M.brass); band.rotation.x = Math.PI / 2; band.position.set(gx, gy + 0.03, b.c); g.add(band);
    const cupM = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.08, 12), M.brass); cupM.position.set(gx, gy + 0.24, b.c); g.add(cupM);
    for (const s of [0, 1, 2]) { const a = s * Math.PI * 2 / 3, ox = Math.cos(a) * 0.08, oz = Math.sin(a) * 0.08, len = top - gy - 0.28, ch = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, len, 4), M.brass); ch.position.set(gx + ox * 0.5, gy + 0.28 + len / 2, b.c + oz * 0.5); ch.rotation.set(oz * 0.12, 0, -ox * 0.12); g.add(ch); }
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.radial(0, 1), color: new THREE.Color(0.9, 0.72, 0.45), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); halo.scale.set(2.2, 2.2, 1); halo.position.set(gx, gy, b.c); g.add(halo);
  }
  // the flat soffits over the piers and the ends, between the vaults
  const soffits = [[G.z0, A.bays[0].a], ...A.bays.slice(0, -1).map((b, i) => [b.b, A.bays[i + 1].a]), [A.bays[A.bays.length - 1].b, G.z1]];
  for (const [a, b] of soffits) if (b - a > 0.01) coffer.quad([xb, A.YS, a], [xa, A.YS, a], [xa, A.YS, b], [xb, A.YS, b], [0, -1, 0], [[0, 0], [xa - xb, 0], [xa - xb, b - a], [0, b - a]]);
  // The back wall: a band of entablature, and under it a glazed screen in each bay; neither across a doorway.
  {
    const doors = plan.doors.filter(o => o.along === 'x' && (Math.abs(o.x1 - G.x0) < 0.05 || Math.abs(o.x0 - G.x0) < 0.05) && Math.abs(o.y - D) < 0.05).map(o => [o.z0 - 0.2, o.z1 + 0.2]);
    const free = (a, b) => { let s = [[a, b]]; for (const [p, q] of doors) s = s.flatMap(([m, n]) => (q <= m || p >= n ? [[m, n]] : [[m, p], [q, n]].filter(([x, y]) => y - x > 0.3))); return s; };
    for (const [a, b] of free(G.z0 + 0.05, G.z1 - 0.05)) { white.box(xb, xb + 0.16, A.YI - 0.5, A.YI - 0.3, a, b, S); lime.box(xb, xb + 0.12, A.YI - 0.3, A.YI - 0.05, a, b, S); white.box(xb, xb + 0.22, A.YI - 0.05, A.YI + 0.08, a, b, S); }
    for (const bay of A.bays) for (const [a, b] of free(bay.a + 0.3, bay.b - 0.3)) {
      glass.quad([xb + 0.03, D + 0.1, a], [xb + 0.03, D + 0.1, b], [xb + 0.03, A.YI - 0.55, b], [xb + 0.03, A.YI - 0.55, a], [1, 0, 0]);
      const n = Math.max(1, Math.round((b - a) / 1.1));
      for (let i = 0; i <= n; i++) { const z = a + (b - a) * i / n; iron.box(xb, xb + 0.08, D + 0.05, A.YI - 0.5, z - 0.035, z + 0.035); }
      for (const y of [D + 0.05, D + 2.3, A.YI - 0.55]) iron.box(xb, xb + 0.08, y, y + 0.06, a, b);
    }
  }

  // ------------------------------------------------------------------ under the balcony, on the ground floor
  { const U = A.under;
    lime.box(U.x0, U.x1, U.y0, U.y1, G.z0, G.z1, S); white.box(U.x0 - 0.02, U.x1 + 0.05, U.y0 - 0.06, U.y0, G.z0 + 0.012, G.z1 - 0.012, S); white.box(U.x0 - 0.02, U.x1 + 0.06, U.y1 - 0.1, U.y1 - 0.02, G.z0 + 0.012, G.z1 - 0.012, S);
    for (const q of U.piers) { lime.box(q.x0, q.x1, G.y, U.y0 - 0.26, q.z0, q.z1, S); white.box(q.x0 - 0.06, q.x1 + 0.06, G.y, G.y + 0.28, q.z0 - 0.06, q.z1 + 0.06, S); white.box(q.x0 - 0.07, q.x1 + 0.07, U.y0 - 0.26, U.y0 - 0.06, q.z0 - 0.07, q.z1 + 0.07, S); } }

  // ------------------------------------------------------------------ the skylight over the well, and its trusses
  { const K = A.sky, y = K.y, T = 4.8, rects = [];
    if (K.hole) { const h = K.hole; rects.push([K.x0, K.x1, K.z0, h.z0], [K.x0, K.x1, h.z1, K.z1], [K.x0, h.x0, h.z0, h.z1], [h.x1, K.x1, h.z0, h.z1]); } else rects.push([K.x0, K.x1, K.z0, K.z1]);
    for (const [x0, x1, z0, z1] of rects) if (x1 - x0 > 0.01 && z1 - z0 > 0.01) sky.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], [0, -1, 0], [[x0 / T, z0 / T], [x1 / T, z0 / T], [x1 / T, z1 / T], [x0 / T, z1 / T]]);
    const diag = [];
    for (const x of A.trusses) {
      const z0 = G.z0 + 0.1, z1 = G.z1 - 0.1, hi = y - 0.02, lo = y - 0.8;
      steel.box(x - 0.08, x + 0.08, hi - 0.12, hi, z0, z1); steel.box(x - 0.07, x + 0.07, lo, lo + 0.1, z0 + 1.2, z1 - 1.2);
      const n = Math.round((z1 - z0 - 2.4) / 1.6);
      for (let i = 0; i <= n; i++) {
        const z = z0 + 1.2 + (z1 - z0 - 2.4) * i / n; steel.box(x - 0.04, x + 0.04, lo + 0.1, hi - 0.12, z - 0.04, z + 0.04);
        if (i < n) { const zn = z0 + 1.2 + (z1 - z0 - 2.4) * (i + 1) / n, dz = zn - z, dy = (hi - 0.12) - (lo + 0.1), len = Math.hypot(dz, dy); diag.push(at(new THREE.BoxGeometry(0.06, len, 0.05), x, (lo + hi - 0.02) / 2, (z + zn) / 2, (i % 2 ? 1 : -1) * Math.atan2(dz, dy), 0, 0)); }
      }
    }
    for (let z = G.z0 + 3; z < G.z1 - 1; z += 3.6) steel.box(K.x0, K.x1, y - 0.12, y - 0.02, z - 0.05, z + 0.05);
    if (diag.length) put(mergeGeometries(diag), M.steel);
  }

  put(lime, M.lime); put(white, M.white); put(iron, M.iron); put(wood, M.wood); put(glass, M.glass); put(coffer, M.coffer); put(sky, M.sky); put(steel, M.steel);
  for (const m of g.children) m.updateMatrixWorld?.(true);
  return g;
}
