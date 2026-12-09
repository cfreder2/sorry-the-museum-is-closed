// The orange track's room: the loading dock the track was put together in. (The owner, 2026-12-09: "this room is just not
// what we wanted. it needs to be like a loading dock, where they assembled the orange track. So more of that 'warehouse
// vibe'. You can add tires, etc if you want, but it should be more like a loading/warehouse feel.") Built by
// src/toytrack.js with the track (a few milliseconds at a time), into the track's own group, so it is drawn only when the
// track is.
//
// The room's furniture is the building's own (src/furnish.js trackDock: the roller shutters on the railway side, the
// bollards, the shelving behind the pretzel, the workbench, the forklift and the pallet truck, pallets, crates, cable
// drums). What is here is what only this room has:
//   * the floor: power-floated, sealed concrete (concreteTex: its mottling, the float's swirls, the aggregate, tyre scuffs,
//     the saw-cut joints every four metres; glossy, with the building's floor reflection, src/reflect.js), and painted on it
//     (paintTex, read in the floor's own shader, so nothing lies on the concrete to flicker): the racking's aisle, the bays
//     the pallets stand in, the forklift's parking bay, yellow chevrons pointing the way onto the track, and hazard stripes
//     in front of each shutter round its dock leveller plate, all worn as floor paint is;
//     DOCK 1 and DOCK 2 stencilled over them;
//   * the walls painted as a warehouse's are: grey to shoulder height over a hazard-striped foot, a yellow line, pale above;
//   * pallet racking down the west wall, under TRACK SECTIONS stencilled on the wall: blue frames, orange beams, and on it
//     the track in its boxes (TRACK SECTIONS, LOOPS, CONNECTORS), coils of orange track, crates of straight lengths;
//   * spare loops stood against the wall; a length of track half put together on trestles in the middle of the room, its
//     pieces about it; track parts and a booster tyre on the workbench; stacks of tyres and a few cones at the course's
//     edges;
//   * high-bay lamps down the room, each throwing a pool of light on the floor.
// All of it is self-lit in its own colour, as everything in the building is, brought up by the room's working lights. Five
// draws for the lot: the floor, the painted things (one texture), the coloured things (vertex colours), the lamps' glow,
// the pools. (The dock doors' shutters, and what is behind them, are src/trackdock.js's.)
//
// Kept clear: everything src/toytrackplan.js trackKeep says the course needs (the deck and what holds it up, the ways on
// and off, where the boxes and the glass come down), and what src/furnish.js put down (plan.trackDock). What stands on the
// floor is solid (added to the track's own solids).

import * as THREE from 'three';
import { LOWMEM } from './budget.js';
import { wallPoint } from './plan.js';
import { trackKeep } from './toytrackplan.js';
import { relief } from './finish.js';
import { DOCKS } from './trackdock.js';

const PX = 256;                                   // atlas pixels to the metre for the dado
const DADO = 1.26;                                // its height
const AW = 2048, AH = 1024;                       // the atlas
const COL = { yellow: 0xf2c21a, black: 0x18181a, blue: 0x2456a8, orange: 0xff5a0a, track: 0xff5c10, pine: 0xc9a46a, card: 0xb98a52, steel: 0x8c949c, grey: 0x5a6068, white: 0xe8e8e2, rubber: 0x1c1c1e, red: 0xd8261c };

