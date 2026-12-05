// What the run to the ship is made of (src/baserun.js plays it): its textures, painted once on canvases, and builders for
// each kind of thing, so that a barrier is a cast concrete barrier with its hazard stripes and chips, a crate is boards
// and battens with a stencil, a robot of the base is a tracked, armoured unit with a sweeping sensor bar and a siren, and
// the loader is a forklift of a machine with a face. No light is made here: what glows is emissive or additive.
//
// Every builder returns plain geometries keyed by material name (merged by the caller where a thing never moves), or a
// Group where its parts move (a robot's sensor, the loader's forks).

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const TAU = Math.PI * 2;
let seed = 1234567;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

// ---------------------------------------------------------------- textures
const _t = {};
function canvasTex(key, w, h, draw, rx = 1, ry = 1) {
  if (_t[key]) return _t[key];
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); seed = 99 + key.length * 977; draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4;
  return (_t[key] = t);
}
const speckle = (g, w, h, n, dark, light) => { for (let i = 0; i < n; i++) { g.fillStyle = rnd() < 0.5 ? dark : light; const s = 1 + rnd() * 2.5; g.fillRect(rnd() * w, rnd() * h, s, s); } };
const chips = (g, w, h, n) => { for (let i = 0; i < n; i++) { const x = rnd() * w, y = rnd() * h, r = 2 + rnd() * 7; g.fillStyle = 'rgba(60,62,66,.55)'; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU, rr = r * (0.6 + rnd() * 0.6); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); } };
const stripes = (g, x, y, w, h, a = '#e7b21c', b = '#17181a', step = 34) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = a; g.fillRect(x, y, w, h); g.fillStyle = b; for (let s = -h; s < w + h; s += step) { g.beginPath(); g.moveTo(x + s, y + h); g.lineTo(x + s + step / 2, y + h); g.lineTo(x + s + step / 2 + h, y); g.lineTo(x + s + h, y); g.fill(); } g.restore(); };

