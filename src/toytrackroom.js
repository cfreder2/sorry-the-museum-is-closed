// The orange track's room: what makes the Railway-side range a race day and not a dark store with a track in it. Built by
// src/toytrack.js with the track (a few milliseconds at a time), into the track's own group, so it is drawn only when the
// track is.
//
// The room's fit-out is dealt and not built (src/furnish.js), and with it went its strip lights. So:
//   * its walls are painted (the room's own wall material: a toy-box blue, the ceiling white), and its working lights, the
//     ones every back room has (src/lights.js), come on by themselves the first time the toy comes to it (toytrack.js);
//   * strip lights along both long walls, each washing the wall under it as a picture lamp washes a gallery's
//     (src/textures.js lampWash, as src/museum.js);
//   * round the walls a race-day dado (kerb, yellow, a chequered band) and banners over it; bunting across the room;
//   * against the walls, out of the way of the course: grandstands full of tiny spectators, tyre stacks, cones, a pit
//     under an awning, and a podium inside the north bend.
// All of it is self-lit in its own colour, as everything in the building is, brought up by the room's working lights. Five
// draws for the lot: the painted things (one texture), the coloured things (vertex colours), the tubes, the washes.
//
// Kept clear: the course and what holds it up (they are the track's solids, plan.obstacles), the doorways and the way in
// from them to the start gate (the north-west corner), the floor where the boxes come down after the box jump (the
// south-west quarter: they come to rest at x 75.5-80, z 92.5-102.9), the glass jump's shards (the east side by the glass).
// What stands on the floor is solid (added to the track's own solids).

import * as THREE from 'three';
import { LOWMEM } from './budget.js';
import { wallPoint } from './plan.js';

const PX = 256;                                   // atlas pixels to the metre for the dado
const DADO = 1.1;                                 // its height
const BW = 2.4, BH = 1.2, BY = 1.65;               // a banner: width, height, its foot
const AW = 2048, AH = 1024;                       // the atlas
const BANNERS = 8, CELL = [480, 240];              // banner cells: 4 to a row, two rows, from y 320
const COL = { red: 0xe0261c, yellow: 0xffc21a, blue: 0x1f6fe0, green: 0x1fae4a, white: 0xf4f4f0, orange: 0xff6a10, black: 0x18181a, purple: 0x8a3ad8, pink: 0xff5fa8, cyan: 0x22c8e8 };
const SHIRTS = [COL.red, COL.yellow, COL.blue, COL.green, COL.white, COL.orange, COL.purple, COL.pink, COL.cyan, 0x2a2a30];
const SKIN = [0xf0c8a0, 0xd8a070, 0xa86e44, 0x6e4426, 0xffd8b8];

