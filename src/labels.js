// The wall labels, printed. Every work's label is a small card of mounting board, a few millimetres thick, standing a
// hair off the wall with a crisp shadow under it (the shadow is baked: src/finish.js, from src/museum.js). On its face,
// as the museum prints its own: the artist in bold, the title in italic and its date, the medium, black on off-white.
//
// All the labels are one InstancedMesh (src/museum.js, museum.cards), and all their faces come out of one atlas: a sheet
// of cells, one card each. Only the labels near the camera are printed for real, the nearest few dozen facing it, a
// cell each, one a frame (drawn on a small canvas and copied into its cell: the sheet is never sent to the graphics card
// whole again, only that cell). Every other card shows the first cell, a label set in grey lines that reads as print
// from a few metres off and could be any of them. Each card carries which cell is its face (aCell: where in the sheet,
// and how much of it).
//
// The sheet: 2048 x 1024 (8 MB, 11 with its mipmaps) and 38 printed cells; on a phone 1024 x 1024 and 18.
import * as THREE from 'three';
import { LOWMEM } from './budget.js';

const CW = 256, CH = 176;                       // a cell: a picture's or a case's card, 16 x 11 cm, at 16 px a centimetre
const MH = Math.round(CW * 0.055 / 0.18);       // a miniature room's card is 18 x 5.5 cm: the top of a cell
const LEVELS = 5;                               // the sheet and its four smaller copies
const DEPTH = 0.0045;                           // the board's thickness
const NEAR = 9;                                 // printed only this near: further off, nobody could read it
const SERIF = '"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif';
const PAPER = '#f3f1eb', INK = '#17150f', GREY = '#47433c';

// The card: a thin box whose front face is where the flat card used to be (so whatever is placed by it, the green lamp's
// band, the ring, the numeral, stays where it was). Its edges are drawn darker than its face, the bottom most.
export function cardGeometry() {
  const g = new THREE.BoxGeometry(1, 1, DEPTH);
  g.translate(0, 0, -DEPTH / 2);
  return g;
}

export function cardMaterial(atlas) {
  const m = new THREE.MeshBasicMaterial({ color: 0xffffff, map: atlas });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aCell;\nvarying float vEdge;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = aCell.xy + vec2(uv.x, 1.0 - uv.y) * aCell.zw;\nvEdge = normal.z > 0.5 ? 1.0 : normal.y > 0.5 ? 0.86 : normal.y < -0.5 ? 0.42 : 0.62;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying float vEdge;')
      // (the print sampled a little sharper than the card's size on screen asks: averaged down to it, small type went grey)
      .replace('#include <map_fragment>', 'diffuseColor *= texture2D(map, vMapUv, -0.7);\nif (vEdge < 0.99) diffuseColor.rgb = vec3(0.93, 0.91, 0.87) * vEdge;');
  };
  m.customProgramCacheKey = () => 'wall-label-card';
  return m;
}

export function makeAtlas() {
  const W = LOWMEM ? 1024 : 2048, H = 1024;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
  greek(g, 0, 0, CH); greek(g, CW, 0, MH);
  // Its smaller copies, made here and kept up to date a cell at a time (_print): asking the graphics card to make them again
  // after every cell cost up to 16 ms a label. LEVELS of them, a cell staying whole pixels down to the last (16 x 11).
  const mips = [c];
  for (let k = 1; k < LEVELS; k++) { const d = document.createElement('canvas'); d.width = W >> k; d.height = H >> k; const dg = d.getContext('2d'); dg.imageSmoothingQuality = 'high'; dg.drawImage(mips[k - 1], 0, 0, d.width, d.height); mips.push(d); }
  const t = new THREE.Texture(c);
  t.mipmaps = mips; t.needsUpdate = true;
  t.flipY = false;                               // (the sheet's top row is v = 0, and a cell copied in lands where it is drawn)
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.generateMipmaps = false; t.minFilter = THREE.LinearMipmapLinearFilter;
  t.userData = { cols: Math.floor(W / CW), rows: Math.floor(H / CH), W, H };
  return t;
}

// The label for no work in particular: grey lines where the print would be.
function greek(g, x, y, h) {
  g.fillStyle = PAPER; g.fillRect(x, y, CW, h);
  const bar = (u, v, w, hh, col) => { g.fillStyle = col; g.fillRect(x + u, y + v, w, hh); };
  if (h < CH) { bar(14, 20, 150, 9, '#4a4640'); bar(14, 40, 104, 7, '#8b857b'); bar(14, 54, 70, 6, '#9b958b'); return; }
  bar(18, 22, 118, 10, '#2c2925'); bar(18, 44, 196, 10, '#6e685f'); bar(18, 60, 128, 10, '#6e685f');
  bar(18, 82, 62, 8, '#8b857b'); bar(18, 100, 152, 7, '#a29c92'); bar(18, 140, 96, 6, '#b3ada3');
}

