// The books in the shop: the Museum Shop's south room (furnish.js's shop recipe), stocked the way a museum's bookshop is,
// with real books: the ones data/books.json has on the makers and the periods the museum hangs (from Open Library,
// tools/books.mjs). Every book in the room is one of them, and any of them opens (src/bookview.js): drive up to a shelf and
// press E for the book in front of you, or click one.
//   * Spines in rows on the bookshelves, packed shelf end to shelf end, a copy or two or three of each, the makers hung most
//     first. Each spine is lettered with its title and its author, as thick as the book has pages. Now and then the last one
//     in a row leans over on its neighbour.
//   * On the other shelves, between the mugs: a book stood face out, or a pile of them lying down, spines to the front.
//   * On the tables: piles of the big art books, the top one's cover up, and a book stood up on each side of the riser.
//   * The revolving racks (furnish.js's cardSpinner): four faces of pockets, a book face out in each. E opens the book facing
//     you; the open book has a button to give the rack a spin, and while it turns E pushes it round again. It slows to a stop,
//     ticking round, and says which book it has left facing you.
// furnish.js stands the furniture and leaves a note of every place a book goes (and still throws every die it threw when it
// drew blocks there, so the room furnishes as it did). Every spine is painted once, as the game starts, on one shared canvas;
// each cover starts as a cloth binding with its title in gilt, and its picture (covers.openlibrary.org) is painted over it
// once the toy is in the room. The books on all the fixed furniture of a room are one mesh, and each rack is one more (it
// turns, so it is its own).

import * as THREE from 'three';
import { feature } from './features.js';
import { fitText } from './textures.js';
import { loadBooks, makerOf, nameKey, topicOf, coverUrl } from './books.js';
import { openBook, bookOpen, clothCover, pickable } from './bookview.js';

const SW = 2048, SH = 1024;                                             // the canvas
const SERIF = 'Georgia, "Times New Roman", serif', SANS = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const rng = s => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const seedOf = (x, z) => 1 + ((Math.imul(Math.round(x * 100), 73856093) ^ Math.imul(Math.round(z * 100), 19349663)) >>> 0) % 2147483640;
const hash = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const SHOP = /shop/i;      // (a room whose books are for sale; the others' are a library's, an office's)

// ---------------------------------------------------------------- the canvas: where everything is on it
const SPINE_H = 196, SPINE_ROWS = [2, 204];                             // two rows of spines along the top
const COVER_W = 110, COVER_H = 140, COVER_ROWS = [408, 550, 692, 834], COVER_COLS = 18;      // then four rows of covers
const WHITE = [8, 984, 24, 1000], PAGES = [40, 980, 120, 1018], HEADER = [128, 978, 248, 1022];  // and along the foot: white (for faces coloured by their vertices), page edges, the racks' sign
const PX = 0.00105;                                                     // metres of spine to a pixel of the canvas, across
const inset = q => [q[0] + 0.6, q[1] + 0.6, q[2] - 0.6, q[3] - 0.6];

// A line of lettering, fitted in its box (textures.js fitText), in a colour.
function txt(c, t, x, y, w, h, px, { weight = '700', family = SERIF, color = '#111', lines = 1 } = {}) { c.fillStyle = color; fitText(c, t, { x, y, w, h, px, weight, family, lines }); }

