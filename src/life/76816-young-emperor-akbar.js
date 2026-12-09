// Basawan (designer) and Shankar (painter), The Young Emperor Akbar Arrests the Insolent Shah Abu'l-Maali, a page from
// the Akbarnama (Mughal, about 1590-95), Gallery 141. The word: settle.
//
// Opaque watercolour and gold on paper, 32 by 19 cm, a page of the book of Akbar's reign that he had written and
// painted in his own workshop; the museum says Basawan designed it and painted the faces of the young emperor, the
// regent Bairam Khan and the disgraced courtier, and Shankar painted the rest. Akbar is thirteen, three days on the
// throne, sitting in gold under a great green canopy in a tented camp pitched in a garden, and his late father's
// favourite, who has been insolent to him, is being seized at his feet in a red robe. Round them the whole camp is in
// a stir: men crowd and point, the camp's cloth wall (the qanat, white cloth printed with flowering plants in arched
// panels, hung on gilt poles with stacked gold beads at the top) curves across the foot of the page with men at work
// at it, a groom holds a black horse, and just right of the platform a falconer in a pink coat holds up his yellow
// glove, and his goshawk, startled, is half off it with its wings flung up. It is the one creature on the page caught
// in the air. The page is about a disturbance put down and a young ruler sitting still through it; the camp, the
// museum says, matters too, for Akbar spent much of his reign on the move. So the word is settle: what the court does,
// what the hawk does, what a camp does when it is pitched.
//
// Look at it and the camp is pitched in front of the picture: seven gilt poles swing up off the floor, in pairs from
// the ends, each with a dull knock as it stands; and from the outer poles the cloth runs out panel by panel, bellying
// and settling, until a low wall of his printed cloth (his red bands, his frieze of small red and blue flowers, his
// orange-red arches with a flowering plant or a cypress in each) curves round the floor under the picture, 0.85 m out
// at the middle. Beside the right of the frame, where it is on the page, the hawk soaks into the air as the paint does
// into paper, in the page's pose, wings up in a V, tail down, legs hanging. It gathers itself, beats, and is off: out
// and round in front of the picture, a few quick beats and a glide as a goshawk goes, round over the cloth's left end and low
// along inside it, and up in a swoop onto the gilt top of the middle pole. It flares, legs reaching, brakes with two beats and grips; the pole
// gives under it and sways back (the cloth beside it with it), its bell rings. It holds its wings up a moment to
// balance, folds them away, turns on the perch, rouses (puffs every feather out, shakes, sleeks down, the bell again),
// and then turns its head up to the picture, to the falconer's glove it came off, and stays so. While you keep looking
// it sits: looks about the room now and then, never at you, rouses again, and looks back up. When you stop it opens
// its wings, lifts off, flies back up beside the frame and soaks away into the page; the cloth runs back to the poles
// and the poles lie down and go. The one line on screen: "The hawk flies down."
//
// How it is made (src/life/basawan-hawk.js): everything is painted once on two canvas sheets in his manner, flat
// opaque colour with no modelled light, a fine warm dark line round every form and every feather: the hawk measured
// off his (the grey-brown coverts with their paler edges, the quills finely barred, the long barred tail with its pale
// tip, the pale finely barred breast, the dark crown and the white stripe over the orange eye, the dark hooked bill on
// its yellow cere, the yellow feet with the bell above them), and the cloth and the gold beads off the qanat at the foot
// of the page. The hawk is nine cards: the wings are true flat planes, two to a wing, that beat, bend at the wrist and
// fold; the body, tail, head and legs are cards that turn about their own length to face the eye, each painted from
// above, from the side and from below (the head in profile, from the front and from behind), eased from one view to
// the next as the eye goes round it, never switched; the body has a second set with the wings folded over it, into
// which the wing planes fold away. The cloth is six panels of 11 by 5 points that belly and sway; the poles and their
// beaded tops are cards. Three draw calls: the hawk, the wall, the soft shadows. Nothing is solid; the toy drives
// through the cloth. The build is made in slices (the two sheets a cell at a time), the frame's work allocates nothing,
// and no light is added.
//
// Where it reaches: the wall stays on the floor, 0.43 m high, its poles 0.62 m, its ends at the wall 1.35 m either
// side of the picture's middle; nothing comes near the picture but the hawk, which forms 0.2 m out from the wall and
// 0.66 m right of the middle (clear of the frame) at 1.5 m up, and goes back there; its flight keeps below 1.35 m and
// between 0.55 and 1.3 m out, on the side of the door, away from the gods in their cases along the south wall (the
// nearest, the Nataraja, is more than 3 m off); the Holi show is on the far wall, 14 m away.
//
// Sound, all of it from what is in front of you (no music: nothing in this picture plays, and no tune is added to say
// where it is from): the poles' knocks, the cloth, the hawk's wingbeats, and its falconer's bell, a small bright high
// ring when it lands and when it rouses. With "Reduce motion and flashing" on (read as it runs): the wingbeats are half
// as fast, the pole's sway and the cloth's billow are smaller, the rouse's shake is gentler and slower, and every sound
// is softer, with softer onsets; nothing here flashes at any setting.
//
// The hawk is also what gets out (src/escape/hawk.js); while it is out, the camp is pitched and nothing comes down on it.
//
// What it does not do: no person of the page is brought out or moved. Akbar is a boy of thirteen and the courtier is
// a man being seized, at the edge of harm; the arrest is not acted, nothing in it is shown, and the hawk looks up at
// the page instead of anyone coming out of it; no weapon, matchlock or club of the page is built; the canopy, the
// emperor's own shade, is left over him; and no music, costume or turban is used to say "Mughal".
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, flight } from '../paintlife.js';
import { LOWMEM } from '../budget.js';
import { noise } from './stagecraft.js';
import { hawkSheet, qanatSheet, sheetTexture, cardMaterial, Hawk, Qanat, newPose, sm, QW, QH } from './basawan-hawk.js';

