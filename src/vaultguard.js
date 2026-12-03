// The detail round the saucer: three security robots that march a circuit round the pedestal in Sub-level 9 storage,
// and never leave it.
//
// They are the building's own robots (src/guards.js: its body, its head, its lights), on a beat of their own that no
// patrol upstairs shares: round and round the pedestal, a third of the circuit apart, lamps on the floor ahead of
// them. They are what is seen from the vent at the end of the mice's duct (src/scavengers.js), and they are why the
// saucer cannot simply be taken:
//   * while they are running they see what their lamps fall on (the pool of light on the floor ahead of each is what
//     it sees, _sees), and whatever comes close enough to touch. A toy in a lamp: INTRUDER ALERT, the nearest comes for
//     it, a second's warning, and the bolt. It is carried out as the robots upstairs carry a toy out (guards.js zap:
//     the same dumpster, but these keep no chips: the owner, 2026-12-03, "just be kind"), and told how it is done: slip
//     between them, or switch them off from Security Control on Sub-level 1 (src/robotctl.js). Get five metres clear
//     of all three, or out of the store's door, inside the warning and they let it go.
//   * so the saucer can be taken with them running, by whoever slips through the gap behind one and ahead of the
//     next's lamp (about a metre and a half of it, going round at a walk): harder, and the owner's wish. Inside the
//     circuit, at the pedestal, no lamp falls. Shutting them down is the easy way.
//   * shut down (G.robots.dark), they stand dark where they stopped, in mid-circuit, to be driven round; and then
//     nobody is looking.
//   * with the saucer already taken (it hangs over its pedestal from then on, src/secret.js) and the robots still
//     running, they go round faster, lamps amber, heads up at it: they cannot reach it either, and they have no eyes
//     for a toy any more.
//   * the Settings switch that takes the robots out of the building takes these out too.
// A plate beside the store's door in the lift lobby says where they are controlled from.
//
// Built at the start (three robots: a body, a head, its glowing parts, a lens and a pool of light each; the plate),
// drawn only while the camera is down there or at the vent. No light is added: what glows is emissive.
//
// For tests: G.vault = { watching, state, units: [{ x, z }], dark, spot }.

import * as THREE from 'three';
import { feature, features } from './features.js';
import { confine } from './plan.js';
import { placingNow } from './placing.js';      // (its spot on the debug map is nothing for lost property or the notes to keep clear of)
import { BOT } from './guardplan.js';
import * as TX from './textures.js';

const CALM = new THREE.Color(0.25, 1.1, 1.6), WARY = new THREE.Color(2.0, 1.15, 0.15), HUNT = new THREE.Color(2.4, 0.18, 0.12);
const POOL = { calm: new THREE.Color(0.2, 0.27, 0.32), wary: new THREE.Color(0.36, 0.24, 0.07), hunt: new THREE.Color(0.42, 0.08, 0.05) };
const WARN = 1.25;                    // seconds from being seen to the bolt
const LAMP = { at: 2.6, f: 2.1, l: 1.0 };      // what a lamp falls on: an ellipse on the floor ahead (the pool as drawn is 0.4 to 4.8 m ahead and 2.4 m wide, fading at its rim)
const TOUCH = BOT.r + 0.4;            // and close enough to touch, wherever it is looking
const CLEAR = 5;                      // once seen: this far from all three (or out of the door) and it is let go
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const turn = (a, b, max) => a + Math.max(-max, Math.min(max, wrap(b - a)));

