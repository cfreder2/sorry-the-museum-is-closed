// What stands in the base under Butler Field (docs/FINALE.md). Fitted out like everything else back of house, by
// src/furnish.js: the items and recipes here are added to that file's own (src/secretfit.js calls installFinaleFit),
// so they are drawn in the same merged meshes, keep the same aisles and doorways clear and are solid in the same way.
// What cannot be painted boxes (glass and the crystal in it, lettering, the console's pads, the swivel chair, the
// parked robots, the map of the tunnel and the card) is left as a `mark` for src/finale.js to finish.
//
// No three.js and no DOM in here.

import { installLabKitFit } from './labkitfit.js';

// Lettering, by number: what src/finale.js paints into its own small sheet and sticks on at each 'blabel' mark.
export const BLABELS = [
  { t: 'AUTHORISED', s: 'PERSONNEL ONLY', kind: 'sign' }, { t: 'DO NOT FEED', s: 'THE MICE', kind: 'sign' }, { t: 'HIGH VOLTAGE', s: 'AND THEN SOME', kind: 'sign' }, { t: 'ROBOTS', s: 'CHARGE HERE', kind: 'sign' },
  { t: 'RECOVERED', kind: 'stencil' }, { t: 'GREEN CHEESE', kind: 'stencil' }, { t: 'NOT FOR HANGING', kind: 'stencil' }, { t: 'RETURN TO: NOBODY', kind: 'stencil' },
  { t: 'LAUNCH PAD 1', kind: 'stencil' }, { t: 'MIND THE CRAFT', s: 'IT IS VERY OLD', kind: 'sign' }, { t: 'KEEP OUT', s: 'OF THE SILO', kind: 'sign' }, { t: 'PROPERTY OF THE MUSEUM', kind: 'stencil' },
  { t: 'SIT HERE', s: 'AND LOOK OUT', kind: 'sign' }, { t: 'DESTINATION', kind: 'plate' }, { t: 'B2: HANGAR', kind: 'plate' }, { t: 'THIS WAY UP', kind: 'stencil' },
];