// ---------------------------------------------------------------- which books, and how each spine looks
// The books the shop has: on the makers with the most hung tonight, then the periods and places most hung, then the rest.
function stockList(d, arts) {
  const byA = new Map(), byT = new Map();
  for (const a of arts || []) {
    const w = a.work || {}, m = makerOf(w.a), ak = nameKey(m);
    if (ak && d.artists.has(ak)) byA.set(ak, (byA.get(ak) || 0) + 1);
    const t = topicOf(w); if (t && d.topics.has(t.id)) byT.set(t.id, (byT.get(t.id) || 0) + 1);
  }
  const out = [], seen = new Set(), add = b => { if (b && !seen.has(b.k)) { seen.add(b.k); out.push(b); } };
  const A = [...byA].sort((a, b) => b[1] - a[1]), T = [...byT].sort((a, b) => b[1] - a[1]);
  for (let i = 0, j = 0; i < A.length || j < T.length;) {
    for (let n = 0; n < 3 && i < A.length; n++, i++) for (const b of d.artists.get(A[i][0])) add(b);
    if (j < T.length) for (const b of d.topics.get(T[j++][0])) add(b);
  }
  for (const b of d.all) add(b);
  return out;
}
// What a spine says: the title up to its subtitle (unless that leaves too little), and the author's surname at the foot.
const shortTitle = t => { const s = String(t).replace(/\s*[:;(].*$/, '').trim(); return s.length >= 4 ? s : String(t); };
const authorWord = a => { const s = String(a || '').replace(/ and others$/, '').replace(/\s*\(.*?\)/g, '').trim(); if (!s || /institute|museum|gallery|society|library|university/i.test(s)) return s.split(/\s+/).slice(0, 3).join(' '); const w = s.split(/\s+/); return w[w.length - 1]; };
const LOOKS = [
  // [ground, lettering, bands, kind]
  ['#7a1f1c', '#e8cf8a', '#c9a24a', 'cloth'], ['#1d3557', '#e8cf8a', '#c9a24a', 'cloth'], ['#2f4f3a', '#e8cf8a', '#c9a24a', 'cloth'], ['#3b2a4a', '#e8d8b0', '#c9a24a', 'cloth'],
  ['#1a1a1e', '#f2ead6', '#d86a4a', 'jacket'], ['#0f4c5c', '#f2ead6', '#e8c870', 'jacket'], ['#8a3a12', '#f6ecd8', '#1a1a1a', 'jacket'], ['#20303a', '#f2ead6', '#9ac0d8', 'jacket'],
  ['#efece6', '#1c1a18', '#9a2a22', 'paper'], ['#f1ebdd', '#24201c', '#2a4a7a', 'paper'], ['#e8e2d0', '#2a2420', '#3c6a3a', 'paper'], ['#d8c8a0', '#2a2018', '#6a3a1a', 'paper'],
  ['#c9a24a', '#1a1612', '#1a1612', 'jacket'], ['#6a4a1a', '#f2e8d0', '#e8c070', 'cloth'], ['#4a1c2c', '#f2dca0', '#c9a24a', 'cloth'], ['#f4f0e6', '#7b2d1c', '#7b2d1c', 'paper'],
];
function design(b, r) {
  const h = hash(b.k), look = LOOKS[h % LOOKS.length], pages = b.p || 160 + (h >> 8) % 220;
  const t = Math.max(0.012, Math.min(0.056, 0.006 + pages * 0.000095));
  return { b, w: Math.round(t / PX), hm: 0.215 + ((h >> 4) % 100) / 100 * 0.1 + (pages > 260 ? 0.02 : 0), bg: look[0], fg: look[1], ac: look[2], kind: look[3], r: r() };
}
// The spines in the canvas's two rows, as many as fit, in the order of the list.
function spineDesigns(list) {
  const out = [], r = rng(4242); let row = 0, x = 2;
  for (const b of list) {
    const d = design(b, r);
    if (x + d.w > SW - 2) { row++; x = 2; if (row >= SPINE_ROWS.length) break; }
    d.cell = [x, SPINE_ROWS[row], x + d.w, SPINE_ROWS[row] + SPINE_H]; out.push(d);
    x += d.w + 3;
  }
  return out;
}
// A spine, painted upright (the lettering runs down it, top to bottom, as on an English-language book).
function paintSpine(c, d) {
  const [x, y, x1] = d.cell, w = x1 - x, h = SPINE_H; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y);
  c.fillStyle = d.bg; c.fillRect(0, 0, w, h);
  c.fillStyle = d.ac;
  if (d.kind === 'cloth') { for (const yy of [7, 12, h - 15, h - 10]) c.fillRect(0, yy, w, 2); }
  else if (d.kind === 'jacket') { c.fillRect(0, 0, w, 18); c.fillRect(0, h - 40, w, 2); }
  else { c.fillRect(0, 0, w, 6); c.fillRect(0, h - 38, w, 38); }
  if (d.kind === 'cloth') { c.fillStyle = 'rgba(255,255,255,0.05)'; c.fillRect(w * 0.15, 0, w * 0.12, h); }
  c.translate(w / 2, 0); c.rotate(Math.PI / 2);
  const top = d.kind === 'jacket' ? 22 : 16, foot = 42, t = shortTitle(d.b.t), au = authorWord(d.b.a);
  const fam = d.kind === 'jacket' ? SANS : SERIF, weight = d.kind === 'paper' ? 'italic 600' : '700';
  txt(c, d.kind === 'cloth' ? t.toUpperCase() : t, top + (h - top - foot) / 2, 0, h - top - foot - 4, w * 0.78, w * 0.58, { color: d.fg, family: fam, weight, lines: w > 30 ? 2 : 1 });
  txt(c, au.toUpperCase(), h - foot / 2 + 2, 0, foot - 8, w * 0.6, w * 0.34, { color: d.kind === 'paper' ? '#f6f0e2' : d.ac === '#1a1a1a' ? '#f6ecd8' : d.ac, family: SANS, weight: '700' });
  c.restore();
}

