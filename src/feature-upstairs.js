// Three set-pieces (features.js): the armour in Gallery 239 that wants a joust, the dragon that comes out of
// Saint George in Gallery 237, and the twelve clocks of Galleries 231-233 that want to strike midnight.
// Everything here is modelled for the game (clay, boxes and canvas); none of it copies a work in the collection.
import * as THREE from 'three';
import { feature } from './features.js';
import { Clay, cast } from './sculpt.js';

const TAU = Math.PI * 2;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, emissive: color, emissiveIntensity: 0.18, ...o });
function box(w, h, d, m, x, y, z, parent) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); parent.add(b); return b; }
function cyl(rt, rb, h, m, x, y, z, parent, seg = 14) { const c = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); c.position.set(x, y, z); parent.add(c); return c; }
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private window */ } },
};
// Is a spot on the floor clear: no furniture, ramp or doorway within `rad`?
function clear(P, room, x, z, rad, door = 1.6) {
  const y = room.y;
  if (x < room.x0 + 0.1 || x > room.x1 - 0.1 || z < room.z0 + 0.1 || z > room.z1 - 0.1) return false;
  for (const o of P.obstacles) if (o.y0 < y + 1.2 && o.y1 > y + 0.02 && x > o.x0 - rad && x < o.x1 + rad && z > o.z0 - rad && z < o.z1 + rad) return false;
  for (const s of P.surfaces) { const hi = Math.max(s.h0 ?? s.h ?? 0, s.h1 ?? s.h ?? 0); if (hi > y - 0.05 && hi < y + 3 && x > s.x0 - rad && x < s.x1 + rad && z > s.z0 - rad && z < s.z1 + rad) return false; }
  for (const d of P.doorsOf(room.id)) { const cx = Math.max(d.x0, Math.min(d.x1, x)), cz = Math.max(d.z0, Math.min(d.z1, z)); if (Math.hypot(x - cx, z - cz) < door) return false; }
  return true;
}
// Is a stretch of wall free of hung works? (A painting from the stores on a stretch of its own is hung round what is here, after
// it: plan.js, fromStore and KEEP.)
function bareWall(museum, room, x, z, nx, nz, half = 0.5) {
  for (const a of museum.arts) {
    if (a.room !== room.id || (a.store && !a.took)) continue;
    if (Math.abs((a.x - x) * nx + (a.z - z) * nz) > 0.6) continue;
    const lat = Math.abs((a.x - x) * nz - (a.z - z) * nx);
    if (lat < (a.w || 1) / 2 + half) return false;
  }
  return true;
}

// ================================================================ the armour and the joust (Gallery 239)
function armourBody() {
  const c = new Clay([-0.42, -0.02, -0.26], [0.42, 1.44, 0.3], 0.02);
  for (const s of [-1, 1]) {
    c.limb([s * 0.1, 0.92, 0], [s * 0.11, 0.52, 0.02], 0.075, 0.058);
    c.blob([s * 0.11, 0.5, 0.045], 0.062, { k: 0.02 });
    c.limb([s * 0.11, 0.5, 0.02], [s * 0.11, 0.1, 0], 0.057, 0.045);
    c.blob([s * 0.11, 0.04, 0.05], [0.055, 0.04, 0.12], { k: 0.03 });
  }
  c.blob([0, 0.96, 0], [0.17, 0.09, 0.12]);
  for (let i = 0; i < 3; i++) c.blob([0, 0.9 - i * 0.055, 0.01], [0.19 + i * 0.012, 0.03, 0.13 + i * 0.008], { k: 0.012 });
  c.blob([0, 1.17, 0.0], [0.19, 0.2, 0.13]);
  c.blob([0, 1.2, 0.05], [0.14, 0.15, 0.09]);
  c.limb([0, 1.3, 0.12], [0, 1.05, 0.13], 0.012, 0.012, { k: 0.01 });
  c.blob([0, 1.37, 0], [0.075, 0.05, 0.07]);
  for (const s of [-1, 1]) {
    c.blob([s * 0.2, 1.32, 0], [0.1, 0.07, 0.1], { k: 0.03 });
    c.limb([s * 0.23, 1.28, 0], [s * 0.26, 1.04, 0.03], 0.05, 0.045);
    c.blob([s * 0.26, 1.03, 0.03], 0.055, { k: 0.02 });
    c.limb([s * 0.26, 1.03, 0.03], [s * 0.23, 0.86, 0.16], 0.045, 0.04);
    c.blob([s * 0.22, 0.85, 0.18], [0.045, 0.05, 0.055], { k: 0.02 });
  }
  return c.mesh({ hi: 0xdfe5ec, lo: 0x262a31, snow: 0, reach: 0.1 });
}
function armourHelm() {
  const c = new Clay([-0.14, -0.06, -0.16], [0.14, 0.3, 0.18], 0.012);
  c.blob([0, 0.12, 0], [0.1, 0.13, 0.115]);
  c.blob([0, 0.08, 0.075], [0.085, 0.07, 0.07], { k: 0.03 });
  c.limb([0, 0.25, -0.1], [0, 0.255, 0.08], 0.014, 0.014, { k: 0.02 });
  c.blob([0, 0.14, 0.135], [0.075, 0.01, 0.06], { cut: true, k: 0.005 });
  for (let i = 0; i < 4; i++) c.blob([0.02 * (i - 1.5), 0.06, 0.14], [0.004, 0.02, 0.05], { cut: true, k: 0.003 });
  return c.mesh({ hi: 0xe8edf2, lo: 0x22262c, snow: 0, reach: 0.06 });
}
function horseHead() {
  const c = new Clay([-0.1, -0.12, -0.12], [0.1, 0.24, 0.3], 0.012);
  c.limb([0, 0, -0.06], [0, 0.12, 0.08], 0.05, 0.06);
  c.blob([0, 0.12, 0.12], [0.055, 0.06, 0.1]);
  c.blob([0, 0.08, 0.24], [0.045, 0.045, 0.05]);
  for (const s of [-1, 1]) c.limb([s * 0.03, 0.17, 0.06], [s * 0.035, 0.23, 0.04], 0.015, 0.006, { k: 0.01 });
  for (let i = 0; i < 5; i++) c.blob([0, 0.17 - i * 0.04, 0.02 - i * 0.03], [0.018, 0.035, 0.03], { k: 0.02 });
  return c.mesh({ hi: 0xf1e6cf, lo: 0x5b4226, snow: 0, reach: 0.06 });
}
function lanceMesh(len, steel, wood) {
  const g = new THREE.Group();
  const shaft = cyl(0.012, 0.026, len, wood, 0, 0, 0, g); shaft.rotation.x = Math.PI / 2; shaft.position.z = len * 0.5;
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.016, 0.07, 10), steel); tip.rotation.x = Math.PI / 2; tip.position.z = len + 0.03; g.add(tip);
  const guard = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.1, 14, 1, true), steel); guard.rotation.x = -Math.PI / 2; guard.position.z = len * 0.18; g.add(guard);
  return g;
}

