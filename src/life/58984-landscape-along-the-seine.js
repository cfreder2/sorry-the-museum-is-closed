// Alfred Sisley, Landscape along the Seine with the Institut de France and the Pont des Arts (c. 1875), Fullerton
// Hall Lobby. The word: tow.
//
// A breezy day in Paris, seen from the right bank: the dome of the Institut over a quay of round blue-green trees
// and heaps of yellow sand, piled white clouds, a fringe of leaves hanging in at the top, and more than a third of
// the canvas river, laid in short level strokes of green, grey-green, cream and white, one pale silvery surface. One
// thing in it is working. At the left, by the bridge, a small steamer (the museum's own words for the picture are
// boats, boatman, steam and smoke): a short dark hull, a tall dark funnel, its smoke lying back low along the quay,
// white water under its stern. Strung out behind it on a long diagonal across the river, each lower and nearer, two
// long dark barges: a crisp dark line at the water, a thin light along the top of the side, a green strip of cargo,
// a blue-grey cabin, a streak of red lead at the bow, a steersman a dab high at the stern, and on the second
// somebody in a dull rust top. A steamer and its barges, going up against the stream: a tow.
//
// So what comes out is the tow, and his river under it. Look at it and the river gathers at the foot of the wall to
// the right of the picture, and the steamer comes out of it, out of his strokes, quick and light, a tongue of the
// river running out ahead of it and its line paying out slack behind. The first barge comes out of the strokes
// after it, then the second, each sliding out on the way it had and coming to a stop, whole, the lines lying slack
// between them. The steamer's line comes up dripping, straightens, and takes the strain: the steamer is checked,
// sits down by the stern and shudders, and its beat drops to slow heavy strokes and big smoke. The barge does not
// move for a moment; then it gives, its steersman rocked back on his heels; and a moment later its own line comes up
// and takes the second barge. They gather way, swing out along the wall under the picture, and there the stream
// takes hold of them: right to left, on his long diagonal, the steamer farthest and the barges nearer, they make
// slow headway against it, the lines bar-taut, the river running white past their bows and the smoke lying back over
// the barges, for as long as it takes to see them. Then the steamer gets the better of it and draws them on, and at
// the wall's foot on the left, upstream, each goes back into his strokes, which loosen, slide onto the water and
// pale into the river. Before the last barge has gone the next steamer is coming out on the right. When you stop,
// every boat goes back into his strokes where it is, and the river after it. Nothing ever shrinks into the distance.
//
// The river is one surface, not scraps on the floor: under each boat a few broad faint washes of his grey-green, so
// the floor does not show through, and over them his strokes, level as he laid them, soft at the edge, thickest
// round the hulls and thinning out to a ragged edge, so it is never a rug. They drift back with the stream while the
// boats go up against it; in a hull's shadow they go darker, behind the steamer's screw and at a bow the water is
// running past they go white, beside a barge's bow one or two take its red. The boats are crisp dark accents, as he
// has them, and close to they are paint: a dark core a little smaller than the hull, and over it his brush, broad
// strokes laid along the hull itself, stem to stern, each a dragged dry stroke (bristles, soft edges, breaks where
// it ran dry, dry tails that run out past stem and counter and make her ends), its dark wandering from blue-black to
// slate to a warm umber; the water lapping over the waterline; a broken flick of light along the top of the side; an
// uneven green strip of cargo. The cabins are a few broad soft strokes over a small dark core, their edges lost;
// the funnel is one tapering dark stroke, the smoke leaving its top. Each of the three people is what he made them, one dark touch, a smaller one for the head and a fleck of
// light: no limbs, no face.
//
// Nothing here is ever in front of a picture: the tallest thing is the steamer's smoke, which stays under half a
// metre, and the frame begins at 1.28 m (the kit's guard is there for every other camera). Nothing is solid and there
// is nothing to push. Three draw calls: one rig (the three hulls' cores and the funnel, and the two lines), his brush
// over the hulls and cabins (one batched mesh, a dragged-brush texture), and his touches (the river and its washes,
// the touches up the funnel, the people, the strokes a boat comes and goes in, the smoke and the drops off the
// lines: one instanced shader). The tow is worked out once,
// when it is built, as three weights on two springy lines in a stream, and read back from a table, so any moment can
// be posed; each boat keeps its own place in the loop, so the next tow can come out while the last barge of this one
// is going. With "Reduce motion and flashing": the boats rock half as much, nothing flies off the lines but a few
// drops, the water does not glitter, and every sound is eased in softly.
//
// The steamer can get out (src/escape/steamer.js); while it is away the two barges come out by themselves and lie
// to, waiting, and if it gets out while they are under tow they run on a little and lie to where they are.
//
// What it does not do: nobody is hurried, tipped or made a joke of (the two steersmen and the one in rust are working
// people, a few touches each as he painted them, doing what they do in the picture), there is no tune laid over a
// working river and no whistle (Monet's station in Gallery 200 has the engine that whistles), only the lines, the
// water and a low engine beat, and it brings out none of the far bank: the dome, the trees, the bridge and the clouds
// stay in the picture, which is where the eye is sent back to find them.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, shape, canvasTexture, rng } from '../paintlife.js';
import { score } from './stagecraft.js';

const TAU = Math.PI * 2;
const sm = (x, a, b) => ease.smooth(ramp(x, a, b));

// ---------------------------------------------------------------- the way they go: (along the wall, out from it)
// Out of his strokes at the wall's foot to the right of the picture; out and round to the left; then a long diagonal
// under the picture, nearer on the right and farther on the left, as he has them; and back into his strokes at the
// wall's foot on the left.
const PTS = [[1.55, -0.08], [1.45, 0.25], [1.22, 0.62], [0.85, 0.95], [0.15, 0.95], [-0.7, 0.78], [-1.4, 0.6], [-1.85, 0.38], [-2.2, 0.12], [-2.4, -0.1]];
// how big a boat is (a little smaller near the wall, never less than four fifths), and how far it has gone back into
// his strokes there (1: all strokes, no boat; it is whole from half a metre out)
const scaleAt = o => 0.8 + 0.2 * sm(o, 0.3, 0.7);
const goneAt = o => 1 - sm(o, 0.08, 0.5);
function makePath() {
  const c = new THREE.CatmullRomCurve3(PTS.map(p => new THREE.Vector3(p[0], 0, p[1])), false, 'centripetal');
  const N = 256, len = c.getLength(), T = new Float32Array((N + 1) * 4), v = new THREE.Vector3(), d = new THREE.Vector3();
  for (let i = 0; i <= N; i++) { c.getPointAt(i / N, v); c.getTangentAt(i / N, d); T[i * 4] = v.x; T[i * 4 + 1] = v.z; T[i * 4 + 2] = d.x; T[i * 4 + 3] = d.z; }
  return {
    len,
    // s metres along it: into o = { u, o, du, dv } (beyond either end it runs straight on, into the wall)
    at(s, o) {
      if (s <= 0) { o.du = T[2]; o.dv = T[3]; o.u = T[0] + T[2] * s; o.o = T[1] + T[3] * s; return o; }
      if (s >= len) { const j = N * 4; o.du = T[j + 2]; o.dv = T[j + 3]; o.u = T[j] + T[j + 2] * (s - len); o.o = T[j + 1] + T[j + 3] * (s - len); return o; }
      const q = s / len * N, i = Math.min(N - 1, Math.floor(q)), f = q - i, j = i * 4;
      o.u = T[j] + (T[j + 4] - T[j]) * f; o.o = T[j + 1] + (T[j + 5] - T[j + 1]) * f; o.du = T[j + 2] + (T[j + 6] - T[j + 2]) * f; o.dv = T[j + 3] + (T[j + 7] - T[j + 3]) * f;
      return o;
    },
  };
}

