// Robot patrol control: the board in each security control room that switches a floor's robots off, and on again.
//
// In each of the two control rooms on Sub-level 1, as near the night shift's desk as there is room for it (on a clear
// stretch of wall if the room has one; else standing on the floor on its own two feet): a steel board headed
// ROBOT PATROL CONTROL and its floor (control room 1 has the first floor's robots, control room 2 the second's: the
// owner, 2026-12-04), a screen with that floor's plan and its units on it (src/tracker.js: the Tracker's own picture),
// and under it one big button, low enough for a toy: SHUT DOWN, or once they are off START UP. Pull up to it and press
// (the action button: E, a pad's A, PRESS on glass). No password and no login: it is a button. (The desk's computer has
// the same for its own room's floor in its Robot Control window, and the only way to the three round the saucer on
// Sub-level 9: src/secdesk.js. They are on no board.)
//
// Pressed: a short scene, about four seconds, so that it is seen to have worked: that floor's robot (the lobby's, for the
// first floor, if it is about) winds down and stops, its lamp dying, or wakes. Then back at the board. Skipped as the
// other scenes are (the button; Esc or P; a pad's B or Menu); nothing in it flashes, with Reduce motion or without.
// src/guards.js does the switching (setFloor, setVault). The desk's hack into Sub-level 9 plays the same kind of scene,
// of the store (vault(), below).
//
// And it says where to look. Once the player has reason to want them off (seen from the vent, caught on Sub-level 9,
// or thrown out by any robot), and while a floor's are still on, the file's green "?" on the map stands on that floor's
// control room (src/story.js asks G.robotctl.goal and .where).
//
// Kept with the game ('after-hours.robotctl': that the player knows). Nothing is done per frame away from the control rooms.
//
// For tests: G.robotctl = { panels: [{ room, floor, x, y, z, nx, nz }], goal, where, press(floor), vault(on), busy, skip(), known }.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { feature, features } from './features.js';
import { wallPoint, confine, roomAt } from './plan.js';
import { placingNow } from './placing.js';      // (its spots on the debug map are nothing for lost property or the notes to keep clear of)
import { Tracker } from './tracker.js';
import { DESK_U } from './secroom.js';      // (where along its desk the night shift's computer is: the board keeps clear of the chair)

const KEY = 'after-hours.robotctl';
const SW = 256, SH = 150;            // the screen's picture
function paint(g, hex) { const q = g.index ? g.toNonIndexed() : g; if (q.attributes.uv) q.deleteAttribute('uv'); const c = new THREE.Color(hex), n = q.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } q.setAttribute('color', new THREE.BufferAttribute(a, 3)); return q; }
function selfLit(mat, k) {
  mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vColor.rgb * ' + k.toFixed(3) + ';'); };
  mat.customProgramCacheKey = () => 'selfLit' + k;
  return mat;
}
// The lettering: the board's heading and its floor, and the button both ways. One sheet a board.
const FLOOR_NAME = { 1: 'FIRST FLOOR', 2: 'SECOND FLOOR' };
function sheet(floor) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const c = cv.getContext('2d'), F = '"Arial Black", Impact, Arial, sans-serif';
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = '#10161c'; c.fillRect(0, 0, 512, 96); c.fillStyle = '#e2ad1b'; c.font = `900 36px ${F}`; c.fillText('ROBOT PATROL CONTROL', 256, 40, 484); c.font = '700 19px Helvetica, Arial, sans-serif'; c.fillStyle = '#9fb0c0'; c.fillText(`${FLOOR_NAME[floor]} UNITS`, 256, 76);
  const button = (y, bg, fg, a, b) => {
    for (let x = -40; x < 552; x += 44) { c.fillStyle = '#111'; c.fillRect(0, y, 512, 208); }
    c.save(); c.beginPath(); c.rect(0, y, 512, 208); c.clip(); for (let x = -220; x < 552; x += 48) { c.fillStyle = bg === '#e2ad1b' ? '#e2ad1b' : '#3a3d42'; c.beginPath(); c.moveTo(x, y + 208); c.lineTo(x + 24, y + 208); c.lineTo(x + 232, y); c.lineTo(x + 208, y); c.fill(); } c.restore();
    c.fillStyle = bg; c.fillRect(20, y + 20, 472, 168); c.strokeStyle = '#111'; c.lineWidth = 6; c.strokeRect(20, y + 20, 472, 168);
    c.fillStyle = fg; c.font = `900 66px ${F}`; c.fillText(a, 256, y + 80); c.fillText(b, 256, y + 146);
  };
  button(96, '#e2ad1b', '#111', 'SHUT DOWN', 'ROBOTS'); button(304, '#2b4a33', '#9cf5b0', 'START UP', 'ROBOTS');
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

