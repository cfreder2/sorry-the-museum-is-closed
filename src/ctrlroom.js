// The control room's own things, beside the console (src/finale.js builds the room and calls ctrlRoom once the base is
// built; src/finalelaunch.js drives the mouse).
//
//   * The signal wall: the big screen on the back wall, the base's scientists' long work on the craft's call, never
//     finished. The owner, 2026-12-05: "On this screen should be like 'science stuff' trying to understand what they
//     want." The five tones as waveforms in the pads' colours, a spectrogram of the call in its phrases, the visitors'
//     twenty numerals half annotated (lit as many as are awake: G.twenty.count), a star chart with the Moon ringed, and a
//     few typed notes, some of them blacked out. One canvas, drawn once and again only when the count changes; a scan
//     line and the cursor after the heading move in its shader. One draw call. Emissive: no light of its own.
//   * The vent: a small louvred grille low in the wall beside the console (src/grille.js, the same make as every vent in
//     the building), that the console's mouse comes out of the first time the toy pulls up (src/finalelaunch.js _intro).
//     open(k): the grille swings up and back down. mouth / inside / foot: where the mouse comes from and goes to.
//
//   const C = ctrlRoom(k, group, marks, consoleApi)   ->   { screen, vent, tick(dt) }   (either part may be null)

import * as THREE from 'three';
import { louvre, GALV, DARK } from './grille.js';
import { drawGlyph } from './glyphs.js';
import { MOTIF } from './motif.js';

const TAU = Math.PI * 2;

// ---------------------------------------------------------------- the signal wall
const SW = 1536, SH = 604;
const GREEN = '#8dffb0', DIM = 'rgba(141,255,176,.32)', AMBER = '#ffb347', RED = '#ff5a4a';
const MONO = 'ui-monospace, Menlo, Consolas, monospace', HAND = "italic 600 34px 'Segoe Print', 'Bradley Hand', 'Comic Sans MS', cursive";

