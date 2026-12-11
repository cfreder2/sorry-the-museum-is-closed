// The craft: the saucer of the finale, sixteen metres across, with the look of the small one on the pedestal in
// Sub-level 9 (buildSaucer in src/garage.js), done properly. One shape, made here, for both places it is seen:
//
//   buildCraftBody()   the craft as it stands in the hangar under Butler Field (src/finale.js): a silver lens of a hull,
//                      a tall glass dome the colour of shallow water, a dark rim band with its ring of lamps, four legs,
//                      the ramp, and inside the low cabin round the pedestal of controls, its two seats. Its own frame:
//                      the origin is the foot of the legs, the door and its ramp face -x, and the shapes are CRAFT in
//                      src/finaleplan.js, where its collision in the hangar is too.
//   buildCraft()       the same craft for the voyage (src/voyage.js) and the Moon (src/moon.js), with the cabin the flight
//                      needs fitted inside that hull: the cabin is the round well under the dome, its floor the craft's
//                      floor, its wall the hull's own depth (the glass begins where the wall stops, so the whole dome is
//                      the window), the five pads of the craft's call on the pedestal, the art it is carrying round the
//                      wall, and a passage from the well out to the door, along the slot the hull has there. Its frame:
//                      the cabin floor at y = 0, forward -z, the door and the ramp at -x, the legs reaching down to
//                      y = -LEG. The Moon's plan (src/moon.js) is built to these numbers.
//
// (It was two crafts: the voyage drew a taller one of its own, with a band of windows, and it changed shape on the way to the
// Moon. The hangar's is the better ship.)

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MOTIF } from './motif.js';
import { CRAFT as HC, hullY } from './finaleplan.js';
import { CABIN, hangSpots, fitIn, recessFrame, cabinSolids, cabinClear, passRoof } from './cabinlayout.js';
export { fitIn };

const TAU = Math.PI * 2;
// The voyage's numbers, from the hangar's (src/finaleplan.js CRAFT, heights there off the foot of the legs).
export const CRAFT = {
  LEG: HC.floor,               // the floor stands this high over the ground on its legs
  R: HC.R,                     // the rim
  PIT: CABIN.PIT,              // the cabin's wall, round under the dome (src/cabinlayout.js)
  SILL: HC.domeY - HC.floor,   // how high it is: where the glass begins
  DOOR: HC.door,               // half the angle of the slot the door and the passage are in
  HINGE: HC.R - 0.4,           // the ramp's hinge, out along -x at floor height
  RUN: HC.rampLen,             // how far out the ramp reaches, down at the ground
  RAMP_W: HC.rampW,
};
const DOOR_T = Math.PI * 1.5;  // three's angles run from +z towards +x: the door, at -x, is three quarters round

const glow = (r, g, b) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });
const canvas = (w, h, draw) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'); draw(c, w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { tex: t, ctx: c, cv, w, h }; };
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0, ...o });
// A ring of tube round the craft's axis at radius r, height y, leaving the doorway's slot open (or whole: door = false).
class Arc extends THREE.Curve {
  constructor(r, y, a0, a1) { super(); this.r = r; this.y = y; this.a0 = a0; this.a1 = a1; }
  getPoint(t, out = new THREE.Vector3()) { const a = this.a0 + (this.a1 - this.a0) * t; return out.set(Math.sin(a) * this.r, this.y, Math.cos(a) * this.r); }
}
const ringOf = (r, y, tube, mat, door = true, seg = 160) => { const g0 = door ? DOOR_T + HC.door + 0.03 : 0, g1 = door ? DOOR_T + TAU - HC.door - 0.03 : TAU; return new THREE.Mesh(new THREE.TubeGeometry(new Arc(r, y, g0, g1), seg, tube, 6, !door), mat); };

