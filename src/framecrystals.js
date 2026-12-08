// The crystals growing on the frames of the sleeping works, and what the scan does to them.
//
// The owner, 2026-12-08: "The crystals around the paintings need to be the same type of translucent crystals found on the
// moon. They should be growing on the frames of paintings with anomalies. The scanning animation should do a whole
// scanning up and down thing too, causing the crystals to glow brighter and shake as the whole mind meld particle effect
// thing comes out of them and into the car briefly."
//
// So every sleeping living work (src/paintlife.js) has clusters of the visitors' crystal (src/crystal.js: the Moon plain's
// own glass and core) coming out from behind its frame (the owner, again: "coming out from behind the frame, not just on
// the surface, and real variability"): rooted on the wall under the moulding, growing out past its edge and off the wall,
// anywhere round it but its bottom right (the label is there). Each work grows in its own way: a few lone spikes, or a
// corner overgrown; big or small, thick or thin, close to the wall or standing off it; one green or two. Each cluster is
// one big spike, a spray of small ones or a few of a size. All of it is dealt from the work's id, so a work grows the same
// crystals every night.
//
// Shown as the old glints were (src/greenlamp.js): before the green lamp is given, only round the work being looked at;
// once it is given, round every sleeping work, breathing slowly. While a scan charges they brighten and shake, harder as it
// fills, and the scan line (scanLine, below) lights each one as it passes. When the scan finds a living work, the meld:
// light streams out of the crystals' points and into the toy's lamp (meld, below). When the work wakes, its crystals
// flare, shrink back into the frame and are gone for good.
//
// Never over the picture: every fragment of a crystal that would cover its own canvas, from wherever it is seen, is thrown
// away (the line of sight is tested against the canvas, as src/scanholo.js does), and the scan line and the meld's light are
// added with probe.js's artSafe() (weighted by the surface's alpha, which is 0 on a canvas).
//
// Cost: four draw calls for every crystal in the building (two shapes of point, the glass and its core: instanced, written
// once; hidden ones collapsed in the vertex shader), drawn by the view alone (layer VIEW, src/visible.js). The scan line: one
// more while a scan shows. The meld: one more (THREE.Points, MELD of them) while it plays.

import * as THREE from 'three';
import { crystalUnit, crystalGlass, crystalCore } from './crystal.js';
import { frameReach } from './museum.js';
import { GREEN, artSafe } from './probe.js';
import { LOWMEM } from './budget.js';
import { VIEW } from './visible.js';
import * as TX from './textures.js';

const MELD = LOWMEM ? 70 : 140;          // motes in the meld
const TRAIL = 5;                         // and each drawn as a short trail of this many
export const MELD_T = 1.5;               // seconds the meld takes, from the crystals to the lamp
const HUES = [[0.16, 0.95, 0.42], [0.16, 0.95, 0.42], [0.2, 1.0, 0.5], [0.12, 0.88, 0.36], [0.1, 0.85, 0.78]];      // (the plain's greens and a teal: src/moonbase.js)

// The shaders' additions (src/crystal.js hook). Per prism: aWork (x the work's index, y asleep -1 / woken at this time on
// the clock / gone -1e5, z a phase, w its glint), aCan (the canvas's middle, xyz; w unused), aCanN (the wall's normal x z, the canvas's
// half width and height).
const VHEAD = /* glsl */`
  attribute vec4 aWork; attribute vec4 aCan; attribute vec4 aCanN;
  uniform float uT, uIdx, uAll, uCharge, uScanY, uScanK, uMeld, uCalm;
  varying vec3 vWp; varying vec4 vCan; varying vec4 vCanN; varying float vGlow; varying float vShow;`;
