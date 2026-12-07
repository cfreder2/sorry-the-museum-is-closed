// Out of van Gogh's The Bedroom (Gallery 241): one of the two yellow rush-seated chairs, walking on its four legs.
//
// It is the show's chair (src/life/28560-bedroom.js), the one that waddles over to stand by the bed: the same members in
// the same places (a ladder back of three slats on two uprights leaning a little back, a rush seat, four legs and their
// stretchers), the same yellow, rush and dark line, made half as big again so that it stands 0.5 m to the top of its
// back and is known across a room from a toy's height. Out here it is his drawing of it rather than a model: five flat
// painted cards set where the parts of a chair are (the back, the front, the two sides and the seat), as the show's
// furniture is a cut-out until it lands. Each is painted in his manner: flat yellow, broken into short strokes along
// each member, a darker side, and his thick dark outline round every rail and leg; the seat is rush in four woven
// triangles meeting in a cross, as on the chair in the picture.
//
// It walks as a heavy chair is walked: rocked up onto the legs of one side, swung a little forward on them, set down,
// and rocked onto the other; turned round the same way, a step at a time. Its one habit: a chair belongs against a
// wall. Now and then it goes and stands against a bare one, its back to it, turning round first and shuffling back the
// last of the way; and in a robot's lamp it does it at once, backing up to the nearest bare wall (never beside a picture
// or in a doorway) and standing there, quite still, like any chair. Where it has been, each foot it sets down leaves a
// dash of his bedroom floor, the green and pale rose of his boards, which lasts a while: follow them and it is at the end
// of them. It never comes up to the toy and looks at nothing (it has no face); driven after, it waddles home ahead of the
// toy and goes in under its picture by itself, and sent home by a lamp it folds flat as it comes apart, as the show's
// furniture folds to go back in.
//
// It keeps out of 243, where Monet's wheatstack is about (avoid, below), and its 4.5 m from Gauguin's Arlésiennes
// (src/escapes.js, QUIET_WORKS). One draw call, ten triangles (and the marks every escapee shares); its
// sheet is painted in small steps of a few milliseconds when it first comes near.
// It is only the chair: the bed, the coverlet and the other chair stay in the show, and nothing of his own (the smock,
// the hat, the pictures on his wall) leaves the room.

import * as THREE from 'three';
import { escapeFor, CELL } from './kit.js';
import { rng, protectArt, roamGuard } from '../paintlife.js';
import { roomAt } from '../plan.js';
import { clearAt, lineClear, sight } from '../guardplan.js';

// The show's chair, in its own metres (src/life/28560-bedroom.js), made this much bigger: 0.5 m to the top of its back.
const K = 0.5 / 0.32;
const XL = 0.062 * K, ZF = 0.055 * K, LEGW = 0.03, TILT = 0.06;            // the legs: across, front and back; how wide; the back's lean
const TOP = 0.32 * K;                                                        // the top of the uprights
const SEAT = { y0: 0.125 * K, y1: 0.152 * K, x: 0.072 * K, z: 0.064 * K };   // the seat: its frame's foot, its top, half across, half deep
const SLATS = [0.2 * K, 0.245 * K, 0.29 * K], SLAT_H = 0.024 * K;           // the ladder back
const BACKZ = y => -ZF - y * Math.tan(TILT);                                 // the back's plane, at height y
const HUG = ZF + TOP * Math.tan(TILT) + LEGW / 2 + 0.025;                    // its middle from a wall it stands against
// how it goes
const ROLL = 0.12, WOB = 0.06;          // how far it rocks onto two legs (rad), and swings forward on them
const STEP_T = 0.3;                     // a step's time, rocking in place
const TURN = 3.0;                       // turning round (rad/s)
const BACK_V = 0.4;                     // backing up to a wall (m/s)
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const clamp01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const _m = new THREE.Matrix4(), _t = new THREE.Matrix4();

// ------------------------------------------------------------------ his drawing of it --
// The sheet: four cards in it (the back, a side, the front, the seat), each a drawing in the chair's own metres.
const P = 920, SW = 768, SH = 512;
const LIT = 1, GLOW = 0.5;      // how much of the room's light it takes, and how much it glows in itself
const CARDS = {
  back: { u0: -0.13, u1: 0.13, v0: 0, v1: 0.53, L: 6, B: 500 },
  side: { u0: -0.14, u1: 0.12, v0: 0, v1: 0.53, L: 262, B: 500 },      // (u is z: the front of the chair to the right)
  front: { u0: -0.13, u1: 0.13, v0: 0, v1: 0.265, L: 518, B: 250 },
  seat: { u0: -0.13, u1: 0.13, v0: -0.13, v1: 0.13, L: 518, B: 506 },   // (u is x, v is z: the front at the top)
};
const uvOf = (c, u, v) => [(c.L + (u - c.u0) * P) / SW, 1 - (c.B - (v - c.v0) * P) / SH];

