// The showroom: down the Museum Shop's west wall, every toy there is stands on a table of its own, turning slowly on a
// turntable, with a card on the front of the table. (The owner, 2026-12-08: "the show room of drones and cars in the
// gift store should be up on tables turning ... 'v' still switches vehicles, and you can toggle through them at will.")
//
// Every toy in garage.js VEHICLES has a table, in that order: cars, then drones (the secret one is a bare turntable
// with '???' on its card until it is yours). The card says what the toy is and where you stand with it: yours, the one
// you are in, its price (the toys sold here: buy at the table, which opens the shop's SHOWROOM tab, src/giftshop.js),
// or what still has to be done for it. Drive up to a table of a toy you own and press the action button to be in it
// at once (main.js G.shell.toy: the same as V, which goes round every toy you own).
//
// What it costs: every model on every table is merged, per kind of surface, into one mesh for the whole row (a few
// dozen meshes in all), and turned in its vertex shader about its own table's centre: nothing is moved per frame but
// one number. The models keep their own finish (the RC Car's studio reflections and rim of light, src/vehicles.js).
// The tables are two meshes, with the shop's own lit lines, and the turntables' tops one more. Drawn only while the
// toy is in or near the shop.
//
// For tests: G.showroom = { tables: [{ i, id, x, z }], front(i) }.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { feature } from './features.js';
import { VEHICLES, buildVehicle, repaint } from './garage.js';

const ROOM = 'F1-shop';
const N = VEHICLES.length;
// In the shop's own terms (src/layout.js F1-shop: x 19.5..30, z 125.3..149.3): the tables stand out from the shelves on the west wall.
const T = { x0: 20.08, x1: 20.9, z0: 130.6, pitch: 0.89, half: 0.39, top: 0.27, R: 0.34, reach: 0.41 };
const SPIN = 0.45;      // radians a second

