// The run to the ship, on paper: what stands in the way from the blast door to the control room (src/baserun.js draws it
// and plays it). The owner, 2026-12-04: "There is a lot of just DEAD hallways, and giant empty rooms on the way ... we need
// a more interesting pathway to the ship" — and, offered a lockdown run, a blaster battle or a stunt run, "a mix". (The
// blaster went on 2026-12-05: no guns. The robots are brought down by the world instead: src/baserun.js.)
//
// The rooms are the layout's (tools/build_layout.mjs 8a: B-tunnel, B-check, B-conc, B-labA, B-bay, B-power, B-way, B-ctrl);
// nothing of them is reshaped. What is added:
//   * the tunnel: concrete barriers set across it alternately from each wall (a slalom, not 190 m of straight), two jumps
//     (a ramp over a fall of rubble, a cart's ramp over a parked cart, each with a narrow way round for a careful driver),
//     things to crash through (barrier arms, crates, strip curtains, cones), and a shutter that closes ahead;
//   * the concourse: a shutter across it past the laboratory that only the loader robot can open (by falling on it), then
//     a maze of crate stacks; the service way's door shut until the generator hall's three breakers are thrown;
//   * the service way: barriers, a ramp over rubble, a crate wall, a curtain and a second closing shutter.
// Every solid thing here is an obstacle with a gate (gate.off: not there), so that breaking it, or a shutter going up,
// takes it out of the way as the blast door's gate does. The chase robots follow `route`, a line down the middle that
// weaves round the barriers.
//
// No three.js and no DOM in here: it runs in node (tools/check_layout.mjs builds the plan).

