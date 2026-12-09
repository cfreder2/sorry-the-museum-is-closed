// TOP SECRET. Shutters, stencilled TOP SECRET, on steel alcoves down where the Director keeps the visitors: on Sub-level 9
// and in the base under Butler Field. Pull up to one and press E (a pad's A, OPEN on glass) and it rolls up, and behind the
// glass is what the Director keeps to study them (the owner, 2026-12-05: "containment areas, guard robots, top-secret
// government machines, and other scary-looking equipment"): a cell sized for a visitor, robots on charge, a telepathy
// amplifier aimed at a chair and an easel, a scanner over a picture and the copy it is making, a wall of screens watching the
// museum's rooms, the pets' cages. Across the top of each, a plate in the Director's own words, a few of them.
//
// The alcove and everything in it is furniture (src/secretfit.js, 'xSecret': drawn and made solid with the rest of the
// fit-out; the recipes in secretfit.js and src/finalefit.js say where each kind stands). This file draws what moves or
// is written: the shutter, the glass, the plate, the lamp over the shutter (red, shut; green, open), the screens, the
// scanner's line of light. Each is a handful of small meshes, drawn only while the toy is near it (and only underground).
// No light is added: the lamp, the screens and the scan line are their own colour.
//
// And behind every one of them, mice: the Director's pets that did not get away. Open it and the glass lifts, and they run
// out to the toy, thank it and are gone (the owner, 2026-12-09; src/secretmice.js has all of it).
//
// What has been opened is kept between visits ('after-hours.topsecret'), and which of them the mice are out of ('freed:'
// and its id, in the same list); a new game shuts them all again, mice and all. Open every one and that is a secret
// ('eyesonly'). (Opened in a game from before there were mice in them, the mice are there behind the glass: pull up and
// press E again to let them out.)
//
// For tests: G.topsecret = { list: [{ id, kind, room, x, y, z, open, freed, mice }], open(i), free(i), mice: { freed, total } }.

import * as THREE from 'three';
import { feature } from './features.js';
import { clue } from './cluelog.js';      // the Field-trip notebook's clue log
import { SecretMice } from './secretmice.js';

