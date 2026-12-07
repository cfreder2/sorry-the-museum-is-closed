// Out of Charles-François Daubigny's House of Mère Bazot (Gallery 222): the cock who has not gone in.
//
// In the picture everything is going in at dusk, and one of them has not noticed: out in the grass, further from home
// than any of the hens, a cock with a pale neck and a red comb is still at it. Out on the gallery floor he is still at
// it. He goes as a cock goes, quick and fussy: short quick steps, his head held still in the air and then jerked on
// ahead of him at each step, and when something takes him he dashes, neck out and wings half open. Stopped, he does
// what only he does here: he scratches the boards with two backward kicks of one foot, flicking up a few blades of
// Daubigny's field, steps back, and pecks at what he turned up; then he stands up and looks about him in quick jerks
// of the head. He looks at the room and where he is going, never at the player (if the toy is where his bill would
// point, he looks the other way), and he never comes up to anyone. A robot's lamp on him and he does what he does in
// the picture when the window lights: draws himself up tall, takes two high steps as if there were no hurry, and then
// runs, neck out and wings half open, off out of the light: a bird that is late, not a bird that is afraid. Herded by
// the toy he dashes on ahead of it the same way and goes in under his picture by himself. He leaves three-toed prints,
// in the cool green of the dew on the field, that last a while: follow them and he is at the end of them.
//
// He is the show's own cock (src/life/81507-house-of-mere-bazot.js), drawn the way the show draws him, in the show's
// own sheet of Daubigny's marks (soft blunt dabs, long drags running dry, feathers full at the root and drawn to a
// point): the near-black body dragged thin, the dark green-black breast, the russet saddle, the arching black sickle
// plumes with a green sheen, the pale straw hackles of his neck, his red comb and wattle, the yellow bill and legs.
// Each touch faces the eye and lies along its own way as you see it, as in the show, so he is the same painted card
// from every side, from the toy's eye and from above; he is about 2.4 times the show's size (0.36 m to the top of his
// comb), so he reads across a room. One draw call: at most forty-six marks, two triangles each, sorted far to near
// each frame; nothing is made per frame. His sounds are soft clucks, a low "tuk" now and then and a quick run of them
// when he has scratched something up; he never crows (a sudden loud sound, and it is night).
//
// He keeps to his own room and the two ways out of it, the corridor R2-n and B2-39: G223 next door is a quiet room. In
// his own room he keeps his distance from Courbet's Mère Grégoire and Manet's Jesus Mocked by the Soldiers (quiet works
// in src/escapes.js). With him out, the show plays without him: the hens go in, the lamp is lit, and nobody is late.
// What he does not do: crow, fly up, come near a person in a picture or a holy one, or scratch at anything but the
// boards (what he turns up is his own field's grass, and it goes as his prints do).

import * as THREE from 'three';
import { escapeFor, CELL as KCELL, TAU } from './kit.js';
import { rng } from '../paintlife.js';

const S = 0.33;                                 // metres to one unit of the show's bird (1: about a hen with her head up)
const NC = 60;                                  // touches at most
const SOFT = 0, DRAG = 1, MASS = 8, FEATH = 9;  // the show's sheet of his marks (src/life/81507-house-of-mere-bazot.js)
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const hump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)));
const lerp = (a, b, t) => a + (b - a) * t;
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// What he does when he has stopped: [what, seconds]
const IDLE = [['scratch', 3.7], ['look', 2.2], ['peck', 1.9], ['stand', 1.3], ['scratch', 3.7], ['look', 1.8], ['scratch', 3.7], ['stand', 1.6], ['peck', 1.6], ['look', 2.0]];
const BACK = 0.3;                               // how far he steps back after a scratch (his units); and never more than twice that in all
// His colours: the show's (its BC), the pale ones a touch lighter so that they carry across a dark room.
const HEX = { dk: '#16110c', dk2: '#33241a', rus: '#5f3a22', or: '#9a5a26', hack: '#cdbd8c', hack2: '#8a733f', hack3: '#e3d6ab', sad: '#7c3f20', sad2: '#4a2a18', tail: '#0f1611', sheen: '#26402f', leg: '#8a7240', red: '#bf3a2a', red2: '#a32a22', beak: '#c4a457' };
// The tail's plumes, each in three touches: [long, wide, how much it bends after, which mark]
const PLUME = [[0.46, 0.3, 0.62, FEATH], [0.38, 0.25, 0.7, DRAG], [0.3, 0.2, 0, DRAG]];
// A print: three toes forward and spread: [turn, long, wide] (metres)
const TOES = [[-0.5, 0.045, 0.012], [0, 0.054, 0.013], [0.5, 0.045, 0.012]];
// The prints: the dew of his field on his feet; and the blades he scratches up
const DEW = ['#7f9a6c', '#6f8c60', '#8aa476'].map(h => new THREE.Color(h));
const BLADE = ['#2a6a42', '#215c39', '#3d5a26', '#2f4f2c'].map(h => new THREE.Color(h)), FLOWER = new THREE.Color('#c9b545');

