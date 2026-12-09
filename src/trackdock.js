// The orange track room's two loading-dock doors, worked. (The owner, 2026-12-09: open and close the roller shutters.)
// Each has a control box on the wall beside it: drive up to it and the action card says OPEN or CLOSE, as any switch's
// does. The shutter rolls up, its slats running up into the hood and onto the coil in it (which can be seen growing,
// from below), and rolls down again; a motor's hum and the slats' rattle while it goes, a clunk as it stops.
//
// What is behind it: the wall is open there (the room's own wall and skirting are cut away under the curtain's bottom
// edge, in their shader: src/finish.js roomShade has the world position to hand), the reveal through the wall's thickness,
// and backed up to the dock outside, sealed in by the dock shelter's black pads, the back of a box van: at Dock 2 with its
// doors open, its floor, its ribbed sides and load rails, a light in its roof, and what is still in it (pallets of the
// track's boxes, a coil of track, straps across them); at Dock 1 (where another range of the building stands right
// outside) with its doors still shut, in the wall's thickness. So there is never a hole onto nothing. The way in is no wider than
// before: the wall's line is solid to the toy whether the shutter is up or down (the plan's walls are not touched, so
// nothing is dealt or seen differently anywhere else), and a striped kerb across the threshold says why.
//
// The guides and the hood are the building's (src/furnish.js dockDoor, worked); the floor in front (the leveller plate,
// the hazard stripes, DOCK 1 and DOCK 2) is src/toytrackroom.js's. Drawn in the track's group: one draw for the curtains,
// one for the coils and bottom rails, and each bay only while its shutter is open and the toy is in the room.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const DOCKS = [{ z: 64.6, name: 'Dock 1', van: 'shut' }, { z: 98.2, name: 'Dock 2', van: 'open' }];
const HW = 1.5;               // half the opening's width
const SLAT = 0.15;            // a slat's height
const TRAVEL = 4.2;           // seconds from shut to open
const OUT = 1.0;              // the wall's thickness, to the face of the building
const VAN = 4.0;              // how deep the van's box is (short of whatever stands outside, 5.5 m off the wall)
const VW = 1.16, VH = 2.48;   // half its inside width, its inside height

// Triangles gathered with a colour each, merged into one geometry.
class Parts {
  constructor() { this.list = []; }
  add(g, m, hex) {
    if (m) g.applyMatrix4(m);
    const q = g.index ? g.toNonIndexed() : g; if (q !== g) g.dispose();
    for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k);
    const n = q.attributes.position.count, c = new THREE.Color(hex), a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    q.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.list.push(q);
  }
  box(x0, x1, y0, y1, z0, z1, hex) { const a = Math.min(x0, x1), b = Math.max(x0, x1), c = Math.min(z0, z1), d = Math.max(z0, z1); this.add(new THREE.BoxGeometry(b - a, y1 - y0, d - c).translate((a + b) / 2, (y0 + y1) / 2, (c + d) / 2), null, hex); }
  geometry() { if (!this.list.length) return null; const g = mergeGeometries(this.list); for (const q of this.list) q.dispose(); this.list = []; g.computeBoundingSphere(); return g; }
}
// Self-lit in its own vertex colour, as the room's other things are (src/toytrackroom.js colourLit).
function lit(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0.3, ...o });
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\n  totalEmissiveRadiance *= vColor.rgb;\n#endif'); };
  return m;
}
// The room's wall and skirting, cut away under each curtain's bottom edge: cut[i] = (x past which, z middle, half width,
// the height under which), and nothing cut while that is below the floor.
function cutWall(mat, cut) {
  if (!mat || mat.userData.dockCut) return;
  mat.userData.dockCut = true;
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(mat, sh, r);
    sh.uniforms.uDockCut = { value: cut };
    if (!/vAoW/.test(sh.fragmentShader)) return;      // (no world position to cut by: left whole)
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 uDockCut[2];')
      .replace('void main() {', 'void main() {\n  for (int i = 0; i < 2; i++) { vec4 q = uDockCut[i]; if (vAoW.x > q.x && abs(vAoW.z - q.y) < q.z && vAoW.y < q.w) discard; }');
  };
  const key = 'dockcut|' + (prev ? prev.toString() : '');
  mat.customProgramCacheKey = () => key;
  mat.needsUpdate = true;
}

