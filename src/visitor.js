// The visitors: the two who came in the craft. Art lovers, and telepathic (their dreaming is what wakes the pictures);
// they look at a work and copy it, and never take one. The Director has them in two glass cylinders on Sub-level 9
// (src/specimens.js), and at the end the mice break the glass and they ride home with you.
//
// The owner, 2026-12-05: "the artist aliens is great, but improve their models by 10 x, give them animation that would
// be, well alien." So, how they move (gentle, never frightening):
//   * they hover, never walk: a hand's breadth off the floor, a slow underwater bob, the hem and the scarf following it a
//     beat late. Moving, their long heron's legs fold back and trail (worked out from how fast they are carried);
//   * arms with two elbows, and four long fingers that ripple one after another like an anemone. Painting is
//     conducting, not drawing: the whole arm sways in a wave from the shoulder out, the fingers quick;
//   * colour like a cuttlefish: slow bands of colour roll over their skin when they feel something, the crest flushes
//     and the fingertips glow a little; when the two talk, a wave runs up the one, a haze of motes leaves its brow and
//     drifts along an arc to the other's, and a wave runs down that one (linkVisitors; buildPair links them;
//     src/specimens.js links the two in their jars). When you come close to one of them (the camera, that follows the
//     toy, within about 3 m), it looks at you, smiles, and a thought sets off to the other, however far apart they are;
//   * a bird's head: it holds still, then turns in quick little glances, further than a person's can, and cocks to one
//     side; the neck reaches when something interests them; big wet eyes, and a blink that is an inner lid sweeping
//     right across from the inner corner; a small mouth that smiles;
//   * a glow inside the head when they think (where the pictures' waking comes from): dim and slow in the jar, bright free.
//
// One people, two of them, easy to tell apart at any distance:
//   elder   tall and slow, lavender-grey, amber eyes; a long teal over-robe open down the front on a sand-coloured gown,
//           gold-edged, a standing collar behind the head, wide bell sleeves; a long gold scarf, a pendant; a long crest
//           that runs back over the skull and droops behind; gold and teal in its colour waves
//   young   smaller, silver-blue, a bigger head, teal eyes; a short violet smock under a painter's apron smeared with
//           paint, brushes in its pocket, sleeves rolled up to the second elbow, a red beret, a striped neckerchief,
//           leggings; a short perky crest at the back; magenta and blue in its waves
// Every fingertip is stained with paint.
//
//   import { buildVisitor, VISITORS, linkVisitors } from './visitor.js';
//   const v = buildVisitor('elder');                  // or 'young', or a VISITORS entry
//   scene.add(v.g);                                   // feet at about y 0 (they float a little above it), facing +z
//   v.live(t, { wake, think, reach, paint, lookYaw, lookPitch, lean, tilt, calm, glide, love, free }, dt);   // every frame
//     wake   0 adrift (head bowed, eyes half shut) .. 1 alert          think  the glow inside the head and at the brow
//     reach  the right hand up flat, as on the glass (0.4: cupped, as holding a mouse)
//     paint  conducting a picture onto a canvas (the left arm leads, the right follows)
//     lookYaw / lookPitch  the head's turn and nod (clamped), neck and body following a little
//     lean, tilt  the body's lean forward, the head cocked (radians)       calm  Reduce motion: slower, smaller, no flicker
//     glide  0..1, legs folded back as when carried along (optional: worked out from the figure's own motion anyway)
//     love   0..1, colour rolling over the skin (optional: from think and paint otherwise)
//     free   0..1, how bright the glow inside the head may be (optional: from wake otherwise)
//     idle   true: left to themselves, they find things to do on a slow random clock, each its own: the elder paints the air
//            (motes trailing its fingertips), turns slowly to look round, folds its hands, lifts its crest; the young one
//            bounces, leans in to a picture with its head on one side, points one out to the elder (a thought goes to it),
//            giggles (shoulders shaking, crest wiggling). v.start(name) begins one now; v.doing says which, if any
//     roam   metres: they drift about their spot within that circle, unhurried (0: stay put)
//     busy   their hands are wanted (no pointing or folding)
//     tendAt (a world point), tend 0..1, tendMode 'pocket'|'pinch'|'offer'|'stroke', tendDir (figure frame, optional):
//            the left fingertip there, the hand set for it (src/guests.js: a berry from the pocket, a finger down a mouse)
//     smile  more of a smile (0..1)
//     focus  true: intent on what it looks at (a picture it is waking, a canvas it paints), so it does not turn to the camera
//   The arms (the owner, 2026-12-08, of the two in the saucer: "some pretty whacked out arm animations"): every pose is a
//   target the bones turn toward at an easy pace (at most 2.4 rad/s, 1.3 with Reduce motion), the shoulder as a quaternion,
//   so a reach can never swing the arm round in a frame; and the elbows keep to the side they were on (reachFor).
//   Not idle and adrift (wake under about 0.4, as in a jar): slow and sad and sleepy, a long sigh now and then.
//   v.tip(k, out, f) a fingertip in the world; v.pocket(out) the young one's apron pocket in the world.
//   v.g, v.id, v.spec (spec.h: height), v.hands[0|1] (the hands' bones: -y along the fingers, +z the palm side),
//   v.brow (the glowing spot: its world position is where a thought starts), v.head, v.body, v.arms, v.eyes, v.mats.
// One skinned mesh (one draw) and two small glows each, one haze of motes for a linked pair (drawn only while a
// thought is passing), and the elder's paint motes (drawn only while it paints the air). Unlit: everything is its own
// colour (a key from above, a rim of the colour round it: green in a jar, pass rim otherwise), so it needs no light.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const VISITORS = [
  { id: 'elder', name: 'The elder', h: 1.55, skin: [0.47, 0.43, 0.64], coat: [0.06, 0.29, 0.33], gown: [0.7, 0.58, 0.38], trouser: [0.07, 0.08, 0.12], trim: [0.9, 0.68, 0.22], scarf: [0.82, 0.46, 0.12], shoe: [0.12, 0.08, 0.06], crest: [0.62, 0.42, 0.86], iris: [1.0, 0.6, 0.14], head: 1, eye: 1, long: true,
    waveA: [1.0, 0.62, 0.18], waveB: [0.16, 0.86, 0.8], paint: [[0.95, 0.72, 0.2], [0.15, 0.75, 0.72]] },
  { id: 'young', name: 'The young one', h: 1.36, skin: [0.5, 0.56, 0.74], coat: [0.4, 0.16, 0.58], apron: [0.9, 0.86, 0.75], trouser: [0.1, 0.12, 0.22], trim: [0.92, 0.86, 0.66], scarf: [0.16, 0.58, 0.62], scarf2: [0.95, 0.9, 0.8], shoe: [0.5, 0.12, 0.14], beret: [0.7, 0.1, 0.16], crest: [0.36, 0.62, 0.95], iris: [0.14, 0.86, 0.76], head: 1.1, eye: 1.1, long: false,
    waveA: [0.95, 0.3, 0.72], waveB: [0.3, 0.58, 1.0], paint: [[0.92, 0.18, 0.2], [0.98, 0.8, 0.14], [0.18, 0.42, 0.92], [0.2, 0.74, 0.36], [0.95, 0.45, 0.1]] },
];

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const g2 = (d, w) => Math.exp(-((d / w) * (d / w)));

// What a vertex is, in aK.x (the shader reads it): cloth, skin, the crest, a fingertip.
const CLOTH = 0, SKIN = 1, CREST = 2, TIP = 3;

/** The skin (and cloth) shader: a key from above and in front, a rim of `rim` round the edges, faint mottling on the skin,
 * bands of colour rolling over it (uRoll), a pulse running along the body (uPulseY, uPulseA), a glow inside the head
 * (uThink), wet eyes; the cloth below the waist swaying a little behind the bob (uSway, uLag). Inside surfaces (a sleeve's
 * mouth, under a hem) are drawn as the darker lining. aK: (what it is, gloss 0/1, height 0 at the feet .. 1 at the crown). */
export function visitorSkin(rim = [0.32, 1.15, 0.55], waveA = [1, 0.6, 0.2], waveB = [0.2, 0.85, 0.8]) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uWake: { value: 0 }, uThink: { value: 0 }, uTime: { value: 0 }, uRoll: { value: 0 }, uPulseY: { value: -1 }, uPulseA: { value: 0 },
      uRim: { value: new THREE.Color(...rim) }, uGlow: { value: new THREE.Color(0.78, 0.66, 1.25) },
      uWaveA: { value: new THREE.Color(...waveA) }, uWaveB: { value: new THREE.Color(...waveB) },
      uWaist: { value: 1 }, uHem: { value: 0.3 }, uSway: { value: 0 }, uLag: { value: 0 },
      uIris: { value: new THREE.Color(0.6, 0.5, 0.9) }, uEyeL: { value: new THREE.Matrix4() }, uEyeR: { value: new THREE.Matrix4() }, uLid: { value: new THREE.Vector3(0.7, 0.35, 0.7) },
    },
    vertexShader: /* glsl */`
      #include <common>
      #include <skinning_pars_vertex>
      attribute vec3 color; attribute vec3 aK;
      uniform float uTime; uniform float uWaist; uniform float uHem; uniform float uSway; uniform float uLag;
      varying vec3 vC; varying vec3 vN; varying vec3 vV; varying vec3 vK; varying vec3 vP;
      void main() {
        vC = color; vK = aK; vP = position;
        #include <beginnormal_vertex>
        #include <skinbase_vertex>
        #include <skinnormal_vertex>
        #include <begin_vertex>
        // the cloth below the waist: a slow ripple round the hem, and the hem a beat behind the bob
        float hf = (1.0 - step(0.5, aK.x)) * clamp((uWaist - position.y) / (uWaist - uHem), 0.0, 1.0);
        hf *= hf;
        float rr = length(position.xz);
        vec2 dir = rr > 1e-4 ? position.xz / rr : vec2(0.0);
        transformed.xz += dir * hf * uSway * (sin(atan(position.x, position.z) * 3.0 - uTime * 1.7) + 0.5 * sin(atan(position.x, position.z) * 5.0 + uTime * 1.1));
        transformed.y += hf * uLag;
        #include <skinning_vertex>
        vec4 mv = modelViewMatrix * vec4(transformed, 1.0);
        vN = normalize(normalMatrix * objectNormal); vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uWake; uniform float uThink; uniform float uTime; uniform float uRoll; uniform float uPulseY; uniform float uPulseA;
      uniform vec3 uRim; uniform vec3 uGlow; uniform vec3 uWaveA; uniform vec3 uWaveB; uniform vec3 uIris; uniform mat4 uEyeL; uniform mat4 uEyeR; uniform vec3 uLid;
      varying vec3 vC; varying vec3 vN; varying vec3 vV; varying vec3 vK; varying vec3 vP;
      float hh(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float vnoise(vec3 x) {
        vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hh(i), hh(i + vec3(1, 0, 0)), f.x), mix(hh(i + vec3(0, 1, 0)), hh(i + vec3(1, 1, 0)), f.x), f.y),
                   mix(mix(hh(i + vec3(0, 0, 1)), hh(i + vec3(1, 0, 1)), f.x), mix(hh(i + vec3(0, 1, 1)), hh(i + vec3(1, 1, 1)), f.x), f.y), f.z);
      }
      void main() {
        vec3 n = normalize(vN), v = normalize(vV);
        float code = vK.x, gloss = vK.y, h = vK.z;
        float skin = step(0.5, code), crest = step(1.5, code) * (1.0 - step(2.5, code)), tip = step(2.5, code);
        vec3 base = vC;
        if (!gl_FrontFacing) { n = -n; base *= 0.5; }      // (the lining)
        float key = 0.5 + 0.62 * max(0.0, dot(n, normalize(vec3(0.3, 0.8, 0.55))));
        float fr = pow(1.0 - max(0.0, dot(n, v)), 2.6);
        // the skin: a faint mottle, darker freckling towards the crown
        float m = vnoise(vP * 120.0) * 0.55 + vnoise(vP * 300.0) * 0.45;
        base *= 1.0 - skin * (0.06 + 0.07 * smoothstep(0.8, 1.0, h)) * smoothstep(0.5, 0.85, m);
        vec3 col = base * key * 1.1 + uRim * fr * 0.45;
        // cuttlefish: bands rolling up and over, their colour drifting between the two of its own
        float nz = vnoise(vP * 16.0 + vec3(0.0, -uTime * 0.35, 0.0));
        float band = pow(max(0.0, 0.5 + 0.5 * sin(h * 34.0 - uTime * 2.2 + nz * 4.0)), 3.0);
        vec3 wc = mix(uWaveA, uWaveB, 0.5 + 0.5 * sin(h * 8.0 + uTime * 0.6 + nz * 2.0));
        col = mix(col, wc * (0.45 + 0.75 * key), band * uRoll * (skin * 0.62 + (1.0 - skin) * 0.08));      // (the skin turns that colour: it does not light up)
        // the crest flushes: its colour comes and goes with the feeling, a little even at rest
        col = mix(col, wc * (0.55 + 0.65 * key), crest * clamp(0.16 + uRoll * 0.8, 0.0, 0.9) * (0.55 + 0.45 * band));
        col += crest * wc * (uRoll * 0.22 + uThink * 0.12);
        // a thought running along the body
        float p = exp(-pow((h - uPulseY) * 7.0, 2.0)) * uPulseA;
        vec3 pc = mix(uWaveB, uGlow, 0.45);
        col = mix(col, pc * 1.25, clamp(p * (skin * 0.85 + (1.0 - skin) * 0.45), 0.0, 1.0));
        col += pc * exp(-pow((h - uPulseY) * 18.0, 2.0)) * uPulseA * 0.3;      // (a thin line of light at its front, through the clothes too)
        // the glow inside the head
        col += uGlow * uThink * smoothstep(0.83, 0.97, h) * skin * (0.3 + 0.7 * (1.0 - fr)) * 0.45;
        col += uGlow * uWake * fr * 0.14 * skin;
        // the fingertips: pale, and a faint glow of the waves' colour
        col += tip * (wc * (0.1 + 0.55 * uRoll) + uGlow * uThink * 0.25);
        // the eyes: drawn here, smooth at any size: a coloured iris (amber, teal) on the dark of the eye, lighter below where
        // the light comes through the lens, fine fibres, a dark ring, a round pupil a little towards the nose (they look at you); wet: a bright rim where the lens turns away, two catchlights that are always there
        if (gloss > 0.5) {
          vec3 ec = vC;
          if (gloss > 0.9) {
            float sd = vP.x > 0.0 ? 1.0 : -1.0;
            vec3 q = ((vP.x > 0.0 ? uEyeR : uEyeL) * vec4(vP, 1.0)).xyz;
            vec2 ip = vec2(q.x + sd * 0.1, q.y + 0.03);
            float r = length(ip * vec2(0.95, 1.0)), edge = length(q.xy);
            vec3 dark = mix(vec3(0.035, 0.03, 0.075), uIris * 0.22, 0.45);
            vec3 ir = mix(uIris * 0.45, uIris * 1.05, smoothstep(0.6, 0.2, r)) * (0.75 + 0.45 * smoothstep(0.15, -0.45, ip.y));
            ir *= 0.88 + 0.12 * sin(atan(ip.y, ip.x) * 26.0 + r * 12.0);
            ec = mix(dark, ir, smoothstep(0.72, 0.52, r));                       // (the iris on the dark of the eye, its edge soft)
            ec = mix(ec, uIris * 0.14, smoothstep(0.46, 0.62, r) * smoothstep(0.74, 0.6, r) * 0.55);      // (its dark ring, faint)
            ec = mix(ec, vec3(0.01, 0.008, 0.02), smoothstep(0.205, 0.15, r));  // (the pupil, small)
            ec *= 1.0 - 0.35 * smoothstep(0.75, 1.0, edge);
            // the upper lid: a soft shadow over the top of the eye and a dark line along it, so it looks out from under a lid
            float ly = uLid.x - 0.1 * q.x * q.x;
            ec *= 1.0 - uLid.y * smoothstep(ly - 0.05, ly + 0.16, q.y);
            ec = mix(ec, vec3(0.02, 0.012, 0.03), uLid.z * exp(-pow((q.y - ly) / 0.045, 2.0)) * smoothstep(1.02, 0.7, abs(q.x)));
            if (gloss < 0.98) ec = mix(ec, vC, 0.62);      // (the inner lid: a milky membrane, the eye showing through)
          }
          vec3 hv = normalize(v + normalize(vec3(-0.45, 0.65, 0.6)));
          float sp = pow(max(0.0, dot(n, hv)), 90.0), sp2 = pow(max(0.0, dot(n, normalize(v + vec3(0.5, -0.25, 0.4)))), 40.0);
          float lens = pow(1.0 - max(0.0, dot(n, v)), 3.5);
          col = ec * (0.75 + 0.4 * key) + vec3(1.0) * sp * 2.0 + vec3(0.8, 0.85, 1.0) * sp2 * 0.35 + mix(uRim, vec3(0.9, 0.92, 1.0), 0.5) * lens * 0.5
              + mix(uWaveA, uWaveB, 0.5 + 0.5 * n.x) * fr * 0.15 + uGlow * uThink * 0.1;
        }
        gl_FragColor = vec4(col, 1.0);
      }`,
    side: THREE.DoubleSide,
    fog: false,
  });
}

