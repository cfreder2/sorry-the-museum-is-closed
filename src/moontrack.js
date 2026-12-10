// The mice's track: a circuit they laid out for you on the Moon, east of the base in the crater jump park, out of what
// they had (crates, drums, girders off the carrier, crystal for the lamps). One-sixth gravity, so it is made for airtime:
//
//   the arch          START · FINISH over the way, the board with your lap and your best on it, a crowd of mice either side
//   the north mile    two kickers and a crater's rim to leave the ground from, long and soft in the low gravity
//   the Rim Turn      a banked hairpin round a small crater, its outside edge built up, kerbs in the mice's colours
//   the Bowl          into the big crater and round the inside of its wall, the bowl's own slope the banking
//   the run home      over the rim and past the last crater, back to the arch
//
// Three of their saucers pace you round once you are on a lap (src/voyage.js lends them out of src/moonfleet.js).
//
// trackPlan(P) puts what is solid into the Moon's plan (the banked turn, the kickers, the arches' legs); buildTrack(P) makes
// the meshes; Track keeps the time. Units are metres, as src/moon.js.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { heightOf } from './plan.js';

const TAU = Math.PI * 2;
export const LANE = 3.6;                         // half the width of the way
// The way round, clockwise seen from above, through these points (a closed curve through them). The Rim Turn is the arc
// round TURN; the Bowl is the stretch inside the big crater (146, -32).
export const TURN = { x: 181, z: 8, r: 16, bank: 2.1 };
const PTS = [
  [124, 20], [136, 20], [146, 20], [166, 21],
  [181, 24], [192.3, 19.3], [197, 8], [192.3, -3.3], [181, -8],
  [167, -13], [156, -21.5], [146, -21], [136, -24], [130, -32], [124, -27], [120, -12], [118, 2], [114, 12], [116, 18.5],
];
// What to leave the ground from on the north mile (the crater's rim between them is the third)
export const KICKS = [{ x0: 130, x1: 136, top: 1.6 }, { x0: 151, x1: 157, top: 2.5 }];
const KICK_Z = [20 - LANE, 20 + LANE];
// The arches: where along the way (0..1), and what is written on them
const GATES = [{ u: 0, label: 'START · FINISH', main: true }, { u: 0.27, label: 'THE RIM TURN' }, { u: 0.55, label: 'THE BOWL' }, { u: 0.8, label: 'HOME' }];

