// The ballpark and the call (ballpark.js uses both).
//
//   * The grounds crew's note, pinned to the backstop's padding behind the plate: they cannot get the coloured rings out
//     of the outfield, the players have come to like the warm ground, and they hum five notes out there. The notes are
//     written out on a staff at the foot of it, in the call's colours (motif.js). Drive up to it and read it (READ).
//   * Five home runs in a round, and the field answers: the five marks round the rings over the silo (story.js draws
//     them) light one by one to the five notes of the call, each throwing a great ray of light up into space; they hold,
//     the call is sung again, they fade; and then a little saucer comes down out of the sky, has a look at the snowman
//     on the mound, goes round him twice and zips off over the lake.
//
// Nothing here is built until it is first wanted (the note when the ballpark is, the show the first time it plays), and
// nothing runs per frame unless the note is up or the show is on.
import * as THREE from 'three';
import { MOTIF, motifTimes, playMotif } from './motif.js';
import { clue } from './cluelog.js';      // the Field-trip notebook's clue log

const TAU = Math.PI * 2;

// ---------------------------------------------------------------- the note
const LINES = [
  'GROUNDS CREW — BUTLER FIELD',
  null,
  'Can’t get the coloured rings out of the outfield. Rolled it, salted it, blew it off. They’re back by morning.',
  'The players say it’s strange, but they’ve come to enjoy it. The ground out there is slightly warmer.',
  'They’re always humming the same tune out in centre field. Five notes. Sounds like this:',
];
const HAND = '"Bradley Hand", "Segoe Print", "Marker Felt", "Comic Sans MS", cursive';

export function noteCanvas() {      // (also the notebook's scrapbook, src/scrapbook.js)
  const W = 560, cv = document.createElement('canvas'), g = cv.getContext('2d'), font = `27px ${HAND}`;
  g.font = font; const lines = [];
  for (const para of LINES) {
    if (para === null) { lines.push(null); continue; }
    let line = '';
    for (const w of para.split(' ')) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > W - 96 && line) { lines.push(line); line = w; } else line = t; }
    lines.push(line); lines.push(null);
  }
  const LH = 35, GAP = 10, body = lines.reduce((s, l) => s + (l === null ? GAP : LH), 0), STAFF = 190, H = 70 + body + STAFF + 70;
  cv.width = W; cv.height = H;
  // a page off a clipboard: ruled, a coffee ring, the clip's bite at the top
  g.fillStyle = '#efe9d6'; g.fillRect(12, 12, W - 24, H - 24);
  g.strokeStyle = 'rgba(80,120,170,.16)'; g.lineWidth = 1;
  for (let y = 60; y < H - 20; y += LH) { g.beginPath(); g.moveTo(20, y); g.lineTo(W - 20, y); g.stroke(); }
  g.strokeStyle = 'rgba(200,80,80,.22)'; g.beginPath(); g.moveTo(52, 16); g.lineTo(52, H - 16); g.stroke();
  g.strokeStyle = 'rgba(120,85,40,.16)'; g.lineWidth = 7; g.beginPath(); g.arc(W - 70, 120, 40, 0.3, 5.9); g.stroke();
  g.fillStyle = 'rgba(90,96,108,.85)'; g.fillRect(W / 2 - 70, 0, 140, 22);
  g.fillStyle = '#26304a';
  let y = 74;
  for (const l of lines) {
    if (l === null) { y += GAP; continue; }
    g.font = l.startsWith('GROUNDS CREW') ? `bold 25px ${HAND}` : font;
    g.fillText(l, 64, y); y += LH;
  }
  // the staff: five lines, the five notes on it (D, G, B, A, then E held), each in its colour, its name under it
  const x0 = 64, x1 = W - 50, sp = 16, top = y + 34, bot = top + sp * 4;
  g.strokeStyle = 'rgba(38,48,74,.85)'; g.lineWidth = 1.6;
  for (let i = 0; i < 5; i++) { const ly = top + i * sp + Math.sin(i * 1.7) * 0.8; g.beginPath(); g.moveTo(x0, ly); g.quadraticCurveTo((x0 + x1) / 2, ly + 1.5, x1, ly - 0.5); g.stroke(); }
  g.lineWidth = 2.2; g.beginPath(); g.moveTo(x1, top); g.lineTo(x1, bot); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(x1 + 5, top); g.lineTo(x1 + 5, bot); g.stroke();
  // a hand-drawn clef: a loop round the second line and a tail
  g.lineWidth = 2.4; g.beginPath();
  const cx = x0 + 22, cy = top + sp * 3;
  g.moveTo(cx + 2, bot + 14); g.bezierCurveTo(cx - 10, bot + 18, cx - 10, bot + 2, cx + 1, bot + 4);
  g.lineTo(cx + 4, top - 18); g.bezierCurveTo(cx + 18, top - 8, cx + 6, top + sp * 1.6, cx - 8, cy);
  g.bezierCurveTo(cx - 16, cy + 18, cx + 18, cy + 20, cx + 16, cy + 2); g.bezierCurveTo(cx + 14, cy - 10, cx - 2, cy - 10, cx - 1, cy + 4);
  g.stroke();
  g.font = `italic 20px ${HAND}`; g.fillStyle = 'rgba(38,48,74,.8)'; g.fillText('slow, hummed', x0 + 54, top - 18);
  const STEP = { D: -1, E: 0, G: 2, A: 3, B: 4 }, n = MOTIF.length, xs = i => x0 + 96 + i * ((x1 - x0 - 140) / (n - 1));
  MOTIF.forEach((m, i) => {
    const s = STEP[m.name], nx = xs(i), ny = bot - s * sp / 2, held = m.beats > 1;
    g.save(); g.translate(nx, ny); g.rotate(-0.35);
    g.beginPath(); g.ellipse(0, 0, 9.5, 6.8, 0, 0, TAU);
    if (held) { g.lineWidth = 2.6; g.strokeStyle = m.colour; g.stroke(); g.strokeStyle = '#26304a'; g.lineWidth = 1; g.stroke(); }
    else { g.fillStyle = m.colour; g.fill(); g.lineWidth = 1.3; g.strokeStyle = '#26304a'; g.stroke(); }
    g.restore();
    g.strokeStyle = '#26304a'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(nx + 8.6, ny - 2); g.lineTo(nx + 8.6, ny - 52); g.stroke();
    if (held) { g.fillStyle = '#26304a'; g.beginPath(); g.arc(nx + 17, ny - 3, 2.6, 0, TAU); g.fill(); }
    g.font = `bold 24px ${HAND}`; g.fillStyle = m.colour; g.fillText(m.name, nx - 7, bot + 52);
    g.font = `bold 24px ${HAND}`; g.strokeStyle = 'rgba(38,48,74,.5)'; g.lineWidth = 0.8; g.strokeText(m.name, nx - 7, bot + 52);
  });
  g.font = `italic 30px ${HAND}`; g.fillStyle = '#26304a'; g.fillText('— Grounds crew', W - 250, H - 40);
  return cv;
}