/** The haze of a thought: tiny motes that leave one brow, drift along an arc and gather into the other. Additive.
 * (Exported for src/moonvisit.js: the same haze, sent from a brow to a picture, or to you.) */
export function thoughtHaze(n = 220) {
  const g = new THREE.BufferGeometry(), S = new Float32Array(n), O = new Float32Array(n * 3), Rn = new Float32Array(n);
  for (let i = 0; i < n; i++) { S[i] = i / n; Rn[i] = Math.random(); for (let k = 0; k < 3; k++) O[i * 3 + k] = Math.random() * 2 - 1; }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  g.setAttribute('aS', new THREE.BufferAttribute(S, 1)); g.setAttribute('aO', new THREE.BufferAttribute(O, 3)); g.setAttribute('aR', new THREE.BufferAttribute(Rn, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uH: { value: 0.3 }, uP: { value: -1 }, uSpread: { value: 0.4 }, uWide: { value: 0.06 },
      uK: { value: 0 }, uTime: { value: 0 }, uSize: { value: 0.02 }, uC1: { value: new THREE.Color(1, 1, 1) }, uC2: { value: new THREE.Color(1, 1, 1) }, uTw: { value: 1 }, uStr: { value: 0 } },
    vertexShader: /* glsl */`
      attribute float aS; attribute vec3 aO; attribute float aR;
      uniform vec3 uA; uniform vec3 uB; uniform float uH; uniform float uP; uniform float uSpread; uniform float uWide; uniform float uK;
      uniform float uTime; uniform float uSize; uniform vec3 uC1; uniform vec3 uC2; uniform float uTw; uniform float uStr;
      varying vec3 vCol; varying float vA;
      void main() {
        float ur = uP - aS * uSpread;      // (where this one is along the way)
        float on = step(0.0, ur) * step(ur, 1.06);
        float u = clamp(ur, 0.0, 1.0);
        vec3 p = mix(uA, uB, u); p.y += uH * 4.0 * u * (1.0 - u);
        vec3 T = normalize(uB - uA + vec3(0.0, 1e-4, 0.0)), N = normalize(cross(T, vec3(0.0, 1.0, 0.0)) + vec3(1e-4, 0.0, 0.0)), Bn = cross(N, T);
        float ang = aR * 6.2832 + uTime * (1.2 + aR * 1.8) * uTw + u * 11.0;
        float w = (0.015 + uWide * sin(3.14159 * u)) * (0.25 + 0.75 * abs(aO.x));
        p += (N * cos(ang) + Bn * sin(ang)) * w + aO * (0.008 + 0.03 * sin(3.14159 * u)) * (uWide * 8.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = clamp(uSize * (0.55 + 0.9 * aO.y * aO.y) * 620.0 / max(0.05, -mv.z), 1.0 + 1.5 * uStr, 26.0 + 14.0 * uStr) * on;
        gl_Position = projectionMatrix * mv;
        vCol = mix(uC1, uC2, smoothstep(0.15, 0.85, u));
        vA = on * uK * (0.55 + 0.45 * sin(uTime * (5.0 + 6.0 * aR) * uTw + aR * 40.0)) * smoothstep(0.0, 0.04, ur) * smoothstep(1.06, 0.94, ur);
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vCol; varying float vA; uniform float uStr;
      void main() { float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); a *= a;
        gl_FragColor = vec4(vCol * a * vA * (1.6 + 1.0 * uStr), a * vA * (0.55 + 0.35 * uStr)); }`,      // (uStr: far apart on a bright floor, bolder)
    // (light added over the dark, and over a bright floor the light behind dimmed a little first, so the motes show on both)
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, fog: false,
  });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 8; pts.name = 'a thought';
  return pts;
}

// Painting the air: motes left behind the fingertips, each fading over a second as it rises a little. A ring of points
// (position, and the time each was left), drawn only while the hands paint.
function paintTrail(n = 160, cA = [1, 0.6, 0.2], cB = [0.2, 0.85, 0.8]) {
  const g = new THREE.BufferGeometry(), R = new Float32Array(n);
  for (let i = 0; i < n; i++) R[i] = Math.random();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('aT', new THREE.BufferAttribute(new Float32Array(n).fill(-99), 1).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('aR', new THREE.BufferAttribute(R, 1));
  const m = new THREE.ShaderMaterial({
    uniforms: { uNow: { value: 0 }, uSize: { value: 0.03 }, uA: { value: new THREE.Color(...cA) }, uB: { value: new THREE.Color(...cB) } },
    vertexShader: /* glsl */`
      attribute float aT; attribute float aR; uniform float uNow; uniform float uSize; uniform vec3 uA; uniform vec3 uB;
      varying vec3 vCol; varying float vA;
      void main() {
        float age = uNow - aT, k = clamp(age / 1.1, 0.0, 1.0);
        vec3 p = position + vec3(sin(aR * 40.0 + age * 3.0), 3.0 + aR * 2.0, cos(aR * 33.0 + age * 2.6)) * age * 0.03;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        float on = step(0.0, age) * step(age, 1.1);
        gl_PointSize = clamp(uSize * (1.0 - 0.6 * k) * (0.6 + 0.8 * aR) * 620.0 / max(0.05, -mv.z), 1.0, 18.0) * on;
        gl_Position = projectionMatrix * mv;
        vCol = mix(uA, uB, fract(aR * 3.0 + age * 0.6)); vA = on * (1.0 - k) * (1.0 - k);
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vCol; varying float vA;
      void main() { float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); a *= a; gl_FragColor = vec4(vCol * a * vA * 1.8, a * vA * 0.5); }`,
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, fog: false,
  });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 8; pts.name = 'painting the air';
  pts.userData.k = 0; pts.userData.n = n;
  return pts;
}

// ---------------------------------------------------------------------------------------------------- geometry
// Everything is made where it stands in the figure's rest pose (its own frame: feet at y 0, facing +z), and weighted to
// the bones that move it, then merged into the one mesh.

// A tube standing upright at (x, z), rings from yTop down to yBot, radius r(y), an optional fold(θ, y) (a factor on r).
function tube(x, z, yTop, yBot, r, seg = 12, rows = 16, fold = null) {
  const pos = [], idx = [];
  for (let i = 0; i <= rows; i++) {
    const y = yTop + (yBot - yTop) * i / rows, rr = r(y);
    for (let j = 0; j <= seg; j++) { const a = j / seg * TAU, f = fold ? fold(a, y) : 1; pos.push(x + Math.sin(a) * rr * f, y, z + Math.cos(a) * rr * f); }
  }
  for (let i = 0; i < rows; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// A surface of revolution through `prof` ([r, y], top to bottom, smoothed), at the angles `angs` (or θ0..θ1 in seg
// steps), pushed out by `off`; only the part between heights y0..y1 and further out than rMin.
function revolve(prof, seg = 40, rows = 40, fold = null, θ0 = 0, θ1 = TAU, off = 0, y0 = Infinity, y1 = -Infinity, rMin = 0, angs = null) {
  const curve = new THREE.SplineCurve(prof.map(([r, y]) => new THREE.Vector2(r, y)));
  const pts = curve.getSpacedPoints(rows).filter(p => p.y <= y0 + 1e-6 && p.y >= y1 - 1e-6 && p.x >= rMin);
  const A = angs || Array.from({ length: seg + 1 }, (_, j) => θ0 + (θ1 - θ0) * j / seg), S = A.length - 1;
  const pos = [], idx = [], R = pts.length - 1;
  for (let i = 0; i <= R; i++) {
    const { x: rr, y } = pts[i];
    for (let j = 0; j <= S; j++) { const a = typeof A[j] === 'function' ? A[j](y) : A[j], f = fold ? fold(a, y) : 1, r = rr * f + off; pos.push(Math.sin(a) * r, y, Math.cos(a) * r); }
  }
  for (let i = 0; i < R; i++) for (let j = 0; j < S; j++) { const a = i * (S + 1) + j, b = a + S + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// The radius of a profile at height y (straight between its points: near enough for placing things on it).
const profR = (P, y) => { for (let i = 1; i < P.length; i++) { const [r0, y0] = P[i - 1], [r1, y1] = P[i]; if ((y <= y0 && y >= y1) || (y >= y0 && y <= y1)) return r0 + (r1 - r0) * (y - y0) / ((y1 - y0) || 1); } return P[P.length - 1][0]; };
const ball = (r, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h);
const at = (geo, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz)));

// A fin along a path: stations [{ p, up, h, t }] (a point, the way out, the fin's height there, its thickness), each a
// slim lens in section.
function fin(st, ring = 8) {
  const pos = [], idx = [], side = new THREE.Vector3(), q = new THREE.Vector3();
  st.forEach((s, i) => {
    const nxt = st[Math.min(st.length - 1, i + 1)].p, prv = st[Math.max(0, i - 1)].p;
    side.copy(nxt).sub(prv).cross(s.up).normalize();
    for (let j = 0; j <= ring; j++) { const a = j / ring * TAU; q.copy(s.p).addScaledVector(s.up, s.h * 0.5 * (1 - Math.cos(a))).addScaledVector(side, s.t * Math.sin(a) * (0.4 + 0.6 * Math.sin(Math.PI * clamp(0.5 - 0.5 * Math.cos(a))))); pos.push(q.x, q.y, q.z); }
  });
  for (let i = 0; i < st.length - 1; i++) for (let j = 0; j < ring; j++) { const a = i * (ring + 1) + j, b = a + ring + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// Weights along a chain of bones down y: joints [[yStart, bone index], ...] from the top, blended over ±bw at each joint.
function chain(joints, bw) {
  return (x, y) => {
    for (let k = 1; k < joints.length; k++) {
      const [yj, bi] = joints[k], prev = joints[k - 1][1];
      if (y > yj + bw) return [prev, 1, 0, 0];
      if (y > yj - bw) { const w = ss(yj + bw, yj - bw, y); return [prev, 1 - w, bi, w]; }
    }
    return [joints[joints.length - 1][1], 1, 0, 0];
  };
}

class Rig {
  constructor() { this.bones = []; this.parts = []; }
  bone(name, parent, x, y, z, q = null) {
    const b = new THREE.Bone(); b.name = name; b.userData.rest = new THREE.Vector3(x, y, z);
    if (parent) { parent.add(b); b.position.set(x - parent.userData.rest.x, y - parent.userData.rest.y, z - parent.userData.rest.z); } else b.position.set(x, y, z);
    if (q) b.quaternion.copy(q);      // (only for bones with no children: the rest of the rig assumes none is turned at rest)
    b.userData.i = this.bones.length; this.bones.push(b); return b;
  }
  /** o: { rgb | col(x, y, z, nx, ny, nz), bone | w(x, y, z), skin (a kind, or fn(x, y, z) of it), gloss, lo }.
   * A geometry's own `shade` attribute (per vertex, 1 = as is) darkens or lightens it. */
  add(geo, o) {
    if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i));      // (all indexed: shared corners are skinned once)
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const SHd = geo.attributes.shade || null;
    for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal') geo.deleteAttribute(k);
    const P = geo.attributes.position, N = geo.attributes.normal, n = P.count, lo = o.lo ?? 0.62;
    const c = new Float32Array(n * 3), K = new Float32Array(n * 3), si = new Float32Array(n * 4), sw = new Float32Array(n * 4);
    const bi = o.bone ? o.bone.userData.i : 0;
    for (let i = 0; i < n; i++) {
      const x = P.getX(i), y = P.getY(i), z = P.getZ(i), ny = N.getY(i);
      const f = (lo + (1 - lo) * clamp(0.6 + 0.4 * ny)) * (SHd ? SHd.getX(i) : 1), rgb = o.col ? o.col(x, y, z, N.getX(i), ny, N.getZ(i)) : o.rgb;
      c[i * 3] = rgb[0] * f; c[i * 3 + 1] = rgb[1] * f; c[i * 3 + 2] = rgb[2] * f;
      K[i * 3] = typeof o.skin === 'function' ? o.skin(x, y, z) : o.skin === true ? SKIN : (o.skin || CLOTH); K[i * 3 + 1] = o.gloss === true ? 1 : (o.gloss || 0); K[i * 3 + 2] = y;
      const w = o.w ? o.w(x, y, z) : [bi, 1, 0, 0];
      si[i * 4] = w[0]; sw[i * 4] = w[1]; si[i * 4 + 1] = w[2]; sw[i * 4 + 1] = w[3];
    }
    geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); geo.setAttribute('aK', new THREE.BufferAttribute(K, 3));
    geo.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    this.parts.push(geo); return geo;
  }
}

// The head, as a point for each direction from its middle (unit size: about 2.4 wide, 2.5 tall), and a shade there:
// a tall cranium swept back, a gentle brow ridge over deep sockets for big eyes set low, soft flat cheek planes, a
// narrow face to a small chin, a ridge down the crown for the crest.
const EYE_DIR = sd => new THREE.Vector3(sd * 0.54, -0.1, 0.84).normalize();
const _e = [EYE_DIR(-1), EYE_DIR(1)];
function headPoint(n0) {
  let x = n0.x, y = n0.y, z = n0.z, shade = 1;
  const push = k => { x += n0.x * k; y += n0.y * k; z += n0.z * k; };
  // sockets (in along the normal before anything else moves), and the shadow in them
  for (const e of _e) { const d = n0.distanceTo(e); push(-0.17 * g2(d, 0.34)); shade *= 1 - 0.3 * g2(d, 0.42); }
  // the brow ridge: a soft shelf over each eye, meeting over the nose, catching the light on top
  const ry = 0.2 + 0.1 * Math.abs(n0.x), front = ss(0.45, 0.85, n0.z) * g2(n0.x, 0.78);
  const ridge = g2(n0.y - ry, 0.085) * front;
  push(0.055 * ridge); shade *= 1 + 0.14 * ridge * ss(ry - 0.05, ry + 0.06, n0.y);
  // a little bridge between the eyes
  push(0.03 * g2(n0.x, 0.1) * g2(n0.y + 0.02, 0.18) * ss(0.7, 0.95, n0.z));
  // the crown: taller, swept back
  if (y > 0) { const u = y; y *= 1 + 0.34 * u; z -= 0.3 * u * u * (0.6 - 0.4 * z); x *= 1 - 0.06 * u; }
  // the face: narrowing to a small chin, a little longer
  if (y < 0) { const u = -y; x *= 1 - 0.46 * Math.pow(u, 1.25); z *= 1 - 0.12 * u; y *= 1.12; z += 0.06 * u * u; }
  // cheekbones, and the flat plane under them (a touch lighter: it faces the light)
  const cheek = g2(n0.y + 0.2, 0.2) * ss(0.2, 0.7, n0.z);
  x *= 1 + 0.07 * cheek;
  const plane = g2(n0.y + 0.36, 0.16) * g2(Math.abs(n0.x) - 0.42, 0.18) * ss(0.3, 0.7, n0.z);
  z -= 0.04 * plane; shade *= 1 + 0.1 * plane;
  // a soft ridge down the crown, back towards the crest
  if (n0.y > 0.1) { const k = 0.035 * g2(n0.x, 0.09) * ss(0.1, 0.7, n0.y) * ss(0.4, -0.4, n0.z); y += k * 0.7; z -= k * 0.4; }
  // shadow under the jaw and round the back
  shade *= 1 - 0.28 * ss(-0.45, -0.9, n0.y) - 0.08 * ss(0.1, -0.8, n0.z);
  return [x, y, z, shade];
}
function headGeo(seg = 64) {
  const g = new THREE.SphereGeometry(1, seg, (seg * 0.8) | 0), P = g.attributes.position, v = new THREE.Vector3(), sh = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); const [x, y, z, s] = headPoint(v); P.setXYZ(i, x, y, z); sh[i] = s; }
  g.setAttribute('shade', new THREE.BufferAttribute(sh, 1));
  g.computeVertexNormals(); return g;
}

