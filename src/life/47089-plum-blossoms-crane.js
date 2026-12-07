// Xugu, Plum Blossoms, Crane, and Spring (Qing dynasty, c. 1892), Gallery 134 (east). The word: descend.
//
// A tall hanging scroll in ink and colour on paper, which the museum dates to about 1892. Two things in
// it, and the air between them. Low on the left, an old plum, a thicket: its wood mostly a wet wash of pale to mid
// grey, dry-brushed only at the ends of a stroke, laid on the slant in runs that cross and turn at angles, a mass of
// fine short twigs crossing among them, black kept for elongated wet accents along the wood, and all along them his
// small flowers (more of them still in bud),
// five round petals drawn in ink with the rouge at their roots, and buds in dots of rouge. High on the right, a
// red-crowned crane coming down at it: head first, the black neck bent down in a curve and the bill aimed below, the
// vermilion crown, and both wings flung up high behind it, their long white feathers laid in streaks of dry brush so
// that the paper shows through them as it would through air (his "flying white"), three black blots of the
// secondaries in them. The museum's title is the picture: plum blossoms, a crane, spring. The plum is the first tree to
// flower, in the cold, before the winter is out; the crane comes down to it. Everything in the picture is the crane
// coming down. So the word is descend, and the show is the crane coming down out of its picture to the plum.
//
// Look at it and his plum is drawn in at the foot of the wall to the left of the picture, as it stands at the lower left
// in it: the trunk first, stroke by stroke from the root as the brush went, then the limbs, the shoots, and its buds and
// the few flowers already open. At the same time, just beside the top right of the frame, where he painted it, the
// crane soaks into the air in ink, as he painted it: bill down, wings up. It beats its wings three times and rises out
// into the room, its shadow going over the floor, glides round once in the air to the right of the picture (out of the
// look for a moment at most), and comes back down there as it is in the picture, head first with its wings raised and
// going to the left; it flares, its legs reach,
// two beats to brake, and it lands on the floor at the right of the picture with its wings still high (the picture's
// wings, on the floor) and takes two steps to its stand. It folds its wings, the black tertials falling over its tail;
// it stretches its neck straight up, bill to the ceiling, and calls, twice, as a crane's call carries; and across the
// picture the plum answers: its buds open, from the side nearest the crane across the tree, each in a breath, and a few
// petals let go and settle on the floor under it. Then the crane lowers its head and turns it to look up at the picture.
// While you keep looking it stands and looks; walks a few slow steps out into the room, lifting each foot high; preens
// its back; bows and springs up in a small leap with its wings half open (a crane's dance); and walks back. A petal falls
// now and then; now and then it calls again, softly. When you stop looking it takes two steps, beats its wings and climbs
// back to the air beside the top of the frame, where he painted it, and soaks away into it; the plum's flowers close,
// and the tree is taken back stroke by stroke, the tips first.
//
// How it is made (src/life/xugu.js): everything is a card cut out of one atlas of his brush, drawn a cell at a time on a
// canvas between frames: dry-brush flight feathers, wet black blots, his thick white, wet ink strokes, grey dry bark
// strokes, twigs, flowers face on and three-quarter, buds, petals, the crown. Cards are laid three ways in one shader:
// flat in the room (feathers, fallen petals), as strokes that turn about their own line to face the eye as a brushed line
// does (the neck, the legs, the bill, every branch), or as dabs facing the eye (the head, the flowers). The crane is a
// hundred and two of them on a small skeleton (a body of long white strokes greyer underneath, five lengths of black
// neck with the white nape behind the head, the head's white, crown, eye and the bill in two halves, legs that bend at
// the heel and reach for the floor, each wing's coverts, black secondaries, three black tertials and nine long pale dry
// primaries, which fan from folded to spread and are short and tucked when folded); it soaks in and out of the air in
// pools, as ink does in paper. The plum is a hand-laid trunk and thirteen limbs (most on the slant to the right, two
// crossing the trunk the other way) and their shoots, each length one of his strokes and no more (pressed blunt at its
// head, swelling, lifted to a taper; a flat grey wash with two to four darker pools off its middle; ragged at the edge;
// dry only where the brush lifted), each starting a little on from the last and now and then with a gap; thirty sprays
// of fine crossing twigs (one card each); a narrow near-black wet stroke laid into three of the heavier limbs;
// twenty-two slanted wet accents; forty single small flowers (4 to 5.5 cm, a fine grey ring, the paper inside, rouge at
// the roots), each with its bud; and twenty-six clusters at the ends of shoots and sprays, one card each (a twig's end
// with its rouge buds and a flower or two), which change to the same twig open when the tree answers the crane, so the
// flowering carries from across the room. A quarter of the single flowers are open at first and half the rest open at
// the call: buds still outnumber flowers. All drawn in by the show's clock root to tip. Two draw calls: the cards, and
// the soft shadows on the floor (the crane's, wide and faint when it is high, gathering under it as it comes down, and
// under its feet). About 350 cards, two triangles each. Nothing is solid; the toy drives through.
//
// Where it reaches: the plum from 1.8 m to 0.58 m left of the picture's middle (0.09 m clear of the frame), up to 1.9 m,
// out to 0.6 m; the crane forms 0.5 m clear of the frame's right side at 1.45 m up, flies a wide flat round between
// 1.0 and 1.6 m right of the middle, 0.7 to 1.3 m out and no higher than 1.65 m (so the look keeps it in view), touches
// down 1.4 m right and 1.2 m out and steps on to 1.25 m (out there, a low camera on its right sees it against the room,
// not across the picture), well clear of the label (0.73 m right, 1.22 m up). Flying, it keeps to the right of the
// frame; going back it climbs to 0.7 m clear of it, where from some cameras a wing tip may come near the frame's right
// edge (the guard keeps it off the picture). It never
// comes nearer the toy than the toy goes to it. Nothing else in Gallery 134 (east) is alive.
//
// The sounds are its own: the wingbeats (low breaths of air), its feet on the floor, its call (two bugled notes and
// their answer, rising), a breath in the twigs and the small dry ticks of the flowers opening. No music: nothing in the
// picture plays, and no tune is used to say "China". With "Reduce motion and flashing" on (read as the show runs) the
// beats are softer, the flowers open without a bounce, the petals turn at half speed, the tree's sway is halved, the
// leap is lower and slower, and the sounds are quieter with softer onsets; nothing flashes at any setting. The line on
// screen ("The crane comes down.") says what happens.
//
// The crane is also the escapee (src/escape/crane.js): out in the rooms it walks; while it is out, the show has the plum
// drawn and flowering by itself, and no crane comes.
//
// What it does not do: no person is in the picture and none is added; the crane is not made a symbol of anything (long
// life, an immortal's mount) that the museum does not say, and nothing is written in the air (the inscription and the
// seals stay his, on the paper).