// ---------------------------------------------------------------- the turning: one number for every model on every table
const TURN = { value: 0 };
const _turn = new Map();
const own = (m, k) => Object.prototype.hasOwnProperty.call(m, k);
// What a surface is, for merging: a plain one (baked: its colour and glow go into its vertices) by its finish alone,
// rounded a little, so that the whole row is a few dozen meshes; one with a picture on it, exactly.
function sig(m, baked) {
  const c = x => (x && x.getHexString ? x.getHexString() : ''), q = (x, k) => (x === undefined ? '' : Math.round(x / k));
  return [m.type, baked ? '' : c(m.color), baked ? '' : c(m.emissive) + m.emissiveIntensity, baked ? q(m.roughness, 0.05) : m.roughness, baked ? q(m.metalness, 0.05) : m.metalness, m.map ? m.map.uuid : '', m.alphaMap ? m.alphaMap.uuid : '', m.envMap ? m.envMap.uuid : '', baked ? q(m.envMapIntensity, 0.1) : m.envMapIntensity, m.transparent ? 1 : 0, q(m.opacity, 0.05), m.side, m.flatShading ? 1 : 0, m.toneMapped === false ? 0 : 1, m.blending, m.depthWrite ? 1 : 0, own(m, 'customProgramCacheKey') ? m.customProgramCacheKey() : ''].join('|');
}
// A copy of a toy's material that turns: each vertex carries its table's centre, its own start angle, and how far it bobs
// (a drone hovers over its turntable). Its colour is in its vertices unless a picture is on it.
function turning(src, key, baked) {
  if (_turn.has(key)) return _turn.get(key);
  const m = src.clone(), prev = own(src, 'onBeforeCompile') ? src.onBeforeCompile : null, pk = own(src, 'customProgramCacheKey') ? String(src.customProgramCacheKey()) : '';
  if (baked) { m.vertexColors = true; if (m.color) m.color.setRGB(1, 1, 1); }
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev(sh, r);
    sh.uniforms.uTurnT = TURN;
    if (baked) {      // its glow, from its vertices too (before the rim of light, which adds to it)
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 emis;\nvarying vec3 vEmis;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vEmis = emis;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vEmis;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance = vEmis;');
    }
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 turn;\nuniform float uTurnT;\nmat2 turnM(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n  objectNormal.xz = turnM(uTurnT + turn.z) * objectNormal.xz;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed.xz = turn.xy + turnM(uTurnT + turn.z) * (transformed.xz - turn.xy);\n  transformed.y += turn.w * sin(uTurnT * 3.7 + turn.z * 2.0);');
  };
  m.customProgramCacheKey = () => pk + '|turn';
  _turn.set(key, m);
  return m;
}
// A model's parts, in the showroom's frame, ready to merge: Map(key -> { mat, list: [geometry] }).
function parts(root, cx, cz, phase, bob) {
  root.updateMatrixWorld(true);
  const by = new Map();
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || !o.visible) return;
    let hid = false; for (let p = o.parent; p; p = p.parent) if (!p.visible) hid = true; if (hid) return;
    const mat = o.material, pic = !!(mat.map || mat.alphaMap || mat.emissiveMap), baked = !pic;
    const key = (baked ? 'b' : 'p') + sig(mat, baked) + (pic && mat.vertexColors ? '|vc' : '');
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal' && !(n === 'uv' && pic) && !(n === 'color' && (baked || mat.vertexColors))) g.deleteAttribute(n);
    if (!g.attributes.normal) g.computeVertexNormals();
    g.morphAttributes = {};
    const n = g.attributes.position.count;
    if (baked) {      // its colour, into its vertices
      const c = mat.color || new THREE.Color(1, 1, 1), a = new Float32Array(n * 3), had = mat.vertexColors && g.attributes.color;
      for (let q = 0; q < n; q++) { a[q * 3] = c.r * (had ? had.getX(q) : 1); a[q * 3 + 1] = c.g * (had ? had.getY(q) : 1); a[q * 3 + 2] = c.b * (had ? had.getZ(q) : 1); }
      g.setAttribute('color', new THREE.BufferAttribute(a, 3));
      const e = mat.emissive ? mat.emissive.clone().multiplyScalar(mat.emissiveIntensity ?? 1) : new THREE.Color(0, 0, 0), b = new Float32Array(n * 3);
      for (let q = 0; q < n; q++) { b[q * 3] = e.r; b[q * 3 + 1] = e.g; b[q * 3 + 2] = e.b; }
      g.setAttribute('emis', new THREE.BufferAttribute(b, 3));
    }
    g.applyMatrix4(o.matrixWorld);
    const t = new Float32Array(n * 4); for (let q = 0; q < n; q++) { t[q * 4] = cx; t[q * 4 + 1] = cz; t[q * 4 + 2] = phase; t[q * 4 + 3] = bob; }
    g.setAttribute('turn', new THREE.BufferAttribute(t, 4));
    if (!by.has(key)) by.set(key, { mat: turning(mat, key, baked), list: [] });
    by.get(key).list.push(g);
  });
  return by;
}