// The one canvas: the spines, the covers as cloth (their pictures come later, cover()), and the bits at the foot.
function paintAtlas(spines, covers) {
  const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH; const c = cv.getContext('2d');
  c.fillStyle = '#7a7268'; c.fillRect(0, 0, SW, SH);
  for (const d of spines) paintSpine(c, d);
  covers.forEach((cd, i) => {
    const x = 2 + (i % COVER_COLS) * (COVER_W + 3), y = COVER_ROWS[Math.floor(i / COVER_COLS)]; cd.cell = [x, y, x + COVER_W, y + COVER_H];
    c.drawImage(clothCover(cd.b, COVER_W, COVER_H), x, y);
  });
  c.fillStyle = '#ffffff'; c.fillRect(WHITE[0] - 6, WHITE[1] - 6, WHITE[2] - WHITE[0] + 12, WHITE[3] - WHITE[1] + 12);
  c.fillStyle = '#ebe3cd'; c.fillRect(PAGES[0], PAGES[1], PAGES[2] - PAGES[0], PAGES[3] - PAGES[1]);
  c.fillStyle = 'rgba(120,100,70,0.28)'; for (let y = PAGES[1] + 1; y < PAGES[3]; y += 3) c.fillRect(PAGES[0], y, PAGES[2] - PAGES[0], 1);
  c.fillStyle = '#6e6458'; c.fillRect(PAGES[0], PAGES[1], PAGES[2] - PAGES[0], 4); c.fillRect(PAGES[0], PAGES[3] - 4, PAGES[2] - PAGES[0], 4);      // the boards either side of the pages
  c.fillStyle = '#16231d'; c.fillRect(HEADER[0], HEADER[1], HEADER[2] - HEADER[0], HEADER[3] - HEADER[1]);
  c.fillStyle = '#c9a24a'; c.fillRect(HEADER[0] + 3, HEADER[1] + 3, HEADER[2] - HEADER[0] - 6, 2); c.fillRect(HEADER[0] + 3, HEADER[3] - 5, HEADER[2] - HEADER[0] - 6, 2);
  txt(c, 'BOOKS', (HEADER[0] + HEADER[2]) / 2, (HEADER[1] + HEADER[3]) / 2 + 1, HEADER[2] - HEADER[0] - 16, 30, 30, { color: '#f2dca0' });
  return cv;
}

// ---------------------------------------------------------------- books into one mesh
// Boxes whose seen faces each show a piece of the canvas: [cell, turn, colour]. A cell is in canvas pixels; turn (0 to 3)
// turns what is shown on the face a quarter at a time; the colour (linear) multiplies it (white shows the canvas as painted).
const FACES = {
  pz: (x0, x1, y0, y1, z0, z1) => [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]],
  nz: (x0, x1, y0, y1, z0, z1) => [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]],
  px: (x0, x1, y0, y1, z0, z1) => [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]],
  nx: (x0, x1, y0, y1, z0, z1) => [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]],
  py: (x0, x1, y0, y1, z0, z1) => [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]],
};
class Pile {
  constructor() { this.p = []; this.n = []; this.t = []; this.c = []; this.i = []; this.hits = []; this.M = new THREE.Matrix4(); this.N = new THREE.Matrix3(); this.v = new THREE.Vector3(); }
  at(M) { this.M.copy(M); this.N.getNormalMatrix(M); return this; }
  box(x0, x1, y0, y1, z0, z1, F) { for (const k in F) if (F[k]) this.face(FACES[k](x0, x1, y0, y1, z0, z1), F[k]); }
  // A book's box: drawn as box() is, and noted as that book's (which triangles are its, for a click; where it is, for E).
  book(entry, x0, x1, y0, y1, z0, z1, F) {
    const t0 = this.i.length / 3; this.box(x0, x1, y0, y1, z0, z1, F); this.hits.push([t0, this.i.length / 3, entry]);
    entry.p = new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, z1).applyMatrix4(this.M);
    return entry;
  }
  face(q, [cell, turn, col]) {
    const k = this.p.length / 3, e = inset(cell), uv = [[e[0], e[3]], [e[2], e[3]], [e[2], e[1]], [e[0], e[1]]];
    for (let j = 0; j < 4; j++) { this.v.set(q[j][0], q[j][1], q[j][2]).applyMatrix4(this.M); this.p.push(this.v.x, this.v.y, this.v.z); const t = uv[(j + turn) % 4]; this.t.push(t[0] / SW, 1 - t[1] / SH); this.c.push(col.r, col.g, col.b); }
    this.v.set(q[4][0], q[4][1], q[4][2]).applyMatrix3(this.N).normalize(); for (let j = 0; j < 4; j++) this.n.push(this.v.x, this.v.y, this.v.z);
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  get count() { return this.p.length / 3; }
  mesh(mat) {
    if (!this.i.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.t, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.count > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1));
    g.computeBoundingBox(); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.userData.hits = this.hits;
    this.p = this.n = this.t = this.c = this.i = null;
    return m;
  }
}
// The book a triangle of a mesh is part of, or null.
function bookAt(mesh, tri) {
  const h = mesh.userData.hits; if (!h) return null;
  let lo = 0, hi = h.length - 1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (tri < h[m][0]) hi = m - 1; else if (tri >= h[m][1]) lo = m + 1; else return h[m][2]; }
  return null;
}
const WHITE_C = new THREE.Color(1, 1, 1), PAGE_C = new THREE.Color(1, 1, 1), _m = new THREE.Matrix4(), _r = new THREE.Matrix4(), _e = new THREE.Euler();
// The frame furnish.js gave an item (u across, y up, d out from its back), as a matrix into the world.
const frameOf = m => new THREE.Matrix4().makeBasis(new THREE.Vector3(m.fz, 0, -m.fx), new THREE.Vector3(0, 1, 0), new THREE.Vector3(m.fx, 0, m.fz)).setPosition(m.x, m.y, m.z);
// base * translate(x, y, z) * turn (about y, then tilted about x)
const place = (base, x, y, z, ry = 0, rx = 0) => _m.copy(base).multiply(_r.makeTranslation(x, y, z)).multiply(_r.makeRotationFromEuler(_e.set(rx, ry, 0, 'YXZ')));
// A shelf, a table or a rack: the books on it, in order, each once (what ‹ › leafs through when one of them is open).
const unitOf = (room, name) => ({ room, name, list: [], keys: new Set(), entries: [] });
const enter = (unit, b) => { const e = { b, unit }; if (!unit.keys.has(b.k)) { unit.keys.add(b.k); unit.list.push(b); } unit.entries.push(e); return e; };