// The material: the show's marks (each faces the eye and lies along its own way as you see it), lit by the room and
// glowing a little in their own colours (the galleries are dark at night); uGone takes specks of it away as he goes home.
function cockPaint(atlas, glow = 0.5) {
  const u = { uGone: { value: 0 }, tAtlas: { value: atlas } };
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, emissive: 0xffffff, emissiveIntensity: glow, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute vec3 aPos; attribute vec3 aDir; attribute vec2 aSize; attribute vec2 aKind; attribute vec3 aCol;\nvarying vec2 vQ; varying vec2 vK; varying vec3 vCol; varying float vFar;\n' + sh.vertexShader
      .replace('#include <project_vertex>', /* glsl */`
  vec4 mvPosition = modelViewMatrix * vec4(aPos, 1.0);
  vQ = position.xy + 0.5; vK = aKind; vCol = aCol; vFar = smoothstep(1.2, 4.5, -mvPosition.z);
  { float sc = length(modelMatrix[0].xyz);
    vec3 dv = mat3(modelViewMatrix) * aDir; float al = length(dv.xy), sinT = clamp(al / max(length(dv), 1.0e-5), 0.0, 1.0);
    vec2 ax = al > 1.0e-5 ? dv.xy / al : vec2(0.0, 1.0);
    float len = mix(min(aSize.x, aSize.y), aSize.x, sinT);
    mvPosition.xy += (ax * position.y * len + vec2(ax.y, -ax.x) * position.x * aSize.y) * sc; }
  gl_Position = projectionMatrix * mvPosition;`)
      .replace('#include <normal_vertex>', '#include <normal_vertex>\n  vNormal = vec3(0.0, 0.0, 1.0);');
    sh.fragmentShader = 'uniform sampler2D tAtlas; uniform float uGone;\nvarying vec2 vQ; varying vec2 vK; varying vec3 vCol; varying float vFar;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', /* glsl */`{
  float cx = mod(vK.x, 8.0), cyy = floor(vK.x / 8.0 + 0.01); vec2 q = clamp(vQ, 0.1, 0.9);
  // (close to, a little softer than the sheet is drawn: a touch this size is seen closer than the show's ever are; far
  // off, not worn so thin, so that a small touch, his comb, still carries)
  vec4 tx = texture2D(tAtlas, vec2((cx + q.x) * 0.125, (cyy + 1.0 - q.y) * 0.5), 1.5 - 2.0 * vFar);
  float cut = vK.y * (1.0 - 0.6 * vFar), a = smoothstep(cut, cut + 0.6, tx.a);
  if (a < 0.02) discard;
  diffuseColor = vec4(vCol * (0.42 + 1.16 * tx.r), a);
}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= diffuseColor.rgb;')
      .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\n  if (uGone > 0.0) { vec2 gq = floor(gl_FragCoord.xy / 2.0); if (fract(sin(dot(gq, vec2(12.9898, 78.233))) * 43758.5453) < uGone * 1.02) discard; }');
  };
  m.customProgramCacheKey = () => 'escape-bazot-cock';
  return m;
}

// ------------------------------------------------------------------ his touches --
// Each touch keeps the size it has in the show; there are more of them, as there would be on a bigger canvas. Each
// has its own small fixed jitter (by its number: he is drawn in the same order every frame, so a touch never jumps),
// and its own cut: how much of the brush's ragged edge is worn away (a little for the dark masses under, more for the
// loose touches over them).
const JIT = (() => { const R = rng(815070), a = new Float32Array(NC * 4); for (let i = 0; i < a.length; i++) a[i] = R() * 2 - 1; return a; })();
// A touch at (x, y, z) in his own frame (x the way he faces, y up, z to his right; in the show's units, his body moved
// back by B.off), lying along (dx, dy, dz): len long, wid wide; k2 how loaded; bias how far it is put back in the
// order; cut (1 and over: not there); jit how far it may stray (units).
function mark(B, x, y, z, dx, dy, dz, len, wid, slot, c, k2 = 1, bias = 0, cut = 0.22, jit = 0) {
  if (B.n >= NC) return; const i = B.n++, q = B.q, o = i * 14, j = i * 4;
  if (jit) { x += JIT[j] * jit; y += JIT[j + 1] * jit * 0.7; z += JIT[j + 2] * jit * 0.6; const r = JIT[j + 3] * 0.3, c0 = Math.cos(r), s0 = Math.sin(r), ex = dx * c0 - dy * s0; dy = dx * s0 + dy * c0; dx = ex; len *= 1 + 0.15 * JIT[j]; wid *= 1 + 0.12 * JIT[j + 1]; }
  const X = x + B.off;
  q[o] = (B.fx * X + B.rx * z) * S; q[o + 1] = y * S; q[o + 2] = (B.fz * X + B.rz * z) * S;
  q[o + 3] = B.fx * dx + B.rx * dz; q[o + 4] = dy; q[o + 5] = B.fz * dx + B.rz * dz;
  q[o + 6] = len * S; q[o + 7] = wid * S; q[o + 8] = slot; q[o + 9] = cut; q[o + 10] = c.r * k2; q[o + 11] = c.g * k2; q[o + 12] = c.b * k2; q[o + 13] = bias;
}
// a point of the body, tipped with it
const bpx = (B, x, y) => x * B.cp - y * B.sp, bpy = (B, x, y) => B.by + x * B.sp + y * B.cp;
// touches over the body: [x, y (on the body, before it is tipped), turn off its length, long, wide, which colour, which mark]
const COAT = [[-0.2, 0.06, 0.3, 0.34, 0.26, 'tail', SOFT], [0.05, 0.1, -0.2, 0.3, 0.24, 'dk2', SOFT], [-0.08, -0.08, 0.15, 0.36, 0.26, 'dk', SOFT], [0.12, 0.02, 0.4, 0.28, 0.22, 'sheen', SOFT],
  [-0.3, -0.02, -0.3, 0.3, 0.22, 'dk', SOFT], [0.0, -0.13, 0.1, 0.3, 0.2, 'tail', SOFT]];
// the comb: [along the head, up, size, which red]
const COMB = [[0.06, 0.08, 0.17, 'red'], [-0.02, 0.11, 0.19, 'red2'], [-0.1, 0.07, 0.16, 'red']];

function draw(B, P) {
  const C = B.C, t = P.t, calm = P.calm, go = P.go, run = P.run, tall = P.tall, peck = P.peck, lean = P.lean;
  B.n = 0; B.fx = Math.sin(B.yaw); B.fz = Math.cos(B.yaw); B.rx = Math.cos(B.yaw); B.rz = -Math.sin(B.yaw);
  // ---- the body: breast up; down to peck and scratch, level and forward to run, drawn up tall in a lamp
  const step = B.gait * Math.PI, bounce = (calm ? 0.4 : 1) * run * Math.abs(Math.sin(step)) * 0.07;
  const pitch = 0.36 + 0.24 * tall - 0.46 * run - 0.3 * peck - 0.2 * lean + 0.04 * go * (1 - run) * Math.sin(step * 2);
  B.cp = Math.cos(pitch); B.sp = Math.sin(pitch); B.by = 0.44 + bounce + 0.06 * tall - 0.03 * lean;
  const cp = B.cp, sp = B.sp, by = B.by;
  // ---- the tail: dark plumes that go up and arch over (streaming back as he runs), and two short sickles
  const tx = bpx(B, -0.27, 0.09), ty = bpy(B, -0.27, 0.09), str = 0.85 * run;
  for (let i = 0; i < 3; i++) {
    let an = 1.62 + 0.2 * i + 0.5 * pitch - str + 0.04 * Math.sin(t * 1.7 + i) + 0.1 * tall, x = tx, y = ty; const c = i === 1 ? C.sheen : C.tail, z = (i - 1) * 0.035;
    for (let s = 0; s < 3; s++) {
      const l = PLUME[s][0] - (s ? 0 : 0.04 * i), w = PLUME[s][1] * 0.85;
      mark(B, x + Math.cos(an) * l * 0.36, y + Math.sin(an) * l * 0.36, z, Math.cos(an), Math.sin(an), 0, l, w, PLUME[s][3], c, 1, 0.01, 0.2 + 0.08 * s, 0.02);
      x += Math.cos(an) * l * 0.56; y += Math.sin(an) * l * 0.56; an += PLUME[s][2] * (1 - 0.5 * str);
    }
  }
  for (let i = 0; i < 2; i++) { const an = 2.3 + 0.35 * i + 0.5 * pitch - str * 0.8; mark(B, tx + Math.cos(an) * 0.16, ty + Math.sin(an) * 0.16 + 0.02, (i - 0.5) * 0.06, Math.cos(an), Math.sin(an), 0, 0.34, 0.16, DRAG, i ? C.sheen : C.tail, 1, 0.012, 0.28, 0.02); }
  // ---- the legs and feet (where pose() has put them: P.fx, P.fl): the shank, and the toes along the floor
  const hy = by - 0.12;
  for (let i = 0; i < 2; i++) {
    const x = P.fx[i] - B.off, zf = (i ? 1 : -1) * 0.07, fy = 0.015 + P.fl[i], l = Math.hypot(x, hy - fy);
    mark(B, x / 2, (hy + fy) / 2, zf, x / l, (fy - hy) / l, 0, l + 0.03, 0.09, FEATH, C.leg, 0.95, 0.005, 0.2);
    mark(B, x + 0.06, 0.045 + P.fl[i], zf, 1, -0.05, 0, 0.17, 0.07, FEATH, C.leg, 0.85, 0.004, 0.2);
    mark(B, x - 0.04, 0.04 + P.fl[i], zf, -1, -0.1, 0, 0.08, 0.06, FEATH, C.leg, 0.75, 0.006, 0.25);
  }
  // ---- the body: the dark masses dragged thin under, his loose dark touches over them (a green sheen among them),
  // the breast, the fluff over his legs, the russet saddle, the wing laid over all
  mark(B, bpx(B, -0.03, 0), bpy(B, -0.03, 0), 0, cp, sp, 0, 0.95, 0.72, MASS, C.dk, 1, 0.06, 0.12);
  mark(B, bpx(B, 0.08, -0.05), bpy(B, 0.08, -0.05), 0, cp, sp, 0, 0.66, 0.52, MASS, C.dk2, 0.9, 0.05, 0.2);
  for (const [x, y, a, l, w, c, slot] of COAT) mark(B, bpx(B, x, y), bpy(B, x, y), 0, Math.cos(pitch + a), Math.sin(pitch + a), 0, l, w, slot, C[c], 1, 0.03, 0.3, 0.03);
  mark(B, bpx(B, 0.2, -0.04), bpy(B, 0.2, -0.04), 0, Math.cos(pitch + 1.15), Math.sin(pitch + 1.15), 0, 0.46, 0.4, SOFT, C.tail, 1, 0.02, 0.2);
  mark(B, bpx(B, 0.17, -0.1), bpy(B, 0.17, -0.1), 0.02, Math.cos(pitch + 1.3), Math.sin(pitch + 1.3), 0, 0.24, 0.18, SOFT, C.sheen, 1, 0.01, 0.32, 0.02);
  mark(B, bpx(B, 0.22, 0.04), bpy(B, 0.22, 0.04), -0.02, Math.cos(pitch + 1.0), Math.sin(pitch + 1.0), 0, 0.22, 0.16, SOFT, C.sheen, 0.9, 0.01, 0.34, 0.02);
  mark(B, bpx(B, -0.03, -0.17), bpy(B, -0.03, -0.17), 0, cp, sp, 0, 0.4, 0.24, SOFT, C.dk, 1, 0.015, 0.25);      // (the fluff over the tops of his legs)
  { const x = bpx(B, -0.16, 0.13), y = bpy(B, -0.16, 0.13);
    mark(B, x, y, 0, -cp, -sp + 0.2, 0, 0.3, 0.24, SOFT, C.sad, 1, 0, 0.3, 0.02);
    mark(B, x - 0.05, y + 0.03, 0, -cp, -sp + 0.5, 0, 0.26, 0.11, DRAG, C.or, 0.9, -0.005, 0.32, 0.02);
    mark(B, x - 0.09, y - 0.04, 0.02, -cp, -sp - 0.3, 0, 0.26, 0.12, DRAG, C.sad, 0.9, -0.004, 0.3, 0.02); }
  { const open = run * (calm ? 0.25 : 1) * (0.6 + 0.4 * Math.sin(step * 2)) + 0.25 * tall * (calm ? 0.3 : 1), x = bpx(B, -0.03, 0.05 + 0.1 * open), y = bpy(B, -0.03, 0.05 + 0.1 * open), wa = pitch - 0.2 + 0.5 * open;
    const far = 1 - sm((open - 0.08) / 0.25);      // (the far wing comes out from behind him as the wings open)
    mark(B, x, y, -(0.1 + 0.2 * open), -Math.cos(wa), -Math.sin(wa), -open * 0.9, 0.52, 0.34, FEATH, C.sad2, 1, 0.02, 0.22 + 0.9 * far);
    mark(B, x, y, 0.1 + 0.2 * open, -Math.cos(wa), -Math.sin(wa), open * 0.9, 0.52, 0.34, FEATH, C.sad2, 1, -0.005, 0.22);
    mark(B, x + 0.05, y + 0.01, 0.12 + 0.2 * open, -Math.cos(wa), -Math.sin(wa), open * 0.9, 0.26, 0.18, SOFT, C.rus, 1, -0.008, 0.3, 0.02);
    mark(B, x - 0.2, y - 0.07, 0.12 + 0.2 * open, -Math.cos(wa + 0.2), -Math.sin(wa + 0.2), open * 0.9, 0.28, 0.12, DRAG, C.dk, 1, -0.006, 0.28, 0.02); }
  // ---- the neck and head: up to look, down to peck, out ahead to run. Walking, the head is held still in the air and
  // then jerked on ahead of him, at each step.
  const nx = bpx(B, 0.2, 0.1), ny = bpy(B, 0.2, 0.1), up = 1 - peck;
  const ph = B.gait % 1, bob = go * (1 - run) * (calm ? 0.5 : 1) * 0.1 * (ph < 0.72 ? 0.5 - ph / 0.72 : -0.5 + (ph - 0.72) / 0.28);
  const hX = nx + lerp(0.26, 0.1, up) + 0.26 * run - 0.05 * tall + bob;
  const hY = Math.max(0.07, lerp(0.07, ny + 0.36 + 0.06 * P.alert + 0.14 * tall, up) * (1 - 0.42 * run * up));
  const hZ = 0.12 * Math.sin(B.hy) * up, bx = Math.cos(B.hy), bz = Math.sin(B.hy);
  { const dx = hX - nx, dy = hY - ny, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l;
    mark(B, nx + dx * 0.4, ny + dy * 0.4, hZ * 0.5, ux, uy, 0, l * 0.85 + 0.1, 0.3, SOFT, C.hack2, 0.85, -0.006, 0.26);
    // the pale hackles: loose drags of straw, full under his head and running dry down over his shoulders
    for (let i = 0; i < 5; i++) {
      const s = 0.85 - 0.14 * i, c = i === 1 || i === 3 ? C.hack3 : i === 4 ? C.hack2 : C.hack;
      mark(B, nx + dx * s - 0.03 - 0.015 * i, ny + dy * s - 0.03, hZ * s + (i % 2 ? 0.035 : -0.035), -ux + 0.15 * (i - 2) * uy, -uy, 0, 0.3 - 0.02 * i, 0.19 - 0.015 * i, i % 2 ? DRAG : SOFT, c, 1, -0.012, 0.26, 0.025);
    } }
  mark(B, hX, hY, hZ, bx, 0.1 - 0.5 * peck, bz, 0.2, 0.18, SOFT, C.hack2, 1, -0.015, 0.2);
  mark(B, hX - 0.02 * bx, hY + 0.03, hZ - 0.02 * bz, bx, 0.3 - 0.5 * peck, bz, 0.12, 0.1, SOFT, C.hack3, 1, -0.016, 0.26);
  mark(B, hX + 0.12 * bx, hY - 0.02 - 0.06 * peck, hZ + 0.12 * bz, bx, -0.25 - 0.6 * peck, bz, 0.12, 0.09, FEATH, C.beak, 1, -0.018, 0.2);
  // the comb, in four touches of his red along the top of the head, and the wattle under the bill
  for (const [cx, cy, s, c] of COMB) mark(B, hX + cx * bx, hY + cy - 0.04 * peck, hZ + cx * bz, bx * 0.3, 1, bz * 0.3, s * 1.1, s, SOFT, C[c], 1, -0.02, 0.22);
  mark(B, hX + 0.08 * bx, hY - 0.1, hZ + 0.08 * bz, 0, -1, 0, 0.13, 0.11, SOFT, C.red, 0.95, -0.02, 0.22);
  mark(B, hX + 0.05 * bx, hY - 0.14, hZ + 0.05 * bz, 0.3, -1, 0, 0.1, 0.09, SOFT, C.red2, 0.9, -0.019, 0.26);
}

// His marks, far to near from the eye that draws him (each put a few centimetres back or on by its place in the body:
// the dark masses under, the comb and bill over), into the mesh.
function flush(E, B, cam) {
  const n = B.n, q = B.q, d = B.d, o = B.o, ce = cam.matrixWorld.elements, cx = ce[12] - E.x, cy = ce[13] - E.y, cz = ce[14] - E.z, ax = -ce[8], ay = -ce[9], az = -ce[10];
  for (let i = 0; i < n; i++) { const j = i * 14; d[i] = (q[j] - cx) * ax + (q[j + 1] - cy) * ay + (q[j + 2] - cz) * az + q[j + 13]; let p = i; while (p > 0 && d[o[p - 1]] < d[i]) { o[p] = o[p - 1]; p--; } o[p] = i; }
  const at = B.at, P = at.aPos.array, D = at.aDir.array, Z = at.aSize.array, K = at.aKind.array, Cc = at.aCol.array;
  for (let s = 0; s < n; s++) {
    const j = o[s] * 14, a = s * 3;
    P[a] = q[j]; P[a + 1] = q[j + 1]; P[a + 2] = q[j + 2]; D[a] = q[j + 3]; D[a + 1] = q[j + 4]; D[a + 2] = q[j + 5];
    Z[s * 2] = q[j + 6]; Z[s * 2 + 1] = q[j + 7]; K[s * 2] = q[j + 8]; K[s * 2 + 1] = q[j + 9]; Cc[a] = q[j + 10]; Cc[a + 1] = q[j + 11]; Cc[a + 2] = q[j + 12];
  }
  B.mesh.count = n; for (const key in at) at[key].needsUpdate = true;
}

// A three-toed print where a foot is set down (x, z in his units), in the dew. (Three marks, and they last eleven
// seconds: a long enough track to follow, and few enough marks that the kit's one mesh of them stays cheap.)
function print(E, B, x, z) {
  const M = E.marks; if (!M || !M.keep) return;
  const y = B.yaw, fx = Math.sin(y), fz = Math.cos(y), rx = Math.cos(y), rz = -Math.sin(y);
  const px = E.x + (fx * x + rx * z) * S, pz = E.z + (fz * x + rz * z) * S, c = DEW[Math.floor(B.R() * DEW.length)];
  for (const [a, l, w] of TOES) {
    const ta = y + a, tx = Math.sin(ta), tz = Math.cos(ta);
    M.keep({ x: px + tx * l * 0.5, y: E.y + 0.012 + B.R() * 0.002, z: pz + tz * l * 0.5, nx: 0, ny: 1, nz: 0, tx, ty: 0, tz, w, h: l, color: c, cell: KCELL.dab, life: 11 });
  }
}
// A few blades of his field flicked up behind the raking foot (at x in his units), landing on the boards.
function blades(E, B, x0) {
  const M = E.marks; if (!M || !M.keep) return;
  const y = B.yaw, fx = Math.sin(y), fz = Math.cos(y), rx = Math.cos(y), rz = -Math.sin(y), R = B.R;
  for (let i = 0; i < 3; i++) {
    const x = (x0 + (R() - 0.5) * 0.12) * S, z = (0.07 + (R() - 0.5) * 0.14) * S, a = R() * TAU, back = 0.14 + 0.1 * R(), side = (R() - 0.5) * 0.12;
    M.keep({ x: E.x + fx * x + rx * z, y: E.y + 0.05, z: E.z + fz * x + rz * z, vx: -fx * back + rx * side, vy: -0.2, vz: -fz * back + rz * side, floor: E.y + 0.012 + R() * 0.002,
      nx: R() - 0.5, ny: 1, nz: R() - 0.5, tx: Math.sin(a), ty: 0, tz: Math.cos(a), spin: (R() - 0.5) * 6, w: 0.011, h: 0.045, color: i === 2 && R() < 0.3 ? FLOWER : BLADE[Math.floor(R() * BLADE.length)], cell: KCELL.comma, life: 12 });
  }
}

escapeFor(81507, {
  name: 'the rooster', tag: 'ROOSTER',
  line: 'A rooster is out.',
  back: 'The rooster is home.',
  count: 1, speed: 0.36, herd: 0.8, radius: 0.3, height: 0.42, need: 0.42, rest: [3, 7], react: 'off', hold: 2.2, chips: 30,
  colors: ['#16110c', '#33241a', '#7c3f20', '#cdbd8c', '#8a733f', '#bf3a2a', '#26402f', '#0f1611'],
  // his soft blunt touches, laid the way he is going
  mark: { cell: KCELL.dab, w: [0.016, 0.028], long: [1.3, 2.0], turn: 0, jit: 0.6 },
  parts(E) { const B = E.build || {}, y = B.yaw != null ? B.yaw : E.yaw, o = (B.off || 0) * S, s = Math.sin(y), c = Math.cos(y); return [{ x: E.x + s * o, y: E.y + 0.16, z: E.z + c * o, r: 0.12, ry: 0.08 }, { x: E.x + s * (o + 0.06), y: E.y + 0.3, z: E.z + c * (o + 0.06), r: 0.05, ry: 0.06 }]; },

  async build(E, L, { group, pal }) {
    // his marks are the show's own sheet of them, drawn when the show was built (the kit builds the show first)
    const atlas = L && L.spec && L.spec.cu && L.spec.cu.tAtlas && L.spec.cu.tAtlas.value;
    if (!atlas) throw new Error('the show has no sheet of marks');
    const B = E.build, c = h => (pal ? pal.near(h, 0.08) : new THREE.Color(h));
    B.C = {}; for (const k in HEX) B.C[k] = c(HEX[k]);
    const geo = new THREE.PlaneGeometry(1, 1), at = B.at = {};
    for (const [name, n] of [['aPos', 3], ['aDir', 3], ['aSize', 2], ['aKind', 2], ['aCol', 3]]) { at[name] = new THREE.InstancedBufferAttribute(new Float32Array(NC * n), n).setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, at[name]); }
    const mesh = B.mesh = new THREE.InstancedMesh(geo, cockPaint(atlas), NC); mesh.count = 0; mesh.renderOrder = 6; mesh.frustumCulled = false;
    group.add(mesh);
    // a frame's touches before they are sorted (x y z, dx dy dz, len wid, slot alpha, r g b, bias), their depths, the order
    B.q = new Float32Array(NC * 14); B.d = new Float32Array(NC); B.o = new Int16Array(NC); B.n = 0;
    B.R = rng(81507); B.yaw = E.yaw; B.gait = 0; B.go = 0; B.run = 0; B.lit = 0; B.litT = 0; B.i = 0; B.it = 0; B.iw = 0; B.sign = 1;
    B.hy = 0; B.hyT = 0; B.hyAt = 0; B.off = 0; B.off0 = null; B.fo = [0, 0]; B.lastF = [0.6, 0.1]; B.kicked = [false, false]; B.fed = false; B.lean = 0;
    B.P = { t: 0, calm: false, go: 0, run: 0, tall: 0, peck: 0, lean: 0, alert: 0, fx: [0, 0], fl: [0, 0] };
  },

  pose(E, dt, k) {
    const B = E.build, P = B.P, calm = E.calm, t = E.t, moving = E.v > 0.04, lit = E.lit > 0.02, rate = calm ? 0.6 : 1;
    B.yaw += wrap(E.yaw - B.yaw) * Math.min(1, dt * (moving ? 9 : 4));
    // ---- his pace: short quick steps; a longer stride when he dashes
    B.go += ((moving ? 1 : 0) - B.go) * Math.min(1, dt * (moving ? 9 : 6)); const go = sm(B.go);
    const stride = 0.34 + 0.2 * sm((E.v - 0.4) / 0.35);                  // (one step, in his units)
    B.gait += E.v * dt / (stride * S);
    // in a lamp: tall at once, two high steps, then the run; herded: the run
    if (lit) B.litT += dt; else B.litT = Math.max(0, B.litT - dt * 2);
    B.lit += ((lit ? 1 : 0) - B.lit) * Math.min(1, dt * 5);
    const strut = calm ? 1.5 : 1.0, tall = sm(B.lit) * (1 - sm((B.litT - strut) / 0.25));
    B.run += ((moving && (E.v > 0.55 || B.litT > strut) ? 1 : 0) - B.run) * Math.min(1, dt * 4); const run = sm(B.run);
    // ---- standing: one thing after another, eased in and out; when he is taken by something, the last eases out first
    const idle = !moving && !lit;
    B.iw += ((idle ? 1 : 0) - B.iw) * Math.min(1, dt * (idle ? 3 : 7));
    let next = false;
    if (idle) { B.it += dt * rate; if (B.it > IDLE[B.i][1]) { B.i = (B.i + 1 + (B.R() < 0.2 ? 1 : 0)) % IDLE.length; next = true; } }
    else if (B.iw < 0.02 && B.it > 0) { B.i = (B.i + 1) % IDLE.length; next = true; }
    if (next) { B.it = 0; B.sign = B.R() < 0.5 ? 1 : -1; B.kicked[0] = B.kicked[1] = false; B.fed = false; B.off0 = null; }
    const what = IDLE[B.i][0], it = B.it, iw = sm(B.iw), dur = IDLE[B.i][1];
    const ein = sm(it / 0.35) * (1 - sm((it - dur + 0.35) / 0.35)) * iw;
    let kick = 0, kickLift = 0, peck = 0, lean = 0, look = 0, alert = 0;
    // the scratch: two backward rakes of the right foot, a step back, and three pecks at what he turned up
    if (what === 'scratch') {
      lean = ein * 0.6;
      for (let n = 0; n < 2; n++) {
        const u = (it - 0.3 - n * 0.55) / 0.5; if (u <= 0 || u >= 1) continue;
        // forward and up a little, then raked back along the boards, then lifted and brought back
        if (u < 0.15) { kick = 0.25 * sm(u / 0.15); kickLift = 0.05 * Math.sin(Math.PI * u / 0.3); }
        else if (u < 0.65) { kick = lerp(0.25, -0.75, sm((u - 0.15) / 0.5)); kickLift = 0.004; }
        else { kick = lerp(-0.75, 0, sm((u - 0.65) / 0.35)); kickLift = 0.07 * Math.sin(Math.PI * (u - 0.65) / 0.35); }
        kick *= iw; kickLift *= iw;
        if (u > 0.5 && !B.kicked[n] && idle) { B.kicked[n] = true; blades(E, B, B.off - 0.1); }
      }
      for (let n = 0; n < 3; n++) peck = Math.max(peck, Math.pow(hump(it, 2.05 + n * 0.42, 2.05 + n * 0.42 + 0.34), 0.6));
      peck *= iw;
      if (it > 2.0 && !B.fed && idle) { B.fed = true; this.food(E, k); }
    } else if (what === 'peck') {
      for (let n = 0; n < 3; n++) peck = Math.max(peck, Math.pow(hump(it, 0.3 + n * 0.45, 0.3 + n * 0.45 + 0.36), 0.6));
      peck *= iw; lean = 0.4 * ein;
    } else if (what === 'look') {
      alert = ein;
      // the head in quick jerks: held, then snapped to the next place
      if (t > B.hyAt) { B.hyAt = t + (calm ? 0.7 : 0.38) + 0.3 * B.R(); B.hyT = (B.R() * 2 - 1) * 1.0; }
      look = B.hyT * ein;
    } else look = 0.25 * B.sign * ein;
    B.lean += (lean - B.lean) * Math.min(1, dt * 6);
    // ---- the feet. Walking: a foot that is down stays where it was put while the body passes over it, then is lifted
    // and swung through (stopping, both come in under him). In a lamp his first two steps are high ones.
    const A = 0.17, high = tall > 0.02 && moving ? tall : 0;
    // the step back after a scratch: the body goes back, and each foot is lifted and set down behind it in turn
    let sb0 = 0, sb1 = 0;
    if (what === 'scratch' && idle) {
      if (B.off0 == null) B.off0 = B.off;
      const back = Math.max(0, Math.min(BACK, 2 * BACK + B.off0));
      B.off = B.off0 - back * sm((it - 1.5) / 0.5); B.fo[0] = B.off0 - back * sm((it - 1.5) / 0.28); B.fo[1] = B.off0 - back * sm((it - 1.72) / 0.28);
      sb0 = 0.05 * hump(it, 1.5, 1.78) * (back > 0.01 ? 1 : 0); sb1 = 0.05 * hump(it, 1.72, 2.0) * (back > 0.01 ? 1 : 0);
    } else {
      if (moving) B.off += (0 - B.off) * Math.min(1, dt * 2.5);
      for (let i = 0; i < 2; i++) B.fo[i] += (B.off - B.fo[i]) * Math.min(1, dt * 8);
    }
    for (let i = 0; i < 2; i++) {
      const f = (B.gait * 0.5 + i * 0.5 + 0.25) % 1; let x, lift = 0;
      if (f < 0.5) x = A * (1 - 4 * f); else { const w = (f - 0.5) * 2; x = A * (2 * sm(w) - 1); lift = Math.sin(Math.PI * w) * (0.06 + 0.08 * run + 0.16 * high); }
      x *= go; lift *= go;
      if (go > 0.5 && B.lastF[i] >= 0.5 && f < 0.5) print(E, B, x + B.fo[i], (i ? 1 : -1) * 0.07);      // (a print as each foot is set down)
      B.lastF[i] = f;
      if (i === 1) { x += kick; lift += kickLift; }
      P.fx[i] = x + B.fo[i]; P.fl[i] = lift + (i ? sb1 : sb0);
    }
    // ---- where his head turns: his own way, and never to the player
    let want = moving ? 0 : look;
    const v = k.G.vehicle;
    if (v) { const toy = wrap(Math.atan2(v.pos.x - E.x, v.pos.z - E.z) - B.yaw); if (Math.abs(toy) < 2.2 && Math.abs(wrap(toy - want)) < 0.75) want = Math.max(-1.2, Math.min(1.2, toy + (toy >= 0 ? -1.1 : 1.1))); }
    B.hy += (want - B.hy) * Math.min(1, dt * (what === 'look' && idle ? (calm ? 8 : 16) : 5));
    // ---- and the drawing
    P.t = t; P.calm = calm; P.go = go; P.run = run; P.tall = tall; P.peck = peck; P.lean = B.lean; P.alert = alert;
    draw(B, P); flush(E, B, k.G.camera);
  },

  // a quick soft run of clucks, the food call, when he has scratched something up
  food(E, k) {
    if (E.lit > 0.02 || !k.synth || k.G.state !== 'play') return; const p = k.G.vehicle.pos, vol = Math.abs(p.y - E.y) > 3 ? 0 : Math.max(0, 1 - Math.hypot(p.x - E.x, p.z - E.z) / 20) ** 1.5;
    if (vol < 0.02) return; const a = E.calm ? 0.03 : 0.006;
    for (let i = 0; i < 3; i++) k.synth.note(330 + Math.random() * 20, 0.05, { type: 'triangle', vol: 0.006 * vol, at: i * 0.13, attack: a, to: 250 });
  },

  // The show, while he is out: the hens go in, the lamp is lit, and nobody is late.
  hide(L, S2) { S2.cockOut = true; },

  // (his three-toed prints are laid as his feet come down, in pose(): nothing more as he goes)
  trail() { return null; },

  // a low soft "tuk" now and then, or two; never a crow
  voice(E, k, vol) {
    if (E.lit > 0.02 || Math.random() < 0.3) return; const a = E.calm ? 0.03 : 0.008, n = Math.random() < 0.4 ? 2 : 1;
    for (let i = 0; i < n; i++) k.synth.note(290 + Math.random() * 30, 0.07, { type: 'triangle', vol: 0.006 * vol, at: i * 0.2, attack: a, to: 220 });
  },
});