// ---------------------------------------------------------------- the boats (z forward, y up from the waterline)
// (rise: how far her bottom comes up to the stem and to the stern; wide: how far the river reaches either side of
// her; head, tail: ahead of her bow and astern; n: how many strokes of it are hers)
const TUG = { len: 0.50, beam: 0.16, free: 0.07, bow: 0.04, stern: 0.01, pb: 1.7, ps: 3.2, rise: [0.075, 0.05], wide: 0.34, head: 0.26, tail: 0.6, n: 92, deck: 0.045 };
const BARGE = { len: 0.82, beam: 0.17, free: 0.058, bow: 0.02, stern: 0.012, pb: 2.7, ps: 3.0, rise: [0.045, 0.03], wide: 0.36, head: 0.24, tail: 0.5, n: 118, deck: 0.05 };
const FUNNEL = [0, 0.252, -0.041], HOOK = [0, 0.116, -0.16], BITT = [0, 0.078, 0.385], AFT = [0, 0.075, -0.39];
const halfBeam = (S, z) => { const e = z / (S.len / 2), ae = Math.min(1, Math.abs(e)); return S.beam / 2 * Math.pow(Math.max(0, 1 - Math.pow(ae, e > 0 ? S.pb : S.ps)), 0.6); };
const deckAt = (S, z) => { const e = z / (S.len / 2); return S.free + (e > 0 ? S.bow : S.stern) * Math.pow(Math.min(1, Math.abs(e)), 2.2); };
const keelAt = (S, z) => { const e = z / (S.len / 2); return -0.04 + S.rise[e > 0 ? 0 : 1] * Math.pow(Math.min(1, Math.abs(e)), 3); };
// A smooth hull: rounded sections lofted from stern to bow (his strokes are laid along it, below).
function hullGeo(S, paint, nu = 28, nv = 10, k = 1) {
  const pos = [], col = [], idx = [], c = new THREE.Color();
  for (let i = 0; i <= nu; i++) {
    const e = i / nu * 2 - 1, z = e * S.len / 2, hb = halfBeam(S, z) + 0.0006, top = deckAt(S, z), yb = keelAt(S, z);
    for (let j = 0; j <= nv; j++) {
      const a = j / nv * Math.PI, cs = Math.cos(a), sn = Math.sin(a), y = yb + (top - yb) * Math.pow(sn, 0.22);
      pos.push(hb * k * Math.sign(cs) * Math.pow(Math.abs(cs), 0.35), y * (k > 0.99 ? 1 : 0.94), z * k); paint(z / (S.len / 2), y / top, Math.abs(cs), c); col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
  g.computeVertexNormals();
  return g.toNonIndexed();
}
function hullPaint(col) {
  const lo = col('#26343a'), mid = col('#35454b'), hi = col('#4b5c61'), dk = col('#3f5157');
  return (e, y, side, c) => { c.copy(lo).lerp(mid, sm(y, 0.1, 0.8)).lerp(hi, 0.4 * sm(y, 0.75, 1) * (1 - side)); if (y > 0.9 && side < 0.75) c.lerp(dk, 0.6); };
}
// A point on her side at height f (a fraction of her freeboard, 0 at the water), or (side 0) across her deck at f
// (-1 to 1 of its width: past 1 it reaches over her rail); lifted a little off the hull so the stroke lies on it.
// Past her stem or her counter it runs on along her middle line, so a stroke can end beyond her in a dry tail.
function sidePt(S, sd, z, f, lift, out) {
  const top = deckAt(S, z);
  if (sd === 0) { const hb = halfBeam(S, z), x = f * S.deck * Math.min(1, hb / (S.beam / 2) * 1.6), over = Math.max(0, Math.abs(x) - hb * 0.9); return out.set(x, top + lift - over * 0.9, z); }
  const yb = keelAt(S, z), y = f * top, sn = Math.pow(clamp01((y - yb) / (top - yb)), 1 / 0.22), cs = Math.sqrt(Math.max(0, 1 - sn * sn));
  return out.set(sd * (halfBeam(S, z) * Math.pow(cs, 0.35) + lift), y, z);
}
// His darks are never one flat blue: blue-black going to slate and to a warm umber along a stroke.
const SLATE = '#475457', UMBER = '#40322a';
// One stroke of his, laid along the hull itself: a few lanes of a dry brush side by side. Each lane is its own
// length, starts and stops raggedly (dry at both ends, thinning), its edges uneven, with breaks where the brush
// lifted, and its tone wanders along it. (sd: the side, or 0 for the deck. mix: how far its tone wanders towards
// slate and umber. gap: how often the brush lifts. over: how far it may run past the end it starts from.)
function hullStroke(S, R, col, sd, z0, z1, f0, f1, hex, { lanes = 3, rag = 0.04, lift = 0.0025, step = 0.012, gap = 0.05, jit = 0.4, mix = 0.35, over = 0 } = {}) {
  const pos = [], nor = [], cl = [], base = col(hex), slate = col(SLATE), umber = col(UMBER), N = new THREE.Vector3(sd * 0.95, sd ? 0.3 : 1, 0).normalize();
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), D = new THREE.Vector3(), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), cA = new THREE.Color(), cB = new THREE.Color();
  const tri = (p, q, r, a, b, c) => {
    e1.subVectors(q, p); e2.subVectors(r, p); const flip = e1.cross(e2).dot(N) < 0;
    for (const [v, k] of flip ? [[p, a], [r, c], [q, b]] : [[p, a], [q, b], [r, c]]) { pos.push(v.x, v.y, v.z); nor.push(N.x, N.y, N.z); cl.push(k.r, k.g, k.b); }
  };
  for (let li = 0; li < lanes; li++) {
    const a0 = f0 + (f1 - f0) * li / lanes, a1 = Math.min(f1, f0 + (f1 - f0) * (li + 1.3) / lanes), m = (a0 + a1) / 2, h = (a1 - a0) / 2;
    const za = z0 - over * R() + rag * R(), zb = z1 + over * R() - rag * R(), n = Math.max(2, Math.ceil((zb - za) / step)), ph = [R() * TAU, R() * TAU, R() * TAU, R() * TAU, R() * TAU, R() * TAU, R() * TAU], kl = 0.85 + 0.3 * R(), ll = li * 0.0004;
    // (the tone along it, and the two edges, worked out at every step: the edges wander independently)
    const tone = (e, out) => { const z = za + (zb - za) * e, s1 = 0.5 + 0.5 * Math.sin(z * 23 + ph[0]) * Math.sin(z * 9 + ph[1]), s2 = 0.5 + 0.5 * Math.sin(z * 13 + ph[2]); return out.copy(base).lerp(slate, mix * s1).lerp(umber, Math.min(1, mix * 1.4) * s2 * s2).multiplyScalar(kl * (0.9 + 0.2 * (0.5 + 0.5 * Math.sin(z * 41 + ph[3])))); };
    const edge = (e, p) => { const z = za + (zb - za) * e; return (0.35 + 0.65 * Math.min(1, Math.min(e, 1 - e) * 4)) * (1 - jit * 0.6 + jit * (0.5 + 0.5 * Math.sin(z * 37 + p) * Math.sin(z * 11 + 2 * p)) + 0.1 * jit * R()); };
    let lo0 = edge(0, ph[4]), hi0 = edge(0, ph[5]), off = 0; tone(0, cA);
    for (let i = 0; i < n; i++) {
      const e0 = i / n, e1_ = (i + 1) / n, lo1 = edge(e1_, ph[4]), hi1 = edge(e1_, ph[5]); tone(e1_, cB);
      // (the brush lifts now and then, oftener towards a dry end)
      if (off > 0) off--; else if (R() < gap * (1 + 3 * Math.max(0, 1 - Math.min(e0, 1 - e0) * 6))) off = 1 + Math.floor(R() * 3);
      if (!off) {
        const zA = za + (zb - za) * e0, zB = za + (zb - za) * e1_;
        sidePt(S, sd, zA, m - h * lo0, lift + ll, A); sidePt(S, sd, zA, m + h * hi0, lift + ll, B); sidePt(S, sd, zB, m - h * lo1, lift + ll, C); sidePt(S, sd, zB, m + h * hi1, lift + ll, D);
        tri(A, B, C, cA, cA, cB); tri(B, D, C, cA, cB, cB);
      }
      lo0 = lo1; hi0 = hi1; cA.copy(cB);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3));
  return g;
}
// What is painted on each, as he has it: a dark line at the water, the side in long strokes of blue-black, slate
// and his blue-grey running out past stem and counter in dry tails, a broken flick of light along the top of the
// side, dark strokes reaching over her rail, and on a barge an uneven green strip of cargo and the red lead at her
// bow. [side, z0, z1, f0, f1, colour, options]. The same list is the strokes she comes and goes in.
function paintList(S, kind, seed) {
  const R = rng(seed), L = S.len / 2, out = [];
  out.push([1, -L - 0.01, L + 0.01, 0.0, 0.3, '#0e171b', { lanes: 2, over: 0.05, mix: 0.3, gap: 0.06, jit: 0.5 }]);
  out.push([1, -L + 0.01, L - 0.03, 0.24, 0.66, kind === 'tug' ? '#1d282d' : '#1f2b31', { lanes: 4, over: 0.06, mix: 0.55, gap: 0.045, jit: 0.6 }]);
  out.push([1, -L * 0.75, L + 0.0, 0.5, 0.84, kind === 'tug' ? '#29393f' : '#2d3e46', { lanes: 3, over: 0.03, mix: 0.5, gap: 0.05, jit: 0.6 }]);
  // (the light along the top of the side: short flicks, each its own length and height, with gaps between)
  for (let z = -L * 0.9 + 0.03 * R(); z < L * 0.85;) {
    const len = 0.05 + 0.08 * R(), f = 0.78 + 0.07 * R();
    out.push([1, z, Math.min(L * 0.9, z + len), f, f + 0.08 + 0.05 * R(), ['#9aa9a8', '#b0bbb5', '#8d9d9f', '#c2c7bb'][Math.floor(R() * 4)], { lanes: 2, rag: 0.012, mix: 0, gap: 0.12, jit: 0.7 }]);
    z += len + 0.025 + 0.07 * R();
  }
  // (dark strokes over the rail, so her top edge is broken)
  for (const sg of [1, -1]) out.push([0, -L * 0.85, L * 0.9, sg > 0 ? 1.2 : -1.75, sg > 0 ? 1.75 : -1.2, '#1d2b31', { lanes: 2, mix: 0.4, gap: 0.2, jit: 0.6 }]);
  if (kind === 'tug') out.push([0, -L * 0.88, -0.1, -0.8, 0.8, '#34484f', { lanes: 3, mix: 0.4, gap: 0.12 }]);
  else {
    out.push([1, 0.19, L + 0.005, 0.0, 0.2, '#7a3c20', { lanes: 2, rag: 0.025, lift: 0.0045, mix: 0.2, over: 0.015 }]);
    out.push([0, -0.04, 0.37, -0.9, 0.9, '#4c7c45', { lanes: 4, mix: 0, gap: 0.1, jit: 0.55 }]);
    out.push([0, 0.0, 0.33, -0.6, 0.6, '#5d8a4f', { lanes: 2, mix: 0, gap: 0.25, jit: 0.7, lift: 0.0035 }]);
    out.push([0, -0.37, -0.25, -0.8, 0.8, '#41703b', { lanes: 2, mix: 0, gap: 0.12 }]);
  }
  return out;
}
const PAINT = { tug: paintList(TUG, 'tug', 5898), barge: paintList(BARGE, 'barge', 5899) };
function paintGeo(S, list, col, seed) {
  const R = rng(seed), out = [];
  for (const [sd, z0, z1, f0, f1, hex, o] of list) for (const s of sd ? [1, -1] : [0]) out.push(hullStroke(S, R, col, s, z0, z1, f0, f1, hex, o || {}));
  return out;
}
// A cabin as he would put it in: not a clean box but a few blocks of paint, the higher one set a little off the
// lower, so its outline is broken (its light and its lost shadow edge are touches, drawn with the show)
function cabinGeo(col, x, y, z, w, h, d, c1, c2) {
  return [shape.move(shape.box(w, h * 0.8, d, col(c1)), x, y - h * 0.1, z, 0, 0.02, 0), shape.move(shape.box(w * 0.92, h * 0.5, d * 0.78, col(c2)), x + 0.002, y + h * 0.22, z + d * 0.06, 0, -0.03, 0)];
}
// The steamer: her hull, a low wheelhouse forward, the funnel raked aft and tapering to its top (one dark stroke: no
// cap, nothing at its rim), the post her line is made fast to. The show lays his brush over this (brushGeo); the
// steamer that gets out (src/escape/steamer.js) carries its strokes in the body itself (hard: true), as one mesh.
export function tugCore(col, { hard = true } = {}) {
  const f = TUG.free;
  const fun = shape.move(shape.cyl(0.018, 0.0105, 0.17, 10, col('#121a1d')), 0, f + 0.095, -0.03, -0.12, 0, 0);
  const post = shape.move(shape.cyl(0.007, 0.006, 0.055, 8, col('#1a241c')), 0, f + 0.022, HOOK[2], 0, 0, 0);
  if (!hard) return shape.merge([hullGeo(TUG, hullPaint(col), 28, 10, 0.93), shape.move(shape.box(0.058, 0.036, 0.088, col('#1a272d')), 0, f + 0.018, 0.085, 0, 0, 0), fun, post]);
  return shape.merge([hullGeo(TUG, hullPaint(col)), ...paintGeo(TUG, PAINT.tug, col, 58984), ...cabinGeo(col, 0, f + 0.02, 0.085, 0.07, 0.044, 0.1, '#1f3038', '#2a3e47'), fun, post]);
}
// ---------------------------------------------------------------- his brush on the hulls
// One dragged stroke of a loaded brush, four times over (a row each): bristles running its length, each its own
// weight and length, broken where the brush ran dry, the edges soft and the ends dry tails. Drawn once.
let BRUSH = null;
function brushTexture() {
  if (BRUSH) return BRUSH;
  const R = rng(5898);
  BRUSH = canvasTexture(512, 512, g => {
    g.clearRect(0, 0, 512, 512); g.lineCap = 'round';
    for (let row = 0; row < 4; row++) {
      const Y = row * 128;
      g.save(); g.beginPath(); g.rect(0, Y, 512, 128); g.clip(); g.filter = 'blur(0.6px)';
      // (the body of the stroke: a soft wash the bristles lie in, thinning towards both edges and both ends)
      for (let i = 0; i < 6; i++) { const y = Y + 40 + 48 * R(), x0 = 30 + 60 * R(), x1 = 482 - 60 * R(); g.strokeStyle = `rgba(200,200,200,${0.18 + 0.12 * R()})`; g.lineWidth = 26 + 20 * R(); g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y + (R() - 0.5) * 8); g.stroke(); }
      for (let k = 0; k < 70; k++) {
        const e = R() * 2 - 1, y = Y + 64 + e * 52, w = 1.2 + 3.6 * R() * (1 - 0.6 * Math.abs(e)), lum = Math.floor(110 + 145 * R()), al = (0.45 + 0.55 * R()) * (1 - 0.5 * e * e);
        let x = 4 + 70 * R() * (0.4 + Math.abs(e)); const end = 508 - 80 * R() * (0.4 + Math.abs(e));
        g.strokeStyle = `rgba(${lum},${lum},${lum},${al})`; g.lineWidth = w;
        // (it runs in pieces: now and then the brush skips)
        while (x < end) { const len = 40 + 140 * R(), x2 = Math.min(end, x + len); g.beginPath(); g.moveTo(x, y + (R() - 0.5) * 1.5); g.lineTo(x2, y + (R() - 0.5) * 2); g.stroke(); x = x2 + (R() < 0.35 ? 6 + 30 * R() : 0); }
      }
      g.restore();
    }
  });
  return BRUSH;
}
// One stroke of the brush laid along the hull: a broad strip lying on her side (or her deck), carrying the brush
// texture, so its edges are soft and bristled, it breaks where the brush ran dry, and its ends are dry tails. Its
// tone wanders along it, blue-black to slate to a warm umber. (sd: the side, or 0 for the deck. over: how far it may
// run past its ends; past stem and counter it runs on along her middle line.)
function brushStrip(S, R, col, sd, z0, z1, f0, f1, hex, { lift = 0.003, step = 0.03, mix = 0.35, over = 0, rag = 0.03, a = 1 } = {}) {
  const pos = [], nor = [], cl = [], uv = [], base = col(hex), slate = col(SLATE), umber = col(UMBER), c = new THREE.Color(), P = new THREE.Vector3();
  const za = z0 - over * R() + rag * R(), zb = z1 + over * R() - rag * R(), n = Math.max(2, Math.ceil((zb - za) / step)), row = Math.floor(R() * 4), flip = R() < 0.5, ph = [R() * TAU, R() * TAU, R() * TAU], kl = (0.88 + 0.24 * R()) * a;
  const N = new THREE.Vector3(sd * 0.95, sd ? 0.3 : 1, 0).normalize(), m = (f0 + f1) / 2, h = (f1 - f0) / 2 * 1.35;      // (a little wider than the paint: its edges are soft)
  const vert = (e, k) => {
    const z = za + (zb - za) * e, s1 = 0.5 + 0.5 * Math.sin(z * 23 + ph[0]) * Math.sin(z * 9 + ph[1]), s2 = 0.5 + 0.5 * Math.sin(z * 13 + ph[2]);
    sidePt(S, sd, z, m + h * (k - 1), lift, P); c.copy(base).lerp(slate, mix * s1).lerp(umber, Math.min(1, mix * 1.4) * s2 * s2).multiplyScalar(kl);
    pos.push(P.x, P.y, P.z); nor.push(N.x, N.y, N.z); cl.push(c.r, c.g, c.b); uv.push(flip ? 1 - e : e, (row + 0.04 + 0.92 * k / 2) / 4);
  };
  for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) {
    const e0 = i / n, e1 = (i + 1) / n;
    // (two triangles per cell, wound to face out of her)
    const quad = sd <= 0 ? [[e0, k], [e1, k], [e0, k + 1], [e1, k], [e1, k + 1], [e0, k + 1]] : [[e0, k], [e0, k + 1], [e1, k], [e1, k], [e0, k + 1], [e1, k + 1]];
    for (const [e, kk] of quad) vert(e, kk);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
// A flat stroke of the brush on a plane: centre c, along a (half-length), across b (half-width), facing out n.
function brushPlane(R, col, cx, cy, cz, ax, ay, az, bx, by, bz, hex, { a = 1 } = {}) {
  const pos = [], nor = [], cl = [], uv = [], c = col(hex).multiplyScalar((0.9 + 0.2 * R()) * a), row = Math.floor(R() * 4), A = new THREE.Vector3(ax, ay, az), B = new THREE.Vector3(bx, by, bz), N = new THREE.Vector3().crossVectors(A, B).normalize();
  const pt = (u, v) => { pos.push(cx + ax * u + bx * v, cy + ay * u + by * v, cz + az * u + bz * v); nor.push(N.x, N.y, N.z); cl.push(c.r, c.g, c.b); uv.push((u + 1) / 2, (row + 0.04 + 0.92 * (v + 1) / 2) / 4); };
  for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) pt(u, v);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cl, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
// A cabin in a few broad soft strokes over a small dark core: one along each side, one or two over the roof, one
// across each end, each overrunning the core so its edges are lost.
function cabinStrokes(R, col, x, y, z, w, h, d, side, roof, shade) {
  const out = [], hw = w / 2 + 0.003, hd = d / 2;
  for (const sd of [1, -1]) {
    out.push(brushPlane(R, col, x + sd * hw, y, z, 0, 0, sd * hd * 1.15, 0, h * 0.62, 0, side));
    out.push(brushPlane(R, col, x + sd * (hw + 0.001), y + h * 0.18, z + 0.01, 0, 0, sd * hd * 0.8, 0, h * 0.3, 0, roof, { a: 0.85 }));
  }
  out.push(brushPlane(R, col, x, y + h / 2 + 0.002, z, 0, 0, hd * 1.1, w * 0.62, 0, 0, roof));
  for (const e of [1, -1]) out.push(brushPlane(R, col, x, y, z + e * (hd + 0.003), -e * w * 0.62, 0, 0, 0, h * 0.62, 0, e > 0 ? side : shade));
  return out;
}
// What is painted on each, as he has it, now with his brush: a dark line at the water, the side in two broad strokes
// of blue-black and slate running out past stem and counter, a broken flick of light along the top of the side, dark
// strokes over the rail, and on a barge an uneven green strip of cargo and the red lead at her bow.
function brushList(S, kind, seed) {
  const R = rng(seed), L = S.len / 2, out = [];
  out.push([1, -L - 0.01, L + 0.01, 0.0, 0.32, '#0e171b', { over: 0.04, mix: 0.3 }]);
  out.push([1, -L + 0.01, L - 0.02, 0.22, 0.62, kind === 'tug' ? '#1d282d' : '#1f2b31', { over: 0.06, mix: 0.55 }]);
  out.push([1, -L * 0.8, L * 0.95, 0.46, 0.86, kind === 'tug' ? '#29393f' : '#2d3e46', { over: 0.04, mix: 0.5 }]);
  out.push([1, -L * 0.3, L * 0.6, 0.3, 0.55, kind === 'tug' ? '#24323a' : '#27363e', { over: 0.02, mix: 0.6, a: 0.9 }]);
  for (let z = -L * 0.9 + 0.03 * R(); z < L * 0.85;) {
    const len = 0.06 + 0.09 * R(), f = 0.8 + 0.06 * R();
    out.push([1, z, Math.min(L * 0.92, z + len), f, f + 0.1 + 0.04 * R(), ['#9aa9a8', '#b0bbb5', '#8d9d9f', '#c2c7bb'][Math.floor(R() * 4)], { mix: 0, rag: 0.01, step: 0.02 }]);
    z += len + 0.02 + 0.07 * R();
  }
  for (const sg of [1, -1]) out.push([0, -L * 0.85, L * 0.9, sg > 0 ? 1.15 : -1.85, sg > 0 ? 1.85 : -1.15, '#1d2b31', { mix: 0.4 }]);
  if (kind === 'tug') out.push([0, -L * 0.88, -0.1, -0.9, 0.9, '#34484f', { mix: 0.4 }]);
  else {
    out.push([1, 0.19, L + 0.005, 0.0, 0.22, '#7a3c20', { rag: 0.025, lift: 0.0045, mix: 0.2, over: 0.015 }]);
    out.push([0, -0.04, 0.37, -0.95, 0.95, '#4c7c45', { mix: 0 }]);
    out.push([0, 0.0, 0.33, -0.55, 0.55, '#5d8a4f', { mix: 0, lift: 0.004, a: 0.95 }]);
    out.push([0, -0.37, -0.25, -0.85, 0.85, '#41703b', { mix: 0 }]);
  }
  return out;
}
// (shape.merge keeps no uv: the brush needs its own)
function mergeUV(list) {
  const out = new THREE.BufferGeometry();
  for (const [name, k] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2]]) {
    let n = 0; for (const g of list) n += g.attributes[name].array.length;
    const a = new Float32Array(n); let o = 0; for (const g of list) { a.set(g.attributes[name].array, o); o += g.attributes[name].array.length; }
    out.setAttribute(name, new THREE.BufferAttribute(a, k));
  }
  return out;
}
function brushGeo(S, kind, col, seed) {
  const R = rng(seed), out = [];
  for (const [sd, z0, z1, f0, f1, hex, o] of brushList(S, kind, seed + 1)) for (const s of sd ? [1, -1] : [0]) out.push(brushStrip(S, R, col, s, z0, z1, f0, f1, hex, o || {}));
  if (kind === 'tug') out.push(...cabinStrokes(R, col, 0, TUG.free + 0.02, 0.085, 0.064, 0.04, 0.094, '#24363f', '#9fadab', '#141e22'));
  else out.push(...cabinStrokes(R, col, 0, BARGE.free + 0.016, -0.13, 0.078, 0.034, 0.142, '#3a525c', '#9fb2b6', '#1a272d'));
  return mergeUV(out);
}
// The brush's material: lit as the rest of the rig is, its colour and its coverage from the brush (so it is soft)
function brushMaterial(glow) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: brushTexture(), transparent: true, depthWrite: false, roughness: 0.7, metalness: 0, emissive: 0xffffff, emissiveIntensity: glow, alphaTest: 0.02, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= diffuseColor.rgb;'); };
  m.customProgramCacheKey = () => 'sisley-seine-brush';
  return m;
}
export const TUG_SHAPE = { TUG, FUNNEL, HOOK, halfBeam, deckAt };