// ---------------------------------------------------------------- the craft, as the hangar has it --
export function buildCraftBody() {
  const C = HC, g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.name = 'the craft';
  // The hull's plating, round it (u) and along its profile (v): staggered panels of a few widths, each a shade of its own,
  // rivet rows on the seams, a few darker access hatches, streaks of wear; and on the same layout what glows (the
  // emissive map): the base self-light of polished metal under the hangar's lamps, and a thin cold line in two of the
  // seams, with now and then a short run of the visitors' marks, so the hull reads as made, not turned.
  const PW = 2048, PH = 512, rnd = (() => { let a = 9; return () => (a = (a * 16807) % 2147483647) / 2147483647; })(), seams = [0.18, 0.38, 0.6, 0.8];
  const cells = [];
  for (let r = 0; r <= seams.length; r++) { const y0 = (r ? seams[r - 1] : 0) * PH, y1 = (r < seams.length ? seams[r] : 1) * PH; let x = 0; const n = [48, 40, 32, 28, 24][r]; while (x < PW) { const w = PW / n * (0.7 + rnd() * 0.6); cells.push([x, y0, Math.min(w, PW - x), y1 - y0, rnd()]); x += w; } }
  const panel = canvas(PW, PH, (c, w, h) => {
    c.fillStyle = '#c4ccd2'; c.fillRect(0, 0, w, h);
    for (const [x, y, cw, ch, q] of cells) { const l = 72 + q * 14; c.fillStyle = `hsl(205, 8%, ${l}%)`; c.fillRect(x + 1, y + 1, cw - 2, ch - 2); if (q > 0.9) { c.fillStyle = 'rgba(40,48,56,.35)'; c.fillRect(x + cw * 0.2, y + ch * 0.25, cw * 0.6, ch * 0.5); c.strokeStyle = 'rgba(20,24,28,.55)'; c.strokeRect(x + cw * 0.2, y + ch * 0.25, cw * 0.6, ch * 0.5); } }
    c.strokeStyle = 'rgba(28,34,40,.7)'; c.lineWidth = 2.5; for (const [x, y, cw, ch] of cells) c.strokeRect(x, y, cw, ch);
    c.fillStyle = 'rgba(44,52,60,.65)'; for (const sy of seams) for (let x = 6; x < w; x += 14) { c.beginPath(); c.arc(x, sy * h - 5, 1.6, 0, 7); c.fill(); c.beginPath(); c.arc(x, sy * h + 5, 1.6, 0, 7); c.fill(); }
    for (let i = 0; i < 260; i++) { const x = rnd() * w, y = rnd() * h, l = 20 + rnd() * 80; c.strokeStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '30,36,42'},${0.04 + rnd() * 0.06})`; c.lineWidth = 1 + rnd() * 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + l, y + (rnd() - 0.5) * 4); c.stroke(); }
  }).tex;
  const shine = canvas(PW, PH, (c, w, h) => {
    c.fillStyle = '#2f373e'; c.fillRect(0, 0, w, h);
    for (const [x, y, cw, ch, q] of cells) { c.fillStyle = `rgba(255,255,255,${0.02 + q * 0.05})`; c.fillRect(x + 2, y + 2, cw - 4, ch - 4); }
    for (const sy of [seams[1], seams[3]]) { c.fillStyle = '#3f8ea0'; c.fillRect(0, sy * h - 1, w, 2); }      // (a thin cold line: it had a halo twelve texels wide, and close to it the hull read as a bar of glare)
    c.fillStyle = '#9dffbe'; for (let i = 0; i < 9; i++) { const x0 = (i + 0.3) * w / 9, y0 = seams[2] * h + 14; for (let j = 0; j < 6; j++) { const kk = (i * 7 + j * 3) % 5; c.fillRect(x0 + j * 16, y0 + (kk % 2) * 6, 10, kk > 2 ? 10 : 4); } }
  }).tex;
  panel.wrapS = shine.wrapS = THREE.RepeatWrapping;
  const hull = new THREE.MeshStandardMaterial({ color: 0xffffff, map: panel, roughness: 0.26, metalness: 0.72, emissive: 0xffffff, emissiveMap: shine, emissiveIntensity: 0.6, side: THREE.DoubleSide });
  const dark = new THREE.MeshStandardMaterial({ color: 0x23282e, roughness: 0.45, metalness: 0.6, emissive: 0x15191d, emissiveIntensity: 0.6, side: THREE.DoubleSide });
  const door = DOOR_T, gap = C.door;
  const lathe = (pts, mat, cut = true) => { const geo = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 96, cut ? door + gap : 0, cut ? TAU - 2 * gap : TAU); const m = new THREE.Mesh(geo, mat); body.add(m); return m; };
  // underneath: the skirt from the belly out, then the lower hull to the rim
  lathe([[C.bellyR, C.belly], [4.6, C.belly + 0.38], [C.skirtR, C.skirtY]], hull, false);
  lathe([[C.skirtR, C.skirtY], [7.2, 2.2], [7.8, 2.36], [C.R, C.rimLow]], hull);
  lathe([[C.R, C.rimLow], [C.R + 0.08, C.rimLow + 0.05], [C.R + 0.08, C.rim - 0.05], [C.R, C.rim]], dark);
  // light along the rim band's two edges, cold white; under the craft a ring of the visitors' green round the belly and a
  // fainter one out on the skirt, so that from below it is a lit thing, not a lid
  // (toned down, the owner, 2026-12-05: at the rim the edges and the lamps were one blown-out band. Each is a thin line of
  // light now, under the bloom's threshold but for the lamps themselves.)
  const edgeLit = glow(0.45, 0.72, 0.85), greenLit = glow(0.16, 0.95, 0.45), greenDim = glow(0.08, 0.45, 0.25);
  body.add(ringOf(C.R + 0.105, C.rimLow + 0.07, 0.025, edgeLit), ringOf(C.R + 0.105, C.rim - 0.07, 0.025, edgeLit));      // (5 mm clear of the band: at R + 0.1 the tube's inner face lay in the band's)
  body.add(ringOf(C.bellyR + 0.55, C.belly + 0.16, 0.06, greenLit, false), ringOf(C.skirtR - 0.15, C.skirtY - 0.03, 0.045, greenDim, false), ringOf(7.6, 2.31, 0.03, greenDim));
  const up = []; for (let i = 0; i <= 14; i++) { const r = C.R - (C.R - C.domeR) * i / 14; up.push([r, hullY(r)]); }
  lathe(up, hull);
  // the dome, glass, with a frame round its foot
  const dome = new THREE.Mesh(new THREE.SphereGeometry(C.domeR, 48, 20, 0, TAU, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x9fe8ff, roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.24, emissive: 0x3fb6d8, emissiveIntensity: 0.3, depthWrite: false }));
  dome.scale.y = (C.top - C.domeY) / C.domeR; dome.position.y = C.domeY; dome.renderOrder = 5; body.add(dome);
  const foot = new THREE.Mesh(new THREE.TorusGeometry(C.domeR, 0.09, 8, 64), dark); foot.rotation.x = Math.PI / 2; foot.position.y = C.domeY + 0.02; body.add(foot);
  // the dome's ribs, eight, from its foot to a crown ring, and on the crown a short mast with a beacon
  { const ribs = [], H = C.top - C.domeY, crownR = 0.5, phTop = Math.PI / 2 - 0.14;
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2, pts = []; for (let j = 0; j <= 16; j++) { const ph = j / 16 * phTop, rr = C.domeR * Math.cos(ph) + 0.015, yy = C.domeY + H * Math.sin(ph); pts.push(new THREE.Vector3(Math.sin(a) * rr, yy, Math.cos(a) * rr)); } ribs.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.035, 5, false)); }
    body.add(new THREE.Mesh(mergeGeometries(ribs), dark));
    const crown = new THREE.Mesh(new THREE.TorusGeometry(crownR, 0.05, 6, 24), dark); crown.rotation.x = Math.PI / 2; crown.position.y = C.domeY + H * Math.sin(phTop); body.add(crown);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.55, 8), dark); mast.position.y = C.top + 0.22; body.add(mast);
    const bea = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), glow(2.4, 0.35, 0.25)); bea.position.y = C.top + 0.52; body.add(bea); }
  // the doorway's sides, and its sill
  for (const s of [-1, 1]) {
    const a = door + s * gap, j = new THREE.Mesh(new THREE.BoxGeometry(0.08, C.rim + 0.6 - C.rimLow, C.R - C.cabinR + 0.4), dark);
    j.position.set(Math.sin(a) * (C.R + C.cabinR) / 2, (C.rimLow + C.rim + 0.6) / 2, Math.cos(a) * (C.R + C.cabinR) / 2); j.rotation.y = a; body.add(j);
  }
  // the cabin inside it (buildCabin, below): the same here as on the voyage and the Moon
  const cab = buildCabin(dark); cab.cabin.position.y = C.floor; g.add(cab.cabin);
  // the port underneath, where the beam comes from
  const port = new THREE.Mesh(new THREE.CircleGeometry(2.0, 40), glow(0.14, 0.7, 0.4)); port.rotation.x = Math.PI / 2; port.position.y = C.belly - 0.01; body.add(port);
  const portRim = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.08, 6, 48), dark); portRim.rotation.x = Math.PI / 2; portRim.position.y = C.belly - 0.02; body.add(portRim);
  // rim lamps
  const n = 30, lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), n);      // (each a lamp of its own: bigger, they ran together)
  { const M4 = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(1, 1, 1), c = new THREE.Color(1, 1, 1); for (let i = 0; i < n; i++) { const a = door + gap + 0.12 + (TAU - 2 * gap - 0.24) * i / (n - 1); lamps.setMatrixAt(i, M4.compose(V.set(Math.sin(a) * (C.R + 0.24), (C.rimLow + C.rim) / 2, Math.cos(a) * (C.R + 0.24)), Q, S)); lamps.setColorAt(i, c); } }
  lamps.frustumCulled = false; body.add(lamps);
  // legs, clear of the doorway (each in a group of its own, so that the flight can draw it up into the hull: setLegs)
  const legs = [], legChrome = new THREE.MeshStandardMaterial({ color: 0xdfe6ea, roughness: 0.12, metalness: 0.95, emissive: 0x4a545c, emissiveIntensity: 0.6 });
  for (const a of [Math.PI / 4, 3 * Math.PI / 4, 5 * Math.PI / 4, 7 * Math.PI / 4]) {
    const leg = new THREE.Group(), fx = Math.cos(a), fz = Math.sin(a), top = new THREE.Vector3(fx * (C.legR - 1.1), C.belly + 0.6, fz * (C.legR - 1.1)), ft = new THREE.Vector3(fx * C.legR, 0.18, fz * C.legR);
    // a housing out of the hull, a polished piston out of that, a knuckle at each end, and a foot with a ring of amber light
    const dir = top.clone().sub(ft).normalize(), up = new THREE.Vector3(0, 1, 0), len = top.distanceTo(ft), mid = ft.clone().addScaledVector(dir, len * 0.45);
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, len * 0.58, 12), dark); housing.position.copy(mid).addScaledVector(dir, len * 0.29); housing.quaternion.setFromUnitVectors(up, dir); leg.add(housing);
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, len * 0.5, 10), legChrome); piston.position.copy(ft).addScaledVector(dir, len * 0.25); piston.quaternion.setFromUnitVectors(up, dir); leg.add(piston);
    for (const q of [mid, ft.clone().addScaledVector(dir, 0.22)]) { const kn = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), dark); kn.position.copy(q); leg.add(kn); }
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 0.18, 18), dark); pad.position.copy(ft).setY(0.09); leg.add(pad);
    const amb = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 6, 28), glow(2.2, 1.2, 0.25)); amb.rotation.x = Math.PI / 2; amb.position.copy(ft).setY(0.19); leg.add(amb);
    g.add(leg); legs.push(leg);
  }
  // the ramp: hinged at the sill; down, it lies at its slope to the floor; up, it is drawn level and slid into the hull
  const rampG = new THREE.Group(), Lr = Math.hypot(C.rampLen, C.floor - 0.02);
  let th = Math.atan2(C.floor - 0.02, C.rampLen), rampU = 0;
  rampG.position.set(-(C.R - 0.4), C.floor, 0); g.add(rampG);
  const plank = new THREE.Group(); rampG.add(plank);
  // its tread: ribs across it. Nothing on it points.
  const ribs = canvas(64, 64, (c, w, h) => { c.fillStyle = '#20242a'; c.fillRect(0, 0, w, h); c.fillStyle = '#9aa3ab'; c.fillRect(8, 5, 16, h - 10); c.fillStyle = '#0c0e11'; c.fillRect(24, 5, 5, h - 10); }).tex; ribs.wrapS = ribs.wrapT = THREE.RepeatWrapping; ribs.repeat.set(Math.round(Lr / 0.3), 1);
  const top = new THREE.Mesh(new THREE.BoxGeometry(Lr, 0.12, C.rampW), [dark, dark, new THREE.MeshStandardMaterial({ color: 0x8a949c, map: ribs, roughness: 0.6, metalness: 0.4, emissive: 0x2a3036, emissiveIntensity: 0.6 }), dark, dark, dark]);
  top.position.set(-Lr / 2, -0.06, 0); plank.add(top);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(Lr - 0.006, 0.06, 0.076), glow(0.95, 0.72, 0.2)); e.position.set(-Lr / 2, 0.01, s * (C.rampW / 2 - 0.041)); plank.add(e); }      // (its glowing edges just inside the plank's own faces)
  const setRamp = u => {      // 0: down; 1: stowed
    rampU = u; const a = Math.min(1, u * 2), b = Math.max(0, u * 2 - 1);
    plank.rotation.z = th * (1 - a); plank.position.set(Lr * b, -0.3 * a, 0);
  };
  setRamp(0);
  return {
    group: g, body, lamps, port, ramp: rampG, setRamp, dome, legs, hull, dark, ...cab,
    // the ramp let down to a floor this much further below the legs' foot (the hangar's craft hovers: src/finaleplan.js HOVER)
    rampDrop(d) { th = Math.asin(Math.min(0.95, (C.floor - 0.02 + d) / Lr)); setRamp(rampU); },
    // 1: standing on them; 0: drawn up into the hull (in flight)
    setLegs(k) { for (const l of legs) l.position.y = (1 - Math.max(0, Math.min(1, k))) * 1.45; },
  };
}

// ---------------------------------------------------------------- the craft, for the voyage --
export function buildCraft() {
  const C = CRAFT, g = new THREE.Group(); g.name = 'craft';
  const B = buildCraftBody(); B.group.position.y = -HC.floor; g.add(B.group);
  B.setRamp(1);      // (stowed: in flight the ramp is in, until the landing lets it down. Built down, it stuck out all the way to the Moon: the owner, 2026-12-04)
  const cabin = B.cabin;
  const light = new THREE.PointLight(0xdff4ff, 14, 16, 1.6); light.position.set(0, 2.4, 0); cabin.add(light);      // (the voyage's own: the hangar has its lamps)
  const N = B.lamps.count, pads = B.pads;
  const door = buildDoor(B.dark); cabin.add(door.group);
  return {
    group: g, hull: B.group, cabin, lamps: B.lamps, legs: B.legs, ramp: B.ramp, pads, light, glass: B.dome.material, port: B.port, chart: B.chart,
    gallery: B.gallery, shelf: B.shelf, bay: B.bay, pilot: B.pilot, door,
    hangAt: n => hangSpots(n, C.DOOR),
    // 0: stowed, 1: down to the ground (the door at the passage's end drops into the floor ahead of the ramp, and is gone)
    setRamp(k) { k = Math.max(0, Math.min(1, k)); B.setRamp(1 - k); door.open(k); },
    // 0: drawn up, 1: standing on them
    setLegs(k) { B.setLegs(k); },
    // the lights chase round in the colours of the call; the pads glow when `lit` names one
    animate(t, lit = -1, speed = 1) {
      const c = this._c || (this._c = new THREE.Color());
      for (let i = 0; i < N; i++) { const k = 0.5 + 0.5 * Math.sin(t * 5 * speed - i * 0.6); c.set(MOTIF[(i + Math.floor(t * 2)) % 5].colour).multiplyScalar(0.5 + 2.2 * k); B.lamps.setColorAt(i, c); }
      B.lamps.instanceColor.needsUpdate = true;
      pads.forEach((p, i) => p.mesh.material.color.copy(p.base).multiplyScalar(i === lit ? 2.4 : 0.45 + 0.15 * Math.sin(t * 2 + i)));
      B.port.material.color.setRGB(0.15 + 0.05 * Math.sin(t * 3), 0.7 + 0.25 * Math.sin(t * 3), 0.4);
    },
  };
}

// The door at the passage's end, in flight (the owner, 2026-12-05: "the ship's door should let you see earth"): a hatch
// between the doorway's jambs, shut while the ramp is stowed, with a round port in it at a toy's eye. What the port shows is
// src/voyage.js's (_portal): the sky beyond the door, turned to where the Earth is. The Earth is far below the craft for the
// whole flight and a door in its side would never frame it; the sky is as good as at infinity, so a window onto it is a turn
// of the direction looked in, and the turn is chosen so the Earth's limb crosses the port. In the cabin's frame, facing +x.
function buildDoor(dark) {
  const XD = CRAFT.HINGE - 0.12, half = XD * Math.tan(CRAFT.DOOR) + 0.05, H = 0.74, g = new THREE.Group(); g.name = 'the door';
  const plate = std(0x1d2328, { roughness: 0.6, metalness: 0.7, emissive: 0x0b0e11, emissiveIntensity: 0.6 });
  const brass = std(0xb8923c, { roughness: 0.32, metalness: 0.85, emissive: 0x2a1e08, emissiveIntensity: 0.5 });
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.06, H, half * 2), dark); panel.position.set(-XD - 0.03, H / 2 - 0.04, 0); g.add(panel);
  const inset = new THREE.Mesh(new THREE.BoxGeometry(0.02, H - 0.14, half * 2 - 0.26), plate); inset.position.set(-XD + 0.005, H / 2 - 0.02, 0); g.add(inset);
  const amber = glow(0.95, 0.72, 0.2), strip = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.025, half * 2 - 0.1), amber); strip.position.set(-XD + 0.02, 0.03, 0); g.add(strip);
  const P = { y: 0.37, r: 0.25 };
  const ring = new THREE.Mesh(new THREE.TorusGeometry(P.r + 0.012, 0.034, 10, 48), brass); ring.rotation.y = Math.PI / 2; ring.position.set(-XD + 0.036, P.y, 0); g.add(ring);
  const bolts = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; bolts.push(new THREE.SphereGeometry(0.014, 8, 6).translate(-XD + 0.022, P.y + Math.cos(a) * (P.r + 0.07), Math.sin(a) * (P.r + 0.07))); }
  g.add(new THREE.Mesh(mergeGeometries(bolts), brass));
  // the port: its glass is what the voyage draws there; until it does, the dark of space
  const glass = new THREE.Mesh(new THREE.CircleGeometry(P.r, 48), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  glass.rotation.y = Math.PI / 2; glass.position.set(-XD + 0.024, P.y, 0); g.add(glass);
  // a glint on it (in front, additive): a soft crescent of the cabin's light up by its rim, so it reads as glass, not a hole.
  // (Faint: added over the whole port, even a tenth of a light washed the Earth out to a pale blue)
  const shine = canvas(128, 128, (c, w, h) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
    const g1 = c.createRadialGradient(w * 0.33, h * 0.3, 2, w * 0.33, h * 0.3, w * 0.42); g1.addColorStop(0, 'rgba(200,225,255,0.55)'); g1.addColorStop(0.5, 'rgba(120,160,200,0.12)'); g1.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g1; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, 7); c.fill();
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.beginPath(); c.arc(w * 0.58, h * 0.6, w * 0.47, 0, 7); c.fill();      // (cut to a crescent)
  }).tex;
  const glint = new THREE.Mesh(new THREE.CircleGeometry(P.r, 48), new THREE.MeshBasicMaterial({ map: shine, color: new THREE.Color(0.35, 0.35, 0.35), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  glint.rotation.y = Math.PI / 2; glint.position.set(-XD + 0.03, P.y, 0); glint.renderOrder = 4; g.add(glint);
  const centre = new THREE.Vector3(-XD + 0.024, P.y, 0);
  return {
    group: g, glass, centre, r: P.r, out: new THREE.Vector3(-1, 0, 0),
    open(k) { const kk = Math.min(1, k * 4); g.position.y = -kk * 0.85; g.visible = kk < 0.999; },
  };
}

// ---------------------------------------------------------------- the cabin --
// The inside of the craft, built once for both places it is seen (the hangar's craft, src/finale.js, and the voyage's), to
// the numbers in src/cabinlayout.js: the floor, with a ring path round the middle to drive along; the well's wall, a gallery
// wall, lit along its foot and its top; the passage out to the door, the books on shelves let into one wall and the lost
// things strapped in a bay let into the other; the helm at the front, a low desk the toy's camera sees over, the five pads
// on its slope and the star map standing over it as a hologram; and the frames, empty until the pictures come aboard
// (gallery.hang), each with its lamp and its plate. Lit by its own glow only (no lights). Its frame: the floor at y = 0.
const ROOF = r => hullY(r) - HC.floor;                                                                   // the hull's underside over the floor at r
const GLASS = r => CRAFT.SILL + (HC.top - HC.domeY) * Math.sqrt(Math.max(0, 1 - (r / HC.domeR) ** 2));      // the dome's
const plain = geo => { geo = geo.index ? geo.toNonIndexed() : geo; for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k); return geo; };
const tint = (geo, r, g, b) => {      // (a piece of the one glowing mesh: its colour in its vertices)
  geo = plain(geo);
  const n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([r, g, b], i * 3);
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo;
};
const MAXART = 24;
function buildCabin(dark) {
  const cabin = new THREE.Group(); cabin.name = 'the cabin';
  const PIT = CABIN.PIT, door = HC.door, DT = CABIN.DOOR_T, hinge = CRAFT.HINGE, H = CABIN.HELM, sill = CRAFT.SILL;
  const glowG = [], darkG = [], wallG = [], nookG = [];
  const arc = (r, y, a0, a1, tube, seg) => new THREE.TubeGeometry(new Arc(r, y, a0, a1), seg, tube, 5, false);
  const gap0 = DT + door + 0.02, gap1 = DT + TAU - door - 0.02;      // (round the wall, the door's gap left out)

  // ---- the floor: slate plates in rings, a ring path of brass round the middle between two lines of the visitors' green, a
  // medallion at the centre with the five colours of the call, and amber marks down the passage to the door
  const FR = HC.cabinR + 0.4, TW = 1024, m = TW / 2, px = m / FR, rnd = (() => { let a = 31; return () => (a = (a * 16807) % 2147483647) / 2147483647; })();
  const sector = (c, r0, r1, a0, a1) => { c.beginPath(); c.arc(m, m, r1 * px, a0, a1); c.arc(m, m, r0 * px, a1, a0, true); c.closePath(); };
  const floorT = canvas(TW, TW, c => {
    c.fillStyle = '#1b2127'; c.fillRect(0, 0, TW, TW);
    for (const [r0, r1, n] of [[0.95, 1.75, 16], [2.35, 3.0, 30], [3.0, PIT + 0.2, 40], [PIT + 0.2, FR, 48]]) for (let i = 0; i < n; i++) {
      const a0 = i / n * TAU + (n % 3) * 0.05, a1 = a0 + TAU / n; sector(c, r0, r1, a0, a1); c.fillStyle = `hsl(205, 9%, ${13 + rnd() * 5}%)`; c.fill();
      c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 2; c.stroke();
    }
    // the ring path
    sector(c, 1.75, 2.35, 0, TAU); c.fillStyle = '#4d4638'; c.fill();
    c.strokeStyle = 'rgba(20,16,10,.7)'; c.lineWidth = 3; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU; c.beginPath(); c.moveTo(m + Math.cos(a) * 1.8 * px, m + Math.sin(a) * 1.8 * px); c.lineTo(m + Math.cos(a) * 2.3 * px, m + Math.sin(a) * 2.3 * px); c.stroke(); }
    // the medallion
    c.fillStyle = '#262d35'; c.beginPath(); c.arc(m, m, 0.95 * px, 0, TAU); c.fill();
    c.strokeStyle = '#a8843a'; c.lineWidth = 5; for (const r of [0.92, 0.34]) { c.beginPath(); c.arc(m, m, r * px, 0, TAU); c.stroke(); }
    c.lineWidth = 2; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 0.5 : 0.86; c.beginPath(); c.moveTo(m + Math.cos(a) * 0.36 * px, m + Math.sin(a) * 0.36 * px); c.lineTo(m + Math.cos(a) * r * px, m + Math.sin(a) * r * px); c.stroke(); }
  }).tex;
  const floorG = canvas(TW, TW, c => {      // (what of it glows)
    c.fillStyle = '#0c0f12'; c.fillRect(0, 0, TW, TW);
    c.strokeStyle = '#2a8a5c'; c.lineWidth = 2.5; for (const r of [1.75, 2.35]) { c.beginPath(); c.arc(m, m, r * px, 0, TAU); c.stroke(); }
    MOTIF.forEach((nn, i) => { const a = i / 5 * TAU - Math.PI / 2; c.globalAlpha = 0.55; c.fillStyle = nn.colour; c.beginPath(); c.arc(m + Math.cos(a) * 0.62 * px, m + Math.sin(a) * 0.62 * px, 0.045 * px, 0, TAU); c.fill(); c.globalAlpha = 1; });
    c.fillStyle = '#2f9f68'; c.beginPath(); c.arc(m, m, 0.07 * px, 0, TAU); c.fill();
    c.fillStyle = '#f2b640'; for (let r = PIT + 0.4; r < FR - 0.3; r += 0.6) c.fillRect(m - r * px - 0.12 * px, m - 0.03 * px, 0.24 * px, 0.06 * px);      // (to the door: -x)
  }).tex;
  const fl = new THREE.Mesh(new THREE.CircleGeometry(FR, 72), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.5, metalness: 0.35, emissive: 0xffffff, emissiveMap: floorG, emissiveIntensity: 0.7 }));
  fl.rotation.x = -Math.PI / 2; fl.position.y = 0.004; cabin.add(fl);

  // ---- the well's wall: a gallery wall, dark blue-green cloth over a skirting with a brass line, the door's gap in it
  const wallT = canvas(128, 128, (c, w, h) => {
    c.fillStyle = '#2a3b44'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '0,0,0'},.05)`; c.fillRect(rnd() * w, rnd() * h, 1, 2 + rnd() * 3); }      // (the weave)
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, 2, h);                                                                                          // (a seam a panel)
    c.fillStyle = '#12171b'; c.fillRect(0, h * 0.94, w, h * 0.06); c.fillStyle = '#a8843a'; c.fillRect(0, h * 0.935, w, 2);                           // (the skirting)
  }).tex;
  wallT.wrapS = THREE.RepeatWrapping; wallT.repeat.set(24, 1);
  const WH = sill + 0.02;
  const wall = new THREE.CylinderGeometry(PIT, PIT, WH, 96, 1, true, gap0 - 0.02, TAU - 2 * door); wall.translate(0, WH / 2, 0);
  cabin.add(new THREE.Mesh(wall, new THREE.MeshStandardMaterial({ map: wallT, roughness: 0.9, metalness: 0, side: THREE.BackSide, emissive: 0x0e171c, emissiveIntensity: 0.8 })));
  const cap = new THREE.RingGeometry(PIT - 0.05, HC.domeR + 0.06, 96, 1, gap0 - 0.02 - Math.PI / 2, TAU - 2 * door); cap.rotateX(-Math.PI / 2); cap.translate(0, WH, 0);
  darkG.push(cap);
  // light along the wall's foot (the visitors' green) and under its top (cold white): the room's own light
  glowG.push(tint(arc(PIT - 0.035, 0.03, gap0, gap1, 0.016, 160), 0.3, 1.5, 0.85), tint(arc(PIT - 0.035, WH - 0.045, gap0, gap1, 0.02, 160), 1.15, 1.45, 1.4));
  darkG.push(arc(PIT - 0.05, WH - 0.015, gap0, gap1, 0.035, 160));      // (the cornice the light is under)

  // ---- the passage out to the door: its two walls, each up to the top of its ceiling (passRoof), the two recesses let into them
  const passMat = std(0x8c969f, { roughness: 0.6, metalness: 0.35, side: THREE.DoubleSide, emissive: 0x141a20, emissiveIntensity: 0.5 });
  const RF = CABIN.ROOF, roofY = r => passRoof(r) + RF.skin;      // (the walls' top: the lid's, outside)
  const strip = (a, ra, rb, yb) => {
    const sx = Math.sin(a), sz = Math.cos(a), pos = [], idx = [], N = Math.max(2, Math.ceil((rb - ra) / 0.4));
    for (let i = 0; i <= N; i++) { const r = ra + (rb - ra) * i / N, y = roofY(r); pos.push(sx * r, yb, sz * r, sx * r, y, sz * r); if (i < N) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return plain(geo);
  };
  const recess = {};
  for (const sg of [-1, 1]) {
    const R = sg === CABIN.SHELF.side ? CABIN.SHELF : CABIN.BAY, a = DT + sg * door;
    wallG.push(strip(a, PIT, R.r0, 0), strip(a, R.r0, R.r1, R.h), strip(a, R.r1, hinge + 0.05, 0));
    const f = recessFrame(R, door), grp = new THREE.Group(); grp.position.set(f.x, 0, f.z); grp.rotation.y = f.rotY; cabin.add(grp); grp.updateMatrix();
    const M = grp.matrix, L = f.len, D = R.depth, put = (list, geo) => list.push(plain(geo).applyMatrix4(M));
    put(nookG, new THREE.BoxGeometry(L, R.h, 0.02).translate(0, R.h / 2, -D));                                    // its back
    put(nookG, new THREE.BoxGeometry(L, 0.02, D - 0.004).translate(0, R.h, -D / 2 - 0.002));                       // its top
    for (const e of [-1, 1]) put(nookG, new THREE.BoxGeometry(0.02, R.h, D - 0.004).translate(e * L / 2, R.h / 2, -D / 2 - 0.002));     // its ends
    put(darkG, new THREE.BoxGeometry(L, 0.024, D).translate(0, 0.008, -D / 2));                                    // its floor
    // (the lining's front edges 4 mm back from the wall's face, and the floor's underside 4 mm below the lining's: in one
    // plane each, the wall and the wood flickered through each other along the opening)
    glowG.push(tint(new THREE.BoxGeometry(L - 0.06, 0.012, 0.025).translate(0, R.h - 0.02, -0.035).applyMatrix4(M), 1.7, 1.35, 0.9));      // a lamp along its top
    recess[R === CABIN.SHELF ? 'shelf' : 'bay'] = grp;
  }
  // the shelf: a board across it, halfway up; the bay: two straps across its front, amber, as the ramp's edges
  { const R = CABIN.SHELF, grp = recess.shelf;
    grp.add(new THREE.Mesh(new THREE.BoxGeometry(R.r1 - R.r0 - 0.04, 0.025, R.depth - 0.02).translate(0, 0.38, -R.depth / 2), std(0x4a3526, { roughness: 0.7, emissive: 0x1a120a, emissiveIntensity: 0.6 })));
    grp.userData.rows = [0.022, 0.395]; }
  { const R = CABIN.BAY, M = recess.bay.matrix;
    for (const y of [0.2, 0.44]) glowG.push(tint(new THREE.BoxGeometry(R.r1 - R.r0 - 0.02, 0.035, 0.012).translate(0, y, -0.012).applyMatrix4(M), 0.95, 0.66, 0.16));
    for (const e of [-1, 1]) for (const y of [0.2, 0.44]) darkG.push(plain(new THREE.BoxGeometry(0.05, 0.06, 0.03).translate(e * ((R.r1 - R.r0) / 2 - 0.03), y, -0.012)).applyMatrix4(M));      // (their buckles)
  }
  darkG.push(new THREE.BoxGeometry(0.5, 0.02, 2 * hinge * Math.tan(door)).translate(-hinge + 0.15, 0.01, 0));      // the threshold, out to the hinge

  // ---- the passage's ceiling (the owner, 2026-12-09: "I don't like how there is no ceiling here": the passage ran along the
  // slot in the hull, open to the sky over its walls). A lid from the well's cornice out over the door, at passRoof: plates
  // underneath between ribs across it, a faint glow in each, and a strip light along each side, cold white as the well's top
  // light; outside, dark, a little proud of the hull, like the doorway's jambs. The ports are still the way to see out.
  { const r0 = PIT - 0.05, r1 = hinge + 0.05, N = 24, aL = DT - door, aR = DT + door;
    const lid = dy => {      // the slot's wedge from the well to the hinge, dy over the ceiling's underside
      const pos = [], idx = [];
      for (let i = 0; i <= N; i++) { const r = r0 + (r1 - r0) * i / N, y = passRoof(r) + dy; for (const a of [aL, aR]) pos.push(Math.sin(a) * r, y, Math.cos(a) * r); if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals(); return plain(geo);
    };
    const ceilMat = std(0x56606a, { roughness: 0.7, metalness: 0.4, side: THREE.DoubleSide, emissive: 0x121a21, emissiveIntensity: 0.7 });
    cabin.add(new THREE.Mesh(lid(0), ceilMat));
    darkG.push(lid(RF.skin));      // (its top, outside)
    // the ribs across it, a plate glowing faintly between each two, and the two strip lights along it
    const pitch = 0.62, wAt = r => r * Math.sin(door);      // (half the passage's width at r)
    for (let r = PIT + 0.32; r < hinge - 0.1; r += pitch) {
      const y = passRoof(r), w = wAt(r) * 2 + 0.01;
      darkG.push(new THREE.BoxGeometry(0.06, 0.05, w).translate(-r * Math.cos(door), y - 0.025, 0));
      const rp = r + pitch / 2; if (rp < hinge - 0.35) glowG.push(tint(new THREE.PlaneGeometry(pitch - 0.2, wAt(rp) * 2 - 0.34).rotateX(Math.PI / 2).translate(-rp * Math.cos(door), passRoof(rp) - 0.006, 0), 0.11, 0.135, 0.15));
    }
    for (const s of [-1, 1]) {
      const a = DT + s * (door - 0.016), pts = [];
      for (let i = 0; i <= 8; i++) { const r = PIT + 0.08 + (hinge - 0.2 - PIT - 0.08) * i / 8; pts.push(new THREE.Vector3(Math.sin(a) * r, passRoof(r) - 0.014, Math.cos(a) * r)); }
      glowG.push(tint(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.012, 5, false), 0.85, 1.1, 1.05));
    }
    // where it meets the well (a header under the cornice) and over the door (the door is 0.74 high: the rest of the way up)
    { const y0 = passRoof(PIT), y1 = Math.max(WH, y0 + RF.skin) + 0.01; darkG.push(new THREE.BoxGeometry(0.05, y1 - y0, 2 * PIT * Math.sin(door) + 0.04).translate(-PIT, (y0 + y1) / 2, 0)); }
    { const y0 = passRoof(r1); darkG.push(new THREE.BoxGeometry(0.04, RF.skin, 2 * r1 * Math.sin(door) + 0.04).translate(-r1 * Math.cos(door), y0 + RF.skin / 2, 0)); }      // (its front edge, outside)
    { const XD = hinge - 0.12, y0 = 0.68, y1 = passRoof(XD) + RF.skin; darkG.push(new THREE.BoxGeometry(0.1, y1 - y0, 2 * XD * Math.tan(door) + 0.12).translate(-XD - 0.03, (y0 + y1) / 2, 0)); }
  }

  // ---- the helm: a low curved desk against the wall at the front, a ledge along its front and its top sloping up away from
  // you, so the toy's camera sees over it; the five pads on the slope (left to right as you face forward)
  const a0 = H.a - H.half, a1 = H.a + H.half, slopeR = 3.3, prof = [[H.r0, 0], [H.r0, H.lip], [H.ledge, H.lip], [slopeR, H.top], [H.r1, H.top], [H.r1, 0]];
  const deskMat = std(0x2b333b, { roughness: 0.6, metalness: 0.25, emissive: 0x111a22, emissiveIntensity: 0.8, side: THREE.DoubleSide });
  { const parts = [plain(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 40, a0, a1 - a0))];
    const sh = new THREE.Shape(prof.map(([r, y]) => new THREE.Vector2(r, y)));
    for (const a of [a0, a1]) parts.push(plain(new THREE.ShapeGeometry(sh).rotateY(a - Math.PI / 2)));
    cabin.add(new THREE.Mesh(mergeGeometries(parts), deskMat)); }
  glowG.push(tint(arc(H.r0 + 0.004, H.lip + 0.004, a0 + 0.01, a1 - 0.01, 0.012, 48), 0.35, 1.9, 1.0), tint(arc(H.r1 - 0.06, H.top + 0.006, a0 + 0.01, a1 - 0.01, 0.01, 48), 0.35, 1.9, 1.0), tint(arc(H.r0 - 0.01, 0.02, a0, a1, 0.014, 48), 0.3, 1.5, 0.85));
  const slope = Math.atan2(H.top - H.lip, slopeR - H.ledge), padR = 3.0, padY = H.lip + (padR - H.ledge) / (slopeR - H.ledge) * (H.top - H.lip);
  const pads = MOTIF.map((nn, i) => {
    const a = H.a - (i - 2) * 0.15, mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(nn.colour).multiplyScalar(0.55) });
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.02, 24), mat); p.rotation.set(-slope, a, 0, 'YXZ'); p.position.set(Math.sin(a) * padR, padY + 0.012, Math.cos(a) * padR); cabin.add(p);
    p.updateMatrix(); darkG.push(plain(new THREE.TorusGeometry(0.1, 0.014, 6, 24).rotateX(Math.PI / 2).applyMatrix4(p.matrix)));      // (its bezel)
    return { mesh: p, base: new THREE.Color(nn.colour) };
  });
  // ---- the star map, standing over the desk's back: a hologram the voyage draws on (src/voyage.js _chart), the course from
  // the Earth to the Moon (and, in flight, who is flying); its projector under it
  const chart = canvas(512, 512, (c, w) => drawChart(c, w));
  const hx = Math.sin(H.a), hz = Math.cos(H.a), holoR = 0.44, holoAt = new THREE.Vector3(hx * 3.02, 1.1, hz * 3.02);
  const holo = new THREE.Mesh(new THREE.CircleGeometry(holoR, 48), new THREE.MeshBasicMaterial({ map: chart.tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
  holo.position.copy(holoAt); holo.rotation.set(-0.2, H.a + Math.PI, 0, 'YXZ'); holo.renderOrder = 6; cabin.add(holo); holo.updateMatrix();
  glowG.push(tint(new THREE.TorusGeometry(holoR + 0.015, 0.008, 5, 48).applyMatrix4(holo.matrix), 0.3, 1.6, 0.9));
  const proj = new THREE.Vector3(hx * 3.3, H.top, hz * 3.3);
  darkG.push(new THREE.CylinderGeometry(0.08, 0.1, 0.053, 16).translate(proj.x, proj.y + 0.0235, proj.z));      // (its foot 3 mm down into the desk's top, not in its plane)
  glowG.push(tint(new THREE.CircleGeometry(0.06, 16).rotateX(-Math.PI / 2).translate(proj.x, proj.y + 0.052, proj.z), 0.5, 2.2, 1.2));
  // where a mouse stands at the helm (src/voyage.js): on the ledge in the middle, and aside, at its end
  const ledgeR = (H.r0 + H.ledge) / 2, pilot = { at: new THREE.Vector3(hx * ledgeR, H.lip, hz * ledgeR), yaw: H.a, aside: new THREE.Vector3(Math.sin(H.a - 0.36) * ledgeR, H.lip, Math.cos(H.a - 0.36) * ledgeR), asideYaw: H.a - 0.36 + Math.PI };

  // ---- the crown: a ring of light hung under the top of the dome on three rods
  { const y = GLASS(0.8) - 0.75;
    glowG.push(tint(new THREE.TorusGeometry(0.8, 0.025, 6, 64).rotateX(Math.PI / 2).translate(0, y, 0), 1.0, 1.5, 1.35));
    for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5, x = Math.sin(a) * 0.8, z = Math.cos(a) * 0.8, h = GLASS(0.8) - 0.05 - y; darkG.push(new THREE.CylinderGeometry(0.008, 0.008, h, 4).translate(x, y + h / 2, z)); } }

  // ---- the gallery: the frames round the wall (empty, waiting, until a picture is hung in one), a lamp over each and a
  // small plate under it. Four instanced meshes for all of them; the pictures hung are each their own (framedArt).
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const bars = new THREE.InstancedMesh(unit, FRAME, MAXART * 4), backs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), std(0x161b20, { roughness: 0.95, emissive: 0x0a2016, emissiveIntensity: 0.5 }), MAXART);
  const hoods = new THREE.InstancedMesh(unit, std(0x9a7a3a, { roughness: 0.35, metalness: 0.8, emissive: 0x2a1e08, emissiveIntensity: 0.6 }), MAXART * 3);
  const bulbs = new THREE.InstancedMesh(unit, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.85, 1.2), toneMapped: false }), MAXART);
  for (const im of [bars, backs, hoods, bulbs]) { im.frustumCulled = false; cabin.add(im); }
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), S = new THREE.Vector3(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const put = (im, i, s, lx, ly, lz, sx, sy, sz) => { Q.setFromAxisAngle(Y, s.rot); V.set(lx, ly, lz).applyQuaternion(Q).add(S.set(s.x, 0, s.z)); im.setMatrixAt(i, M4.compose(V, Q, S.set(sx, sy, sz))); };
  const slots = [], hung = [];
  const gallery = {
    slots,
    /** Lay the wall out for n pictures (sizes: [w, h] in metres each, or empty frames of a plain shape), emptying it. */
    lay(n, sizes = []) {
      this.clear(); n = Math.min(MAXART, n); slots.length = 0;
      const spots = hangSpots(Math.max(1, n), door);
      for (let i = 0; i < MAXART; i++) {
        if (i >= n) { for (let j = 0; j < 4; j++) bars.setMatrixAt(i * 4 + j, ZERO); backs.setMatrixAt(i, ZERO); for (let j = 0; j < 3; j++) hoods.setMatrixAt(i * 3 + j, ZERO); bulbs.setMatrixAt(i, ZERO); continue; }
        const s = spots[i], [w0, h0] = sizes[i] || [s.room * 0.86, s.tall * 0.86], k = fitIn(s, w0, h0), w = w0 * k, h = h0 * k, f = Math.min(0.09, 0.05 + 0.02 * Math.max(w, h));
        slots.push({ s, w, h, f });
        this.empty(i, true);
        const top = s.y + h / 2 + f, lw = Math.max(0.22, w * 0.55), ly = Math.min(top + 0.06, WH - 0.1);
        put(hoods, i * 3, s, 0, ly, 0.1, lw, 0.03, 0.055); put(hoods, i * 3 + 1, s, 0, ly + 0.01, 0.045, 0.025, 0.02, 0.09);
        put(bulbs, i, s, 0, ly - 0.018, 0.1, lw - 0.03, 0.006, 0.03);
        put(hoods, i * 3 + 2, s, 0, Math.max(0.09, s.y - h / 2 - f - 0.055), 0.006, 0.16, 0.045, 0.012);      // the plate
      }
      for (const im of [bars, backs, hoods, bulbs]) im.instanceMatrix.needsUpdate = true;
      return spots;
    },
    /** Show (or hide) slot i's empty frame. */
    empty(i, on) {
      const q = slots[i]; if (!q) return;
      const { s, w, h, f } = q, d = 0.06;
      if (!on) { for (let j = 0; j < 4; j++) bars.setMatrixAt(i * 4 + j, ZERO); backs.setMatrixAt(i, ZERO); }
      else {
        put(bars, i * 4, s, 0, s.y + h / 2 + f / 2, d / 2, w + 2 * f, f, d); put(bars, i * 4 + 1, s, 0, s.y - h / 2 - f / 2, d / 2, w + 2 * f, f, d);
        put(bars, i * 4 + 2, s, -w / 2 - f / 2, s.y, d / 2, f, h, d); put(bars, i * 4 + 3, s, w / 2 + f / 2, s.y, d / 2, f, h, d);
        put(backs, i, s, 0, s.y, 0.012, w, h, 1);
      }
      bars.instanceMatrix.needsUpdate = backs.instanceMatrix.needsUpdate = true;
    },
    /** Hang a picture in slot i (tex, its size in metres): a framed picture in place of the empty frame. Returns it. `reach`:
     * how far its own frame stands out round the canvas at that size (src/moonframes.js earthFrame), so that the picture,
     * frame and all, keeps inside the empty frame's outline, under its lamp and over its plate. */
    hang(i, tex, w0, h0, reach = 0) {
      const q = slots[i]; if (!q) return null;
      if (hung[i]) hung[i].removeFromParent();
      const k = Math.min(fitIn(q.s, w0, h0), reach > 0 ? Math.min((q.w + 2 * q.f) / (w0 + 2 * reach), (q.h + 2 * q.f) / (h0 + 2 * reach)) : 1), obj = framedArt(tex, w0 * k, h0 * k);
      obj.position.set(q.s.x, q.s.y, q.s.z); obj.rotation.y = q.s.rot; cabin.add(obj);
      obj.userData.size = { w: w0 * k, h: h0 * k };      // (as shown: for a look at it, src/voyage.js _cabArts)
      hung[i] = obj; this.empty(i, false); return obj;
    },
    /** Every picture taken down (those still in the cabin), the frames empty again. */
    clear() { for (let i = 0; i < hung.length; i++) { if (hung[i] && hung[i].parent === cabin) hung[i].removeFromParent(); hung[i] = null; this.empty(i, true); } },
  };
  gallery.lay(ROOM);

  cabin.add(new THREE.Mesh(mergeGeometries(wallG), passMat));
  cabin.add(new THREE.Mesh(mergeGeometries(nookG), std(0x6a5038, { roughness: 0.8, emissive: 0x3a2814, emissiveIntensity: 0.9 })));      // (the recesses: lined in wood)
  cabin.add(new THREE.Mesh(mergeGeometries(darkG.map(plain)), dark));
  cabin.add(new THREE.Mesh(mergeGeometries(glowG), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })));
  return { cabin, pads, chart, gallery, shelf: recess.shelf, bay: recess.bay, pilot, holo };
}
const ROOM = 20;      // (the pictures the craft carries: src/finale.js ROOM)
// The star map as it stands before the voyage draws on it: the course from the Earth up to the Moon.
function drawChart(c, W) {
  c.fillStyle = '#000000'; c.fillRect(0, 0, W, W);
  c.strokeStyle = 'rgba(120,255,190,.3)'; c.lineWidth = 2; for (const r of [0.16, 0.3, 0.44]) { c.beginPath(); c.arc(W / 2, W / 2, r * W, 0, 7); c.stroke(); }
  const ex = W * 0.5, ey = W * 0.8, mx = W * 0.5, my = W * 0.2;
  c.setLineDash([12, 10]); c.strokeStyle = 'rgba(120,255,190,.85)'; c.lineWidth = 4; c.beginPath(); c.moveTo(ex, ey); c.lineTo(mx, my); c.stroke(); c.setLineDash([]);
  c.fillStyle = '#2d6fd8'; c.beginPath(); c.arc(ex, ey, W * 0.07, 0, 7); c.fill();
  c.fillStyle = '#c9c4b4'; c.beginPath(); c.arc(mx, my, W * 0.04, 0, 7); c.fill();
  c.font = 'bold 34px monospace'; c.textAlign = 'center'; c.fillStyle = '#e2cd94'; c.fillText('MOON', mx, my - W * 0.06);
}

