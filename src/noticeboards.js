// The noticeboards in the back rooms, with real notes on them (the owner, 2026-12-09: "The bulletin board is boring, if there
// is one, I should be able to read it"). src/furnish.js puts the boards up (a 'noticeboard' on an office's or a corridor's
// wall; in a store, one on a partition wall) and leaves a 'notice' mark for each; src/noticetext.js says what is pinned to each
// and draws it.
//
// The board's picture is laid over its cork when the toy comes near, and taken away again when it has gone. Read in the game,
// as the Director's files are (src/dirfiles.js): pull up in front of one and press the action button (E, a pad's A, READ on
// glass): the camera comes and stands square in front of the board, which is drawn out again finer for it, and the toy is held
// still. Left and right (the arrows, A and D, a stick, the D-pad; on glass a swipe or a tap on either half) go close to each
// note in turn and back out to the whole board. The button again, Esc, a pad's B, or driving off, and it is put back.
//
// Cheap: a distance test a frame, a texture for a board only while the toy is near it (a few at once at most).
//
// For tests: G.notices = { list, state, open(i), next(), prev(), close(), at }.

import * as THREE from 'three';
import { feature } from './features.js';
import { BOARDS, drawBoard, layout } from './noticetext.js';

const SEE = 9;              // its picture is laid on with the toy this near (and on its level)
const PX = 900;             // the picture's width, as it hangs (px); for reading, READ_PX
const READ_PX = 2600;
const FOV = 40, CAM_T = 0.8;
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

