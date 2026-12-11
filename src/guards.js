// Robot security guards. A handful of squat wheeled robots patrol the galleries at night, each on its own
// beat: out along a short chain of rooms and back, stopping in each to sweep its searchlight about. Where
// the light falls (a pool on the floor, cut off by the walls) is where it can see. Stay in it and a "?"
// comes up while it makes up its mind; then "!" and it comes for you, much slower than the car but
// quicker round a corner. Break its line of sight for three seconds and it gives up. Let it get within
// a metre and a half and its prong glows for half a second (time to swerve or duck behind something),
// then a bolt: you are zapped, carried out, and wake up in the dumpster round the back. It keeps 50 chips.
//
// Your headlamp gives you away: lights off, it sees you at 8 m; lights on, at 12 m and faster. Rush past close
// by (5 m) and it hears you and turns to look. Benches
// and low boxes hide a car crouched close behind them; walls, columns and cases hide anything.
//
// Explore only, never in a race, not during a heist; they stand still while you look at a work. Settings
// has a switch (`guards`). The patrols, the grid they drive on and what they can see are in src/guardplan.js.
//
// They are switched off and on a floor at a time from Security Control on Sub-level 1 (src/robotctl.js): control room 1
// has the first floor's, control room 2 the second's (the owner, 2026-12-04). setFloor(f, on) does it: off, every one on
// that floor goes dark where it stands, lamp out, mid-stride, and stays there, a dark statue to be driven round, until it
// is started again ('after-hours.robots'; a new game switches them all on). Dark, they see nothing, chase nothing and send
// nothing home to its painting (src/escapes.js), and the building's systems have no hold on them (src/systems.js). The
// three round the saucer on Sub-level 9 (src/vaultguard.js) are on no board: only the security desk's computer switches
// them, once it has been got into (src/secdesk.js); their state is kept here too (vaultOff). The Settings switch is
// another thing: that takes them out of the building altogether.
// G.robots = { dark (every floor off), floorDark(f), setFloor(f, on), vaultDark, setVault(on), on, count, shutdown(),
// zap(from, o) } is what the rest of the game asks. zap: a robot that is not one of these (the detail round the saucer,
// why 'vault') has caught the toy: the same bolt, the same dumpster.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { feature, features } from './features.js';
import * as TX from './textures.js';
import { confine, groundAt, roomAt } from './plan.js';
import { BOT, ROOM, patrols, beat, cellAt, lineClear, sight, reach, path } from './guardplan.js';
import { mice } from './mice.js';

const PHONE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const COUNT = 16;                     // the same on a phone: the far ones barely cost anything (they tick slowly and are not drawn)
const HALF = 0.62;                      // the searchlight's half-angle, radians
const SEE = { dark: 8, lit: 12 };       // how far it sees you, headlamp off and on
const HEAR = 5;                         // a toy going fast this close is heard, wherever the robot is looking
const FAN = 20;                         // rays in the pool of light on the floor
const LOSE = 3;                         // seconds out of sight and it gives up
const CHARGE = 1.5;                     // the tell before the bolt: "Warning, warning", time enough to get away
const QUIET = 180;                     // seconds with nothing happening before a robot comes for the toy
const ALERT = 1.4;                      // how long it stares, saying nothing yet, before it gives chase
const EVADE = 5;                        // chases shaken off, for the trophy
const FINE = 50;                        // chips it keeps
const KEY = 'after-hours.robots';       // kept with the game: { floors: { 1, 2 }, vault, at } (an older game's { off: true }: everything off)
const FLOORS = [1, 2];
const floorOf = fy => (fy > 2.6 ? 2 : 1);      // (the robots walk the first floor, at 0, and the second, at 5.2)
const TAU = Math.PI * 2;
const wrap = a => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
const turn = (a, b, max) => { const d = wrap(b - a); return a + Math.max(-max, Math.min(max, d)); };
const ease = t => t * t * (3 - 2 * t);

// Everything in the building glows a little in its own colour (src/lights.js); these do too, or at night they are black shapes.
function selfLit(mat, k) {
  mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vColor.rgb * ' + k.toFixed(3) + ';'); };
  mat.customProgramCacheKey = () => 'selfLit' + k;
  return mat;
}

// ------------------------------------------------------------------ the robot --
function paint(g, hex) { g = g.index ? g.toNonIndexed() : g; const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); if (g.attributes.uv) g.deleteAttribute('uv'); return g; }
const cyl = (r0, r1, h, x, y, z, hex, seg = 20, open = false, t0 = 0, tl = TAU) => { const g = new THREE.CylinderGeometry(r0, r1, h, seg, 1, open, t0, tl); g.translate(x, y + h / 2, z); return paint(g, hex); };
const box = (w, h, d, x, y, z, hex) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y + h / 2, z); return paint(g, hex); };
const ball = (r, x, y, z, hex, sy = 1, half = false) => { const g = new THREE.SphereGeometry(r, 16, half ? 6 : 10, 0, TAU, 0, half ? Math.PI / 2 : Math.PI); g.scale(1, sy, 1); g.translate(x, y, z); return paint(g, hex); };
const ring = (r, t, x, y, z, hex, rx = Math.PI / 2) => { const g = new THREE.TorusGeometry(r, t, 6, 20); g.rotateX(rx); g.translate(x, y, z); return paint(g, hex); };
const rodZ = (r, len, x, y, z, hex) => { const g = new THREE.CylinderGeometry(r, r, len, 14); g.rotateX(Math.PI / 2); g.translate(x, y, z + len / 2); return paint(g, hex); };

const SHELL = 0xc8ced6, NAVY = 0x1d2a44, RUBBER = 0x1a1c20, YEL = 0xd9a71c, COPPER = 0xb8733a, DARK = 0x2a2e35;
// The body, which turns with the way it drives: a rubber skirt over its wheels, a pale shell with a navy band and a yellow pinstripe.
function bodyGeo() {
  return mergeGeometries([
    cyl(0.37, 0.39, 0.13, 0, 0.03, 0, RUBBER, 24),
    cyl(0.33, 0.36, 0.06, 0, 0.16, 0, DARK, 24),
    cyl(0.3, 0.335, 0.2, 0, 0.22, 0, SHELL, 24),
    cyl(0.29, 0.3, 0.09, 0, 0.42, 0, NAVY, 24),
    cyl(0.292, 0.292, 0.02, 0, 0.51, 0, YEL, 24),
    cyl(0.26, 0.29, 0.19, 0, 0.53, 0, SHELL, 24),
    ring(0.255, 0.022, 0, 0.72, 0, DARK),
    box(0.3, 0.06, 0.05, 0, 0.09, 0.37, DARK),                 // a bumper, front
    box(0.08, 0.04, 0.02, -0.1, 0.3, 0.315, 0xb0201a), box(0.08, 0.04, 0.02, 0.1, 0.3, 0.315, 0xb0201a),      // reflectors
  ]);
}
// The head, which turns on its own: a navy drum with a pale dome, the searchlight, the antenna and the prong the bolt comes from.
export const NECK = 0.62;          // where the head sits on the body (the foot of its navy collar): it turns and tilts about this
function headGeo() {
  return mergeGeometries([
    cyl(0.22, 0.24, 0.2, 0, 0.72, 0, NAVY, 22),
    ball(0.22, 0, 0.92, 0, SHELL, 0.55, true),
    rodZ(0.075, 0.14, 0, BOT.lens, 0.16, DARK),               // the lamp housing, poking out of the front
    ring(0.075, 0.012, 0, BOT.lens, 0.3, DARK, 0),
    cyl(0.006, 0.006, 0.3, -0.11, 0.95, -0.07, 0x9aa0a8, 6),  // the antenna
    cyl(0.03, 0.035, 0.05, 0.12, 0.95, 0.06, DARK, 10),       // the prong's foot
    (() => { const g = new THREE.CylinderGeometry(0.011, 0.014, 0.16, 8); g.rotateX(0.5); g.translate(0.12, 1.02, 0.1); return paint(g, COPPER); })(),
    ring(0.024, 0.006, 0.12, 0.99, 0.085, COPPER, Math.PI / 2 - 0.5), ring(0.024, 0.006, 0.12, 1.02, 0.1, COPPER, Math.PI / 2 - 0.5), ring(0.024, 0.006, 0.12, 1.05, 0.115, COPPER, Math.PI / 2 - 0.5),
    ball(0.024, 0.12, BOT.emitter, 0.14, COPPER),
  ]);
}
// The parts that glow, in the robot's mood: a visor round the front of the head, the beacon on top, the antenna tip.
function glowGeo() {
  const visor = new THREE.CylinderGeometry(0.243, 0.243, 0.035, 18, 1, true, -1.0, 2.0); visor.translate(0, 0.875, 0);
  const beacon = new THREE.SphereGeometry(0.045, 12, 6, 0, TAU, 0, Math.PI / 2); beacon.scale(1, 1.3, 1); beacon.translate(0, 1.03, -0.03);
  const tip = new THREE.SphereGeometry(0.018, 8, 6); tip.translate(-0.11, 1.26, -0.07);
  for (const g of [visor, beacon, tip]) if (g.attributes.uv) g.deleteAttribute('uv');
  return mergeGeometries([visor.toNonIndexed(), beacon.toNonIndexed(), tip.toNonIndexed()]);
}
const EMIT = new THREE.Vector3(0.12, BOT.emitter, 0.14);        // where the prong's tip is, in the head's frame

const MOOD = {
  calm: new THREE.Color(0.25, 1.1, 1.6), wary: new THREE.Color(2.0, 1.15, 0.15), hunt: new THREE.Color(2.4, 0.18, 0.12),
  poolCalm: new THREE.Color(0.55, 0.72, 0.85), poolWary: new THREE.Color(0.9, 0.62, 0.18), poolHunt: new THREE.Color(1.0, 0.2, 0.14),
  // Sending something home to its painting (src/escapes.js): the lamp goes from its search colour to a warm gallery white.
  warm: new THREE.Color(1.9, 1.62, 1.18), poolWarm: new THREE.Color(1.0, 0.74, 0.4),
};
const moodOf = m => (m === 'chase' || m === 'charge' || m === 'hold' ? 'hunt' : m === 'alert' || m === 'search' ? 'wary' : 'calm');

