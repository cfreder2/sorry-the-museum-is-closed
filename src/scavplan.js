// The scavengers' duct, on paper: the way the three mice go from the wrecked robot in Gallery 227 down to the vent that
// looks into Sub-level 9, and the short way back out of it.
//
// In the north-east corner of Gallery 227 (the Vili, Bamileke and Dogon room, on the second floor) a grille low in the
// east wall leads into a run of galvanised duct. Nothing of it is in the layout and none of it is a room: like the mice's
// nests (plan.js addNests) and the staff vent (src/ventplan.js) it is a few volumes to be in, floors and slopes under
// them, lids over them, and the holes in the plaster where it meets a room. It goes where the building leaves room for
// it:
//   * through the wall, under a sheet-metal boot on the corridor's side of it (the east corridor of the ring), and down
//     through that floor into the room below, which is shut (B1-92: src/shut.js; nothing is built in it);
//   * four slides, a square helter-skelter, down through that room and the gap between three of the lower level's
//     galleries, to a metre under the lower level's floor (the store twelve metres down has its ceiling at -7 m, the
//     lower level its floor at -4.6: between them is earth);
//   * a long run north and then east under the lower level, a mouse's stash off the foot of the slides, a fan in the
//     floor of the east run;
//   * a last slide to a chamber against the south wall of Sub-level 9 storage, where a barred vent 3.2 m up the wall
//     looks down into the store. The vent does not open, and nothing leads on from it;
//   * and from the chamber a ramp up to a second grille, low in the east wall of the lower level's service corridor
//     (BLL-15), through the shut room beside it (BLL-13): the short way back. That grille is shut until the toy comes
//     to it from inside.
// Every slope is the staff vent's (about 35 degrees), and can be driven up as well as slid down: the way in is a way
// out as well.
//
// planScavengers(plan), called last of all from buildPlan, works all of it out and leaves it in plan.scav; the only
// things it changes in the plan are the holes in the plaster (a wall's openings, not its stretches: nothing is hung
// differently for them). openScavengers(plan) then adds what makes it solid: volumes, floors, slopes, lids, the boot's
// sides, the two grilles (solid until src/scavengers.js opens them) and the holes in the three floors a slope goes down
// through. That is done late, by src/scavengers.js, once everything that is dealt across the building has been dealt
// (plan.stripped: the hang, the furniture, the switches, lost property, the notes, the mice's runs): until then nothing
// that looks over the plan's lists for what is in its way can find any of this, so nothing is dealt differently for it.
// (What has to be known sooner is asked of plan.scav: the floors museum.js lays, and the snow, are cut by its `wells`;
// a game saved in the duct is put down outside the grille, outsideScav, as one saved in a shut room is put outside its door.)
// src/scavengers.js draws exactly this.
// No three.js and no DOM in here: it runs in node (tools/check_layout.mjs builds the plan and walks the duct).
//
//   plan.scav = { W, H, pieces: [{ id, x0, x1, z0, z1, axis, h0, h1 }], joins (where two pieces meet), nodes, edges (the middle of the duct, as a graph),
//     mouths: [{ id, room, side, lo, hi, h, y, x, z, nx, nz, gate }], vent: { room, side, lo, hi, sill, h, x, z, y },
//     boot: { x0, x1, z0, z1, y, top }, wells, stash, fan, look (where the toy stands to look through the vent),
//     scene: { x0, x1, z0, z1, y, wreck, head, cases } (the set in Gallery 227: src/scavengers.js stands it there) }

export const SCAV = { W: 1.2, H: 0.8, TAN: 0.7, BOOT: 0.92, WALL: 0.08, SILL: 3.2, VENT: 0.56 };

// Is a point in the duct? (plan.scav's pieces, a little slack all round.)
export function inScav(plan, p, m = 0.25) {
  const S = plan.scav; if (!S) return false;
  for (const q of S.pieces) {
    if (p.x < (q.bx0 ?? q.x0) - m || p.x > (q.bx1 ?? q.x1) + m || p.z < q.z0 - m || p.z > q.z1 + m) continue;
    const f = floorOf(q, p.x, p.z); if (p.y > f - 0.5 && p.y < f + S.H + 0.4) return true;
  }
  return false;
}
// Is a point in the duct proper: past the wall, not in the stretch of a mouth that is still the room's own floor?
// (There the toy is in no room, and not out of doors either: src/main.js asks, so that nothing takes it for outside.)
export function ductAt(plan, p) {
  const S = plan.scav; if (!S || !S.open || !inScav(plan, p, 0.05)) return false;
  for (const m of S.mouths) if (Math.abs(p.z - m.z) < 0.75 && (p.x - m.x) * m.nx > -0.3 && Math.abs(p.y - plan.byId[m.room].y) < 0.5) return false;
  return true;
}
// The floor of a piece at a point (a slope runs from h0 at its low-numbered end to h1 at the other).
export function floorOf(q, x, z) {
  if (!q.axis) return q.h0;
  const t = q.axis === 'x' ? (x - q.x0) / (q.x1 - q.x0) : (z - q.z0) / (q.z1 - q.z0);
  return q.h0 + (q.h1 - q.h0) * Math.max(0, Math.min(1, t));
}

