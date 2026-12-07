// John Singleton Copley, Mrs. Daniel Hubbard (Mary Greene) (c. 1764), Research Center Franke Reading Room. The word: bow.
//
// Mary Greene Hubbard, of Boston's merchant class, sits three-quarter length in a gown of shot silk that turns from olive
// to gold as it folds, leaning on a carved stone ledge with a drawn sheet under her hand, a heavy green curtain looped up
// behind her on the left and a dark storm on the right with one break of light in it. The museum: her pose, gown and
// background "were precisely copied from a British engraving of a noblewoman, yet Copley distinguished the work as his
// own by capturing the figure's individual features as well as the surfaces and colors of the luxurious fabrics". What
// is his own, then, is her face and the stuffs: the silk, the lace, and the ribbons, pearl in the light and nearly black
// where they turn away, tied in bows at her breast and at both sleeves; and at her waist, under the lace of her cuff,
// two loose ends of ribbon hanging down over her skirt, cut and a little frayed, one pale and one in shadow. They are the
// one thing in the picture that is loose and could move. The word is what a ribbon is for, and what she is wearing.
//
// Look at it and a draught comes out of his weather: the dark of the storm behind her gathers softly on the wall below
// the frame and on the boards, and under the frame, below the ends hanging at her waist, an end of satin ribbon slides out
// flat and is caught. The air takes it out over the floor, the rest of it following, out and round in a wide turn, leaning
// into its turns, his light catching its face, a ripple running down it to the free end. Coming round low it turns up
// and lays itself into a bow in the air, the end that leads tracing it: the left tail, the knot, the left loop, across
// behind, the right loop, over the knot and down; the other end swings up from below into the left tail. It hangs a
// breath, a little slack, the loops drooping; then it is pulled tight: the loops lift and fill, the knot pinches, the
// tails jump, a whisper of silk drawn through and a soft chord, and his light comes up on it for a moment. Then it only
// hangs there on the air, a bow of his ribbon against his dark, turning a little to and fro, its tails stirring: the same
// bow as the ones on her, and the eye goes up to them. When you stop looking it is pulled undone the way it came, the
// last-laid end leading, and slides home under the frame, and the dark lifts. The one line, as it is pulled tight: "The
// ribbon ties a bow."
//
// Who is in it: a real woman, a clothed adult, in the portrait she sat for, and nobody else (the small figure carved in
// the ledge is an ornament of the stone). She stays in her picture: what Copley made his own was her face, and a made
// figure of her on the floor would only be a worse likeness of it; the show is a thing of hers beside her, as the brief
// asks, and it ends low and to the left of her, clear of her picture from the game's low eyes.
// Nothing is made of her face, and the ribbon is never shaped like anything but a ribbon (its loops are kept low and its tails uneven, so the bow never reads as a figure). No
// music: the sounds are the draught, the satin in the air, each loop laid, the pull, one soft chord of G, D and B.
//
// How it is made: two draw calls. The ribbon is one strip four points across and two hundred and ten along (a hundred and
// fifty on a small phone), laid every frame on the processor from its way (worked out once, a slice at a time: a curve
// out of the wall, round, and into the bow's own line) and painted in src/life/copley.js as he painted her ribbons: his
// warm pearl, a grey half tone and a deep warm dark laid in planes with crisp but soft edges, creases across the satin
// where it bends, a sheen across the weave, the far half of each loop in the near one's shade, long touches along it,
// and the cut ends frayed as his are; his light is in the paint, from the upper left as you see it, and it takes nothing
// from the room's lamps (no light is added or taken away). Its colours are measured through the game's grade
// (src/finish.js) to come out as his. The other call is his weather on the wall's foot, the skirting and the boards,
// with the ribbon's own shade in it; the wall labels keep their light. Everything stands below the frame and, near the
// wall, below the canvas as any camera sees it (it slides out under the rail and drops away), and the bow hangs 0.6 m
// out and off to the left of the picture, its knot at about 0.42 m, at the toy's eye, so that from the game's Low and
// Inside eyes it is never on the canvas: from the look camera and the checks' others the guard has nothing to
// cut. Nothing is solid. Richard Bill across the room (Smibert's ship on her calm, 49702) is twenty metres away on the
// opposite wall and never meets it. With "Reduce motion and flashing" on (read as it runs, eased): the flutter, the swing
// and the to and fro are half as much, the pull has no spring past, its light comes up half as much and more slowly, the
// dark gathers more slowly, and every sound is softer.
//
// What gets out: the bow itself, on a draught about the rooms (src/escape/ribbon.js); while it is out, the look brings
// only his weather under the picture, and no line.
//
// What it does not do: nothing is taken from her or undone on her (the ribbon comes from under the frame, not from her
// dress), and her face, the putto in the stone and the drawn sheet under her hand are left as he painted them, because
// her likeness is the part of this picture that was his own and it is not ours to remake.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp } from '../paintlife.js';
import { LOWMEM } from '../budget.js';
import { score, noise } from './stagecraft.js';
import { ribbon, bowRows, bow, bowShade, along, HW } from './copley.js';

