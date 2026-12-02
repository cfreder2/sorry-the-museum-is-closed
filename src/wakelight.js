// The light that wakes a picture: one look for every waking in the game.
//
// The saucer's scan of the Turner in the entrance hall (src/entry.js) is the first waking a player sees, and every one they
// do afterwards with the green lamp (src/greenlamp.js, the scan) is the same thing done again: so both are drawn by this.
//   * the beam: a thin shaft of the visitors' green from the lens (the saucer's, or the toy's headlamp) to a point that
//     plays along the bottom rail of the frame, under the canvas, and a spot of light where it lands (src/probe.js
//     beamMaterial, with the entrance hall's settings);
//   * the climb: light on the wall behind the picture, a soft band hugging the frame, that climbs from the bottom middle
//     up both sides and closes over the top, a bright head running ahead of it, ticking higher as it goes;
//   * the label: a spot of the light runs down to the label as the climb closes, and a note sounds (the call's last);
//   * the wake: the call, and the band sinks back into the wall.
// The times are the entrance hall's, from the moment the beam comes on (WAKE). The entrance hall runs them on its own clock;
// the scan runs the climb on the charge (it fills only while the button is held), and the rest on its own clock from the
// moment it is full.
//
// Nothing here is drawn on the picture: the beam, the spot and the band are light added with probe.js's artSafe()
// (weighted by the frame's alpha, which is 0 on a canvas); the band lies a centimetre off the wall, behind the frame and the
// canvas; the beam ends on the bottom rail, below the canvas.
//
// Cost: three draw calls while it shows (the beam, the spot, the band), none when it does not.

import * as THREE from 'three';
import { GREEN, artSafe, beamMaterial } from './probe.js';
import * as TX from './textures.js';

// Seconds from the moment the beam comes on (the entrance hall's own: src/entry.js T.beam to T.wake and after).
export const WAKE = {
  beamIn: 0.35,          // the beam comes up
  climb: 0.6,            // the light starts up the frame
  top: 2.3,              // and has closed over the top
  label: 2.7,            // it reaches the label (a note)
  wake: 2.8,             // the work wakes (the call); the beam goes out over beamIn
  fade: [0.2, 2.0],      // after the wake: the band sinks back into the wall
};
export const BEAM = { up: true, n: 8, m: 3, speed: 2.2, rings: 5, ringSpeed: 1.6, fall: 0.35 };      // (the entrance hall's beam, src/probe.js beamMaterial)
const MARGIN = 0.36;     // the band's sheet, this much bigger than the frame all round
const ease = q => { q = q < 0 ? 0 : q > 1 ? 1 : q; return q * q * (3 - 2 * q); };
export const span = (t, a, b) => (t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a));

// The band: a sheet on the wall behind the picture. Each point of it knows how far it is outside the frame (a soft band
// hugging it) and how far round from the bottom middle to the top middle (uP: how far the light has got). And a spot where
// the label is (uLab), for when it gets there. (uSize: the sheet's size, so one unit plane serves every frame.)
function surroundMaterial() {
  return artSafe(new THREE.ShaderMaterial({
    uniforms: { uSize: { value: new THREE.Vector2(1, 1) }, uHalf: { value: new THREE.Vector2(0.5, 0.5) }, uP: { value: 0 }, uK: { value: 0 }, uLab: { value: new THREE.Vector3() }, uLabK: { value: 0 }, uTime: { value: 0 }, uCol: { value: GREEN.clone() } },
    vertexShader: 'uniform vec2 uSize; varying vec2 vP; void main() { vP = position.xy * uSize; gl_Position = projectionMatrix * modelViewMatrix * vec4(vP, 0.0, 1.0); }',
    fragmentShader: /* glsl */`
      uniform vec2 uHalf; uniform float uP; uniform float uK; uniform vec3 uLab; uniform float uLabK; uniform float uTime; uniform vec3 uCol; varying vec2 vP;
      void main() {
        vec2 q = abs(vP) - uHalf; float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);       // metres outside the frame (less than 0: behind it)
        float band = exp(-d * d / 0.0065) * smoothstep(-0.06, 0.0, d);
        float s = atan(abs(vP.x) / uHalf.x, -vP.y / uHalf.y) / 3.14159265;                     // 0 at the bottom middle, 1 at the top middle
        float lit = 1.0 - smoothstep(uP - 0.035, uP + 0.01, s);
        float head = exp(-pow((s - uP) / 0.05, 2.0)) * step(0.001, uP) * (1.0 - step(1.04, uP));
        float shimmer = 0.85 + 0.15 * sin(s * 40.0 - uTime * 5.0);
        vec2 l = vP - uLab.xy; float lab = exp(-dot(l, l) / (uLab.z * uLab.z)) * uLabK;
        gl_FragColor = vec4(uCol * (band * (lit * 0.42 * shimmer + head * 0.9) * uK + lab), 1.0);
      }`,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
  }));
}

