// Claude Monet, Arrival of the Normandy Train, Gare Saint-Lazare (1877), Gallery 200. The word: steam.
//
// The train shed of the Gare Saint-Lazare, seen from inside: the iron-and-glass roof comes down across the top of the
// picture in a great V, pale grey-green glazing in long level touches with dark ribs across it; under it, on the
// right, a black engine with a tall chimney has just come in, head on; a green gas lamp stands in the middle of the
// platform; small dark figures wait on both sides, a few orange touches for their faces; and everything between the
// engine and the glass is steam, lumps of grey-blue and grey-green with curls of thick cream-white laid on their lit
// sides and dabs of cobalt and lilac in their shade. The museum says what he was after: "the rising steam of
// locomotives trapped within the structure and the daylight penetrating the large, glazed sections of the roof".
// That sentence is the show. Steam is the one thing here that moves, and the one thing that shows the light.
//
// Look, and his platform is brushed out over the floor from the foot of the wall, green-grey, with two pale rails;
// slender iron columns go up, with shallow arches between their heads, and carry a small glass roof, its ridge under
// the bottom rail of the frame, glazed touch by touch from the wall towards you; the gas lamp is lit, and the people
// are laid in, two men on the left and a knot of four on the right. It is dim under there. A whistle, far off behind
// the wall. They turn. Steam rolls out low along the rails from the foot of the wall, and the engine comes out of it,
// black, chuffing, each chuff a puff left behind it in the air, and each further apart than the last as it slows. It
// stops short of the trestle. Then it lets go: one long breath up from the chimney and out low from the cylinders.
// The steam goes up under the glass and cannot get out, spreads to every part of the roof, and as it fills, the
// daylight that was coming through the glazing all along can be seen at last: cream where the steam lies in it, blue
// and lilac where it does not, stripes of it along the platform, the engine a black shape in the middle. That is the
// picture: the eye goes up to it and finds the same roof, the same engine, the same light. While you keep looking
// the engine breathes, the steam turns over under the glass, two of the right-hand people, who stood well back while
// it came in, walk down the platform beside it, and the man in the long coat on the left comes round in front of the
// lamp to look at it. When you stop, the steam thins, the train backs into the wall, and the station is unpainted,
// glass first.
//
// If the toy is near it all stays a while: drive under the roof and the steam parts round the toy; the engine, the
// lamp, the trestle and the people ease the toy round them. A lesser breath of it can get out into the rooms near by
// (src/escape/steam.js): the cloud the left-hand cylinder lets go low across the empty platform, which rolls out under
// the open side of the roof. While it is out only that cloud is missing: the engine still comes in, stops and lets go
// its long breath, the roof still fills and the daylight still shows in it, because that steam cannot get out.
//
// How it is made: three draw calls. (1) The platform: one sheet, one shader over a painting of his ground made once
// (long level touches, green-grey with a little lilac), the rails, the engine's shadow, the lamp's pool, and the
// roof's light in stripes. (2) One rig for everything solid, built as the Bennecourt bank and Corot's reader are:
// under each form a body a little smaller and darker, and over it strokes with a brush's print on them, tilted so
// they overlap and every edge is their ragged ends. The engine is nothing but that: a round black body and a few
// hundred dark blue, green-black and slate touches, a pale arc on the smokebox rim and a cream curl on its door as
// he has them, a dark green cap to the chimney. The roof is strokes only: dark iron; slate low down; and above it
// glazing in long level touches laid edge to edge, bluer on the left and greener on the right as he has the two
// sides, which glows with the day (seen from above, from outside, it is dull slate-grey glass). The people are small and far, as he has them: a few dark touches each, a warm
// one for the face, lit on the side the light comes from; they shift, turn to one another and walk. (3) The steam,
// and the lamp's halo: marks that face the eye. A puff is a heap of them: a breath of haze, two scumbled lumps (a
// round brush scrubbed in short arcs, each lump one tone), seven small touches scattered over them and past their
// edge (bent ones laid round the billow, dabs, wisps), and a curl of impasto where the light is. Each touch is
// wholly one colour: cream if its middle lies in the roof's light and it is on the lit side of its puff, a pale
// cool blue or green if it is on the other, slate and grey-green out of the light, and in one puff in three a few
// of cobalt and lilac in the shade. Nothing is a white ball: there is no outline and no disc, only touches that
// turn over, and the low steam is drawn out long and flat.
//
// Nothing rises in front of a picture: the shed is three bays long with a flat pitch, so that its ridge (0.87 m)
// stays under the frame's bottom rail from the look camera, from the toy's eye in front of it and from the toy's own
// camera unless the toy is right under the roof (where the kit's guard lets the picture through); and the steam is
// kept under the glass and inside its eaves, which is the subject. The engine (0.58 m to its chimney top) never
// leaves its rails and stops well short of the trestle. While it moves nobody is on the track, and the nearest
// people stand back on the platform, a quarter of a metre clear of its side; the two who walk down beside it go only
// once it is standing. The steam let go at the cylinders is low, slow and already cool: on the left it rolls out
// across the empty platform; on the right, where the people are, it is only a wisp at the cylinder. With "Reduce
// motion and flashing" on: the whistle is eased in and quieter, there is no run of chuffs (one soft one in two), no
// thump at the stop and no settle on the springs, the breath comes up slowly, the daylight comes over three seconds
// instead of one and a half, and the steam turns at half speed.
//
// What it leaves out: it has no music (the station chorus of Offenbach's La Vie parisienne is set in this very
// station, but I could not check it note for note, so the engine is its own score); the goods wagons and the man
// standing on one stay in the picture; and nobody is hurried, startled or put near the moving engine, because these
// are ordinary people meeting an ordinary train.

import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, shape, rng } from '../paintlife.js';
import { strokesJob } from './brush.js';
import { steamCards, steamColours, steamMarks, NK } from './steamcards.js';
import { noise } from './stagecraft.js';
import { LOWMEM } from '../budget.js';

const TAU = Math.PI * 2;
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sstep = THREE.MathUtils.smoothstep;                    // (x, from, to)
const hh = (i, g, n) => { const q = Math.sin(i * 127.1 + g * 311.7 + n * 74.7) * 43758.5453; return q - Math.floor(q); };

// ---------------------------------------------------------------- the place (metres: u along the wall to the viewer's right, o out from the picture)
const ES = 1.55, FS = 1.5, LS = 1.3;                         // the train, the people, the lamp and the trestle, to the size of the place
const TRACK = 0.2, GAUGE = 0.094 * ES;                       // the engine's track: where it lies, and between the rails
// The shed: half its width, its eaves, its ridge, and how far out it runs. Three bays, and a flat pitch: the ridge has to
// stay under the bottom of the frame (1.24 m) seen from a low eye in front of it, and a low wide roof with a short reach
// is what lets everything under it be a third bigger than the first build.
const SW = 0.95, EAVE = 0.63, RIDGE = 0.87, SZ0 = 0.07, SZ1 = 1.0;
const BAYS = [SZ0, 0.38, 0.69, SZ1];                         // where its trusses stand
const roofY = u => RIDGE - (RIDGE - EAVE) * Math.min(1, Math.abs(u) / SW);
const LAMP = [-0.44, 1.02], LAMP_Y0 = 0.34, LAMP_Y = LAMP_Y0 * LS;      // the gas lamp, and the height of its lantern
const TRESTLE = 1.28;
const Z_IN = -0.3, Z_STOP = 1.06, NOSE = 0.04 * ES, CHIM = 0.105 * ES, CHIM_Y = 0.372 * ES;      // the engine's nose (its buffers): in the wall, stopped; the nose ahead of its own middle; the chimney behind the nose, and its top
const T_WHISTLE = 1.8, T_IN = 2.5, T_STOP = 5.0, T_SIGH = 5.25, T_BUILT = 2.3;
const LAY_D = 0.2, BODY_D = 0.3;                             // one stroke drawn in; a body scumbled in under them
// the roof's light: the glazing runs along the roof, so the light comes down in sheets that lie along the shed and slant
// from the upper left; from the platform's end they are slanting bars in the steam, and stripes along the floor (the
// same sum in the floor's shader)
const BAR_K = 11, BAR_P = 2.2;                               // (three broad bars across the shed)
const bars = (u, y) => sstep(Math.sin((u + y * 0.577) * BAR_K + BAR_P), -0.05, 0.55);
const inShed = (u, z) => sstep(SW + 0.05 - Math.abs(u), 0, 0.1) * sstep(z, 0, 0.1) * sstep(SZ1 + 0.06 - z, 0, 0.1);
const noseAt = t => { const q = ramp(t, T_IN, T_STOP); return Z_IN + (Z_STOP - Z_IN) * (1 - (1 - q) * (1 - q)); };
const speedAt = t => (t <= T_IN || t >= T_STOP ? 0 : 2 * (Z_STOP - Z_IN) / (T_STOP - T_IN) * (1 - ramp(t, T_IN, T_STOP)));
// a chuff every eighth of the way in: closer together at first, further and further apart as it slows
const CHUFFS = Array.from({ length: 7 }, (_, k) => T_IN + (T_STOP - T_IN) * (1 - Math.sqrt(1 - (0.075 + 0.12 * k))));

// The people: where each stands (u, o), which way he faces, how tall for the rest, and where and when he walks.
const FIG = [
  { at: [-0.76, 1.24], to: [-0.4, 1.32], go: [6.0, 8.6], yaw: 2.5, h: 1.0, long: true },      // the man in the long coat, on the left: he comes round in front to look at the engine
  { at: [-0.76, 0.5], yaw: 1.0, h: 0.92 },
  { at: [0.66, 0.5], to: [0.6, 0.24], go: [6.2, 8.2], yaw: -1.2, h: 0.95 },                   // two of the knot on the right go down the platform along the train, once it is standing
  { at: [0.79, 0.66], to: [0.73, 0.4], go: [6.8, 8.9], yaw: -2.4, h: 1.0, long: true },
  { at: [0.67, 0.94], yaw: 0.9, h: 0.9 },
  { at: [0.81, 1.08], yaw: -2.2, h: 0.97 },
];

