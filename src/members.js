// Member Services, what cannot be made of painted boxes (src/memberfit.js draws the rest and leaves a mark for each of these):
//   * the room's name over the members' desk, MEMBER SERVICES in gilt capitals on a walnut board, lit from the picture light
//     over it, and the warm wash that light throws on the claret panel round it ('msSign', 'msHalo');
//   * the paintings in its gilt frames: real works from the museum's collection (the owner, 2026-12-09: "we would have real
//     art here"), public-domain paintings not hung in the galleries tonight, each the shape of its frame as near as the
//     collection has one; and the MEMBERSHIP stand's poster ('msPoster');
//   * the rug in the lounge, painted whole on one sheet ('msRug');
//   * the pools of light under its lamps, on the stone of the desk and on the floor ('msPool').
// Built once; nothing runs after but the pictures arriving.
import * as THREE from 'three';
import { once, LOWMEM } from './budget.js';
import { fitText, radial, SERIF } from './textures.js';
import { feature } from './features.js';
import { MEMBER_ROOM } from './memberfit.js';
import { imageUrl } from './collection.js';
import { keepTrue } from './finish.js';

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

// ---------------------------------------------------------------- the rug
// A wool rug, long side along the canvas: a navy outer border with a gold guard stripe, a running vine in the border, a
// claret field under a faint lattice, a medallion of rings at its heart, corner pieces, and the weave over all of it.
function rugSheet(c, w, h, r) {
  const nv = '#1c2c4a', gd = '#b48c3e', cl = '#6a1e22', clD = '#561a1d', ivory = '#e6d6b0';
  c.fillStyle = nv; c.fillRect(0, 0, w, h);
  const B = h * 0.12, G = h * 0.018;
  c.fillStyle = gd; c.fillRect(G, G, w - 2 * G, h - 2 * G); c.fillStyle = nv; c.fillRect(2 * G, 2 * G, w - 4 * G, h - 4 * G);
  // the vine in the border: a wave with leaves
  c.strokeStyle = gd; c.lineWidth = Math.max(2, h * 0.008);
  const vine = (x0, y0, x1, y1) => {
    const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, A = B * 0.22, step = B * 1.1;
    c.beginPath(); for (let t = 0; t <= L; t += 4) { const o = Math.sin(t / step * Math.PI) * A; c.lineTo(x0 + ux * t + nx * o, y0 + uy * t + ny * o); } c.stroke();
    for (let t = step / 2, n = 0; t < L; t += step, n++) { const sg = n % 2 ? -1 : 1; c.fillStyle = n % 2 ? gd : ivory; c.beginPath(); c.ellipse(x0 + ux * t + nx * A * sg, y0 + uy * t + ny * A * sg, B * 0.13, B * 0.07, Math.atan2(uy, ux) + sg * 0.6, 0, 7); c.fill(); }
  };
  const m = B / 2 + G;
  vine(m, m, w - m, m); vine(m, h - m, w - m, h - m); vine(m, m, m, h - m); vine(w - m, m, w - m, h - m);
  c.fillStyle = gd; c.fillRect(B, B, w - 2 * B, h - 2 * B);
  c.fillStyle = cl; c.fillRect(B + G, B + G, w - 2 * B - 2 * G, h - 2 * B - 2 * G);
  // a lattice in the field, faint
  c.strokeStyle = clD; c.lineWidth = Math.max(1, h * 0.006);
  const s0 = h * 0.11; c.save(); c.beginPath(); c.rect(B + G, B + G, w - 2 * B - 2 * G, h - 2 * B - 2 * G); c.clip();
  for (let x = -h; x < w + h; x += s0) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + h, h); c.stroke(); c.beginPath(); c.moveTo(x, h); c.lineTo(x + h, 0); c.stroke(); }
  c.restore();
  // the medallion: a lozenge of rings, gold, navy, ivory, claret, a rosette at its heart
  const cx = w / 2, cy = h / 2, R = h * 0.3;
  const lozenge = (rx, ry, fill) => { c.fillStyle = fill; c.beginPath(); c.moveTo(cx - rx, cy); c.quadraticCurveTo(cx - rx * 0.35, cy - ry * 0.35, cx, cy - ry); c.quadraticCurveTo(cx + rx * 0.35, cy - ry * 0.35, cx + rx, cy); c.quadraticCurveTo(cx + rx * 0.35, cy + ry * 0.35, cx, cy + ry); c.quadraticCurveTo(cx - rx * 0.35, cy + ry * 0.35, cx - rx, cy); c.fill(); };
  for (const [k, f] of [[1, gd], [0.94, nv], [0.8, ivory], [0.75, cl], [0.5, gd], [0.45, nv]]) lozenge(R * 2.1 * k, R * 0.98 * k, f);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; c.fillStyle = i % 2 ? gd : ivory; c.beginPath(); c.ellipse(cx + Math.cos(a) * R * 0.22, cy + Math.sin(a) * R * 0.22, R * 0.14, R * 0.06, a, 0, 7); c.fill(); }
  c.fillStyle = cl; c.beginPath(); c.arc(cx, cy, R * 0.1, 0, 7); c.fill();
  // corner pieces in the field
  for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const x = sx ? w - B - G : B + G, y = sy ? h - B - G : B + G, dx = sx ? -1 : 1, dy = sy ? -1 : 1, q = h * 0.2;
    c.fillStyle = nv; c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx * q * 1.4, y); c.quadraticCurveTo(x + dx * q * 0.6, y + dy * q * 0.6, x, y + dy * q); c.fill();
    c.strokeStyle = gd; c.lineWidth = Math.max(2, h * 0.006); c.beginPath(); c.moveTo(x + dx * q * 1.4, y); c.quadraticCurveTo(x + dx * q * 0.6, y + dy * q * 0.6, x, y + dy * q); c.stroke();
  }
  // the weave: fine rows and speckle; and a softer middle where feet have been
  const img = c.getImageData(0, 0, w, h), d = img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, k = 1 + (r() - 0.5) * 0.16 + ((x + (y & 1)) % 3 === 0 ? -0.05 : 0.02); d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; }
  c.putImageData(img, 0, 0);
  const wear = c.createRadialGradient(cx, cy, 0, cx, cy, w * 0.45); wear.addColorStop(0, 'rgba(255,240,220,0.06)'); wear.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = wear; c.fillRect(0, 0, w, h);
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
    // -- the MEMBERSHIP stand's poster
    const ps = marks.filter(q => q.kind === 'msPoster' && q.join);
    if (ps.length) {
      const CW = Math.round(256 * S), SH = Math.round(1024 * S), SW = CW * ps.length, geos = [];
      const t = canvasTex(SW, SH, (c) => {
        ps.forEach((m, j) => {
          const h = Math.min(SH, Math.round(CW * m.h / m.w));
          join(c, j * CW, 0, CW, h);
          geos.push(face(m, m.w, m.h, 0.001, [j / ps.length, 1 - h / SH, (j + 1) / ps.length, 1]));
        });
      });
      t.flipY = true;
      g.add(new THREE.Mesh(mergeAll(geos), new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.28 })));
    }
    // -- the rug
    for (const m of marks.filter(q => q.kind === 'msRug')) {
      const lx = m.x1 - m.x0, lz = m.z1 - m.z0, long = Math.max(lx, lz), short = Math.min(lx, lz), W = Math.round(1024 * S), H = Math.round(W * short / long);
      const t = canvasTex(W, H, (c, w, h) => rugSheet(c, w, h, rng(977)));
      const q = new THREE.PlaneGeometry(long, short); q.rotateX(-Math.PI / 2); if (!m.longX) q.rotateY(Math.PI / 2); q.translate((m.x0 + m.x1) / 2, m.y, (m.z0 + m.z1) / 2);
      g.add(new THREE.Mesh(q, new THREE.MeshStandardMaterial({ map: t, roughness: 0.97, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.16, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })));
    }
    // -- the paintings: real works, the shape of their frames, from the saved collection (and its own copies of the pictures)
    const hangs = marks.filter(q => q.kind === 'msPoster' && !q.join).sort((a, b) => (a.i || 0) - (b.i || 0));
    if (hangs.length) fetch('data/collection.json').then(r => r.json()).then(data => {
      const hung = new Set(((k.museum && k.museum.arts) || []).map(a => a.work && a.work.id));
      const here = w => !/artic\.edu/.test(imageUrl(w, 843));
      const pool = (data.works || []).filter(w => w && !w.c && w.k === 'Painting' && w.img && w.iw > 0 && w.ih > 0 && !hung.has(w.id) && here(w)).sort((a, b) => a.id - b.id);
      const used = new Set();
      for (const m of hangs) {
        const want = m.h / m.w, step = 37 + (m.i || 0) * 11;
        let best = null, bd = 1e9;
        for (let j = 0; j < pool.length; j++) { const w = pool[(j * step + (m.i || 0) * 101) % pool.length]; if (used.has(w.id)) continue; const d = Math.abs(Math.log((w.ih / w.iw) / want)); if (d < bd - 1e-6) { bd = d; best = w; } if (bd < 0.03 && j > 40) break; }
        if (!best) break;
        used.add(best.id);
        const a = best.ih / best.iw, pw = a > want ? m.h / a : m.w, ph = a > want ? m.h : m.w * a;      // (the whole picture, in the frame's opening: never cropped)
        const mat = keepTrue(new THREE.MeshBasicMaterial({ color: 0x2a2622 }));      // a work of art: no grade or glow over it (src/finish.js)
        const onTex = tt => { tt.colorSpace = THREE.SRGBColorSpace; tt.anisotropy = 8; if (mat.map) mat.map.dispose(); mat.map = tt; mat.color.setRGB(0.82, 0.8, 0.76); mat.needsUpdate = true; };
        if (best.lq) new THREE.TextureLoader().load(best.lq, tt => { if (!mat.map) onTex(tt); });
        new THREE.TextureLoader().load(imageUrl(best, 843), onTex, undefined, () => {});
        const o = new THREE.Mesh(face(m, pw, ph, 0.001), mat); o.matrixAutoUpdate = false; o.updateMatrix(); o.userData.work = best; g.add(o);
      }
    }).catch(() => { /* no collection: the frames stay dark */ });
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