import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, flight } from '../paintlife.js';
import { score } from './stagecraft.js';
import { LOWMEM } from '../budget.js';
import { atlasSteps, atlasNow, atlasDone, inkMaterial, Marks, Crane, CELL, newPose, STAND, neckMix, gait } from './xugu.js';

const TAU = Math.PI * 2;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const sm = (x, a = 0, b = 1) => ease.smooth(ramp(x, a, b));
const S = 0.95;                                   // the crane: about 0.9 m to its crown standing, 1.4 m across the wings
const ROOT = [-1.12, 0.24];                       // the plum's foot [along the wall from the picture's middle, out]
// The timeline (show seconds)
const T_SOAK = [0.4, 1.25];                      // the crane soaks into the air beside the picture, as he painted it
const T_UP = 1.5, T_LAND = 4.1;                   // it beats up and away, round over the room, and comes down
const T_FOLD = [4.55, 5.25], T_CALL = 5.4, T_BLOOM = 5.85, T_LOOK = 7.5, T_IDLE = 8.7, IDLE_CALL = 17;
// the downbeats of the wings, in show seconds [t, loudness]: three to rise, one in the turn, two to brake
const BEATS = [[T_UP + 0.05, 1], [T_UP + 0.47, 1], [T_UP + 0.89, 1], [T_UP + 1.3, 0.7], [T_LAND - 0.62, 1.2], [T_LAND - 0.3, 1.2]];
const RUN = 0.14;                                 // the run-out after it touches down (m), towards the picture
const NPETAL = 18, MAXSPOT = 40, NSPRAY = 30, NACC = 22, NCLUS = 26;