export class WakeLight {
  // U: uniforms with uTime (a clock: the probe's, or one of the caller's own). layer: the layer to draw on (null: the default).
  constructor(U, { layer = null } = {}) {
    const g = this.group = new THREE.Group(); g.name = 'wakelight'; g.userData.always = true;
    const cone = new THREE.CylinderGeometry(0.035, 0.012, 1, 20, 1, true).translate(0, 0.5, 0);
    this.beam = new THREE.Mesh(cone, beamMaterial(U, BEAM)); this.beam.renderOrder = 4; this.beam.frustumCulled = false;
    this.spot = new THREE.Sprite(artSafe(new THREE.SpriteMaterial({ map: TX.radial(0, 1.4), color: GREEN.clone() }))); this.spot.scale.setScalar(0.09); this.spot.renderOrder = 4;
    this.wall = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), surroundMaterial()); this.wall.renderOrder = 4; this.wall.frustumCulled = false;
    for (const o of [this.beam, this.spot, this.wall]) { o.visible = false; o.userData.always = true; if (layer != null) o.layers.set(layer); g.add(o); }
    this.up = new THREE.Vector3(0, 1, 0); this.d = new THREE.Vector3(); this.art = null; this.ticks = 0;
  }
  // The band on this work's wall, and where its label is. cards: the museum's labels (k.museum.cards).
  place(art, cards) {
    if (this.art === art) return this;
    this.art = art;
    const W = this.wall, U = W.material.uniforms, fw = Math.max(0.05, art.frame || 0.1), hw = art.w / 2 + fw, hh = art.h / 2 + fw;
    this.fr = { hw, hh, fw, bottom: art.y - art.h / 2 };
    U.uHalf.value.set(hw, hh); U.uSize.value.set(2 * (hw + MARGIN), 2 * (hh + MARGIN));
    W.position.set(art.x - art.nx * 0.028, art.y, art.z - art.nz * 0.028); W.rotation.set(0, Math.atan2(art.nx, art.nz), 0); W.updateMatrixWorld();      // (a centimetre off the wall: the canvas hangs four off it)
    U.uLab.value.set(0, -hh - 0.2, 0.11);
    if (cards && art.i != null) {
      const M = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
      cards.getMatrixAt(art.i, M); M.decompose(p, q, s);
      if (s.x > 0.01) { const l = W.worldToLocal(p); U.uLab.value.set(l.x, l.y, 0.11); }
    }
    return this;
  }
  // Where the beam lands at s seconds into it: on the bottom rail, a little under the canvas, playing from side to side.
  rail(s, calm, out = new THREE.Vector3()) {
    const a = this.art, F = this.fr, u = (F.hw - 0.06) * Math.sin(s * (calm ? 1.6 : 3.4));
    return out.set(a.x + a.nx * 0.05 + a.nz * u, F.bottom - F.fw * 0.6, a.z + a.nz * 0.05 - a.nx * u);
  }
  // The beam from `from` to `to` (world points) at strength k (0: out).
  aim(from, to, k) {
    const on = k > 0.002; this.beam.visible = this.spot.visible = on; if (!on) return;
    const d = this.d.subVectors(to, from), len = d.length() || 1e-3;
    this.beam.position.copy(from); this.beam.quaternion.setFromUnitVectors(this.up, d.divideScalar(len)); this.beam.scale.set(1, len, 1);
    const U = this.beam.material.uniforms; U.uCol.value.copy(GREEN); U.uK.value = 1.5 * k;
    this.spot.position.copy(to); this.spot.material.color.copy(GREEN).multiplyScalar(0.9 * k);
  }
  // The band: p how far round (0 to 1.08: closed over the top), k how strong, lab the label's spot, time its shimmer's clock.
  band(p, k, lab, time) {
    const U = this.wall.material.uniforms; this.wall.visible = k > 0.002 || lab > 0.002;
    U.uP.value = p; U.uK.value = k; U.uLabK.value = lab; U.uTime.value = time;
  }
  // The band and the label's spot, for the climb at `climbed` (0 to 1, the share of it done: by the clock in the entrance
  // hall, by the charge in a scan) and `sinceTop` seconds since it closed over the top (null: not yet). The label's spot
  // comes up as it closes and goes a little after the label's note; the work wakes WAKE.wake - WAKE.top after it closed,
  // and the band then sinks back into the wall.
  frame(climbed, sinceTop, time) {
    const toLabel = WAKE.label - WAKE.top, sw = sinceTop == null ? -1 : sinceTop - (WAKE.wake - WAKE.top);
    const fade = sw < 0 ? 1 : 1 - ease(span(sw, WAKE.fade[0], WAKE.fade[1]));
    const p = climbed <= 0 ? 0 : 1.08 * ease(climbed);
    const lab = sinceTop == null ? 0 : 0.7 * ease(span(sinceTop, -0.1, toLabel)) * (1 - ease(span(sinceTop, toLabel, toLabel + 0.9)));
    this.band(p, climbed > 0 ? fade : 0, lab, time);
  }
  // A tick as the light climbs (call every frame: it keeps its own count), pitched by how far it has got.
  tick(synth, dt, climbed) {
    if (climbed <= 0 || climbed >= 1) { this.ticks = 0; return; }
    if ((this.ticks -= dt) <= 0) { this.ticks = 0.17; synth.note(880 + 900 * climbed, 0.05, { type: 'sine', vol: 0.012 }); }
  }
  // Heard: the label's note as the light reaches it, and the call as the work wakes (P: the probe, src/probe.js, whose
  // notes these are).
  labelNote(P) { if (P && P._note) P._note(4, { gain: 0.035, dur: 0.9 }); }
  wakeCall(P) { if (P && P._call) P._call(0.2, 0.022, 12); }
  hide() { this.beam.visible = this.spot.visible = this.wall.visible = false; }
  get objects() { return [this.beam, this.spot, this.wall]; }
}