feature({
  id: 'noticeboards',

  init(k) {
    this.k = k;
    this.list = (k.plan.marks || []).filter(m => m.kind === 'notice' && BOARDS[m.board]).map((m, i) => ({ i, m, id: m.board, x: m.x, y: m.y, z: m.z, fx: m.fx, fz: m.fz, w: m.w, h: m.h, mesh: null, tex: null, px: 0 }));
    this.state = 'idle'; this.cur = null; this.view = 0; this.camT = 0;
    if (!this.list.length) return;
    this.group = new THREE.Group(); this.group.name = 'noticeboards'; k.group.add(this.group);
    const me = this;
    k.G.notices = {
      get list() { return me.list.map(b => ({ id: b.id, x: b.x, y: b.y, z: b.z, fx: b.fx, fz: b.fz, room: b.m.room, title: BOARDS[b.id].title, shown: !!b.mesh })); },
      get state() { return me.state; }, get at() { return me.cur ? { board: me.cur.id, view: me.view, of: BOARDS[me.cur.id].notes.length } : null; },
      open: i => me.open(me.list[i], k), next: () => me.turn(1, k), prev: () => me.turn(-1, k), close: () => me.close(k),
    };
  },

  // ---- the picture on the cork, near ----
  _paint(b, px) {
    const W = px, H = Math.round(px * b.h / b.w);
    if (!b.cv) b.cv = document.createElement('canvas');
    b.cv.width = W; b.cv.height = H; drawBoard(b.cv.getContext('2d'), b.id, W, H);
    if (!b.tex) { b.tex = new THREE.CanvasTexture(b.cv); b.tex.colorSpace = THREE.SRGBColorSpace; b.tex.anisotropy = 8; } else { b.tex.dispose(); b.tex = new THREE.CanvasTexture(b.cv); b.tex.colorSpace = THREE.SRGBColorSpace; b.tex.anisotropy = 8; if (b.mesh) b.mesh.material.map = b.tex; }
    b.tex.needsUpdate = true; b.px = px;
  },
  _show(b, on) {
    if (on && !b.mesh) {
      this._paint(b, PX);
      const mat = new THREE.MeshBasicMaterial({ map: b.tex, color: new THREE.Color(0.8, 0.8, 0.78) }), m = new THREE.Mesh(new THREE.PlaneGeometry(b.w, b.h), mat);
      m.position.set(b.x, b.y, b.z); m.rotation.y = Math.atan2(b.fx, b.fz); m.name = 'noticeboard ' + b.id; this.group.add(m); b.mesh = m;
    } else if (!on && b.mesh) {
      b.mesh.removeFromParent(); b.mesh.geometry.dispose(); b.mesh.material.dispose(); b.tex.dispose(); b.mesh = null; b.tex = null; b.cv = null; b.px = 0;
    }
  },
  active(k) { return this.list.length > 0; },
  update(dt, k) {
    const p = k.pos, G = k.G;
    for (const b of this.list) { const near = b === this.cur || (Math.abs(p.y - b.y) < 3 && Math.abs(p.x - b.x) < SEE && Math.abs(p.z - b.z) < SEE); if (near !== !!b.mesh) this._show(b, near); }
    if (this.state !== 'reading') return;
    if (G.held || G.state !== 'play') { this.close(k); return; }      // (a robot has the toy: it is put down)
    this._camera(dt, k);
  },

  // ---- pulling up, reading, putting it back ----
  _free(k) { const G = k.G; return G.state === 'play' && !G.racing && !G.held && !G.cutscene && !G.cineEye && !G.ride && !G.study; },
  _facing(v) {
    if (!v) return null;
    const p = v.pos; if (Math.hypot(v.vel.x, v.vel.z) > 3) return null;
    let best = null, bd = 9;
    for (const b of this.list) {
      const dy = b.y - p.y; if (dy < 0.3 || dy > 2.4) continue;
      const dx = p.x - b.x, dz = p.z - b.z, ahead = dx * b.fx + dz * b.fz, u = dx * b.fz - dz * b.fx;
      if (ahead < 0.1 || ahead > 2.2 || Math.abs(u) > b.w / 2 + 0.25) continue;
      if (Math.sin(v.yaw) * -b.fx + Math.cos(v.yaw) * -b.fz < 0.3) continue;      // (more or less facing it)
      const d = ahead + Math.abs(u); if (d < bd) { bd = d; best = b; }
    }
    return best;
  },
  near(v, k) {
    if (this.state === 'reading') { const B = BOARDS[this.cur.id], N = this.view > 0 ? B.notes[this.view - 1] : null; return { verb: 'CLOSE', card: [B.title, N ? (N.t || (N.lines || [])[0] || '') : 'The whole board', 'stop reading'], act: () => this.close(k) }; }
    if (!this._free(k)) return null;
    const b = this._facing(v); if (!b) return null;
    const N0 = BOARDS[b.id].notes[0]; return { verb: 'READ', card: [BOARDS[b.id].title, N0.t || N0.lines[0], 'read it'], act: () => this.open(b, k) };
  },
  open(b, k) {
    if (!b || this.state !== 'idle' || !this._free(k)) return false;
    const G = k.G, cam = G.camera;
    this.cur = b; this.state = 'reading'; this.view = 0; this.camT = 0;
    this._show(b, true); this._paint(b, READ_PX);      // (written out again finer, to be read close up)
    this.camFrom = (cam ? cam.position : new THREE.Vector3(k.pos.x, k.pos.y + 0.6, k.pos.z)).clone();
    this.lookFrom = cam ? cam.position.clone().add(cam.getWorldDirection(new THREE.Vector3()).multiplyScalar(2)) : new THREE.Vector3(b.x, b.y, b.z);
    this.held = k.hold((dt, inp) => this._ride(dt, inp, k)); this.lean = 0; this.leave = 0; this._touch(true, k);
    const s = k.synth; if (s) { s.noise(0.12, { vol: 0.02, lp: 3000 }); s.note(620, 0.08, { type: 'triangle', vol: 0.02, at: 0.05 }); }
    try { if (G.tm && G.tm.event) G.tm.event('notice', b.id); } catch { /* fine */ }
    return true;
  },
  close(k) {
    if (this.state !== 'reading') return;
    const G = k.G, b = this.cur;
    this.state = 'idle'; this.cur = null;
    if (this.held) { k.hold(null); this.held = null; }
    if (this.eye && G.cineEye === this.eye) G.cineEye = null;
    this._touch(false, k);
    if (b && b.mesh) this._paint(b, PX);
    const s = k.synth; if (s) s.noise(0.08, { vol: 0.015, lp: 2600 });
  },
  turn(dir, k) {
    if (this.state !== 'reading') return false;
    const n = BOARDS[this.cur.id].notes.length, v = this.view + dir;
    this.view = (v + n + 1) % (n + 1);      // (round from the last note to the whole board, and on)
    const s = k.synth; if (s) s.noise(0.06, { vol: 0.012, lp: 2600 });
    return true;
  },
  _ride(dt, inp, k) {
    const I = k.G.input; if (this.state !== 'reading') return;
    if (I) {
      I.took('reset'); I.took('swap'); I.took('info');
      if (I.took('look') || I.took('back') || I.took('pause')) { this.close(k); return; }
      if (I.took('right')) this.turn(1, k); else if (I.took('left')) this.turn(-1, k);
    }
    if (!inp || (I && I.usedTouch)) return;
    const drone = inp.steer == null, x = drone ? inp.yaw || inp.roll || 0 : inp.steer || 0, y = drone ? inp.pitch || inp.climb || 0 : inp.throttle || 0;
    const lean = x > 0.55 ? 1 : x < -0.55 ? -1 : 0;
    if (lean && lean !== this.lean) this.turn(lean, k);
    this.lean = lean;
    if (Math.abs(y) > 0.6 && Math.abs(y) > Math.abs(x) && this.camT > 0.4) { this.leave += dt; if (this.leave > 0.22) this.close(k); } else this.leave = 0;      // (driving off)
  },
  _touch(on, k) {
    const cv = document.getElementById('view'); if (!cv) return;
    if (on && !this._ts) {
      let s = null;
      this._ts = e => { const t = e.changedTouches[0]; if (t && e.touches.length === 1) s = { x: t.clientX, y: t.clientY }; };
      this._te = e => { const t = e.changedTouches[0]; if (!s || !t) return; const dx = t.clientX - s.x, dy = t.clientY - s.y; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) this.turn(dx < 0 ? 1 : -1, k); else if (Math.abs(dx) < 14 && Math.abs(dy) < 14) this.turn(s.x > innerWidth / 2 ? 1 : -1, k); s = null; };
      cv.addEventListener('touchstart', this._ts, { passive: true }); cv.addEventListener('touchend', this._te, { passive: true });
    } else if (!on && this._ts) { cv.removeEventListener('touchstart', this._ts); cv.removeEventListener('touchend', this._te); this._ts = this._te = null; }
  },
  // Square in front of the board, near enough that it (or the one note) fills the screen between the bar at the top and the
  // card at the foot.
  _camera(dt, k) {
    const G = k.G, b = this.cur, at = this._a || (this._a = new THREE.Vector3()), look = this._l || (this._l = new THREE.Vector3());
    const asp = innerWidth / Math.max(1, innerHeight), tv = Math.tan(FOV * Math.PI / 360), th = tv * asp;
    let cu = 0, cy = 0, w = b.w, h = b.h;
    if (this.view > 0) { const q = layout(b.id, b.w / b.h)[this.view - 1]; cu = (q.x - 0.5) * b.w; cy = (0.5 - q.y) * b.h; w = q.w * b.w * 1.15; h = q.h * b.h * 1.15; }
    const dist = Math.max(w / 2 / th, h / 2 / (tv * 0.78)) + 0.02;      // (a little room at the foot for the card)
    const rx = b.fz, rz = -b.fx;
    look.set(b.x + rx * cu, b.y + cy - h * 0.06, b.z + rz * cu); at.set(look.x + b.fx * dist, look.y, look.z + b.fz * dist);
    if (!this.eye) this.eye = { at: new THREE.Vector3(), look: new THREE.Vector3(), fov: FOV };
    const E = this.eye;
    if (this.camT < CAM_T) { this.camT = Math.min(CAM_T, this.camT + dt); const e = ease(this.camT / CAM_T); E.at.lerpVectors(this.camFrom, at, e); E.look.lerpVectors(this.lookFrom, look, e); E.fov = 70 + (FOV - 70) * e; }
    else { const q = 1 - Math.exp(-dt * 7); E.at.lerp(at, q); E.look.lerp(look, q); E.fov = FOV; }
    if (G.view === 'fpv') G.cineEye = E;
    else { if (G.cineEye === E) G.cineEye = null; k.camClose = { at: E.at, look: E.look, fov: E.fov, hard: true, near: 0.05 }; }
  },

  spots() { return (this.list || []).map(b => ({ kind: 'thing', id: 'notice-' + b.i, name: 'Noticeboard: ' + BOARDS[b.id].title, x: b.x + b.fx * 0.8, y: b.y - 1.2, z: b.z + b.fz * 0.8 })); },
  reset(k) { if (this.state === 'reading') this.close(k); },
});