lifeFor(47089, {
  title: /^Plum Blossoms, Crane, and Spring/,
  word: 'descend',
  stage: { out: 1.4, half: 1.6, cam: { dist: 3.0, side: 0.35, height: 0.9, fov: 62, lookU: 0.15, lookOut: 0.5, lookH: 0.95 } },
  wake: 2, ret: 2.6,

  // The build is light, but the atlas of his brush is drawn a cell at a time between frames, from the moment the toy
  // comes into the next room; a look that comes before it is done holds still until it is (only a test finishes it at
  // once).
  build(L) {
    this.done = false; this.stepMs = []; this.stepAt = [];
    const job = this.job = this.make(L), self = this;
    let end = 0, frame = 16;
    const step = () => {
      if (self.job !== job || self.done) return;
      const t0 = performance.now(); if (end && t0 - end > 8) frame = frame * 0.8 + Math.min(200, t0 - end) * 0.2;
      const cap = self.hurry ? Math.max(8, frame * 0.5) : Math.min(8, Math.max(3, frame * 0.12));
      let r; do r = job.next(); while (!r.done && performance.now() - t0 < cap);
      end = performance.now(); self.stepMs.push(end - t0); self.stepAt.push(t0);
      if (r.done) self.finished(L); else next();
    };
    const ch = typeof MessageChannel === 'function' ? new MessageChannel() : null, next = ch ? () => ch.port2.postMessage(0) : () => setTimeout(step, 0);
    if (ch) ch.port1.onmessage = step;
    this.finish = () => { if (this.done) return; let r; do r = job.next(); while (!r.done); this.finished(L); };
    next();
  },
  finished(L) {
    this.done = true; this.ready = true; this.hideAll();
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && r.compileAsync && G.camera && L.group) {
      const was = [L.group.visible, this.marks.mesh.visible];
      L.group.visible = this.marks.mesh.visible = true;
      const p = G.warm ? G.warm(L.group) : r.compileAsync(L.group, G.camera, G.scene);
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2000); }
      [L.group.visible, this.marks.mesh.visible] = was;
    }
  },
  *make(L) {
    // the atlas, a cell at a time (shared with the crane when it is out: whoever comes first draws it)
    const aj = atlasSteps(LOWMEM);
    if (aj) { let r; do { r = aj.next(); if (!r.done) yield; } while (!r.done); atlasDone(); }
    const map = atlasNow(LOWMEM);
    yield;
    // (handed to the graphics card now, in a slice of its own, not in the first frame of the show)
    const rd = L.k && L.k.G && L.k.G.renderer; if (rd && rd.initTexture && !map.userData.sent) { rd.initTexture(map); map.userData.sent = true; }
    yield;
    const R = () => L.rand();
    this.W = (u, h, o, into = V()) => L.floor(u, o, into).setY(L.y + h);
    this.LIM = -(L.hw + L.fw + 0.09);             // nothing of the plum comes nearer the picture than this along the wall
    this.L_t = V(L.tx, 0, L.tz);
    const mat = this.mat = inkMaterial({ glow: 0.5, map });
    this.U = mat.userData.u;
    // the cards: the crane first, then the plum's strokes, its flowers and buds, and the petals
    const N = 420, M = this.marks = new Marks(N, mat);
    M.mesh.renderOrder = 6;
    L.add(M.mesh);
    this.crane = new Crane(M, 0, S, { group: 1, low: LOWMEM });
    let i = this.crane.n;
    yield;
    i = this.buildPlum(L, M, i, R);
    yield;
    // petals: loose, falling from the flowers as they open (each its own way of falling)
    this.petals = [];
    for (let k = 0; k < NPETAL && i < N; k++, i++) { M.kind(i, CELL.petal, 'planar', 3, 0, 0.4, 0, R()); this.petals.push({ i, k: [R(), R(), R(), R(), R(), R()] }); }
    this.nCards = i; M.mesh.count = i;
    M.done();
    this.blobs = L.blobs(3, { fade: true });
    this.P = newPose(); this.v = V(); this.w = V(); this.q = V(); this.side = V(); this.fwd = V();
    this.path = this.flightPath(L);
    this.idle = this.idleWalk(L);
    // (four bands: as it is and with motion reduced; with the crane, and with it out in the building: the plum alone)
    this.calm = null; this.bandKey = -1; this.bands = [this.compose(L, false, false), this.compose(L, true, false), this.compose(L, false, true), this.compose(L, true, true)]; this.band = this.bands[0];
    yield;
  },

  // ---------------------------------------------------------------- the plum --
  // An old plum as he draws one: a short thick trunk of grey dry brush, limbs going off it in straight runs that turn at
  // an angle, young shoots standing straight up off them, black accents at the joints; flowers along the shoots, a third
  // of them open (five petals drawn round in ink, his rouge at their roots), the rest in bud. It stands at the foot of
  // the wall to the left of the picture, as the plum stands at the lower left in it, and nothing of it reaches the frame.
  buildPlum(L, M, i, R) {
    const LIM = this.LIM - ROOT[0], cards = this.plumCards = [], spots = this.spots = [];
    const P = (u, h, o) => ({ u: Math.min(u, LIM), h, o });
    const limb = (pts, w0, w1, b0, b1, depth = 1) => {
      const segs = [];
      for (let k = 0; k < pts.length - 1; k++) {
        const f0 = k / (pts.length - 1), f1 = (k + 1) / (pts.length - 1);
        segs.push({ a: pts[k], b: pts[k + 1], w: lerp(w0, w1, (f0 + f1) / 2), birth: lerp(b0, b1, f0), dur: Math.max(0.12, (b1 - b0) / (pts.length - 1)), depth });
      }
      return segs;
    };
    // the trunk and the limbs, by hand, after his: a short knotted trunk, and long straight runs going off it on the
    // slant, most of them up and over to the right towards the picture, turning at an angle and crossing one another
    // (two cross the trunk the other way), one up the middle, two out to the left, two short ones forward into the room
    const T = [P(0, 0, 0), P(0.08, 0.25, 0.04), P(0.02, 0.48, 0.07), P(0.12, 0.72, 0.06), P(0.08, 0.9, 0.05)];
    const E = [T[4], P(-0.05, 1.25, 0.06), P(0.05, 1.55, 0.04), P(-0.02, 1.9, 0.02)], F = [T[2], P(-0.25, 0.7, 0.12), P(-0.5, 0.85, 0.16), P(-0.6, 1.1, 0.12)];
    const B = [T[2], P(0.22, 0.78, 0.1), P(0.4, 1.02, 0.1), P(0.53, 1.35, 0.08)];
    const limbs = [
      limb(T, 0.15, 0.09, 0.05, 0.5, 0),
      limb([T[1], P(0.25, 0.42, 0.12), P(0.45, 0.58, 0.16), P(0.53, 0.82, 0.14)], 0.075, 0.03, 0.3, 0.8),
      limb(B, 0.08, 0.03, 0.35, 0.95),
      limb([T[3], P(0.32, 0.95, 0.12), P(0.5, 1.12, 0.15)], 0.06, 0.025, 0.5, 0.9),
      limb([T[4], P(0.15, 1.2, 0.05), P(0.34, 1.48, 0.04), P(0.52, 1.72, 0.03)], 0.075, 0.025, 0.55, 1.15),
      limb(E, 0.075, 0.025, 0.55, 1.2),
      limb(F, 0.07, 0.024, 0.4, 0.95),
      limb([F[1], P(-0.05, 1.0, 0.2), P(0.2, 1.28, 0.22), P(0.45, 1.5, 0.18)], 0.055, 0.02, 0.6, 1.15),
      limb([B[1], P(0.05, 1.05, 0.24), P(-0.2, 1.3, 0.26), P(-0.42, 1.45, 0.2)], 0.05, 0.018, 0.6, 1.1),
      limb([T[1], P(-0.15, 0.4, 0.28), P(-0.32, 0.52, 0.48)], 0.04, 0.016, 0.45, 0.8),
      limb([T[3], P(0.2, 0.82, 0.3), P(0.42, 0.9, 0.42)], 0.04, 0.016, 0.55, 0.9),
      limb([E[1], P(0.25, 1.4, 0.1), P(0.45, 1.55, 0.1)], 0.035, 0.014, 0.8, 1.15),
      limb([F[2], P(-0.68, 1.35, 0.12), P(-0.62, 1.62, 0.1)], 0.035, 0.014, 0.75, 1.1),
    ];
    const segs = limbs.flat();
    // young shoots off the limbs: mostly straight up, as plum shoots grow, some along the limb; a spur off a few
    const shoots = [];
    for (const s of segs) {
      if (s.depth === 0) continue;
      const n = Math.floor(0.3 + R() * 1.2);
      for (let k = 0; k < n; k++) {
        const f = 0.2 + 0.75 * R(), a = { u: lerp(s.a.u, s.b.u, f), h: lerp(s.a.h, s.b.h, f), o: lerp(s.a.o, s.b.o, f) };
        const up = R() < 0.5, lean = (R() - 0.3) * 0.9, len = 0.12 + 0.2 * R();
        let du = up ? Math.sin(lean) : (s.b.u - s.a.u), dh = up ? Math.cos(lean) : (s.b.h - s.a.h) + 0.3, dO = (R() - 0.5) * 0.4;
        const l = Math.hypot(du, dh, dO); du /= l; dh /= l; dO /= l;
        const b = { u: Math.min(LIM, a.u + du * len), h: Math.min(1.94, a.h + dh * len), o: Math.max(0.02, a.o + dO * len) };
        const birth = s.birth + s.dur * f + 0.1 + 0.15 * R();
        shoots.push({ a, b, w: 0.01 + 0.005 * R(), birth, dur: 0.22 + 0.1 * R(), depth: 2 });
        if (R() < 0.3) {
          const g = 0.45 + 0.35 * R(), c = { u: lerp(a.u, b.u, g), h: lerp(a.h, b.h, g), o: lerp(a.o, b.o, g) }, ang = (R() < 0.5 ? -1 : 1) * (0.5 + 0.4 * R()), l2 = 0.06 + 0.1 * R();
          const d = { u: Math.min(LIM, c.u + (du * Math.cos(ang) - dh * Math.sin(ang)) * l2), h: c.h + (du * Math.sin(ang) + dh * Math.cos(ang)) * l2, o: c.o };
          shoots.push({ a: c, b: d, w: 0.008 + 0.004 * R(), birth: birth + 0.15, dur: 0.18, depth: 3 });
        }
      }
    }
    // (the wood's wash is tinted down: the cells hold his tones as on paper, and lit in the room by its lamp and their
    // own glow they would read paler than the picture beside them)
    const woodT = new THREE.Color(0.72, 0.72, 0.72), twigT = new THREE.Color(0.72, 0.72, 0.72);
    for (const s of [...segs, ...shoots]) {
      const big = s.depth === 0 || s.w > 0.026, alt = R() < 0.5, cell = big ? (alt ? CELL.bark2 : CELL.bark) : (alt ? CELL.twig2 : CELL.twig);
      M.kind(i, cell, 'axial', 0, s.birth, s.dur, 0, R(), 0, 0, big ? woodT : twigT);
      // (his strokes are separate: each starts a little on from where the last left off, and now and then there is a gap)
      cards.push({ i, seg: s, gap: R() < 0.35 ? 0.04 + 0.06 * R() : 0 }); i++;
    }
    // wet ink laid back into the wash: a narrow near-black stroke along three of the heavier limbs (not the trunk, where
    // from the look it read as a hole)
    const ink = new THREE.Color('#2a2622');
    let wets = 0;
    for (const s of segs) {
      if (s.depth !== 1 || s.w < 0.05 || wets >= 3) continue; wets++;
      M.kind(i, CELL.ink, 'axial', 0, s.birth + 0.12, s.dur, 0, R(), 0, 0, ink);
      cards.push({ i, seg: { ...s, w: s.w * 0.2, depth: 1, wet: (R() - 0.5) * 0.3 } }); i++;
    }
    // sprays of fine short twigs along the limbs, each a few straight strokes turning at angles and crossing: the
    // thicket his plum is
    const lim1 = segs.filter(g => g.depth === 1);
    for (let k = 0; k < NSPRAY; k++) {
      const g = lim1[(k * 7 + 3) % lim1.length], f = 0.15 + 0.75 * R(), a = { u: lerp(g.a.u, g.b.u, f), h: lerp(g.a.h, g.b.h, f), o: lerp(g.a.o, g.b.o, f) + 0.01 };
      const ga = Math.atan2(g.b.u - g.a.u, g.b.h - g.a.h), ang = ga + (R() < 0.5 ? -1 : 1) * (0.35 + 0.6 * R()), len = 0.18 + 0.14 * R();
      let du = Math.sin(ang), dh = Math.cos(ang); if (dh < 0.15) { dh = 0.15 + R() * 0.3; } const l = Math.hypot(du, dh); du /= l; dh /= l;
      const b = { u: Math.min(LIM, a.u + du * len), h: Math.min(1.95, a.h + dh * len), o: a.o + (R() - 0.5) * 0.06 };
      M.kind(i, R() < 0.5 ? CELL.spray : CELL.spray2, 'axial', 0, g.birth + g.dur * f + 0.25, 0.3, 0, R());
      cards.push({ i, seg: { a, b, w: (0.1 + 0.05 * R()) / 1.25, depth: 1, spray: true } }); i++;
      shoots.push({ a, b, w: 0.01, birth: g.birth + g.dur * f + 0.3, dur: 0.2, depth: 4 });
    }
    // black accents: elongated wet dabs set on the slant along the limbs, more at the joints
    const acc = [];
    for (const l of limbs) for (let k = 0; k < l.length; k++) { const g = l[k]; if (R() < (k ? 0.55 : 0.8)) acc.push(g); }
    for (const g of acc.slice(0, NACC)) {
      const f = R() < 0.4 ? 0.02 : 0.2 + 0.6 * R(), ga = Math.atan2(g.b.u - g.a.u, g.b.h - g.a.h) + (R() < 0.5 ? -1 : 1) * (0.5 + 0.4 * R());
      const p = { u: lerp(g.a.u, g.b.u, f) + (R() - 0.5) * g.w * 0.6, h: lerp(g.a.h, g.b.h, f), o: lerp(g.a.o, g.b.o, f) + 0.02 };
      M.kind(i, CELL.dab, 'axial', 0, g.birth + g.dur * f + 0.15, 0.2, 0, R());
      cards.push({ i, acc: { p, du: Math.sin(ga), dh: Math.cos(ga), len: 0.06 + 0.04 * R(), wid: 0.024 + 0.012 * R() } }); i++;
    }
    for (let k = 0; k < 3; k++) { M.kind(i, CELL.moss, 'planar', 0, 0.1 + 0.1 * k, 0.3, 0, R()); cards.push({ i, moss: k }); i++; }
    // the flowers: along the shoots and the ends of the limbs; open, half open or in bud; and a bud at many a tip
    const along = [...shoots, ...segs.filter(s => s.depth === 1 && s.w < 0.035)];
    for (let j = along.length - 1; j > 0; j--) { const k = Math.floor(R() * (j + 1)); [along[j], along[k]] = [along[k], along[j]]; }
    for (const s of along) {
      if (spots.length >= MAXSPOT) break;
      const n = s.depth >= 2 ? 1 + Math.floor(R() * 1.9) : 1;
      for (let k = 0; k < n && spots.length < MAXSPOT; k++) {
        const f = 0.3 + 0.65 * R(), p = { u: Math.min(LIM - 0.02, lerp(s.a.u, s.b.u, f) + (R() - 0.5) * 0.03), h: lerp(s.a.h, s.b.h, f), o: lerp(s.a.o, s.b.o, f) + 0.012 };
        const open0 = R() < 0.25, will = R() < 0.5, size = 0.04 + 0.015 * R(), birth = s.birth + s.dur + 0.1 + 0.3 * R();
        const bud = i; M.kind(i++, CELL.bud, 'facing', 3, birth, 0.3, 0, R(), R() * TAU);
        const r = R(), fl = i; M.kind(i++, r < 0.62 ? CELL.blossom : r < 0.85 ? CELL.blossom2 : CELL.half, 'facing', 3, birth, 0.35, 0, R(), R() * TAU);
        spots.push({ bud, fl, p, open0, will, size, bs: 0.017 + 0.007 * R(), k: R() });
      }
      if (s.depth >= 2 && spots.length < MAXSPOT && R() < 0.5) { const bud = i; M.kind(i++, CELL.bud, 'facing', 3, s.birth + s.dur + 0.2, 0.3, 0, R(), R() * TAU); spots.push({ bud, fl: -1, p: { ...s.b, o: s.b.o + 0.006 }, open0: false, size: 0, bs: 0.016 + 0.006 * R(), k: R(), tip: true }); }
    }
    // clusters at the ends of shoots and sprays, one card each: a twig's end with its buds and a flower or two, and the
    // same twig open, which takes its place when the tree answers the crane; they carry the flowering from across a room
    const ends = shoots.filter(g => g.depth >= 2);
    for (let j = ends.length - 1; j > 0; j--) { const k = Math.floor(R() * (j + 1)); [ends[j], ends[k]] = [ends[k], ends[j]]; }
    for (const g of ends.slice(0, NCLUS)) {
      const size = 0.13 + 0.05 * R(), rot = (R() - 0.5) * 1.2, birth = g.birth + g.dur + 0.15 + 0.3 * R();
      const p = { u: Math.min(LIM - size * 0.3, g.b.u), h: g.b.h + size * 0.25, o: g.b.o + 0.015 };
      const bud = i; M.kind(i++, CELL.cluster, 'facing', 3, birth, 0.35, 0, R(), rot);
      const fl = i; M.kind(i++, CELL.clusterOpen, 'facing', 3, birth, 0.35, 0, R(), rot);
      spots.push({ bud, fl, p, open0: false, will: R() < 0.85, size, bs: size, k: R(), cl: true });
    }
    // the sway: each card of the tree moves by its height off the floor
    const A = M.aMore.array;
    for (const c of cards) A[c.i * 4 + 2] = Math.sqrt((c.seg ? (c.seg.a.h + c.seg.b.h) / 2 : c.acc ? c.acc.p.h : 0) / 1.9);
    for (const s of spots) { const h = Math.sqrt(s.p.h / 1.9); A[s.bud * 4 + 2] = h; if (s.fl >= 0) A[s.fl * 4 + 2] = h; }
    // the order the buds open in: from the side nearest the crane (the right) across, a little up the tree
    for (const s of spots) s.at = (LIM - s.p.u) * 1.15 + (1.9 - s.p.h) * 0.12 + s.k * 0.3;
    this.layPlum(L);
    return i;
  },
  // stand the plum where it stands (once; its flowers are laid while they open)
  layPlum(L) {
    const M = this.marks, a = V(), b = V(), q = V();
    for (const c of this.plumCards) {
      if (c.seg) {
        const s = c.seg; this.W(ROOT[0] + s.a.u, s.a.h, ROOT[1] + s.a.o, a); this.W(ROOT[0] + s.b.u, s.b.h, ROOT[1] + s.b.o, b);
        if (s.wet != null) { const f0 = 0.2 + s.wet, f1 = 0.75 + s.wet; q.lerpVectors(a, b, f0); b.lerpVectors(a, b, f1); a.copy(q); a.z += 0.004 * L.nz; a.x += 0.004 * L.nx; b.z += 0.004 * L.nz; b.x += 0.004 * L.nx; }
        if (c.gap) { q.lerpVectors(a, b, c.gap); b.lerpVectors(a, b, 1 - c.gap * 0.5); a.copy(q); }
        const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l = Math.hypot(dx, dy, dz) || 1e-4, over = s.spray ? 0.1 : s.depth === 0 ? 0.05 : s.depth === 1 ? 0.03 : 0.06;
        M.axial(c.i, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, dx / l, dy / l, dz / l, l * (1 + 2 * over), s.w * (s.spray ? 1.25 : s.depth === 0 ? 1.05 : s.depth === 1 ? 1.0 : 1.2));
      } else if (c.acc) {
        const q2 = c.acc; this.W(ROOT[0] + q2.p.u, q2.p.h, ROOT[1] + q2.p.o, a);
        const dx = L.tx * q2.du, dz = L.tz * q2.du; M.axial(c.i, a.x, a.y, a.z, dx, q2.dh, dz, q2.len, q2.wid);
      }
      else { this.W(ROOT[0] + 0.02 + (c.moss - 1) * 0.14, 0.006, ROOT[1] + 0.06 + 0.06 * (c.moss % 2), a); M.planar(c.i, a.x, a.y, a.z, this.L_t.x, 0, this.L_t.z, 0, 1, 0, 0.12, 0.12); }
    }
  },
  spotAt(s, into) { return this.W(ROOT[0] + s.p.u, s.p.h, ROOT[1] + s.p.o, into); },

  // ---------------------------------------------------------------- the flight --
  // From beside the picture, where it formed, out into the room in a wide flat round to the right of the picture, and
  // down there, coming down as he painted it, to the floor. [along, height, out] of the body's middle. It never crosses
  // in front of the picture, and it keeps low enough to stay in the look but for a moment.
  flightPath(L) {
    const r = L.hw + L.fw;
    const pts = this.PTS = [[r + 0.5, 1.45, 0.34], [1.18, 1.62, 0.7], [1.0, 1.5, 1.0], [1.12, 1.45, 1.25], [1.42, 1.45, 1.25], [1.56, 1.15, 1.25], [1.5, 0.8, 1.22], [1.39, STAND.body * S, 1.2]];
    this.FROM = pts[0]; this.LANDP = pts[pts.length - 1];
    const f = flight(pts.map(([u, h, o]) => this.W(u, h, o)), { closed: false, tension: 0.5 });
    // where the control points fall along it (by length), for the poses
    let D = 0; this.at = [0]; for (let k = 1; k < pts.length; k++) { D += this.W(...pts[k]).distanceTo(this.W(...pts[k - 1])); this.at.push(D); } this.at = this.at.map(d => d / D);
    return f;
  },
  // The idle round once it has landed: it stands looking up at the picture; walks a little way out into the room and
  // turns to it; preens; bows and leaps (a crane's dance); walks back. [along, out, seconds standing, facing along, out]
  idleWalk(L) {
    const A = [this.LANDP[0] - RUN, this.LANDP[2]], B = [A[0] - 0.3, A[1] + 0.05];
    const stops = [[...A, 4.4, -1, 0.1], [A[0] - 0.15, A[1] + 0.1], [...B, 6.0, -0.5, 1], [A[0] - 0.12, A[1] + 0.04], [...A]];
    const legs = []; let T = 0, prev = null;
    for (let k = 0; k < stops.length - 1; k++) {
      const a = stops[k], b = stops[k + 1];
      if (a[2]) { legs.push({ t0: T, t1: T + a[2], a, b: a, d: 0, face: [a[3], a[4]], from: prev }); T += a[2]; }
      const d = Math.hypot(b[0] - a[0], b[1] - a[1]), dir = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
      legs.push({ t0: T, t1: T + d / 0.16, a, b, d, face: dir }); T += d / 0.16; prev = dir;
    }
    for (let k = 0; k < legs.length; k++) { const g = legs[k]; if (!g.d) { g.to = (legs[k + 1] || legs[1]).face; g.from = g.from || [-1, 0]; } }
    legs[0].from = [-1, 0];
    let D = 0; for (const g of legs) { g.D0 = D; D += g.d; }
    return { legs, T, D };
  },

  // ---------------------------------------------------------------- sound --
  // Wings, the landing, the call, and the flowers opening. No music: the picture's sounds are air and a bird.
  compose(L, calm, away) {
    const s = score(L), v = calm ? 0.6 : 1;
    if (away) { s.hit(4.2, { d: 1.8, vol: 0.006 * v, bp: 2400, q: 0.6, attack: 0.4 }); for (let k = 0; k < 14; k++) s.hit(4.3 + k * 0.12 + (k % 3) * 0.03, { d: 0.03, vol: 0.003 * v, hp: 5200, attack: 0.003 }); return s.done(); }
    for (const [t, k] of BEATS) s.hit(t, { d: 0.36, vol: 0.022 * k * v, lp: 480, attack: calm ? 0.07 : 0.035 });
    s.hit(T_LAND, { d: 0.12, vol: 0.016 * v, lp: 260, attack: 0.01 }); s.hit(T_LAND + 0.3, { d: 0.08, vol: 0.008 * v, lp: 300 }); s.hit(T_LAND + 0.55, { d: 0.08, vol: 0.006 * v, lp: 300 });
    // the call: clear bugled notes in pairs, rising (a red-crowned crane's carries a long way); softer when calm
    const call = (t, f, d) => { s.note(t, f, d, { type: 'square', vol: 0.0075 * v, to: f * 1.12, attack: calm ? 0.07 : 0.03 }); s.note(t, f * 2, d * 0.9, { type: 'sine', vol: 0.006 * v, to: f * 2.2, attack: calm ? 0.07 : 0.03 }); };
    call(T_CALL + 0.1, 880, 0.3); call(T_CALL + 0.5, 1180, 0.42); call(T_CALL + 1.15, 900, 0.3); call(T_CALL + 1.55, 1220, 0.48);
    // the flowers opening across the tree: small dry ticks, spreading, and a breath of air in the twigs
    s.hit(T_BLOOM, { d: 1.4, vol: 0.006 * v, bp: 2400, q: 0.6, attack: 0.3 });
    for (let k = 0; k < 18; k++) s.hit(T_BLOOM + 0.1 + k * 0.075 + (k % 3) * 0.02, { d: 0.03, vol: 0.0035 * v, hp: 5200, attack: 0.003 });
    // while you keep looking, now and then a softer call
    s.loop(T_IDLE + 6, IDLE_CALL, [{ t: 0, f: 760, d: 0.24, type: 'square', vol: 0.004 * v, to: 850, attack: 0.04 }, { t: 0.34, f: 1000, d: 0.32, type: 'square', vol: 0.004 * v, to: 1100, attack: 0.04 }]);
    return s.done();
  },
  // the downbeats of the wings, in show seconds [t, loudness]

  hideAll() { if (!this.done) return; this.marks.mesh.visible = false; this.blobs.count = 0; },
  live() { return this.done === true && this.ready !== false; },
  start(L, resumed) {
    this.off = 0; this.shown = false; this.waited = !this.live(); if (!resumed) this.hideAll(); this.k0 = null; this.told = false; this.retFrom = null; this.bandKey = -1;
    if (!this.waited) this.band.from(L.t);
  },
  back(L) { this.hurry = false; this.k0 = { t: L.t - (this.off || 0) }; this.retFrom = null; },
  end() { this.hurry = false; this.hideAll(); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hideAll(); this.told = false; this.off = 0; this.retFrom = null; },

  update(L, dt) {
    if (this.done === false && L.quiet) this.finish();
    if (!this.live() && !(L.quiet && this.done === true)) { this.hurry = L.phase !== 'return'; if (this.hurry) this.off = L.t; this.hideAll(); return; }
    this.hurry = false;
    const ret = L.phase === 'return';
    if (ret && !this.shown) { this.hideAll(); return; }
    const Lt = L.t - (this.off || 0);
    if (!ret) { this.shown = true; if (this.waited) { this.waited = false; this.band.from(Lt); } }
    if (ret && !this.k0) this.k0 = { t: Lt };
    const t = ret ? this.k0.t : Lt, Rr = ret ? L.ret : 0, rt = ret ? L.r : 0;
    const M = this.marks, U = this.U;
    M.mesh.visible = true;
    // the plum, drawn in by the show's clock; going back, the clock runs back faster, so it is taken back tip first
    U.uClock.value.x = ret ? Math.max(0, Math.min(t, 2.6) * (1 - ease.inOut(Rr))) : t;
    U.uClock.value.w = ret ? Math.max(0, Math.min(t, 2.6) * (1 - ease.inOut(ramp(Rr, 0, 0.75)))) : t;
    // the crane (unless it is out in the building: then the plum flowers by itself)
    const away = this.out === true; this.out = false;
    const calm = L.calm, bk = (calm ? 1 : 0) + (away ? 2 : 0); this.calm = calm;
    if (bk !== this.bandKey) { this.bandKey = bk; this.band = this.bands[bk]; this.band.from(t); }
    if (!ret) this.band.play(t);
    U.uTime.value = (t + rt) * (calm ? 0.5 : 1);
    this.cranePose(L, t, ret, rt, Rr, calm, away);
    // the air in the tree: a light air always; a breath through it as the flowers open
    const bl = away ? 4.2 : T_BLOOM, br = ramp(t, bl - 0.2, bl + 0.4) * Math.exp(-Math.max(0, t - bl - 0.4) * 1.2) * (calm ? 0.5 : 1);
    U.uSway.value.set(0.014 * br * Math.sin(t * 4.1), 0.01 * br * Math.cos(t * 3.3), 0.006 * (calm ? 0.5 : 1), 0.004 * (calm ? 0.5 : 1));
    this.flowers(L, t, ret, Rr, calm, away);
    this.petalsPose(L, t, ret, Rr, calm, away);
    M.flush();
    if (!L.quiet && !this.told && !away && t > T_LAND + 0.3 && !ret) { this.told = true; L.k.say('The crane comes down.', 3); }
    if (!ret) L.voice().place();
  },

  // ---------------------------------------------------------------- the crane --
  cranePose(L, t, ret, rt, Rr, calm, away) {
    const P = this.P, C = this.crane, B = this.blobs;
    // (going back before it has landed, it flies on as it goes)
    const tc = ret && t < T_LAND ? Math.min(T_LAND - 0.01, t + rt) : t;
    if (away || tc < T_SOAK[0]) { C.hide(); B.count = 0; this.U.uClock.value.y = 0; return false; }
    P.show = 1; P.roll = 0; P.nYaw = 0; P.open = 0; P.tail = 0; P.toe = 1; P.nape = 1;
    const Wg = P.wing; Wg.fold = Wg.glide = Wg.up = Wg.down = Wg.brake = 0; Wg.spread = 1;
    const Lg = P.legs; Lg.stand = Lg.trail = Lg.tuck = Lg.reach = 0;
    let soak = sm(tc, T_SOAK[0], T_SOAK[1]), shadow = 0, onFloor = false;
    if (tc < T_LAND) { this.airPose(L, tc, calm); shadow = 1; if (ret) soak *= 1 - sm(rt, 0, 1.3); }
    else { onFloor = true; this.groundPose(L, t, calm); if (ret) soak *= this.takeOff(L, t, rt, calm); shadow = 1; }
    this.U.uClock.value.y = soak;
    C.pose(P);
    // its shadow on the floor: wide and faint high up, gathering under it as it comes down; and under its feet
    const k = clamp01(1 - (P.by - L.y - STAND.body * S) / 2.6), sk = soak * shadow;
    B.count = 3;
    B.set(0, P.bx, P.bz, 0.2 + 0.45 * (1 - k), (0.18 + 0.37 * k * k) * sk);
    if (onFloor && P.legs.stand > 0.5) { B.set(1, P.feet[0].x, P.feet[0].z, 0.055, 0.55 * sk); B.set(2, P.feet[1].x, P.feet[1].z, 0.055, 0.55 * sk); } else { B.set(1, P.bx, P.bz, 0.01, 0); B.set(2, P.bx, P.bz, 0.01, 0); }
    return onFloor;
  },
  // In the air: formed beside the picture as he painted it (the bill down, the wings flung up behind); then three beats
  // up and away, a glide round high over the room, and down the right of the picture as painted again, with a flare,
  // the legs reaching, two beats to brake.
  airPose(L, t, calm) {
    const P = this.P, Wg = P.wing, Lg = P.legs, v = this.v, w = this.w, A = this.at, path = this.path, n = A.length, iPIC = n - 4, iLOW = n - 3, iFLARE = n - 2;
    const s = this.flightS(t);
    path.at(s, v); path.dir(Math.min(0.999, s + 0.002), w);
    if (t < T_UP) { const F0 = this.FROM; this.W(F0[0], F0[1], F0[2], v); v.y += 0.025 * Math.sin(t * 2.2); path.dir(0.03, w); w.y = 0; w.normalize(); }
    P.bx = v.x; P.by = v.y; P.bz = v.z; P.yaw = Math.atan2(w.x, w.z);
    const climb = Math.atan2(w.y, Math.hypot(w.x, w.z));
    P.roll = t > T_UP ? -path.bank(s) * 0.6 * sm(t, T_UP, T_UP + 0.5) * (1 - sm(s, A[iLOW], A[iFLARE])) : 0;
    // as painted: while it forms, and from the last turn down to the flare
    const pic = t < T_UP ? 1 - sm(t, T_UP - 0.1, T_UP + 0.15) : sm(s, A[iPIC] - 0.02, A[iPIC] + 0.05) * (1 - sm(s, A[iFLARE] - 0.04, A[iFLARE] + 0.01));
    const fl = sm(s, A[iFLARE] - 0.03, 1);
    const flyW = Math.max(0, 1 - pic - fl);
    // the beats: three to rise, one in the turn, two at the flare; between them it glides
    let beat = 0, ph = 0;
    for (let j = 0; j < BEATS.length; j++) { const x = (t - BEATS[j][0] + 0.12) / 0.42; if (x > 0 && x < 1) { beat = Math.sin(Math.PI * x) > 0 ? 1 : 0; ph = x; } }
    beat *= (calm ? 0.8 : 1);
    const c = 0.5 + 0.5 * Math.cos(ph * TAU);        // 1: up, 0: down
    Wg.brake = pic * (1 - beat) + fl * 0.55 * (1 - beat);
    Wg.glide = flyW * (1 - beat);
    Wg.up = beat * c; Wg.down = beat * (1 - c);
    P.pitch = lerp(climb * 0.55 + 0.05 * beat, -0.5, pic) + fl * 0.85;
    neckMix(P, 'pic', pic, 'fly', flyW, 'flare', fl);
    Lg.trail = pic + flyW + 0.001; Lg.reach = fl;
    P.toe = 0.15 + 0.85 * fl;
    P.tail = beat * 0.5 + fl;
  },
  // how far along the path at time t: slow out of the picture, fastest over the room, slowing all the way down
  flightS(t) {
    if (t < T_UP) return 0;
    const x = ramp(t, T_UP, T_LAND), k = x < 0.15 ? 0.5 * x * x / 0.15 : 0.075 + (x - 0.15) * (1 - 0.075) / 0.85;
    return clamp01(1 - Math.pow(1 - clamp01(k), 1.5));
  },
  // On the floor: the run-out with the wings still up as he painted them, the wings folding, the call (the bill to the
  // sky), the look up at the picture; then its idle round.
  groundPose(L, t, calm) {
    const P = this.P, Wg = P.wing, Lg = P.legs, LP = this.LANDP, tt = t - T_LAND;
    let u = LP[0], o = LP[2], hu = -1, ho = 0, dist = 0, go = 0;
    const run = clamp01(tt / 0.6);
    u -= RUN * ease.out(run); dist = RUN * ease.out(run); go = 1 - sm(tt, 0.4, 0.7);
    const idleT = t - T_IDLE;
    let q = 0, stand = null;
    if (idleT > 0) {
      const I = this.idle, n = Math.floor(idleT / I.T); q = idleT % I.T;
      for (const g of I.legs) if (q < g.t1 || g === I.legs[I.legs.length - 1]) {
        const f = clamp01((q - g.t0) / (g.t1 - g.t0));
        if (g.d) {
          const fe = ease.inOut(f); u = lerp(g.a[0], g.b[0], fe); o = lerp(g.a[1], g.b[1], fe); hu = g.face[0]; ho = g.face[1];
          go = Math.min(1, f / 0.12, (1 - f) / 0.12); dist = RUN + n * I.D + g.D0 + fe * g.d;
        } else {
          stand = g; u = g.a[0]; o = g.a[1]; go = 0; dist = RUN + n * I.D + g.D0;
          const tin = sm(q, g.t0, g.t0 + 0.9), tout = sm(q, g.t1 - 0.9, g.t1);
          hu = lerp(lerp(g.from[0], g.face[0], tin), g.to[0], tout); ho = lerp(lerp(g.from[1], g.face[1], tin), g.to[1], tout);
        }
        break;
      }
    }
    const yaw = L.yawOf(hu, ho), p = this.W(u, 0, o, this.q);
    // the gait: each foot a stride, the body riding a little up and down
    const fwd = this.fwd.set(Math.sin(yaw), 0, Math.cos(yaw)), bob = gait(P, p.x, L.y, p.z, yaw, dist, go, S, 0.26);
    // the landing's crouch as it takes its weight, then standing
    const crouch = Math.exp(-Math.max(0, tt) * 5) * Math.min(1, tt * 12) * 0.08 * S;
    P.bx = p.x + fwd.x * 0.02 * S; P.bz = p.z + fwd.z * 0.02 * S; P.by = L.y + STAND.body * S - crouch + bob; P.yaw = yaw;
    Lg.stand = 1;
    const fold = sm(t, T_FOLD[0], T_FOLD[1]);
    Wg.brake = 1 - fold; Wg.fold = fold; Wg.spread = 1 - fold;
    P.pitch = lerp(0.35, -0.12, sm(tt, 0, 0.6));
    const call = sm(t, T_CALL - 0.45, T_CALL) * (1 - sm(t, T_CALL + 2.0, T_CALL + 2.5));
    const look = sm(t, T_LOOK - 0.4, T_LOOK + 0.4);
    const fl = 1 - sm(tt, 0, 0.6), still = (1 - fl) * (1 - call);
    let walk = 0, preen = 0, bow = 0, hop = 0;
    if (call > 0) {
      const ct = t - T_CALL - 0.1, n = Math.floor(ct / 1.05), x = ct - n * 1.05;
      P.open = ct > 0 && n < 2 ? Math.max(0, Math.sin(Math.min(1, x / 0.82) * Math.PI)) * call : 0;
      P.pitch += 0.15 * call; Wg.up += 0.2 * call; P.tail = 0.4 * call;
    }
    if (idleT > 0) {
      walk = go;
      if (stand && stand.a !== this.idle.legs[0].a) {
        const a = stand.t0, dur = calm ? 2.4 : 1.8, dA = a + 3.0;
        preen = sm(q, a + 0.7, a + 1.2) * (1 - sm(q, a + 2.2, a + 2.7));
        bow = sm(q, dA, dA + 0.45) * (1 - sm(q, dA + 0.55, dA + 0.8));
        hop = Math.max(0, Math.sin(Math.PI * clamp01((q - dA - 0.6) / (dur * 0.5))));
        const open = sm(q, dA + 0.45, dA + 0.7) * (1 - sm(q, dA + 0.6 + dur * 0.5, dA + 1.1 + dur * 0.5));
        Wg.up += open * 0.8; Wg.fold *= 1 - open * 0.85; Wg.spread = Math.max(Wg.spread, open * 0.65);
        P.by += hop * (calm ? 0.1 : 0.17) * S; P.pitch += bow * -0.5 + hop * 0.12;
        if (hop > 0) { P.feet[0].y += hop * (calm ? 0.06 : 0.1) * S; P.feet[1].y += hop * (calm ? 0.06 : 0.1) * S; P.toe = 1 - 0.6 * hop; }
        P.nYaw += preen * 1.7;
      }
    }
    const lk = look * (1 - walk) * (1 - preen) * (1 - bow);
    const rest = Math.max(0, still - lk - walk - preen - bow);
    neckMix(P, 'flare', fl, 'stand', rest + 0.001, 'call', call, 'look', lk, 'walk', walk * (1 - preen), 'preen', preen, 'bow', bow);
    P.nYaw += lk * this.picYaw(L, P.bx, P.bz, yaw) + 0.25 * Math.sin(t * 0.37) * rest * (calm ? 0.5 : 1);
  },
  // the turn of the neck that brings its head round to the picture's middle, from where it stands
  picYaw(L, x, z, yaw) { let a = Math.atan2(L.cx - x, L.cz - z) - yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); return Math.max(-1.3, Math.min(1.3, a)); },
  // Going back: it takes off from where it is (two steps, three beats), climbs to the air beside the top of the frame
  // where he painted it, and soaks back into the air as it goes; returns how much of it is still there.
  takeOff(L, t, x, calm) {
    const P = this.P, Wg = P.wing, Lg = P.legs;
    const s0 = this.retFrom || (this.retFrom = { x: P.bx, y: P.by, z: P.bz, yaw: P.yaw });
    const to = this.W(this.FROM[0] + 0.2, this.FROM[1] + 0.25, this.FROM[2] + 0.15, this.q), up = sm(x, 0.3, 2.3);
    P.bx = lerp(s0.x, to.x, ease.inOut(up)); P.bz = lerp(s0.z, to.z, ease.inOut(up)); P.by = lerp(s0.y, to.y, ease.in(up) * 0.4 + ease.inOut(up) * 0.6);
    const ty = Math.atan2(to.x - s0.x, to.z - s0.z);
    P.yaw = s0.yaw + Math.atan2(Math.sin(ty - s0.yaw), Math.cos(ty - s0.yaw)) * sm(x, 0, 0.5);
    const ph = x / 0.42, c = 0.5 + 0.5 * Math.cos(ph * TAU), beat = sm(x, 0.1, 0.3);
    Wg.fold *= 1 - beat; Wg.brake *= 1 - beat; Wg.up = beat * c; Wg.down = beat * (1 - c); Wg.spread = 1;
    P.pitch = 0.25 * beat; P.open = 0;
    Lg.stand = 1 - sm(x, 0.3, 0.65); Lg.trail = 1 - Lg.stand;
    neckMix(P, 'stand', 1 - beat, 'fly', beat);
    P.nYaw = 0;
    return 1 - sm(x, 1.3, 2.5);
  },

  // ---------------------------------------------------------------- flowers and petals --
  // The buds come in with the tree, a third of the flowers open already. When the crane has called, the rest open,
  // from the side of the tree nearest it across, each in a breath. (While it is out in the building they open by
  // themselves, later and more slowly.)
  flowers(L, t, ret, Rr, calm, away) {
    const M = this.marks, p = this.w, t0 = away ? 4.2 : T_BLOOM, k = away ? 1.5 : 1, op = calm ? 0.7 : 0.45;
    for (const s of this.spots) {
      this.spotAt(s, p);
      let open = s.open0 ? 1 : 0;
      if (!s.open0 && !s.tip && s.will) { open = clamp01((t - t0 - s.at * k) / op); open = calm ? ease.out(open) : ease.outBack(open); }
      const bs = s.bs * Math.max(0, 1 - open * (s.cl ? 1.25 : 1.6)), fs = s.size * Math.max(0, open);
      if (bs > 0.002) M.facing(s.bud, p.x, p.y, p.z, bs); else M.off(s.bud);
      if (s.fl >= 0) { if (fs > 0.003) M.facing(s.fl, p.x, p.y, p.z, fs); else M.off(s.fl); }
    }
  },
  // Petals: as the flowers open a few let go, turn over in the air and settle on the floor under the tree; while you
  // keep looking, one now and then. Laid by the show's clock alone (any moment can be posed).
  petalsPose(L, t, ret, Rr, calm, away) {
    const M = this.marks, p = this.q, base = away ? 5 : T_BLOOM + 0.3, slow = calm ? 0.7 : 1;
    for (let k = 0; k < this.petals.length; k++) {
      const pe = this.petals[k], K = pe.k;
      // the first fourteen fall as the tree opens; the rest, one every few seconds, again and again
      let tr = base + K[0] * 1.8, cyc = 0;
      if (k >= 14) { const per = 9.5; tr = base + 2.5 + (k - 14) * (per / 10) + K[0] * 0.5; if (t > tr + per) { cyc = Math.floor((t - tr) / per); tr += cyc * per; } }
      const tt = (t - tr) * slow;
      if (tt <= 0) { M.off(pe.i); continue; }
      const s = this.spots[(k * 7 + 3 + cyc * 11) % this.spots.length];
      this.spotAt(s, p);
      const fall = 0.26 + 0.1 * K[1], dur = (p.y - L.y - 0.004) / fall, f = Math.min(tt, dur);
      const a = (K[2] - 0.5) * 0.25 * (1 - Math.exp(-f)) + Math.sin(f * 2.2 + K[3] * 6) * 0.05, o = 0.06 + 0.25 * K[4] * (1 - Math.exp(-f * 0.8)) + Math.cos(f * 1.9 + K[3] * 4) * 0.04;
      const x = p.x + L.tx * a + L.nx * o, z = p.z + L.tz * a + L.nz * o;
      const y = Math.max(L.y + 0.004, p.y - fall * f), lying = tt >= dur, spin = f * (2.2 + 2 * K[2]) * (calm ? 0.5 : 1) + K[3] * TAU;
      const nx = lying ? 0 : Math.sin(spin), ny = lying ? 1 : Math.cos(spin) * 0.6 + 0.4, nz = lying ? 0 : Math.cos(spin * 0.7);
      const sz = (0.05 + 0.014 * K[5]) * (k >= 14 ? Math.min(1, Math.max(0, (9.5 - (t - tr)) / 1.2)) : 1);
      M.planar(pe.i, x, y + (lying ? 0.0008 * k : 0), z, Math.cos(K[4] * TAU), 0, Math.sin(K[4] * TAU), nx, ny, nz, sz, sz);
    }
  },
});
