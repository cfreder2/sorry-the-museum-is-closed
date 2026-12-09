// The orange track in the Railway-side range, on paper: where it runs, and the shape of every piece of it. (The owner,
// 2026-12-08: "this should be an entire super cool orange track trick show, with sides that bounce you off keeping you in
// the track and a wheel that spins that makes your car go extra fast, with loops, upside down pretzel twists, jumps
// through boxes you explode into the room, jump through panes of glass you break, raised corners for speed ... You should
// obviously go through some type of chrome skull sculpture.")
//
// No three.js in here: src/furnish.js reads TRACK_ROOM and trackKeep() from it (the room's own fit-out is dealt as it always
// was and not built; the loading dock it is fitted out as instead keeps off the course), and src/toytrack.js builds, draws
// and drives what is laid out here.
//
// One lap, a closed circuit round the room (x 73.9-89.4, z 61.2-102.9; both doors are in its north-west corner, so the
// north end is kept low and clear of them):
//   down the west side   the start gate, a booster, the loop, a climb onto stands, a booster, the box jump, the landing;
//   the south end        a raised corner, banked hard over;
//   up the east side     the glass jump, a booster, the pretzel (a roll one way, then the other), the skull, down to the floor;
//   the north end        a low banked corner round to the gate.
// The track is drawn round its centreline: a deck LANE either side of it, with a rail along each edge.
//
// sample i: p (the middle of the deck's top), t (along it), n (the deck's up: into the loop, towards the roll's axis),
// b (its right, t x n), s (metres from the start), gap (no track here: the air over a jump), tag (what piece it is in).

export const TRACK_ROOM = 'B1-rail';
export const LANE = 0.45;           // half the deck's width between the rails
export const RAIL_H = 0.14;         // a rail's height over the deck
export const RAIL_W = 0.05;         // and its thickness
export const DECK = 0.04;           // the deck's thickness
export const DS = 0.05;             // metres between samples
export const LOOP_R = 2.0;          // the loop's radius: 4 m high, in a room 4.7 m high
export const BOOST = 15.5;          // the least the boosters on the stands, before the glass and before the pretzel throw the toy on at (m/s)
export const BOOST_LOOP = 11.5;     // and the one before the loop (each adds to what the toy is doing: src/toytrack.js KICK)

const smooth = u => u * u * (3 - 2 * u);
// A climb that steepens quickly and then comes over its top gently: its slope rises to its steepest a quarter of the way up
// and falls away evenly to level at the top. (The crest is where a toy going fast leaves the track: over a smoothstep's
// top it did at 12 m/s. Over this one it stays down to 13.5.)
const climb = u => (u < 0.25 ? 4 * u * u : 0.25 + (8 / 3) * (u - u * u / 2 - 0.21875));
const fwd = a => [Math.sin(a), 0, Math.cos(a)];
const left = a => [Math.cos(a), 0, -Math.sin(a)];      // (heading a: forward is (sin a, cos a), and a turn to the left raises a)