// ------------------------------------------------------------------ the atlas
// The dado (a metre of it), eight banners, and the podium's numbers, on one sheet.
function atlas() {
  const cv = document.createElement('canvas'); cv.width = AW; cv.height = AH;
  const c = cv.getContext('2d');
  c.fillStyle = '#808080'; c.fillRect(0, 0, AW, AH);
  // ---- the dado: a metre wide, DADO high. Kerb at the foot (red and white, a quarter metre each), yellow, a chequered
  // band (two rows of 12.5 cm squares), a white line along its top.
  {
    const W = PX, H = Math.round(DADO * PX), y = m => H - m * PX;      // (m: metres up from the floor)
    c.fillStyle = '#ffc21a'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#f4f4f0' : '#e0261c'; c.fillRect(i * W / 4, y(0.2), W / 4, 0.2 * PX); }
    c.fillStyle = '#1a1a1a'; c.fillRect(0, y(0.215), W, 0.015 * PX);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) % 2 ? '#141414' : '#f4f4f0'; c.fillRect(i * 32, y(1.06) + j * 32, 32, 32); }
    c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, W, y(1.06));
    c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, y(0.82), W, 3);
    // a few scuffs: a toy has been along here
    let a = 7; const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
    for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(40,30,20,${0.04 + r() * 0.06})`; c.fillRect(r() * W, y(0.22 + r() * 0.5), 3 + r() * 14, 1 + r() * 2); }
  }
  // ---- the banners
  for (let b = 0; b < BANNERS; b++) {
    const [w, h] = CELL, x0 = (b % 4) * 512 + 16, y0 = 320 + Math.floor(b / 4) * 256 + 8;
    c.save(); c.translate(x0, y0); c.beginPath(); c.rect(0, 0, w, h); c.clip();
    banner(c, b, w, h);
    c.restore();
  }
  // ---- the podium's numbers: 1, 2, 3, white on blue, red and green
  for (let i = 0; i < 3; i++) {
    const x0 = i * 160 + 16, y0 = 848;
    c.fillStyle = ['#1f6fe0', '#e0261c', '#1fae4a'][i]; c.fillRect(x0, y0, 128, 128);
    c.fillStyle = '#ffc21a'; c.fillRect(x0, y0, 128, 10); c.fillRect(x0, y0 + 118, 128, 10);
    c.fillStyle = '#fff'; c.font = 'bold 88px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(i + 1), x0 + 64, y0 + 70);
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
const star = (c, x, y, r1, r2, n = 5, rot = -Math.PI / 2) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1, a = rot + i * Math.PI / n; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); };
const checkers = (c, x0, y0, w, h, s, a = '#141414', b = '#f4f4f0') => { for (let i = 0; i * s < w; i++) for (let j = 0; j * s < h; j++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(x0 + i * s, y0 + j * s, Math.min(s, w - i * s), Math.min(s, h - j * s)); } };
// No words on any of them: pictures a seven year old reads at a glance.
function banner(c, b, w, h) {
  const edge = col => { c.fillStyle = col; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14); };
  if (b === 0) {             // the chequered flag, waving
    c.fillStyle = '#e0261c'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { const x = 40 + i * 25, wv = Math.sin(i * 0.55) * 12; c.fillStyle = (i + j) % 2 ? '#141414' : '#f4f4f0'; c.fillRect(x, 20 + j * 25 + wv, 25, 25); }
    edge('#ffc21a');
  } else if (b === 1) {      // a lightning bolt on blue
    c.fillStyle = '#1f6fe0'; c.fillRect(0, 0, w, h);
    for (let i = -4; i < 14; i++) { c.fillStyle = 'rgba(255,255,255,0.10)'; c.beginPath(); c.moveTo(i * 44, h); c.lineTo(i * 44 + 22, h); c.lineTo(i * 44 + 22 + h * 0.5, 0); c.lineTo(i * 44 + h * 0.5, 0); c.fill(); }
    c.fillStyle = '#ffc21a'; c.strokeStyle = '#141414'; c.lineWidth = 8;
    c.beginPath(); c.moveTo(270, 18); c.lineTo(170, 132); c.lineTo(236, 132); c.lineTo(196, 224); c.lineTo(318, 96); c.lineTo(250, 96); c.lineTo(296, 18); c.closePath(); c.stroke(); c.fill();
    for (const [x, y, r] of [[80, 70, 22], [400, 170, 18], [120, 180, 12], [380, 60, 14]]) { star(c, x, y, r, r * 0.45); c.fillStyle = '#fff'; c.fill(); }
    edge('#141414');
  } else if (b === 2) {      // flames
    c.fillStyle = '#141414'; c.fillRect(0, 0, w, h);
    for (const [col, k] of [['#e0261c', 1], ['#ff6a10', 0.78], ['#ffc21a', 0.52]]) {
      c.fillStyle = col; c.beginPath(); c.moveTo(0, h * (1 - 0.45 * k) / 2 + 30);
      for (let i = 0; i < 5; i++) { const y = h / 2 + (i - 2) * 38 * k, L = (w - 40) * k * (0.75 + 0.25 * Math.sin(i * 2.1)); c.quadraticCurveTo(L * 0.6, y - 30 * k, L, y - 6); c.quadraticCurveTo(L * 0.55, y + 8, 0, y + 20 * k); }
      c.closePath(); c.fill();
    }
    edge('#ff6a10');
  } else if (b === 3) {      // a racing number in a roundel, stripes behind
    c.fillStyle = '#f4f4f0'; c.fillRect(0, 0, w, h);
    for (const [y, col] of [[70, '#e0261c'], [104, '#1f6fe0'], [138, '#e0261c']]) { c.fillStyle = col; c.fillRect(0, y, w, 26); }
    c.fillStyle = '#141414'; c.beginPath(); c.arc(w / 2, h / 2, 100, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, h / 2, 90, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#141414'; c.font = 'italic bold 150px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('7', w / 2 + 4, h / 2 + 10);
    edge('#141414');
  } else if (b === 4) {      // chevrons, pointing the way the cars go (to the left as you look at a wall: the course runs round anticlockwise)
    c.fillStyle = '#141414'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffc21a';
    for (let i = 0; i < 5; i++) { const x = 40 + i * 88; c.beginPath(); c.moveTo(x + 60, 22); c.lineTo(x, h / 2); c.lineTo(x + 60, h - 22); c.lineTo(x + 100, h - 22); c.lineTo(x + 40, h / 2); c.lineTo(x + 100, 22); c.closePath(); c.fill(); }
  } else if (b === 5) {      // a star burst
    c.fillStyle = '#e0261c'; c.fillRect(0, 0, w, h);
    c.save(); c.translate(w / 2, h / 2); for (let i = 0; i < 24; i++) { c.rotate(Math.PI / 12); c.fillStyle = i % 2 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(400, -50); c.lineTo(400, 50); c.fill(); } c.restore();
    star(c, w / 2, h / 2 + 6, 112, 50); c.fillStyle = '#ffc21a'; c.fill(); c.lineWidth = 7; c.strokeStyle = '#141414'; c.stroke();
    star(c, w / 2, h / 2 + 6, 46, 21); c.fillStyle = '#fff'; c.fill();
    edge('#ffc21a');
  } else if (b === 6) {      // two chequered flags, crossed
    c.fillStyle = '#ffc21a'; c.fillRect(0, 0, w, h);
    for (const sd of [-1, 1]) {
      c.save(); c.translate(w / 2, h - 20); c.rotate(sd * 0.55);
      c.fillStyle = '#5a3a1a'; c.fillRect(-5, -210, 10, 210);
      c.save(); c.translate(sd > 0 ? 5 : -125, -210); checkers(c, 0, 0, 120, 84, 20.5); c.restore();
      c.restore();
    }
    edge('#e0261c');
  } else {                   // a trophy
    c.fillStyle = '#1fae4a'; c.fillRect(0, 0, w, h);
    checkers(c, 0, 0, w, 24, 24); checkers(c, 0, h - 24, w, 24, 24);
    c.fillStyle = '#ffc21a'; c.strokeStyle = '#7a5a00'; c.lineWidth = 6;
    c.beginPath(); c.moveTo(w / 2 - 62, 42); c.lineTo(w / 2 + 62, 42); c.quadraticCurveTo(w / 2 + 60, 140, w / 2 + 12, 150); c.lineTo(w / 2 + 12, 176); c.lineTo(w / 2 + 40, 196); c.lineTo(w / 2 - 40, 196); c.lineTo(w / 2 - 12, 176); c.lineTo(w / 2 - 12, 150); c.quadraticCurveTo(w / 2 - 60, 140, w / 2 - 62, 42); c.closePath(); c.fill(); c.stroke();
    for (const sd of [-1, 1]) { c.beginPath(); c.arc(w / 2 + sd * 66, 84, 30, sd > 0 ? -1.4 : Math.PI - 1.7, sd > 0 ? 1.7 : Math.PI + 1.4, sd < 0); c.lineWidth = 12; c.strokeStyle = '#ffc21a'; c.stroke(); }
    c.fillStyle = '#7a5a00'; c.fillRect(w / 2 - 54, 196, 108, 18);
    for (const [x, y] of [[90, 80], [390, 80], [110, 170], [370, 170]]) { star(c, x, y, 24, 10); c.fillStyle = '#fff'; c.fill(); }
  }
}
const bannerUV = b => { const x0 = (b % 4) * 512 + 16, y0 = 320 + Math.floor(b / 4) * 256 + 8; return [x0 / AW, 1 - (y0 + CELL[1]) / AH, (x0 + CELL[0]) / AW, 1 - y0 / AH]; };
const numberUV = i => { const x0 = i * 160 + 16, y0 = 848; return [x0 / AW, 1 - (y0 + 128) / AH, (x0 + 128) / AW, 1 - y0 / AH]; };

// ------------------------------------------------------------------ geometry
// Triangles gathered by material: positions, normals, and a colour (vertex colours) or uvs (the atlas).
class Bag {
  constructor(uv) { this.uv = uv; this.p = []; this.n = []; this.c = []; this.t = []; }
  // a THREE geometry, moved by matrix m, all in colour hex (or, with uv, its own uvs)
  geo(g, m, hex) {
    const q = g.index ? g.toNonIndexed() : g; if (m) q.applyMatrix4(m);
    const P = q.attributes.position.array, N = q.attributes.normal.array, col = hex != null ? new THREE.Color(hex) : null;
    for (let i = 0; i < P.length; i++) { this.p.push(P[i]); this.n.push(N[i]); }
    if (col) for (let i = 0; i < P.length / 3; i++) this.c.push(col.r, col.g, col.b);
    if (q !== g) q.dispose(); g.dispose();
  }
  box(x0, x1, y0, y1, z0, z1, hex) { this.geo(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), null, hex); }
  // a quad a b c d (counter-clockwise from its front), with uvs or a colour
  quad(a, b, c, d, nrm, uvs, hex) {
    for (const [v, k] of [[a, 0], [b, 1], [c, 2], [a, 0], [c, 2], [d, 3]]) { this.p.push(v.x, v.y, v.z); this.n.push(nrm[0], nrm[1], nrm[2]); if (uvs) this.t.push(uvs[k][0], uvs[k][1]); }
    if (hex != null) { const col = new THREE.Color(hex); for (let i = 0; i < 6; i++) this.c.push(col.r, col.g, col.b); }
  }
  tri(a, b, c, hex) {
    const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, vx = c.x - a.x, vy = c.y - a.y, vz = c.z - a.z;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const col = new THREE.Color(hex);
    for (const v of [a, b, c]) { this.p.push(v.x, v.y, v.z); this.n.push(nx, ny, nz); this.c.push(col.r, col.g, col.b); }
  }
  mesh(mat, name) {
    if (!this.p.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    if (this.c.length) g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    if (this.t.length) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.t, 2));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.name = name; m.matrixAutoUpdate = false; m.updateMatrix();
    return m;
  }
}

// Self-lit in its own vertex colour (as src/lights.js's switch plates are), at the material's emissiveIntensity.
function colourLit(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0.3, ...o });
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\n  totalEmissiveRadiance *= vColor.rgb;\n#endif'); };
  return m;
}

// ------------------------------------------------------------------ the room
// k: the feature kit. o: { R (the room), solids (the track's: what stands on the floor is added), rnd }.
// Returns { meshes, level(k) }: level sets how brightly it shows, by the room's working lights (0 to 1).
export function* dressRoom(k, o) {
  const R = o.R, solids = o.solids, rnd = o.rnd, V = (x, y, z) => new THREE.Vector3(x, y, z), H = R.h;
  const box = (x0, x1, z0, z1, y1) => solids.push({ x0, x1, y0: 0, y1, z0, z1 });
  const tex = atlas();
  const M = {
    paint: new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.3, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }),
    colour: colourLit({ side: THREE.DoubleSide }),
    tube: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    wash: new THREE.MeshBasicMaterial({ map: washTex(), color: 0x000000, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, fog: false }),
  };
  const paint = new Bag(true), col = new Bag(false), tube = new Bag(false), wash = new Bag(true);

  // ---- the walls: painted, and the ceiling white (the room's own material: src/museum.js, src/finish.js roomShade)
  const st = k.museum.rooms[R.id];
  if (st) {
    const blue = new THREE.Color(0x2a7fe8);
    st.wallMat.color.copy(blue); st.wallMat.emissive.copy(blue);
    const sh = st.wallMat.userData.shade; if (sh && sh.uCeilK) sh.uCeilK.value.set(0.54, 0.55, 0.57, 1);
    st.trimMat.color.set(0xf4f4f0);
  }
  // Each wall, seen from inside: `right` is along it to the right, t metres from its left end; and where on it is kept clear
  // (the doorways and their stone, the light switches).
  const plates = (k.G.lights && k.G.lights.byRoom && k.G.lights.byRoom[R.id]) || [];
  const walls = k.plan.walls.filter(w => w.room.id === R.id).map(w => {
    const right = [w.nz, -w.nx], sgn = w.horiz ? right[0] : right[1], L = w.hi - w.lo;      // (right = (nz, 0, -nx): the way a person facing the wall from inside reads)
    const tOf = u => (sgn > 0 ? u - w.lo : w.hi - u), uOf = t => (sgn > 0 ? w.lo + t : w.hi - t);
    const keep = [...w.openings.map(q => [Math.min(tOf(q.lo), tOf(q.hi)) - 0.32, Math.max(tOf(q.lo), tOf(q.hi)) + 0.32, q.y + q.h + 0.45]), ...plates.filter(s => s.wall === w).map(s => [tOf(s.u) - 0.24, tOf(s.u) + 0.24, 1.45])];
    const P = (t, y, off) => { const p = wallPoint(w, uOf(t), R.y + y, off); return V(p.x, p.y, p.z); };
    return { w, L, P, keep, n: [w.nx, 0, w.nz], side: w.side };
  });
  // The stretches of a wall from t0 to t1 that miss what is kept clear below height y.
  const clearOf = (W, t0, t1, y) => {
    let out = [[t0, t1]];
    for (const [a, b, top] of W.keep) { if (top <= 0 || y > top) continue; out = out.flatMap(([p, q]) => (b <= p || a >= q ? [[p, q]] : [...(a > p ? [[p, a]] : []), ...(b < q ? [[b, q]] : [])])); }
    return out.filter(([p, q]) => q - p > 0.05);
  };
  // ---- the dado, all round, a metre of the sheet at a time
  const du = PX / AW, dv = Math.round(DADO * PX) / AH;
  for (const W of walls) {
    for (const [a, b] of clearOf(W, 0, W.L, 0.1)) {
      for (let t = a; t < b - 1e-3; t += 1) {
        const t1 = Math.min(b, t + 1), f = t1 - t;
        paint.quad(W.P(t, 0.0, 0.006), W.P(t1, 0.0, 0.006), W.P(t1, DADO, 0.006), W.P(t, DADO, 0.006), W.n, [[0, 1 - dv], [du * f, 1 - dv], [du * f, 1], [0, 1]]);
      }
    }
  }
  yield;
  // ---- banners over it: along the long walls every 5.4 m or so, two on each end wall; each where nothing is kept clear
  let bn = 0;
  const hang = (W, t, b) => {
    if (t - BW / 2 < 0.2 || t + BW / 2 > W.L - 0.2) return false;
    if (W.keep.some(([a, c, top]) => t + BW / 2 > a && t - BW / 2 < c && top > BY)) return false;
    const [u0, v0, u1, v1] = bannerUV(b);
    paint.quad(W.P(t - BW / 2, BY, 0.012), W.P(t + BW / 2, BY, 0.012), W.P(t + BW / 2, BY + BH, 0.012), W.P(t - BW / 2, BY + BH, 0.012), W.n, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
    // its two eyelets and a cord up to the picture rail
    for (const sd of [-1, 1]) { const p = W.P(t + sd * (BW / 2 - 0.12), BY + BH - 0.1, 0.016); col.box(p.x - 0.02, p.x + 0.02, p.y - 0.02, p.y + 0.02, p.z - 0.02, p.z + 0.02, 0xc8ccd4); }
    return true;
  };
  for (const W of walls) {
    if (W.L > 20) { const n = Math.round(W.L / 5.4); for (let i = 0; i < n; i++) if (hang(W, W.L * (i + 0.5) / n, [0, 1, 4, 2, 3, 6, 4, 5, 7][(bn + i) % 9])) {} bn += 3; }
    else for (const f of [0.27, 0.73]) { if (!hang(W, W.L * f, [6, 0, 7, 5][bn % 4])) hang(W, W.L * f + (f < 0.5 ? 1.6 : -1.6), [6, 0, 7, 5][bn % 4]); bn++; }
  }
  yield;
  // ---- strip lights along both long walls, and the wash each throws down the wall under it
  {
    const long = walls.filter(W => W.L > 20);
    for (const W of long) {
      const n = Math.round(W.L / 2.9);
      for (let i = 0; i < n; i++) {
        const t = W.L * (i + 0.5) / n, a = W.P(t - 0.9, H, 0.56), b = W.P(t + 0.9, H, 0.56);
        const x0 = Math.min(a.x, b.x) - (W.w.horiz ? 0 : 0.11), x1 = Math.max(a.x, b.x) + (W.w.horiz ? 0 : 0.11), z0 = Math.min(a.z, b.z) - (W.w.horiz ? 0.11 : 0), z1 = Math.max(a.z, b.z) + (W.w.horiz ? 0.11 : 0);
        col.box(x0, x1, H - 0.1, H - 0.004, z0, z1, 0xe8e8e4);                                                   // the housing
        const g = W.w.horiz ? [0.03, 0] : [0, 0.03];
        tube.box(x0 + g[0] + (W.w.horiz ? 0 : 0.03), x1 - g[0] - (W.w.horiz ? 0 : 0.03), H - 0.118, H - 0.1, z0 + g[1] + (W.w.horiz ? 0.03 : 0), z1 - g[1] - (W.w.horiz ? 0.03 : 0));      // the diffuser
        for (const sd of [-1, 1]) { const p = W.P(t + sd * 0.9, H - 0.06, 0.56); col.box(p.x - 0.03, p.x + 0.03, H - 0.11, H - 0.002, p.z - 0.03, p.z + 0.03, 0x9a9ea4); }      // its end caps
        if (W.keep.some(([p, q, top]) => t + 1.5 > p && t - 1.5 < q && top > 1.2)) continue;      // (no wash over a doorway)
        wash.quad(W.P(t - 1.5, DADO - 0.05, 0.02), W.P(t + 1.5, DADO - 0.05, 0.02), W.P(t + 1.5, H - 0.02, 0.02), W.P(t - 1.5, H - 0.02, 0.02), W.n, [[0, 0], [1, 0], [1, 1], [0, 1]]);
      }
    }
  }
  yield;
  // ---- bunting: strings across the room, wall to wall, sagging, a pennant every 30 cm
  {
    const PEN = [COL.red, COL.yellow, COL.blue, COL.green, COL.white, COL.orange];
    for (const z of [64.4, 69.3, 79.4, 85.1, 90.9, 96.6, 101.7]) {
      const xa = R.x0 + 0.05, xb = R.x1 - 0.05, top = H - 0.2, sag = 0.4, yAt = x => top - sag * (1 - ((2 * (x - xa)) / (xb - xa) - 1) ** 2);
      const n = Math.floor((xb - xa) / 0.3);
      for (let i = 0; i < n; i++) { const x0 = xa + i * 0.3, x1 = x0 + 0.3; col.quad(V(x0, yAt(x0), z), V(x1, yAt(x1), z), V(x1, yAt(x1) + 0.012, z), V(x0, yAt(x0) + 0.012, z), [0, 0, 1], null, 0x303034); }
      for (let i = 0; i < n; i++) {
        const xm = xa + (i + 0.5) * 0.3, a = xm - 0.11, b = xm + 0.11, c = PEN[i % PEN.length], tilt = (rnd() - 0.5) * 0.04;
        col.tri(V(a, yAt(a), z), V(b, yAt(b), z), V(xm + tilt * 3, yAt(xm) - 0.27, z + tilt), c);
      }
    }
  }
  yield;
  // ---- along the walls, on the floor
  const wallOf = side => walls.find(W => W.side === side);
  // A grandstand against wall W from t0 to t1: four tiers, a seat rail on each, spectators on them, a striped roof on
  // posts over it. Solid as a block.
  const stand = (W, t0, t1) => {
    const D = 0.18, rise = 0.12, tiers = 4, deep = D * tiers + 0.06, n = W.n;
    const at = (t, y, d) => W.P(t, y, d);
    const blk = (ta, tb, ya, yb, da, db, hex) => { const p = at(ta, ya, da), q = at(tb, yb, db); col.box(Math.min(p.x, q.x), Math.max(p.x, q.x), ya, yb, Math.min(p.z, q.z), Math.max(p.z, q.z), hex); };
    for (let i = 0; i < tiers; i++) {
      const d0 = (tiers - 1 - i) * D, top = (i + 1) * rise;
      blk(t0, t1, 0, top, d0, d0 + D, i % 2 ? 0x2c5fb8 : 0x3a74d0);
      blk(t0, t1, top, top + 0.012, d0 + D - 0.05, d0 + D, [COL.red, COL.yellow, COL.white, COL.red][i]);
      // spectators: some seats empty, some standing up and cheering
      const per = LOWMEM ? 0.3 : 0.17;
      for (let t = t0 + 0.12; t < t1 - 0.08; t += per) {
        if (rnd() < 0.18) continue;
        const up = rnd() < 0.22, tt = t + (rnd() - 0.5) * 0.04, d = d0 + D * 0.45, y = top, shirt = SHIRTS[Math.floor(rnd() * SHIRTS.length)], skin = SKIN[Math.floor(rnd() * SKIN.length)];
        const bh = up ? 0.13 : 0.09;
        blk(tt - 0.04, tt + 0.04, y, y + bh, d - 0.03, d + 0.03, shirt);
        blk(tt - 0.028, tt + 0.028, y + bh, y + bh + 0.055, d - 0.026, d + 0.026, skin);
        if (rnd() < 0.5) blk(tt - 0.03, tt + 0.03, y + bh + 0.045, y + bh + 0.065, d - 0.03, d + 0.03, SHIRTS[Math.floor(rnd() * SHIRTS.length)]);      // a cap
        if (up) for (const sd of [-1, 1]) blk(tt + sd * 0.045 - 0.012, tt + sd * 0.045 + 0.012, y + bh - 0.02, y + bh + 0.08, d - 0.012, d + 0.012, shirt);      // arms up
      }
    }
    // the roof: posts at the front, a canopy in red and white stripes
    for (let t = t0 + 0.05; t <= t1 - 0.04; t += Math.max(0.5, (t1 - t0 - 0.1) / Math.ceil((t1 - t0) / 2.2))) blk(t - 0.02, t + 0.02, 0, 0.98, deep - 0.04, deep, 0xd8dce4);
    const yb = 1.08, yf = 0.98, sw = 0.3;
    for (let t = t0, i = 0; t < t1 - 1e-3; t += sw, i++) {
      const ta = t, tb = Math.min(t1, t + sw), c = i % 2 ? COL.white : COL.red;
      col.quad(at(ta, yf, deep + 0.04), at(tb, yf, deep + 0.04), at(tb, yb, 0), at(ta, yb, 0), [n[0] * 0.1, 1, n[2] * 0.1], null, c);
      col.quad(at(ta, yf - 0.1, deep + 0.04), at(tb, yf - 0.1, deep + 0.04), at(tb, yf, deep + 0.04), at(ta, yf, deep + 0.04), n, null, c);      // its valance
    }
    const p = at(t0, 0, 0), q = at(t1, 0, deep + 0.05); box(Math.min(p.x, q.x), Math.max(p.x, q.x), Math.min(p.z, q.z), Math.max(p.z, q.z), 1.1);
  };
  // A stack of tyres at (x, z), painted ones between black ones.
  const tyre = new THREE.TorusGeometry(0.15, 0.065, 6, 14).rotateX(Math.PI / 2);
  const tyres = (x, z, n, hex = COL.red) => {
    for (let i = 0; i < n; i++) col.geo(tyre.clone(), new THREE.Matrix4().makeRotationY(rnd() * 3).setPosition(x + (rnd() - 0.5) * 0.03, 0.065 + i * 0.125, z + (rnd() - 0.5) * 0.03), i % 2 ? hex : 0x1a1a1c);
    box(x - 0.23, x + 0.23, z - 0.23, z + 0.23, n * 0.13);
  };
  const cone = (x, z) => {
    col.geo(new THREE.ConeGeometry(0.065, 0.24, 10, 1, true), new THREE.Matrix4().setPosition(x, 0.14, z), COL.orange);
    col.geo(new THREE.CylinderGeometry(0.025, 0.037, 0.045, 10, 1, true), new THREE.Matrix4().setPosition(x, 0.155, z), COL.white);
    col.box(x - 0.08, x + 0.08, 0, 0.02, z - 0.08, z + 0.08, 0x1a1a1c);
    box(x - 0.09, x + 0.09, z - 0.09, z + 0.09, 0.26);
  };
  const W = wallOf('w'), E = wallOf('e');
  // (measured on the course as it is laid out in src/toytrackplan.js: x 73.9-89.4, z 61.2-102.9; the skull's block is
  // x 85.5-88.5, z 71.8-75.4; the pretzel's legs reach x 87.8, the boosters' housings 87.9; the loop's post stands at x 75.7)
  if (E) { stand(E, 64.1 - R.z0, 70.7 - R.z0); stand(E, 77.0 - R.z0, 85.1 - R.z0); }
  if (W) stand(W, R.z1 - 80.4, R.z1 - 69.9);      // (the west wall reads from the south end: t runs north)
  // and one standing free in the infield, facing the box jump across the room, a banner on its back (x 82.6-83.4: the
  // boxes come to rest west of x 80, the glass's shards east of 85.5)
  {
    const X = 83.4, Z0 = 86.4, free = { n: [-1, 0, 0], P: (t, y, off) => V(X - off, y, Z0 + t) };
    stand(free, 0, 8.2);
    for (let t = 0.05; t < 8.2; t += 2.025) col.box(X - 0.04, X, 0, 1.08, Z0 + t - 0.02, Z0 + t + 0.02, 0xd8dce4);      // (posts at its back too: no wall holds it up)
    for (const [t, b] of [[2.05, 5], [6.15, 3]]) { const [u0, v0, u1, v1] = bannerUV(b), y0 = 0.08, y1 = 0.92, w = 1.68; paint.quad(V(X + 0.006, y0, Z0 + t + w / 2), V(X + 0.006, y0, Z0 + t - w / 2), V(X + 0.006, y1, Z0 + t - w / 2), V(X + 0.006, y1, Z0 + t + w / 2), [1, 0, 0], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
  }
  yield;
  for (const [x, z, n, c] of [[88.9, 62.0, 4, COL.red], [88.4, 62.0, 3, COL.white], [88.9, 62.5, 2, COL.blue], [88.95, 71.3, 5, COL.white], [88.95, 76.2, 4, COL.red], [74.35, 81.0, 4, COL.red], [74.35, 81.5, 3, COL.white], [74.8, 81.1, 2, COL.blue], [88.95, 86.4, 3, COL.yellow]]) tyres(x, z, n, c);
  for (const [x, z] of [[86.9, 61.75], [86.2, 61.75], [85.5, 61.75], [74.4, 82.2], [74.4, 82.7], [88.95, 85.6], [88.9, 94.4]]) cone(x, z);
  yield;
  // ---- the pit, in the south-east corner: an awning, a tool chest, spare tyres, a jack, a fuel can, a pit board
  {
    const x0 = 87.75, x1 = 89.35, z0 = 98.3, z1 = 102.8;
    for (const [x, z] of [[x0, z0], [x0, z1], [x1, z0], [x1, z1]]) col.box(x - 0.02, x + 0.02, 0, 0.92, z - 0.02, z + 0.02, 0xd8dce4);
    for (let z = z0, i = 0; z < z1 - 1e-3; z += 0.32, i++) { const zb = Math.min(z1, z + 0.32), c = i % 2 ? COL.white : COL.yellow; col.quad(V(x0 - 0.05, 0.92, zb), V(x0 - 0.05, 0.92, z), V(x1, 1.02, z), V(x1, 1.02, zb), [-0.1, 1, 0], null, c); col.quad(V(x0 - 0.05, 0.82, zb), V(x0 - 0.05, 0.82, z), V(x0 - 0.05, 0.92, z), V(x0 - 0.05, 0.92, zb), [-1, 0, 0], null, c); }
    col.box(88.7, 89.3, 0, 0.36, 99.0, 99.5, COL.red); for (let i = 1; i < 4; i++) col.box(88.69, 88.7, i * 0.085, i * 0.085 + 0.01, 99.05, 99.45, 0xc8ccd4);      // the tool chest and its drawers
    col.box(88.7, 89.3, 0.36, 0.38, 99.0, 99.5, 0x2a2a30);
    tyres(88.95, 100.1, 4, COL.yellow); tyres(88.5, 100.6, 2, COL.white); tyres(88.95, 101.0, 3, COL.white);
    col.box(88.1, 88.5, 0, 0.05, 101.9, 102.1, COL.yellow); col.box(88.1, 88.15, 0.05, 0.2, 101.98, 102.02, COL.yellow);      // a jack
    col.box(88.75, 88.95, 0, 0.22, 102.2, 102.4, COL.red); col.box(88.82, 88.88, 0.22, 0.27, 102.26, 102.34, 0x1a1a1c);      // a fuel can
    col.box(88.2, 88.24, 0, 0.7, 98.6, 98.64, 0x606468); col.box(88.0, 88.44, 0.62, 0.9, 98.58, 98.6, COL.black);           // the pit board on its stand
    col.box(88.05, 88.39, 0.66, 0.86, 98.575, 98.58, COL.yellow);
    box(88.6, 89.4, 98.9, 99.6, 0.4); box(87.95, 88.55, 101.8, 102.5, 0.3); box(88.6, 89.4, 102.1, 102.9, 0.3); box(88.1, 88.35, 98.5, 98.7, 0.9);
    for (const [x, z] of [[87.45, 99.7], [87.5, 100.9], [87.6, 102.2]]) cone(x, z);
  }
  yield;
  // ---- the podium, inside the north bend, facing down the room: 2, 1, 3, and the cup on the top step
  {
    const cx = 81.75, cz = 68.6, w = 0.42, d = 0.4;
    for (const [i, dx, h] of [[1, -w, 0.22], [0, 0, 0.32], [2, w, 0.15]]) {
      const x0 = cx + dx - w / 2, x1 = cx + dx + w / 2;
      col.box(x0, x1, 0, h, cz - d / 2, cz + d / 2, 0xf4f4f0);
      col.box(x0, x1, h, h + 0.015, cz - d / 2, cz + d / 2, COL.yellow);
      const [u0, v0, u1, v1] = numberUV(i), s = Math.min(w - 0.06, h - 0.04), ym = h / 2, f = cz + d / 2 + 0.002;
      paint.quad(V(cx + dx - s / 2, ym - s / 2, f), V(cx + dx + s / 2, ym - s / 2, f), V(cx + dx + s / 2, ym + s / 2, f), V(cx + dx - s / 2, ym + s / 2, f), [0, 0, 1], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
    }
    const cup = new THREE.LatheGeometry([[0, 0], [0.07, 0], [0.07, 0.02], [0.025, 0.04], [0.02, 0.1], [0.05, 0.13], [0.085, 0.2], [0.09, 0.26], [0.085, 0.26]].map(([x, y]) => new THREE.Vector2(x, y)), 16);
    col.geo(cup, new THREE.Matrix4().setPosition(cx, 0.335, cz), 0xffc21a);
    for (const sd of [-1, 1]) col.geo(new THREE.TorusGeometry(0.045, 0.01, 5, 12, Math.PI), new THREE.Matrix4().makeRotationZ(sd * Math.PI / 2).setPosition(cx + sd * 0.09, 0.335 + 0.2, cz), 0xffc21a);
    box(cx - 1.5 * w, cx + 1.5 * w, cz - d / 2, cz + d / 2, 0.62);
  }
  // ---- race control, in the middle of the infield (clear of where the boxes come down and the glass's shards land):
  // a white tower, its cab glazed all round, a chequered flag over it; tyres and cones round its foot
  {
    const cx = 82.2, cz = 80.2, e = 0.4, top = 1.3, cab = 0.55, o = 0.56;
    col.box(cx - e, cx + e, 0, top, cz - e, cz + e, 0xf4f4f0);
    col.box(cx - e - 0.005, cx + e + 0.005, 0.55, 0.68, cz - e - 0.005, cz + e + 0.005, COL.red);
    col.box(cx - e - 0.005, cx + e + 0.005, 0.68, 0.73, cz - e - 0.005, cz + e + 0.005, COL.white);
    col.box(cx - 0.14, cx + 0.14, 0, 0.42, cz + e, cz + e + 0.01, 0x2a2a30);                                            // its door
    col.box(cx - o, cx + o, top, top + 0.05, cz - o, cz + o, COL.yellow);
    col.box(cx - o + 0.03, cx + o - 0.03, top + 0.05, top + cab, cz - o + 0.03, cz + o - 0.03, 0x1c3a6a);              // the glass
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) col.box(cx + sx * (o - 0.03) - 0.03, cx + sx * (o - 0.03) + 0.03, top + 0.05, top + cab, cz + sz * (o - 0.03) - 0.03, cz + sz * (o - 0.03) + 0.03, 0xf4f4f0);
    col.box(cx - o - 0.04, cx + o + 0.04, top + cab, top + cab + 0.07, cz - o - 0.04, cz + o + 0.04, COL.red);
    col.box(cx - 0.015, cx + 0.015, top + cab + 0.07, top + cab + 1.05, cz - 0.015, cz + 0.015, 0xc8ccd4);               // the flagpole
    const [u0, v0, u1, v1] = bannerUV(0), fy = top + cab + 0.62;
    paint.quad(V(cx, fy, cz), V(cx, fy, cz + 0.7), V(cx, fy + 0.4, cz + 0.7), V(cx, fy + 0.4, cz), [1, 0, 0], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
    paint.quad(V(cx, fy, cz + 0.7), V(cx, fy, cz), V(cx, fy + 0.4, cz), V(cx, fy + 0.4, cz + 0.7), [-1, 0, 0], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
    col.geo(new THREE.SphereGeometry(0.04, 8, 6), new THREE.Matrix4().setPosition(cx, top + cab + 1.08, cz), COL.red);
    box(cx - o, cx + o, cz - o, cz + o, top + cab + 0.1);
    tyres(cx - 1.0, cz - 0.9, 3, COL.red); tyres(cx + 1.0, cz + 0.9, 3, COL.white); tyres(cx + 1.0, cz - 0.9, 2, COL.blue);
    for (const [x, z] of [[cx - 1.4, cz + 1.3], [cx - 0.7, cz + 1.5], [cx, cz + 1.6], [cx + 0.7, cz + 1.5], [cx + 1.4, cz + 1.3]]) cone(x, z);
  }
  tyre.dispose();
  yield;
  const meshes = [paint.mesh(M.paint, 'toytrack-paint'), col.mesh(M.colour, 'toytrack-dress'), tube.mesh(M.tube, 'toytrack-tubes'), wash.mesh(M.wash, 'toytrack-washes')].filter(Boolean);
  for (const m of meshes) m.receiveShadow = true;
  for (const m of meshes) if (m.material === M.wash) m.renderOrder = 4;
  return {
    meshes,
    // How it shows, by the room's working lights: dim (its own glow, as the building's furniture) when they are out.
    level(lv) {
      M.paint.emissiveIntensity = 0.1 + 0.62 * lv;
      M.colour.emissiveIntensity = 0.1 + 0.62 * lv;
      M.tube.color.setRGB(0.22 + 2.6 * lv, 0.23 + 2.75 * lv, 0.25 + 3.0 * lv);
      M.wash.color.setRGB(0.42 * lv, 0.41 * lv, 0.38 * lv);
    },
  };
}
// The wash from a strip light along the top of a wall: brightest just under the light, falling away down the wall,
// feathered at its ends (as src/textures.js lampWash is for a picture lamp's).
function washTex() {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 256; const c = cv.getContext('2d');
  const g = c.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#ffffff'); g.addColorStop(0.08, '#d0d0d0'); g.addColorStop(0.35, '#5a5a5a'); g.addColorStop(0.7, '#1c1c1c'); g.addColorStop(1, '#000');
  c.fillStyle = g; c.fillRect(0, 0, 128, 256);
  const s = c.createLinearGradient(0, 0, 128, 0); s.addColorStop(0, '#000'); s.addColorStop(0.25, 'rgba(0,0,0,0)'); s.addColorStop(0.75, 'rgba(0,0,0,0)'); s.addColorStop(1, '#000');
  c.fillStyle = s; c.fillRect(0, 0, 128, 256);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.NoColorSpace;
  return tx;
}