// A picture for the voyage: the work's image on a panel, in a plain gilt frame. `w` and `h` in metres.
export function framedArt(tex, w, h) {
  const g = new THREE.Group();
  // matte, as the museum's own walls (roughness 0.88 there), and nothing of the room reflected in it: at 0.6 the dome's lamps
  // and white floor lay a sheen across every canvas (the owner, 2026-12-05: "it looks like there's a weird film over them")
  const mat = new THREE.MeshStandardMaterial({ color: 0x7a7a7a, map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.36, roughness: 1, metalness: 0, envMapIntensity: 0 });
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); pic.scale.set(w, h, 1); pic.position.z = 0.035; g.add(pic);
  const f = Math.min(0.09, 0.05 + 0.02 * Math.max(w, h)), d = 0.06;
  const geo = mergeGeometries([
    new THREE.BoxGeometry(w + 2 * f, f, d).translate(0, h / 2 + f / 2, d / 2), new THREE.BoxGeometry(w + 2 * f, f, d).translate(0, -h / 2 - f / 2, d / 2),
    new THREE.BoxGeometry(f, h, d).translate(-w / 2 - f / 2, 0, d / 2), new THREE.BoxGeometry(f, h, d).translate(w / 2 + f / 2, 0, d / 2),
    new THREE.BoxGeometry(w, h, 0.02).translate(0, 0, 0.012),
  ]);
  g.add(new THREE.Mesh(geo, FRAME));
  g.userData = { mat, w, h };
  return g;
}
const FRAME = new THREE.MeshStandardMaterial({ color: 0xc9a24e, roughness: 0.35, metalness: 0.75, emissive: 0x3a2a08, emissiveIntensity: 0.6 });

