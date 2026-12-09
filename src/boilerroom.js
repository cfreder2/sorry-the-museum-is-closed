// The boiler room, working: what each boiler the fit-out stood there (src/furnish.js, its 'boiler' mark) does at night.
//
//   * The firebox: a little window low in the burner's housing, orange, flickering, and its glow on the floor in front.
//   * The pressure gauge on the boiler's end: its needle creeps up over a minute or two towards the red, trembles there,
//     and the boiler starts to rumble. The pipes knock now and then, whatever the pressure.
//   * The pressure valve: a red handwheel low on the end. Pull up to it and TURN it (the look button): the wheel spins,
//     the safety valve on top lets go with a whistle and a blast of steam that rolls across the ceiling, and the needle
//     drops back. Then it starts to build again. The first time is a secret ('Letting off steam').
//
// Nothing here is a light: the glows are additive, the gauge's face is drawn as it is. No work of art hangs in a boiler
// room, so nothing here can come between a camera and one. Nothing is done per frame unless the toy is in the room.

import * as THREE from 'three';
import { feature } from './features.js';
import * as TX from './textures.js';

const RISE = 95;            // seconds for the needle to climb from where the valve leaves it to the red
const LOW = 0.32, RED = 0.88;

function gaugeFace() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = '#f2ecdc'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill();
  // the scale: 270 degrees, the last fifth red
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
  c.lineWidth = 9; c.strokeStyle = '#c0261c'; c.beginPath(); c.arc(64, 64, 48, a0 + (a1 - a0) * RED, a1); c.stroke();
  c.strokeStyle = '#1e2226'; c.lineWidth = 2;
  for (let i = 0; i <= 10; i++) { const a = a0 + (a1 - a0) * i / 10, r0 = i % 5 ? 46 : 40; c.beginPath(); c.moveTo(64 + Math.cos(a) * r0, 64 + Math.sin(a) * r0); c.lineTo(64 + Math.cos(a) * 53, 64 + Math.sin(a) * 53); c.stroke(); }
  c.fillStyle = '#1e2226'; c.font = 'bold 13px Helvetica, Arial, sans-serif'; c.textAlign = 'center'; c.fillText('PSI', 64, 92);
  c.lineWidth = 6; c.strokeStyle = '#7a6a3a'; c.beginPath(); c.arc(64, 64, 61, 0, 7); c.stroke();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