feature({
  id: 'joust239',
  secrets: [['joust', 'The joust']],
  init(k) {
    const r = k.plan.byId.G239; if (!r) { this.off = true; return; }
    const y = r.y; this.r = r; this.y = y;
    // The lists run up the east side, clear of the bench and the lift: you ride down between the lift and the tilt.
    this.tx = r.x0 + 11.5; this.laneKnight = r.x0 + 12.3;
    this.north = r.z0 + 1.8; this.stand = { x: this.laneKnight, y, z: r.z1 - 2.5 }; this.start = { x: this.laneKnight, y, z: r.z1 - 3.3 };
    const steel = cast({ metalness: 0.7, roughness: 0.35, emissiveIntensity: 0.5 }), wood = std(0x6b4a2c), dark = std(0x2b1d12), red = std(0xa3192a), brass = std(0xc9a24a, { metalness: 0.6, roughness: 0.4 });
    this.mats = { steel, wood, red, brass };
    // The stand: a low plinth with a post up the back.
    const st = new THREE.Group(); st.position.set(this.stand.x, y, this.stand.z); k.group.add(st);
    box(0.74, 0.08, 0.54, dark, 0, 0.04, 0, st); box(0.05, 1.4, 0.05, dark, 0, 0.75, 0.22, st);
    k.plan.obstacles.push({ x0: this.stand.x - 0.37, x1: this.stand.x + 0.37, z0: this.stand.z - 0.27, z1: this.stand.z + 0.27, y0: y, y1: y + 1.6 });
    // The knight: yaw > tilt (to fall and bow) > armour, helmet, horse and lance.
    const kn = new THREE.Group(), tilt = new THREE.Group(); kn.add(tilt); k.group.add(kn);
    tilt.add(new THREE.Mesh(armourBody(), steel));
    const helm = new THREE.Group(); helm.position.y = 1.38; tilt.add(helm); helm.add(new THREE.Mesh(armourHelm(), steel));
    const plume = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), red); plume.scale.set(0.7, 1.4, 1.6); plume.position.set(0, 0.3, -0.06); helm.add(plume);
    const horse = new THREE.Group(); tilt.add(horse); horse.visible = false;
    const hh = new THREE.Mesh(horseHead(), cast({ metalness: 0.05, roughness: 0.8, emissiveIntensity: 0.55 })); hh.position.set(0, 0.92, 0.42); horse.add(hh);
    const stick = cyl(0.016, 0.016, 1.25, wood, 0, 0.5, 0.0, horse); stick.rotation.x = -0.72;
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 6, 16), dark); wheel.rotation.y = Math.PI / 2; wheel.position.set(0, 0.07, -0.42); horse.add(wheel);
    const rein = box(0.006, 0.006, 0.45, red, 0, 0.9, 0.3, horse); rein.rotation.x = 0.4;
    const lance = lanceMesh(2.8, steel, wood); lance.position.set(-0.22, 0.86, 0.15); lance.rotation.y = 0.62; tilt.add(lance); lance.visible = false;
    Object.assign(this, { kn, tilt, helm, horse, lance });
    // The tilt: a low painted barrier down the middle of the room, there only while a joust is on.
    const z0 = r.z0 + 1.6, z1 = r.z1 - 3.6;
    this.barrier = new THREE.Group(); k.group.add(this.barrier); this.barrier.visible = false;
    for (let z = z0, i = 0; z < z1; z += 0.8, i++) box(0.06, 0.5, Math.min(0.8, z1 - z), i % 2 ? red : std(0xeadfc8), this.tx, y + 0.25, z + Math.min(0.8, z1 - z) / 2, this.barrier);
    box(0.08, 0.04, z1 - z0, dark, this.tx, y + 0.52, (z0 + z1) / 2, this.barrier);
    this.gate = { off: true };
    k.plan.obstacles.push({ x0: this.tx - 0.05, x1: this.tx + 0.05, z0, z1, y0: y, y1: y + 0.55, gate: this.gate });
    // The lance, put away in the service corridor nearest the gallery.
    const B = k.plan.byId['B2-125'] || r;
    this.lanceAt = { x: B.x0 + 0.45, y: B.y, z: Math.min(B.z1 - 2, B.z0 + 9) };
    for (const dz of [0, 3, 6, -3, 9, 12]) if (clear(k.plan, B, B.x0 + 0.45, B.z0 + 9 + dz, 0.3, 1.2)) { this.lanceAt.z = B.z0 + 9 + dz; break; }
    this.rack = { x: this.stand.x + 0.6, y, z: this.stand.z + 0.1 };
    this.toy = lanceMesh(0.62, steel, wood); this.toy.scale.setScalar(1);
    k.group.add(this.toy); this.home(k);
    this.layLance(k);
  },
  home(k) {
    this.phase = 'idle'; this.t = 0;
    this.kn.position.set(this.stand.x, this.y + 0.08, this.stand.z); this.kn.rotation.y = Math.PI; this.tilt.rotation.x = 0;
    this.horse.visible = false; this.lance.visible = false; this.barrier.visible = false; this.gate.off = true;
  },
  layLance(k, at = this.lanceAt, up = false) {
    k.group.add(this.toy); this.toy.position.set(at.x, at.y + (up ? 0.03 : 0.03), at.z); this.toy.rotation.set(up ? -1.25 : 0, up ? 0 : 0.04, 0); this.lying = at;
  },
  active(k) { return !this.off && (this.phase !== 'idle' || k.inRoom(['G239', 'B2-125'], 3)); },
  update(dt, k) {
    const v = k.v, p = k.pos;
    // The lance: drive into it to pick it up.
    if (this.lying && !k.carry.has('lance')) {
      const L = this.lying, d = this.lying === this.lanceAt ? Math.max(Math.abs(p.x - L.x) - 0.08, 0) ** 2 + Math.max(Math.abs(p.z - (L.z + 0.31)) - 0.31, 0) ** 2 : (p.x - L.x) ** 2 + (p.z - L.z) ** 2;
      if (Math.abs(p.y - L.y) < 1 && d < 0.3 * 0.3) {
        if (k.carry.list.length >= k.carry.max) k.once('lance-full', 'Hands full.', 2);
        else {
          // (DROP in the inventory, src/inventory.js: it lies where the toy was, in these rooms; anywhere else, back where it was found)
          const put = at => { const here = k.inRoom(['G239', 'B2-125']); this.layLance(k, here ? at : this.lanceAt); return here ? '' : 'The lance is back where you found it.'; };
          if (k.carry.take({ id: 'lance', mesh: this.toy, name: 'A tilting lance', put })) { this.toy.rotation.set(0, 0, 0); this.lying = null; }      // (no line on picking it up: the toy is seen carrying it. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
        }
      }
    }
    if (!k.inRoom('G239', 1) && this.phase === 'idle') return;
    const kn = this.kn, ease = (a, b, s) => a + (b - a) * Math.min(1, dt * s);
    this.t += dt;
    if (this.phase === 'idle') {
      // The helmet turns to follow the toy round the room.
      const want = Math.max(-1.1, Math.min(1.1, wrap(Math.atan2(p.x - kn.position.x, p.z - kn.position.z) - kn.rotation.y)));
      this.helm.rotation.y = ease(this.helm.rotation.y, want, 3);
      // (no line on coming near: the helmet turning is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
      return;
    }
    this.helm.rotation.y = ease(this.helm.rotation.y, 0, 4);
    const glide = (to, sp) => { const dx = to.x - kn.position.x, dz = to.z - kn.position.z, d = Math.hypot(dx, dz); if (d < 0.05) return true; const s = Math.min(d, sp * dt); kn.position.x += dx / d * s; kn.position.z += dz / d * s; kn.position.y = this.y + Math.abs(Math.sin(this.t * 9)) * 0.03; return false; };
    if (this.phase === 'mount') { if (glide(this.start, 1.6)) { this.phase = 'wait'; this.t = 0; kn.rotation.y = Math.PI; } }
    else if (this.phase === 'wait') {
      if (this.inLane(p) && p.z < this.north + 2.5) { this.phase = 'count'; this.t = 0; k.callout('LANCE LEVEL'); }
      else if (this.t > 40) { this.phase = 'return'; }      // (no line: he is seen going back. The owner, 2026-12-09: alerts purged)
    } else if (this.phase === 'count') {
      if (this.t > 1.2) { this.phase = 'charge'; this.t = 0; this.sp = 1; k.callout('CHARGE'); [392, 523, 659, 784].forEach((f, i) => k.synth.note(f, i === 3 ? 0.7 : 0.18, { type: 'sawtooth', vol: 0.035, at: i * 0.16 })); }
    } else if (this.phase === 'charge') {
      this.sp = Math.min(5, this.sp + dt * 4);
      kn.position.z -= this.sp * dt;
      kn.position.y = this.y + Math.abs(Math.sin(this.t * 11)) * 0.06;
      this.tilt.rotation.x = Math.sin(this.t * 11) * 0.04;
      if (kn.position.z <= p.z && this.inLane(p) && Math.abs(p.y - this.y) < 1) {
        const hit = v.vel.z >= 3 && !v.air && k.carry.has('lance');
        if (hit) {
          this.phase = 'down'; this.t = 0;
          k.synth.noise(0.35, { vol: 0.12, lp: 5000 }); k.synth.note(1240, 0.6, { type: 'square', vol: 0.04 }); k.synth.note(620, 0.9, { vol: 0.05 });
          if (k.find('joust')) k.chips(60);
          k.callout('A HIT!');      // (the callout only: the knight is seen going down. The owner, 2026-12-09: alerts purged)
          k.carry.drop('lance'); this.layLance(k, this.rack, true);
        } else {
          this.phase = 'miss'; this.t = 0;
          k.say(!k.carry.has('lance') ? 'No lance, no joust.' : v.vel.z < 3 ? 'Too slow.' : 'You were in the air.', 3.5);
        }
      } else if (kn.position.z < this.north) { this.phase = 'miss'; this.t = 0; }      // (no line: he is seen going past. The owner, 2026-12-09: alerts purged)
    } else if (this.phase === 'down') {
      this.tilt.rotation.x = ease(this.tilt.rotation.x, -1.45, 6); kn.position.y = ease(kn.position.y, this.y, 6);
      if (this.t > 3.2) { this.tilt.rotation.x = 0; this.phase = 'return'; }
    } else if (this.phase === 'miss') {
      kn.position.y = ease(kn.position.y, this.y, 6);
      kn.rotation.y = ease(kn.rotation.y, 0, 3);
      this.tilt.rotation.x = this.t > 0.8 && this.t < 2 ? ease(this.tilt.rotation.x, 0.5, 5) : ease(this.tilt.rotation.x, 0, 5);
      // (no "He bows.": the bow is seen. The owner, 2026-12-09: alerts purged)
      if (this.t > 2.4) this.phase = 'return';
    } else if (this.phase === 'return') {
      this.barrier.visible = false; this.gate.off = true; this.horse.visible = false; this.lance.visible = false; this.tilt.rotation.x = 0;
      kn.rotation.y = Math.atan2(this.stand.x - kn.position.x, this.stand.z - kn.position.z);
      if (glide(this.stand, 2)) this.home(k);
    }
  },
  inLane(p) { return p.x > this.tx - 1.6 && p.x < this.tx - 0.08 && p.z > this.r.z0 && p.z < this.r.z1; },
  near(v, k) {
    if (this.off || this.phase !== 'idle' || !k.carry.has('lance') || !k.close(this.stand, 2.2)) return null;
    return { verb: 'JOUST', hint: 'The knight wants his lance back. E to accept the challenge.', act: () => {
      this.phase = 'mount'; this.t = 0; this.horse.visible = true; this.lance.visible = true; this.barrier.visible = true; this.gate.off = false;
      this.kn.rotation.y = Math.atan2(this.start.x - this.kn.position.x, this.start.z - this.kn.position.z);
      // (no "A joust!": the card said JOUST, and the knight mounting is seen. The owner, 2026-12-09: alerts purged)
    } };
  },
  spots() { return this.off ? [] : [{ kind: 'secret', id: 'joust', name: 'The joust', x: this.stand.x, y: this.y, z: this.stand.z }, { kind: 'secret', id: 'joust', name: 'The lance', x: this.lanceAt.x, y: this.lanceAt.y, z: this.lanceAt.z }]; },
  reset(k) { if (this.off) return; this.home(k); this.layLance(k); },
});