/** One visitor. `who`: 'elder' | 'young' | a VISITORS entry. opts.rim: the colour round their edges (the jar's green by default). */
export function buildVisitor(who = 'elder', opts = {}) {
  const V = typeof who === 'string' ? (VISITORS.find(q => q.id === who) || VISITORS[0]) : who;
  const s = V.h / 1.55, hs = V.head, skinC = V.skin, R = new Rig();
  const mat = visitorSkin(opts.rim, V.waveA || [1, 0.6, 0.2], V.waveB || [0.2, 0.85, 0.8]);
  const pale = mix(skinC, [0.86, 0.88, 0.95], 0.35), deep = mix(skinC, [0.12, 0.08, 0.22], 0.35);
  const skinCol = (x, y, z, nx, ny, nz) => mix(skinC, pale, 0.25 * clamp(nz) * ss(1.25 * s, 1.4 * s, y));      // (lighter where the face turns to you)
  const dabs = V.paint || [];
  let pocketAt = null;      // (the young one's apron pocket, figure space: where the berries are kept)

  // ---- the bones (rest: standing, arms hanging, legs straight; then posed every frame)
  const WAIST = (V.long ? 0.95 : 0.98) * s;
  const hips = R.bone('hips', null, 0, WAIST, 0);
  const spine = R.bone('spine', hips, 0, WAIST, 0);
  const skirt = R.bone('skirt', hips, 0, WAIST, 0);
  const neckB = R.bone('neck', spine, 0, 1.2 * s, 0);
  const scarfB = R.bone('scarf', spine, 0, 1.19 * s, 0.02 * s);
  const HEADY = 1.31 * s;
  const headB = R.bone('head', neckB, 0, HEADY, 0.005 * s);
  const arms = [], e1s = [], e2s = [], hands = [], fingers = [], legs = [];
  const SH = 1.13 * s, L1 = 0.165 * s, L2 = 0.15 * s, L3 = 0.14 * s;
  const FSP = 0.0165 * s, FL = [0.125, 0.142, 0.138, 0.12];      // (the fingers: apart, and long)
  for (const sd of [-1, 1]) {
    const x = sd * 0.15 * s;
    const a = R.bone('shoulder' + sd, spine, x, SH, 0), e1 = R.bone('elbow' + sd, a, x, SH - L1, 0), e2 = R.bone('elbow2' + sd, e1, x, SH - L1 - L2, 0);
    const h = R.bone('hand' + sd, e2, x, SH - L1 - L2 - L3, 0);
    arms.push(a); e1s.push(e1); e2s.push(e2); hands.push(h);
    const fs = [];
    for (let f = 0; f < 4; f++) {
      const fx = x + (f - 1.5) * FSP, y0 = h.userData.rest.y - 0.058 * s, L = FL[f] * s;
      const f0 = R.bone(`f${sd}${f}a`, h, fx, y0, 0.002 * s), f1 = R.bone(`f${sd}${f}b`, f0, fx, y0 - L * 0.4, 0.002 * s), f2 = R.bone(`f${sd}${f}c`, f1, fx, y0 - L * 0.72, 0.002 * s);
      fs.push([f0, f1, f2]);
    }
    fingers.push(fs);
    const lx = sd * 0.062 * s;
    const hip = R.bone('hip' + sd, hips, lx, 0.62 * s, 0), knee = R.bone('knee' + sd, hip, lx, 0.44 * s, 0), ankle = R.bone('ankle' + sd, knee, lx, 0.25 * s, 0), toe = R.bone('toe' + sd, ankle, lx, 0.075 * s, 0.004 * s);
    legs.push({ hip, knee, ankle, toe });
  }
  const I = b => b.userData.i;

  // ---- the head
  const hr = 0.123 * s * hs, HC = new THREE.Vector3(0, HEADY + 0.112 * s * hs, 0.012 * s), HSC = new THREE.Vector3(hr, hr * 1.02, hr * 0.98);
  const surf = (dx, dy, dz, out = 0) => { const n0 = new THREE.Vector3(dx, dy, dz).normalize(), [x, y, z] = headPoint(n0); return new THREE.Vector3(x, y, z).multiply(HSC).add(HC).addScaledVector(n0, out * hr); };
  R.add(at(headGeo(), HC.x, HC.y, HC.z, 0, 0, 0, HSC.x, HSC.y, HSC.z), { col: (x, y, z, nx, ny, nz) => mix(skinC, pale, 0.3 * clamp(nz) * ss(HC.y + 0.04 * s, HC.y - 0.06 * s, y)), bone: headB, skin: SKIN, lo: 0.72 });
  const top = HC.y + hr * 1.02 * 1.34;      // (the crown: the height the colour waves are measured against)
  // the eyes: large almonds in the sockets, tilted up at the outer corner; a wet lens over a coloured iris (amber, teal)
  // and a dark pupil; a soft lid fold above, a pale wet rim below; an inner lid at each inner corner that sweeps across
  const eyes = [], lids = [], er = 0.05 * s * hs * Math.sqrt(V.eye), EA = [1.12, 0.84, 0.5];
  for (const sd of [-1, 1]) {
    const dir = EYE_DIR(sd);
    const c = HC.clone().add(new THREE.Vector3(dir.x * hr * 0.78, dir.y * hr * 1.02 * 0.82, dir.z * hr * 0.98 * 0.76));
    const yaw = Math.atan2(dir.x, dir.z), roll = -sd * 0.42, E = new THREE.Euler(0, yaw, roll, 'YXZ'), Q = new THREE.Quaternion().setFromEuler(E);
    const eb = R.bone('eye' + sd, headB, c.x, c.y, c.z); eyes.push(eb);
    const toLocal = new THREE.Matrix4().compose(c, Q, new THREE.Vector3(er * EA[0], er * EA[1], er * EA[2])).invert();
    mat.uniforms[sd > 0 ? 'uEyeR' : 'uEyeL'].value.copy(toLocal); mat.uniforms.uIris.value.setRGB(...(V.iris || [0.6, 0.5, 0.9])); mat.uniforms.uLid.value.set(...(V.long ? [0.4, 0.62, 1.0] : [0.62, 0.4, 0.8]));
    const irisC = V.iris || [0.6, 0.5, 0.9];
    R.add(at(ball(1, 36, 24), c.x, c.y, c.z, 0, yaw, roll, er * EA[0], er * EA[1], er * EA[2]), { rgb: irisC, bone: eb, gloss: true, lo: 1 });
    // a soft fold of lid over the top of it, a pale wet rim under it
    R.add(at(new THREE.TorusGeometry(1, 0.08, 6, 28, Math.PI), c.x, c.y + er * 0.05, c.z, -0.22, yaw, roll, er * EA[0] * 1.06, er * EA[1] * 1.05, er * 0.62), { rgb: mix(skinC, deep, 0.25), bone: eb, skin: SKIN });
    R.add(at(new THREE.TorusGeometry(1, 0.045, 5, 24, Math.PI).rotateZ(Math.PI), c.x, c.y - er * 0.02, c.z, 0.2, yaw, roll, er * EA[0] * 1.02, er * EA[1] * 1.02, er * 0.6), { rgb: mix(pale, [0.95, 0.95, 1], 0.4), bone: eb, skin: SKIN, lo: 1 });
    // the inner lid: a milky shell over the front of the eye, gathered at the inner corner, swept across to blink (its
    // bone turned as the eye is, so it sweeps along the eye and not into it)
    const inner = new THREE.Vector3(-sd * er * EA[0] * 1.02, 0, 0).applyEuler(E).add(c);
    const lb = R.bone('lid' + sd, eb, inner.x, inner.y, inner.z, Q); lids.push(lb);
    R.add(at(new THREE.SphereGeometry(1, 20, 12, 0, Math.PI), c.x, c.y, c.z, 0, yaw, roll, er * EA[0] * 1.03, er * EA[1] * 1.03, er * EA[2] * 1.05), { rgb: mix(skinC, [0.8, 0.82, 0.95], 0.4), bone: lb, gloss: 0.95, lo: 1 });
  }
  // the nose: two faint slits
  for (const sd of [-1, 1]) { const p = surf(sd * 0.1, -0.44, 0.9, -0.004); R.add(at(ball(1, 8, 6), p.x, p.y, p.z, -0.4, sd * 0.3, sd * 0.5, 0.0045 * s * hs, 0.0016 * s * hs, 0.003 * s), { rgb: mix(deep, [0, 0, 0], 0.4), bone: headB }); }
  // the mouth: small, a lip line on its own bone that curls into a smile (scale.y), a pale lower lip
  const mp = surf(0, -0.7, 0.72, -0.01);
  const mouth = R.bone('mouth', headB, mp.x, mp.y + 0.006 * s * hs, mp.z);
  R.add(at(new THREE.TorusGeometry(0.019 * s * hs, 0.0036 * s, 6, 16, Math.PI * 0.62).rotateZ(Math.PI * 1.19), mp.x, mp.y + 0.006 * s * hs, mp.z, 0.55), { rgb: [0.14, 0.04, 0.16], bone: mouth });
  R.add(at(new THREE.TorusGeometry(0.009 * s * hs, 0.0028 * s, 5, 12, Math.PI * 0.5).rotateZ(Math.PI * 1.25), mp.x, mp.y - 0.002 * s * hs, mp.z - 0.002 * s, 0.55, 0, 0, 1, 0.6, 1), { rgb: mix(pale, V.crest, 0.25), bone: mouth, skin: SKIN });
  // the crest: a fin along the skull. The elder's long, over the crown and drooping down behind on a bone of its own;
  // the young one's short and perky at the back of the head (its beret is on top)
  const crestB = R.bone('crest', headB, 0, HC.y - 0.2 * hr, HC.z - hr * 0.95);
  {
    const st = [], crestCol = mix(skinC, V.crest || [0.6, 0.4, 0.9], 0.6), T = s * hs;
    const from = V.long ? 0.55 : -0.85, to = V.long ? -2.15 : -2.0, n = 18;
    for (let i = 0; i <= n; i++) {
      const u = i / n, a = from + (to - from) * u, d = new THREE.Vector3(0, Math.cos(a), Math.sin(a));
      const p = surf(d.x, d.y, d.z, -0.03), up = p.clone().sub(HC).normalize();
      const hgt = V.long ? (0.005 + 0.05 * Math.sin(Math.PI * Math.pow(u, 0.7))) * T : (0.003 + 0.064 * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.55)), 1.5)) * T;
      st.push({ p, up, h: hgt, t: 0.0045 * T });
    }
    if (V.long) {      // on past the skull, down behind, a long soft droop
      const last = st[st.length - 1].p.clone();
      for (let i = 1; i <= 9; i++) { const u = i / 9; const p = last.clone().add(new THREE.Vector3(0, -0.2 * u * T, -0.03 * T * Math.sin(Math.PI * u * 0.8) - 0.012 * u * T)); st.push({ p, up: new THREE.Vector3(0, -0.45, -1).normalize(), h: (0.045 * (1 - u) + 0.008) * T, t: (0.0045 - 0.002 * u) * T }); }
    }
    const yC = crestB.userData.rest.y;
    R.add(fin(st), { col: (x, y, z) => mix(crestCol, mix(crestCol, [1, 1, 1], 0.25), ss(HC.y, top, y)), w: V.long ? (x, y) => { const k = ss(yC + 0.02 * s, yC - 0.05 * s, y); return [I(headB), 1 - k, I(crestB), k]; } : () => [I(crestB), 1, 0, 0], skin: CREST, lo: 0.8 });
  }
  if (V.beret) {      // a red beret, pulled to one side, its stalk
    R.add(at(ball(1, 26, 14), -0.03 * s, HC.y + hr * 1.12, HC.z - 0.012 * s, 0.1, 0, 0.26, hr * 1.04, hr * 0.34, hr * 1.06), { rgb: V.beret, bone: headB });
    R.add(at(new THREE.TorusGeometry(hr * 0.84, 0.007 * s, 6, 30).rotateX(Math.PI / 2), -0.024 * s, HC.y + hr * 1.02, HC.z - 0.01 * s, 0.1, 0, 0.26), { rgb: mix(V.beret, [0, 0, 0], 0.35), bone: headB });
    R.add(at(new THREE.CylinderGeometry(0.004 * s, 0.006 * s, 0.026 * s, 6), -0.06 * s, HC.y + hr * 1.46, HC.z - 0.012 * s, 0.1, 0, 0.26), { rgb: V.beret, bone: headB });
  }

  // ---- the neck: slender, a little long; it reaches when they are interested
  R.add(tube(0, 0.004 * s, 1.17 * s, HEADY + 0.06 * s, y => (0.023 + 0.006 * ss(1.26 * s, 1.17 * s, y)) * s, 14, 14), { col: skinCol, w: chain([[2, I(spine)], [1.22 * s, I(neckB)], [HEADY + 0.01 * s, I(headB)]], 0.03 * s), skin: SKIN });

  // ---- the clothes: the elder's gown and open over-robe, the young one's smock and apron; folds deepen to the hem
  const robeW = (x, y) => { const w = ss(WAIST + 0.05 * s, WAIST - 0.07 * s, y); return [I(spine), 1 - w, I(skirt), w]; };
  const back = (c, x, z) => mix(c, [0, 0, 0], 0.18 * ss(0.4, 1, Math.cos(Math.atan2(x, z) - Math.PI)));      // (the back in its own shade)
  let HEM;
  if (V.long) {
    // the gown: sand, finely pleated
    const G = [[0, 1.215], [0.048, 1.205], [0.1, 1.185], [0.142, 1.16], [0.152, 1.12], [0.138, 1.05], [0.126, 0.97], [0.13, 0.9], [0.142, 0.74], [0.155, 0.56], [0.164, 0.4], [0.168, 0.36], [0.11, 0.365], [0, 0.37]].map(([r, y]) => [r * s, y * s]);
    const pleat = (a, y) => 1 + (0.012 + 0.03 * ss(WAIST, 0.36 * s, y)) * Math.sin(22 * a) ;
    R.add(revolve(G, 88, 56, pleat), { col: (x, y, z) => back(mix(V.gown, mix(V.gown, [1, 1, 1], 0.12), 0.5 + 0.5 * Math.sin(22 * Math.atan2(x, z))), x, z), w: robeW });
    R.add(revolve(G, 88, 600, pleat, 0, TAU, 0.0025 * s, 0.39 * s, 0.36 * s, 0.12 * s), { rgb: V.trim, w: robeW });
    // the over-robe: teal, flared, open down the front, its edges turned back and gold, longer than the gown
    const O = [[0.05, 1.24], [0.1, 1.215], [0.15, 1.18], [0.176, 1.135], [0.172, 1.06], [0.162, 0.98], [0.17, 0.9], [0.192, 0.74], [0.218, 0.56], [0.244, 0.41], [0.258, 0.322], [0.26, 0.31]].map(([r, y]) => [r * s, y * s]);
    HEM = 0.31 * s;
    const open = y => 0.2 + 0.42 * ss(1.2 * s, 0.4 * s, y);
    const A = [];
    for (const d of [0, 0.03, 0.06, 0.1]) A.push(y => open(y) + d);
    for (let j = 1; j < 72; j++) A.push(y => open(y) + 0.1 + (TAU - 2 * open(y) - 0.2) * j / 72);
    for (const d of [0.1, 0.06, 0.03, 0]) A.push(y => TAU - open(y) - d);
    const ofold = (a, y) => {
      const k = ss(WAIST, HEM, y), w = 0.012 + 0.1 * k, e = Math.min(a, TAU - a) - open(y);
      return 1 + w * (0.55 * Math.sin(7 * a + 0.9) + 0.3 * Math.sin(12 * a + 2.1) + 0.16 * Math.sin(19 * a + 0.3)) + 0.06 * ss(0.12, 0, e) * ss(1.2 * s, 1.0 * s, y);      // (folds; the edges turned back)
    };
    const ocol = (x, y, z) => { const a = Math.atan2(x, z), e = Math.abs(a) - open(y); let c = V.coat; if (e < 0.075 || y < HEM + 0.028 * s) c = V.trim; else c = mix(c, mix(V.coat, [1, 1, 1], 0.08), 0.5 + 0.5 * Math.sin(7 * a + 0.9)); return back(c, x, z); };
    R.add(revolve(O, 0, 64, ofold, 0, TAU, 0.006 * s, Infinity, -Infinity, 0, A), { col: ocol, w: robeW });
    // the standing collar: up behind the head, flared, its gold lip
    const C = [[0.108, 1.36], [0.092, 1.3], [0.075, 1.24], [0.07, 1.2]].map(([r, y]) => [r * s, y * s]);
    R.add(revolve(C, 40, 10, null, Math.PI - 2.1, Math.PI + 2.1), { col: (x, y) => y > 1.345 * s ? V.trim : V.coat, bone: spine });
  } else {
    // the smock: violet, knitted, a trapeze to above the knee
    const P = [[0, 1.21], [0.048, 1.2], [0.1, 1.18], [0.14, 1.155], [0.152, 1.11], [0.14, 1.04], [0.134, 0.97], [0.143, 0.88], [0.16, 0.76], [0.18, 0.64], [0.19, 0.585], [0.13, 0.59], [0, 0.595]].map(([r, y]) => [r * s, y * s]);
    HEM = 0.585 * s;
    const fold = (a, y) => { const k = ss(WAIST, HEM, y), w = 0.012 + 0.06 * k; return 1 + w * (0.55 * Math.sin(7 * a + 0.9) + 0.3 * Math.sin(12 * a + 2.1)) + 0.006 * Math.sin(64 * a) * ss(1.12 * s, 1.08 * s, y); };
    R.add(revolve(P, 80, 56, fold), { col: (x, y, z) => back(y < HEM + 0.024 * s ? V.trim : V.coat, x, z), w: robeW });
    R.add(tube(0, 0.002 * s, 1.215 * s, 1.17 * s, () => 0.05 * s, 26, 3), { rgb: V.trim, bone: spine });      // (its neckband)
    // the painter's apron: canvas, bib to hem across the front, smeared with paint
    const AP = 0.86, apY0 = 1.1 * s, apY1 = HEM + 0.035 * s;
    const strokes = []; for (let i = 0; i < 11; i++) strokes.push({ u: (hash(i, 1) - 0.5) * 0.24 * s, v: apY1 + 0.03 * s + hash(i, 2) * (apY0 - apY1 - 0.08 * s), ang: (hash(i, 3) - 0.5) * 1.6, L: (0.02 + 0.035 * hash(i, 4)) * s, W: (0.006 + 0.007 * hash(i, 5)) * s, c: dabs[i % dabs.length] });
    const apCol = (x, y, z) => {
      const a = Math.atan2(x, z), u = a * 0.16 * s; let c = V.apron;
      for (const k of strokes) { const du = u - k.u, dv = y - k.v, al = du * Math.cos(k.ang) + dv * Math.sin(k.ang), ac = -du * Math.sin(k.ang) + dv * Math.cos(k.ang); if (Math.abs(al) < k.L && Math.abs(ac) < k.W * (1 - 0.6 * (al / k.L) ** 2)) c = mix(c, k.c, 0.92); }
      if (Math.abs(a) > AP - 0.05 || y > apY0 - 0.008 * s) c = mix(c, [0.5, 0.42, 0.3], 0.35);      // (its stitched edge)
      return c;
    };
    R.add(revolve(P, 44, 220, fold, -AP, AP, 0.006 * s, apY0, apY1), { col: apCol, w: robeW });
    // its strap round the neck, its ties at the back
    R.add(at(new THREE.TorusGeometry(0.078 * s, 0.0045 * s, 5, 34).rotateX(Math.PI / 2), 0, 1.15 * s, 0.018 * s, 0.5), { rgb: V.apron, bone: spine });
    for (const sd of [-1, 1]) R.add(at(new THREE.TorusGeometry(0.018 * s, 0.004 * s, 5, 14), sd * 0.02 * s, WAIST + 0.02 * s, -profR(P, WAIST) - 0.012 * s, 0, 0, sd * 0.6, 1, 0.6, 1), { rgb: V.apron, bone: spine });
    // the pocket, and brushes in it
    const pa0 = -0.62, pa1 = -0.18, py0 = 0.86 * s, py1 = 0.76 * s;      // (on the left: the right hand holds the mouse, the left fetches it a berry)
    { const r = profR(P, 0.83 * s) + 0.014 * s; pocketAt = new THREE.Vector3(Math.sin(-0.4) * r, 0.84 * s, Math.cos(-0.4) * r); }
    R.add(revolve(P, 12, 80, fold, pa0, pa1, 0.0105 * s, py0, py1), { col: (x, y) => y > py0 - 0.008 * s ? mix(V.apron, [0.45, 0.36, 0.26], 0.4) : mix(V.apron, [0.6, 0.52, 0.4], 0.18), w: robeW });
    [[-0.27, 0.075, [0.62, 0.38, 0.18]], [-0.4, 0.09, [0.85, 0.15, 0.18]], [-0.52, 0.07, [0.18, 0.36, 0.8]]].forEach(([a, L, hc], i) => {
      const r = profR(P, py0) + 0.012 * s, bx = Math.sin(a) * r, bz = Math.cos(a) * r, by = py0 - 0.025 * s, tilt = (1 - i) * 0.18;
      R.add(at(new THREE.CylinderGeometry(0.0032 * s, 0.0042 * s, L * s, 6).translate(0, L * s / 2, 0), bx, by, bz, 0, 0, tilt), { rgb: hc, w: robeW });
      const ty = by + L * s, tx = bx - Math.sin(tilt) * L * s;
      R.add(at(new THREE.CylinderGeometry(0.0045 * s, 0.0036 * s, 0.012 * s, 6), tx, ty + 0.006 * s, bz, 0, 0, tilt), { rgb: [0.75, 0.75, 0.78], w: robeW });
      R.add(at(new THREE.ConeGeometry(0.005 * s, 0.018 * s, 6), tx - Math.sin(tilt) * 0.02 * s, ty + 0.021 * s, bz, 0, 0, tilt), { rgb: dabs[(i + 1) % dabs.length], w: robeW });
    });
  }
  // the scarf round the neck; its ends hang from a bone of their own that lags the bob
  {
    const sc = (x, y, z) => { if (!V.scarf2) return V.scarf; return Math.floor((Math.atan2(x, z) + 7) * 2.5 + y * 120) % 2 ? V.scarf : V.scarf2; };
    R.add(at(new THREE.TorusGeometry((V.long ? 0.074 : 0.068) * s, (V.long ? 0.028 : 0.022) * s, 10, 28).rotateX(Math.PI / 2), 0, 1.192 * s, 0.006 * s, -0.12), { col: sc, bone: spine });
    const ribbon = (x0, y0, z0, len, wid, lean, side, back = false) => {
      const g = new THREE.BoxGeometry(wid, len, 0.012 * s, 1, 20, 1), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i), u = (len / 2 - y) / len; p.setZ(i, p.getZ(i) + 0.012 * s * Math.sin(u * 6.5) + (back ? -1 : 1) * 0.05 * s * u * u); p.setX(i, p.getX(i) + side * 0.012 * s * u); }
      g.computeVertexNormals(); at(g, x0, y0 - len / 2, z0, lean, back ? Math.PI : 0, side * 0.06);
      const stripe = (x, y) => V.scarf2 && Math.floor((y0 - y) / (0.04 * s)) % 2 ? V.scarf2 : V.scarf;
      const W = (x, y) => { const u = ss(y0 - 0.03 * s, y0 - 0.2 * s, y); return [I(spine), 1 - u, I(scarfB), u]; };
      R.add(g, { col: stripe, w: W });
      for (let k = 0; k < 5; k++) R.add(at(new THREE.CylinderGeometry(0.0022 * s, 0.0015 * s, 0.035 * s, 4), x0 + (k - 2) * wid / 5 + side * 0.012 * s, y0 - len - 0.016 * s, z0 + (back ? -1 : 1) * 0.055 * s, lean), { rgb: V.long ? V.trim : V.scarf2 || V.scarf, w: W });
    };
    if (V.long) { ribbon(0.05 * s, 1.17 * s, 0.13 * s, 0.5 * s, 0.06 * s, 0.05, 1); ribbon(-0.08 * s, 1.2 * s, -0.11 * s, 0.46 * s, 0.054 * s, -0.12, -1, true); }
    else ribbon(-0.05 * s, 1.16 * s, 0.125 * s, 0.16 * s, 0.045 * s, 0.1, -1);
  }
  if (V.long) {      // the pendant: a gold ring on two thin cords, a stone in it that holds a little light
    R.add(at(new THREE.TorusGeometry(0.024 * s, 0.0048 * s, 8, 26), 0, 0.99 * s, 0.144 * s, -0.12), { rgb: V.trim, bone: spine, lo: 0.85 });
    R.add(at(ball(0.014 * s, 14, 10), 0, 0.99 * s, 0.144 * s, 0, 0, 0, 1, 1, 0.6), { rgb: [1.6, 1.15, 0.5], bone: spine, gloss: 0.75, lo: 1 });
    for (const sd of [-1, 1]) R.add(at(new THREE.CylinderGeometry(0.0018 * s, 0.0018 * s, 0.2 * s, 4), sd * 0.033 * s, 1.09 * s, 0.152 * s, -0.16, 0, -sd * 0.3), { rgb: V.trim, bone: spine });
  }

  // ---- the arms: a sleeve down the bones (two elbows): the elder's wide at the wrist with a gold cuff, the young one's
  // rolled up past the second elbow; a slender wrist, a palm, four long fingers of three joints, pale tips
  arms.forEach((a, k) => {
    const sd = k ? 1 : -1, x = a.userData.rest.x, e1 = e1s[k], e2 = e2s[k], h = hands[k], yH = h.userData.rest.y, yE2 = e2.userData.rest.y;
    const W = chain([[9, I(a)], [e1.userData.rest.y, I(e1)], [yE2, I(e2)]], 0.03 * s);
    const sEnd = V.long ? yH + 0.012 * s : yE2 - 0.035 * s;
    const sleeveR = V.long ? y => (0.034 + 0.05 * Math.pow(ss(SH - 0.12 * s, sEnd, y), 1.6)) * s : y => (0.035 - 0.003 * ss(SH, sEnd, y)) * s;
    const sfold = (q, y) => 1 + 0.06 * Math.sin(5 * q + y * 40) * ss(SH, sEnd, y);
    R.add(tube(x, 0, SH + 0.025 * s, sEnd, sleeveR, 20, 30, sfold), { col: (px, py, pz) => back(V.coat, px - x, pz), w: W });
    R.add(at(ball(0.036 * s, 16, 12), x * 0.96, SH - 0.006 * s, 0, 0, 0, 0, 1, 0.9, 1), { rgb: V.coat, w: () => [I(spine), 0.45, I(a), 0.55] });      // (the shoulder)
    if (V.long) R.add(tube(x, 0, sEnd + 0.02 * s, sEnd, y => sleeveR(sEnd) * 1.03 + 0.0015 * s, 24, 3, sfold), { rgb: V.trim, w: W });      // (the cuff: a band round the sleeve's mouth)
    else {
      R.add(at(new THREE.TorusGeometry(0.035 * s, 0.009 * s, 8, 22).rotateX(Math.PI / 2), x, sEnd + 0.004 * s, 0), { rgb: mix(V.coat, [1, 1, 1], 0.1), w: W });      // (rolled up)
      R.add(tube(x, 0, sEnd + 0.01 * s, yH + 0.02 * s, y => (0.0145 + 0.003 * ss(yH, sEnd, y)) * s, 12, 16), { col: skinCol, w: chain([[9, I(e1)], [yE2, I(e2)], [yH + 0.004 * s, I(h)]], 0.012 * s), skin: SKIN });      // (the bare forearm)
    }
    R.add(tube(x, 0, yH + 0.03 * s, yH - 0.02 * s, () => 0.0155 * s, 12, 6), { col: skinCol, w: chain([[9, I(e2)], [yH + 0.002 * s, I(h)]], 0.012 * s), skin: SKIN });
    R.add(at(ball(1, 18, 12), x, yH - 0.034 * s, 0.002 * s, 0, 0, 0, 0.036 * s, 0.04 * s, 0.015 * s), { col: skinCol, bone: h, skin: SKIN, lo: 0.75 });
    fingers[k].forEach((f, j) => {
      const [f0, f1, f2] = f, fx = f0.userData.rest.x, y0 = f0.userData.rest.y + 0.012 * s, len = FL[j] * s + 0.012 * s;
      const tip = y0 - len, stain = dabs.length ? dabs[(j + k) % dabs.length] : skinC, tipC = mix(pale, [1, 1, 1], 0.25);
      const fc = (x, y, z) => y < tip + 0.02 * s ? mix(tipC, stain, 0.45 * ss(tip + 0.02 * s, tip + 0.004 * s, y)) : mix(skinC, deep, 0.25 * g2(y - f1.userData.rest.y, 0.004 * s) + 0.25 * g2(y - f2.userData.rest.y, 0.004 * s));
      const fk = (x, y) => y < tip + 0.022 * s ? TIP : SKIN;
      R.add(tube(fx, 0.002 * s, y0, tip, y => (0.0074 - 0.0026 * ss(y0, tip, y)) * s * (1 + 0.14 * g2(y - f1.userData.rest.y, 0.005 * s) + 0.12 * g2(y - f2.userData.rest.y, 0.005 * s)), 9, 20),
        { col: fc, w: chain([[9, I(f0)], [f1.userData.rest.y, I(f1)], [f2.userData.rest.y, I(f2)]], 0.006 * s), skin: fk, lo: 0.8 });
      R.add(at(ball(0.0052 * s, 10, 8), fx, tip, 0.002 * s), { rgb: mix(tipC, stain, 0.5), bone: f2, skin: TIP, lo: 0.9 });
    });
  });

  // ---- the legs: a heron's, bare (the young one's in leggings), the joints a little knobbly, scaled below the knee;
  // long feet of three toes and one behind
  legs.forEach(({ hip, knee, ankle, toe }, k) => {
    const x = hip.userData.rest.x, yA = ankle.userData.rest.y, yK = knee.userData.rest.y, yT = toe.userData.rest.y;
    const legCol = (px, y) => {
      if (!V.long && y > yA + 0.02 * s) return mix(V.trouser, V.trim, Math.floor(y / (0.03 * s)) % 2 ? 0 : 0.1);
      return mix(skinC, deep, y < yK ? 0.22 * (0.5 + 0.5 * Math.sin(y / s * 260)) : 0);
    };
    const knob = (y, yj, a) => a * g2(y - yj, 0.014 * s);
    R.add(tube(x, 0, 0.66 * s, yT, y => (0.012 + 0.016 * ss(yK, 0.66 * s, y) + 0.003 * ss(yT, yA, y) + knob(y, yK, 0.005) + knob(y, yA, 0.006)) * s, 12, 40),
      { col: legCol, w: chain([[9, I(hip)], [yK, I(knee)], [yA, I(ankle)], [yT + 0.004 * s, I(toe)]], 0.018 * s), skin: V.long ? SKIN : (x2, y) => (y > yA + 0.02 * s ? CLOTH : SKIN) });
    R.add(at(ball(0.0145 * s, 12, 8), x, yT, 0.002 * s), { col: legCol, w: () => [I(ankle), 0.5, I(toe), 0.5], skin: SKIN });
    for (const [ang, L] of [[-0.48, 0.07], [0, 0.085], [0.48, 0.07], [Math.PI, 0.035]]) {
      const g = new THREE.CylinderGeometry(0.0055 * s, 0.0022 * s, L * s, 7, 6); g.translate(0, -L * s / 2, 0); g.rotateX(-Math.PI / 2 + 0.25); g.rotateY(ang);
      R.add(at(g, x, yT, 0.002 * s), { col: () => mix(skinC, deep, 0.3), bone: toe, skin: SKIN });
    }
  });

  // ---- one mesh of it all, on its skeleton
  for (const p of R.parts) { const K = p.attributes.aK; for (let i = 0; i < K.count; i++) K.setZ(i, K.getZ(i) / top); }
  const geo = mergeGeometries(R.parts); for (const p of R.parts) p.dispose();
  const g = new THREE.Group(); g.name = 'visitor: ' + V.id;
  const mesh = new THREE.SkinnedMesh(geo, mat); mesh.name = 'visitor body'; g.add(mesh);
  mesh.add(hips); mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(R.bones));
  mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.8 * s, 0), 1.1 * s);      // (posed and floating, never further than this)
  mesh.computeBoundingSphere = () => mesh.boundingSphere;
  const restY = { hips: hips.position.y, head: headB.position.y };
  // who is close: the camera (it follows the toy) as it draws this figure, so they notice you coming near wherever they are
  const camW = new THREE.Vector3(), camL = new THREE.Vector3(); let camAt = -1e9;
  mesh.onBeforeRender = (r, sc, cam) => { camW.setFromMatrixPosition(cam.matrixWorld); camAt = performance.now(); };
  mat.uniforms.uWaist.value = WAIST; mat.uniforms.uHem.value = HEM;

  // ---- the glows: the spot at the brow, and its halo
  const browMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 0.18, 0.3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const bd = new THREE.Vector3(0, 0.5, 0.86).normalize(), bp = new THREE.Vector3(HC.x, HC.y + bd.y * hr * 1.3, HC.z + bd.z * hr * 0.95).sub(headB.userData.rest);
  const brow = new THREE.Mesh(ball(0.008 * s * hs, 10, 8), browMat); brow.position.copy(bp); brow.scale.z = 0.5; headB.add(brow);
  const halo = new THREE.Mesh(ball(0.017 * s * hs, 12, 8), browMat); halo.position.copy(bp).add(new THREE.Vector3(0, 0, -0.004 * s)); halo.scale.set(1, 1, 0.3); headB.add(halo);
  const mats = [mat, browMat];

  // ---- how it moves
  let yaw = 0, pitch = 0, tilt = 0, glance = { t: 0, y: 0, p: 0, r: 0 }, glide = 0, roll = 0, stretch = 0, smile = 0.4, clock = Math.random() * 20;
  let blinkAt = 1 + Math.random() * 3, blinkLen = 0.42, last = null;
  const _w = new THREE.Vector3();
  // ---- reaching for something: the arm's angles that put a fingertip at a point (world), the hand pointing a given way
  // (dirF, the figure's own frame). Both elbows bend the same, so the arm curls evenly, in a plane turned so the elbows
  // drop down and out; the wrist turns the hand to point (less the fingers' own curl, cf: radians they bend it by).
  const LH = 0.18 * s, FULL = L1 + L2 + L3;
  const _ik = new THREE.Vector3(), _id = new THREE.Vector3(), _iq = new THREE.Quaternion(), _w2 = new THREE.Vector3(), _f = new THREE.Vector3();
  const _u1 = new THREE.Vector3(), _n1 = new THREE.Vector3(), _c1 = new THREE.Vector3(), _u2 = new THREE.Vector3(), _n2 = new THREE.Vector3(), _c2 = new THREE.Vector3();
  const _M1 = new THREE.Matrix4(), _M2 = new THREE.Matrix4(), _eu = new THREE.Euler(0, 0, 0, 'XYZ');
  const wristAt = b => [-L1 - L2 * Math.cos(b) - L3 * Math.cos(2 * b), -L2 * Math.sin(b) - L3 * Math.sin(2 * b)];
  function reachFor(k2, tipW, dirF, out = {}, cf = 0) {
    spine.updateWorldMatrix(true, false);
    _ik.copy(tipW); spine.worldToLocal(_ik);
    _iq.copy(hips.quaternion).multiply(spine.quaternion).invert();
    _id.copy(dirF).normalize().applyQuaternion(_iq);
    _ik.addScaledVector(_id, -LH);      // (the wrist: back from the fingertip along the hand)
    const sh = arms[k2].position; _u2.subVectors(_ik, sh); const dl = Math.max(1e-6, _u2.length()); _u2.divideScalar(dl);
    const d = clamp(dl, 0.3 * FULL, 0.985 * FULL);
    let lo = -1.35, hi = 0;
    for (let i = 0; i < 12; i++) { const mid = (lo + hi) / 2, [y, z] = wristAt(mid); if (Math.hypot(y, z) > d) hi = mid; else lo = mid; }
    const b = (lo + hi) / 2, [py, pz] = wristAt(b);
    // the arm's own frame: the way to the wrist, and the side the elbows bulge to (behind the curl); turned onto the
    // way to the target, the elbows down and out
    _u1.set(0, py, pz).normalize(); _n1.set(0, 0, -1).addScaledVector(_u1, _u1.z).normalize(); _c1.crossVectors(_u1, _n1);
    _n2.set((k2 ? 1 : -1) * 0.45, -1, -0.25).normalize().addScaledVector(_id, -0.7);      // (and a little the other way from where the hand points, so the wrist need not bend so far)
    _n2.addScaledVector(_u2, -_u2.dot(_n2));
    if (_n2.lengthSq() < 1e-3) _n2.set(0, 0, -1).addScaledVector(_u2, -_u2.z);
    _n2.normalize();
    // (the side the elbows go to kept from one frame to the next: where the way to the wrist passes close to that
    // "down and out", the bare sum swung right round the arm in a frame; now it can only turn a little at a time)
    const pn = bulge[k2];
    if (pn.lengthSq() > 0.5) { _n2.lerp(pn, 0.8).addScaledVector(_u2, -_u2.dot(_n2)); if (_n2.lengthSq() < 1e-4) _n2.copy(pn).addScaledVector(_u2, -_u2.dot(pn)); _n2.normalize(); }
    pn.copy(_n2);
    _c2.crossVectors(_u2, _n2);
    _M1.makeBasis(_u1, _n1, _c1).transpose(); _M2.makeBasis(_u2, _n2, _c2).multiply(_M1);
    // the shoulder as a quaternion, never as angles: the angles of a turn like this jump by a whole turn where they wrap,
    // and blended with the hanging arm's they swung the arm right round in a frame (the young one's arm, feeding its mouse)
    out.q = (out.q || new THREE.Quaternion()).setFromRotationMatrix(_M2);
    // the hand: the way it should point, in the arm's own frame, less what the elbows have turned it already
    _M2.transpose(); _id.transformDirection(_M2);
    const c2 = Math.cos(2 * b), s2 = Math.sin(2 * b), hy2 = _id.y * c2 + _id.z * s2, hz2 = -_id.y * s2 + _id.z * c2;      // (in the forearm's frame)
    out.e1 = b; out.e2 = b; out.hx = clamp(Math.atan2(-hz2, -hy2) + cf, -1.5, 1.2); out.hy = 0; out.hz = clamp(Math.asin(clamp(_id.x, -1, 1)), -0.9, 0.9);
    return out;
  }
  const bulge = [new THREE.Vector3(), new THREE.Vector3()];      // (reachFor: the side each arm's elbows went to last)
  // ---- the arms, posed gracefully: every pose (hanging, conducting, cupping, reaching) is a target; the bones turn
  // toward it at an easy pace, never faster than a slow sweep, so nothing pops or spins however the target jumps
  const armNow = [0, 1].map(() => ({ q: new THREE.Quaternion(), e1: 0, e2: 0, h: new THREE.Quaternion(), on: false }));
  const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _qh = new THREE.Quaternion(), _qe = new THREE.Euler(0, 0, 0, 'XYZ');
  const shoulderQ = (p, out) => p.q ? out.copy(p.q) : out.setFromEuler(_qe.set(p.ax || 0, p.ay || 0, p.az || 0, 'XYZ'));
  // the largest turn, in radians, between the arm as it is and a pose
  const armGap = (k2, p) => { const n = armNow[k2]; if (!n.on) return 0; shoulderQ(p, _qa); _qh.setFromEuler(_qe.set(p.hx, p.hy || 0, p.hz || 0, 'XYZ')); return Math.max(n.q.angleTo(_qa), Math.abs(n.e1 - p.e1), Math.abs(n.e2 - p.e2), n.h.angleTo(_qh)); };
  function settleArm(k2, p, dt, calm, shake) {
    const n = armNow[k2];
    shoulderQ(p, _qa); _qh.setFromEuler(_qe.set(p.hx, p.hy || 0, p.hz || 0, 'XYZ'));
    if (!n.on || dt <= 0) { n.q.copy(_qa); n.e1 = p.e1; n.e2 = p.e2; n.h.copy(_qh); n.on = dt > 0 || n.on; }
    else {
      const k = 1 - Math.exp(-dt * (calm ? 4 : 6.5)), cap = (calm ? 1.3 : 2.4) * dt;      // (eased, and at most 2.4 rad/s: a slow sweep)
      const turn = (q, to) => { const a = q.angleTo(to); if (a > 1e-6) q.slerp(to, Math.min(1, Math.min(k, cap / a))); };
      const step = (x, to) => { const d = (to - x) * k; return x + clamp(d, -cap, cap); };
      turn(n.q, _qa); n.e1 = step(n.e1, p.e1); n.e2 = step(n.e2, p.e2); turn(n.h, _qh);
    }
    arms[k2].quaternion.copy(n.q);
    if (shake) arms[k2].quaternion.multiply(_qb.setFromAxisAngle(_xAx, shake));
    e1s[k2].rotation.set(n.e1, 0, 0); e2s[k2].rotation.set(n.e2, 0, 0); hands[k2].quaternion.copy(n.h);
  }
  const _xAx = new THREE.Vector3(1, 0, 0);
  const hipsRest = hips.userData.rest.clone();
  // a point in the figure's own frame (as it stands, the drift and the turn of the hips included) to the world
  const figToWorld = (x, y, z, out) => { hips.updateWorldMatrix(true, false); return hips.localToWorld(out.set(x - hipsRest.x, y - hipsRest.y, z - hipsRest.z)); };
  // ---- what each does with itself while nothing is asked of it (st.idle): one thing for a while, a pause, another
  const ACTS = V.long ? [['paint', 3, 7, 10], ['look', 3, 6, 8], ['fold', 2, 6, 9], ['crest', 2, 3, 4]]
    : [['bounce', 2, 2.2, 2.8], ['lean', 3, 4, 5.5], ['point', 2.5, 3.6, 4.2], ['giggle', 2, 2, 2.6]];
  let act = null, actGap = 2 + Math.random() * 4, hipYaw = 0, sighAt = 3 + Math.random() * 5, sighT = 9;
  const drift = { x: 0, z: 0, tx: 0, tz: 0, wait: 1 + Math.random() * 4, v: 0 };
  const trail = V.long ? paintTrail(160, V.waveA, V.waveB) : null; let trailK = 0, trailLast = -99, trailSeen = 0;
  if (trail) { trail.material.uniforms.uSize.value = 0.022 * s; g.add(trail); mats.push(trail.material); }
  const newAct = pick => {
    const a = { k: pick[0], t: 0, d: pick[2] + Math.random() * (pick[3] - pick[2]), side: Math.random() < 0.5 ? -1 : 1, aim: -0.25 - Math.random() * 0.75, up: 0.15 + Math.random() * 0.35, hands: pick[0] === 'point' || pick[0] === 'fold', told: false };
    if (a.k === 'lean') a.aim = (Math.random() - 0.5) * 1.6;
    return a;
  };
  const P0 = {}, P1 = {}, _o = new THREE.Vector3(), corr = new THREE.Vector3(), _tg = new THREE.Vector3();      // (corr: where the fingertip fell short last time, made up next)
  const TEND_DIR = { pocket: [0.12, -1, 0.2], pinch: [0.6, -0.62, 0.3], offer: [0.6, -0.55, 0.35], stroke: [0.5, -0.78, 0.15], point: null };
  // the fingers of a hand told what to do: [base, middle, tip] bends of each finger; the first finger alone for pointing
  const FPOSE = { point: f => f === 1 ? [-0.04, -0.04, -0.04] : [-0.95, -1.15, -0.9], stroke: f => f === 1 ? [-0.1, -0.12, -0.06] : [-0.9, -1.1, -0.85],
    pinch: f => [-0.35, -0.42, -0.3], offer: f => [-0.3, -0.35, -0.25], pocket: f => [-0.25, -0.3, -0.2], fold: f => [-0.4, -0.45, -0.35] };
  const FCURL = { pinch: 0.42, offer: 0.35, pocket: 0.3, stroke: 0.05, point: 0, fold: 0.45 };      // (how far those curls bend the line to the fingertip)
  const me = {
    id: V.id, spec: V, g, mesh, body: spine, head: headB, neck: neckB, eyes, lids, arms, hands, fingers, legs, brow, mats, mat, eyeMat: mat, link: null,
    /** The tip of a finger (0..3; 1 the first finger) of hand k (0 left, 1 right), in the world, into out. */
    tip(k, out, f = 1) { const b = fingers[k][f][2]; b.updateWorldMatrix(true, false); return b.localToWorld(out.set(0, -FL[f] * s * 0.28, 0.002 * s)); },
    /** The young one's apron pocket (where its berries are), in the world; null for the elder. */
    pocket(out) { return pocketAt ? figToWorld(pocketAt.x, pocketAt.y, pocketAt.z, out) : null; },
    /** What it is doing with itself now ('paint', 'look', 'fold', 'crest' / 'bounce', 'lean', 'point', 'giggle'), or null. */
    get doing() { return act ? act.k : null; },
    /** Begin one of those now (for a scene that wants it, and the studio); o: { side, aim, up } to choose how. */
    start(k, o = {}) { const pick = ACTS.find(q => q[0] === k); if (pick) act = Object.assign(newAct(pick), o); return !!pick; },
    /** st: see the top of the file. dt for the easing. */
    live(t, st = {}, dt = 1 / 60) {
      dt = Math.min(0.1, Math.max(0, dt || 0));
      const w = clamp(st.wake || 0), th = clamp(st.think || 0), re = clamp(st.reach || 0), calm = !!st.calm;
      let pa = clamp(st.paint || 0);
      const free = st.free == null ? w : clamp(st.free), ca = calm ? 0.5 : 1;
      const looking = !!(st.lookYaw || st.lookPitch);
      const tend = st.tendAt ? clamp(st.tend == null ? 1 : st.tend) : 0, tendMode = st.tendMode || 'pinch';
      // the camera close by (drawn in the last half second, within about 3 m): look at it, smile, tell the other
      let near = 0, nearYaw = 0;
      if (performance.now() - camAt < 500) {
        camL.copy(camW); g.worldToLocal(camL);
        const d = Math.hypot(camL.x, camL.z) * g.matrixWorld.getMaxScaleOnAxis();
        near = ss(3.4, 2.2, d); nearYaw = clamp(Math.atan2(camL.x, camL.z), -1.3, 1.3);
        if (st.focus) near = 0;      // (intent on something: a picture it is waking, a canvas it is painting; src/moonvisit.js)
      }
      clock += dt * (calm ? 0.5 : 1);
      // ---- a while of one thing (st.idle, awake): each to its own clock, so the two never move together
      const idle = !!st.idle && w > 0.4, handsBusy = !!st.busy || tend > 0.05;
      if (act) {
        act.t += dt * (calm ? 0.7 : 1);
        if (!idle || (handsBusy && act.hands)) act.d = Math.min(act.d, act.t + 0.6);
        if (act.t >= act.d) { act = null; actGap = (2.5 + Math.random() * 5.5) * (calm ? 1.6 : 1); }
      }
      if (!act && idle && (actGap -= dt) <= 0) {
        const list = ACTS.filter(a => !(handsBusy && (a[0] === 'point' || a[0] === 'fold'))), tot = list.reduce((q, a) => q + a[1], 0);
        let r = Math.random() * tot, pick = list[0]; for (const a of list) { if ((r -= a[1]) <= 0) { pick = a; break; } }
        act = newAct(pick);
      }
      const A = act ? act.k : null, ae = act ? ss(0, 0.7, act.t) * ss(act.d, act.d - 0.8, act.t) : 0, au = act ? act.t / act.d : 0;
      let aYaw = 0, aPitch = 0, aTilt = 0, aLean = 0, aSmile = 0, aCrest = 0, aBob = 0, aShake = 0, aSquint = 0, hipT = 0;
      if (A === 'paint') { pa = Math.max(pa, 0.95 * ae); aYaw = Math.sin(clock * 0.7) * 0.25 * ae; aPitch = -0.1 * ae; aSmile = 0.3 * ae; }
      else if (A === 'look') { hipT = Math.sin(au * TAU) * 0.75 * act.side * ae; aYaw = Math.sin(au * TAU + 0.5) * 0.6 * act.side * ae; aPitch = -0.08 * ae; }
      else if (A === 'fold') { aPitch = 0.12 * ae; aSmile = 0.2 * ae; aTilt = 0.15 * act.side * ae; }
      else if (A === 'crest') { aCrest = ae; aPitch = -0.2 * ae; aSmile = 0.25 * ae; }
      else if (A === 'bounce') { aBob = Math.abs(Math.sin(act.t * 6.5)) * 0.03 * s * ae * ca; aCrest = 0.6 * ae; aSmile = 0.4 * ae; }
      else if (A === 'lean') { aLean = 0.2 * ae; aTilt = 0.42 * act.side * ae; aYaw = act.aim * 0.7 * ae; aPitch = 0.12 * ae; }
      else if (A === 'point') { aYaw = act.aim * ae; aPitch = -act.up * 0.5 * ae; aSmile = 0.5 * ae; }
      else if (A === 'giggle') { aShake = ae * ca; aSmile = 0.9 * ae; aCrest = 0.5 * ae; aPitch = -0.12 * ae; aTilt = 0.2 * act.side * ae; aSquint = 0.4 * ae; }
      // pointing at a picture to show the other: a thought goes to it
      if (A === 'point' && act.t > 1.1 && !act.told) { act.told = true; const L = me.link; if (L && !L.busy) { L.at = Math.min(L.at, L.clock + 0.1); L.from = L.figs.indexOf(me); L.lastNear = L.clock; } }
      // ---- drifting about its spot (st.roam: how far, in metres), unhurried, now and then somewhere else in the circle
      if ((st.roam || 0) > 0) {
        if ((drift.wait -= dt) <= 0) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * st.roam; drift.tx = Math.sin(a) * r; drift.tz = Math.cos(a) * r; drift.wait = (6 + Math.random() * 9) * (calm ? 1.5 : 1); }
      } else { drift.tx = 0; drift.tz = 0; }
      const ddx = drift.tx - drift.x, ddz = drift.tz - drift.z, dd = Math.hypot(ddx, ddz);
      drift.v += ((dd > 0.02 ? Math.min(calm ? 0.06 : 0.11, dd * 0.6) : 0) - drift.v) * Math.min(1, dt * 1.5);
      if (dd > 1e-4) { const k1 = Math.min(dd, drift.v * dt); drift.x += ddx / dd * k1; drift.z += ddz / dd * k1; }
      hips.position.x = hipsRest.x + drift.x; hips.position.z = hipsRest.z + drift.z;
      const head2 = dd > 0.05 && drift.v > 0.02 ? clamp(Math.atan2(ddx, ddz), -0.5, 0.5) * 0.35 : 0;
      hipYaw += (hipT + head2 - hipYaw) * Math.min(1, dt * 1.2); hips.rotation.y = hipYaw;
      // carried along? (the legs trail) Measured in what holds the figure, so a moving ship's cabin doesn't count
      _w.copy(g.position);
      let sp = 0; if (last && dt > 0) { const d = _w.distanceTo(last); if (d < 1) sp = d / dt; } last = (last || new THREE.Vector3()).copy(_w);
      const gl = Math.max(clamp(st.glide || 0), clamp((Math.max(sp, drift.v) - 0.08) / 0.6));
      glide += (gl - glide) * Math.min(1, dt * 3);
      // ---- in the jar, adrift (not idle, not awake): slow and sad and sleepy; a long sigh now and then, the head drooping
      const sleepy = st.idle ? 0 : ss(0.4, 0.05, w);
      if (sleepy > 0.1 && clock > sighAt) { sighAt = clock + 6 + Math.random() * 6; sighT = 0; }
      sighT += dt * (calm ? 0.6 : 1); const sg = sighT < 3.2 ? Math.sin(Math.PI * sighT / 3.2) * sleepy : 0;
      // ---- hovering: a hand's breadth up, a slow bob, the body swaying against it; the hem and the scarf a beat late
      const bobA = (calm ? 0.005 : 0.012) * s * (1 - 0.4 * sleepy), bw = t * (1.9 - 0.6 * sleepy);
      hips.position.y = restY.hips + 0.075 * s + Math.sin(bw) * bobA + aBob;
      const br = Math.sin(t * (1.25 - 0.4 * sleepy)) * 0.5 + 0.5;
      spine.scale.set(1 + br * 0.012 + sg * 0.03, 1 + br * 0.006 + sg * 0.018, 1 + br * 0.015 + sg * 0.035);
      spine.rotation.set((1 - w) * 0.07 + (st.lean || 0) + aLean + glide * 0.1 + sleepy * 0.06 - sg * 0.08, yaw * 0.12, Math.sin(t * 0.43) * 0.025 * (1 - w * 0.6) + Math.sin(clock * 26) * 0.03 * aShake, 'YXZ');
      skirt.rotation.set(glide * 0.18 + Math.sin(bw - 0.9) * (calm ? 0.008 : 0.024), 0, Math.sin(t * 0.43 - 0.6) * 0.025, 'YXZ');
      scarfB.rotation.set(Math.sin(bw - 1.5) * 0.07 * ca - glide * 0.4, 0, Math.sin(t * 0.43 - 1.2) * 0.05 * ca, 'YXZ');
      crestB.rotation.set(V.long ? Math.sin(bw - 1.3) * 0.09 * ca + glide * 0.35 + aCrest * 0.6 - sleepy * 0.15 : -0.3 * stretch - aCrest * 0.35 + Math.sin(t * 2.6) * 0.04 * ca + Math.sin(clock * 11) * 0.12 * aBob / (0.03 * s),
        0, (V.long ? Math.sin(t * 0.43 - 1.6) * 0.06 * ca : 0) + Math.sin(clock * 19) * 0.3 * aShake, 'YXZ');
      const U = mat.uniforms;
      U.uSway.value = (calm ? 0.002 : 0.005) * s; U.uLag.value = (Math.sin(bw - 0.9) - Math.sin(bw)) * bobA * 0.8;
      // ---- the telepathy: a thought runs up the one, a haze of it drifts across, it runs down the other
      let pulseY = -1, pulseA = 0, recv = 0, sendBoost = 0, fromYaw = null;
      const L = me.link;
      if (L) {
        const idx = L.figs.indexOf(me);
        // something close (the toy) to look at: a thought soon goes to the other, if none is passing
        if (near > 0.5 && w > 0.4 && !L.busy && L.clock - L.lastNear > (calm ? 14 : 8)) { L.at = Math.min(L.at, L.clock + 0.6); L.from = idx; L.lastNear = L.clock; }
        if (L.lead === me) thoughtStep(L, dt, calm, t);
        const p = L.clock - L.at, sender = L.from === idx, T = L.T;
        if (L.busy) {
          if (sender) {
            if (p < 1.4) { pulseY = -0.1 + 1.15 * (p / 1.4); pulseA = Math.sin(Math.PI * clamp(p / 1.4)) * 0.9; }
            sendBoost = g2(p - 1.3, 0.5);
          } else {
            const arr = T.leave + T.travel;
            if (p > arr - 0.2 && p < arr + 1.4) { const u = clamp((p - arr + 0.2) / 1.6); pulseY = 1.05 - 1.15 * u; pulseA = Math.sin(Math.PI * u) * 0.9; }
            recv = ss(arr - 0.7, arr, p) * ss(arr + 2.0, arr + 1.2, p);
            // (and it turns to the one the thought came from, if that one is near enough to see)
            const o = L.figs[L.from];
            if (o && o !== me && recv > 0.01) { o.g.getWorldPosition(_o); g.worldToLocal(_o); if (Math.hypot(_o.x, _o.z) < 6) fromYaw = clamp(Math.atan2(_o.x, _o.z), -1.4, 1.4); }
          }
        }
      }
      if (st.send != null) { const u = clamp(st.send); pulseY = -0.1 + 1.15 * u; pulseA = Math.sin(Math.PI * u) * 0.9; sendBoost = Math.sin(Math.PI * u); }
      if (st.recv != null) { const u = clamp(st.recv); pulseY = 1.05 - 1.15 * u; pulseA = Math.sin(Math.PI * u) * 0.9; recv = Math.sin(Math.PI * u); }
      // ---- the bird's head: still, then a quick glance; cocked to one side; the neck reaching when interested
      glance.t -= dt;
      if (glance.t <= 0) {
        glance.t = (calm ? 3 : 1.1) + Math.random() * (calm ? 3 : 2.6) + sleepy * 2.5;
        const big = Math.random() < 0.3;
        glance.y = (Math.random() - 0.5) * (looking ? 0.35 : big ? 2.0 : 0.9) * (1 - 0.6 * sleepy);
        glance.p = (Math.random() - 0.5) * 0.25;
        glance.r = Math.random() < 0.55 ? (Math.random() < 0.5 ? -1 : 1) * (0.18 + Math.random() * 0.2) : 0;
      }
      const wan = (0.35 + 0.65 * w) * (1 - 0.6 * ae);
      let ty = ((st.lookYaw || 0) * (1 - near) + nearYaw * near) * w + glance.y * wan * (calm ? 0.5 : 1) * (1 - 0.6 * near) + aYaw * (1 - near);
      if (fromYaw != null) ty += (fromYaw - ty) * recv * 0.8;
      ty = clamp(ty - hipYaw, -1.75, 1.75);
      const tp = clamp((st.lookPitch || 0) * w + (1 - w) * 0.32 + glance.p * wan + aPitch + sleepy * 0.14 - sg * 0.22, -0.8, 0.8);
      const tr = (st.tilt || 0) + glance.r * wan * (calm ? 0.6 : 1) + recv * 0.28 + aTilt + Math.sin(clock * 0.35) * 0.14 * sleepy;
      const k = 1 - Math.exp(-dt * (calm ? 2.2 : 7.5 - 4.5 * sleepy));
      yaw += (ty - yaw) * k; pitch += (tp - pitch) * k; tilt += (tr - tilt) * k;
      neckB.rotation.set(pitch * 0.35, yaw * 0.42, tilt * 0.25, 'YXZ');
      headB.rotation.set(pitch * 0.65, yaw * 0.58, tilt * 0.75 + Math.sin(t * 0.29) * 0.03 + Math.sin(clock * 23) * 0.05 * aShake, 'YXZ');
      stretch += ((looking ? 0.4 * w : 0) + near * 0.5 * w + th * 0.35 + recv * 0.5 + (A === 'lean' || A === 'point' ? 0.5 * ae : 0) - stretch) * Math.min(1, dt * 2.5);
      headB.position.y = restY.head + stretch * 0.03 * s;
      // ---- the eyes: half shut adrift, open alert; the blink an inner lid sweeping right across from the inner corner
      if (t > blinkAt + blinkLen) { blinkAt = t + 2 + Math.random() * 3.6; blinkLen = Math.random() < 0.2 + 0.5 * sleepy ? 0.8 + 0.5 * sleepy : 0.42; }
      let lid = 0.001;
      if (t > blinkAt && t < blinkAt + blinkLen) {
        const u = (t - blinkAt) / blinkLen, one = q => ss(0, 0.38, q) * ss(1, 0.62, q);
        lid = blinkLen > 0.6 ? Math.max(one(clamp(u * 2)), one(clamp(u * 2 - 1))) : one(u); lid = 0.001 + 0.999 * lid;
      }
      const open = (0.62 + 0.38 * w - 0.08 * sleepy) * (1 - aSquint);
      eyes.forEach(e => e.scale.set(1, open, 1));
      lids.forEach(l => l.scale.set(lid, lid > 0.02 ? 1 : 0.001, lid > 0.02 ? 1 : 0.001));      // (folded away into the inner corner between blinks)
      // ---- the mouth: a small smile, more of one when something is close, or a picture is loved, or a thought arrives
      smile += ((0.35 + 0.5 * near + 0.35 * roll + 0.4 * recv + aSmile + (st.smile || 0)) * (0.4 + 0.6 * w) - 0.12 * sleepy - smile) * Math.min(1, dt * 2);
      mouth.scale.set(1 + 0.18 * smile, 0.35 + 1.1 * smile, 1);
      // ---- the colour: bands rolling when they feel something, the thought's pulse, the glow inside the head
      roll += (clamp(st.love == null ? th * 1.1 + pa * 0.9 + sendBoost * 0.3 + recv * 0.4 + aCrest * 0.5 : st.love) * (calm ? 0.6 : 1) - roll) * Math.min(1, dt * 1.5);
      U.uTime.value = clock; U.uRoll.value = roll; U.uPulseY.value = pulseY; U.uPulseA.value = pulseA * (calm ? 0.7 : 1); U.uWake.value = th;
      const glowSp = calm ? 0.6 : 0.7 + 1.0 * free;
      const glow = ((th + aCrest * 0.6) * (0.75 + 0.25 * Math.sin(t * glowSp)) + sendBoost * 0.6 + recv * 0.3) * (0.3 + 0.7 * free);
      U.uThink.value = glow;
      browMat.color.setRGB(0.5 * (0.06 + glow), 0.42 * (0.06 + glow), 0.9 * (0.06 + glow));
      halo.scale.set(1 + glow * 0.5, 1 + glow * 0.5, 0.3);
      // ---- the arms: hanging in a soft S, a slow wave down them; the right up flat (to the glass) or cupped (a mouse);
      // painting, conducting: the left leads in a wave from the shoulder out, the right follows. Told to reach for a
      // point (st.tendAt: the left fingertip there), or folding them, or pointing, the arm reaches for it.
      const sw = t * (0.9 - 0.3 * sleepy), sca = ca * (1 - 0.4 * sleepy);
      const hang = (k2, ph) => ({ ax: -0.06 + Math.sin(sw + ph) * 0.035 * sca - sg * 0.1, az: (k2 ? 1 : -1) * (0.08 + glide * 0.12), e1: -0.16 + Math.sin(sw + ph - 0.7) * 0.05 * sca + glide * 0.1,
        e2: -0.22 + Math.sin(sw + ph - 1.4) * 0.06 * sca + glide * 0.15, hx: -0.12 + Math.sin(sw + ph - 2.1) * 0.06 * sca, hy: 0 });
      const conduct = (k2, ph) => { const c = t * (calm ? 0.8 : 1.35) + ph; return { ax: -0.95 - 0.22 * Math.sin(c) * ca, az: (k2 ? 1 : -1) * (0.1 + 0.35 * (0.5 + 0.5 * Math.sin(c * 0.6))),
        e1: -0.3 - 0.25 * Math.sin(c - 0.8) * ca, e2: -0.35 - 0.3 * Math.sin(c - 1.6) * ca, hx: -0.25 - 0.35 * Math.sin(c - 2.4) * ca, hy: 0.3 * Math.sin(c - 2.0) * ca }; };
      // (two poses blended: the elbows' and the hand's angles in a line, the shoulder's turn along the shortest way round)
      const blend = (a, b, u) => {
        const o = {}; for (const q of ['e1', 'e2', 'hx', 'hy', 'hz']) o[q] = (a[q] || 0) + ((b[q] || 0) - (a[q] || 0)) * u;
        if (a.q || b.q) { o.q = shoulderQ(a, new THREE.Quaternion()).slerp(shoulderQ(b, _qb), u); }
        else for (const q of ['ax', 'ay', 'az']) o[q] = (a[q] || 0) + ((b[q] || 0) - (a[q] || 0)) * u;
        return o;
      };
      const apply = (k2, p) => settleArm(k2, p, dt, calm, Math.sin(clock * 26 + k2) * 0.05 * aShake);
      let left = pa > 0.001 ? blend(hang(0, 0), conduct(0, 0), pa) : hang(0, 0), right;
      if (re > 0.001) {
        const cup = Math.sin(Math.PI * clamp(re / 0.84));
        right = blend(hang(1, 1.1), { ax: -1.25, az: 0, e1: -0.18 - 0.1 * cup / Math.max(re, 0.2), e2: -0.25 - 0.25 * cup / Math.max(re, 0.2), hx: -0.9 + 0.2 * cup / Math.max(re, 0.2), hy: 0 }, re);
      } else right = pa > 0.001 ? blend(hang(1, 1.1), conduct(1, -1.1), pa * (A === 'paint' ? 0.9 : 0.55)) : hang(1, 1.1);
      let fpose0 = null, fw0 = 0, fpose1 = null, fw1 = 0;
      if (tend > 0.001) {
        const dir = st.tendDir || TEND_DIR[tendMode] || TEND_DIR.pinch;
        left = blend(left, reachFor(0, _tg.copy(st.tendAt).add(corr), _f.set(dir[0], dir[1], dir[2]), P0, FCURL[tendMode] || 0), tend); fpose0 = FPOSE[tendMode] || FPOSE.pinch; fw0 = tend;
      } else if (A === 'point' && ae > 0.001) {
        arms[0].getWorldPosition(_w2); g.worldToLocal(_w2);
        const dx = Math.sin(act.aim + hipYaw), dz = Math.cos(act.aim + hipYaw), dy = Math.sin(act.up), n = 1 / Math.hypot(dx, dy, dz);
        g.localToWorld(_w2.addScaledVector(_f.set(dx * n, dy * n, dz * n), (FULL + LH) * 0.96));
        left = blend(left, reachFor(0, _w2, _f.set(dx, dy, dz), P0, 0), ae); fpose0 = FPOSE.point; fw0 = ae;
      } else if (A === 'fold' && ae > 0.001) {
        left = blend(left, reachFor(0, figToWorld(0.06 * s, 0.88 * s, 0.2 * s, _w2), _f.set(1, -0.3, 0.25), P0, FCURL.fold), ae); fpose0 = FPOSE.fold; fw0 = ae;
        if (re < 0.01) { right = blend(right, reachFor(1, figToWorld(-0.05 * s, 0.9 * s, 0.215 * s, _w2), _f.set(-1, -0.25, 0.3), P1, FCURL.fold), ae); fpose1 = FPOSE.fold; fw1 = ae; }
      }
      apply(0, left); apply(1, right);
      // the fingers: rippling one after another, an anemone in a slow current (quick when painting); spread, flat to
      // the glass, cupped round a mouse; or holding, stroking, pointing as they are told
      fingers.forEach((fs, hk) => {
        const paint = hk === 0 ? pa : pa * 0.55 * (1 - re), flat = hk === 1 ? re : 0, cup = hk === 1 ? Math.sin(Math.PI * clamp(re / 0.84)) * (1 - ss(0.75, 1, re)) : 0;
        const spd = (1.3 + 3.2 * paint) * (calm ? 0.5 : 1) * (1 - 0.5 * sleepy), amp = (0.1 + 0.26 * paint) * (calm ? 0.5 : 1) * (1 - flat * 0.7) * (1 - 0.4 * sleepy);
        const spread = 1.15 + paint * 0.9 + flat * 0.7, fp = hk ? fpose1 : fpose0, fw = hk ? fw1 : fw0;
        fs.forEach((seg, f) => {
          let a0 = -0.12 - cup * 0.5 + flat * 0.1 + amp * Math.sin(t * spd - f * 0.9), a1 = -0.16 - cup * 0.55 + flat * 0.12 + amp * Math.sin(t * spd - f * 0.9 - 0.7), a2 = -0.14 - cup * 0.45 + flat * 0.1 + amp * Math.sin(t * spd - f * 0.9 - 1.4), zs = (f - 1.5) * 0.12 * spread;
          if (fp && fw > 0) { const q = fp(f); a0 += (q[0] - a0) * fw; a1 += (q[1] - a1) * fw; a2 += (q[2] - a2) * fw; zs *= 1 - 0.55 * fw; }
          seg[0].rotation.set(a0, 0, zs);      // (fanned: the outer fingers out)
          seg[1].rotation.set(a1, 0, 0);
          seg[2].rotation.set(a2, 0, 0);
        });
      });
      // the legs: dangling as they float, treading slowly; carried along, folded back and trailing; tucked as it bounces
      const tuck = aBob / (0.03 * s) * 0.5;
      legs.forEach((l, lk) => {
        const ph = lk ? Math.PI : 0, tr2 = Math.sin(t * 0.8 + ph) * 0.06 * sca;
        l.hip.rotation.set(-0.22 + tr2 + glide * 0.6 - tuck * 0.3, 0, (lk ? 1 : -1) * 0.03, 'XYZ');
        l.knee.rotation.set(0.5 - tr2 * 0.5 + glide * 0.55 + tuck * 0.5, 0, 0);
        l.ankle.rotation.set(-0.62 + tr2 * 0.6 + glide * 0.5, 0, 0);
        l.toe.rotation.set(0.75 + Math.sin(t * 0.8 + ph - 0.8) * 0.08 * sca + glide * 0.35, 0, 0);
      });
      // the fingertip where it was sent? (what it missed by is made up next frame: the reach is worked out with the
      // fingers straight, and they are not)
      // (only once the arm has caught up with its pose: while it is still turning toward it, the gap is the easing's)
      if (tend > 0.5 && armGap(0, left) < 0.06) { me.tip(0, _o); corr.addScaledVector(_o.sub(st.tendAt), -0.6); if (corr.length() > 0.2 * s) corr.setLength(0.2 * s); }
      else if (tend <= 0.5) corr.multiplyScalar(0.9);
      // ---- painting the air: motes left behind the fingertips (the elder)
      if (trail) {
        const Tu = trail.material.uniforms; Tu.uNow.value = clock;
        if (dt > 0) trailSeen++;
        if (pa > 0.25 && dt > 0 && !(calm && trailSeen % 2)) {
          const Pp = trail.geometry.attributes.position, Ta = trail.geometry.attributes.aT, n = trail.userData.n;
          for (const k2 of [0, 1, 0]) {
            me.tip(k2, _w2, k2 ? 1 : (trailK % 4)); g.worldToLocal(_w2);
            Pp.setXYZ(trailK % n, _w2.x, _w2.y, _w2.z); Ta.setX(trailK % n, clock - Math.random() * 0.02); trailK++;
          }
          Pp.needsUpdate = true; Ta.needsUpdate = true; trailLast = clock;
        }
        trail.visible = clock - trailLast < 1.2 || trailSeen < 3;
      }
    },
    dispose() {
      if (me.link) { const L = me.link; L.figs.forEach(f => { if (f !== me) f.link = null; }); if (L.haze) { L.haze.removeFromParent(); L.haze.geometry.dispose(); L.haze.material.dispose(); } me.link = null; }
      g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); mesh.skeleton.dispose();      // (the paint trail's geometry with the rest; its material is in mats)
      for (const m of mats) m.dispose();
    },
  };
  me.live(0, {}, 0); g.userData.visitor = me;      // (found from the scene: tools, tests)
  return me;
}