function glyph(ch, colour) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.font = '900 104px ui-rounded, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineWidth = 14; g.strokeStyle = 'rgba(10,12,18,0.9)'; g.strokeText(ch, 64, 70); g.fillStyle = colour; g.fillText(ch, 64, 70);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// The pool of light on the floor: a fan of rays, each stopped by the first wall, bright near the lamp and soft at the edges.
const POOL_V = 'attribute float aT; attribute float aE; varying float vT; varying float vE; void main() { vT = aT; vE = aE; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const POOL_F = 'uniform vec3 uC; uniform float uK; varying float vT; varying float vE; void main() { float edge = 1.0 - smoothstep(0.55, 1.0, abs(vE)); float fall = (1.0 - smoothstep(0.5, 1.0, vT)) * (0.45 + 0.55 * smoothstep(0.0, 0.18, vT)); gl_FragColor = vec4(uC * (edge * fall * uK), 1.0); }';
const EDGE_F = 'uniform vec3 uC; uniform float uW; varying float vT; varying float vE; void main() { float a = abs(vE); float inE = 1.0 - smoothstep(0.88, 1.0, a); float inT = 1.0 - smoothstep(0.9, 1.0, vT); float rim = smoothstep(0.45, 0.82, a) * inE * inT; float end = smoothstep(0.55, 0.86, vT) * inT * inE; float al = (max(rim, end) * 0.46 + 0.12 * inE * inT) * smoothstep(0.02, 0.2, vT) * uW; gl_FragColor = vec4(uC, al); }';
function poolMesh() {
  const n = FAN * 3, pos = new Float32Array(n * 3), t = new Float32Array(n), e = new Float32Array(n);
  for (let i = 0; i < FAN; i++) { const e0 = -1 + 2 * i / FAN, e1 = -1 + 2 * (i + 1) / FAN; e[i * 3] = (e0 + e1) / 2; e[i * 3 + 1] = e0; e[i * 3 + 2] = e1; }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('aT', new THREE.BufferAttribute(t, 1).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('aE', new THREE.BufferAttribute(e, 1));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: POOL_V, fragmentShader: POOL_F, uniforms: { uC: { value: MOOD.poolCalm.clone() }, uK: { value: 0.42 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.frustumCulled = false; m.renderOrder = 4; m.matrixAutoUpdate = false;
  // The lamp gone warm (it is sending something home to its painting): light added to a white floor cannot be seen, so
  // the warm pool has an edge of its own that is laid on, not added: a soft amber rim round it and a breath of amber in it.
  const e2 = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: POOL_V, fragmentShader: EDGE_F, uniforms: { uC: { value: new THREE.Color(0.93, 0.56, 0.2) }, uW: { value: 0 } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
  e2.frustumCulled = false; e2.renderOrder = 4; e2.matrixAutoUpdate = false; e2.visible = false; m.add(e2); m.userData.edge = e2;
  return m;
}

// ------------------------------------------------------------------ the bolt --
// A jagged line of light from the prong to whatever it hits, re-struck every few hundredths of a second:
// a strip per segment, turned to face the camera, white-hot down the middle and blue at the edges.
const MAXS = 40;
class Bolt {
  constructor(parent) {
    const g = this.geo = new THREE.BufferGeometry();
    this.pos = new Float32Array(MAXS * 12); this.alpha = new Float32Array(MAXS * 4);
    const uv = new Float32Array(MAXS * 8), idx = new Uint16Array(MAXS * 6);
    for (let i = 0; i < MAXS; i++) { uv.set([0, -1, 0, 1, 1, 1, 1, -1], i * 8); idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3], i * 6); }
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aA', new THREE.BufferAttribute(this.alpha, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      vertexShader: 'attribute float aA; varying vec2 vUv; varying float vA; void main() { vUv = uv; vA = aA; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: 'varying vec2 vUv; varying float vA; void main() { float d = abs(vUv.y); float core = smoothstep(0.35, 0.0, d); float haze = pow(max(1.0 - d, 0.0), 2.5); gl_FragColor = vec4((vec3(2.6, 2.8, 3.2) * core + vec3(0.25, 0.45, 1.6) * haze) * vA, 1.0); }',
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 7; this.mesh.visible = false; parent.add(this.mesh);
    this.pts = new Float32Array(64 * 3); this.segs = new Int16Array(MAXS * 2); this.wid = new Float32Array(MAXS); this.ns = 0;
    this.a = new THREE.Vector3(); this.b = new THREE.Vector3(); this.on = 0; this.re = 0;
    this.glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.radial(0, 1.6), color: new THREE.Color(0.5, 0.7, 1.6), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.glow.visible = false; this.glow.renderOrder = 7; parent.add(this.glow);
  }
  fire(a, b, secs) { this.a.copy(a); this.b.copy(b); this.on = secs; this.re = 0; this.mesh.visible = true; this.glow.visible = true; }
  _strike() {
    const P = this.pts, a = this.a, b = this.b, dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L = Math.hypot(dx, dy, dz) || 1;
    // Two directions square to the line, for the zigzag.
    let ux = -dz, uy = 0, uz = dx; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;
    const vx = (dy * uz - dz * uy) / L, vy = (dz * ux - dx * uz) / L, vz = (dx * uy - dy * ux) / L;
    const N = 14, amp = Math.min(0.16, L * 0.09);
    let np = 0, ns = 0;
    const put = (x, y, z) => { P[np * 3] = x; P[np * 3 + 1] = y; P[np * 3 + 2] = z; return np++; };
    let prev = put(a.x, a.y, a.z);
    const main = [prev];
    for (let i = 1; i <= N; i++) {
      const t = i / N, w = i === N ? 0 : Math.sin(Math.PI * t) * amp, p = (Math.random() - 0.5) * 2 * w, q = (Math.random() - 0.5) * 2 * w;
      const k = put(a.x + dx * t + ux * p + vx * q, a.y + dy * t + uy * p + vy * q, a.z + dz * t + uz * p + vz * q);
      this.segs[ns * 2] = prev; this.segs[ns * 2 + 1] = k; this.wid[ns] = 0.045; ns++; prev = k; main.push(k);
    }
    // A couple of forks off the main line.
    for (let f = 0; f < 3; f++) {
      let from = main[2 + Math.floor(Math.random() * (N - 4))], x = P[from * 3], y = P[from * 3 + 1], z = P[from * 3 + 2];
      const sx = (Math.random() - 0.5) * 2, sy = (Math.random() - 0.7), sz = (Math.random() - 0.5) * 2, sl = Math.hypot(sx, sy, sz) || 1;
      for (let s = 0; s < 4 && ns < MAXS; s++) {
        const st = 0.06 + Math.random() * 0.07; x += (sx / sl + (Math.random() - 0.5)) * st; y += (sy / sl + (Math.random() - 0.5)) * st; z += (sz / sl + (Math.random() - 0.5)) * st;
        const k = put(x, y, z); this.segs[ns * 2] = from; this.segs[ns * 2 + 1] = k; this.wid[ns] = 0.02; ns++; from = k;
      }
    }
    this.ns = ns;
  }
  update(dt, cam) {
    if (this.on <= 0) { if (this.mesh.visible) { this.mesh.visible = false; this.glow.visible = false; } return; }
    this.on -= dt; this.re -= dt;
    if (this.re <= 0) { this._strike(); this.re = this.calm ? 99 : 0.035 + Math.random() * 0.03; this.flick = this.calm ? 1 : Math.random() < 0.18 ? 0.25 : 1; }      // (Reduce motion, this.calm: struck once and held steady, not re-struck fifteen to twenty-eight times a second)
    const P = this.pts, Q = this.pos, A = this.alpha;
    for (let s = 0; s < this.ns; s++) {
      const i0 = this.segs[s * 2] * 3, i1 = this.segs[s * 2 + 1] * 3;
      const ax = P[i0], ay = P[i0 + 1], az = P[i0 + 2], bx = P[i1], by = P[i1 + 1], bz = P[i1 + 2];
      const dx = bx - ax, dy = by - ay, dz = bz - az, mx = (ax + bx) / 2 - cam.x, my = (ay + by) / 2 - cam.y, mz = (az + bz) / 2 - cam.z;
      let sx = dy * mz - dz * my, sy = dz * mx - dx * mz, sz = dx * my - dy * mx;
      const sl = Math.hypot(sx, sy, sz) || 1, w = Math.max(this.wid[s], Math.hypot(mx, my, mz) * 0.004) / sl; sx *= w; sy *= w; sz *= w;
      const i = s * 12;
      Q[i] = ax - sx; Q[i + 1] = ay - sy; Q[i + 2] = az - sz; Q[i + 3] = ax + sx; Q[i + 4] = ay + sy; Q[i + 5] = az + sz;
      Q[i + 6] = bx + sx; Q[i + 7] = by + sy; Q[i + 8] = bz + sz; Q[i + 9] = bx - sx; Q[i + 10] = by - sy; Q[i + 11] = bz - sz;
      const al = this.flick * (this.wid[s] < 0.03 ? 0.7 : 1);
      A[s * 4] = A[s * 4 + 1] = A[s * 4 + 2] = A[s * 4 + 3] = al;
    }
    this.geo.setDrawRange(0, this.ns * 6); this.geo.attributes.position.needsUpdate = true; this.geo.attributes.aA.needsUpdate = true;
    this.glow.position.copy(this.b); const gs = 0.5 + Math.random() * 0.4; this.glow.scale.set(gs, gs, 1); this.glow.material.opacity = this.flick;
  }
}

// Sparks: a few dozen points, flung and falling, hot blue-white going out.
class Sparks {
  constructor(parent) {
    const n = this.n = 96; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.life = new Float32Array(n); this.c = new Float32Array(n * 3); this.next = 0;
    const g = this.geo = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(this.c, 3).setUsage(THREE.DynamicDrawUsage));
    this.mesh = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.045, map: TX.radial(0, 1.4), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 7; this.mesh.visible = false; parent.add(this.mesh); this.live = 0;
  }
  burst(x, y, z, k = 18, power = 2.2) {
    for (let j = 0; j < k; j++) {
      const i = this.next; this.next = (this.next + 1) % this.n;
      this.p[i * 3] = x; this.p[i * 3 + 1] = y; this.p[i * 3 + 2] = z;
      const a = Math.random() * TAU, s = Math.random() * power;
      this.v[i * 3] = Math.cos(a) * s; this.v[i * 3 + 1] = 0.5 + Math.random() * power; this.v[i * 3 + 2] = Math.sin(a) * s;
      this.life[i] = 0.25 + Math.random() * 0.45;
    }
    this.live = 1; this.mesh.visible = true;
  }
  update(dt, floor) {
    if (!this.live) return;
    let any = 0;
    for (let i = 0; i < this.n; i++) {
      if (this.life[i] <= 0) { this.c[i * 3] = this.c[i * 3 + 1] = this.c[i * 3 + 2] = 0; continue; }
      any = 1; this.life[i] -= dt;
      this.v[i * 3 + 1] -= 9.8 * dt;
      this.p[i * 3] += this.v[i * 3] * dt; this.p[i * 3 + 1] += this.v[i * 3 + 1] * dt; this.p[i * 3 + 2] += this.v[i * 3 + 2] * dt;
      if (this.p[i * 3 + 1] < floor) { this.p[i * 3 + 1] = floor; this.v[i * 3 + 1] *= -0.35; this.v[i * 3] *= 0.6; this.v[i * 3 + 2] *= 0.6; }
      const l = Math.max(0, Math.min(1, this.life[i] * 2.2)); this.c[i * 3] = 1.6 * l; this.c[i * 3 + 1] = 1.9 * l; this.c[i * 3 + 2] = 2.6 * l;
    }
    this.geo.attributes.position.needsUpdate = true; this.geo.attributes.color.needsUpdate = true;
    if (!any) { this.live = 0; this.mesh.visible = false; }
  }
}

// ------------------------------------------------------------------ the dumpster --
// A real one: about 1.9 m by 1.1, 1.2 high on four casters, two hinged plastic lids with snow lying on them,
// ribs down the front, fork pockets on the sides, a little rust; two bin bags and a box beside it.
const DW = 1.9, DD = 1.1, DH = 1.18;
const GREEN = 0x23503a, GREEN2 = 0x1b3f2d, RUST = 0x6b3b22, LID = 0x17191b, SNOW = 0xeef2f8;
function dumpsterGeo() {
  const parts = [
    box(DW, DH - 0.14, DD, 0, 0.14, 0, GREEN),
    box(DW + 0.06, 0.06, DD + 0.06, 0, DH - 0.06, 0, GREEN2),                       // the rim
    box(DW + 0.04, 0.05, DD + 0.04, 0, 0.14, 0, GREEN2),                           // the foot
    box(0.12, 0.12, DD + 0.14, -DW / 2 + 0.05, 0.42, 0, GREEN2), box(0.12, 0.12, DD + 0.14, DW / 2 - 0.05, 0.42, 0, GREEN2),      // fork pockets
    box(0.14, 0.06, 0.06, -DW / 2 - 0.02, 0.78, 0, GREEN2), box(0.14, 0.06, 0.06, DW / 2 + 0.02, 0.78, 0, GREEN2),                 // the lifting pins
    box(0.05, 0.05, DD + 0.02, 0, DH - 0.1, 0, GREEN2),                            // the bar between the lids
  ];
  for (const x of [-0.66, -0.22, 0.22, 0.66]) parts.push(box(0.07, DH - 0.3, 0.05, x, 0.2, DD / 2 + 0.02, GREEN2), box(0.09, 0.04, 0.06, x, 0.18, DD / 2 + 0.02, GREEN2));      // ribs, each on a foot
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) parts.push(box(0.06, DH - 0.2, 0.06, sx * (DW / 2 - 0.01), 0.14, sz * (DD / 2 - 0.01), GREEN2));      // the corner posts
  parts.push(box(DW + 0.03, 0.07, 0.04, 0, 0.58, DD / 2 + 0.01, GREEN2));                                    // a band across the front
  for (const sx of [-1, 1]) for (const z of [-0.3, 0.3]) parts.push(box(0.03, DH - 0.36, 0.05, sx * (DW / 2 + 0.01), 0.2, z, GREEN2));      // and ribs down the ends
  for (const [x, y, w, h] of [[-0.48, 0.3, 0.12, 0.08], [0.4, 0.62, 0.09, 0.14], [0.78, 0.24, 0.1, 0.06], [-0.8, 0.85, 0.07, 0.1]]) parts.push(box(w, h, 0.012, x, y, DD / 2 + 0.003, RUST));
  // four swivel casters: a plate under the bin, a fork, a fat rubber wheel with a hub
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const cx = sx * (DW / 2 - 0.15), cz = sz * (DD / 2 - 0.13);
    parts.push(box(0.13, 0.012, 0.13, cx, 0.128, cz, 0x4a4e54), cyl(0.02, 0.02, 0.02, cx, 0.108, cz, 0x555a60, 8));
    for (const s of [-1, 1]) parts.push(box(0.008, 0.07, 0.07, cx + s * 0.03, 0.04, cz, 0x6a6e74));
    const w = new THREE.CylinderGeometry(0.055, 0.055, 0.045, 16); w.rotateZ(Math.PI / 2); w.translate(cx, 0.055, cz); parts.push(paint(w, RUBBER));
    const hub = new THREE.CylinderGeometry(0.022, 0.022, 0.05, 10); hub.rotateZ(Math.PI / 2); hub.translate(cx, 0.055, cz); parts.push(paint(hub, 0x9aa0a8));
  }
  // Snow along the rim, and a drift at its foot against the wall side.
  parts.push(ball(0.5, -0.3, 0.0, -DD / 2 - 0.1, SNOW, 0.35), ball(0.42, 0.55, 0.0, -DD / 2 - 0.05, SNOW, 0.3));
  return mergeGeometries(parts);
}
function lidGeo(withSnow) {
  // In the frame of its hinge, along the back edge: it lies forward over the bin, with a little fall to the front.
  const w = DW / 2 - 0.04, parts = [box(w, 0.045, DD + 0.04, 0, 0, (DD + 0.04) / 2, LID), box(w, 0.07, 0.04, 0, -0.05, DD + 0.04, LID), box(0.18, 0.03, 0.08, -w / 2 + 0.2, 0.04, DD - 0.12, 0x2a2d30), box(0.18, 0.03, 0.08, w / 2 - 0.2, 0.04, DD - 0.12, 0x2a2d30)];
  for (const f of [0.22, 0.5, 0.78]) parts.push(box(w - 0.04, 0.03, 0.05, 0, 0.04, (DD + 0.04) * f, 0x202326));      // moulded ribs across the plastic
  for (const s of [-1, 1]) parts.push(cyl(0.03, 0.03, 0.06, s * (w / 2 - 0.12), -0.03, 0.01, 0x2a2d30, 10));         // the hinge knuckles
  if (withSnow) parts.push(...snowGeo(w));
  const g = mergeGeometries(parts); return g;
}
function snowGeo(w) {
  return [box(w - 0.06, 0.07, DD - 0.06, 0, 0.04, DD / 2, SNOW), ball(0.24, -w / 4, 0.1, DD * 0.35, SNOW, 0.35), ball(0.2, w / 5, 0.1, DD * 0.65, SNOW, 0.3), ball(0.16, 0, 0.1, DD * 0.2, SNOW, 0.35)];
}
function bagsGeo() {
  const b = new THREE.BoxGeometry(0.4, 0.3, 0.32); b.rotateY(0.3); b.translate(0, 0.15, 0);
  const flap = new THREE.BoxGeometry(0.2, 0.01, 0.3); flap.rotateZ(0.5); flap.rotateY(0.3); flap.translate(-0.37, 0.33, 0.06);
  return mergeGeometries([paint(b.translate(-0.55, 0, 0.12), 0x9a7a4c), paint(flap, 0x8a6a40), box(0.36, 0.05, 0.28, -0.55, 0.3, 0.12, SNOW)]);
}
// Bin bags: black polythene, full and slumped, pulled up into a neck and knotted; shiny (their own material).
function bagGeo(r, sy, seed) {
  const g = new THREE.SphereGeometry(r, 18, 12), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x), t = y / r;
    const lump = 1 + 0.09 * Math.sin(a * 3 + seed) * Math.cos(t * 4 + seed) + 0.05 * Math.sin(a * 7 + seed * 2);
    const slump = t < 0 ? 1 + 0.18 * (-t) : 1 - 0.35 * t * t;            // spread at the foot, drawn in to the neck
    x *= lump * slump; z *= lump * slump; y = y * sy; if (t < -0.55) y = -r * sy * 0.55 - (y + r * sy * 0.55) * 0.2;       // flat underneath
    p.setXYZ(i, x, y, z);
  }
  g.translate(0, r * sy * 0.55, 0);
  const neck = new THREE.CylinderGeometry(0.018, 0.06, 0.1, 10); neck.translate(0, r * sy * 1.45 + 0.03, 0);
  const knot = new THREE.SphereGeometry(0.032, 10, 6); knot.scale(1.3, 0.8, 1); knot.translate(0, r * sy * 1.45 + 0.09, 0);
  const ear = new THREE.ConeGeometry(0.025, 0.09, 6); ear.rotateZ(1.1); ear.translate(0.05, r * sy * 1.45 + 0.1, 0);
  const out = mergeGeometries([g, neck, knot, ear].map(q => { q = q.index ? q.toNonIndexed() : q; q.deleteAttribute('uv'); return q; }));
  out.computeVertexNormals(); return out;
}