// ================================================================ the dragon's shadow (Gallery 237)
function shadowTex(draw) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = 'rgba(0,0,0,0.85)'; g.shadowColor = 'rgba(0,0,0,0.9)'; g.shadowBlur = 10; draw(g);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const dragonBody = g => {             // seen from above, head towards the bottom of the canvas
  g.beginPath(); g.ellipse(128, 118, 22, 46, 0, 0, TAU); g.fill();
  g.beginPath(); g.moveTo(112, 150); g.quadraticCurveTo(120, 200, 128, 214); g.quadraticCurveTo(136, 200, 144, 150); g.fill();
  g.beginPath(); g.ellipse(128, 222, 13, 20, 0, 0, TAU); g.fill();
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128 + s * 6, 210); g.lineTo(128 + s * 22, 196); g.lineTo(128 + s * 10, 214); g.fill(); }
  g.lineWidth = 9; g.lineCap = 'round'; g.strokeStyle = g.fillStyle; g.beginPath(); g.moveTo(128, 80); g.bezierCurveTo(150, 40, 96, 30, 120, 4); g.stroke();
  for (const s of [-1, 1]) for (const z of [100, 145]) { g.beginPath(); g.moveTo(128 + s * 18, z); g.lineTo(128 + s * 40, z + 10); g.lineTo(128 + s * 36, z + 18); g.fill(); }
};
const dragonWings = g => {
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(128, 120); g.lineTo(128 + s * 120, 70); g.lineTo(128 + s * 112, 110); g.lineTo(128 + s * 92, 112); g.lineTo(128 + s * 86, 146); g.lineTo(128 + s * 62, 140); g.lineTo(128 + s * 50, 168); g.lineTo(128 + s * 18, 150); g.closePath(); g.fill();
  }
};

