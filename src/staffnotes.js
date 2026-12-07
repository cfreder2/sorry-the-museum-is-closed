// Two notes the day staff left about the robots, where anybody with a robot problem will come across them.
//
// They are not the night guard's (src/notes.js: twenty-nine yellow ones, dealt across the building, counted). These
// are their own thing: set down by hand in a few fixed places, counted by nothing, and they say in plain words what the
// robots' off switch is and where. One comes up on the screen only when asked: pull up to it and press E (the owner,
// 2026-12-04: never opened before you ask; the robot board is clear enough without it popping up over the screen).
//   * Jim the Janitor's, on a page from a lined pad, taped to his mop bucket out in the bin yard beside the air intake,
//     where a toy thrown out by the robots comes to (src/guards.js, src/ventplan.js). (There was a second by the wrecked
//     robot in Gallery 227: the owner took it out, 2026-12-04.)
//   * Dave's (the day shift's security officer): his note is kept (NOTES.dave, the words) but stuck nowhere any more. It
//     was on each board of robot patrol control (src/robotctl.js) and at the foot of the staff vent; the owner found both
//     too much (2026-12-04). What he has to say now is in his mail on the security desk's computer (src/secfiles.js): the
//     Sub-level 9 password is his Last Donut score, and the machine's own record of it is in its files.
// Nothing here is dealt with a seed, and nothing is added to any list anything else is dealt from before it has been
// dealt: the buckets are made solid a frame or two into play (plan.stripped), as the scavengers' set is.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { feature } from './features.js';
import { clue } from './cluelog.js';      // the Field-trip notebook's clue log
import { placingNow } from './placing.js';

const HAND = '"Marker Felt", "Bradley Hand", "Segoe Print", "Chalkboard SE", "Comic Sans MS", "Comic Neue", cursive';
export const NOTES = {
  jim: { text: 'These robots keep scuffing up all my floors. Security control 1 stops the first floor’s. Control 2 the second’s. One press each. That would show them.', by: 'Jim the Janitor', paper: 'pad' },
  dave: { text: 'Hey, make sure you turn on the robots before you leave for the day. Remember, the controls are in the security office. Did you see the high score I set on Last Donut?', by: 'Dave, security officer (days)', paper: 'pink' },
};
// The note itself: a page of a lined pad in pencil, or a pink sticky note in marker. Square; the same picture is on
// the thing in the building and, bigger, on the screen (and in the notebook's scrapbook, src/scrapbook.js).
export function paper(n, size) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), pad = n.paper === 'pad', k = size / 420;
  g.fillStyle = pad ? '#f3f1e6' : '#f6b3c6'; g.fillRect(0, 0, size, size);
  if (pad) { g.strokeStyle = 'rgba(70,110,170,.33)'; g.lineWidth = Math.max(1, k); for (let y = 58 * k; y < size - 8; y += 30 * k) { g.beginPath(); g.moveTo(0, y); g.lineTo(size, y); g.stroke(); } g.strokeStyle = 'rgba(200,60,60,.4)'; g.beginPath(); g.moveTo(44 * k, 0); g.lineTo(44 * k, size); g.stroke(); g.fillStyle = 'rgba(190,180,150,.75)'; g.fillRect(size * 0.36, 0, size * 0.28, 18 * k); }
  else { g.fillStyle = 'rgba(0,0,0,0.06)'; g.fillRect(0, 0, size, size * 0.11); }
  g.fillStyle = pad ? '#2b2d33' : '#1c1420'; g.textBaseline = 'top';
  const left = (pad ? 56 : 26) * k, right = 22 * k, top = (pad ? 34 : 38) * k, words = n.text.split(/(\s+)/);
  for (let fs = 36 * k; fs > 12 * k; fs -= 1.5 * k) {
    g.font = `${fs}px ${HAND}`; const lines = []; let line = '';
    for (const w of words) { const t = line + w; if (g.measureText(t).width > size - left - right && line.trim()) { lines.push(line); line = w.trimStart(); } else line = t; }
    lines.push(line);
    const lh = pad ? Math.max(fs * 1.12, 30 * k) : fs * 1.2;
    if ((lines.length + 1.4) * lh < size - top - 14 * k) { lines.forEach((l, i) => g.fillText(l.trim(), left, top + i * lh)); g.font = `${fs * 0.92}px ${HAND}`; g.textAlign = 'right'; g.fillText('— ' + n.by, size - right, top + (lines.length + 0.35) * lh, size - left - right); g.textAlign = 'left'; break; }
  }
  return c;
}
function paint(g, hex) { const q = g.index ? g.toNonIndexed() : g; if (q.attributes.uv) q.deleteAttribute('uv'); const c = new THREE.Color(hex), n = q.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } q.setAttribute('color', new THREE.BufferAttribute(a, 3)); return q; }
function selfLit(mat, k) {
  mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vColor.rgb * ' + k.toFixed(3) + ';'); };
  mat.customProgramCacheKey = () => 'selfLit' + k;
  return mat;
}
// A janitor's mop bucket on castors, a wringer on its rim, and the mop stood in it. Its foot at the origin.
function bucket() {
  const P = [], YEL = 0xd8a418, GREY = 0x6c7076;
  { const b = new THREE.CylinderGeometry(0.17, 0.14, 0.3, 14, 1, true); b.translate(0, 0.19, 0); P.push(paint(b, YEL)); const f = new THREE.CylinderGeometry(0.14, 0.14, 0.02, 14); f.translate(0, 0.05, 0); P.push(paint(f, 0x8a6a10)); const w = new THREE.CylinderGeometry(0.155, 0.155, 0.01, 14); w.translate(0, 0.27, 0); P.push(paint(w, 0x39424a)); }      // (and what is in it: grey water)
  for (const [x, z] of [[0.1, 0.1], [-0.1, 0.1], [0.1, -0.1], [-0.1, -0.1]]) { const c = new THREE.SphereGeometry(0.03, 8, 6); c.translate(x, 0.03, z); P.push(paint(c, 0x1a1c20)); }
  { const wr = new THREE.BoxGeometry(0.2, 0.1, 0.12); wr.translate(0, 0.38, -0.12); P.push(paint(wr, GREY)); const h = new THREE.CylinderGeometry(0.012, 0.012, 0.3, 6); h.rotateZ(0.9); h.translate(0.16, 0.5, -0.12); P.push(paint(h, GREY)); }
  { const s = new THREE.CylinderGeometry(0.013, 0.013, 1.25, 6); s.rotateX(0.2); s.rotateZ(-0.12); s.translate(0.08, 0.86, 0.14); P.push(paint(s, 0xb89b6e)); const m = new THREE.SphereGeometry(0.09, 8, 6); m.scale(1, 0.7, 1); m.translate(0.0, 0.26, 0.02); P.push(paint(m, 0xd9d4c4)); }
  return mergeGeometries(P.map(g => { g.computeVertexNormals(); return g; }));
}

