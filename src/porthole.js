// The view through the porthole in the saucer's door (the owner, 2026-12-08: "I should be able to look at the port, with
// 'E' to see the world, and it should be breathtaking. music should reflect that.").
//
// What the round port shows is its own small scene, drawn as if at infinity (src/voyage.js turns it with the craft, so the
// port looked straight through always sees it framed as below). The Earth, a unit sphere, seen from 1.85 of its radii out:
// large in the frame, its top limb curving across the upper half; its night side, North America with the Great Lakes and
// Chicago, lit by its cities along the coasts (the voyage's own night picture, assets/space/earth-night.jpg, broken into
// points of light and glowing round them); a thin blue line of air along the limb, a fainter green airglow over the night
// side's; the northern lights in a ring over Hudson Bay, curtains standing up off the dark; the Moon, a crescent with the
// Earth's own light on the rest of it, up and to the left; the Milky Way across the black behind (assets/space/milkyway.jpg,
// with sharp stars over it). The Sun is just behind the limb, up and to the right: as you look it comes round (`rise`, 0 to 1,
// about eighteen seconds), the air at the limb catching it first as a band of colour, red under blue, spreading along the
// limb both ways; then the Sun itself, a starburst, and a sliver of day on the cloud tops. With Reduce motion the rise is
// slower and nothing flares.
//
// Nothing here is a light: every surface is its own shader, lit by the one Sun direction in its uniforms. New pictures are
// two small canvases (the starburst, the limb's band; half size under LOWMEM); the Earth's, the Moon's and the Milky Way's are
// the voyage's own, read each frame (they arrive late, src/spacetex.js) and never disposed here.
//
//   new OrbitView(voyage)           built once in space; shares the voyage's pictures
//   .frame                          the quaternion that is "looking straight out through the port"
//   .step(dt, { rise, speed, reduce, look })     once a frame while it may be seen
//   .draw(renderer, q, fov, aspect, rect)        into the screen (rect: { x, y, w, h } in CSS px, bottom-left; null: all of it)
//   .sway(k, t, reduce, out)        a small turn with the saucer's own motion, for the look
//   .dispose()
//   makeInvite(door)                the glint that runs round the port's brass ring when you are near it

import * as THREE from 'three';
import { makeStarfield } from './cosmos.js';
import { LOWMEM } from './budget.js';

const DEG = Math.PI / 180, V3 = THREE.Vector3;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// The framing. D: how far out, in Earth radii; the camera tipped up PITCH so the Earth sits low and large, rolled ROLL;
// the Sun comes up SUN_PHI round from straight up (towards the right). SUB: the point straight under the camera (lon, lat).
export const PORT = {
  D: 1.85, PITCH: 15, ROLL: -8, SUN_PHI: 40, SUB: [-84, 31], AURORA: [-75, 81], AURORA_R: 21,
  PORT_PHI: 24, PORT_UP: 6,    // the port's own framing: round from the top of the limb towards the Sun, and how far over the limb
  FOV: 52,                       // the view's own lens, once through the port (wider on a tall screen: see fovFor)
  RISE: 18, RISE_RED: 30,        // seconds the Sun takes to come round (Reduce motion: slower)
  FROM: -5, TO: 4,               // where it starts and ends, in degrees past the limb
  IN: 2.4, BACK: 1.7, OPEN: 3.4, // seconds: to the glass and through it; back to the toy; the view opening once through
  FOV_AT: 46,                    // the lens at the glass (the port just fills the screen)
};
export const RHO = Math.asin(1 / PORT.D);                          // the Earth's angular radius from here
/** The rise (0..1) at which the Sun's middle clears the limb. */
export const RISE_AT = -PORT.FROM / (PORT.TO - PORT.FROM);
export const fovFor = aspect => Math.max(PORT.FOV, 2 * Math.atan(Math.tan(31 * DEG) / Math.max(0.3, aspect)) / DEG);      // (the Earth's width always in: on a phone held upright the lens opens)