/** The note on the backstop. `at`: { x, y, z, face } (face: the angle it looks along, towards the field). */
export function fieldNote(group, at) {
  const cv = noteCanvas(), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const w = 0.3, h = w * cv.height / cv.width;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.95, 0.94, 0.9) }));
  m.position.set(at.x, at.y, at.z); m.rotation.set(0, at.face, 0.04); m.name = 'crew note';
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), new THREE.MeshBasicMaterial({ color: 0xd8302a })); pin.position.set(0, h / 2 - 0.025, 0.01); m.add(pin);
  group.add(m);
  const el = document.createElement('div'); el.id = 'crewCard'; el.setAttribute('role', 'img');
  el.setAttribute('aria-label', 'A note from the grounds crew. ' + LINES.filter(Boolean).join(' ') + ' The notes: ' + MOTIF.map(n => n.name).join(', ') + ', the last one held.');
  el.style.cssText = 'position:fixed;left:50%;top:46%;transform:translate(-50%,-50%) rotate(-1deg);width:min(86vmin,420px);pointer-events:none;opacity:0;transition:opacity .25s;z-index:30;filter:drop-shadow(0 10px 24px rgba(0,0,0,.55))';
  cv.style.cssText = 'width:100%;height:auto;display:block'; el.appendChild(cv); document.body.appendChild(el);
  const N = { showing: false, cardAt: null, spot: { x: at.x + Math.sin(at.face) * 0.5, z: at.z + Math.cos(at.face) * 0.5 },
    show(on, p, t) { if (on) clue('crew:backstop', 'letter', LINES[0], LINES.slice(2).filter(Boolean).join('\n') + '\n(Five notes on a staff: ' + MOTIF.map(n => n.name).join(', ') + ', the last one held.)', 'Butler Field'); el.style.opacity = on ? '1' : '0'; N.showing = on; N.cardAt = on ? { x: p.x, z: p.z, t } : null; },
    // driven away from it, or long enough looked at: put away
    tick(p, t) { if (N.cardAt && (Math.hypot(p.x - N.cardAt.x, p.z - N.cardAt.z) > 1.2 || t - N.cardAt.t > 30)) N.show(false); } };
  return N;
}

