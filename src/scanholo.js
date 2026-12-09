// The green lamp's readout: a little hologram the toy throws up in front of the picture it scans (src/greenlamp.js).
//
// The owner, 2026-12-05: the scan's words ("Hold E to scan for anomaly", "No anomaly.") read as part of the art's label;
// they should be in the game, "like some kind of digital readout and maybe even a sound ... like a hologram". So the
// label keeps only a short key hint, and the scan speaks here: a pane of the visitors' green light hanging low in the
// view, in front of the wall and under the picture, a fan of light up to it from the toy's lamp below the view, the words
// typed on in capitals with a chirp to a letter:
//   SCANNING        and a bar on the charge (it fills only while the button is held; let go and it drains and goes)
//   NO ANOMALY DETECTED   amber, with a flicker, the lamp's two low notes and a short buzz
//   CRYSTAL DETECTED, then MARKED FOR TRANSPORT   (the owner's words) green, a bright rising chirp, as the work wakes
// and it fades a second or two later, or at once when the look is left.
//
// Never over the art: it is put in the strip of the view under the picture, which the look's camera leaves (main.js
// studyCam frames the work at 1.3 times its height); none of it is drawn where the work or its frame lies behind it (each
// fragment's line of sight is tested against the frame: overArt); and its light is added with probe.js's artSafe() besides. Reduce motion: no flicker, no typing, no drift.
//
// Cost: three draw calls while it shows (the dark glass, the pane, the fan), none when not; its canvas redrawn only when
// what it says changes.
//
//   const holo = new ScanHolo(k);   holo.scan(charge) · holo.miss() · holo.found() · holo.marked() · holo.cancel() · holo.hide()
//   holo.update(dt, k)  every frame

import * as THREE from 'three';
import { artSafe } from './probe.js';
import { VIEW } from './visible.js';

const GREEN = new THREE.Color(0.32, 1.0, 0.52), AMBER = new THREE.Color(1.0, 0.62, 0.16);
const CW = 512, CH = 112;                // the pane's canvas
const TYPE = 0.034;                      // seconds a letter, typed on
const HOLD = { miss: 2.0, marked: 2.2 }; // seconds the last words stay up before they fade
const FADE = 0.45;

// The pictures and their frames, kept clear: a fragment whose line of sight from the camera meets a wall inside a frame
// is not drawn at all. The work scanned and the others hung nearest it (MASKS of them; uC a canvas's middle, uN its wall's
// normal, uHalf the frame's half size, along the wall and up). So whatever the camera does, not a pixel of a work or its
// frame is touched (and the pane's and the fan's light is artSafe besides).
const MASKS = 12;
const MASK_U = () => ({ uC: { value: Array.from({ length: MASKS }, () => new THREE.Vector3()) }, uN: { value: Array.from({ length: MASKS }, () => new THREE.Vector3(0, 0, 1)) }, uHalf: { value: Array.from({ length: MASKS }, () => new THREE.Vector2()) }, uMasks: { value: 0 } });
const MASK_V = 'varying vec3 vW; ';
const MASK_VM = 'vW = (modelMatrix * vec4(position, 1.0)).xyz; ';
const MASK_F = /* glsl */`
  uniform vec3 uC[${MASKS}]; uniform vec3 uN[${MASKS}]; uniform vec2 uHalf[${MASKS}]; uniform int uMasks; varying vec3 vW;
  bool overArt() {
    vec3 rd = vW - cameraPosition;
    for (int i = 0; i < ${MASKS}; i++) {
      if (i >= uMasks) break;
      vec3 n = uN[i]; float dn = dot(rd, n); if (dn > -1e-5) continue;       // (seen from in front of its wall only)
      float t = dot(uC[i] - cameraPosition, n) / dn; if (t < 0.0) continue;
      vec3 h = cameraPosition + rd * t - uC[i];
      if (abs(dot(h, vec3(n.z, 0.0, -n.x))) < uHalf[i].x && abs(h.y) < uHalf[i].y) return true;
    }
    return false;
  }`;