// The schedule of a thought, and its haze, run by the lead of the two. A thought: the sender's pulse runs up (1.4 s);
// from its brow the haze leaves (at T.leave) and drifts along an arc to the other's brow (T.travel, longer the further);
// the receiver's pulse runs down. Then a quiet while, unless something close starts one sooner.
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
function thoughtStep(L, dt, calm, t) {
  L.clock += dt;
  const [A, B] = L.from ? [L.figs[1], L.figs[0]] : [L.figs[0], L.figs[1]];
  const host = L.figs[0].g, H = L.haze;
  if (!L.busy && L.clock >= L.at) {      // a thought begins: how far it has to go
    A.brow.getWorldPosition(_a); B.brow.getWorldPosition(_b);
    const d = _a.distanceTo(_b);
    L.T = { leave: 1.1, travel: 1.3 + 0.13 * d * (calm ? 1.4 : 1), dist: d };
    L.busy = true;
  }
  if (L.busy) {
    const p = L.clock - L.at, T = L.T;
    if (p > T.leave + T.travel + 2.2) { L.busy = false; L.at = L.clock + (calm ? 14 : 9) + Math.random() * 8; L.from = 1 - L.from; }
  }
  if (!H) return;
  const on = L.busy && L.clock - L.at > L.T.leave - 0.1;
  H.visible = on || !L.warmed; L.warmed = true;
  if (!on) return;
  const p = L.clock - L.at, T = L.T, U = H.material.uniforms, d = T.dist;
  A.brow.getWorldPosition(_a); B.brow.getWorldPosition(_b);
  host.updateWorldMatrix(true, false); host.worldToLocal(_a); host.worldToLocal(_b);
  const sc = 1 / Math.max(1e-6, host.matrixWorld.getMaxScaleOnAxis());
  U.uA.value.copy(_a); U.uB.value.copy(_b);
  U.uH.value = (0.14 + 0.16 * d) * sc; U.uWide.value = (0.11 + 0.02 * Math.min(d, 12)) * sc;
  U.uSpread.value = d > 6 ? 0.28 : 0.55;
  U.uP.value = (p - T.leave) / T.travel * (1 + U.uSpread.value * 0.85);
  U.uK.value = (calm ? 0.65 : 1) * ss(T.leave - 0.1, T.leave + 0.3, p);
  U.uTime.value = t; U.uTw.value = calm ? 0.35 : 1;
  U.uSize.value = 0.042 * sc * (1 + 1.8 * ss(3, 12, d));      // (bigger the further it has to go, so a thought across the Moon's dome is seen)
  U.uC1.value.setRGB(...A.spec.waveB); U.uC2.value.setRGB(...B.spec.waveA);
  U.uStr.value = ss(4, 10, d);
}