// ---------------------------------------------------------------- the show
const BEAT = 0.55;

export class FieldShow {
  constructor(bp, k) { this.bp = bp; this.k = k; this.on = false; this.built = false; this.look = new THREE.Vector3(); }

  _build() {
    const k = this.k, sq = k.plan.grounds && k.plan.grounds.silo; if (!sq) return false;
    const cx = (sq.x0 + sq.x1) / 2, cz = (sq.z0 + sq.z1) / 2, hx = (sq.x1 - sq.x0) / 2, hz = (sq.z1 - sq.z0) / 2;
    this.centre = new THREE.Vector3(cx, 0, cz);
    const g = this.g = new THREE.Group(); g.name = 'field call'; g.visible = false; this.bp.g.add(g);
    // the five marks round the broken ring (as story.js's ringTexture lays them out: at 0.84 of the way to the edge,
    // starting at the far side, every fifth of a turn)
    const disc = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
    const beamGeo = new THREE.CylinderGeometry(4.2, 1.5, 700, 24, 1, true).translate(0, 350, 0);
    this.marks = MOTIF.map((m, i) => {
      const a = -Math.PI / 2 + i * TAU / 5, x = cx + Math.cos(a) * 0.84 * hx, z = cz + Math.sin(a) * 0.84 * hz, col = new THREE.Color(m.colour);
      const glowM = new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(2.4), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
      const d = new THREE.Mesh(disc, glowM); d.position.set(x, 0.04, z); d.scale.setScalar(2.4); d.renderOrder = 6; g.add(d);
      const halo = new THREE.Mesh(disc, glowM.clone()); halo.position.set(x, 0.035, z); halo.scale.setScalar(6); halo.renderOrder = 5; g.add(halo);
      const U = { uOn: { value: 0 }, uT: { value: 0 }, uC: { value: col.clone().multiplyScalar(1.6) }, uCalm: { value: 0 } };
      const beamM = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        vertexShader: 'varying vec2 vUv; varying vec3 vN, vV; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: 'uniform float uOn, uT, uCalm; uniform vec3 uC; varying vec2 vUv; varying vec3 vN, vV; void main(){ float edge = pow(abs(dot(normalize(vN), normalize(vV))), 1.6); float up = pow(1.0 - vUv.y, 0.55) * smoothstep(0.0, 0.01, vUv.y); float fl = mix(0.82 + 0.18 * sin(uT * 23.0 + vUv.y * 40.0) * sin(uT * 7.0), 1.0, uCalm); float bands = mix(0.75 + 0.25 * sin(vUv.y * 160.0 - uT * 9.0), 1.0, uCalm); gl_FragColor = vec4(uC * edge * up * fl * bands * uOn * 0.9, 1.0); }' });
      const beam = new THREE.Mesh(beamGeo, beamM); beam.position.set(x, 0, z); beam.frustumCulled = false; beam.renderOrder = 7; beam.visible = false; g.add(beam);
      return { x, z, d, halo, beam, U, k: 0 };
    });
    // the saucer: small (a metre and a bit across), a domed hull, a ring of lights round it that run through the call's colours
    const ufo = this.ufo = new THREE.Group(); ufo.visible = false; g.add(ufo);
    const hull = new THREE.Mesh(new THREE.SphereGeometry(0.62, 28, 12), new THREE.MeshStandardMaterial({ color: 0xaab4c0, metalness: 0.85, roughness: 0.28, emissive: 0x223040, emissiveIntensity: 0.6 }));
    hull.scale.y = 0.22; ufo.add(hull);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 10, 0, TAU, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x9dffc4, emissive: 0x4dff9a, emissiveIntensity: 0.9, transparent: true, opacity: 0.75, roughness: 0.1 }));
    dome.position.y = 0.08; ufo.add(dome);
    this.bulbs = [];
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, b = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(MOTIF[i % 5].colour).multiplyScalar(2.2) })); b.position.set(Math.cos(a) * 0.6, 0, Math.sin(a) * 0.6); ufo.add(b); this.bulbs.push(b); }
    const under = new THREE.Mesh(disc, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.35, 1.6, 0.8), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    under.position.y = -0.06; under.scale.setScalar(0.45); ufo.add(under);
    this.built = true; return true;
  }

  start() {
    if (!this.built && !this._build()) return false;
    const k = this.k, S = k.sound, c = S && S.ctx;
    this.on = true; this.t = 0; this.g.visible = true; this.ufo.visible = false;
    for (const m of this.marks) { m.k = 0; m.beam.visible = false; }
    this.times = motifTimes(BEAT); this.T0 = 0.8;
    const sing = (when, o) => { if (c && c.state === 'running' && S.master) playMotif(c, S.master, c.currentTime + when, o); };
    sing(this.T0, { beat: BEAT, gain: 0.11 });
    this.second = this.T0 + 5.6; sing(this.second, { beat: BEAT * 0.9, gain: 0.07, transpose: -12 });      // the call again, an octave down, under the held rays
    this.endRays = this.second + 6.2;
    this.ufoAt = this.endRays + 0.6;
    // (no "The rings in the outfield are lighting up.": they are seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    return true;
  }

  stop() { this.on = false; if (this.g) this.g.visible = false; this.bp.showLook = null; }

  // Returns false once it is all over.
  update(dt) {
    if (!this.on) return false;
    const t = (this.t += dt), bp = this.bp, calm = !!bp.calm;
    // the marks and their rays: each comes on with its note, they all hold, then fade together
    const fade = Math.max(0, Math.min(1, (this.endRays - t) / 2));
    this.marks.forEach((m, i) => {
      const on = t >= this.T0 + this.times[i].t;
      m.k = on ? Math.min(1, m.k + dt / 0.25) : 0;
      const k = m.k * fade, pulse = calm ? 1 : 0.85 + 0.15 * Math.sin(t * 6 + i);
      m.d.material.opacity = 0.9 * k * pulse; m.halo.material.opacity = 0.35 * k;
      m.beam.visible = k > 0.001; m.U.uOn.value = k; m.U.uT.value = t; m.U.uCalm.value = calm ? 1 : 0;
    });
    // the camera: up at the rays as they rise, then at the snowman for the saucer
    if (t < this.ufoAt) this.look.set(this.centre.x, Math.min(26, 4 + t * 4), this.centre.z);
    else this.look.set(bp.M.x, bp.M.y + 1.4, bp.M.z);
    bp.showLook = this.look;
    // the saucer: down out of the sky, round the snowman twice, and off over the lake
    const u = t - this.ufoAt, M = bp.M, o = this.ufo, R = 2.3, Y = M.y + 2.2;
    if (u >= 0) {
      o.visible = true;
      const DOWN = 2.6, ROUND = 4.2, ZIP = 1.4, a0 = Math.atan2(this.centre.z - M.z, this.centre.x - M.x);
      if (u < DOWN) {
        const e = 1 - (1 - u / DOWN) ** 3, sx = this.centre.x, sz = this.centre.z;
        o.position.set(sx + (M.x + Math.cos(a0) * R - sx) * e, 140 + (Y - 140) * e, sz + (M.z + Math.sin(a0) * R - sz) * e);
        // (no "Something small has come down to look.": it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
      } else if (u < DOWN + ROUND) {
        const a = a0 + ((u - DOWN) / ROUND) * TAU * 2;
        o.position.set(M.x + Math.cos(a) * R, Y + Math.sin(u * 3) * 0.12, M.z + Math.sin(a) * R);
      } else if (u < DOWN + ROUND + ZIP) {
        if (!this.zipped) { this.zipped = true; const s = this.k.synth; if (s) { [500, 750, 1100, 1650, 2400].forEach((f, i) => s.note(f, 0.09, { type: 'sine', vol: 0.05, at: i * 0.045 })); s.noise(0.35, { vol: 0.05, lp: 3000 }); } }
        const z = (u - DOWN - ROUND) / ZIP, e = z * z * z, a = a0 + TAU * 2;
        o.position.set(M.x + Math.cos(a) * R + 260 * e, Y + 160 * e, M.z + Math.sin(a) * R + 60 * e);
      } else { this.zipped = false; this.stop(); return false; }
      o.rotation.y += dt * 5; o.rotation.z = Math.sin(u * 2) * 0.12;
      this.bulbs.forEach((b, i) => { b.visible = calm || ((Math.floor(u * 10) + i) % 3 !== 0); });
      // the snowman watches it go round
      if (bp.pHead) { const want = Math.atan2(o.position.x - M.x, o.position.z - M.z) - bp.pitcher.rotation.y; let a = Math.atan2(Math.sin(want), Math.cos(want)); a = Math.max(-1.4, Math.min(1.4, a)); bp.pHead.rotation.y += (a - bp.pHead.rotation.y) * Math.min(1, dt * 6); }
    }
    return true;
  }
}