// A piece in lengths of no more than `step` along its slope (a level piece is one length): each { x0, x1, z0, z1, lo, hi },
// lo and hi the lowest and highest its floor is in that length; `lap` is how far each reaches into the next.
function lengths(q, step, lap = 0) {
  if (!q.axis) return [{ id: q.id, x0: q.x0, x1: q.x1, z0: q.z0, z1: q.z1, lo: q.h0, hi: q.h0 }];
  const a0 = q.axis === 'x' ? q.x0 : q.z0, a1 = q.axis === 'x' ? q.x1 : q.z1, n = Math.max(1, Math.ceil((a1 - a0) / step - 1e-6)), f = u => q.h0 + (q.h1 - q.h0) * (u - a0) / (a1 - a0), out = [];
  for (let i = 0; i < n; i++) {
    const u0 = Math.max(a0, a0 + (a1 - a0) * i / n - lap), u1 = Math.min(a1, a0 + (a1 - a0) * (i + 1) / n + lap), lo = Math.min(f(u0), f(u1)), hi = Math.max(f(u0), f(u1));
    out.push(q.axis === 'x' ? { id: q.id, x0: u0, x1: u1, z0: q.z0, z1: q.z1, lo, hi } : { id: q.id, x0: q.x0, x1: q.x1, z0: u0, z1: u1, lo, hi });
  }
  return out;
}

// Do two pieces meet along an edge? The stretch they share, and where: { ax (the edge is at ax = at), at, lo, hi, y }.
function touch(p, q) {
  for (const [ax, c] of [['x', 'z'], ['z', 'x']]) for (const [a, b] of [[p, q], [q, p]]) {
    if (Math.abs(a[ax + '1'] - b[ax + '0']) > 0.011) continue;
    const lo = Math.max(a[c + '0'], b[c + '0']), hi = Math.min(a[c + '1'], b[c + '1']); if (hi - lo < 0.3) continue;
    const at = a[ax + '1'], m = (lo + hi) / 2, fa = ax === 'x' ? floorOf(a, at, m) : floorOf(a, m, at), fb = ax === 'x' ? floorOf(b, at, m) : floorOf(b, m, at);
    if (Math.abs(fa - fb) < 0.2) return { ax, at, lo, hi, y: (fa + fb) / 2 };
  }
  return null;
}