// The drawing, a step at a time (a generator: each yield is a place to stop). col: the show's colours, as sRGB.
function* drawSheet(g, col, R) {
  const LINE = 0.0068;
  const on = c => g.setTransform(P, 0, 0, -P, c.L - c.u0 * P, c.B + c.v0 * P);
  const j = () => (R() - 0.5) * 0.0014;
  // A rail or a leg from (x0, y0) to (x1, y1), w across: flat yellow, his short strokes along it, a darker side, his line.
  const rod = (x0, y0, x1, y1, w, { cap0 = 0.5, cap1 = 0.5, rush = false } = {}) => {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, nx = -uy, ny = ux, h = w / 2;
    const path = () => {
      g.beginPath();
      const a = [x0 + nx * h + j(), y0 + ny * h + j()], b = [x1 + nx * h + j(), y1 + ny * h + j()], c = [x1 - nx * h + j(), y1 - ny * h + j()], d = [x0 - nx * h + j(), y0 - ny * h + j()];
      // (each end rounded by `cap` of its half-width: 0 cut square, 1 a round end standing out past it)
      const e0 = h * cap0, e1 = h * cap1;
      g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]);
      g.quadraticCurveTo(b[0] + ux * e1, b[1] + uy * e1, x1 + ux * e1, y1 + uy * e1);
      g.quadraticCurveTo(c[0] + ux * e1, c[1] + uy * e1, c[0], c[1]);
      g.lineTo(d[0], d[1]);
      g.quadraticCurveTo(d[0] - ux * e0, d[1] - uy * e0, x0 - ux * e0, y0 - uy * e0);
      g.quadraticCurveTo(a[0] - ux * e0, a[1] - uy * e0, a[0], a[1]);
      g.closePath();
    };
    path(); g.fillStyle = rush ? col.rush : col.cy; g.fill();
    g.save(); path(); g.clip();
    // the darker side, laid on in strokes too
    g.lineCap = 'round';
    const shadeSide = -1, light = rush ? [col.rushL, col.rush, col.rushG] : [col.cyL, col.cy, col.cyL2], dark = rush ? [col.rushD, col.rushG] : [col.cyD, col.cyD2];
    for (let s = 0; s < len; s += 0.008) {
      for (let q = 0; q < 2; q++) {
        const o = shadeSide * h * (0.55 + 0.35 * R()), t = s + R() * 0.01, l = 0.012 + 0.014 * R();
        g.strokeStyle = dark[Math.floor(R() * dark.length)]; g.lineWidth = 0.0035 + 0.0025 * R();
        g.beginPath(); g.moveTo(x0 + ux * t + nx * o, y0 + uy * t + ny * o); g.lineTo(x0 + ux * (t + l) + nx * (o + j()), y0 + uy * (t + l) + ny * (o + j())); g.stroke();
      }
      const n = Math.max(1, Math.round(w / 0.009));
      for (let q = 0; q < n; q++) {
        const o = (R() * 1.5 - 0.6) * h, t = s + R() * 0.008, l = 0.012 + 0.018 * R(), a = (R() - 0.5) * 0.12;
        g.strokeStyle = light[Math.floor(R() * light.length)]; g.lineWidth = 0.0028 + 0.0022 * R();
        const ex = ux * Math.cos(a) - uy * Math.sin(a), ey = ux * Math.sin(a) + uy * Math.cos(a);
        g.beginPath(); g.moveTo(x0 + ux * t + nx * o, y0 + uy * t + ny * o); g.lineTo(x0 + ux * t + nx * o + ex * l, y0 + uy * t + ny * o + ey * l); g.stroke();
      }
    }
    g.restore();
    path(); g.strokeStyle = col.ink; g.lineWidth = LINE; g.lineJoin = 'round'; g.stroke();
  };
  // The rush of the seat seen on edge (front, back or side): a puffed band of twisted rush between a and b, over its frame.
  const band = (a, b) => {
    const y0 = SEAT.y0 + 0.002, y1 = SEAT.y1, puff = 0.008;
    const path = () => {
      g.beginPath(); g.moveTo(a, y0 + 0.004 + j());
      g.quadraticCurveTo(a - 0.008, (y0 + y1) / 2, a + 0.004, y1 + j());
      g.quadraticCurveTo((a + b) / 2, y1 + puff * 2 + j(), b - 0.004, y1 + j());
      g.quadraticCurveTo(b + 0.008, (y0 + y1) / 2, b, y0 + 0.004 + j());
      g.quadraticCurveTo((a + b) / 2, y0 - 0.004 + j(), a, y0 + 0.004);
      g.closePath();
    };
    path(); g.fillStyle = col.rush; g.fill();
    g.save(); path(); g.clip(); g.lineCap = 'round';
    // twisted rush: short slanting strokes in a row, light on the top, the darker under it
    for (let x = a - 0.006; x < b + 0.006; x += 0.0065) {
      for (let q = 0; q < 3; q++) {
        const y = y0 + (y1 - y0 + puff) * (q / 3 + R() * 0.2), lift = 0.012 + 0.006 * R();
        g.strokeStyle = q === 0 ? (R() < 0.6 ? col.rushD : col.rushG) : (R() < 0.55 ? col.rushL : col.rush); g.lineWidth = 0.003 + 0.002 * R();
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + 0.006 + j(), y + lift); g.stroke();
      }
    }
    g.restore();
    path(); g.strokeStyle = col.ink; g.lineWidth = LINE; g.lineJoin = 'round'; g.stroke();
  };

  g.clearRect(0, 0, SW, SH);
  // ---- the back: its stretcher, the seat's back edge, the three slats, the two uprights
  on(CARDS.back);
  rod(-XL, 0.09, XL, 0.09, 0.022); yield;
  band(-SEAT.x + 0.004, SEAT.x - 0.004); yield;
  for (let i = 0; i < 3; i++) {
    const y = SLATS[i], hh = i === 2 ? SLAT_H * 1.3 : SLAT_H;
    rod(-XL, y + (i === 2 ? 0.004 : 0), XL, y + (i === 2 ? 0.004 : 0), hh, { cap0: 0.2, cap1: 0.2 }); yield;
  }
  for (const s of [-1, 1]) { rod(s * XL, 0, s * XL, TOP, LEGW, { cap0: 0, cap1: 1 }); yield; }
  // ---- a side: two stretchers, the seat's side, the front leg and the back leg (leaning back)
  on(CARDS.side);
  for (const y of [0.078, 0.14]) { rod(BACKZ(y), y, ZF, y, 0.02); yield; }
  band(-SEAT.z - 0.002, SEAT.z + 0.002); yield;
  rod(ZF, 0, ZF, SEAT.y1 + 0.008, LEGW, { cap0: 0, cap1: 1 }); yield;
  rod(BACKZ(0), 0, BACKZ(TOP), TOP, LEGW, { cap0: 0, cap1: 1 }); yield;
  // ---- the front: two stretchers, the seat's front edge, the two front legs with their round tops over the rush
  on(CARDS.front);
  for (const y of [0.05, 0.115]) { rod(-XL, y, XL, y, 0.02); yield; }
  band(-SEAT.x, SEAT.x); yield;
  for (const s of [-1, 1]) { rod(s * XL, 0, s * XL, SEAT.y1 + 0.008, LEGW, { cap0: 0, cap1: 1 }); yield; }
  // ---- the seat from above: rush in four woven triangles meeting in a cross, the posts at its corners
  on(CARDS.seat);
  const X = SEAT.x, Z = SEAT.z, edge = () => {
    g.beginPath(); g.moveTo(-X, -Z); g.quadraticCurveTo(0, -Z - 0.01, X, -Z); g.quadraticCurveTo(X + 0.01, 0, X, Z);
    g.quadraticCurveTo(0, Z + 0.01, -X, Z); g.quadraticCurveTo(-X - 0.01, 0, -X, -Z); g.closePath();
  };
  edge(); g.fillStyle = col.rush; g.fill();
  g.save(); edge(); g.clip(); g.lineCap = 'round';
  const corners = [[-X, -Z], [X, -Z], [X, Z], [-X, Z]];
  for (let e = 0; e < 4; e++) {
    const A = corners[e], Bq = corners[(e + 1) % 4];
    g.save(); g.beginPath(); g.moveTo(A[0] * 1.2, A[1] * 1.2); g.lineTo(Bq[0] * 1.2, Bq[1] * 1.2); g.lineTo(0, 0); g.closePath(); g.clip();
    // strokes along this edge, row on row in to the middle, as the rush is wound
    for (let f = 0.02; f < 1; f += 0.075) {
      const ax = A[0] * (1 - f), az = A[1] * (1 - f), bx = Bq[0] * (1 - f), bz = Bq[1] * (1 - f), L = Math.hypot(bx - ax, bz - az);
      for (let s = 0; s < L; s += 0.016 + 0.008 * R()) {
        const t0 = s / L, t1 = Math.min(1, (s + 0.014 + 0.01 * R()) / L);
        g.strokeStyle = f > 0.7 ? (R() < 0.6 ? col.rushD : col.rushG) : (R() < 0.45 ? col.rushL : R() < 0.6 ? col.rush : col.rushG); g.lineWidth = 0.004 + 0.003 * R();
        g.beginPath(); g.moveTo(ax + (bx - ax) * t0 + j(), az + (bz - az) * t0 + j()); g.lineTo(ax + (bx - ax) * t1 + j(), az + (bz - az) * t1 + j()); g.stroke();
      }
    }
    g.restore();
  }
  // the cross where the four meet: darker, a little broken
  g.strokeStyle = col.rushD; g.lineWidth = 0.004;
  for (const [cx, cz] of corners) { g.beginPath(); g.moveTo(cx * 0.92, cz * 0.92); g.lineTo(cx * 0.06 + j(), cz * 0.06 + j()); g.stroke(); }
  g.restore();
  edge(); g.strokeStyle = col.ink; g.lineWidth = LINE; g.lineJoin = 'round'; g.stroke();
  // the posts at the corners (the front legs' round tops, the back uprights going up through)
  for (const [cx, cz] of [[-XL, ZF], [XL, ZF], [-XL, BACKZ(SEAT.y1)], [XL, BACKZ(SEAT.y1)]]) {
    g.beginPath(); g.arc(cx, cz, LEGW / 2, 0, Math.PI * 2); g.fillStyle = col.cy; g.fill();
    g.beginPath(); g.arc(cx - 0.003, cz - 0.003, LEGW / 4, 0, Math.PI * 2); g.fillStyle = col.cyL; g.fill();
    g.beginPath(); g.arc(cx, cz, LEGW / 2, 0, Math.PI * 2); g.strokeStyle = col.ink; g.lineWidth = LINE; g.stroke();
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
}