// k: the feature kit; R: the room; group: where it is drawn. Returns { near(v), update(dt, inRoom), level(lv), reset() }.
export function buildDock(k, R, group) {
  const fy = R.y, Xw = R.x1, X2 = Xw + OUT, top = Math.min(3.3, (R.ceil != null ? R.ceil : R.h - 0.15) - 0.35);
  const NS = Math.ceil(top / SLAT) + 1;
  const mats = { steel: lit({ roughness: 0.38, metalness: 0.45 }), bay: lit({ side: THREE.DoubleSide, roughness: 0.7 }), glow: new THREE.MeshBasicMaterial({ color: 0xffffff }) };
  const cut = DOCKS.map(d => new THREE.Vector4(Xw - 0.15, d.z, HW, fy - 10));
  const st = k.museum && k.museum.rooms[R.id];
  if (st) { cutWall(st.wallMat, cut); cutWall(st.trimMat, cut); }

  // ---- the curtains: one slat, instanced; its face and the curl of its joint
  const slat = new Parts();
  slat.box(-0.008, 0.008, 0.004, SLAT - 0.006, -HW + 0.01, HW - 0.01, 0xaab1b8);
  slat.add(new THREE.CylinderGeometry(0.011, 0.011, 2 * HW - 0.02, 8).rotateX(Math.PI / 2).translate(0.003, SLAT - 0.004, 0), null, 0x8a9198);
  for (const z of [-HW + 0.3, HW - 0.3]) slat.box(-0.0095, 0.0095, 0.03, SLAT - 0.03, z - 0.04, z + 0.04, 0x9aa1a8);      // the end locks' rivets, a pair each side
  const curtains = new THREE.InstancedMesh(slat.geometry(), mats.steel, NS * DOCKS.length); curtains.name = 'toytrack-shutters'; curtains.frustumCulled = false;
  // the bottom rail (a steel angle, its rubber seal under it) and the coil on its drum, one mesh each per door
  const rail = new Parts(); rail.box(-0.03, 0.03, 0.012, 0.075, -HW + 0.005, HW - 0.005, 0x4a4f56); rail.box(-0.018, 0.018, 0, 0.014, -HW + 0.01, HW - 0.01, 0x1c1c1e);
  rail.box(-0.036, -0.03, 0.03, 0.06, -0.12, 0.12, 0xf2c21a);      // a yellow grip on it
  const coil = new Parts(); coil.add(new THREE.CylinderGeometry(1, 1, 2 * HW - 0.04, 28).rotateX(Math.PI / 2), null, 0x9aa1a8);
  for (const s of [-1, 1]) coil.add(new THREE.CylinderGeometry(0.4, 0.4, 0.02, 16).rotateX(Math.PI / 2).translate(0, 0, s * (HW - 0.01)), null, 0x3a3d42);      // the drum's ends (scaled with the coil: its axle's collar)
  const rails = new THREE.InstancedMesh(rail.geometry(), mats.steel, DOCKS.length), coils = new THREE.InstancedMesh(coil.geometry(), mats.steel, DOCKS.length);
  rails.name = 'toytrack-shutter-rails'; coils.name = 'toytrack-shutter-coils'; rails.frustumCulled = coils.frustumCulled = false;
  group.add(curtains, rails, coils);

  // ---- each door's control box, and what is behind it
  const boxes = new Parts();
  const doors = DOCKS.map((D, i) => {
    const zc = D.z, sz = zc + 2.3, bay = new Parts(), glow = new Parts();
    // the control box on the wall beside it, its conduit up to the hood, its three buttons (up, stop, down)
    boxes.box(Xw - 0.11, Xw, fy + 0.95, fy + 1.33, sz - 0.11, sz + 0.11, 0x6a7078);
    boxes.box(Xw - 0.117, Xw - 0.11, fy + 0.97, fy + 1.31, sz - 0.1, sz + 0.1, 0x8a9098);
    boxes.box(Xw - 0.04, Xw - 0.01, fy + 1.33, fy + top + 0.1, sz - 0.015, sz + 0.015, 0x5a6068);
    boxes.box(Xw - 0.04, Xw - 0.01, fy + top + 0.07, fy + top + 0.1, zc + 1.62, sz + 0.015, 0x5a6068);
    for (const [y, c] of [[1.25, 0x2fb34a], [1.15, 0xd8261c], [1.05, 0x1c1c1e]]) boxes.add(new THREE.CylinderGeometry(0.022, 0.026, 0.02, 14).rotateZ(Math.PI / 2).translate(Xw - 0.127, fy + y, sz), null, c);
    boxes.box(Xw - 0.119, Xw - 0.116, fy + 1.0, fy + 1.02, sz - 0.08, sz + 0.08, 0xf2c21a);
    // the reveal: the wall's thickness, a concrete floor through it with a steel edge, and a striped kerb across it
    bay.box(Xw - 0.02, X2 + 0.05, fy - 0.03, fy + 0.004, zc - HW - 0.1, zc + HW + 0.1, 0x8a8884);
    for (const s of [-1, 1]) bay.box(Xw, X2, fy, fy + top, s < 0 ? zc - HW - 0.12 : zc + HW, s < 0 ? zc - HW : zc + HW + 0.12, 0x9c9a94);
    bay.box(Xw, X2, fy + top, fy + top + 0.32, zc - HW - 0.12, zc + HW + 0.12, 0x9c9a94);
    bay.box(Xw, Xw + 0.05, fy + 0.004, fy + 0.016, zc - HW, zc + HW, 0x6e747a);
    for (let q = 0; q < 12; q++) bay.box(Xw + 0.03, Xw + 0.16, fy, fy + 0.13, zc - HW + q * 0.25, zc - HW + (q + 1) * 0.25, q % 2 ? 0x1c1c1e : 0xf2c21a);
    // (where the van's back stands: just outside the building; at Dock 1, inside the wall's face, for there is a building
    // right outside it there)
    const XS = D.van === 'shut' ? X2 - 0.14 : X2 + 0.04;
    // the dock shelter: black pads either side and over the top, pressed against the van's back, a yellow line down each
    for (const s of [-1, 1]) {
      bay.box(XS - 0.34, XS, fy, fy + top, s < 0 ? zc - HW : zc + VW + 0.04, s < 0 ? zc - VW - 0.04 : zc + HW, 0x1a1a1c);
      bay.box(XS - 0.346, XS - 0.34, fy + 0.3, fy + top - 0.1, zc + s * (VW + 0.2) - 0.03, zc + s * (VW + 0.2) + 0.03, 0xf2c21a);
      bay.box(XS - 0.12, XS, fy + 0.15, fy + 0.5, zc + s * (VW + 0.12) - 0.09, zc + s * (VW + 0.12) + 0.09, 0x111112);      // a dock bumper
    }
    bay.box(XS - 0.34, XS, fy + VH + 0.06, fy + top, zc - VW - 0.04, zc + VW + 0.04, 0x1a1a1c);
    // the van's back: its frame, the sill, the door hinges, and its box: floor boards, ribbed sides, load rails, roof, the
    // bulkhead at the far end
    const x0 = XS, x1 = x0 + VAN;
    for (const s of [-1, 1]) {
      bay.box(x0, x0 + 0.12, fy, fy + VH + 0.06, zc + s * VW - (s < 0 ? 0.1 : 0), zc + s * VW + (s > 0 ? 0.1 : 0), 0x3a3d42);
      for (const y of [0.4, 1.25, 2.1]) bay.box(x0 + 0.02, x0 + 0.1, fy + y, fy + y + 0.12, zc + s * (VW + 0.1) - 0.02, zc + s * (VW + 0.1) + 0.02, 0x8c949c);
    }
    bay.box(x0, x0 + 0.12, fy + VH, fy + VH + 0.12, zc - VW - 0.1, zc + VW + 0.1, 0x3a3d42);
    bay.box(x0, x0 + 0.14, fy - 0.03, fy + 0.03, zc - VW, zc + VW, 0x8c949c);
    if (D.van === 'shut') {
      // (Dock 1's van is still shut: another range of the building stands right outside, and there is no room to see into it.)
      // Its two doors, aluminium, shut: the seam down the middle, the lock bars and their handles, the hinges at the sides,
      // the red and white tape round them, the lamp cluster and the plate under them.
      bay.box(x0 + 0.08, x0 + 0.12, fy + 0.03, fy + VH, zc - VW - 0.02, zc + VW + 0.02, 0xd4d8dc);
      bay.box(x0 + 0.075, x0 + 0.08, fy + 0.05, fy + VH - 0.02, zc - 0.008, zc + 0.008, 0x5a6068);
      for (const zb of [-0.75, -0.3, 0.3, 0.75]) {
        bay.add(new THREE.CylinderGeometry(0.016, 0.016, VH - 0.1, 10).translate(x0 + 0.06, fy + VH / 2, zc + zb), null, 0x8c949c);
        for (const y of [0.15, VH - 0.15]) bay.box(x0 + 0.05, x0 + 0.075, fy + y - 0.04, fy + y + 0.04, zc + zb - 0.03, zc + zb + 0.03, 0x5a6068);
        bay.box(x0 + 0.02, x0 + 0.06, fy + 1.05, fy + 1.1, zc + zb, zc + zb + (zb < 0 ? 0.16 : -0.16), 0x3a3d42);      // its handle, folded flat
      }
      for (const s of [-1, 1]) for (const y of [0.35, 1.25, 2.15]) bay.box(x0 + 0.05, x0 + 0.08, fy + y, fy + y + 0.1, zc + s * (VW - 0.02) - 0.04, zc + s * (VW - 0.02) + 0.04, 0x5a6068);
      for (let q = 0; q < 12; q++) { const z0 = zc - VW + q * (2 * VW / 12); bay.box(x0 + 0.07, x0 + 0.075, fy + 0.12, fy + 0.17, z0, z0 + 2 * VW / 12, q % 2 ? 0xd8261c : 0xf2f2ee); }
      for (const s of [-1, 1]) for (let q = 0; q < 8; q++) { const y0 = fy + 0.25 + q * 0.27; bay.box(x0 + 0.07, x0 + 0.075, y0, y0 + 0.27, zc + s * (VW - 0.07) - 0.025, zc + s * (VW - 0.07) + 0.025, q % 2 ? 0xd8261c : 0xf2f2ee); }
    } else {
      bay.box(x0 + 0.1, x1, fy - 0.02, fy + 0.02, zc - VW, zc + VW, 0x7a5c3a);
      for (let q = 1; q < 8; q++) { const z = zc - VW + q * (2 * VW / 8); bay.box(x0 + 0.14, x1, fy + 0.02, fy + 0.026, z - 0.006, z + 0.006, 0x4a3422); }
      for (const s of [-1, 1]) {
        const zi = zc + s * VW;
        bay.box(x0 + 0.1, x1, fy, fy + VH, s < 0 ? zi - 0.04 : zi, s < 0 ? zi : zi + 0.04, 0xc9cdd2);
        for (let x = x0 + 0.5; x < x1 - 0.1; x += 0.6) bay.box(x - 0.025, x + 0.025, fy + 0.05, fy + VH - 0.02, zi - s * 0.012, zi, 0xb0b5bb);
        for (const y of [0.85, 1.55]) { bay.box(x0 + 0.2, x1 - 0.05, fy + y, fy + y + 0.07, zi - s * 0.02, zi, 0x5a6068); for (let x = x0 + 0.3; x < x1 - 0.1; x += 0.25) bay.box(x - 0.02, x + 0.02, fy + y + 0.02, fy + y + 0.05, zi - s * 0.024, zi - s * 0.02, 0x1c1c1e); }
        bay.box(x0 + 0.1, x1, fy, fy + 0.18, s < 0 ? zi : zi - 0.016, s < 0 ? zi + 0.016 : zi, 0x9a7a50);      // a kick board along the foot of each side
      }
      bay.box(x0 + 0.1, x1, fy + VH, fy + VH + 0.05, zc - VW - 0.04, zc + VW + 0.04, 0xd8dce0);
      bay.box(x1, x1 + 0.05, fy, fy + VH + 0.05, zc - VW - 0.04, zc + VW + 0.04, 0xbfc4c9);
      glow.box(x0 + 0.8, x1 - 0.6, fy + VH - 0.036, fy + VH - 0.03, zc - 0.05, zc + 0.05);
      bay.box(x0 + 0.75, x1 - 0.55, fy + VH - 0.03, fy + VH, zc - 0.07, zc + 0.07, 0x8c949c);
      // what is still in it: pallets of the track's boxes at the far end, one nearer, a coil of track, a strap across
      const pallet = (cx, cz, n, w = 1.0, dd = 1.15) => {
        for (let q = 0; q < 6; q++) { const z = cz - dd / 2 + 0.05 + q * (dd - 0.1) / 5; bay.box(cx - w / 2, cx + w / 2, fy + 0.115, fy + 0.14, z - 0.05, z + 0.05, 0xc9ad7c); }
        for (const z of [-0.42, 0, 0.42]) bay.box(cx - w / 2 + 0.01, cx + w / 2 - 0.01, fy + 0.02, fy + 0.115, cz + z * dd - 0.05, cz + z * dd + 0.05, 0xa8844e);
        for (let r = 0; r < n; r++) for (const dx of [-0.24, 0.24]) for (const dz of [-0.28, 0.28]) {
          const bx = cx + dx, bz = cz + dz, y0 = fy + 0.14 + r * 0.31, c = (r + dx + dz) > 0 ? 0xb98a52 : 0xa87c48;
          bay.box(bx - 0.225, bx + 0.225, y0, y0 + 0.3, bz - 0.26, bz + 0.26, c);
          bay.box(bx - 0.235, bx - 0.225, y0 + 0.04, y0 + 0.08, bz - 0.2, bz + 0.2, 0xff5a0a);      // the orange band of the track's boxes
          bay.box(bx - 0.028, bx + 0.028, y0 + 0.3, y0 + 0.306, bz - 0.25, bz + 0.25, 0xcdb48a);
        }
      };
      pallet(x1 - 0.65, zc - 0.55, 4); pallet(x1 - 0.65, zc + 0.58, 3); pallet(x1 - 1.95, zc - 0.5, 2);
      bay.add(new THREE.TorusGeometry(0.36, 0.075, 10, 32).rotateX(Math.PI / 2).scale(1, 0.7, 1), new THREE.Matrix4().setPosition(x0 + 1.0, fy + 0.05, zc + 0.45), 0xff5c10);
      bay.add(new THREE.TorusGeometry(0.36, 0.075, 10, 32).rotateX(Math.PI / 2).scale(1, 0.7, 1), new THREE.Matrix4().setPosition(x0 + 1.02, fy + 0.155, zc + 0.47), 0xe04e08);
      for (const y of [0.5, 0.98]) bay.box(x1 - 1.135, x1 - 1.118, fy + y, fy + y + 0.045, zc - VW + 0.01, zc + VW - 0.01, 0xf2c21a);      // the straps across the load, rail to rail
    }
    const gg = glow.geometry(), bm = new THREE.Mesh(bay.geometry(), mats.bay), gm = new THREE.Mesh(gg || new THREE.BufferGeometry(), mats.glow);
    for (const m of [bm, gm]) { m.name = 'toytrack-dockbay'; m.visible = false; m.matrixAutoUpdate = false; m.updateMatrix(); m.receiveShadow = true; group.add(m); }
    return { ...D, i, zc, sx: Xw - 0.35, sz, o: 0, target: 0, e: -1, bay: bm, light: gm, tick: 0, hum: 0 };
  });
  const bx = new THREE.Mesh(boxes.geometry(), mats.bay); bx.name = 'toytrack-dockswitches'; bx.matrixAutoUpdate = false; bx.updateMatrix(); group.add(bx);

  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), ZERO = new THREE.Vector3(0, 0, 0), AX = new THREE.Vector3(0, 0, 1);
  const cx = Xw - 0.035, dx = Xw - 0.165, dy = fy + top + 0.15;
  // Where each slat of door d is, open by e (0 shut, 1 open), and how big its coil.
  const pose = d => {
    const lift = d.e * (top - 0.26), j0 = d.i * NS;
    for (let j = 0; j < NS; j++) {
      const y = j * SLAT + lift;
      if (j * SLAT >= top + 0.001 || y > top + 0.12) { M4.compose(P.set(cx, fy + top, d.zc), Q.identity(), ZERO); curtains.setMatrixAt(j0 + j, M4); continue; }      // (into the hood and onto the coil)
      M4.compose(P.set(cx, fy + Math.min(y, top + 0.12), d.zc), Q.identity(), S.set(1, 1, 1)); curtains.setMatrixAt(j0 + j, M4);
    }
    M4.compose(P.set(cx, fy + lift - 0.0, d.zc), Q.identity(), S.set(1, 1, 1)); rails.setMatrixAt(d.i, M4);
    const r = Math.sqrt(0.055 * 0.055 + d.e * (top - 0.26) * 0.016 / Math.PI);
    M4.compose(P.set(dx, dy, d.zc), Q.setFromAxisAngle(AX, -d.e * 40), S.set(r, r, 1)); coils.setMatrixAt(d.i, M4);
    cut[d.i].w = d.e > 0.002 ? fy + lift : fy - 10;
  };
  const sync = () => { curtains.instanceMatrix.needsUpdate = true; rails.instanceMatrix.needsUpdate = true; coils.instanceMatrix.needsUpdate = true; };
  for (const d of doors) { d.e = 0; pose(d); } sync();
  const synth = () => k.synth;
  return {
    doors,
    // The card, if the toy is at a door's control box.
    near(v) {
      if (v.kind === 'drone' || v.air || v.rail) return null;
      if (v.vel.x * v.vel.x + v.vel.z * v.vel.z > 16 || Math.abs(v.pos.y - fy) > 0.6) return null;
      for (const d of doors) {
        if (Math.hypot(v.pos.x - d.sx, v.pos.z - d.sz) > 1.25) continue;
        const up = d.target > 0.5;
        return { verb: up ? 'CLOSE' : 'OPEN', card: [d.name, 'A roller shutter.', up ? 'roll it down' : 'roll it up'], act: () => this.act(d) };
      }
      return null;
    },
    act(d) {
      d.target = d.target > 0.5 ? 0 : 1;
      const s = synth(); if (s) { s.noise(0.08, { vol: 0.04, lp: 900 }); s.note(880, 0.05, { type: 'square', vol: 0.015 }); }      // (the button, and the brake letting go)
      d.hum = 0;
    },
    update(dt, inRoom) {
      if (!inRoom) { for (const d of doors) cut[d.i].w = fy - 10; } else for (const d of doors) cut[d.i].w = d.e > 0.002 ? fy + d.e * (top - 0.26) : fy - 10;
      let moved = false;
      for (const d of doors) {
        const go = d.target - d.o;
        if (Math.abs(go) > 1e-4) {
          d.o += Math.sign(go) * Math.min(Math.abs(go), dt / TRAVEL); moved = true;
          d.e = d.o * d.o * (3 - 2 * d.o);
          const s = synth();
          if (s && (d.hum -= dt) <= 0) { d.hum = 0.5; s.note(58, 0.55, { type: 'sawtooth', vol: 0.018, attack: 0.08 }); s.note(116, 0.55, { type: 'triangle', vol: 0.008, attack: 0.08 }); }      // the motor
          if (s && (d.tick -= dt) <= 0) { d.tick = 0.09 + Math.random() * 0.04; s.noise(0.025, { vol: 0.012, lp: 3200 }); }      // the slats in their guides
          if (s && Math.abs(d.target - d.o) < 1e-4) s.noise(0.16, { vol: 0.045, lp: 500 });      // and home: a clunk
          pose(d);
        }
        const show = inRoom && d.e > 0.002;
        d.bay.visible = d.light.visible = show;
      }
      if (moved) sync();
    },
    level(lv) {
      mats.steel.emissiveIntensity = 0.1 + 0.55 * lv;
      mats.bay.emissiveIntensity = 0.12 + 0.55 * lv;
      mats.glow.color.setRGB(1.3 + 1.4 * lv, 1.32 + 1.4 * lv, 1.38 + 1.4 * lv);      // (the van's own light: on whether the room's are or not)
    },
    // Everything shut again (a new game).
    reset() { for (const d of doors) { d.o = d.target = 0; d.e = 0; pose(d); d.bay.visible = d.light.visible = false; } sync(); },
  };
}
