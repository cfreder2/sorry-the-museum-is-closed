// The garage: where you change toys. (The owner, 2026-12-04: "When you want to swap cars, you should have to go to the
// showroom, then the car you want drives off, and your car drives on to its spot." The title screen has no picker any
// more; the SWAP button still goes between the car and the drone you have out, anywhere.)
//
// Down the Museum Shop's west wall, in front of its shelves, a row of parking bays: every toy you own is parked in one
// except the two you have out (garage.sel.car and garage.sel.drone), cars on the floor, drones on a low pad, each with
// its name on a card at the mouth of its bay. A toy that unlocks, or is bought (here, or at the stall by the card game),
// is parked in the first empty bay. Pull up to a bay and press the action button: a short scene (about four seconds,
// skippable): the chosen toy's lamps come on and it pulls out into the aisle; yours drives itself into the bay it left;
// and you are in the chosen one, facing down the aisle. A car swaps for your car, a drone for your drone (and if you
// were in the car and chose a drone, you are in the drone after). Which toy is in which bay is kept
// ('after-hours.showroom'), so a toy parked stays where it was put.
//
// What it costs: each parked toy is merged into a handful of meshes (one per kind of surface on it), drawn only while
// the toy is in or near the shop; the bays are one mesh with the shop's own lit lines. No light is added: the lamps that
// come on are additive glows.
//
// For tests: G.showroom = { slots: [{ i, id, x, z, yaw }], swap(i), busy, skip(), mouth(i) }.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { feature } from './features.js';
import { VEHICLES, buildVehicle, repaint } from './garage.js';
import * as TX from './textures.js';

const ROOM = 'F1-shop', KEY = 'after-hours.showroom';
const BY_ID = Object.fromEntries(VEHICLES.map(v => [v.id, v]));
const N = VEHICLES.length - 2;                 // bays: every toy but the two you have out
const BAY = { x0: 20.02, x1: 21.25, z0: 131.0, w: 0.89 };      // in the shop's own terms (src/layout.js F1-shop: x 19.5..30, z 125.3..149.3)
const IN = -Math.PI / 2, OUT = Math.PI / 2;   // a toy parked nose to the wall, or nose to the aisle (yaw: forward is (sin, cos))
const SCENE = { lamps: 0.25, out0: 0.35, out1: 1.4, turn1: 2.2, in0: 1.5, in1: 3.7, end: 4.1 };

const CSS = `
body.scine #hud > :not(#sskip) { display: none !important; }
#sskip { position: absolute; right: max(18px, env(safe-area-inset-right)); top: max(18px, env(safe-area-inset-top)); z-index: 3; pointer-events: auto; cursor: pointer; font: clamp(12px, 1.1vw, 14px) var(--mono, monospace); letter-spacing: .14em; text-transform: uppercase; color: var(--gilt-dim, #a8966a); background: rgba(10,11,16,.5); border: 1px solid rgba(168,150,106,.4); border-radius: 3px; padding: 6px 12px; }
#sskip:hover { color: var(--gilt, #e2cd94); border-color: var(--gilt, #e2cd94); }
#sskip[hidden] { display: none; }
`;