// The tables' own plain parts: colour in the vertices, two materials shared with the shop's fit-out (src/giftshop.js glowing(0.2), its lit lines).
const SHARED = {};
function sharedMat(kind) {
  if (SHARED[kind]) return SHARED[kind];
  let m;
  if (kind === 'std') { m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, metalness: 0.05 }); const k = 0.2;
    m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n  totalEmissiveRadiance += vColor.rgb * ${k.toFixed(3)};`); };
    m.customProgramCacheKey = () => 'shopglow' + k; }
  else m = new THREE.MeshBasicMaterial({ vertexColors: true });
  return (SHARED[kind] = m);
}
function coloured(geo, hex, turn) {
  const g = geo.index ? geo.toNonIndexed() : geo; g.deleteAttribute('uv');
  const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  if (turn) { const t = new Float32Array(n * 4); for (let i = 0; i < n; i++) t.set(turn, i * 4); g.setAttribute('turn', new THREE.BufferAttribute(t, 4)); }
  return g;
}

feature({
  id: 'showroom',
  init(k) {
    const r = k.plan.byId[ROOM]; if (!r) return;
    this.k = k; this.r = r; this.y = r.y;
    const G = k.G;
    const g = this.g = new THREE.Group(); g.position.y = r.y; g.name = 'the showroom'; k.group.add(g);
    const P = [], L = [], D = [];      // the tables (solid), their lit lines, and the turntables' tops (which turn)
    const box = (list, x0, x1, y0, y1, z0, z1, hex, turn) => { const b = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); b.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); list.push(coloured(b, hex, turn)); };
    const at = (list, geo, hex, x, y, z, turn) => { geo.translate(x, y, z); list.push(coloured(geo, hex, turn)); };
    const WOOD = 0x2a1c14, BODY = 0x16171d, BRASS = 0xc9a24a, LAMP = 0xffd9a0;
    this.tables = [];
    const xc = (T.x0 + T.x1) / 2, face = T.x1 - 0.06, tt = T.top;
    VEHICLES.forEach((v, i) => {
      const zc = T.z0 + (i + 0.5) * T.pitch, phase = i * 2.39;
      // a pedestal under a walnut top with a brass edge, a lit line under the lip on the aisle side
      box(P, T.x0 + 0.04, T.x1 - 0.04, 0, 0.025, zc - T.half + 0.04, zc + T.half - 0.04, 0x0c0d10);
      box(P, T.x0 + 0.06, face, 0.025, tt - 0.03, zc - T.half + 0.06, zc + T.half - 0.06, BODY);
      box(P, T.x0, T.x1, tt - 0.03, tt, zc - T.half, zc + T.half, WOOD);
      box(P, T.x0 - 0.004, T.x1 + 0.004, tt - 0.034, tt - 0.026, zc - T.half - 0.004, zc + T.half + 0.004, BRASS);
      box(L, face, face + 0.004, tt - 0.052, tt - 0.046, zc - T.half + 0.08, zc + T.half - 0.08, LAMP);
      // the turntable: a dark base, a glow round its foot (warm for a car, cool for a drone), and a top with brass studs that turns
      at(P, new THREE.CylinderGeometry(T.R + 0.02, T.R + 0.03, 0.014, 40), 0x1c1e26, xc, tt + 0.007, zc);
      at(L, new THREE.TorusGeometry(T.R + 0.026, 0.005, 6, 48).rotateX(Math.PI / 2), v.kind === 'car' ? 0xff8a3a : 0x3ad8ff, xc, tt + 0.012, zc);
      const turn = [xc, zc, phase, 0];
      at(D, new THREE.CylinderGeometry(T.R, T.R, 0.012, 48), 0x2a2c34, xc, tt + 0.02, zc, turn);
      for (let s = 0; s < 12; s++) { const a = s * Math.PI / 6; at(D, new THREE.CylinderGeometry(0.009, 0.009, 0.004, 8), BRASS, xc + Math.cos(a) * (T.R - 0.03), tt + 0.027, zc + Math.sin(a) * (T.R - 0.03), turn); }
      // the card, on the front of the table, facing the aisle
      const cv = document.createElement('canvas'); cv.width = 400; cv.height = 150; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      const card = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.15), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.88, 0.85, 0.78) }));
      card.position.set(face + 0.003, 0.12, zc); card.rotation.y = Math.PI / 2; g.add(card);
      const ob = { x0: T.x0, x1: T.x1, z0: zc - T.half, z1: zc + T.half, y0: r.y - 0.2, y1: r.y + tt + 0.03, showroom: true }; k.plan.obstacles.push(ob);
      this.tables.push({ i, v, x: xc, zc, phase, cv, tex, card, ob, shown: undefined, said: undefined, parts: null });
    });
    for (const [list, mat] of [[P, sharedMat('std')], [L, sharedMat('basic')]]) { const m = new THREE.Mesh(mergeGeometries(list), mat); m.matrixAutoUpdate = false; g.add(m); }
    { const m = new THREE.Mesh(mergeGeometries(D), turning(sharedMat('std'), 'table-top', false)); m.matrixAutoUpdate = false; m.frustumCulled = false; g.add(m); }
    this.row = new THREE.Group(); g.add(this.row);      // the models, merged (_rebuild)
    // the sign, high on the wall over the shelves
    { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 110; const c = cv.getContext('2d');
      c.fillStyle = '#0c0d12'; c.fillRect(0, 0, 640, 110); c.strokeStyle = '#c9a24a'; c.lineWidth = 4; c.strokeRect(8, 8, 624, 94);
      const gr = c.createLinearGradient(0, 0, 640, 0); gr.addColorStop(0, '#c9a24a'); gr.addColorStop(0.5, '#fff0c0'); gr.addColorStop(1, '#c9a24a');
      c.fillStyle = gr; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 58px Georgia, serif'; c.fillText('THE SHOWROOM', 320, 58);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
      const s = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.45), new THREE.MeshBasicMaterial({ map: t })); s.position.set(r.x0 + 0.03, 2.82, T.z0 + N * T.pitch / 2); s.rotation.y = Math.PI / 2; g.add(s); }
    const me = this;
    G.showroom = { get tables() { return me.tables.map(t => ({ i: t.i, id: t.v.id, x: t.x, z: t.zc })); }, front: i => me._front(me.tables[i]) };
    this._fill();
  },

  // ---------------------------------------------------------------- what is on each table, and what its card says
  _garage() { const G = this.k.G; return G.shop && G.shop.garage; },
  _key(gr) { const v = this.k.G.vehicle; return [...gr.open].sort().join(',') + '|' + gr.sel.car + '|' + gr.sel.drone + '|' + (v ? v.kind : '') + '|' + JSON.stringify(gr.coat); },
  _fill() {
    const gr = this._garage(); if (!gr) return;
    for (const t of this.tables) this._show(t, gr);
    if (this.dirty) this._rebuild();
    this.key = this._key(gr);
  },
  _status(t, gr) {
    const v = t.v, G = this.k.G;
    if (gr.isOpen(v.id)) return G.vehicle && G.vehicle.kind === v.kind && gr.sel[v.kind] === v.id ? { text: v.kind === 'drone' ? 'FLYING' : 'DRIVING', col: '#9fe0b0' } : { text: 'YOURS', col: '#9fe0b0' };
    if (v.secret) return { text: '', col: '' };
    if (v.showroom && v.shop) return { text: `${v.shop.toLocaleString()} CHIPS`, col: '#f2c450' };
    return { text: gr.lockText(v), col: '#a89a7a', small: true };
  },
  _show(t, gr) {
    const v = t.v, hidden = v.secret && !gr.isOpen(v.id), coat = hidden ? null : gr.coatOf(v.id), key = hidden ? '' : v.id + ':' + (coat ? coat.id : '');
    if (t.shown !== key) {
      t.shown = key; this.dirty = true;
      if (t.parts) for (const { list } of t.parts.values()) for (const geo of list) geo.dispose();
      t.parts = null; t.ob.y1 = this.y + T.top + 0.03;
      if (!hidden) {
        const m = buildVehicle(v.id); if (coat) repaint(m.body || m.group, coat.hex);
        if (m.aerial) m.aerial.visible = false;      // (the car's aerial sways in play: on a table it would stand stiff over the next one)
        m.group.updateMatrixWorld(true);
        const bb = new THREE.Box3().setFromObject(m.group), cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
        const half = Math.hypot(bb.max.x - bb.min.x, bb.max.z - bb.min.z) / 2, fit = Math.min(1.25, T.reach / Math.max(0.1, half));
        const drone = v.kind === 'drone', holder = new THREE.Group();
        m.group.position.set(-cx, -bb.min.y, -cz); holder.add(m.group); holder.scale.setScalar(fit);
        holder.position.set(t.x, T.top + 0.026 + (drone ? 0.06 : 0), t.zc);
        t.parts = parts(holder, t.x, t.zc, t.phase, drone ? 0.012 : 0);
        t.ob.y1 = this.y + T.top + 0.03 + (bb.max.y - bb.min.y) * fit + (drone ? 0.08 : 0);
      }
    }
    // the card
    const s = this._status(t, gr), said = key + '|' + s.text;
    if (t.said === said) return; t.said = said;
    const c = t.cv.getContext('2d'), W = t.cv.width, H = t.cv.height;
    c.fillStyle = '#0c0d12'; c.fillRect(0, 0, W, H); c.strokeStyle = '#c9a24a'; c.lineWidth = 5; c.strokeRect(6, 6, W - 12, H - 12);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    const size = (text, font, px, min) => { c.font = font.replace('#', px); while (c.measureText(text).width > W - 40 && px > min) { px -= 1; c.font = font.replace('#', px); } };
    const name = hidden ? '???' : v.name, tag = !hidden && v.tag;
    const rows = [name, tag, s.text].filter(Boolean).length, y = rows === 3 ? [38, 78, 117] : rows === 2 ? [52, 106] : [H / 2];
    let j = 0;
    size(name, '700 #px Georgia, serif', 44, 22); c.fillStyle = '#f2e6c4'; c.fillText(name, W / 2, y[j++] + 2);
    if (tag) { size(tag, 'italic #px Georgia, serif', 26, 14); c.fillStyle = '#c9a24a'; c.fillText(tag, W / 2, y[j++]); }      // (the RC Car's own line, owner 2026-12-08)
    if (s.text) { size(s.text, s.small ? 'italic #px Georgia, serif' : '700 #px ui-monospace, monospace', s.small ? 27 : 30, 13); c.fillStyle = s.col; c.fillText(s.text, W / 2, y[j++]); }
    t.tex.needsUpdate = true;
  },
  // Every model, merged again per material (when one comes or changes its paint: a few milliseconds, at the shop's door or at the till).
  _rebuild() {
    this.dirty = false;
    for (const m of [...this.row.children]) { this.row.remove(m); m.geometry.dispose(); }
    const by = new Map();
    for (const t of this.tables) { if (!t.parts) continue; for (const [key, { mat, list }] of t.parts) { if (!by.has(key)) by.set(key, { mat, list: [] }); by.get(key).list.push(...list); } }
    for (const { mat, list } of by.values()) {
      let geo = null; try { geo = mergeGeometries(list, false); } catch { geo = null; }
      if (!geo) continue;
      const m = new THREE.Mesh(geo, mat); m.matrixAutoUpdate = false; m.frustumCulled = false; if (mat.transparent) m.renderOrder = 2; this.row.add(m);
    }
  },
  _front(t) { return { x: T.x1 + 0.42, y: this.y, z: t.zc }; },

  // ---------------------------------------------------------------- at a table: get in a toy you own, or buy one sold here
  near(v, k) {
    if (!this.r || !k.room || k.room.id !== ROOM) return null;
    const G = k.G; if (G.racing || G.held || G.cutscene || G.cineEye) return null;
    const gr = this._garage(); if (!gr) return null;
    let best = null, bd = 0.55;
    for (const t of this.tables) { const f = this._front(t), d = Math.hypot(k.pos.x - f.x, k.pos.z - f.z); if (d < bd && Math.abs(k.pos.y - this.y) < 1.2) { bd = d; best = t; } }
    if (!best) return null;
    const tv = best.v;
    if (gr.isOpen(tv.id)) {
      if (G.vehicle && G.vehicle.kind === tv.kind && gr.sel[tv.kind] === tv.id) return null;
      return { verb: tv.kind === 'drone' ? 'FLY' : 'DRIVE', hint: `${tv.name}.`, act: () => G.shell && G.shell.toy && G.shell.toy(tv.id) };
    }
    if (tv.showroom && tv.shop && G.giftshop) return { verb: 'BUY', hint: `${tv.name}: ${tv.shop.toLocaleString()} chips.`, act: () => G.giftshop.open('showroom') };
    return null;
  },

  active(k) { return !!this.r; },
  update(dt, k) {
    const near = k.inRoom(ROOM, 6);
    this.g.visible = near;
    if (!near) return;
    TURN.value = (TURN.value + dt * SPIN) % (Math.PI * 2000);
    // a toy bought, unlocked, repainted or got into since: the tables catch up (a cheap check, every half second)
    this.tk = (this.tk || 0) + dt; if (this.tk < 0.5) return; this.tk = 0;
    const gr = this._garage(); if (gr && this._key(gr) !== this.key) this._fill();
  },
  spots() { return this.r ? [{ kind: 'thing', id: 'garage', name: 'The showroom', x: T.x1 + 0.6, y: this.y, z: T.z0 + N * T.pitch / 2 }] : []; },
});
