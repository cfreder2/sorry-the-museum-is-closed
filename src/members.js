// Member Services, what cannot be made of painted boxes (src/memberfit.js draws the rest and leaves a mark for each of these):
//   * the room's name over the members' desk, MEMBER SERVICES in gilt capitals on a walnut board, lit from the picture light
//     over it, and the warm wash that light throws on the claret panel round it ('msSign', 'msHalo');
//   * the framed posters of the museum's exhibitions on its walls, and the MEMBERSHIP stand's ('msPoster': src/memberfit.js
//     POSTERS, by number), one sheet for all of them;
//   * the pools of light under its lamps, on the stone of the desk and on the floor ('msPool').
// Four meshes in all, built once; nothing runs after.
import * as THREE from 'three';
import { once, LOWMEM } from './budget.js';
import { fitText, radial, SERIF } from './textures.js';
import { feature } from './features.js';
import { MEMBER_ROOM, POSTERS } from './memberfit.js';

const canvasTex = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(once(cv)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const rng = s => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
// a flat face at mark m (its middle; facing m.fx, m.fz), w by h, `out` in front of it; uv: [u0, v0, u1, v1] of the sheet
function face(m, w, h, out, uv) {
  const q = new THREE.PlaneGeometry(w, h);
  if (uv) { const a = q.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, uv[0] + a.getX(i) * (uv[2] - uv[0]), uv[1] + a.getY(i) * (uv[3] - uv[1])); }
  q.rotateY(Math.atan2(m.fx, m.fz)); q.translate(m.x + m.fx * out, m.y, m.z + m.fz * out);
  return q;
}
// gilt, as letters are gilded: lighter across the middle of the stroke, darker at its feet
const gilt = (c, y0, y1) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, '#f6e3a4'); g.addColorStop(0.45, '#d9b25a'); g.addColorStop(0.55, '#c39437'); g.addColorStop(1, '#8e6420'); return g; };
// a line of capitals, spaced, set as large as fits (fitText) in box w by h round (x, y)
function caps(c, t, x, y, w, h, px, fill, spacing = 0.16, weight = '600') {
  c.letterSpacing = Math.round(px * spacing) + 'px';
  const r = fitText(c, t, { x: x + px * spacing / 2, y, w, h, px, weight, family: SERIF, paint: (l, lx, ly) => { c.fillStyle = fill; c.fillText(l, lx, ly); } });
  c.letterSpacing = '0px';
  return r;
}