// The five cards, where the parts of a chair are (chair-local: x across, y up, z forward, on the floor under its seat).
function cardGeometry() {
  const pos = [], uv = [];
  const quad = (c, at) => {      // at(u, v) -> [x, y, z]
    const q = [[c.u0, c.v0], [c.u1, c.v0], [c.u1, c.v1], [c.u0, c.v0], [c.u1, c.v1], [c.u0, c.v1]];
    for (const [u, v] of q) { pos.push(...at(u, v)); uv.push(...uvOf(c, u, v)); }
  };
  quad(CARDS.back, (u, v) => [u, v, BACKZ(v)]);
  quad(CARDS.front, (u, v) => [u, v, ZF]);
  quad(CARDS.side, (u, v) => [XL, v, u]);
  quad(CARDS.side, (u, v) => [-XL, v, u]);
  quad(CARDS.seat, (u, v) => [u, SEAT.y1 + 0.001, v]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();      // (each card's own, from its winding: both its faces are lit as they face the eye)
  return g;
}
// The cards' paint: his colours lit by the room, glowing a little in themselves (the galleries are dark at night), cut out
// by the drawing's own edge; uGone (0 to 1) for coming apart, as the kit's paint does.
function cardPaint(map) {
  const m = new THREE.MeshStandardMaterial({ map, roughness: 0.82, metalness: 0, emissive: 0xffffff, emissiveIntensity: GLOW, side: THREE.DoubleSide, alphaTest: 0.5 });
  m.color.setScalar(LIT);      // (his yellow stays yellow under the gallery's lamps: not washed to cream)
  const u = m.userData.u = { uGone: { value: 0 } };
  m.onBeforeCompile = sh => {
    sh.uniforms.uGone = u.uGone;
    sh.fragmentShader = 'uniform float uGone;\n' + sh.fragmentShader
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance *= diffuseColor.rgb;')
      .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\n  if (uGone > 0.0) { vec2 gq = floor(gl_FragCoord.xy / 2.0); if (fract(sin(dot(gq, vec2(12.9898, 78.233))) * 43758.5453) < uGone * 1.02) discard; }');
  };
  m.customProgramCacheKey = () => 'escape-chair';
  return m;
}
// ------------------------------------------------------------------ a wall to stand against --
// The bare walls of room r: a place against one, its back to it, as a chair is put away. Never by a door, under or
// beside a picture (nor along a wall of pictures if a bare one will do), near a quiet work, or where anything stands.
// pick(wall, along) -> a score (lower is better) or null to pass it by.
// -> { ox, oz (open floor in front: where its record stands), hx, hz (where the chair stands), nx, nz (out of the wall), yaw }
function wallSpot(E, k, g, r, cands) {
  const Pl = k.plan, fy = E.y, F = k.G.escapes, need = E.spec.need || 0.42;
  // (only what is in or at the edge of this room is looked at, once, not the whole building for every place tried)
  const inR = (x0, x1, z0, z1) => x0 < r.x1 + 1 && x1 > r.x0 - 1 && z0 < r.z1 + 1 && z1 > r.z0 - 1;
  const doors = Pl.doors.filter(d => (d.a === r.id || d.b === r.id) && Math.abs(d.y - fy) <= 0.5);
  const things = Pl.obstacles.filter(o => o.y0 < fy + 0.6 && o.y1 > fy + 0.05 && inR(o.x0, o.x1, o.z0, o.z1)).map(o => [o.x0, o.x1, o.z0, o.z1]);
  for (const q of Pl.surfaces) { if (q.hill || q.roof || !inR(q.x0, q.x1, q.z0, q.z1)) continue; const top = Math.max(q.h0, q.h1), bot = q.thick ? Math.min(q.h0, q.h1) - q.thick : q.base || 0; if (top > fy + 0.05 && bot < fy + 0.6) things.push([q.x0, q.x1, q.z0, q.z1]); }
  const arts = k.museum.arts.filter(a => a.room === r.id && a.nx != null && !a.obj);
  let best = null;
  for (const c of cands) {
    const w = c.w, u = c.u;
    if (u < w.a0 + 0.42 || u > w.a1 - 0.42) continue;
    const wx = w.x != null ? w.x : u, wz = w.z != null ? w.z : u;
    // its footing: the floor from the wall out to 0.7 m, 0.45 m either side
    const ax = w.x != null, b0x = ax ? Math.min(wx, wx + w.nx * 0.7) : u - 0.45, b1x = ax ? Math.max(wx, wx + w.nx * 0.7) : u + 0.45;
    const b0z = ax ? u - 0.45 : Math.min(wz, wz + w.nz * 0.7), b1z = ax ? u + 0.45 : Math.max(wz, wz + w.nz * 0.7);
    let bad = false;
    for (const d of doors) if (d.x0 - 0.3 < b1x && d.x1 + 0.3 > b0x && d.z0 - 0.3 < b1z && d.z1 + 0.3 > b0z) { bad = true; break; }
    if (bad) continue;
    for (const o of things) if (o[0] < b1x && o[1] > b0x && o[2] < b1z && o[3] > b0z) { bad = true; break; }
    if (bad) continue;
    // pictures on this wall: never under or beside one; and a bare wall is better than a wall of them
    let many = 0;
    for (const a of arts) {
      if (Math.abs(a.nx - w.nx) > 0.05 || Math.abs(a.nz - w.nz) > 0.05) continue;
      if (Math.abs((a.x - wx) * w.nx + (a.z - wz) * w.nz) > 0.4) continue;
      const lat = ax ? a.z - u : a.x - u;
      if (Math.abs(lat) < (a.w || 0.5) / 2 + 0.9) { bad = true; break; }
      if (Math.abs(lat) < 7) many++;
    }
    if (bad) continue;
    const hx = wx + w.nx * HUG, hz = wz + w.nz * HUG;
    if (F && F._quietNear && F._quietNear(hx, hz, fy)) continue;
    // where its record stands: the nearest open floor straight out from it
    let ox = 0, oz = 0, ok = false;
    for (let dd = 0.3; dd <= 1.1; dd += 0.05) { ox = wx + w.nx * dd; oz = wz + w.nz * dd; if (clearAt(g, ox, oz) >= need) { const rr = roomAt(Pl, ox, oz, fy + 0.5); ok = !!rr && rr.id === r.id; break; } }
    if (!ok) continue;
    const s = c.pick(w, u, hx, hz, ox, oz, many);
    if (s == null || (best && s >= best.s)) continue;
    best = { s, ox, oz, hx, hz, nx: w.nx, nz: w.nz, yaw: Math.atan2(w.nx, w.nz) };
  }
  return best;
}
const walls = r => [
  { x: r.x0, nx: 1, nz: 0, a0: r.z0, a1: r.z1 }, { x: r.x1, nx: -1, nz: 0, a0: r.z0, a1: r.z1 },
  { z: r.z0, nx: 0, nz: 1, a0: r.x0, a1: r.x1 }, { z: r.z1, nx: 0, nz: -1, a0: r.x0, a1: r.x1 },
];

escapeFor(28560, {
  name: 'the chair', tag: 'CHAIR',
  line: 'A chair is out.',
  back: 'The chair is home.',
  avoid: ['G243'],      // (Monet's wheatstack is about in 243: it is left to it)
  count: 1, speed: 0.26, herd: 0.46, radius: 0.5, height: 0.52, need: 0.36, rest: [4, 9], react: 'still', hold: 5.5, chips: 30,
  colors: ['#dcae3c', '#b8862a', '#ecc85a', '#c9a548', '#a8883a', '#4e3c16', '#80aa90'],
  // his short strokes, laid along the way it goes
  mark: { cell: CELL.wet, w: [0.012, 0.02], long: [2.2, 3.2], turn: 0, jit: 0.5 },
  parts(E) {
    const B = E.build, Q = this._parts || (this._parts = [{ x: 0, y: 0, z: 0, r: 0.15, ry: 0.13 }, { x: 0, y: 0, z: 0, r: 0.12, ry: 0.11 }]);
    const x = B && B.bx != null ? B.bx : E.x, z = B && B.bz != null ? B.bz : E.z, yw = B && B.yaw != null ? B.yaw : E.yaw;
    Q[0].x = x; Q[0].y = E.y + 0.15; Q[0].z = z;
    Q[1].x = x - Math.sin(yw) * 0.1; Q[1].y = E.y + 0.39; Q[1].z = z - Math.cos(yw) * 0.1;
    return Q;
  },

  // Somewhere to go and stand: now and then, against a bare wall of one of its rooms.
  where(E, k, g) {
    if (Math.random() < 0.35) return null;
    const A = (E.allow && E.allow.length ? E.allow : g.rooms), id = A.includes(E.room) && Math.random() < 0.5 ? E.room : A[Math.floor(Math.random() * A.length)], r = k.plan.byId[id];
    if (!r) return null;
    const cands = [];
    for (const w of walls(r)) for (let i = 0; i < 4; i++) cands.push({ w, u: w.a0 + 0.5 + Math.random() * (w.a1 - w.a0 - 1), pick: (w, u, hx, hz, ox, oz, many) => many * 1.5 + Math.random() * 2 });
    const s = wallSpot(E, k, g, r, cands);
    E.chairPend = s; return s ? { x: s.ox, z: s.oz } : null;
  },

  // A robot's lamp on it: it backs up to the nearest bare wall and stands there. (Its record goes with it, so that the
  // lamp and the guard follow it.)
  helper(E, dt, k, F) {
    const B = E.build; if (!B || B.bx == null) return;
    const lit = !!E.by && E.lit > 0.02;
    if (lit && !B.lamp) {
      B.lamp = true; E.chairPend = null; E.pn = 0; E.led = 0; E.rest = Math.max(E.rest, 7 + 6 * Math.random());
      if (!(B.wall && B.atWall)) {
        // (a wall it can back up to and still be in the lamp: it stands there like any chair, and is seen to)
        const g = F._grid(E), r = roomAt(k.plan, B.bx, B.bz, E.y + 0.5), cands = [], lb = E.by;
        let s = null;
        if (g && r) {
          for (const w of walls(r)) { const p = w.x != null ? B.bz : B.bx; for (const o of [0, -0.4, 0.4, -0.8, 0.8, -1.2, 1.2, -1.6, 1.6]) cands.push({ w, u: p + o, pick: (w, u, hx, hz, ox, oz, many) => { const d = Math.hypot(hx - B.bx, hz - B.bz); return d > 1.8 || !lineClear(g, E.x, E.z, ox, oz, Math.max(0.1, Math.min(E.spec.need, clearAt(g, E.x, E.z)) * 0.9)) || (lb && lb.g && !sight(lb.g, lb.x, lb.z, ox, oz, true)) ? null : d + many * 0.6; } }); }
          s = wallSpot(E, k, g, r, cands);
        }
        B.wall = s; B.why = s ? 'lamp' : null; B.atWall = false;
      }
    } else if (!lit && E.lit <= 0.001) B.lamp = false;
    // (the record walks to its open place before the wall while the chair backs; then it stays there)
    if (lit && B.wall && B.why === 'lamp' && (B.backing || B.atWall)) {
      const dx = B.wall.ox - E.x, dz = B.wall.oz - E.z, d = Math.hypot(dx, dz);
      if (d > 0.003) { const st = Math.min(d, BACK_V * 1.2 * dt); E.x += dx / d * st; E.z += dz / d * st; }
    }
  },

  async build(E, L, { group, pal, k }) {
    const B = E.build, R = rng(28560 * 5 + 3);
    const c = h => (pal ? pal.near(h, 0.22) : new THREE.Color(h)), hex = x => '#' + x.getHexString();      // (getHexString gives sRGB: the canvas is sRGB)
    // the show's chair: its yellow, its darker yellow, its rush and the rush's shade (pal.near, as the show takes them);
    // and his light touches of yellow, the green in the rush, and his dark line
    const col = { cy: hex(c('#dcae3c')), cyD: hex(c('#b8862a')), cyL: hex(c('#ecc85a')), cyL2: hex(c('#e4ba46')), cyD2: hex(c('#c8962e')),
      rush: hex(c('#c9a548')), rushD: hex(c('#a8883a')), rushL: hex(c('#e0c868')), rushG: hex(c('#a8a046')), ink: hex(c('#4e3c16')) };
    // (his drawing, a few milliseconds at a time between frames: its first coming near never holds up a frame)
    const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH;
    const job = drawSheet(cv.getContext('2d'), col, R), frame = () => new Promise(res => requestAnimationFrame(() => res()));
    let r, t0 = performance.now();
    while (!(r = job.next()).done) if (performance.now() - t0 > 4) { await frame(); t0 = performance.now(); }
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.userData.own = true;
    const mesh = B.mesh = new THREE.Mesh(cardGeometry(), cardPaint(tex)); mesh.matrixAutoUpdate = false; mesh.renderOrder = 6;
    // (its shader made ahead, on a twin guarded as the kit will guard it, so its first frame out does not stop to make it)
    const G = k && k.G;
    if (G && G.warm) { const tw = new THREE.Mesh(mesh.geometry, cardPaint(tex)); protectArt(tw.material, roamGuard(), { soft: 0.05 }); tw.frustumCulled = false; await G.warm(tw); tw.visible = false; tw.material.userData.u = null; group.add(tw); }
    if (E.body !== 'pending') return;
    group.add(mesh);
    const fc = h => c(h).multiplyScalar(1.1);
    B.prints = [fc('#8cc0a0'), fc('#7ab094'), fc('#8cc0a0'), fc('#6ea488'), fc('#7ab094'), fc('#d09a90')];      // his boards: green, and a little pale rose
    B.R = rng(28560); B.bx = E.x; B.bz = E.z; B.yaw = E.yaw; B.ph = 0; B.lastK = 0; B.wall = null; B.why = null; B.atWall = false; B.backing = false;
    B.idle = 4; B.shuf = 0; B.shufTurn = 0; B.since = 0; B.fold = 0; B.lamp = false;
  },

  // Someone (a test, a saved game) has put it somewhere else: the chair goes with its record.
  onPlace(E, dx, dz) { const B = E.build; if (B && B.bx != null) { B.bx = E.x; B.bz = E.z; B.wall = null; B.atWall = false; } E.chairPend = null; },

  pose(E, dt, k) {
    const B = E.build, calm = E.calm, going = E.state === 'going', lit = !going && !!E.by && E.lit > 0.02;
    let moved = 0, turned = 0;
    if (!going) {
      // off again (a lamp holds it where it is): the wall is behind it
      if (B.wall && !lit && (E.v > 0.04 || E.led > 0)) { B.wall = null; B.atWall = false; }
      // arrived where it meant to stand against a wall
      if (!B.wall && !lit && E.v < 0.02 && !E.led && E.chairPend && Math.hypot(E.x - E.chairPend.ox, E.z - E.chairPend.oz) < 0.45) { B.wall = E.chairPend; B.why = 'rest'; E.chairPend = null; if (E.rest < 7) E.rest = 7 + 8 * B.R(); }
      if (B.wall) {
        // turn round first, a step at a time; then back up to the wall, slowing as it comes to it
        const W = B.wall, dy = wrap(W.yaw - B.yaw), dH = Math.hypot(W.hx - B.bx, W.hz - B.bz);
        if (dH > 0.03 && Math.abs(dy) > 0.14) { const st = Math.sign(dy) * Math.min(Math.abs(dy), TURN * (calm ? 0.6 : 1) * dt); B.yaw += st; turned = Math.abs(st); B.backing = false; }
        else {
          const st0 = dy * Math.min(1, dt * 3); B.yaw += st0; turned = Math.abs(st0);
          if (dH > 0.004) { const v = Math.min(BACK_V * (calm ? 0.7 : 1), 0.04 + dH * 1.4), st = Math.min(dH, v * dt); B.bx += (W.hx - B.bx) / dH * st; B.bz += (W.hz - B.bz) / dH * st; moved = st; B.backing = true; }
          else { B.backing = false; B.atWall = true; }
        }
      } else {
        B.backing = false; B.atWall = false;
        const dx = E.x - B.bx, dz = E.z - B.bz, d = Math.hypot(dx, dz);
        if (d > 1.5) { B.bx = E.x; B.bz = E.z; }      // (put somewhere else by a test or a saved game)
        else if (d > 0.002) {
          const st = Math.min(d, (E.v + 0.6 * d + 0.05) * dt); B.bx += dx / d * st; B.bz += dz / d * st; moved = st;
          const want = E.v > 0.04 ? E.yaw : d > 0.03 ? Math.atan2(dx, dz) : B.yaw, st2 = wrap(want - B.yaw) * Math.min(1, dt * 5); B.yaw += st2; turned = Math.abs(st2);
        }
      }
    }
    // its walk: rocked onto the legs of one side and swung forward on them, then onto the other; a step for every stride
    // gone, or turned through; when it stops, the step it is in is finished (it never stops on two legs)
    const stride = 0.11 + 0.1 * clamp01((E.v - 0.25) / 0.25), travel = moved + turned * 0.12;
    if (travel > 1e-5) { B.ph += travel / stride; B.idle = Math.max(B.idle, 3); }
    else {
      const f = B.ph - Math.floor(B.ph);
      if (f > 1e-4) B.ph = Math.min(Math.floor(B.ph) + 1, B.ph + dt / STEP_T);
      // standing about (not at its wall, not in a lamp): now and then it shifts its feet, and turns a little
      else if (!going && !lit && !B.wall && (B.idle -= dt) <= 0) { B.idle = 5 + 7 * B.R(); B.shuf = B.R() < 0.5 ? 2 : 1; B.shufTurn = (B.R() - 0.5) * 0.5; }
      if (B.shuf > 0 && !lit && !going) { const inc = Math.min(B.shuf, dt / (STEP_T * 1.4)); B.ph += inc; B.shuf -= inc; B.yaw += B.shufTurn * inc / 2; }
    }
    B.since += moved;
    const kk = Math.floor(B.ph + 1e-6);
    if (kk !== B.lastK) { if (!going) this.landed(E, k, B, B.lastK, calm); B.lastK = kk; }
    const kf = Math.floor(B.ph), s = B.ph - kf, side = kf % 2 === 0 ? 1 : -1, lift = Math.sin(Math.PI * s);
    const roll = side * ROLL * (calm ? 0.55 : 1) * lift, wob = -side * WOB * (calm ? 0.5 : 1) * lift * (B.backing ? -1 : 1), px = -side * (XL + LEGW / 2);
    // sent home by a lamp: it folds flat as it comes apart, as the show's furniture folds to go back in
    B.fold += ((going ? 1 : 0) * sm(E.gone * 1.4) - B.fold) * Math.min(1, dt * 6);
    const sz = 1 - 0.9 * B.fold;
    // (in the group's own space: the kit stands the group at E)
    const M = B.mesh.matrix;
    M.makeTranslation(B.bx - E.x, 0, B.bz - E.z);
    M.multiply(_t.makeRotationY(B.yaw)); M.multiply(_t.makeTranslation(px, 0, 0)); M.multiply(_t.makeRotationY(wob)); M.multiply(_t.makeRotationZ(roll));
    M.multiply(_t.makeTranslation(-px, 0, 0)); M.multiply(_m.makeScale(1, 1, sz));
    B.mesh.matrixWorldNeedsUpdate = true;
  },

  // A foot set down: a dash of his floor where it stands, and a soft knock of wood on the boards.
  landed(E, k, B, step, calm) {
    const side = step % 2 === 0 ? 1 : -1, M = E.marks, R = B.R;
    if (M && B.since > 0.16) {
      B.since = 0; B.fore = !B.fore;
      const cy = Math.cos(B.yaw), sy = Math.sin(B.yaw);
      for (const lz of [B.fore ? ZF : -ZF]) {
        const lx = side * XL, x = B.bx + cy * lx + sy * lz, z = B.bz - sy * lx + cy * lz, a = B.yaw + (R() - 0.5) * 0.3;
        M.keep({ x, y: E.y + 0.012 + R() * 0.003, z, nx: 0, ny: 1, nz: 0, tx: Math.sin(a), ty: 0, tz: Math.cos(a), w: 0.045 + 0.012 * R(), h: 0.1 + 0.03 * R(), color: B.prints[Math.floor(R() * B.prints.length)], cell: CELL.wet, life: 22 });
      }
    }
    const p = k.G.vehicle.pos, dd = Math.hypot(p.x - E.x, p.z - E.z), vol = Math.abs(p.y - E.y) > 3 ? 0 : Math.pow(clamp01(1 - dd / 14), 1.5);
    if (vol > 0.02 && k.G.state === 'play') { k.synth.note(560 + R() * 140, 0.05, { type: 'triangle', vol: 0.006 * vol, attack: calm ? 0.01 : 0.002 }); k.synth.noise(0.025, { vol: 0.003 * vol, lp: 2200 }); }
  },

  // The show, while it is out: one chair waddles over to tuck itself under the table; none comes to stand by the bed.
  hide(L, S) { if (S.rig && S.I && S.I.chairB != null) S.rig.show(S.I.chairB, false); if (S.fu) S.fu.uShK.value[3] = 0; },

  // standing, now and then a small creak of its wood and rush; nothing in a lamp
  voice(E, k, vol) {
    if (E.lit > 0.02 || E.v > 0.04 || Math.random() < 0.5) return;
    const a = E.calm ? 0.03 : 0.012;
    for (let i = 0; i < 3; i++) k.synth.note(240 - i * 18 + Math.random() * 12, 0.07, { type: 'sawtooth', vol: 0.0016 * vol, at: i * 0.07, attack: a, to: 200 - i * 18 });
  },
});