// Fit text to a width: wrapped into at most `lines` lines, the size stepped down until it does.
function fit(g, text, font, size, min, width, lines) {
  for (let s = size; s >= min; s--) {
    g.font = font.replace('#', s + 'px');
    const words = String(text).split(/\s+/), out = [];
    let cur = '';
    for (const w of words) {
      const t = cur ? cur + ' ' + w : w;
      if (g.measureText(t).width <= width || !cur) cur = t; else { out.push(cur); cur = w; }
    }
    if (cur) out.push(cur);
    if (out.length <= lines && out.every(l => g.measureText(l).width <= width)) return { size: s, lines: out };
    if (s === min) {
      const keep = out.slice(0, lines); let last = keep[lines - 1] || '';
      while (last.length > 1 && g.measureText(last + '…').width > width) last = last.slice(0, -1);
      keep[keep.length - 1] = last.replace(/[\s,;:]+$/, '') + (out.length > lines || g.measureText(keep[keep.length - 1]).width > width ? '…' : '');
      return { size: s, lines: keep };
    }
  }
}

// One work's label, set on the scratch canvas (0, 0 to CW, h).
export function print(g, work, mini) {
  const h = mini ? MH : CH;
  g.fillStyle = PAPER; g.fillRect(0, 0, CW, CH);      // (all of it: the cell is sent up whole)
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  const L = mini ? 12 : 17, width = CW - 2 * L;
  const artist = (work.a || '').trim(), title = (work.t || 'Untitled').trim(), date = (work.d || '').trim(), medium = (work.m || '').trim();
  if (mini) {
    let y = 22;
    const t = fit(g, title, 'italic # ' + SERIF, 15, 11, width, 1); g.font = `italic ${t.size}px ${SERIF}`; g.fillStyle = INK; g.fillText(t.lines[0], L, y);
    const by = [artist, date].filter(Boolean).join(', ');
    if (by) { y += 18; const a = fit(g, by, '# ' + SERIF, 12, 9, width, 1); g.font = `${a.size}px ${SERIF}`; g.fillStyle = GREY; g.fillText(a.lines[0], L, y); }
    if (medium) { y += 16; const m = fit(g, medium, '# ' + SERIF, 10, 8, width, 1); g.font = `${m.size}px ${SERIF}`; g.fillStyle = GREY; g.fillText(m.lines[0], L, y); }
    return;
  }
  let y = 30;
  if (artist) {
    const a = fit(g, artist, 'bold # ' + SERIF, 16, 11, width, 1);
    g.font = `bold ${a.size}px ${SERIF}`; g.fillStyle = INK; g.fillText(a.lines[0], L, y); y += 26;
  } else y += 4;
  const t = fit(g, title, 'italic 600 # ' + SERIF, 18, 12, width, 3);
  g.font = `italic 600 ${t.size}px ${SERIF}`; g.fillStyle = INK;
  for (const l of t.lines) { g.fillText(l, L, y); y += Math.round(t.size * 1.22); }
  if (date) { const d = fit(g, date, '# ' + SERIF, 14, 11, width, 1); g.font = `${d.size}px ${SERIF}`; g.fillText(d.lines[0], L, y); y += 22; }
  else y += 6;
  if (medium && y < h - 12) {
    const m = fit(g, medium, '# ' + SERIF, 12, 9, width, Math.max(1, Math.min(2, Math.floor((h - 10 - y) / 15) + 1)));
    g.font = `${m.size}px ${SERIF}`; g.fillStyle = GREY;
    for (const l of m.lines) { if (y > h - 8) break; g.fillText(l, L, y); y += Math.round(m.size * 1.3); }
  }
}