const VBODY = /* glsl */`
  {
    float me = step(abs(aWork.x - uIdx), 0.5), show = max(me, uAll), s = 1.0, flare = 0.0;
    if (aWork.y < -1e4) s = 0.0;
    else if (aWork.y > -0.5) { float q = uT - aWork.y; flare = exp(-q * 3.0); s = 1.0 - smoothstep(0.15, 0.9, q); }      // woken: a flare, and back into the frame
    s *= show;
    float root = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).y;
    float c = me * uCharge, line = me * uScanK * exp(-pow((root - uScanY) / 0.07, 2.0));
    float breath = uCalm > 0.5 ? 0.0 : 0.5 + 0.5 * sin(uT * 1.6 + aWork.x * 2.3);
    vGlow = 0.75 + 0.25 * breath + 0.9 * c + 1.8 * line + 1.2 * me * uMeld + 1.8 * flare;
    vShow = s;
    transformed *= s * (1.0 + 0.1 * line + 0.12 * me * uMeld);
    // the shake: the point more than the foot (in the prism's own frame: across it, so a tremble, not a stretch)
    float sh = (uCalm > 0.5 ? 0.0 : 1.0) * (0.22 * c * c + 0.35 * me * uMeld) * position.y;
    transformed.x += sh * sin(uT * 47.0 + aWork.z * 31.0);
    transformed.z += sh * cos(uT * 53.0 + aWork.z * 17.0);
    vCan = aCan; vCanN = aCanN;
  }`;
const PROJECT = /* glsl */`
  vec4 wq = modelMatrix * instanceMatrix * vec4(transformed, 1.0); vWp = wq.xyz;
  vec4 mvPosition = viewMatrix * wq;
  gl_Position = projectionMatrix * mvPosition;`;
const FHEAD = /* glsl */`
  varying vec3 vWp; varying vec4 vCan; varying vec4 vCanN; varying float vGlow; varying float vShow;
  // does the line of sight to this fragment go on to meet its own work's canvas? Then it would cover the picture.
  bool overCanvas() {
    vec3 n = vec3(vCanN.x, 0.0, vCanN.y), rd = vWp - cameraPosition; float dn = dot(rd, n);
    if (dn > -1e-5) return false;
    float t = dot(vCan.xyz - cameraPosition, n) / dn; if (t < 0.0) return false;
    vec3 h = cameraPosition + rd * t - vCan.xyz;
    return abs(dot(h, vec3(n.z, 0.0, -n.x))) < vCanN.z + 0.004 && abs(h.y) < vCanN.w + 0.004;
  }`;
const FBODY = /* glsl */`
  if (vShow < 0.002 || overCanvas()) discard;
  totalEmissiveRadiance *= vGlow;
  diffuseColor.a = min(0.95, diffuseColor.a * (0.85 + 0.15 * vGlow));`;
const CORE_F = /* glsl */`
  if (vShow < 0.002 || overCanvas()) discard;
  diffuseColor.rgb *= 0.7 + 0.5 * vGlow;`;