// ---------------------------------------------------------------- the tow itself, worked out once
// Three weights on a line each: the steamer (light, with an engine), and two barges (heavy, and the water holds
// them). A line only pulls. Each barge comes out of his strokes on the way it had (a push that dies away) and the
// water brings it to a stop, whole; the steamer, running on, takes up the slack. Out under the picture the stream
// sets against them for a while. Positions are metres along the way; the table is read back by show time.
const D1 = 1.05, D2 = 1.15;                   // steamer to first barge, barge to barge, when their lines are straight
const HZ = 120, NCH = 10;
const CH = { xT: 0, x1: 1, x2: 2, T1: 3, vT: 4, v1: 5, T2: 6, v2: 7, wph: 8, cur: 9 };
function simulate(path, withTug) {
  const MT = 1, MB = 1.6, CT = 2.0, CB = 1.7, KL = 80, CL = 5.5, F_FREE = 1.6, F_TOW = 2.6, HOLD = 9, HOLD2 = 5, MAX = 26, CUR = 0.36, S_HOLD = 3.0;
  const W1 = [0.12, 1.9, 1.5], W2 = [1.4, 1.0, 1.1];          // each barge's way: from when, for how long, how hard
  const way = (W, t) => W[2] * sm(t, W[0], W[0] + 0.3) * (1 - sm(t, W[0] + W[1], W[0] + W[1] + 0.7));
  const n = MAX * HZ + 1, A = new Float32Array(n * NCH), dt = 1 / HZ, q = { u: 0, o: 0, du: 0, dv: 0 };
  let xT = 0.1, x1 = 0.05, x2 = 0, vT = withTug ? 0.7 : 0, v1 = 0, v2 = 0, tS = -1, tS2 = -1, tH = -1, wph = 0, phase = 0.55, end = MAX, out = false;
  const beats = [];
  for (let k = 0; k < n; k++) {
    const t = k * dt;
    if (withTug && tH < 0 && xT >= S_HOLD) tH = t;
    const cur = tH >= 0 ? CUR * sm(t, tH, tH + 1.2) * (1 - sm(t, tH + 4, tH + 5.5)) : 0;
    let F = 0, T1 = 0, T2 = 0;
    if (withTug) {
      F = F_FREE; if (tS >= 0) F += (F_TOW - F_FREE) * sm(t, tS + 0.4, tS + 1.3);
      const st = xT - x1 - D1; if (st > 0) { T1 = Math.max(0, KL * st + CL * (vT - v1)); if (tS < 0) tS = t; }
    }
    { const st = x1 - x2 - D2; if (st > 0) { T2 = Math.max(0, KL * st + CL * (v1 - v2)); if (tS2 < 0 && t > 0.5) tS2 = t; } }
    const j = k * NCH; A[j] = xT; A[j + 1] = x1; A[j + 2] = x2; A[j + 3] = T1; A[j + 4] = vT; A[j + 5] = v1; A[j + 6] = T2; A[j + 7] = v2; A[j + 8] = wph; A[j + 9] = cur;
    // the engine's beat: slow and heavy while it strains, quicker and lighter running free
    if (withTug) {
      path.at(xT, q);
      if (goneAt(q.o) < 0.5) {
        const sc = scaleAt(q.o);
        phase += (1.2 + 2.6 * clamp01(vT / 0.6)) * dt;
        if (phase >= 1) { phase -= 1; const w = clamp01(T1 / 1.5); path.at(xT + FUNNEL[2] * sc, q); beats.push({ t, w, u: q.u, o: q.o, h: FUNNEL[1] * sc, sc }); }
      }
    }
    // (a barge lying still is held by the water for a moment before it gives: the line is bar-taut and nothing moves)
    const cb1 = CB * (1 + (withTug && tS >= 0 ? HOLD * (1 - sm(t, tS + 0.25, tS + 0.65)) : 0)), cb2 = CB * (1 + (tS2 >= 0 ? HOLD2 * (1 - sm(t, tS2 + 0.15, tS2 + 0.45)) : 0));
    vT += (F - CT * (vT + cur) - T1) / MT * dt; v1 += (way(W1, t) + T1 - T2 - cb1 * v1 - CB * cur) / MB * dt; v2 += (way(W2, t) + T2 - cb2 * v2 - CB * cur) / MB * dt;
    xT += vT * dt; x1 += v1 * dt; x2 += v2 * dt; wph += (0.05 + cur) * dt;
    if (withTug && !out && x2 > path.len + 0.3) { out = true; end = Math.min(MAX, t + 0.3); }
    if (!withTug && t > 9) end = t;
    if (t >= end) break;
  }
  const last = Math.round(end * HZ) - 1;
  const at = (c, t) => { const f = Math.max(0, Math.min(end, t)) * HZ, i = Math.min(Math.floor(f), last), j = i * NCH + c; return A[j] + (A[j + NCH] - A[j]) * Math.min(1, f - i); };
  // when each boat is out of the wall's foot; and the loop: long enough that a boat's next tow does not begin before
  // its last is gone
  const win = [CH.xT, CH.x1, CH.x2].map(ch => { let a = -1, b = -1; for (let t = 0; t <= end; t += 0.05) if (goneAt(path.at(at(ch, t), q).o) < 0.99) { if (a < 0) a = t; b = t; } return [a, b + 0.05]; });
  const period = withTug ? Math.max(...win.map(w => w[1] - w[0])) + 0.2 : end;
  return { at, end, period, loop: withTug, tS, tS2, tH, win, beats };
}