function drawSignal(c, n) {
  const w = SW, h = SH;
  // the glass: near black, a faint grid
  const bg = c.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#04150f'); bg.addColorStop(1, '#010806'); c.fillStyle = bg; c.fillRect(0, 0, w, h);
  c.strokeStyle = 'rgba(120,255,170,.05)'; c.lineWidth = 1;
  for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x + 0.5, 0); c.lineTo(x + 0.5, h); c.stroke(); }
  for (let y = 0; y < h; y += 32) { c.beginPath(); c.moveTo(0, y + 0.5); c.lineTo(w, y + 0.5); c.stroke(); }
  c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  // the heading, and (the shader's) cursor after it
  c.font = `bold 64px ${MONO}`; c.fillStyle = GREEN; c.fillText('WHAT DO THEY WANT?', 40, 84);
  c.fillStyle = 'rgba(141,255,176,.5)'; c.fillRect(40, 100, w - 80, 2);
  // panel frames
  const panel = (x, y, pw, ph) => { c.strokeStyle = 'rgba(141,255,176,.35)'; c.lineWidth = 2; c.strokeRect(x + 0.5, y + 0.5, pw, ph); for (const [px, py] of [[x, y], [x + pw, y], [x, y + ph], [x + pw, y + ph]]) { c.fillStyle = GREEN; c.fillRect(px - 4, py - 4, 8, 8); } };

  // 1. the five tones: a waveform each, in its pad's colour, with its numeral
  panel(30, 122, 520, 452);
  MOTIF.forEach((note, i) => {
    const y = 172 + i * 78, f = 2 + i * 0.9 + (note.midi % 7) * 0.12;
    drawGlyph(c, i + 1, 68, y, 44, { colour: note.colour });
    c.strokeStyle = note.colour; c.lineWidth = 3; c.beginPath();
    for (let x = 0; x <= 420; x += 3) { const u = x / 420, env = Math.sin(Math.PI * Math.min(1, u * (i === 4 ? 0.7 : 1.4))) ** 0.6, yy = y + Math.sin(u * f * TAU * 2.2) * 26 * Math.max(0, env); x ? c.lineTo(108 + x, yy) : c.moveTo(108 + x, yy); }
    c.stroke();
  });
  c.font = `bold 30px ${MONO}`; c.fillStyle = AMBER; c.fillText('TONES REPEAT IN PHRASES', 48, 562);

  // 2. the call as a spectrogram: time across, the five tones up it, in its three phrases
  const gx = 580, gy = 122, gw = 420, gh = 300;
  panel(gx, gy, gw, gh);
  const rows = [4, 0, 3, 1, 2], cols = 56, cw = gw / cols, rh = gh / 5;      // (the tones bottom to top by pitch: E D A G B)
  let seed = 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let ci = 0; ci < cols; ci++) for (let r = 0; r < 5; r++) { const q = rnd() * 0.16; c.fillStyle = `rgba(80,200,140,${q})`; c.fillRect(gx + ci * cw + 1, gy + gh - (r + 1) * rh + 2, cw - 2, rh - 4); }
  const call = [[0, 2, 4], [1, 3, 0, 2], [3, 1, 4, 0, 4]];      // (a call, as the scientists heard it: three phrases, three, four and five notes)
  let ci = 2;
  for (const ph of call) { for (const t of ph) { const r = rows.indexOf(t), len = t === 4 && ph.length === 5 ? 5 : 2; c.fillStyle = MOTIF[t].colour; c.globalAlpha = 0.9; c.fillRect(gx + ci * cw + 1, gy + gh - (r + 1) * rh + 8, cw * len - 2, rh - 16); c.globalAlpha = 1; ci += len + 1; } ci += 3; }
  c.font = `bold 30px ${MONO}`; c.fillStyle = GREEN; c.fillText('3 · 4 · 5', gx + 14, gy + gh + 44);
  c.font = HAND; c.fillStyle = RED; c.fillText('getting longer?', gx + 190, gy + gh + 46);
  // a box blacked out under it
  c.font = `bold 26px ${MONO}`; c.fillStyle = 'rgba(141,255,176,.7)'; c.fillText('SOURCE:', gx + 14, gy + gh + 104);
  c.fillStyle = '#000'; c.fillRect(gx + 140, gy + gh + 80, 250, 32);
  c.fillStyle = 'rgba(141,255,176,.7)'; c.fillText('FILED BY:', gx + 14, gy + gh + 144); c.fillStyle = '#000'; c.fillRect(gx + 170, gy + gh + 120, 160, 32);

  // 3. the twenty: the visitors' numerals, five by four; lit as many as are awake, the rest dim; some ringed and asked about
  const nx = 1030, ny = 122, nw = 476, nh = 268;
  panel(nx, ny, nw, nh);
  for (let i = 0; i < 20; i++) {
    const col = i % 5, row = Math.floor(i / 5), x = nx + 52 + col * 93, y = ny + 44 + row * 60, lit = i < n;
    drawGlyph(c, i + 1, x, y, 44, { colour: lit ? GREEN : DIM });
  }
  c.strokeStyle = RED; c.lineWidth = 3;
  for (const i of [0, 4, 9, 19]) { const col = i % 5, row = Math.floor(i / 5); c.beginPath(); c.ellipse(nx + 52 + col * 93, ny + 44 + row * 60, 32, 26, -0.2, 0, TAU); c.stroke(); }
  c.font = HAND; c.fillStyle = RED; c.fillText('1?', nx + 84, ny + 30); c.fillText('5?', nx + 456, ny + 30); c.fillText('= 20 !!', nx + 380, ny + 262);
  c.font = `bold 30px ${MONO}`; c.fillStyle = AMBER; c.fillText('IT COUNTS TO 20', nx + 14, ny + nh + 40);

  // 4. a star chart: the Earth, the Moon ringed, an arrow out to it
  const sx = 1030, sy = 430, sw2 = 476, sh2 = 144;
  panel(sx, sy, sw2, sh2);
  seed = 31; for (let i = 0; i < 70; i++) { c.fillStyle = `rgba(200,255,220,${0.25 + rnd() * 0.6})`; const r = rnd() < 0.1 ? 2.2 : 1.2; c.beginPath(); c.arc(sx + 8 + rnd() * (sw2 - 16), sy + 8 + rnd() * (sh2 - 16), r, 0, TAU); c.fill(); }
  c.fillStyle = '#3f8fd8'; c.beginPath(); c.arc(sx + 70, sy + 96, 26, 0, TAU); c.fill(); c.fillStyle = '#7fd08a'; c.beginPath(); c.arc(sx + 64, sy + 90, 10, 0, TAU); c.fill();
  c.fillStyle = '#d9dccf'; c.beginPath(); c.arc(sx + 330, sy + 52, 15, 0, TAU); c.fill();
  c.strokeStyle = RED; c.lineWidth = 3; c.beginPath(); c.arc(sx + 330, sy + 52, 30, 0, TAU); c.stroke();
  c.setLineDash([10, 8]); c.beginPath(); c.moveTo(sx + 100, sy + 84); c.quadraticCurveTo(sx + 210, sy + 20, sx + 296, sy + 52); c.stroke(); c.setLineDash([]);
  c.beginPath(); c.moveTo(sx + 296, sy + 52); c.lineTo(sx + 282, sy + 40); c.moveTo(sx + 296, sy + 52); c.lineTo(sx + 280, sy + 60); c.stroke();
  c.font = HAND; c.fillStyle = RED; c.fillText('PICTURES??', sx + 300, sy + 128);
}