/** The two in touch: now and then a thought passes from the one to the other (each `live` plays its part; a haze of
 * motes drifts between their brows: it does not matter how far apart they are). Returns the link. */
export function linkVisitors(a, b) {
  if (!a || !b) return null;
  const L = { figs: [a, b], lead: a, clock: 0, at: 4 + Math.random() * 4, from: Math.random() < 0.5 ? 0 : 1, busy: false, lastNear: -99, T: { leave: 1.1, travel: 2, dist: 1 }, haze: thoughtHaze(), warmed: false };
  a.g.add(L.haze); a.mats.push(L.haze.material);
  a.link = L; b.link = L; return L;
}

// Stand a built visitor on a spot {x, y, z, yaw} (e.g. one of cabinlayout.js guestSpots().aliens), optionally into a parent.
// yaw turns the figure about y; at yaw 0 it faces +z.
export function placeVisitor(v, spot, parent) {
  v.g.position.set(spot.x || 0, spot.y || 0, spot.z || 0); v.g.rotation.set(0, spot.yaw || 0, 0);
  if (parent) parent.add(v.g);
  return v;
}

// Both visitors at once, elder first, in touch: buildPair(guestSpots().aliens, cabinGroup). Spots are optional.
export function buildPair(spots = [], parent, opts = {}) {
  const two = VISITORS.map((sp, i) => { const v = buildVisitor(sp.id, opts); if (spots[i]) placeVisitor(v, spots[i], parent); else if (parent) parent.add(v.g); return v; });
  linkVisitors(two[0], two[1]);
  return two;
}