// ---------------------------------------------------------------- a brush's print, for every mark on the solid things
// (four cells: a loaded touch; the same run dry; a round dab; a plain patch for the bodies under them. Its colour is
// only the bristles' light and dark; its alpha is the mark's shape.)
let PRINT = null;
function brushPrint() {
  if (PRINT) return PRINT;
  const W = 256, mk = () => { const c = document.createElement('canvas'); c.width = c.height = W; return c.getContext('2d', { willReadFrequently: true }); }, gl = mk(), gm = mk();
  gl.fillStyle = 'rgb(230,230,230)'; gl.fillRect(0, 0, W, W); gm.fillStyle = '#000'; gm.fillRect(0, 0, W, W);
  const cell = (x0, y0, seed, fn) => { const r = rng(seed); for (const g of [gl, gm]) { g.save(); g.beginPath(); g.rect(x0, y0, 128, 128); g.clip(); g.translate(x0, y0); g.lineCap = 'round'; } fn(r); gl.restore(); gm.restore(); };
  const line = (v, w, x0, y0, cx, cy, x1, y1) => { for (const [g, st] of [[gl, `rgb(${v},${v},${v})`], [gm, '#fff']]) { g.strokeStyle = st; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); } };
  // a short touch of 1877: set down full, dragged a little way, lifted; the bristles part towards its end
  const drag = dry => r => {
    for (let i = 0; i < 30; i++) {
      const y = 64 + (r() - 0.5) * 84, e = Math.pow(Math.abs(y - 64) / 44, 2), xa = 8 + e * 20 + r() * 8, xb = 120 - e * 24 - r() * (dry ? 40 : 10);
      line(196 + Math.floor(r() * 59), 6 + r() * 8, xa, y + (r() - 0.5) * 3, 64, y + (r() - 0.5) * 9, Math.max(xa + 8, xb), y + (r() - 0.5) * 5);
    }
    gm.strokeStyle = '#000';
    for (let i = 0; i < (dry ? 12 : 3); i++) { const y = 22 + r() * 84, xa = (dry ? 36 : 82) + r() * 34; gm.lineWidth = 1.4 + r() * 2.4; gm.beginPath(); gm.moveTo(xa, y); gm.lineTo(124, y + (r() - 0.5) * 6); gm.stroke(); }
  };
  cell(0, 0, 13, drag(false)); cell(128, 0, 31, drag(true));
  cell(0, 128, 49, r => {
    for (let i = 0; i < 12; i++) { const a = r() * TAU, rr = Math.sqrt(r()) * 20, v = 204 + Math.floor(r() * 51), x = 64 + Math.cos(a) * rr * 1.25, y = 64 + Math.sin(a) * rr, rx = 15 + r() * 10, ry = 12 + r() * 8, ro = r() * 3; for (const [g, st] of [[gl, `rgb(${v},${v},${v})`], [gm, '#fff']]) { g.fillStyle = st; g.beginPath(); g.ellipse(x, y, rx, ry, ro, 0, TAU); g.fill(); } }
    for (let i = 0; i < 9; i++) { const y = 64 + (r() - 0.5) * 56; line(210 + Math.floor(r() * 45), 4 + r() * 5, 26 + r() * 20, y, 64, y, 102 - r() * 22, y + (r() - 0.5) * 8); }
  });
  for (const g of [gl, gm]) { g.fillStyle = '#fff'; g.fillRect(128, 128, 128, 128); }
  const a = gl.getImageData(0, 0, W, W).data, m = gm.getImageData(0, 0, W, W).data, out = new Uint8Array(W * W * 4);
  for (let i = 0; i < W * W * 4; i += 4) { out[i] = a[i]; out[i + 1] = a[i + 1]; out[i + 2] = a[i + 2]; out[i + 3] = m[i]; }
  PRINT = new THREE.DataTexture(out, W, W, THREE.RGBAFormat);
  PRINT.generateMipmaps = true; PRINT.minFilter = THREE.LinearMipmapLinearFilter; PRINT.magFilter = THREE.LinearFilter; PRINT.anisotropy = 4; PRINT.needsUpdate = true;
  return PRINT;
}
const UVQ = (k, s, t) => { const m = 0.05; return [((k % 2) + m + s * (1 - 2 * m)) / 2, ((k >> 1) + m + t * (1 - 2 * m)) / 2]; };
const UV_SOLID = [0.75, 0.75];