export class WallLabels {
  // museum: its cards (an InstancedMesh with cardGeometry and cardMaterial(atlas)) are placed; arts: the works, by card.
  constructor(museum, atlas) {
    this.museum = museum; this.atlas = atlas;
    const cards = museum.cards, n = cards.count, { cols, rows, W, H } = atlas.userData;
    this.n = n; this.W = W; this.H = H; this.cols = cols;
    this.cells = cols * rows - 2;                 // (the first two: the grey labels, a picture's and a miniature's)
    this.byCard = new Array(n).fill(null);
    for (const a of museum.arts) if (a.i != null && a.i < n) this.byCard[a.i] = a;
    // Where each card is and which way it faces (cards that are not shown are left out).
    this.pos = new Float32Array(n * 3); this.dir = new Float32Array(n * 2); this.on = new Uint8Array(n);
    const M = new THREE.Matrix4(), e = M.elements;
    for (let i = 0; i < n; i++) {
      cards.getMatrixAt(i, M);
      this.pos[i * 3] = e[12]; this.pos[i * 3 + 1] = e[13]; this.pos[i * 3 + 2] = e[14];
      const zx = e[8], zz = e[10], zl = Math.hypot(zx, zz) || 1; this.dir[i * 2] = zx / zl; this.dir[i * 2 + 1] = zz / zl;
      this.on[i] = Math.hypot(e[0], e[1], e[2]) > 0.01 && !!this.byCard[i];
    }
    this.attr = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    for (let i = 0; i < n; i++) this._grey(i);
    cards.geometry.setAttribute('aCell', this.attr);
    this.holder = new Array(this.cells).fill(-1);   // which card each printed cell is
    this.cellOf = new Int16Array(n).fill(-1);
    this.want = []; this.wanted = new Set(); this.at = null; this.t = 0;
    // a cell is set here, then made smaller for each of the sheet's copies (all kept in memory, not on the graphics card:
    // copied up from there, never read back first)
    this.lv = [];
    for (let k = 0; k < LEVELS; k++) { const c = document.createElement('canvas'); c.width = CW >> k; c.height = CH >> k; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; this.lv.push({ c, g }); }
    this.canvas = this.lv[0].c; this.g = this.lv[0].g;
    this.fonts = false;
    const ready = () => { this.fonts = true; };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ready, ready); else ready();
    this.drawn = 0;
  }
  _mini(i) { const a = this.byCard[i]; return !!(a && a.mini); }
  _rect(i, cx, cy) { const mini = this._mini(i); return [(cx * CW + 1) / this.W, (cy * CH + 1) / this.H, (CW - 2) / this.W, ((mini ? MH : CH) - 2) / this.H]; }
  _set(i, r) { this.attr.setXYZW(i, r[0], r[1], r[2], r[3]); this.attr.needsUpdate = true; }
  _grey(i) { this._set(i, this._rect(i, this._mini(i) ? 1 : 0, 0)); }
  _cellXY(k) { const j = k + 2; return [j % this.cols, Math.floor(j / this.cols)]; }

  update(dt, cam) {
    const r = this.museum.renderer; if (!r || !cam) return;
    if (!this.inited) {
      this.inited = true; r.initTexture(this.atlas);
      // (sent once, whole; from now on only a cell at a time is copied in, from the small canvas: the big one is let go)
      for (const big of this.atlas.mipmaps || []) if (big && big.width > 1) { big.width = 1; big.height = 1; }
    }
    this.t -= dt;
    const moved = !this.at || Math.abs(cam.x - this.at.x) + Math.abs(cam.y - this.at.y) + Math.abs(cam.z - this.at.z) > 0.35;
    if (moved || this.t <= 0) { this._choose(cam); this.t = 0.4; }
    if (this.fonts && this.want.length) this._print(this.want.shift(), r);
  }

  // The nearest cards facing the camera, within reach: those are to be printed (the nearest first).
  _choose(cam) {
    this.at = this.at || new THREE.Vector3(); this.at.copy(cam);
    const near = [], R2 = NEAR * NEAR, P = this.pos, D = this.dir;
    for (let i = 0; i < this.n; i++) {
      if (!this.on[i]) continue;
      const dx = cam.x - P[i * 3], dy = cam.y - P[i * 3 + 1], dz = cam.z - P[i * 3 + 2], d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > R2 || dx * D[i * 2] + dz * D[i * 2 + 1] < 0.02) continue;
      near.push([d2, i]);
    }
    near.sort((a, b) => a[0] - b[0]);
    const keep = near.slice(0, this.cells).map(x => x[1]);
    this.wanted = new Set(keep);
    this.want = keep.filter(i => this.cellOf[i] < 0);
  }

  _print(i, r) {
    if (this.cellOf[i] >= 0 || !this.wanted.has(i)) return;
    // a cell that is free, or whose card is no longer wanted
    let k = this.holder.indexOf(-1);
    if (k < 0) k = this.holder.findIndex(h => !this.wanted.has(h));
    if (k < 0) return;
    const old = this.holder[k];
    if (old >= 0) { this.cellOf[old] = -1; this._grey(old); }
    const t0 = performance.now(), mini = this._mini(i), [cx, cy] = this._cellXY(k);
    print(this.g, this.byCard[i].work, mini);
    const t1 = performance.now();
    // Each of the sheet's sizes gets the cell, the whole small canvas at once. (Not three.js's copyTextureToTexture: the
    // unpacking it asks for, a row length and a region, sent Chrome down a slow road, 3 to 40 ms a label; this, 0.1.)
    const gl = r.getContext(), tex = r.properties.get(this.atlas).__webglTexture;
    if (!tex) return;
    r.state.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0); gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0); gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0);
    for (let lv = 0; lv < LEVELS; lv++) {
      const L = this.lv[lv];
      if (lv) { L.g.clearRect(0, 0, L.c.width, L.c.height); L.g.drawImage(this.lv[lv - 1].c, 0, 0, L.c.width, L.c.height); }
      gl.texSubImage2D(gl.TEXTURE_2D, lv, (cx * CW) >> lv, (cy * CH) >> lv, gl.RGBA, gl.UNSIGNED_BYTE, L.c);
    }
    r.state.unbindTexture();
    this.holder[k] = i; this.cellOf[i] = k; this._set(i, this._rect(i, cx, cy));
    this.drawn++; const T = this.times || (this.times = []); T.push([t1 - t0, performance.now() - t1]); if (T.length > 40) T.shift();      // (the last few, for tests: stats())
  }

  stats() { return { cells: this.cells, printed: this.holder.filter(h => h >= 0).length, drawn: this.drawn, pending: this.want.length, sheet: [this.W, this.H], ms: (this.times || []).map(t => t.map(v => Math.round(v * 10) / 10).join('+')) }; }
}