const KEY = 'after-hours.topsecret';
const RISE = 2.2;                    // seconds the shutter takes to roll up
const SEE = 26;                      // drawn within this far (and on the same level)
const ease = t => t * t * (3 - 2 * t);
// What the Director has to say about each, on the plate across its top.
const SAYS = {
  cell: ['SUBJECT B.', 'KEEP FROM PAINTINGS.'],
  robots: ['NIGHT WATCH.', 'IF THEY GET OUT.'],
  amp: ['IT THINKS.', 'THE PICTURES MOVE.'],
  scanner: ['THEY DO NOT TAKE.', 'THEY COPY.'],
  monitors: ['20 ANOMALIES.', 'WHY TWENTY?'],
  cage: ['PETS: 31.', 'ESCAPED: 31.'],
};

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const STENCIL = '"Stencil", "Stencil Std", "Impact", "Arial Black", sans-serif';
// The shutter: olive slats, TOP SECRET sprayed across it in red, a hazard band and two handles at its foot.
function shutterTex() {
  return canvasTex(512, 576, (g, w, h) => {
    for (let y = 0, i = 0; y < h; y += 22, i++) {
      g.fillStyle = i % 2 ? '#5b624f' : '#535a48'; g.fillRect(0, y, w, 22);
      g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, y + 19, w, 3); g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(0, y, w, 2);
    }
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '30,28,20' : '120,110,80'},${0.05 + Math.random() * 0.1})`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 18, 1 + Math.random() * 2); }
    g.save(); g.translate(w / 2, h * 0.42); g.rotate(-0.06); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(178,28,24,.92)'; g.font = `900 92px ${STENCIL}`; g.fillText('TOP', 0, -52); g.fillText('SECRET', 0, 44);
    g.strokeStyle = 'rgba(178,28,24,.9)'; g.lineWidth = 9; g.strokeRect(-210, -118, 420, 222);
    g.restore();
    g.textAlign = 'center'; g.fillStyle = 'rgba(232,226,200,.85)'; g.font = `700 30px ${STENCIL}`; g.fillText('DO NOT OPEN', w / 2, h * 0.7);
    g.font = `700 20px ${STENCIL}`; g.fillStyle = 'rgba(232,226,200,.6)'; g.fillText('CLEARANCE 9  ·  BY ORDER OF THE DIRECTOR', w / 2, h * 0.76);
    for (let x = -h; x < w; x += 36) { g.fillStyle = '#d8a418'; g.beginPath(); g.moveTo(x, h); g.lineTo(x + 18, h); g.lineTo(x + 18 + 40, h - 40); g.lineTo(x + 40, h - 40); g.fill(); }
    g.fillStyle = '#19191b'; g.fillRect(0, h - 44, w, 4);
    for (const x of [w * 0.25, w * 0.75]) { g.fillStyle = '#2a2d30'; g.fillRect(x - 34, h - 70, 68, 14); g.fillStyle = '#8a9098'; g.fillRect(x - 30, h - 68, 60, 4); }
  });
}
// The plate: black, the Director's words in yellow stencil, signed. (drawPlate paints it on any 768 by 96 canvas: the
// notebook's scrapbook draws it too, src/scrapbook.js.)
const plateTex = lines => canvasTex(768, 96, (g, w, h) => drawPlate(g, w, h, lines));
export function drawPlate(g, w, h, lines) {
  g.fillStyle = '#121315'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d8a418'; g.lineWidth = 4; g.strokeRect(4, 4, w - 8, h - 8);
  g.fillStyle = '#e6c25a'; g.textBaseline = 'middle'; g.textAlign = 'left';
  let s = 46; const t = lines.join('  '); do { g.font = `800 ${s}px ${STENCIL}`; s -= 2; } while (g.measureText(t).width > w - 150 && s > 18);
  g.fillText(t, 22, h / 2 + 2);
  g.textAlign = 'right'; g.fillStyle = '#c93a2e'; g.font = 'italic 700 34px Georgia, serif'; g.fillText('— D.', w - 18, h / 2 + 2);
}
// The screens: a wall of nine security cameras on the museum's rooms. One has a picture in it glowing green, boxed in red.
function screensTex(names) {
  return canvasTex(1024, 656, (g, w, h) => {
    g.fillStyle = '#050607'; g.fillRect(0, 0, w, h);
    const cw = (w - 16) / 3, ch = (h - 16) / 3;
    for (let i = 0; i < 9; i++) {
      const x = 4 + (i % 3) * (cw + 4), y = 4 + Math.floor(i / 3) * (ch + 4);
      g.save(); g.beginPath(); g.rect(x, y, cw, ch); g.clip();
      g.fillStyle = '#0e1914'; g.fillRect(x, y, cw, ch);
      // a room: the back wall, the floor running out towards the camera, a picture or two on the wall
      const bx = x + cw * 0.22, by = y + ch * 0.2, bw = cw * 0.56, bh = ch * 0.45;
      g.fillStyle = '#1f2d26'; g.fillRect(bx, by, bw, bh);
      g.fillStyle = '#16221c'; g.beginPath(); g.moveTo(bx, by + bh); g.lineTo(bx + bw, by + bh); g.lineTo(x + cw, y + ch); g.lineTo(x, y + ch); g.fill();
      g.fillStyle = '#1a2620'; g.beginPath(); g.moveTo(x, y); g.lineTo(bx, by); g.lineTo(bx, by + bh); g.lineTo(x, y + ch); g.fill(); g.beginPath(); g.moveTo(x + cw, y); g.lineTo(bx + bw, by); g.lineTo(bx + bw, by + bh); g.lineTo(x + cw, y + ch); g.fill();
      const n = 1 + (i * 7) % 3;
      for (let j = 0; j < n; j++) {
        const pw = bw / (n + 1) * 0.8, px = bx + bw * (j + 1) / (n + 1) - pw / 2, py = by + bh * 0.28, ph = bh * 0.42;
        g.fillStyle = '#4d5a50'; g.fillRect(px - 3, py - 3, pw + 6, ph + 6); g.fillStyle = ['#3e5048', '#55503a', '#3a4658'][(i + j) % 3]; g.fillRect(px, py, pw, ph);
        if (i === 4 && j === 0) {           // this one is awake
          g.fillStyle = 'rgba(110,255,150,.85)'; g.fillRect(px, py, pw, ph); g.strokeStyle = '#ff3a2e'; g.lineWidth = 4; g.strokeRect(px - 14, py - 14, pw + 28, ph + 28);
          g.fillStyle = '#ff3a2e'; g.font = 'bold 18px monospace'; g.textAlign = 'center'; g.fillText('ANOMALY', px + pw / 2, py + ph + 36); g.textAlign = 'left';
        }
      }
      if (i === 1) { g.fillStyle = 'rgba(110,255,150,.9)'; g.beginPath(); g.ellipse(x + cw * 0.62, y + ch * 0.82, 7, 4, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(110,255,150,.3)'; g.beginPath(); g.ellipse(x + cw * 0.62, y + ch * 0.83, 22, 9, 0, 0, 7); g.fill(); }      // a glowing mouse
      if (i === 7) { g.fillStyle = '#c8322a'; g.fillRect(x + cw * 0.4, y + ch * 0.78, 22, 10); g.fillStyle = '#111'; g.fillRect(x + cw * 0.4 + 2, y + ch * 0.78 + 9, 5, 4); g.fillRect(x + cw * 0.4 + 15, y + ch * 0.78 + 9, 5, 4); }      // a toy car
      g.fillStyle = 'rgba(200,255,220,.8)'; g.font = 'bold 15px monospace'; g.fillText(`CAM ${String(i + 1).padStart(2, '0')}  ${String(names[i] || '').toUpperCase().slice(0, 24)}`, x + 8, y + 18);
      g.fillStyle = 'rgba(200,255,220,.55)'; g.fillText(`03:${String(11 + i * 3).padStart(2, '0')}:${String((i * 17) % 60).padStart(2, '0')}`, x + 8, y + ch - 10);
      g.fillStyle = 'rgba(0,0,0,.18)'; for (let yy = y; yy < y + ch; yy += 3) g.fillRect(x, yy, cw, 1);      // scan lines
      g.restore();
    }
  });
}
const sweepTex = () => canvasTex(64, 8, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.45, 'rgba(90,255,140,.35)'); gr.addColorStop(0.5, 'rgba(200,255,210,1)'); gr.addColorStop(0.55, 'rgba(90,255,140,.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const glassTex = () => canvasTex(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); for (const [a, b] of [[0.1, 0.16], [0.24, 0.27], [0.62, 0.7]]) { g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(a * w, h); g.lineTo(b * w, h); g.lineTo(b * w + h * 0.5, 0); g.lineTo(a * w + h * 0.5, 0); g.fill(); } });

feature({
  id: 'topsecret',
  secrets: [['eyesonly', 'Eyes only']],

  init(k) {
    const G = k.G, marks = (k.plan.marks || []).filter(m => m.kind === 'topsecret' && SAYS[m.k]);
    let saved = []; try { saved = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch { saved = []; }
    this.list = []; this.t = 0;
    if (!marks.length) { G.topsecret = { list: [], open() {}, free() {}, mice: { freed: 0, total: 0 } }; return; }
    const mice = this.mice = new SecretMice(k); mice.list = this.list; mice.onFreed = r => { r.cam = Math.min(r.cam, 0.8); this._save(); };
    const sTex = shutterTex(), shutterMat = new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.7, metalness: 0.3, emissive: 0xffffff, emissiveMap: sTex, emissiveIntensity: 0.3 });      // (a little light of its own: the base's stores are lit by nothing much)
    const glassMat = new THREE.MeshBasicMaterial({ map: glassTex(), color: 0xcfeeff, transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending });
    const tint = new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.035, depthWrite: false });
    const lampGeo = new THREE.SphereGeometry(0.075, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), lampBase = new THREE.CylinderGeometry(0.09, 0.09, 0.03, 12);
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x25282c, roughness: 0.5, metalness: 0.5 });
    const names = (k.plan.rooms || []).filter(r => r.kind === 'gallery' && r.gallery && !r.secret).map(r => String(r.gallery).replace(/^Galleries? /, 'Gallery '));
    const pickNames = Array.from({ length: 9 }, (_, i) => names.length ? names[Math.floor((i * 0.37 + 0.11) * names.length) % names.length] : 'Gallery ' + (200 + i * 7));
    const byRoom = {};
    for (const m of marks) {
      const n = byRoom[m.room] = (byRoom[m.room] || 0) + 1, id = `${m.room}:${n}`, w = m.w || 1.8, y0 = m.y0 || 0.12, y1 = m.y1 || 2.05;
      const g = new THREE.Group(); g.position.set(m.x, m.y, m.z); g.rotation.y = Math.atan2(m.fx, m.fz); g.visible = false; k.group.add(g);
      // the shutter: a quad whose foot rises; its texture rises with it (as if rolled up into the header)
      const sg = new THREE.BufferGeometry();
      sg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3).setUsage(THREE.DynamicDrawUsage));
      sg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(8), 2).setUsage(THREE.DynamicDrawUsage));
      sg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]), 3));
      sg.setIndex([0, 1, 2, 0, 2, 3]);
      const shutter = new THREE.Mesh(sg, shutterMat); shutter.position.z = -0.02; shutter.frustumCulled = false; g.add(shutter);
      // the glass behind it, a breath of blue and a streak or two of reflection
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, y1 - y0), glassMat); glass.position.set(0, (y0 + y1) / 2, -0.05); glass.renderOrder = 5; g.add(glass);
      const tg = new THREE.Mesh(new THREE.PlaneGeometry(w, y1 - y0), tint); tg.position.copy(glass.position); tg.renderOrder = 4; g.add(tg);
      // the plate, across the top of the window, behind the glass
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.19), new THREE.MeshBasicMaterial({ map: plateTex(SAYS[m.k]) })); plate.position.set(0, y1 - 0.12, -0.08); g.add(plate);
      // the lamp over the shutter
      const lampMat = new THREE.MeshBasicMaterial({ color: 0xff3a2e }), lamp = new THREE.Mesh(lampGeo, lampMat); lamp.position.set(0, 2.3, 0.07); g.add(lamp);
      const lb = new THREE.Mesh(lampBase, darkMat); lb.position.set(0, 2.285, 0.07); g.add(lb);
      const r = { id, kind: m.k, room: m.room, x: m.x, y: m.y, z: m.z, fx: m.fx, fz: m.fz, w, y0, y1, g, shutter, lampMat, glass, tint: tg, open: saved.includes(id), freed: saved.includes('freed:' + id), k: 0, cam: 0 };
      r.k = r.open ? 1 : 0;
      if (m.k === 'monitors') { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 1.1), new THREE.MeshBasicMaterial({ map: screensTex(pickNames) })); s.position.set(0, 1.41, -(0.95 - 0.205)); g.add(s); }
      if (m.k === 'scanner') { const s = r.sweep = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.76), new THREE.MeshBasicMaterial({ map: sweepTex(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.set(0, 0.99, -(0.95 - 0.4)); s.renderOrder = 6; g.add(s); }
      // room to stand the camera back while it opens: how far the room goes out in front of it
      const R = k.plan.byId && k.plan.byId[m.room];
      if (R) { const tx = m.fx > 0.5 ? R.x1 - m.x : m.fx < -0.5 ? m.x - R.x0 : 1e9, tz = m.fz > 0.5 ? R.z1 - m.z : m.fz < -0.5 ? m.z - R.z0 : 1e9; r.space = Math.min(tx, tz); }
      this._shutter(r);
      g.updateMatrix(); mice.add(r, this.list.length + [...id].reduce((a, c) => a + c.charCodeAt(0), 0));      // (its mice, shut in behind the glass)
      this.list.push(r);
    }
    const me = this;
    G.topsecret = {
      get list() { return me.list.map(r => ({ id: r.id, kind: r.kind, room: r.room, x: r.x, y: r.y, z: r.z, fx: r.fx, fz: r.fz, open: r.open, freed: !!r.freed, mice: (r.mice || []).length, busy: !!r.res })); },
      open: i => { const r = me.list[i]; if (r) me._open(r, k); }, free: i => { const r = me.list[i]; if (r && mice.caged(r)) me._free(r, k); },
      get mice() { return { freed: mice.count(true), total: mice.count(false) }; },
    };
    // compile what is new here now, not on the frame it is first seen
    if (G.warm) { for (const r of this.list) r.g.visible = true; mice.warm(true); const hide = () => { for (const r of this.list) r.g.visible = false; mice.warm(false); }; const p = G.warm(k.group); if (p && p.then) p.then(hide, hide); else hide(); }
  },
  // the shutter's foot at r.k (0 shut, 1 rolled up), its texture going up with it
  _shutter(r) {
    const H = r.y1 - r.y0, b = r.y0 + H * ease(r.k), w = r.w / 2, P = r.shutter.geometry.attributes.position, U = r.shutter.geometry.attributes.uv, v = (r.y1 - b) / H;
    P.array.set([-w, b, 0, w, b, 0, w, r.y1, 0, -w, r.y1, 0]); P.needsUpdate = true;
    U.array.set([0, 0, 1, 0, 1, v, 0, v]); U.needsUpdate = true;
    r.shutter.visible = r.k < 0.999;
  },
  active(k) { return !!(this.list && this.list.length) && (k.pos.y < -6 || this.mice.shown); },      // (and a frame more, to put the mice away)
  update(dt, k) {
    this.t += dt;
    const p = k.pos, G = k.G, calm = !!(G.set && G.set.reduce);
    // the mice wait while something else has the toy: a scene, a look, a robot's grip, a ride
    const busy = G.state !== 'play' || !!G.held || !!G.cutscene || !!G.cineEye || !!G.study || !!G.ride;
    for (const r of this.list) {
      const near = Math.abs(p.y - r.y) < 3 && Math.hypot(p.x - r.x, p.z - r.z) < SEE;
      if (r.g.visible !== near) r.g.visible = near;
      if (!near) { if (r.res) this.mice.finish(r); continue; }      // (gone off while they were coming out: they got away, unseen)
      if (r.open && r.k < 1) {
        r.k = Math.min(1, r.k + dt / RISE); this._shutter(r);
        if (r.k >= 1) this._opened(r, k);
      }
      // the lamp: red and slow, shut; amber and quick, rolling up; a steady green once it is open
      const q = r.open && r.k >= 1 ? 0 : 0.5 + 0.5 * Math.sin(this.t * (r.open ? 14 : 3.2) * (calm ? 0.4 : 1));
      if (r.open && r.k >= 1) r.lampMat.color.setRGB(0.3, 1.1, 0.45); else if (r.open) r.lampMat.color.setRGB(1.4 * (0.4 + 0.6 * q), 0.8 * (0.4 + 0.6 * q), 0.1); else r.lampMat.color.setRGB(0.35 + 0.9 * q, 0.06, 0.04);
      if (r.sweep) { r.sweep.visible = r.k > 0.6; r.sweep.position.x = Math.sin(this.t * (calm ? 0.35 : 0.7)) * 0.72; }
      this.mice.tick(r, dt, k, busy);
      // (the camera stands back for the mice as well, while the toy stays where it was when it opened it)
      if (r.res && r.cam > 0 && r.camAt && Math.hypot(p.x - r.camAt.x, p.z - r.camAt.z) > 1.2) r.cam = 0;
      // while it rolls up, the camera stands back to see it all (where the room leaves space for that)
      if (r.cam > 0) {
        r.cam -= dt;
        const back = Math.min(3.4, (r.space || 0) - 0.6);
        if (back > 2.2 && r.res && r.res.t > 0.9) {
          // the mice out: lower, looking down at the floor between the toy and the alcove, where they are
          const ahead = Math.max(0.4, Math.min(2.6, (p.x - r.x) * r.fx + (p.z - r.z) * r.fz)), b2 = Math.min((r.space || 0) - 0.6, ahead + 1.7);
          if (b2 > 2.2) k.camClose = { at: { x: r.x + r.fx * b2, y: r.y + 1.2, z: r.z + r.fz * b2 }, look: { x: r.x + r.fx * ahead * 0.45, y: r.y + 0.2, z: r.z + r.fz * ahead * 0.45 } };
        } else if (back > 2.2) k.camClose = { at: { x: r.x + r.fx * back, y: r.y + 1.45, z: r.z + r.fz * back }, look: { x: r.x - r.fx * 0.4, y: r.y + 1.05, z: r.z - r.fz * 0.4 } };
      }
    }
    this.mice.draw(dt, k);
  },
  // The one the toy has pulled up in front of: shut (or open with its mice still shut in behind the glass), near, on its
  // level, the toy facing more or less at it.
  _facing(v) {
    if (!v) return null; const p = v.pos; let at = null, best = 2.6;
    for (const r of this.list || []) {
      if ((r.open && !this.mice.caged(r)) || Math.abs(p.y - r.y) > 1.3) continue;
      const dx = p.x - r.x, dz = p.z - r.z, ahead = dx * r.fx + dz * r.fz, side = Math.abs(dx * r.fz - dz * r.fx);
      if (ahead > 0.1 && ahead < best && side < 1.15) { at = r; best = ahead; }
    }
    return at;
  },
  near(v, k) {
    const r = this._facing(v); if (!r) return null;
    if (r.open) return { verb: 'OPEN', card: ['TOP SECRET', 'Mice behind the glass.', 'let them out'], act: () => this._free(r, k) };
    return { verb: 'OPEN', card: ['TOP SECRET', 'Eyes only', 'open it'], act: () => this._open(r, k) };
  },
  _open(r, k) {
    if (r.open) return;
    r.open = true; r.cam = RISE + 1.6; r.camAt = { x: k.pos.x, z: k.pos.z }; this._save();
    if (SAYS[r.kind]) clue('plate:' + r.kind, 'plate', 'TOP SECRET', SAYS[r.kind].join('\n') + '\n— D.', r.room || r);
    const s = k.synth;
    if (s) {
      s.note(880, 0.1, { type: 'square', vol: 0.025 }); s.note(660, 0.14, { type: 'square', vol: 0.025, at: 0.12 });       // the lock lets go
      s.noise(RISE, { vol: 0.045, lp: 700, at: 0.2 });                                                                         // the shutter, rattling up
      for (let i = 0; i < 12; i++) s.note(70 + (i % 3) * 8, 0.05, { type: 'square', vol: 0.02, at: 0.25 + i * RISE / 13 });
      s.note(52, RISE + 1.4, { type: 'sawtooth', vol: 0.018, at: 0.3, attack: 0.9 });                                         // and a hum, behind it
    }
    try { if (k.G.tm && k.G.tm.event) k.G.tm.event('topsecret', r.kind); } catch { /* fine */ }
  },
  _opened(r, k) {
    if (k.synth) { k.synth.note(60, 0.35, { type: 'square', vol: 0.04 }); k.synth.noise(0.12, { vol: 0.05, lp: 400 }); }
    // (no line saying the plate: it is on the plate. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    if (this.list.every(q => q.open) && k.find('eyesonly')) k.callout('EYES ONLY');
    this._free(r, k);
  },
  // The glass lifts and the mice come out: the camera stays stood back for them (as long as the toy stays put).
  _free(r, k) {
    if (r.freed || r.res || !r.mice || !r.mice.length) return;
    this.mice.free(r, k); r.cam = Math.max(r.cam, 8); r.camAt = r.camAt || { x: k.pos.x, z: k.pos.z };
  },
  _save() { try { localStorage.setItem(KEY, JSON.stringify([...this.list.filter(r => r.open).map(r => r.id), ...this.list.filter(r => r.freed).map(r => 'freed:' + r.id)])); } catch { /* fine */ } },
  spots() {
    const out = (this.list || []).map(r => ({ kind: 'thing', id: 'topsecret-' + r.id, name: `TOP SECRET (${r.kind})`, x: r.x + r.fx * 1.2, y: r.y, z: r.z + r.fz * 1.2 }));
    if (out.length) out.push({ kind: 'secret', id: 'eyesonly', name: 'Eyes only (open every TOP SECRET shutter)', x: out[0].x, y: out[0].y, z: out[0].z });
    return out;
  },
  reset() { for (const r of this.list || []) { r.cam = 0; if (r.res) this.mice.finish(r); } },      // (a new night, mid-way through: they got away)
  fresh() {
    try { localStorage.removeItem(KEY); } catch { /* fine */ }
    for (const r of this.list || []) { r.open = false; r.freed = false; r.k = 0; r.cam = 0; this._shutter(r); if (this.mice) this.mice.cage(r); }
  },
});