// ---------------------------------------------------------------- his colours, off the canvas
// (the river: pale and silvery, grey-greens and creams with a few deeper greens; one muted blue-grey, no teal)
const WATER = [['#7b8c76', 3.4], ['#8d9886', 3.8], ['#9ea692', 3.6], ['#b2b7a1', 3.2], ['#c0c3b0', 2.6], ['#d2d4c6', 1.6], ['#e2e3d8', 0.7], ['#6f8370', 2.0], ['#587459', 1.0], ['#8c936b', 1.4], ['#a3a57f', 1.0], ['#8a9a9c', 0.8]];
// (his river under the strokes: a few broad faint washes round each boat, so the floor does not show between them)
const WASH = ['#a7b0a0', '#9aa695', '#b4bbab', '#8f9c8c'];
const N_WATER = TUG.n + BARGE.n * 2, N_WASH = 6, N_SEG = 9, N_DROP = 12, N_PUFF = 4;
const WIND = 0.27, MAN = 1.4;
const farFirst = (p, r) => r.d - p.d;

lifeFor(58984, {
  title: /^Landscape along the Seine/,
  word: 'tow',
  // (a small picture hung with its foot at 1.35 m: the camera stands low, so the tow goes by side on, as he saw it
  // from the bank, and the whole work is there over it)
  stage: { out: 1.6, half: 2.0, cam: { dist: 2.45, height: 0.64, side: 0.22, fov: 62, lookU: -0.12, lookOut: 0.6, lookH: 0.8, floorOut: 1.3 } },
  wake: 2, ret: 2.2,

  build(L) {
    const P = L.pal, col = (h, a = 0.18) => P.near(h, a);
    this.T3 = new THREE.Vector3(L.tx, 0, L.tz); this.N3 = new THREE.Vector3(L.nx, 0, L.nz); this.UP = new THREE.Vector3(0, 1, 0);
    this.path = makePath();
    this.simA = simulate(this.path, true); this.simB = simulate(this.path, false);
    this.q = { u: 0, o: 0, du: 0, dv: 0 }; this.q2 = { u: 0, o: 0, du: 0, dv: 0 };
    this.v = new THREE.Vector3(); this.a = new THREE.Vector3(); this.b = new THREE.Vector3(); this.x3 = new THREE.Vector3(); this.y3 = new THREE.Vector3(); this.z3 = new THREE.Vector3(); this.n3 = new THREE.Vector3();
    this.e = new THREE.Euler(0, 0, 0, 'YXZ'); this.qt = new THREE.Quaternion(); this.s3 = new THREE.Vector3(); this.m4 = new THREE.Matrix4();
    this.kc = new THREE.Color(); this.cb = [0, 0, 0]; this.cq = [0, 0, 0]; this.cyc = [0, 0];
    this.calm = false; this.gr = 0; this.alone = false; this.noTug = false; this.tq = -1; this.told = false;
    this.buildRig(L, col); this.buildCards(L, col);
    this.bands = [this.makeScore(L, false), this.makeScore(L, true)]; this.band = this.bands[0];
    this.lap = L.voice().loop({ lp: 1100, hp: 260 });
    this.hideAll();
  },

  // ---------------------------------------------------------------- the rig: three hulls and two lines
  buildRig(L, col) {
    const rig = this.rig = L.rig(3 + N_SEG * 2, 40000, L.paint({ rough: 0.62, glow: 0.5 }));
    this.gTug = rig.geo(tugCore(col, { hard: false }));
    // a barge: a long low hull with his strokes on it, a low cabin aft of the middle, a rudder in red lead
    {
      const rud = shape.move(shape.ball(1, col('#3a2114'), 1), 0, 0.016, -0.398, 0, 0, 0, 0.005, 0.028, 0.022);
      this.gBarge = rig.geo(shape.merge([hullGeo(BARGE, hullPaint(col), 28, 10, 0.95), shape.move(shape.box(0.07, 0.028, 0.13, col('#1a272d')), 0, BARGE.free + 0.014, -0.13, 0, 0, 0), rud]));
    }
    this.gLine = rig.geo(shape.move(shape.cyl(1, 1, 1, 6, col('#2a2a1e')), 0, 0.5, 0));
    // his brush over the hulls and cabins: soft-edged strokes laid along them (one more draw)
    const br = this.brush = L.rig(3, 30000, brushMaterial(0.5)); br.mesh.renderOrder = 5;
    const gBT = br.geo(brushGeo(TUG, 'tug', col, 6001)), gBB = br.geo(brushGeo(BARGE, 'barge', col, 6002));
    this.iBr = [br.add(gBT), br.add(gBB), br.add(gBB)];
    this.iTug = rig.add(this.gTug); this.iB = [rig.add(this.gBarge), rig.add(this.gBarge)];
    this.iSeg = [Array.from({ length: N_SEG }, () => rig.add(this.gLine)), Array.from({ length: N_SEG }, () => rig.add(this.gLine))];
    this.parts = [this.iTug, ...this.iB, ...this.iSeg[0], ...this.iSeg[1]];
    this.pts = Array.from({ length: N_SEG + 1 }, () => new THREE.Vector3());
    const boat = (S, i) => ({ S, i, M: new THREE.Matrix4(), on: false, g: 1, s: 0, s0: 0, x: 0, u: 0, o: 0, du: 0, dv: 1, half: S.len / 2, hs: 0, hd: 0, tl: 0, d: 0, rot: 0, bow: 1, fore: 1, near: 1, fa: Math.PI / 2, fl: 1, sp: 0, W: null, dabs: null, body: null });
    this.B = [boat(TUG, this.iTug), boat(BARGE, this.iB[0]), boat(BARGE, this.iB[1])]; this.B.forEach((B, j) => { B.i2 = this.iBr[j]; });
    this.ghost = boat(BARGE, null);      // (the first barge of the tow before, gone into the wall's foot: the second's line still leads to it)
    this.order = this.B.slice();
  },

  // ---------------------------------------------------------------- his touches
  buildCards(L, col) {
    const R = () => L.rand();
    const atlas = canvasTexture(512, 512, g => {
      g.clearRect(0, 0, 512, 512);
      const blob = (x, y, rx, ry, a, lum = 255) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(${lum},${lum},${lum},${a})`); gr.addColorStop(0.55, `rgba(${lum},${lum},${lum},${a * 0.55})`); gr.addColorStop(1, `rgba(${lum},${lum},${lum},0)`); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); };
      const cell = (x, y, f) => { g.save(); g.beginPath(); g.rect(x, y, 256, 256); g.clip(); f(x, y); g.restore(); };
      // (fades a cell's alpha out towards its edge, unevenly, so that no mark ends in a hard line)
      const vignette = (X, Y, rx, ry) => { g.save(); g.globalCompositeOperation = 'destination-in'; g.translate(X + 128, Y + 128); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.62, 'rgba(0,0,0,1)'); gr.addColorStop(0.86, 'rgba(0,0,0,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(-256, -256, 512, 512); g.restore(); };
      // 0: smoke, and his washes: soft, uneven, torn at the edge
      cell(0, 0, () => { blob(128, 128, 92, 92, 0.55); for (let i = 0; i < 14; i++) blob(128 + (R() - 0.5) * 150, 128 + (R() - 0.5) * 110, 26 + R() * 40, 20 + R() * 28, 0.3); });
      // 1: one stroke of his: a short loaded dash, a little bowed, split by the bristles, soft along its edges and
      // dragged out dry at both ends (red: the ridge the brush leaves along its upper edge, lighter)
      cell(256, 0, X => {
        g.lineCap = 'round'; g.filter = 'blur(1.5px)';
        for (let i = 0; i < 40; i++) {
          const yy = 128 + (R() - 0.5) * 150, e = Math.abs(yy - 128) / 80; if (e >= 1) continue;
          const half = 104 * (0.7 + 0.3 * Math.sqrt(1 - e * e)), x0 = X + 128 - half * (0.55 + 0.45 * R()), x1 = X + 128 + half * (0.5 + 0.5 * R());
          const v = Math.floor(165 + 90 * clamp01(0.55 - (yy - 128) / 170 + (R() - 0.5) * 0.45));
          g.strokeStyle = `rgba(${v},${v},${v},${0.5 + 0.5 * R()})`; g.lineWidth = 7 + R() * 11; g.beginPath(); g.moveTo(x0, yy + 10); g.quadraticCurveTo(X + 128, yy - 20 + R() * 12, x1, yy + 8 + (R() - 0.5) * 12); g.stroke();
        }
        g.filter = 'none'; vignette(X, 0, 128, 92);
      });
      // 2: one touch of paint: a soft loaded dab, a few strokes over each other going different ways, its edge lost
      // (red: lit to shaded)
      cell(0, 256, () => {
        blob(128, 384, 70, 56, 0.9, 190);
        g.lineCap = 'round'; g.filter = 'blur(3px)';
        for (let i = 0; i < 11; i++) {
          const a = (R() - 0.5) * 0.9, l = 50 + 50 * R(), cx = 128 + (R() - 0.5) * 70, cy = 384 + (R() - 0.5) * 70, dx = Math.cos(a) * l, dy = Math.sin(a) * l;
          const v = Math.floor(130 + 125 * clamp01(0.55 - (cy - 384) / 130 + (R() - 0.5) * 0.4));
          g.strokeStyle = `rgba(${v},${v},${v},${0.6 + 0.4 * R()})`; g.lineWidth = 22 + R() * 22; g.beginPath(); g.moveTo(cx - dx, cy - dy); g.quadraticCurveTo(cx + (R() - 0.5) * 20, cy + (R() - 0.5) * 20, cx + dx, cy + dy); g.stroke();
        }
        g.filter = 'none'; vignette(0, 256, 118, 104);
      });
      // 3: a drop
      cell(256, 256, X => { blob(X + 128, 384, 96, 96, 1); });
    }, false);
    const n = this.NC = N_WATER + 3 * N_WASH + 3 * 28 + 14 + 19 + 12 + 2 * 14 * N_PUFF + N_DROP;
    const geo = new THREE.PlaneGeometry(1, 1);
    this.aInfo = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage);
    this.aCol = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aInfo', this.aInfo); geo.setAttribute('aCol', this.aCol);
    const cu = { tAtlas: { value: atlas } };
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, cu);
      // kinds 1, 2, 3, 5 and 7 face the camera (their size in the matrix's diagonal, a turn on the screen); 4 and 6 lie
      // as their matrix lays them (a stroke of the river, a wash under it, on the floor)
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aInfo; attribute vec3 aCol; varying vec4 vInfo; varying vec3 vCol; varying vec2 vQ;')
        .replace('#include <project_vertex>', `vec4 mvPosition;
  vQ = position.xy + 0.5; vInfo = aInfo; vCol = aCol;
  if ((aInfo.x > 3.5 && aInfo.x < 4.5) || (aInfo.x > 5.5 && aInfo.x < 6.5)) mvPosition = modelViewMatrix * (instanceMatrix * vec4(position, 1.0));
  else {
    mvPosition = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0);
    float cs = cos(aInfo.z), sn = sin(aInfo.z); vec2 q = position.xy * vec2(instanceMatrix[0][0], instanceMatrix[1][1]);
    mvPosition.xy += vec2(cs * q.x - sn * q.y, sn * q.x + cs * q.y);
  }
  gl_Position = projectionMatrix * mvPosition;`);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform sampler2D tAtlas; varying vec4 vInfo; varying vec3 vCol; varying vec2 vQ;')
        .replace('#include <map_fragment>', `{
  float kd = vInfo.x; vec2 cell = (kd < 1.5 || (kd > 5.5 && kd < 6.5)) ? vec2(1.0, 0.0) : kd < 2.5 ? vec2(0.0, 0.0) : (kd < 3.5 || kd > 6.5) ? vec2(0.0, 1.0) : vec2(1.0, 1.0);
  vec4 tx = texture2D(tAtlas, (clamp(vQ, 0.03, 0.97) + cell) * 0.5);
  vec3 c = vCol; float a;
  if (kd < 1.5) a = smoothstep(0.3, 0.55, tx.a) * vInfo.y;                                                  // a drop
  else if (kd < 2.5) { c = vCol * (0.7 + 0.45 * tx.r); a = smoothstep(0.05, 0.5, tx.a) * vInfo.y; }         // a touch of paint
  else if (kd < 3.5) a = smoothstep(0.04, 0.6, tx.a) * vInfo.y;                                             // smoke
  else if (kd < 4.5) { c = vCol * (0.82 + 0.28 * tx.r); a = smoothstep(0.1, 0.62, tx.a) * vInfo.y; }        // a stroke of the river
  else if (kd < 5.5) { c = vCol * (0.86 + 0.2 * tx.r); a = smoothstep(0.1, 0.55, tx.a) * vInfo.y; }         // a stroke of a hull, coming or going
  else if (kd < 6.5) a = smoothstep(0.0, 0.9, tx.a) * vInfo.y;                                              // a wash
  else a = smoothstep(0.02, 0.38, tx.a) * vInfo.y;                                                         // a person: a soft dark touch
  if (a < 0.01) discard;
  diffuseColor = vec4(c, a);
}`);
    };
    m.customProgramCacheKey = () => 'sisley-seine-cards-3';
    const mesh = this.cards = new THREE.InstancedMesh(geo, m, n);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.count = 0; mesh.renderOrder = 6;
    this.cM = mesh.instanceMatrix.array; this.n = 0;
    L.add(mesh);

    // ---- the river: each boat has its own strokes, thickest round her hull and thinning out. A stroke lies still
    // in the water (which slides back with the stream) while the boat goes over it; left astern, it is laid again
    // ahead of her bow. Under them, a few broad faint washes go with her.
    let total = 0; for (const w of WATER) total += w[1];
    this.WC = WATER.map(w => col(w[0], 0.2));
    const pick = () => { let r = R() * total; for (let i = 0; i < WATER.length; i++) if ((r -= WATER[i][1]) <= 0) return i; return 0; };
    for (const B of this.B) {
      const S = B.S; B.wl = S.head + S.len + S.tail;
      B.W = Array.from({ length: S.n }, (_, i) => ({ p: (i + R()) / S.n, l: (R() < 0.5 ? -1 : 1) * (S.beam * 0.42 + (S.wide - S.beam * 0.42) * Math.pow(R(), 1.7)), e: (R() - 0.5) * 0.1, len: 0.13 + 0.1 * R(), wid: 0.045 + 0.03 * R(), turn: (R() - 0.5) * 0.24, ci: pick(), ph: R() * TAU, flip: R() < 0.5 ? -1 : 1, r: R() }));
      B.WS = Array.from({ length: N_WASH }, (_, i) => ({ a: (i / (N_WASH - 1)) * 1.25 - 0.85 + (R() - 0.5) * 0.12, l: (i % 2 ? 1 : -1) * (0.04 + 0.08 * R()), len: S.len * (0.85 + 0.4 * R()), wid: S.wide * (1.7 + 0.5 * R()), al: 0.55 + 0.15 * R(), c: col(WASH[i % WASH.length], 0.12), ph: R() * TAU }));
    }
    this.cDeep = col('#4a5a58', 0.15); this.cWhite = col('#dcddd0', 0.08); this.cRed = col('#7a3d1f', 0.1); this.cW = new THREE.Color();

    // ---- touches up the funnel (the cabins are his brush, with the hulls)
    const dabs = kind => {
      const out = [], D = (x, y, z, w, h, c, o = {}) => out.push({ p: new THREE.Vector3(x, y, z), w, h, c: col(c, 0.16), a: o.a == null ? 0.95 : o.a, up: !!o.up, fun: !!o.fun, k: o.k || 2, turn: o.turn || 0, lit: o.lit || 0 });
      if (kind === 'tug') {
        const f = TUG.free, fz = h => -0.03 - (h - 0.085) * 0.12, fy = h => f + 0.01 + h;
        // the funnel: one dark stroke standing up it, thinning to the top, and a lighter one down the side the light is on
        D(0, fy(0.09), fz(0.09), 0.2, 0.05, '#151d20', { fun: true, k: 5 }); D(0, fy(0.05), fz(0.05), 0.11, 0.064, '#1b2427', { fun: true, k: 5, turn: 0.05 });
        D(0, fy(0.08), fz(0.08), 0.13, 0.016, '#45555b', { fun: true, k: 5, lit: 0.009, a: 0.75 });
      }
      return out;
    };
    this.B[0].dabs = dabs('tug'); this.B[1].dabs = dabs('barge'); this.B[2].dabs = dabs('barge');
    // ---- the water over the waterline: a few of his pale strokes standing against each side
    for (const B of this.B) { const n = B.S === TUG ? 5 : 7; B.laps = Array.from({ length: n }, (_, i) => ({ z: ((i + 0.2 + 0.6 * R()) / n * 2 - 1) * B.S.len / 2 * 0.92, w: 0.08 + 0.07 * R(), h: 0.008 + 0.007 * R(), r: R(), j: (R() - 0.5) * 0.1, ph: R() * TAU, c: col(['#a9b2a0', '#9aa896', '#bfc3b2', '#8a9b89'][i % 4], 0.2) })); }
    // ---- the strokes a boat comes out of and goes back into, at the wall's foot: her own painted strokes, as cards
    const body = (S, list, extra) => { const out = []; for (const [sd, z0, z1, f0, f1, hex] of list) { const z = (z0 + z1) / 2, top = deckAt(S, z); out.push({ sd, z, y: sd ? top * (f0 + f1) / 2 : top + 0.01, len: z1 - z0, h: sd ? Math.max(0.012, top * (f1 - f0)) : 0.03, c: col(hex, 0.16), r: R() }); } for (const e of extra) out.push({ sd: 0, ...e, c: col(e.c, 0.16), r: R() }); return out; };
    this.B[0].body = body(TUG, PAINT.tug, [{ z: 0.085, y: TUG.free + 0.022, len: 0.1, h: 0.045, c: '#1f3038' }, { z: -0.04, y: TUG.free + 0.1, len: 0.03, h: 0.17, c: '#121a1d' }]);
    this.B[1].body = this.B[2].body = body(BARGE, PAINT.barge, [{ z: -0.13, y: BARGE.free + 0.016, len: 0.15, h: 0.036, c: '#3a5562' }]);
    // ---- the people: one dark touch, a smaller one for the head, a fleck of light (the one in red: his muted rust)
    this.cSmock = col('#1f323b'); this.cSmock2 = col('#1c2b29'); this.cRust = col('#6e4a3a', 0.3); this.cHead = col('#171c1a'); this.cFleck = col('#b0b6a6', 0.12); this.cWarm = col('#9c8262', 0.12);
    // ---- smoke, drops
    this.SR = Array.from({ length: 64 }, () => [R(), R(), R(), R(), R()]);
    this.cSmk = [col('#2b322f', 0.06), col('#3e4642', 0.08), col('#59605a', 0.1), col('#787d74', 0.12), col('#999c90', 0.12)];
    this.cDrop = col('#f1f0e6', 0.05);
    this.DR = Array.from({ length: N_DROP }, (_, i) => ({ q: 0.12 + 0.76 * (i + R()) / N_DROP, v: 0.55 + 0.5 * R(), d: 0.1 * R(), side: (R() - 0.5) * 0.25, c: R() }));
  },

  // ---------------------------------------------------------------- sound: a low engine beat, the lines, the water
  // (calm: for "Reduce motion and flashing": everything softer and slower to come in, nothing sudden)
  makeScore(L, calm) {
    const s = score(L), S = this.simA, v = calm ? 0.6 : 1, att = calm ? 0.035 : 0.008, ev = [];
    for (const b of S.beats) {
      const far = 0.5 + 0.5 * b.sc;
      ev.push({ t: b.t, noise: true, d: 0.13 + 0.1 * b.w, vol: (0.007 + 0.01 * b.w) * far * v, lp: 420 - 140 * b.w, attack: att + 0.012 * b.w });
      ev.push({ t: b.t, f: 72 - 14 * b.w, d: 0.12 + 0.08 * b.w, type: 'sine', vol: (0.012 + 0.022 * b.w) * far * v, attack: att });
    }
    // a line takes the strain: the rope creaks, the drops come off it, the barge's timbers take it
    const strain = (t, k) => {
      ev.push({ t: t + 0.02, f: 92, d: 0.5, type: 'sawtooth', vol: 0.006 * v * k, to: 121, attack: 0.09 }, { t: t + 0.02, noise: true, d: 0.4, vol: 0.009 * v * k, bp: 520, q: 3, attack: 0.1 });
      ev.push({ t: t + 0.12, f: 61, d: 0.5, type: 'sine', vol: 0.035 * v * k, attack: calm ? 0.08 : 0.03 });
      for (let i = 0; i < 4; i++) ev.push({ t: t + 0.2 + i * 0.13, f: 1500 + 260 * ((i * 7) % 4), d: 0.05, type: 'sine', vol: 0.0035 * v * k, to: 2300, attack: 0.004 });
      ev.push({ t: t + 0.75, f: 96, d: 0.4, type: 'sawtooth', vol: 0.004 * v * k, to: 112, attack: 0.1 });
    };
    strain(S.tS, 1); if (S.tS2 > 0) strain(S.tS2, 0.6);
    s.loop(0, S.period, ev.filter(e => e.t < S.period).sort((p, q) => p.t - q.t));
    return s.done();
  },

  hideAll() {
    this.cards.count = 0; this.cards.visible = false;
    for (const i of this.parts) this.rig.show(i, false);
    this.rig.mesh.visible = false;
    for (const i of this.iBr) this.brush.show(i, false); this.brush.mesh.visible = false;
  },
  // (the steamer may be away, out in the building: src/escape/steamer.js. Then the barges come out by themselves.)
  start(L, resumed) { if (!resumed) this.hideAll(); this.alone = typeof L.after === 'function'; this.noTug = this.alone; this.tq = -1; this.band.from(L.t); },
  back(L) { this.bT = L.t; },
  end() { this.hideAll(); this.lap.set(0); },
  reset() { this.hideAll(); this.lap.set(0); },

  // ---------------------------------------------------------------- where a boat is
  // s metres along the way. (When the look ends nothing shrinks or runs off: every boat goes back into his strokes
  // where it is, and the river after it.)
  place(L, B, s, pitch, roll, bob) {
    const q = this.path.at(s, this.q), sc = scaleAt(q.o);
    B.x = s; B.s0 = B.s = sc; B.g = Math.max(goneAt(q.o), this.gr); B.on = B.g < 0.25;
    B.u = q.u; B.o = q.o; B.du = q.du; B.dv = q.dv;
    B.hs = B.half * sc; B.hd = B.S.head; B.tl = B.S.tail;
    L.floor(B.u, B.o, this.v); this.v.y = L.y + (0.007 + bob) * sc;
    this.e.set(pitch, L.yawOf(q.du, q.dv), roll, 'YXZ'); this.qt.setFromEuler(this.e);
    B.M.compose(this.v, this.qt, this.s3.set(sc, sc, sc));
  },
  // a line from boat A's point a to boat B's point b: lying slack along the way they came, or lifted and straight
  rope(L, segs, A, a, B, b, slack, on) {
    on = on && (A.g < 0.5 || B.g < 0.5) && this.gr < 0.3;      // (a barge still in the wall's foot: its line leads back there)
    if (!on) { for (const i of segs) this.rig.show(i, false); return false; }
    const pts = this.pts, P = this.a.set(a[0], a[1], a[2]).applyMatrix4(A.M), Q = this.b.set(b[0], b[1], b[2]).applyMatrix4(B.M), q = this.q2;
    const sA = A.x + a[2] * A.s0, sB = B.x + b[2] * B.s0, th = 0.0046 * (A.s + B.s) * 0.5;
    const taut = 1 - sm(slack, 0.004, 0.3), loop = Math.min(0.09, Math.max(0, slack) * 0.3);      // (slack, it lies in a curve on the water)
    for (let j = 0; j <= N_SEG; j++) {
      const f = j / N_SEG, p = pts[j];
      this.path.at(lerp(sA, sB, f), q); const sc = scaleAt(q.o), lat = loop * Math.sin(TAU * (0.2 + 1.15 * f)) * Math.sin(Math.PI * f);
      L.floor(q.u - q.dv * lat, Math.max(0.01, q.o + q.du * lat), p); p.y = L.y + 0.014 * sc;
      const cy = lerp(P.y, Q.y, f) - 0.02 * Math.sin(Math.PI * f) * sc, end = Math.max(1 - f / 0.14, 1 - (1 - f) / 0.14, 0), up = Math.max(taut * taut, end);
      p.x = lerp(p.x, lerp(P.x, Q.x, f), taut); p.z = lerp(p.z, lerp(P.z, Q.z, f), taut); p.y = lerp(p.y, cy, up);
    }
    const X = this.x3, Y = this.y3, Z = this.z3;
    for (let j = 0; j < N_SEG; j++) {
      const p0 = pts[j], p1 = pts[j + 1]; this.rig.show(segs[j], true);
      Y.subVectors(p1, p0); X.crossVectors(Y, this.UP); if (X.lengthSq() < 1e-10) X.set(1, 0, 0); X.normalize(); Z.crossVectors(X, Y).normalize();
      this.m4.makeBasis(X.multiplyScalar(th), Y, Z.multiplyScalar(th)).setPosition(p0); this.rig.mat(segs[j], this.m4);
    }
    return true;
  },

  // ---------------------------------------------------------------- cards
  bill(x, y, z, sx, sy, kind, a, rot, c, k = 1) {
    if (a <= 0.004 || this.n >= this.NC) return;
    const n = this.n++, M = this.cM, m = n * 16, I = this.aInfo.array, C = this.aCol.array;
    M[m] = sx; M[m + 1] = 0; M[m + 2] = 0; M[m + 3] = 0; M[m + 4] = 0; M[m + 5] = sy; M[m + 6] = 0; M[m + 7] = 0; M[m + 8] = 0; M[m + 9] = 0; M[m + 10] = 1; M[m + 11] = 0; M[m + 12] = x; M[m + 13] = y; M[m + 14] = z; M[m + 15] = 1;
    I[n * 4] = kind; I[n * 4 + 1] = a; I[n * 4 + 2] = rot; I[n * 4 + 3] = 0;
    C[n * 3] = c.r * k; C[n * 3 + 1] = c.g * k; C[n * 3 + 2] = c.b * k;
  },
  // a card lying on the floor at (x, z): along (dx, dz) for len, across for wid
  flat(x, y, z, dx, dz, len, wid, kind, a, c, k = 1) {
    if (a <= 0.004 || this.n >= this.NC) return;
    const n = this.n++, M = this.cM, m = n * 16, I = this.aInfo.array, C = this.aCol.array;
    M[m] = dx * len; M[m + 1] = 0; M[m + 2] = dz * len; M[m + 3] = 0; M[m + 4] = dz * wid; M[m + 5] = 0; M[m + 6] = -dx * wid; M[m + 7] = 0;
    M[m + 8] = 0; M[m + 9] = 1; M[m + 10] = 0; M[m + 11] = 0; M[m + 12] = x; M[m + 13] = y; M[m + 14] = z; M[m + 15] = 1;
    I[n * 4] = kind; I[n * 4 + 1] = a; I[n * 4 + 2] = 0; I[n * 4 + 3] = 0;
    C[n * 3] = c.r * k; C[n * 3 + 1] = c.g * k; C[n * 3 + 2] = c.b * k;
  },
  // A person, as he put one in: one dark touch, a little taller than wide, leaning as the person leans; a smaller,
  // darker one above it for the head; and a fleck of light on the side the sky is. Nothing more: no limbs, no face.
  // (z0: where the feet are; lean: radians, towards the bow; al: how much of them there is)
  figure(B, x, z0, lean, sway, cBody, al) {
    // (soft touches with no outline: the card is about twice the touch, whose edge is lost)
    const m = MAN, y0 = deckAt(B.S, z0), sl = Math.sin(lean), T = this.T3, tilt = -lean * B.bow * B.fore * 0.9, kc = this.kc;
    let v = this.v.set(x + sway, y0 + 0.034 * m, z0 + sl * 0.012 * m).applyMatrix4(B.M);
    this.bill(v.x, v.y, v.z, 0.07 * m * B.s, 0.12 * m * B.s, 7, al, tilt, cBody);
    v = this.v.set(x + sway * 1.2, y0 + 0.03 * m, z0 + sl * 0.01 * m).applyMatrix4(B.M);
    this.bill(v.x, v.y, v.z, 0.05 * m * B.s, 0.08 * m * B.s, 7, 0.8 * al, tilt + 0.3, kc.copy(cBody).multiplyScalar(0.8));
    v = this.v.set(x + sway * 1.3, y0 + 0.072 * m, z0 + sl * 0.03 * m).applyMatrix4(B.M);
    this.bill(v.x, v.y, v.z, 0.042 * m * B.s, 0.042 * m * B.s, 7, al, tilt * 0.6, kc.copy(this.cHead).lerp(this.cWarm, 0.08));
    v = this.v.set(x + sway, y0 + 0.05 * m, z0 + sl * 0.02 * m).applyMatrix4(B.M);
    this.bill(v.x - T.x * 0.009 * m * B.s, v.y, v.z - T.z * 0.009 * m * B.s, 0.018 * m * B.s, 0.03 * m * B.s, 7, 0.5 * al, tilt, kc.copy(cBody).lerp(this.cFleck, 0.2));
  },
  // A boat coming out of, or going back into, his strokes at the wall's foot: her painted strokes as cards over her,
  // then without her, loosening, sliding down onto the water, spreading, paling into the river, gone.
  dissolve(L, B, cam) {
    const g = B.g, k = sm(g, 0.02, 0.25) * (1 - sm(g, 0.62, 1)); if (k <= 0.004) return;
    const free = sm(g, 0.25, 1), lenK = 0.42 + 0.58 * B.fore, v = this.v, kc = this.kc, T = this.T3;
    for (const s of B.body) {
      const spread = free * (0.06 + 0.1 * s.r), sx = s.sd ? B.near : 0;      // (a side's strokes, on the side towards us)
      v.set(sx * (halfBeam(B.S, s.z) + spread), s.y * (1 - 0.85 * free), s.z + (s.r - 0.5) * 0.2 * free).applyMatrix4(B.M);
      kc.copy(s.c).lerp(this.WC[2 + Math.floor(s.r * 4)], 0.75 * free);
      this.bill(v.x, Math.max(L.y + 0.006, v.y), v.z, s.len * B.s * lenK * (1 + 0.6 * free), s.h * B.s * (1 + 0.8 * free), 5, k * (1 - 0.3 * free), B.rot + (s.r - 0.5) * 0.3 * free, kc);
    }
  },

  // (the barges running on after the steamer has got out: their way taken off by the water)
  coast(S, t, j, ch, vch) { const c0 = this.cq[j], x0 = S.at(ch, c0), v0 = S.at(vch, c0), k = 1.06, e = t - this.tq; return x0 + v0 * (1 - Math.exp(-k * e)) / k; },
  // drops off a line from A's point a to B's point b, dT seconds after it took the strain (k: how hard)
  drops(L, A, a, Bb, b, dT, k) {
    const P = this.a.set(a[0], a[1], a[2]).applyMatrix4(A.M), Q = this.b.set(b[0], b[1], b[2]).applyMatrix4(Bb.M), T = this.T3, calm = this.calm;
    for (let i = 0; i < N_DROP; i++) {
      const d = this.DR[i]; if ((calm && i % 3) || (k < 1 && i % 2)) continue;
      const age = dT - d.d; if (age <= 0) continue;
      const sc = lerp(A.s, Bb.s, d.q), y = lerp(P.y, Q.y, d.q) + (d.v * (calm ? 0.5 : 1) * k * age - 2.6 * age * age) * sc; if (y < L.y + 0.008) continue;
      this.bill(lerp(P.x, Q.x, d.q) + T.x * d.side * age * sc, y, lerp(P.z, Q.z, d.q) + T.z * d.side * age * sc, (0.014 + 0.009 * d.c) * sc, (0.019 + 0.011 * d.c) * sc, 1, 0.9 * (1 - age / 0.8), 0, this.cDrop);
    }
  },

  // ---------------------------------------------------------------- every frame
  update(L, dt) {
    const ph = L.phase, showing = ph === 'wake' || ph === 'play', back = ph === 'return';
    if (!showing && !back) return;
    const R = back ? L.ret : 0, t = showing ? L.t : this.bT + R * L.retDur;
    const calm = L.calm; if (calm !== this.calm) { this.calm = calm; this.band = this.bands[calm ? 1 : 0]; this.band.from(t); }
    const S = this.alone ? this.simB : this.simA, noTug = this.noTug;
    const cam = L.k.G.camera, v = this.v, wob = calm ? 0.5 : 1, T = this.T3, O = this.N3, path = this.path, q = this.q;
    const gr = this.gr = back ? ease.inOut(R) : 0, keep = 1 - gr;

    // ---- the show's clock for each boat. In the loop each boat keeps the tow it is in until it is out of sight, so
    // the next steamer comes out while the last barge of this tow is still going.
    let c; const cb = this.cb;
    if (S.loop) {
      const P = S.period, nn = Math.floor(t / P); c = t - nn * P;
      for (let j = 0; j < 3; j++) cb[j] = nn >= 1 && c + P <= S.win[j][1] ? c + P : c;
    } else { c = Math.min(t, S.end); cb[0] = cb[1] = cb[2] = c; }
    if (showing && !this.told && !L.quiet && !this.alone && !noTug && t > S.tS + 0.3 && t < S.period) { this.told = true; L.k.say('A steamer takes up its tow.', 3.5); }
    // (the steamer got out while they were under tow: from then on the barges run on, the water taking their way off)
    if (noTug && !this.alone && this.tq < 0) { this.tq = t; this.cq[0] = cb[0]; this.cq[1] = cb[1]; this.cq[2] = cb[2]; }
    const ct = cb[0], c1 = cb[1], c2 = cb[2];
    const xT = S.at(CH.xT, ct), vT = S.at(CH.vT, ct), ten = S.at(CH.T1, ct);
    const x1 = this.tq >= 0 ? this.coast(S, t, 1, CH.x1, CH.v1) : S.at(CH.x1, c1), v1 = this.tq >= 0 ? 0 : S.at(CH.v1, c1);
    const x2 = this.tq >= 0 ? this.coast(S, t, 2, CH.x2, CH.v2) : S.at(CH.x2, c2), v2 = this.tq >= 0 ? 0 : S.at(CH.v2, c2);
    const ten2 = this.tq >= 0 ? 0 : S.at(CH.T2, c2), curT = S.at(CH.cur, ct), cur2 = S.at(CH.cur, c2);
    const a1 = this.tq >= 0 ? 0 : (S.at(CH.v1, c1 + 0.06) - S.at(CH.v1, c1 - 0.06)) / 0.12, a2 = this.tq >= 0 ? 0 : (S.at(CH.v2, c2 + 0.06) - S.at(CH.v2, c2 - 0.06)) / 0.12;
    const strain = clamp01(ten / 1.6), strain2 = clamp01(ten2 / 1.6);
    // (as a tow begins the river runs out ahead of the steamer for a moment: the way it is about to go)
    const lead = this.alone ? 0 : 0.5 * sm(ct, 0.05, 0.7) * (1 - sm(ct, 1.2, 2.2));
    const tug = this.B[0], b1 = this.B[1], b2 = this.B[2];
    tug.sp = vT + curT; b1.sp = v1 + curT; b2.sp = v2 + cur2;
    // (the steamer sits down by the stern as the line takes her, and shudders with the engine while she strains)
    this.place(L, tug, xT, (-0.1 * strain - 0.015) * wob + (calm ? 0 : 0.009 * Math.sin(ct * 41) * clamp01(ten / 1.2 - vT * 2.5)), 0.035 * Math.sin(ct * 1.7) * wob, 0.003 * Math.sin(ct * 2.3) - 0.008 * strain);
    if (noTug) { tug.on = false; tug.g = 1; }
    this.place(L, b1, x1, -0.03 * strain * wob, 0.02 * Math.sin(c1 * 1.3 + 1) * wob, 0.002 * Math.sin(c1 * 1.9 + 2));
    this.place(L, b2, x2, -0.03 * strain2 * wob, 0.02 * Math.sin(c2 * 1.2 + 2.5) * wob, 0.002 * Math.sin(c2 * 1.7 + 4));
    let any = false;
    for (let j = 0; j < 3; j++) {
      const B = this.B[j]; this.rig.show(B.i, B.on); this.brush.show(B.i2, B.on); if (B.on) { any = true; this.rig.mat(B.i, B.M); this.brush.mat(B.i2, B.M); }
      // how far off she is, the slope of her length on the screen, which way her bow is, how much of her length we
      // see, and which of her sides is towards us
      v.setFromMatrixPosition(B.M); B.d = cam.position.distanceTo(v);
      const dx = (v.x - cam.position.x) / B.d, dz = (v.z - cam.position.z) / B.d, fx = B.du * T.x + B.dv * O.x, fz = B.du * T.z + B.dv * O.z, al = dx * fx + dz * fz;
      B.fore = Math.sqrt(Math.max(0, 1 - al * al)); B.near = (-dx * fz + dz * fx) > 0 ? 1 : -1;
      v.project(cam); const sx0 = v.x, sy0 = v.y; v.set(0, 0, 0.1).applyMatrix4(B.M).project(cam);
      const ddx = (v.x - sx0) * (cam.aspect || 1.6), ddy = v.y - sy0;
      B.rot = Math.abs(ddx) > 1e-5 ? Math.max(-1.2, Math.min(1.2, Math.atan(ddy / ddx))) * B.fore : 0; B.bow = ddx < 0 ? -1 : 1;
      if (B === this.B[0]) {      // (the funnel's own slope and length on the screen)
        const f = TUG.free; this.a.set(0, f + 0.01, -0.02).applyMatrix4(B.M).project(cam); this.b.set(0, f + 0.18, -0.04).applyMatrix4(B.M).project(cam);
        const fx = (this.b.x - this.a.x) * (cam.aspect || 1.6), fy = this.b.y - this.a.y; B.fa = Math.atan2(fy, fx); B.fl = 0.35 + 0.65 * clamp01(Math.hypot(fx, fy) / Math.max(1e-4, 0.17 * B.s / Math.max(0.05, B.d) * 1.9));
      }
    }
    // ---- the lines: the steamer's (slack, then straight), and barge to barge (to the barge of the same tow: if that
    // has gone, the line still leads after it into the wall's foot)
    const l1 = this.rope(L, this.iSeg[0], tug, HOOK, b1, BITT, D1 - (xT - x1), !noTug);
    let l2;
    if (c2 === c1 || this.tq >= 0) l2 = this.rope(L, this.iSeg[1], b1, AFT, b2, BITT, D2 - (x1 - x2), true);
    else { const xg = S.at(CH.x1, c2); this.place(L, this.ghost, xg, 0, 0, 0); l2 = this.rope(L, this.iSeg[1], this.ghost, AFT, b2, BITT, D2 - (xg - x2), true); }
    this.rig.mesh.visible = any || l1 || l2; this.brush.mesh.visible = any;

    // ---- his river: under each boat a few broad faint washes, then his strokes over them, thickest round the hull
    this.n = 0;
    const M = this.cM, I = this.aInfo.array, C = this.aCol.array, cw = this.cW, shim = calm ? 0 : 1;
    for (let j = noTug ? 1 : 0; j < 3; j++) {
      const B = this.B[j];
      path.at(B.x, q); const rv = sm(q.o, -0.06, 0.22) * keep; if (rv < 0.01) continue;      // (at the wall's foot there is river before there is a boat)
      const Sb = B.S, wl = B.wl, ld = j === 0 ? lead : 0, front = B.half + Sb.head + ld, h = B.hs, beam = Sb.beam, wph = S.at(CH.wph, cb[j]) + (S.loop ? 0 : 0.05 * Math.max(0, t - S.end));
      for (const w of B.WS) {
        path.at(B.x + w.a * Sb.len, q); if (q.o < 0.05) continue;
        L.floor(q.u - q.dv * w.l, q.o + q.du * w.l, v);
        const wob2 = calm ? 0 : 0.03 * Math.sin(t * 0.7 + w.ph);
        this.flat(v.x, L.y + 0.005, v.z, q.du * T.x + q.dv * O.x, q.du * T.z + q.dv * O.z, w.len * (1 + wob2), w.wid, 6, w.al * rv * sm(q.o, 0.05, 0.25), w.c);
      }
      for (let i = 0; i < Sb.n; i++) {
        const w = B.W[i];
        // where it lies: astern of where it was laid by as far as she has come through the water since
        let rel = w.p * wl + B.x + wph; rel -= Math.floor(rel / wl) * wl;
        const a = front - rel, la = Math.abs(w.l);
        if (Math.abs(a) < h * 0.86 && la < beam * 0.36) continue;                                   // under her: never seen
        // how wide the river is there: it is round the hull and for a little way astern, drawn in at the ends
        const ka = a > 0 ? 1 - sm(a, h * 0.8, h + B.hd + ld) : 1 - sm(-a, h * 0.6, h + B.tl);
        const al = sm(Sb.wide * (0.2 + 0.8 * ka) * (ka > 0 ? 1 : 0) - la + w.e, 0, 0.06) * rv; if (al < 0.03) continue;
        path.at(B.x + a, q); const sc = scaleAt(q.o);
        const u = q.u - q.dv * w.l, o = q.o + q.du * w.l; if (o < 0.03) continue;
        // its colour: darker in her shadow, white behind the steamer's screw and at a bow the water is running past,
        // red beside a barge's bow
        cw.copy(this.WC[w.ci]);
        if (Math.abs(a) < h * 1.04 && la < beam * 0.8) cw.lerp(this.cDeep, 0.55);
        else if (B === tug && a < -h * 0.75 && la < 0.1) cw.lerp(this.cWhite, 0.78 * clamp01(0.3 + vT * 1.1 + strain) * (1 - sm(-a, h, h + 0.55)) * (w.r > 0.42 ? 1 : 0.25));
        else if (a > h * 0.72 && a < h + 0.2 && la > 0.03 && la < 0.18) cw.lerp(this.cWhite, 0.55 * clamp01(B.sp / 0.3) * (w.r > 0.5 ? 1 : 0.25));
        else if (B !== tug && a > h * 0.45 && a < h && la > beam * 0.45 && la < beam * 0.45 + 0.07 && w.r > 0.4) cw.lerp(this.cRed, 0.6);
        // the breeze: a slow light going over it, and each stroke's own small glitter
        const br = 1 + shim * (0.05 * Math.sin(t * 1.3 + w.ph) + 0.08 * Math.pow(Math.max(0, Math.sin(u * 3.6 + o * 2.2 - t * 0.9)), 3));
        const tu = w.turn + (calm ? 0 : 0.05 * Math.sin(t * 0.9 + w.ph)), ct2 = Math.cos(tu), st = Math.sin(tu);
        L.floor(u + (calm ? 0 : 0.008 * Math.sin(t * 1.1 + w.ph)), o, v);
        this.flat(v.x, L.y + 0.008 + 0.004 * w.r, v.z, ct2 * T.x + st * O.x, ct2 * T.z + st * O.z, w.len * sc * w.flip, w.wid * sc, 4, al * 0.95, cw, br);
      }
    }

    // ---- the boats, far to near: the touches on the cabins and funnel, who is aboard, and a boat coming or going
    const ord = this.order; ord.sort(farFirst);
    const lean1 = 0.12 - 0.32 * Math.max(-1, Math.min(1, a1 / 0.22)) * wob, lean2 = 0.12 - 0.32 * Math.max(-1, Math.min(1, a2 / 0.22)) * wob;
    for (let j = 0; j < 3; j++) {
      const B = ord[j]; if (B === tug && noTug) continue;
      this.dissolve(L, B, cam);
      if (!B.on) continue;
      const lenK = 0.42 + 0.58 * B.fore, D = B.dabs, ka = 1 - sm(B.g, 0.1, 0.25);
      for (let i = 0; i < D.length; i++) {
        const d = D[i];
        v.copy(d.p).applyMatrix4(B.M);
        const ox = -T.x * d.lit * B.s, oz = -T.z * d.lit * B.s;      // (towards the light, the left of the picture; or away, into the shadow)
        if (d.fun) this.bill(v.x + ox, v.y, v.z + oz, d.w * B.s * B.fl, d.h * B.s, d.k, d.a * ka, B.fa + d.turn, d.c);      // (laid along the funnel, as the eye sees it)
        else if (d.up) this.bill(v.x + ox, v.y, v.z + oz, d.w * B.s, d.h * B.s, d.k, d.a * ka, d.turn, d.c);
        else this.bill(v.x + ox, v.y, v.z + oz, d.w * B.s * lenK, d.h * B.s, d.k, d.a * ka, B.rot + d.turn, d.c);
      }
      // the river lapping over her waterline, on the side towards us
      for (const w of B.laps) {
        v.set(B.near * (halfBeam(B.S, w.z) + 0.006), 0.004 + 0.01 * w.r, w.z + (calm ? 0 : 0.008 * Math.sin(t * 1.4 + w.ph))).applyMatrix4(B.M);
        this.bill(v.x, v.y, v.z, w.w * B.s * lenK, w.h * B.s, 5, 0.9 * ka * clamp01(0.5 + B.sp * 2), B.rot + w.j, w.c);
      }
      if (B === tug) continue;
      // the steersman, aft by the tiller: rocked back as she starts, then leaning to his work again
      const sw = 0.003 * Math.sin((B === b1 ? c1 : c2) * 0.8 + (B === b1 ? 0 : 2)) * wob, ln = B === b1 ? lean1 : lean2 * 0.85 + 0.02;
      this.figure(B, -0.004, -0.3, ln, sw, B === b1 ? this.cSmock : this.cSmock2, ka);
      // and on the second barge, forward by the hatches, the one in red
      if (B === b2) this.figure(B, 0.014, 0.17, 0.05 + lean2 * 0.35, -sw * 1.4, this.cRust, ka);
    }

    // ---- drops off a line as it takes the strain
    if (!noTug && l1 && ct > S.tS && ct < S.tS + 0.9) this.drops(L, tug, HOOK, b1, BITT, ct - S.tS, 1);
    if (l2 && S.tS2 > 0 && c2 === c1 && c2 > S.tS2 && c2 < S.tS2 + 0.9 && this.tq < 0) this.drops(L, b1, AFT, b2, BITT, c2 - S.tS2, 0.7);

    // ---- the smoke: soft touches to each beat of the engine, bent over by the breeze and drawn out to the right,
    // low, one running into the next, as he has it lying back along the quay (this tow's, and what is left of the last)
    if (!noTug) {
      const beats = S.beats, cyc = this.cyc, nc = S.loop && t >= S.period ? 2 : 1; cyc[0] = ct; cyc[1] = ct + S.period;
      for (let ci2 = 0; ci2 < nc; ci2++) {
        const cc = cyc[ci2];
        for (let j = 0; j < beats.length; j++) {
          const b = beats[j], age = cc - b.t; if (age < 0) break;
          const life = 2.4 + 0.8 * b.w; if (age >= life) continue;
          const nk = b.w > 0.4 ? N_PUFF : N_PUFF - 1, f = age / life;
          for (let k = 0; k < nk; k++) {
            const r = this.SR[(j * 5 + k) % 64];
            const drift = WIND * (age - 0.3 * (1 - Math.exp(-age / 0.3))) * (0.7 + 0.6 * r[0]);
            const u = b.u + drift + (r[1] - 0.5) * 0.05 * b.sc, o = b.o + (r[2] - 0.5) * 0.09 * age;
            const y = b.h + ((0.03 + 0.085 * r[3] + 0.05 * b.w) * (1 - Math.exp(-age * 1.6)) + 0.01 * age) * b.sc;
            const size = (0.04 + 0.055 * sm(f, 0, 0.8) + 0.024 * b.w) * b.sc * (0.8 + 0.4 * r[4]);
            const a = (k === 0 ? 0.62 : 0.5) * sm(age, 0, 0.12) * (1 - sm(f, 0.3, 1)) * keep;
            L.floor(u, o, v);
            const ci = Math.min(3.99, f * 3.4 + r[4] * 1.1 - (k === 0 ? 0.6 : 0)), i0 = Math.max(0, Math.floor(ci));
            this.kc.copy(this.cSmk[i0]).lerp(this.cSmk[Math.min(4, i0 + 1)], Math.max(0, ci - i0));
            this.bill(v.x, L.y + y, v.z, size * (2.4 + 1.8 * f), size * (1.25 - 0.2 * f), 3, a, (r[0] - 0.5) * 0.6 * (1 - f) + 0.06 * Math.sin(age * 1.3 + r[1] * 6), this.kc);
          }
        }
      }
    }
    this.cards.count = this.n; this.cards.visible = this.n > 0;
    this.cards.instanceMatrix.needsUpdate = true; this.aInfo.needsUpdate = true; this.aCol.needsUpdate = true;

    // ---- sound: the engine and the lines on the show's clock, only while the steamer is there; the water against
    // the hulls, quicker when it is running past them
    if (showing && !noTug) this.band.play(t);
    const near = L.quiet ? 0 : Math.max(0, 1 - Math.hypot(cam.position.x - L.cx, cam.position.z - L.cz) / 11);
    this.lap.set((calm ? 0.6 : 1) * near * keep * (0.0025 + 0.006 * clamp01((b1.sp + b2.sp + (noTug ? 0 : tug.sp)) / 0.8)) * (any ? 1 : 0), calm ? 0.6 : 0.3);
    L.voice().place(L.cx + L.nx, L.cz + L.nz);
  },
});