// The plate: the store's own yellow, black-edged, a warning triangle, and where the robots are run from.
function plate() {
  const cv = document.createElement('canvas'); cv.width = 768; cv.height = 384; const c = cv.getContext('2d'), F = 'Impact, "Arial Narrow Bold", "Helvetica Neue Condensed Bold", "Arial Black", sans-serif';
  c.fillStyle = '#e2ad1b'; c.fillRect(0, 0, 768, 384); c.strokeStyle = '#111'; c.lineWidth = 14; c.strokeRect(16, 16, 736, 352);
  c.fillStyle = '#111'; c.beginPath(); c.moveTo(384, 34); c.lineTo(430, 108); c.lineTo(338, 108); c.closePath(); c.fill(); c.fillStyle = '#e2ad1b'; c.font = `bold 56px ${F}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('!', 384, 82);
  c.fillStyle = '#111'; c.font = `bold 96px ${F}`; c.fillText('ROBOT PATROL', 384, 170);
  c.font = `bold 50px ${F}`; c.fillText('CONTROLLED FROM SECURITY CONTROL', 384, 252, 690); c.fillText('SUB-LEVEL 1', 384, 314);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

feature({
  id: 'vaultguard',

  init(k) {
    const P = k.plan, r = this.room = P.byId[(P.scav && P.scav.vault) || 'X-vault'], gd = this.gd = features.find(f => f.id === 'guards'), u = (P.marks || []).find(m => m.kind === 'ufo');
    this.k = k; this.t = 0;
    if (!r || !gd || !gd.bodyGeo || !u) return;
    const y = this.y = r.y, me = this;
    // The circuit: a square round the pedestal with its corners cut, as big as the store's furniture leaves room for.
    const clear = h => { for (const o of P.obstacles) { if (o.y1 < y + 0.05 || o.y0 > y + 1 || (Math.abs((o.x0 + o.x1) / 2 - u.x) < 0.8 && Math.abs((o.z0 + o.z1) / 2 - u.z) < 0.8)) continue; const m = BOT.r + 0.12; if (o.x1 > u.x - h - m && o.x0 < u.x + h + m && o.z1 > u.z - h - m && o.z0 < u.z + h + m && !(o.x0 > u.x - h + m && o.x1 < u.x + h - m && o.z0 > u.z - h + m && o.z1 < u.z + h - m)) return false; } return u.x - h > r.x0 + 1 && u.x + h < r.x1 - 1 && u.z - h > r.z0 + 1 && u.z + h < r.z1 - 1; };
    const h = [2.9, 3.2, 2.6, 2.3, 3.6, 2.0].find(clear) || 2.6, c = 0.7;
    const pts = [[-h + c, -h], [h - c, -h], [h, -h + c], [h, h - c], [h - c, h], [-h + c, h], [-h, h - c], [-h, -h + c]].map(([dx, dz]) => ({ x: u.x + dx, z: u.z + dz }));
    this.loop = pts; this.cum = [0]; for (let i = 1; i <= pts.length; i++) { const a = pts[i - 1], b = pts[i % pts.length]; this.cum.push(this.cum[i - 1] + Math.hypot(b.x - a.x, b.z - a.z)); }
    this.len = this.cum[pts.length]; this.at = u;
    const g = this.group = new THREE.Group(); g.name = 'the detail round the saucer'; g.userData.always = true; g.userData.scav = true; g.visible = false; k.group.add(g);
    const halo = gd.halo || TX.radial(0, 1.5), poolGeo = new THREE.PlaneGeometry(2.4, 4.4).rotateX(-Math.PI / 2).translate(0, 0, 2.3);
    this.lensMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.3, 2.1) });
    this.poolMat = new THREE.MeshBasicMaterial({ map: halo, color: POOL.calm.clone(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.units = [0, 1, 2].map(i => {
      const grp = new THREE.Group(), head = new THREE.Group(), glowMat = new THREE.MeshBasicMaterial({ color: CALM.clone() });
      head.add(new THREE.Mesh(gd.headGeo, gd.mat), new THREE.Mesh(gd.glowGeo, glowMat), new THREE.Mesh(gd.lensGeo, this.lensMat));
      grp.add(new THREE.Mesh(gd.bodyGeo, gd.mat), head);
      const pool = new THREE.Mesh(poolGeo, this.poolMat); pool.renderOrder = 4;
      g.add(grp, pool);
      return { i, grp, head, glowMat, pool, s: this.len * i / 3, x: 0, z: 0, yaw: 0, look: 0, off: false, ph: i * 1.7 };
    });
    this.mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: gd.marks['!'], transparent: true, depthTest: false })); this.mark.scale.set(0.42, 0.42, 1); this.mark.visible = false; this.mark.renderOrder = 9; g.add(this.mark);
    for (const q of this.units) { this._on(q, q.s); q.yaw = q.look = q.want; }
    // The plate, in the lift lobby, beside the door into the store: low enough for a toy to read.
    { const d = P.doors.find(q => (q.a === r.id || q.b === r.id) && q.along === 'z' && Math.abs(q.z0 - r.z1) < 0.05), lob = d && P.byId[d.a === r.id ? d.b : d.a];
      if (d && lob) { const w = 1.3, hh = 0.65, x = Math.min(lob.x1 - w / 2 - 0.15, d.x1 + 0.3 + w / 2), m = new THREE.Mesh(new THREE.PlaneGeometry(w, hh), new THREE.MeshBasicMaterial({ map: plate(), color: 0xb9b4a4 })); m.position.set(x, y + 0.2 + hh / 2, lob.z0 + 0.012); m.name = 'robot patrol plate'; m.userData.scav = true; k.group.add(m); this.plateAt = { x, y, z: lob.z0 + 0.8 }; } }
    this.state = 'march'; this.spotT = 0; this.hunter = null; this.darkK = gd.dark ? 1 : 0; this.cool = 0;
    this.v1 = new THREE.Vector3();
    k.G.vault = { get watching() { return me._active() && !me.gd.dark; }, get state() { return me.gd.dark ? 'dark' : me.state; }, get units() { return me.units.map(q => ({ x: q.x, z: q.z, off: q.off })); }, get dark() { return me.darkK; }, get spot() { return me.spotT; }, get plate() { return me.plateAt; } };
  },
  _active() { const G = this.k.G; return !!this.units && G.mode === 'explore' && G.set.guards !== false; },
  // Put a unit on the circuit, s metres round it.
  _on(q, s) {
    const P = this.loop, C = this.cum, n = P.length; s = ((s % this.len) + this.len) % this.len; let i = 1; while (i < n && C[i] < s) i++;
    const a = P[i - 1], b = P[i % n], f = (s - C[i - 1]) / (C[i] - C[i - 1] || 1);
    q.s = s; q.x = a.x + (b.x - a.x) * f; q.z = a.z + (b.z - a.z) * f; q.want = Math.atan2(b.x - a.x, b.z - a.z);
  },
  // Does this one see a toy at p? In its lamp, or close enough to touch.
  _sees(q, p) { const dx = p.x - q.x, dz = p.z - q.z; if (dx * dx + dz * dz < TOUCH * TOUCH) return true; const s = Math.sin(q.look), c = Math.cos(q.look), a = (dx * s + dz * c - LAMP.at) / LAMP.f, b = (dx * c - dz * s) / LAMP.l; return a * a + b * b < 1; },
  _emitter(q, out) { const c = Math.cos(q.look), s = Math.sin(q.look); return out.set(q.x + 0.12 * c + 0.14 * s, this.y + BOT.emitter, q.z - 0.12 * s + 0.14 * c); },

  update(dt, k) {
    if (!this.units) return;
    const G = k.G, r = this.room, y = this.y, cam = G.camera.position, gd = this.gd, v = k.v, p = k.pos;
    const on = this._active(), deep = on && cam.y < y + 6.5 && Math.abs(cam.x - (r.x0 + r.x1) / 2) < 70 && Math.abs(cam.z - (r.z0 + r.z1) / 2) < 70;
    if (this.group.visible !== deep) this.group.visible = deep;
    if (!deep) { if (this.state === 'spot') this._calm(); return; }
    this.t += dt; const dark = !!gd.dark, taken = !!(G.secret && G.secret.taken), calm = !!(G.set && G.set.reduce);
    if (taken && this.wasTaken === false && !dark) { try { if (G.tm && G.tm.event) G.tm.event('saucer-sneaked', null, { play: Math.round((G.tm && G.tm.play) || 0), seen: this.state === 'spot' }); } catch { /* fine */ } }      // (taken from under them, robots running: how many do it that way)
    this.wasTaken = taken;
    const K = this.darkK = dark ? Math.min(1, this.darkK + dt / 1.5) : 0, e = K * K * (3 - 2 * K);
    const inside = !G.held && p.x > r.x0 && p.x < r.x1 && p.z > r.z0 && p.z < r.z1 && p.y > y - 0.5 && p.y < y + r.h;
    if (!dark) {
      this.cool = Math.max(0, this.cool - dt);
      // ---- a toy in the store: seen, warned, and taken
      if (taken && this.state === 'spot') { if (gd.sfx) gd.sfx.giveUp(); this._calm(); }      // (it went up off the pedestal under their noses: there is nothing left to guard)
      if (inside && !taken && this.state === 'march' && G.state === 'play') k.once('vault-lamps', 'Three robots, going round it. They see what their lamps fall on. Slip between them, or switch them off: Security Control, on Sub-level 1.', 9);
      if (this.state === 'march' && inside && !taken && G.state === 'play' && !G.study && !G.cutscene && !G.racing && this.cool <= 0 && !(gd.seq) && this.units.some(q => this._sees(q, p))) {
        this.state = 'spot'; this.spotT = 0; let best = null, bd = 1e9; for (const q of this.units) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; best = q; } } this.hunter = best; best.off = true;
        k.callout('INTRUDER ALERT'); if (gd.sfx) { gd.sfx.spotted(); gd.sfx.speak('intruder-alert'); }
      }
      if (this.state === 'spot') {
        this.spotT += dt; const hq = this.hunter;
        if (!inside || !this.units.some(q => this._sees(q, p) || Math.hypot(q.x - p.x, q.z - p.z) < CLEAR)) { if ((this.lostT = (this.lostT || 0) + dt) > 0.9) { if (gd.sfx) gd.sfx.giveUp(); this._calm(); this.cool = 1.5; } }
        else {
          this.lostT = 0;
          if (this.spotT >= WARN - 0.9 && !this.warned) { this.warned = true; k.callout('WARNING! WARNING!'); if (gd.sfx) { gd.sfx.charge(); if (!gd.sfx.talking()) gd.sfx.speak('warning'); } }
          if (this.spotT >= WARN + 0.6 && G.robots && G.robots.zap(this._emitter(hq, this.v1), { why: 'vault', fine: 0 })) { this._calm(); this.cool = 3; }
        }
        if (this.state === 'spot') {
          // the one that is coming: straight at it, inside the store, and stopping a reach short
          const dx = p.x - hq.x, dz = p.z - hq.z, d = Math.hypot(dx, dz) || 1, step = Math.min(Math.max(0, d - BOT.reach * 0.8), BOT.run * dt);
          hq.x = Math.max(r.x0 + 0.5, Math.min(r.x1 - 0.5, hq.x + dx / d * step)); hq.z = Math.max(r.z0 + 0.5, Math.min(r.z1 - 0.5, hq.z + dz / d * step));
          hq.yaw = turn(hq.yaw, Math.atan2(dx, dz), 8 * dt);
          for (const q of this.units) q.look = turn(q.look, Math.atan2(p.x - q.x, p.z - q.z), 8 * dt);
        }
      }
      if (this.state === 'march') {
        const sp = (taken ? BOT.look : BOT.walk) * dt;
        for (const q of this.units) {
          if (q.off) {      // back to its place on the circuit, and on
            const was = { x: q.x, z: q.z }; this._on(q, q.s); const tx = q.x, tz = q.z, dx = tx - was.x, dz = tz - was.z, d = Math.hypot(dx, dz);
            if (d < 0.06) q.off = false; else { const st = Math.min(d, 2.6 * dt); q.x = was.x + dx / d * st; q.z = was.z + dz / d * st; q.yaw = turn(q.yaw, Math.atan2(dx, dz), 5 * dt); q.look = q.yaw; continue; }
          }
          this._on(q, q.s + sp); q.yaw = turn(q.yaw, q.want, 3.2 * dt); q.ph += dt * 1.1;
          q.look = turn(q.look, q.yaw + Math.sin(q.ph) * (taken ? 0.9 : 0.2), 2.5 * dt);      // (0.2: its lamp stays on its own road, so that the middle of the circuit, by the pedestal, is out of every lamp)
        }
      }
    }
    // ---- drawn
    const mood = this.state === 'spot' ? HUNT : taken ? WARY : CALM, pm = this.state === 'spot' ? POOL.hunt : taken ? POOL.wary : POOL.calm;
    this.poolMat.color.copy(pm).multiplyScalar(1 - e); this.lensMat.color.setRGB(2.2 - 2.16 * e, 2.3 - 2.25 * e, 2.1 - 2.04 * e);
    for (const q of this.units) {
      const moving = !dark && (this.state === 'march' || q === this.hunter);
      q.grp.position.set(q.x, y + (moving && !calm ? Math.sin(this.t * 23 + q.i) * 0.004 : 0), q.z); q.grp.rotation.y = q.yaw;
      q.head.rotation.y = wrap(q.look - q.yaw); q.head.rotation.z = 0.05 * e; q.head.rotation.x = taken && !dark ? -0.16 : 0;
      const pulse = this.state === 'spot' ? (calm || (this.t * 7 + q.i * 0.3) % 1 < 0.5 ? 1 : 0.25) : 0.55 + 0.45 * Math.max(0, Math.sin((this.t * 0.8 + q.i * 0.3) * Math.PI * 2));
      q.glowMat.color.copy(mood).multiplyScalar((0.55 + 0.45 * pulse) * (1 - e)).addScalar(0.012 * e);
      q.pool.visible = K < 1; q.pool.position.set(q.x + Math.sin(q.look) * 0.3, y + 0.02, q.z + Math.cos(q.look) * 0.3); q.pool.rotation.y = q.look;
      // in the way, as any of them is
      if (!G.held && Math.abs(p.y - y) < 0.9) { const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz), rr = BOT.r + (v.radius || 0.19); if (d < rr && d > 1e-4) { const nx = dx / d, nz = dz / d, into = v.vel.x * nx + v.vel.z * nz; p.x = q.x + nx * rr; p.z = q.z + nz * rr; if (into < 0) { v.vel.x -= nx * into * 1.3; v.vel.z -= nz * into * 1.3; } confine(k.plan, p, v.radius || 0.19, v.kind === 'drone'); } }
    }
    const hq = this.state === 'spot' ? this.hunter : null; this.mark.visible = !!hq; if (hq) this.mark.position.set(hq.x, y + 1.55 + Math.sin(this.t * 5) * 0.02, hq.z);
    // ---- the first sight of them from the lobby, for whoever came down in the lift
    if (!dark && G.state === 'play' && G.roomId && G.roomId !== r.id && k.plan.byId[G.roomId] && k.plan.byId[G.roomId].secret && Math.abs(p.y - y) < 1 && Math.hypot(p.x - (r.x0 + r.x1) / 2, p.z - r.z1) < 9) k.once('vault-detail', 'Robots, through that door, going round and round something. The plate by the door says where they are run from.', 7);
  },
  _calm() { this.state = 'march'; this.spotT = 0; this.warned = false; this.lostT = 0; this.hunter = null; if (this.mark) this.mark.visible = false; },

  spots() { return this.units && !placingNow() ? [{ kind: 'thing', id: 'vault-detail', name: 'The detail round the saucer (three robots)', x: this.at.x + 3, y: this.y, z: this.at.z }] : []; },
  reset() { if (this.units) { this._calm(); for (const q of this.units) q.off = false; } },
  fresh() { if (this.units) { this.darkK = 0; this._calm(); this.units.forEach((q, i) => { q.off = false; this._on(q, this.len * i / 3); q.yaw = q.look = q.want; }); } },
});