/** The course: { n, p, t, nrm, b, s, gap, tag (strings), len, marks: { gate, boosters: [s], box: {...}, glass: {...}, skull: {...}, ... } } */
export function buildCourse() {
  const pts = [], marks = { boosters: [] };
  let x = 76.5, y = 0.06, z = 67.3, psi = 0;
  const add = (p, o) => pts.push({ p, n: o.n || null, bank: o.bank || 0, gap: !!o.gap, tag: o.tag || '' });
  const mark = name => { marks[name] = pts.length; };
  // A straight, from where we are, L long, to height y1: eased (ease), coming up off the flat to a lip (kick: steepest at
  // the end), or coming down onto the flat (land: steepest at the start).
  const straight = (L, o = {}) => {
    const y0 = y, y1 = o.y1 ?? y, f = fwd(psi), n = Math.max(1, Math.round(L / DS));
    for (let i = 1; i <= n; i++) {
      const u = i / n, k = o.prof === 'kick' ? u * u : o.prof === 'land' ? 1 - (1 - u) * (1 - u) : o.prof === 'line' ? u : o.prof === 'climb' ? climb(u) : smooth(u);
      add([x + f[0] * L * u, y0 + (y1 - y0) * k, z + f[2] * L * u], o);
    }
    x += f[0] * L; z += f[2] * L; y = y1;
  };
  // A corner of radius R through ang (positive: to the left), banked over by up to `bank` (radians, into the corner) and
  // lifted by up to `lift` in the middle of it.
  const arc = (R, ang, o = {}) => {
    const sg = Math.sign(ang), A = Math.abs(ang), L = R * A, n = Math.max(1, Math.round(L / DS)), lf = left(psi), y0 = y, y1 = o.y1 ?? y;
    const cx = x + lf[0] * R * sg, cz = z + lf[2] * R * sg;
    for (let i = 1; i <= n; i++) {
      const u = i / n, a = psi + sg * A * u, l = left(a), hold = Math.min(1, Math.sin(Math.PI * u) * (o.hold || 1));
      add([cx - l[0] * R * sg, y0 + (y1 - y0) * smooth(u) + (o.lift || 0) * hold, cz - l[2] * R * sg], { ...o, bank: sg * (o.bank || 0) * hold });
    }
    psi += sg * A; x = cx - left(psi)[0] * R * sg; z = cz - left(psi)[2] * R * sg; y = y1;
  };
  // A loop of radius r: up, over upside down, and down again where it went in, moved `shift` to the left (so as to miss
  // itself on the way out).
  const loop = (r, shift) => {
    const f = fwd(psi), lf = left(psi), n = Math.round(2 * Math.PI * r / DS);
    for (let i = 1; i <= n; i++) {
      const th = 2 * Math.PI * i / n, sh = shift * (th / (2 * Math.PI) - Math.sin(th) / (2 * Math.PI));
      add([x + f[0] * r * Math.sin(th) + lf[0] * sh, y + r * (1 - Math.cos(th)), z + f[2] * r * Math.sin(th) + lf[2] * sh], { n: [-Math.sin(th) * f[0], Math.cos(th), -Math.sin(th) * f[2]], tag: 'loop' });
    }
    x += lf[0] * shift; z += lf[2] * shift;
  };
  // A roll: L along, the deck turning once right round an axis r over it (dir 1: over to the left first), so that halfway
  // along it is upside down over the axis. Eased in and out, so the turning starts and stops gently.
  const roll = (L, r, dir) => {
    const f = fwd(psi), lf = left(psi), n = Math.round(L / DS);
    for (let i = 1; i <= n; i++) {
      const u = i / n, ph = dir * 2 * Math.PI * (u - Math.sin(2 * Math.PI * u) / (2 * Math.PI)), c = Math.cos(ph), s = Math.sin(ph);
      const ax = x + f[0] * L * u, ay = y + r, az = z + f[2] * L * u;
      add([ax + r * s * lf[0], ay - r * c, az + r * s * lf[2]], { n: [-s * lf[0], c, -s * lf[2]], tag: 'roll' });
    }
    x += f[0] * L; z += f[2] * L;
  };

  // ---- down the west side, heading south (+z)
  // (Each booster says how fast it throws the toy on. The loop's is the least: what it takes to get round is that and the
  // motor, flat out, all the way up; at half throttle, or braking, it comes off. See BOOST_LOOP.)
  const booster = (back, v) => marks.boosters.push({ i: pts.length - back, v });
  add([x, y, z], {});
  straight(0.7); mark('gate'); straight(0.5);
  straight(1.4, { tag: 'boost' }); booster(14, BOOST_LOOP);
  straight(2.1);
  mark('loopIn'); loop(LOOP_R, 1.05); mark('loopOut');
  straight(3.0);
  straight(8.0, { y1: 1.3, prof: 'climb' });                                      // up onto the stands
  straight(0.6); straight(0.9, { tag: 'boost' }); booster(9, BOOST);
  // (The lips are low, 12 and 8 cm over the run up: a booster has just fired the toy on at 15 m/s, and off a steeper one it
  // flew clean over its landing. From 11 to 15.5 m/s it comes down on the landing or just past it.)
  mark('boxKick'); straight(1.5, { y1: 1.42, prof: 'kick', tag: 'kick' });
  mark('boxGap'); straight(3.4, { y1: 1.4, gap: true, prof: 'line', tag: 'gap' }); mark('boxLand');
  straight(3.6, { y1: 1.2, prof: 'land', tag: 'land' });
  straight(3.6);
  // ---- the south end: a raised corner, banked hard over
  mark('south'); arc(4.8, Math.PI, { bank: 0.85, lift: 0.25, hold: 2.2, tag: 'bank' });
  // ---- up the east side, heading north (-z)
  straight(0.4); straight(1.2, { tag: 'boost' }); booster(12, BOOST);              // (and one before the glass: out of the south corner the toy is at its own speed, short of the jump)
  mark('glassKick'); straight(1.4, { y1: 1.28, prof: 'kick', tag: 'kick' });
  mark('glassGap'); straight(3.2, { y1: 1.25, gap: true, prof: 'line', tag: 'gap' }); mark('glassLand');
  straight(3.4, { y1: 1.0, prof: 'land', tag: 'land' });
  straight(1.2, { tag: 'boost' }); booster(12, BOOST);
  mark('pretzel'); roll(5.2, 0.6, 1); roll(5.2, 0.6, -1); mark('pretzelOut');
  mark('skullIn'); straight(3.4, { tag: 'skull' }); mark('skullOut');
  straight(4.7, { y1: 0.06 });                                                  // down to the floor
  // ---- the north end: low, banked, round to the gate
  mark('north'); arc(5.325, Math.PI, { bank: 0.42, lift: 0.24, hold: 1.4, tag: 'bank' });
  pts.pop();                                                                    // (the last point is the first: a closed circuit)

  // tangents (one-sided at the ends of the track, either side of a jump), the deck's up (a piece's own, or the world's
  // up banked over), its right, and how far along
  const N = pts.length, P = new Float32Array(N * 3), T = new Float32Array(N * 3), U = new Float32Array(N * 3), B = new Float32Array(N * 3), S = new Float32Array(N + 1), gap = new Uint8Array(N), tag = [];
  for (let i = 0; i < N; i++) { P.set(pts[i].p, i * 3); gap[i] = pts[i].gap ? 1 : 0; tag.push(pts[i].tag); }
  const at = (i, k) => P[((i + N) % N) * 3 + k];
  for (let i = 0; i < N; i++) {
    const g = gap[i], gp = gap[(i - 1 + N) % N], gn = gap[(i + 1) % N];
    let a = i - 1, c = i + 1; if (g !== gn) c = i; else if (g !== gp) a = i;
    let tx = at(c, 0) - at(a, 0), ty = at(c, 1) - at(a, 1), tz = at(c, 2) - at(a, 2); const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
    T[i * 3] = tx; T[i * 3 + 1] = ty; T[i * 3 + 2] = tz;
    let nx, ny, nz;
    if (pts[i].n) { [nx, ny, nz] = pts[i].n; }
    else {
      nx = -ty * tx; ny = 1 - ty * ty; nz = -ty * tz; let m = Math.hypot(nx, ny, nz) || 1; nx /= m; ny /= m; nz /= m;
      const lx = ny * tz - nz * ty, ly = nz * tx - nx * tz, lz = nx * ty - ny * tx, cb = Math.cos(pts[i].bank), sb = Math.sin(pts[i].bank);      // (left = n x t)
      nx = nx * cb + lx * sb; ny = ny * cb + ly * sb; nz = nz * cb + lz * sb;
    }
    const d = nx * tx + ny * ty + nz * tz; nx -= d * tx; ny -= d * ty; nz -= d * tz; const m = Math.hypot(nx, ny, nz) || 1; nx /= m; ny /= m; nz /= m;
    U[i * 3] = nx; U[i * 3 + 1] = ny; U[i * 3 + 2] = nz;
    B[i * 3] = ty * nz - tz * ny; B[i * 3 + 1] = tz * nx - tx * nz; B[i * 3 + 2] = tx * ny - ty * nx;      // right = t x n
    if (i) S[i] = S[i - 1] + Math.hypot(at(i, 0) - at(i - 1, 0), at(i, 1) - at(i - 1, 1), at(i, 2) - at(i - 1, 2));
  }
  S[N] = S[N - 1] + Math.hypot(at(0, 0) - at(N - 1, 0), at(0, 1) - at(N - 1, 1), at(0, 2) - at(N - 1, 2));
  const sOf = i => S[i];
  for (const k of Object.keys(marks)) if (typeof marks[k] === 'number') marks[k] = { i: marks[k], s: sOf(marks[k]) };
  marks.boosters = marks.boosters.map(q => ({ i: q.i, s: sOf(q.i), v: q.v }));
  // The ways on: where the deck is at the floor, a stretch of it has no rail on one side, to drive on (and off) from the
  // floor. By the start gate on its right (the doorways' side), after the loop on its left (the middle of the room), and at
  // the foot of the way down from the skull, on its left. side: 1 the right of the way round (b), -1 its left; s0, s1 metres
  // from the start (s0 < 0: before it, round the end of the lap).
  const L = S[N], open = marks.openings = [
    { s0: -0.6, s1: marks.boosters[0].s - 0.4, side: 1 },      // (through the gate, short of the first booster's housing)
    { s0: marks.loopOut.s + 0.4, s1: marks.loopOut.s + 2.6, side: -1 },
    { s0: marks.north.s - 0.85, s1: marks.north.s + 0.6, side: -1 },
  ];
  const railR = new Uint8Array(N).fill(1), railL = new Uint8Array(N).fill(1);
  for (let i = 0; i < N; i++) for (const o of open) { const s = S[i], inside = (s >= o.s0 && s <= o.s1) || (s - L >= o.s0 && s - L <= o.s1); if (inside) (o.side > 0 ? railR : railL)[i] = 0; }
  // the laps: a lap is the gate to the gate by way of each of these in turn
  marks.checks = [marks.loopOut, marks.south, marks.pretzelOut, marks.north];
  return { n: N, p: P, t: T, nrm: U, b: B, s: S, len: L, gap, tag, marks, railR, railL };
}