// ---------------------------------------------------------------- the posters' pictures
const ART = {
  lilies(c, x, y, w, h, r) {      // the pond at Giverny: dabs of blue, green and violet, pads, pink flowers
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#2e5a7a'); g.addColorStop(1, '#16324e'); c.fillStyle = g; c.fillRect(x, y, w, h);
    for (let i = 0; i < 260; i++) { c.fillStyle = ['#4f86a8', '#6aa0b0', '#3e6e5a', '#7a76b0', '#a8c8d0', '#2a4a6a'][Math.floor(r() * 6)]; c.globalAlpha = 0.5 + r() * 0.5; c.fillRect(x + r() * w, y + r() * h, 6 + r() * 16, 2 + r() * 3); }
    c.globalAlpha = 1;
    for (let i = 0; i < 9; i++) { const px = x + w * (0.1 + r() * 0.8), py = y + h * (0.15 + r() * 0.75), s = w * (0.06 + r() * 0.06); c.fillStyle = ['#3f7a3a', '#5a9a4a', '#2e6a3a'][i % 3]; c.beginPath(); c.ellipse(px, py, s, s * 0.45, 0, 0.3, Math.PI * 2); c.lineTo(px, py); c.fill(); if (r() < 0.6) { c.fillStyle = r() < 0.5 ? '#f0a0b8' : '#f6e0e8'; c.beginPath(); c.arc(px + s * 0.2, py - s * 0.1, s * 0.22, 0, 7); c.fill(); } }
  },
  room(c, x, y, w, h) {           // a room an inch to the foot: back wall, floor, a window, a chair, a picture
    c.fillStyle = '#e8d6b0'; c.fillRect(x, y, w, h);
    const bx = x + w * 0.22, by = y + h * 0.16, bw = w * 0.56, bh = h * 0.52;
    c.fillStyle = '#c9a77a'; c.beginPath(); c.moveTo(x, y + h); c.lineTo(bx, by + bh); c.lineTo(bx + bw, by + bh); c.lineTo(x + w, y + h); c.fill();
    c.fillStyle = '#b48a5a'; c.beginPath(); c.moveTo(x, y); c.lineTo(bx, by); c.lineTo(bx, by + bh); c.lineTo(x, y + h); c.fill();
    c.fillStyle = '#d4b68a'; c.beginPath(); c.moveTo(x + w, y); c.lineTo(bx + bw, by); c.lineTo(bx + bw, by + bh); c.lineTo(x + w, y + h); c.fill();
    c.fillStyle = '#f2e6cc'; c.fillRect(bx, by, bw, bh);
    c.fillStyle = '#9ec4e0'; c.fillRect(bx + bw * 0.6, by + bh * 0.15, bw * 0.28, bh * 0.5); c.strokeStyle = '#6a4a2a'; c.lineWidth = 3; c.strokeRect(bx + bw * 0.6, by + bh * 0.15, bw * 0.28, bh * 0.5);
    c.fillStyle = '#8a3a2a'; c.fillRect(bx + bw * 0.1, by + bh * 0.2, bw * 0.3, bh * 0.25); c.strokeStyle = '#c8a040'; c.strokeRect(bx + bw * 0.1, by + bh * 0.2, bw * 0.3, bh * 0.25);
    c.fillStyle = '#5a2a1a'; c.fillRect(bx + bw * 0.2, by + bh * 0.68, bw * 0.22, bh * 0.08); c.fillRect(bx + bw * 0.2, by + bh * 0.48, bw * 0.04, bh * 0.4); c.fillRect(bx + bw * 0.38, by + bh * 0.7, bw * 0.04, bh * 0.2);
  },
  egypt(c, x, y, w, h) {          // a low sun over three pyramids
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#f0d89a'); g.addColorStop(1, '#d9a85a'); c.fillStyle = g; c.fillRect(x, y, w, h);
    c.fillStyle = '#b8402a'; c.beginPath(); c.arc(x + w * 0.68, y + h * 0.3, w * 0.13, 0, 7); c.fill();
    for (const [px, s, col] of [[0.3, 0.42, '#8a5a2a'], [0.68, 0.32, '#a0703a'], [0.88, 0.2, '#7a4a22']]) { c.fillStyle = col; c.beginPath(); c.moveTo(x + w * (px - s * 0.6), y + h * 0.86); c.lineTo(x + w * px, y + h * (0.86 - s)); c.lineTo(x + w * (px + s * 0.6), y + h * 0.86); c.fill(); }
    c.fillStyle = '#6a4220'; c.fillRect(x, y + h * 0.86, w, h * 0.14);
  },
  helm(c, x, y, w, h) {           // a close helmet, its visor down, in steel on black
    c.fillStyle = '#141a18'; c.fillRect(x, y, w, h);
    const cx = x + w / 2, cy = y + h * 0.5, s = Math.min(w, h) * 0.36;
    const g = c.createLinearGradient(cx - s, 0, cx + s, 0); g.addColorStop(0, '#5a6066'); g.addColorStop(0.45, '#d8dde0'); g.addColorStop(1, '#4a5056'); c.fillStyle = g;
    c.beginPath(); c.moveTo(cx - s * 0.8, cy + s * 0.9); c.quadraticCurveTo(cx - s * 1.05, cy - s * 0.6, cx, cy - s * 1.05); c.quadraticCurveTo(cx + s * 1.05, cy - s * 0.6, cx + s * 0.8, cy + s * 0.9); c.closePath(); c.fill();
    c.fillStyle = '#c8a040'; c.fillRect(cx - s * 0.05, cy - s * 1.25, s * 0.1, s * 0.3);
    c.fillStyle = '#0c0e0e'; for (const dy of [-0.15, 0.0]) c.fillRect(cx - s * 0.6, cy + dy * s, s * 1.2, s * 0.06);
    c.strokeStyle = '#2a2e30'; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, cy - s); c.lineTo(cx, cy + s * 0.9); c.stroke();
  },
  kente(c, x, y, w, h) {          // strips of woven cloth, sewn edge to edge
    const cols = ['#e8b020', '#1f7a3a', '#b8281e', '#141414', '#2a4aa0'], n = 5, sw = w / n;
    for (let i = 0; i < n; i++) for (let j = 0, yy = y; yy < y + h; j++) { const bh = 8 + ((i * 7 + j * 13) % 5) * 6; c.fillStyle = cols[(i + j) % cols.length]; c.fillRect(x + i * sw, yy, sw, bh); if (j % 3 === 0) { c.fillStyle = cols[(i + j + 2) % cols.length]; for (let k = 0; k < 4; k++) c.fillRect(x + i * sw + k * sw / 4 + 2, yy + 2, sw / 8, bh - 4); } yy += bh; }
  },
  modern(c, x, y, w, h) {         // red, blue and yellow between black lines
    c.fillStyle = '#f4f1ea'; c.fillRect(x, y, w, h);
    c.fillStyle = '#c8281e'; c.fillRect(x, y, w * 0.62, h * 0.55); c.fillStyle = '#1f3c8a'; c.fillRect(x + w * 0.7, y + h * 0.62, w * 0.3, h * 0.38); c.fillStyle = '#e8c020'; c.fillRect(x, y + h * 0.82, w * 0.22, h * 0.18);
    c.fillStyle = '#111'; for (const f of [0.62, 0.7]) c.fillRect(x + w * f - 3, y, 6, h); for (const f of [0.55, 0.82, 0.62]) c.fillRect(x, y + h * f - 3, w, 6); c.fillRect(x + w * 0.22 - 3, y + h * 0.55, 6, h * 0.45);
  },
  windows(c, x, y, w, h, r) {     // stained glass, blue on blue, a yellow sun and figures in it
    c.fillStyle = '#10245a'; c.fillRect(x, y, w, h);
    for (let i = 0; i < 70; i++) { c.fillStyle = ['#1e4aa8', '#2a62c8', '#183a8a', '#3a7ad8', '#0e2a6a', '#b8202a', '#e8c030'][Math.floor(r() * (i < 64 ? 5 : 7))]; c.beginPath(); const px = x + r() * w, py = y + r() * h, s = 10 + r() * 30; c.moveTo(px, py); c.lineTo(px + s, py + r() * s); c.lineTo(px + r() * s, py + s); c.fill(); }
    c.fillStyle = '#f0c840'; c.beginPath(); c.arc(x + w * 0.5, y + h * 0.32, w * 0.12, 0, 7); c.fill();
    c.strokeStyle = '#0a0a14'; c.lineWidth = 3; for (let i = 1; i < 3; i++) { c.beginPath(); c.moveTo(x + w * i / 3, y); c.lineTo(x + w * i / 3, y + h); c.stroke(); }
  },
};
// One poster into the sheet at (x, y), w by h: the title, the picture, a rule and the museum's name under it.
function poster(c, P, x, y, w, h, r) {
  c.fillStyle = P.bg; c.fillRect(x, y, w, h);
  const m = w * 0.08, ty = y + h * 0.13;
  caps(c, P.t, x + w / 2, ty, w - 2 * m, h * 0.13, w * 0.13, P.ink, 0.12, '700');
  ART[P.art](c, x + m, y + h * 0.24, w - 2 * m, h * 0.6, r);
  c.fillStyle = P.ink; c.fillRect(x + m, y + h * 0.88, w - 2 * m, Math.max(1, h * 0.004));
  caps(c, 'THE MUSEUM', x + w / 2, y + h * 0.935, w - 2 * m, h * 0.05, w * 0.06, P.ink, 0.3, '600');
}
// The MEMBERSHIP stand's: claret, the word in gilt, a member's card drawn large, a gilt rule.
function join(c, x, y, w, h) {
  c.fillStyle = '#5e1c22'; c.fillRect(x, y, w, h);
  c.strokeStyle = '#c8a050'; c.lineWidth = Math.max(2, w * 0.012); c.strokeRect(x + w * 0.05, y + w * 0.05, w * 0.9, h - w * 0.1);
  caps(c, 'MEMBERSHIP', x + w / 2, y + h * 0.13, w * 0.8, h * 0.08, w * 0.12, gilt(c, y + h * 0.09, y + h * 0.17), 0.12, '700');
  c.save(); c.translate(x + w / 2, y + h * 0.48); c.rotate(-0.12);
  const cw = w * 0.72, ch = cw * 0.63;
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-cw / 2 + 6, -ch / 2 + 8, cw, ch);
  const g = c.createLinearGradient(-cw / 2, -ch / 2, cw / 2, ch / 2); g.addColorStop(0, '#f0d27a'); g.addColorStop(0.5, '#d8a840'); g.addColorStop(1, '#a87a28'); c.fillStyle = g; c.fillRect(-cw / 2, -ch / 2, cw, ch);
  c.fillStyle = '#5e1c22'; c.beginPath(); c.arc(-cw * 0.27, -ch * 0.08, ch * 0.24, 0, 7); c.fill(); c.strokeStyle = '#f6e3a4'; c.lineWidth = 3; c.stroke();
  c.fillStyle = '#5e1c22'; c.fillRect(cw * 0.02, -ch * 0.2, cw * 0.38, ch * 0.06); c.fillRect(cw * 0.02, -ch * 0.04, cw * 0.3, ch * 0.05); c.fillRect(-cw * 0.42, ch * 0.28, cw * 0.84, ch * 0.06);
  caps(c, 'MEMBER', cw * 0.2, ch * 0.16, cw * 0.4, ch * 0.12, ch * 0.11, '#5e1c22', 0.2, '700');
  c.restore();
  c.fillStyle = '#c8a050'; c.fillRect(x + w * 0.2, y + h * 0.8, w * 0.6, Math.max(2, h * 0.005));
}