// The front of the bin: a stencilled notice, a hazard band along the foot, rust weeping from the rim, and dirt.
let _decal = null;
function binDecal() {
  if (_decal) return _decal;
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const c = cv.getContext('2d');
  let s = 91; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  c.clearRect(0, 0, 512, 256);
  for (let i = 0; i < 26; i++) { const x = r() * 512, w = 2 + r() * 6, h = 30 + r() * 140, g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(110,60,30,.55)'); g.addColorStop(1, 'rgba(110,60,30,0)'); c.fillStyle = g; c.fillRect(x, 0, w, h); }      // rust weeping from the rim
  for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '30,26,20' : '160,150,120'},${0.05 + r() * 0.1})`; c.fillRect(r() * 512, 120 + r() * 136, 1 + r() * 4, 1 + r() * 3); }      // road dirt, thicker low down
  // (a word to each bay between the ribs, which stand in front of the decal at x = ±0.22 and ±0.66 m)
  c.fillStyle = 'rgba(232,226,200,.85)'; c.textAlign = 'center';
  const bay = (word, small, u0, u1) => { const w = u1 - u0 - 14; let px = 60; c.font = `700 ${px}px "Arial Black", Arial, sans-serif`; while (c.measureText(word).width > w && px > 10) { px -= 2; c.font = `700 ${px}px "Arial Black", Arial, sans-serif`; } c.fillText(word, (u0 + u1) / 2, 92); px = 18; c.font = `700 ${px}px Arial, sans-serif`; while (c.measureText(small).width > w && px > 8) { px -= 1; c.font = `700 ${px}px Arial, sans-serif`; } c.fillText(small, (u0 + u1) / 2, 121); };
  bay('KEEP', 'LOADING DOCK', 70, 178); bay('LID', 'NO', 204, 308); bay('SHUT', 'PARKING', 335, 442);
  for (let i = 0; i < 50; i++) { c.clearRect(r() * 512, 40 + r() * 100, 1 + r() * 3, 1 + r() * 3); }      // the stencil chipped
  for (let x = -40; x < 552; x += 40) { c.fillStyle = 'rgba(220,170,30,.8)'; c.beginPath(); c.moveTo(x, 256); c.lineTo(x + 20, 256); c.lineTo(x + 44, 222); c.lineTo(x + 24, 222); c.fill(); }      // the hazard band
  c.fillStyle = 'rgba(15,15,15,.55)'; c.fillRect(0, 218, 512, 4);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (_decal = t);
}

// ------------------------------------------------------------------ sound --
function voices(k) {
  const S = k.sound, ok = () => S && S.ctx && S.ctx.state === 'running' && S.master;
  const osc = (type, f0, f1, dur, vol, at = 0, lfo = 0) => {
    if (!ok()) return; const c = S.ctx, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.setValueAtTime(vol, t + Math.max(0.02, dur - 0.08)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = o;
    if (lfo) { const l = c.createOscillator(), lg = c.createGain(), am = c.createGain(); l.frequency.value = lfo; lg.gain.value = 0.5; am.gain.value = 0.5; l.connect(lg); lg.connect(am.gain); o.connect(am); node = am; l.start(t); l.stop(t + dur + 0.05); }
    node.connect(g); g.connect(S.master); o.start(t); o.stop(t + dur + 0.05);
  };
  const sy = k.synth, lines = {};
  // Fetch the recorded lines early so the first alert is not late; decoding waits for the sound to start.
  const files = {}; for (const n of ['intruder-alert', 'warning']) files[n] = fetch(`assets/sfx/${n}.mp3`).then(r => r.arrayBuffer()).catch(() => null);
  return {
    query() { sy.note(660, 0.12, { type: 'triangle', vol: 0.05 }); sy.note(990, 0.2, { type: 'triangle', vol: 0.05, at: 0.12 }); },
    spotted() { for (let i = 0; i < 3; i++) sy.note(1250, 0.07, { type: 'square', vol: 0.03, at: i * 0.09 }); osc('sawtooth', 300, 900, 0.35, 0.025, 0.28); },
    giveUp() { sy.note(700, 0.14, { type: 'triangle', vol: 0.04 }); sy.note(470, 0.3, { type: 'triangle', vol: 0.04, at: 0.13 }); },
    blip() { sy.note(1320, 0.06, { type: 'sine', vol: 0.016 }); },
    charge() { osc('sine', 380, 2200, CHARGE, 0.045); osc('sawtooth', 120, 260, CHARGE, 0.015); },
    crack(big) { sy.noise(big ? 0.25 : 0.14, { vol: big ? 0.2 : 0.12, lp: 9000 }); sy.note(1900, 0.05, { type: 'square', vol: 0.04 }); },
    buzz(dur) { osc('sawtooth', 96, 92, dur, 0.06, 0, 34); osc('square', 192, 180, dur, 0.02, 0, 21); for (let t = 0; t < dur; t += 0.09 + Math.random() * 0.08) sy.noise(0.05, { vol: 0.07, lp: 7000, at: t }); },
    carried() { sy.noise(1.1, { vol: 0.05, lp: 380 }); sy.noise(0.9, { vol: 0.04, lp: 520, at: 0.95 }); sy.note(68, 0.35, { type: 'sine', vol: 0.12, at: 0.62 }); sy.noise(0.2, { vol: 0.08, lp: 260, at: 0.62 }); },
    slam(at = 0) { sy.noise(0.22, { vol: 0.16, lp: 900, at }); sy.note(58, 0.3, { type: 'sine', vol: 0.12, at }); },
    thump() { sy.note(80, 0.18, { type: 'sine', vol: 0.1 }); sy.noise(0.1, { vol: 0.05, lp: 500 }); },
    clang() { sy.note(220, 0.4, { type: 'triangle', vol: 0.06 }); sy.note(331, 0.35, { type: 'triangle', vol: 0.04 }); sy.noise(0.12, { vol: 0.07, lp: 2500 }); },
    boing() { osc('sine', 260, 520, 0.22, 0.05); },
    // A robot's voice: recorded once (macOS "Fred", ring-modulated) so every browser sounds the same.
    // Fetched on first use; only one line plays at a time, and a newer line cuts the older one off.
    speak(name) {
      if (!ok()) return;
      const go = buf => {
        if (!buf || !ok()) return;
        try { if (this._line) this._line.stop(); } catch { /* already over */ }
        const c = S.ctx, src = c.createBufferSource(), g = c.createGain(); g.gain.value = 0.9;
        src.buffer = buf; src.connect(g); g.connect(S.master); src.start();
        this._line = src; src.onended = () => { if (this._line === src) this._line = null; };
      };
      if (lines[name]) return go(lines[name]);
      (files[name] || Promise.resolve(null)).then(a => a && S.ctx.decodeAudioData(a.slice(0)))
        .then(buf => { lines[name] = buf; go(buf); }).catch(() => { /* no voice: the words are on the screen anyway */ });
    },
    talking() { return !!this._line; },
  };
}

// ------------------------------------------------------------------ the feature --
feature({
  id: 'guards',

  init(k) {
    this.k = k; this.v3 = new THREE.Vector3(); this.v3b = new THREE.Vector3(); this.sparkFloor = 0;
    this.seq = null; this.grace = 0; this.wasOn = false; this.blipT = 0; this.prevState = 'play';
    this.off = { 1: false, 2: false }; this.offK = { 1: 0, 2: 0 }; this.vaultOff = false;
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && s.off) { this.off[1] = this.off[2] = true; this.vaultOff = true; }      // (an older game: the one button switched everything off, the saucer's three too)
      else if (s) { for (const f of FLOORS) this.off[f] = !!(s.floors && s.floors[f]); this.vaultOff = !!s.vault; }
    } catch { /* no storage */ }
    for (const f of FLOORS) this.offK[f] = this.off[f] ? 1 : 0;
    const me = this; k.G.robots = { get dark() { return me.dark; }, floorDark: f => !!me.off[f], setFloor: (f, on) => me.setFloor(k, f, on), get vaultDark() { return me.vaultOff; }, setVault: on => me.setVault(k, on),
      get count() { return (me.bots || []).length; }, get on() { return k.G.mode === 'explore' && k.G.set.guards !== false && !me.dark; }, shutdown: () => me.shutdown(k), zap: (from, o) => me.zap(from, o), get modes() { return (me.bots || []).map(b => b.mode); }, get seq() { const S = me.seq; return S ? { stage: S.stage, t: S.t, ct: S.ct, short: !!S.short, why: S.why } : null; }, get baseBin() { const B = me.binB; return B ? { x: B.x, z: B.z, nx: B.nx, nz: B.nz } : null; } };
    this.root = new THREE.Group(); this.root.name = 'security robots'; k.group.add(this.root);
    this.root.userData.always = true;      // (they move about: not for src/stream.js, which would go by where each stood when it was counted and hide it on a phone)
    this.sfx = voices(k);
    const P = this.patrols = patrols(k.plan, COUNT);
    // One body, one head and one set of glowing bits, shared; each robot has its own glow colour, its own pool of light and its own mark.
    this.bodyGeo = bodyGeo(); this.headGeo = headGeo(); this.glowGeo = glowGeo();
    this.mat = selfLit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.15 }), 0.32);
    this.lensMats = { 1: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.3, 2.1) }), 2: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.3, 2.1) }) };      // (a floor's lamps go out together: each floor its own)
    this.lensMat = this.lensMats[1];
    this.lensGeo = new THREE.CircleGeometry(0.062, 18); this.lensGeo.translate(0, 0, 0.301); this.lensGeo.translate(0, BOT.lens, 0);
    this.marks = { '?': glyph('?', '#ffc23a'), '!': glyph('!', '#ff4636') };
    this.bots = P.map((p, i) => this._makeBot(p, i));
    // The bolt and its sparks in a group of their own, drawn wherever they are struck. The base's robots fire this same bolt in
    // the sealed tunnel and base, where src/seal.js switches off for each drawing whatever lies up in the world, and the
    // robots' group, the bolt in it, was all of it up there: the base's catch had the flash and the sound and no bolt (the
    // owner, 2026-12-07, "they don't have the same zap effect that the normal robots have").
    const fx = this.fxRoot = new THREE.Group(); fx.name = 'robot bolt'; fx.userData.always = true; fx.userData.unsealed = true; k.group.add(fx);
    this.bolt = new Bolt(fx); this.sparks = new Sparks(fx);
    this._dumpster();
  },

  // One robot on beat p: its body, head, glow, searchlight pool and mark.
  _makeBot(p, i) {
    const halo = this.halo || (this.halo = TX.radial(0, 1.5));
      const g = new THREE.Group(), head = new THREE.Group();
      const body = new THREE.Mesh(this.bodyGeo, this.mat), hm = new THREE.Mesh(this.headGeo, this.mat);
      const glowMat = new THREE.MeshBasicMaterial({ color: MOOD.calm.clone() }), glow = new THREE.Mesh(this.glowGeo, glowMat), lens = new THREE.Mesh(this.lensGeo, this.lensMats[floorOf(p.fy)]);
      const lensHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: new THREE.Color(0.7, 0.8, 0.85), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); lensHalo.position.set(0, BOT.lens, 0.33); lensHalo.scale.set(0.5, 0.5, 1);
      const beacon = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: MOOD.calm.clone(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); beacon.position.set(0, 1.07, -0.03); beacon.scale.set(0.4, 0.4, 1);
      const spark = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: new THREE.Color(0.6, 0.8, 2.0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 })); spark.position.copy(EMIT); spark.scale.set(0.22, 0.22, 1);
      head.add(hm, glow, lens, lensHalo, beacon, spark); g.add(body, head);
      // (it turns and tilts at its neck, where it sits on the body: turned about the floor, a tilt slid it off its shoulders)
      head.position.y = NECK; for (const c of head.children) c.position.y -= NECK;
      lensHalo.userData.c = lensHalo.material.color.clone();
      const mark = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.marks['?'], transparent: true, depthTest: false })); mark.position.set(0, 1.55, 0); mark.scale.set(0.42, 0.42, 1); mark.visible = false; mark.renderOrder = 9; g.add(mark);
      const pool = poolMesh(); this.root.add(g, pool); g.visible = false; pool.visible = false;
      for (const m of [body, hm, glow, lens]) m.matrixAutoUpdate = true;
      const b = {
        i, P: p, g: p.grid, fy: p.fy, floor: floorOf(p.fy), group: g, head, glowMat, beacon, lensHalo, spark, mark, pool, markOn: '', markT: 0,
        x: 0, z: 0, yaw: 0, look: 0, v: 0, k: 0, mode: 'patrol', mt: 0, dur: 0, sus: 0, seenAt: -99, seen: false, lx: 0, lz: 0, lost: 0, chaseT: 0, cool: 0,
        path: new Float32Array(512), pn: 0, pk: 0, replan: 0, chk: i * 0.017, poolT: 0, slow: 0, phase: i * 1.7, near: false, far: false,
      };
      this._home(b, Math.floor((i * 0.37 % 1) * p.n));
      return b;
  },

  // The lobby's robot, made the first time it is wanted (here, or by src/entry.js, whose cutscene it is in).
  _lobby(k) {
    if (!this.lobbyTried && this.bots) {
      this.lobbyTried = true;
      const L = k.plan.byId[k.plan.front && k.plan.front.a];
      const p = L && beat(k.plan, [L.id], 'bot-lobby');
      if (p) { const b = this._makeBot(p, this.bots.length); b.lobby = true; this._home(b, 0); this.bots.push(b); this.lobbyBot = b; }
      // Its part is the opening scene (src/entry.js): once that has been, or been missed, it is not in the lobby any more.
      const E = k.G.entry; if (this.lobbyBot && E && !E.busy && E.stage !== 'wait') this._retire(this.lobbyBot);
    }
    return this.lobbyBot || null;
  },
  // The lobby's robot, done with: out of the list every other part of the game goes round, and not drawn. (The owner,
  // 2026-12-11: it should leave the lobby so you can explore; patrolling round you, blind until the quiet rule, it was odd.)
  _retire(b) {
    const i = this.bots ? this.bots.indexOf(b) : -1; if (i >= 0) this.bots.splice(i, 1);
    b.gone = true; b.cut = false; b.mode = 'patrol'; b.v = 0; b.pn = 0; b.sus = 0; b.seen = false; b.near = false;
    b.group.visible = false; b.pool.visible = false; b.mark.visible = false; b.markOn = '';
  },
  // A new game: it is back, for the opening scene.
  _restore(b) { if (b && b.gone) { b.gone = false; this.bots.push(b); } },
  // Sent away: it drives off to (x, z), out of sight, sees nobody on the way, and is retired there.
  _leave(b, x, z) { b.cut = false; b.mode = 'leave'; b.mt = 0; b.sus = 0; b.seen = false; this._plan(b, x, z); if (!b.pn) this._retire(b); },

  // Put a robot back on its beat, at point i.
  _home(b, i = 0) {
    const p = b.P; b.k = i % p.n; b.x = p.pts[b.k * 2]; b.z = p.pts[b.k * 2 + 1];
    const j = (b.k + 1) % p.n; b.yaw = b.look = Math.atan2(p.pts[j * 2] - b.x, p.pts[j * 2 + 1] - b.z);
    b.mode = 'patrol'; b.mt = 0; b.v = 0; b.sus = 0; b.lost = 0; b.pn = 0; b.cool = 0; b.seen = false;
  },

  // Where you wake up: in the bin yard round the back, by the staff entrance's air intake (src/ventplan.js), which is
  // the quick way back in. (Without that yard: beside a service door at the back, against the wall, on open ground.)
  _dumpster() {
    const k = this.k, P = k.plan;
    if (P.staffVent) { const b = P.staffVent.bin; this.bin = { x: b.x, z: b.z, nx: b.nx, nz: b.nz, tx: 0, tz: 0, yaw: Math.atan2(b.nx, b.nz), hole: 'staffvent' }; }
    const rank = h => { const r = P.byId[h.a]; const back = r && (r.kind === 'room' || r.kind === 'corridor') && /not public|service|range|foyer/i.test(r.gallery || ''); return (back ? 0 : 10) + ({ flap: 0, dock: 1, duct: 2, window: 3 }[h.kind] ?? 5); };
    const holes = (P.holes || []).filter(h => h.side && h.kind !== 'inner').sort((a, b) => rank(a) - rank(b));
    const inMass = (x, z, m = 0.15) => P.masses.some(q => x > q.x0 - m && x < q.x1 + m && z > q.z0 - m && z < q.z1 + m);
    const clearHere = (x, z) => !inMass(x, z) && Math.abs(groundAt(P, x, z, 0.3)) < 0.04 && !P.obstacles.some(o => x > o.x0 - 0.3 && x < o.x1 + 0.3 && z > o.z0 - 0.3 && z < o.z1 + 0.3 && o.y0 < 1.3) && !P.surfaces.some(s => x > s.x0 - 0.2 && x < s.x1 + 0.2 && z > s.z0 - 0.2 && z < s.z1 + 0.2 && Math.max(s.h0, s.h1) > 0.06);
    for (const h of this.bin ? [] : holes) {
      const n = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[h.side], t = [n[1], -n[0]];
      const face = h.side === 'n' ? h.z0 : h.side === 's' ? h.z1 : h.side === 'e' ? h.x1 : h.x0;
      const hx = (h.x0 + h.x1) / 2, hz = (h.z0 + h.z1) / 2, hw = (h.side === 'n' || h.side === 's' ? h.x1 - h.x0 : h.z1 - h.z0) / 2;
      for (const sgn of [1, -1]) {
        const off = sgn * (hw + DW / 2 + 1.2), out = DD / 2 + 0.2;
        const base = n[0] ? { x: face + n[0] * out, z: hz + t[1] * off } : { x: hx + t[0] * off, z: face + n[1] * out };
        const at = (a, b) => ({ x: base.x + n[0] * a + t[0] * b, z: base.z + n[1] * a + t[1] * b });
        const tests = [at(0, 0), at(DD / 2, DW / 2), at(DD / 2, -DW / 2), at(-DD / 2 + 0.05, DW / 2), at(-DD / 2 + 0.05, -DW / 2), at(DD / 2 + 1.6, -DW / 4), at(DD / 2 + 3, 0), at(4.4, 1.8)];
        if (!tests.every(q => clearHere(q.x, q.z))) continue;
        this.bin = { x: base.x, z: base.z, nx: n[0], nz: n[1], tx: t[0], tz: t[1], yaw: Math.atan2(n[0], n[1]), hole: h.id };
        break;
      }
      if (this.bin) break;
    }
    if (!this.bin) return;
    this.bin.y = 0; this._binAt(this.bin, { snow: true });
    this.binGroup = this.bin.group; this.lid = this.bin.lid; this.lidSnow = this.bin.lidSnow;      // (the yard's: kept by these names for reset())
  },
  // A dumpster built at B ({ x, y, z, nx, nz, yaw }: its front faces n): its body, two lids (the left one flies open), the bags
  // beside it, the stencil, and solid in the plan. snow: snow lying on its lids (out of doors). Fills in B.group, B.lid,
  // B.lidSnow, B.ax, B.az. (The yard's, and the one on Sub-level 9 the base's robots throw the toy into: _baseBin.)
  _binAt(B, { snow = false } = {}) {
    const k = this.k, P = k.plan, by = B.y || 0;
    const g = B.group = new THREE.Group(); g.position.set(B.x, by, B.z); g.rotation.y = B.yaw; g.name = 'dumpster';
    const mat = selfLit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0.1 }), 0.42);
    const body = new THREE.Mesh(dumpsterGeo(), mat);
    // Two lids, hinged along the back: the left one is the one that flies open. Its snow is a separate piece, to come off.
    B.lid = new THREE.Group(); B.lid.position.set(-DW / 4, DH, -DD / 2 - 0.02); B.lid.add(new THREE.Mesh(lidGeo(false), mat));
    B.lidSnow = snow ? new THREE.Mesh(mergeGeometries(snowGeo(DW / 2 - 0.04)), mat) : null; if (B.lidSnow) B.lid.add(B.lidSnow);
    const lid2 = new THREE.Group(); lid2.position.set(DW / 4, DH, -DD / 2 - 0.02); lid2.add(new THREE.Mesh(lidGeo(snow), mat));      // (indoors, no snow)
    const bags = new THREE.Mesh(bagsGeo(), mat); bags.position.set(DW / 2 + 0.45, 0, -0.1);
    const poly = new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: 0.22, metalness: 0.0, emissive: 0x1c2026, emissiveIntensity: 1 });
    const bag1 = new THREE.Mesh(bagGeo(0.27, 0.8, 1.3), poly), bag2 = new THREE.Mesh(bagGeo(0.22, 0.75, 4.1), poly);
    bag1.position.set(DW / 2 + 0.45, 0, -0.1); bag1.rotation.y = 0.6; bag2.position.set(DW / 2 + 0.72, 0, 0.0); bag2.rotation.set(0.12, 2.2, -0.15);
    // On the front, between the ribs: the stencil and the grime of a working bin.
    const decal = new THREE.Mesh(new THREE.PlaneGeometry(DW - 0.2, DH - 0.36), new THREE.MeshStandardMaterial({ map: binDecal(), transparent: true, depthWrite: false, roughness: 0.8, emissiveMap: binDecal(), emissive: 0xffffff, emissiveIntensity: 0.32, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    decal.position.set(0, 0.14 + (DH - 0.14) / 2, DD / 2 + 0.002);
    g.add(body, B.lid, lid2, bags, bag1, bag2, decal); k.group.add(g);
    // Solid: the bin and the bags (in the bin's frame, turned into the plan's).
    // (the plan's x along the bin is -t: the group's +x is the tangent turned by its yaw)
    const ax = Math.cos(B.yaw), az = -Math.sin(B.yaw); B.ax = ax; B.az = az;      // the group's local +x in the world
    B.tx = ax; B.tz = az;
    const foot = (lx0, lx1, lz0, lz1, top) => { const cs = [[lx0, lz0], [lx1, lz0], [lx0, lz1], [lx1, lz1]].map(([a, b]) => ({ x: B.x + B.tx * a + B.nx * b, z: B.z + B.tz * a + B.nz * b })); P.obstacles.push({ x0: Math.min(...cs.map(c => c.x)), x1: Math.max(...cs.map(c => c.x)), z0: Math.min(...cs.map(c => c.z)), z1: Math.max(...cs.map(c => c.z)), y0: by, y1: by + top }); };
    foot(-DW / 2 - 0.05, DW / 2 + 0.05, -DD / 2 - 0.05, DD / 2 + 0.05, DH + 0.05);
    foot(DW / 2 + 0.1, DW / 2 + 1.02, -0.47, 0.32, 0.55);      // (the bags and the box)
    if (B.indoor && k.G.warm) k.G.warm(g).catch(() => {});      // (made mid-game: its shaders compiled before the lid flies open)
    return B;
  },
  // The bin on Sub-level 9 that the base's security robots throw the toy into (src/baserun.js; the owner, 2026-12-05: "when
  // caught it should toss you into a trash can inside sub level 9, and you should be thrown out again"). In the Debriefing room,
  // off to the side (the owner, 2026-12-05, of it beside the blast door: "the location of this needs to be like off to the
  // side"): against a side wall, as far from the way across the room (its door to the blast door) as it will go, and not
  // near either door; set down in front of it facing the blast door. Made the first time it is wanted (it is in no plan the
  // culling table was made from).
  // The base's other bin, in the generator hall (src/baserun.js _binRoom: caught in the hall or the service way, the toy is
  // carried back to the hall, the run's last checkpoint, not to the far end of the tunnel; the redesign, 2026-12-07): against
  // the hall's south wall, west of its door, its front to the hall, clear of everything, with room in front to land the toy.
  _hallBin() {
    if (this.binH !== undefined) return this.binH;
    this.binH = null;
    const k = this.k, P = k.plan, R = P.byId['B-power']; if (!R) return null;
    const y = R.y, d = (P.doors || []).find(q => (q.a === 'B-power' && q.b === 'B-conc') || (q.b === 'B-power' && q.a === 'B-conc'));
    const clear = (x, z) => x > R.x0 + 0.3 && x < R.x1 - 0.3 && z > R.z0 + 0.3 && z < R.z1 - 0.3 && !P.obstacles.some(o => !(o.gate && o.gate.off) && x > o.x0 - 0.25 && x < o.x1 + 0.25 && z > o.z0 - 0.25 && z < o.z1 + 0.25 && o.y0 < y + 1.3 && o.y1 > y + 0.05);
    const nx = 0, nz = -1, yaw = Math.atan2(nx, nz), ax = Math.cos(yaw), az = -Math.sin(yaw), z = R.z1 - DD / 2 - 0.12;
    const dx0 = d ? Math.min(d.x0, d.x1) : R.x1;
    for (let x = dx0 - DW / 2 - 1.6; x > R.x0 + DW / 2 + 1.4; x -= 0.4) {
      const at = (a, b) => ({ x: x + ax * a + nx * b, z: z + az * a + nz * b });
      const pts = [at(0, 0), at(DW / 2, 0), at(-DW / 2, 0), at(DW / 2 + 0.9, 0), at(-DW / 4, DD / 2 + 1.5), at(-DW / 4, DD / 2 + 3.2), at(-DW / 4 - 2.4, DD / 2 + 2.7)];
      if (!pts.every(q => clear(q.x, q.z))) continue;
      return (this.binH = this._binAt({ x, y, z, nx, nz, yaw, hole: 'B-power', indoor: true, face: { x: (R.x0 + R.x1) / 2, z: (R.z0 + R.z1) / 2 } }));
    }
    console.warn('guards: no room for the bin in the generator hall');
    return null;
  },
  _baseBin(room) {
    if (room === 'B-power') { const H = this._hallBin(); if (H) return H; }
    if (this.binB !== undefined) return this.binB;
    this.binB = null;
    const k = this.k, P = k.plan, R = P.byId['X-brief'], F = P.finale, bd = F && F.blast;
    if (!R || !bd) return null;
    const y = R.y, clear = (x, z) => x > R.x0 + 0.3 && x < R.x1 - 0.3 && z > R.z0 + 0.3 && z < R.z1 - 0.3 && !P.obstacles.some(o => !(o.gate && o.gate.off) && x > o.x0 - 0.25 && x < o.x1 + 0.25 && z > o.z0 - 0.25 && z < o.z1 + 0.25 && o.y0 < y + 1.3 && o.y1 > y + 0.05);
    // Against a wall of the room, its front to the room, clear of the furniture, of every doorway, and with room in front to
    // land the toy. Ranked by how far it is from the way across (the segment between the doorways' middles), and from the
    // doors themselves (a corner by the blast door is off the line, but still in the way of the tunnel's mouth).
    // The bay the room's fit-out keeps bare for it (src/finalefit.js), if it is there and clear.
    if (R.binBay) {
      const { x, z, nx, nz } = R.binBay, yaw = Math.atan2(nx, nz);
      if (clear(x, z)) return (this.binB = this._binAt({ x, y, z, nx, nz, yaw, hole: 'X-brief', indoor: true, face: { x: bd.x, z: bd.z } }));
    }
    const doors = [...(P.doors || []).filter(d => d.a === 'X-brief' || d.b === 'X-brief'), bd.door].filter(Boolean);
    const mids =doors.map(d => ({ x: (d.x0 + d.x1) / 2, z: (d.z0 + d.z1) / 2 }));
    const toSeg = (x, z, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1, u = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / L2)); return Math.hypot(x - a.x - dx * u, z - a.z - dz * u); };
    const offWay = (x, z) => { let w = Infinity; for (let i = 0; i < mids.length; i++) for (let j = i + 1; j < mids.length; j++) w = Math.min(w, toSeg(x, z, mids[i], mids[j])); for (const m of mids) w = Math.min(w, 0.8 * Math.hypot(x - m.x, z - m.z)); return w; };
    const walls = [{ nx: -1, nz: 0, x: R.x1 - DD / 2 - 0.12, z: null }, { nx: 1, nz: 0, x: R.x0 + DD / 2 + 0.12, z: null }, { nx: 0, nz: -1, x: null, z: R.z1 - DD / 2 - 0.12 }, { nx: 0, nz: 1, x: null, z: R.z0 + DD / 2 + 0.12 }];
    const spots = [];
    for (const w of walls) for (let t = 0; ; t += 0.4) {
      const x = w.x != null ? w.x : R.x0 + 0.4 + t, z = w.z != null ? w.z : R.z0 + 0.4 + t;
      if (x > R.x1 - 0.4 || z > R.z1 - 0.4) break;
      spots.push({ x, z, nx: w.nx, nz: w.nz, d: -offWay(x, z) });
    }
    spots.sort((p, q) => p.d - q.d);
    for (const { x, z, nx, nz } of spots) {
      if (doors.some(d => x > Math.min(d.x0, d.x1) - DW / 2 - 0.9 && x < Math.max(d.x0, d.x1) + DW / 2 + 0.9 && z > Math.min(d.z0, d.z1) - DW / 2 - 0.9 && z < Math.max(d.z0, d.z1) + DW / 2 + 0.9)) continue;
      const yaw = Math.atan2(nx, nz), ax = Math.cos(yaw), az = -Math.sin(yaw), at = (a, b) => ({ x: x + ax * a + nx * b, z: z + az * a + nz * b });
      const pts = [at(0, 0), at(DW / 2, 0), at(-DW / 2, 0), at(DW / 2 + 0.9, 0), at(-DW / 4, DD / 2 + 1.5), at(-DW / 4, DD / 2 + 3.2)];
      if (!pts.every(q => clear(q.x, q.z))) continue;
      return (this.binB = this._binAt({ x, y, z, nx, nz, yaw, hole: 'X-brief', indoor: true, face: { x: bd.x, z: bd.z } }));
    }
    console.warn('guards: no room for the bin on Sub-level 9');
    return null;
  },
  _local(lx, ly, lz, out, B = (this.seq && this.seq.B) || this.bin) { return out.set(B.x + B.ax * lx + B.nx * lz, (B.y || 0) + ly, B.z + B.az * lx + B.nz * lz); },

  reset(k) {
    this._release(true);
    if (this.bots) for (const b of this.bots) { this._home(b, b.k); b.group.visible = false; b.pool.visible = false; }
    if (this.lidSnow) { this.lidSnow.visible = true; this.lid.rotation.x = 0; this.binGroup.position.y = 0; }
    this.grace = k.G.t + 20;            // a moment to get your bearings on a new night
  },

  // Every floor off: what the rest of the game used to ask as 'shut down'.
  get dark() { return !!(this.off && this.off[1] && this.off[2]); },
  botDark(b) { return !!(this.off && this.off[b.floor]); },
  _keep(k) { const G = k.G; try { localStorage.setItem(KEY, JSON.stringify({ floors: { 1: this.off[1], 2: this.off[2] }, vault: this.vaultOff, at: Math.round((G.tm && G.tm.play) || 0) })); } catch { /* it lasts the visit */ } },

  // A new game: they are switched on again, every one.
  fresh() {
    for (const f of FLOORS) { this.off[f] = false; this.offK[f] = 0; if (this.lensMats) this.lensMats[f].color.setRGB(2.2, 2.3, 2.1); }
    this.vaultOff = false; try { localStorage.removeItem(KEY); } catch { /* fine */ }
    for (const b of this.bots || []) { b.head.rotation.z = 0; if (b.lensHalo) b.lensHalo.material.color.copy(b.lensHalo.userData.c); }
  },
  // Both floors off at once (an older call; src/robotctl.js now switches a floor at a time).
  shutdown(k = this.k) { const a = this.setFloor(k, 1, false), b = this.setFloor(k, 2, false); return a || b; },
  // A floor switched off from its board in Security Control (src/robotctl.js), or on again. Off: each stops where it stands;
  // whatever it was doing is over, and whatever had a hold of it lets go (something it was sending home to its painting,
  // the building's systems). On: the lamps come up and each goes back to its beat from where it stood.
  setFloor(k = this.k, f, on) {
    if (!(f in this.off) || this.off[f] === !on) return false;
    const G = k.G; this.off[f] = !on; this.offK[f] = 0; this._keep(k);
    for (const b of this.bots || []) {
      if (b.floor !== f) continue;
      if (!on) {
        if (b.tend && G.escapes && G.escapes._untend) { try { G.escapes._untend(b, this, false); } catch { b.tend = null; } }
        if (b.sys) { const sf = features.find(q => q.id === 'systems'); try { if (sf && sf._free) sf._free(b); else b.sys = null; } catch { b.sys = null; } }
      } else { b.head.rotation.z = 0; if (b.lensHalo) b.lensHalo.material.color.copy(b.lensHalo.userData.c); }
      if (b.cut) continue;
      b.mode = 'patrol'; b.mt = 0; b.v = 0; b.sus = 0; b.seen = false; b.lost = 0; b.pn = 0; b.heard = null;
      if (on) this._return(b);
    }
    if (on) this.lensMats[f].color.setRGB(2.2, 2.3, 2.1);
    this._motors(k, on);
    try { if (G.tm && G.tm.event) G.tm.event(on ? 'robots-on' : 'robots-off', String(f), { play: Math.round((G.tm && G.tm.play) || 0), units: (this.bots || []).filter(b => b.floor === f).length }); } catch { /* fine */ }
    try { window.dispatchEvent(new CustomEvent('museum:robots', { detail: { event: on ? 'on' : 'off', floor: f } })); } catch { /* fine */ }
    return true;
  },
  // The three round the saucer, from the desk's computer (src/secdesk.js): src/vaultguard.js reads vaultOff.
  setVault(k = this.k, on) {
    if (this.vaultOff === !on) return false;
    const G = k.G; this.vaultOff = !on; this._keep(k);
    try { if (G.tm && G.tm.event) G.tm.event(on ? 'robots-on' : 'robots-off', 'SL9', { play: Math.round((G.tm && G.tm.play) || 0) }); } catch { /* fine */ }
    try { window.dispatchEvent(new CustomEvent('museum:robots', { detail: { event: on ? 'on' : 'off', floor: 'SL9' } })); } catch { /* fine */ }
    return true;
  },
  // The sound of it: a floor's motors winding down at once (or up again).
  _motors(k, on) {
    const S = k.sound, ok = S && S.ctx && S.ctx.state === 'running' && S.master;
    if (ok) { const c = S.ctx, t = c.currentTime; for (const [a, z, vol, type] of [[190, 28, 0.07, 'sawtooth'], [95, 20, 0.08, 'sine'], [760, 60, 0.02, 'square']]) { const [f0, f1] = on ? [z, a] : [a, z], o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + 1.6); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8); o.connect(g); g.connect(S.master); o.start(t); o.stop(t + 1.9); } }
    if (!on) k.synth.noise(0.3, { vol: 0.05, lp: 500, at: 1.5 });
  },

  spots() {
    const out = (this.bots || []).map(b => ({ kind: 'thing', id: b.P.id, name: 'Security robot (' + b.P.rooms.join(', ') + ')', x: b.x, y: b.fy, z: b.z }));
    if (this.bin) out.push({ kind: 'thing', id: 'dumpster', name: 'The dumpster', x: this.bin.x, y: 0, z: this.bin.z });
    return out;
  },

  // ---------------------------------------------------------------- each frame
  update(dt, k) {
    const G = k.G, on = G.mode === 'explore' && G.set.guards !== false && !!this.bots && this.bots.length > 0;
    if (!on) {
      const own = this.seq && (this.seq.own || this.seq.why === 'base') && G.mode === 'explore';      // (carried out of a heist's cage, or caught by the base's robots, which are not the museum's: that goes on with the robots switched off in Settings; it used to hold the toy for ever)
      if (this.wasOn) { this.wasOn = false; if (!own) this._release(true); for (const b of this.bots || []) { b.group.visible = false; b.pool.visible = false; } }
      if (own) { this._sequence(dt, k); this.calm = this.bolt.calm = !!(G.set && G.set.reduce); this.bolt.update(dt, G.camera ? G.camera.position : k.v.pos); this.sparks.update(dt, this.sparkFloor); }
      return;
    }
    this.wasOn = true;
    // The lobby's own robot: one beat up and down the Michigan Avenue lobby, past the front doors, the first one most people meet.
    // Built on the first frame rather than at the start, so the coat-check counter (src/lobby.js) is on its plan as somewhere to hide.
    this._lobby(k);
    const v = k.v, p = v.pos, now = G.t, cam = G.camera ? G.camera.position : p;
    if (this.dark) return this._dark(dt, k, v, p, cam);
    // Back from something else (a look, a game, the pause menu): a moment before anybody can see you.
    if (G.state !== this.prevState) { if (G.state === 'play') this.grace = Math.max(this.grace, now + 1.5); this.prevState = G.state; }
    if (this.seq) this._sequence(dt, k);
    const frozen = G.state !== 'play';          // looking at a work: they stand where they are
    // Looking at a work: they pass by, and any after you give up; a moment's grace after you look away.
    if (!!G.study !== !!this.prevStudy) { if (!G.study) this.grace = Math.max(this.grace, now + 2); this.prevStudy = !!G.study; }
    if (G.study) for (const b of this.bots || []) if (b.mode === 'chase' || b.mode === 'charge' || b.mode === 'alert') { b.sus = 0; this._return(b); }
    // On a mouse's tail (src/mice.js following(): one the toy set off, running or sat up at a stop, within ten metres,
    // not gone on alone, for at most 30 s from its bolt): they leave the toy alone, as they do one stood at a picture.
    // Any after it give up, and there are two seconds' grace when it ends. A mouse's run goes through their beats, and
    // the Rice building's was lost to its robot four times in fifteen.
    const tailing = mice.following();
    if (tailing !== !!this.prevTail) { if (!tailing) this.grace = Math.max(this.grace, now + 2); this.prevTail = tailing; }
    if (tailing) for (const b of this.bots || []) if (b.mode === 'chase' || b.mode === 'charge' || b.mode === 'alert') { b.sus = 0; this._return(b); }
    // A robot comes for the toy only when nothing has happened for a few minutes and the player is on nothing else (the
    // owner, 2026-12-04: "it just needs to happen to you if nothing has happened in a few minutes and you are not on
    // quest"). Until then they go round their beats and see nothing. Then the nearest on the toy's floor comes looking.
    const busy = G.racing || (G.heist && G.heist.active) || tailing || G.cutscene || G.held || G.ducted || (G.robotctl && G.robotctl.busy) || (G.scav && G.scav.busy) || (G.roomId && G.plan.byId[G.roomId] && G.plan.byId[G.roomId].secret);
    const quiet = (performance.now() - ((G.tm && G.tm.lastAt) || this.born || (this.born = performance.now()))) / 1000 > QUIET;
    const hunting = this.bots.some(q => q.mode === 'chase' || q.mode === 'charge' || q.mode === 'hold' || q.mode === 'alert');
    const due = !busy && (quiet || hunting);
    if (due && !hunting && quiet && now > (this.sentAt || 0) + 9) this._send(k, p);
    const watch = due && !frozen && !G.held && !G.study && !tailing && !G.racing && now > this.grace && !(G.heist && G.heist.active);      // (and not in a race: src/racespots.js)
    const lamp = !!G.lampOn, drone = v.kind === 'drone';
    let nearest = 1e9;
    const eye = G.cineEye && G.cineEye.at && G.robotctl && G.robotctl.busy ? G.cineEye.at : null;      // (robot patrol control's scene, src/robotctl.js, looks at one a long way from the toy)
    this._fade(dt);
    for (const b of this.bots) {
      if (b.cut) continue;      // (somebody else has this one for now, and draws it: the lobby's robot until the saucer has been seen off, src/entry.js)
      if (this.off[b.floor]) { this._darkBot(b, k, v, p, cam); continue; }      // (its floor switched off at its board: src/robotctl.js)
      const dx = p.x - b.x, dz = p.z - b.z, d2 = dx * dx + dz * dz, dy = p.y - b.fy;
      const sameLevel = dy > -1.5 && dy < 4;
      b.near = sameLevel && d2 < 45 * 45; b.far = !sameLevel || d2 > 60 * 60;
      if (eye && Math.abs(eye.y - b.fy - 1) < 3 && (eye.x - b.x) ** 2 + (eye.z - b.z) ** 2 < 45 * 45) { b.near = true; b.far = false; }
      if ((b.rt = (b.rt || 0) - dt) <= 0) { b.rt = 0.3; const r = roomAt(k.plan, b.x, b.z, b.fy + 0.5); b.room = r ? r.id : null; }
      if (!frozen) {
        if (b.far) { b.slow += dt; if (b.slow >= 0.25) { this._step(b, Math.min(b.slow, 0.5), k, false, lamp, drone, now); b.slow = 0; } }
        else this._step(b, dt, k, watch, lamp, drone, now);
      }
      b.group.visible = b.near; b.pool.visible = b.near;
      if (b.near) {
        this._draw(b, dt, now, lamp, frozen, cam);
        const d = Math.sqrt(d2);
        if (d < nearest) nearest = d;
      }
      // You cannot drive through one: it shoves you aside like a heavy thing does.
      if (!G.held && sameLevel && dy < 0.9) {
        const d = Math.sqrt(d2), r = BOT.r + (v.radius || 0.19);
        if (d < r && d > 1e-4) { const nx = dx / d, nz = dz / d, into = v.vel.x * nx + v.vel.z * nz; p.x = b.x + nx * r; p.z = b.z + nz * r; if (into < 0) { v.vel.x -= nx * into * 1.3; v.vel.z -= nz * into * 1.3; } confine(k.plan, p, v.radius || 0.19, drone); }
      }
    }
    // Never two in one room: one that has left its beat (after you, or looking about) turns back from a room another is in.
    for (const b of this.bots) {
      if (!b.room || !(b.mode === 'chase' || b.mode === 'search' || b.mode === 'alert')) continue;
      if (this.bots.some(q => q !== b && q.room === b.room)) { b.sus = 0; this._return(b); }
    }
    // A tick from the beacon of one nearby, so you hear it round a corner before you see it.
    if (!frozen && nearest < 20 && (this.blipT -= dt) <= 0) { this.blipT = nearest < 10 ? 0.8 : 1.25; this.sfx.blip(); }
    // (no "A security robot!" on first seeing one: it is seen, and its beacon ticks. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    this.calm = this.bolt.calm = !!(G.set && G.set.reduce);
    this.bolt.update(dt, cam);
    this.sparks.update(dt, this.sparkFloor);
  },

  // Shut down (shutdown, above): nobody steps, looks or speaks. Each is drawn where it stopped, its lights dying over a
  // second and a half and then out; it is still in the way, and shoves a toy aside as it always did.
  _dark(dt, k, v, p, cam) {
    const G = k.G;
    if (this.seq) this._sequence(dt, k);            // (a heist's cage still has the toy carried out: carryOut; and the saucer's three still catch: zap)
    this._fade(dt);
    for (const b of this.bots) if (!b.cut) this._darkBot(b, k, v, p, cam);
    this.calm = this.bolt.calm = !!(G.set && G.set.reduce);
    this.bolt.update(dt, cam); this.sparks.update(dt, this.sparkFloor);
  },
  // A dark floor's lamps dying over a second and a half, then out.
  _fade(dt) { for (const f of FLOORS) if (this.off[f]) { const K = this.offK[f] = Math.min(1, this.offK[f] + dt / 1.5), e = K * K * (3 - 2 * K); this.lensMats[f].color.setRGB(2.2 - 2.16 * e, 2.3 - 2.25 * e, 2.1 - 2.04 * e); } },
  // One robot on a floor that is off: drawn where it stopped, still in the way.
  _darkBot(b, k, v, p, cam) {
    const G = k.G, drone = v.kind === 'drone', K = this.offK[b.floor], e = K * K * (3 - 2 * K);
    {
      const dx = p.x - b.x, dz = p.z - b.z, d2 = dx * dx + dz * dz, dy = p.y - b.fy, sameLevel = dy > -1.5 && dy < 4;
      b.near = sameLevel && d2 < 45 * 45; b.far = !b.near; b.v = 0;
      { const eye = G.cineEye && G.cineEye.at && G.robotctl && G.robotctl.busy ? G.cineEye.at : null; if (eye && Math.abs(eye.y - b.fy - 1) < 3 && (eye.x - b.x) ** 2 + (eye.z - b.z) ** 2 < 45 * 45) { b.near = true; b.far = false; } }
      b.group.visible = b.near; b.pool.visible = b.near && K < 1;
      if (b.near) {
        const g = b.group, inside = (cam.x - b.x) ** 2 + (cam.z - b.z) ** 2 < 0.8 * 0.8 && cam.y < b.fy + 1.45;
        g.children[0].visible = b.head.visible = !inside;
        g.position.set(b.x, b.fy, b.z); g.rotation.y = b.yaw; b.head.rotation.y = wrap(b.look - b.yaw); b.head.rotation.z = 0.05 * e;      // (its head a little to one side, as it was left)
        b.glowMat.color.copy(MOOD.calm).multiplyScalar(1 - e).addScalar(0.012 * e);
        b.beacon.material.color.copy(MOOD.calm).multiplyScalar(0.5 * (1 - e)); b.spark.material.opacity = 0;
        if (b.lensHalo) b.lensHalo.material.color.copy(b.lensHalo.userData.c).multiplyScalar(1 - e);
        if (b.mark.visible) { b.mark.visible = false; b.markOn = ''; }
        if (K < 1) b.pool.material.uniforms.uK.value = 0.42 * (1 - e);
        const edge = b.pool.userData.edge; if (edge) edge.visible = false;
      }
      if (!G.held && sameLevel && dy < 0.9) {
        const d = Math.sqrt(d2), r = BOT.r + (v.radius || 0.19);
        if (d < r && d > 1e-4) { const nx = dx / d, nz = dz / d, into = v.vel.x * nx + v.vel.z * nz; p.x = b.x + nx * r; p.z = b.z + nz * r; if (into < 0) { v.vel.x -= nx * into * 1.3; v.vel.z -= nz * into * 1.3; } confine(k.plan, p, v.radius || 0.19, drone); }
      }
    }
  },

  // ---------------------------------------------------------------- a robot's mind
  _step(b, dt, k, watch, lamp, drone, now) {
    const p = k.v.pos, G = k.G;
    b.mt += dt; b.cool = Math.max(0, b.cool - dt);
    if (b.mode === 'leave') { b.seen = false; if (this._follow(b, BOT.run * 0.7, dt) || b.mt > 40) this._retire(b); else b.look = turn(b.look, b.yaw, 3 * dt); return; }
    // Looking: a few times a second (more often when it is after you).
    if ((b.chk -= dt) <= 0) {
      const hunting = b.mode === 'chase' || b.mode === 'charge';
      b.chk = hunting ? 0.05 : 0.1;
      b.seen = watch && this._sees(b, p, lamp, drone);
      if (b.seen) { b.lx = p.x; b.lz = p.z; b.seenAt = now; }
      if (!hunting && b.mode !== 'alert') {
        if (b.seen) {
          const d = Math.hypot(p.x - b.x, p.z - b.z), range = lamp ? SEE.lit : SEE.dark, sp = Math.hypot(k.v.vel.x, k.v.vel.z);
          b.sus += 0.1 * (lamp ? 2.4 : 1.5) * (0.6 + 1.6 * Math.max(0, 1 - d / range)) * (sp > 4 ? 1.3 : 1);
          if (b.heard != null) b.sus = Math.max(b.sus, 1);      // it turned at a noise and there you are
        } else b.sus = Math.max(0, b.sus - 0.1 * 0.35);
        // Heard: a toy rushing about close by turns its head, and a long look follows.
        if (watch && !b.seen && b.mode !== 'scan') { const d = Math.hypot(p.x - b.x, p.z - b.z), sp = Math.hypot(k.v.vel.x, k.v.vel.z); if (d < HEAR && sp > 2.5 && Math.abs(p.y - b.fy) < 1.5) { b.mode = 'scan'; b.mt = 0; b.dur = 2.2; b.heard = Math.atan2(p.x - b.x, p.z - b.z); } }
        if (b.sus >= 1) {
          b.mode = 'alert'; b.mt = 0; b.sus = 0; this.sfx.query();
          // The first time one sees you, what is at stake, at once (over any other line): it is a setback, not the end.
          if (G.told.has('guards-seen') && lamp) k.once('guards-lamp', 'Lights off: harder to spot.', 3.5);
          G.told.add('guards-seen');      // (no "A security robot has seen you!": INTRUDER ALERT and its siren say it. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
        }
      }
    }
    const look = (a, rate) => { b.look = turn(b.look, a, rate * dt); };
    const atToy = () => Math.atan2(p.x - b.x, p.z - b.z);
    // The building's systems (src/systems.js) may have this robot for now: rained on, halted by a fire test, listening to the PA. True: it has been driven this time.
    if (G.systems && G.systems.guard(b, dt, this)) return;
    // Something out of a painting, in its light (src/escapes.js): it stops, holds the lamp on it, and the lamp sends it home.
    // The toy still comes first when it is the nearer (the looking above goes on as ever). True: it has been driven this time.
    if (G.escapes && G.escapes.guard(b, dt, this, look, p)) return;
    switch (b.mode) {
      case 'patrol': {
        const P = b.P, tx = P.pts[b.k * 2], tz = P.pts[b.k * 2 + 1];
        b.phase += dt * 1.1;
        if (this._go(b, tx, tz, BOT.walk, dt, 2.6)) {
          if (P.scan[b.k]) { b.mode = 'scan'; b.mt = 0; b.dur = 2.4 + ((b.k * 7 + b.i * 3) % 5) * 0.3; }
          b.k = (b.k + 1) % P.n;
        }
        look(b.yaw + Math.sin(b.phase) * 0.45, 2.5);
        break;
      }
      case 'scan':
        b.v = 0; if (b.heard != null) { look(b.heard + Math.sin(b.mt * 1.6) * 0.5, 4.5); if (b.mt > b.dur) b.heard = null; } else look(b.yaw + Math.sin(b.mt * 1.25) * 1.35, 3);
        if (b.mt > b.dur) b.mode = 'patrol';
        break;
      case 'alert':
        b.v = Math.max(0, b.v - dt * 6); if (b.seen) look(atToy(), 5);
        if (b.mt > ALERT) {
          // Only one gives chase at a time: the rest leave it to that one.
          const other = this.bots.some(q => q !== b && (q.mode === 'chase' || q.mode === 'charge' || q.mode === 'hold'));
          if (now - b.seenAt < 0.35 && !other) {
            b.mode = 'chase'; b.mt = 0; b.lost = 0; b.chaseT = 0; b.replan = 0; b.pn = 0; this.sfx.spotted();
            k.callout('INTRUDER ALERT'); this.sfx.speak('intruder-alert');
          } else this._search(b);
        }
        break;
      case 'chase': {
        b.chaseT += dt;
        const d2 = Math.hypot(p.x - b.x, p.z - b.z);
        if (b.seen) b.lost = 0; else b.lost += dt * (d2 > 30 ? 2 : 1);
        if ((b.replan -= dt) <= 0) { b.replan = 0.3; this._plan(b, b.lx, b.lz); if (!b.pn) b.lost += 0.3; }
        if (b.pn) this._follow(b, BOT.run, dt);
        if (b.seen) look(atToy(), 8); else look(b.yaw, 4);
        if (b.seen && b.cool <= 0 && this._dist3(b, p) < BOT.reach) { b.mode = 'charge'; b.mt = 0; this.sfx.charge(); k.callout('WARNING! WARNING!'); if (!this.sfx.talking()) this.sfx.speak('warning'); }
        else if (b.lost > LOSE) {
          this.sfx.giveUp();
          if (b.chaseT > 2.5) { this._evaded(k); k.callout('SHAKEN OFF'); }
          this._search(b);
        }
        break;
      }
      case 'charge':
        b.v = Math.max(0, b.v - dt * 30); if (b.pn && b.v > 0) this._follow(b, b.v, dt);
        look(atToy(), 9);
        if (b.mt >= CHARGE) this._fire(b, k, lamp, drone);
        break;
      case 'search':
        // Going to see where it saw you last, then looking about.
        if (b.pn && b.pk < b.pn) this._follow(b, BOT.look, dt);
        else { b.v = 0; look(b.yaw + Math.sin(b.mt * 2.1) * 1.5, 4); if (b.dur < 0) b.dur = b.mt + 2.4; }
        if (b.dur >= 0 && b.mt > b.dur) this._return(b);
        break;
      case 'return':
        if (b.pk < b.pn) this._follow(b, BOT.walk * 1.2, dt);
        else { b.mode = 'patrol'; b.mt = 0; }
        look(b.yaw, 3);
        break;
    }
  },
  // The nearest robot on the toy's floor, not already after it, goes to where the toy is and looks about (and is sent again
  // every nine seconds while it is still quiet: the toy may have moved on).
  _send(k, p) {
    this.sentAt = k.G.t; let best = null, bd = 60 * 60;
    for (const b of this.bots) { if (b.cut || this.off[b.floor]) continue; const dy = p.y - b.fy; if (dy < -1.5 || dy > 4) continue; const d2 = (p.x - b.x) ** 2 + (p.z - b.z) ** 2; if (d2 < bd) { bd = d2; best = b; } }
    if (best && best.mode !== 'search') { best.lx = p.x; best.lz = p.z; this._search(best); }
  },
  _search(b) { b.mode = 'search'; b.mt = 0; b.dur = -1; b.lost = 0; this._plan(b, b.lx, b.lz); if (!b.pn) b.dur = 2; },
  _return(b) {
    // The nearest point on its beat, and on from there.
    const P = b.P; let best = 0, bd = Infinity;
    for (let i = 0; i < P.n; i++) { const d = (P.pts[i * 2] - b.x) ** 2 + (P.pts[i * 2 + 1] - b.z) ** 2; if (d < bd) { bd = d; best = i; } }
    b.k = best; b.mode = 'return'; b.mt = 0; this._plan(b, P.pts[best * 2], P.pts[best * 2 + 1], 0);
    if (!b.pn) this._home(b, best);            // (no way back found: it is put back on its beat, never driven through a wall)
  },
  _dist3(b, p) { const e = this._emitter(b, this.v3b); return Math.hypot(p.x - e.x, p.y + 0.1 - e.y, p.z - e.z); },
  _emitter(b, out) {
    const c = Math.cos(b.look), s = Math.sin(b.look);
    return out.set(b.x + EMIT.x * c + EMIT.z * s, b.fy + EMIT.y, b.z - EMIT.x * s + EMIT.z * c);
  },
  // Can it see the toy? In its pool of light (a wedge from the lamp, widened once it is after you), or right up against it, and nothing in the way.
  _sees(b, p, lamp, drone) {
    const dy = p.y - b.fy; if (dy < -0.4 || dy > 2.6) return false;
    const dx = p.x - b.x, dz = p.z - b.z, d = Math.hypot(dx, dz);
    const hunting = b.mode === 'chase' || b.mode === 'charge' || b.mode === 'alert';
    const range = (lamp ? SEE.lit : SEE.dark) * (hunting ? 1.6 : 1), half = HALF * (hunting ? 1.8 : 1);
    if (d > range) return false;
    if (d > 1.2 && Math.abs(wrap(Math.atan2(dx, dz) - b.look)) > half) return false;
    if (cellAt(b.g, p.x, p.z) < 0) return false;
    return sight(b.g, b.x, b.z, p.x, p.z, !drone && dy < 0.5);
  },
  // A way to (x, z) over its grid: straight there if it can be driven straight, or found.
  _plan(b, x, z, limit = 9000) {
    if (lineClear(b.g, b.x, b.z, x, z)) { b.path[0] = b.x; b.path[1] = b.z; b.path[2] = x; b.path[3] = z; b.pn = 2; b.pk = 1; return; }
    b.pn = path(b.g, b.x, b.z, x, z, b.path, ROOM, limit); b.pk = 1;      // (its first point is where it stands)
  },
  _follow(b, speed, dt) {
    while (b.pk < b.pn) {
      const tx = b.path[b.pk * 2], tz = b.path[b.pk * 2 + 1];
      if (this._go(b, tx, tz, speed, dt, 7)) { b.pk++; if (b.pk >= b.pn) return true; continue; }
      return false;
    }
    return true;
  },
  // Drive towards (tx, tz) along the straight line from where it is (which the planner has passed as clear).
  // It turns its body first, slows for the turn, and arrives. Returns true on arriving.
  _go(b, tx, tz, speed, dt, rate) {
    const dx = tx - b.x, dz = tz - b.z, d = Math.hypot(dx, dz);
    if (d < 0.04) { b.x = tx; b.z = tz; return true; }
    const want = Math.atan2(dx, dz); b.yaw = turn(b.yaw, want, rate * dt);
    const err = Math.abs(wrap(want - b.yaw)), s = err > 1.2 ? 0 : speed * Math.cos(err);
    const acc = speed > 3 ? 6 : 2.5;
    b.v = b.v < s ? Math.min(s, b.v + acc * dt) : Math.max(s, b.v - 8 * dt);
    const step = Math.min(d, b.v * dt);
    b.x += dx / d * step; b.z += dz / d * step;
    return d - step < 0.04;
  },
  _evaded(k) {
    const T = k.G.trophies; if (!T) return;
    T.flags.evaded = (T.flags.evaded || 0) + 1; T.save();
  },

  // ---------------------------------------------------------------- the bolt
  _fire(b, k, lamp, drone) {
    const p = k.v.pos, e = this._emitter(b, this.v3);
    const seen = this._sees(b, p, lamp, drone) || (Math.hypot(p.x - b.x, p.z - b.z) < 2 && sight(b.g, b.x, b.z, p.x, p.z, false));
    const hit = seen && this._dist3(b, p) <= BOT.reach + 0.3 && !k.G.held && !k.G.study;      // (never anyone looking at a work)
    b.cool = 1.1; b.mode = 'chase'; b.mt = 0;
    if (hit) { b.mode = 'hold'; b.v = 0; b.pn = 0; this._capture(b, k); return; }      // ('hold': it stands over you while it is done)
    // Missed: it strikes the floor where you were going to be, a reach away.
    const end = this.v3b.set(e.x + Math.sin(b.look) * BOT.reach, b.fy + 0.02, e.z + Math.cos(b.look) * BOT.reach);
    this.bolt.fire(e, end, 0.22); this.sparkFloor = b.fy; this.sparks.burst(end.x, end.y + 0.02, end.z, 16, 1.8);
    this.sfx.crack(false);
  },

  // ---------------------------------------------------------------- caught
  _capture(b, k) {
    const G = k.G, v = k.v, e = this._emitter(b, this.v3);
    G.held = true; v.vel.set(0, 0, 0); if (v.kind === 'car') { v.air = false; v.airT = 0; v.vy = 0; v.rail = null; v.flip = v.spin = 0; }
    this.seq = { t: 0, b, B: this.bin, hx: v.pos.x, hy: v.pos.y, hz: v.pos.z, yaw: v.yaw, stage: 'zap', popT: -1, spark: 0 };
    this.sparkFloor = groundAt(k.plan, v.pos.x, v.pos.z, v.pos.y + 0.3);
    this.bolt.fire(e, this.v3b.set(v.pos.x, v.pos.y + 0.1, v.pos.z), 1.05);
    this.sparks.burst(v.pos.x, v.pos.y + 0.12, v.pos.z, 26, 2.4);
    this.sfx.crack(true); this.sfx.buzz(1.05);
    this._fx(k.G.set.reduce ? 0.35 : 0.85, k.G.set.reduce ? '#1a2540' : '#cfe0ff');
    for (const q of this.bots) { if (q !== b && (q.mode === 'chase' || q.mode === 'charge' || q.mode === 'alert')) this._return(q); q.sus = 0; }
    this._skippable(k);
  },
  // A robot that is not one of these has caught the toy (the detail round the saucer on Sub-level 9, src/vaultguard.js):
  // the same bolt, from where its prong is, and the same way out. `o.why`: 'vault'. False if it cannot be done.
  zap(from, o = {}) {
    const k = this.k, G = k.G, v = k.v;
    const base = o.why === 'base', B = base ? this._baseBin(o.bin) : this.bin;      // (the base's robots, src/baserun.js: into the bin at the run's last checkpoint, o.bin, and on no switch of the museum's)
    if (!B || this.seq || G.held || G.mode !== 'explore' || (o.why === 'vault' ? this.vaultOff : !base && this.dark)) return false;      // (the saucer's three are on their own switch: a floor's board does not stop them)
    G.held = true; v.vel.set(0, 0, 0); if (v.kind === 'car') { v.air = false; v.airT = 0; v.vy = 0; v.rail = null; v.flip = v.spin = 0; }
    this.seq = { t: 0, b: null, B, hx: v.pos.x, hy: v.pos.y, hz: v.pos.z, yaw: v.yaw, stage: 'zap', popT: -1, spark: 0, why: o.why || '', fine: o.fine, face: o.face || null };
    this.sparkFloor = groundAt(k.plan, v.pos.x, v.pos.z, v.pos.y + 0.3);
    this.bolt.fire(this.v3.copy(from), this.v3b.set(v.pos.x, v.pos.y + 0.1, v.pos.z), 1.05);
    this.sparks.burst(v.pos.x, v.pos.y + 0.12, v.pos.z, 26, 2.4);
    this.sfx.crack(true); this.sfx.buzz(1.05);
    this._fx(G.set.reduce ? 0.35 : 0.85, G.set.reduce ? '#1a2540' : '#cfe0ff');
    for (const q of this.bots || []) { if (q.mode === 'chase' || q.mode === 'charge' || q.mode === 'alert') this._return(q); q.sus = 0; }
    this._skippable(k);
    return true;
  },
  // Somebody else has caught the toy (the heist's cage, src/heist.js): it is carried out the same way, to the same
  // dumpster. `o.fine`: the chips kept (a robot keeps FINE; a cage keeps none). `o.why`: 'heist'. Returns false if it
  // cannot be done (nowhere to put it, or it is being carried already).
  carryOut(o = {}) {
    const k = this.k, G = k.G, v = k.v;
    if (!this.bin || this.seq || G.mode !== 'explore') return false;
    G.held = true; v.vel.set(0, 0, 0); if (v.kind === 'car') { v.air = false; v.airT = 0; v.vy = 0; v.rail = null; v.flip = v.spin = 0; }
    this.seq = { t: 0, b: null, B: this.bin, hx: v.pos.x, hy: v.pos.y, hz: v.pos.z, yaw: v.yaw, stage: 'fade', popT: -1, spark: 0, own: true, fine: o.fine == null ? FINE : o.fine, why: o.why || '' };
    for (const q of this.bots || []) { if (q.mode === 'chase' || q.mode === 'charge' || q.mode === 'alert') this._return(q); q.sus = 0; }
    this._skippable(k);
    return true;
  },
  // From the bolt to the toy set down by the bin it is a cutscene: Space, Enter, any key, a pad's button or a tap skips to
  // the toy set down (the lid still to bang shut). (No preventDefault on the tap: in an iframe that would eat the keyboard.)
  _skippable(k) {
    const G = k.G;
    this._cut = inp => { if (inp.queue && inp.queue.size) this._skipIt(); if (inp.queue) inp.queue.clear(); };
    G.cutscene = this._cut;
    // (no action card while it plays: the toy carried past a whiteboard is not pulled up to it)
    if (!document.getElementById('binnedCss')) { const st = document.createElement('style'); st.id = 'binnedCss'; st.textContent = 'body.binned #placard, body.binned #bLook { visibility: hidden !important; }'; document.head.appendChild(st); }
    document.body.classList.add('binned');
    if (!this._skipTap) this._skipTap = () => this._skipIt();
    window.addEventListener('pointerdown', this._skipTap);
  },
  _unskippable(k) {
    const G = k.G;
    if (G.cutscene && G.cutscene === this._cut) G.cutscene = null;
    this._cut = null; document.body.classList.remove('binned');
    if (this._skipTap) window.removeEventListener('pointerdown', this._skipTap);
  },
  _skipIt() { const S = this.seq; if (S && S.stage !== 'out' && S.t > 0.3) S.skip = true; },
  // Skipped: straight to the toy set down in front of the bin (the pop's last frame), the lid up, to bang shut as ever.
  _skipTo(k) {
    const S = this.seq, v = k.v; if (!S) return false;
    if (S.stage === 'zap' && S.b) this._home(S.b, 0);
    if (!S.B) { S.stage = 'done'; this._release(false); return true; }
    v.group.rotation.z = 0; v.group.rotation.x = 0;
    if (this.porterM) { this.porterM.group.visible = false; this.porterM.body.rotation.z = 0; }      // (carrying it, or on its way off)
    S.away = null;
    this._msg(null); this._fx(0); S.B.group.position.y = S.B.y || 0;
    S.stage = 'pop'; S.popT = 5; S.t = 4.0;      // (u = 1 on this frame: set down, THROWN OUT)
    return false;
  },
  // The robot that carries the toy to the bin on Sub-level 9 and tosses it in (one of the base's own, src/baserun.js porter;
  // made once, kept, hidden between catches).
  _porter(k) {
    if (this.porterM === undefined) {
      const R = k.G.baserun && k.G.baserun.porter ? k.G.baserun.porter() : null;
      this.porterM = R || null;
      if (R) { R.group.name = 'the robot that bins the toy'; R.group.visible = false; k.group.add(R.group); if (k.G.warm) k.G.warm(R.group).catch(() => {}); }
    }
    return this.porterM;
  },
  _porterPose(R, x, y, z, yaw) { R.group.position.set(x, y, z); R.group.rotation.y = yaw - Math.PI / 2; },      // (its model faces +x)
  // After the toss: it backs off from the bin, turns round on the spot to face the way it came, and drives off out of the
  // shot; once it is out of the picture it is put away, and A.gone says when (the toy pops out a second after: 'carried').
  // (It used to turn in one frame and be on its way while the toy was already flying out: the owner, 2026-12-07, "then you
  // jump out like immediately. It should take a second for the bots to drive away, then you pop out.")
  _porterAway(dt, k) {
    const S = this.seq, R = this.porterM; if (!S || !R || !S.away) return;
    const A = S.away; A.t += dt; if (!R.group.visible) return;      // (A.t goes on: 'carried' counts from A.gone)
    const calm = !!k.G.set.reduce, by = S.B.y || 0;
    const BACK = 0.25, TURN = 0.45;
    let yaw = A.yaw0;
    if (A.t < BACK) { const b = 0.7 * dt; A.x -= Math.sin(A.yaw0) * b; A.z -= Math.cos(A.yaw0) * b; }      // (backing off the bin)
    else if (A.t < BACK + TURN) yaw = A.yaw0 + wrap(A.yaw - A.yaw0) * ease((A.t - BACK) / TURN);      // (round, on its tracks)
    else { yaw = A.yaw; const sp = Math.min(3, (A.t - BACK - TURN) * 5); A.x += Math.sin(yaw) * sp * dt; A.z += Math.cos(yaw) * sp * dt; }
    this._porterPose(R, A.x, by, A.z, yaw);
    R.body.position.y = calm ? 0 : Math.abs(Math.sin(A.t * 18)) * 0.012;
    R.sirenFan.rotation.y += dt * 7;
    // out of the picture (the camera is the bin's: k.camClose), its siren's beams and all
    const cam = k.G.camera, q = this.v3b.set(A.x, by + 0.45, A.z);
    let out = A.t > 5;
    if (cam && !out && A.t > BACK + TURN) { q.project(cam); out = q.z > 1 || Math.abs(q.x) > 1.45 || Math.abs(q.y) > 1.3; }
    if (out) { R.group.visible = false; R.body.position.y = 0; A.gone = A.t; }
  },
  // The screen: a flash, a fade to black and back.
  // While you are carried out, the place you are carried to is made ready (stream.js): on a phone that can take a few
  // seconds, and the screen says so rather than sitting black.
  _prepare(k) {
    const S = this.seq, G = k.G, B = S && S.B; if (!S || !B || !G.stream) return;
    S.prep = { p: 0, done: false, t0: performance.now() };
    G.stream.prepareAt(new THREE.Vector3(B.x + B.nx * 2.5, (B.y || 0) + 0.5, B.z + B.nz * 2.5), G.camera, G.scene, p => { S.prep.p = p; }).then(() => { S.prep.done = true; }, () => { S.prep.done = true; });
  },
  _msg(p) {
    if (!this.fxEl) return;
    let m = this.msgEl;
    if (p == null) { if (m) m.hidden = true; return; }
    if (!m) {
      m = this.msgEl = document.createElement('div');
      m.style.cssText = 'position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(80vw,360px);text-align:center;color:#f3efe2;font:600 17px/1.4 system-ui,sans-serif';
      m.innerHTML = '<div style="font:700 13px/1 system-ui,sans-serif;letter-spacing:.2em;color:#ff7a5a;margin-bottom:10px">CAUGHT</div><div>Being escorted out of the building\u2026</div><div style="margin-top:16px;height:6px;border-radius:3px;background:rgba(255,255,255,.15);overflow:hidden"><i style="display:block;height:100%;width:0;background:#e2cd94"></i></div>';
      this.fxEl.append(m); this.barEl = m.querySelector('i');
    }
    m.hidden = false; this.barEl.style.width = Math.round(Math.max(0.04, p) * 100) + '%';
  },
  _fx(alpha, colour) {
    if (!this.fxEl) { const el = this.fxEl = document.createElement('div'); el.id = 'guardFx'; el.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:28;opacity:0;background:#000'; document.body.append(el); }
    if (colour) this.fxEl.style.background = colour;
    this.fxEl.style.opacity = String(Math.max(0, Math.min(1, alpha)));
  },
  _sequence(dt, k) {
    const S = this.seq, G = k.G, v = k.v, calm = !!G.set.reduce;
    if (S.skip) { S.skip = false; if (this._skipTo(k)) return; }
    S.t += dt; const t = S.t;
    const hold = () => { v.pos.set(S.hx, S.hy, S.hz); v.vel.set(0, 0, 0); if (v.speed !== undefined) v.speed = 0; v.yaw = S.yaw; v.sync(0); };
    if (S.stage === 'fade') {
      // (carryOut: no bolt. The dark comes up where it stands, and from there it is the same.)
      hold(); this._fx(Math.min(1, t / 0.45), '#000');
      if (t > 0.5) { S.stage = 'carried'; S.t = 1.6; this.sfx.carried(); this._prepare(k); }
      return;
    }
    if (S.stage === 'zap') {
      hold();
      // The toy jerks about on the end of it, and spits sparks.
      if (!calm) { v.group.rotation.z = (Math.random() - 0.5) * 0.35; v.group.rotation.x += (Math.random() - 0.5) * 0.25; v.group.position.y += Math.random() * 0.03; }
      if ((S.spark -= dt) <= 0) { S.spark = 0.11; this.sparks.burst(S.hx, S.hy + 0.12, S.hz, 6, 1.6); }
      // The flash dies away, then the dark comes up.
      if (t < 0.3) this._fx((calm ? 0.35 : 0.85) * (1 - t / 0.3));
      else if (t > 1.1) { this.fxEl.style.background = '#000'; this._fx((t - 1.1) / 0.45); }
      else this._fx(0);
      if (t > 1.6) {
        v.group.rotation.z = 0;
        // Back on its beat, the one that did it.
        if (S.b) this._home(S.b, 0);
        if (!S.B) { S.stage = 'done'; this._release(false); return; }
        // Caught by the base's robots: one carries it to the bin, in sight, and tosses it in (the owner, 2026-12-05: "when
        // they catch you, it's really odd"; never a silent jump to the bin). The first time the long way, then shorter.
        const R = S.why === 'base' && S.B.indoor ? this._porter(k) : null;
        if (R) { S.stage = 'carry'; S.ct = 0; S.short = (this.carries = (this.carries || 0) + 1) > 1; this._prepare(k); }
        else { S.stage = 'carried'; this.sfx.carried(); this._prepare(k); }
      }
      return;
    }
    const B = S.B, by = B.y || 0, fx = B.x + B.nx * 3.5 + B.ax * 1.2, fz = B.z + B.nz * 3.5 + B.az * 1.2;
    // (a cut for the first frames of the carry: the camera is put at the bin, looking at it, at once. Eased there, it flew the
    // 300 m from where the toy was caught as the dark lifted, through the tunnel and, from the generator hall, out over the
    // snowy park, and then swung round to the bin)
    k.camClose = { at: { x: fx, y: by + 1.45, z: fz }, look: { x: B.x + B.nx * 0.7 - B.ax * 0.2, y: by + 0.85, z: B.z + B.nz * 0.7 - B.az * 0.2 }, cut: S.stage === 'carry' && S.ct < 0.15 };
    if (S.stage !== 'carry') this._porterAway(dt, k);
    if (S.stage === 'carry') {
      // Out of the dark on the bin: the robot comes in with the toy held up on its arms, rolls up to the bin, rears and
      // flings it over the lip (the left lid flies up for it), the lid bangs down, and the robot backs off, turns and drives
      // out of the shot (_porterAway). A second after it has gone: a thump inside, and the toy pops out ('carried'). To the
      // slam, first time about 3 s, after that about 1.7 s; then about 2.5 s more for the robot to go and the toy to pop.
      const R = this.porterM, c = S.ct += dt, sh = S.short;
      const IN = sh ? 0.25 : 0.35, AR = sh ? 0.85 : 1.8, F0 = AR + (sh ? 0.08 : 0.15), F1 = F0 + (sh ? 0.38 : 0.5), DROP = F1 + 0.18, SLAM = DROP + 0.12, END = SLAM + 0.4;      // (then it goes: 'carried')
      this._fx(c < IN ? 1 - c / IN : 0); this._msg(null);
      const s0 = this._local(-DW / 4 - (sh ? 1.3 : 2.4), 0, DD / 2 + (sh ? 1.7 : 2.7), this.v3), e = this._local(-DW / 4, 0, DD / 2 + 0.62, this.v3b);
      const s0x = s0.x, s0z = s0.z, ex = e.x, ez = e.z;
      const u = Math.min(1, c / AR), m = u * u * (3 - 2 * u), px = s0x + (ex - s0x) * m, pz = s0z + (ez - s0z) * m;
      const inYaw = Math.atan2(-B.nx, -B.nz), goYaw = Math.atan2(ex - s0x, ez - s0z), ry = u < 0.75 ? goYaw : goYaw + wrap(inYaw - goYaw) * Math.min(1, (u - 0.75) / 0.25);
      R.group.visible = true; this._porterPose(R, px, by, pz, ry);
      R.sirenFan.visible = !calm; R.sirenFan.rotation.y += dt * 7;
      const rear = calm ? 0 : Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (c - F0 + 0.1) / 0.45))));
      R.body.rotation.z = 0.32 * rear; R.body.position.y = u < 1 && !calm ? Math.abs(Math.sin(c * 18)) * 0.012 : 0;
      v.group.visible = true; if (v.shadow) v.shadow.visible = false;
      const fwx = Math.sin(ry), fwz = Math.cos(ry), hx = px + fwx * 0.56, hz = pz + fwz * 0.56, hy = by + 0.62 + 0.25 * rear;
      if (c < F0) { v.pos.set(hx, hy, hz); v.yaw = ry; }
      else if (c < F1) {
        // up and over: from its arms to over the open lid, high
        const w = (c - F0) / (F1 - F0), top = this._local(-DW / 4, DH + 0.25, 0, this.v3);
        v.pos.set(hx + (top.x - hx) * w, hy + (top.y - hy) * w + 0.9 * 4 * w * (1 - w), hz + (top.z - hz) * w); v.yaw = ry + (calm ? 0 : w * 2.4);
        if (!calm && v.kind === 'car') v.group.rotation.x = -w * 2.2;
      } else {
        // and down into it, out of sight
        const w = Math.min(1, (c - F1) / (DROP - F1)), top = this._local(-DW / 4, DH + 0.25, 0, this.v3), bot = this._local(-DW / 4, 0.55, 0, this.v3b);
        v.pos.set(top.x, top.y + (bot.y - top.y) * w, top.z);
        if (w >= 1) { v.group.visible = false; v.group.rotation.x = 0; }
      }
      v.vel.set(0, 0, 0); v.sync(0);
      // the left lid: up as it is flung, down with a bang once it is in
      if (c > F0 - 0.1 && c < SLAM) B.lid.rotation.x = -2.0 * Math.min(1, (c - F0 + 0.1) / 0.2) ** 0.6;
      else if (c >= SLAM) { const q = Math.min(1, (c - SLAM) / 0.12); B.lid.rotation.x = -2.0 * (1 - q * q); if (q >= 1 && !S.slammed) { S.slammed = true; B.lid.rotation.x = 0; this.sfx.slam(); } }
      if (c >= F0 && !S.flung) { S.flung = true; this.sfx.thump(); }
      if (!calm && S.slammed) B.group.position.y = by + (c < SLAM + 0.32 ? Math.sin((c - SLAM - 0.12) * 60) * 0.012 : 0);
      if (c >= END) {
        B.group.position.y = by; v.group.visible = false; v.group.rotation.x = 0; R.body.rotation.z = 0;
        this._local(-DW / 4, 0.55, 0, v.pos); v.yaw = B.yaw; v.sync(0);
        S.away = { yaw0: ry, yaw: Math.atan2(s0x - ex, s0z - ez), x: px, z: pz, t: 0, gone: -1 };
        S.stage = 'carried'; S.jolt = false;      // (the robot drives off; a second after it has gone, out: 'carried'. S.t runs on: a skip is taken at once)
      }
      return;
    }
    if (S.stage === 'carried' && S.away) {
      // In the bin, lid down, the bin in sight: the robot that tossed it in backs off, turns and drives away out of the shot
      // (_porterAway). About a second after it has gone: a thump inside, the bin jolts, and out it comes ('pop').
      this._local(-DW / 4, 0.55, 0, v.pos); v.vel.set(0, 0, 0); v.yaw = B.yaw; v.sync(0); v.group.visible = false; if (v.shadow) v.shadow.visible = false;
      this._fx(0); this._msg(null);
      const A = S.away, w = A.gone >= 0 ? A.t - A.gone : -1;
      if (w > 0.55 && !S.jolt) { S.jolt = true; S.joltT = t; this.sfx.thump(); }
      if (!calm && S.jolt) B.group.position.y = by + (t - S.joltT < 0.2 ? Math.sin((t - S.joltT) * 60) * 0.015 : 0);
      if (w > 1.0) { B.group.position.y = by; S.away = null; S.stage = 'pop'; S.popT = 0; this.sfx.clang(); this.sfx.boing(); this.sparkFloor = by; }
      return;
    }
    if (S.stage === 'carried') {
      // In the bin, out of sight, lid down.
      this._local(-DW / 4, 0.55, 0, v.pos); v.vel.set(0, 0, 0); v.yaw = B.yaw; v.sync(0); v.group.visible = false; if (v.shadow) v.shadow.visible = false;
      this._fx(1);
      // (the place round the bin is still being made ready, on a phone: the dark holds, and says what is happening)
      if (S.prep && !S.prep.done && t > 2.75 && !S.away) { S.t = 2.75; this._msg(S.prep.p); return; }      // (after the carry the bin has been in sight all along: no going back to black)
      this._msg(null);
      if (t > 2.8) this._fx(1 - (t - 2.8) / 0.6);
      if (t > 3.55 && !S.jolt) { S.jolt = true; this.sfx.thump(); }
      if (!calm && S.jolt) B.group.position.y = by + (t < 3.75 ? Math.sin((t - 3.55) * 60) * 0.015 : 0);
      if (t > 4.0) { S.stage = 'pop'; S.popT = 0; this._fx(0); this.sfx.clang(); this.sfx.boing(); this.sparkFloor = by; if (B.lidSnow) { B.lidSnow.visible = false; const sn = this._local(-DW / 4, DH + 0.15, 0.2, this.v3); G.museum.winter.burst(sn.x, sn.y, sn.z, 50, 1.8); } }
      return;
    }
    if (S.stage === 'pop') {
      S.popT += dt; const u = Math.min(1, S.popT / 0.8);
      // The lid flies open, and the toy comes out of it head over heels.
      B.lid.rotation.x = -2.0 * Math.min(1, S.popT / 0.2) ** 0.6;
      const a = this._local(-DW / 4, 0.7, 0, this.v3), L = this._local(-DW / 4, 0, DD / 2 + 1.5, this.v3b);
      const y = a.y + (by - a.y) * u + 4 * 1.25 * u * (1 - u);      // (down to the bin's own floor: it came down to y 0, which on Sub-level 9 is twelve metres up, through the roof and out into the snow for a frame)
      v.group.visible = true; if (v.shadow) v.shadow.visible = v.kind === 'car' || v.kind === 'drone';
      v.pos.set(a.x + (L.x - a.x) * u, Math.max(by, y) + (v.kind === 'drone' ? u * 0.9 : 0), a.z + (L.z - a.z) * u); v.vel.set(0, 0, 0); v.yaw = B.yaw; v.sync(0);
      if (!calm && v.kind === 'car') v.group.rotation.x = -TAU * ease(u);
      if (u >= 1) {
        v.group.rotation.x = 0;
        // (out of the base's bin, set down facing the blast door: the way back is right in front)
        const F = S.face || B.face, yaw = F ? Math.atan2(F.x - L.x, F.z - L.z) : B.yaw;
        if (v.kind === 'drone') v.place(L.x, L.z, yaw, by + 0.9); else v.place(L.x, L.z, yaw, by);
        G.camYaw = yaw;
        if (!B.indoor) G.museum.winter.burst(L.x, 0.05, L.z, 24, 1.4); this.sfx.thump();
        S.stage = 'out'; S.outT = 0;
        G.held = false; this._unskippable(k);
        this.grace = G.t + 8;
        const fine = S.fine == null ? FINE : S.fine, fined = fine > 0 ? k.chips(-fine) : false, vent = !!k.plan.staffVent;
        k.callout('THROWN OUT');
        if (S.why === 'heist') {
          // Out of the heist's cage: it costs nothing but the heist, and the way back to the button is right in front.
          if (!G.told.has('binned-heist')) k.once('binned-heist', 'Caged. The heist is off.', 8, true);
        } else if (S.why === 'base') {
          // Out of the run to the ship, by the base's own robots (src/baserun.js): into the bin on Sub-level 9. THROWN OUT, and
          // no line besides (the robot that had it, and its bolt, were seen; the bin is the rest).
          if (G.trophies) G.trophies.flag('binned');
          try { if (G.tm && G.tm.event) G.tm.event('base-caught', null, { play: Math.round((G.tm && G.tm.play) || 0) }); } catch { /* fine */ }
          try { window.dispatchEvent(new CustomEvent('museum:robots', { detail: { event: 'thrown', why: 'base' } })); } catch { /* fine */ }
        } else if (S.why === 'vault') {
          // Out of Sub-level 9, by the detail that guards the saucer (src/vaultguard.js). It says so and no more (the owner,
          // 2026-12-03: "It should simply say, You're thrown out. The unnecessary, rambling sentences detract from the game.").
          k.say('You\u2019re thrown out.', 0.6, 4);
          if (G.trophies) G.trophies.flag('binned');
          try { if (G.tm && G.tm.event) G.tm.event('vault-caught', null, { play: Math.round((G.tm && G.tm.play) || 0) }); } catch { /* fine */ }
          try { window.dispatchEvent(new CustomEvent('museum:robots', { detail: { event: 'thrown', why: 'vault' } })); } catch { /* fine */ }
        } else {
          // It says so and no more (the owner, 2026-12-03: no rambling). The first time, the way back in, which is right in front.
          if (!G.told.has('binned')) k.once('binned', `You\u2019re thrown out.${fined ? ` \u2212${fine} chips.` : ''}`, 6, true);      // (at once, ahead of anything queued)
          else k.say(`You\u2019re thrown out.${fined ? ` \u2212${fine} chips.` : ''}`, 0.6, 4);
          if (G.trophies) G.trophies.flag('binned');
          try { window.dispatchEvent(new CustomEvent('museum:robots', { detail: { event: 'thrown' } })); } catch { /* fine */ }
        }
      }
      return;
    }
    if (S.stage === 'out') {
      S.outT += dt;
      // The lid drops back, with a bang; the camera goes back to following you.
      if (S.outT < 0.8) k.camClose = { at: { x: fx, y: by + 1.45, z: fz }, look: { x: v.pos.x, y: by + 0.4, z: v.pos.z } };
      else k.camClose = null;
      const c = Math.max(0, (S.outT - 0.5) / 0.45);
      B.lid.rotation.x = -2.0 * (1 - c * c);
      if (c >= 1 && !S.banged) { S.banged = true; B.lid.rotation.x = 0; this.sfx.slam(); }
      if (S.outT > 1.2) { this.seq = null; }
    }
  },
  // Let go of the toy (a new night, the switch turned off, or nowhere to put it).
  _release(quiet) {
    const G = this.k.G;
    if (this.seq) { const v = this.k.v; v.group.rotation.z = 0; v.group.rotation.x = 0; v.group.visible = true; if (v.shadow) v.shadow.visible = true; if (this.seq.stage === 'carried' && quiet) { /* left in the bin by a new night: start() puts the toy where it belongs */ } }
    this.seq = null; G.held = false; this._unskippable(this.k);
    if (this.porterM) { this.porterM.group.visible = false; this.porterM.body.rotation.z = 0; }
    if (this.msgEl) this.msgEl.hidden = true;
    if (this.fxEl) this._fx(0);
    for (const B of [this.bin, this.binB, this.binH]) if (B && B.group) { B.lid.rotation.x = 0; B.group.position.y = B.y || 0; }
  },

  // ---------------------------------------------------------------- drawing one
  _draw(b, dt, now, lamp, frozen, cam) {
    const g = b.group;
    // With one right behind you the camera can end up inside it: then it is not drawn, only its light and its mark.
    const inside = (cam.x - b.x) ** 2 + (cam.z - b.z) ** 2 < 0.8 * 0.8 && cam.y < b.fy + 1.45;
    g.children[0].visible = b.head.visible = !inside;
    g.position.set(b.x, b.fy + (b.v > 0.2 ? Math.sin(now * 23 + b.i) * 0.004 : 0), b.z);
    g.rotation.y = b.yaw; b.head.rotation.y = wrap(b.look - b.yaw);
    const mood = moodOf(b.mode), col = MOOD[mood];
    // The beacon: a slow pulse on patrol, quick when wary, a hard flash when it is after you.
    // (Reduce motion: after you it burns steady, and wary it pulses as slowly as on patrol. No hard flash seven times a second.)
    const rate = this.calm ? 0.8 : mood === 'hunt' ? 7 : mood === 'wary' ? 3.5 : 0.8, ph = (now * rate + b.i * 0.3) % 1, pulse = mood === 'hunt' ? (this.calm || ph < 0.5 ? 1 : 0.15) : 0.35 + 0.65 * Math.max(0, Math.sin(ph * TAU));
    const warm = b.tend ? b.tend.k : 0;      // (0 to 1: its lamp gone warm white, for what it is sending home)
    b.glowMat.color.copy(col); if (warm > 0) b.glowMat.color.lerp(MOOD.warm, warm);
    const edge = b.pool.userData.edge; if (edge) { edge.visible = warm > 0.01; edge.material.uniforms.uW.value = warm; }
    b.beacon.material.color.copy(b.glowMat.color).multiplyScalar(pulse * 0.9 + (0.9 - pulse * 0.9) * warm); const bs = 0.3 + (pulse + (0.6 - pulse) * warm) * 0.25; b.beacon.scale.set(bs, bs, 1);
    // The prong warms up before it fires.
    const ch = b.mode === 'charge' ? Math.min(1, b.mt / CHARGE) : 0;
    b.spark.material.opacity = ch ? 0.4 + ch * 0.6 + (this.calm ? 0.1 : Math.random() * 0.2) : 0; const ss = 0.12 + ch * 0.4; b.spark.scale.set(ss, ss, 1);
    // Its mark.
    const want = mood === 'hunt' ? '!' : mood === 'wary' ? '?' : '';
    if (want !== b.markOn) { b.markOn = want; b.markT = 0; if (want) b.mark.material.map = this.marks[want]; b.mark.visible = !!want; }
    if (b.mark.visible) { b.markT += dt; const m = b.markT, s = 0.42 * (m < 0.12 ? 0.3 + m / 0.12 : m < 0.25 ? 1.3 - (m - 0.12) / 0.13 * 0.3 : 1); b.mark.scale.set(s, s, 1); b.mark.position.y = 1.55 + Math.sin(now * 5) * 0.02; }
    // The pool of light on the floor, stopped by the walls: rebuilt a few times a second.
    if ((b.poolT -= dt) <= 0) {
      const hunting = b.mode === 'chase' || b.mode === 'charge' || b.mode === 'alert';
      b.poolT = hunting ? 0.03 : 0.06;
      const range = (lamp ? SEE.lit : SEE.dark) * (hunting ? 1.6 : 1), half = HALF * (hunting ? 1.8 : 1);
      const P = b.pool.geometry.attributes.position.array, T = b.pool.geometry.attributes.aT.array, y = b.fy + 0.02;
      const ox = b.x + Math.sin(b.look) * 0.3, oz = b.z + Math.cos(b.look) * 0.3;
      let px = 0, pz = 0, pt = 0;
      for (let i = 0; i <= FAN; i++) {
        const a = b.look - half + 2 * half * i / FAN, sx = Math.sin(a), sz = Math.cos(a), L = reach(b.g, ox, oz, sx, sz, range);
        const x = ox + sx * L, z = oz + sz * L, tt = L / range;
        if (i > 0) {
          const j = (i - 1) * 9, q = (i - 1) * 3;
          P[j] = ox; P[j + 1] = y; P[j + 2] = oz; P[j + 3] = px; P[j + 4] = y; P[j + 5] = pz; P[j + 6] = x; P[j + 7] = y; P[j + 8] = z;
          T[q] = 0; T[q + 1] = pt; T[q + 2] = tt;
        }
        px = x; pz = z; pt = tt;
      }
      b.pool.geometry.attributes.position.needsUpdate = true; b.pool.geometry.attributes.aT.needsUpdate = true;
      const u = b.pool.material.uniforms; u.uC.value.copy(mood === 'hunt' ? MOOD.poolHunt : mood === 'wary' ? MOOD.poolWary : MOOD.poolCalm); u.uK.value = mood === 'calm' ? 0.42 : 0.55;
      if (warm > 0) { u.uC.value.lerp(MOOD.poolWarm, warm); u.uK.value += (0.28 - u.uK.value) * warm; }
    }
  },
});