// ---------------------------------------------------------------- the cabin, to drive in --
// What a toy driven round the cabin in flight stands on and runs into (src/voyage.js), in the cabin's own frame (its floor
// at y = 0, forward -z, the door at -x), in the shape the vehicles read a plan in (src/plan.js groundAt, confine): the
// floor of the well and of the passage out to the door; the well's wall, the passage's walls and the helm (src/cabinlayout.js
// cabinSolids, the same as the hangar's and the Moon's); the door, shut in flight; and the glass over it all, for a drone.
const NOWHERE = -1e9;
const SOLIDS = () => cabinSolids({ sill: CRAFT.SILL, door: CRAFT.DOOR, hinge: CRAFT.HINGE, roof: passRoof });
export function cabinPlan() {
  const C = CRAFT, H = HC, door = -Math.PI / 2, angDist = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  const inSlot = (x, z) => angDist(Math.atan2(x, z), door) < C.DOOR + 0.01;
  const P = {
    made: 'cabin', cabin: true,
    rooms: [], floors: [], surfaces: [], roofs: null, boxes: [], masses: [], obstacles: [], doors: [], skylights: [], slabs: [],
    wells: [], pits: [{ x0: -1e5, x1: 1e5, z0: -1e5, z1: 1e5 }], paved: [], ice: [], decals: [], puddles: [], loops: [], lifts: [], ramps: [],
    street: null, cut: null, allow: [], byId: {}, under: null, locked: false, secretOpen: true, grounds: {}, outdoorArt: [], lamps: [],
    bounds: { x0: -12, x1: 12, z0: -12, z1: 12 },
  };
  const R = C.HINGE + 0.1;
  const floor = { x0: -R, x1: R, z0: -R, z1: R, axis: null, thick: 0.4, skin: 'craft', fixed: true, fn: (x, z) => { const r = Math.hypot(x, z); return r < C.PIT + 0.2 || (inSlot(x, z) && r < C.HINGE) ? 0 : NOWHERE; } };
  P.surfaces.push(floor); P.slabs.push(floor);
  const top = H.top - H.floor, sill = C.SILL;
  const glass = { x0: -H.domeR, x1: H.domeR, z0: -H.domeR, z1: H.domeR, axis: null, thick: 0.3, skin: 'craft', fixed: true, fn: (x, z) => { const r = Math.hypot(x, z); return r > H.domeR ? NOWHERE : sill + (top - sill) * Math.sqrt(Math.max(0, 1 - (r / H.domeR) ** 2)); } };
  P.surfaces.push(glass); P.slabs.push(glass);
  // and the passage's ceiling (a drone flies under it, not out through the slot)
  const lid = { x0: -C.HINGE - 0.1, x1: -C.PIT + 0.1, z0: -1.2, z1: 1.2, axis: null, thick: CABIN.ROOF.skin, skin: 'craft', fixed: true, fn: (x, z) => { const r = Math.hypot(x, z); return inSlot(x, z) && r > C.PIT - 0.05 && r < C.HINGE + 0.05 ? passRoof(r) + CABIN.ROOF.skin : NOWHERE; } };
  P.surfaces.push(lid); P.slabs.push(lid);
  P.obstacles.push(...SOLIDS());
  // the door at the passage's end, shut
  { const r = C.HINGE - 0.15, half = C.HINGE * Math.tan(C.DOOR) + 0.2; P.obstacles.push({ x0: -r - 0.1, x1: -r + 0.1, z0: -half, z1: half, y0: -0.1, y1: 2 }); }
  P.spawn = { x: 0, z: -1.2, yaw: Math.PI, y: 0 };      // (in the middle, facing the helm)
  return P;
}
/** The cabin's solids (src/cabinlayout.js cabinSolids) with the voyage's numbers: for the Moon's plan of the craft. */
export const craftSolids = SOLIDS;
/** Is (x, y, z), in the cabin's frame, in the passage under its ceiling? */
export function inPassage(x, y, z) {
  const r = Math.hypot(x, z), a = Math.atan2(x, z), d = Math.abs(Math.atan2(Math.sin(a - DOOR_T), Math.cos(a - DOOR_T)));
  return d < CRAFT.DOOR + 0.02 && r > CRAFT.PIT - 0.05 && r < CRAFT.HINGE + 0.6 && y > -0.5 && y < passRoof(Math.min(r, CRAFT.HINGE));
}
/** The highest a camera at (x, z) in the cabin's frame may be, `pad` under the passage's ceiling (the Moon's camera, src/voyage.js
 * _camMoon, keeps out of walls but knows no ceilings: with the toy in the passage it is held under this one). */
export const lidUnder = (x, z, pad) => passRoof(Math.min(Math.hypot(x, z), CRAFT.HINGE)) - pad;
/** Is a point in the cabin (its frame) clear of its walls by `pad`: for the camera (src/voyage.js _camCabin). */
export const cabinOpen = (x, y, z, pad) => cabinClear(x, y, z, pad, { door: CRAFT.DOOR, hinge: CRAFT.HINGE, roof: passRoof, glass: GLASS });