const TAU = Math.PI * 2;
const ss = (x, a, b) => sm((x - a) / (b - a));
const hump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const crossed = (a, b, x) => a < x && b >= x;
const lerpA = (a, b, k) => a + wrap(b - a) * k;
const near = (a, ref) => ref + wrap(a - ref);      // (angle a, taken the way round nearest ref)
// (a pose's own fields for this frame, before a part sets the rest)
function resetPose(P) { P.s = S; P.puff = 0; P.hTilt = 0; P.twist = 0; P.roll = 0; P.elR = P.elL = P.sweepR = P.sweepL = P.bendR = P.bendL = P.foldR = P.foldL = NaN; }
// P eased toward Q by k (angles the short way round)
const MIXF = ['x', 'y', 'z', 'pitch', 'roll', 'el', 'sweep', 'bend', 'fold', 'twist', 'wing', 'folded', 'fan', 'tail', 'hPitch', 'hTilt', 'legs', 'puff', 'form'];
function mixPose(P, Q, k) {
  for (let i = 0; i < MIXF.length; i++) { const f = MIXF[i]; P[f] = P[f] + (Q[f] - P[f]) * k; }
  P.yaw = lerpA(P.yaw, Q.yaw, k); P.hYaw = lerpA(P.hYaw, Q.hYaw, k);
  for (let j = 0; j < 2; j++) for (let c = 0; c < 3; c++) P.feet[j][c] += (Q.feet[j][c] - P.feet[j][c]) * k;
}
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- the camp's wall
// An arc of cloth round the floor in front of the picture: its middle 0.85 m out, its ends at the wall's foot 1.35 m to
// either side; seven gilt poles, six panels. In stage terms (u along the wall to the right, out from the picture).
const ARC = { oc: -0.97, r: 1.82, half: Math.asin(1.35 / 1.82), poles: 7 };
const POLE_OUT = 0.014, PERCH = 3;
const poleAt = j => { const th = -ARC.half + 2 * ARC.half * j / (ARC.poles - 1); return { th, u: Math.sin(th), o: Math.cos(th) }; };
// When each pole swings up (ends first, in pairs) and each panel runs out (from its outer pole)
const RISE = [0.3, 0.55, 0.8, 1.05, 0.8, 0.55, 0.3], RISE_D = 0.36;
const RUN = [0.72, 0.98, 1.24, 1.24, 0.98, 0.72], RUN_D = 0.42;

// ---------------------------------------------------------------- the hawk's times (show seconds)
const T = {
  form: [0.9, 1.9],          // it soaks in beside the frame, in the picture's pose
  crouch: 2.0, launch: 2.42, // gathers itself, and goes
  land: 5.78,                // its feet on the finial
  fold: [6.45, 6.95],        // the wings fold away
  rouse: [7.05, 7.95],       // it rouses: puffs up, shakes, sleeks down
  look: 8.0,                 // and turns its head up to the picture
};
// Where it comes out: beside the frame's right edge, at the height it is on the page; and the line it flies.
const OUT = [0.66, 0.2, 1.5];
const BLEND = 0.2;
const YAWN = 400;                  // the steps its heading along the line is tabled in
// flap-flap-flap and glide, as a hawk goes: [from, to] of each burst of wingbeats
const FLAPS = [[2.35, 3.2], [3.7, 4.3], [4.85, 5.25]];
const S = 1.3;                     // the hawk's size: 0.55 m from bill to tail, 1.05 m across the wings
const PATH = [[0.66, 0.2, 1.5], [0.86, 0.66, 1.3], [0.62, 1.12, 1.12], [-0.12, 1.3, 1.02], [-0.78, 1.26, 0.9], [-1.26, 1.1, 0.8], [-1.44, 0.8, 0.72], [-1.2, 0.58, 0.64], [-0.72, 0.58, 0.58], [-0.3, 0.68, 0.56], [-0.07, 0.8, 0.62]];