export function addRun(plan, F) {
  const T = plan.byId['B-tunnel'], CK = plan.byId['B-check'], C = plan.byId['B-conc'], W = plan.byId['B-way'], LA = plan.byId['B-labA'], PW = plan.byId['B-power'], BAY = plan.byId['B-bay'];
  if (!T || !CK || !C || !W || !LA || !PW) return;
  const O = plan.obstacles, S = plan.surfaces, y = T.y;
  const R = F.run = { barriers: [], ramps: [], rubble: [], breakables: [], shutters: [], breakers: [], beacons: [], checkpoints: [], route: [], zones: [], props: [] };
  // a fixed thing of a room's set piece: solid, never goes, drawn by src/baserun.js by its kind
  const prop = (kind, x0, x1, z0, z1, ry, h, extra = {}) => { const o = solid({ x0, x1, z0, z1, y0: ry, y1: ry + h }); delete o.gate; R.props.push({ kind, x0, x1, z0, z1, y: ry, h, ...extra }); return o; };
  const tz0 = T.z0, tz1 = T.z1, tzm = (tz0 + tz1) / 2;
  const solid = (o, extra = {}) => { const g = { off: false }; const ob = { ...o, gate: g, run: true, ...extra }; O.push(ob); return ob; };

  // ---- the tunnel (runs +x)
  // concrete barriers across it, from one wall or the other, leaving a lane of 1.5 m
  const across = (x, from, list, ry = y, hz0 = tz0, hz1 = tz1, lane = 1.5) => {
    const z0 = from === 'n' ? hz0 : hz1 - (hz1 - hz0 - lane), z1 = from === 'n' ? hz0 + (hz1 - hz0 - lane) : hz1;
    const o = solid({ x0: x - 0.3, x1: x + 0.3, z0, z1, y0: ry, y1: ry + 0.9 }); o.gate = null; delete o.gate;      // (a barrier never goes)
    list.push({ x, z0, z1, y: ry, along: 'x' });
    return from === 'n' ? (z1 + hz1) / 2 : (hz0 + z0) / 2;      // the middle of the lane left
  };
  const rt = (x, z) => R.route.push({ x, z, y });
  const ramp = (x0, x1, z0, z1, h, axis = 'x', dir = 1, ry = y) => {
    const s = { skin: 'run', run: true, fixed: true, x0, x1, z0, z1, axis, h0: dir > 0 ? ry : ry + h, h1: dir > 0 ? ry + h : ry, thick: h };
    S.push(s); R.ramps.push({ ...s, dir, h }); return s;
  };
  // The top of a block between a kicker and its down-ramp (the rubble, the cart) is ground: a toy that comes down short lands
  // on it and drives on down the ramp. (It was only a solid block, which is no ground: a slow jump came down on it, was pushed
  // off its far end and fell through the top of the down-ramp to the floor inside it, stuck there. The owner, 2026-12-05: "when
  // you land you fall inside of a ramp".) The block stays, for the robots, its top just under the deck.
  const deck = (o, top) => { o.y1 = top - 0.04; S.push({ skin: 'run', run: true, fixed: true, deck: true, x0: o.x0, x1: o.x1, z0: o.z0, z1: o.z1, axis: 'x', h0: top, h1: top, thick: top - o.y0 }); };
  // Every other barrier of the slaloms has a kicker up to its top in front of it, across the part that blocks (the owner,
  // 2026-12-09: "a barrier, then a barrier with a ramp, then a barrier, etc."): go round it through its lane, or over it.
  // Its top is ground (deck), as the rubble's is: a toy that comes down short on it drives off the far side.
  // (The block under the deck is cut down to 0.45 m: the deck is the wall to the toy and its top the ground. Left just under the
  // deck, the block's edge caught the toy's nose at the top of the kicker and held it there, wheels spinning.)
  const hop = (x, b) => { ramp(x - 0.3 - 2.6, x - 0.3, b.z0, b.z1, 0.9); const o = O[O.length - 1]; deck(o, y + 0.9); o.y1 = y + 0.45; b.ramp = true; };
  rt(T.x0 + 1.5, tzm); rt(T.x0 + 14, tzm);
  let k = 0;
  for (const x of [138, 145, 152, 159]) { const odd = k % 2, lz = across(x, k++ % 2 ? 's' : 'n', R.barriers); if (odd) hop(x, R.barriers[R.barriers.length - 1]); rt(x - 2.4, (lz + tzm) / 2); rt(x - 0.9, lz); rt(x + 0.9, lz); rt(x + 2.4, (lz + tzm) / 2); }      // (through the lane's middle, the whole barrier's thickness)
  rt(163.5, tzm);
  // jump one: a ramp over a fall of rubble from the roof, a squeeze lane past it along the south wall
  // (A kicker 0.9 m high, a short fall of rubble and a down-ramp to land on: the toys top out near 7 m/s, and at that the old
  // 0.5 m ramp threw them into the side of 2.4 m of rubble. Driven at full throttle out of the last lane of the slalom this
  // clears it with a metre to spare and comes down on the down-ramp; a careful driver takes the squeeze lane.)
  ramp(166.2, 168.8, tz0, tz1 - 0.85, 0.9);
  { const o = solid({ x0: 169.4, x1: 171.4, z0: tz0, z1: tz1 - 0.85, y0: y, y1: y + 0.42 }); delete o.gate; R.rubble.push({ x0: o.x0, x1: o.x1, z0: o.z0, z1: o.z1, y }); deck(o, y + 0.44); }
  ramp(171.4, 174.6, tz0, tz1 - 0.85, 0.5, 'x', -1);
  rt(166, tz1 - 0.42); rt(176, tz1 - 0.42); rt(179, tzm);
  // the gauntlet: things to crash through (solid until hit hard enough, or shot)
  const brk = (kind, x0, x1, z0, z1, h, extra = {}) => { const o = solid({ x0, x1, z0, z1, y0: y, y1: y + h }, { brk: kind }); R.breakables.push({ kind, o, ...extra }); return o; };
  // A wall or stack of crates: one breakable a crate's width, across its long side, so that what the toy (or a robot) runs
  // into comes off and the rest stands. The stack is drawn whole (src/baserun.js _crateStack); each column knows its place
  // in it. (They were one: touched anywhere at speed, the whole wall went at once. The owner, 2026-12-09: "These boxes all
  // break at once as opposed to being broken and/or scattered".) Returns the columns.
  const crates = (x0, x1, z0, z1, h, ry = y) => {
    const alongZ = x1 - x0 < z1 - z0, Ln = alongZ ? z1 - z0 : x1 - x0, n = Math.max(1, Math.round(Ln / 0.62)), stack = { x0, x1, z0, z1, y: ry, h, n }, cols = [];
    for (let i = 0; i < n; i++) {
      const a = (alongZ ? z0 : x0) + Ln * i / n, b = (alongZ ? z0 : x0) + Ln * (i + 1) / n;
      const o = solid(alongZ ? { x0, x1, z0: a, z1: b, y0: ry, y1: ry + h } : { x0: a, x1: b, z0, z1, y0: ry, y1: ry + h }, { brk: 'crates' });
      R.breakables.push({ kind: 'crates', o, stack, ci: i }); cols.push(o);
    }
    return cols;
  };
  // A barrier arm is drawn 0.72 m up (src/baserunlook.js armGeos): its solid is the arm, not a wall under it, so the toy goes
  // under (the owner, 2026-12-05: "you can't go under the red tape"); a drone flying into it still breaks it.
  const arm = (x0, x1, z0, z1) => { const o = brk('arm', x0, x1, z0, z1, 0.36); o.y0 = y + 0.62; o.y1 = y + 0.8; return o; };
  const soft = (kind, x0, x1, z0, z1, h) => R.breakables.push({ kind, soft: true, o: { x0, x1, z0, z1, y0: y, y1: y + h, gate: { off: false } } });      // (not solid: it flaps or flies)
  arm(184 - 0.08, 184 + 0.08, tz0 + 0.1, tz1 - 0.1);
  crates(189.4, 190.6, tz0, tz1, 0.8);
  soft('curtain', 195.9, 196.1, tz0, tz1, 3.2);
  soft('cones', 200.6, 201.4, tz0 + 1.0, tz1 - 1.0, 0.3);
  // a quicker slalom
  rt(205, tzm);
  for (const x of [210, 216, 222]) { const odd = k % 2, lz = across(x, k++ % 2 ? 's' : 'n', R.barriers); if (odd) hop(x, R.barriers[R.barriers.length - 1]); rt(x - 2.2, (lz + tzm) / 2); rt(x - 0.9, lz); rt(x + 0.9, lz); rt(x + 2.2, (lz + tzm) / 2); }
  rt(227, tzm);
  // jump two: a maintenance cart parked in the middle, its loading ramp left down in front of it (round it either side)
  ramp(228.6, 231.2, tzm - 1.1, tzm + 1.1, 0.9);
  { const o = solid({ x0: 231.8, x1: 234.0, z0: tzm - 1.15, z1: tzm + 1.15, y0: y, y1: y + 0.55 }); delete o.gate; R.cart = { x0: o.x0, x1: o.x1, z0: o.z0, z1: o.z1, y }; deck(o, y + 0.55); }
  ramp(234.0, 237.2, tzm - 1.1, tzm + 1.1, 0.5, 'x', -1);
  rt(228, tz0 + 0.55); rt(238.5, tz0 + 0.55); rt(241, tzm);
  // a shutter that comes down ahead as you go by (and goes up again if you are left behind it)
  const shutter = (id, x0, x1, z0, z1, ry, h, along, trigger, secs, keep) => {
    const o = solid({ x0, x1, z0, z1, y0: ry, y1: ry + h }); o.gate.off = true;
    R.shutters.push({ id, o, along, h, ry, trigger, secs, keep: !!keep });
    return o;
  };
  shutter('t1', 257.85, 258.15, tz0, tz1, y, T.h || 4.6, 'x', { x: 239 }, 4.6);
  crates(271.4, 272.6, tz0, tz1, 0.8);
  arm(285 - 0.08, 285 + 0.08, tz0 + 0.1, tz1 - 0.1);
  soft('curtain', 292.9, 293.1, tz0, tz1, 3.2);
  rt(T.x1 - 0.5, tzm);

  // ---- the checkpoint room: a security queue to weave through (two belted lines across the room, each with a gap at the
  // other end), a scanner arch over the turnstile lane, an X-ray belt beside it (the owner: "more turns and winding instead
  // of big empty rooms")
  const lane = F.check ? (F.check.lane[0] + F.check.lane[1]) / 2 : 75.1;
  { const cy0 = CK.y, gA = [78.2, 81.4], gB = [68.4, 71.6];
    // (the owner, 2026-12-05: "when you run from the robot, you can't go under the red tape". The toy goes under the belt
    // and the robots cannot: the belt's solid starts 0.3 m up, under the robots' 0.6 m (src/baserun.js) and over the toy's
    // 0.12 (src/vehicles.js); each post is solid to the floor. A way out of the queue the robots must walk round.)
    const belt = (x, za, zb) => { const o = prop('belt', x - 0.06, x + 0.06, za, zb, cy0, 0.95); o.y0 = cy0 + 0.3; const D = zb - za, n = Math.max(2, Math.round(D / 1.3)); for (let i = 0; i <= n; i++) { const z = za + D * i / n; const q = solid({ x0: x - 0.12, x1: x + 0.12, z0: z - 0.12, z1: z + 0.12, y0: cy0, y1: cy0 + 0.95 }); delete q.gate; } };
    for (const [x, g] of [[CK.x0 + 4.5, gA], [CK.x0 + 9.5, gB]]) { belt(x, CK.z0 + 0.3, g[0]); belt(x, g[1], CK.z1 - 0.3); }
    if (F.check) { prop('arch', F.check.x - 1.6, F.check.x - 1.3, F.check.lane[0] - 0.55, F.check.lane[0] - 0.25, cy0, 2.3, { span: [F.check.lane[0] - 0.55, F.check.lane[1] + 0.55] }); prop('arch', F.check.x - 1.6, F.check.x - 1.3, F.check.lane[1] + 0.25, F.check.lane[1] + 0.55, cy0, 2.3, { post: true });
      prop('xray', F.check.x - 4.2, F.check.x - 1.9, F.check.lane[1] + 1.1, F.check.lane[1] + 2.0, cy0, 1.1); }
    rt(CK.x0 + 2, tzm); rt(CK.x0 + 4.5, (gA[0] + gA[1]) / 2); rt(CK.x0 + 7, (gA[0] + gB[1]) / 2); rt(CK.x0 + 9.5, (gB[0] + gB[1]) / 2); rt(CK.x0 + 12, lane); }
  rt(F.check ? F.check.x - 2 : CK.x1 - 6, lane); rt(F.check ? F.check.x + 2 : CK.x1 - 2, lane);

  // ---- the concourse (runs +x)
  const cz0 = C.z0, cz1 = C.z1, czm = (cz0 + cz1) / 2, cy = C.y;
  rt(C.x0 + 1, czm);
  // the shutter past the laboratory: shut; the loader falls on it (src/baserun.js)
  const s1x = C.x0 + 29.6;      // (where it always was, 2 m past the laboratory's old east wall: the laboratory was cut down, 2026-12-09, and the loader's lane kept its length)
  shutter('s1', s1x - 0.15, s1x + 0.15, cz0, cz1, cy, C.h || 5, 'x', null, 0, true).gate.off = false;
  // The loader: one staged set piece, the door-opener (the owner, 2026-12-07: "The forklift, like, why?"; the redesign
  // "Simplify, keep the bones"). It is parked along the north wall a little way into the concourse, off the way through,
  // facing the shut shutter down its own chevron lane by that wall. The lit bay is on the south side, before it: drive into
  // the bay and, ahead of you and in sight, it wakes, revs and charges down its lane into the shutter, and falls on it,
  // smashing it open (src/baserun.js). The way on is along the south side, past where it lies.
  const lz = cz0 + 1.55;
  // (fall: what it fills lying where it stops, on the shutter's fallen curtain, its middle on the shutter's line: from its
  // counterweight to the tips of its forks, as wide as its wheels. It was the box of the old fall, 4 m back from there: with
  // the loader stopped at the line, an invisible wall across its lane behind it. The owner, 2026-12-09.)
  R.loader = { home: { x: C.x0 + 11.1, z: lz, y: cy }, fall: { x0: s1x - 1.6, x1: s1x + 2.65, z0: cz0, z1: lz + 1.25 }, s1x,
    lane: { x0: C.x0 + 12.5, x1: s1x - 0.2, z0: cz0 + 0.15, z1: lz + 1.35 },
    bay: { x0: C.x0 + 4, x1: C.x0 + 8.8, z0: czm + 1.75, z1: cz1 - 0.05 } };
  rt(C.x0 + 6.4, cz1 - 1.5);      // (through the bay)
  // (the laboratory's two long benches and its back bench are gone: the owner, 2026-12-05, "it's giant, and repetitive". Its
  // one thing is the reaction rig in its middle: src/finalefit.js bReactionRig, src/baserooms.js.)
  rt(s1x - 4, cz1 - 1.5); rt(s1x + 2, cz1 - 1.5);
  // a maze of crate stacks: from one wall or the other, then a full wall of them to shoot or smash through
  const cr = (x, from, len) => {
    if (from === 'all') return crates(x - 0.6, x + 0.6, cz0, cz1, 1.0);
    const z0 = from === 'n' ? cz0 : cz1 - len, z1 = from === 'n' ? cz0 + len : cz1;
    const cols = crates(x - 0.6, x + 0.6, z0, z1, 1.0); for (const o of cols) o.stack = true; return cols;      // (a stack from one wall: robots go round it)
  };
  const mz = s1x + 8;
  cr(mz, 'n', 4.6); rt(mz - 2, czm + 1.6); rt(mz, cz1 - 1.1);
  cr(mz + 7, 's', 4.6); rt(mz + 5, czm - 1.6); rt(mz + 7, cz0 + 1.1);
  cr(mz + 14, 'all'); rt(mz + 14, czm);
  cr(mz + 21, 'n', 4.6); rt(mz + 21, cz1 - 1.1);
  cr(mz + 28, 's', 4.6); rt(mz + 28, cz0 + 1.1);
  cr(mz + 35, 'all'); rt(mz + 35, czm);
  arm(mz + 41 - 0.08, mz + 41 + 0.08, cz0 + 0.1, cz1 - 0.1);
  // the service way's door: shut until the generator hall's breakers are thrown
  const wd = plan.doors.find(d => (d.a === 'B-conc' && d.b === W.id) || (d.b === 'B-conc' && d.a === W.id));
  if (wd) {
    shutter('s2', wd.x0 - 0.1, wd.x1 + 0.1, wd.z0, wd.z1 + 0.15, wd.y, wd.h, 'z', null, 0, true).gate.off = false;
    rt((wd.x0 + wd.x1) / 2, czm); rt((wd.x0 + wd.x1) / 2, wd.z1 + 1);
  }
  // three breakers on the generator hall's walls (shot, or driven into)
  R.breakers = [
    { x: PW.x0 + 0.12, z: PW.z0 + (PW.z1 - PW.z0) * 0.35, y: PW.y + 1.4, nx: 1, nz: 0 },
    { x: (PW.x0 + PW.x1) / 2, z: PW.z0 + 0.12, y: PW.y + 1.4, nx: 0, nz: 1 },
    { x: PW.x1 - 0.12, z: PW.z0 + (PW.z1 - PW.z0) * 0.55, y: PW.y + 1.4, nx: -1, nz: 0 },
  ];
  R.power = { room: PW.id, x0: PW.x0, x1: PW.x1, z0: PW.z0, z1: PW.z1, y: PW.y };
  // the generator hall: a turbine set in the middle of it, humming, two transformers beside it: round it to the breakers
  { const cx = (PW.x0 + PW.x1) / 2, cz = (PW.z0 + PW.z1) / 2;
    prop('turbine', cx - 3.4, cx + 3.4, cz - 1.3, cz + 1.3, PW.y, 2.8);
    prop('xformer', cx - 2.0, cx - 0.6, cz + 2.4, cz + 3.6, PW.y, 1.8); prop('xformer', cx + 0.6, cx + 2.0, cz - 3.6, cz - 2.4, PW.y, 1.8); }

  // ---- the service way (runs +z)
  const wx0 = W.x0, wx1 = W.x1, wxm = (wx0 + wx1) / 2, wy = W.y;
  const acrossZ = (z, from, lane = 2.0) => {
    const x0 = from === 'w' ? wx0 : wx1 - (wx1 - wx0 - lane), x1 = from === 'w' ? wx0 + (wx1 - wx0 - lane) : wx1;
    const o = solid({ x0, x1, z0: z - 0.3, z1: z + 0.3, y0: wy, y1: wy + 0.9 }); delete o.gate;
    R.barriers.push({ z, x0, x1, y: wy, along: 'z' });
    return from === 'w' ? (x1 + wx1) / 2 : (wx0 + x0) / 2;
  };
  { const lx = acrossZ(W.z0 + 13, 'w'); rt(lx, W.z0 + 12.1); rt(lx, W.z0 + 13.9); }
  { const lx = acrossZ(W.z0 + 21, 'e'); rt(lx, W.z0 + 20.1); rt(lx, W.z0 + 21.9); }
  rt(wxm, W.z0 + 26);
  ramp(wx0, wx1 - 1.0, W.z0 + 29, W.z0 + 31.6, 0.9, 'z');
  { const o = solid({ x0: wx0, x1: wx1 - 1.0, z0: W.z0 + 32.2, z1: W.z0 + 34.2, y0: wy, y1: wy + 0.42 }); delete o.gate; R.rubble.push({ x0: o.x0, x1: o.x1, z0: o.z0, z1: o.z1, y: wy }); deck(o, wy + 0.44); }
  ramp(wx0, wx1 - 1.0, W.z0 + 34.2, W.z0 + 37.4, 0.5, 'z', -1);
  rt(wx1 - 0.5, W.z0 + 28.5); rt(wx1 - 0.5, W.z0 + 37.5); rt(wxm, W.z0 + 40);
  { const z = W.z0 + 44; crates(wx0, wx1, z - 0.6, z + 0.6, 1.0, wy); }
  R.breakables.push({ kind: 'curtain', soft: true, o: { x0: wx0, x1: wx1, z0: W.z0 + 52.9, z1: W.z0 + 53.1, y0: wy, y1: wy + 3.2, gate: { off: false } } });
  shutter('t2', wx0, wx1, W.z1 - 6.15, W.z1 - 5.85, wy, W.h || 5, 'z', { z: W.z0 + 38 }, 5.0);
  rt(wxm, W.z1 - 0.6);

  // ---- where you are put back, and which robots belong where
  const cp = (id, x, z, ry, yaw) => R.checkpoints.push({ id, x, z, y: ry, yaw });
  cp('tunnel', T.x0 + 5, tzm, y, Math.PI / 2);
  cp('check', CK.x0 + 3, tzm, y, Math.PI / 2);
  cp('lab', C.x0 + 1.8, czm + 0.6, cy, Math.PI / 2);      // (just inside the concourse, before the lit bay: the loader still to come)
  cp('crates', s1x + 3, czm, cy, Math.PI / 2);
  cp('power', wd ? (wd.x0 + wd.x1) / 2 - 4 : C.x1 - 16, czm, cy, Math.PI / 2);
  cp('way', wxm, W.z0 + 4, wy, 0);
  // the route's length along it, for the robots
  let s = 0; R.route.forEach((p, i) => { if (i) s += Math.hypot(p.x - R.route[i - 1].x, p.z - R.route[i - 1].z); p.s = s; });
  R.length = s;
  R.ctrl = 'B-ctrl'; R.beaconY = y + 3.6;
  for (let x = T.x0 + 12; x < T.x1 - 4; x += 24) R.beacons.push({ x, z: tz0 + 0.06, y: y + 3.3, nx: 0, nz: 1 });
  for (let x = C.x0 + 8; x < C.x1 - 4; x += 20) R.beacons.push({ x, z: cz0 + 0.06, y: cy + 3.6, nx: 0, nz: 1 });
  for (let z = W.z0 + 8; z < W.z1 - 4; z += 18) R.beacons.push({ x: wx0 + 0.06, z, y: wy + 3.6, nx: 1, nz: 0 });
  if (BAY) R.bay = BAY.id;
}
