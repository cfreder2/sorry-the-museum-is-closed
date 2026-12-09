// The Director's files, in his office in the base under Butler Field (B-office). The owner, 2026-12-09: "the directors office
// should let you see more files. Should contain secret files on each of the aliens ... lots of 'ordered' studies as to the use
// of some deadly artifacts he recovered". The words are src/dirfiletext.js's; the cabinet itself is furniture (src/finalefit.js,
// 'bDirFiles', which leaves a 'dfiles' mark): a long low cabinet of three wide drawers, a sloped reading board on its top.
//
// Read in the game, not over it (the owner, again and again: "Remove the overlay, let the game itself be how I play"). Pull up
// to a drawer and press the action button (E, a pad's A, OPEN on glass): the drawer slides out, its folder lifts out of it
// and lies open on the board under the lamp, and the camera comes down over the page (k.camClose; the inside view has no chase
// camera to stand, so there G.cineEye holds it). The toy is held still meanwhile (k.hold). Left and right (the arrows, A and D,
// a stick, the D-pad; on glass a swipe, or a tap on either half; a click with a mouse) turn the pages, on from one file to the
// next in the drawer. The button again (or Esc, a pad's B), or driving off, puts the folder back and shuts the drawer.
//
// Each file read goes into the Field-trip notebook's clue log, whole (src/cluelog.js), and is ticked: a filled box on the
// drawer's card for each file read, a tick by it inside the folder's cover. Kept between visits ('after-hours.dfiles'); a new
// game forgets them.
//
// Cheap: nothing is built until the toy first comes near the cabinet, nothing is drawn unless it is near (and on its level),
// and nothing is done per frame but a distance test unless a drawer is open. The page is its own colour (no light added).
//
// For tests: G.dfiles = { list, state, at, mark, open(i), page(n), next(), prev(), close(), read }.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { feature } from './features.js';
import { clue } from './cluelog.js';      // the Field-trip notebook's clue log
import { DRAWERS, ALL, PW, PH, layout, drawPage, drawCover, drawIndex, drawLabel, fileText } from './dirfiletext.js';

const KEY = 'after-hours.dfiles';
const SEE = 16;                          // drawn within this far (and on its level)
const FW = 0.3, FH = FW * PH / PW;       // a page, in metres
const OUT = 0.3;                         // how far a drawer comes out
const OPEN_T = 1.15, CLOSE_T = 1.0, FLIP_T = 0.36, CAM_T = 0.9;
const FOV = 40;
const MIN_S = 0.44;                      // (the type no smaller than about 13 pixels)
const clamp01 = t => Math.max(0, Math.min(1, t)), ease = t => { t = clamp01(t); return t * t * (3 - 2 * t); };
const tex = (c, aniso = 8) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