lifeFor(76816, {
  title: /^The Young Emperor Akbar Arrests/,
  word: 'settle',
  stage: { out: 1.7, half: 1.5, cam: { dist: 2.4, side: -0.3, height: 0.85, fov: 58, lookU: -0.05, lookOut: 0.6, lookH: 0.97 } },
  wake: 2, ret: 2.2,

  build(L) {
    this.done = false; this.ready = false; this.off = 0;
    const job = this.job = L.slices(this.make(L), () => this.finished(L));
    this.finish = () => job.finish();
  },
  finished(L) {
    this.done = true; this.ready = true;
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && G.camera && L.group) {
      const was = L.group.visible; L.group.visible = true;
      const p = G.warm ? G.warm(L.group) : r.compileAsync ? r.compileAsync(L.group, G.camera, G.scene) : null;
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2500); }
      L.group.visible = was;
    }
    this.hideAll();
  },
  live() { return this.done === true && this.ready !== false; },
  *make(L) {
    const k = LOWMEM ? 0.5 : 1;
    // his two sheets, a cell at a time
    const hs = hawkSheet(k); let r; do { r = hs.next(); if (!r.done) yield; } while (!r.done);
    const hawkTex = this.hawkTex = sheetTexture(r.value);
    const qs = qanatSheet(k); do { r = qs.next(); if (!r.done) yield; } while (!r.done);
    const qTex = this.qTex = sheetTexture(r.value);
    yield;
    // ---- the materials and meshes
    const hm = this.hm = cardMaterial(hawkTex, { glow: 0.5 }), qm = this.qm = cardMaterial(qTex, { glow: 0.45, foldOff: 0, pool: 34 });
    const W = (u, out, h, into = V()) => L.floor(u, out, into).setY(L.y + h);
    this.W = W;
    // the wall's layout in the room
    const poles = [], cloth = [], outs = [];
    for (let j = 0; j < ARC.poles; j++) {
      const p = poleAt(j), nu = p.u, no = p.o;
      const pp = W(ARC.r * p.u + POLE_OUT * nu, ARC.oc + ARC.r * p.o + POLE_OUT * no, 0), cc = W(ARC.r * p.u, ARC.oc + ARC.r * p.o, 0);
      poles.push([pp.x, pp.z]); cloth.push([cc.x, cc.z]); outs.push([L.tx * nu + L.nx * no, L.tz * nu + L.nz * no]);
    }
    const bow = ARC.r * (1 - Math.cos(ARC.half / (ARC.poles - 1)));
    this.qanat = new Qanat(qm, { poles, cloth, out: outs, y: L.y, bow });
    this.qanat.mesh.renderOrder = 6; L.add(this.qanat.mesh);
    yield;
    this.hawk = new Hawk(hm); this.hawk.mesh.renderOrder = 6; L.add(this.hawk.mesh);
    this.blobs = L.blobs(1 + ARC.poles + 6, { fade: true });
    yield;
    // ---- the line it flies, in the room
    this.path = flight(PATH.map(([u, o, h]) => W(u, o, h)), { closed: false, tension: 0.5 });
    // (its heading along the line, tabled once and smoothed, so a tight turn is a turn and never a spin; and its bank
    // from how fast that heading turns)
    { const n = YAWN, raw = new Float64Array(n + 1), d = V();
      const climb = this.climbT = new Float32Array(n + 1);
      for (let i = 0; i <= n; i++) { this.path.dir(i / n, d); raw[i] = Math.atan2(d.x, d.z); climb[i] = Math.atan2(d.y, Math.hypot(d.x, d.z)); if (i) raw[i] = raw[i - 1] + wrap(raw[i] - raw[i - 1]); }
      const yaw = this.yawT = new Float32Array(n + 1), bank = this.bankT = new Float32Array(n + 1), w = 22;
      for (let i = 0; i <= n; i++) { let a = 0, sw = 0; for (let j = -w; j <= w; j++) { const q = Math.min(n, Math.max(0, i + j)), k = Math.exp(-(j * j) / (w * w * 0.25)); a += raw[q] * k; sw += k; } yaw[i] = a / sw; }
      for (let i = 0; i <= n; i++) { const a = yaw[Math.max(0, i - 4)], b = yaw[Math.min(n, i + 4)]; bank[i] = Math.max(-0.6, Math.min(0.6, -(b - a) / (8 / n) / this.path.length * 0.22)); } }
    this.phB = { x: -1e9, v: 0 }; this.phR = { x: -1e9, v: 0 }; this.avoidSide = 0;
    this.P = newPose(); this.P2 = newPose(); this._look = { yaw: 0, pitch: 0 };
    this.out0 = W(OUT[0], OUT[1], OUT[2]); this.inYaw = L.yawOf(-0.85, 1); this.pageHead = L.yawOf(1, 0.25); this.settleYaw = L.yawOf(0.55, 1);
    { const d = this.path.dir(1, V()); this.arriveYaw = Math.atan2(d.x, d.z); }
    { const p = poleAt(PERCH); this.perch0 = W(ARC.r * p.u + POLE_OUT * p.u, ARC.oc + ARC.r * p.o + POLE_OUT * p.o, this.qanat.poleH + 0.004); }
    // (the sides its head turns to, chosen once: up to the picture, and back from the way it came in)
    this.refLook = wrap(Math.atan2(L.cx - this.perch0.x, L.cz - this.perch0.z) - this.settleYaw); this.refArrive = wrap(this.arriveYaw - this.settleYaw);
    this.st = { rise: new Array(ARC.poles).fill(0), run: new Array(ARC.poles - 1).fill(0), from: [0, 0, 0, 1, 1, 1], breath: 0.006, t: 0, sway: V(), perch: PERCH, form: 1, flap: new Array(ARC.poles - 1).fill(0) };
    this.tmp = { a: V(), b: V(), c: V(), d: V(), e: V(), f: V(), g: V() };
    this.canvasC = V(L.cx, L.cy, L.cz);
    this.lastT = -1; this.retFrom = null; this.out = false;
    // (the frame's sums run a few hundred times now, so the first look is drawn by code the browser has compiled)
    const E = W(0, 2.8, 0.8);
    for (let i = 0; i < 240; i++) { this.pose(L, 0.5 + i * 0.04, 0, null, false, E); if (i % 30 === 29) yield; }
    this.alpha = 0; this.dt = 0;
  },
  hideAll() { if (this.hawk) this.hawk.mesh.visible = false; if (this.qanat) this.qanat.mesh.visible = false; if (this.blobs) this.blobs.count = 0; },

  start(L) {
    this.off = 0; this.lastT = -1; this.retFrom = null; this.avoidSide = 0; this.alpha = 0; this.alphaV = 0; this.hideAll();
    // (no caption over the show: it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
  },
  back(L) {
    // where it is now, so it can go home from there
    if (!this.live() || !this.P) { this.retFrom = null; return; }
    const P = this.P;
    this.retFrom = { x: P.x, y: P.y, z: P.z, yaw: P.yaw, t: this.lastShow || 0, wing: P.wing, form: P.form };
  },
  end() { this.hideAll(); this.retFrom = null; },
  reset(L) { if (this.done === false && L && L.quiet && this.finish) this.finish(); this.hideAll(); },

  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', ret = ph === 'return';
    if (this.done === false && L.quiet) this.finish();
    if (!this.live() && !(L.quiet && this.done === true)) { if (showing) this.off = L.t; return; }
    const away = this.out === true; this.out = false;
    const t = showing ? L.t - (this.off || 0) : (this.lastShow || 0);
    if (showing) this.lastShow = t;
    const r = ret ? L.ret * (L.retDur || 2.2) : 0;
    const E = L.k.G.camera.position; this.dt = dt;
    this.pose(L, t, r, ret ? this.retFrom : null, away, E);
    if (!L.quiet) this.sound(L, t, r, ret);
  },

  // ---------------------------------------------------------------- everything, at show time t (and r into Return)
  pose(L, t, r, from, away, E) {
    // ("Reduce motion" eased in and out over half a second, so turning it on or off never switches a pose in one frame)
    const want = L.calm ? 1 : 0;
    this.calmK = this.dt && this.calmK != null ? this.calmK + (want - this.calmK) * Math.min(1, this.dt * 2) : want;
    const calm = this.calmK, st = this.st, q = this.qanat, P = this.P, H = this.hawk;
    // ---- the wall: poles up in pairs from the ends, the cloth runs out after them; at Return it all goes back
    const back = from ? 1 : 0;
    for (let j = 0; j < ARC.poles; j++) {
      const up = ss(t, RISE[j], RISE[j] + RISE_D), over = 0.12 * hump(t, RISE[j] + RISE_D * 0.7, RISE[j] + RISE_D + 0.3) * lerp(1, 0.5, calm);
      const down = back ? ss(r, 0.75 + (3 - Math.abs(j - 3)) * 0.08, 1.3 + (3 - Math.abs(j - 3)) * 0.08) : 0;
      st.rise[j] = clamp01(up * (1 + over)) * (1 - down);
    }
    for (let p = 0; p < ARC.poles - 1; p++) {
      const run = ss(t, RUN[p], RUN[p] + RUN_D), unrun = back ? ss(r, 0.2 + Math.abs(p - 2.5) * 0.06, 0.75 + Math.abs(p - 2.5) * 0.06) : 0;
      st.run[p] = run * (1 - unrun);
      st.flap[p] = 0.035 * Math.exp(-Math.max(0, t - RUN[p] - RUN_D) * 2.5) * (t > RUN[p] ? 1 : 0) * lerp(1, 0.5, calm);
    }
    st.t = t + r; st.breath = lerp(0.007, 0.004, calm);
    st.form = (t > 0.05 ? ss(t, 0.15, 0.45) : 0) * (back ? 1 - ss(r, 1.55, 2.15) : 1);
    // ---- the hawk
    const vis = this.hawkPose(L, t, r, from, calm, E);
    // the perch's sway goes into the wall before it is laid
    q.update(st, E);
    if (vis && !away) { H.pose(P, E); H.mesh.visible = true; } else H.mesh.visible = false;
    q.mesh.visible = st.form > 0.002;
    // ---- shadows: the hawk's (softer and wider the higher it is), each pole's foot, a little under the cloth
    const b = this.blobs; let n = 0;
    if (vis && !away) { const hh = Math.max(0, P.y - L.y), k = Math.max(0, 1 - hh / 1.6) * P.form; b.set(n++, P.x, P.z, 0.1 + hh * 0.12, 0.55 * k); }
    for (let j = 0; j < ARC.poles; j++) { const pj = q.lay.poles[j]; b.set(n++, pj[0], pj[1], 0.035, 0.5 * st.rise[j] * st.form); }
    for (let p = 0; p < ARC.poles - 1; p++) { const c0 = q.lay.cloth[p], c1 = q.lay.cloth[p + 1]; b.set(n++, (c0[0] + c1[0]) / 2, (c0[1] + c1[1]) / 2, 0.24, 0.18 * st.run[p] * st.form); }
    b.count = n;
  },

  // The hawk at time t: returns false while there is none. Its three parts (the page's pose beside the frame, the
  // flight, the perch) are each a pose of their own, and where one hands over to the next the two are eased together
  // (BLEND seconds), so nothing jumps between frames.
  hawkPose(L, t, r, from, calm, E) {
    const P = this.P, P2 = this.P2, st = this.st;
    if (t < T.form[0] && !from) return false;
    // the perch: the middle pole's top, swaying with its weight once it is on it
    const since = t - T.land;
    const sw = since > 0 ? Math.exp(-since * 2.6) * Math.sin(since * TAU * 2.1) * lerp(0.034, 0.022, calm) : 0;
    // (sway along the way it came in: to the right along the wall, a little out)
    st.sway.set((L.tx * 0.9 + L.nx * 0.3) * sw, -Math.abs(sw) * 0.15, (L.tz * 0.9 + L.nz * 0.3) * sw);
    const perch = this.tmp.a.copy(this.perch0).add(st.sway);
    if (t < T.launch) this.pagePose(L, P, t, calm);
    else if (t < T.launch + 0.3) { this.flightPose(L, P, t, calm, perch); this.pagePose(L, P2, T.launch, calm); mixPose(P, P2, 1 - ss(t, T.launch, T.launch + 0.3)); }
    else if (t < T.land - BLEND) this.flightPose(L, P, t, calm, perch);
    else if (t < T.land + BLEND) { this.perchPose(L, P, t, calm, perch, E); this.flightPose(L, P2, Math.min(t, T.land), calm, perch); mixPose(P, P2, 1 - ss(t, T.land - BLEND, T.land + BLEND)); }
    else this.perchPose(L, P, t, calm, perch, E);
    this.lookAway(P, E);
    return this.retGo(L, P, t, r, from, calm, E);
  },
  // ---- out of the frame: it soaks in where it is on the page, three-quarters to the room, its wings flung up in a V,
  // its head turned to the falconer's side
  pagePose(L, P, t, calm) {
    resetPose(P);
    const out = this.out0, g = ss(t, T.crouch, T.launch);
    P.x = out.x; P.y = out.y - 0.03 * hump(t, T.crouch, T.launch + 0.1); P.z = out.z;
    P.yaw = this.inYaw; P.pitch = 1.15 - 0.1 * g;
    const flick = (1 - calm) * 0.06 * Math.sin(t * 3.1) * ss(t, T.form[1] - 0.3, T.form[1]);
    P.el = 0.3 + 0.15 * g + flick; P.sweep = 0.75 + 0.2 * g; P.bend = 0.3 + 0.15 * g; P.fold = 0.15; P.wing = 1; P.folded = 0;
    P.fan = 0.75; P.tail = 0.5;
    P.hYaw = this.pageHead; P.hPitch = -0.1;
    P.legs = 1; this.feet(P, -0.085 * S, 0.02 * S);
    P.form = ss(t, T.form[0], T.form[1]);
  },
  // ---- the flight: out, round the front of the room, over the cloth at its left end, and along inside it, up onto the
  // middle pole. Its heading is the line's own, eased into the way it lands as it comes in.
  flightPose(L, P, t, calm, perch) {
    resetPose(P);
    const t0 = T.launch, tau = clamp01((t - t0) / (T.land - t0)), tm = this.tmp;
    // (slow off the mark, fast across, slowing into the swoop up to the perch)
    const s = clamp01(0.42 * tau + 0.58 * (tau * tau * (3 - 2 * tau)));
    const path = this.path;
    path.at(s, tm.c);      // (its heading and climb are read from the tables: a curve's tangent makes new vectors each time)
    // the last stretch: from the line's end onto the perch itself, so it lands exactly on it
    if (tau > 0.86) tm.c.lerp(this.bodyOverFeet(perch, tm.f, this.arriveYaw), ss(tau, 0.86, 1));
    P.x = tm.c.x; P.y = tm.c.y; P.z = tm.c.z;
    const fi = s * YAWN, i0 = Math.min(YAWN - 1, Math.floor(fi)), fk = fi - i0, arrive = ss(tau, 0.82, 1);
    const climb = lerp(this.climbT[i0], this.climbT[i0 + 1], fk);
    const hd = lerpA(lerp(this.yawT[i0], this.yawT[i0 + 1], fk), this.arriveYaw, arrive);
    P.yaw = hd; P.roll = lerp(this.bankT[i0], this.bankT[i0 + 1], fk) * lerp(1, 0.6, calm) * (1 - ss(tau, 0.78, 0.95));
    // flaps and glides: off the mark, across the front, along the cloth; then the swoop and the flare
    const fl = this.flapAt(t), flare = ss(tau, 0.84, 0.97);
    P.pitch = lerp(climb * 0.6 + 0.08, 0.95, flare);
    const ph = this.phase(t, calm), sn = Math.sin(ph);
    P.el = lerp(lerp(0.12, 0.2 + 0.72 * sn, fl), 0.55 + 0.25 * Math.sin(ph * 1.2), flare);
    P.bend = lerp(lerp(-0.04, -0.3 * Math.sin(ph - 0.7), fl), 0.35, flare);
    P.sweep = lerp(lerp(0.02, 0.08 + 0.12 * Math.cos(ph), fl), 0.6, flare);
    P.fold = lerp(lerp(0.12, 0.38 * Math.max(0, -Math.cos(ph)) * 0.6 + 0.1, fl), 0.1, flare);
    P.twist = -0.35 * flare;      // (the flared wings turned a little to the air, so neither stands edge on)
    P.wing = 1; P.folded = 0;
    const go = hump(t, t0 - 0.05, t0 + 0.45);
    P.el += 0.25 * go * sn;
    P.fan = lerp(0.25, 1, Math.max(flare, go * 0.6)); P.tail = lerp(0.05, 0.55, flare) + 0.1 * go;
    P.hYaw = hd; P.hPitch = lerp(climb * 0.4, -0.25, flare);
    // its legs: drawn up as it flies; as it flares they come down from under it and reach for the perch, no longer
    // than its legs are (Hawk.pose holds them to that)
    const reach = ss(tau, 0.84, 0.97), tuck = 1 - ss(t, t0 + 0.05, t0 + 0.35);
    P.legs = Math.max(reach, tuck);
    this.feet(P, -0.08 * S, 0.02 * S);
    if (reach > 0) { const k = reach; for (let j = 0; j < 2; j++) { const sd = j ? 1 : -1, rx = -Math.cos(hd) * sd * 0.014 * S, rz = Math.sin(hd) * sd * 0.014 * S; P.feet[j][0] = lerp(P.feet[j][0], perch.x + rx, k); P.feet[j][1] = lerp(P.feet[j][1], perch.y, k); P.feet[j][2] = lerp(P.feet[j][2], perch.z + rz, k); } }
    P.form = 1;
  },
  // ---- on the perch: braking, balancing, folding, turning, rousing, and looking up at the picture
  perchPose(L, P, t, calm, perch, E) {
    resetPose(P);
    const since = Math.max(0, t - T.land);
    const turn = ss(t, T.fold[1] + 0.05, T.fold[1] + 0.55);
    P.yaw = lerpA(this.arriveYaw, this.settleYaw, turn);
    const body = this.bodyOverFeet(perch, this.tmp.c, P.yaw);
    P.x = body.x; P.y = body.y; P.z = body.z;
    P.pitch = lerp(0.95, 0.98, ss(since, 0, 0.4));
    // the wings: two braking beats, held up a moment to balance, then folded away over its back
    const brake = ss(since, 0, 0.05) * (1 - ss(since, 0.5, 0.7));
    const bp = this.acc(this.phB, since, lerp(7, 4, calm) * TAU);
    const fk = ss(t, T.fold[0], T.fold[1]);
    // (held up a moment to balance, open to the sides and turned a little to the air, one higher than the other, so
    // neither stands edge on to the room; then folded away over its back)
    const hold = ss(since, 0.45, 0.65), asym = ss(since, 0.1, 0.4) * (1 - fk);
    P.el = lerp(lerp(0.55 + 0.3 * Math.sin(bp) * brake, 0.7, hold), -0.35, fk);
    P.sweep = lerp(lerp(0.6, 0.35, hold), -1.25, fk); P.bend = lerp(0.35, -0.2, fk); P.fold = lerp(0.1, 1.6, fk); P.twist = lerp(lerp(-0.35, -0.7, ss(since, 0.3, 0.6)), 0.9, fk);
    P.elL = P.el + 0.14 * asym; P.elR = P.el - 0.1 * asym;
    P.wing = 1 - ss(t, T.fold[0] + 0.2, T.fold[1]); P.folded = ss(t, T.fold[0] + 0.12, T.fold[1] - 0.05);
    P.fan = lerp(1, 0.15, ss(since, 0.2, 0.9)); P.tail = lerp(0.55, 0.38, ss(since, 0.2, 0.9));
    P.legs = 1; this.feetAt(P, perch, P.yaw);
    // ---- the rouse: it puffs up every feather, shakes from head to tail, and sleeks down (its bell rings)
    const idleRouse = t > T.look + 2 ? ((t - T.look - 2) % 11) : -1;
    const rz = t < T.rouse[1] + 0.2 ? t - T.rouse[0] : idleRouse > 7 && idleRouse < 8.1 ? idleRouse - 7 : -1;
    if (rz >= 0 && rz <= 1.1) {
      P.puff = ss(rz, 0, 0.25) * (1 - ss(rz, 0.75, 1.0));
      const shake = hump(rz, 0.25, 0.7) * lerp(1, 0.45, calm);
      const rp = this.acc(this.phR, rz, lerp(44, 22, calm));
      P.roll = 0.13 * shake * Math.sin(rp);
      P.hTilt = 0.22 * shake * Math.sin(rp * 56 / 44 + 1);
      P.tail += 0.05 * shake * Math.sin(rz * 40);
    }
    // ---- the head: looking about as it comes in and settles; then up at the picture, at the falconer's glove; now and
    // then a look along the room, to the picture's side. Every turn of it is an angle from the body's own heading, each
    // kept on the side chosen for it once (refLook, refArrive), and eased as a plain number: it never takes the long
    // way round, and never snaps across.
    const lookUp = this.lookAtPicture(L);
    const offArrive = near(this.arriveYaw - P.yaw, this.refArrive), offAround = 0.5 * Math.sin(t * 0.7) - 0.3;
    const offLook = near(lookUp.yaw - P.yaw, this.refLook), offAbout = (this.refLook >= 0 ? 1 : -1) * (1.25 + 0.2 * Math.sin(t * 0.9));
    let off = lerp(offArrive, offAround, ss(since, 0.4, 1.0)), hp = lerp(-0.25, 0, ss(since, 0.2, 0.6));
    const up = ss(t, T.look, T.look + 1.0) * (idleRouse > 6.4 && idleRouse < 8.4 ? 1 - hump(idleRouse, 6.4, 8.4) : 1);
    const about = t > T.look + 2.5 ? hump(((t - T.look - 2.5) % 11), 0.2, 3.6) : 0;
    off = lerp(off, offLook, up); hp = lerp(hp, lookUp.pitch, up);
    off = lerp(off, offAbout, about); hp = lerp(hp, -0.05, about);
    const hy = P.yaw + off;
    P.hYaw = hy; P.hPitch = hp;
    P.form = 1;
  },
  // (going back: it opens its wings, lifts off and flies up beside the frame, where it soaks back into the page)
  retGo(L, P, t, r, from, calm, E) {
    if (!from) return true;
    const out = this.out0;
    const k = ss(r, 0.15, 1.15), beat = lerp(5.2, 2.6, calm) * TAU;
    // (from where it was to beside the frame, in an arc up and back)
    const x = lerp(from.x, out.x, k), z = lerp(from.z, out.z, k), y = lerp(from.y, out.y, k) + 0.25 * Math.sin(Math.PI * k) * (1 - Math.abs(from.y - out.y));
    const opened = ss(r, 0, 0.2);
    P.x = lerp(P.x, x, ss(r, 0.1, 0.3)); P.y = lerp(P.y, y, ss(r, 0.1, 0.3)); P.z = lerp(P.z, z, ss(r, 0.1, 0.3));
    P.wing = Math.max(P.wing, opened); P.folded = P.folded * (1 - opened);
    const sn = Math.sin(r * beat);
    P.el = lerp(P.el, 0.5 + 0.6 * sn, opened * (1 - ss(r, 1.1, 1.4))); P.sweep = lerp(P.sweep, 0.05, opened); P.bend = lerp(P.bend, -0.2 * Math.sin(r * beat - 0.7), opened); P.fold = lerp(P.fold, 0.15, opened); P.twist = P.twist * (1 - opened);
    const hd = Math.atan2(out.x - from.x, out.z - from.z);
    P.yaw = lerpA(P.yaw, hd, ss(r, 0.1, 0.4)); P.pitch = lerp(P.pitch, 0.5, ss(r, 0.1, 0.4)); P.hYaw = lerpA(P.hYaw, P.yaw, ss(r, 0.05, 0.35)); P.hPitch = lerp(P.hPitch, 0, ss(r, 0.05, 0.35));
    P.legs = Math.min(P.legs, 1 - ss(r, 0.25, 0.5));
    P.form = Math.min(P.form, 1 - ss(r, 1.0, 1.6));
    return P.form > 0.003;
  },
  // the wingbeat's phase: carried on with the show's clock (so turning "Reduce motion" on in flight slows the beat
  // without a jump); worked out afresh when the clock is posed or goes back
  phase(t, calm) {
    const b = lerp(5.2, 2.6, calm) * TAU;
    if (this.phT == null || t < this.phT || t - this.phT > 0.25) this.phV = Math.max(0, t - T.launch) * b;
    else this.phV += (t - this.phT) * b;
    this.phT = t;
    return this.phV;
  },
  // Never at the eye, whatever it is doing. Its head's direction is taken as an angle round from the line to the eye, on
  // the side it keeps for the whole show (the picture's side first): an angle that lives between 0.8 and 2 pi - 0.8, so
  // it can never be on the line or near it. Where it would look inside 0.8 of the line, it is held at 0.8 on its own
  // side; and since the angle is eased within that range, any turn it makes goes round behind, away from the eye,
  // never across the front.
  lookAway(P, E) {
    const H0 = this.hawk.at.head, camYaw = Math.atan2(E.x - H0.x, E.z - H0.z);
    if (!this.avoidSide) { const d0 = wrap(P.hYaw - camYaw); this.avoidSide = Math.abs(d0) >= 0.8 ? (d0 >= 0 ? 1 : -1) : this.refLook >= 0 ? 1 : -1; }
    const side = this.avoidSide, b = ((side * (P.hYaw - camYaw)) % TAU + TAU) % TAU;
    const want = b < 0.8 || b > TAU - 0.8 ? 0.8 : b;
    // (eased as a spring, critically damped, so even a long turn round behind starts and ends gently)
    if (!this.dt || !this.alpha) { this.alpha = want; this.alphaV = 0; }
    else { const w = 4.5, dt = Math.min(this.dt, 0.05); this.alphaV += (w * w * (want - this.alpha) - 2 * w * this.alphaV) * dt; this.alpha = Math.max(0.8, Math.min(TAU - 0.8, this.alpha + this.alphaV * dt)); }
    P.hYaw = camYaw + side * this.alpha;
  },
  // a phase that runs at rate on clock x, carried on as the rate eases (so "Reduce motion" never jumps it); worked out
  // afresh when the clock is posed, goes back or starts again
  acc(a, x, rate) {
    if (x < a.x || x - a.x > 0.25) a.v = x * rate; else a.v += (x - a.x) * rate;
    a.x = x; return a.v;
  },
  flapAt(t) {
    let f = 0; for (let i = 0; i < FLAPS.length; i++) { const a = FLAPS[i][0], b = FLAPS[i][1]; f = Math.max(f, ss(t, a - 0.08, a + 0.05) * (1 - ss(t, b - 0.05, b + 0.08))); }
    return f;
  },
  // where its feet are, under its belly (dx forward of the body's middle, down by its legs' reach)
  feet(P, down, fwd) {
    const cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), rx = -cy, rz = sy;
    for (let j = 0; j < 2; j++) { const sd = j ? 1 : -1; P.feet[j][0] = P.x + sy * fwd + rx * sd * 0.024 * S; P.feet[j][1] = P.y + down; P.feet[j][2] = P.z + cy * fwd + rz * sd * 0.024 * S; }
  },
  feetAt(P, p, yaw) {
    const cy = Math.cos(yaw), rx = -cy, rz = Math.sin(yaw);
    for (let j = 0; j < 2; j++) { const sd = j ? 1 : -1; P.feet[j][0] = p.x + rx * sd * 0.014 * S; P.feet[j][1] = p.y; P.feet[j][2] = p.z + rz * sd * 0.014 * S; }
  },
  // the body's middle when its feet are at p and it sits upright facing yaw (its legs 0.075 S under its hips)
  bodyOverFeet(p, into, yaw) {
    const cp = Math.cos(0.95), sp = Math.sin(0.95), sy = Math.sin(yaw), cy = Math.cos(yaw);
    // the hip, from the body's middle: back 0.012 along the body and down 0.03 from its back (see Hawk.pose)
    const fh = (-0.012 * cp + 0.03 * sp) * S, fy = (-0.012 * sp - 0.03 * cp) * S;
    return into.set(p.x - sy * fh, p.y + 0.075 * S - fy, p.z - cy * fh);
  },
  // the yaw and pitch from its head to the picture's middle
  lookAtPicture(L) {
    const H = this.hawk.at.head, dx = L.cx - H.x, dy = L.cy - 0.1 - H.y, dz = L.cz - H.z, out = this._look;
    out.yaw = Math.atan2(dx, dz); out.pitch = Math.atan2(dy, Math.hypot(dx, dz));
    return out;
  },

  // ---------------------------------------------------------------- sound: only what is in front of you
  // (no music: the poles knocked upright, the cloth, the wings, the falconer's bell)
  sound(L, t, r, ret) {
    const v = L.voice(); v.place();
    const was = this.lastT; this.lastT = ret ? 100 + r : t;
    if (was < 0) return;
    const now = this.lastT, calm = L.calm, soft = calm ? 0.55 : 1;
    if (!ret) {
      for (let j = 0; j < ARC.poles; j++) if (crossed(was, now, RISE[j] + RISE_D) && (j <= 3)) this.knock(v, j, soft, calm);
      for (let p = 0; p < 3; p++) if (crossed(was, now, RUN[p] + 0.05)) noise(v, 0, { d: 0.45, vol: 0.012 * soft, bp: 900, q: 0.6, attack: calm ? 0.12 : 0.05 });
      // the wings: a soft beat of air at each downstroke while it flaps
      const beat = calm ? 2.6 : 5.2;
      if (now > T.launch - 0.1 && now < T.land + 0.6) {
        const k0 = Math.floor((was - T.launch) * beat), k1 = Math.floor((now - T.launch) * beat);
        if (k1 > k0 && (this.flapAt(now) > 0.5 || (now > T.land && now < T.land + 0.5))) noise(v, 0, { d: 0.14, vol: 0.02 * soft, lp: 700, hp: 120, attack: calm ? 0.04 : 0.015 });
      }
      if (crossed(was, now, T.land)) { this.bell(v, 1, calm); noise(v, 0, { d: 0.09, vol: 0.016 * soft, bp: 1600, q: 1.4, attack: 0.004 }); }
      if (crossed(was, now, T.rouse[0] + 0.3)) { this.bell(v, 0.8, calm); this.bell(v, 0.6, calm, 0.12); noise(v, 0, { d: 0.45, vol: 0.012 * soft, bp: 2400, q: 0.7, attack: 0.05 }); }
      const idle = now > T.look + 2 ? (now - T.look - 2) % 11 : -1, idleW = was > T.look + 2 ? (was - T.look - 2) % 11 : -1;
      if (idle >= 7.3 && idleW < 7.3 && idleW >= 0) { this.bell(v, 0.6, calm); noise(v, 0, { d: 0.4, vol: 0.009 * soft, bp: 2400, q: 0.7, attack: 0.05 }); }
    } else {
      if (crossed(was, now, 100.15)) { this.bell(v, 0.7, calm); noise(v, 0, { d: 0.2, vol: 0.018 * soft, lp: 700, hp: 120, attack: 0.03 }); }
    }
  },
  knock(v, j, soft, calm) {
    // a tent pole set upright: a dull wooden knock on the floor
    const f = 150 + j * 6;
    v.note(f, 0.12, { vol: 0.05 * soft, type: 'triangle', attack: calm ? 0.02 : 0.004, to: f * 0.8 });
    noise(v, 0, { d: 0.05, vol: 0.02 * soft, bp: 900, q: 1.5, attack: calm ? 0.01 : 0.002 });
  },
  bell(v, loud, calm, at = 0) {
    // a falconer's hawk bell: small, high and bright, two notes a little apart
    const vol = 0.012 * loud * (calm ? 0.55 : 1);
    v.note(3380, 0.5, { at, vol, type: 'sine', attack: calm ? 0.02 : 0.003 });
    v.note(4710, 0.35, { at: at + 0.012, vol: vol * 0.6, type: 'sine', attack: calm ? 0.02 : 0.003 });
    v.note(2840, 0.4, { at: at + 0.07, vol: vol * 0.7, type: 'sine', attack: calm ? 0.02 : 0.003 });
  },
});