function signalMaterial(tex, cur) {
  return new THREE.ShaderMaterial({
    uniforms: { uMap: { value: tex }, uTime: { value: 0 }, uCalm: { value: 0 }, uCur: { value: new THREE.Vector4(cur[0], cur[1], cur[2], cur[3]) } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */`
      uniform sampler2D uMap; uniform float uTime; uniform float uCalm; uniform vec4 uCur; varying vec2 vUv;
      void main() {
        vec3 col = texture2D(uMap, vUv).rgb;
        // the scan line, slowly down the glass (Reduce motion: none), and the lines of the screen
        float s = fract(-uTime * 0.11), d = vUv.y - s; float band = exp(-d * d * 900.0) * (1.0 - uCalm);
        col += vec3(0.08, 0.32, 0.16) * band + col * band * 0.6;
        col *= 0.9 + 0.1 * step(0.5, fract(vUv.y * 302.0));
        // the cursor after the heading, blinking (still, with Reduce motion)
        float on = mix(step(0.5, fract(uTime * 0.9)), 1.0, uCalm);
        if (vUv.x > uCur.x && vUv.x < uCur.z && vUv.y > uCur.y && vUv.y < uCur.w) col = mix(col, vec3(0.55, 1.0, 0.69), on);
        gl_FragColor = vec4(col * 1.15, 1.0);
      }`,
    toneMapped: false,
  });
}

function signalScreen(k, m, parent) {
  const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH;
  const c = cv.getContext('2d'), G = k.G, count = () => Math.min(20, (G.twenty && G.twenty.given) ? G.twenty.count : 0);
  let n = count(); drawSignal(c, n);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 4;
  // the cursor: just after the heading (measured as drawn)
  c.font = `bold 64px ${MONO}`; const hx = 40 + c.measureText('WHAT DO THEY WANT?').width + 14;
  const mat = signalMaterial(tex, [hx / SW, 1 - 90 / SH, (hx + 30) / SW, 1 - 34 / SH]);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(m.w, m.h), mat);
  mesh.position.set(m.x + m.fx * 0.004, m.y + m.h / 2, m.z + m.fz * 0.004); mesh.rotation.y = Math.atan2(m.fx, m.fz); mesh.name = 'signal wall';
  parent.add(mesh);
  let t = 0, check = 0;
  return {
    mesh,
    tick(dt) {
      t += dt; mat.uniforms.uTime.value = t; mat.uniforms.uCalm.value = G.set && G.set.reduce ? 1 : 0;
      if ((check -= dt) > 0) return; check = 0.5;
      const q = count(); if (q !== n) { n = q; drawSignal(c, n); tex.needsUpdate = true; }
    },
  };
}