// The floor the course needs kept clear, as rectangles across it ({ x0, x1, z0, z1 }): the deck and what holds it up, a
// margin round it, and what is about it (the loop's post, the skull on its tyre, the box jump's table, the glass's frame),
// the way from the doorways to the start, a way out from each of the other two ways on, and the floor the boxes and the
// glass come down on. For src/furnish.js (the loading dock it is fitted out as keeps off all of it) and src/toytrackroom.js.
export function trackKeep(margin = 0.45) {
  const C = buildCourse(), P = C.p, B = C.b, m = C.marks, e = LANE + RAIL_W + margin, out = [];
  for (let i = 0; i < C.n; i += 10) {
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let q = i; q <= Math.min(i + 10, C.n - 1); q++) for (const sd of [-1, 1]) { const x = P[q * 3] + B[q * 3] * e * sd, z = P[q * 3 + 2] + B[q * 3 + 2] * e * sd; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    out.push({ x0, x1, z0, z1 });
  }
  const at = q => [P[q.i * 3], P[q.i * 3 + 2]], box = (x, z, hx, hz) => out.push({ x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz });
  { const [x, z] = at(m.loopIn); box(x - 0.8, z + 0.4, 0.5, 1.6); }                                     // the loop's post, on its west side
  { const [x, z] = at(m.skullIn), [x2, z2] = at(m.skullOut); box(x, (z + z2) / 2, 1.9, 2.4); }           // the skull, its tyre and its pillars
  { const [x, z] = at(m.boxGap), [, z2] = at(m.boxLand); box(x, (z + z2) / 2, 1.2, 2.2); }              // the box jump's table
  { const [x, z] = at(m.glassGap), [, z2] = at(m.glassLand); box(x, (z + z2) / 2, 1.2, 2.2); }          // the glass's frame
  out.push({ x0: 73.9, x1: 77.2, z0: 64.9, z1: 69.6 });                                                  // from the west door onto the start
  { const [x, z] = at(m.loopOut); out.push({ x0: x, x1: x + 3.2, z0: z, z1: z + 3.2 }); }                // out from the way on after the loop
  { const [x, z] = at(m.north); out.push({ x0: x - 3.2, x1: x, z0: z - 1.4, z1: z + 1.6 }); }            // and from the one at the foot of the skull's way down
  out.push({ x0: 75.3, x1: 80.4, z0: 91.8, z1: 102.9 });                                                 // where the boxes come down
  out.push({ x0: 85.3, x1: 89.4, z0: 87.6, z1: 95.6 });                                                  // and the glass
  return out;
}