// The scan line: a thin bar of the green light across the frame and the wall either side of it, and a soft trail behind
// it; artSafe, so it is on the wall and the frame and never on the canvas (the picture shows through, untouched).
function lineMaterial() {
  return artSafe(new THREE.ShaderMaterial({
    uniforms: { uK: { value: 0 }, uDir: { value: 1 }, uT: { value: 0 }, uCol: { value: GREEN.clone() }, uHalf: { value: 1 } },
    vertexShader: 'varying vec2 vP; uniform float uHalf; void main() { vP = vec2(position.x / uHalf, position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform float uK; uniform float uDir; uniform float uT; uniform vec3 uCol; varying vec2 vP;
      void main() {
        float y = vP.y, line = exp(-y * y / 0.00004) * 1.6 + exp(-y * y / 0.0006) * 0.45;
        float trail = (uDir * y < 0.0 ? exp(uDir * y / 0.09) * 0.22 : 0.0);
        float ends = 1.0 - smoothstep(0.82, 1.0, abs(vP.x));
        float flick = 0.9 + 0.1 * sin(vP.x * 60.0 - uT * 22.0);
        gl_FragColor = vec4(uCol * (line + trail) * ends * flick * uK, 1.0);
      }`,
    side: THREE.DoubleSide,
  }));
}

// The meld: motes of light from the crystals' points to the lamp, each on its own curve, a soft green glow with a white
// heart; artSafe.
function meldMaterial() {
  return artSafe(new THREE.ShaderMaterial({
    uniforms: { uScale: { value: 800 }, uCol: { value: GREEN.clone() } },
    vertexShader: /* glsl */`
      attribute float aK; uniform float uScale; varying float vK;
      void main() { vK = aK; vec4 mv = modelViewMatrix * vec4(position, 1.0); float z = max(0.05, -mv.z);
        gl_PointSize = aK > 0.001 ? clamp(0.016 * uScale / z, 2.5, 22.0) * (0.5 + 0.5 * aK) : 0.0; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */`
      uniform vec3 uCol; varying float vK;
      void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = dot(q, q); if (r > 1.0) discard;
        gl_FragColor = vec4((uCol * exp(-r * 3.0) * 0.9 + vec3(0.7, 1.0, 0.8) * exp(-r * 18.0) * 0.6) * vK, 1.0); }`,
  }));
}

export class FrameCrystals {
  // lives: the living works (src/paintlife.js), each with .art and .awake. parent: where they hang (the museum's group).
  constructor(lives, parent) {
    this.lives = lives; this.byLife = new Map(); this.tips = new Map();
    const U = this.U = { uT: { value: 0 }, uIdx: { value: -1 }, uAll: { value: 0 }, uCharge: { value: 0 }, uScanY: { value: -1e3 }, uScanK: { value: 0 }, uMeld: { value: 0 }, uCalm: { value: 0 } };
    const items = [[], []];      // by shape of point: { m, col, w: [index, state, phase, glint], can, canN }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), T = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), ax = new THREE.Vector3();
    lives.forEach((L, j) => {
      const a = L.art; if (!a || a.nx == null || a.mini || a.obj) return;
      let sd = (a.work.id * 2654435761) >>> 0 || 1; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
      const f = Math.max(0.03, frameReach(a.work, a.frame || 0.08)), hw = a.w / 2, hh = a.h / 2;
      const t = new THREE.Vector3(Math.cos(a.rot), 0, -Math.sin(a.rot)), n = new THREE.Vector3(a.nx, 0, a.nz);
      // Each work grows in its own way (dealt from its id): how much (a few spikes, or a corner overgrown), how big, how
      // thick, how far off the wall, and in which greens.
      const char = r(), scale = (0.7 + r() * 0.8) * Math.min(1.5, Math.max(0.6, 0.55 + 0.45 * Math.sqrt(a.w * a.h)));
      const size = 0.11 * scale, stout = 0.11 + r() * 0.1, lift = 0.25 + r() * 0.45;
      const nSites = char < 0.3 ? 2 + Math.floor(r() * 2) : char < 0.75 ? 4 + Math.floor(r() * 3) : 7 + Math.floor(r() * 4);
      const hue = HUES[Math.floor(r() * HUES.length)], hue2 = HUES[Math.floor(r() * HUES.length)];
      // Where: anywhere round the outer edge of the moulding but its bottom right (the label is beside it there): a point
      // on the edge and the way out from it. Corners are likelier, and one site may be a big overgrowth.
      const W = hw + f, H = hh + f, site = () => {
        const q = r();
        if (q < 0.34) {      // a corner (not the bottom right)
          const c = [[-1, 1], [1, 1], [-1, -1], [-1, 1], [1, 1]][Math.floor(r() * 5)];
          return [c[0] * W, c[1] * H, c[0] * (0.6 + r() * 0.4), c[1] * (0.6 + r() * 0.4)];
        }
        if (q < 0.62) return [(r() * 2 - 1) * W * 0.9, H, (r() - 0.5) * 0.8, 1];                           // the top
        if (q < 0.9) { const sx = r() < 0.5 ? -1 : 1; return [sx * W, (sx < 0 ? r() * 1.8 - 0.9 : r() * 1.4 - 0.4) * H, sx, (r() - 0.5) * 0.8]; }      // a side (the right one not low)
        return [-(0.2 + r() * 0.75) * W, -H, (r() - 0.5) * 0.8, -1];                                          // the bottom, left of the middle
      };
      const tips = [];
      for (let si = 0; si < nSites; si++) {
        const [u0, y0, ou0, oy0] = site(), ol = Math.hypot(ou0, oy0) || 1, odu = ou0 / ol, ody = oy0 / ol;
        // the cluster: one big spike, a spray of small ones, or a few of a size; sizes falling off as a power
        const kind = r(), big = size * (si === 0 && char > 0.6 ? 1.6 + r() * 0.6 : 0.55 + r() * 0.9);
        const nP = kind < 0.2 ? 1 + Math.floor(r() * 2) : kind < 0.55 ? 3 + Math.floor(r() * 4) : 6 + Math.floor(r() * 6);
        for (let k = 0; k < nP; k++) {
          // its size: the first the biggest, the rest falling off (a power: many small, a few large)
          let len = big * (k ? 0.2 + 0.8 * Math.pow(r(), 1.8) : 1);
          const rad = len * (stout + (r() - 0.5) * 0.08) * (k ? 1 : 1.1);
          // its root: on the wall, behind the moulding, in from its outer edge by about its own thickness (so it comes out from
          // behind the frame, and not through it: the steeper it stands off the wall, the nearer the edge it must start)
          const inset = Math.min(f * 0.8, rad * 0.9 + 0.004 + r() * 0.016), spread = (r() - 0.5) * size * (nP > 4 ? 2.2 : 1.2);
          const u = u0 - odu * inset - ody * spread, y = y0 - ody * inset + odu * spread;
          V.copy(a).addScaledVector(t, u).addScaledVector(n, -0.036); V.y = a.y + y;
          // its lean: out past the edge, fanned, and up off the wall (no steeper than clears the moulding's face, ~3 cm proud)
          const fan = (r() - 0.5) * (k ? 1.9 : 0.5), cu = odu * Math.cos(fan) - ody * Math.sin(fan), cy = odu * Math.sin(fan) + ody * Math.cos(fan);
          const out = Math.max(0.25, cu * odu + cy * ody), elMax = Math.atan2(0.03 - rad * 0.5, inset / out);
          const el = Math.min(Math.max(0.1, elMax), Math.max(0.1, lift + (r() - 0.5) * 0.7)), ce = Math.cos(el);
          ax.copy(t).multiplyScalar(cu * ce).addScaledVector(up, cy * ce).addScaledVector(n, Math.sin(el)).normalize();
          len = Math.max(len, inset / (out * ce) + rad + 0.015);      // (long enough to be seen past the edge)
          Q.setFromUnitVectors(up, ax).multiply(T.setFromAxisAngle(up, r() * Math.PI * 2));
          M.compose(V, Q, S.set(rad, len, rad));
          const h = r() < 0.7 ? hue : hue2, jj = 0.8 + r() * 0.4, col = new THREE.Color(h[0] * jj, Math.min(1, h[1] * (0.85 + r() * 0.2)), h[2] * jj);
          items[r() < 0.55 ? 0 : 1].push({ m: M.clone(), col, w: [j, L.awake ? -1e5 : -1, r(), r()], can: [a.x, a.y, a.z, 0], canN: [a.nx, a.nz, hw, hh] });
          if (len > size * 0.3) tips.push(V.clone().addScaledVector(ax, len * 0.85));
        }
      }
      this.tips.set(L, tips);
    });
    // the meshes: the glass and its core, for each shape of point
    const hook = { uniforms: U, vertexHead: VHEAD, vertex: VBODY, project: PROJECT, fragmentHead: FHEAD, fragment: FBODY, coreFragment: CORE_F };
    const glass = crystalGlass(hook, 'framextal'), heart = crystalCore(hook, 'framextalcore');
    const cS = new THREE.Matrix4().makeScale(0.45, 0.8, 0.45), shapes = [crystalUnit(0.17), crystalUnit(0.34)];
    this.group = new THREE.Group(); this.group.name = 'frame crystals'; this.group.userData.always = true;
    this.states = [];      // [the work's index, the aWork attribute, its offset] for each prism, to wake them
    items.forEach((list, s) => {
      if (!list.length) return;
      const W = new Float32Array(list.length * 4), C = new Float32Array(list.length * 4), N = new Float32Array(list.length * 4);
      list.forEach((it, i) => { W.set(it.w, i * 4); C.set(it.can, i * 4); N.set(it.canN, i * 4); });
      const aW = new THREE.InstancedBufferAttribute(W, 4), aC = new THREE.InstancedBufferAttribute(C, 4), aN = new THREE.InstancedBufferAttribute(N, 4);
      for (const [geo, mat, core] of [[shapes[s].clone(), glass, false], [shapes[1].clone(), heart, true]]) {
        geo.setAttribute('aWork', aW); geo.setAttribute('aCan', aC); geo.setAttribute('aCanN', aN);
        const m = new THREE.InstancedMesh(geo, mat, list.length);
        list.forEach((it, i) => { m.setMatrixAt(i, core ? new THREE.Matrix4().copy(it.m).multiply(cS) : it.m); m.setColorAt(i, core ? it.col.clone().multiplyScalar(0.9) : it.col); });
        m.frustumCulled = false; m.renderOrder = core ? 3 : 4; m.name = core ? 'frame crystal core' : 'frame crystal'; m.userData.always = true; m.layers.set(VIEW);
        this.group.add(m);
      }
      this.states.push(aW);
    });
    parent.add(this.group);
    this.count = items[0].length + items[1].length;

    // the scan line
    this.line = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.5), lineMaterial());
    this.line.visible = false; this.line.renderOrder = 5; this.line.frustumCulled = false; this.line.userData.always = true; this.line.layers.set(VIEW);
    parent.add(this.line);
    // the meld
    const mp = new Float32Array(MELD * TRAIL * 3), mk = new Float32Array(MELD * TRAIL), g = new THREE.BufferGeometry();
    g.setAttribute('position', this.mPos = new THREE.BufferAttribute(mp, 3)); g.setAttribute('aK', this.mK = new THREE.BufferAttribute(mk, 1));
    this.motes = new THREE.Points(g, meldMaterial());
    this.motes.visible = false; this.motes.renderOrder = 6; this.motes.frustumCulled = false; this.motes.userData.always = true; this.motes.layers.set(VIEW);
    parent.add(this.motes);
    this.paths = null; this.v = new THREE.Vector3(); this.v2 = new THREE.Vector3();
  }

  // One work's crystals: asleep (-1), woken at `when` on the crystals' clock (a flare, and they go), or gone (-1e5).
  mark(L, when) {
    const j = this.lives.indexOf(L); if (j < 0) return;
    for (const aW of this.states) { const A = aW.array; for (let i = 0; i < A.length; i += 4) if (A[i] === j) A[i + 1] = when; aW.needsUpdate = true; }
  }
  index(L) { return L ? this.lives.indexOf(L) : -1; }

  // Each frame: the clock, which work is looked at or scanned (L, or null), whether every sleeping work shows (all), and
  // how far a scan has charged it.
  frame(t, L, all, charge, calm) {
    const U = this.U; U.uT.value = t; U.uIdx.value = this.index(L); U.uAll.value = all ? 1 : 0; U.uCharge.value = charge; U.uCalm.value = calm ? 1 : 0;
  }

  // The scan line on `art` at height y (world), moving dir (+1 up, -1 down), at strength k (0: none).
  scanLine(art, y, dir, k, t) {
    const m = this.line, U = m.material.uniforms;
    this.U.uScanY.value = y; this.U.uScanK.value = k;
    if (k <= 0.002 || !art) { m.visible = false; return; }
    const f = Math.max(0.03, frameReach(art.work, art.frame || 0.08)), half = art.w / 2 + f + 0.32;
    m.visible = true; m.position.set(art.x + art.nx * 0.03, y, art.z + art.nz * 0.03); m.rotation.set(0, art.rot, 0);
    if (this._lgH !== half) { this._lgH = half; m.geometry.dispose(); m.geometry = new THREE.PlaneGeometry(half * 2, 0.5); }
    U.uHalf.value = half; U.uK.value = k; U.uDir.value = dir; U.uT.value = t;
  }

  // The meld: light out of L's crystals' points and into the lamp, over MELD_T seconds from now (t on the crystals' clock).
  // Each mote leaves its point outwards, away from the canvas, round the outside of the frame and below it, and then into
  // the lamp: never across the picture (where, being artSafe, it would not show anyway). step(t, to) moves it.
  meld(L, t) {
    const tips = this.tips.get(L), a = L && L.art; if (!tips || !tips.length || !a) return false;
    let sd = 977; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const T = new THREE.Vector3(Math.cos(a.rot), 0, -Math.sin(a.rot)), N = new THREE.Vector3(a.nx, 0, a.nz), C = new THREE.Vector3(a.x, a.y, a.z);
    const f = Math.max(0.03, frameReach(a.work, a.frame || 0.08)), hw = a.w / 2 + f, hh = a.h / 2 + f, rel = new THREE.Vector3();
    const at = (u, y, o) => C.clone().addScaledVector(T, u).addScaledVector(N, o).setY(a.y + y);
    this.paths = []; this.meldL = L; this.meldT0 = t;
    for (let i = 0; i < MELD; i++) {
      const p = tips[i % tips.length], u0 = rel.subVectors(p, C).dot(T), y0 = p.y - a.y, side = Math.abs(u0) > hw * 0.3 ? Math.sign(u0) : (r() < 0.5 ? -1 : 1);
      this.paths.push({ p0: p.clone(), p1: at(side * (hw + 0.12 + 0.3 * r()), y0 + 0.05 + 0.15 * r(), 0.12 + 0.2 * r()), p2: at(side * (hw + 0.05 + 0.25 * r()), -hh - 0.2 - 0.3 * r(), 0.45 + 0.35 * r()),
        d: r() * 0.6, s: 0.6 + r() * 0.3, ph: r() * 6.28 });
    }
    this.motes.visible = true; return true;
  }
  get melding() { return !!this.paths; }
  // Moves the meld (t: the clock; to: the lamp; scale: metres to pixels). Returns how much of the light has reached it (0 to 1).
  step(t, to, scale) {
    if (!this.paths) { this.U.uMeld.value = 0; return 0; }
    const T = t - this.meldT0, P = this.mPos.array, K = this.mK.array, v = this.v;
    this.U.uMeld.value = Math.min(1, T / 0.3) * (1 - Math.min(1, Math.max(0, (T - MELD_T + 0.3) / 0.4)));
    this.motes.material.uniforms.uScale.value = scale;
    let arrived = 0;
    const bez = (m, q, out) => { const w = 1 - q, a0 = w * w * w, a1 = 3 * w * w * q, a2 = 3 * w * q * q, a3 = q * q * q;
      return out.set(m.p0.x * a0 + m.p1.x * a1 + m.p2.x * a2 + to.x * a3, m.p0.y * a0 + m.p1.y * a1 + m.p2.y * a2 + to.y * a3, m.p0.z * a0 + m.p1.z * a1 + m.p2.z * a2 + to.z * a3); };
    this.paths.forEach((m, i) => {
      const q0 = Math.max(0, Math.min(1, (T - m.d) / m.s));
      if (q0 >= 1) arrived++;
      for (let j = 0; j < TRAIL; j++) {
        const q = q0 - j * 0.04, n = i * TRAIL + j;
        if (q <= 0 || q0 >= 1) { K[n] = 0; continue; }
        const e = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
        bez(m, e, v); P[n * 3] = v.x; P[n * 3 + 1] = v.y + 0.015 * Math.sin(T * 9 + m.ph); P[n * 3 + 2] = v.z;
        K[n] = Math.min(1, q * 8) * (1 - j / TRAIL) * (1 - Math.max(0, (q0 - 0.9) / 0.1));
      }
    });
    this.mPos.needsUpdate = true; this.mK.needsUpdate = true;
    if (T > MELD_T + 0.2) { this.paths = null; this.motes.visible = false; this.U.uMeld.value = 0; }
    return arrived / MELD;
  }
  stop() { this.paths = null; this.motes.visible = false; this.U.uMeld.value = 0; this.scanLine(null, 0, 1, 0, 0); }
}