// ---------------------------------------------------------------- the parked toys: all of them merged, a few meshes in all
// A toy's plain painted parts take their colour into their vertices and share two materials with the shop's own fit-out
// (the same programs as src/giftshop.js's lit kit and its lit lines: nothing new to compile); what is textured, mirrored
// or see-through keeps its own material. Every parked toy's parts are then merged across the row, per material.
const SHARED = {};
function sharedMat(kind) {
  if (SHARED[kind]) return SHARED[kind];
  let m;
  if (kind === 'std') { m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.65, metalness: 0.05 }); const k = 0.2;
    m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n  totalEmissiveRadiance += vColor.rgb * ${k.toFixed(3)};`); };
    m.customProgramCacheKey = () => 'shopglow' + k; }      // (src/giftshop.js glowing(0.2), the very same)
  else m = new THREE.MeshBasicMaterial({ vertexColors: true });
  return (SHARED[kind] = m);
}
const _own = new Map();
function sig(m) {
  const c = x => (x && x.getHexString ? x.getHexString() : '');
  return [m.type, c(m.color), c(m.emissive), m.emissiveIntensity, m.roughness, m.metalness, m.map ? m.map.uuid : '', m.envMap ? m.envMap.uuid : '', m.transparent ? 1 : 0, m.opacity, m.side, m.vertexColors ? 1 : 0, m.toneMapped === false ? 0 : 1, m.blending, m.depthWrite ? 1 : 0, m.customProgramCacheKey ? m.customProgramCacheKey() : ''].join('|');
}
// A toy's parts, in the frame of `group`: Map(key -> { mat, list: [geometry] }).
function parts(group) {
  group.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert(), M = new THREE.Matrix4(), by = new Map();
  group.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material) || !o.visible) return;
    // (plain: no picture on it, not see-through, not a mirror; the toys' rim of light, src/vehicles.js rimmed(), and their
    // faint studio reflections are let go: parked, the shop's own glow stands in for them)
    const mat = o.material, ck = mat.customProgramCacheKey ? String(mat.customProgramCacheKey()) : '', patched = Object.prototype.hasOwnProperty.call(mat, 'onBeforeCompile') && !/^rim/.test(ck);
    const plain = !mat.map && !mat.alphaMap && !mat.transparent && !patched && !(mat.envMap && (mat.metalness || 0) > 0.7);
    const kind = plain && (mat.isMeshStandardMaterial || mat.isMeshLambertMaterial || mat.isMeshPhongMaterial) ? 'std' : plain && mat.isMeshBasicMaterial ? 'basic' : null;
    const key = kind || sig(mat);
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    const keepCol = mat.vertexColors, keepUV = !kind && (mat.map || mat.emissiveMap || mat.alphaMap);
    for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal' && !(n === 'uv' && keepUV) && !(n === 'color' && keepCol)) g.deleteAttribute(n);
    if (!g.attributes.normal) g.computeVertexNormals();
    g.morphAttributes = {};
    if (kind) {      // its colour, into its vertices
      const c = mat.color || new THREE.Color(1, 1, 1), n = g.attributes.position.count, a = new Float32Array(n * 3), had = g.attributes.color;
      for (let q = 0; q < n; q++) { const f0 = had ? had.getX(q) : 1, f1 = had ? had.getY(q) : 1, f2 = had ? had.getZ(q) : 1; a[q * 3] = c.r * f0; a[q * 3 + 1] = c.g * f1; a[q * 3 + 2] = c.b * f2; }
      g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    }
    g.applyMatrix4(M.multiplyMatrices(inv, o.matrixWorld));
    if (!by.has(key)) { if (!kind && !_own.has(key)) _own.set(key, mat); by.set(key, { mat: kind ? sharedMat(kind) : _own.get(key), list: [] }); }
    by.get(key).list.push(g);
  });
  return by;
}
// The live model of a toy (for the scene), in its coat, with the box it takes up.
function model(id, coat) {
  const m = buildVehicle(id); if (coat) repaint(m.body || m.group, coat.hex);
  const bb = new THREE.Box3().setFromObject(m.group);
  return { m, cz: (bb.min.z + bb.max.z) / 2, len: bb.max.z - bb.min.z, wid: bb.max.x - bb.min.x, h: bb.max.y - bb.min.y, lift: -Math.min(0, bb.min.y) };
}

feature({
  id: 'showroom',
  init(k) {
    const r = k.plan.byId[ROOM]; if (!r) return;
    this.k = k; this.r = r; this.y = r.y;
    const G = k.G, me = this;
    this.slots = [];
    let saved = {}; try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { saved = {}; }
    const g = this.g = new THREE.Group(); g.position.y = r.y; g.name = 'the garage'; k.group.add(g);
    // ---- the bays: a dark panel each, lit lines between them and a lit kerb at the back; a sign over the row
    const P = [], L = [], col = (geo, hex) => { const c = new THREE.Color(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } geo.deleteAttribute('uv'); geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo.index ? geo.toNonIndexed() : geo; };
    const span = (list, x0, x1, y0, y1, z0, z1, hex) => { const b = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); b.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); list.push(col(b, hex)); };
    const padGeo = new THREE.CylinderGeometry(0.3, 0.32, 0.05, 28), padMat = new THREE.MeshStandardMaterial({ color: 0x1c1e26, roughness: 0.4, metalness: 0.5, emissive: 0x0a0b10 });
    const ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.25, 0.85, 1.0) }), ringGeo = new THREE.TorusGeometry(0.31, 0.006, 6, 40).rotateX(Math.PI / 2);
    for (let i = 0; i < N; i++) {
      const z0 = BAY.z0 + i * BAY.w, z1 = z0 + BAY.w, zc = (z0 + z1) / 2;
      span(P, BAY.x0, BAY.x1, 0.002, 0.007, z0 + 0.02, z1 - 0.02, 0x121318);
      span(L, BAY.x0, BAY.x1, 0.007, 0.011, z0, z0 + 0.025, 0xe8dcb0);
      if (i === N - 1) span(L, BAY.x0, BAY.x1, 0.007, 0.011, z1 - 0.025, z1, 0xe8dcb0);
      span(P, BAY.x0, BAY.x0 + 0.08, 0, 0.07, z0 + 0.12, z1 - 0.12, 0x2a2c34); span(L, BAY.x0 + 0.08, BAY.x0 + 0.085, 0.02, 0.06, z0 + 0.14, z1 - 0.14, 0xffb860);      // the kerb at the back, lit along its face
      // the name card on a brass stem at the mouth, to the side, facing the aisle
      span(P, BAY.x1 - 0.01, BAY.x1 + 0.01, 0, 0.16, z1 - 0.1, z1 - 0.08, 0xc9a24a);
      const cv = document.createElement('canvas'); cv.width = 384; cv.height = 112; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;      // (the card is 384 x 112, twice the old 192 x 56, so the RC Car's second line stays sharp)
      const card = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.076), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.85, 0.82, 0.74) })); card.position.set(BAY.x1 + 0.012, 0.2, z1 - 0.09); card.rotation.set(0, Math.PI / 2, 0); card.rotation.order = 'YXZ'; card.rotation.x = -0.25; g.add(card);
      const pad = new THREE.Mesh(padGeo, padMat); pad.position.set((BAY.x0 + BAY.x1) / 2 + 0.05, 0.025, zc); pad.visible = false; const ring = new THREE.Mesh(ringGeo, ringMat); ring.position.y = 0.026; pad.add(ring); g.add(pad);
      // what the toy runs into: the parked toy (put out of the way while the bay is empty)
      const ob = { x0: BAY.x0, x1: BAY.x1 - 0.12, z0: z0 + 0.12, z1: z1 - 0.12, y0: r.y - 0.2, y1: r.y - 0.2, showroom: true }; k.plan.obstacles.push(ob);
      const s = saved[i], ok = s && BY_ID[s.id] && (s.yaw === IN || s.yaw === OUT);
      this.slots.push({ i, z0, z1, zc, x: (BAY.x0 + BAY.x1) / 2, id: ok ? s.id : null, yaw: ok ? s.yaw : OUT, cv, tex, card, pad, ob, shown: undefined, parts: null, out: false, h: 0 });
    }
    const bays = new THREE.Mesh(mergeGeometries(P), sharedMat('std')); bays.matrixAutoUpdate = false; g.add(bays);
    const lines = new THREE.Mesh(mergeGeometries(L), sharedMat('basic')); lines.matrixAutoUpdate = false; g.add(lines);
    this.row = new THREE.Group(); g.add(this.row);      // the parked toys, merged (_rebuild)
    // the sign, high on the wall over the shelves
    { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 110; const c = cv.getContext('2d');
      c.fillStyle = '#0c0d12'; c.fillRect(0, 0, 640, 110); c.strokeStyle = '#c9a24a'; c.lineWidth = 4; c.strokeRect(8, 8, 624, 94);
      c.fillStyle = '#f2e6c4'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 46px Georgia, serif'; c.fillText('YOUR GARAGE', 320, 50); c.font = '600 18px ui-monospace, monospace'; c.fillStyle = '#c9a24a'; c.fillText('PULL UP TO A BAY TO CHANGE TOYS', 320, 86);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
      const s = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.45), new THREE.MeshBasicMaterial({ map: t })); s.position.set(r.x0 + 0.03, 2.82, BAY.z0 + N * BAY.w / 2); s.rotation.y = Math.PI / 2; g.add(s); }
    // the lamps that come on: two warm glows at the nose of whichever toy is pulling out
    { const halo = TX.radial(0, 1.4), mk = c => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: c, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); sp.scale.setScalar(0.16); sp.visible = false; g.add(sp); return sp; };
      this.lamps = [mk(new THREE.Color(1.6, 1.4, 1.0)), mk(new THREE.Color(1.6, 1.4, 1.0))]; }
    this._style();
    G.showroom = {
      get slots() { return me.slots.map(s => ({ i: s.i, id: s.id, x: s.x, z: s.zc, yaw: s.yaw })); },
      swap: i => me.swap(i), get busy() { return !!me.run; }, skip: () => me.skip(), mouth: i => me._mouth(me.slots[i]),
    };
    this._fill(true);
  },
  _style() { if (this.css) return; this.css = true; document.head.append(Object.assign(document.createElement('style'), { textContent: CSS })); },

  // ---------------------------------------------------------------- who is parked where
  // Every toy you own but the two out is in a bay: one no longer here (it is out now) leaves its bay, a new one takes the first empty bay.
  _garage() { const G = this.k.G; return G.shop && G.shop.garage; },
  _fill(first = false) {
    const gr = this._garage(); if (!gr || this.run) return;
    const out = new Set([gr.sel.car, gr.sel.drone]), want = VEHICLES.filter(v => gr.isOpen(v.id) && !out.has(v.id)).map(v => v.id);
    let changed = false;
    for (const s of this.slots) if (s.id && !want.includes(s.id)) { s.id = null; changed = true; }
    const has = new Set(this.slots.map(s => s.id).filter(Boolean));
    for (const id of want) if (!has.has(id)) { const s = this.slots.find(q => !q.id); if (!s) break; s.id = id; s.yaw = OUT; changed = true; }
    if (changed || first) this._save();
    for (const s of this.slots) this._show(s);
    if (this.dirty) this._rebuild();
    this.key = this._key(gr);
  },
  _key(gr) { return [...gr.open].sort().join(',') + '|' + gr.sel.car + '|' + gr.sel.drone + '|' + JSON.stringify(gr.coat); },
  _save() { try { const o = {}; for (const s of this.slots) if (s.id) o[s.i] = { id: s.id, yaw: s.yaw }; localStorage.setItem(KEY, JSON.stringify(o)); } catch { /* a private window: it lasts the visit */ } },
  // A bay drawn as it is: its toy (merged), its pad if a drone, its card, and solid if full.
  _show(s, force = false) {
    const gr = this._garage(), coat = s.id && gr ? gr.coatOf(s.id) : null, key = s.id ? s.id + ':' + s.yaw + ':' + (coat ? coat.id : '') : '';
    if (s.shown === key && !force) return; s.shown = key;
    if (s.parts) for (const { list } of s.parts.values()) for (const geo of list) geo.dispose();
    s.parts = null; this.dirty = true;
    const v = s.id && BY_ID[s.id], drone = v && v.kind === 'drone';
    s.pad.visible = !!drone;
    if (v) {
      const md = model(s.id, coat), m = md.m, fit = Math.min(1, 1.08 / Math.max(0.4, md.len));      // (a toy longer than a bay would be parked a little smaller: none is, as they stand)
      m.group.position.set(0, 0, -md.cz);
      const holder = new THREE.Group(), wrap = new THREE.Group(); holder.add(m.group); holder.scale.setScalar(fit); wrap.add(holder);
      holder.position.set(s.x + 0.05, drone ? 0.05 + md.lift * fit : 0, s.zc); holder.rotation.y = s.yaw;
      s.parts = parts(wrap);      // (in the garage's own frame)
      s.h =Math.max(0.25, md.h * fit) + (drone ? 0.05 : 0);
    }
    this._solid(s);
    // the card
    const c = s.cv.getContext('2d'), W = s.cv.width, H = s.cv.height;
    c.fillStyle = '#0c0d12'; c.fillRect(0, 0, W, H); c.strokeStyle = v ? '#c9a24a' : '#4a4232'; c.lineWidth = 6; c.strokeRect(6, 6, W - 12, H - 12);
    c.fillStyle = v ? '#f2e6c4' : '#6a604a'; c.textAlign = 'center'; c.textBaseline = 'middle';
    const name = v ? v.name : 'EMPTY', tag = v && v.tag; let px = tag ? 42 : 52; c.font = `700 ${px}px Georgia, serif`; while (c.measureText(name).width > W - 36 && px > 24) { px -= 2; c.font = `700 ${px}px Georgia, serif`; }
    c.fillText(name, W / 2, tag ? H * 0.37 : H / 2 + 2);
    if (tag) { let tp = 26; c.font = `italic ${tp}px Georgia, serif`; while (c.measureText(tag).width > W - 36 && tp > 14) { tp -= 1; c.font = `italic ${tp}px Georgia, serif`; } c.fillStyle = '#c9a24a'; c.fillText(tag, W / 2, H * 0.72); }      // (the RC Car's own line, owner 2026-12-08)
    s.tex.needsUpdate = true;
  },
  _solid(s) { s.ob.y1 = s.id && !s.out ? this.y + (s.h || 0.3) : this.y - 0.2; },
  // The row of parked toys, merged again (when one comes or goes: a few milliseconds, never in a frame that is driven).
  _rebuild() {
    this.dirty = false;
    for (const m of [...this.row.children]) { this.row.remove(m); m.geometry.dispose(); }
    const by = new Map();
    for (const s of this.slots) { if (!s.parts || s.out) continue; for (const [key, { mat, list }] of s.parts) { if (!by.has(key)) by.set(key, { mat, list: [] }); by.get(key).list.push(...list); } }
    for (const { mat, list } of by.values()) {
      let geo = null; try { geo = mergeGeometries(list, false); } catch { geo = null; }
      if (!geo) continue;
      const m = new THREE.Mesh(geo, mat); m.matrixAutoUpdate = false; this.row.add(m);
    }
  },
  _mouth(s) { return { x: BAY.x1 + 0.5, y: this.y, z: s.zc }; },

  // ---------------------------------------------------------------- pulled up to a bay
  near(v, k) {
    if (!this.r || this.run || !k.room || k.room.id !== ROOM) return null;
    const G = k.G; if (G.racing || G.held || G.cutscene || G.cineEye) return null;
    let best = null, bd = 0.62;
    for (const s of this.slots) { if (!s.id) continue; const m = this._mouth(s), d = Math.hypot(k.pos.x - m.x, k.pos.z - m.z); if (d < bd && Math.abs(k.pos.y - this.y) < 1.2) { bd = d; best = s; } }
    if (!best) return null;
    const name = BY_ID[best.id].name;
    return { verb: 'DRIVE', hint: `${name}. E to drive it.`, act: () => this.swap(best.i) };
  },

  // ---------------------------------------------------------------- the swap
  swap(i) {
    const k = this.k, G = k.G, s = this.slots[i], gr = this._garage();
    if (!s || !s.id || !gr || this.run || G.racing || G.held || G.cutscene || G.cineEye || G.state !== 'play') return false;
    const want = BY_ID[s.id], kind = want.kind, mine = gr.sel[kind], v = G.vehicle;
    const calm = !!G.set.reduce;
    // the two models: the chosen one where it is parked, yours where your toy is (a drone you did not have out comes off the car)
    const a = model(s.id, gr.coatOf(s.id)), b = model(mine, gr.coatOf(mine));
    for (const q of [a, b]) { q.root = new THREE.Group(); q.m.group.position.set(0, 0, -q.cz); q.root.add(q.m.group); q.fit = Math.min(1, 1.08 / Math.max(0.4, q.len)); this.g.add(q.root); }
    const droneA = kind === 'drone', fromKind = v.kind;
    // where the chosen one goes: out into the aisle, on the side away from your toy, facing down the aisle
    const side = Math.sign(s.zc - (v.pos.z || s.zc)) || 1, ex = BAY.x1 + 1.35, ez = s.zc + side * 1.05;
    const start = { x: v.pos.x, y: Math.max(0, v.pos.y - this.y) + (fromKind === kind ? 0 : 0.35), z: v.pos.z, yaw: v.yaw };
    this.run = { T: 0, s, a, b, kind, id: s.id, mine, fromKind, droneA, ex, ez, side, start, calm, skip: false, yaw0: s.yaw, eye: { at: new THREE.Vector3(), look: new THREE.Vector3(), fov: 50 }, fov0: G.camera.fov };
    // the chosen one's bay is empty to look at now (the live model stands in it); your toy, if it is the one going in, is put out of sight
    s.out = true; this._solid(s); this._rebuild();
    if (fromKind === kind) { v.group.visible = false; if (v.shadow) v.shadow.visible = false; }
    // the camera: from across the aisle, a little up, on the bay and the aisle in front of it
    // (from up or down the aisle, whichever has the room: the snow globes are at the front end, the till at the back)
    const cs = s.zc < BAY.z0 + N * BAY.w / 2 ? 1 : -1;
    const R = this.run; R.eye.at.set(BAY.x1 + 2.3, this.y + 1.1, s.zc + cs * 2.1); R.eye.look.set(BAY.x1 + 0.45, this.y + 0.12, s.zc - cs * 0.1);
    G.cineEye = R.eye;
    this.held = k.hold(() => {}); v.vel.set(0, 0, 0);
    G.cutscene = inp => { if (this.run && this.run.T > 0.4 && (inp.took('pause') || inp.took('back') || inp.took('look'))) this.skip(); inp.queue.clear(); };
    this._ui(); document.body.classList.add('scine'); this.skipEl.hidden = false;
    this._pose(0);
    return true;
  },
  skip() { if (!this.run) return false; this.run.skip = true; return true; },
  _ui() {
    if (this.skipEl) return;
    const b = this.skipEl = document.createElement('button'); b.id = 'sskip'; b.type = 'button'; b.tabIndex = -1; b.hidden = true; b.textContent = 'Skip';
    // (No preventDefault on the pointerdown: in itch's frame the keys would never arrive.)
    b.addEventListener('pointerdown', () => this.skip());
    (document.getElementById('hud') || document.body).append(b);
  },
  // Where the two toys are at time t of the scene.
  _pose(t) {
    const R = this.run, s = R.s, A = R.a, B = R.b, S = SCENE, ease = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
    const lerp = (p, q, u) => p + (q - p) * u, angLerp = (p, q, u) => p + Math.atan2(Math.sin(q - p), Math.cos(q - p)) * u;
    // the chosen one: straight out of its bay (backing out if it was parked nose in), then round to face down the aisle
    const bayX = s.x + 0.05, outX = BAY.x1 + 0.55, up = R.droneA ? 0.05 + A.lift * A.fit + 0.22 * ease((t - S.out0) / 0.35) : 0;
    let ax, az, ay = up, ayaw = R.yaw0;
    const u1 = ease((t - S.out0) / (S.out1 - S.out0)), u2 = ease((t - S.out1) / (S.turn1 - S.out1));
    ax = lerp(bayX, outX, u1); az = s.zc;
    if (t > S.out1) { const p0 = { x: outX, z: s.zc }, p3 = { x: R.ex, z: R.ez }, p1 = { x: outX + 0.5, z: s.zc }, p2 = { x: R.ex - 0.0, z: R.ez - R.side * 0.55 };
      const u = u2, mt = 1 - u; ax = mt * mt * mt * p0.x + 3 * mt * mt * u * p1.x + 3 * mt * u * u * p2.x + u * u * u * p3.x; az = mt * mt * mt * p0.z + 3 * mt * mt * u * p1.z + 3 * mt * u * u * p2.z + u * u * u * p3.z;
      ayaw = angLerp(OUT, R.side > 0 ? 0 : Math.PI, u); }
    else if (R.yaw0 === IN && t > S.out0) ayaw = IN;      // (backing out: it keeps its nose to the wall until it is clear)
    A.root.position.set(ax, ay, az); A.root.rotation.y = ayaw; A.root.scale.setScalar(A.fit);
    // its lamps: on, at its nose
    const lampsOn = t > S.lamps && t < S.end, fx = Math.sin(ayaw), fz = Math.cos(ayaw), half = A.len * A.fit / 2;
    this.lamps.forEach((sp, j) => { sp.visible = lampsOn; if (!lampsOn) return; const sx = (j ? 1 : -1) * Math.min(0.09, A.wid * A.fit * 0.3); sp.position.set(ax + fx * half - fz * sx, ay + (R.droneA ? 0.02 : 0.08), az + fz * half + fx * sx); sp.material.opacity = Math.min(1, (t - S.lamps) / 0.3) * (R.calm ? 0.8 : 0.9 + 0.1 * Math.sin(t * 40)); });
    // yours: from where it was to the mouth of the bay, then nose first into it
    const P0 = R.start, mx = BAY.x1 + 0.55, P3 = { x: bayX, z: s.zc }, u = ease((t - S.in0) / (S.in1 - S.in0)), mt = 1 - u;
    const sf = { x: Math.sin(P0.yaw), z: Math.cos(P0.yaw) };
    const p1 = { x: P0.x + sf.x * 0.5, z: P0.z + sf.z * 0.5 }, p2 = { x: mx + 0.5, z: s.zc };
    const bx = mt * mt * mt * P0.x + 3 * mt * mt * u * p1.x + 3 * mt * u * u * p2.x + u * u * u * P3.x, bz = mt * mt * mt * P0.z + 3 * mt * mt * u * p1.z + 3 * mt * u * u * p2.z + u * u * u * P3.z;
    const tx = 3 * mt * mt * (p1.x - P0.x) + 6 * mt * u * (p2.x - p1.x) + 3 * u * u * (P3.x - p2.x), tz = 3 * mt * mt * (p1.z - P0.z) + 6 * mt * u * (p2.z - p1.z) + 3 * u * u * (P3.z - p2.z);
    const byaw = t < S.in0 ? P0.yaw : Math.hypot(tx, tz) > 1e-4 ? Math.atan2(tx, tz) : IN;
    const droneB = BY_ID[R.mine].kind === 'drone', by = droneB ? lerp(P0.y + 0.2, 0.05 + B.lift * B.fit, u) : 0;
    B.root.position.set(bx, by, bz); B.root.rotation.y = byaw; B.root.scale.setScalar(B.fit);
    B.root.visible = R.fromKind === R.kind || t > S.in0;
  },
  _cut(dt) {
    const R = this.run; R.T += dt;
    if (R.skip || R.T >= SCENE.end) return this._end();
    this._pose(R.T);
    if (!R.revved && R.T > SCENE.lamps) { R.revved = true; this.k.synth.note(150, 0.35, { type: 'sawtooth', vol: 0.02 }); this.k.synth.note(1320, 0.06, { type: 'square', vol: 0.012 }); }
    if (!R.parked && R.T > SCENE.in1) { R.parked = true; this.k.synth.note(660, 0.08, { type: 'triangle', vol: 0.025 }); }
  },
  _end() {
    const R = this.run, k = this.k, G = k.G, s = R.s, gr = this._garage(); this.run = null;
    for (const q of [R.a, R.b]) { this.g.remove(q.root); q.root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    for (const sp of this.lamps) sp.visible = false;
    // the bay now holds your old toy, nose in; the chosen one is yours
    s.id = R.mine; s.yaw = IN; s.out = false; this._show(s, true); this._rebuild();
    gr.sel[R.kind] = R.id; gr.kind = R.kind; gr.shown = R.id; gr.save(); gr.show();
    if (G.pick) { G.pick.toy = R.kind; G.pick.vehicle = R.id; }      // (what Start comes back with, from the title)
    if (G.shell && G.shell.setVehicle && G.vehicle.kind !== R.kind) G.shell.setVehicle(R.kind);
    gr.apply(G.car, G.drone); gr.drove(R.id);
    const v = G.vehicle, yaw = R.side > 0 ? 0 : Math.PI;
    if (R.kind === 'drone') G.drone.place(R.ex, R.ez, yaw, this.y + 0.4); else G.car.place(R.ex, R.ez, yaw, this.y);
    v.group.visible = true; if (v.shadow) v.shadow.visible = true;
    this._save(); this.key = this._key(gr);
    G.cineEye = null; G.cutscene = null;
    if (this.held) { k.hold(null); this.held = null; }
    if (G.camera && Math.abs(G.camera.fov - R.fov0) > 0.01) { G.camera.fov = R.fov0; G.camera.updateProjectionMatrix(); }
    document.body.classList.remove('scine'); if (this.skipEl) this.skipEl.hidden = true;
    if (G.shell && G.shell.chase) G.shell.chase();
    if (G.renderer && G.renderer.domElement) G.renderer.domElement.focus({ preventScroll: true });
    if (G.tm && G.tm.event) G.tm.event('toy', R.id, { was: R.mine });
    k.say(BY_ID[R.id].name + '.', 0, 2.5, true);
  },

  active(k) { return !!this.r; },
  update(dt, k) {
    const near = k.inRoom(ROOM, 6);
    this.g.visible = near || !!this.run;
    if (this.run) return this._cut(dt);
    // a toy unlocked, bought or chosen since: the bays catch up (a cheap check, every half second)
    this.tk = (this.tk || 0) + dt; if (this.tk < 0.5) return; this.tk = 0;
    const gr = this._garage(); if (gr && this._key(gr) !== this.key) this._fill();
  },
  reset() { if (this.run) { this.run.skip = true; this._end(); } },
  spots() { return this.r ? [{ kind: 'thing', id: 'garage', name: 'Your garage (change toys here)', x: BAY.x1 + 0.6, y: this.y, z: BAY.z0 + N * BAY.w / 2 }] : []; },
});