lifeFor(16571, {
  title: /^Arrival of the Normandy Train/,
  word: 'steam',
  // (the camera stands low on the platform, outside the open end of the roof and a little to the left of the rails, as he
  // stood: the engine comes on a little to the right, the lamp is in front on the left, the roof's V is overhead, and
  // the picture hangs above its ridge. A small work: the kit keeps the whole of it in view.)
  stage: { out: 2.0, half: 1.3, cam: { dist: 2.4, height: 0.5, side: -0.22, fov: 60, lookU: 0.0, lookOut: 0.4, lookH: 0.95, floorOut: 1.3 } },
  wake: 2.4, ret: 2.4,
  linger: { near: 4, max: 30 },

  // The build is long for one frame (the platform's sheet alone is 2,300 strokes, and the roof, the engine and the
  // people some thousands of touches more), so it is done a slice at a time (the kit's L.slices: a few ms of every drawn
  // frame, from when the toy comes into the next room). A look that comes before it is done waits for it, the picture
  // still, and the show begins from its start when it is; a test posing it has it finished at once.
  build(L) {
    this.done = false; this.ready = false; this.wait = false; this.begun = false;
    const job = L.slices(this.make(L), () => this.finished(L));
    this.finish = () => job.finish();
  },
  finished(L) {
    this.done = true; this.ready = true;
    this.reset(L);
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && G.camera && L.group) {
      // (all of it, as it is drawn: a compile skips what is hidden)
      const was = L.group.visible; L.group.visible = this.rig.mesh.visible = this.steam.mesh.visible = this.floor.material.visible = true;
      const p = G.warm ? G.warm(L.group) : r.compileAsync ? r.compileAsync(L.group, G.camera, G.scene) : null;
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2500); }      // (and its shaders: drawn before they are ready, they would compile in its first frame)
      L.group.visible = was; this.rig.mesh.visible = this.steam.mesh.visible = this.floor.material.visible = false;
    }
  },
  live(L) { return this.done === true && (this.ready !== false || !!L.quiet); },
  // A look begun before it was built: held, the picture still, until it is; then the show begins from its start.
  held(L) {
    if (this.done === false && L.quiet) this.finish();
    if (!this.wait) return false;
    if (!this.live(L) || (L.phase !== 'wake' && L.phase !== 'play')) { L.group.visible = false; return true; }
    L.t = 0; L.wake = 0; L.phase = 'wake'; L.group.visible = true; this.start(L, false); return false;
  },
  *make(L) {
    const P = L.pal, col = (h, a = 0.12) => P.near(h, a), C = (list, a) => list.map(h => col(h, a)), css = (h, a = 0.1) => '#' + col(h, a).getHexString();
    const R = rng(16571 * 3 + 1), pick = (list, r = R()) => list[Math.min(list.length - 1, Math.floor(r * list.length))];
    const T = V3(L.tx, 0, L.tz), N = V3(L.nx, 0, L.nz), UP = V3(0, 1, 0), O = L.floor(0, 0);
    const B = this.B = new THREE.Matrix4().makeBasis(T, UP, N).setPosition(O.x, L.y, O.z);
    this.Bi = B.clone().invert();
    this.V = { m: new THREE.Matrix4(), l: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(0, 0, 0, 'YXZ'), one: V3(1, 1, 1), p: V3(), c: V3(), d: V3() };
    this.low = LOWMEM;

    // ---------------------------------------------------------- the platform: one sheet, one shader
    const tGround = yield* strokesJob({
      size: 512, base: css('#43564f'), n: 2300, seed: 16571, bend: 0.1, lift: 0.05, len: [22, 60], width: [5, 12],
      colors: [[css('#4b6257'), 5], [css('#546c5f'), 4], [css('#3f524f'), 4], [css('#566b6a'), 3], [css('#5d647a'), 2.0], [css('#6e6a82'), 1.0], [css('#7c7074'), 0.5], [css('#36453f'), 2.4]],
      angle: (x, y, r) => (r() - 0.5) * 0.3,
    });
    const fu = this.fu = {
      uGrow: { value: 0 }, uDay: { value: 0 }, uLamp: { value: 0 }, uEng: { value: new THREE.Vector2(-9, -9) }, uRail: { value: 0 },
      cLight: { value: col('#e9dccf', 0.08) }, cRail: { value: col('#232d36', 0.2) }, cGlint: { value: col('#9db2cf', 0.12) }, cLampC: { value: col('#bfe6cf', 0.05) },
    };
    const fg = new THREE.PlaneGeometry(3.0, 2.5, 1, 1); fg.rotateX(-Math.PI / 2); fg.translate(0, 0.013, 1.25);
    const fm = new THREE.MeshBasicMaterial({ map: tGround, transparent: true, depthWrite: false, fog: false });
    fm.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, fu);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  vQ = position.xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGrow, uDay, uLamp, uRail; uniform vec2 uEng; uniform vec3 cLight, cRail, cGlint, cLampC; varying vec2 vQ;')
        .replace('#include <map_fragment>', `{
  vec4 tx = texture2D(map, vQ * 0.82 + vec2(0.31, 0.17));
  float id = tx.a;
  // (how far the platform reaches: a broken edge, stroke by stroke; brushed out from the foot of the wall)
  float sd = max(abs(vQ.x + 0.05 * sin(vQ.y * 4.0)) - 1.14, vQ.y - 1.8 - 0.07 * sin(vQ.x * 3.6 + 1.0));
  float pa = smoothstep(0.0, 0.07, -sd + (id - 0.66) * 0.36) * smoothstep(0.0, 0.1, uGrow * 3.0 - length(vec2(vQ.x * 0.85, vQ.y)) + (id - 0.66) * 0.34);
  vec3 pc = mix(vec3(dot(tx.rgb, vec3(0.3, 0.5, 0.2))), tx.rgb, 0.85) * (0.5 + 0.26 * uDay);
  // the roof's light on it, in three broad stripes along the platform: each touch of the ground wholly in the light or out of it
  float ins = (1.0 - smoothstep(${(SW - 0.07).toFixed(2)}, ${(SW + 0.03).toFixed(2)}, abs(vQ.x))) * (1.0 - smoothstep(${SZ1.toFixed(2)}, ${(SZ1 + 0.1).toFixed(2)}, vQ.y)) * smoothstep(0.0, 0.1, vQ.y);
  float lb = smoothstep(-0.05, 0.55, sin((vQ.x + (id - 0.66) * 0.1) * ${BAR_K.toFixed(1)} + ${BAR_P.toFixed(2)})) * ins * uDay;
  pc = mix(pc, pc * 1.3 + cLight * 0.13, lb);
  // the rails: dark, with the sky on their heads
  float rl = min(abs(vQ.x - ${(TRACK - GAUGE / 2).toFixed(3)}), abs(vQ.x - ${(TRACK + GAUGE / 2).toFixed(3)}));
  float rail = (1.0 - smoothstep(0.004, 0.0075, rl)) * (1.0 - smoothstep(uRail - 0.12, uRail, vQ.y)) * step(0.36, id);
  pc = mix(pc, mix(cRail, cGlint * (0.55 + 0.45 * uDay), smoothstep(0.5, 0.86, id) * (1.0 - smoothstep(0.0015, 0.004, rl))), rail * 0.94);
  // under the train it is dark
  float sh = (1.0 - smoothstep(${(0.07 * ES).toFixed(3)}, ${(0.135 * ES).toFixed(3)}, abs(vQ.x - ${TRACK.toFixed(2)}))) * smoothstep(uEng.x - 0.05, uEng.x + 0.04, vQ.y) * (1.0 - smoothstep(uEng.y - 0.03, uEng.y + 0.06, vQ.y));
  pc *= 1.0 - 0.62 * sh;
  // the lamp's pool
  vec2 ld = vQ - vec2(${LAMP[0].toFixed(2)}, ${LAMP[1].toFixed(2)});
  pc += cLampC * uLamp * 0.13 * exp(-dot(ld, ld) / 0.06) * (0.7 + 0.5 * tx.g);
  diffuseColor = vec4(pc, pa);
}`);
    };
    fm.customProgramCacheKey = () => 'saint-lazare-floor';
    const floor = this.floor = new THREE.Mesh(fg, fm); floor.renderOrder = 5; floor.matrixAutoUpdate = false; floor.matrix.copy(B);
    L.add(floor);
    yield;

    // ---------------------------------------------------------- parts: bodies and the strokes on them
    // A part is one piece of the rig (it moves as one). Every vertex carries when its mark is laid (aLay.x), whether it
    // is a stroke (0: drawn in from the end where the brush was set down) or a body (1: scumbled in under the strokes),
    // and how it takes the light (aLay.z: over 0, glass that glows with the day; under 0, the lamp's own flame).
    const part = () => ({ pos: [], nor: [], col: [], uv: [], lay: [], n: 0 });
    const side = V3(), d2 = V3(), cl = V3(), ca = new THREE.Color(), cb = new THREE.Color(), dk = new THREE.Color();
    const vert = (Pt, p, n, c, uv, t, body, glow) => { Pt.pos.push(p.x, p.y, p.z); Pt.nor.push(n.x, n.y, n.z); Pt.col.push(c.r, c.g, c.b); Pt.uv.push(uv[0], uv[1]); Pt.lay.push(t, body, glow); Pt.n++; };
    const solid = (Pt, g, t, paint, dark = 1) => {
      const p = g.attributes.position, n = g.attributes.normal, v = V3(), nn = V3();
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); nn.fromBufferAttribute(n, i); dk.copy(typeof paint === 'function' ? paint(nn, v) : paint).multiplyScalar(dark); vert(Pt, v, nn, dk, UV_SOLID, t, 1, 0); }
    };
    // A ribbon of paint through six points lying on a form (Ps, with the form's normal at each, Ns), w wide, with the
    // brush's print on it: close on the form where the brush set down, its far end lifted a little and one long edge
    // too, so the strokes overlap and the edge of a form is their ragged ends, never the outline of the body under them.
    const ribbon = (Pt, Ps, Ns, w, c, t, { lift = 0.0016, tip = 0.003, ridge = 0.06, cell = -1, tilt = 0.3, flip = null, glow = 0 } = {}) => {
      const k = cell < 0 ? (R() < 0.66 ? 0 : 1) : cell, fl = flip == null ? R() < 0.5 : flip, A = [], Bq = [], ua = [], ub = [];
      const ta = tilt * (0.5 + R()) * (R() < 0.5 ? -1 : 1), cw = Math.cos(ta) * w / 2, sw = Math.sin(ta) * w / 2;
      for (let i = 0; i < 6; i++) {
        d2.copy(Ps[Math.min(5, i + 1)]).sub(Ps[Math.max(0, i - 1)]); side.crossVectors(Ns[i], d2); if (side.lengthSq() < 1e-14) return; side.normalize();
        const s = fl ? 1 - i / 5 : i / 5;
        cl.copy(Ps[i]).addScaledVector(Ns[i], lift + tip * s * s);
        A.push(cl.clone().addScaledVector(side, -cw).addScaledVector(Ns[i], -sw)); Bq.push(cl.clone().addScaledVector(side, cw).addScaledVector(Ns[i], sw)); ua.push(UVQ(k, s, 0)); ub.push(UVQ(k, s, 1));
      }
      ca.copy(c).multiplyScalar(1 + ridge); cb.copy(c).multiplyScalar(1 - ridge * 0.7);
      for (let i = 0; i < 5; i++) { vert(Pt, A[i], Ns[i], cb, ua[i], t, 0, glow); vert(Pt, Bq[i + 1], Ns[i + 1], ca, ub[i + 1], t, 0, glow); vert(Pt, Bq[i], Ns[i], ca, ub[i], t, 0, glow); vert(Pt, A[i], Ns[i], cb, ua[i], t, 0, glow); vert(Pt, A[i + 1], Ns[i + 1], cb, ua[i + 1], t, 0, glow); vert(Pt, Bq[i + 1], Ns[i + 1], ca, ub[i + 1], t, 0, glow); }
    };
    // One stroke on something flat: at p (normal n), along dir, l long and w wide, bowed a little.
    const stroke = (Pt, p, n, dir, l, w, c, t, { bend = 0, ...o } = {}) => {
      side.crossVectors(n, dir); if (side.lengthSq() < 1e-8) return; side.normalize(); const dd = V3().crossVectors(side, n).normalize(), sd = side.clone(), Ps = [], Ns = [];
      for (let i = 0; i < 6; i++) { const s = i / 5 - 0.5; Ps.push(p.clone().addScaledVector(dd, s * l).addScaledVector(sd, bend * l * (1 - 4 * s * s))); Ns.push(n); }
      ribbon(Pt, Ps, Ns, w, c, t, o);
    };
    // A turned form about +y (prof = [[radius, y], ...]), put where M says: its body, and n strokes on it, some laid
    // along it and some round it. tn(normal in the part, luck, y along it) is each stroke's colour.
    const turned = (Pt, M, prof, n, tn, t0, { seg = 14, l = [0.03, 0.05], w = [0.012, 0.018], round = 0.3, shrink = 0.92, dark = 0.72, span = 0.25, grow = 1.0, ...o } = {}) => {
      const ya = prof[0][1], yb = prof[prof.length - 1][1], rAt = y => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) return lerp(prof[i - 1][0], prof[i][0], (y - prof[i - 1][1]) / Math.max(1e-6, prof[i][1] - prof[i - 1][1])); return prof[prof.length - 1][0]; };
      const nm = V3(), g = shape.lathe(prof.map(([r, y]) => [r * shrink, y]), seg, 0xffffff); g.applyMatrix4(M);
      solid(Pt, g, t0, nn => tn(nn, 0.5, 0), dark);
      for (let i = 0; i < n; i++) {
        const len = lerp(l[0], l[1], R()), ph = R() * TAU, rd = R() < round, yc = lerp(ya + (rd ? 0.004 : len / 2), yb - (rd ? 0.004 : len / 2), R()), Ps = [], Ns = [];
        if (yb - ya < len && !rd) continue;
        for (let k = 0; k < 6; k++) {
          const s = k / 5 - 0.5, y = rd ? yc : yc + s * len, r = Math.max(0.002, rAt(y)) * grow, a = rd ? ph + s * len / Math.max(0.01, r) : ph;
          Ps.push(V3(Math.cos(a) * r, y, Math.sin(a) * r).applyMatrix4(M)); Ns.push(V3(Math.cos(a), 0, Math.sin(a)).transformDirection(M));
        }
        nm.copy(Ns[2]);
        ribbon(Pt, Ps, Ns, lerp(w[0], w[1], R()), tn(nm, R(), (yc - ya) / Math.max(1e-6, yb - ya)), t0 + 0.05 + span * R(), o);
      }
    };
    // n strokes on a flat piece: its middle c, half its sides ex and ey, facing nn; laid along ex (or ey), give or take.
    const face = (Pt, c, ex, ey, nn, n, tn, t0, { l = [0.04, 0.07], w = [0.014, 0.022], up = false, jit = 0.35, span = 0.25, ...o } = {}) => {
      const d0 = (up ? ey : ex).clone().normalize(), d1 = (up ? ex : ey).clone().normalize();
      for (let i = 0; i < n; i++) {
        const a = R() * 2 - 1, b = R() * 2 - 1, len = lerp(l[0], l[1], R()), ang = (R() - 0.5) * jit, p = c.clone().addScaledVector(ex, a * 0.86).addScaledVector(ey, b * 0.86);
        stroke(Pt, p, nn, d0.clone().multiplyScalar(Math.cos(ang)).addScaledVector(d1, Math.sin(ang)), len, lerp(w[0], w[1], R()), tn(nn, R(), b), t0 + span * R(), o);
      }
    };
    // A block: its body, and strokes on its four sides and its top (per: how many to the square metre of side).
    const block = (Pt, c, sz, tn, t0, per, o = {}) => {
      solid(Pt, shape.move(shape.box(sz[0] * 0.95, sz[1] * 0.95, sz[2] * 0.95, 0xffffff), c[0], c[1], c[2]), t0, nn => tn(nn, 0.5, 0), o.dark == null ? 0.72 : o.dark);
      const cc = V3(...c), hx = sz[0] / 2, hy = sz[1] / 2, hz = sz[2] / 2, cnt = a => Math.max(2, Math.round(per * a));
      for (const sx of [-1, 1]) face(Pt, cc.clone().add(V3(sx * hx, 0, 0)), V3(0, 0, hz), V3(0, hy, 0), V3(sx, 0, 0), cnt(sz[2] * sz[1]), tn, t0, o);
      for (const sz_ of [-1, 1]) face(Pt, cc.clone().add(V3(0, 0, sz_ * hz)), V3(hx, 0, 0), V3(0, hy, 0), V3(0, 0, sz_), cnt(sz[0] * sz[1]), tn, t0, o);
      face(Pt, cc.clone().add(V3(0, hy, 0)), V3(0, 0, hz), V3(hx, 0, 0), V3(0, 1, 0), cnt(sz[0] * sz[2]), tn, t0, o);
    };
    // A bar of iron from a to b: broken strokes along it, in two planes so that it is there from every side.
    const bar = (Pt, a, b, w, cols, t0, { seg = 0.13, span = 0.25, nrm = null, glow = 0, both = true, cover = 1.25 } = {}) => {
      const d = b.clone().sub(a), len = d.length(); d.normalize();
      const n1 = nrm ? nrm.clone() : V3(0, 0, 1); n1.addScaledVector(d, -n1.dot(d)); if (n1.lengthSq() < 1e-6) n1.set(1, 0, 0).addScaledVector(d, -d.x); n1.normalize();
      const n2 = V3().crossVectors(d, n1).normalize(), cnt = Math.max(1, Math.round(len / seg * cover));
      for (const nn of both ? [n1, n2] : [n1]) for (let i = 0; i < cnt; i++) {
        const l = Math.min(len, seg * (0.8 + 0.6 * R())), s = cnt === 1 ? 0.5 : (i + 0.15 + 0.7 * R()) / cnt, p = a.clone().addScaledVector(d, lerp(l / 2, len - l / 2, s));
        const dd = d.clone().addScaledVector(n2, (R() - 0.5) * 0.07).normalize();
        stroke(Pt, p, nn, dd, l, w * (0.8 + 0.4 * R()), pick(cols), t0 + span * s + 0.04 * R(), { tilt: 0.12, tip: 0.0015, lift: 0.0005, glow });
      }
    };
    const X90 = (x, y, z) => new THREE.Matrix4().makeRotationX(Math.PI / 2).setPosition(x, y, z);      // a turned form laid along +z from (x, y, z)
    const AT = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
    // where the light comes from: high, and from the left as you face the wall
    const KEY = V3(-0.45, 0.8, 0.4).normalize();
    const lit = (dark, light, k0 = 0.0, k1 = 0.9) => (n, r) => ca.copy(pick(dark, r)).lerp(pick(light, r), sstep(n.dot(KEY) + (r - 0.5) * 0.5, k0, k1)).clone();

    // ---------------------------------------------------------- the station: the roof on its columns, the lamp, the trestle
    const st = part();
    const IRON = C(['#1f2b33', '#26343c', '#1a2530', '#2d3d44', '#24323a'], 0.2), IRON_L = C(['#3c4f5c', '#465a66'], 0.2);
    const GLASS_L = C(['#93a8a8', '#869ea6', '#a3b4ae', '#7d959e', '#9aacb2', '#8ea29a'], 0.16), GLASS_R = C(['#8ba091', '#7f9687', '#97a78e', '#a2ab98', '#829a98', '#94a08e'], 0.16);
    const GLASS_W = C(['#cfd5c8', '#d8d6c8', '#c3cdc8'], 0.1), SLATE = C(['#33424f', '#3b4b5a', '#2c3a47', '#43525e', '#39464a'], 0.2);
    {
      const NB = BAYS.length - 1, nnOf = sx => V3(sx * (RIDGE - EAVE), SW, 0).normalize();
      // columns, the wall end first; and the shallow arches between their heads along each side, as on his right
      for (const [k, z] of BAYS.entries()) { for (const sx of [-1, 1]) {
        turned(st, AT(sx * SW, 0, z), [[0.034, 0], [0.03, 0.02], [0.02, 0.05], [0.0155, 0.1], [0.0135, EAVE - 0.09], [0.021, EAVE - 0.06], [0.026, EAVE - 0.02], [0.024, EAVE]], 18, lit(IRON, IRON_L, 0.3, 1.1), 0.15 + 0.1 * k, { seg: 10, l: [0.08, 0.14], w: [0.014, 0.02], round: 0.12, span: 0.45, grow: 1.05, tilt: 0.2, tip: 0.001 });
        if (k < NB) { const z1 = BAYS[k + 1], n = 5; for (let i = 0; i < n; i++) { const a0 = Math.PI * i / n, a1 = Math.PI * (i + 1) / n, pt = a => V3(sx * SW, EAVE - 0.014 - 0.1 * (1 - Math.sin(a)), lerp(z, z1, 0.5 - 0.5 * Math.cos(a))); bar(st, pt(a0), pt(a1), 0.017, IRON, 0.5 + 0.1 * k, { nrm: V3(sx, 0, 0), seg: 0.09, both: false, cover: 1.0 }); } }
      } yield; }
      // the trusses: two rafters to the ridge, a thin tie between the eaves and a post; the one at the open end is the heaviest
      for (const [k, z] of BAYS.entries()) {
        const t0 = 0.55 + 0.12 * k, w = k === NB ? 0.044 : 0.026;
        for (const sx of [-1, 1]) bar(st, V3(sx * SW, EAVE, z), V3(0, RIDGE, z), w, IRON, t0, { nrm: V3(0, 0, 1), seg: 0.16, cover: k === NB ? 1.6 : 1.25 });
        bar(st, V3(-SW, EAVE - 0.004, z), V3(SW, EAVE - 0.004, z), 0.008, IRON, t0 + 0.15, { nrm: V3(0, 0, 1), seg: 0.3, both: false, cover: 1.0 });
        if (k > 0 && k < NB) for (const sx of [-1, 1]) bar(st, V3(sx * SW * 0.5, EAVE - 0.004, z), V3(sx * SW * 0.5, lerp(EAVE, RIDGE, 0.5), z), 0.008, IRON, t0 + 0.2, { nrm: V3(0, 0, 1), seg: 0.2, both: false, cover: 1.0 });
      }
      yield;
      for (const sx of [-1, 1]) {
        const at = s => [sx * SW * (1 - s), lerp(EAVE, RIDGE, s)], nn = nnOf(sx);
        // the ridge, the eaves and the purlins along it: under the glass, where they are seen from the platform
        for (const s of sx < 0 ? [0, 0.4, 0.6, 0.8, 1] : [0, 0.4, 0.6, 0.8]) { const [u, y] = at(s), big = s === 0 || s === 1, p = V3(u, y, 0).addScaledVector(nn, big ? 0 : -0.006); bar(st, p.clone().setZ(SZ0), p.clone().setZ(SZ1), big ? 0.026 : 0.01, IRON, 0.85 + 0.1 * s, { nrm: nn, seg: 0.2, span: 0.5, both: big }); }
        // the glazing bars, thin, up the slope
        for (let i = 0; i < 9; i++) { const z = lerp(SZ0 + 0.05, SZ1 - 0.05, (i + 0.5) / 9) + (R() - 0.5) * 0.02, a = at(0.41), b = at(0.99), o = nn.clone().multiplyScalar(-0.005); bar(st, V3(a[0], a[1], z).add(o), V3(b[0], b[1], z).add(o), 0.006, IRON, 1.05 + 0.5 * z / SZ1, { nrm: nn, seg: 0.24, both: false, cover: 1.0 }); }
        // the roof itself. The lower two fifths of it are slate, dark; above that glass, in long level touches laid edge to edge: paler
        // and bluer on the left, greener on the right, as he has the two sides, with a few of cream where the sun is in it
        const ROWS = 14, rw = Math.hypot(SW, RIDGE - EAVE) / ROWS;
        for (let row = 0; row < ROWS; row++) {
          if (row % 5 === 4) yield;
          const s = (row + 0.5) / ROWS, slate = s < 0.4, [u, y] = at(s);
          for (let z = SZ0 + 0.01 + R() * 0.06; z < SZ1 - 0.05;) {
            const len = Math.min(SZ1 - 0.01 - z, (slate ? 0.14 : 0.17) + R() * 0.17), zc = z + len / 2;
            if (R() < (slate ? 0.96 : 0.93)) {
              const r = R(), c = slate ? pick(SLATE, r) : r < 0.1 ? pick(GLASS_W) : pick(sx < 0 ? GLASS_L : GLASS_R);
              const jit = V3(sx * (R() - 0.5) * 0.03, 0, 1).normalize(); jit.addScaledVector(nn, -jit.dot(nn)).normalize();
              stroke(st, V3(u, y, zc).addScaledVector(nn, (R() - 0.5) * 0.003), nn, jit, len, rw * (1.12 + R() * 0.3), c, 1.1 + 0.8 * zc / SZ1 + 0.1 * R(), { tilt: 0.1, tip: 0.0015, lift: 0.001, cell: R() < 0.6 ? 0 : 1, glow: slate ? 0 : r < 0.1 ? 1.3 : 1 });
            }
            z += len * (0.9 + 0.12 * R());
          }
        }
        yield;
      }
    }
    // the gas lamp: a slender green post, its lantern of green glass, lit
    const lampP = part(), tresP = part();
    {
      const LG = C(['#1c3a2e', '#234636', '#183028', '#2a5040'], 0.2), LGL = C(['#3a6a52', '#467a60'], 0.2), GLS = C(['#52b392', '#7fd3b4', '#3f9c80', '#a5e4c8', '#e6f2d8'], 0.08);
      turned(lampP, AT(0, 0, 0), [[0.022, 0], [0.015, 0.02], [0.0095, 0.05], [0.0072, 0.13], [0.0064, LAMP_Y0 - 0.05], [0.01, LAMP_Y0 - 0.04]], 18, lit(LG, LGL, 0.2, 1.0), 0.6, { seg: 8, l: [0.05, 0.1], w: [0.009, 0.012], round: 0.12, span: 0.35, grow: 1.1, tilt: 0.2, tip: 0.001 });
      turned(lampP, AT(0, LAMP_Y0 - 0.04, 0), [[0.01, 0], [0.021, 0.013], [0.027, 0.052], [0.022, 0.058]], 18, (n, r) => pick(GLS, r).clone(), 1.05, { seg: 8, l: [0.03, 0.045], w: [0.01, 0.014], round: 0.1, span: 0.15, grow: 1.04, dark: 0.95, tilt: 0.25, tip: 0.0015, glow: -1 });
      yield;
      turned(lampP, AT(0, LAMP_Y0 + 0.018, 0), [[0.029, 0], [0.016, 0.013], [0.007, 0.029], [0.0045, 0.044], [0.0, 0.05]], 10, lit(LG, LGL, 0.2, 1.0), 1.0, { seg: 8, l: [0.018, 0.028], w: [0.009, 0.013], round: 0.5, span: 0.15, grow: 1.06 });
      // the trestle across the end of the track: a green-black beam on four splayed legs
      const WOOD = C(['#4c3d30', '#5a4636', '#3e3229', '#66503c'], 0.2), BEAM = C(['#26382f', '#2f4438', '#1f2e28', '#3a4f40'], 0.2);
      // (the beam's touches all run along it, on its top and its two faces; its ends are a touch each)
      const bt = (n, r) => pick(BEAM, r).clone(), bo = { l: [0.07, 0.12], w: [0.012, 0.016], jit: 0.08, span: 0.2, tilt: 0.1, tip: 0.001 };
      solid(tresP, shape.move(shape.box(0.32, 0.026, 0.034, 0xffffff), 0, 0.128, 0), 0.9, bt(null, 0.5), 0.72);
      face(tresP, V3(0, 0.142, 0), V3(0.16, 0, 0), V3(0, 0, 0.012), V3(0, 1, 0), 9, bt, 0.9, bo);
      for (const sz of [-1, 1]) face(tresP, V3(0, 0.128, sz * 0.018), V3(0.16, 0, 0), V3(0, 0.009, 0), V3(0, 0, sz), 8, bt, 0.9, bo);
      for (const sx of [-1, 1]) stroke(tresP, V3(sx * 0.171, 0.128, 0), V3(sx, 0, 0), V3(0, 0, 1), 0.04, 0.03, bt(null, R()), 0.95, { cell: 2, tilt: 0.05, tip: 0.0005 });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) bar(tresP, V3(sx * 0.12, 0.118, sz * 0.008), V3(sx * 0.17, 0, sz * 0.075), 0.013, WOOD, 0.8, { nrm: V3(0, 0, 1), seg: 0.07 });
    }

    // ---------------------------------------------------------- the engine: +z is the way it is going; its wheels stand on 0
    yield;
    const BLK = C(['#18212c', '#1f2a37', '#131a22', '#24333f', '#1b2632', '#17241f', '#211f2e'], 0.25), BLK_L = C(['#41586e', '#4d657d', '#35495c', '#5a748e', '#3d5a58'], 0.22), BLK_G = C(['#18301f', '#21402e', '#14241b'], 0.25);
    const black = lit(BLK, BLK_L, 0.2, 1.1);
    const eng = part(), AXIS = 0.178;
    {
      // boiler and smokebox, laid along +z from the cab; the door a low dome
      turned(eng, X90(0, AXIS, -0.4), [[0.07, 0], [0.074, 0.008], [0.074, 0.28], [0.083, 0.286], [0.083, 0.385], [0.079, 0.396], [0.055, 0.406], [0.0, 0.411]], 150, black, 0, { seg: 20, l: [0.035, 0.07], w: [0.016, 0.025], round: 0.45, grow: 1.015 });
      yield;
      // on the door: a cream curl, and a pale arc round its rim on the side the light is, as he has them
      { const Ps = [], Ns = []; for (let k = 0; k < 6; k++) { const a = 1.5 + k * 0.5; Ps.push(V3(-0.006 + Math.cos(a) * (0.014 + k * 0.0012), AXIS + 0.02 + Math.sin(a) * 0.014, 0.012)); Ns.push(V3(0, 0, 1)); } ribbon(eng, Ps, Ns, 0.012, col('#cfcab2', 0.1), 0, { cell: 0, tilt: 0.1, tip: 0.001, flip: false }); }
      for (const [a0, a1, c] of [[2.0, 2.9, '#7f97b8'], [2.95, 3.7, '#6d86a8'], [1.35, 1.9, '#5a7090']]) { const Ps = [], Ns = []; for (let k = 0; k < 6; k++) { const a = lerp(a0, a1, k / 5); Ps.push(V3(Math.cos(a) * 0.076, AXIS + Math.sin(a) * 0.076, -0.003)); Ns.push(V3(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.86).normalize()); } ribbon(eng, Ps, Ns, 0.011, col(c, 0.12), 0, { cell: 1, tilt: 0.1, tip: 0.001 }); }
      // the chimney, tall, with its dark green cap; the dome and the valve behind it
      const chimney = (n, r, y) => (y > 0.86 ? pick(BLK_G, r).clone().lerp(col('#2c5a44', 0.15), 0.35 * r) : black(n, r));
      turned(eng, AT(0, AXIS + 0.068, NOSE - CHIM), [[0.031, 0], [0.023, 0.012], [0.0185, 0.03], [0.0165, 0.1], [0.019, 0.108], [0.027, 0.116], [0.028, 0.123], [0.021, 0.126]], 34, chimney, 0, { seg: 12, l: [0.03, 0.055], w: [0.011, 0.016], round: 0.25, grow: 1.03 });
      turned(eng, AT(0, AXIS + 0.066, -0.2), [[0.036, 0], [0.034, 0.02], [0.029, 0.04], [0.017, 0.052], [0.0, 0.057]], 16, (n, r) => pick(BLK_G, r).clone().lerp(pick(BLK_L, r), 0.4 * sstep(n.dot(KEY), 0.3, 1.0)), 0, { seg: 12, l: [0.022, 0.036], w: [0.012, 0.018], round: 0.6, grow: 1.03 });
      turned(eng, AT(0, AXIS + 0.066, -0.315), [[0.022, 0], [0.02, 0.02], [0.012, 0.034], [0.0, 0.04]], 8, black, 0, { seg: 10, l: [0.018, 0.028], w: [0.01, 0.014], round: 0.6, grow: 1.03 });
      yield;
      // the weatherboard, the footplate, the frames between the wheels, the buffer beam
      block(eng, [0, 0.2, -0.43], [0.19, 0.22, 0.05], black, 0, 1500, { l: [0.04, 0.07], w: [0.016, 0.024], up: true, jit: 0.5 });
      block(eng, [0, 0.099, -0.22], [0.2, 0.012, 0.47], black, 0, 420, { l: [0.05, 0.09], w: [0.012, 0.016], jit: 0.15 });
      yield;
      block(eng, [0, 0.066, -0.225], [0.14, 0.055, 0.44], (n, r) => pick(BLK, r).clone().multiplyScalar(0.8), 0, 520, { l: [0.05, 0.09], w: [0.016, 0.024], jit: 0.2 });
      block(eng, [0, 0.088, 0.004], [0.206, 0.036, 0.014], (n, r) => pick(C(['#3a2420', '#462a22', '#2c1e1e'], 0.25), r).clone(), 0, 2200, { l: [0.04, 0.07], w: [0.014, 0.02], jit: 0.2 });
      yield;
      for (const sx of [-1, 1]) {
        turned(eng, X90(sx * 0.068, 0.088, 0.008), [[0.0075, 0], [0.0075, 0.02], [0.017, 0.022], [0.017, 0.028], [0.0, 0.031]], 6, black, 0, { seg: 10, l: [0.012, 0.02], w: [0.008, 0.012], round: 0.8, grow: 1.05 });
        turned(eng, X90(sx * 0.089, 0.076, -0.135), [[0.0, 0], [0.022, 0.004], [0.022, 0.088], [0.0, 0.093]], 12, black, 0, { seg: 10, l: [0.03, 0.05], w: [0.012, 0.017], round: 0.3, grow: 1.04 });
      }
      // its lamp, low on the left of the beam: one warm touch
      { const p = V3(-0.052, 0.122, 0.014); solid(eng, shape.move(shape.ball(0.009, 0xffffff, 1), p.x, p.y, p.z), 0, col('#3a3226', 0.2)); stroke(eng, p.clone().add(V3(0, 0, 0.0095)), V3(0, 0, 1), V3(1, 0.2, 0).normalize(), 0.017, 0.014, col('#ecdcae', 0.06), 0, { cell: 2, tilt: 0.05, tip: 0.0005, glow: -0.8 }); }
    }
    // a wheel: its face turned to +x, a dark disc with its rim and spokes laid on in a few touches
    const wheel = r => {
      const w = part(), g = shape.cyl(r * 0.95, r * 0.95, 0.012, 16, 0xffffff); g.applyMatrix4(new THREE.Matrix4().makeRotationZ(Math.PI / 2));
      solid(w, g, 0, pick(BLK).clone().multiplyScalar(0.7));
      const nn = V3(1, 0, 0);
      for (let i = 0; i < 7; i++) { const a0 = (i / 7) * TAU + R() * 0.3, Ps = [], Ns = []; for (let k = 0; k < 6; k++) { const a = a0 + k * 0.19; Ps.push(V3(0.0065, Math.cos(a) * r * 0.9, Math.sin(a) * r * 0.9)); Ns.push(nn); } ribbon(w, Ps, Ns, r * 0.24, i % 3 === 0 ? pick(BLK_L) : pick(BLK), 0, { tilt: 0.1, tip: 0.001, lift: 0.0004 }); }
      for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 0.3; stroke(w, V3(0.0066, Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45), nn, V3(0, Math.cos(a), Math.sin(a)), r * 0.8, r * 0.16, pick(BLK_L).clone().multiplyScalar(0.8), 0, { tilt: 0.1, tip: 0.0006, lift: 0.0003 }); }
      stroke(w, V3(0.0072, 0, 0), nn, V3(0, 1, 0), r * 0.42, r * 0.4, pick(BLK), 0, { cell: 2, tilt: 0.05, tip: 0.0004 });
      return w;
    };
    const WHEELS = [[-0.075, 0.042], [-0.215, 0.064], [-0.345, 0.064]];      // where each axle is along the engine, and its wheel's radius
    yield;
    const wSmall = wheel(0.042), wBig = wheel(0.064);
    yield;
    // the tender behind it (half of which never leaves the wall; what would follow it stays in the picture)
    const tender = part();
    {
      const TG = lit(C(['#16241f', '#1b2c26', '#121c1b', '#1f3028'], 0.25), C(['#34504a', '#3c5a56'], 0.22), 0.35, 1.15);
      block(tender, [0, 0.066, -0.62], [0.15, 0.055, 0.25], (n, r) => pick(BLK, r).clone().multiplyScalar(0.8), 0, 420, { l: [0.05, 0.09], w: [0.016, 0.024], jit: 0.2 });
      block(tender, [0, 0.155, -0.62], [0.186, 0.118, 0.265], TG, 0, 900, { l: [0.05, 0.085], w: [0.018, 0.026], jit: 0.35 });
      yield;
      for (let i = 0; i < 14; i++) stroke(tender, V3((R() - 0.5) * 0.13, 0.218 + R() * 0.012, -0.62 + (R() - 0.5) * 0.2), V3((R() - 0.5) * 0.5, 1, (R() - 0.5) * 0.5).normalize(), V3(R() - 0.5, 0, R() - 0.5).normalize(), 0.035, 0.03, pick(BLK).clone().multiplyScalar(0.75 + 0.5 * R()), 0, { cell: 2, tilt: 0.4, tip: 0.004 });
      for (const z of [-0.55, -0.69]) for (const sx of [-1, 1]) { const g = shape.cyl(0.04, 0.04, 0.012, 12, 0xffffff); g.applyMatrix4(new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(sx * 0.078, 0.04, z)); solid(tender, g, 0, pick(BLK).clone().multiplyScalar(0.7)); stroke(tender, V3(sx * 0.0852, 0.04, z), V3(sx, 0, 0), V3(0, 0.3, 1).normalize(), 0.06, 0.05, pick(BLK), 0, { cell: 2, tilt: 0.05, tip: 0.0005 }); }
    }

    yield;
    // ---------------------------------------------------------- the people: small, dark, a few touches each; +z is the way one faces
    const COAT = [C(['#232e42', '#1c2636', '#2c3a52', '#1a2230'], 0.25), C(['#1f2a2c', '#263433', '#182122', '#2c3b3a'], 0.25), C(['#2a2632', '#332e3e', '#1f1c28', '#3a3446'], 0.25)], COAT_L = C(['#66799a', '#7586a8', '#5c7892', '#6a6e92'], 0.2);
    const FLESH = C(['#c8794f', '#d08a5a', '#b9683f'], 0.2), FLESH_S = C(['#7a4a38', '#8a5540'], 0.2), HAT = C(['#12161c', '#1a1f28', '#161c22'], 0.25);
    const person = f => {
      const b = part(), s = f.h, cs = pick(COAT), coat = lit(cs, COAT_L, 0.05, 0.95), t0 = 1.25 + 0.55 * R(), hem = f.long ? 0.05 : 0.078;
      // the coat: narrow at the shoulder slope, a little fuller below; strokes down it
      turned(b, AT(0, 0, 0), [[0.019 * s, hem * s], [0.022 * s, (hem + 0.02) * s], [0.021 * s, 0.112 * s], [0.024 * s, 0.138 * s], [0.017 * s, 0.15 * s], [0.008 * s, 0.156 * s]], 15, coat, t0, { seg: 8, l: [0.035 * s, 0.06 * s], w: [0.011, 0.016], round: 0.1, grow: 1.05, span: 0.2, tilt: 0.35, tip: 0.002 });
      // the arms, down his sides: two touches each
      for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) stroke(b, V3(sx * 0.026 * s, (0.118 - k * 0.012) * s, 0.002 * (k ? 1 : -1)), V3(sx * 0.9, 0, 0.3 * (k ? 1 : -1)).normalize(), V3(sx * 0.12, -1, 0).normalize(), 0.056 * s, 0.011, pick(cs).clone().multiplyScalar(0.9), t0 + 0.12, { tilt: 0.2, tip: 0.0015 });
      // the head: a dark ball; a warm touch for the face where the light is on it, a darker one beside it; the hat
      const hy = 0.169 * s; solid(b, shape.move(shape.ball(0.0105 * s, 0xffffff, 1), 0, hy, 0), t0 + 0.2, pick(HAT));
      stroke(b, V3(-0.003 * s, hy - 0.001, 0.0102 * s), V3(-0.3, 0, 1).normalize(), V3(0, 1, 0), 0.016 * s, 0.013 * s, pick(FLESH), t0 + 0.3, { cell: 2, tilt: 0.05, tip: 0.0004 });
      stroke(b, V3(0.0075 * s, hy - 0.001, 0.0068 * s), V3(0.8, 0, 0.6).normalize(), V3(0, 1, 0), 0.014 * s, 0.01 * s, pick(FLESH_S), t0 + 0.32, { cell: 2, tilt: 0.05, tip: 0.0004 });
      const hc = pick(HAT);
      stroke(b, V3(0, hy + 0.0105 * s, 0.001), V3(0, 1, 0.15).normalize(), V3(1, 0, 0), 0.03 * s, 0.022 * s, hc, t0 + 0.36, { cell: 2, tilt: 0.05, tip: 0.0006 });
      stroke(b, V3(0, hy + 0.004 * s, -0.0095 * s), V3(0, 0.2, -1).normalize(), V3(1, 0, 0), 0.024 * s, 0.018 * s, hc, t0 + 0.36, { cell: 2, tilt: 0.05, tip: 0.0006 });
      return { body: b, t0, s, long: !!f.long };
    };
    // a leg: it hangs from its hip (the part's own 0), two dark touches and a thin body under them
    const leg = part();
    { const TR = C(['#161c26', '#1c2430', '#12181f'], 0.25); turned(leg, AT(0, -0.084, 0), [[0.0075, 0], [0.0065, 0.03], [0.0085, 0.084]], 5, (n, r) => pick(TR, r).clone(), 1.2, { seg: 6, l: [0.05, 0.075], w: [0.01, 0.013], round: 0, grow: 1.08, span: 0.3, tilt: 0.25, tip: 0.001 }); }

    // ---------------------------------------------------------- the rig: everything solid, one draw call
    const people = []; for (const f of FIG) { people.push(person(f)); if (people.length % 2 === 0) yield; }
    const geos = { st, lampP, tresP, eng, wSmall, wBig, tender, leg, ...Object.fromEntries(people.map((p, i) => ['p' + i, p.body])) };
    let total = 0; for (const p of Object.values(geos)) total += p.n;
    const ru = this.ru = { uT: { value: 0 }, uDay: { value: 0 }, uLamp: { value: 0 }, uO: { value: V3(O.x, L.y, O.z) }, uN: { value: N.clone() } };
    const rm = new THREE.MeshLambertMaterial({ vertexColors: true, color: 0xa8a8a8, map: brushPrint(), alphaTest: 0.4, emissive: 0xffffff, emissiveIntensity: 0.42, side: THREE.DoubleSide });
    rm.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, ru);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aLay; varying vec3 vLay; varying float vOutW, vTop; uniform vec3 uO, uN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vLay = aLay;')
        // (how far out of the wall this is: what is still more than half a metre in it is not drawn, so the train's tail never shows in the lobby behind;
        // and, for the glass, whether it is seen from above, outside, where no day comes through it)
        .replace('#include <project_vertex>', '#include <project_vertex>\n  vOutW = dot(transpose(mat3(viewMatrix)) * (mvPosition.xyz - viewMatrix[3].xyz) - uO, uN);\n  vTop = aLay.z > 0.0 ? smoothstep(-0.02, 0.12, dot(normalize(transformedNormal), normalize(-mvPosition.xyz))) : 0.0;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT, uDay, uLamp; varying vec3 vLay; varying float vOutW, vTop;')
        .replace('#include <map_fragment>', `#include <map_fragment>
  {
    if (vOutW < -0.5) discard;
    float lk = (uT - vLay.x) / (vLay.y > 0.5 ? ${BODY_D.toFixed(2)} : ${LAY_D.toFixed(2)});
    if (lk <= 0.0) discard;
    if (lk < 1.0) {
      if (vLay.y > 0.5) { vec2 bq = mod(floor(gl_FragCoord.xy), 4.0); float bt = (mod(bq.x + bq.y * 2.0, 4.0) * 4.0 + mod(bq.x * 3.0 + bq.y, 4.0) + 0.5) / 16.0; if (lk < bt) discard; }
      else { float ls = (fract(vMapUv.x * 2.0) - 0.05) / 0.9; if (ls > lk * 1.2 - 0.2 * sampledDiffuseColor.r) discard; }
    }
    // (from above, the glass is the dull grey-slate of a roof under the gallery's ceiling)
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.42, 0.46, 0.5), vTop);
  }`)
        // (the paint glows a little in its own colour, bristle by bristle; glass glows with the day, the lamp with its flame)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  totalEmissiveRadiance *= vColor.rgb * (0.72 + 0.4 * uDay);