const CSS = `
body.rcine #hud > :not(#rskip) { display: none !important; }
#rskip { position: absolute; right: max(18px, env(safe-area-inset-right)); top: max(18px, env(safe-area-inset-top)); z-index: 3; pointer-events: auto; cursor: pointer; font: clamp(12px, 1.1vw, 14px) var(--mono, monospace); letter-spacing: .14em; text-transform: uppercase; color: var(--gilt-dim, #a8966a); background: rgba(10,11,16,.5); border: 1px solid rgba(168,150,106,.4); border-radius: 3px; padding: 11px 16px; min-height: 40px; }
#rskip:hover { color: var(--gilt, #e2cd94); border-color: var(--gilt, #e2cd94); }
#rskip[hidden] { display: none; }
#rfade { position: fixed; inset: 0; background: #000; opacity: 0; pointer-events: none; transition: opacity .22s linear; z-index: 24; }
#rcap { position: fixed; left: 50%; bottom: max(9vh, 44px); transform: translateX(-50%); z-index: 25; pointer-events: none; opacity: 0; transition: opacity .25s linear; font: 700 clamp(12px, 2.1vmin, 17px) var(--mono, ui-monospace, Menlo, monospace); letter-spacing: .2em; color: #e2ad1b; text-shadow: 0 2px 8px #000; white-space: nowrap; }
#rcap.on { opacity: 1; }
`;

let st = { known: false };
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && typeof s === 'object') st = { known: !!s.known }; } catch { /* no storage */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* fine */ } };