const PI = Math.PI, TAU = PI * 2;
const sm = (x, a, b) => ease.smooth(ramp(x, a, b));
const NS = LOWMEM ? 150 : 210;                                       // points along the ribbon
const BOWC = new THREE.Vector3(-0.76, 0.42, 0.6), BOWYAW = -0.05, BOWS = 1.2;      // where the bow hangs (along the wall, up, out: low, and off to the left of the picture, so that from no low camera is it on the canvas), its turn, and its size
const WAY = [      // its way: from in the wall under the frame (below the ribbon's end at her waist), out flat under the rail, down and round to the right, a wide turn out in front, back round on the left, low, and up into the bow's left tail
  [0.06, 0.86, -0.3], [0.06, 0.86, -0.04], [0.07, 0.83, 0.12], [0.16, 0.71, 0.32], [0.36, 0.6, 0.55], [0.5, 0.57, 0.85],
  [0.32, 0.61, 1.04], [-0.15, 0.6, 1.08], [-0.62, 0.52, 1.0], [-1.08, 0.4, 0.92], [-1.12, 0.2, 0.72], [-0.96, 0.1, 0.64],
];
const T = {      // the show, in seconds of show (the kit's Wake is the first two)
  out: 0.55, formed: 6.6, sag: [6.6, 6.95], pull: [7.0, 7.42], hang: [7.2, 8.6], say: 7.7 };