// ---------------------------------------------------------------- the vent
// On the wall behind the console (the window's wall): the nearest stretch of solid wall to the console's end, clear of
// the window and the doors. Its foot 4 cm off the floor, its face into the room.
function mouseVent(k, parent, con) {
  const P = k.plan, R = P.byId['B-ctrl'], tc = con && con.mark; if (!R || !tc) return null;
  const ux = tc.fz, uz = -tc.fx, end = 2.5;      // (the console's long way, and half its length: src/finalefit.js bToneConsole)
  // which wall is behind it: the one the console backs on to (its facing reversed)
  const back = { x: -tc.fx, z: -tc.fz }, along = Math.abs(back.z) > 0.5 ? 'x' : 'z';
  const wallC = along === 'x' ? (back.z > 0 ? R.z1 : R.z0) : (back.x > 0 ? R.x1 : R.x0);
  const lo = along === 'x' ? R.x0 : R.z0, hi = along === 'x' ? R.x1 : R.z1;
  const gaps = P.doors.filter(d => (d.a === R.id || d.b === R.id) && (along === 'x' ? Math.abs((d.z0 + d.z1) / 2 - wallC) < 0.6 && d.x1 - d.x0 > d.z1 - d.z0 : Math.abs((d.x0 + d.x1) / 2 - wallC) < 0.6 && d.z1 - d.z0 > d.x1 - d.x0)).map(d => along === 'x' ? [d.x0, d.x1] : [d.z0, d.z1]);
  const free = s => s > lo + 0.5 && s < hi - 0.5 && !gaps.some(([a, b]) => s > a - 0.55 && s < b + 0.55);
  const at = (u) => along === 'x' ? tc.x + ux * u : tc.z + uz * u;
  // try along the wall from each end of the console outwards, nearest first
  let s = null;
  for (let o = 0; o < 14 && s == null; o += 0.25) for (const e of [-1, 1]) { const q = at(e * (end + 0.3)) + Math.sign(at(e) - at(0)) * o; if (free(q)) { s = q; break; } }
  if (s == null) return null;
  const y = R.y, W = 0.46, H = 0.3;
  const px = along === 'x' ? s : wallC + back.x * -0.012, pz = along === 'x' ? wallC + back.z * -0.012 : s;
  const g = new THREE.Group(); g.position.set(px, y + 0.04, pz); g.rotation.y = Math.atan2(-back.x, -back.z); g.name = 'mouse vent';
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.4, emissive: 0x1a1e22, emissiveIntensity: 1 });
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.03, H - 0.03), new THREE.MeshBasicMaterial({ color: 0x010101 })); hole.position.set(0, H / 2, -0.005); g.add(hole);
  // a frame round it, and the grille itself on a hinge along its top, so that it swings up and out
  const frame = new THREE.Mesh(louvre(W + 0.08, H + 0.08, 0, DARK, DARK, 0.04), mat); frame.position.set(0, -0.04, 0.002); g.add(frame);
  const hinge = new THREE.Group(); hinge.position.set(0, H, 0.018); g.add(hinge);
  const grille = new THREE.Mesh(louvre(W, H, 4, GALV, DARK, 0.035), mat); grille.position.set(0, -H, 0); hinge.add(grille);
  // two glowing footprints on the floor in front of it: something comes and goes this way
  const fp = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 1.6, 0.6) }), fg = new THREE.CircleGeometry(0.022, 8); fg.rotateX(-Math.PI / 2);
  for (const [dx, dz] of [[-0.05, 0.2], [0.05, 0.3], [-0.04, 0.45], [0.06, 0.56]]) { const f = new THREE.Mesh(fg, fp); f.position.set(dx, -0.035, dz); g.add(f); }
  parent.add(g);
  g.updateMatrixWorld(true);
  const W2 = v => g.localToWorld(v);
  let open = 0, want = 0;
  return {
    group: g,
    inside: W2(new THREE.Vector3(0, -0.04, -0.25)), mouth: W2(new THREE.Vector3(0, -0.04, 0.4)),
    // where the mouse goes up the console: just past its end on the vent's side, at its front corner
    foot: (() => { const e = Math.sign(along === 'x' ? (s - at(0)) * ux : (s - at(0)) * uz) || 1, u = e * (end + 0.14); return { u, x: tc.x + ux * u + tc.fx * 0.1, z: tc.z + uz * u + tc.fz * 0.1, y, top: tc.y + 0.06, uTop: e * (end - 0.25) }; })(),
    open(k2) { want = 1; if (k2 && k2.sound && k2.sound.tick) k2.sound.tick(0.04, 340, 0.05); },
    close(k2) { want = 0; if (k2 && k2.sound && k2.sound.tick) k2.sound.tick(0.04, 260, 0.04); },
    tick(dt) { if (open === want) return; open += Math.sign(want - open) * Math.min(Math.abs(want - open), dt * 5); hinge.rotation.x = -1.25 * open; },
  };
}

export function ctrlRoom(k, parent, marks, con) {
  const ss = marks.find(m => m.kind === 'signalscreen');
  const screen = ss ? signalScreen(k, ss, parent) : null;
  const vent = mouseVent(k, parent, con);
  return { screen, vent, tick(dt) { if (screen) screen.tick(dt); if (vent) vent.tick(dt); } };
}