// ------------------------------------------------------------------ the atlas
// cell: [x, y, w, h] in atlas pixels; uv() of one is [u0, v0, u1, v1].
const CELLS = {
  dado: [0, 0, PX, Math.round(DADO * PX)],
  hazard: [256, 0, 256, 256],                     // yellow and black at 45 degrees, tiling across its width
  plate: [512, 0, 256, 256],                      // checker plate, the dock leveller's
  lblTrack: [768, 0, 512, 128], lblLoops: [1280, 0, 512, 128], lblConn: [768, 128, 512, 128], lblFragile: [1280, 128, 512, 128],
  dock1: [0, 400, 1024, 256], dock2: [1024, 400, 1024, 256],
  sections: [0, 700, 2048, 256],
};
const uv = k => { const [x, y, w, h] = CELLS[k]; return [x / AW, 1 - (y + h) / AH, (x + w) / AW, 1 - y / AH]; };
function atlas() {
  const cv = document.createElement('canvas'); cv.width = AW; cv.height = AH;
  const c = cv.getContext('2d');
  c.fillStyle = '#808080'; c.fillRect(0, 0, AW, AH);
  let a = 11; const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
  const clip = (k, fn) => { const [x, y, w, h] = CELLS[k]; c.save(); c.translate(x, y); c.beginPath(); c.rect(0, 0, w, h); c.clip(); fn(w, h); c.restore(); };
  const stripes = (w, h, s) => { c.fillStyle = '#f2c21a'; c.fillRect(0, 0, w, h); c.fillStyle = '#18181a'; for (let x = -h; x < w + h; x += 2 * s) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + s, h); c.lineTo(x + s + h, 0); c.lineTo(x + h, 0); c.fill(); } };
  // ---- the dado: a metre of wall, DADO high. A hazard-striped foot (12 cm), grey paint to shoulder height, a yellow line.
  clip('dado', (W, H) => {
    const y = m => H - m * PX;      // (m: metres up from the floor)
    c.fillStyle = '#5a6068'; c.fillRect(0, 0, W, H);
    c.save(); c.translate(0, y(0.12)); stripes(W, 0.12 * PX, 32); c.restore();
    c.fillStyle = '#f2c21a'; c.fillRect(0, 0, W, 0.06 * PX);
    for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(20,20,20,${0.04 + r() * 0.07})`; c.fillRect(r() * W, y(0.14 + r() * 0.6), 3 + r() * 22, 1 + r() * 3); }      // forks and pallets have been along here
    for (let i = 0; i < 18; i++) { c.fillStyle = `rgba(255,255,255,${0.03 + r() * 0.04})`; c.fillRect(r() * W, y(0.3 + r() * 0.8), 2 + r() * 8, 1); }
  });
  clip('hazard', (w, h) => stripes(w, h, 32));
  // ---- the leveller: checker plate, worn bright where the wheels go
  clip('plate', (w, h) => {
    c.fillStyle = '#6e747a'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const x = i * 16 + 8, yy = j * 16 + 8; c.save(); c.translate(x, yy); c.rotate((i + j) % 2 ? 0.785 : -0.785); c.fillStyle = '#9aa0a6'; c.fillRect(-6, -1.5, 12, 3); c.fillStyle = '#4a5056'; c.fillRect(-6, 1.5, 12, 1); c.restore(); }
    const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.3, 'rgba(255,255,255,0.12)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(0.6, 'rgba(255,255,255,0.12)'); g.addColorStop(0.75, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  });
  // ---- box labels: black stencil on brown card, an orange band
  const label = (k, text, band = '#ff5a0a') => clip(k, (w, h) => {
    c.fillStyle = '#b98a52'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${80 + r() * 60},${50 + r() * 30},20,${0.06 + r() * 0.08})`; c.fillRect(r() * w, r() * h, 1 + r() * 4, 1); }
    c.fillStyle = band; c.fillRect(0, h - 22, w, 14);
    c.fillStyle = '#1c140c'; c.font = 'bold 58px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 - 8);
  });
  label('lblTrack', 'TRACK SECTIONS'); label('lblLoops', 'LOOPS'); label('lblConn', 'CONNECTORS'); label('lblFragile', 'FRAGILE', '#d8261c');
  // ---- stencils on the walls: yellow on the grey, sprayed through a stencil (the bridges in the letters, a soft edge)
  const stencil = (k, text) => clip(k, (w, h) => {
    c.fillStyle = '#c8c8c2'; c.fillRect(0, 0, w, h);
    c.font = `bold ${Math.round(h * 0.72)}px sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.shadowColor = 'rgba(242,194,26,0.6)'; c.shadowBlur = 6; c.fillStyle = '#e8b414'; c.fillText(text, w / 2, h / 2 + 4); c.shadowBlur = 0;
    c.fillStyle = '#c8c8c2'; const tw = c.measureText(text).width; for (let x = w / 2 - tw / 2 + 30; x < w / 2 + tw / 2; x += 61) c.fillRect(x, h * 0.47, 5, h * 0.08);
  });
  stencil('dock1', 'DOCK 1'); stencil('dock2', 'DOCK 2'); stencil('sections', 'TRACK SECTIONS');
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
// The concrete: a power-floated, sealed slab, eight metres of it to the sheet (so it repeats seldom). (The owner,
// 2026-12-09: "This floor is not a proper polished concrete floor." It was a light grey sheet with a few blots.) Mottled
// the way a slab cures, in clouds and in grain; the float's overlapping swirls; the sand and the aggregate showing as
// specks; tyre scuffs where the trucks turn, an oil stain or two, a hairline crack; and the saw-cut control joints every four
// metres both ways, chipped at their lips. With it, the sheen: a roughness map (sealed and glossy, scuffed matt where the
// tyres have worn it, the joints rough).
const CONC_M = 8;
function* concreteTex() {      // (a generator: drawn a part at a time, between frames)
  const S = LOWMEM ? 1024 : 2048, PPM = S / CONC_M, RS = S / 4;
  const cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d');
  const rv = document.createElement('canvas'); rv.width = rv.height = RS; const rc = rv.getContext('2d');
  let a = 5; const r = () => { a = (a * 16807) % 2147483647; return a / 2147483647; };
  // (anything drawn near an edge is drawn again over the far edge too, so the sheet tiles without a seam)
  const wrap = (ctx, sz, x, y, reach, fn) => { for (const dx of [-sz, 0, sz]) for (const dy of [-sz, 0, sz]) if (x + dx > -reach && x + dx < sz + reach && y + dy > -reach && y + dy < sz + reach) fn(ctx, x + dx, y + dy); };
  // smooth noise n cells across, tiling: a little canvas, its border wrapped, drawn up to the size of the sheet
  const noise = (ctx, sz, n, alpha, op, lo = 0, hi = 255) => {
    const sm = document.createElement('canvas'); sm.width = sm.height = n + 2; const x = sm.getContext('2d'), im = x.createImageData(n + 2, n + 2), v = [];
    for (let i = 0; i < n * n; i++) v.push(lo + (hi - lo) * r());
    for (let yy = 0; yy < n + 2; yy++) for (let xx = 0; xx < n + 2; xx++) { const q = v[((yy + n - 1) % n) * n + (xx + n - 1) % n], o = (yy * (n + 2) + xx) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = q; im.data[o + 3] = 255; }
    x.putImageData(im, 0, 0);
    ctx.save(); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = op; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    const k = sz / n; ctx.drawImage(sm, 0, 0, n + 2, n + 2, -k, -k, sz + 2 * k, sz + 2 * k); ctx.restore();
  };
  c.fillStyle = '#93928e'; c.fillRect(0, 0, S, S);
  rc.fillStyle = 'rgb(70,70,70)'; rc.fillRect(0, 0, RS, RS);      // (roughness 0.27: sealed)
  // the cure: big soft clouds, then smaller, then the grain of the surface
  noise(c, S, 5, 0.3, 'soft-light', 70, 185); noise(c, S, 14, 0.26, 'soft-light', 80, 175); noise(c, S, 44, 0.2, 'soft-light'); noise(c, S, 150, 0.16, 'soft-light'); noise(c, S, 520, 0.14, 'soft-light');
  noise(rc, RS, 10, 0.5, 'source-over', 40, 120); noise(rc, RS, 40, 0.25, 'source-over', 50, 110);
  yield;
  // the power float's swirls: overlapping arcs, a shade lighter or darker, a hand's breadth to half a metre wide
  for (let i = 0; i < 520; i++) {
    if (i % 90 === 89) yield;
    const x = r() * S, y = r() * S, rad = (0.25 + r() * 0.9) * PPM, a0 = r() * 6.28, sw = 0.5 + r() * 1.8, lw = (0.03 + r() * 0.12) * PPM, light = r() < 0.55;
    wrap(c, S, x, y, rad + lw, (ctx, px, py) => { ctx.beginPath(); ctx.arc(px, py, rad, a0, a0 + sw); ctx.lineWidth = lw; ctx.strokeStyle = light ? `rgba(240,240,236,${0.02 + r() * 0.03})` : `rgba(44,44,44,${0.012 + r() * 0.02})`; ctx.stroke(); });
    if (i % 4 === 0) wrap(rc, RS, x / 4, y / 4, (rad + lw) / 4, (ctx, px, py) => { ctx.beginPath(); ctx.arc(px, py, rad / 4, a0, a0 + sw); ctx.lineWidth = lw / 4; ctx.strokeStyle = `rgba(${light ? 40 : 110},${light ? 40 : 110},${light ? 40 : 110},0.12)`; ctx.stroke(); });
  }
  // the sand and the aggregate: specks, light and dark and brown, and here and there a stone the polish has opened
  for (let i = 0; i < (LOWMEM ? 14000 : 52000); i++) {
    if (i % 5000 === 0) yield;
    const k = r(), s = (k < 0.9 ? 0.6 + r() * 1.4 : 1.6 + r() * 2.6) * S / 2048, col = r() < 0.45 ? '66,65,62' : r() < 0.75 ? '200,198,192' : r() < 0.85 ? '120,112,100' : '96,100,104';
    c.fillStyle = `rgba(${col},${0.12 + r() * (k < 0.9 ? 0.3 : 0.22)})`; c.beginPath(); c.ellipse(r() * S, r() * S, s, s * (0.6 + r() * 0.4), r() * 3, 0, 6.29); c.fill();
  }
  yield;
  // oil and the odd drip
  for (let i = 0; i < 5; i++) {
    const x = r() * S, y = r() * S, rad = (0.15 + r() * 0.4) * PPM, al = 0.03 + r() * 0.05;
    wrap(c, S, x, y, rad, (ctx, px, py) => { const q = ctx.createRadialGradient(px, py, 0, px, py, rad); q.addColorStop(0, `rgba(34,34,34,${al})`); q.addColorStop(0.7, `rgba(34,34,34,${al * 0.5})`); q.addColorStop(1, 'rgba(34,34,34,0)'); ctx.fillStyle = q; ctx.fillRect(px - rad, py - rad, 2 * rad, 2 * rad); });
  }
  // tyre scuffs: a pair of curved streaks where a truck turned, black on the concrete and worn matt in the seal
  for (let i = 0; i < 34; i++) {
    const x = r() * S, y = r() * S, rad = (1.5 + r() * 6) * PPM, a0 = r() * 6.28, sw = (1.2 + r() * 2.5) * PPM / rad, gap = (0.12 + r() * 0.5) * PPM, lw = (0.05 + r() * 0.07) * PPM, al = 0.018 + r() * 0.04;
    for (const o of [0, gap]) {
      wrap(c, S, x, y, rad + o + lw, (ctx, px, py) => { ctx.beginPath(); ctx.arc(px, py, rad + o, a0, a0 + sw); ctx.lineWidth = lw; ctx.strokeStyle = `rgba(22,22,24,${al})`; ctx.stroke(); });
      wrap(rc, RS, x / 4, y / 4, (rad + o + lw) / 4, (ctx, px, py) => { ctx.beginPath(); ctx.arc(px, py, (rad + o) / 4, a0, a0 + sw); ctx.lineWidth = lw / 4; ctx.strokeStyle = 'rgba(160,160,160,0.35)'; ctx.stroke(); });
    }
  }
  yield;
  // a hairline crack or two, wandering off a joint
  c.lineWidth = Math.max(1, S / 1400); c.strokeStyle = 'rgba(36,34,30,0.55)';
  for (let k = 0; k < 3; k++) { c.beginPath(); let x = (k % 2 ? 0.5 : 0) * S + 2, y = r() * S; c.moveTo(x, y); for (let i = 0; i < 14; i++) { x += (4 + r() * 18) * S / 1024; y += (r() - 0.5) * 22 * S / 1024; c.lineTo(x, y); } c.stroke(); }
  // the saw cuts: a dark slot, a bright lip to one side, chipped here and there
  const jw = Math.max(3, 0.012 * PPM);
  for (const p of [0, S / 2]) {
    for (const vert of [false, true]) {
      const R = (x, y, w, h) => (vert ? c.fillRect(y, x, h, w) : c.fillRect(x, y, w, h));
      c.fillStyle = 'rgba(214,210,202,0.35)'; R(0, p - jw / 2 - 2, S, 2); R(0, S + p - jw / 2 - 2, S, 2);
      c.fillStyle = 'rgba(30,28,26,0.88)'; R(0, p - jw / 2, S, jw); R(0, S + p - jw / 2, S, jw);
      c.fillStyle = 'rgba(70,66,60,0.5)'; R(0, p + jw / 2, S, 1.5);
      for (let i = 0; i < 160; i++) { const t = r() * S, s = 1 + r() * 3; c.fillStyle = `rgba(40,38,34,${0.3 + r() * 0.4})`; R(t, p + (r() < 0.5 ? -jw / 2 - s : jw / 2), 1 + r() * 5, s); }
      const rr = (x, y, w, h) => (vert ? rc.fillRect(y, x, h, w) : rc.fillRect(x, y, w, h));
      rc.fillStyle = 'rgb(230,230,230)'; rr(0, p / 4 - 1, RS, 2); rr(0, (S + p) / 4 - 1, RS, 2);
    }
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  const rt = new THREE.CanvasTexture(rv); rt.colorSpace = THREE.NoColorSpace; rt.wrapS = rt.wrapT = THREE.RepeatWrapping; rt.anisotropy = 4;
  return { map: t, rough: rt };
}
// What is painted on the floor, in the room's own frame (not repeated): ops gathered as the room is dressed, each
// { rect: [x0, x1, z0, z1] } or { poly: [[x, z], ...] } in a colour, or { hazard: [x0, x1, z0, z1] }. Painted as floor paint
// is: on the concrete, its edges a little ragged and chipped, worn thin where the trucks run over it, tyre-black across
// it, and here and there scraped through to the concrete. Read in the floor's own shader over the concrete (so it can
// never flicker against it), with its own sheen.
function* paintTex(ops, B, rnd) {
  const PPM = LOWMEM ? 40 : 64, W = Math.ceil((B.x1 - B.x0) * PPM), H = Math.ceil((B.z1 - B.z0) * PPM);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const X = x => (x - B.x0) * PPM, Z = z => (z - B.z0) * PPM, r = rnd;
  const jag = (pts) => {      // a polygon with its edges walked in short steps, each nudged a little: a brushed edge
    c.beginPath(); let first = true;
    for (let i = 0; i < pts.length; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 3));
      for (let k = 0; k < n; k++) { const t = k / n, j = (r() - 0.5) * 1.1; const x = ax + (bx - ax) * t + (-(bz - az) / (L || 1)) * j, z = az + (bz - az) * t + ((bx - ax) / (L || 1)) * j; if (first) { c.moveTo(x, z); first = false; } else c.lineTo(x, z); }
    }
    c.closePath();
  };
  const edges = [];
  for (const o of ops) {
    if (o.hazard) {
      const [x0, x1, z0, z1] = o.hazard, pts = [[X(x0), Z(z0)], [X(x1), Z(z0)], [X(x1), Z(z1)], [X(x0), Z(z1)]];
      c.save(); jag(pts); c.clip(); c.fillStyle = '#dfae1e'; c.fillRect(X(x0) - 4, Z(z0) - 4, X(x1) - X(x0) + 8, Z(z1) - Z(z0) + 8);
      const s = 0.1 * PPM, w = X(x1) - X(x0) + Z(z1) - Z(z0); c.fillStyle = '#1e1e1e';
      for (let q = -w; q < w; q += 2 * s) { c.beginPath(); c.moveTo(X(x0) + q, Z(z0) - 4); c.lineTo(X(x0) + q + s, Z(z0) - 4); c.lineTo(X(x0) + q + s + w, Z(z0) - 4 + w); c.lineTo(X(x0) + q + w, Z(z0) - 4 + w); c.fill(); }
      c.restore(); edges.push(pts);
      continue;
    }
    const pts = o.rect ? [[X(o.rect[0]), Z(o.rect[2])], [X(o.rect[1]), Z(o.rect[2])], [X(o.rect[1]), Z(o.rect[3])], [X(o.rect[0]), Z(o.rect[3])]] : o.poly.map(([x, z]) => [X(x), Z(z)]);
    jag(pts); c.fillStyle = o.c; c.fill(); edges.push(pts);
  }
  yield;
  // the paint's wear, all in the paint's own alpha
  c.save(); c.globalCompositeOperation = 'destination-out';
  for (const pts of edges) for (let i = 0; i < pts.length; i++) {      // chips along every edge
    const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length], L = Math.hypot(bx - ax, bz - az);
    for (let k = 0; k < L / 5; k++) { const t = r(); c.fillStyle = `rgba(0,0,0,${0.4 + r() * 0.6})`; c.beginPath(); c.ellipse(ax + (bx - ax) * t + (r() - 0.5) * 2, az + (bz - az) * t + (r() - 0.5) * 2, 0.6 + r() * 2, 0.5 + r() * 1.4, r() * 3, 0, 6.29); c.fill(); }
  }
  yield;
  for (let i = 0; i < W * H / 260; i++) { if (i % 4000 === 3999) yield; c.fillStyle = `rgba(0,0,0,${0.08 + r() * 0.3})`; c.fillRect(r() * W, r() * H, 1 + r() * 3, 1 + r() * 2); }      // pitted, all over
  for (let i = 0; i < 70; i++) {      // scraped by a pallet dragged across it, a fork's tip
    const x = r() * W, z = r() * H, a = r() * 6.28, L = (0.2 + r() * 0.9) * PPM;
    c.strokeStyle = `rgba(0,0,0,${0.3 + r() * 0.5})`; c.lineWidth = 0.6 + r() * 1.6; c.beginPath(); c.moveTo(x, z); c.lineTo(x + Math.cos(a) * L, z + Math.sin(a) * L); c.stroke();
  }
  for (let i = 0; i < 46; i++) {      // worn thin where the traffic goes: soft patches
    const x = r() * W, z = r() * H, rad = (0.3 + r() * 1.2) * PPM, q = c.createRadialGradient(x, z, 0, x, z, rad); q.addColorStop(0, `rgba(0,0,0,${0.2 + r() * 0.3})`); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - rad, z - rad, 2 * rad, 2 * rad);
  }
  c.restore();
  yield;
  // tyre-black over the paint, along the ways the trucks go (up and down the room, and turning)
  c.save(); c.globalCompositeOperation = 'source-atop';
  for (let i = 0; i < 40; i++) {
    const x = r() * W, z = r() * H, rad = (2 + r() * 8) * PPM, a0 = r() * 6.28, sw = (1 + r() * 3) * PPM / rad;
    for (const o of [0, (0.15 + r() * 0.4) * PPM]) { c.beginPath(); c.arc(x, z, rad + o, a0, a0 + sw); c.lineWidth = (0.05 + r() * 0.06) * PPM; c.strokeStyle = `rgba(24,24,26,${0.08 + r() * 0.12})`; c.stroke(); }
  }
  for (let i = 0; i < W * H / 900; i++) { c.fillStyle = `rgba(${r() < 0.5 ? '40,38,34' : '230,226,216'},${0.06 + r() * 0.1})`; c.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }      // grit in it
  c.restore();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}
// The floor's material: the concrete (tiled), the paint over it (in the room's frame), the sheen of both, the reflection
// the building's polished floors have (src/reflect.js), and the joints given depth (src/finish.js relief). Self-lit in its
// own colour, as everything in the building is.
function floorMaterial(k, ct, paint, B) {
  const m = new THREE.MeshStandardMaterial({ map: ct.map, roughnessMap: ct.rough, roughness: 1, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0.3, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  const mirror = k.museum && k.museum.mirror;
  if (mirror && mirror.patch) mirror.patch(m, [0.05, 0.42]);
  const prev = m.onBeforeCompile, u = { tPaint: { value: paint }, uPaintBox: { value: new THREE.Vector4(B.x0, B.z0, 1 / (B.x1 - B.x0), 1 / (B.z1 - B.z0)) } };
  m.onBeforeCompile = (sh, r) => {
    if (prev) prev.call(m, sh, r);
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vFloorW;').replace('#include <project_vertex>', '#include <project_vertex>\nvFloorW = (modelMatrix * vec4(transformed, 1.0)).xz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D tPaint;\nuniform vec4 uPaintBox;\nvarying vec2 vFloorW;')
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec4 fpt = texture2D(tPaint, (vFloorW - uPaintBox.xy) * uPaintBox.zw);
        { float cl = dot(diffuseColor.rgb, vec3(0.3333)); diffuseColor.rgb = mix(diffuseColor.rgb, fpt.rgb * clamp(0.55 + 1.6 * cl, 0.72, 1.12), fpt.a); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.22, fpt.a);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= diffuseColor.rgb;');
  };
  return relief(m, { depth: 1.1, px: ct.map.image.width });
}
// A tyre lying flat, turned on a lathe: a bead round its hole, sidewalls bulging to a rounded shoulder, a tread with a
// groove round its middle and its blocks (every third step round it sunk a little). Smooth-shaded.
function tyreGeometry(R, rIn, W, seg) {
  const h = W / 2, prof = [[rIn, -h + 0.012], [rIn + 0.014, -h], [R * 0.72, -h + 0.004], [R - 0.03, -h + 0.012], [R - 0.008, -h + 0.03], [R, -h + 0.045, 1], [R, -0.012, 1], [R - 0.009, 0], [R, 0.012, 1], [R, h - 0.045, 1], [R - 0.008, h - 0.03], [R - 0.03, h - 0.012], [R * 0.72, h - 0.004], [rIn + 0.014, h], [rIn, h - 0.012], [rIn - 0.006, 0]];
  const np = prof.length, pos = [], idx = [];
  for (let s = 0; s < seg; s++) {
    const t = s / seg * Math.PI * 2, co = Math.cos(t), si = Math.sin(t), sunk = s % 3 === 0 ? 0.009 : 0;
    for (const [rr, y, tread] of prof) { const q = rr - (tread ? sunk : 0); pos.push(co * q, y, si * q); }
  }
  for (let s = 0; s < seg; s++) for (let j = 0; j < np; j++) { const s1 = (s + 1) % seg, a = s * np + j, b = s * np + (j + 1) % np, c2 = s1 * np + j, d = s1 * np + (j + 1) % np; idx.push(a, b, d, a, d, c2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// A high-bay lamp's pool on the floor: a soft round of light.
function poolTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const c = cv.getContext('2d');
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#9a9a9a'); g.addColorStop(0.75, '#262626'); g.addColorStop(1, '#000');
  c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.NoColorSpace;
  return tx;
}

// ------------------------------------------------------------------ geometry
// Triangles gathered by material: positions, normals, and a colour (vertex colours) or uvs (the atlas).
class Bag {
  constructor(uv) { this.uv = uv; this.p = []; this.n = []; this.c = []; this.t = []; }
  // a THREE geometry, moved by matrix m, all in colour hex (or, with uv, its own uvs)
  geo(g, m, hex) {
    const q = g.index ? g.toNonIndexed() : g; if (m) q.applyMatrix4(m);
    const P = q.attributes.position.array, N = q.attributes.normal.array, col = hex != null ? new THREE.Color(hex) : null;
    for (let i = 0; i < P.length; i++) { this.p.push(P[i]); this.n.push(N[i]); }
    if (col) for (let i = 0; i < P.length / 3; i++) this.c.push(col.r, col.g, col.b);
    if (q !== g) q.dispose(); g.dispose();
  }
  box(x0, x1, y0, y1, z0, z1, hex) { this.geo(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), null, hex); }
  // a bar from a to b (Vector3s), w wide and t thick (kept square across, as near level as it can be)
  bar(a, b, w, t, hex) {
    const d = new THREE.Vector3().subVectors(b, a), L = d.length(); d.divideScalar(L);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    this.geo(new THREE.BoxGeometry(w, L, t), new THREE.Matrix4().compose(new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5), q, new THREE.Vector3(1, 1, 1)), hex);
  }
  // a box turned by yaw about its middle
  rbox(cx, cz, y0, y1, w, d, yaw, hex) { this.geo(new THREE.BoxGeometry(w, y1 - y0, d), new THREE.Matrix4().makeRotationY(yaw).setPosition(cx, (y0 + y1) / 2, cz), hex); }
  // a quad a b c d (counter-clockwise from its front), with uvs or a colour
  quad(a, b, c, d, nrm, uvs, hex) {
    for (const [v, k] of [[a, 0], [b, 1], [c, 2], [a, 0], [c, 2], [d, 3]]) { this.p.push(v.x, v.y, v.z); this.n.push(nrm[0], nrm[1], nrm[2]); if (uvs) this.t.push(uvs[k][0], uvs[k][1]); }
    if (hex != null) { const col = new THREE.Color(hex); for (let i = 0; i < 6; i++) this.c.push(col.r, col.g, col.b); }
  }
  // a flat rectangle on the floor (y), x0..x1 by z0..z1: a colour, or an atlas cell (tiled along its long side in squares,
  // as the hazard stripes are: an atlas cell cannot repeat in itself)
  floor(x0, x1, z0, z1, y, hex, cell) {
    const V = (x, z) => new THREE.Vector3(x, y, z);
    if (!cell) { this.quad(V(x0, z1), V(x1, z1), V(x1, z0), V(x0, z0), [0, 1, 0], null, hex); return; }
    const [u0, v0, u1, v1] = uv(cell), alongZ = z1 - z0 > x1 - x0, w = alongZ ? x1 - x0 : z1 - z0, L = alongZ ? z1 - z0 : x1 - x0, n = Math.max(1, Math.round(L / w)), s = L / n;
    for (let i = 0; i < n; i++) {
      if (alongZ) { const a = z0 + i * s, b = a + s; this.quad(V(x0, b), V(x1, b), V(x1, a), V(x0, a), [0, 1, 0], [[u0, v1], [u0, v0], [u1, v0], [u1, v1]]); }
      else { const a = x0 + i * s, b = a + s; this.quad(V(a, z1), V(b, z1), V(b, z0), V(a, z0), [0, 1, 0], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
    }
  }
  mesh(mat, name) {
    if (!this.p.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    if (this.c.length) g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    if (this.t.length) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.t, 2));
    g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mat); m.name = name; m.matrixAutoUpdate = false; m.updateMatrix();
    return m;
  }
}

// Self-lit in its own vertex colour (as src/lights.js's switch plates are), at the material's emissiveIntensity.
function colourLit(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0.3, ...o });
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\n  totalEmissiveRadiance *= vColor.rgb;\n#endif'); };
  return m;
}

// ------------------------------------------------------------------ the room
// k: the feature kit. o: { R (the room), solids (the track's: what stands on the floor is added), rnd }.
// Returns { meshes, level(k) }: level sets how brightly it shows, by the room's working lights (0 to 1).
export function* dressRoom(k, o) {
  const R = o.R, solids = o.solids, rnd = o.rnd, V = (x, y, z) => new THREE.Vector3(x, y, z), H = R.ceil != null ? R.ceil : R.h - 0.15, fy = R.y;
  const solid = (x0, x1, z0, z1, y1) => solids.push({ x0, x1, y0: fy, y1: fy + y1, z0, z1 });
  const tex = atlas();
  const M = {
    paint: new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.3, roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 }),
    colour: colourLit({ side: THREE.DoubleSide }),
    glow: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    pool: new THREE.MeshBasicMaterial({ map: poolTex(), color: 0x000000, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -5, fog: false }),
  };
  const floorOps = [];      // what is painted on the floor (paintTex): gathered as the room is dressed, painted once at the end
  const conc = new Bag(true), paint = new Bag(true), col = new Bag(false), glow = new Bag(false), pool = new Bag(true);
  // What is kept clear (the course's, and what src/furnish.js set down), to check a spot against.
  const keep = [...trackKeep(0.25), ...(k.plan.trackDock || [])];
  const clear = (x0, x1, z0, z1) => !keep.some(q => x0 < q.x1 && x1 > q.x0 && z0 < q.z1 && z1 > q.z0);

  // ---- the walls: painted as a warehouse's (the room's own material: src/museum.js, src/finish.js roomShade), the ceiling dark
  const st = k.museum.rooms[R.id];
  if (st) {
    const wall = new THREE.Color(0xc8c8c2);
    st.wallMat.color.copy(wall); st.wallMat.emissive.copy(wall);
    const sh = st.wallMat.userData.shade; if (sh && sh.uCeilK) sh.uCeilK.value.set(0.36, 0.37, 0.39, 1);
    st.trimMat.color.set(0x5a6068);
  }
  // Each wall, seen from inside: `right` is along it to the right, t metres from its left end; and where on it is kept clear
  // (the doorways and their stone, the light switches).
  const plates = (k.G.lights && k.G.lights.byRoom && k.G.lights.byRoom[R.id]) || [];
  const walls = k.plan.walls.filter(w => w.room.id === R.id).map(w => {
    const right = [w.nz, -w.nx], sgn = w.horiz ? right[0] : right[1], L = w.hi - w.lo;      // (right = (nz, 0, -nx): the way a person facing the wall from inside reads)
    const tOf = u => (sgn > 0 ? u - w.lo : w.hi - u), uOf = t => (sgn > 0 ? w.lo + t : w.hi - t);
    const keep = [...w.openings.map(q => [Math.min(tOf(q.lo), tOf(q.hi)) - 0.32, Math.max(tOf(q.lo), tOf(q.hi)) + 0.32, q.y + q.h + 0.45]), ...plates.filter(s => s.wall === w).map(s => [tOf(s.u) - 0.24, tOf(s.u) + 0.24, 1.45]),
      ...(w.side === 'e' ? DOCKS.map(d => [Math.min(tOf(d.z - 1.62), tOf(d.z + 1.62)), Math.max(tOf(d.z - 1.62), tOf(d.z + 1.62)), 3.7]) : [])];      // (and the dock doors, which open: src/trackdock.js)
    const P = (t, y, off) => { const p = wallPoint(w, uOf(t), fy + y, off); return V(p.x, p.y, p.z); };
    return { w, L, P, keep, n: [w.nx, 0, w.nz], side: w.side, tOf };
  });
  const wallOf = side => walls.find(W => W.side === side);
  // The stretches of a wall from t0 to t1 that miss what is kept clear below height y.
  const clearOf = (W, t0, t1, y) => {
    let out = [[t0, t1]];
    for (const [a, b, top] of W.keep) { if (top <= 0 || y > top) continue; out = out.flatMap(([p, q]) => (b <= p || a >= q ? [[p, q]] : [...(a > p ? [[p, a]] : []), ...(b < q ? [[b, q]] : [])])); }
    return out.filter(([p, q]) => q - p > 0.05);
  };
  // something painted flat on wall W: from t0 to t1, y0 to y1 up it, an atlas cell
  const onWall = (W, t0, t1, y0, y1, cell, off = 0.008) => { const [u0, v0, u1, v1] = uv(cell); paint.quad(W.P(t0, y0, off), W.P(t1, y0, off), W.P(t1, y1, off), W.P(t0, y1, off), W.n, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); };
  // ---- the dado, all round, a metre of the sheet at a time
  for (const W of walls) {
    for (const [a, b] of clearOf(W, 0, W.L, 0.1)) {
      for (let t = a; t < b - 1e-3; t += 1) {
        const t1 = Math.min(b, t + 1), f = t1 - t, [u0, v0, u1, v1] = uv('dado');
        paint.quad(W.P(t, 0.0, 0.006), W.P(t1, 0.0, 0.006), W.P(t1, DADO, 0.006), W.P(t, DADO, 0.006), W.n, [[u0, v0], [u0 + (u1 - u0) * f, v0], [u0 + (u1 - u0) * f, v1], [u0, v1]]);
      }
    }
  }
  yield;

  // ---- the floor: concrete over all of it (CONC_M metres to the sheet), and what is painted on it (into the floor's own
  // paint, below: no quads lying on the concrete to flicker against it)
  {
    const y = fy + 0.004, V2 = (x, z) => V(x, y, z), s = 1 / CONC_M;
    conc.quad(V2(R.x0, R.z1), V2(R.x1, R.z1), V2(R.x1, R.z0), V2(R.x0, R.z0), [0, 1, 0], [[R.x0 * s, -R.z1 * s], [R.x1 * s, -R.z1 * s], [R.x1 * s, -R.z0 * s], [R.x0 * s, -R.z0 * s]]);
  }
  const LY = fy + 0.007, PAINT = { [COL.yellow]: '#dcae20', [COL.white]: '#e2e0d8' };
  const line = (x0, x1, z0, z1, hex = COL.yellow) => floorOps.push({ rect: [x0, x1, z0, z1], c: PAINT[hex] || '#dcae20' });
  // a painted bay: its outline, 8 cm wide
  const bay = (x0, x1, z0, z1, hex = COL.yellow, w = 0.08) => { line(x0, x1, z0, z0 + w, hex); line(x0, x1, z1 - w, z1, hex); line(x0, x0 + w, z0 + w, z1 - w, hex); line(x1 - w, x1, z0 + w, z1 - w, hex); };
  // the racking's aisle down the west wall, and the line its fronts stand on
  line(75.08, 75.18, 74.2, 91.6); line(76.3, 76.4, 74.2, 91.6);
  // the bays in the middle of the room: what stands on pallets, the forklift's, the half-built length's
  for (const q of k.plan.trackDock || []) if (q.x0 > 77 && q.x1 < 86.5 && q.x1 - q.x0 < 3) bay(q.x0 - 0.15, q.x1 + 0.15, q.z0 - 0.15, q.z1 + 0.15);
  bay(78.75, 80.95, 80.8, 87.9, COL.white);
  // and down the middle, the walkway the forklift keeps off
  line(81.02, 81.1, 70.2, 96.5, COL.white); line(82.22, 82.3, 70.2, 96.5, COL.white);
  // The ways onto the track (src/toytrackplan.js openings: where a rail is left off at the floor), shown as a warehouse shows
  // the forklifts their way: big yellow chevrons on the floor, pointing in. No words. (By the west door, on to the start;
  // from the middle of the room, on after the loop; and on at the foot of the skull's way down.)
  {
    const chev = (x, z, dx, dz) => {
      const l = Math.hypot(dx, dz), fx = dx / l, fz = dz / l, rx = -fz, rz = fx, W = 0.42, T = 0.15;
      for (const sd of [-1, 1]) {      // each arm: from the tip back and out to one side
        const ax = x + fx * 0.24, az = z + fz * 0.24, bx = x - fx * 0.2 + rx * sd * W, bz = z - fz * 0.2 + rz * sd * W;
        floorOps.push({ poly: [[ax, az], [bx, bz], [bx - fx * T, bz - fz * T], [ax - fx * T, az - fz * T]], c: PAINT[COL.yellow] });
      }
    };
    for (const [x, z, dx, dz] of [[74.55, 66.95, 1, 0.2], [75.25, 67.1, 1, 0.25], [80.1, 72.35, -0.7, 0.7], [79.4, 73.05, -0.7, 0.7], [84.75, 69.35, 0.7, -0.7], [85.45, 68.65, 0.7, -0.7]]) chev(x, z, dx, dz);
  }
  yield;
  // ---- the dock doors on the east wall (src/furnish.js: dockDoor): in front of each, its leveller plate, a hazard-striped
  // edge, and DOCK 1 and DOCK 2 over it (its bumpers are the door's own)
  {
    const E = wallOf('e');
    for (const [z, cell] of [[64.6, 'dock1'], [98.2, 'dock2']]) {
      const x1 = R.x1 - 0.02, x0 = x1 - 1.25;
      paint.floor(x0, x1, z - 1.2, z + 1.2, LY + 0.001, null, 'plate');      // (one sheet of plate: stretched, it reads as a coarser tread)
      floorOps.push({ hazard: [x0 - 0.18, x0, z - 1.2, z + 1.2] });
      for (const sd of [-1, 1]) floorOps.push({ hazard: [x0 - 0.18, x1, sd < 0 ? z - 1.38 : z + 1.2, sd < 0 ? z - 1.2 : z + 1.38] });
      if (E) { const t = E.tOf(z); onWall(E, t - 1.1, t + 1.1, 3.72, 4.27, cell); }
    }
  }
  yield;
  // ---- pallet racking down the west wall: six bays, three levels, the track in its boxes on it
  {
    const xb = R.x0 + 0.06, xf = 75.0, z0 = 74.4, BAY = 2.8, NB = 6, TOP = 3.35, LEV = [0.14, 1.3, 2.46];
    const W = wallOf('w');
    if (W) { const t = W.tOf(z0 + BAY * NB / 2); onWall(W, t - 2.8, t + 2.8, 3.55, 4.25, 'sections'); }
    for (let b = 0; b <= NB; b++) {
      const z = z0 + b * BAY;
      for (const x of [xb, xf]) col.box(x - 0.04, x + 0.04, fy, fy + TOP, z - 0.04, z + 0.04, COL.blue);
      for (let y = 0.3; y < TOP - 0.2; y += 0.62) { col.box(xb, xf, fy + y, fy + y + 0.03, z - 0.015, z + 0.015, COL.blue); const L = Math.hypot(xf - xb, 0.6); col.geo(new THREE.BoxGeometry(L, 0.025, 0.02), new THREE.Matrix4().makeRotationZ(Math.atan2(0.6, xf - xb)).setPosition((xb + xf) / 2, fy + y + 0.3, z), COL.blue); }
      col.box(xb - 0.07, xf + 0.07, fy, fy + 0.01, z - 0.07, z + 0.07, 0x6a7078);      // its foot plates
      col.box(xf + 0.04, xf + 0.1, fy, fy + 0.3, z - 0.1, z + 0.1, COL.yellow);        // and the guard on the front post, for the forklift
    }
    for (let b = 0; b < NB; b++) {
      const za = z0 + b * BAY + 0.04, zb = z0 + (b + 1) * BAY - 0.04;
      for (const y of LEV) for (const x of [xb, xf]) col.box(x - 0.05, x + 0.05, fy + y, fy + y + 0.11, za, zb, COL.orange);      // the beams
      // what is on each level: two pallets, each with a load
      for (let l = 0; l < LEV.length; l++) for (let p = 0; p < 2; p++) {
        if (l === 0 && b === 2 && p === 1) continue;      // (one slot empty: a pallet came out of it)
        const y = fy + LEV[l] + 0.11, zc = za + (zb - za) * (p + 0.5) / 2, xc = (xb + xf) / 2 + 0.02;
        const kind = (b * 7 + l * 3 + p * 5) % 6;
        load(xc, zc, y, kind, l === LEV.length - 1 ? TOP - LEV[l] - 0.2 : LEV[l + 1] - LEV[l] - 0.16);
      }
    }
    solid(R.x0, xf + 0.1, z0 - 0.05, z0 + BAY * NB + 0.05, TOP);
  }
  yield;
  // A pallet at (x, z) on y, and on it (kind): 0 boxes of TRACK SECTIONS, 1 of LOOPS, 2 coils of track, 3 a crate of straight
  // lengths, 4 CONNECTORS and FRAGILE, 5 a pallet wrapped in film. `room`: how high it may go.
  function load(x, z, y, kind, room) {
    const pw = 1.0, pd = 1.15, ph = 0.14;      // (a pallet across the bay: its long side along the room)
    for (let q = 0; q < 7; q++) { const zz = z - pd / 2 + 0.06 + q * (pd - 0.12) / 6; col.box(x - pw / 2, x + pw / 2, y + ph - 0.025, y + ph, zz - 0.06, zz + 0.06, q % 3 ? COL.pine : 0xbf9c66); }      // its deck boards, with gaps
    for (const u of [-0.42, 0, 0.42]) col.box(x - pw / 2 + 0.006, x + pw / 2 - 0.006, y, y + ph - 0.025, z + u * pd / 1 - 0.05, z + u * pd / 1 + 0.05, 0xa8844e);
    const top = y + ph;
    const boxes = (cell, n, bh) => {
      const rows = Math.max(1, Math.min(n, Math.floor((room - ph) / bh))), bw = 0.46, bd = 0.52;
      for (let r = 0; r < rows; r++) for (const dz of [-0.27, 0.27]) for (const dx of [-0.23, 0.23]) {
        if (r === rows - 1 && rnd() < 0.25) continue;
        const cx = x + dx + (rnd() - 0.5) * 0.02, cz = z + dz + (rnd() - 0.5) * 0.02, y0 = top + r * bh;
        col.box(cx - bw / 2 + 0.01, cx + bw / 2 - 0.01, y0, y0 + bh - 0.005, cz - bd / 2 + 0.01, cz + bd / 2 - 0.01, rnd() < 0.5 ? COL.card : 0xa87c48);
        col.box(cx - 0.028, cx + 0.028, y0 + bh - 0.006, y0 + bh + 0.001, cz - bd / 2 + 0.004, cz + bd / 2 - 0.004, 0xcdb48a);      // the tape over its flaps, and down its ends
        for (const e of [-1, 1]) col.box(cx - 0.028, cx + 0.028, y0 + bh - 0.09, y0 + bh - 0.004, e < 0 ? cz - bd / 2 + 0.004 : cz + bd / 2 - 0.016, e < 0 ? cz - bd / 2 + 0.016 : cz + bd / 2 - 0.004, 0xcdb48a);
        if (dx > 0) { const [u0, v0, u1, v1] = uv(cell), xf = cx + bw / 2 + 0.002; paint.quad(V(xf, y0 + bh * 0.2, cz + bd / 2 - 0.05), V(xf, y0 + bh * 0.2, cz - bd / 2 + 0.05), V(xf, y0 + bh * 0.8, cz - bd / 2 + 0.05), V(xf, y0 + bh * 0.8, cz + bd / 2 - 0.05), [1, 0, 0], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
      }
    };
    if (kind === 0) boxes('lblTrack', 3, 0.3);
    else if (kind === 1) boxes('lblLoops', 2, 0.42);
    else if (kind === 4) boxes(rnd() < 0.5 ? 'lblConn' : 'lblFragile', 3, 0.26);
    else if (kind === 2) {      // coils: lengths of orange track wound flat, three high
      const ring = new THREE.TorusGeometry(0.34, 0.07, 10, 36).rotateX(Math.PI / 2);
      for (let i = 0; i < Math.min(3, Math.floor((room - ph) / 0.1)); i++) col.geo(ring.clone().scale(1, 0.7, 1), new THREE.Matrix4().setPosition(x, top + 0.05 + i * 0.1, z), COL.track);
      ring.dispose();
    } else if (kind === 3) {    // a crate of straight lengths, the ends of them standing up out of it
      const ch = Math.min(0.55, room - ph - 0.25);
      col.box(x - 0.45, x + 0.45, top, top + ch, z - 0.53, z + 0.53, 0xc4a473);
      for (const ex of [-1, 1]) for (const ez of [-1, 1]) col.box(ex < 0 ? x - 0.46 : x + 0.4, ex < 0 ? x - 0.4 : x + 0.46, top, top + ch, ez < 0 ? z - 0.54 : z + 0.48, ez < 0 ? z - 0.48 : z + 0.54, 0x9c7646);      // its corner battens
      for (const yy of [top, top + ch - 0.06]) col.box(x - 0.456, x + 0.456, yy, yy + 0.06, z - 0.536, z + 0.536, 0x9c7646);      // and its rims
      for (let q = 1; q < 3; q++) { const yy = top + 0.06 + q * (ch - 0.12) / 3; col.box(x - 0.456, x + 0.456, yy - 0.004, yy + 0.004, z - 0.536, z + 0.536, 0x6e5432); }      // the joints of its planks
      for (let i = 0; i < 7; i++) { const zz = z - 0.42 + i * 0.14, tall = 0.18 + rnd() * 0.2; col.box(x - 0.42, x + 0.42, top + ch - 0.1, top + ch + tall, zz - 0.04, zz + 0.04, COL.track); }
    } else {                    // shrink-wrapped
      col.box(x - 0.48, x + 0.48, top, top + Math.min(0.9, room - ph - 0.05), z - 0.56, z + 0.56, 0xc4ccd4);
    }
  }
  // ---- spare loops, stood on edge against the west wall at the end of the racking, strapped together
  {
    const band = new THREE.TorusGeometry(0.95, 0.05, 8, 64);
    for (let i = 0; i < 2; i++) { const z = 92.0 + i * 0.22; col.geo(band.clone().scale(1, 1, 9), new THREE.Matrix4().makeRotationZ(0.08).premultiply(new THREE.Matrix4().makeRotationY(Math.PI / 2)).setPosition(R.x0 + 0.5, fy + 0.97, z), COL.track); }
    band.dispose();
    col.box(R.x0 + 0.05, R.x0 + 0.95, fy + 0.5, fy + 0.53, 91.6, 92.65, COL.black);      // the strap
    solid(R.x0, R.x0 + 1.0, 91.4, 92.8, 1.95);
  }
  yield;
  // ---- a length of track half put together, on trestles in the middle of the room: three straights in a row and a bend
  // going up off the end of them, its last piece not yet on; the pieces still to go in a heap, a box of connectors, a toolbox
  {
    // (a trestle: a beam on two pairs of legs splayed out and apart, each pair braced, folding steel brackets at the top)
    const x = 79.85, za = 81.3, zb = 87.4, y = fy + 0.78, trestle = z => {
      const top = y - 0.02, WD = 0x9a7446, ST = 0x3a3d42;
      col.box(x - 0.56, x + 0.56, top - 0.09, top, z - 0.045, z + 0.045, 0xb08a58);      // the beam
      col.box(x - 0.5, x + 0.5, top - 0.004, top + 0.002, z - 0.03, z + 0.03, 0x8a6a3e);      // its top worn dark
      for (const sd of [-1, 1]) {
        for (const f of [-1, 1]) col.bar(V(x + sd * 0.4, top - 0.05, z + f * 0.035), V(x + sd * 0.5, fy, z + f * 0.27), 0.045, 0.03, WD);
        col.box(x + sd * 0.46 - 0.012, x + sd * 0.46 + 0.012, fy + 0.3, fy + 0.38, z - 0.2, z + 0.2, WD);      // the brace across the pair
        col.box(x + sd * 0.4 - 0.06, x + sd * 0.4 + 0.06, top - 0.11, top - 0.03, z - 0.062, z + 0.062, ST);      // the bracket
        for (const f of [-1, 1]) col.box(x + sd * 0.4 - 0.018, x + sd * 0.4 + 0.018, top - 0.09, top - 0.05, z + f * 0.062 - 0.004, z + f * 0.062 + 0.004, 0x8c949c);      // its bolts
      }
    };
    trestle(82.0); trestle(85.6);
    const piece = (z0, z1, y0, y1) => {      // a straight piece: its deck and rails, tilted from y0 to y1
      const L = Math.hypot(z1 - z0, y1 - y0), a = Math.atan2(y1 - y0, z1 - z0), m = new THREE.Matrix4().makeRotationX(-a).setPosition(x, (y0 + y1) / 2, (z0 + z1) / 2);
      col.geo(new THREE.BoxGeometry(0.9, 0.04, L - 0.02), m.clone(), COL.track);
      for (const sd of [-1, 1]) col.geo(new THREE.BoxGeometry(0.05, 0.14, L - 0.02).translate(sd * 0.475, 0.05, 0), m.clone(), 0xe04e08);
      col.geo(new THREE.BoxGeometry(0.92, 0.05, 0.05).translate(0, -0.01, (L - 0.02) / 2), m.clone(), 0xb83a04);      // the joint
    };
    piece(za, za + 1.22, y, y); piece(za + 1.22, za + 2.44, y, y); piece(za + 2.44, za + 3.66, y, y);
    piece(za + 3.66, za + 4.6, y, y + 0.22); piece(za + 4.6, za + 5.4, y + 0.22, y + 0.62);
    col.box(x - 0.04, x + 0.04, fy, y + 0.56, za + 5.3, za + 5.38, COL.blue); col.box(x - 0.2, x + 0.2, fy, fy + 0.03, za + 5.2, za + 5.48, COL.blue);      // a stand under its end, for now
    // the heap of pieces to go, the connectors, the toolbox
    for (let i = 0; i < 5; i++) col.rbox(78.95 + (i % 2) * 0.12, 88.4 + i * 0.03, fy + i * 0.05, fy + i * 0.05 + 0.045, 0.9, 1.2, 0.35 + i * 0.2 * (i % 2 ? 1 : -1), i % 2 ? COL.track : 0xe04e08);
    col.box(80.3, 80.8, fy, fy + 0.28, 88.2, 88.6, COL.card); { const [u0, v0, u1, v1] = uv('lblConn'); paint.quad(V(80.3, fy + 0.06, 88.2 - 0.002), V(80.8, fy + 0.06, 88.2 - 0.002), V(80.8, fy + 0.22, 88.2 - 0.002), V(80.3, fy + 0.22, 88.2 - 0.002), [0, 0, -1], [[u1, v0], [u0, v0], [u0, v1], [u1, v1]]); }
    for (let i = 0; i < 12; i++) col.box(80.35 + (i % 4) * 0.11, 80.42 + (i % 4) * 0.11, fy + 0.28, fy + 0.31, 88.25 + Math.floor(i / 4) * 0.11, 88.32 + Math.floor(i / 4) * 0.11, COL.track);
    col.box(79.0, 79.55, fy, fy + 0.22, 80.75, 81.0, COL.red); col.box(79.0, 79.55, fy + 0.22, fy + 0.24, 80.75, 81.0, 0x2a2a30);      // the toolbox
    solid(x - 0.6, x + 0.6, za, za + 5.7, 1.6); solid(78.3, 79.6, 87.7, 89.0, 0.3); solid(80.25, 80.85, 88.15, 88.65, 0.32);
  }
  yield;
  // ---- on the workbench (src/furnish.js), track parts: two short pieces, connectors, a booster tyre in its housing
  {
    const q = (k.plan.trackDock || []).find(r => Math.abs(r.x1 - r.x0 - 0.75) < 0.05 && Math.abs(r.z1 - r.z0 - 2) < 0.05);      // (the workbench: 2 m by 0.75)
    if (q) {
      const y = fy + 0.9, cx = (q.x0 + q.x1) / 2, cz = (q.z0 + q.z1) / 2;
      col.rbox(cx, cz - 0.45, y, y + 0.04, 0.55, 0.6, 0.2, COL.track); col.rbox(cx - 0.05, cz - 0.4, y + 0.04, y + 0.08, 0.55, 0.6, -0.15, 0xe04e08);
      for (let i = 0; i < 6; i++) col.box(cx - 0.2 + (i % 3) * 0.09, cx - 0.14 + (i % 3) * 0.09, y, y + 0.03, cz + 0.2 + Math.floor(i / 3) * 0.09, cz + 0.26 + Math.floor(i / 3) * 0.09, COL.track);
      col.geo(tyreGeometry(0.2, 0.09, 0.13, 36), new THREE.Matrix4().setPosition(cx, y + 0.096, cz + 0.62), COL.rubber);
      col.box(cx - 0.22, cx + 0.22, y, y + 0.03, cz + 0.4, cz + 0.84, COL.yellow);
    }
  }
  // ---- tyres: stacks of them, as the track's edges are marked out and as they came off the trucks
  // (The owner, 2026-12-09: the tyres were "faceted black discs", fourteen sides and six round. Now turned properly: see
  // tyreGeometry. Stacked as tyres are, each a little off the one under it.)
  const tyre = tyreGeometry(0.245, 0.15, 0.15, LOWMEM ? 30 : 48), wall = new THREE.RingGeometry(0.19, 0.2, LOWMEM ? 30 : 48).rotateX(-Math.PI / 2).translate(0, 0.072, 0);
  const tyres = (x, z, n) => {
    if (!clear(x - 0.25, x + 0.25, z - 0.25, z + 0.25)) return;
    for (let i = 0; i < n; i++) {
      const m = new THREE.Matrix4().makeRotationY(rnd() * 3).premultiply(new THREE.Matrix4().makeRotationX((rnd() - 0.5) * 0.03)).setPosition(x + (rnd() - 0.5) * 0.04, fy + 0.075 + i * 0.145, z + (rnd() - 0.5) * 0.04);
      col.geo(tyre.clone(), m, i === n - 1 && rnd() < 0.3 ? 0x46464a : 0x37373b);
      if (i === n - 1) col.geo(wall.clone(), m, 0x6c6c72);      // (the top one's sidewall: its raised ring, the one that catches the light)
    }
    solid(x - 0.25, x + 0.25, z - 0.25, z + 0.25, n * 0.15);
  };
  for (const [x, z, n] of [[88.0, 101.2, 5], [88.55, 101.4, 4], [88.25, 102.3, 6], [87.6, 102.4, 3], [79.2, 90.4, 4], [79.75, 90.3, 3], [84.6, 75.5, 4], [84.8, 88.6, 5], [84.35, 88.4, 3], [74.6, 93.6, 4], [74.4, 94.2, 6], [88.8, 74.0, 0]]) if (n) tyres(x, z, n);
  tyre.dispose(); wall.dispose();
  const cone = (x, z) => {
    if (!clear(x - 0.1, x + 0.1, z - 0.1, z + 0.1)) return;
    col.geo(new THREE.ConeGeometry(0.075, 0.3, 10, 1, true), new THREE.Matrix4().setPosition(x, fy + 0.17, z), COL.orange);
    col.geo(new THREE.CylinderGeometry(0.03, 0.044, 0.05, 10, 1, true), new THREE.Matrix4().setPosition(x, fy + 0.19, z), COL.white);
    col.box(x - 0.09, x + 0.09, fy, fy + 0.02, z - 0.09, z + 0.09, COL.black);
    solid(x - 0.1, x + 0.1, z - 0.1, z + 0.1, 0.3);
  };
  for (const [x, z] of [[86.5, 101.8], [86.5, 100.9], [83.4, 90.9], [85.3, 90.9], [78.8, 75.9], [80.6, 75.9]]) cone(x, z);
  yield;
  // ---- high-bay lamps down the room: a dome on a drop rod, its glow under it, its pool of light on the floor
  {
    const rows = [[81.65, [63.6, 69.0, 74.6, 80.2, 85.8, 91.4, 97.0, 101.6]], [75.35, [77.0, 82.6, 88.2]], [88.4, [68.2, 81.0, 94.8]]];
    const dome = new THREE.LatheGeometry([[0.03, 0.3], [0.08, 0.28], [0.16, 0.2], [0.27, 0.06], [0.3, 0.0], [0.29, 0.0]].map(([x, y]) => new THREE.Vector2(x, y)), 16);
    for (const [x, zs] of rows) for (const z of zs) {
      const y = fy + H - 0.95;
      col.box(x - 0.012, x + 0.012, y + 0.3, fy + H, z - 0.012, z + 0.012, 0x3a3e44);      // the rod
      col.box(x - 0.08, x + 0.08, y + 0.28, y + 0.42, z - 0.08, z + 0.08, 0x4a4e54);      // its driver box
      col.geo(dome.clone(), new THREE.Matrix4().setPosition(x, y, z), 0x3c4148);
      glow.geo(new THREE.CircleGeometry(0.26, 16).rotateX(Math.PI / 2), new THREE.Matrix4().setPosition(x, y + 0.01, z));
      const r = 2.6; pool.quad(V(x - r, fy + 0.012, z + r), V(x + r, fy + 0.012, z + r), V(x + r, fy + 0.012, z - r), V(x - r, fy + 0.012, z - r), [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]]);
    }
    dome.dispose();
  }
  yield;
  // the floor, now that what is painted on it is known
  const ct = yield* concreteTex(), pt = yield* paintTex(floorOps, R, rnd);
  M.concrete = floorMaterial(k, ct, pt, R);
  const meshes = [conc.mesh(M.concrete, 'toytrack-concrete'), paint.mesh(M.paint, 'toytrack-paint'), col.mesh(M.colour, 'toytrack-dress'), glow.mesh(M.glow, 'toytrack-lamps'), pool.mesh(M.pool, 'toytrack-pools')].filter(Boolean);
  for (const m of meshes) m.receiveShadow = true;
  for (const m of meshes) if (m.material === M.pool) m.renderOrder = 4;
  // (the floor and the pools lie in the floor's plane: kept out of its own reflection, as the building's floors are; and
  // not one of the building's floors to src/lights.js, which reads those once, its own way)
  if (k.museum && k.museum.floors) for (const m of meshes) if (m.material === M.concrete || m.material === M.pool) { m.geometry.type = 'TrackFloor'; k.museum.floors.push(m); }
  return {
    meshes,
    // How it shows, by the room's working lights: dim (its own glow, as the building's furniture) when they are out.
    level(lv) {
      M.concrete.emissiveIntensity = 0.08 + 0.5 * lv;
      M.paint.emissiveIntensity = 0.1 + 0.55 * lv;
      M.colour.emissiveIntensity = 0.1 + 0.55 * lv;
      M.glow.color.setRGB(0.25 + 2.7 * lv, 0.25 + 2.6 * lv, 0.24 + 2.4 * lv);
      M.pool.color.setRGB(0.22 * lv, 0.21 * lv, 0.18 * lv);
    },
  };
}