feature({
  id: 'boilerroom',
  secrets: [['boilersteam', 'Letting off steam']],

  init(k) {
    this.k = k; this.t = 0;
    const P = k.plan, marks = (P.marks || []).filter(m => m.kind === 'boiler');
    this.rooms = new Set(marks.map(m => m.room));
    if (!marks.length) return;
    const g = this.group = new THREE.Group(); g.name = 'boilers at work'; g.userData.always = true; k.group.add(g);      // (drawn whenever it is shown: it is shown only with the toy in a boiler room, active() below)
    const radial = TX.radial(0, 1.2), face = gaugeFace();
    const add = (col, o = {}) => new THREE.MeshBasicMaterial({ map: radial, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, ...o });
    this.fireMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 0.9, 0.25), toneMapped: false });
    this.floorMat = add(new THREE.Color(0.55, 0.22, 0.05), { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    this.steamMat = new THREE.SpriteMaterial({ map: radial, color: new THREE.Color(0.78, 0.8, 0.84), transparent: true, depthWrite: false, opacity: 0.0 });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0xc0261c, roughness: 0.45, metalness: 0.4, emissive: 0x5a0c08, emissiveIntensity: 0.6 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x6c7076, roughness: 0.4, metalness: 0.6, emissive: 0x1a1c20, emissiveIntensity: 0.6 });
    const faceMat = new THREE.MeshBasicMaterial({ map: face, color: new THREE.Color(0.85, 0.83, 0.78) });
    const needleMat = new THREE.MeshBasicMaterial({ color: 0x15171a });
    this.boilers = marks.map(m => {
      // its own frame: u across its end, d out of the wall (its end faces +d), y up from the floor
      const W = (u, d, y) => new THREE.Vector3(m.x + u * m.fz + d * m.fx, m.y + y, m.z - u * m.fx + d * m.fz), yaw = Math.atan2(m.fx, m.fz);
      const b = { m, room: m.room, P: 0.62 + Math.random() * 0.15, vent: 0, spin: 0, knockT: 4 + Math.random() * 8, rumbleT: 3 };
      // the firebox's window, low on the burner, and its glow on the floor in front
      const fire = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.12), this.fireMat); fire.position.copy(W(0, 2.986, 0.72)); fire.rotation.y = yaw; g.add(fire);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.02), steelMat); frame.position.copy(W(0, 2.975, 0.72)); frame.rotation.y = yaw; g.add(frame);
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.4).rotateX(-Math.PI / 2), this.floorMat.clone()); pool.position.copy(W(0, 3.6, 0.015)); pool.rotation.y = yaw; pool.renderOrder = 4; g.add(pool); b.pool = pool;
      // the pressure gauge, on the boiler's end
      const gauge = new THREE.Group(); gauge.position.copy(W(-0.45, 2.705, 1.5)); gauge.rotation.y = yaw; g.add(gauge);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.13, 28), faceMat); gauge.add(disc);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.012, 6, 28), steelMat); gauge.add(rim);
      const needle = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.1, 0.004).translate(0, 0.045, 0.006), needleMat); gauge.add(needle); b.needle = needle;
      // the valve: a red handwheel on a stem, low on the end
      const valve = new THREE.Group(); valve.position.copy(W(-0.55, 2.85, 0.85)); valve.rotation.y = yaw; g.add(valve);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 8).rotateX(Math.PI / 2).translate(0, 0, -0.09), steelMat); valve.add(stem);
      const wheel = new THREE.Group(); valve.add(wheel); b.wheel = wheel;
      wheel.add(new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.017, 8, 24), wheelMat));
      for (let i = 0; i < 3; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.016, 0.016), wheelMat); s.rotation.z = i * Math.PI / 3; wheel.add(s); }
      wheel.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.04, 10).rotateX(Math.PI / 2), wheelMat));
      // steam: from the safety valve on top, up to the ceiling and out across it
      const R = P.byId[m.room], ceil = R ? (R.ceil != null ? R.ceil : R.h) - 0.25 : 3.5;
      b.top = W(0.3, 1.4, 2.0); b.ceil = m.y + ceil; b.out = new THREE.Vector3(m.fx, 0, m.fz);
      b.puffs = Array.from({ length: 26 }, () => { const s = new THREE.Sprite(this.steamMat.clone()); s.visible = false; g.add(s); return { s, t: -1, dx: 0, dz: 0 }; });
      b.spot = W(-0.55, 3.75, 0); b.at = W(-0.55, 2.85, 0);
      return b;
    });
    if (k.G.warm) { const p = k.G.warm(g); if (p && p.catch) p.catch(() => {}); }
    g.visible = false;
  },
  active(k) { const on = !!this.group && !!k.room && this.rooms.has(k.room.id); if (this.group && this.group.visible !== on) this.group.visible = on; return on; },
  update(dt, k) {
    const calm = !!(k.G.set && k.G.set.reduce); this.t += dt;
    const flick = calm ? 1 : 0.78 + 0.22 * Math.sin(this.t * 13) * Math.sin(this.t * 7.3 + 1.1) + 0.1 * Math.sin(this.t * 31);
    this.fireMat.color.setRGB(2.2 * flick, 0.9 * flick, 0.25 * flick);
    let warned = false;
    for (const b of this.boilers) {
      if (b.room !== k.room.id) continue;
      // the pressure: up by itself, down when the valve is opened
      if (b.vent > 0) { b.vent -= dt; b.P += (LOW - b.P) * Math.min(1, dt * 2.2); }
      else b.P = Math.min(0.985, b.P + dt * (RED + 0.08 - LOW) / RISE);
      const hot = b.P > RED, tremble = hot && !calm ? Math.sin(this.t * 40) * 0.035 + Math.sin(this.t * 23) * 0.02 : 0;
      b.needle.rotation.z = -(-Math.PI * 0.75 + Math.PI * 1.5 * b.P) + tremble;      // (the face is drawn clockwise from bottom left; the needle turns the other way about z)
      b.pool.material.opacity = (0.55 + 0.45 * flick) * (0.7 + 0.5 * b.P);
      // the wheel, still spinning down after a turn
      if (b.spin > 0) { b.wheel.rotation.z -= b.spin * dt; b.spin = Math.max(0, b.spin - dt * 9); }
      // the pipes knock; near the red the boiler rumbles
      if ((b.knockT -= dt) <= 0) { b.knockT = 5 + Math.random() * 10; this._knock(k, 1 + Math.floor(Math.random() * 3)); }
      if (hot && (b.rumbleT -= dt) <= 0) { b.rumbleT = 3.5 + Math.random() * 2; k.synth.note(46, 1.6, { type: 'sine', vol: 0.05, attack: 0.3 }); k.synth.note(92, 1.2, { type: 'triangle', vol: 0.015, attack: 0.3 }); }
      if (hot) warned = true;
      // steam
      for (const p of b.puffs) {
        if (p.t < 0) continue;
        if (p.wait > 0) { p.wait -= dt; continue; }
        p.t += dt; const u = p.t / 2.6;
        if (u >= 1) { p.t = -1; p.s.visible = false; continue; }
        const sc = 0.35 + u * 2.4, up = Math.min(1, u * 3), y = Math.min(b.top.y + (b.ceil - b.top.y) * up, b.ceil - sc * 0.42), spread = Math.max(0, u * 3 - 0.8) * 2.4;      // (kept under the ceiling by its own size: a puff through it showed its square edge)
        p.s.position.set(b.top.x + p.dx * (0.2 + spread) + b.out.x * spread * 0.8, y - Math.max(0, u - 0.5) * 0.4, b.top.z + p.dz * (0.2 + spread) + b.out.z * spread * 0.8);
        p.s.scale.set(sc, sc, 1); p.s.material.opacity = 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.1)) ** 1.2;
      }
    }
    // (no "The needle is in the red.": it is seen, and the card says it. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
  },
  near(v, k) {
    if (!this.group || !k.room || !this.rooms.has(k.room.id)) return null;
    for (const b of this.boilers) {
      if (b.room !== k.room.id) continue;
      const dx = v.pos.x - b.spot.x, dz = v.pos.z - b.spot.z;
      if (dx * dx + dz * dz > 1.25 * 1.25 || Math.abs(v.pos.y - b.m.y) > 1.2 || Math.hypot(v.vel.x, v.vel.z) > 3) continue;
      return { verb: 'TURN', hint: 'The pressure valve. E to turn it.', card: ['The boiler', b.P > RED ? 'The needle is in the red.' : 'A red handwheel: the pressure valve.', 'turn it'], act: () => this._turn(b) };
    }
    return null;
  },
  _turn(b) {
    const k = this.k; if (b.vent > 0) return;
    b.spin = 14; b.vent = 1.6;
    const strong = b.P > 0.6;
    k.synth.noise(0.12, { vol: 0.05, lp: 1200 }); k.synth.note(120, 0.15, { type: 'square', vol: 0.03 });      // the wheel goes, metal on metal
    if (strong) {
      // the whistle, and the hiss
      k.synth.note(1568, 1.3, { type: 'sine', vol: 0.05, at: 0.25, attack: 0.05 }); k.synth.note(2093, 1.1, { type: 'sine', vol: 0.035, at: 0.3, attack: 0.05 });
      k.synth.noise(2.4, { vol: 0.07, lp: 6500, at: 0.2 });
      b.puffs.forEach((p, i) => { p.t = 0; p.wait = 0.1 + i * 0.045; const a = Math.random() * 6.28; p.dx = Math.cos(a) * 0.4; p.dz = Math.sin(a) * 0.4; p.s.visible = true; p.s.material.opacity = 0; p.s.position.copy(b.top); });
      k.find('boilersteam');      // (the secret's card only: no "Letting off steam." The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    } else k.say('Not much pressure yet.', 2);
    try { const G = k.G; if (G.tm && G.tm.event) G.tm.event('boiler', b.room, { P: Math.round(b.P * 100) }); } catch { /* fine */ }
  },
  _knock(k, n) { for (let i = 0; i < n; i++) k.synth.noise(0.06, { vol: 0.03, lp: 420, at: i * 0.17 }); },
  spots() { return (this.boilers || []).map(b => ({ kind: 'secret', id: 'boilersteam', name: 'The boiler’s pressure valve', x: b.spot.x, y: b.m.y, z: b.spot.z })); },
  reset() { for (const b of this.boilers || []) { b.P = 0.62; b.vent = 0; for (const p of b.puffs) { p.t = -1; p.s.visible = false; } } },
});