// cast concrete: grey, mottled, chipped at the edges; a band of hazard stripes along the top, worn
export const jerseyTex = () => canvasTex('jersey', 256, 128, (g, w, h) => {
  g.fillStyle = '#8f9399'; g.fillRect(0, 0, w, h); speckle(g, w, h, 2600, 'rgba(70,72,76,.35)', 'rgba(190,192,196,.3)');
  for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(60,60,64,.35)'; g.lineWidth = 1; g.beginPath(); let x = rnd() * w, y = rnd() * h; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (rnd() - 0.5) * 30; y += rnd() * 14; g.lineTo(x, y); } g.stroke(); }
  stripes(g, 0, 10, w, 30); g.fillStyle = 'rgba(143,147,153,.5)'; for (let i = 0; i < 40; i++) g.fillRect(rnd() * w, 10 + rnd() * 30, 2 + rnd() * 8, 2 + rnd() * 5);      // worn through
  chips(g, w, h, 18); g.fillStyle = 'rgba(40,40,44,.25)'; g.fillRect(0, h - 14, w, 14);      // road dirt at the foot
}, 1, 1);
export const concreteTex = () => canvasTex('conc', 256, 256, (g, w, h) => { g.fillStyle = '#8a8e94'; g.fillRect(0, 0, w, h); speckle(g, w, h, 4000, 'rgba(70,72,76,.35)', 'rgba(185,188,192,.3)'); chips(g, w, h, 10); });
// boards, nailed, with a stencil
export const crateTex = () => canvasTex('crate', 256, 256, (g, w, h) => {
  for (let i = 0; i < 5; i++) { const y = i * h / 5; g.fillStyle = `hsl(${30 + rnd() * 8}, ${38 + rnd() * 10}%, ${42 + rnd() * 10}%)`; g.fillRect(0, y, w, h / 5); g.fillStyle = 'rgba(40,24,10,.6)'; g.fillRect(0, y, w, 2);
    for (let k = 0; k < 9; k++) { g.strokeStyle = `rgba(${rnd() < 0.5 ? '80,50,20' : '210,170,120'},.22)`; g.beginPath(); const yy = y + 4 + rnd() * (h / 5 - 8); g.moveTo(0, yy); g.bezierCurveTo(w * 0.3, yy + (rnd() - 0.5) * 6, w * 0.7, yy + (rnd() - 0.5) * 6, w, yy); g.stroke(); }
    g.fillStyle = '#2a2418'; for (const x of [10, w - 12]) { g.beginPath(); g.arc(x, y + h / 10, 2.2, 0, TAU); g.fill(); } }
  g.save(); g.translate(w / 2, h / 2); g.rotate(-0.04); g.fillStyle = 'rgba(20,20,22,.78)'; g.font = 'bold 44px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('B-9', 0, -28); g.font = 'bold 22px Impact, "Arial Black", sans-serif'; g.fillText('▲ THIS WAY UP ▲', 0, 18); g.fillStyle = 'rgba(160,30,24,.75)'; g.fillText('FRAGILE', 0, 48); g.restore();
  g.fillStyle = 'hsl(33, 40%, 46%)'; for (let x = 30; x < w; x += 46) g.fillRect(x, h / 2 - 60, 4, 120);      // a stencil's bridges, the board showing through
});
export const battenTex = () => canvasTex('batten', 64, 64, (g, w, h) => { g.fillStyle = '#6d4a26'; g.fillRect(0, 0, w, h); speckle(g, w, h, 300, 'rgba(40,24,10,.4)', 'rgba(160,120,70,.3)'); });
// corrugated steel, a hazard band at the foot, KEEP CLEAR
export const corrugTex = () => canvasTex('corrug', 256, 256, (g, w, h) => {
  for (let x = 0; x < w; x++) { const v = 0.5 + 0.5 * Math.sin(x / w * TAU * 8); g.fillStyle = `rgb(${88 + v * 70},${94 + v * 70},${102 + v * 70})`; g.fillRect(x, 0, 1, h); }
  speckle(g, w, h, 900, 'rgba(60,40,30,.25)', 'rgba(220,220,230,.15)');
  for (let i = 0; i < 14; i++) { g.fillStyle = 'rgba(120,70,40,.18)'; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 4, 8 + rnd() * 30); }      // rust runs
  stripes(g, 0, h - 34, w, 34); g.fillStyle = 'rgba(240,240,236,.85)'; g.font = 'bold 30px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.fillText('KEEP CLEAR', w / 2, h * 0.55);
});
// a track's tread: lugs
export const treadTex = () => canvasTex('tread', 64, 64, (g, w, h) => { g.fillStyle = '#1a1c1f'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 16) { g.fillStyle = '#3a3e44'; g.fillRect(x + 2, 0, 9, h); g.fillStyle = '#4c5158'; g.fillRect(x + 2, 0, 9, 3); } }, 6, 1);
export const armTex = () => canvasTex('arm', 256, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#c8261e' : '#ecebe6'; g.fillRect(i * w / 8, 0, w / 8, h); } g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(0, h - 6, w, 6); });
export const hazTex = () => canvasTex('haz', 128, 32, (g, w, h) => stripes(g, 0, 0, w, h), 4, 1);
// The loader's lane: big chevrons pointing down it (u along the lane, +u the way it charges), worn yellow on clear; and its
// safe bay: a hatched border, the middle clear, and the outline of a little car in it (a parking bay for the toy).
export const laneTex = () => canvasTex('lane', 512, 256, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = 'rgba(232,180,28,.92)'; g.fillRect(0, 6, w, 12); g.fillRect(0, h - 18, w, 12);      // the lane's edge lines
  for (let i = 0; i < 2; i++) { const x = 60 + i * 256; g.beginPath(); g.moveTo(x, 40); g.lineTo(x + 110, h / 2); g.lineTo(x, h - 40); g.lineTo(x + 52, h - 40); g.lineTo(x + 162, h / 2); g.lineTo(x + 52, 40); g.closePath(); g.fill(); }
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(0,0,0,${0.2 + rnd() * 0.5})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 10, 2 + rnd() * 4); }      // worn by its tracks
}, 1, 1);
export const bayTex = () => canvasTex('bay', 256, 128, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  const b = 16; stripes(g, 0, 0, w, b, '#e7b21c', 'rgba(0,0,0,0)', 22); stripes(g, 0, h - b, w, b, '#e7b21c', 'rgba(0,0,0,0)', 22); stripes(g, 0, 0, b, h, '#e7b21c', 'rgba(0,0,0,0)', 22); stripes(g, w - b, 0, b, h, '#e7b21c', 'rgba(0,0,0,0)', 22);
  g.strokeStyle = 'rgba(240,240,232,.85)'; g.lineWidth = 5; g.beginPath(); g.roundRect ? g.roundRect(w / 2 - 40, h / 2 - 22, 80, 44, 10) : g.rect(w / 2 - 40, h / 2 - 22, 80, 44); g.stroke();      // a little car, parked
  for (const [x, y] of [[-26, -26], [26, -26], [-26, 26], [26, 26]]) { g.fillStyle = 'rgba(240,240,232,.85)'; g.fillRect(w / 2 + x - 8, h / 2 + y - 4, 16, 8); }
}, 1, 1);
export const grateTex = () => canvasTex('grate', 128, 64, (g, w, h) => { g.fillStyle = '#0d0f12'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a4f56'; g.fillRect(0, 0, w, 5); g.fillRect(0, h - 5, w, 5); g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h); for (let x = 12; x < w - 6; x += 11) g.fillRect(x, 5, 4, h - 10); });

// The signs on the walls, one atlas: a cell per sign, 256 x 96; `signCell(i)` its uv rectangle.
export const SIGNS = ['TUNNEL 1', 'B-9 →', 'HANGAR →', 'NO ENTRY', 'LEVEL B-9', 'CONCOURSE', 'SERVICE WAY', 'KEEP LEFT', '40', '80', '120', '160'];
export const signTex = () => canvasTex('signs', 1024, 384, (g) => {
  SIGNS.forEach((t, i) => { const x = (i % 4) * 256, y = Math.floor(i / 4) * 128;
    g.clearRect(x, y, 256, 128);
    const plate = /^\d+$/.test(t); if (plate) { g.fillStyle = '#e2ad1b'; g.fillRect(x + 64, y + 18, 128, 92); g.fillStyle = '#16171a'; g.font = 'bold 64px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + 128, y + 66); return; }
    g.fillStyle = 'rgba(24,26,30,.86)'; g.font = 'bold 50px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x + 128, y + 66, 236);
    g.globalCompositeOperation = 'destination-out'; for (let s = x + 40; s < x + 240; s += 52) g.fillRect(s, y + 30, 3, 70); g.globalCompositeOperation = 'source-over';
  });
});
export const signCell = i => { const c = i % 4, r = Math.floor(i / 4); return [c / 4, 1 - (r + 1) / 3, (c + 1) / 4, 1 - r / 3]; };
// a lit room seen through a window: shelves, a lamp, a desk, crates, green from a jar
export const roomTex = (n = 0) => canvasTex('room' + n, 256, 160, (g, w, h) => {
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#3a3424'); bg.addColorStop(1, '#16140f'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
  const lamp = g.createRadialGradient(w * 0.6, h * 0.2, 4, w * 0.6, h * 0.2, w * 0.6); lamp.addColorStop(0, 'rgba(255,220,150,.9)'); lamp.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = lamp; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1c1a14'; g.fillRect(0, h * 0.72, w, h * 0.28);      // the floor beyond
  g.fillStyle = '#2a261c'; for (let i = 0; i < 4; i++) g.fillRect(12, 20 + i * 26, 70, 4);      // shelves
  for (let i = 0; i < 14; i++) { g.fillStyle = ['#6a5a3a', '#4a5a6a', '#8a3a2a', '#5a6a3a'][i % 4]; g.fillRect(14 + (i % 5) * 13, 6 + Math.floor(i / 5) * 26, 10, 14); }
  if (n % 2 === 0) { const j = g.createRadialGradient(w * 0.82, h * 0.6, 2, w * 0.82, h * 0.6, 40); j.addColorStop(0, 'rgba(110,255,150,.95)'); j.addColorStop(1, 'rgba(110,255,150,0)'); g.fillStyle = j; g.fillRect(w * 0.6, h * 0.3, w * 0.4, h * 0.6); g.fillStyle = 'rgba(150,255,180,.8)'; g.fillRect(w * 0.79, h * 0.42, 14, 34); }
  else { g.fillStyle = '#5a4a32'; g.fillRect(w * 0.42, h * 0.55, 90, 30); g.fillStyle = '#2a2a30'; g.fillRect(w * 0.5, h * 0.36, 34, 24); g.fillStyle = 'rgba(120,200,255,.7)'; g.fillRect(w * 0.51, h * 0.38, 30, 18); }
  g.fillStyle = '#3a2a18'; g.fillRect(w * 0.18, h * 0.6, 40, 34); g.fillRect(w * 0.26, h * 0.52, 30, 22);      // crates
});

// ---------------------------------------------------------------- geometry
const uvRemap = (geo, fu, fv) => { const p = geo.attributes.position, uv = geo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, fu(p.getX(i), p.getY(i), p.getZ(i)), fv(p.getX(i), p.getY(i), p.getZ(i))); uv.needsUpdate = true; return geo; };
const B = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
const plain = g => { const q = g.index ? g.toNonIndexed() : g; for (const n of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(n)) q.deleteAttribute(n); if (!q.attributes.uv) q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)); return q; };
export const merge = list => mergeGeometries(list.map(plain), false);