// three's sphere: (lon, lat) on the unit sphere, as src/cosmos.js makeEarth has it
const at = (lon, lat) => { const p = (lon + 180) * DEG, t = (90 - lat) * DEG; return new V3(-Math.cos(p) * Math.sin(t), Math.cos(t), Math.sin(p) * Math.sin(t)); };

// ---------------------------------------------------------------- shaders --
const SPH_V = `varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main() { vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const HASH = `float h21(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float h11(float x) { return fract(sin(x * 127.1) * 43758.5453); }
float n11(float x) { float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h11(i), h11(i + 1.0), f); }`;

// The Earth: the day picture where the Sun is up, the cities where it is not (broken into points, and a glow round them read
// from the picture's own smaller sizes), the clouds faint in the Moon's light, the terminator warm.
const EARTH_F = `uniform sampler2D uDay; uniform sampler2D uNight; uniform vec3 uSun; uniform float uLights; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
${HASH}
void main() {
  vec3 n = normalize(vN), v = normalize(cameraPosition - vW);
  float l = dot(n, uSun), mu = max(dot(n, v), 0.0);
  vec3 d = texture2D(uDay, vUv).rgb, nt = texture2D(uNight, vUv).rgb, halo = texture2D(uNight, vUv, 3.0).rgb;
  vec2 q = vUv * vec2(4096.0, 2048.0);
  // the cities (the coordinator, 2026-12-08: "the continent on fire"): a warm sodium white, calm, and only where the picture
  // is bright: the thin country light falls away, so the cities and coasts stand as strings and clusters with dark between
  float lum = dot(nt, vec3(0.45, 0.4, 0.15)), hl = dot(halo, vec3(0.45, 0.4, 0.15));
  float city = smoothstep(0.16, 0.62, lum);
  float pts = mix(1.0, 0.55 + 0.9 * step(0.62, h21(floor(q))), 0.35 * city);      // (a city from above: points, not a smear)
  vec3 sodium = mix(vec3(1.0, 0.851, 0.627), nt / max(max(nt.r, max(nt.g, nt.b)), 1e-3), 0.12);
  float dayK = smoothstep(-0.06, 0.22, l), nightK = 1.0 - smoothstep(-0.1, 0.06, l);
  float cloud = smoothstep(0.55, 0.9, min(d.r, min(d.g, d.b)));
  vec3 col = d * (0.03 + 1.1 * max(l, 0.0)) * dayK;
  col += (d * vec3(0.03, 0.042, 0.075) + cloud * vec3(0.02, 0.03, 0.05)) * (1.0 - dayK);
  col += (sodium * (lum * lum * 1.15 + lum * 0.1) * city * pts + vec3(1.0, 0.8, 0.55) * smoothstep(0.08, 0.4, hl) * hl * 0.14) * uLights * 0.92 * nightK;      // (squared: the cores bright, the spread dim)
  float tw = exp(-pow((l + 0.03) / 0.1, 2.0));
  col += vec3(1.0, 0.42, 0.14) * tw * (0.05 + 0.4 * cloud);                  // (the terminator: the clouds catch the dawn first)
  col *= 0.5 + 0.5 * smoothstep(0.0, 0.4, mu);                               // (darker towards the limb, under more air)
  gl_FragColor = vec4(col, 1.0);
}`;

// The air: a shell a little bigger than the Earth, drawn over everything additively; each pixel's ray worked out exactly.
// Past the limb, a thin band whose light depends on where the ray grazes: day blue, at the terminator red under blue, a
// faint green airglow on the night side; the Sun's own glow (forward scatter) round where it is. Over the disk, a thin haze.
const AIR_V = `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const AIR_F = `uniform vec3 uSun; uniform float uK; uniform float uGlow; varying vec3 vW;
void main() {
  vec3 ro = cameraPosition, rd = normalize(vW - cameraPosition);
  float tc = -dot(ro, rd); vec3 cp = ro + rd * tc; float b = length(cp);
  float mu = dot(rd, uSun), fw = max(mu, 0.0);
  float mie = pow(fw, 30.0) * 1.6 + pow(fw, 400.0) * 3.0;
  float ray = 0.75 * (1.0 + mu * mu);
  vec3 col;
  if (b < 1.0) {
    vec3 n = normalize(ro + rd * (tc - sqrt(1.0 - b * b)));
    float cv = max(dot(n, -rd), 0.03), path = min(0.01 / cv, 0.5), l = dot(n, uSun);
    float day = smoothstep(-0.05, 0.3, l), tw = exp(-pow((l + 0.02) / 0.12, 2.0));
    col = (vec3(0.22, 0.45, 1.0) * day * ray + vec3(1.0, 0.42, 0.12) * tw * (0.5 + mie * uGlow)) * path * 2.4;
    col += vec3(0.2, 0.75, 0.4) * 0.05 * exp(-pow((cv - 0.06) / 0.05, 2.0)) * (1.0 - day);      // (the airglow seen from above, near the limb)
  } else {
    float h = b - 1.0;
    if (h > 0.065) discard;
    vec3 n = cp / b; float l = dot(n, uSun), sh = sqrt(2.0 * h + 1e-5);
    float lit = smoothstep(-sh - 0.03, -sh + 0.07, l);                       // (the Earth's shadow is lower, the higher you are)
    float dens = exp(-h / 0.0075);
    vec3 layered = mix(vec3(1.0, 0.3, 0.05), vec3(0.3, 0.55, 1.0), smoothstep(0.0, 0.016, h));
    float tw = exp(-pow((l + sh * 0.7) / 0.17, 2.0));
    vec3 c = mix(vec3(0.32, 0.6, 1.0), layered, tw);
    col = c * dens * lit * (ray * 1.25 + mie * uGlow * 1.8);
    col += vec3(0.36, 0.95, 0.48) * 0.09 * exp(-pow((h - 0.016) / 0.0026, 2.0)) * (1.0 - lit);      // (the night's airglow line)
    col += vec3(0.1, 0.17, 0.34) * dens * 0.05;
  }
  gl_FragColor = vec4(col * uK, 1.0);
}`;