#ifdef USE_MAP
  totalEmissiveRadiance *= sampledDiffuseColor.rgb;
#endif
  totalEmissiveRadiance *= (1.0 + max(vLay.z, 0.0) * (0.05 + 0.5 * uDay) * (1.0 - vTop) + max(-vLay.z, 0.0) * 2.6 * uLamp) * (1.0 - 0.55 * vTop);`);
    };
    rm.customProgramCacheKey = () => 'saint-lazare-rig';
    const NI = 5 + 6 + FIG.length * 3, rig = this.rig = L.rig(NI, total + 64, rm);
    const ids = {}; for (const [name, p] of Object.entries(geos)) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(p.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(p.col, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(p.uv, 2)); g.setAttribute('aLay', new THREE.Float32BufferAttribute(p.lay, 3));
      ids[name] = rig.geo(g); p.pos = p.nor = p.col = p.uv = p.lay = null;
      yield;
    }
    const I = this.I = { st: rig.add(ids.st), lamp: rig.add(ids.lampP), trestle: rig.add(ids.tresP), eng: rig.add(ids.eng), tender: rig.add(ids.tender), wheels: [], people: [] };
    for (const [z, r] of WHEELS) for (const sx of [-1, 1]) I.wheels.push({ i: rig.add(r < 0.05 ? ids.wSmall : ids.wBig), z, r, sx });
    people.forEach((p, i) => I.people.push({ i: rig.add(ids['p' + i]), l: rig.add(ids.leg), r: rig.add(ids.leg), f: FIG[i], s: p.s, long: p.long, ph: R() * TAU, u: FIG[i].at[0], z: FIG[i].at[1], yaw: FIG[i].yaw }));
    rig.mat(I.st, B); this.put(I.lamp, LAMP[0], 0, LAMP[1], 0, 0, 0, LS); this.put(I.trestle, TRACK, 0, TRESTLE, 0, 0, 0, LS);

    // ---------------------------------------------------------- the steam: soft cards that face the eye, one draw call
    // Every puff has its own slot: when it is first given off (t0), and, once the engine is standing, again every `per`
    // seconds from t1; how long it lasts. sort: 'seep' out along the rails from the foot of the wall, before the engine;
    // 'chuff' left behind in the air as it comes in (and, standing, its idle breath); 'sigh' the long breath it lets go
    // when it stops, which goes up and fills the roof (and what keeps the roof full after); 'cock' low from the cylinders
    // (the cloud the left-hand one lets go across the platform is the one that can get out: src/escape/steam.js).
    yield;
    const low = this.low, S = this.S = [];
    for (let j = 0; j < (low ? 3 : 6); j++) S.push({ sort: 'seep', t0: 1.4 + j * (low ? 0.4 : 0.22), life: 3.3, k: j, n: low ? 3 : 6 });
    if (!low) for (let j = 0; j < 3; j++) S.push({ sort: 'cock', run: true, t0: T_IN + 0.55 + j * 0.5, life: 2.6, sx: j % 2 ? 1 : -1 });      // (and low from the cylinders as it comes in)
    CHUFFS.forEach((t, j) => { if (!low || j % 2 === 0) S.push({ sort: 'chuff', t0: t, t1: 6.5 + j * 0.52, per: 7 * 0.52, life: 3.6, k: j }); });
    { const n = low ? 9 : 11; for (let j = 0; j < n; j++) S.push({ sort: 'sigh', t0: T_SIGH + j * (low ? 0.14 : 0.12), t1: 9.6 + j * (low ? 0.6 : 0.36), per: n * (low ? 0.6 : 0.36), life: 5.8, k: j, n }); }      // (eleven: no more on a computer than the roof needs; nine on a phone)
    [-1, 1, -1, -1, 1, -1].forEach((sx, j) => { if (!low || j < 4) S.push({ sort: 'cock', t0: T_SIGH - 0.05 + j * 0.11, t1: 9 + j * 1.1, per: 6.6, life: 3.9, sx }); });
    S.forEach((s, i) => { s.i = i; });
    // (the marks, the cards and how a puff is heaped up of them are in steamcards.js, which the steam that gets out
    // shares: src/escape/steam.js)
    steamMarks(); yield;      // (its marks, painted once for every show that has steam, in a step of their own)
    const St = this.steam = steamCards(S.length * NK + 1, steamColours(col));
    yield;
    St.mesh.renderOrder = 6; St.mesh.matrixAutoUpdate = false; St.mesh.matrix.copy(B);
    L.add(St.mesh);
    // how much day there is at a place (more the nearer the glass), how much of it in a bar of the roof's light, and the lamp
    St.light = (x, y, z, o) => {
      o.kd = this.day * inShed(x, z) * (0.3 + 0.7 * clamp01(y / RIDGE)); o.kl = o.kd * (0.06 + 0.94 * bars(x, y));
      o.lm = this.lampK * Math.exp(-((x - LAMP[0]) * (x - LAMP[0]) + (z - LAMP[1]) * (z - LAMP[1]) + (y - LAMP_Y) * (y - LAMP_Y)) / 0.07) * 0.8;
    };
    this.pf = { x: 0, y: 0, z: 0, r: 0, a: 0, press: 0 };

    this.hiss = L.voice().loop({ lp: 6200, hp: 1500 }); this.rumble = L.voice().loop({ lp: 150 });
  },

  // ---------------------------------------------------------------- one puff of steam at age a, given off at show-time b: where, how big, how much of it (into o)
  puff(s, a, b, gen, calm, o) {
    const i = s.i, h1 = hh(i, gen, 1), h2 = hh(i, gen, 2), h3 = hh(i, gen, 3), h4 = hh(i, gen, 4), q = a / s.life, slow = calm ? 0.6 : 1;
    let x, y, z, r, al = sstep(a, 0, 0.25) * (1 - sstep(q, 0.55, 1));
    o.press = 0;
    if (s.sort === 'seep') {
      r = 0.045 + (0.1 + 0.035 * h2) * (1 - Math.exp(-a / 0.8));
      x = TRACK + lerp(-0.36, 0.36, ((s.k * 2) % s.n + h1) / s.n); z = 0.06 + (0.18 + 0.36 * h3) * (1 - Math.exp(-a * slow / 0.9)); y = 0.02 + 0.5 * r + 0.035 * a;
      al *= 0.85;
    } else if (s.sort === 'cock') {
      // (to the left it rolls out across the empty platform, past the lamp; to the right, where the people are, it is a wisp at the cylinder)
      const sx = s.sx, reach = (sx < 0 ? 0.3 + 0.12 * h1 : 0.04 + 0.03 * h1) * (s.run ? 0.45 : 1), z0 = noseAt(b) - NOSE - 0.1 * ES;
      r = 0.035 + (sx < 0 ? 0.115 + 0.04 * h2 : 0.04 + 0.015 * h2) * (1 - Math.exp(-a / 0.8));
      x = TRACK + sx * (0.1 * ES + reach * (1 - Math.exp(-a * slow / 0.6))); z = z0 + 0.06 + (h3 - 0.35) * (sx < 0 ? 0.3 : 0.12) * (1 - Math.exp(-a / 0.9));
      y = 0.04 + 0.6 * r + (sx < 0 ? 0.14 : 0.02) * sstep(a, 0.7, s.life);
      al *= gen ? 0.5 : s.run ? 0.75 : sx < 0 ? 0.95 : 0.5;
    } else {
      // from the chimney: up, to the glass, and along under it
      const sigh = s.sort === 'sigh', first = gen === 0, z0 = noseAt(b) - CHIM, v0 = speedAt(b), tau = sigh && first ? 0.4 : 0.75;
      r = 0.04 + ((sigh ? 0.135 : 0.11) + 0.05 * h2) * (1 - Math.exp(-a / (sigh ? 0.9 : 1.1))) * (first || sigh ? 1 : 0.85);
      const spread = 1 - Math.exp(-a * slow / (sigh ? 1.4 : 2.2));
      // (the long breath goes to every part of the roof: each puff of it has its own place across, and its own along;
      // and none of it past the eaves or the wall-end gable: it cannot get out)
      const across = sigh ? lerp(-0.66, 0.66, ((s.k * 5) % s.n + h1) / s.n) - TRACK : (h1 - 0.6) * 0.6, edge = SW - 0.1 - 1.3 * r;
      x = Math.max(-edge, Math.min(edge, TRACK + across * spread));
      // (most of it lies against the glass; some hangs lower, in the middle of the shed)
      const hang = sigh ? (s.k % 3 === 2 ? 0.18 + 0.1 * h4 : 0.02) : 0.05 * h4, ceil = roofY(x) - 0.02 - 0.55 * r - hang * (1 - Math.abs(x) / SW), up = 1 - Math.exp(-a * slow / tau);
      y = Math.min(ceil, CHIM_Y + 0.02 + (Math.max(ceil, CHIM_Y) + 0.07 - CHIM_Y) * up);
      o.press = hang < 0.1 ? sstep(y, ceil - 0.07, ceil) * (1 - sstep(Math.abs(x), SW * 0.45, SW * 0.8)) : 0;
      const along = sigh ? lerp(SZ0 + 0.2, SZ1 - 0.16, ((s.k * 8 + 3) % s.n + h3) / s.n) - z0 : (h3 - 0.5) * 0.22;
      z = z0 + v0 * 0.06 * (1 - Math.exp(-a / 0.4)) + along * (sigh ? 1 - Math.exp(-Math.max(0, a - 0.25) * slow / 1.3) : spread);
      z = Math.max(SZ0 + 0.06 + 1.1 * r, z);
      if (!first) al *= sigh ? 0.92 : 0.7;
    }
    // (never out from under the roof: it thins before the open end)
    al *= 1 - sstep(z, SZ1 - 0.1, SZ1 + 0.1);
    o.x = x; o.y = y; o.z = z; o.r = r; o.a = al;
    return o;
  },

  // ---------------------------------------------------------------- the toy is eased round what stands there
  ease1(v, dt, x, z, r) {
    const p = this.V.p.set(x, 0, z).applyMatrix4(this.B), dx = v.pos.x - p.x, dz = v.pos.z - p.z, d = Math.hypot(dx, dz), reach = r + (v.radius || 0.19);
    if (d >= reach || d < 1e-4) return;
    const nx = dx / d, nz = dz / d, k = Math.min(1, dt * 10), into = v.vel.x * nx + v.vel.z * nz;
    v.pos.x += nx * (reach - d) * k; v.pos.z += nz * (reach - d) * k;
    if (into < 0) { v.vel.x -= nx * into * k; v.vel.z -= nz * into * k; }
  },
  soften(L, dt, nose) {
    const G = L.k.G, v = G.vehicle;
    if (L.quiet || dt <= 0 || G.state !== 'play' || !v || !v.group.visible || Math.abs(v.pos.y - L.y) > 0.45) return;
    for (let z = nose - 0.16; z > 0.05; z -= 0.28) this.ease1(v, dt, TRACK, z, 0.19);
    this.ease1(v, dt, TRACK, TRESTLE, 0.15); this.ease1(v, dt, TRACK - 0.2, TRESTLE, 0.08); this.ease1(v, dt, TRACK + 0.2, TRESTLE, 0.08); this.ease1(v, dt, LAMP[0], LAMP[1], 0.05);
    for (const p of this.I.people) this.ease1(v, dt, p.u, p.z, 0.07);
  },
  // one part of the rig, stood in the place: where, turned, how big
  put(i, x, y, z, yaw = 0, pitch = 0, roll = 0, sc = 1) { const V = this.V; V.e.set(pitch, yaw, roll, 'YXZ'); V.q.setFromEuler(V.e); V.l.compose(V.p.set(x, y, z), V.q, V.one.setScalar(sc)); this.rig.mat(i, V.m.multiplyMatrices(this.B, V.l)); },

  hide() { if (this.done !== true) return; this.rig.mesh.visible = false; this.steam.mesh.visible = false; this.floor.material.visible = false; if (this.hiss) { this.hiss.set(0); this.rumble.set(0); } },
  clear() { this.tPrev = -1; this.told = false; this.tBack = 0; this.roll = 0; this.away = false; this.toyK = 0; },
  start(L, resumed) {
    if (this.done === false && L.quiet) this.finish();
    if (!this.live(L) || (resumed && !this.begun)) { this.wait = true; L.group.visible = false; return; }      // (not built yet: held)
    this.wait = false; this.begun = true;
    if (!resumed) this.clear();
  },
  back(L) { this.tBack = L.t; },
  end() { this.wait = false; this.hide(); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hide(); this.clear(); },

  // ---------------------------------------------------------------- the sounds, by the show's own clock (between c0 and c1)
  sound(L, c0, c1, calm) {
    if (L.quiet) return; const v = L.voice(); if (!v.ctx) return;
    // the whistle, far off behind the wall: two reeds a third apart, breathy
    if (c0 < T_WHISTLE && c1 >= T_WHISTLE) { const vol = calm ? 0.011 : 0.022, at = calm ? 0.45 : 0.07; v.note(932, 0.85, { vol, type: 'triangle', attack: at }); v.note(1175, 0.85, { vol: vol * 0.7, type: 'sine', attack: at }); noise(v, 0, { d: 0.8, vol: vol * 0.5, bp: 2400, q: 2, attack: at }); }
    for (let j = 0; j < CHUFFS.length; j++) if (c0 < CHUFFS[j] && c1 >= CHUFFS[j] && (!calm || j % 2 === 0)) noise(v, 0, { d: 0.2 + 0.03 * j, vol: (calm ? 0.012 : 0.024) + 0.002 * j, lp: 1500, hp: 240, attack: calm ? 0.06 : 0.012 });
    if (c0 < T_STOP && c1 >= T_STOP && !calm) { noise(v, 0, { d: 0.22, vol: 0.03, lp: 190, attack: 0.01 }); v.note(120, 0.25, { vol: 0.02, type: 'sine', to: 70 }); }
  },

  update(L, dt) {
    if (this.held(L)) return;
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', linger = ph === 'linger', back = ph === 'return';
    if (!showing && !linger && !back) { this.hide(); return; }
    const calm = L.calm, G = L.k.G, V = this.V, B = this.B, rig = this.rig, I = this.I, t = L.t, Rr = back ? L.ret : 0;
    const out = this.away; this.away = false;                 // (the cylinder's cloud is loose in the building tonight: src/escape/steam.js says so after every frame)
    const tt = t + (back ? L.r : 0);                          // (the steam's own clock runs on while it all goes back)
    this.roll += dt * (calm ? 0.5 : 1);
    this.rig.mesh.visible = true; this.floor.material.visible = true;

    // ---- the clocks: what is painted, how much day is in the roof, where the engine is
    const un = back ? 1 - ease.smooth(ramp(Rr, 0.3, 1)) : 1, lay = Math.min(t, T_BUILT + 0.4) * un;
    this.ru.uT.value = lay;
    const dayUp = calm ? 3.0 : 1.5;
    const day = (0.1 * ease.smooth(ramp(t, 1.1, 2.2)) + 0.9 * ease.smooth(ramp(t, T_SIGH + 0.35, T_SIGH + 0.35 + dayUp))) * (back ? 1 - ease.smooth(ramp(Rr, 0, 0.6)) : 1);
    const lamp = ease.smooth(ramp(lay, 1.15, 1.6));
    this.ru.uDay.value = day; this.ru.uLamp.value = lamp;
    let nose = noseAt(t);
    if (!calm && t > T_STOP) { const a = t - T_STOP; nose += 0.006 * Math.exp(-a * 5) * Math.sin(a * 15); }
    if (back) nose = lerp(nose, Z_IN - 0.06, ease.in(ramp(Rr, 0.05, 0.72)) * 0.999 + 0.001 * Rr);
    const ez = nose - NOSE, trav = nose - Z_IN;
    const fu = this.fu; fu.uGrow.value = ease.out(ramp(t, 0, 1.2)) * (back ? 1 - ease.smooth(ramp(Rr, 0.45, 1)) : 1); fu.uDay.value = day; fu.uLamp.value = lamp;
    fu.uRail.value = lerp(0, TRESTLE + 0.1, ease.smooth(ramp(lay, 0.3, 1.3))); fu.uEng.value.set(Math.max(0, ez - 1.4 * ES), Math.max(0, nose - 0.03));

    // ---- the train
    this.put(I.eng, TRACK, 0, ez, 0, 0, 0, ES); this.put(I.tender, TRACK, 0, ez, 0, 0, 0, ES);
    for (const w of I.wheels) this.put(w.i, TRACK + w.sx * 0.078 * ES, w.r * ES, ez + w.z * ES, w.sx < 0 ? Math.PI : 0, (w.sx < 0 ? -1 : 1) * trav / (w.r * ES), 0, ES);

    // ---- the people
    for (const p of I.people) {
      const f = p.f; let u = f.at[0], z = f.at[1], moving = 0, dist = 0, yaw = f.yaw;
      // (they turn to the whistle; the ones who walk, walk once the engine is standing)
      const tu = ease.smooth(ramp(t, T_WHISTLE + 0.35 + 0.25 * Math.sin(p.ph), T_WHISTLE + 1.15 + 0.25 * Math.sin(p.ph)));
      const toEng = Math.atan2(TRACK - u, Math.max(0.1, Math.min(nose, z + 0.5)) - z);
      yaw += Math.atan2(Math.sin(toEng - yaw), Math.cos(toEng - yaw)) * tu * 0.85;
      if (f.to) {
        const d = Math.hypot(f.to[0] - u, f.to[1] - z), q = ramp(t, f.go[0], f.go[1]), s = ease.inOut(q);
        u = lerp(f.at[0], f.to[0], s); z = lerp(f.at[1], f.to[1], s); dist = d * s; moving = Math.sin(Math.PI * q);
        const way = Math.atan2(f.to[0] - f.at[0], f.to[1] - f.at[1]), end = Math.atan2(TRACK - f.to[0], (f.to[1] > 0.8 ? nose - 0.1 : 0.12) - f.to[1]);
        yaw += Math.atan2(Math.sin(way - yaw), Math.cos(way - yaw)) * sstep(q, 0, 0.12) * (1 - sstep(q, 0.86, 1));
        yaw += Math.atan2(Math.sin(end - yaw), Math.cos(end - yaw)) * sstep(q, 0.88, 1);
      }
      const k = calm ? 0.5 : 1, sway = Math.sin(tt * 0.8 * k + p.ph), nod = Math.sin(tt * 0.53 * k + p.ph * 2.1);
      yaw += 0.16 * nod * (1 - moving);
      const step = dist / (0.052 * p.s * FS) * Math.PI, sw = Math.sin(step) * 0.55 * moving, bob = Math.abs(Math.cos(step)) * 0.004 * moving;
      const hip = 0.084 * p.s * FS, lean = 0.05 * moving + 0.025 * nod * (1 - moving), roll = 0.03 * sway * (1 - moving);
      p.u = u + 0.003 * sway * (1 - moving); p.z = z; p.yaw = yaw;
      this.put(p.i, p.u, bob, p.z, yaw, lean, roll, FS);
      const sx = Math.cos(yaw) * 0.011 * p.s * FS, sz = -Math.sin(yaw) * 0.011 * p.s * FS;
      this.put(p.l, p.u - sx, hip + bob, p.z - sz, yaw, sw, 0, p.s * FS); this.put(p.r, p.u + sx, hip + bob, p.z + sz, yaw, -sw, 0, p.s * FS);
    }

    // ---- the steam
    const cam = G.camera, St = this.steam, ce = V.c.copy(cam.position).applyMatrix4(this.Bi), rx = V.d.set(1, 0, 0).transformDirection(cam.matrixWorld).transformDirection(this.Bi);
    const toy = G.vehicle, near = toy && toy.group.visible && Math.abs(toy.pos.y - L.y) < 0.6, tp = near ? V.p.copy(toy.pos).applyMatrix4(this.Bi) : null, tpx = tp ? tp.x : 0, tpz = tp ? tp.z : 0;
    const thin = back ? 1 - ease.smooth(ramp(Rr, 0, 0.62)) : 1, pf = this.pf;
    this.day = day; this.lampK = lamp;
    St.begin(ce.x, ce.y, ce.z, rx.x, rx.z, this.roll);
    let hissV = 0;
    for (const s of this.S) {
      if (out && s.sort === 'cock' && s.sx < 0 && !s.run) continue;
      // which of its puffs is in the air now (none given off after the look has ended)
      let b = s.t0, gen = 0;
      if (s.per && tt >= s.t1) { gen = 1 + Math.floor((tt - s.t1) / s.per); b = s.t1 + (gen - 1) * s.per; }
      if (b > t) { if (gen > 1) { gen--; b -= s.per; } else { gen = 0; b = s.t0; } }
      const a = tt - b; if (a < 0 || a >= s.life || b > t) continue;
      this.puff(s, a, b, gen, calm, pf);
      const al = pf.a * thin; if (al < 0.01) continue;
      let cx = pf.x, cy = pf.y, cz = pf.z; const press = pf.press || 0, seep = s.sort === 'seep', lowS = seep || s.sort === 'cock' ? 1 : 0;
      // the toy parts it
      if (tp && cy < 0.55) { const dx = cx - tpx, dz = cz - tpz, d = Math.hypot(dx, dz); if (d < 0.45 && d > 1e-3) { const k = (0.45 - d) * 0.7; cx += dx / d * k; cz += dz / d * k; cy += k * 0.25; } }
      // (pressed against the glass it spreads; the low steam is drawn out long and flat)
      St.puff(s.i, gen, cx, cy, cz, pf.r, al, 1 + 0.4 * press + (seep ? 0.6 : 0.35) * lowS, 1 - 0.26 * press - (seep ? 0.35 : 0.2) * lowS, a, 0.02, lowS ? 0.85 : 1);
      if (s.sort === 'sigh' || s.sort === 'cock') hissV = Math.max(hissV, (1 - sstep(a, 0.1, 1.6)) * (gen ? 0.22 : s.run ? 0.3 : 1));
    }
    // the lamp's halo
    if (lamp > 0.01) { const lc = St.C.lamp, k = 0.5 + 0.2 * day; St.card(LAMP[0], LAMP_Y, LAMP[1], 0.4, 0.4, 6, 0.34 * lamp * un, 0, lc.r * k, lc.g * k, lc.b * k); }
    St.end();

    // ---- sound, the toy, the words
    if (showing) { this.sound(L, this.tPrev, t, calm); this.tPrev = t; }
    const quiet = L.quiet ? 0 : 1, sp = speedAt(t) * (back ? 0 : 1);
    this.hiss.set(quiet * thin * (calm ? 0.45 : 1) * (0.0035 * ease.smooth(ramp(t, T_STOP, T_STOP + 1)) + 0.03 * hissV * (calm ? ease.smooth(ramp(t, T_SIGH, T_SIGH + 1.2)) : 1) + 0.006 * sstep(sp, 0, 0.3)), 0.25);
    this.rumble.set(quiet * (calm ? 0.5 : 1) * 0.05 * sstep(sp, 0, 0.5) + quiet * 0.02 * (back ? Math.sin(Math.PI * ramp(Rr, 0.05, 0.72)) : 0), 0.2);
    L.voice().level = calm ? 0.8 : 1; L.voice().place();
    if (!back) this.soften(L, dt, nose);
    if (showing && !this.told && !L.quiet && t > T_STOP + 0.5) { this.told = true; L.k.say('The Normandy train is in.', 4); }
  },
});