// A cast concrete barrier of length L along local z, its foot at y 0: the safety-shape profile.
export function jerseyGeo(L) {
  const s = new THREE.Shape(); const P = [[-0.31, 0], [-0.31, 0.08], [-0.24, 0.3], [-0.11, 0.84], [0.11, 0.84], [0.24, 0.3], [0.31, 0.08], [0.31, 0]];
  s.moveTo(...P[0]); for (const p of P.slice(1)) s.lineTo(...p);
  const g = new THREE.ExtrudeGeometry(s, { depth: L, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.015, bevelSegments: 1 }); g.translate(0, 0, -L / 2);
  return uvRemap(g, (x, y, z) => z / 1.6 + (x > 0 ? 0.5 : 0), (x, y) => 1 - y / 0.86);
}
// A crate of side s: its boards (crate material) and its battens and braces (batten material).
export function crateGeos(s, x = 0, y = 0, z = 0, ry = 0) {
  const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, y + s / 2, z), t = 0.035, e = s / 2;
  const core = B(s - 0.02, s - 0.02, s - 0.02).applyMatrix4(m);
  const bat = [];
  for (const a of [-1, 1]) for (const b of [-1, 1]) { bat.push(B(t, s, t, a * (e - t / 2), 0, b * (e - t / 2)), B(s, t, t, 0, a * (e - t / 2), b * (e - t / 2)), B(t, t, s, a * (e - t / 2), b * (e - t / 2), 0)); }
  for (const f of [-1, 1]) { const d = B(t * 0.9, Math.hypot(s, s) * 0.92, t * 0.9, 0, 0, 0); d.rotateZ(Math.PI / 4 * f); d.translate(0, 0, f * (e + 0.004)); bat.push(d); }      // a brace across two faces
  return { core, battens: merge(bat).applyMatrix4(m) };
}
// The tracked base security unit, about 0.9 m long: returns { group, parts: { sensor, siren, sirenFan, eye, body } }.
export function robotModel(M) {
  const grp = new THREE.Group(), body = new THREE.Group(); grp.add(body);
  const dark = [], yel = [], steel = [], haz = [], tread = [];
  for (const s of [-1, 1]) {
    const tr = B(0.8, 0.22, 0.17, 0, 0.12, s * 0.27); tread.push(tr);
    for (const x of [-0.4, 0.4]) { const c = new THREE.CylinderGeometry(0.11, 0.11, 0.17, 14); c.rotateX(Math.PI / 2); c.translate(x, 0.12, s * 0.27); tread.push(c); }
    for (let i = 0; i < 4; i++) { const w = new THREE.CylinderGeometry(0.075, 0.075, 0.18, 10); w.rotateX(Math.PI / 2); w.translate(-0.27 + i * 0.18, 0.1, s * 0.27); steel.push(w); }
    steel.push(B(0.7, 0.05, 0.03, 0, 0.27, s * 0.36));      // the skirt over the track
  }
  yel.push(B(0.66, 0.3, 0.46, -0.02, 0.38, 0));
  { const gl = B(0.3, 0.05, 0.46, 0, 0, 0); gl.rotateZ(-0.62); gl.translate(0.37, 0.43, 0); yel.push(gl); }      // the sloped glacis plate at the front
  haz.push(B(0.67, 0.07, 0.47, -0.02, 0.5, 0));
  dark.push(B(0.42, 0.22, 0.38, -0.08, 0.64, 0), B(0.12, 0.08, 0.4, 0.2, 0.62, 0));
  for (const s of [-1, 1]) { steel.push(B(0.36, 0.06, 0.06, 0.32, 0.46, s * 0.27), B(0.05, 0.14, 0.12, 0.5, 0.46, s * 0.27)); }      // the grabber arms
  steel.push(B(0.02, 0.3, 0.02, -0.2, 0.9, 0.12));      // an aerial
  for (const [list, mat] of [[dark, M.dark], [yel, M.yel], [steel, M.steel], [haz, M.haz], [tread, M.tread]]) { const m = new THREE.Mesh(merge(list), mat); body.add(m); }
  // the sensor bar across its front, and the red dot that sweeps along it
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.07, 0.34), M.glass); bar.position.set(0.15, 0.68, 0); body.add(bar);
  const eye = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.05, 0.08), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 0.15, 0.08) })); eye.position.set(0.18, 0.68, 0); body.add(eye);
  // the siren on top: a dome and a fan of light that turns while it chases
  const siren = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8, 0, TAU, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.06, 0.04) })); siren.position.set(-0.08, 0.75, 0); body.add(siren);
  const sirenFan = new THREE.Group(); sirenFan.position.set(-0.08, 0.79, 0); body.add(sirenFan);
  for (const a of [0, Math.PI]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.35), M.sirenBeam); p.position.set(Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7); p.rotation.y = -a; sirenFan.add(p); }
  sirenFan.visible = false;
  return { group: grp, body, eye, siren, sirenFan, bar };
}
// The loader: a forklift of a machine four metres high, a cab with two round lamps for eyes, a mast with forks that rise
// and fall, a beacon, an exhaust stack. { group, body, forks, eyes, beacon, exhaust }
export function loaderModel(M) {
  const grp = new THREE.Group(), body = new THREE.Group(); grp.add(body);
  const yel = [], dark = [], steel = [], haz = [], tyre = [];
  // chassis, counterweight, wheels (x forward)
  yel.push(B(2.2, 0.9, 1.9, -0.2, 0.85, 0), B(0.8, 1.3, 1.9, -1.1, 1.05, 0));
  haz.push(B(2.22, 0.18, 1.92, -0.2, 0.42, 0), B(0.82, 0.2, 1.92, -1.1, 1.62, 0));
  for (const x of [-1.0, 0.7]) for (const s of [-1, 1]) { const t = new THREE.CylinderGeometry(0.48, 0.48, 0.36, 18); t.rotateX(Math.PI / 2); t.translate(x, 0.48, s * 1.02); tyre.push(t); const h = new THREE.CylinderGeometry(0.22, 0.22, 0.38, 12); h.rotateX(Math.PI / 2); h.translate(x, 0.48, s * 1.02); yel.push(h); }
  // the cab, its roof and posts
  dark.push(B(1.0, 1.2, 1.4, -0.3, 1.9, 0));
  for (const [x, s] of [[0.2, -1], [0.2, 1], [-0.8, -1], [-0.8, 1]]) steel.push(B(0.08, 1.3, 0.08, x, 2.15, s * 0.68));
  yel.push(B(1.2, 0.1, 1.55, -0.3, 2.82, 0));
  // the mast at the front, and the exhaust stack behind
  for (const s of [-1, 1]) steel.push(B(0.16, 3.6, 0.16, 1.05, 1.8, s * 0.55));
  steel.push(B(0.12, 0.16, 1.3, 1.05, 3.55, 0));
  dark.push(new THREE.CylinderGeometry(0.09, 0.11, 1.2, 10).translate(-1.3, 2.3, 0.6));
  for (const [list, mat] of [[yel, M.yel], [dark, M.dark], [steel, M.steel], [haz, M.haz], [tyre, M.tread]]) body.add(new THREE.Mesh(merge(list), mat));
  // the forks on their carriage: they rise and fall
  const forks = new THREE.Group(); forks.position.set(1.18, 0.4, 0); body.add(forks);
  forks.add(new THREE.Mesh(merge([B(0.12, 0.9, 1.3, 0, 0.45, 0), B(1.4, 0.08, 0.16, 0.7, 0.04, -0.4), B(1.4, 0.08, 0.16, 0.7, 0.04, 0.4)]), M.steel));
  // two round lamps for eyes on the cab's front, and lids that close when it is stunned
  const eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(0.15, 18), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 0.05, 0.03) })); e.position.set(0.21, 2.05, s * 0.33); e.rotation.y = Math.PI / 2; body.add(e); eyes.push(e);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.17, 0.34), M.yel); lid.position.set(0.22, 2.3, s * 0.33); body.add(lid); e.userData.lid = lid; }
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8, 0, TAU, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.25, 0.02) })); beacon.position.set(-0.3, 2.87, 0); body.add(beacon);
  const exhaust = new THREE.Vector3(-1.3, 2.95, 0.6);
  return { group: grp, body, forks, eyes, beacon, exhaust };
}
// a barrier arm's post (its cabinet), the arm, a lamp at its tip. Arm along local z from the post.
export function armGeos(L) {
  const post = merge([B(0.26, 0.9, 0.26, 0, 0.45, -L / 2 - 0.13), B(0.3, 0.06, 0.3, 0, 0.93, -L / 2 - 0.13)]);
  const arm = new THREE.CylinderGeometry(0.035, 0.035, L, 10); arm.rotateX(Math.PI / 2); arm.translate(0, 0.72, 0);
  uvRemap(arm, (x, y, z) => (z + L / 2) / L * 4, (x, y) => (y - 0.69) / 0.06);
  const weight = B(0.16, 0.16, 0.28, 0, 0.72, -L / 2 - 0.42);
  return { post, arm, weight, tip: new THREE.Vector3(0, 0.72, L / 2 - 0.05) };
}