// The northern lights: curtains on a ring round the magnetic pole, green at their foot, red at their heads, folding and
// drifting; only where it is night.
const AUR_V = `varying vec2 vUv; varying vec3 vD; void main() { vUv = uv; vD = normalize(mat3(modelMatrix) * position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const AUR_F = `uniform float uTime; uniform float uK; uniform vec3 uSun; varying vec2 vUv; varying vec3 vD;
${HASH}
void main() {
  float x = vUv.x, y = vUv.y;
  float fold = n11(x * 34.0 + uTime * 0.05);
  float rays = pow(n11(x * 520.0 + fold * 9.0 + uTime * 0.25), 2.0);
  float pch = smoothstep(0.32, 0.8, n11(x * 7.0 + uTime * 0.012 + 3.0));
  float y0 = 0.22 * n11(x * 23.0 + uTime * 0.03) * n11(x * 5.0 + 7.0), yy = (y - y0) / (1.0 - y0);      // (a ragged foot)
  float top = 0.45 + 0.55 * n11(x * 13.0 + 2.0 + uTime * 0.02);
  float foot = smoothstep(0.0, 0.06, yy) * (1.0 + 1.4 * exp(-max(yy, 0.0) * 12.0)), head = 1.0 - smoothstep(0.15, top, yy);
  vec3 c = mix(vec3(0.12, 1.0, 0.45), vec3(0.85, 0.18, 0.5), smoothstep(0.3, 0.9, yy / top));
  float night = 1.0 - smoothstep(-0.3, 0.02, dot(vD, uSun));
  gl_FragColor = vec4(c * foot * head * (0.3 + 0.7 * rays) * pch * night * uK, 1.0);
}`;

// The Moon: its picture (sRGB, so put back as it was painted), lit by the Sun, the Earth's light on the rest.
const MOON_F = `uniform sampler2D map; uniform vec3 uSun; uniform vec3 uTint; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
void main() { vec3 n = normalize(vN); vec3 t = pow(texture2D(map, vUv).rgb, vec3(0.4545)) * uTint;
  float l = smoothstep(-0.04, 0.3, dot(n, uSun));
  gl_FragColor = vec4(t * (0.15 + 1.05 * l), 1.0); }`;

// The Milky Way: its picture laid along a great circle round the sky, the bulge at the middle of the picture.
const SKY_V = `varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const SKY_F = `uniform sampler2D map; uniform vec3 uAx; uniform vec3 uE1; uniform vec3 uE2; uniform float uK; varying vec3 vW;
void main() { vec3 d = normalize(vW - cameraPosition);
  float lat = asin(clamp(dot(d, uAx), -1.0, 1.0)), lon = atan(dot(d, uE2), dot(d, uE1));
  vec2 uv = vec2(fract(lon / 6.2831853 + 0.5), 0.5 + lat / 2.0944);
  vec3 c = pow(texture2D(map, uv, -0.5).rgb, vec3(0.4545)) * uK * smoothstep(0.0, 0.08, uv.y) * smoothstep(1.0, 0.92, uv.y);
  gl_FragColor = vec4(c, 1.0); }`;