lifeFor(59787, {
  title: /^Mrs\. Daniel Hubbard/,
  word: 'bow',
  stage: { out: 1.4, half: 0.9, cam: { dist: 2.4, side: -0.85, height: 0.8, fov: 62, lookU: -0.25, lookOut: 0.5, lookH: 0.95 } },
  wake: 2, ret: 3.2,

  build(L) {
    this.done = false; this.ready = false; this.mesh = null;
    const job = L.slices(this.make(L), () => this.finished(L));
    this.finish = () => job.finish();
  },
  finished(L) {
    this.done = true; this.ready = true;
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && G.camera && L.group) {
      const was = L.group.visible; L.group.visible = true; this.mesh.visible = this.storm.visible = true;
      const p = G.warm ? G.warm(L.group) : r.compileAsync ? r.compileAsync(L.group, G.camera, G.scene) : null;
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2500); }
      L.group.visible = was;
    }
    this.hideAll();
  },
  live() { return this.done === true && this.ready !== false; },

  *make(L) {
    const P = L.pal, col = h => P.near(h, 0.05);
    const B = this.B = new THREE.Matrix4().makeBasis(new THREE.Vector3(L.tx, 0, L.tz), new THREE.Vector3(0, 1, 0), new THREE.Vector3(L.nx, 0, L.nz)).setPosition(L.floor(0, 0));
    const M0 = this.M0 = new THREE.Matrix4().compose(BOWC, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), BOWYAW), new THREE.Vector3(BOWS, BOWS, BOWS)), M0i = new THREE.Matrix4().copy(M0).invert();      // the bow where it hangs, as first laid: its own metres into the stage's (along, up, out)
    const rows0 = bowRows(0), v = new THREE.Vector3(), w = new THREE.Vector3();
    const bowStage = rows0.map(r => { v.set(r[0], r[1], r[2]).applyMatrix4(M0); w.set(r[3], r[4], r[5]).transformDirection(M0); return [v.x, v.y, v.z, w.x, w.y, w.z, r[6]]; });
    const rows = [...WAY.map(p => [p[0], p[1], p[2], 1, 0, 0, 1]), ...bowStage], J = WAY.length;      // (J: the row where the bow begins, its left tail's tip)
    yield;
    const n0 = 1600, wy = along(rows, n0, 48);      // the whole way, evenly by length
    yield;
    const len = wy.len, ds = len / (n0 - 1), n = n0;
    let jS = 0; while (jS < n && wy.F[jS] < J) jS++;
    const sJ = jS * ds, sWall = (() => { let i = 0; while (i < n && wy.F[i] < 1) i++; return i * ds; })();
    const TP = new Float32Array(n * 3), TW = new Float32Array(n * 3), TG = new Float32Array(n), TD = new Float32Array(n * 3), TA = new Float32Array(n * 2).fill(1);
    const t = new THREE.Vector3(), wp = new THREE.Vector3(1, 0, 0), q = new THREE.Quaternion();
    const tan = (i, o) => { const a = Math.max(0, i - 1) * 3, b = Math.min(n - 1, i + 1) * 3; return o.set(wy.P[b] - wy.P[a], wy.P[b + 1] - wy.P[a + 1], wy.P[b + 2] - wy.P[a + 2]).normalize(); };
    const rmf = new Float32Array(jS * 3 + 3), t2 = new THREE.Vector3(), t0 = new THREE.Vector3(), kv = new THREE.Vector3(), bn = new THREE.Vector3(), bp = new THREE.Vector3(0, 1, 0), K = 24;      // on the way its across is carried along, and in a turn it leans into it as a ribbon on the air does (its face to the inside of the turn, never bent in its own plane); it slides out flat, and comes round at the end to lie as the bow's tail
    for (let i = 0; i <= jS; i++) {
      tan(i, t); wp.addScaledVector(t, -wp.dot(t)).normalize();
      tan(Math.max(0, i - K), t0); tan(Math.min(n - 1, i + K), t2); kv.subVectors(t2, t0).divideScalar(2 * K * ds); const kk = kv.length();
      const c = sm(i * ds, sWall + 0.25, sWall + 0.7) * clamp01((kk - 0.5) / 1.6) * 0.035;
      if (kk > 1e-3) { bn.crossVectors(t, kv).normalize(); if (bn.dot(bp) < 0) bn.negate(); bp.copy(bn); }      // (the way across that leans into the turn, kept from flipping along the way)
      if (c > 0) { let a = Math.atan2(t.dot(kv.crossVectors(wp, bp)), wp.dot(bp)); if (a > PI / 2) a -= PI; else if (a < -PI / 2) a += PI; q.setFromAxisAngle(t, a * c); wp.applyQuaternion(q).addScaledVector(t, -wp.dot(t)).normalize(); }
      rmf[i * 3] = wp.x; rmf[i * 3 + 1] = wp.y; rmf[i * 3 + 2] = wp.z;
    }
    tan(jS, t); w.set(wy.W[jS * 3], wy.W[jS * 3 + 1], wy.W[jS * 3 + 2]);
    const phi = Math.atan2(t.dot(new THREE.Vector3().crossVectors(wp, w)), wp.dot(w)), twist = phi;      // (round, the short way, to lie as the tail)
    for (let i = 0; i < n; i++) {
      const o = i * 3;
      if (i < jS) {
        tan(i, t); w.set(rmf[o], rmf[o + 1], rmf[o + 2]); q.setFromAxisAngle(t, twist * ease.inOut(ramp(i * ds, sJ - 0.7, sJ - 0.05))); w.applyQuaternion(q);
        TP[o] = wy.P[o]; TP[o + 1] = wy.P[o + 1]; TP[o + 2] = wy.P[o + 2]; TW[o] = w.x; TW[o + 1] = w.y; TW[o + 2] = w.z; TG[i] = 1;
      } else {
        v.set(wy.P[o], wy.P[o + 1], wy.P[o + 2]).applyMatrix4(M0i); w.set(wy.W[o], wy.W[o + 1], wy.W[o + 2]).transformDirection(M0i);
        TP[o] = v.x; TP[o + 1] = v.y; TP[o + 2] = v.z; TW[o] = w.x; TW[o + 1] = w.y; TW[o + 2] = w.z; TG[i] = wy.G[i]; TA[i * 2] = bowShade(v.x, v.y, v.z); TA[i * 2 + 1] = bowShade(v.x, v.y, v.z, true);
      }
    }
    yield;
    const nb = 400, b0 = bow(0, nb), b1 = bow(1, nb);      // pulled tight: how far each point of the bow moves (its own metres), by how far along the bow it is
    for (let i = jS; i < n; i++) {
      const f = Math.min(nb - 1, ((i - jS) / Math.max(1, n - 1 - jS)) * (nb - 1)), a = Math.floor(f), e = f - a, c = Math.min(nb - 1, a + 1);
      for (let k = 0; k < 3; k++) TD[i * 3 + k] = lerp(b1.P[a * 3 + k] - b0.P[a * 3 + k], b1.P[c * 3 + k] - b0.P[c * 3 + k], e);
    }
    this.way = { TP, TW, TG, TD, TA, n, ds, len, jS, sJ, sWall, Lr: len - sJ, dir: new THREE.Vector3(TP[3] - TP[0], TP[4] - TP[1], TP[5] - TP[2]).normalize() };
    yield;
    const vAt = h => (0.3 + 0.7 * sm(h, sWall, sWall + 0.4)) * (1 - 0.5 * sm(h, sJ - 0.25, sJ + 0.2)) * Math.max(0.12, sm(len - h, 0, 0.3));
    const H = 600, tt = new Float32Array(H + 1); let acc = 0;
    for (let i = 1; i <= H; i++) { const h0 = sWall + ((len - sWall) * (i - 0.5)) / H; acc += (len - sWall) / H / vAt(h0); tt[i] = acc; }
    const NT = 400, hAt = new Float32Array(NT + 1); let j = 0;
    for (let i = 0; i <= NT; i++) { const want = (acc * i) / NT; while (j < H - 1 && tt[j + 1] < want) j++; const e = (want - tt[j]) / Math.max(1e-9, tt[j + 1] - tt[j]); hAt[i] = sWall + ((len - sWall) * (j + clamp01(e))) / H; }
    this.hAt = hAt;      // (how fast the head goes, by where it is: quick on the way, slower as it ties, gentle at the start and the end; so the time it reaches each point, and from that where it is at each moment of the show)
    yield;
    const R = this.rib = ribbon(NS, col, 'hubbard');      // the ribbon, his paint on it
    const sunW = new THREE.Vector3(-0.5 * L.tx + 0.56 * L.nx, 0.66, -0.5 * L.tz + 0.56 * L.nz).normalize();
    R.u.uSun.value.copy(sunW);
    const mesh = this.mesh = R.mesh; mesh.matrixAutoUpdate = false; mesh.matrix.copy(B); mesh.matrixWorldNeedsUpdate = true; mesh.visible = false;
    L.add(mesh);
    yield;
    this.makeStorm(L, B);      // his weather under the picture, and the ribbon's shade on the boards
    this.dsr = this.way.Lr / (NS - 1);
    this.Mb = new THREE.Matrix4(); this.Rq = new THREE.Quaternion(); this.Ev = new THREE.Euler(0, 0, 0, 'YXZ'); this.V = new THREE.Vector3(); this.V2 = new THREE.Vector3(); this.Wt = new THREE.Vector3(); this.Tt = new THREE.Vector3(); this.Nt = new THREE.Vector3(); this.NN = new Float32Array(NS * 3); this.Cb = new THREE.Vector3(); this.Sc = new THREE.Vector3(BOWS, BOWS, BOWS);
    this.pose(L, 0, 0, 0, 0, 0);
    yield;
    this.bands = [this.makeScore(L, false), this.makeScore(L, true)];
    this.band = this.bands[0];
    this.hideAll();
  },

  makeStorm(L, B) {      // his weather under the picture: the dark of the storm behind her, laid softly on the wall below the frame, the skirting and the boards; the labels keep their light; the ribbon's own shade is in it too; one draw call
    const wall = L.wall, Rm = L.room; let left = 1.9, right = 1.9, deep = 2.7;
    if (Rm) {
      const a = Math.abs(L.tx) > 0.5 ? [(Rm.x0 - L.cx) * L.tx, (Rm.x1 - L.cx) * L.tx] : [(Rm.z0 - L.cz) * L.tz, (Rm.z1 - L.cz) * L.tz];
      left = Math.min(left, -Math.min(a[0], a[1]) - 0.08); right = Math.min(right, Math.max(a[0], a[1]) - 0.08);
    }
    const quads = [      // [u0, u1, y0, y1, out0, out1, part]: the wall, the skirting's face, the boards
      [-left, right, 0.012, 1.5, -wall + 0.005, -wall + 0.005, 0],
      [-left, right, 0.012, 0.25, -wall + 0.038, -wall + 0.038, 0],
      [-left, right, 0.007, 0.007, deep, -wall + 0.01, 1],
    ];
    const pos = [], part = [], idx = [];
    for (const [u0, u1, y0, y1, o0, o1, k] of quads) {
      const nu = 8, nv = 8, base = pos.length / 3;
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const a = i / nu, b = j / nv; pos.push(lerp(u0, u1, a), lerp(y0, y1, b), lerp(o0, o1, b)); part.push(k); }
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = base + i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aPart', new THREE.Float32BufferAttribute(part, 1)); g.setIndex(idx);
    const labels = [];      // (the wall labels near it, in its metres: they keep their light)
    try {
      const cards = L.k.museum.cards, Mx = new THREE.Matrix4(), Pp = new THREE.Vector3(), Qq = new THREE.Quaternion(), Sc = new THREE.Vector3();
      for (const a of L.k.museum.arts) {
        if (a.room !== L.art.room || a.i == null || labels.length >= 4) continue;
        cards.getMatrixAt(a.i, Mx); Mx.decompose(Pp, Qq, Sc); if (Sc.x < 0.01) continue;
        const q = L.local(Pp.x, Pp.z); if (Math.abs(q.out) > 0.3 || q.u < -left - 0.3 || q.u > right + 0.3) continue;
        labels.push(new THREE.Vector4(q.u, Pp.y - L.y, Sc.x / 2 + 0.045, Sc.y / 2 + 0.045));
      }
    } catch (e) { labels.length = 0; }
    while (labels.length < 4) labels.push(new THREE.Vector4(99, 99, 1, 1));
    const C = h => { const c = L.pal.near(h, 0.04); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
    const su = this.su = { uDk: { value: 0 }, uSh: { value: new THREE.Vector4(0, 1, 0.3, 0) }, uLabel: { value: labels }, uT: { value: 0 } };
    const m = new THREE.ShaderMaterial({
      uniforms: su, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute float aPart; varying vec3 vP; varying float vK;
void main() { vP = position; vK = aPart; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform float uDk, uT; uniform vec4 uSh; uniform vec4 uLabel[4]; varying vec3 vP; varying float vK;
float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }
void main() {
  float a; vec3 col;
  if (vK < 0.5) {
    float x = vP.x, y = vP.y, br = n2(vec2(x * 1.1 + 0.2 * uT, y * 1.3)) - 0.5, cl = n2(vec2(x * 1.3 - 0.15 * uT, y * 3.4 + 4.0)) * 0.6 + n2(vec2(x * 3.1 + 2.0, y * 5.0 - 0.1 * uT)) * 0.4;      // (its edge broken, and his clouds' soft lighter heaps in it, drifting)
    float sh = (1.0 - smoothstep(0.05, 1.15, y + 0.08 * br)) * (1.0 - smoothstep(0.55, 1.0, abs(x) / ${(1.8).toFixed(2)} + 0.1 * br));      // (deepest at the wall's foot, gone by the height of the frame's rail, its ends lost)
    float halo = 1.0;
    for (int i = 0; i < 4; i++) { vec2 lq = abs(vec2(x, y) - uLabel[i].xy) - uLabel[i].zw; float ld = length(max(lq, 0.0)) + min(max(lq.x, lq.y), 0.0); halo *= mix(0.1, 1.0, smoothstep(-0.03, 0.12, ld)); }
    a = 1.0 - exp(-2.4 * uDk * halo * sh);
    col = mix(${C('#22262a')}, ${C('#575b52')}, 0.5 * smoothstep(0.42, 0.72, cl) * smoothstep(0.1, 0.7, y));      // (his cloud heaps, lighter grey-green in the dark)
    a *= 1.0 - 0.7 * exp(-(x - 1.05) * (x - 1.05) / 0.12 - (y - 0.72) * (y - 0.72) / 0.05);      // (and on the right, as in his sky, a break where the light comes through)
  } else {
    float br = n2(vP.xz * 1.7 + 5.0) - 0.5;
    float foot = 1.0 - smoothstep(0.1, 1.0, length(vec2(vP.x / 1.9, max(vP.z, 0.0) / 2.5)) + 0.16 * br);
    a = 1.0 - exp(-2.6 * uDk * foot);
    float s = uSh.w * (1.0 - smoothstep(0.0, uSh.z, length(vP.xz - uSh.xy) * (1.0 + 0.15 * br)));      // (the ribbon's own shade, under where it is)
    a = 1.0 - (1.0 - a) * (1.0 - s);
    col = ${C('#191b1c')};
  }
  gl_FragColor = vec4(col * a, a);
}`,
    });
    m.customProgramCacheKey = () => 'copley-storm-59787';
    const mesh = this.storm = new THREE.Mesh(g, m); mesh.name = 'copley-storm'; mesh.visible = false;
    mesh.matrixAutoUpdate = false; mesh.matrix.copy(B); mesh.matrixWorldNeedsUpdate = true; mesh.renderOrder = 9; mesh.frustumCulled = false;
    L.add(mesh);
  },

  makeScore(L, calm) {      // the sounds: the draught, the satin, the pull
    const s = score(L), v = calm ? 0.55 : 1;
    s.hit(0.05, { d: 2.6, vol: 0.006 * v, lp: 520, attack: 0.9 });                                         // a draught, out of his weather
    for (const [t0, d, vol] of [[0.6, 0.7, 0.0035], [1.9, 1.1, 0.004], [3.2, 0.9, 0.0035], [4.4, 0.6, 0.003]]) s.hit(t0, { d, vol: vol * v, bp: 2600, q: 0.7, attack: d * 0.4 });      // satin, as it turns over in the air
    for (const t0 of [4.9, 5.55, 6.15]) s.hit(t0, { d: 0.22, vol: 0.0028 * v, bp: 3400, q: 1.4, attack: 0.05 });      // each loop laid
    s.hit(T.pull[0] - 0.02, { d: calm ? 0.4 : 0.22, vol: (calm ? 0.0025 : 0.005) * v, bp: 1900, q: 1.1, attack: calm ? 0.12 : 0.03 });      // the pull: a whisper of silk drawn through
    for (const [f, vol] of [[196.0, 0.006], [293.66, 0.0045], [493.88, 0.003]]) s.note(T.pull[1] - 0.12, f, 2.6, { type: 'sine', vol: vol * v, attack: 0.25 });      // and a soft chord (G, D, B)
    return s.done();
  },

  hideAll() { if (!this.done) return; this.mesh.visible = false; this.storm.visible = false; },
  start(L, resumed) { this.off = 0; this.shown = false; this.waited = !this.live(); if (!this.waited) this.band.from(L.t); this.k0 = null; if (!resumed && this.done) this.hideAll(); },
  back(L) { this.k0 = null; this.k0t = L.t - (this.off || 0); if (!L.quiet && this.shown && this.done === true) { const v = L.voice(), c = L.calm ? 0.5 : 1; if (v.ctx) noise(v, 0.05, { d: 1.8, vol: 0.004 * c, bp: 2300, q: 0.7, attack: 0.6 }); } },      // (going home: a whisper of satin)
  end() { this.hideAll(); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hideAll(); this.told = false; this.off = 0; },

  headAt(t) {      // where the head is along its way at show time t
    const W = this.way;
    if (t < T.out) return W.sWall + (t - T.out) * 0.25;
    const f = clamp01((t - T.out) / (T.formed - T.out)) * (this.hAt.length - 1), a = Math.floor(f), b = Math.min(this.hAt.length - 1, a + 1);
    return lerp(this.hAt[a], this.hAt[b], f - a);
  },

  pose(L, h, k, hang, fly, tt, calm = 0) {      // lay the ribbon: h, where its head is along its way; k, how tight the bow is; hang (0..1), how far it has taken up its swing; fly (0..1), how much it flutters; tt, a clock
    const W = this.way, R = this.rib, P = R.P, Wv = R.W, G = R.G, V = this.V, V2 = this.V2, Wt = this.Wt, dsr = this.dsr;
    const sw = hang * (1 - 0.5 * calm);      // the bow's place now: it turns a little to and fro on the air, rocks, and rises and falls a breath
    this.Ev.set(0.03 * sw * Math.sin(tt * 0.61 + 0.4), BOWYAW + 0.14 * sw * Math.sin(tt * 0.47), 0.04 * sw * Math.sin(tt * 0.83 + 1.1));
    this.Rq.setFromEuler(this.Ev); this.Cb.copy(BOWC); this.Cb.y += 0.01 * sw * Math.sin(tt * 0.9 + 0.3) + (calm ? 0.012 : 0.03) * Math.sin(Math.PI * ramp(tt, T.pull[0], T.pull[1] + 0.45));      // (and the pull lifts it a little)
    this.Mb.compose(this.Cb, this.Rq, this.Sc);
    const Mb = this.Mb, TP = W.TP, TW = W.TW, TG = W.TG, TD = W.TD, jS = W.jS;
    const pj = (calm ? 0.4 : 1) * Math.exp(-Math.max(0, tt - T.pull[1]) * 2.2) * (tt > T.pull[0] ? 1 : 0);
    const sx = sw * 0.016 * Math.sin(tt * 1.13) + 0.03 * pj * Math.sin((tt - T.pull[0]) * 9), sz = sw * 0.012 * Math.sin(tt * 0.79 + 0.8) + 0.012 * pj * Math.cos((tt - T.pull[0]) * 7);      // the swing of the tails (their own metres: the farther below the knot, the more), and the jolt the pull gives them
    const at = (i, o, wo) => {
      const p = i * 3;
      if (i < jS) { o.set(TP[p], TP[p + 1], TP[p + 2]); wo.set(TW[p], TW[p + 1], TW[p + 2]); return TG[i]; }
      o.set(TP[p] + k * TD[p], TP[p + 1] + k * TD[p + 1], TP[p + 2] + k * TD[p + 2]);
      const d = Math.max(0, -o.y - 0.045) / 0.3; if (d > 0) { const e = Math.pow(d, 1.3); o.x += sx * e; o.z += sz * e; }
      o.applyMatrix4(Mb); wo.set(TW[p], TW[p + 1], TW[p + 2]).transformDirection(Mb); return TG[i];
    };
    let mx = 0, mz = 0, my = 0, cnt = 0;
    for (let i = 0; i < NS; i++) {
      const a = h - i * dsr, o = i * 3;
      let g;
      if (a <= 0) { V.copy(W.dir).multiplyScalar(a).add(V2.set(TP[0], TP[1], TP[2])); Wt.set(TW[0], TW[1], TW[2]); g = 1; R.AO[i * 2] = R.AO[i * 2 + 1] = 1; }
      else {
        const f = Math.min(W.n - 1.0001, a / W.ds), i0 = Math.floor(f), e = f - i0;
        const g0 = at(i0, V, Wt); const wx = Wt.x, wy2 = Wt.y, wz = Wt.z, px = V.x, py = V.y, pz = V.z;
        const g1 = at(i0 + 1, V, Wt);
        V.set(lerp(px, V.x, e), lerp(py, V.y, e), lerp(pz, V.z, e)); Wt.set(lerp(wx, Wt.x, e), lerp(wy2, Wt.y, e), lerp(wz, Wt.z, e));
        g = lerp(g0, g1, e); R.AO[i * 2] = lerp(W.TA[i0 * 2], W.TA[i0 * 2 + 2], e); R.AO[i * 2 + 1] = lerp(W.TA[i0 * 2 + 1], W.TA[i0 * 2 + 3], e);
      }
      P[o] = V.x; P[o + 1] = V.y; P[o + 2] = V.z; Wv[o] = Wt.x; Wv[o + 1] = Wt.y; Wv[o + 2] = Wt.z; G[i] = g;
      if (a > W.sWall) { mx += V.x; my += V.y; mz += V.z; cnt++; }
    }
    if (fly > 0.001) {      // the flutter, while it flies: a wave running down it from the head to the free end, the face lifting and the edges turning; nothing near the wall (it slides out flat) and nothing of the bow once it is laid
      const T3 = this.Tt, N3 = this.Nt, NN = this.NN, om = calm ? 4.2 : 7.5, lam = 0.5;
      for (let i = 0; i < NS; i++) {      // (the face's way at every point first, from the ribbon as it lies, so no point's push bends the next one's)
        const o = i * 3, A = Math.max(0, i - 1) * 3, Bq = Math.min(NS - 1, i + 1) * 3;
        T3.set(P[Bq] - P[A], P[Bq + 1] - P[A + 1], P[Bq + 2] - P[A + 2]).normalize(); Wt.set(Wv[o], Wv[o + 1], Wv[o + 2]); N3.crossVectors(T3, Wt).normalize();
        NN[o] = N3.x; NN[o + 1] = N3.y; NN[o + 2] = N3.z;
      }
      for (let i = 0; i < NS; i++) {
        const a = h - i * dsr, free = sm(a, W.sWall + 0.04, W.sWall + 0.5) * (1 - sm(a, W.sJ - 0.4, W.sJ - 0.02));
        if (free <= 0) continue;
        const o = i * 3; Wt.set(Wv[o], Wv[o + 1], Wv[o + 2]); N3.set(NN[o], NN[o + 1], NN[o + 2]);
        const ph = ((i * dsr) / lam) * TAU - tt * om, amp = fly * free * (0.15 + 0.85 * (i / (NS - 1))) * (calm ? 0.5 : 1);
        const d = 0.028 * amp * Math.sin(ph);
        P[o] += N3.x * d; P[o + 1] += N3.y * d; P[o + 2] += N3.z * d;
        const tw = 0.4 * amp * sm(i, 0, 30) * Math.sin(ph - 1.2), c = Math.cos(tw), s = Math.sin(tw);
        Wv[o] = Wt.x * c + N3.x * s; Wv[o + 1] = Wt.y * c + N3.y * s; Wv[o + 2] = Wt.z * c + N3.z * s;
      }
    }
    this.V.set(0, 0, 1).applyQuaternion(this.Rq).transformDirection(this.B); R.u.uFront.value.copy(this.V);      // (the way the bow faces, in the room)
    R.write(dsr, HW * BOWS);
    const sh = this.su.uSh.value;      // its shade on the boards, under where most of it is, softer the higher it is
    if (cnt > 0) { mx /= cnt; my /= cnt; mz /= cnt; sh.set(mx, mz, 0.22 + 0.25 * clamp01(my), 0.45 * clamp01(cnt / NS) * (1 - 0.6 * clamp01(my / 0.9)) * sm(mz, 0.15, 0.5)); }
    else sh.w = 0;
  },

  update(L, dt) {
    if (this.done === false && L.quiet) this.finish();
    if (!this.live() && !(L.quiet && this.done === true)) { if (L.phase !== 'return') this.off = L.t; if (this.done) this.hideAll(); return; }
    const ret = L.phase === 'return';
    if (ret && !this.shown) { this.hideAll(); return; }
    const Lt = L.t - (this.off || 0);
    if (!ret) { this.shown = true; if (this.waited) { this.waited = false; this.band.from(Lt); } }
    const calm = L.calm; if (calm !== this.calm) { this.calm = calm; this.band = this.bands[calm ? 1 : 0]; this.band.from(Lt); }
    if (this.ck == null || L.quiet) this.ck = calm ? 1 : 0; else this.ck += ((calm ? 1 : 0) - this.ck) * Math.min(1, dt * 3);
    const ck = this.ck;
    const t = ret ? (this.k0t != null ? this.k0t : Lt) : Lt;
    let h = this.headAt(t);
    const pq = ramp(t, T.pull[0], T.pull[1]);      // the bow: laid, a breath while it sags a little, then pulled tight (past and back, unless motion is reduced)
    let k = -0.22 * ease.inOut(ramp(t, T.sag[0], T.sag[1])) + 1.22 * lerp(ease.outBack(pq), ease.inOut(pq), ck);
    if (t > T.hang[0]) k += 0.035 * (1 - 0.5 * ck) * sm(t, T.hang[0], T.hang[1]) * Math.sin((t - T.hang[0]) * 0.9);
    let hang = sm(t, T.hang[0], T.hang[1]);
    const vel = (this.headAt(t + 0.05) - this.headAt(t - 0.05)) / 0.1;
    let fly = clamp01(vel / 0.9);
    let dk = sm(t, 0.1, 1.6 + 0.6 * ck);
    if (ret) {
      if (!this.k0) this.k0 = { h, k, hang, dk };
      const r = L.ret;
      k = this.k0.k * (1 - sm(r, 0, 0.16)); hang = this.k0.hang * (1 - sm(r, 0, 0.16));
      const q = ramp(r, 0.12, 1), e = q < 0.25 ? q * q / 0.375 : q > 0.75 ? 1 - (1 - q) * (1 - q) / 0.375 : (q - 0.125) / 0.75; h = lerp(this.k0.h, this.way.sWall - 0.03, e);      // (an even reel-in: a quarter to get going, a steady pull, a quarter to stop)
      fly = 0.6 * Math.sin(Math.PI * ramp(r, 0.12, 1));
      dk = this.k0.dk * (1 - sm(r, 0.55, 1));
    }
    const tt = ret ? t + L.r : t;
    this.rib.u.uLift.value = (0.12 - 0.06 * ck) * Math.sin(Math.PI * ramp(t, T.pull[1] - 0.15, T.pull[1] + 0.9 + 0.5 * ck)) * (ret ? 1 - sm(L.ret, 0, 0.2) : 1);      // (his light comes up on it as it is pulled tight, and goes again)
    const crisp = sm(t, T.formed - 0.8, T.formed + 0.4) * (ret ? 1 - sm(L.ret, 0.05, 0.3) : 1);
    this.rib.u.uCrease.value = 0.3 + 0.35 * crisp; this.rib.u.uSoft.value = 0.16 * (1 - crisp);      // (its creases are soft while it flies, and break crisp once it is tied)
    this.mesh.visible = true; this.storm.visible = true;
    this.su.uDk.value = dk; this.su.uT.value = tt * (1 - 0.5 * ck);
    this.pose(L, h, k, hang, fly, tt, ck);
    if (!L.quiet && !this.told && !ret && t > T.say && !(this.out && performance.now() - this.out < 500)) { this.told = true; L.k.say('The ribbon ties a bow.', 0, 3); }
    if (!ret) this.band.play(Lt);
  },
});