feature({
  id: 'robotctl',

  init(k) {
    const P = k.plan, G = k.G, me = this; this.k = k; this.t = 0; this.panels = []; this.solids = [];
    const rooms = [...new Set((P.secDesks || []).map(d => d.room))];
    if (!rooms.length) return;
    this.tracker = new Tracker(G);
    this.mat = selfLit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.25 }), 0.4);
    for (const id of rooms) {
      const r = P.byId[id], floor = /\b2\s*$/.test(String(r.gallery || '')) ? 2 : 1, lab = new THREE.MeshBasicMaterial({ map: sheet(floor), color: 0xd8d4c8 }), desk = (P.secDesks || []).find(d => d.room === id), at = this._place(P, r, desk); if (!at) continue;      // (control room 1: the first floor's; 2: the second's)
      const { nx, nz } = at, y = r.y, tx = nz, tz = -nx, o = at.w ? wallPoint(at.w, at.u, 0, 0) : { x: at.x, z: at.z }, g = new THREE.Group();
      g.position.set(o.x, y, o.z); g.rotation.y = Math.atan2(nx, nz); g.name = 'robot patrol control'; g.userData.scav = true; k.group.add(g);      // (its own frame: +z out of the wall, +x along it)
      const box = (x0, x1, y0, y1, z0, z1, hex) => { const b = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); b.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return paint(b, hex); };
      const parts = [box(-0.66, 0.66, 0.06, 1.36, 0.005, 0.05, 0x2c3238), box(-0.7, 0.7, 0.02, 0.06, 0.005, 0.07, 0x1b1e22), box(-0.7, 0.7, 1.36, 1.4, 0.005, 0.07, 0x1b1e22), box(-0.7, -0.66, 0.06, 1.36, 0.005, 0.07, 0x1b1e22), box(0.66, 0.7, 0.06, 1.36, 0.005, 0.07, 0x1b1e22),
        box(-0.54, 0.54, 0.47, 1.07, 0.05, 0.075, 0x0c0f12), box(-0.36, 0.36, 0.1, 0.42, 0.05, 0.1, 0x15181c)];
      for (const [x, yy] of [[-0.6, 0.12], [0.6, 0.12], [-0.6, 1.3], [0.6, 1.3]]) { const s = new THREE.SphereGeometry(0.018, 8, 5); s.translate(x, yy, 0.05); parts.push(paint(s, 0x8d949b)); }
      if (!at.w) {      // on the floor: a back to it, and two feet
        parts.push(box(-0.7, 0.7, 0.02, 1.4, -0.07, 0.005, 0x23282d), box(-0.62, -0.5, 0, 0.04, -0.3, 0.34, 0x1b1e22), box(0.5, 0.62, 0, 0.04, -0.3, 0.34, 0x1b1e22));
        const a = { x: o.x + tx * -0.72 + nx * -0.1, z: o.z + tz * -0.72 + nz * -0.1 }, b = { x: o.x + tx * 0.72 + nx * 0.1, z: o.z + tz * 0.72 + nz * 0.1 };
        this.solids.push({ x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), z0: Math.min(a.z, b.z), z1: Math.max(a.z, b.z), y0: y, y1: y + 1.4, scav: true });
      }
      const frame = new THREE.Mesh(mergeGeometries(parts), this.mat); g.add(frame);
      const quad = (x0, x1, y0, y1, z, v0, v1) => { const q = new THREE.PlaneGeometry(x1 - x0, y1 - y0); q.translate((x0 + x1) / 2, (y0 + y1) / 2, z); const uv = q.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, v0 + (v1 - v0) * uv.getY(i)); return q; };
      g.add(new THREE.Mesh(quad(-0.6, 0.6, 1.1, 1.325, 0.052, 1 - 96 / 512, 1), lab));
      const on = new THREE.Mesh(quad(-0.33, 0.33, 0.125, 0.395, 0.0, 1 - 304 / 512, 1 - 96 / 512), lab), off = new THREE.Mesh(quad(-0.33, 0.33, 0.125, 0.395, 0.0, 0, 1 - 304 / 512), lab);
      const cap = new THREE.Mesh(box(-0.34, 0.34, 0.115, 0.405, 0.1, 0.168, 0xb98d14), this.mat); g.add(cap, on, off);
      const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH; const live = new THREE.CanvasTexture(cv); live.colorSpace = THREE.SRGBColorSpace;
      const screen = new THREE.Mesh(quad(-0.5, 0.5, 0.5, 1.04, 0.077, 0, 1), new THREE.MeshBasicMaterial({ map: live, color: 0xd0d0d0 })); g.add(screen);
      g.updateMatrixWorld(true);
      const pn = { room: id, floor, x: o.x, y, z: o.z, nx, nz, tx, tz, g, on, off, cap, cv, ctx: cv.getContext('2d'), live, sx: o.x + nx * 0.85, sz: o.z + nz * 0.85 };
      this.panels.push(pn); this._button(pn, this._floorOff(G, floor));
    }
    this.panels.sort((a, b) => a.floor - b.floor);
    this.v1 = new THREE.Vector3();
    G.robotctl = { get panels() { return me.panels.map(p => ({ room: p.room, floor: p.floor, x: p.x, y: p.y, z: p.z, nx: p.nx, nz: p.nz, sx: p.sx, sz: p.sz })); }, get goal() { return me._goal(); }, get where() { return me._where(); }, get busy() { return !!me.cut; }, get known() { return st.known; },
      press: (floor = 1) => me.press(k, me.panels.find(p => p.floor === floor)), vault: on => me.vault(k, on), skip: () => me.skip(), know: () => { if (!st.known) { st.known = true; save(); } } };
    // The player has reason to want them off: seen from the vent, or thrown out by one.
    addEventListener('museum:scav', e => { if (e.detail && e.detail.event === 'overlook') G.robotctl.know(); });
    addEventListener('museum:robots', e => { const d = e.detail || {}; if (d.event === 'thrown') G.robotctl.know(); if (d.event === 'off' || d.event === 'on') for (const p of this.panels) this._button(p, this._floorOff(G, p.floor)); });
  },
  // Where on the room's walls the board goes: a clear metre and a half of plaster with clear floor in front of it, as near
  // the desk as there is one, and not so near that it is behind the chair.
  _place(P, r, desk) {
    const y = r.y, taken = (P.fitout && P.fitout[r.id] && P.fitout[r.id].taken) || []; let best = null, bs = 1e9;
    // (where one sits at the desk's computer, src/secdesk.js: the board's own place to stand is kept well clear of it, so that the
    // action button is never asked to mean both)
    const seat = desk ? { x: desk.x + DESK_U * desk.fz + desk.fx * 1.6, z: desk.z - DESK_U * desk.fx + desk.fz * 1.6 } : null, CLEAR = 3.0;
    for (const w of P.walls.filter(q => q.room === r)) for (const sg of w.segs) for (let u = sg.lo + 1.0; u <= sg.hi - 1.0; u += 0.25) {
      if (w.openings.some(o => u + 0.8 > o.lo && u - 0.8 < o.hi)) continue;
      const a = wallPoint(w, u, 0, 0), nx = w.nx, nz = w.nz, tx = nz, tz = -nx;
      const c = (du, dn) => ({ x: a.x + tx * du + nx * dn, z: a.z + tz * du + nz * dn }), p0 = c(-0.75, 0), p1 = c(0.75, 1.5);
      const x0 = Math.min(p0.x, p1.x), x1 = Math.max(p0.x, p1.x), z0 = Math.min(p0.z, p1.z), z1 = Math.max(p0.z, p1.z);
      if (P.obstacles.some(o => o.x1 > x0 && o.x0 < x1 && o.z1 > z0 && o.z0 < z1 && o.y1 > y + 0.02 && o.y0 < y + 1.5)) continue;
      if (P.surfaces.some(s => !s.hill && s.x1 > x0 && s.x0 < x1 && s.z1 > z0 && s.z0 < z1 && Math.max(s.h0, s.h1) > y + 0.02 && Math.min(s.h0, s.h1) - (s.thick || 0) < y + 1.5)) continue;
      if (taken.some(q => q.x1 > x0 && q.x0 < x1 && q.z1 > z0 && q.z0 < z1)) continue;      // (the footprint of anything the fit-out set down, solid or not: a table's top is over its legs)
      if ((P.marks || []).some(m => m.room === r.id && m.x > x0 - 0.2 && m.x < x1 + 0.2 && m.z > z0 - 0.2 && m.z < z1 + 0.2)) continue;      // (something of the room's own is on the wall there: a wall of screens, a board)
      if (P.doors.some(d => (d.a === r.id || d.b === r.id) && d.x1 > x0 - 0.3 && d.x0 < x1 + 0.3 && d.z1 > z0 - 0.3 && d.z0 < z1 + 0.3)) continue;
      const s = seat ? Math.hypot(a.x + nx * 0.85 - seat.x, a.z + nz * 0.85 - seat.z) : Math.abs(u - (sg.lo + sg.hi) / 2);
      if (seat && s < CLEAR) continue;
      if (s < bs) { bs = s; best = { w, u, nx, nz }; }
    }
    if (best) return best;
    // No wall to spare (both rooms are fitted out all the way round): then on the floor, its back to nothing, with clear
    // floor in front of it and nothing of the room's under it, as near the desk as that leaves, and not in a doorway.
    const free = (x0, x1, z0, z1) => x0 > r.x0 + 0.2 && x1 < r.x1 - 0.2 && z0 > r.z0 + 0.2 && z1 < r.z1 - 0.2 && !taken.some(q => q.x1 > x0 && q.x0 < x1 && q.z1 > z0 && q.z0 < z1)
      && !P.obstacles.some(o => o.x1 > x0 && o.x0 < x1 && o.z1 > z0 && o.z0 < z1 && o.y1 > y + 0.02 && o.y0 < y + 1.5)
      && !P.doors.some(d => (d.a === r.id || d.b === r.id) && d.x1 > x0 - 1.3 && d.x0 < x1 + 1.3 && d.z1 > z0 - 1.3 && d.z0 < z1 + 1.3);
    for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) for (let x = r.x0 + 0.5; x <= r.x1 - 0.5; x += 0.25) for (let z = r.z0 + 0.5; z <= r.z1 - 0.5; z += 0.25) {
      const tx = nz, tz = -nx, c = (du, dn) => ({ x: x + tx * du + nx * dn, z: z + tz * du + nz * dn }), p0 = c(-0.78, -0.4), p1 = c(0.78, 1.45);
      if (!free(Math.min(p0.x, p1.x), Math.max(p0.x, p1.x), Math.min(p0.z, p1.z), Math.max(p0.z, p1.z))) continue;
      const s = seat ? Math.hypot(x + nx * 0.85 - seat.x, z + nz * 0.85 - seat.z) : Math.hypot(x - (r.x0 + r.x1) / 2, z - (r.z0 + r.z1) / 2);
      if (seat && s < CLEAR) continue;
      if (s < bs) { bs = s; best = { x, z, nx, nz }; }
    }
    return best;
  },
  _button(p, dark) { p.on.visible = !dark; p.off.visible = dark; const z = dark ? 0.112 : 0.17; p.on.position.z = p.off.position.z = z; p.cap.position.z = dark ? -0.058 : 0; p.cap.visible = true; },
  _floorOff(G, f) { return !!(G.robots && (G.robots.floorDark ? G.robots.floorDark(f) : G.robots.dark)); },
  // (the saucer's three still on: the "?" goes to a security desk, whose computer is the only way to them; else a board whose floor is still on)
  _vaultOn(G) { return !!(G.robots && G.robots.setVault && !G.robots.vaultDark && G.mode === 'explore' && G.set.guards !== false); },
  _goal() { const G = this.k.G; return st.known && !(G.secret && G.secret.taken) && this.panels.length > 0 && (this._vaultOn(G) || (!!(G.robots && G.robots.on) && this.panels.some(p => !this._floorOff(G, p.floor)))); },
  _where() {
    const p = this.k.pos, G = this.k.G; let best = null, bd = 1e9;
    if (this._vaultOn(G)) { const sd = features.find(f => f.id === 'secdesk'); for (const d of (sd && sd.desks) || []) { const dd = Math.hypot(d.sx - p.x, d.sz - p.z); if (dd < bd) { bd = dd; best = { sx: d.sx, sz: d.sz, y: d.y }; } } if (best) return { x: best.sx, y: best.y, z: best.sz }; }
    for (const q of this.panels) { if (this._floorOff(G, q.floor)) continue; const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; best = q; } }
    return best ? { x: best.sx, y: best.y, z: best.sz } : null;
  },

  active(k) { return !!this.cut || (this.panels.length > 0 && k.inRoom(this.panels.map(p => p.room), 6)); },
  update(dt, k) {
    const G = k.G; this.t += dt;
    if (!this.solid && k.plan.stripped) { this.solid = true; for (const o of this.solids) k.plan.obstacles.push(o); }      // (a board that stands on the floor is in the way, once everything dealt across the building has been dealt)
    if (this.cut) return this._cut(dt, k);
    // the screens: the plan, and the units on it, three times a second (the two floors they walk, turn about)
    if ((this.liveT = (this.liveT || 0) - dt) <= 0) {
      this.liveT = 0.34; const L = this.tracker.levels(), bots = this.tracker.bots();
      for (const p of this.panels) {
        if (!k.inRoom(p.room, 6)) continue;
        const level = L.find(l => l.id === String(p.floor)) || L[1], dark = this._floorOff(G, p.floor), n = bots.filter(b => b.level === level.id).length;      // (its own floor: the other board has the other)
        const c = p.ctx; try { this.tracker.draw(c, SW, SH, { level, t: this.t, small: true, clearance: false }); } catch { c.fillStyle = '#04110a'; c.fillRect(0, 0, SW, SH); }
        c.fillStyle = 'rgba(2,10,6,.82)'; c.fillRect(0, SH - 22, SW, 22); c.font = '700 13px ui-monospace, Menlo, monospace'; c.textBaseline = 'middle'; c.textAlign = 'left';
        c.fillStyle = dark ? '#8d949b' : '#7dffa0'; c.fillText(dark ? 'UNITS OFFLINE' : `${n} UNITS ONLINE`, 8, SH - 11); c.textAlign = 'right'; c.fillStyle = '#9fb0c0'; c.fillText(level.name.toUpperCase(), SW - 8, SH - 11);
        p.live.needsUpdate = true;
      }
    }
  },
  near(v, k) {
    if (this.cut) return null;
    const G = k.G;
    for (const p of this.panels) {
      const dy = v.pos.y - p.y; if (dy < -0.3 || dy > 1.6) continue;
      const dx = v.pos.x - p.x, dz = v.pos.z - p.z, out = dx * p.nx + dz * p.nz, along = dx * p.tx + dz * p.tz;
      if (out < 0.1 || out > 1.7 || Math.abs(along) > 1.0 || Math.hypot(v.vel.x, v.vel.z) > 3) continue;
      if (!G.robots || G.mode !== 'explore' || G.set.guards === false) return null;
      const off = this._floorOff(G, p.floor), fl = p.floor === 2 ? 'second' : 'first', what = off ? 'START UP' : 'SHUT DOWN';
      return { verb: 'PRESS', hint: `Robot patrol control, ${fl} floor. E: ${what}.`, card: [`Robot patrol control · ${fl} floor`, `${what} ROBOTS`, 'press it'], act: () => this.press(k, p) };
    }
    return null;
  },
  spots() { return placingNow() ? [] : this.panels.map(p => ({ kind: 'thing', id: 'robotctl', name: `Robot patrol control: ${p.floor === 2 ? 'second' : 'first'} floor`, x: p.sx, y: p.y, z: p.sz })); },
  reset(k) { if (this.cut) this._end(k, true); },
  fresh() { st = { known: false }; save(); for (const p of this.panels) this._button(p, false); },

  // ---------------------------------------------------------------- pressed
  _ui() {
    if (this.skipEl) return;
    document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
    const b = this.skipEl = document.createElement('button'); b.id = 'rskip'; b.type = 'button'; b.tabIndex = -1; b.hidden = true; b.textContent = 'Skip';
    // (No preventDefault on the pointerdown: in itch's frame the keys would never arrive.)
    b.addEventListener('pointerdown', () => this.skip());
    (document.getElementById('hud') || document.body).append(b);
    this.fadeEl = Object.assign(document.createElement('div'), { id: 'rfade' }); this.capEl = Object.assign(document.createElement('div'), { id: 'rcap' }); document.body.append(this.fadeEl, this.capEl);
  },
  // A floor's board pressed (pn: the panel; its floor goes off, or on again if it is off).
  press(k = this.k, pn) {
    const G = k.G, gd = features.find(f => f.id === 'guards');
    if (!pn || this.cut || !gd || !G.robots || G.held || G.cutscene || G.cineEye || G.state !== 'play') return false;
    const f = pn.floor, on = this._floorOff(G, f);
    // the shot: a robot of that floor on its beat (the lobby's, if it is about; else the one that patrols nearest the front doors)
    const shots = [], sp = k.plan.spawn, free = (gd.bots || []).filter(b => !b.cut && b.floor === f);
    const b = (f === 1 && gd.lobbyBot && !gd.lobbyBot.cut && !gd.lobbyBot.gone && gd.lobbyBot) || free.slice().sort((p, q) => Math.hypot(p.x - sp.x, p.z - sp.z) - Math.hypot(q.x - sp.x, q.z - sp.z))[0];
    if (b && G.set.guards !== false) { const at = this._eyeOn(k, b); shots.push({ at, look: new THREE.Vector3(b.x, b.fy + 0.6, b.z), fov: 46, cap: b.lobby ? 'MICHIGAN AVENUE LOBBY' : FLOOR_NAME[f], b }); }
    const name = FLOOR_NAME[f];
    this._start(k, shots, () => G.robots.setFloor(f, on), on ? `${name} ONLINE` : `${name} OFFLINE`, on ? 'Back on their beats.' : 'They have stopped.');
    k.synth.note(110, 0.25, { type: 'square', vol: 0.05 }); k.synth.noise(0.12, { vol: 0.08, lp: 1200 });      // the button, going in
    this._button(pn, !on);
    return true;
  },
  // Where to stand to see a robot: in front of it and a little to one side if that is in its own room, else the first of a
  // ring round it that is (it used to be put in front whatever was there, and was as likely as not in the next room).
  _eyeOn(k, b) {
    const P = k.plan, home = roomAt(P, b.x, b.z, b.fy + 0.5), y = b.fy + 1.25;
    for (let i = 0; i < 12; i++) {
      const a = b.yaw + 0.4 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 6), d = 3.4 - (i > 6 ? 1 : 0);
      const at = new THREE.Vector3(b.x + Math.sin(a) * d, y, b.z + Math.cos(a) * d), r = roomAt(P, at.x, at.z, b.fy + 0.5);
      if (r && (!home || r.id === home.id)) { confine(P, at, 0.25, true, null, true); return at; }
    }
    const at = new THREE.Vector3(b.x + Math.sin(b.yaw) * 2.4, y, b.z + Math.cos(b.yaw) * 2.4); confine(P, at, 0.25, true, null, true); return at;
  },
  // The three round the saucer, from the security desk's computer once it has been got into (src/secdesk.js): a shot of the store.
  vault(k = this.k, on) {
    const G = k.G, vg = features.find(f => f.id === 'vaultguard');
    if (this.cut || !G.robots || !G.robots.setVault || G.held || G.cutscene || G.cineEye) return false;
    if (!!G.robots.vaultDark === !on) return false;
    const shots = [];
    if (vg && vg.units && G.set.guards !== false) { const r = vg.room; shots.push({ at: new THREE.Vector3(vg.at.x - 5.6, r.y + 3.5, vg.at.z + 8.6), look: new THREE.Vector3(vg.at.x, r.y + 0.5, vg.at.z), fov: 52, cap: 'SUB-LEVEL 9' }); }
    this._start(k, shots, () => G.robots.setVault(on), on ? 'SUB-LEVEL 9 ONLINE' : 'SUB-LEVEL 9 OFFLINE', on ? 'They are going round again.' : 'Nobody is watching the saucer.');
    return true;
  },
  _start(k, shots, act, callout, line) {
    const G = k.G; this._ui();
    this.cut = { T: 0, i: -1, ph: 'out', pt: 0, shots, off: false, skip: false, act, callout, line, eye: { at: new THREE.Vector3(), look: new THREE.Vector3(), fov: 50 }, fov0: G.camera.fov };
    this.held = k.hold(() => {}); k.v.vel.set(0, 0, 0);
    G.cutscene = inp => { if (this.cut && this.cut.T > 0.5 && (inp.took('pause') || inp.took('back'))) this.skip(); inp.queue.clear(); };
    document.body.classList.add('rcine'); this.skipEl.hidden = false; this.fadeEl.style.opacity = '1';
  },
  skip() { const c = this.cut; if (!c || c.skip) return false; c.skip = true; c.ph = 'out'; c.pt = 0; c.i = c.shots.length; if (this.fadeEl) this.fadeEl.style.opacity = '1'; return true; },
  _off(k) { const c = this.cut; if (c.off) return; c.off = true; if (c.act) c.act(); },
  _cut(dt, k) {
    const c = this.cut, G = k.G; c.T += dt; c.pt += dt;
    const shot = c.shots[c.i];
    if (c.ph === 'out') {
      // black: the next place is made ready behind it (a phone has to fetch it: src/stream.js)
      if (c.pt < 0.26) { if (shot) G.cineEye = c.eye; return; }
      c.i = c.skip ? c.shots.length : c.i + 1; const nx = c.shots[c.i];
      if (!nx) { this._off(k); return this._end(k); }
      c.eye.at.copy(nx.at); c.eye.look.copy(nx.look); c.eye.fov = nx.fov; G.cineEye = c.eye;
      c.ph = 'wait'; c.pt = 0; c.ready = !G.stream;
      if (G.stream) { G.stream.hold(nx.at, 8); G.stream.prepareAt(nx.at, G.camera, G.scene, () => {}, 2.2).then(() => { c.ready = true; }, () => { c.ready = true; }); }
      return;
    }
    G.cineEye = c.eye;
    if (c.ph === 'wait') { if ((c.ready && c.pt > 0.12) || c.pt > 2.6) { c.ph = 'show'; c.pt = 0; this.fadeEl.style.opacity = '0'; this.capEl.textContent = shot.cap; this.capEl.classList.add('on'); } return; }
    if (c.ph === 'show') {
      if (shot.b) { c.eye.look.set(shot.b.x, shot.b.fy + 0.6, shot.b.z); }
      if (c.pt > 0.7) this._off(k);
      if (c.pt > 3.0) { c.ph = 'out'; c.pt = 0; this.fadeEl.style.opacity = '1'; this.capEl.classList.remove('on'); }
    }
  },
  _end(k, quiet = false) {
    const c = this.cut, G = k.G; if (!c) return;
    this.cut = null; G.cineEye = null; G.cutscene = null;
    if (this.held) { k.hold(null); this.held = null; }
    if (G.stream) { G.stream.heldAt = null; G.stream.t = 1; }
    if (G.camera && Math.abs(G.camera.fov - c.fov0) > 0.01) { G.camera.fov = c.fov0; G.camera.updateProjectionMatrix(); }
    document.body.classList.remove('rcine'); if (this.skipEl) this.skipEl.hidden = true; if (this.capEl) this.capEl.classList.remove('on');
    if (this.fadeEl) this.fadeEl.style.opacity = '0';
    if (quiet) { if (!c.off && c.act) c.act(); return; }      // (cut short by something else: what was pressed is still done)
    if (G.renderer && G.renderer.domElement) G.renderer.domElement.focus({ preventScroll: true });
    k.callout(c.callout);      // (the callout only: no line under it, "They have stopped.", "Back on their beats.": the shots just showed it. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
  },
});