// ------------------------------------------------------------- pictures --
function cv(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
// The Sun from orbit: a white core, a warm glow, eight thin rays and two long ones.
function starburst(n) {
  return cv(n, n, (x, w) => {
    const m = w / 2;
    let g = x.createRadialGradient(m, m, 0, m, m, m); g.addColorStop(0, 'rgba(255,255,250,1)'); g.addColorStop(0.05, 'rgba(255,250,232,0.95)'); g.addColorStop(0.16, 'rgba(255,214,150,0.35)'); g.addColorStop(0.45, 'rgba(255,170,90,0.08)'); g.addColorStop(1, 'rgba(255,140,60,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, w);
    x.globalCompositeOperation = 'lighter';
    const ray = (a, len, wid, al) => { x.save(); x.translate(m, m); x.rotate(a); const r = x.createLinearGradient(0, 0, len * m, 0); r.addColorStop(0, `rgba(255,246,225,${al})`); r.addColorStop(0.35, `rgba(255,220,170,${al * 0.35})`); r.addColorStop(1, 'rgba(255,200,140,0)'); x.fillStyle = r; x.beginPath(); x.moveTo(0, -wid * m); x.lineTo(len * m, 0); x.lineTo(0, wid * m); x.closePath(); x.fill(); x.restore(); };
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2; ray(a, 0.62, 0.012, 0.7); }
    for (const a of [0.2, 0.2 + Math.PI]) ray(a, 0.98, 0.008, 0.9);
    for (let i = 0; i < 16; i++) ray(i * Math.PI / 8 + 0.4, 0.3, 0.02, 0.18);
  });
}
// The band of colour along the limb at sunrise: white-gold in the middle, orange, then red, out to nothing at its ends.
function limbBand(w, h) {
  return cv(w, h, (x) => {
    const g = x.createLinearGradient(0, 0, w, 0);
    for (const [o, c] of [[0, 'rgba(160,30,10,0)'], [0.14, 'rgba(190,50,20,0.35)'], [0.32, 'rgba(255,120,40,0.7)'], [0.44, 'rgba(255,200,120,0.95)'], [0.5, 'rgba(255,248,225,1)'], [0.56, 'rgba(255,200,120,0.95)'], [0.68, 'rgba(255,120,40,0.7)'], [0.86, 'rgba(190,50,20,0.35)'], [1, 'rgba(160,30,10,0)']]) g.addColorStop(o, c);
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'destination-in';
    const v = x.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.5, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = v; x.fillRect(0, 0, w, h);
  });
}
// A small four-pointed sparkle, for the glint on the port's ring.
function sparkle(n) {
  return cv(n, n, (x, w) => {
    const m = w / 2, g = x.createRadialGradient(m, m, 0, m, m, m * 0.5); g.addColorStop(0, 'rgba(255,250,235,1)'); g.addColorStop(0.3, 'rgba(255,230,180,0.35)'); g.addColorStop(1, 'rgba(255,220,160,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, w);
    x.globalCompositeOperation = 'lighter'; x.fillStyle = 'rgba(255,245,220,0.9)';
    for (const [sx, sy] of [[1, 0.06], [0.06, 1]]) { x.beginPath(); x.ellipse(m, m, m * sx, m * sy, 0, 0, Math.PI * 2); x.fill(); }
  });
}

const sprite = (map, o = {}) => new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false, ...o }));
const shader = (o) => new THREE.ShaderMaterial({ toneMapped: false, ...o });