feature({
  id: 'dragon237',
  secrets: [['dragon', 'Lost the dragon']],
  init(k) {
    const art = k.museum.arts.find(a => a.room === 'G237' && /Saint George/i.test(a.work.t)) || k.museum.arts.find(a => /Saint George and the Dragon/i.test(a.work.t));
    if (!art) { this.off = true; return; }
    this.art = art; this.from = { x: art.x + (art.nx || 0) * 0.6, y: k.plan.byId[art.room].y, z: art.z + (art.nz || 0) * 0.6 };
    const m = o => new THREE.MeshBasicMaterial({ map: o, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, color: 0xffffff });
    this.g = new THREE.Group(); this.g.visible = false; k.group.add(this.g);
    const body = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.8), m(shadowTex(dragonBody))); body.rotation.x = -Math.PI / 2; body.position.y = 0.012;
    const wings = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), m(shadowTex(dragonWings))); wings.rotation.x = -Math.PI / 2; wings.position.y = 0.014;
    this.wingPivot = new THREE.Group(); this.wingPivot.add(wings); this.wingPivot.position.z = 0.1; this.g.add(body, this.wingPivot); this.mats = [body.material, wings.material];
    this.phase = 'idle';
  },
  onLook(art, k) {
    if (this.off || !art || art.work !== this.art.work || this.phase !== 'idle') return;
    this.phase = 'wake'; this.t = 0; this.trail = [{ ...this.from, room: art.room }]; this.s = 0; this.sp = 2; this.still = 0; this.opacity = 0;
    k.synth.note(55, 2.5, { type: 'sawtooth', vol: 0.03, attack: 0.8 });
  },
  active() { return !this.off && this.phase !== 'idle'; },
  update(dt, k) {
    const p = k.pos, v = k.v;
    this.t += dt;
    if (this.phase === 'wake') {             // waits until you step back from the painting
      if (k.G.study) { this.t = 0; return; }
      if (this.t > 0.5) { this.phase = 'rise'; this.t = 0; this.g.visible = true; this.yaw = Math.atan2(k.pos.x - this.from.x, k.pos.z - this.from.z); this.g.position.set(this.from.x - Math.sin(this.yaw) * 1.1, this.from.y, this.from.z - Math.cos(this.yaw) * 1.1); this.g.rotation.y = this.yaw; k.callout('RUN'); k.synth.noise(1.2, { vol: 0.07, lp: 500 }); }      // (RUN only: the dragon is seen coming out. The owner, 2026-12-09: alerts purged)
      return;
    }
    if (this.phase === 'rise') {             // a moment to spread its wings, and for you to get going
      this.opacity = Math.min(0.62, this.opacity + dt * 0.4); for (const mm of this.mats) mm.opacity = this.opacity;
      this.wingPivot.scale.x = 0.7 + 0.3 * Math.sin(this.t * 5.5);
      if (this.t > 1.8) { this.phase = 'chase'; this.t = 0; }
      return;
    }
    // Breadcrumbs: the dragon follows the toy's own path, so it comes through doors and not walls.
    const last = this.trail[this.trail.length - 1];
    if (this.phase === 'chase' && Math.hypot(p.x - last.x, p.z - last.z) > 0.3) this.trail.push({ x: p.x, y: p.y, z: p.z, room: k.G.roomId });
    const fade = this.phase === 'fade';
    this.opacity = Math.max(0, Math.min(0.62, this.opacity + (fade ? -0.5 : 0.4) * dt));
    for (const mm of this.mats) mm.opacity = this.opacity;
    this.wingPivot.scale.x = 0.7 + 0.3 * Math.sin(this.t * 5.5);
    if (fade) { if (this.opacity <= 0) { this.phase = 'idle'; this.g.visible = false; } return; }
    // Move along the trail.
    this.sp = Math.min(5.5, this.sp + dt * 0.35);
    let go = this.sp * dt;
    while (go > 0 && this.s < this.trail.length - 1) {
      const i = Math.floor(this.s), a = this.trail[i], b = this.trail[i + 1], seg = Math.max(1e-4, Math.hypot(b.x - a.x, b.z - a.z)), f = this.s - i, left = seg * (1 - f);
      if (go >= left) { go -= left; this.s = i + 1; } else { this.s += go / seg; go = 0; }
    }
    const i = Math.min(Math.floor(this.s), this.trail.length - 1), a = this.trail[i], b = this.trail[Math.min(i + 1, this.trail.length - 1)], f = this.s - i;
    const hx = a.x + (b.x - a.x) * f, hz = a.z + (b.z - a.z) * f, hy = a.y + (b.y - a.y) * f;
    const look = this.trail[Math.min(this.trail.length - 1, i + 3)];
    if (Math.hypot(look.x - hx, look.z - hz) > 0.05) this.yaw = Math.atan2(look.x - hx, look.z - hz);
    const yaw = this.yaw || 0;
    this.g.position.set(hx - Math.sin(yaw) * 1.1, hy, hz - Math.cos(yaw) * 1.1); this.g.rotation.y = yaw;
    // Caught?
    if (Math.hypot(p.x - hx, p.z - hz) < 0.8 && Math.abs(p.y - hy) < 1) {
      const d = Math.hypot(p.x - hx, p.z - hz) || 1;
      v.vel.x += (p.x - hx) / d * 7 + Math.sin(yaw) * 3; v.vel.z += (p.z - hz) / d * 7 + Math.cos(yaw) * 3;
      k.synth.noise(0.9, { vol: 0.12, lp: 900 });
      this.phase = 'fade'; return;      // (no line: the gust and the fade are seen. The owner, 2026-12-09: alerts purged)
    }
    // Lost? Three rooms between it and you...
    const seen = new Set(), here = this.trail[i].room;
    for (let j = i; j < this.trail.length; j++) { const rm = this.trail[j].room; if (rm && rm !== here) seen.add(rm); }
    const rooms = seen.size;
    // ...or keep still in a doorway.
    const speed = Math.hypot(v.vel.x, v.vel.z), room = k.room;
    const inDoor = room && k.plan.doorsOf(room.id).some(d => p.x > d.x0 - 0.45 && p.x < d.x1 + 0.45 && p.z > d.z0 - 0.45 && p.z < d.z1 + 0.45);
    this.still = inDoor && speed < 0.3 && Math.hypot(p.x - hx, p.z - hz) > 1.6 ? this.still + dt : 0;
    if (rooms >= 3 || this.still > 1.5) {
      // (no line: it is seen fading. The owner, 2026-12-09: alerts purged)
      if (k.find('dragon')) { k.callout('LOST THE DRAGON'); k.chips(40); }
      this.phase = 'fade'; return;
    }
    if (this.t > 90) { this.phase = 'fade'; }      // (no line: it is seen fading. The owner, 2026-12-09: alerts purged)
  },
  spots() { return this.off ? [] : [{ kind: 'secret', id: 'dragon', name: 'Lost the dragon', x: this.from.x, y: this.from.y, z: this.from.z }]; },
  reset() { if (this.off) return; this.phase = 'idle'; this.g.visible = false; this.opacity = 0; },
});