function paneMaterial(tex) {
  return artSafe(new THREE.ShaderMaterial({
    uniforms: { uMap: { value: tex }, uCol: { value: GREEN.clone() }, uK: { value: 0 }, uTime: { value: 0 }, uFlick: { value: 0 }, uCalm: { value: 0 }, ...MASK_U() },
    vertexShader: MASK_V + 'varying vec2 vUv; void main() { vUv = uv; ' + MASK_VM + 'gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: MASK_F + /* glsl */`
      uniform sampler2D uMap; uniform vec3 uCol; uniform float uK; uniform float uTime; uniform float uFlick; uniform float uCalm; varying vec2 vUv;
      float h(float x) { return fract(sin(x * 91.7) * 43758.5); }
      void main() {
        if (overArt()) discard;
        vec2 uv = vUv;
        float row = floor(uv.y * 40.0), tear = (1.0 - uCalm) * uFlick * step(0.86, h(row + floor(uTime * 24.0))) * (h(row * 3.1 + uTime) - 0.5) * 0.05;
        uv.x += tear;
        vec4 t = texture2D(uMap, uv);
        vec2 e = min(vUv, 1.0 - vUv) * vec2(${(CW / CH).toFixed(3)}, 1.0);
        float edge = exp(-min(e.x, e.y) * 60.0);                                   // the pane's rim, brightest at its edge
        float fill = 0.07 * smoothstep(0.0, 0.03, min(e.x, e.y));                  // and a faint sheet inside it
        float lines = mix(0.78 + 0.22 * sin(vUv.y * 190.0 - uTime * 9.0 * (1.0 - uCalm)), 1.0, uCalm * 0.5);
        float fl = 1.0 - (1.0 - uCalm) * uFlick * 0.55 * step(0.62, h(floor(uTime * 30.0)));
        float a = (t.r * 0.62 + fill * 0.5 + edge * 0.3) * lines * fl * uK;
        gl_FragColor = vec4(uCol * a, 1.0);
      }`,
    side: THREE.DoubleSide, depthTest: true,
  }));
}
// Behind the words, a pane of dark glass: what is behind it dimmed (dst × (1 - k): never below black), so the green reads
// on a cream wall in a lit gallery. Never where the work or its frame is behind it (overArt).
function glassMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uK: { value: 0 }, ...MASK_U() },
    vertexShader: MASK_V + 'varying vec2 vUv; void main() { vUv = uv; ' + MASK_VM + 'gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: MASK_F + /* glsl */`
      uniform float uK; varying vec2 vUv;
      void main() { if (overArt()) discard; vec2 e = min(vUv, 1.0 - vUv) * vec2(${(CW / CH).toFixed(3)}, 1.0); float m = smoothstep(0.0, 0.06, min(e.x, e.y)); gl_FragColor = vec4(vec3(0.8 * m * uK), 1.0); }`,
    transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide, fog: false,
    blending: THREE.CustomBlending, blendEquation: THREE.ReverseSubtractEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor,
    blendEquationAlpha: THREE.AddEquation, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
  });
}
function fanMaterial() {
  return artSafe(new THREE.ShaderMaterial({
    uniforms: { uCol: { value: GREEN.clone() }, uK: { value: 0 }, uTime: { value: 0 }, ...MASK_U() },
    vertexShader: MASK_V + 'varying vec2 vUv; void main() { vUv = uv; ' + MASK_VM + 'gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: MASK_F + /* glsl */`
      uniform vec3 uCol; uniform float uK; uniform float uTime; varying vec2 vUv;
      void main() {
        if (overArt()) discard;
        float a = pow(vUv.y, 1.6) * 0.16 * (0.75 + 0.25 * sin(vUv.x * 60.0 + uTime * 3.0)) * smoothstep(0.0, 0.25, vUv.x) * smoothstep(1.0, 0.75, vUv.x);
        gl_FragColor = vec4(uCol * a * uK, 1.0);
      }`,
    side: THREE.DoubleSide, depthTest: true,
  }));
}

export class ScanHolo {
  constructor(k) {
    this.k = k;
    const cv = this.cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; this.ctx = cv.getContext('2d');
    const tex = this.tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 4;
    const g = this.group = new THREE.Group(); g.name = 'scan readout'; g.userData.always = true;
    this.pane = new THREE.Mesh(new THREE.PlaneGeometry(1, CH / CW), paneMaterial(tex));
    this.glass = new THREE.Mesh(this.pane.geometry, glassMaterial()); this.pane.add(this.glass);
    // the fan: from the pane's bottom edge (uv.y 1) down to the lamp (uv.y 0), a quad whose bottom two corners meet
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3));
    fg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2));
    fg.setIndex([0, 3, 1, 1, 3, 2]);
    this.fan = new THREE.Mesh(fg, fanMaterial());
    for (const m of [this.pane, this.fan]) { m.renderOrder = 7; m.frustumCulled = false; m.layers.set(VIEW); m.userData.always = true; g.add(m); }
    this.glass.renderOrder = 6; this.glass.frustumCulled = false; this.glass.layers.set(VIEW); this.glass.position.z = -0.002; this.maskFor = null;
    g.visible = false;
    k.group.add(g);
    this.mode = null; this.gapT = 0; this.gapV = null; this.text = ''; this.t = 0; this.k0 = 0; this.bar = -1; this.col = 'g'; this.drawn = '';
    this.v = new THREE.Vector3(); this.q = new THREE.Vector3(); this.dir = new THREE.Vector3(); this.r = new THREE.Vector3(); this.u = new THREE.Vector3();
    // compiled now, not at the first scan (an iOS GPU stalls on a first compile: memory museum-ios-first-draw-stalls)
    if (k.G.warm) { g.visible = true; k.G.warm(g).catch(() => {}).finally(() => { if (!this.mode) g.visible = false; }); }
  }
  get calm() { const G = this.k.G; return !!(G.set && G.set.reduce); }
  _say(text, col, mode) {
    this.text = text; this.col = col; this.mode = mode; this.t = 0; this.typed = this.calm ? text.length : 0; this.left = null;
  }
  // The scan under way: the charge, 0 to 1.
  scan(charge) {
    if (this.mode !== 'scan') this._say('SCANNING', 'g', 'scan');
    this.bar = charge;
  }
  // Let go before it was done: the bar drains and the pane goes.
  cancel() { if (this.mode === 'scan') { this.mode = 'cancel'; this.left = FADE; } }
  miss() {
    this._say('NO ANOMALY DETECTED', 'a', 'miss'); this.bar = -1; this.flick = 0.9;
    const n = this.k.synth; if (n) { n.note(392, 0.16, { type: 'sine', vol: 0.016 }); n.note(294, 0.3, { type: 'sine', vol: 0.014, at: 0.15 }); n.note(140, 0.16, { type: 'square', vol: 0.006, at: 0.02 }); n.note(118, 0.2, { type: 'square', vol: 0.006, at: 0.12 }); }
  }
  found() {
    this._say('CRYSTAL DETECTED', 'g', 'found'); this.bar = -1; this.flick = 0.35;
    const n = this.k.synth; if (n) [1320, 1760, 2349].forEach((f, i) => n.note(f, 0.09, { type: 'square', vol: 0.0045, at: i * 0.06 }));
  }
  marked() {
    this._say('MARKED FOR TRANSPORT', 'g', 'marked'); this.bar = -1; this.flick = 0.25;
    const n = this.k.synth; if (n) [988, 1319, 1760, 2637].forEach((f, i) => n.note(f, 0.14, { type: 'triangle', vol: 0.01, at: 0.05 + i * 0.07 }));
  }
  hide() { this.mode = null; this.group.visible = false; this.k0 = 0; const S = this.k.G.study; if (S) S.zoomFov = 0; }
  // The free stretch along the bottom of the view, in pixels: lo to hi across, above `bottom` (and `over`: above the
  // buttons). Read from the page a few times a second, not every frame.
  _gap(W, H, pad) {
    if (this.gapT > 0 && this.gapV) { this.gapT--; return this.gapV; }
    this.gapT = 8;
    const r = id => { const e = document.getElementById(id); if (!e || e.hidden) return null; const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0 ? b : null; };
    const lab = r('label'), bar = r('studyBar') && document.getElementById('studyBar');
    const band = H * 0.3;                                                           // what reaches down into the bottom of the view
    const lo = lab && lab.bottom > H - band ? lab.right : 0;
    let hi = W, top = H;
    if (bar) for (const b of bar.querySelectorAll('button')) { if (b.hidden) continue; const q = b.getBoundingClientRect(); if (q.width > 0) { hi = Math.min(hi, q.left); top = Math.min(top, q.top); } }
    return (this.gapV = { lo, hi, bottom: 0, over: Math.max(0, H - top) });
  }
  // The masks: the work and the pictures hung nearest it (any wall, any facing: the line of sight decides).
  _masks(a, G) {
    this.maskFor = a;
    const arts = (G.museum.arts || []).filter(q => q.w > 0 && q.h > 0 && !q.obj && Math.abs((q.y || 0) - a.y) < 8 && (q.x - a.x) ** 2 + (q.z - a.z) ** 2 < 400)
      .sort((p, q) => ((p.x - a.x) ** 2 + (p.z - a.z) ** 2) - ((q.x - a.x) ** 2 + (q.z - a.z) ** 2)).slice(0, MASKS);
    if (!arts.includes(a)) { arts.pop(); arts.unshift(a); }
    for (const m of [this.pane.material, this.glass.material, this.fan.material]) {
      const u = m.uniforms; u.uMasks.value = arts.length;
      arts.forEach((q, i) => { const fw = (q.frame || 0.08) + 0.03; u.uC.value[i].set(q.x + q.nx * 0.04, q.y, q.z + q.nz * 0.04); u.uN.value[i].set(q.nx, 0, q.nz); u.uHalf.value[i].set(q.w / 2 + fw, q.h / 2 + fw); });
    }
  }

  _draw() {
    const shown = this.text.slice(0, this.typed), key = `${shown}|${this.bar < 0 ? -1 : Math.round(this.bar * 40)}|${this.mode}`;
    if (key === this.drawn) return; this.drawn = key;
    const c = this.ctx; c.clearRect(0, 0, CW, CH); c.fillStyle = '#fff'; c.strokeStyle = '#fff';
    c.font = '700 34px ui-monospace, Menlo, Consolas, monospace'; c.textBaseline = 'middle'; c.textAlign = 'center';
    if ('letterSpacing' in c) c.letterSpacing = '3px';
    const cursor = this.typed < this.text.length && !this.calm ? '█' : '';
    c.fillText(shown + cursor, CW / 2, this.bar >= 0 || this.mode === 'cancel' ? 40 : CH / 2);
    if (this.bar >= 0) {
      const x0 = 70, x1 = CW - 70, y = 78, n = 24, w = (x1 - x0) / n;
      for (let i = 0; i < n; i++) { const on = (i + 0.5) / n <= this.bar; c.globalAlpha = on ? 1 : 0.22; c.fillRect(x0 + i * w + 2, y - 7, w - 4, 14); }
      c.globalAlpha = 1;
    }
    // little ticks at the pane's corners, as an instrument's display has
    c.lineWidth = 3; const m = 10, L = 22;
    for (const [x, y, sx, sy] of [[m, m, 1, 1], [CW - m, m, -1, 1], [m, CH - m, 1, -1], [CW - m, CH - m, -1, -1]]) { c.beginPath(); c.moveTo(x + sx * L, y); c.lineTo(x, y); c.lineTo(x, y + sy * L); c.stroke(); }
    this.tex.needsUpdate = true;
  }

  // Where it hangs: low in the middle of the view, under the picture (the look's camera leaves that strip of wall), a
  // little over halfway from the camera to the wall, tipped back a touch, as a pane of light thrown up from below would be.
  _place(G) {
    const cam = G.camera, S = G.study, a = S && S.art; if (!a) return false;
    if (a.nx == null) return false;
    const W = innerWidth, H = innerHeight, narrow = W / Math.max(1, H) > 1.95 || W < 720, pad = Math.max(6, H * 0.02);
    let wpx = Math.min(W * (narrow ? 0.4 : 0.34), 440);
    // Not under the label's card nor the look's buttons (on a phone both come down to the bottom of the view): between
    // them, centred under the work as near as it can be.
    const gap = this._gap(W, H, pad), fx = this.q.set(a.x, a.y, a.z).project(cam).x;
    let lo = gap.lo, hi = gap.hi, bottom = gap.bottom;
    if (hi - lo < wpx * 0.6) { lo = 0; hi = W; bottom = gap.over; }            // no room between them: over the buttons instead
    wpx = Math.min(wpx, hi - lo - 2 * pad); const hpx = wpx * CH / CW;
    // Under the frame, in the strip of wall the look leaves. Where the look leaves too little (a tall work in a small room,
    // the label pushing it aside), the look's camera is asked to widen its view just enough (S.zoomFov: main.js studyCam
    // eases into it, and out again when this goes), so that the frame's foot clears the readout.
    const fw = a.reach || a.frame || 0.08, tx = a.nz, tz = -a.nx, hw = a.w / 2 + fw, foot = a.y - a.h / 2 - fw;
    let yb = Infinity;
    for (const u of [-1, 0, 1]) yb = Math.min(yb, this.q.set(a.x + a.nx * 0.05 + tx * hw * u, foot, a.z + a.nz * 0.05 + tz * hw * u).project(cam).y);
    const ymin = -1 + 2 * (bottom + hpx + 2 * pad) / H;
    S.zoomFov = yb < -0.05 ? Math.min(72, 2 * Math.atan(Math.tan(cam.fov * Math.PI / 360) * yb / ymin) * 180 / Math.PI) : 0;
    const cx = Math.max(lo + pad + wpx / 2, Math.min(hi - pad - wpx / 2, (fx + 1) * W / 2)), cy = bottom + pad + hpx / 2;
    const dir = this.dir.set(cx / W * 2 - 1, cy / H * 2 - 1, 0.5).unproject(cam).sub(cam.position).normalize();
    // to the wall's plane along that ray, and a little over half of the way; never under the floor (a look framed on the
    // floor in front of the work looks down at it)
    const den = -(dir.x * a.nx + dir.z * a.nz); if (den < 0.05) return false;
    const toWall = ((cam.position.x - a.x) * a.nx + (cam.position.z - a.z) * a.nz) / den;
    const R = G.plan.byId[a.room], fy = (a.floorFrame ? a.floorFrame.y : R ? R.y : -1e9) + 0.18;
    const toFloor = dir.y < -1e-3 ? (fy - cam.position.y) / dir.y : Infinity;
    const d = Math.max(0.3, Math.min(toWall * 0.55, toFloor * 0.85));
    const p = this.v.copy(cam.position).addScaledVector(dir, d);
    // its width at that depth, for wpx pixels across
    const along = d * dir.dot(cam.getWorldDirection(this.q)), vis = 2 * along * Math.tan(cam.fov * Math.PI / 360) * cam.aspect, w = vis * wpx / innerWidth;
    if (this.maskFor !== a) this._masks(a, G);
    const P = this.pane; P.position.copy(p); P.quaternion.copy(cam.quaternion); P.rotateX(-0.22); P.scale.setScalar(w);
    // the fan: from the pane's bottom corners down to the lamp, out of the view below
    P.updateMatrixWorld();
    const ph = 0.5 * CH / CW, pos = this.fan.geometry.attributes.position;
    const bl = this.r.set(-0.48, -ph, 0).applyMatrix4(P.matrixWorld), br = this.u.set(0.48, -ph, 0).applyMatrix4(P.matrixWorld);
    pos.setXYZ(0, bl.x, bl.y, bl.z); pos.setXYZ(1, br.x, br.y, br.z);
    const lamp = this.q.set(0, -1.35, 0.35).unproject(cam).sub(cam.position).normalize().multiplyScalar(d * 0.55).add(cam.position);
    pos.setXYZ(2, lamp.x + 0.004, lamp.y, lamp.z); pos.setXYZ(3, lamp.x - 0.004, lamp.y, lamp.z); pos.needsUpdate = true;
    return true;
  }

  update(dt, k) {
    if (!this.mode) return;
    const G = k.G;
    if (G.state !== 'study' || !G.study) { this.hide(); return; }
    this.t += dt;
    if (this.typed < this.text.length) {
      const was = Math.floor(this.typed); this.typed = Math.min(this.text.length, this.typed + dt / TYPE);
      const now = Math.floor(this.typed);
      if (now > was && now % 2 === 0 && this.text[now - 1] !== ' ' && k.synth) k.synth.note(this.col === 'a' ? 1500 : 2100 + (now % 4) * 140, 0.025, { type: 'square', vol: 0.0035 });
    }
    // how long it stays: the scan while it is held; the last words a while; then it fades
    if (this.left == null && (this.mode === 'miss' || this.mode === 'marked') && this.typed >= this.text.length) this.left = HOLD[this.mode] + FADE;
    if (this.left != null) { this.left -= dt; if (this.left <= 0) { this.hide(); return; } }
    if (this.mode === 'found' && this.t >= 1.15) this.marked();      // (the first words read, the second)
    if (this.mode === 'cancel') this.bar = Math.max(0, this.bar - dt / 0.5);
    const kIn = Math.min(1, this.k0 + dt / 0.18); this.k0 = kIn;
    const kOut = this.left == null ? 1 : Math.min(1, this.left / FADE);
    if (!this._place(G)) { this.group.visible = false; return; }
    this._draw();
    this.flick = Math.max(0, (this.flick || 0) - dt * 1.2);
    const U = this.pane.material.uniforms, F = this.fan.material.uniforms, col = this.col === 'a' ? AMBER : GREEN;
    U.uCol.value.copy(col); F.uCol.value.copy(col);
    // (while the look glances down to the toy for the meld, the readout steps aside: it would stand over the toy)
    const pk = G.study.peek, kPeek = pk ? Math.max(0, 1 - pk.k * 1.6) : 1;
    U.uK.value = 1.25 * kIn * kOut * kPeek; F.uK.value = kIn * kOut * kPeek; this.glass.material.uniforms.uK.value = kIn * kOut * kPeek;
    if (kPeek <= 0) { this.group.visible = false; return; } U.uTime.value = F.uTime.value = this.t;
    U.uFlick.value = this.flick + (this.mode === 'miss' ? 0.25 : 0); U.uCalm.value = this.calm ? 1 : 0;
    this.group.visible = true;
  }
}