// data/books.json, asked for as the game loads (it is wanted at once, here): by the time the building is furnished it has come.
let DATA = null, CAME = false;
loadBooks().then(d => { DATA = d; CAME = true; }, () => { CAME = true; });

feature({
  id: 'bookshop',
  init(k) {
    this.k = k;
    const marks = this.marks = (k.plan.marks || []).filter(m => m.kind === 'books' || m.kind === 'bookRack');
    this.racks = []; this.rooms = new Set(marks.map(m => m.room)); this.units = []; this.spinning = 0; this.queue = [];
    this.coverRooms = new Set(marks.filter(m => m.kind === 'bookRack' || m.table || m.stock !== 'books').map(m => m.room));      // (where covers show: the shop's tables, racks and shelves of mugs)
    if (!marks.length) return;
    if (CAME) this._build(k, DATA); else this.later = true;      // (not yet: the first update after it comes builds them)
  },
  _build(k, d) {
    this.later = false; this.built = true;
    const marks = this.marks;
    if (!d || !d.all.length) return;
    const list = stockList(d, k.museum && k.museum.arts);
    const spines = this.spines = spineDesigns(list);
    const covers = this.covers = list.slice(0, COVER_COLS * COVER_ROWS.length).map(b => ({ b }));
    this.byKey = new Map(spines.map(s => [s.b.k, s]));
    const cv = this.canvas = paintAtlas(spines, covers);
    const tex = this.tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    // Lit as furnish.js lights everything in the building (src/museum.js): a little glow of its own colour, here the canvas's.
    const mat = this.mat = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, vertexColors: true, roughness: 0.8, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0.26 });
    mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n\ttotalEmissiveRadiance *= vColor.rgb;'); };
    mat.customProgramCacheKey = () => 'bookshop';
    for (const s of spines) s.side = new THREE.Color(s.bg);
    const g = this.group = new THREE.Group(); g.name = 'bookshop'; k.group.add(g);
    const piles = new Map(), pileOf = room => { let p = piles.get(room); if (!p) piles.set(room, p = new Pile()); return p; };
    let ri = 0;
    for (const m of marks) {
      if (m.kind === 'bookRack') { this._rack(m, g, ri++); continue; }
      const P = pileOf(m.room), base = frameOf(m), r = rng(seedOf(m.x, m.z));
      if (m.table) { const u = this._unit(m.room, 'On this table'); this._table(P, base, m, r, u); continue; }
      for (const y of [...new Set(m.slots.map(q => q[2]))]) {
        const u = this._unit(m.room, 'On this shelf'); this.cursor = Math.floor(r() * spines.length); this.copies = 0;
        if (m.stock === 'books') { this._row(P, base, -m.w / 2 + 0.006, m.w / 2 - 0.006, y, m.back, r, u); continue; }      // (every shelf furnish.js put books on, end to end)
        // a 'merch' shelf: a book face out or a pile where furnish.js would have stood a box, the mugs left where they are,
        // and the room between them filled with books standing
        const here = m.slots.filter(q => q[2] === y).sort((p, q) => p[0] - q[0]); let w0 = -m.w / 2 + 0.006;
        for (const q of here) { if (q[0] - w0 > 0.07) this._row(P, base, w0 + 0.004, q[0] - 0.012, y, m.back, r, u); if (!q[5]) this._mixed(P, base, q, m.back, r, u); w0 = Math.max(w0, q[1]); }
        if (m.w / 2 - 0.006 - w0 > 0.07) this._row(P, base, w0 + 0.004, m.w / 2 - 0.006, y, m.back, r, u);
      }
    }
    for (const P of piles.values()) { const mesh = P.mesh(mat); if (mesh) { mesh.matrixAutoUpdate = false; g.add(mesh); } }
    this.units = this.units.filter(u => u.list.length);
    for (const u of this.units) { const ps = u.entries.filter(e => e.p && !e.rack).map(e => e.p); u.box = ps.length ? { x0: Math.min(...ps.map(p => p.x)), x1: Math.max(...ps.map(p => p.x)), z0: Math.min(...ps.map(p => p.z)), z1: Math.max(...ps.map(p => p.z)) } : null; }
    this.queue = covers.slice();      // (their pictures: once the toy is in the room, update)
    pickable(k, g, hit => {
      const e = hit.object.userData.rack ? this._rackBook(hit) : bookAt(hit.object, hit.faceIndex);
      if (!e || !k.room || e.unit.room !== k.room.id) return null;
      return () => this.open(e);
    });
  },
  _unit(room, name) { const u = unitOf(room, name); this.units.push(u); return u; },
  // Where a book was found, for the top of the open book: the shop's books, or the room's own name.
  _where(room) { const r = this.k.plan.byId[room], n = (r && (r.gallery || r.name)) || ''; return SHOP.test(n) || SHOP.test(room) ? 'The Museum Shop · Books' : n || 'A book'; },

  // The next spine along the shelf: the books in the order of the list, one to three copies of each.
  _spine(r) {
    if (!this.copies) { this.cursor = (this.cursor + 1) % this.spines.length; this.copies = r() < 0.5 ? 1 : r() < 0.7 ? 2 : 3; }
    this.copies--;
    const d = this.spines[this.cursor];
    return { d, face: [d.cell, 0, WHITE_C], side: [WHITE, 0, d.side] };
  },
  // A book for a face-out place (a cover): the next of the covers, from where this place starts.
  _cover(r) { return this.covers[Math.floor(r() * this.covers.length) % this.covers.length]; },
  // The sides of a book whose cover shows: its spine's colour if it has a spine on the shelves, a plain board if not.
  _boards(b) { const s = this.byKey.get(b.k); return s ? { spine: [s.cell, 3, WHITE_C], side: [WHITE, 0, s.side] } : { spine: [WHITE, 0, new THREE.Color(0x3a3030)], side: [WHITE, 0, new THREE.Color(0x3a3030)] }; },

  // A shelf of books standing, spines out, flush with its front edge and packed end to end; now and then a gap near one
  // end, and a book leaning over into it on its neighbour.
  _row(P, base, u0, u1, y, back, r, unit) {
    const lean = r() < 0.45, left = lean && r() < 0.5, room = lean ? 0.08 + r() * 0.07 : 0;
    const a0 = left ? u0 + room : u0, a1 = left ? u1 : u1 - room;
    P.at(base); let u = a0, first = null, last = null;
    while (u < a1 - 0.014) {
      const b = this._spine(r); let t = b.d.w * PX; if (u + t > a1) { t = a1 - u; if (t < 0.014) break; }
      const bh = b.d.hm, dep = 0.19 + (b.d.r * 0.07);
      P.book(enter(unit, b.d.b), u, u + t, y, y + bh, back - dep, back, { pz: b.face, py: [PAGES, 1, PAGE_C], nx: b.side, px: b.side });
      if (!first) first = { u, bh }; last = { u: u + t, bh }; u += t + (r() < 0.04 ? 0.005 : 0.0008);
    }
    if (!lean || !last) return;
    // the one leaning over into the gap: tipped on the corner of its foot until it rests on the top of the end book
    const b = this._spine(r), t = Math.min(0.035, b.d.w * PX), a = 0.24 + r() * 0.14, end = left ? first : last, bh = Math.min(0.32, end.bh * (1.02 + r() * 0.08));
    const foot = left ? end.u - end.bh * Math.tan(a) * 0.98 : end.u + end.bh * Math.tan(a) * 0.98;
    if (left ? foot - t * Math.cos(a) < u0 + 0.004 : foot + t * Math.cos(a) > u1 - 0.004) return;
    P.at(place(base, foot, y, 0, 0, 0).multiply(_r.makeRotationZ(left ? -a : a)));
    P.book(enter(unit, b.d.b), left ? -t : 0, left ? 0 : t, 0, bh, back - 0.21, back, { pz: b.face, py: [PAGES, 1, PAGE_C], nx: b.side, px: b.side });
    P.at(base);
  },
  // A book lying down, spine to the front (+z), its cover up: x across (the book's height), y up, z in from the spine.
  _lying(P, M, most, dep, r, unit) {
    const b = this._spine(r), w = Math.min(b.d.hm, most), t = b.d.w * PX;
    P.at(M); P.book(enter(unit, b.d.b), -w / 2, w / 2, 0, t, -dep, 0, { pz: [b.d.cell, 3, WHITE_C], py: b.side, px: [PAGES, 0, PAGE_C], nx: [PAGES, 0, PAGE_C] });
    return t;
  },
  // A book lying down with its cover up the right way for whoever stands at +z: the spine on its left (-x), pages to the front.
  _flat(P, M, w, dep, cover, r, unit) {
    if (cover) { const bd = this._boards(cover.b), t = 0.026 + r() * 0.016; P.at(M); P.book(enter(unit, cover.b), -w / 2, w / 2, 0, t, -dep / 2, dep / 2, { py: [cover.cell, 0, WHITE_C], nx: bd.spine, pz: [PAGES, 0, PAGE_C], px: [PAGES, 0, PAGE_C], nz: bd.side }); return t; }
    const b = this._spine(r), t = b.d.w * PX;
    P.at(M); P.book(enter(unit, b.d.b), -w / 2, w / 2, 0, t, -dep / 2, dep / 2, { py: b.side, nx: [b.d.cell, 3, WHITE_C], pz: [PAGES, 0, PAGE_C], px: [PAGES, 0, PAGE_C], nz: b.side });
    return t;
  },
  // A book stood up face out, leaning back a little: its foot's front edge at the origin of M, x across, the cover facing +z.
  _faceOut(P, M, w, h, t, cover, unit) {
    const bd = this._boards(cover.b);
    P.at(M); return P.book(enter(unit, cover.b), -w / 2, w / 2, 0, h, -t, 0, { pz: [cover.cell, 0, WHITE_C], py: [PAGES, 1, PAGE_C], px: [PAGES, 1, PAGE_C], nx: bd.side });
  },
  // Between the mugs on a 'merch' shelf: a book stood face out where there is the height for it, otherwise a pile.
  _mixed(P, base, [u0, u1, y, h], back, r, unit) {
    const w = u1 - u0, uc = (u0 + u1) / 2;
    if (h > 0.16 && w >= 0.13 && r() < 0.6) {
      const bw = Math.min(w - 0.01, 0.15 + r() * 0.08), bh = Math.min(0.33, bw * (1.08 + r() * 0.24)), t = 0.01 + r() * 0.015;
      this._faceOut(P, place(base, uc, y, back - 0.05, (r() - 0.5) * 0.12, -0.13), bw, bh, t, this._cover(r), unit);
    } else {
      const n = Math.max(1, Math.round(h / 0.034)); let yy = y;
      for (let i = 0; i < n && yy < y + h + 0.02; i++) yy += this._lying(P, place(base, uc + (r() - 0.5) * 0.02, yy, back - 0.01 - r() * 0.02, (r() - 0.5) * 0.12), Math.max(0.12, Math.min(0.3, w * (0.82 + r() * 0.18))), 0.16 + r() * 0.08, r, unit);
    }
  },
  // A shop table: piles of art books, the top one's cover up, and a book stood up on each side of the riser.
  _table(P, base, m, r, unit) {
    this.cursor = Math.floor(r() * this.spines.length); this.copies = 0;
    for (const [u, d, bw, n] of m.piles) {
      const face = d < 0.6 ? Math.PI : 0;      // (read from the side of the table it is nearer)
      let yy = 0.84;
      for (let i = 0; i < n; i++) yy += this._flat(P, place(base, u + (r() - 0.5) * 0.02, yy, d + (r() - 0.5) * 0.02, face + (r() - 0.5) * 0.14), Math.min(0.36, bw * (0.82 + r() * 0.14)), 0.24 + r() * 0.05, i === n - 1 ? this._cover(r) : null, r, unit);
    }
    for (const [d, ry] of [[0.7, 0], [0.5, Math.PI]]) {
      const t = 0.022, h = 0.3, a = 0.07, M = place(base, 0, 0.84, d + (ry ? -1 : 1) * (t + h * Math.sin(a) + 0.006), ry, -a);
      this._faceOut(P, M, 0.24, h, t, this._cover(r), unit);
    }
  },

  // ---------------------------------------------------------------- the revolving racks
  // Four faces of five pockets round a square post, on furnish.js's pole; a book face out in each pocket and a sign on top.
  _rack(m, parent, n) {
    const grp = new THREE.Group(); grp.position.set(m.x, m.y, m.z); grp.rotation.y = Math.atan2(m.fx, m.fz); parent.add(grp);
    const P = new Pile(), r = rng(seedOf(m.x, m.z) + 7), I = new THREE.Matrix4(), wire = new THREE.Color(0xb8bec6), post = new THREE.Color(0x2e3238), A = 0.072, TIERS = [0.42, 0.692, 0.964, 1.236, 1.508];
    const unit = this._unit(m.room, 'On this rack'), C = this.covers, start = (n * 20 + Math.floor(r() * 7)) % C.length;
    P.at(I).box(-A, A, 0.4, 1.8, -A, A, { pz: [WHITE, 0, post], nz: [WHITE, 0, post], px: [WHITE, 0, post], nx: [WHITE, 0, post] });
    const books = [[], [], [], []];
    for (let f = 0; f < 4; f++) {
      const F = new THREE.Matrix4().makeRotationY(f * Math.PI / 2);
      P.at(F);
      for (const ty of TIERS) {
        P.box(-0.132, 0.132, ty, ty + 0.006, A, 0.122, { py: [WHITE, 0, wire], pz: [WHITE, 0, wire] });      // the shelf of the pocket
        P.box(-0.132, 0.132, ty + 0.03, ty + 0.042, 0.119, 0.123, { pz: [WHITE, 0, wire], nz: [WHITE, 0, wire], py: [WHITE, 0, wire] });      // the wire across its front
      }
      for (const sx of [-1, 1]) P.box(sx * 0.132 - 0.003, sx * 0.132 + 0.003, 0.4, 1.78, 0.115, 0.123, { pz: [WHITE, 0, wire], px: [WHITE, 0, wire], nx: [WHITE, 0, wire] });
      TIERS.forEach((ty, i) => {
        const cover = C[(start + f * 5 + i) % C.length], bw = 0.17 + r() * 0.045, bh = Math.min(0.245, bw * (1.1 + r() * 0.22)), t = 0.008 + r() * 0.01;
        const a = Math.asin(Math.min(0.5, (0.116 - t - A - 0.004) / bh));
        const e = this._faceOut(P, F.clone().multiply(place(I, (r() - 0.5) * 0.01, ty + 0.006, 0.116, 0, -a)), bw, bh, t, cover, unit);
        books[f][i] = e;
      });
      P.at(F).box(-0.136, 0.136, 1.8, 1.9, -0.136, 0.136, { pz: [HEADER, 0, WHITE_C] });      // the sign over each face
    }
    P.at(I).box(-0.136, 0.136, 1.8, 1.9, -0.136, 0.136, { py: [WHITE, 0, post] });
    const mesh = P.mesh(this.mat); grp.add(mesh);
    const rk = { m, grp, room: m.room, at: { x: m.x, y: m.y, z: m.z }, books, unit, w: 0, turned: 0, told: true, base: grp.rotation.y };
    mesh.userData.rack = rk; for (const row of books) for (const e of row) e.rack = rk;
    this.racks.push(rk);
  },
  _rackBook(hit) { return bookAt(hit.object, hit.faceIndex); },

  // The book facing you, on the face of the rack turned most nearly your way, at the height of your eye.
  _facing(rk, k) {
    const cam = k.G.camera ? k.G.camera.position : k.pos, a = Math.atan2(cam.x - rk.at.x, cam.z - rk.at.z) - rk.grp.rotation.y;
    const f = ((Math.round(a / (Math.PI / 2)) % 4) + 4) % 4, y = cam.y - rk.at.y, tiers = [0.54, 0.81, 1.08, 1.35, 1.62];
    let i = 0; for (let j = 1; j < 5; j++) if (Math.abs(tiers[j] - y) < Math.abs(tiers[i] - y)) i = j;
    return rk.books[f][i];
  },

  // A book opened (src/bookview.js), with the others where it was to leaf through.
  open(e) {
    const k = this.k, u = e.unit, rk = e.rack;
    openBook(k, u.list.map(b => ({ b })), Math.max(0, u.list.indexOf(e.b)), { where: this._where(u.room), count: u.name.replace(/^On/, 'on'), spin: rk ? () => this.spin(rk, k) : null });
  },

  near(v, k) {
    if (!this.units.length || !k.room || !this.rooms.has(k.room.id) || bookOpen() || k.G.state !== 'play') return null;
    const p = k.pos;
    let best = null, bd = 0.95 * 0.95;
    for (const rk of this.racks) { if (rk.room !== k.room.id || !k.close(rk.at, 0.95, 1.2)) continue; const d = (p.x - rk.at.x) ** 2 + (p.z - rk.at.z) ** 2; if (d < bd) { bd = d; best = rk; } }
    if (best) {
      if (Math.abs(best.w) > 0.05) return { verb: 'SPIN', hint: 'A revolving rack of books. E to spin it again.', card: ['Revolving book rack', 'Round it goes.', 'spin it again'], act: () => this.spin(best, k) };
      const e = this._facing(best, k);
      return { verb: 'OPEN', hint: `A revolving rack of books. E to open ${shortTitle(e.b.t)}.`, card: ['Revolving book rack', `Facing you: ${shortTitle(e.b.t)}`, 'open the book'], act: () => this.open(e) };
    }
    // The book in front of the toy: the nearest to a point a little ahead of it, at about the height the camera is, and ahead
    // of it, not beside or behind. (Out of the shop, closer still: an office's bookcase stands by its desk and its computer,
    // src/officepc.js, which come after this in the list of things to do and would otherwise be crowded out.)
    const fx = Math.sin(k.v.yaw || 0), fz = Math.cos(k.v.yaw || 0), ax = p.x + fx * 0.35, az = p.z + fz * 0.35, reach = this.coverRooms.has(k.room.id) ? 1.0 : 0.7;
    const cam = k.G.camera ? k.G.camera.position : p, ey = Math.max(p.y + 0.15, Math.min(p.y + 1.9, cam.y));
    let pick = null, ps = 1e9;
    for (const u of this.units) {
      if (u.room !== k.room.id || !u.box || ax < u.box.x0 - 1 || ax > u.box.x1 + 1 || az < u.box.z0 - 1 || az > u.box.z1 + 1) continue;
      for (const e of u.entries) {
        if (!e.p || e.rack) continue;
        const dh = Math.hypot(e.p.x - ax, e.p.z - az); if (dh > reach) continue;
        const ox = e.p.x - p.x, oz = e.p.z - p.z, o = Math.hypot(ox, oz); if (o > 0.3 && (ox * fx + oz * fz) / o < 0.3) continue;
        const s = dh + 0.3 * Math.abs(e.p.y - ey); if (s < ps) { ps = s; pick = e; }
      }
    }
    if (!pick) return null;
    const b = pick.b, by = [b.a, b.y || ''].filter(Boolean).join(', ');
    return { verb: 'OPEN', hint: `${shortTitle(b.t)}. E to open it.`, card: [shortTitle(b.t), by, 'open the book'], act: () => this.open(pick) };
  },
  // A push: it turns faster, up to a point, and creaks as it goes. (Reduce motion: a gentle push, soon over.)
  spin(rk, k) {
    const calm = !!(k.G.set && k.G.set.reduce), was = Math.abs(rk.w);
    rk.w = Math.min(calm ? 3 : 9, rk.w + (calm ? 2.2 : 4.5)); rk.told = false;
    if (was < 0.05) this.spinning++;
    k.synth.noise(0.32, { vol: 0.03, lp: 700 }); k.synth.note(150 + Math.random() * 30, 0.22, { type: 'sawtooth', vol: 0.006 });
  },
  active(k) { return (this.later && CAME) || this.spinning > 0 || (this.queue.length > 0 && !!k.room && this.coverRooms.has(k.room.id)) || !!this.dirty; },
  update(dt, k) {
    if (this.later) { if (CAME) this._build(k, DATA); return; }
    this._covers(dt, k);
    const calm = !!(k.G.set && k.G.set.reduce);
    for (const rk of this.racks) {
      if (!rk.w) continue;
      // slowed by friction: a little always, and more the faster it goes (calmer still with Reduce motion)
      const slow = (calm ? 0.9 : 0.45) + (calm ? 0.5 : 0.32) * rk.w;
      rk.w = Math.max(0, rk.w - slow * dt);
      const before = Math.floor(rk.turned / (Math.PI / 2)); rk.turned += rk.w * dt; rk.grp.rotation.y = rk.base + rk.turned;
      if (Math.floor(rk.turned / (Math.PI / 2)) !== before && k.close(rk.at, 8, 3)) k.synth.note(2300 + Math.random() * 200, 0.035, { type: 'square', vol: 0.004 + Math.min(0.008, rk.w * 0.0012) });      // a tick as each face goes by
      if (rk.w < 0.02) {
        rk.w = 0; this.spinning = Math.max(0, this.spinning - 1);
        if (!rk.told && k.close(rk.at, 2.5, 1.5)) { rk.told = true; const e = this._facing(rk, k); k.say(`Facing you: ${shortTitle(e.b.t)}${e.b.a ? ', by ' + e.b.a : ''}.`, 0, 3.5, true); }
      }
    }
  },
  // The covers' pictures, while the toy is in the shop: a few asked for at a time, each painted over its cloth as it comes, and
  // the canvas sent to the graphics card again now and then (not for every one: it is a big canvas).
  _covers(dt, k) {
    if (this.queue.length && k.room && this.coverRooms.has(k.room.id)) {
      this.inflight = this.inflight || 0;
      while (this.inflight < 4 && this.queue.length) {
        const cd = this.queue.shift(); if (!cd.b.c) continue;
        this.inflight++;
        const img = new Image(); img.crossOrigin = 'anonymous'; img.decoding = 'async';
        const fin = ok => {
          this.inflight--;
          if (!ok || img.naturalWidth < 8) return;
          const c = this.canvas.getContext('2d'), [x, y] = cd.cell, iw = img.naturalWidth, ih = img.naturalHeight, want = COVER_W / COVER_H;
          let sw = iw, sh = ih, sx = 0, sy = 0; if (iw / ih > want) { sw = ih * want; sx = (iw - sw) / 2; } else { sh = iw / want; sy = (ih - sh) / 2; }
          c.drawImage(img, sx, sy, sw, sh, x, y, COVER_W, COVER_H); this.dirty = true;
        };
        img.onload = () => fin(true); img.onerror = () => fin(false);
        img.src = coverUrl(cd.b, 'M');
      }
    }
    this.sent = (this.sent || 0) + dt;
    if (this.dirty && (this.sent > 0.8 || (!this.queue.length && !this.inflight))) { this.dirty = false; this.sent = 0; this.tex.needsUpdate = true; }
  },
  reset() { for (const rk of this.racks || []) if (rk.w) { rk.w = 0; this.spinning = 0; } },
});