feature({
  id: 'staffnotes',

  init(k) {
    const P = k.plan, G = k.G; this.k = k; this.list = []; this.solids = [];
    this.mat = selfLit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.25 }), 0.4);
    const tex = {}, texOf = id => tex[id] || (tex[id] = (() => { const t = new THREE.CanvasTexture(paper(NOTES[id], 256)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; })());
    const mats = {}, matOf = id => mats[id] || (mats[id] = new THREE.MeshStandardMaterial({ map: texOf(id), side: THREE.DoubleSide, roughness: 0.9, emissive: 0xffffff, emissiveMap: texOf(id), emissiveIntensity: 0.3 }));
    // A sheet W wide at (x, y, z), facing (nx, nz), a little askew; and where it is read from.
    const sheet = (id, x, y, z, nx, nz, W, tilt, parent = k.group) => {
      const g = new THREE.PlaneGeometry(W, W), m = new THREE.Mesh(g, matOf(id)); m.position.set(x, y, z); m.rotation.order = 'YXZ'; m.rotation.y = Math.atan2(nx, nz); m.rotation.z = tilt; m.name = 'staff note: ' + id; m.userData.scav = true; parent.add(m);
      this.list.push({ id, x, y: y - 0.3, z, nx, nz }); return m;
    };
    const stand = (id, x, y, z, yaw) => {      // a bucket at (x, z), turned so that its note faces yaw
      const b = new THREE.Mesh(this.bucketGeo || (this.bucketGeo = bucket()), this.mat); b.position.set(x, y, z); b.rotation.y = yaw; b.name = 'mop bucket'; b.userData.scav = true; k.group.add(b);
      const nx = Math.sin(yaw), nz = Math.cos(yaw); sheet(id, x + nx * 0.178, y + 0.19, z + nz * 0.178, nx, nz, 0.17, -0.06);
      this.solids.push({ x0: x - 0.19, x1: x + 0.19, z0: z - 0.19, z1: z + 0.19, y0: y, y1: y + 0.5, scav: true });
    };
    // Jim's: in the bin yard, facing whoever has just been thrown out. (Not by the wreck in Gallery 227 any more: the owner,
    // 2026-12-04, "I don't need the mop in here".)
    const V = P.staffVent;
    if (V) {
      stand('jim', V.x1 - 0.3, 0, V.hood.z0 - 0.42, Math.PI / 2);
    }
    // (Dave's note is on no board any more: the owner, 2026-12-04, "I don't like the note on this panel". What he has to say
    // is in his mail on the security desk's computer, src/secfiles.js.)
    // the card on screen
    const el = this.card = document.createElement('div'); el.id = 'staffNote';
    el.style.cssText = 'position:fixed;left:50%;top:44%;transform:translate(-50%,-50%) rotate(-1.5deg);width:min(78vmin,400px);aspect-ratio:1;box-shadow:0 10px 30px rgba(0,0,0,.5);pointer-events:none;opacity:0;transition:opacity .25s;z-index:30';
    document.body.appendChild(el);
    const me = this; G.staffnotes = { l: this.list, get showing() { return me.showing ? me.showing.id : null; }, texts: NOTES, facing: v => me._facing(v) };
  },
  _show(n) {
    if (this.showing === n) return;
    const was = this.showing; this.showing = n;
    if (n && (!was || was.id !== n.id)) { this.card.innerHTML = ''; const c = paper(NOTES[n.id], 520); c.style.cssText = 'width:100%;height:100%;display:block'; this.card.appendChild(c); }
    this.card.style.opacity = n ? '1' : '0';
  },
  active(k) { return !k.G.racing; },
  // The note the toy has pulled up in front of (the nearest, slow, on its level), or null. robotctl.js asks too: a note
  // the toy's nose is nearer than the board's button takes the button, so the sticky beside it can be read.
  _facing(v) {
    const G = this.k && this.k.G; if (!v || !G || G.state !== 'play' || G.cutscene) return null;
    const p = v.pos, speed = v.vel ? Math.hypot(v.vel.x, v.vel.z) : 0; if (speed > 2.5) return null;
    let at = null, best = 1.15;
    for (const n of this.list) {
      if (Math.abs(p.y - n.y) > 0.9 || Math.abs(p.x - n.x) > 1.3 || Math.abs(p.z - n.z) > 1.3) continue;
      const ahead = (p.x - n.x) * n.nx + (p.z - n.z) * n.nz, d = Math.hypot(p.x - n.x, p.z - n.z);      // in front of it
      if (ahead > 0.05 && d < best) { at = n; best = d; }
    }
    return at;
  },
  update(dt, k) {
    if (!this.solid && k.plan.stripped) { this.solid = true; for (const o of this.solids) k.plan.obstacles.push(o); }
    // Open only when asked (near(), below); put away as soon as the toy is no longer in front of it.
    if (this.showing && this._facing(k.v) !== this.showing) this._show(null);
  },
  near(v, k) {
    const n = this._facing(v); if (!n) return null;
    const open = this.showing === n;
    return { verb: open ? 'CLOSE' : 'READ', card: open ? null : ['A note', NOTES[n.id].by, 'read it'], act: () => this._read(n, k) };
  },
  _read(n, k) {
    if (this.showing === n) { this._show(null); return; }
    this._show(n); k.synth.note(700, 0.12, { type: 'triangle', vol: 0.03 });
    clue('staff:' + n.id, 'staff', NOTES[n.id].by, NOTES[n.id].text, { x: n.x + n.nx * 0.5, y: n.y, z: n.z + n.nz * 0.5 }, { paper: NOTES[n.id].paper });
    try { if (k.G.tm && k.G.tm.event) k.G.tm.event('staffnote', n.id); } catch { /* fine */ }
  },
  spots() { return placingNow() ? [] : (this.list || []).map(n => ({ kind: 'thing', id: 'staffnote-' + n.id, name: `Staff note (${NOTES[n.id].by}): ${NOTES[n.id].text.slice(0, 40)}`, x: n.x + n.nx * 0.5, y: n.y, z: n.z + n.nz * 0.5 })); },
  reset() { if (this.card) this._show(null); },
});