const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
let _curve = null, _samples = null;
function curve() { return _curve || (_curve = new THREE.CatmullRomCurve3(PTS.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal')); }
/** The way, sampled: [{ x, z, tx, tz (the direction along), u (0..1) }]. */
export function samples(n = 480) {
  if (_samples && _samples.length === n) return _samples;
  const C = curve(), out = [];
  for (let i = 0; i < n; i++) { const u = i / n, p = C.getPointAt(u), t = C.getTangentAt(u); const l = Math.hypot(t.x, t.z) || 1; out.push({ x: p.x, z: p.z, tx: t.x / l, tz: t.z / l, u }); }
  return (_samples = out);
}
/** How far (x, z) is from the middle of the way, and where along it: { d, i, u }. Searched near `hint` if given. */
export function nearest(x, z, hint = -1) {
  const S = samples(), n = S.length; let best = 1e9, bi = 0;
  const scan = (a, b) => { for (let k = a; k < b; k++) { const i = (k + n) % n, s = S[i], d = (s.x - x) ** 2 + (s.z - z) ** 2; if (d < best) { best = d; bi = i; } } };
  if (hint >= 0) scan(hint - 40, hint + 40); if (hint < 0 || best > 64) scan(0, n);
  return { d: Math.sqrt(best), i: bi, u: S[bi].u };
}
/** Is (x, z) on the way, or within `m` of its edge? (src/moon.js keeps its boulders off it) */
export const onTrack = (x, z, m = 0) => x > 85 && x < 210 && z > -50 && z < 36 && nearest(x, z).d < LANE + m;

// The banked turn: the ground as it lies, built up towards the outside of the arc, highest a little in from the outer edge
// and running down to it; it fades in and out over the first and last few metres of the arc (the east half of TURN).
export function bankAt(x, z) {
  const dx = x - TURN.x, dz = z - TURN.z, r = Math.hypot(dx, dz), r0 = TURN.r - LANE - 0.4, r1 = TURN.r + LANE + 1.6;
  if (r < r0 || r > r1 || dx < -2) return 0;
  const taper = smooth(-2, 4, dx), w = (r - r0) / (TURN.r + LANE - r0);
  const h = r <= TURN.r + LANE ? TURN.bank * w * w : TURN.bank * (1 - smooth(TURN.r + LANE, r1, r));
  return h * taper;
}

// ---------------------------------------------------------------- the plan --
/** ground(x, z): the Moon's own height (src/moon.js moonH). */
export function trackPlan(P, ground) {
  const T = TURN, r1 = T.r + LANE + 1.6;
  // the banked turn: a hill of its own over that piece of ground (counted underfoot wherever it is higher), as the light
  // show's banked curves are (src/lightshow.js)
  P.surfaces.push({ skin: 'regolith', hill: true, axis: 'hill', x0: T.x - 2, x1: T.x + r1, z0: T.z - r1, z1: T.z + r1, h0: 0, h1: T.bank, thick: 0, cx: T.x, cz: T.z, rx: r1, rz: r1, H: T.bank, fn: (x, z) => ground(x, z) + bankAt(x, z) });
  // the kickers on the north mile (returned: src/moon.js puts them with the park's, P.kickers, which makes them solid and draws them)
  const kicks = KICKS.map(k => ({ x0: k.x0, x1: k.x1, z0: KICK_Z[0], z1: KICK_Z[1], axis: 'x', h0: ground(k.x0, 20), h1: ground(k.x1, 20) + k.top, ease: true, track: true }));
  // the arches' legs
  for (const g of gates()) for (const s of [-1, 1]) { const x = g.x + g.px * s * g.half, z = g.z + g.pz * s * g.half, w = g.main ? 0.75 : 0.6; P.obstacles.push({ x0: x - w, x1: x + w, z0: z - w, z1: z + w, y0: -1, y1: ground(x, z) + g.H }); }
  P.track = { kicks };
  return kicks;
}
// Where each arch stands: across the way at its point, its legs just outside the edges
function gates() {
  const S = samples();
  return GATES.map(G => { const s = S[Math.round(G.u * S.length) % S.length]; return { ...G, x: s.x, z: s.z, tx: s.tx, tz: s.tz, px: -s.tz, pz: s.tx, half: LANE + (G.main ? 1.1 : 0.8), H: G.main ? 5.2 : 4.3 }; });
}

// ---------------------------------------------------------------- the meshes --
const paint = (g, hex) => { g = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') g.deleteAttribute(k); return g; };
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const MOUSE_COLS = [0x7dffa8, 0x7ad8ff, 0xffd27a, 0xd7a0ff, 0xff9fc0];

/** height(x, z): what is underfoot (the Moon's ground, the banked turn, the kickers). Returns { group, board, update(dt, t, calm) }. */
export function buildTrack(P, height) {
  const g = new THREE.Group(); g.name = 'the mouse track';
  const S = samples(), n = S.length;
  const kickH = (x, z) => { let h = -1e9; for (const k of (P.track ? P.track.kicks : [])) if (x >= k.x0 && x <= k.x1 && z >= k.z0 && z <= k.z1) h = Math.max(h, heightOf(k, x, z)); return h; };
  const H = (x, z) => Math.max(height(x, z), kickH(x, z));
  // ---- the way itself: a band of raked dust a shade darker than the plain, laid just over it; its edges marked with glowing
  // tape, dashed, in the mice's green; the kerbs of the Rim Turn in their colours
  { const pos = [], col = [], idx = [], W = LANE;
    for (let i = 0; i <= n; i++) {
      const s = S[i % n];
      for (const [k, off] of [[0, -W], [1, -W * 0.5], [2, 0], [3, W * 0.5], [4, W]]) {
        const x = s.x - s.tz * off, z = s.z + s.tx * off; pos.push(x, H(x, z) + 0.07, z);
        const rake = 0.55 + 0.08 * Math.sin(i * 1.7 + k) ; col.push(rake * 0.92, rake * 0.9, rake * 0.86);
      }
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k, b = a + 5; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    const rake = canvasTex(128, 256, (x, w, h) => { x.fillStyle = '#9a9894'; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { x.fillStyle = `rgba(${i % 2 ? '60,60,58' : '200,198,190'},${0.12 + Math.random() * 0.1})`; x.fillRect(Math.random() * w, 0, 1 + Math.random() * 2, h); } for (let i = 0; i < 300; i++) { x.fillStyle = 'rgba(40,40,40,.25)'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
    rake.wrapS = rake.wrapT = THREE.RepeatWrapping;
    const uv = []; for (let i = 0; i <= n; i++) for (let k = 0; k < 5; k++) uv.push(k / 4, i * 0.5); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: rake, vertexColors: true, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.renderOrder = 1; g.add(m); }
  // the tape along each edge: dashes, lit (no light of their own: bright colour, as the base's crystals)
  { const parts = [];
    for (let i = 0; i < n; i += 2) {
      if ((i / 2) % 3 === 2) continue;
      const s = S[i], s2 = S[(i + 2) % n];
      for (const sd of [-1, 1]) {
        const off = sd * (LANE + 0.08), x = s.x - s.tz * off, z = s.z + s.tx * off, x2 = s2.x - s2.tz * off, z2 = s2.z + s2.tx * off, L = Math.hypot(x2 - x, z2 - z);
        const b = new THREE.BoxGeometry(0.16, 0.05, L * 0.95); b.rotateY(Math.atan2(x2 - x, z2 - z)); b.translate((x + x2) / 2, (H(x, z) + H(x2, z2)) / 2 + 0.1, (z + z2) / 2); parts.push(paint(b, 0x6dff9e));
      }
    }
    g.add(new THREE.Mesh(mergeGeometries(parts), new THREE.MeshBasicMaterial({ vertexColors: true }))); }
  // the bank of the Rim Turn, built up outside the way and running down to the plain (the way itself is laid over its top)
  { const T = TURN, r0 = T.r - LANE - 0.4, r1 = T.r + LANE + 1.6, NA = 64, NR = 10, pos = [], col = [], idx = [];
    for (let i = 0; i <= NA; i++) {
      const a = -Math.PI / 2 - 0.25 + (Math.PI + 0.5) * i / NA;
      for (let j = 0; j <= NR; j++) { const r = r0 + (r1 - r0) * j / NR, x = T.x + Math.cos(a) * r, z = T.z - Math.sin(a) * r, y = H(x, z) + 0.03; pos.push(x, y, z); const k = 0.5 + 0.05 * Math.sin(i * 2.3 + j); col.push(k, k * 0.98, k * 0.94); }
    }
    for (let i = 0; i < NA; i++) for (let j = 0; j < NR; j++) { const a = i * (NR + 1) + j, b = a + NR + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }))); }
  // the kerbs round the Rim Turn: blocks along both edges in the mice's colours, and chevrons on its outside wall
  { const parts = [], T = TURN;
    for (let a = -1.6; a <= 1.6; a += 0.075) {
      const k = Math.round((a + 1.6) / 0.075);
      for (const r of [T.r - LANE - 0.25, T.r + LANE + 0.25]) {
        const x = T.x + Math.sin(a + Math.PI / 2) * r, z = T.z + Math.cos(a + Math.PI / 2) * r;
        const b = new THREE.BoxGeometry(0.5, 0.14, 1.1);
        // (on the inside of the turn, 0.075 rad is less than a block's length: each overlapped the next, two colours in one
        // plane, top and bottom, flickering. There each is cut to its own wedge of the turn, its ends on the radii between
        // them, so the blocks meet and do not overlap; the outside's, shorter than their spacing, are as they were)
        if (r < T.r) { const p = b.attributes.position, t = Math.tan(0.075 / 2); for (let i = 0; i < p.count; i++) p.setZ(i, Math.sign(p.getZ(i)) * (r - p.getX(i)) * t); b.computeVertexNormals(); }      // (the box's +x is in, toward the turn's middle, once turned)
        b.rotateY(a + Math.PI / 2 + Math.PI / 2); b.translate(x, H(x, z) + 0.08, z); parts.push(paint(b, k % 2 ? 0xf2f2ee : MOUSE_COLS[Math.floor(k / 2) % MOUSE_COLS.length]));
      }
    }
    g.add(new THREE.Mesh(mergeGeometries(parts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, emissive: 0xffffff, emissiveIntensity: 0.12 }))); }
  // ---- the arches: two legs of what the mice had (crates, a drum, a girder), a girder across, a crystal lamp on each top,
  // a banner hung under the crossbar; the start's is bigger, with a chequered banner and the board
  const scrap = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.35, emissive: 0x1c2026, emissiveIntensity: 0.5 });
  const crystal = new THREE.MeshStandardMaterial({ color: 0x8dffb4, emissive: 0x3dff86, emissiveIntensity: 1.1, roughness: 0.15, metalness: 0.1, flatShading: true });
  const gl = []; let board = null;
  for (const G of gates()) {
    const parts = [], cr = [], yaw = Math.atan2(G.px, G.pz);
    const base = s => { const x = G.x + G.px * s * G.half, z = G.z + G.pz * s * G.half; return [x, H(x, z), z]; };
    for (const s of [-1, 1]) {
      const [x, y, z] = base(s); let h = y;
      // a stack: a crate, a drum, a crate turned, a smaller crate (each a little askew), to the height of the arch
      const pieces = G.main ? [['c', 1.3, 1.0], ['d', 0.9, 1.0], ['c', 1.2, 1.2], ['d', 0.8, 1.0], ['c', 1.0, 0.9]] : [['c', 1.1, 1.0], ['d', 0.8, 0.9], ['c', 1.0, 1.0], ['c', 0.8, 0.9]];
      pieces.forEach(([kind, w, hh], j) => {
        const q = kind === 'c' ? new THREE.BoxGeometry(w, hh, w) : new THREE.CylinderGeometry(w / 2, w / 2, hh, 14);
        q.rotateY(yaw + (j % 2 ? 0.25 : -0.12) * s); q.translate(x, h + hh / 2, z); parts.push(paint(q, kind === 'c' ? [0x8a6a40, 0x6f7a84, 0x9a5a3a][j % 3] : [0xc0c6cc, 0xd8a838, 0x5a8fb0][j % 3]));
        if (kind === 'd') for (const dy of [-hh * 0.3, hh * 0.3]) { const r = new THREE.TorusGeometry(w / 2 + 0.01, 0.025, 4, 18).rotateX(Math.PI / 2).translate(x, h + hh / 2 + dy, z); parts.push(paint(r, 0x3a3f46)); }
        h += hh;
      });
      // a crystal lamp on top: a cluster of green points
      for (let k = 0; k < 4; k++) { const c = new THREE.ConeGeometry(0.16 - k * 0.025, 0.9 - k * 0.15, 6); c.rotateZ((k - 1.5) * 0.28); c.rotateY(k * 1.7); c.translate(x, h + 0.38, z); cr.push(c); }
      G['top' + s] = h;
    }
    // the girder across, with its holes punched along it, and the banner under it
    const [ax, , az] = base(-1), [bx, , bz] = base(1), top = Math.min(G['top-1'], G['top1']) - 0.15, L = Math.hypot(bx - ax, bz - az) + 0.8;
    const gird = new THREE.BoxGeometry(0.42, 0.5, L); gird.rotateY(yaw); gird.translate((ax + bx) / 2, top, (az + bz) / 2); parts.push(paint(gird, 0x9aa3ab));
    for (let k = -4; k <= 4; k++) { const hole = new THREE.CylinderGeometry(0.11, 0.11, 0.44, 10).rotateZ(Math.PI / 2); hole.rotateY(yaw + Math.PI / 2); hole.translate((ax + bx) / 2 + G.px * k * L / 10, top, (az + bz) / 2 + G.pz * k * L / 10); parts.push(paint(hole, 0x2a2e33)); }
    const tex = canvasTex(1024, 192, (x, w, h) => {
      if (G.main) { const sq = 32; for (let yy = 0; yy < h; yy += sq) for (let xx = 0; xx < w; xx += sq) { x.fillStyle = ((xx + yy) / sq) % 2 ? '#111' : '#f4f4f0'; x.fillRect(xx, yy, sq, sq); } x.fillStyle = 'rgba(10,12,16,.82)'; x.fillRect(90, 36, w - 180, h - 72); }
      else { x.fillStyle = '#0d1a14'; x.fillRect(0, 0, w, h); x.strokeStyle = '#6dff9e'; x.lineWidth = 8; x.strokeRect(8, 8, w - 16, h - 16); }
      x.fillStyle = G.main ? '#fff3cf' : '#c9ffd6'; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = 92; do { x.font = `700 ${s}px "Iowan Old Style", Palatino, Georgia, serif`; s -= 2; } while (x.measureText(G.label).width > w - 240 && s > 30); x.fillText(G.label, w / 2, h / 2 + 4);
      // a mouse's paw print each end
      for (const px of [60, w - 60]) { x.fillStyle = '#6dff9e'; x.beginPath(); x.ellipse(px, h / 2 + 12, 16, 13, 0, 0, TAU); x.fill(); for (const [dx, dy] of [[-18, -10], [-7, -22], [7, -22], [18, -10]]) { x.beginPath(); x.arc(px + dx, h / 2 + dy, 6, 0, TAU); x.fill(); } }
    });
    // two faces back to back, so it reads the right way round from either side
    const banGeo = new THREE.PlaneGeometry(L - 1.2, (L - 1.2) * 192 / 1024), banMat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.95, 0.95, 0.95) });
    for (const turn of [-1, 1]) { const ban = new THREE.Mesh(banGeo, banMat); ban.position.set((ax + bx) / 2 + G.tx * turn * 0.02, top - 0.3 - (L - 1.2) * 96 / 1024, (az + bz) / 2 + G.tz * turn * 0.02); ban.rotation.y = yaw + turn * Math.PI / 2; g.add(ban); }
    gl.push(...parts); g.add(new THREE.Mesh(mergeGeometries(cr), crystal));
    if (G.main) {
      // the board beside the arch: your lap, your best, on a screen the mice wired up
      const bw = 2.6, bh = 1.3, [x, y, z] = base(1), bxp = x + G.px * 1.6 - G.tx * 1.2, bzp = z + G.pz * 1.6 - G.tz * 1.2;
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), new THREE.MeshBasicMaterial({ map: tx }));
      const bg = new THREE.Group(); bg.position.set(bxp, y, bzp); bg.rotation.y = Math.atan2(-G.tx, -G.tz); g.add(bg);
      scr.position.set(0, 2.6, 0.08); bg.add(scr);
      const frame = [new THREE.BoxGeometry(bw + 0.2, bh + 0.2, 0.12).translate(0, 2.6, 0), new THREE.BoxGeometry(0.14, 2.0, 0.14).translate(-bw / 3, 1.0, -0.05), new THREE.BoxGeometry(0.14, 2.0, 0.14).translate(bw / 3, 1.0, -0.05)];
      bg.add(new THREE.Mesh(mergeGeometries(frame.map(q => paint(q, 0x2a2e33))), scrap));
      P.obstacles.push({ x0: bxp - 1.5, x1: bxp + 1.5, z0: bzp - 1.5, z1: bzp + 1.5, y0: -1, y1: y + 3.4, track: true });
      board = { cv, tx, ctx: cv.getContext('2d'), stand: { x: bxp, z: bzp, y }, last: '' };
      // the stands: a low bank of crates either side of the arch, outside the way, where the crowd sits
      G.stands = [-1, 1].map(s => ({ x: G.x + G.px * s * (G.half + 2.6) + G.tx * 1.5, z: G.z + G.pz * s * (G.half + 2.6) + G.tz * 1.5, face: { x: G.x, z: G.z } }));
      for (const st of G.stands) { const q = new THREE.BoxGeometry(3.6, 0.5, 1.4); q.rotateY(yaw + Math.PI / 2); q.translate(st.x, H(st.x, st.z) + 0.25, st.z); gl.push(paint(q, 0x6f7a84)); }
      g.userData.main = G;
    }
  }
  g.add(new THREE.Mesh(mergeGeometries(gl), scrap));
  // ---- the start: a chequered line across the way
  { const s = S[0], tex = canvasTex(256, 32, (x, w, h) => { const sq = 16; for (let yy = 0; yy < h; yy += sq) for (let xx = 0; xx < w; xx += sq) { x.fillStyle = ((xx + yy) / sq) % 2 ? '#111' : '#f4f4f0'; x.fillRect(xx, yy, sq, sq); } });
    const line = new THREE.Mesh(new THREE.PlaneGeometry(LANE * 2, 0.5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    line.position.set(s.x, H(s.x, s.z) + 0.09, s.z); line.rotation.y = Math.atan2(s.tx, s.tz); line.renderOrder = 2; g.add(line); }
  const main = g.userData.main;
  return {
    group: g, board, stands: main ? main.stands : [],
    /** Write the board: lap time and best, in seconds (null: none). */
    show(lap, best, on) {
      if (!board) return; const t = s => (s == null ? '–:––.–' : `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`), key = `${on ? 1 : 0}|${t(lap)}|${t(best)}`;
      if (key === board.last) return; board.last = key;
      const x = board.ctx, w = 512, h = 256; x.fillStyle = '#06110b'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2f6a45'; x.lineWidth = 6; x.strokeRect(6, 6, w - 12, h - 12);
      x.fillStyle = '#6dff9e'; x.textAlign = 'left'; x.font = '700 30px ui-monospace, Menlo, monospace'; x.fillText(on ? 'ON A LAP' : 'THE MOUSE TRACK', 28, 52);
      x.font = '700 64px ui-monospace, Menlo, monospace'; x.fillStyle = '#e8fff0'; x.fillText(t(lap), 28, 136);
      x.font = '700 32px ui-monospace, Menlo, monospace'; x.fillStyle = '#ffd27a'; x.fillText('BEST ' + t(best), 28, 206);
      board.tx.needsUpdate = true;
    },
  };
}

// ---------------------------------------------------------------- the time --
// Over the start line forwards, and the lap begins; round past the three arches in order and over it again, and the lap
// is done. Off the way for long (more than a lane's width out) and the lap is dropped, quietly.
export class Track {
  constructor() { this.i = -1; this.on = false; this.t = 0; this.best = null; this.last = null; this.next = 0; this.off = 0; this.events = []; try { const b = +localStorage.getItem('after-hours.moontrack'); if (b > 0) this.best = b; } catch { /* none */ } }
  update(dt, x, z, y) {
    const S = samples(), n = S.length, q = nearest(x, z, this.i), prev = this.i;
    this.i = q.i;
    const near = q.d < LANE + 1.5 && y < 40;
    if (this.on) { this.t += dt; if (!near) { this.off += dt; if (this.off > 4) { this.on = false; this.events.push({ kind: 'lost' }); } } else this.off = 0; }
    if (!near || prev < 0) return;
    const step = ((q.i - prev + n + n / 2) % n) - n / 2;      // signed samples moved since last frame
    // the arches in order: 1 (the Rim Turn), 2 (the Bowl), 3 (Home)
    const at = [0.27, 0.55, 0.8].map(u => Math.round(u * n));
    if (this.on && this.next < 3 && step > 0 && crossed(prev, q.i, at[this.next], n)) { this.next++; this.events.push({ kind: 'gate', n: this.next }); }
    // the line
    if (step > 0 && crossed(prev, q.i, 0, n)) {
      if (this.on && this.next >= 3) {
        const lap = this.t; this.last = lap; const isBest = this.best == null || lap < this.best; if (isBest) { this.best = lap; try { localStorage.setItem('after-hours.moontrack', String(lap.toFixed(2))); } catch { /* fine */ } }
        this.events.push({ kind: 'lap', lap, best: isBest });
      } else if (!this.on) this.events.push({ kind: 'start' });
      this.on = true; this.t = 0; this.next = 0; this.off = 0;
    }
  }
  /** Where a pacing saucer is, `k` seconds' worth of a fast lap ahead of the toy (k may be negative), and up. */
  pace(k, lapT = 34) { const S = samples(), n = S.length, i = (this.i < 0 ? 0 : this.i) + Math.round(k / lapT * n), s = S[((i % n) + n) % n]; return { x: s.x, z: s.z, tx: s.tx, tz: s.tz }; }
}
function crossed(a, b, mark, n) { const da = ((mark - a) % n + n) % n, db = ((b - a) % n + n) % n; return da > 0 && da <= db; }