// ================================================================ twelve clocks and midnight (Galleries 231-234)
function dialTex(bg, ink) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = bg; g.beginPath(); g.arc(128, 128, 127, 0, TAU); g.fill();
  g.strokeStyle = ink; g.lineWidth = 5; g.beginPath(); g.arc(128, 128, 120, 0, TAU); g.stroke();
  g.lineWidth = 2; g.beginPath(); g.arc(128, 128, 84, 0, TAU); g.stroke();
  g.fillStyle = ink; g.font = 'bold 25px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((s, i) => { const a = i / 12 * TAU; g.save(); g.translate(128 + Math.sin(a) * 102, 128 - Math.cos(a) * 102); g.rotate(a); g.fillText(s, 0, 0); g.restore(); });
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; g.save(); g.translate(128, 128); g.rotate(a); g.fillRect(-1, -119, 2, i % 5 ? 5 : 9); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const CLOCKS = ['bracket clock', 'lantern clock', 'drum clock', 'skeleton clock', 'cartel clock', 'carriage clock'];
const fmt = t => { const h = Math.floor(t / 60) % 12 || 12, m = Math.round(t % 60); return h + ':' + String(m).padStart(2, '0'); };

feature({
  id: 'clocks231',
  secrets: [['midnight', 'Midnight']],
  init(k) {
    const r = k.plan.byId.G231_233, cab = k.plan.byId.G234e; if (!r) { this.off = true; return; }
    const y = r.y; this.r = r; this.y = y;
    const M = {
      walnut: std(0x5a3418), ebony: std(0x1d1612), gilt: std(0xd8b04c, { metalness: 0.7, roughness: 0.35 }), brass: std(0xc79a3a, { metalness: 0.65, roughness: 0.4 }),
      stone: std(0x9a958c), glass: new THREE.MeshStandardMaterial({ color: 0xbfd8e8, transparent: true, opacity: 0.22, roughness: 0.1, depthWrite: false }), hand: std(0x151515),
    };
    const dials = [dialTex('#f4ecd8', '#1a1a1a'), dialTex('#d9d4c8', '#222'), dialTex('#d6b55e', '#2a1a08')].map(t => new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.3, roughness: 0.5 }));
    const startH = [9, 11, 10, 8, 11, 9, 10, 11, 7, 10, 9, 11];
    this.clocks = [];
    const zs = [125.5, 128, 130.5, 133, 135.5, 138].map(z => r.z0 + (z - 122.3));
    for (let n = 0; n < 12; n++) {
      const east = n >= 6, x = east ? r.x0 + 10.9 : r.x0 + 3.9, z = zs[n % 6], nx = east ? 1 : -1, master = n === 11;
      const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = nx * Math.PI / 2; k.group.add(g);
      let top = 0.85, dialR = 0.1, dialY, dialZ, style = n % 6;
      if (master) {
        // A tall case clock on the floor: hood, trunk, and a base with a panel that slides.
        box(0.5, 0.5, 0.32, M.walnut, 0, 0.25, 0, g); box(0.4, 1.0, 0.26, M.walnut, 0, 1.0, 0, g); box(0.52, 0.5, 0.34, M.walnut, 0, 1.75, 0, g);
        box(0.56, 0.06, 0.38, M.ebony, 0, 2.03, 0, g); box(0.08, 0.14, 0.08, M.gilt, 0, 2.13, 0, g);
        box(0.14, 0.6, 0.01, M.ebony, 0, 1.0, 0.131, g);
        this.panel = box(0.3, 0.26, 0.02, M.ebony, 0, 0.25, 0.165, g);
        top = 0; dialR = 0.19; dialY = 1.76; dialZ = 0.172;
        k.plan.obstacles.push({ x0: x - 0.2, x1: x + 0.2, z0: z - 0.27, z1: z + 0.27, y0: y, y1: y + 2.1 });
      } else {
        box(0.44, top, 0.44, M.stone, 0, top / 2, 0, g); box(0.5, 0.04, 0.5, M.stone, 0, top + 0.02, 0, g); top += 0.04;
        k.plan.obstacles.push({ x0: x - 0.25, x1: x + 0.25, z0: z - 0.25, z1: z + 0.25, y0: y, y1: y + top + 0.5 });
        if (style === 0) { box(0.28, 0.34, 0.16, n % 2 ? M.ebony : M.walnut, 0, top + 0.17, 0, g); const a = cyl(0.14, 0.14, 0.16, M.walnut, 0, top + 0.34, 0, g); a.rotation.x = Math.PI / 2; a.scale.y = 1; box(0.12, 0.02, 0.03, M.brass, 0, top + 0.5, 0, g); dialY = top + 0.19; dialZ = 0.081; }
        else if (style === 1) { box(0.16, 0.24, 0.13, M.brass, 0, top + 0.12, 0, g); const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8, 0, TAU, 0, Math.PI / 2), M.brass); b.position.y = top + 0.27; g.add(b); for (const s of [-1, 1]) cyl(0.012, 0.012, 0.05, M.brass, s * 0.07, top + 0.26, 0.05, g, 8); dialR = 0.075; dialY = top + 0.13; dialZ = 0.066; }
        else if (style === 2) { const d = cyl(0.13, 0.13, 0.1, M.gilt, 0, top + 0.18, 0, g, 24); d.rotation.x = Math.PI / 2; box(0.3, 0.05, 0.14, M.ebony, 0, top + 0.025, 0, g); dialY = top + 0.18; dialZ = 0.051; }
        else if (style === 3) { const dome = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 10, 0, TAU, 0, Math.PI / 2), M.glass); dome.scale.y = 1.9; dome.position.y = top + 0.04; g.add(dome); cyl(0.16, 0.16, 0.04, M.ebony, 0, top + 0.02, 0, g, 20); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.008, 6, 24), M.brass); ring.position.y = top + 0.16; g.add(ring); for (const s of [-1, 1]) box(0.01, 0.12, 0.01, M.brass, s * 0.05, top + 0.08, 0, g); dialY = top + 0.16; dialZ = 0.006; dialR = 0.085; }
        else if (style === 4) { box(0.22, 0.44, 0.1, M.gilt, 0, top + 0.22, 0, g); const urn = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), M.gilt); urn.position.y = top + 0.48; g.add(urn); const sw = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.015, 6, 16, Math.PI), M.gilt); sw.position.set(0, top + 0.06, 0.03); sw.rotation.z = Math.PI; g.add(sw); dialY = top + 0.28; dialZ = 0.051; dialR = 0.085; }
        else { box(0.12, 0.16, 0.1, M.brass, 0, top + 0.08, 0, g); box(0.1, 0.12, 0.101, M.glass, 0, top + 0.08, 0, g); const h = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.006, 6, 12, Math.PI), M.brass); h.position.y = top + 0.16; g.add(h); dialR = 0.04; dialY = top + 0.09; dialZ = 0.051; }
      }
      const face = new THREE.Mesh(new THREE.CircleGeometry(dialR, 28), dials[master ? 0 : n % 3]); face.position.set(0, dialY, dialZ); g.add(face);
      const hands = new THREE.Group(); hands.position.set(0, dialY, dialZ + 0.004); g.add(hands);
      const mk = (len, w) => { const gg = new THREE.BoxGeometry(w, len, 0.004); gg.translate(0, len / 2 - len * 0.12, 0); const m = new THREE.Mesh(gg, M.hand); hands.add(m); return m; };
      const hour = mk(dialR * 0.55, dialR * 0.09), minute = mk(dialR * 0.82, dialR * 0.06);
      const t = startH[n] * 60 + 7 + Math.floor(Math.random() * 46);
      this.clocks.push({ n, g, x, z, nx, master, name: master ? 'tall case clock' : CLOCKS[style], hour, minute, t, shown: t, front: { x: x + nx * (master ? 0.65 : 0.62), y, z }, bell: [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319, 1397, 196][n] });
    }
    this.startH = startH; this.done = false; this.midT = -1;
    // The key, and the cabinet it opens in the gallery to the south.
    const key = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 6, 14), M.brass); key.add(ring);
    box(0.008, 0.008, 0.09, M.brass, 0, 0, 0.075, key); box(0.008, 0.025, 0.02, M.brass, 0, -0.014, 0.11, key); ring.rotation.x = Math.PI / 2;
    this.key = key; this.keyG = key; key.visible = false; k.group.add(key);
    const mc = this.clocks[11]; this.keyAt = this.keyHome = { x: mc.x + mc.nx * 0.45, y, z: mc.z };
    if (cab) {
      const cx = cab.x1 - 0.2; let cz = cab.z0 + 6.8;
      for (const dz of [0, -1, 1, -2, 2, -3, -4]) { const zz = cab.z0 + 6.8 + dz; if (clear(k.plan, cab, cx - 0.35, zz, 0.32, 1.2) && bareWall(k.museum, cab, cab.x1, zz, -1, 0, 0.5)) { cz = zz; break; } }
      const cg = new THREE.Group(); cg.position.set(cx, y, cz); cg.rotation.y = -Math.PI / 2; k.group.add(cg);
      box(0.6, 0.9, 0.36, M.walnut, 0, 0.45, 0, cg); box(0.64, 0.04, 0.4, M.ebony, 0, 0.92, 0, cg);
      box(0.5, 0.7, 0.02, M.ebony, 0, 0.47, 0.165, cg);
      const door = new THREE.Group(); door.position.set(-0.25, 0.47, 0.19); cg.add(door); box(0.5, 0.72, 0.03, M.walnut, 0.25, 0, 0, door); box(0.03, 0.05, 0.02, M.brass, 0.44, 0, 0.02, door);
      const chips = new THREE.Group(); cg.add(chips); chips.visible = !store.get('feature-clock-cabinet', false);
      for (let i = 0; i < 5; i++) cyl(0.035, 0.035, 0.012, [std(0xc0392b), std(0x2c3e8f), std(0xe8e8e8)][i % 3], -0.08 + (i % 2) * 0.04, 0.2 + i * 0.013, 0.02, chips, 16);
      this.cab = { g: cg, door, chips, at: { x: cx - 0.6, y, z: cz }, open: 0, opening: false, room: cab.id };
      k.plan.obstacles.push({ x0: cx - 0.2, x1: cx + 0.2, z0: cz - 0.32, z1: cz + 0.32, y0: y, y1: y + 0.95 });
    }
  },
  active(k) { return !this.off && (k.inRoom(['G231_233', 'G234e'], 2) || this.midT >= 0); },
  update(dt, k) {
    for (const c of this.clocks) {
      if (c.shown < c.t) c.shown = Math.min(c.t, c.shown + dt * 240);
      c.hour.rotation.z = -(c.shown / 720) * TAU; c.minute.rotation.z = -((c.shown % 60) / 60) * TAU;
    }
    // (no line on coming in: the clocks are seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    if (this.midT >= 0) {
      this.midT += dt;
      const mc = this.clocks[11];
      if (this.midT > 3.5 && this.panel.position.x < 0.28) this.panel.position.x = Math.min(0.28, this.panel.position.x + dt * 0.3);
      if (this.midT > 4.6) {
        if (!this.key.visible) { this.key.visible = true; this.kf = 0.3; this.key.position.set(mc.x + mc.nx * 0.2, this.y + 0.3, mc.z); }
        if (this.kf > 0) { this.kf = Math.max(0, this.kf - dt * 1.4); const s = 1 - this.kf / 0.3; this.key.position.set(mc.x + mc.nx * (0.2 + 0.25 * s), this.y + 0.015 + this.kf, mc.z); this.key.rotation.y += dt * 8; }
        else if (this.midT > 6 && this.midT < 50) { this.midT = 50; if (k.find('midnight')) k.callout('MIDNIGHT'); }      // (no line: the key is seen dropping. The owner, 2026-12-09: alerts purged)
      }
    }
    if (this.key.visible && this.key.parent === k.group && !this.kf && k.close(this.keyAt, 0.4, 1)) {
      if (k.carry.list.length >= k.carry.max) k.once('key-full', 'Hands full.', 2);
      else {
        // (DROP in the inventory, src/inventory.js: it lies where the toy was, in the clock rooms; anywhere else, back at the tall clock's foot)
        const put = at => { const here = k.inRoom(['G231_233', 'G234e']); this.keyAt = here ? { x: at.x, y: at.y, z: at.z } : this.keyHome; k.group.add(this.key); this.key.position.set(this.keyAt.x, this.keyAt.y + 0.015, this.keyAt.z); return here ? '' : 'The key is back by the tall clock.'; };
        if (k.carry.take({ id: 'clockkey', mesh: this.key, lift: 0.02, name: 'A small brass key', put })) this.key.rotation.set(0, 0, 0);      // (no line on picking it up: it is seen carried. The owner, 2026-12-09: alerts purged)
      }
    }
    const C = this.cab;
    if (C && C.opening && C.open < 1) { C.open = Math.min(1, C.open + dt * 1.5); C.door.rotation.y = -C.open * 1.9; if (C.open >= 1) C.chips.visible = false; }
  },
  near(v, k) {
    if (this.off) return null;
    const C = this.cab;
    if (C && !C.opening && k.close(C.at, 0.9)) {
      if (!k.carry.has('clockkey')) return { verb: 'LOCKED', hint: 'A little cabinet, locked.', act: () => {} };      // (no "Locked." when it is tried: the card already says LOCKED. The owner, 2026-12-09: alerts purged)
      return { verb: 'UNLOCK', hint: 'A little cabinet with a brass keyhole. E to try the key.', act: () => {
        C.opening = true; k.carry.drop('clockkey');
        if (!store.get('feature-clock-cabinet', false)) { store.set('feature-clock-cabinet', true); k.chips(150); k.callout('+150 CHIPS'); }      // (the callout only: the chips are seen. The owner, 2026-12-09: alerts purged)
        else k.say('Empty. You took the chips on another night.', 3.5);
      } };
    }
    if (this.done || !k.inRoom('G231_233')) return null;
    let best = null, bd = 0.8;
    for (const c of this.clocks) { const d = Math.hypot(k.pos.x - c.front.x, k.pos.z - c.front.z); if (d < bd) { bd = d; best = c; } }
    if (!best) return null;
    const c = best;
    return { verb: 'SET', hint: `A ${c.name}. It says ${fmt(c.t)}. E to put it on an hour.`, act: () => {
      c.t = c.t % 60 ? Math.ceil(c.t / 60) * 60 : c.t + 60; if (c.t > 720) { c.t -= 720; c.shown -= 720; }
      k.synth.note(2400, 0.05, { type: 'square', vol: 0.025 }); k.synth.note(1800, 0.05, { type: 'square', vol: 0.02, at: 0.09 });
      if (c.t % 720 === 0) k.synth.note(c.bell, 1.2, { type: 'sine', vol: 0.05 });
      if (this.clocks.every(q => q.t % 720 === 0)) this.midnight(k);
    } };
  },
  midnight(k) {
    this.done = true; this.midT = 0;
    this.clocks.forEach((c, i) => { if (!c.master) for (let s = 0; s < 3; s++) k.synth.note(c.bell, 1.4, { type: 'sine', vol: 0.03, at: 0.3 + i * 0.27 + s * 0.6 }); });
    for (let s = 0; s < 12; s++) { k.synth.note(196, 2.2, { type: 'sine', vol: 0.07, at: 1.2 + s * 0.9 }); k.synth.note(392 * 1.2, 1.2, { type: 'sine', vol: 0.02, at: 1.2 + s * 0.9 }); }
  },
  spots() { return this.off ? [] : [{ kind: 'secret', id: 'midnight', name: 'Midnight', x: this.clocks[11].x, y: this.y, z: this.clocks[11].z }].concat(this.cab ? [{ kind: 'secret', id: 'midnight', name: 'The clock cabinet', ...this.cab.at }] : []); },
  reset(k) {
    if (this.off) return;
    this.clocks.forEach((c, i) => { c.t = c.shown = this.startH[i] * 60 + 7 + Math.floor(Math.random() * 46); });
    this.done = false; this.midT = -1; this.panel.position.x = 0; this.key.visible = false; this.kf = 0; this.keyAt = this.keyHome; if (this.key.parent !== k.group) k.group.add(this.key);
    if (this.cab) { this.cab.opening = false; this.cab.open = 0; this.cab.door.rotation.y = 0; }
  },
});
// (There was a lion hunt here too, twelve lions about the building set going by the Delacroix in Gallery 220: the owner cut
// it, 2026-12-04, "I don't see the point".)