export function installFinaleFit({ def, RECIPES, FITOUT, OPTS, C, pick }) {
  const X = { olive: 0x4b5338, oliveD: 0x353b28, haz: 0xd8a418, black: 0x19191b, steel: 0x7c858c, steelD: 0x30353a, alloy: 0xaab4ba, green: 0x4dff8a, violet: 0xb07bff, amber: 0xffb347, red: 0xff4a3a, cyan: 0x6fe8ff, navy: 0x1c2638, cheese: 0x9fd86a };
  const hazard = (g, u0, u1, y0, y1, d) => { const n = Math.max(2, Math.round((u1 - u0) / 0.11)); for (let i = 0; i < n; i++) g.b(u0 + (u1 - u0) * i / n, u0 + (u1 - u0) * (i + 1) / n, y0, y1, d, d + 0.004, i % 2 ? X.black : X.haz); };
  installLabKitFit({ def, X, C, hazard });      // the Laboratory's shelves of glass, its fridge, coil and burner (src/labkitfit.js)

  // The tunnel's map on the wall, and the card on a stand in front of it (src/finale.js draws the map and the card).
  def('bMapStand', 1.8, 0.56, (g) => {
    g.b(-0.86, 0.86, 0.5, 1.6, 0, 0.03, X.steelD, 'metal'); g.b(-0.9, 0.9, 0.46, 0.5, 0, 0.05, X.black); g.b(-0.9, 0.9, 1.6, 1.64, 0, 0.05, X.black);
    g.mark('tunnelmap', 0, 0.036, 1.05, { w: 1.62, h: 1.0 });
    // the stand: a steel post and a sloping lid, low enough for a toy to reach
    g.bs(-0.16, 0.16, 0, 0.34, 0.24, 0.5, X.steelD, 'metal'); g.b(-0.24, 0.24, 0.34, 0.38, 0.18, 0.54, X.steel, 'metal');
    g.b(-0.2, 0.2, 0.38, 0.385, 0.22, 0.5, X.green, 'glow');
    g.mark('keycard', 0, 0.36, 0.39, {});
  });
  // The tone console: a long desk under the window, its top sloped towards whoever sits at it. The five pads on it are src/finale.js's.
  def('bToneConsole', 5.0, 1.0, (g, w, r) => {
    const e = w / 2;
    g.bs(-e, e, 0, 0.78, 0, 0.62, X.navy, 'metal'); g.b(-e, e, 0.78, 0.84, -0.02, 0.98, X.steelD, 'metal', true);
    g.s(-e, e, 0.78, 0.84, -0.02, 0.98);
    hazard(g, -e + 0.05, e - 0.05, 0.05, 0.13, 0.621);
    // (no row of little lamps on its front any more: the five keys are there now, big, lit with the pads: src/finale.js)
    g.b(-e + 0.1, e - 0.1, 0.84, 1.3, 0.0, 0.08, X.black); for (let i = 0; i < 6; i++) g.b(-e + 0.2 + i * 0.78, -e + 0.9 + i * 0.78, 0.9, 1.24, 0.08, 0.084, pick(r, [0x1d3a5a, 0x183a2a, 0x2a2a44]), 'glow');
    g.mark('toneconsole', 0, 0.6, 0.86, { w });
  });
  // The signal wall: the big screen on the control room's back wall. Its frame is here; what is on it (the scientists' work
  // on the call: src/ctrlroom.js) is drawn at its 'signalscreen' mark.
  def('bSignalWall', 4.4, 0.25, (g, w) => {
    const e = w / 2; g.b(-e, e, 0.9, 2.7, 0, 0.12, X.black); g.b(-e, e, 0.86, 0.9, 0, 0.16, X.steelD, 'metal'); g.b(-e, e, 2.7, 2.74, 0, 0.16, X.steelD, 'metal');
    g.s(-e, e, 0.86, 2.74, 0, 0.16);
    g.mark('signalscreen', 0, 0.122, 0.96, { w: w - 0.14, h: 1.68 });
  });
  // The Director's files (src/dirfiles.js; the words, src/dirfiletext.js): a long, low cabinet of olive steel with three
  // wide drawers (the visitors, the studies he ordered, his journal), and on its top a sloped reading board under a green
  // banker's lamp, where a file is laid open to be read. The owner, 2026-12-09: "the directors office should let you see
  // more files". Low, so a toy on the floor can reach the drawers. The drawers' fronts are src/dirfiles.js's (they slide
  // out); drawn here are the dark openings they shut over, the board, the lamp, his in-tray and his rubber stamp.
  def('bDirFiles', 1.7, 0.62, (g, w) => {
    const e = w / 2, D = 0.6, top = 0.78, ang = 25 * Math.PI / 180, ca = Math.cos(ang), sa = Math.sin(ang), DU = [-0.54, 0, 0.54], DW = 0.5;
    g.b(-e + 0.02, e - 0.02, 0, 0.06, 0.03, D - 0.03, X.black);
    g.b(-e, e, 0.06, top, 0, D, X.oliveD, 'metal'); g.s(-e, e, 0, top + 0.03, 0, D);
    for (const u of DU) g.f(u - DW / 2, u + DW / 2, 0.1, 0.7, D + 0.002, X.black);
    g.b(-e - 0.02, e + 0.02, top, top + 0.03, -0.0, D + 0.03, C.woodD);
    // the reading board: its lower edge on a rail at the front, its upper edge on a block at the back
    const bd = 0.333, by = 0.976, L2 = 0.25;
    g.ob(0, by, bd, [0.37, 0, 0], [0, L2 * sa, -L2 * ca], 0.012, C.woodD);
    g.ob(0, by + 0.013 * ca, bd + 0.013 * sa, [0.345, 0, 0], [0, 0.235 * sa, -0.235 * ca], 0.0015, 0x2c5a3c);      // (green leather)
    g.b(-0.38, 0.38, top + 0.03, 0.872, 0.548, 0.578, C.woodD); g.b(-0.36, 0.36, top + 0.03, 1.07, 0.07, 0.11, C.woodD);
    g.s(-0.38, 0.38, top, 1.08, 0.07, 0.58);
    // the lamp: brass foot and stem, a green glass shade
    g.c(-0.62, top + 0.045, 0.3, 0.075, 0.03, 'y', C.gilt, 'metal', 12); g.c(-0.62, top + 0.17, 0.3, 0.012, 0.24, 'y', C.gilt, 'metal');
    g.c(-0.62, top + 0.31, 0.33, 0.065, 0.36, 'u', 0x1f7a44, 'glow', 10); g.b(-0.8, -0.44, top + 0.25, top + 0.262, 0.27, 0.39, C.lamp, 'glow');
    // the in-tray, full; the ink pad and the stamp he uses on every study
    g.b(0.42, 0.8, top + 0.03, top + 0.05, 0.1, 0.46, C.steelL, 'metal'); g.b(0.45, 0.77, top + 0.05, top + 0.1, 0.13, 0.43, C.white);
    g.b(0.47, 0.67, top + 0.03, top + 0.045, 0.49, 0.6, C.redD); g.c(0.62, top + 0.09, 0.54, 0.022, 0.07, 'y', C.woodL); g.c(0.62, top + 0.135, 0.54, 0.035, 0.03, 'y', C.woodD);
    g.mark('dfiles', 0, D, 0, { w, D, du: DU, dw: DW, dy: [0.1, 0.7], board: { d: bd + 0.0145 * sa, y: by + 0.0145 * ca }, ang });
  });
  // The chair at it: a footprint only, drawn and turned by src/finale.js. Pushed back to the console's end, out of the
  // way: stood in front of the pads, it hid them from the toy pulled up to play (the owner, 2026-12-04).
  def('bSwivel', 0.9, 0.9, (g) => { g.s(-0.3, 0.3, 0, 0.5, 0.15, 0.75); g.mark('swivel', 0, 0.45, 0, {}); });
  // A crystal in a jar: the plinth it stands on and the lid; the glass and what glows in it are src/finale.js's.
  def('bCrystalJar', 1.2, 1.2, (g, w, r, o = {}) => {
    const big = !!o.big, rad = big ? 0.6 : 0.32, h = big ? 1.8 : 0.9 + r() * 0.3, base = 0.32, d = 0.6;
    g.c(0, base / 2, d, rad + 0.09, base, 'y', X.steelD, 'metal', 14); g.c(0, base - 0.024, d, rad + 0.11, 0.04, 'y', X.steel, 'metal', 14);      // (the collar's top a little under the plinth's, not in it)
    hazard(g, -rad - 0.05, rad + 0.05, 0.04, 0.12, d + rad + 0.09);
    // (the lid: on top; on the one that has been got into, off, stood on its edge against the plinth. Its glass is broken
    // off low, src/finale.js, and the lid stayed up where the top had been, over nothing. The owner, 2026-12-09: "Not sure
    // what is up with this?")
    if (o.cracked) { const u = rad + 0.15; g.c(u, rad + 0.07, d, rad + 0.06, 0.12, 'x', X.steelD, 'metal', 14); g.c(u + 0.09, rad + 0.07, d, rad * 0.45, 0.07, 'x', X.steel, 'metal', 10); }
    else { g.c(0, base + h + 0.06, d, rad + 0.06, 0.12, 'y', X.steelD, 'metal', 14); g.c(0, base + h + 0.15, d, rad * 0.45, 0.07, 'y', X.steel, 'metal', 10); }
    g.c(0, base + 0.012, d, rad - 0.02, 0.02, 'y', o.col === 'violet' ? X.violet : X.green, 'glow', 14);
    g.s(-rad - 0.1, rad + (o.cracked ? 0.35 : 0.1), 0, base + (o.cracked ? h * 0.45 : h) + 0.2, d - rad - 0.1, d + rad + 0.1);
    g.mark('crystal', 0, d, base, { r: rad, h, big, col: o.col || pick(r, ['green', 'green', 'violet', 'amber']), cracked: !!o.cracked });
  });
  // A crate of something recovered, stencilled; sometimes another on it.
  def('bCrate', 1.5, 1.0, (g, w, r, o = {}) => {
    const crate = (u0, u1, y0, y1, d0, d1, lab) => {
      const c = r() < 0.6 ? X.olive : C.pine, c2 = c === X.olive ? X.oliveD : C.cardD;
      g.b(u0, u1, y0, y1, d0, d1, c);
      for (const u of [u0, u1 - 0.06]) g.b(u, u + 0.06, y0, y1, d1, d1 + 0.02, c2); g.b(u0, u1, y0, y0 + 0.06, d1, d1 + 0.02, c2); g.b(u0, u1, y1 - 0.06, y1, d1, d1 + 0.02, c2);
      g.mark('blabel', (u0 + u1) / 2, d1 + 0.024, (y0 + y1) / 2, { k: lab, w: Math.min(0.95, u1 - u0 - 0.2), h: Math.min(0.24, (y1 - y0) * 0.4) });
    };
    const cw = 1.0 + r() * 0.4, h = 0.6 + r() * 0.5, cd = 0.6 + r() * 0.3; let top = h;
    crate(-cw / 2, cw / 2, 0, h, 0.02, 0.02 + cd, o.k != null ? o.k : pick(r, [4, 4, 5, 6, 7, 11, 15]));
    if (r() < 0.5) { const h2 = 0.35 + r() * 0.3; crate(-cw / 2 + 0.08, cw / 2 - 0.2, h, h + h2, 0.06, cd - 0.04, pick(r, [4, 6, 7, 15])); top = h + h2; }
    g.s(-cw / 2, cw / 2, 0, top, 0.02, 0.04 + cd);
  });
  // A warning plate on the wall at a toy's height.
  def('bSign', 1.2, 0.04, (g, w, r, o = {}) => { g.b(-0.5, 0.5, 0.45, 1.15, 0, 0.02, X.haz); g.b(-0.52, 0.52, 0.43, 0.45, 0, 0.025, X.black); g.b(-0.52, 0.52, 1.15, 1.17, 0, 0.025, X.black); g.mark('blabel', 0, 0.026, 0.8, { k: o.k != null ? o.k : 0, w: 0.94, h: 0.62 }); });
  // A robot's charging dock: a plate on the floor, a post with its lights; the robot on it is src/finale.js's.
  def('bDock', 1.3, 1.3, (g, w, r) => {
    g.b(-0.6, 0.6, 0, 0.03, 0.05, 1.25, X.steelD, 'metal'); hazard(g, -0.6, 0.6, 0.005, 0.03, 1.25);
    g.bs(-0.2, 0.2, 0, 1.4, 0.0, 0.18, X.steel, 'metal'); g.b(-0.12, 0.12, 1.1, 1.3, 0.18, 0.184, r() < 0.25 ? X.amber : X.green, 'glow');
    g.c(0, 0.6, 0.24, 0.05, 0.12, 'd', X.black, 'matte', 8);
    g.mark('robot', 0, 0.7, 0.03, { asleep: r() < 0.7 });
  });
  // A bunk: two berths in a steel frame, made up the army way.
  def('bBunk', 2.1, 0.95, (g) => {
    for (const u of [-1.0, 1.0]) for (const d of [0.05, 0.9]) g.bs(u - 0.025, u + 0.025, 0, 1.75, d - 0.025, d + 0.025, X.steelD, 'metal');
    for (const y of [0.35, 1.25]) { g.b(-1.0, 1.0, y - 0.05, y, 0.05, 0.9, X.steel, 'metal', true); g.b(-0.98, 0.98, y, y + 0.14, 0.07, 0.88, X.olive); g.b(0.55, 0.92, y + 0.14, y + 0.24, 0.15, 0.8, C.tissue); }
    g.s(-1.0, 1.0, 0.3, 1.75, 0.05, 0.9);
  });
  // What the base runs on: a tall drum in a cage, humming, lit from inside.
  def('bReactor', 3.2, 3.2, (g) => {
    const d = 1.6;
    g.c(0, 0.15, d, 1.5, 0.3, 'y', X.steelD, 'metal', 20); hazard(g, -1.5, 1.5, 0.02, 0.12, d + 1.5);
    g.c(0, 1.6, d, 1.0, 2.6, 'y', X.alloy, 'metal', 20);
    for (const y of [0.7, 1.4, 2.1, 2.8]) g.c(0, y, d, 1.04, 0.1, 'y', X.green, 'glow', 20);
    g.c(0, 3.0, d, 0.5, 0.3, 'y', X.steelD, 'metal', 12);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.c(Math.cos(a) * 1.35, 1.7, d + Math.sin(a) * 1.35, 0.05, 3.2, 'y', X.steel, 'metal', 6); }
    g.s(-1.5, 1.5, 0, 3.3, d - 1.5, d + 1.5);
  });
  // The plan table: the city, the park and the silo on it, lit from underneath (src/finale.js paints the top).
  def('bPlanTable', 4.2, 2.6, (g) => {
    for (const u of [-1.9, 1.9]) for (const d of [0.25, 2.35]) g.bs(u - 0.06, u + 0.06, 0, 0.82, d - 0.06, d + 0.06, X.steelD, 'metal');
    g.b(-2.1, 2.1, 0.82, 0.88, 0.05, 2.55, X.steelD, 'metal', true); g.s(-2.1, 2.1, 0.8, 0.9, 0.05, 2.55);
    g.mark('plantable', 0, 1.3, 0.885, { w: 4.0, d: 2.4 });
  });
  // A wheel of cheese on a little table. It is green.
  def('bCheese', 0.9, 0.9, (g) => { g.bs(-0.4, 0.4, 0, 0.5, 0.05, 0.85, C.woodL); g.c(0, 0.6, 0.45, 0.3, 0.2, 'y', X.cheese, 'glow', 16); g.b(0.05, 0.3, 0.5, 0.706, 0.4, 0.42, X.steelD); });      // (the knife's back a little proud of the cheese's top, not in it)

  // ---- each room's one thing (the owner, 2026-12-05: "every room must do SOMETHING"; docs/BASE-ROOMS.md). What stands still
  // is drawn here; what moves is src/baserooms.js's, at the marks.
  // The Laboratory's reaction rig: a big glass vat of green on a steel base, a tall bench beside it with a blue flask on its
  // very edge, a little chute from the bench to the vat. Knock the bench and the flask goes in.
  def('bReactionRig', 3.6, 2.4, (g) => {
    const vu = 0.8, vd = 1.3, vr = 0.72;
    g.c(vu, 0.08, vd, vr + 0.14, 0.16, 'y', X.steelD, 'metal', 20); hazard(g, vu - vr - 0.1, vu + vr + 0.1, 0.02, 0.1, vd + vr + 0.14);
    g.c(vu, 1.27, vd, vr + 0.06, 0.06, 'y', X.steel, 'metal', 20); g.c(vu, 0.2, vd, vr + 0.06, 0.06, 'y', X.steel, 'metal', 20);
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + 0.4; g.c(vu + Math.cos(a) * (vr + 0.05), 0.74, vd + Math.sin(a) * (vr + 0.05), 0.025, 1.08, 'y', X.steel, 'metal', 6); }
    g.s(vu - vr - 0.14, vu + vr + 0.14, 0, 1.32, vd - vr - 0.14, vd + vr + 0.14);
    // the tall bench, the flask's
    for (const u of [-1.65, -0.38]) for (const d of [0.95, 1.65]) g.bs(u - 0.03, u + 0.03, 0, 1.42, d - 0.03, d + 0.03, X.steelD, 'metal');
    g.b(-1.7, -0.33, 1.42, 1.47, 0.9, 1.7, X.alloy, 'metal', true); g.b(-1.66, -0.37, 0.4, 0.44, 0.92, 1.68, X.steelD, 'metal');
    g.s(-1.7, -0.33, 0.38, 1.47, 0.9, 1.7);
    // racks of little bottles at the back of the bench, and the chute: a steel trough from its edge down to the vat's lip
    for (let i = 0; i < 5; i++) g.c(-1.55 + i * 0.2, 1.55, 1.0, 0.04, 0.16, 'y', [X.violet, X.amber, X.green, X.cyan, X.red][i], 'glow', 8);
    g.b(-0.36, 0.1, 1.38, 1.42, 1.22, 1.38, X.steel, 'metal');
    g.mark('rigflask', -0.42, 1.3, 1.47, {}); g.mark('rigvat', vu, vd, 0.2, { r: vr, h: 1.06 }); g.mark('rigbench', -1.02, 1.3, 0, { hw: 0.7, hd: 0.42 });
    // gauges and a gas bottle chained to the vat's base: what it is a reaction of
    for (const u of [1.75, 2.0]) { g.c(u - 0.2, 0.7, 0.35, 0.12, 1.4, 'y', u > 1.8 ? X.green : X.cyan, 'matte', 10); g.c(u - 0.2, 1.45, 0.35, 0.05, 0.1, 'y', X.steelD, 'metal', 8); }
    g.s(1.4, 1.95, 0, 1.5, 0.2, 0.5);
  });
  // The Crystal laboratory's resonance plate: a ring on the floor in front of the big jar, a tuning fork at its back.
  def('bResonator', 2.0, 2.0, (g) => {
    g.c(0, 0.012, 1.0, 0.95, 0.024, 'y', X.violet, 'glow', 28); g.c(0, 0.026, 1.0, 0.9, 0.006, 'y', X.steelD, 'metal', 28);      // (a steel plate with a thin violet rim: it was a wide glowing pink ring, loud over the floor)
    g.s(-0.3, 0.3, 0, 1.5, 0.02, 0.32);      // (the tuning fork on its sound box: drawn, and rung, by src/baserooms.js)
    g.mark('resonate', 0, 1.0, 0, { r: 0.85 });
  });
  // Crew quarters: a footlocker in the middle of the room with a big wind-up alarm clock on it (the clock is src/baserooms.js's).
  def('bAlarmClock', 1.0, 0.6, (g) => {
    g.bs(-0.45, 0.45, 0, 0.42, 0.05, 0.55, X.olive); g.b(-0.47, 0.47, 0.42, 0.46, 0.03, 0.57, X.oliveD); g.b(-0.08, 0.08, 0.3, 0.38, 0.55, 0.57, X.steel, 'metal');
    g.mark('alarmclock', 0.05, 0.3, 0.46, {});
  });
  // The mess hall's drinks machine: red, lit, rows of cans behind its glass, a flap at the foot where they come out.
  def('bVendo', 1.0, 0.85, (g) => {
    g.bs(-0.48, 0.48, 0, 1.9, 0, 0.8, X.red); g.b(-0.4, 0.2, 0.55, 1.75, 0.8, 0.805, X.navy);
    for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) g.c(-0.32 + c * 0.15, 0.7 + r * 0.22, 0.79, 0.045, 0.13, 'y', [X.cyan, X.green, X.amber, X.violet][(r + c) % 4], 'glow', 8);
    g.b(0.26, 0.42, 1.2, 1.6, 0.8, 0.81, X.black); g.b(0.29, 0.39, 1.45, 1.55, 0.81, 0.815, X.green, 'glow');
    g.b(-0.4, 0.4, 0.15, 0.4, 0.8, 0.82, X.black);
    g.mark('vendo', 0, 0.95, 0.12, {});
  });
  // The robot bay's charging plate: a big plate with a lightning stripe, two coil posts at its sides.
  def('bChargePad', 1.8, 1.8, (g) => {
    g.b(-0.8, 0.8, 0, 0.03, 0.1, 1.7, X.steelD, 'metal'); hazard(g, -0.8, 0.8, 0.005, 0.03, 1.7); hazard(g, -0.8, 0.8, 0.005, 0.03, 0.096);      // (the near stripes on the plate's edge, as the far ones are: laid inside it, their top and back were the plate's)
    const bolt = [[-0.1, 0.35, 0.18, 0.8], [-0.18, 0.18, 0.78, 0.98], [-0.12, 0.12, 0.96, 1.45]];
    for (const [u0, u1, d0, d1] of bolt) g.b(u0, u1, 0.03, 0.035, d0, d1, X.cyan, 'glow');
    for (const u of [-0.85, 0.85]) { g.bs(u - 0.08, u + 0.08, 0, 1.1, 0.82, 0.98, X.steel, 'metal'); for (let i = 0; i < 6; i++) g.c(u, 0.3 + i * 0.13, 0.9, 0.11, 0.05, 'y', X.amber, 'metal', 10); g.c(u, 1.16, 0.9, 0.06, 0.12, 'y', X.cyan, 'glow', 10); }
    g.mark('chargepad', 0, 0.9, 0, { r: 0.7 });
  });
  // The robot bay's mouse game (src/robotbay.js): a dock with a plate for the toy and one for the robot it drives, and a tin box of
  // wind-up mice with a hatch at its foot. The robot, the hatch's flap, the box's label and the mice are robotbay.js's.
  def('bPilotDock', 2.4, 1.4, (g) => {
    for (const u of [-0.6, 0.6]) { g.b(u - 0.5, u + 0.5, 0, 0.025, 0.25, 1.35, X.steelD, 'metal'); hazard(g, u - 0.5, u + 0.5, 0.004, 0.025, 1.35); }
    g.bs(-0.1, 0.1, 0, 1.2, 0, 0.2, X.steel, 'metal'); g.b(-0.07, 0.07, 0.9, 1.1, 0.2, 0.204, X.green, 'glow'); g.b(-0.6, 0.6, 0.02, 0.06, 0.08, 0.14, X.black);
    g.mark('pilotdock', -0.6, 0.8, 0.03, {}); g.mark('pilotbot', 0.6, 0.8, 0.03, {});
  });
  def('bMouseBox', 1.3, 1.0, (g) => {
    const tin = 0xb8322a, cream = 0xe8dcc0;
    g.b(-0.6, 0.6, 0, 0.62, 0.1, 0.5, tin, 'metal'); g.b(-0.26, 0.26, 0, 0.26, 0.494, 0.504, X.black);      // (the hatch a little proud of the tin's face, not in it)
    for (const [u0, u1] of [[-0.6, -0.26], [0.26, 0.6]]) g.b(u0, u1, 0, 0.62, 0.5, 0.9, tin, 'metal'); g.b(-0.26, 0.26, 0.26, 0.62, 0.5, 0.9, tin, 'metal');
    g.b(-0.61, 0.61, 0.4, 0.5, 0.09, 0.91, cream); g.b(-0.63, 0.63, 0.62, 0.66, 0.07, 0.93, X.steelD, 'metal');
    g.s(-0.63, 0.63, 0, 0.66, 0.07, 0.93); g.mark('mousebox', 0, 0.9, 0, { w: 0.52, h: 0.26 });
  });
  // The records room's dominoes: a row of tall filing cabinets standing on their own, nobody knows why. src/baserooms.js
  // draws them (they fall) and makes them solid while they stand; here, only the floor they need.
  def('bDomino', 6.0, 0.9, (g) => { g.mark('domino', 0, 0.45, 0, { n: 7, w: 6.0 }); });
  // The stores' box trap: a big cardboard box hung on a rope over a square of hazard tape. Under it, it drops on you.
  def('bBoxTrap', 1.6, 1.6, (g) => {
    hazard(g, -0.75, 0.75, 0.003, 0.012, 0.05); hazard(g, -0.75, 0.75, 0.003, 0.012, 1.55);
    for (const u of [-0.75, 0.72]) g.b(u, u + 0.03, 0.003, 0.012, 0.05, 1.55, X.haz);
    g.mark('boxtrap', 0, 0.8, 0, {});
  });

  // ---- the rooms ----
  RECIPES.bCheck = R => {
    R.walls(['counter', 'monitorWall', 'keyCabinet', ['bSign', 1.2, { k: 0 }], 'lockerRun', 'lockerRun', 'radios', 'extinguisher', 'noticeboard', 'filing'], { gap: 0.4, once: true });
    R.scatter(['stanchions', 'bin'], 2);
    R.services('coldlights', 'tray');
  };
  RECIPES.bLab = R => {
    const { L, W } = R;
    // (the owner, 2026-12-05: "I'm not sure what is the point of the laboratory room, it's giant, and repetitive ... you can
    // combine two beakers to make an explosion". The rig is the room: src/baserooms.js. Round it, things in ones and twos.)
    R.force(['bReactionRig', 3.6], L / 2, W / 2 + 0.6, 'b-', 2.2);
    // Two banks of tall racks either side of it, three to a row, close enough that one knocked over takes the next with it
    // (src/labkit.js. The owner, 2026-12-09: "The lab should have rows of shelves you can knock over").
    for (const [a0, f] of [[2.3, 'a+'], [L - 2.3, 'a-']]) for (let i = 0; i < 3; i++) R.force(['bLabRack', 2.0], f === 'a+' ? a0 + i * 1.45 : a0 - i * 1.45, W * 0.42, f, 0.25);
    R.walls(['fumecupboard', 'bLabShelf', 'sink', 'xShelfJars', 'bLabShelf', 'microscopeBench', 'gasBottles', ['bSign', 1.2, { k: 1 }], 'bLabFridge', 'bLabShelf', 'washTank', 'dryingRack', 'bLabShelf'], { gap: 0.6, once: true });
    for (const [a, b, f, it] of [[0.3, 0.62, 'b-', 'bTesla'], [0.68, 0.84, 'b-', 'bBunsenBench']]) R.putC(it, L * a, W * b, f, 0.4);      // (src/labkit.js: glass to knock off, the fridge, the coil, the burner)
    for (const [a, b, f, it] of [[0.3, 0.8, 'b-', 'lightTable'], [0.74, 0.18, 'b+', 'xrayTable']]) R.putC(it, L * a, W * b, f, 0.3);      // (fewer tables: the racks have the floor. The room was cut down too, 2026-12-09)
    R.scatter(['stool', 'xDevice', 'taboret'], 3);
    R.services('coldlights', 'duct');
  };
  RECIPES.bCrystal = R => {
    const { L, W } = R;
    R.force(['bCrystalJar', 1.6, { big: true, col: 'green' }], L / 2, W * 0.72, 'b-', 1.6);
    R.walls([['xSecret', 2.0, { kind: 'cage' }], ['bSign', 1.2, { k: 1 }], 'xShelfJars', 'xShelfJars', 'labBench', 'xShelfJars', 'gasBottles', 'xShelfJars'], { gap: 0.2, once: true });      // (TOP SECRET, the pets' cages: src/topsecret.js)
    R.grid(['bCrystalJar', 1.2], { da: 2.6, db: 2.2, face: 'a+', rows: 1, ma: 2 });
    R.putC(['bCrystalJar', 1.2, { cracked: true, col: 'green' }], 2.2, W - 2.4, 'b-', 0.3);       // and one that has been got into
    R.force(['bResonator', 2.0], L / 2, W * 0.72 - 2.6, 'b-', 1.1);      // (the room's one thing: src/baserooms.js)
    R.services('coldlights', 'pipes');
  };
  RECIPES.bCrew = R => {
    R.force('bAlarmClock', R.L / 2, R.W / 2, 'b-', 0.9);      // (the room's one thing: src/baserooms.js)
    R.walls(['bBunk', 'bBunk', 'lockerRun', 'bBunk', 'bBunk', 'lockerRun', 'coatstand', 'bBunk', 'bBunk', 'lockerRun'], { walls: 'long', gap: 0.35 });
    R.scatter(['armchair', 'coffeeTable', 'bin', 'armchair'], 4);
    R.services('lights');
  };
  RECIPES.bMess = R => {
    R.walls(['bVendo', 'kitchenette', 'fridge', 'waterCooler', 'noticeboard', 'kitchenette', 'trayReturn', 'bin'], { gap: 0.3, once: true });      // (bVendo: the room's one thing, src/baserooms.js)
    R.grid(['cafeTable', 1.9, { square: true }], { da: 3.0, db: 3.0, face: 'a+', rows: 2, max: 8 });
    R.scatter(['bCheese'], 1, { gap: 0.6 });
    R.services('lights');
  };
  RECIPES.bPower = R => {
    const { L, W } = R;
    R.force('bReactor', L / 2, W / 2 - 1.6, 'b+', 2.6);
    R.walls(['switchgear', 'transformer', ['bSign', 1.2, { k: 2 }], 'pumpSet', 'tank', 'batteryRack', 'switchgear', 'extinguisher', 'transformer'], { gap: 0.35, once: true });
    R.services('coldlights', 'pipes', 'pipes2', 'tray');
  };
  RECIPES.bBay = R => {
    R.force(['bChargePad', 1.8], R.L / 2, R.W / 2, 'b-', 1.3);      // (the room's one thing: src/baserooms.js)
    R.force(['bPilotDock', 2.4], R.L * 0.6, R.W * 0.82, 'b-', 1.5); R.force(['bMouseBox', 1.3], R.L * 0.82, R.W / 2, 'a-', 1.0);      // (the mouse game: src/robotbay.js)
    R.walls([['bSign', 1.2, { k: 3 }], 'bDock', 'bDock', 'bDock', 'bDock', 'bDock', 'bDock', 'bDock', 'bDock'], { walls: 'side0', gap: 1.0, once: true });
    R.walls(['toolchest', 'workbench', 'batteryRack', 'serverRack', 'workbench', 'toolchest', 'extinguisher', 'bCrate'], { gap: 0.4, once: true });
    R.scatter(['trolley', 'rollcage'], 2);
    R.services('coldlights', 'tray');
  };
  RECIPES.bRecords = R => {
    R.force(['bDomino', 6.0], R.L / 2, R.W * 0.6, 'b-', 0);      // (the room's one thing: src/baserooms.js)
    R.grid(['stack', 1, { k: 'archive' }], { da: 1.9, db: 0.95, face: 'a+', fit: true, mb: 0.05, ma: 0.9 });
    R.walls(['filing', 'filing', 'filing', ['bSign', 1.2, { k: 0 }], 'filing', 'cardcatalogue', 'filing'], { gap: 0.1, once: true });
    R.scatter(['booktrolley', 'kickstool'], 2);
    R.services('lights', 'pipes');
  };
  RECIPES.bStores = R => {
    R.walls([['xSecret', 2.0, { kind: 'scanner' }]], { gap: 0.4, once: true });      // (TOP SECRET, the replication scanner: src/topsecret.js. It was in the records room, sealed 2026-12-09)
    R.walls([['xSecret', 2.0, { kind: 'robots' }]], { gap: 0.4, once: true });      // (TOP SECRET, robots on charge: src/topsecret.js)
    R.force(['bBoxTrap', 1.6], R.L * 0.5, R.W * 0.5, 'b-', 1.3);      // (the room's one thing: src/baserooms.js)
    R.walls([['shelf', 1.2, { k: 'boxes' }], 'bCrate', 'crates', ['shelf', 1.2, { k: 'objects' }], 'bCrate', 'gasBottles', 'bCrate', 'crate', 'foldedTables'], { gap: 0.3, skip: 0.2 });
    R.grid('bCrate', { da: 3.4, db: 2.2, face: 'in', rows: 2, skip: 0.3 });
    R.scatter(['pallettruck', 'pallets', 'trolley', 'ladder'], 4);
    R.services('lights', 'pipes');
  };
  RECIPES.bOffice = R => {
    const e = R.quietEnd();
    R.rug(e ? 0.72 : 0.28, 0.5, 4.6, 3.2);
    R.end(['desk', 2.4, { grand: true }], e, 1.2, true);
    R.walls([['xSecret', 2.0, { kind: 'amp' }]], { gap: 0.4, once: true });      // (TOP SECRET, the amplifier: src/topsecret.js)
    // His files (src/dirfiles.js), and the floor in front of them kept clear: the toy pulls up there to open a drawer.
    if (R.walls(['bDirFiles'], { gap: 0.4, once: true }) && R.last) {
      const q = R.last, m = 1.7;
      R.clear.push(q.fx > 0.5 ? { x0: q.x1, x1: q.x1 + m, z0: q.z0, z1: q.z1 } : q.fx < -0.5 ? { x0: q.x0 - m, x1: q.x0, z0: q.z0, z1: q.z1 } : q.fz > 0.5 ? { x0: q.x0, x1: q.x1, z0: q.z1, z1: q.z1 + m } : { x0: q.x0, x1: q.x1, z0: q.z0 - m, z1: q.z0 });
    }
    R.walls(['bookcase', 'bookcase', 'pictureWall', 'sideboard', 'plant', 'bookcase', 'filing', 'pictureWall', 'noticeboard'], { gap: 0.3, once: true });
    R.scatter(['armchair', 'armchair', 'coffeeTable', 'plant'], 4);
    R.services('lights');
  };
  RECIPES.bSit = R => {
    const { L, W } = R;
    R.force('bPlanTable', L / 2, W / 2 - 1.3, 'b+', 2.4);
    R.walls(['monitorWall', 'noticeboard', 'radios', 'filing', 'serverRack', 'screen', 'filing', ['bSign', 1.2, { k: 0 }]], { gap: 0.4, once: true });
    R.services('coldlights', 'tray');
  };
  RECIPES.bCtrl = R => {
    const { L, W } = R;
    // the console under the window, the chair at it with its back to the room
    for (const a of [L / 2 + 2, L / 2 - 4, L / 2 + 4]) if (R.put(['bToneConsole', 5.0], a, W - 1.75, 'b-')) { R.force('bSwivel', a + 2.15, W - 3.3, 'b+', 0.5); break; }      // (clear of the way in to each door)
    R.walls(['monitorWall', 'serverRack', 'serverRack', 'radios', 'bSignalWall', 'serverRack', 'keyCabinet', ['bSign', 1.2, { k: 12 }]], { walls: 'side0', gap: 0.4, once: true });      // (the second screen: the signal wall, src/ctrlroom.js)
    R.walls(['serverRack', 'console', 'extinguisher'], { walls: 'short', gap: 0.4, once: true });
    R.services('coldlights', 'tray');
  };
  RECIPES.bHangar = R => {
    R.walls(['crates', ['bCrate', 1.5, { k: 5 }], 'gasBottles', 'toolchest', 'bCrate', 'tank', 'workbench', ['bSign', 1.2, { k: 9 }], 'sheetRack', 'bCrate', 'crates', 'rollcage', ['bSign', 1.2, { k: 10 }], 'scissorLift'], { gap: 1.4, once: true });
    // (no strip lights: they would run across the hole in the ceiling where the shaft goes up; src/finale.js lights the shaft)
  };
  RECIPES.bArchive = R => {
    R.walls([['rack', 3.2], ['bCrate', 1.5, { k: 4 }], 'crates', ['bCrate', 1.5, { k: 6 }], 'frameRack', ['shelf', 1.2, { k: 'boxes' }], ['bCrate', 1.5, { k: 7 }], 'canvasRack', 'wrappedFurniture', ['bCrate', 1.5, { k: 11 }], 'frameRack'], { gap: 0.5, once: true });
    R.services('lights');
  };
  // The Debriefing room also has the way on: the tunnel's map, and the card, beside the blast door.
  const brief = RECIPES.xBrief;
  RECIPES.xBrief = R => {
    const { W } = R;
    for (const a of [1.5, 1.2, 1.8, 7.5]) if (R.put('bMapStand', a, W, 'b-', 0.05)) break;
    // A bay kept bare for the bin the base's robots throw the toy into (src/guards.js _baseBin): against the south wall, half
    // way along, off the way across the room from its door to the blast door (the owner, 2026-12-05: "the location of this
    // needs to be like off to the side"), with nothing hung over it and the floor in front of it clear to land the toy on.
    // Room for the bin (1.9 m), the bags beside it (1 m) and a margin; its middle and which way it faces kept on the room.
    const r = R.room, bx = r.x0 + 2.8, bz = r.z0;
    R.taken.push({ x0: bx - 1.25, x1: bx + 2.15, z0: bz, z1: bz + 1.35 });
    R.clear.push({ x0: bx - 1.25, x1: bx + 1.0, z0: bz + 1.35, z1: bz + 2.4 });
    r.binBay = { x: bx, z: bz + 0.55 + 0.12, nx: 0, nz: 1 };
    brief(R);
  };
  FITOUT.unshift([/^Security checkpoint$/i, 'bCheck'], [/^Laboratory$/i, 'bLab'], [/^Crystal laboratory/i, 'bCrystal'], [/^Crew quarters/i, 'bCrew'], [/^Mess hall/i, 'bMess'], [/^Generator hall/i, 'bPower'],
    [/^Robot bay/i, 'bBay'], [/^Records room/i, 'bRecords'], [/^Stores$/i, 'bStores'], [/^Office of the Director, special/i, 'bOffice'], [/^Situation room/i, 'bSit'], [/^Control room$/i, 'bCtrl'], [/^Hangar$/i, 'bHangar'], [/^Archive$/i, 'bArchive']);
}