feature({
  id: 'dirfiles',

  init(k) {
    const G = k.G;
    this.m = (k.plan.marks || []).find(q => q.kind === 'dfiles') || null;
    let saved = []; try { saved = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch { saved = []; }
    this.read = new Set(Array.isArray(saved) ? saved.filter(id => ALL.some(a => a.file.id === id)) : []);
    this.state = 'idle'; this.t = 0; this.di = 0; this.pg = { f: 0, n: 0 }; this.at = [null, null, null]; this.built = false;
    const me = this;
    G.dfiles = {
      get list() { return ALL.map(a => ({ drawer: a.drawer.id, id: a.file.id, title: a.file.title, pages: layout(a.file).length, read: me.read.has(a.file.id) })); },
      get state() { return me.state; },
      get at() { return me.state === 'idle' ? null : { drawer: me.di, file: DRAWERS[me.di].files[me.pg.f].id, page: me.pg.n, of: layout(DRAWERS[me.di].files[me.pg.f]).length, flat: me._flat(), view: me.view || 0 }; },
      get mark() { return me.m ? { x: me.m.x, y: me.m.y, z: me.m.z, fx: me.m.fx, fz: me.m.fz, du: me.m.du } : null; },
      get read() { return [...me.read]; },
      open: i => me.open(i | 0, k),
      page: n => me._goto(n | 0, k),
      next: () => me.turn(1, k), prev: () => me.turn(-1, k),
      close: () => me.close(k),
    };
  },

  // ---------------------------------------------------------------- building it, the first time the toy comes near
  _P(u, d, y, out = new THREE.Vector3()) { const m = this.m; return out.set(m.x + u * m.fz + (d - m.D) * m.fx, m.y + y, m.z - u * m.fx + (d - m.D) * m.fz); },
  _build(k) {
    const m = this.m, G = k.G, g = this.g = new THREE.Group(); g.name = 'dirfiles'; g.visible = false; k.group.add(g);
    const R = this.R = new THREE.Vector3(m.fz, 0, -m.fx), F = this.F = new THREE.Vector3(m.fx, 0, m.fz), Y = new THREE.Vector3(0, 1, 0);
    const ca = Math.cos(m.ang), sa = Math.sin(m.ang);
    this.S = new THREE.Vector3().copy(F).multiplyScalar(-ca).addScaledVector(Y, sa);       // up the board
    this.N = new THREE.Vector3().copy(F).multiplyScalar(sa).addScaledVector(Y, ca);        // out of it
    this.BC = this._P(0, m.board.d, m.board.y);                                             // the middle of the board's top: the folder's spine
    this.qBoard = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(R, this.S, this.N));
    this.qUp = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(R, Y, F));
    // the drawers: a front of olive steel and the tray behind it (one mesh), the handle and the card's holder (brass), the card
    const olive = new THREE.MeshStandardMaterial({ color: 0x4b5338, roughness: 0.55, metalness: 0.45, emissive: 0x1a1d14, emissiveIntensity: 0.6 });
    const brass = new THREE.MeshStandardMaterial({ color: 0xb8913e, roughness: 0.35, metalness: 0.8, emissive: 0x2a2010, emissiveIntensity: 0.5 });
    const manila = new THREE.MeshStandardMaterial({ color: 0xc9a865, roughness: 0.9, emissive: 0x30260f, emissiveIntensity: 0.5 });
    const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
    const W = m.dw, [y0, y1] = m.dy, yc = (y0 + y1) / 2, H = y1 - y0;
    this.drawers = DRAWERS.map((dr, i) => {
      const dg = new THREE.Group(), base = this._P(m.du[i], m.D, 0);
      dg.position.copy(base); dg.quaternion.copy(this.qUp); g.add(dg);
      const body = mergeGeometries([box(W - 0.012, H - 0.012, 0.022, 0, yc, 0.011), box(W - 0.05, 0.01, 0.5, 0, y0 + 0.03, -0.25), box(0.01, H * 0.55, 0.5, -(W / 2 - 0.03), y0 + H * 0.3, -0.25), box(0.01, H * 0.55, 0.5, W / 2 - 0.03, y0 + H * 0.3, -0.25), box(W - 0.05, H * 0.55, 0.01, 0, y0 + H * 0.3, -0.5)]);
      dg.add(new THREE.Mesh(body, olive));
      const hy = y0 + H * 0.42, ly = y0 + H * 0.74;
      dg.add(new THREE.Mesh(mergeGeometries([box(0.2, 0.024, 0.012, 0, hy, 0.032), box(0.02, 0.024, 0.02, -0.09, hy, 0.024), box(0.02, 0.024, 0.02, 0.09, hy, 0.024), box(0.3, 0.012, 0.006, 0, ly - 0.068, 0.025), box(0.3, 0.012, 0.006, 0, ly + 0.068, 0.025), box(0.012, 0.148, 0.006, -0.15, ly, 0.025), box(0.012, 0.148, 0.006, 0.15, ly, 0.025)]), brass));
      const lc = canvas(256, 128), lt = tex(lc, 4), label = new THREE.Mesh(new THREE.PlaneGeometry(0.288, 0.124).translate(0, ly, 0.0235), new THREE.MeshBasicMaterial({ map: lt, color: new THREE.Color(0.82, 0.82, 0.8) }));
      dg.add(label);
      // the files hanging in it, their tabs up
      const tabs = []; for (let j = 0; j < dr.files.length; j++) { const z = -0.08 - j * (0.38 / dr.files.length); tabs.push(box(W - 0.09, H * 0.42, 0.004, 0, y0 + 0.05 + H * 0.21, z), box(0.08, 0.03, 0.004, -0.15 + ((j * 0.11) % 0.3), y0 + 0.05 + H * 0.42 + 0.015, z)); }
      dg.add(new THREE.Mesh(mergeGeometries(tabs), manila));
      const d = { g: dg, base, lc, lt, k: 0 };
      this._label(i, d);
      return d;
    });
    // the folder: its back (under the pages), the page, the cover (outside and in, on a hinge at the spine), and a page being turned
    // (built where it will lie: src/seal.js measures a thing's box once, where it first stands, and down here what stands above
    // ground is not drawn. Built at the origin, the folder was never drawn.)
    const f = this.folder = new THREE.Group(); f.visible = false; f.position.copy(this.BC); f.quaternion.copy(this.qBoard); g.add(f);
    const basic = (o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(0.86, 0.86, 0.84), ...o });
    const plane = (w, h, x, z, back) => { const p = new THREE.PlaneGeometry(w, h); if (back) p.translate(-x, 0, -z).rotateY(Math.PI); else p.translate(x, 0, z); return p; };
    const FW2 = FW + 0.012, FH2 = FH + 0.012, X2 = FW2 / 2 + 0.002;
    f.add(new THREE.Mesh(plane(FW2, FH2, X2, 0.0005), new THREE.MeshBasicMaterial({ color: 0x9c8250 })));
    this.pc = [canvas(PW, PH), canvas(PW, PH)]; this.pt = this.pc.map(c => tex(c)); this.cur = 0;
    this.page = new THREE.Mesh(plane(FW, FH, FW / 2 + 0.006, 0.002), basic({ map: this.pt[0] })); f.add(this.page);
    this.edge = new THREE.Mesh(plane(FW, 0.006, FW / 2 + 0.006, 0.0015), new THREE.MeshBasicMaterial({ color: 0x8f8a7c })); this.edge.position.y = -FH / 2 - 0.002; f.add(this.edge);      // (the edges of the pages under it)
    this.cc = canvas(512, Math.round(512 * FH2 / FW2)); this.ct = tex(this.cc); this.ic = canvas(512, this.cc.height); this.it = tex(this.ic);
    const hinge = this.hinge = new THREE.Group(); hinge.position.z = 0.0035; f.add(hinge);
    hinge.add(new THREE.Mesh(plane(FW2, FH2, X2, 0.0012), basic({ map: this.ct })));
    hinge.add(new THREE.Mesh(plane(FW2, FH2, X2, 0.0008, true), basic({ map: this.it })));
    const flip = this.flip = new THREE.Group(); flip.position.z = 0.003; flip.visible = false; f.add(flip);
    this.flipFront = new THREE.Mesh(plane(FW, FH, FW / 2 + 0.006, 0.0006), basic({ map: this.pt[1] })); flip.add(this.flipFront);
    this.flipBack = new THREE.Mesh(plane(FW, FH, FW / 2 + 0.006, 0.0004, true), new THREE.MeshBasicMaterial({ color: 0xd8d3c4 })); flip.add(this.flipBack);
    this.built = true;
    if (G.warm) { g.visible = true; const hide = () => { g.visible = false; }; const p = G.warm(g); if (p && p.then) p.then(hide, hide); else hide(); }
  },
  _label(i, d = this.drawers && this.drawers[i]) { if (!d) return; const g = d.lc.getContext('2d'); drawLabel(g, DRAWERS[i], this.read, d.lc.width, d.lc.height); d.lt.needsUpdate = true; },
  _cover(i) {
    drawCover(this.cc.getContext('2d'), DRAWERS[i], this.cc.width, this.cc.height); this.ct.needsUpdate = true;
    this._index();
  },
  _index() { drawIndex(this.ic.getContext('2d'), DRAWERS[this.di], this.read, this.ic.width, this.ic.height, this.pg.f); this.it.needsUpdate = true; },
  _paint(slot, f, n) {
    const dr = DRAWERS[this.di], c = this.pc[slot], g = c.getContext('2d');
    drawPage(g, dr, dr.files[f], n, f < dr.files.length - 1); this.pt[slot].needsUpdate = true;
  },

  // ---------------------------------------------------------------- each frame
  active(k) {
    if (!this.m) return false;
    if (this.state !== 'idle') return true;
    const p = k.pos, m = this.m, near = Math.abs(p.y - m.y) < 3 && Math.abs(p.x - m.x) < SEE && Math.abs(p.z - m.z) < SEE;
    return near || !!(this.g && this.g.visible);
  },
  update(dt, k) {
    const p = k.pos, m = this.m, G = k.G;
    const near = Math.abs(p.y - m.y) < 3 && Math.hypot(p.x - m.x, p.z - m.z) < SEE;
    if (!this.built) { if (!near) return; this._build(k); return; }
    if (this.state === 'idle') { if (this.g.visible !== near) this.g.visible = near; return; }
    this.g.visible = true; this.t += dt;
    if ((this.state === 'opening' || this.state === 'reading') && (G.held || G.state !== 'play')) { if (G.held) this.close(k); else return; }      // (a robot has the toy: it is put back)
    const D = this.drawers[this.di], t = this.t;
    let out = 0, s = 0, cov = 0;
    if (this.state === 'opening') {
      out = ease(t / 0.35); s = ease((t - 0.25) / 0.55); cov = ease((t - 0.78) / 0.37);
      if (t >= OPEN_T) { this.state = 'reading'; this.t = 0; }
    } else if (this.state === 'reading') { out = 1; s = 1; cov = 1; }
    else if (this.state === 'closing') {
      cov = 1 - ease(t / 0.3); s = 1 - ease((t - 0.25) / 0.45); out = 1 - ease((t - 0.62) / 0.33);
      if (t >= CLOSE_T) { this.state = 'idle'; this.folder.visible = false; out = 0; }
    }
    D.k = out; D.g.position.copy(D.base).addScaledVector(this.F, OUT * out);
    // the folder: stood up in the drawer, lifted out in an arc, laid on the board; its cover swung open
    if (this.state !== 'idle') {
      const f = this.folder; f.visible = s > 0.001 || this.state === 'opening';
      const A = this._P(m.du[this.di], m.D + OUT - 0.2, m.dy[0] + 0.06 + FH / 2).addScaledVector(this.R, -FW / 2);
      f.position.lerpVectors(A, this.BC, s).y += Math.sin(Math.PI * s) * 0.2;
      f.quaternion.slerpQuaternions(this.qUp, this.qBoard, s);
      this.hinge.rotation.y = -Math.PI * cov;
    }
    // a page turning
    const fl = this.turning;
    if (fl) {
      fl.t += dt; const e = ease(fl.t / FLIP_T);
      this.flip.rotation.y = fl.dir > 0 ? -Math.PI * e : -Math.PI * (1 - e);
      if (fl.t >= FLIP_T) { this.turning = null; this.flip.visible = false; if (fl.dir < 0) { this.page.material.map = this.pt[fl.slot]; this.cur = fl.slot; } }
    }
    // the camera, over the page
    if (this.state === 'opening' || this.state === 'reading') this._camera(dt, k);
    else if (this.eye && G.cineEye === this.eye) G.cineEye = null;
  },
  // How big the page is on the screen: as big as fits between the bar along the top and the card along the foot (on glass,
  // between the stick and the buttons), but never so small that its type is under about 13 pixels. A short screen (a phone,
  // on its side) reads a page in two views, the top and then the foot, the camera gliding down it.
  // -> { s: screen pixels to a page's pixel, views, top, band }
  _frame(k) {
    const H = innerHeight, W = innerWidth, touch = !!(k.G.input && k.G.input.usedTouch);
    const top = touch ? Math.min(52, H * 0.13) : Math.min(62, H * 0.1), band = (touch ? H - 6 : H - Math.min(152, H * 0.22)) - top;
    const wide = touch ? Math.max(200, W - 2 * Math.min(250, W * 0.3)) : W * 0.94;
    let s = Math.min(band / PH, wide / PW), views = 1;
    if (s < MIN_S) { s = Math.min(MIN_S, wide / PW); const h = PH * s; if (h > band) views = Math.ceil((h - band) / (band - 14)) + 1; }
    return { s, views, top, band };
  },
  _camera(dt, k) {
    const G = k.G, c = this._c || (this._c = new THREE.Vector3()), at = this._a || (this._a = new THREE.Vector3()), look = this._l || (this._l = new THREE.Vector3());
    const fr = this._frame(k), H = innerHeight, hs = PH * fr.s, wpp = FH / hs, j = Math.min(this.view || 0, fr.views - 1);
    const top = fr.views > 1 ? fr.top - j * (hs - fr.band) / (fr.views - 1) : fr.top + (fr.band - hs) / 2;      // (where the page's head is on the screen)
    const below = top + hs / 2 - H / 2, dist = H * wpp / 2 / Math.tan(FOV * Math.PI / 360);
    c.copy(this.BC).addScaledVector(this.R, FW / 2 + 0.006);
    look.copy(c).addScaledVector(this.S, below * wpp); at.copy(look).addScaledVector(this.N, dist);
    if (!this.eye) this.eye = { at: new THREE.Vector3(), look: new THREE.Vector3(), fov: FOV };
    const E = this.eye;
    if (this.camT < CAM_T) { this.camT = Math.min(CAM_T, this.camT + dt); const e = ease(this.camT / CAM_T); E.at.lerpVectors(this.camFrom, at, e); E.look.lerpVectors(this.lookFrom, look, e); E.fov = 76 + (FOV - 76) * e; }
    else { const q = 1 - Math.exp(-dt * 7); E.at.lerp(at, q); E.look.lerp(look, q); E.fov = FOV; }      // (on down the page, or up again: a glide)
    if (G.view === 'fpv') G.cineEye = E;
    else { if (G.cineEye === E) G.cineEye = null; k.camClose = { at: E.at, look: E.look, fov: FOV, hard: true }; }
  },

  // ---------------------------------------------------------------- pulling up, opening, reading, putting it back
  _facing(v, k) {
    const m = this.m; if (!m || !this.built) return -1;
    const p = v.pos, dy = p.y - m.y; if (dy < -0.4 || dy > 1.9) return -1;
    const dx = p.x - m.x, dz = p.z - m.z, ahead = dx * m.fx + dz * m.fz, u = dx * m.fz - dz * m.fx;
    if (ahead < 0.05 || ahead > 1.6 || Math.hypot(v.vel.x, v.vel.z) > 3) return -1;
    if (Math.sin(v.yaw) * -m.fx + Math.cos(v.yaw) * -m.fz < 0.35) return -1;      // (more or less facing it)
    let best = -1, bd = m.dw / 2 + 0.14;
    m.du.forEach((du, i) => { const d = Math.abs(u - du); if (d < bd) { bd = d; best = i; } });
    return best;
  },
  _free(k) { const G = k.G; return G.state === 'play' && !G.racing && !G.held && !G.cutscene && !G.cineEye && !G.ride && !G.study; },
  near(v, k) {
    if (this.state === 'opening' || this.state === 'reading') {
      const dr = DRAWERS[this.di];
      return { verb: 'CLOSE', card: [dr.label, dr.files[this.pg.f].title, 'put it back'], act: () => this.close(k) };
    }
    if (this.state !== 'idle') return null;
    const i = this._facing(v, k); if (i < 0 || !this._free(k)) return null;
    const dr = DRAWERS[i];
    return { verb: 'OPEN', card: [dr.label, i === 2 ? 'Private. Not to be read.' : i === 1 ? 'Stamped STUDY ORDERED.' : 'Eyes only.', 'open it'], act: () => this.open(i, k) };
  },
  open(i, k) {
    if (this.state !== 'idle' || !this.m || !DRAWERS[i]) return false;
    if (!this.built) this._build(k);
    if (!this._free(k)) return false;
    const G = k.G, cam = G.camera;
    this.di = i; this.state = 'opening'; this.t = 0; this.camT = 0; this.view = 0; this.turning = null; this.flip.visible = false;
    // where it was left, or the first file not yet read
    const dr = DRAWERS[i]; let at = this.at[i];
    if (!at) { const f = Math.max(0, dr.files.findIndex(q => !this.read.has(q.id))); at = { f, n: 0 }; }
    this.pg = { f: at.f, n: Math.min(at.n, layout(dr.files[at.f]).length - 1) };
    this._cover(i); this._paint(this.cur, this.pg.f, this.pg.n); this.page.material.map = this.pt[this.cur];
    this._seen(k);
    this.camFrom = (cam ? cam.position : k.pos).clone();
    this.lookFrom = cam ? cam.position.clone().add(cam.getWorldDirection(new THREE.Vector3()).multiplyScalar(2)) : this.BC.clone();
    this.held = k.hold((dt, inp) => this._ride(dt, inp, k));
    this.lean = 0; this.leave = 0; this._touch(true, k);
    const s = k.synth; if (s) { s.noise(0.32, { vol: 0.045, lp: 900 }); s.note(110, 0.05, { type: 'square', vol: 0.02, at: 0.3 }); s.noise(0.25, { vol: 0.025, lp: 3200, at: 0.5 }); }      // (the drawer runs out on its rails, clunks; paper)
    try { if (G.tm && G.tm.event) G.tm.event('dirfiles', dr.id); } catch { /* fine */ }
    return true;
  },
  close(k) {
    if (this.state !== 'opening' && this.state !== 'reading') return;
    const G = k.G;
    this.at[this.di] = { ...this.pg };
    // (opening: it goes back from wherever it had got to)
    if (this.state === 'opening') { const t = this.t; this.t = Math.max(0, CLOSE_T - Math.min(CLOSE_T, t)); } else this.t = 0;
    this.state = 'closing'; this.turning = null; this.flip.visible = false;
    if (this.held) { k.hold(null); this.held = null; }
    if (this.eye && G.cineEye === this.eye) G.cineEye = null;
    this._touch(false, k);
    const s = k.synth; if (s) { s.noise(0.18, { vol: 0.02, lp: 3000 }); s.noise(0.3, { vol: 0.045, lp: 800, at: 0.6 }); s.note(90, 0.06, { type: 'square', vol: 0.025, at: 0.92 }); }
  },
  // The controls, while it is open. (Run before the game looks at what was pressed: the action button here is ours.)
  _ride(dt, inp, k) {
    const I = k.G.input; if (this.state !== 'opening' && this.state !== 'reading') return;
    const grace = this.state === 'reading' || this.t > 0.4;
    if (I) {
      I.took('reset'); I.took('swap'); I.took('info');      // (the D-pad's right is also R: not the toy put back on its wheels in the middle of a page)
      if ((I.took('look') || I.took('back') || I.took('pause')) && grace) { this.close(k); return; }
      if (I.took('right')) this.turn(1, k); else if (I.took('left')) this.turn(-1, k);
    }
    if (!inp) return;
    const drone = inp.steer == null, x = drone ? (Math.abs(inp.roll || 0) > Math.abs(inp.yaw || 0) ? inp.roll || 0 : inp.yaw || 0) : inp.steer || 0;
    const y = drone ? (Math.abs(inp.pitch || 0) > Math.abs(inp.climb || 0) ? inp.pitch || 0 : inp.climb || 0) : inp.throttle || 0;
    if (I && I.usedTouch) return;      // (on glass: a swipe or a tap turns the page, CLOSE puts it back; the stick's thumb is no telling which)
    const lean = x > 0.55 ? 1 : x < -0.55 ? -1 : 0;
    if (lean && lean !== this.lean && this.state === 'reading') this.turn(lean, k);
    this.lean = lean;
    // driving off: the throttle held, more than any steering, a moment
    if (Math.abs(y) > 0.6 && Math.abs(y) > Math.abs(x) && grace) { this.leave += dt; if (this.leave > 0.22) this.close(k); } else this.leave = 0;
  },
  // On glass and with a mouse: a swipe, or a tap or click on either half of the screen.
  _touch(on, k) {
    const cv = document.getElementById('view'); if (!cv) return;
    if (on && !this._ts) {
      let s = null;
      this._ts = e => { const t = e.changedTouches[0]; if (t && e.touches.length === 1) s = { x: t.clientX, y: t.clientY, t: performance.now() }; };
      this._te = e => { const t = e.changedTouches[0]; if (!s || !t) return; this._gesture(t.clientX - s.x, t.clientY - s.y, performance.now() - s.t, s.x, k); s = null; };
      this._md = e => { if (e.pointerType === 'mouse' && e.button === 0) this._m0 = { x: e.clientX, y: e.clientY, t: performance.now() }; };
      this._mu = e => { const s0 = this._m0; this._m0 = null; if (e.pointerType === 'mouse' && s0) this._gesture(e.clientX - s0.x, e.clientY - s0.y, performance.now() - s0.t, s0.x, k); };
      cv.addEventListener('touchstart', this._ts, { passive: true }); cv.addEventListener('touchend', this._te, { passive: true });
      cv.addEventListener('pointerdown', this._md, { passive: true }); cv.addEventListener('pointerup', this._mu, { passive: true });
    } else if (!on && this._ts) {
      cv.removeEventListener('touchstart', this._ts); cv.removeEventListener('touchend', this._te); cv.removeEventListener('pointerdown', this._md); cv.removeEventListener('pointerup', this._mu);
      this._ts = this._te = this._md = this._mu = null;
    }
  },
  _gesture(dx, dy, ms, x0, k) {
    if (this.state !== 'reading') return;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) this.turn(dx < 0 ? 1 : -1, k);
    else if (Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(dx) * 1.3) this.turn(dy < 0 ? 1 : -1, k);      // (a page read in views: pushed up, on down it)
    else if (Math.abs(dx) < 14 && Math.abs(dy) < 14 && ms < 400) this.turn(x0 > innerWidth / 2 ? 1 : -1, k);
  },
  // On, or back, a page: on from the last page of a file to the first of the next, and back. (Read in views, on a short
  // screen: on down the page first, then over to the next.)
  turn(dir, k) {
    if (this.state !== 'reading' && this.state !== 'opening') return false;
    const views = this._frame(k).views, v = Math.min(this.view || 0, views - 1);
    if (dir > 0 && v + 1 < views) { this.view = v + 1; this._swish(k); return true; }
    if (dir < 0 && v > 0) { this.view = v - 1; this._swish(k); return true; }
    const dr = DRAWERS[this.di]; let { f, n } = this.pg;
    if (dir > 0) { if (n + 1 < layout(dr.files[f]).length) n++; else if (f + 1 < dr.files.length) { f++; n = 0; } else { this._bump(k); return false; } }
    else { if (n > 0) n--; else if (f > 0) { f--; n = layout(dr.files[f]).length - 1; } else { this._bump(k); return false; } }
    this._show(f, n, dir, k); this.view = dir > 0 ? 0 : views - 1;
    return true;
  },
  _swish(k) { const s = k.synth; if (s) s.noise(0.1, { vol: 0.012, lp: 2600 }); },
  _show(f, n, dir, k) {
    if (this.turning) { const fl = this.turning; this.turning = null; if (fl.dir < 0) { this.page.material.map = this.pt[fl.slot]; this.cur = fl.slot; } }      // (one still turning lands at once)
    const spare = 1 - this.cur;
    this._paint(spare, f, n);
    if (dir > 0) {       // the old page lifts off and over to the left; the new one is under it
      this.flipFront.material.map = this.pt[this.cur]; this.page.material.map = this.pt[spare]; this.cur = spare;
      this.flip.rotation.y = 0; this.turning = { dir, t: 0 };
    } else {             // the one before comes back over from the left
      this.flipFront.material.map = this.pt[spare]; this.flip.rotation.y = -Math.PI; this.turning = { dir, t: 0, slot: spare };
    }
    this.flip.visible = true;
    this.pg = { f, n }; this._seen(k);
    const s = k.synth; if (s) { s.noise(0.16, { vol: 0.03, lp: 4200 }); s.noise(0.08, { vol: 0.02, lp: 2400, at: 0.2 }); }
  },
  _bump(k) { const s = k.synth; if (s) s.note(150, 0.08, { type: 'triangle', vol: 0.025 }); },
  _flat() { const dr = DRAWERS[this.di]; let n = 0; for (let i = 0; i < this.pg.f; i++) n += layout(dr.files[i]).length; return n + this.pg.n; },
  _goto(n, k) {
    if (this.state === 'idle' || this.state === 'closing') return false;
    const dr = DRAWERS[this.di];
    for (let f = 0; f < dr.files.length; f++) { const c = layout(dr.files[f]).length; if (n < c) { this._show(f, Math.max(0, n), n >= this._flat() ? 1 : -1, k); this.view = 0; return true; } n -= c; }
    return false;
  },
  // A file up on the board is a file read: ticked, kept, and into the notebook.
  _seen(k) {
    const f = DRAWERS[this.di].files[this.pg.f];
    if (!this.read.has(f.id)) {
      this.read.add(f.id); this._save(); this._label(this.di);
    }
    clue('dfile:' + f.id, 'dfile', f.title, fileText(f), this.m.room || 'B-office');
    this._index();
  },
  _save() { try { localStorage.setItem(KEY, JSON.stringify([...this.read])); } catch { /* a private window: it lasts the visit */ } },

  spots() { const m = this.m; return m ? [{ kind: 'thing', id: 'dirfiles', name: 'The Director’s files', x: m.x + m.fx * 0.8, y: m.y, z: m.z + m.fz * 0.8 }] : []; },
  // A new night, or the game gone to the title: shut at once.
  reset(k) {
    if (this.held) { k.hold(null); this.held = null; }
    if (this.eye && k.G.cineEye === this.eye) k.G.cineEye = null;
    this._touch(false, k);
    this.state = 'idle'; this.turning = null;
    if (this.built) { this.folder.visible = false; this.flip.visible = false; for (const d of this.drawers) { d.k = 0; d.g.position.copy(d.base); } }
  },
  fresh(k) {
    this.reset(k);
    this.read = new Set(); this.at = [null, null, null];
    try { localStorage.removeItem(KEY); } catch { /* fine */ }
    if (this.built) DRAWERS.forEach((_, i) => this._label(i));
  },
});