feature({
  id: 'members',
  init(k) {
    const P = k.plan, marks = (P.marks || []).filter(m => m.room === MEMBER_ROOM && /^ms/.test(m.kind)); if (!marks.length) return;
    const g = new THREE.Group(); g.name = 'members'; k.group.add(g);
    const S = LOWMEM ? 0.5 : 1;
    // -- the name over the desk, and the light on the panel round it
    for (const m of marks.filter(q => q.kind === 'msSign')) {
      const W = Math.round(1152 * S), H = Math.round(W * m.h / m.w);
      const t = canvasTex(W, H, (c, w, h) => {
        const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#3a2112'); bg.addColorStop(1, '#24140a'); c.fillStyle = bg; c.fillRect(0, 0, w, h);
        c.strokeStyle = gilt(c, 0, h); c.lineWidth = h * 0.035; c.strokeRect(h * 0.06, h * 0.06, w - h * 0.12, h - h * 0.12);
        c.lineWidth = h * 0.012; c.strokeRect(h * 0.13, h * 0.13, w - h * 0.26, h - h * 0.26);
        c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowOffsetY = h * 0.02; c.shadowBlur = h * 0.03;
        caps(c, 'MEMBER SERVICES', w / 2, h * 0.53, w * 0.86, h * 0.56, h * 0.5, gilt(c, h * 0.3, h * 0.75), 0.2, '600');
      });
      g.add(new THREE.Mesh(face(m, m.w, m.h, 0.002), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(1.08, 1.02, 0.94) })));
    }
    const R = radial(0, 1.2), add = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 };
    const halos = marks.filter(q => q.kind === 'msHalo').map(m => face(m, m.w, m.h, 0.001));
    if (halos.length) { const o = new THREE.Mesh(mergeAll(halos), new THREE.MeshBasicMaterial({ map: R, color: new THREE.Color(0.32, 0.22, 0.12), ...add })); o.renderOrder = 2; g.add(o); }
    // -- the posters, one sheet: a column of it each (src/memberfit.js POSTERS by number; the stand's its own)
    const ps = marks.filter(q => q.kind === 'msPoster');
    if (ps.length) {
      const CW = Math.round(256 * S), SH = Math.round(1024 * S), SW = CW * ps.length, geos = [];
      const t = canvasTex(SW, SH, (c) => {
        ps.forEach((m, j) => {
          const h = Math.min(SH, Math.round(CW * m.h / m.w)), r = rng(101 + j * 37);
          if (m.join) join(c, j * CW, 0, CW, h); else poster(c, POSTERS[(m.i || 0) % POSTERS.length], j * CW, 0, CW, h, r);
          geos.push(face(m, m.w, m.h, 0.001, [j / ps.length, 1 - h / SH, (j + 1) / ps.length, 1]));
        });
      });
      t.flipY = true;
      g.add(new THREE.Mesh(mergeAll(geos), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.28 })));
    }
    // -- the pools of light under the lamps
    const pools = marks.filter(q => q.kind === 'msPool').map(m => { const q = new THREE.PlaneGeometry(m.r * 2, m.r * 2); q.rotateX(-Math.PI / 2); q.translate(m.x, m.y + 0.002, m.z); const n = q.attributes.position.count, col = new Float32Array(n * 3).fill(m.k == null ? 1 : m.k); q.setAttribute('color', new THREE.BufferAttribute(col, 3)); return q; });
    if (pools.length) { const o = new THREE.Mesh(mergeAll(pools), new THREE.MeshBasicMaterial({ map: R, vertexColors: true, color: new THREE.Color(0.5, 0.38, 0.2), ...add, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); o.renderOrder = 2; g.add(o); }
    for (const o of g.children) { o.matrixAutoUpdate = false; o.updateMatrix(); }
  },
});

// (planes made one by one: merged by hand, so this file needs nothing more of three.js's addons)
function mergeAll(list) {
  const geo = new THREE.BufferGeometry(), names = Object.keys(list[0].attributes), idx = [];
  let base = 0;
  for (const n of names) { const item = list[0].attributes[n].itemSize, arr = new Float32Array(list.reduce((s, q) => s + q.attributes[n].count * item, 0)); let o = 0; for (const q of list) { arr.set(q.attributes[n].array, o); o += q.attributes[n].array.length; } geo.setAttribute(n, new THREE.BufferAttribute(arr, item)); }
  for (const q of list) { for (const i of q.index.array) idx.push(i + base); base += q.attributes.position.count; }
  geo.setIndex(idx); geo.computeBoundingSphere(); geo.computeBoundingBox();
  return geo;
}