// ------------------------------------------------------------------ view --
export class OrbitView {
  constructor(voyage) {
    this.v = voyage;
    const S = this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(PORT.FOV, 1, 0.02, 260);
    this.pos = new V3(0, 0, PORT.D); this.cam.position.copy(this.pos);
    // the framing: looking at the Earth, tipped up and rolled
    this.frame = new THREE.Quaternion().setFromEuler(new THREE.Euler(PORT.PITCH * DEG, 0, PORT.ROLL * DEG, 'YXZ'));
    const toE = new V3(0, 0, -1);
    // the way the Sun comes up: round from straight up in the frame, across the limb
    const way = phi => { const q = new V3(Math.sin(phi * DEG), Math.cos(phi * DEG), 0).applyQuaternion(this.frame); return q.addScaledVector(toE, -q.dot(toE)).normalize(); };
    const w = this.sunWay = way(PORT.SUN_PHI);
    // what the port shows from the cabin (and the look begins on): the limb straight across it a little below its middle,
    // part way round towards where the Sun will come up, space over it; through, the view turns down from this to `frame`
    { const pw = way(PORT.PORT_PHI), dir = toE.clone().multiplyScalar(Math.cos(RHO + PORT.PORT_UP * DEG)).addScaledVector(pw, Math.sin(RHO + PORT.PORT_UP * DEG));
      this.portFrame = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(new V3(), dir, pw)); }
    this.sun = new V3(); this.t = 0; this.drift = 0; this._q = new THREE.Quaternion(); this._v = new V3(); this._a = new V3();
    const lo = LOWMEM;
    // the Earth, turned so SUB faces the camera, north up
    const up = at(...PORT.SUB), north = at(PORT.SUB[0], PORT.SUB[1] + 1).sub(up); north.addScaledVector(up, -north.dot(up)).normalize();
    const east = north.clone().cross(up);
    const M = new THREE.Matrix4().makeBasis(new V3(1, 0, 0), new V3(0, 1, 0), new V3(0, 0, 1)).multiply(new THREE.Matrix4().makeBasis(east, north, up).transpose());
    this.q0 = new THREE.Quaternion().setFromRotationMatrix(M);
    this.flowAxis = new V3(0, 0, 1).cross(w).normalize();      // (the ground slides towards the sunrise as the craft goes)
    const E = voyage.earth && voyage.earth.userData.mat.uniforms;
    this.earthMat = shader({ vertexShader: SPH_V, fragmentShader: EARTH_F, uniforms: { uDay: { value: E ? E.uDay.value : null }, uNight: { value: E ? E.uNight.value : null }, uSun: { value: this.sun }, uLights: { value: 1.3 } } });
    this.earth = new THREE.Mesh(new THREE.SphereGeometry(1, lo ? 72 : 128, lo ? 48 : 96), this.earthMat); this.earth.quaternion.copy(this.q0); S.add(this.earth);
    // the northern lights, on the Earth
    this.aurMat = shader({ vertexShader: AUR_V, fragmentShader: AUR_F, uniforms: { uTime: { value: 0 }, uK: { value: 0.42 }, uSun: { value: this.sun } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
    this.earth.add(new THREE.Mesh(auroraRing(lo ? 140 : 260), this.aurMat));
    // the air
    this.airMat = shader({ vertexShader: AIR_V, fragmentShader: AIR_F, uniforms: { uSun: { value: this.sun }, uK: { value: 1 }, uGlow: { value: 1 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
    this.air = new THREE.Mesh(new THREE.SphereGeometry(1.066, lo ? 72 : 128, lo ? 48 : 80), this.airMat); this.air.renderOrder = 2; S.add(this.air);
    // the Moon, ahead and up to the left
    const mt = voyage.moonBall && voyage.moonBall.material.map;
    this.moonMat = shader({ vertexShader: SPH_V, fragmentShader: MOON_F, uniforms: { map: { value: mt || null }, uSun: { value: this.sun }, uTint: { value: new THREE.Color(0xf6dc96) } } });
    this.moon = new THREE.Mesh(new THREE.SphereGeometry(0.2, 40, 28), this.moonMat);
    this.moon.position.copy(new V3(-0.64, 0.2, -1).normalize().applyQuaternion(this.frame).multiplyScalar(6.5).add(this.pos)); this.moon.rotation.y = 2.4; S.add(this.moon);
    // the Milky Way behind: the band across the upper sky, its bulge up to the left; the stars over it on the same circle
    const core = new V3(-0.32, 0.6, -1).normalize().applyQuaternion(this.frame), tan = new V3(0.86, 0.5, 0).applyQuaternion(this.frame); tan.addScaledVector(core, -tan.dot(core)).normalize();
    const ax = core.clone().cross(tan).normalize();
    this.skyMat = shader({ vertexShader: SKY_V, fragmentShader: SKY_F, uniforms: { map: { value: null }, uAx: { value: ax }, uE1: { value: core }, uE2: { value: tan }, uK: { value: 0.42 } }, side: THREE.BackSide, depthWrite: false, depthTest: false });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(200, 48, 24), this.skyMat); this.sky.renderOrder = -10; this.sky.visible = false; S.add(this.sky);
    this.stars = makeStarfield(120, voyage.G.renderer.getPixelRatio(), 23, lo ? 2600 : 5200);
    { // (cosmos.js lays its band round axis (0.35, 0.86, 0.37), the bulge 0.8 round from x × axis: turned onto ours)
      const aS = new V3(0.35, 0.86, 0.37).normalize(), e1 = new V3(1, 0, 0).cross(aS).normalize(), e2 = aS.clone().cross(e1);
      const cS = e1.clone().multiplyScalar(Math.cos(0.8)).addScaledVector(e2, Math.sin(0.8)), tS = e1.clone().multiplyScalar(-Math.sin(0.8)).addScaledVector(e2, Math.cos(0.8));
      const from = new THREE.Matrix4().makeBasis(cS, tS, aS), to = new THREE.Matrix4().makeBasis(core, tan, ax);
      this.stars.quaternion.setFromRotationMatrix(to.multiply(from.transpose()));
    }
    this.stars.position.copy(this.pos); this.stars.renderOrder = -5; S.add(this.stars);
    // the Sun: a core that the Earth hides, the burst and the glow that it does not, and the band along the limb
    const n = lo ? 128 : 256;
    this.burstTex = starburst(n); this.bandTex = limbBand(n, n / 4);
    this.core = sprite(this.burstTex, { depthTest: true }); this.core.renderOrder = 5;
    this.burst = sprite(this.burstTex, { depthTest: false }); this.burst.renderOrder = 6;
    this.band = sprite(this.bandTex, { depthTest: false }); this.band.renderOrder = 4;
    S.add(this.core, this.burst, this.band);
    this.ready = true;
    this.step(0, { rise: 0 });
  }

  /** The way to the Sun for a rise (0..1): from just behind the limb to a few degrees over it. */
  sunAt(rise, out = this.sun) {
    const a = RHO + (PORT.FROM + (PORT.TO - PORT.FROM) * clamp(rise, 0, 1)) * DEG;
    return out.set(0, 0, -1).multiplyScalar(Math.cos(a)).addScaledVector(this.sunWay, Math.sin(a)).normalize();
  }

  step(dt, { rise = 0, speed = 0, reduce = false, look = 0 } = {}) {
    this.t += dt;
    const V = this.v, E = V.earth && V.earth.userData.mat.uniforms;
    // the voyage's pictures, as they are now (src/spacetex.js puts in the painted ones' place as they arrive)
    if (E) { const u = this.earthMat.uniforms; u.uDay.value = E.uDay.value; u.uNight.value = E.uNight.value; u.uLights.value = E.uLights.value * 0.75; }
    if (V.moonBall && V.moonBall.material.map) this.moonMat.uniforms.map.value = V.moonBall.material.map;
    const mw = V.spaceTex && V.spaceTex.milkyway; if (mw && this.skyMat.uniforms.map.value !== mw) { this.skyMat.uniforms.map.value = mw; this.sky.visible = true; }
    // the ground slides slowly towards the sunrise, a little quicker the faster the craft goes
    this.drift += dt * (0.0022 + Math.min(900, speed) * 0.0000025);
    this.earth.quaternion.setFromAxisAngle(this.flowAxis, this.drift).multiply(this.q0);
    this.aurMat.uniforms.uTime.value = this.t;
    // the Sun
    this.sunAt(rise);
    const a = Math.acos(clamp(-this.sun.z, -1, 1)), past = (a - RHO) / DEG;      // (degrees its middle is past the limb)
    const vis = clamp((past + 0.45) / 1.2, 0, 1), up = vis * vis * (3 - 2 * vis);
    const flare = reduce ? 0 : 0.55 * Math.exp(-Math.pow((past - 0.9) / 0.9, 2));      // (the moment it clears: brighter, briefly; never with Reduce motion)
    const near = clamp((past + 6) / 6, 0, 1);                                         // (the glow before it: 0 far behind, 1 at the limb)
    this.airMat.uniforms.uGlow.value = 0.35 + 1.1 * near * near + 0.5 * up;
    this.vis = up; this.flare = flare; this.near = near; this.look = look; this.reduce = reduce;
    this.stars.userData.mats.forEach(m => { m.uniforms.uDim.value = 1 - 0.45 * up; });
    this.skyMat.uniforms.uK.value = 0.42 * (1 - 0.4 * up);
  }

  // the sprites, placed for this camera (the band lies along the limb, which is a turn on the screen)
  _place(c) {
    const P = this.pos, s = this.sun, R = 60, red = this.reduce;
    this.core.position.copy(P).addScaledVector(s, R); this.core.scale.setScalar(2 * R * Math.tan(1.3 * DEG));
    this.core.material.opacity = Math.min(1, 0.4 + this.vis);
    const k = this.vis * (red ? 0.75 : 1) + this.flare;
    this.burst.position.copy(this.core.position); this.burst.scale.setScalar(2 * R * Math.tan((red ? 12 : 15) * DEG) * (0.75 + 0.25 * this.vis + 0.2 * this.flare));
    this.burst.material.opacity = Math.min(1.4, k); this.burst.material.rotation = red ? 0.2 : 0.2 + this.t * 0.012;
    this.burst.visible = k > 0.003;
    // the band: at the limb under the Sun, along it
    const L = this._a.set(0, 0, -1).multiplyScalar(Math.cos(RHO)).addScaledVector(this.sunWay, Math.sin(RHO)).normalize();
    this.band.position.copy(P).addScaledVector(L, R);
    const p0 = this._v.set(0, 0, 0).project(c), p1 = (this._b || (this._b = new V3())).copy(this.band.position).project(c);
    const ang = Math.atan2(p1.y - p0.y, (p1.x - p0.x) * c.aspect);
    this.band.material.rotation = ang + Math.PI / 2;
    const g = this.near * this.near * 0.5 + this.vis * 0.4 + this.flare * 0.4, len = 2 * R * Math.tan((2.5 + 4 * this.near + 3.5 * this.vis) * DEG);
    this.band.scale.set(len, len * 0.07 * (1 + 0.4 * this.vis), 1); this.band.material.opacity = Math.min(1.2, g); this.band.visible = g > 0.01;
  }

  /** A small turn with the saucer: its bank and tilt, and a slow breath (none with Reduce motion). Multiplied onto the framing. */
  sway(k, t, reduce, out = this._q) {
    const b = reduce ? 0 : 0.25 * DEG;
    return out.setFromEuler(new THREE.Euler(clamp(k.tilt, -0.3, 0.3) * 0.3 + b * Math.sin(t * 0.21), b * Math.sin(t * 0.13 + 1), clamp(k.bank, -0.4, 0.4) * 0.35, 'YXZ'));
  }

  draw(R, q, fov, aspect, rect) {
    const c = this.cam;
    c.quaternion.copy(q); c.fov = fov; c.aspect = aspect; c.updateProjectionMatrix(); c.updateMatrixWorld();
    this._place(c);
    const cc = this._cc || (this._cc = new THREE.Color()), ca = R.getClearAlpha(); R.getClearColor(cc);
    if (rect) { R.setScissorTest(true); R.setScissor(rect.x, rect.y, rect.w, rect.h); }
    R.setClearColor(0x000000, 1); R.clear(true, true, false);
    R.render(this.scene, c);
    if (rect) R.setScissorTest(false);
    R.setClearColor(cc, ca);
  }

  /** Its shaders compiled now, for the screen (as it is drawn), and handed to the game's warm-up. */
  warm(G) {
    const R = G.renderer, was = R.getRenderTarget();
    try { R.setRenderTarget(null); (R.compileAsync ? R.compileAsync(this.scene, this.cam) : Promise.resolve(R.compile(this.scene, this.cam))).catch(() => {}); } catch { /* compiled when first drawn */ }
    R.setRenderTarget(was);
    if (G.warm) try { G.warm(this.scene); } catch { /* fine */ }
  }

  dispose() {
    // (not the voyage's own pictures: only what was made here)
    this.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    this.burstTex.dispose(); this.bandTex.dispose();
    this.scene.clear(); this.ready = false;
  }
}

// The ring the northern lights stand on: round the magnetic pole at about 21 degrees, wavering, from just off the ground up
// to a little over a twentieth of a radius.
function auroraRing(N) {
  const m = at(...PORT.AURORA), a1 = new V3(0, 1, 0).cross(m).normalize(), a2 = m.clone().cross(a1);
  const pos = [], uv = [], idx = [], d = new V3();
  for (let i = 0; i <= N; i++) {
    const th = i / N * Math.PI * 2, b = (PORT.AURORA_R + 2.4 * Math.sin(3 * th + 1) + 1.1 * Math.sin(7 * th + 2)) * DEG;
    d.copy(m).multiplyScalar(Math.cos(b)).addScaledVector(a1, Math.sin(b) * Math.cos(th)).addScaledVector(a2, Math.sin(b) * Math.sin(th));
    for (const [r, y] of [[1.006, 0], [1.07, 1]]) { pos.push(d.x * r, d.y * r, d.z * r); uv.push(i / N, y); }
    if (i < N) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

// ---------------------------------------------------------- the invitation --
// The porthole asks to be looked through: while the toy is in the passage, now and then a glint runs round the top of its
// brass ring (Reduce motion: no running, a slow soft pulse where it sits). In the door's own frame (src/craft.js buildDoor:
// the port faces +x, in the y-z plane).
export function makeInvite(D) {
  const tex = sparkle(LOWMEM ? 32 : 64), s = sprite(tex, { depthTest: true, opacity: 0 });
  s.renderOrder = 5; s.scale.setScalar(0.11); s.visible = false; D.group.add(s);
  const R = D.r + 0.014, c = D.centre;
  let t = 0;
  return {
    sprite: s,
    tick(dt, near, reduce) {
      t += dt;
      if (!near) { s.visible = false; return; }
      let k, a;
      if (reduce) { k = 0.35 + 0.25 * Math.sin(t * 1.3); a = 0.7; }
      else { const P = 3.4, u = (t % P) / 1.1; k = u < 1 ? Math.sin(Math.PI * u) : 0; a = 2.3 - 1.3 * Math.min(1, u); }      // (from up on the left over the top, once every few seconds)
      s.visible = k > 0.01; s.material.opacity = k * 0.9;
      s.position.set(c.x + 0.03, c.y + Math.sin(a) * R, -Math.cos(a) * R);
      s.material.rotation = t * 0.6;
    },
    dispose() { tex.dispose(); s.material.dispose(); if (s.parent) s.parent.remove(s); },
  };
}