export function planScavengers(plan) {
  const g = plan.byId.G227, cor = plan.byId['R2-e'], under = plan.byId['B1-92'], vault = plan.byId['X-vault'], svc = plan.byId['BLL-15'], beside = plan.byId['BLL-13'];
  const no = why => { plan.scavWhy = why; };      // (left out, and why: tools/check_layout.mjs says so)
  if (!g || !cor || !under || !vault || !svc || !beside || !under.shut || !beside.shut) return no('a room it needs is not there, or is no longer shut');
  const { W, H, TAN, BOOT, SILL, VENT } = SCAV, VH = H, r2 = v => Math.round(v * 100) / 100;
  const same = (a, b) => Math.abs(a - b) < 0.03;
  if (!same(cor.x0 - g.x1, 0.4) || !same(cor.y, g.y) || !same(svc.x1 + 0.4, beside.x0) || !same(svc.y, beside.y)) return no('the rooms are not where they were');
  // ---- where it is. The lane through the wall is 1.1 m south of the gallery's north-east corner.
  const X = g.x1, zc = g.z0 + 1.1, Y = g.y, y1 = r2(Y - 6 * TAN);            // (y1: the first landing)
  const xL = X + 6.8, xW = X + 2.3, zS = zc + 2.2;                             // the landing's west edge; the west lane; the south lane's middle
  const y2 = r2(y1 - 3.3 * TAN), y3 = r2(y2 - 2.6 * TAN), y4 = r2(y3 - 4.7 * TAN), zK = zc + 0.7, zG = zS + 3.8;
  const xK = xW + 1.8, zM = 96.2, xQ = vault.x0 + 6.1, zQ = vault.z1 + 0.4, y5 = vault.y + SILL, zO = r2(zQ + 3.7);
  const zR = zQ + 3.0, xR = svc.x1 + 2.8, hw = W / 2;
  if (!same((y4 - y5) / TAN, 3.4) || !same((svc.y - y5) / TAN, 6)) return no('the levels are not what they were');      // (the last slide and the ramp out are cut to these lengths below)
  const P = [], piece = (id, x0, x1, z0, z1, h0, h1 = h0, axis = null, o = {}) => { const q = { id, x0: r2(x0), x1: r2(x1), z0: r2(z0), z1: r2(z1), h0, h1, axis, ...o }; P.push(q); return q; };
  piece('mouth', X, X + 0.8, zc - hw, zc + hw, Y, Y, null, { bx0: X - 0.7 });
  piece('slide1', X + 0.8, xL, zc - hw, zc + hw, Y, y1, 'x', { slide: true });
  piece('landing1', xL, xL + W, zc - hw, zS + hw, y1);
  piece('slide2', xW + W, xL, zS - hw, zS + hw, y2, y1, 'x', { slide: true });
  piece('landing2', xW, xW + W, zS - hw, zS + hw, y2);
  piece('slide3', xW, xW + W, zS + hw, zG - hw, y2, y3, 'z', { slide: true });
  piece('landing3', xW, xK + W, zG - hw, zG + hw, y3);
  piece('slide4', xK, xK + W, zK, zG - hw, y4, y3, 'z', { slide: true });
  piece('north', xK, xK + W, zM + hw, zK, y4);
  piece('stashway', xK - 2.8, xK, zK - 3.7, zK - 2.5, y4);
  piece('stash', xK - 4.4, xK - 2.8, zK - 4.2, zK - 2.0, y4);
  piece('corner1', xK, xK + W, zM - hw, zM + hw, y4);
  piece('east', xK + W, xQ - hw, zM - hw, zM + hw, y4);
  piece('corner2', xQ - hw, xQ + hw, zM - hw, zM + hw, y4);
  piece('slide5', xQ - hw, xQ + hw, zO, zM - hw, y5, y4, 'z', { slide: true });
  piece('chamber', xQ - W, xQ + W, zQ, zO, y5);
  piece('ramp', xR, xQ - W, zR - hw, zR + hw, svc.y, y5, 'x');
  piece('out', svc.x1, xR, zR - hw, zR + hw, svc.y, svc.y, null, { bx0: svc.x1 - 0.7 });
  // ---- is there room for it? Each piece, a little wider and taller than it is, must be clear of every room but the three
  // it is let into: the two that are shut and never built, and the corridor's floor under the boot.
  const boot = { x0: cor.x0, x1: r2(X + 0.8 + H / TAN + 0.25), z0: zc - hw - SCAV.WALL, z1: zc + hw + SCAV.WALL, y: Y, top: Y + BOOT };
  for (const p of P) for (const q of lengths(p, 0.5)) {      // (a slope half a metre at a time: it is under one room at its head and beside another at its foot)
    const lo = q.lo - 0.25, hi = q.hi + H + 0.2, m = 0.15;
    for (const r of plan.rooms) {
      if (r === under || r === beside) continue;
      if (q.x0 - m >= r.x1 || q.x1 + m <= r.x0 || q.z0 - m >= r.z1 || q.z1 + m <= r.z0 || lo >= r.top + 0.05 || hi <= r.y - 0.05) continue;
      if (r === cor && (q.id === 'mouth' || q.id === 'slide1')) continue;      // (under the boot, and then under the floor)
      if (r === g && q.id === 'mouth') continue;
      if (r === svc && q.id === 'out') continue;
      return no(`its ${q.id} would be in ${r.id}`);      // (q.id: the piece's)
    }
  }
  // ---- the middle of it, as a graph: where the camera and the mice go
  const nodes = [], edges = [], node = (x, y, z) => nodes.push({ x: r2(x), y, z: r2(z) }) - 1;
  const chain = (pts, from = null) => { let a = from; for (const p of pts) { const b = typeof p === 'number' ? p : node(...p); if (a != null) edges.push({ a, b }); a = b; } return a; };
  const zs = zK - 3.1;      // the stash passage's middle
  const main = [[X - 0.6, Y, zc], [X + 0.8, Y, zc], [xL, y1, zc], [xL + hw, y1, zc], [xL + hw, y1, zS], [xL, y1, zS], [xW + W, y2, zS], [xW + hw, y2, zS], [xW + hw, y2, zS + hw], [xW + hw, y3, zG - hw],
    [xW + hw, y3, zG], [xK + hw, y3, zG], [xK + hw, y3, zG - hw], [xK + hw, y4, zK], [xK + hw, y4, zs]];
  const nS = chain(main), nC = chain([[xK + hw, y4, zM], [xQ, y4, zM], [xQ, y4, zM - hw], [xQ, y5, zO], [xQ, y5, zR]], nS), nV = chain([[xQ, y5, zQ + 0.3]], nC);
  chain([[xK - 3.6, y4, zs]], nS);                                                                     // the stash
  const nOut = chain([[xQ - W, y5, zR], [xR, svc.y, zR], [svc.x1 - 0.6, svc.y, zR]], nC);              // the way out
  for (const e of edges) { const a = nodes[e.a], b = nodes[e.b]; e.len = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z); }
  // ---- the holes in the plaster, and the grilles in two of them
  const mouths = [
    { id: 'scav-in', room: g.id, side: 'e', lo: zc - hw, hi: zc + hw, h: VH, y: 0, x: X, z: zc, nx: -1, nz: 0, gate: { off: false }, node: 0 },
    { id: 'scav-out', room: svc.id, side: 'e', lo: zR - hw, hi: zR + hw, h: VH, y: 0, x: svc.x1, z: zR, nx: -1, nz: 0, gate: { off: false }, node: nOut },
  ];
  const vent = { id: 'scav-vent', room: vault.id, side: 's', lo: xQ - 0.8, hi: xQ + 0.8, sill: SILL, h: VENT, x: xQ, z: vault.z1, y: y5, node: nV };
  const hole = (room, side, lo, hi, h, y, id) => {
    const wall = plan.walls.find(q => q.room === room && q.side === side); if (!wall) return false;
    if (wall.openings.some(o => o.lo < hi + 0.4 && o.hi > lo - 0.4 && o.y < y + h + 0.3 && o.y + o.h > y - 0.3)) return false;      // (a doorway there already)
    wall.openings.push({ lo, hi, h, y, door: { id, vent: true, nest: true, scav: true } }); wall.openings.sort((p, q) => p.lo - q.lo);
    return true;
  };
  if (!hole(g, 'e', mouths[0].lo, mouths[0].hi, VH, 0, 'scav-in') || !hole(cor, 'w', mouths[0].lo, mouths[0].hi, VH, 0, 'scav-boot') || !hole(svc, 'e', mouths[1].lo, mouths[1].hi, VH, 0, 'scav-out') || !hole(vault, 's', vent.lo, vent.hi, VENT, SILL, 'scav-vent')) return no('a doorway is where one of its grilles would be');
  // ---- the floors a slope goes down through: the corridor's under the boot, the shut room's at street level, and the
  // other shut room's on the lower level. (No floor is underfoot inside one of these: plan.js inWell.)
  const wells = [
    { x0: X + 0.8, x1: boot.x1 - 0.06, z0: zc - hw, z1: zc + hw, y: Y, scav: true },
    { x0: xW, x1: r2(xL - (y1 - 0.25) / TAN), z0: zS - hw, z1: zS + hw, y: 0, scav: true },
    { x0: xR, x1: r2(xR + (H + 0.1) / TAN), z0: zR - hw, z1: zR + hw, y: svc.y, scav: true },
  ];
  // ---- the set in Gallery 227 (src/scavengers.js builds it): one corner of the room, clear of every case and work there
  const scene = { room: g.id, x0: g.x1 - 7.8, x1: g.x1, z0: g.z0, z1: g.z0 + 7.4, y: Y,
    wreck: { x: g.x1 - 4.6, z: g.z0 + 3.6, yaw: 0.9 }, head: { x: g.x1 - 3.55, z: g.z0 + 4.5 },
    cases: [{ x: g.x1 - 6.6, z: g.z0 + 1.5, rot: 0.3, kind: 'smashed' }, { x: g.x1 - 2.9, z: g.z0 + 6.2, rot: -0.2, kind: 'smashed' }, { x: g.x1 - 6.3, z: g.z0 + 5.9, rot: 1.25, kind: 'toppled' }] };
  const joins = [];
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const t = touch(P[i], P[j]); if (t) joins.push({ ...t, a: P[i].id, b: P[j].id }); }
  plan.scav = { W, H, pieces: P, joins, nodes, edges, mouths, vent, boot, wells, scene, hosts: [under.id, beside.id], vault: vault.id,
    stash: { x: xK - 3.6, y: y4, z: zs }, fan: { x: r2(xK + W + 12.5), y: y4, z: zM, r: 0.42 }, look: { x: xQ, y: y5, z: zQ + 0.55 },
    levels: { top: Y, foot: y4, look: y5, out: svc.y } };
}

// What makes it solid. (Once: a plan built twice is two plans.)
export function openScavengers(plan) {
  const S = plan.scav; if (!S || S.open) return; S.open = true;
  const { H, WALL, BOOT } = SCAV, T = 0.1, me = { scav: true };
  for (const q of S.pieces) {
    const x0 = q.bx0 ?? q.x0, x1 = q.bx1 ?? q.x1;
    if (!q.axis) {
      plan.boxes.push({ x0, x1, z0: q.z0, z1: q.z1, y0: q.h0, y1: q.h0 + H, ...me });
      plan.floors.push({ x0, x1, z0: q.z0, z1: q.z1, y: q.h0, ...me });
      plan.slabs.push({ x0: q.x0, x1: q.x1, z0: q.z0, z1: q.z1, axis: null, h0: q.h0 + H + T, h1: q.h0 + H + T, thick: T, ...me });
      continue;
    }
    // A slope: the floor of it, its lid, and the air between in metre lengths, each no taller than it need be (one volume
    // from the foot to the head would reach up through whatever stands over the head of it).
    plan.surfaces.push({ skin: 'vent', vent: true, fixed: true, x0: q.x0, x1: q.x1, z0: q.z0, z1: q.z1, axis: q.axis, h0: q.h0, h1: q.h1, thick: 0.12, base: Math.min(q.h0, q.h1) - 0.12, ...me });
    plan.slabs.push({ x0: q.x0, x1: q.x1, z0: q.z0, z1: q.z1, axis: q.axis, h0: q.h0 + H + T, h1: q.h1 + H + T, thick: T, ...me });
    for (const l of lengths(q, 1, 0.5)) plan.boxes.push({ x0: l.x0, x1: l.x1, z0: l.z0, z1: l.z1, y0: l.lo, y1: l.hi + H, ...me });
  }
  // Where two pieces meet, a volume across the join: a toy is kept its own radius inside a volume, and has to be in one
  // all the way through.
  for (const t of S.joins) { const e = 0.6, y0 = t.y - e * SCAV.TAN - 0.05, y1 = t.y + H + e * SCAV.TAN; plan.boxes.push(t.ax === 'x' ? { x0: t.at - e, x1: t.at + e, z0: t.lo, z1: t.hi, y0, y1, ...me } : { x0: t.lo, x1: t.hi, z0: t.at - e, z1: t.at + e, y0, y1, ...me }); }
  for (const w of S.wells) plan.wells.push(w);
  // The boot on the corridor's side of the wall: its three sheet sides, and a lid to land on (and a ceiling from underneath).
  const B = S.boot, O = plan.obstacles;
  O.push({ x0: B.x0, x1: B.x1, z0: B.z0, z1: B.z0 + WALL, y0: B.y, y1: B.top, ...me }, { x0: B.x0, x1: B.x1, z0: B.z1 - WALL, z1: B.z1, y0: B.y, y1: B.top, ...me }, { x0: B.x1 - WALL, x1: B.x1, z0: B.z0, z1: B.z1, y0: B.y, y1: B.top, ...me });
  const lid = { skin: 'vent', fixed: true, slab: true, x0: B.x0, x1: B.x1, z0: B.z0, z1: B.z1, axis: null, h0: B.top, h1: B.top, thick: 0.06, base: B.top - 0.06, ...me };
  plan.surfaces.push(lid); plan.slabs.push(lid);
  // The grilles: each a solid leaf in its hole until it is opened (gate.off).
  for (const m of S.mouths) { const r = plan.byId[m.room]; O.push({ x0: m.x - 0.05, x1: m.x + 0.05, z0: m.lo - 0.05, z1: m.hi + 0.05, y0: r.y, y1: r.y + m.h + 0.05, gate: m.gate, ...me }); }
}

// A game saved in the duct: where to put the toy down instead, on the floor in front of the grille in Gallery 227,
// facing the room. (The duct is made solid a frame or two into play, openScavengers: a toy set down in it before that
// would be in no room at all.) Null if p is not in the duct.
export function outsideScav(plan, p) {
  const S = plan.scav; if (!S || !inScav(plan, { x: p.x, y: p.y || 0, z: p.z }, 0.1)) return null;
  const m = S.mouths[0], r = plan.byId[m.room];
  if (p.x <= m.x + 0.1 && Math.abs((p.y || 0) - r.y) < 0.5) return null;      // (in the mouth of it, on the room's own floor)
  return { x: m.x + m.nx * 1.4, y: r.y, z: m.z + m.nz * 1.4, yaw: Math.atan2(m.nx, m.nz) };
}
