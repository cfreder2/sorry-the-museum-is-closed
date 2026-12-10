// What stands in the rooms that are on no drawing: a government store, twelve metres down.
//
// Invented from end to end. It is fitted out the way everything else back of house is, by
// src/furnish.js: the items and recipes here are added to that file's own (installSecretFit is called
// from it), so they are drawn in the same merged meshes, keep the same aisles and doorways clear and
// are solid in the same way. What cannot be made of painted boxes (the glass of a jar and the thing
// floating in it, the lettering on a crate, the saucer on its pedestal) is left as a `mark` for
// src/secret.js to finish.
//
// No three.js and no DOM in here.

import { installFinaleFit } from './finalefit.js';

// Lettering, by number: what src/secret.js paints into one small sheet and sticks on at each 'label' mark.
// kind: 'stencil' is sprayed straight onto a crate; 'sign' is a yellow warning plate; 'plate' a small engraved one.
export const LABELS = [
  { t: 'TOP SECRET', kind: 'stencil' }, { t: 'DO NOT OPEN', kind: 'stencil' }, { t: 'PROPERTY OF ▮▮▮▮▮▮▮', kind: 'stencil' }, { t: 'THIS WAY UP (WE THINK)', kind: 'stencil' },
  { t: 'DANGER', s: 'NOT OF THIS EARTH', kind: 'sign' }, { t: 'EYES ONLY', s: 'AND NOT MANY OF THOSE', kind: 'sign' }, { t: 'NO PHOTOGRAPHS', s: 'NO QUESTIONS', kind: 'sign' }, { t: 'DO NOT TAP', s: 'THE GLASS', kind: 'sign' },
  { t: 'HERE', kind: 'plate' }, { t: 'ROSWELL', kind: 'plate' }, { t: 'TUNGUSKA', kind: 'plate' }, { t: 'RENDLESHAM', kind: 'plate' }, { t: 'ZETA RETICULI', kind: 'plate' },
  { t: 'OBJECT 9', s: 'DO NOT SIT IN IT', kind: 'sign' }, { t: 'FRAGILE', kind: 'stencil' }, { t: 'ITEM 12', kind: 'plate' },
  { t: 'OBSERVATION 2', s: 'SUBJECT INSIDE', kind: 'sign' }, { t: 'SUBJECT 1', kind: 'plate' }, { t: 'SUBJECT 2', kind: 'plate' },
  { t: 'RECORDING', kind: 'plate' },
];

export function installSecretFit({ def, RECIPES, FITOUT, OPTS, C, pick }) {
  const X = { olive: 0x4b5338, oliveD: 0x353b28, haz: 0xd8a418, black: 0x19191b, steel: 0x7c858c, steelD: 0x30353a, alloy: 0xaab4ba, green: 0x4dff8a, greenD: 0x1c7a3e, violet: 0xb07bff, amber: 0xffb347, red: 0xff4a3a, cyan: 0x6fe8ff, tarp: 0x5a6148, tarpD: 0x474d39 };
  // A band of black and yellow along the front of something, `n` stripes of it.
  const hazard = (g, u0, u1, y0, y1, d) => { const n = Math.max(2, Math.round((u1 - u0) / 0.11)); for (let i = 0; i < n; i++) g.b(u0 + (u1 - u0) * i / n, u0 + (u1 - u0) * (i + 1) / n, y0, y1, d, d + 0.004, i % 2 ? X.black : X.haz); };

  // A specimen jar: the plinth it stands on and the lid with its pipes. The glass, the green and what floats in it are src/secret.js's.
  def('xJar', 1.4, 1.4, (g, w, r, o = {}) => {
    const big = o.size !== 'mid', rad = big ? 0.5 : 0.36, h = big ? 2.3 + r() * 0.3 : 1.35 + r() * 0.25, base = big ? 0.22 : 0.5, u = 0, d = 0.7;
    g.c(u, base / 2, d, rad + 0.08, base, 'y', X.steelD, 'metal', 14); g.c(u, base - 0.02, d, rad + 0.1, 0.04, 'y', X.steel, 'metal', 14);
    g.c(u, base + h + 0.07, d, rad + 0.06, 0.14, 'y', X.steelD, 'metal', 14); g.c(u, base + h + 0.17, d, rad * 0.5, 0.08, 'y', X.steel, 'metal', 10);
    g.c(u - rad * 0.3, (base + h + 0.2 + g.H) / 2, d - rad * 0.2, 0.035, g.H - base - h - 0.2, 'y', X.steel, 'metal', 6); g.c(u + rad * 0.3, (base + h + 0.2 + g.H) / 2, d - rad * 0.2, 0.02, g.H - base - h - 0.2, 'y', C.copper, 'metal', 6);
    g.b(u + rad + 0.1, u + rad + 0.3, 0, 0.5, d - 0.1, d + 0.1, X.steelD, 'metal'); g.b(u + rad + 0.13, u + rad + 0.17, 0.4, 0.44, d + 0.1, d + 0.104, X.green, 'glow'); g.b(u + rad + 0.21, u + rad + 0.25, 0.4, 0.44, d + 0.1, d + 0.104, r() < 0.3 ? X.red : X.amber, 'glow');
    g.c(u, base + 0.012, d, rad - 0.02, 0.02, 'y', X.green, 'glow', 14);                       // lit from underneath
    g.s(u - rad - 0.08, u + rad + 0.08, 0, base + h + 0.2, d - rad - 0.08, d + rad + 0.08);
    g.mark('jar', u, d, base, { r: rad, h, big });
  });
  // A visitor's cylinder (src/specimens.js puts one of the two in it: o.who, 'elder' or 'young'): taller and wider than a
  // jar, a plinth with a plate on it, the lid with its pipes. The glass, the green and the bubbles are src/secret.js's.
  def('xCylinder', 1.8, 1.8, (g, w, r, o = {}) => {
    const rad = 0.64, h = 2.55, base = 0.24, u = 0, d = 0.9;
    g.c(u, base / 2, d, rad + 0.1, base, 'y', X.steelD, 'metal', 18); g.c(u, base - 0.02, d, rad + 0.12, 0.04, 'y', X.steel, 'metal', 18);
    g.c(u, base + h + 0.08, d, rad + 0.08, 0.16, 'y', X.steelD, 'metal', 18); g.c(u, base + h + 0.2, d, rad * 0.45, 0.09, 'y', X.steel, 'metal', 12);
    g.c(u - rad * 0.3, (base + h + 0.24 + g.H) / 2, d - rad * 0.25, 0.04, g.H - base - h - 0.24, 'y', X.steel, 'metal', 6); g.c(u + rad * 0.3, (base + h + 0.24 + g.H) / 2, d - rad * 0.25, 0.024, g.H - base - h - 0.24, 'y', C.copper, 'metal', 6);
    g.c(u, base + 0.012, d, rad - 0.02, 0.02, 'y', X.green, 'glow', 18);                       // lit from underneath
    g.s(u - rad - 0.12, u + rad + 0.12, 0, base + h + 0.24, d - rad - 0.12, d + rad + 0.12);
    g.mark('jar', u, d, base, { r: rad, h, big: true, who: o.who || 'elder' });
    g.mark('label', 0, d + rad + 0.125, base * 0.55, { k: o.who === 'young' ? 18 : 17, w: 0.5, h: 0.13 });
  });
  // An easel for the picture a visitor paints from its cylinder: no picture on it (the canvas is src/specimens.js's).
  def('xEasel', 1.4, 0.9, (g) => {
    const c = C.wood, h = 2.05;
    for (const u of [-0.32, 0.32]) { g.b(u - 0.025, u + 0.025, 0, h, 0.3, 0.35, c); g.b(u - 0.03, u + 0.03, 0, 0.06, 0.08, 0.72, c); }
    g.b(-0.03, 0.03, 0.3, h + 0.2, 0.28, 0.33, c, 'matte', true); g.b(-0.5, 0.5, 0.74, 0.79, 0.34, 0.5, c, 'matte', true);
    g.b(-0.04, 0.04, 0.3, h, 0.08, 0.12, c, 'matte', true);                                    // the back leg
    g.s(-0.5, 0.5, 0, h, 0.1, 0.6);
    g.mark('easel', 0, 0.42, 0.79, { maxW: 1.2, maxH: 1.05 });
  });
  // A stand to hold up a picture for the subject to see: three feet, a tube with a collar and a knob to set its height, a
  // tilted ledge on a bracket.
  def('xCardStand', 0.7, 0.6, (g) => {
    for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.5, c = Math.cos(a), s = Math.sin(a); g.ob(c * 0.11, 0.018, 0.3 + s * 0.11, [c * 0.11, 0, s * 0.11], [0, 0.014, 0], 0.012, X.steelD, 'metal'); g.c(c * 0.215, 0.012, 0.3 + s * 0.215, 0.022, 0.024, 'y', X.black, 'matte', 6); }
    g.c(0, 0.045, 0.3, 0.036, 0.09, 'y', X.steelD, 'metal', 8);
    g.c(0, 0.31, 0.3, 0.025, 0.52, 'y', X.steel, 'metal', 6); g.c(0, 0.755, 0.3, 0.018, 0.43, 'y', X.alloy, 'metal', 6);      // (the tube's top inside the bracket: up to the ledge's top, it lay in it)
    g.c(0, 0.57, 0.3, 0.034, 0.05, 'y', X.steelD, 'metal', 8); g.c(0.055, 0.57, 0.3, 0.007, 0.05, 'u', X.steelD, 'metal', 5); g.c(0.088, 0.57, 0.3, 0.017, 0.022, 'u', X.black, 'matte', 6);
    g.b(-0.03, 0.03, 0.94, 0.98, 0.27, 0.36, X.steelD, 'metal', true);
    g.b(-0.24, 0.24, 0.98, 1.0, 0.24, 0.44, X.steelD, 'metal', true); g.b(-0.24, 0.24, 1.0, 1.04, 0.42, 0.45, X.steelD, 'metal', true);
    g.s(-0.22, 0.22, 0, 1.05, 0.12, 0.48);
    g.mark('cardstand', 0, 0.34, 1.0, {});
  });
  // The window of the booth they watch from: one-way glass in a deep steel frame, dark, with a cold sheen across it and, if you
  // look, the booth beyond: a console with its dials lit, the back of an empty chair. Over it, a red lamp in a cage for when
  // they are recording, and its plate; beside it, the intercom. (Nothing in it is a light: the lamp and the dials only glow.)
  def('xObsWindow', 2.6, 0.12, (g) => {
    const Y0 = 0.95, Y1 = 2.25, F = X.steel, panes = [[-1.25, -0.025], [0.025, 1.25]], L1 = 0.033, L2 = 0.0355;      // (the booth beyond the glass in layers 2.5 mm or more apart: at half a millimetre, they fought the glass and each other)
    // the glass, darker at the foot; the booth on the far side of it, dim
    for (const [a, b] of panes) { g.b(a, b, Y0, 1.4, 0, 0.03, 0x090d12, 'sheen'); g.b(a, b, 1.4, 1.86, 0, 0.03, 0x0c131a, 'sheen'); g.b(a, b, 1.86, Y1, 0, 0.03, 0x111b24, 'sheen'); }
    g.b(-1.25, 1.25, Y0, 1.16, 0.03, L1, 0x141c23); g.b(-1.25, 1.25, 1.16, 1.18, 0.03, L1, 0x1f2b34);
    [[-0.95, 0x2f5a35], [-0.75, 0x6b4a16], [-0.5, 0x2f5a35], [0.3, 0x5a1c16], [0.85, 0x2a4a5a], [1.05, 0x6b4a16]].forEach(([u, c]) => g.c(u, 1.075, L1 + 0.0015, 0.024, 0.003, 'd', c, 'glow', 8));
    for (let i = 0; i < 6; i++) g.b(-0.2 + i * 0.07, -0.17 + i * 0.07, 1.02, 1.04, L1, L2, i === 2 ? 0x5a1c16 : 0x22303a, i === 2 ? 'glow' : 'matte');
    g.b(0.32, 0.72, 1.18, 1.6, 0.03, L1, 0x1e2a35); g.b(0.36, 0.68, 1.6, 1.64, 0.03, L1, 0x1e2a35); g.b(0.44, 0.6, 1.64, 1.66, 0.03, L1, 0x1e2a35); g.b(0.36, 0.68, 1.22, 1.56, L1, L2, 0x22303c);      // the chair's back
    // the sheen: two cold streaks across each pane
    for (const [a, b] of panes) { const m = (a + b) / 2; g.rb(m - 0.1, 1.68, 0.8, 0.13, 0.95, 0.038, 0.0385, 0x131c24, 'sheen'); g.rb(m + 0.14, 1.6, 0.6, 0.03, 0.95, 0.038, 0.0385, 0x18232c, 'sheen'); }
    // the frame: deep, a sill below, a rubber seal round each pane
    g.b(-1.3, 1.3, 0.88, Y0, 0, 0.16, F, 'metal', true); g.b(-1.3, 1.3, Y1, 2.31, 0, 0.1, F, 'metal', true);
    for (const [a, b] of [[-1.3, -1.25], [-0.025, 0.025], [1.25, 1.3]]) g.b(a, b, Y0, Y1, 0, 0.1, F, 'metal');
    for (const [a, b] of panes) { g.b(a, b, Y0, Y0 + 0.02, 0.03, 0.045, X.black); g.b(a, b, Y1 - 0.02, Y1, 0.03, 0.045, X.black); g.b(a, a + 0.02, Y0, Y1, 0.03, 0.045, X.black); g.b(b - 0.02, b, Y0, Y1, 0.03, 0.045, X.black); }
    for (const u of [-1.2, -0.08, 0.08, 1.2]) for (const y of [0.915, 2.28]) g.c(u, y, 0.1 + (y < 1 ? 0.06 : 0), 0.008, 0.006, 'd', X.alloy, 'metal', 6);
    // the recording lamp: a plate on the wall, a red lens in a cage under a hood, its conduit up to the ceiling; its own plate under it
    { const ly = 2.76; g.b(-0.15, 0.15, ly - 0.16, ly + 0.16, 0, 0.025, X.steelD, 'metal'); g.c(0, ly, 0.05, 0.095, 0.05, 'd', X.steelD, 'metal', 12); g.c(0, ly, 0.09, 0.075, 0.03, 'd', X.red, 'glow', 12);
      g.b(-0.007, 0.007, ly - 0.08, ly + 0.08, 0.105, 0.112, X.steelD, 'metal'); g.b(-0.08, 0.08, ly - 0.007, ly + 0.007, 0.105, 0.112, X.steelD, 'metal'); g.b(-0.11, 0.11, ly + 0.095, ly + 0.11, 0.025, 0.13, X.steelD, 'metal', true);
      g.c(0, (ly + 0.16 + g.H) / 2, 0.016, 0.015, g.H - ly - 0.16, 'y', X.steelD, 'metal', 6);
      g.b(-0.27, 0.27, 2.42, 2.56, 0, 0.01, X.steelD, 'metal'); g.mark('label', 0, 0.012, 2.49, { k: 19, w: 0.52, h: 0.13 }); }      // (high enough over the frame to be read from the floor)
    // the intercom beside it: a grey-green box, its speaker grille, a red button to talk, a switch and a small green lamp
    { const iu = -1.52, IC = 0x6d7466;
      g.b(iu - 0.14, iu + 0.14, 1.2, 1.58, 0, 0.07, IC, 'metal'); g.b(iu - 0.12, iu + 0.12, 1.22, 1.56, 0.07, 0.074, 0x7d8476, 'metal');
      for (let i = 0; i < 7; i++) g.b(iu - 0.1, iu + 0.1, 1.4 + i * 0.022, 1.41 + i * 0.022, 0.074, 0.077, 0x1a1c1e);
      g.c(iu + 0.05, 1.29, 0.08, 0.028, 0.012, 'd', X.steelD, 'metal', 10); g.c(iu + 0.05, 1.29, 0.09, 0.021, 0.012, 'd', 0xa02c22, 'matte', 10);
      g.b(iu - 0.077, iu - 0.063, 1.27, 1.31, 0.074, 0.1, X.alloy, 'metal'); g.c(iu - 0.07, 1.35, 0.077, 0.009, 0.006, 'd', 0x3a9a4a, 'glow', 6);
      g.c(-1.34, 1.5, 0.03, 0.012, 0.08, 'u', X.steelD, 'metal', 6); }      // (its wire goes through the frame, into the booth)
    g.s(-1.3, 1.3, 0.9, 2.3, 0, 0.1);
  });
  // A steel desk with one screen on it: the observation log (src/specimens.js writes it). The terminal's case behind the screen, its
  // keyboard; a pedestal of drawers; and a tape recorder, its reels loaded, with a microphone turned to the glass.
  def('xLogDesk', 1.6, 0.8, (g) => {
    const BG = 0xb9b09a, BGD = 0x8f8772;
    g.b(-0.78, 0.78, 0.72, 0.76, 0.02, 0.78, X.alloy, 'metal', true);
    for (const u of [-0.74, 0.74]) for (const d of [0.08, 0.72]) g.b(u - 0.025, u + 0.025, 0, 0.72, d - 0.025, d + 0.025, X.steelD, 'metal');
    g.b(-0.7, 0.7, 0.3, 0.7, 0.04, 0.05, X.steelD, 'metal');                                    // the modesty panel
    g.b(-0.72, -0.34, 0.08, 0.72, 0.1, 0.74, X.steel, 'metal');                                  // the drawers
    for (const [y0, y1] of [[0.1, 0.33], [0.35, 0.52], [0.54, 0.7]]) { g.b(-0.7, -0.36, y0, y1, 0.74, 0.745, X.alloy, 'metal'); g.b(-0.58, -0.48, y1 - 0.06, y1 - 0.045, 0.745, 0.76, X.steelD, 'metal', true); g.b(-0.56, -0.5, y1 - 0.1, y1 - 0.075, 0.745, 0.747, 0xe8e2d0); }
    g.b(-0.36, 0.36, 0.84, 1.3, 0.12, 0.17, X.black, 'metal'); g.b(-0.05, 0.05, 0.76, 0.84, 0.13, 0.17, X.black, 'metal'); g.b(-0.2, 0.2, 0.76, 0.775, 0.1, 0.3, X.steelD, 'metal');
    g.b(-0.3, 0.3, 0.88, 1.26, 0.03, 0.12, BGD); g.b(-0.2, 0.2, 0.95, 1.2, 0.02, 0.03, BGD);      // the tube's case, behind the screen
    g.b(-0.24, 0.24, 0.76, 0.79, 0.36, 0.56, BG); for (let i = 0; i < 4; i++) g.b(-0.21 + i * 0.01, 0.21 - (i === 3 ? 0.08 : 0), 0.79, 0.796, 0.38 + i * 0.045, 0.412 + i * 0.045, 0x3a3a36);      // the keyboard
    g.b(-0.68, -0.42, 0.76, 0.772, 0.38, 0.72, 0xc8a868); g.b(-0.66, -0.42, 0.772, 0.778, 0.4, 0.7, C.white);                                 // a folder, papers on it
    // the tape recorder: its case, the deck, two reels and the tape between them, keys along the front, a needle meter lit amber;
    // and its microphone on a little stand
    { const ru = 0.56; g.b(ru - 0.19, ru + 0.19, 0.76, 0.86, 0.22, 0.62, 0x8a8f86, 'metal', true); g.b(ru - 0.18, ru + 0.18, 0.86, 0.865, 0.23, 0.52, 0x2a2d30, 'metal');
      for (const s of [-1, 1]) { g.c(ru + s * 0.09, 0.872, 0.34, 0.075, 0.012, 'y', X.steelD, 'metal', 12); g.c(ru + s * 0.09, 0.879, 0.34, 0.052, 0.004, 'y', 0x4a3424, 'matte', 10); g.c(ru + s * 0.09, 0.885, 0.34, 0.012, 0.014, 'y', C.white, 'matte', 6); }
      g.b(ru - 0.1, ru + 0.1, 0.866, 0.874, 0.44, 0.446, 0x4a3424); g.b(ru - 0.03, ru + 0.03, 0.865, 0.89, 0.43, 0.47, X.alloy, 'metal');
      for (let i = 0; i < 5; i++) g.b(ru - 0.16 + i * 0.05, ru - 0.125 + i * 0.05, 0.86, 0.875, 0.54, 0.6, i === 4 ? 0xa02c22 : C.black, 'matte', true);
      g.b(ru + 0.08, ru + 0.17, 0.79, 0.84, 0.62, 0.623, 0xd8a050, 'glow'); g.rb(ru + 0.12, 0.81, 0.04, 0.003, 1.2, 0.623, 0.625, C.black);
      g.c(0.22, 0.765, 0.62, 0.05, 0.01, 'y', X.steelD, 'metal', 8); g.c(0.22, 0.83, 0.62, 0.006, 0.13, 'y', X.alloy, 'metal', 5); g.k(0.22, 0.89, 0.62, [[0.02, 0, X.steelD], [0.024, 0.02], [0.024, 0.06], [0.016, 0.075]], X.steelD, 'metal', 8);
      g.c(0.32, 0.77, 0.45, 0.004, 0.32, 'u', C.black, 'matte', 4); }
    g.s(-0.78, 0.78, 0, 0.76, 0.02, 0.78); g.s(-0.36, 0.36, 0.76, 1.3, 0.12, 0.17);
    g.mark('log', 0, 0.172, 1.07, { w: 0.66, h: 0.42 });
  });
  // Shelves of bottles and boxes: reagents, labelled, nothing in them that moves. Grey steel shelving, braced at the back; on it
  // reagent bottles in amber, brown, green and clear glass with their labels round them, stoppered or capped; wide jars of
  // powders; conical flasks; a round flask held in a ring on a stand (sometimes with something in it that glows); specimen boxes
  // with lids and a card in a holder on the front; a box of index cards; ledgers; a clipboard.
  // (The room's dice are thrown just as they were for the stubs and blocks that stood here, so the rest of the room furnishes as
  // it did; what is drawn is decided by dice of its own, seeded from where the shelves stand.)
  const GLASS = [0x8f5a1a, 0x8f5a1a, 0x5a3414, 0xa8b4b8, 0x3d6a3e, 0xa8b4b8, 0x2c4a8a], CLEAR = 0xa8b4b8, LAB = [0xe6dcc0, 0xeeeae0, 0xd8cfa8], LIQ = [0x7aa86a, 0xc8862a, 0x6a8ab0, 0xa04030];
  const bottle = (g, q, u0, y, d, big) => {            // each of these returns how wide it is
    const r0 = big ? 0.048 + q() * 0.014 : 0.028 + q() * 0.016, h = big ? 0.2 + q() * 0.06 : 0.12 + q() * 0.08, gl = pick(q, GLASS), rn = r0 * 0.4, lab = pick(q, LAB);
    const st = q() < 0.4 ? pick(q, [0xa02c22, 0x2c4f8a, 0x3d6b3a, 0xd8a418]) : lab, u = u0 + r0;
    const P = [[r0, 0, gl], [r0, h * 0.16, lab], [r0, h * 0.24, st], [r0, h * 0.29, lab], [r0, h * 0.52, gl], [r0, h * 0.62], [rn, h * 0.78], [rn, h * 0.86]];
    if (q() < 0.35) P.push([rn * 1.7, h * 0.9], [rn * 1.7, h * 0.95], [0, h]);                                            // a glass stopper
    else { const cap = pick(q, [X.black, X.black, 0xdedcd4, 0x7a2a1e]); P.push([rn * 1.3, h * 0.86, cap], [rn * 1.3, h]); }      // a screw cap
    g.k(u, y, d, P, gl, 'sheen', r0 > 0.04 ? 8 : 7); return r0 * 2;
  };
  const jar = (g, q, u0, y, d) => {                    // a wide jar of something, a label, a cap
    const r0 = 0.045 + q() * 0.018, h = 0.09 + q() * 0.05, u = u0 + r0, cap = pick(q, [X.black, 0xdedcd4, X.steelD]);
    g.k(u, y, d, [[r0, 0, pick(q, [0xe8e4da, 0xc8b878, 0x8a2a22, 0x2a2a2c, 0x7aa86a, 0xd8d0c0])], [r0, h * 0.3, pick(q, LAB)], [r0, h * 0.62, CLEAR], [r0, h * 0.76], [r0 * 0.86, h * 0.82], [r0 * 0.92, h * 0.82, cap], [r0 * 0.92, h]], CLEAR, 'sheen', 8);
    return r0 * 2;
  };
  const conical = (g, q, u0, y, d) => {                // a conical flask, something in the bottom of it, a rubber bung
    const R = 0.055 + q() * 0.015, h = 0.2 + q() * 0.06, rn = 0.016, lv = 0.2 + q() * 0.25, at = t => R + (rn - R) * Math.min(1, t / 0.7), u = u0 + R;
    g.k(u, y, d, [[R * 0.94, 0, pick(q, LIQ)], [R, 0.012], [at(lv), h * lv, CLEAR], [rn, h * 0.7], [rn, h * 0.86], [rn * 1.12, h * 0.86, 0x6a2a1e], [rn * 1.3, h * 0.97], [0, h * 0.97]], CLEAR, 'sheen', 8);
    return R * 2;
  };
  const ringStand = (g, q, u0, y, d) => {              // a round flask held in a ring on a stand
    const R = 0.05 + q() * 0.012, ry = 0.15, u = u0 + 0.07, cy = ry + 0.6 * R, lit = q() < 0.6, liq = lit ? 0x2a9a50 : pick(q, LIQ);
    g.b(u - 0.07, u + 0.07, y, y + 0.012, d - 0.13, d + 0.06, X.steelD, 'metal'); g.c(u, y + 0.19, d - 0.1, 0.005, 0.36, 'y', X.alloy, 'metal', 5);
    g.b(u - 0.005, u + 0.005, y + ry - 0.004, y + ry + 0.004, d - 0.1, d - 0.8 * R, X.alloy, 'metal'); g.c(u, y + ry, d - 0.1, 0.011, 0.025, 'y', X.steelD, 'metal', 6);
    const rr = 0.8 * R; g.k(u, y + ry - 0.004, d, [[rr, 0], [rr + 0.005, 0.004], [rr, 0.008], [rr - 0.005, 0.004], [rr, 0]], X.alloy, 'metal', 10);
    const pt = t => [R * Math.sin(t), cy - R * Math.cos(t)], tl = 1.25;
    g.k(u, y, d, [[0, cy - R], pt(0.6), pt(1.0), pt(tl)], liq, lit ? 'glow' : 'sheen', 9);                                   // what is in it
    const neck = Math.PI - Math.asin(0.013 / R);
    g.k(u, y, d, [pt(tl), pt(1.65), pt(2.2), pt(2.65), pt(neck), [0.013, cy + R + 0.08], [0.017, cy + R + 0.085], [0.017, cy + R + 0.095], [0, cy + R + 0.095]], CLEAR, 'sheen', 9);
    return 0.14;
  };
  const specBox = (g, q, u0, y, w, h) => {             // a specimen box, its lid, a card in a brass holder on its front
    const c = pick(q, [0x7c8577, 0xb8a070, 0x8a8f86, 0x3a4a3c, 0x6a5038]), lid = pick(q, [0x5e665a, 0x8a7448, 0x2e2e2c]), d0 = 0.07, d1 = 0.07 + Math.min(0.3, w + 0.08);
    g.b(u0, u0 + w, y, y + h, d0, d1, c); g.b(u0 - 0.004, u0 + w + 0.004, y + h - 0.025, y + h + 0.004, d0 - 0.004, d1 + 0.004, lid);
    g.b(u0 + w * 0.28, u0 + w * 0.72, y + h * 0.18, y + h * 0.55, d1, d1 + 0.003, 0xa8843a, 'metal'); g.b(u0 + w * 0.28 + 0.006, u0 + w * 0.72 - 0.006, y + h * 0.18 + 0.006, y + h * 0.55 - 0.006, d1 + 0.003, d1 + 0.0035, 0xeeeae0);
    return w;
  };
  const cardFile = (g, q, u0, y) => {                  // an open box of index cards, coloured tabs among them
    const w = 0.16, c = pick(q, [0x3a4a3c, 0x6a5038, 0x7c8577]);
    g.b(u0, u0 + w, y, y + 0.07, 0.1, 0.34, c); g.b(u0, u0 + 0.006, y, y + 0.11, 0.1, 0.34, c); g.b(u0 + w - 0.006, u0 + w, y, y + 0.11, 0.1, 0.34, c); g.b(u0, u0 + w, y, y + 0.11, 0.1, 0.106, c);
    for (let i = 0; i < 6; i++) { const dd = 0.13 + i * 0.033, t = 0.1 + q() * 0.02; g.b(u0 + 0.01, u0 + w - 0.01, y + 0.03, y + t, dd, dd + 0.002, 0xeee6cc); if (i % 2) { const tu = u0 + 0.015 + q() * (w - 0.06); g.b(tu, tu + 0.03, y + t, y + t + 0.015, dd, dd + 0.002, pick(q, [0xa02c22, 0x2c4f8a, 0xd8a418, 0x3d6b3a])); } }
    g.b(u0 + w * 0.3, u0 + w * 0.7, y + 0.02, y + 0.05, 0.34, 0.343, 0xa8843a, 'metal');
    return w;
  };
  const ledgers = (g, q, u0, y, n, end) => {           // cloth-bound ledgers, brass bands and a label on each spine
    let u = u0;
    for (let i = 0; i < n; i++) {
      const bw = 0.035 + q() * 0.02, bh = 0.24 + q() * 0.06, c = pick(q, [0x2e4a34, 0x5a1e1e, 0x222224, 0x243a5a, 0x4a3a28]); if (u + bw > end) break;
      g.b(u, u + bw, y, y + bh, 0.08, 0.32, c);
      for (const t of [0.03, bh - 0.04]) g.b(u, u + bw, y + t, y + t + 0.008, 0.32, 0.3215, 0xa8843a, 'metal'); g.b(u + 0.006, u + bw - 0.006, y + bh * 0.55, y + bh * 0.72, 0.32, 0.3215, 0xe6dcc0);
      u += bw + 0.002;
    }
    return u - u0;
  };
  const clipboard = (g, q, u0, y) => {                 // a clipboard leant against the back, a sheet on it with lines of writing
    const W = 0.23, Hh = 0.32, a = 0.22, cs = Math.cos(a), sn = Math.sin(a), u = u0 + W / 2, cy = y + Hh / 2 * cs, cd = 0.045 + Hh / 2 * sn;
    const on = (t, out) => [cy + t * cs + out * sn, cd - t * sn + out * cs];      // a point t up the board and `out` off its face
    g.ob(u, cy, cd, [W / 2, 0, 0], [0, Hh / 2 * cs, -Hh / 2 * sn], 0.003, 0x7a5a3a);
    { const [py, pd] = on(-0.012, 0.004); g.ob(u, py, pd, [W / 2 - 0.014, 0, 0], [0, (Hh / 2 - 0.03) * cs, -(Hh / 2 - 0.03) * sn], 0.001, 0xeeeae0); }
    for (let i = 0; i < 5; i++) { const [py, pd] = on(-0.08 + i * 0.035, 0.0055); g.ob(u - 0.02, py, pd, [0.07, 0, 0], [0, 0.003 * cs, -0.003 * sn], 0.0005, 0x6a7a8a); }
    { const [py, pd] = on(Hh / 2 - 0.025, 0.008); g.ob(u, py, pd, [0.045, 0, 0], [0, 0.018 * cs, -0.018 * sn], 0.006, X.alloy, 'metal'); }
    return W;
  };
  const seeded = (x, z) => { let a = (Math.round(x * 100) * 73856093 ^ Math.round(z * 100) * 19349663) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  def('xShelfJars', 1.6, 0.42, (g, w, r) => {
    const e = w / 2, q = seeded(g.ox, g.oz), POST = 0x5e666a, SH = X.steel, LV = [0.3, 0.75, 1.2, 1.65];
    for (let k = 0; k < 4; k++) for (let u = -e + 0.14; u < e - 0.1; u += 0.17 + r() * 0.1) { if (r() < 0.3) { const bw = 0.14 + r() * 0.12; r(); r(); u += bw * 0.4; continue; } r(); r(); r(); }      // (the old dice)
    // the shelving: four angle posts on their feet, the trays with a lip along the front and a few cards on it, a cross brace behind
    for (const u of [-e + 0.0175, e - 0.0175]) for (const d of [0.0375, 0.3825]) { g.b(u - 0.0195, u + 0.0195, 0, 1.9, d - 0.0195, d + 0.0195, POST, 'metal');      // (2 mm proud of the trays' ends and edges all round: flush, they fought)
      g.b(u - 0.025, u + 0.025, 0, 0.008, d - 0.025, d + 0.025, X.steelD, 'metal'); }
    for (const s of [-1, 1]) g.rb(0, 1.0, Math.hypot(2 * e - 0.07, 1.7), 0.02, s * Math.atan2(1.7, 2 * e - 0.07), 0.02, 0.026, POST, 'metal');
    for (const y of LV) { g.b(-e, e, y - 0.025, y, 0.02, 0.4, SH, 'metal', true); g.b(-e, e, y - 0.05, y + 0.012, 0.4, 0.408, SH, 'metal', true); for (const f of [-0.6, 0.15]) g.b(f * e, f * e + 0.08, y - 0.04, y - 0.01, 0.408, 0.4095, 0xeeeae0); }
    // what is on them: each shelf starts with something of its own, then takes its chances
    const FIRST = ['stand', 'ledgers', 'boxes', 'flasks'], MIX = [['bottles', 'bottles', 'jar', 'box', 'cards'], ['bottles', 'conical', 'jar', 'clip', 'bottles'], ['bottles', 'box', 'jar', 'cards', 'ledgers'], ['big', 'box', 'bottles', 'conical']];
    LV.forEach((y, k) => {
      const end = e - 0.05; let u = -e + 0.06;
      for (let n = 0; n < 12 && u < end - 0.1; n++) {
        const kind = n === 0 ? FIRST[k] : pick(q, MIX[k]);
        if (kind === 'bottles' || kind === 'big' || kind === 'flasks') {
          const m = 2 + Math.floor(q() * 3);
          for (let i = 0; i < m && u < end - 0.12; i++) { if (kind === 'flasks' && i % 2) u += conical(g, q, u, y, 0.22) + 0.012; else u += bottle(g, q, u, y, 0.18 + q() * 0.08, kind !== 'bottles' || q() < 0.15) + 0.01 + q() * 0.012; }
        } else if (kind === 'jar') u += jar(g, q, u, y, 0.22);
        else if (kind === 'conical') u += conical(g, q, u, y, 0.22);
        else if (kind === 'stand') u += ringStand(g, q, u, y, 0.25);
        else if (kind === 'ledgers') u += ledgers(g, q, u, y, 3 + Math.floor(q() * 4), end);
        else if (kind === 'clip') { if (u + 0.23 > end) break; u += clipboard(g, q, u, y); }
        else if (kind === 'cards') { if (u + 0.16 > end) break; u += cardFile(g, q, u, y); }
        else if (kind === 'box' || kind === 'boxes') {
          const bw = 0.16 + q() * 0.1, bh = 0.08 + q() * 0.06; if (u + bw > end) break;
          specBox(g, q, u, y, bw, bh); if (kind === 'boxes' || q() < 0.4) specBox(g, q, u + 0.01, y + bh + 0.004, bw - 0.02, 0.07 + q() * 0.04); u += bw;
        }
        u += 0.03 + q() * 0.05;
      }
    });
    for (const u of [-e + 0.02, e - 0.02]) g.s(u - 0.02, u + 0.02, 0, 1.9, 0.02, 0.4);
    g.s(-e, e, 0, 1.9, 0.02, 0.4);
  });
  // A laboratory stool, not fixed down (src/loose.js 'labstool'): round seat, splayed legs, a ring for the feet.
  def('xStool', 0.4, 0.4, g => g.loose('labstool', 0, 0.2, 1, 0xd4d7da));
  // The pedestal in the middle of it all. What stands on it is src/secret.js's.
  def('xPedestal', 1.9, 1.9, (g) => {
    const d = 0.95;
    g.b(-0.95, 0.95, 0, 0.1, 0, 1.9, X.steelD, 'metal'); hazard(g, -0.95, 0.95, 0.02, 0.09, 1.9); hazard(g, -0.95, 0.95, 0.02, 0.09, -0.004);
    g.c(0, 0.3, d, 0.62, 0.4, 'y', X.black, 'metal', 16); g.c(0, 0.53, d, 0.5, 0.06, 'y', X.alloy, 'metal', 16); g.c(0, 0.565, d, 0.42, 0.012, 'y', X.green, 'glow', 16);
    for (const [su, sd] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.c(su * 0.88, 0.4, d + sd * 0.88, 0.022, 0.8, 'y', X.alloy, 'metal', 6); g.c(su * 0.88, 0.82, d + sd * 0.88, 0.04, 0.04, 'y', X.red, 'glow', 6); }
    g.s(-0.62, 0.62, 0, 0.56, d - 0.62, d + 0.62);
    g.mark('ufo', 0, d, 0.56, {});
    g.mark('label', 0, 1.906, 0.3, { k: 13, w: 0.7, h: 0.3, lean: 0 });
  });
  // A rack of the Director's "thinking caps": helmets on pegs, aerials on top, wires hanging. For reading minds. They
  // don't work. (Ray guns stood here once: the owner, 2026-12-05, wants no guns in the game.)
  def('xCapRack', 2.0, 0.5, (g, w, r) => {
    const e = w / 2;
    for (const u of [-e + 0.025, e - 0.025]) g.bs(u - 0.025, u + 0.025, 0, 1.75, 0.02, 0.46, X.steelD, 'metal');
    g.b(-e, e, 0.1, 1.7, 0.02, 0.05, X.steelD, 'metal');
    for (const y of [0.32, 0.8, 1.28]) {
      g.b(-e + 0.05, e - 0.05, y - 0.03, y, 0.05, 0.46, X.steel, 'metal', true);      // (between the uprights and in front of the back: run on through them, their ends lay in the uprights' faces)
      for (let u = -e + 0.3; u < e - 0.22; u += 0.46) {
        const c = pick(r, [X.alloy, 0xb9383a, 0x2f6f8a, X.oliveD]), dd = 0.26;
        g.c(u, y + 0.1, dd, 0.13, 0.18, 'y', c, 'metal', 12); g.c(u, y + 0.015, dd, 0.135, 0.03, 'y', X.black, 'matte', 12);         // the helmet
        g.c(u, y + 0.26, dd, 0.008, 0.14, 'y', X.alloy, 'metal', 5); g.c(u, y + 0.34, dd, 0.02, 0.02, 'y', pick(r, [X.green, X.violet, X.amber]), 'glow', 6);      // its aerial
        g.b(u + 0.12, u + 0.13, y - 0.12, y + 0.08, dd - 0.005, dd + 0.005, pick(r, [X.red, X.haz, C.copper]));                                  // a wire, dangling
      }
    }
    g.b(-e + 0.2, e - 0.2, 1.72, 1.76, 0.02, 0.46, X.steel, 'metal', true);
    g.s(-e, e, 0, 1.76, 0.02, 0.46);
  });
  // Evidence shelving: three shelves of sealed boxes and bagged things, each tagged. (A rack of ray guns stood here until the
  // owner, 2026-12-05, took the guns out of the game: "I'm uneasy about guns in the game". The recipes may still ask for it
  // as 'xGunRack', so both names are this.)
  const evidence = (g, w, r) => {
    const e = w / 2;
    for (const u of [-e + 0.025, e - 0.025]) g.bs(u - 0.025, u + 0.025, 0, 1.75, 0.02, 0.46, X.steelD, 'metal');
    g.b(-e, e, 0.1, 1.7, 0.02, 0.05, X.steelD, 'metal');
    for (const y of [0.32, 0.8, 1.28]) {
      g.b(-e + 0.05, e - 0.05, y - 0.03, y, 0.05, 0.46, X.steel, 'metal', true);      // (between the uprights and in front of the back: run on through them, their ends lay in the uprights' faces)
      for (let u = -e + 0.08; u < e - 0.3;) {
        const bw = 0.24 + r() * 0.2, bh = 0.16 + r() * 0.2, kind = r();
        if (kind < 0.6) {          // a sealed box, a red seal over its lid, a tag on its front
          g.b(u, u + bw, y, y + bh, 0.08, 0.42, pick(r, [0x8a8f86, 0x7c8577, 0x9a9488, X.oliveD]));
          g.b(u + bw * 0.4, u + bw * 0.6, y + bh, y + bh + 0.006, 0.08, 0.42, X.red);
          g.b(u + 0.03, u + 0.11, y + bh * 0.3, y + bh * 0.3 + 0.05, 0.42, 0.424, C.white);
        } else if (kind < 0.85) {  // something in a bag, glowing a little through the plastic
          g.b(u, u + bw * 0.8, y, y + 0.07, 0.12, 0.38, 0xc9d4cf); g.b(u + bw * 0.25, u + bw * 0.55, y + 0.02, y + 0.075, 0.2, 0.3, pick(r, [X.green, X.violet, X.amber, X.cyan]), 'glow');
        } else {                   // a crystal in a clamp
          g.c(u + 0.1, y + 0.03, 0.25, 0.08, 0.06, 'y', X.steelD, 'metal', 8); g.c(u + 0.1, y + 0.15, 0.25, 0.035, 0.2, 'y', X.green, 'glow', 6);
        }
        u += bw + 0.05;
      }
    }
    g.b(-e + 0.2, e - 0.2, 1.72, 1.76, 0.02, 0.46, X.steel, 'metal', true);
    g.s(-e, e, 0, 1.76, 0.02, 0.46);
  };
  def('xEvidence', 2.0, 0.5, evidence);
  def('xGunRack', 2.0, 0.5, evidence);
  // TOP SECRET: a steel alcove against the wall, shut by a rolling shutter. Pull up and press E and the shutter rolls up
  // (src/topsecret.js draws the shutter, the glass behind it, the Director's plate and the lamp over it, and runs them):
  // behind the glass, what the Director keeps to study the visitors. o.kind says which:
  //   cell      a containment cell: padded walls, a tall narrow board with straps sized for a visitor (empty)
  //   robots    three guard robots asleep on their chargers
  //   amp       a chair under a coil helmet, turned to an easel with a blank canvas: a telepathy amplifier
  //   scanner   a gantry over two frames: a picture, and the copy of it coming up beside it
  //   monitors  a desk and a wall of screens watching the museum's rooms (what is on them: src/topsecret.js)
  //   cage      a wall of little cages for the pets, every door open, bars chewed out of some
  // The whole alcove is solid, glass and all: nothing in it can be driven into.
  def('xSecret', 2.0, 1.0, (g, w, r, o = {}) => {
    const kind = o.kind || 'cell', D = 0.95, Y0 = 0.12, Y1 = 2.05, B = 0.05, cold = 0xd8f4ff;
    // the alcove: its back, the posts (striped up their fronts), the header, the kick plate
    g.b(-0.9, 0.9, 0, 2.4, 0, B, X.steelD, 'metal');      // (the back and the header stand between the posts: run on over them, their faces lay on the posts' and fought)
    for (const [a, b] of [[-1, -0.9], [0.9, 1]]) {
      g.b(a, b, 0, 2.4, 0, D, X.steel, 'metal');
      for (let y = 0, i = 0; y < 2.38; y += 0.16, i++) g.b(a, b, y, Math.min(2.4, y + 0.16), D, D + 0.004, i % 2 ? X.black : X.haz);
    }
    g.b(-0.9, 0.9, Y1, 2.4, 0, D, X.steelD, 'metal', true); hazard(g, -0.9, 0.9, 2.14, 2.22, D);
    g.b(-0.9, 0.9, 0, Y0, B, D, X.steelD, 'metal'); hazard(g, -0.9, 0.9, 0.02, 0.1, D);
    g.b(-0.84, 0.84, Y1 - 0.03, Y1, 0.3, 0.4, cold, 'glow');                                   // cold light, under the header
    g.s(-1, 1, 0, 2.4, 0, D + 0.03);
    g.mark('topsecret', 0, D, 0, { k: kind, w: 1.8, y0: Y0, y1: Y1 });
    if (kind === 'cell') {
      for (let u = -0.84, i = 0; u < 0.8; u += 0.28, i++) for (let y = Y0 + 0.04, j = 0; y < Y1 - 0.2; y += 0.28, j++) g.b(u + 0.012, u + 0.268, y + 0.012, Math.min(Y1 - 0.06, y + 0.268), B, B + 0.05, (i + j) % 2 ? 0xd6dbd6 : 0xcbd1cc);      // padded walls
      // the board: tall and narrow, a big cradle at its head, three straps open across it
      g.b(-0.26, 0.26, 0.3, 1.86, 0.14, 0.2, 0xaab3b8, 'metal'); g.b(-0.3, 0.3, 0.26, 0.3, 0.12, 0.22, X.steelD, 'metal'); g.b(-0.3, -0.26, 0.26, 1.9, 0.12, 0.22, X.steelD, 'metal'); g.b(0.26, 0.3, 0.26, 1.9, 0.12, 0.22, X.steelD, 'metal');
      g.b(-0.22, 0.22, 1.66, 1.92, 0.2, 0.26, X.steelD, 'metal'); g.b(-0.17, 0.17, 1.7, 1.88, 0.26, 0.27, 0x9aa3a8, 'metal');      // the head cradle (a big head)
      for (const y of [0.62, 1.02, 1.42]) { g.b(-0.34, -0.06, y, y + 0.07, 0.2, 0.225, X.haz); g.b(0.06, 0.34, y, y + 0.07, 0.2, 0.225, X.haz); g.b(-0.06, -0.02, y - 0.01, y + 0.08, 0.2, 0.235, X.steel, 'metal'); }
      for (const u of [-0.12, 0.12]) g.c(u, 0.4, 0.27, 0.05, 0.05, 'y', X.steel, 'metal', 8);    // the ankle cuffs, open
      g.c(0.6, Y0 + 0.006, 0.55, 0.14, 0.012, 'y', X.black, 'matte', 10);                           // a drain
      g.b(-0.86, -0.82, 1.6, 1.9, B, 0.6, X.steelD, 'metal'); g.c(-0.7, 1.75, 0.55, 0.05, 0.16, 'u', X.steelD, 'metal', 8); g.c(-0.61, 1.75, 0.55, 0.035, 0.012, 'u', X.red, 'glow', 8);      // an eye on an arm, watching the board
    } else if (kind === 'robots') {
      g.b(-0.86, 0.86, 1.5, 1.56, B, 0.3, X.steel, 'metal'); g.b(-0.86, 0.86, 0.78, 0.82, B, 0.2, X.steel, 'metal');      // the rack
      for (const u of [-0.58, 0, 0.58]) {
        const d = 0.48;
        g.c(u, Y0 + 0.04, d, 0.28, 0.08, 'y', X.steelD, 'metal', 14); g.c(u, Y0 + 0.081, d, 0.22, 0.006, 'y', X.amber, 'glow', 14);      // the charger, lit amber
        g.c(u, Y0 + 0.13, d, 0.26, 0.06, 'y', X.black, 'matte', 14);                                // the skirt
        g.c(u, Y0 + 0.42, d, 0.23, 0.52, 'y', X.steel, 'metal', 14); g.c(u, Y0 + 0.7, d, 0.235, 0.05, 'y', 0x1c2638, 'metal', 14);      // body, collar
        g.c(u, Y0 + 0.77, d, 0.2, 0.1, 'y', X.steelD, 'metal', 14); g.c(u, Y0 + 0.85, d, 0.15, 0.07, 'y', X.steelD, 'metal', 12); g.c(u, Y0 + 0.9, d, 0.08, 0.04, 'y', X.steelD, 'metal', 10);      // the dome of its head
        g.b(u - 0.05, u + 0.05, Y0 + 0.75, Y0 + 0.81, d + 0.19, d + 0.205, 0x0e1216);                  // its eye, dark
        g.c(u, Y0 + 1.05, d - 0.03, 0.012, 0.22, 'y', X.steel, 'metal', 6);                          // the prong
        g.c(u, (Y0 + 1.16 + 1.5) / 2, d - 0.03, 0.014, 1.5 - Y0 - 1.16, 'y', X.black, 'matte', 6);   // the charging lead, down from the rack
        g.b(u - 0.16, u + 0.16, 1.2, 1.26, B, B + 0.008, X.amber, 'glow'); for (let i = 0; i < 4; i++) g.b(u - 0.15 + i * 0.08, u - 0.09 + i * 0.08, 1.29, 1.32, B, B + 0.008, i < 3 ? X.green : X.black, i < 3 ? 'glow' : 'matte');      // charging: three bars of four
      }
    } else if (kind === 'amp') {
      // the chair: steel, straps on its arms, turned to the easel
      const cu = -0.48, cd = 0.48;
      for (const [a, b] of [[-0.2, -0.16], [0.16, 0.2]]) for (const [e, f] of [[-0.2, -0.16], [0.16, 0.2]]) g.b(cu + a, cu + b, Y0, 0.56, cd + e, cd + f, X.steelD, 'metal');
      g.b(cu - 0.22, cu + 0.22, 0.56, 0.62, cd - 0.22, cd + 0.22, X.steel, 'metal'); g.b(cu - 0.25, cu - 0.19, 0.62, 1.38, cd - 0.22, cd + 0.22, X.steel, 'metal');
      for (const s of [-1, 1]) { g.b(cu - 0.2, cu + 0.2, 0.8, 0.84, cd + s * 0.22 - 0.03, cd + s * 0.22 + 0.03, X.steelD, 'metal'); g.b(cu - 0.05, cu + 0.06, 0.8, 0.86, cd + s * 0.22 - 0.04, cd + s * 0.22 + 0.04, X.haz); }
      // the helmet over it: a coil, a violet band under it, a lead up to the header
      g.c(cu, 1.56, cd, 0.24, 0.18, 'y', X.alloy, 'metal', 16); for (let i = 0; i < 4; i++) g.c(cu, 1.5 + i * 0.045, cd, 0.255, 0.02, 'y', C.copper, 'metal', 16);
      g.c(cu, 1.465, cd, 0.2, 0.012, 'y', X.violet, 'glow', 16); g.c(cu, 1.82, cd, 0.03, 0.34, 'y', X.steelD, 'metal', 6);
      // the easel, a blank canvas on it, a smear of green in one corner
      for (const u of [0.18, 0.72]) g.b(u - 0.02, u + 0.02, Y0, 1.55, 0.44, 0.47, C.woodL);
      g.b(0.12, 0.78, 0.7, 0.74, 0.4, 0.5, C.woodL); g.b(0.16, 0.74, 0.74, 1.4, 0.47, 0.49, 0xf3efe4);
      g.b(0.6, 0.7, 1.24, 1.34, 0.49, 0.493, X.green, 'glow'); g.b(0.52, 0.6, 1.3, 1.36, 0.49, 0.492, X.green, 'glow');
      // a card on a stand between them, for it to look at
      g.b(-0.12, -0.08, Y0, 0.9, 0.62, 0.66, X.steelD, 'metal'); g.b(-0.2, 0.0, 0.9, 1.1, 0.64, 0.65, 0xe8dcc0); g.b(-0.18, -0.02, 0.93, 1.07, 0.65, 0.652, 0x3a6fa8);
      // a cabinet of dials behind the easel
      g.b(0.5, 0.86, Y0, 0.62, B, 0.32, X.steelD, 'metal'); for (let i = 0; i < 3; i++) { g.c(0.57 + i * 0.11, 0.48, 0.325, 0.04, 0.01, 'd', C.white, 'matte', 10); g.b(0.55 + i * 0.11, 0.6 + i * 0.11, 0.3, 0.36, 0.32, 0.324, pick(r, [X.green, X.violet, X.amber]), 'glow'); }
    } else if (kind === 'scanner') {
      // two frames on a stand: a picture, and its copy coming up beside it, the top of it not there yet
      const frame = (u0, u1, full) => {
        const y0 = 0.62, y1 = 1.36, d = 0.36;
        g.b(u0, u1, y0, y1, d, d + 0.03, C.gilt, 'metal');
        const a = u0 + 0.05, b = u1 - 0.05, ya = y0 + 0.05, yb = y1 - 0.05, h = yb - ya, dd = d + 0.032;
        g.b(a, b, ya, ya + h * 0.35, dd, dd + 0.003, 0x4f7a3a); g.b(a, b, ya + h * 0.35, ya + h * 0.5, dd, dd + 0.003, 0x3c6a8a);
        if (full) { g.b(a, b, ya + h * 0.5, yb, dd, dd + 0.003, 0x8fb7d6); g.c((a + b) / 2 + 0.1, ya + h * 0.74, dd + 0.002, 0.06, 0.004, 'd', 0xf2c14a, 'matte', 12); }
        else { g.b(a, b, ya + h * 0.5, yb, dd, dd + 0.003, 0xf3efe4); for (let i = 0; i < 9; i++) { const x = a + 0.03 + r() * (b - a - 0.06), y = ya + h * (0.5 + r() * 0.12); g.b(x, x + 0.03, y, y + 0.02, dd + 0.003, dd + 0.005, X.green, 'glow'); } }
      };
      g.b(-0.84, 0.84, Y0, 0.6, 0.2, 0.36, X.steelD, 'metal'); hazard(g, -0.84, 0.84, 0.48, 0.56, 0.36);
      frame(-0.78, -0.06, true); frame(0.06, 0.78, false);
      // the gantry over both, its head lit green underneath
      for (const u of [-0.84, 0.8]) g.b(u, u + 0.04, Y0, 1.75, 0.1, 0.16, X.steel, 'metal');
      g.b(-0.84, 0.84, 1.72, 1.78, 0.08, 0.6, X.steel, 'metal'); g.b(-0.3, 0.3, 1.56, 1.72, 0.3, 0.56, X.steelD, 'metal'); g.b(-0.28, 0.28, 1.555, 1.56, 0.33, 0.53, X.green, 'glow');
    } else if (kind === 'monitors') {
      g.b(-0.88, 0.88, 0.84, 1.98, B, 0.2, X.black);                                             // the bank of screens
      g.b(-0.88, 0.88, 0.72, 0.78, B, 0.62, X.steelD, 'metal'); g.b(-0.84, -0.78, Y0, 0.72, 0.5, 0.56, X.steelD, 'metal'); g.b(0.78, 0.84, Y0, 0.72, 0.5, 0.56, X.steelD, 'metal');
      g.b(-0.3, 0.3, 0.78, 0.8, 0.3, 0.5, 0x23272c); for (let i = 0; i < 8; i++) g.b(-0.27 + i * 0.07, -0.22 + i * 0.07, 0.8, 0.805, 0.34, 0.46, i === 3 ? X.red : 0x3a4048, i === 3 ? 'glow' : 'matte');      // a keyboard, one key lit
      g.b(0.45, 0.65, 0.78, 0.84, 0.3, 0.46, X.red); g.b(0.48, 0.62, 0.84, 0.87, 0.34, 0.42, 0x8a1c18);      // the red telephone
      g.c(-0.6, 0.83, 0.4, 0.04, 0.1, 'y', C.white, 'matte', 10);                                  // a mug
    } else if (kind === 'cage') {
      // four by four little cages, every door hanging open; bars chewed out of some
      const cw = 0.4, ch = 0.4, d0 = 0.1, d1 = 0.5;
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
        const u0 = -0.84 + i * (cw + 0.02), y0 = Y0 + 0.06 + j * (ch + 0.04), u1 = u0 + cw, y1 = y0 + ch;
        g.b(u0, u1, y0, y0 + 0.02, d0, d1, X.steel, 'metal'); g.b(u0, u1, y1 - 0.02, y1, d0, d1, X.steel, 'metal'); g.b(u0, u0 + 0.015, y0, y1, d0, d1, X.steel, 'metal');
        g.b(u0 + 0.02, u1 - 0.02, y0 + 0.02, y0 + 0.04, d0 + 0.02, d1 - 0.04, 0xc9a85a);           // straw
        g.c(u1 - 0.1, y0 + 0.035, d1 - 0.12, 0.04, 0.02, 'y', X.steelD, 'metal', 8);                 // a bowl
        const chewed = r() < 0.4;
        for (let u = u0 + 0.06; u < u1 - 0.12; u += 0.045) { if (chewed && u > u0 + 0.12 && u < u0 + 0.26) { g.b(u, u + 0.008, y0, y0 + 0.06, d1, d1 + 0.008, X.steel, 'metal'); continue; } g.b(u, u + 0.008, y0, y1, d1, d1 + 0.008, X.steel, 'metal'); }
        g.b(u1 - 0.1, u1 - 0.092, y0, y1, d1, d1 + 0.28, X.steel, 'metal');                       // the door, swung open
        for (let p = 0; p < 3; p++) { const x = u0 + 0.06 + r() * (cw - 0.14), z = d0 + 0.05 + r() * 0.25; g.b(x, x + 0.025, y0 + 0.04, y0 + 0.042, z, z + 0.03, X.green, 'glow'); }      // glowing prints
      }
    }
  });
  // A crate with a stripe round it and something sprayed on the front; sometimes another on top.
  def('xCrate', 1.5, 1.0, (g, w, r) => {
    const crate = (u0, u1, y0, y1, d0, d1, lab) => {
      const c = r() < 0.6 ? X.olive : C.pine, c2 = c === X.olive ? X.oliveD : C.cardD;
      g.b(u0, u1, y0, y1, d0, d1, c);
      for (const u of [u0, u1 - 0.06]) g.b(u, u + 0.06, y0, y1, d1, d1 + 0.02, c2); g.b(u0, u1, y0, y0 + 0.06, d1, d1 + 0.02, c2); g.b(u0, u1, y1 - 0.06, y1, d1, d1 + 0.02, c2);
      hazard(g, u0 + 0.06, u1 - 0.06, y1 - 0.15, y1 - 0.07, d1 + 0.001);
      g.mark('label', (u0 + u1) / 2, d1 + 0.008, (y0 + y1) / 2 - 0.06, { k: lab, w: Math.min(0.95, u1 - u0 - 0.2), h: Math.min(0.26, (y1 - y0) * 0.4) });
    };
    const cw = 1.0 + r() * 0.4, h = 0.7 + r() * 0.5, cd = 0.6 + r() * 0.3; let top = h;
    crate(-cw / 2, cw / 2, 0, h, 0.02, 0.02 + cd, pick(r, [0, 0, 1, 2, 3, 14]));
    if (r() < 0.55) { const h2 = 0.4 + r() * 0.35; crate(-cw / 2 + 0.08, cw / 2 - 0.2, h, h + h2, 0.06, cd - 0.04, pick(r, [1, 2, 14, 0])); top = h + h2; }
    g.s(-cw / 2, cw / 2, 0, top, 0.02, 0.04 + cd);
  });
  // Odd devices. Nobody upstairs could tell you what any of them does.
  def('xDevice', 1.0, 1.0, (g, w, r) => {
    const k = r(), d = 0.5;
    if (k < 0.3) {                 // a coil with a ball on top
      g.c(0, 0.08, d, 0.34, 0.16, 'y', X.steelD, 'metal', 12);
      for (let y = 0.2; y < 1.2; y += 0.09) g.c(0, y, d, 0.16, 0.05, 'y', (Math.round(y * 100) % 2) ? C.copper : X.steel, 'metal', 10);
      g.c(0, 1.36, d, 0.03, 0.3, 'y', X.steel, 'metal', 6); g.c(0, 1.6, d, 0.15, 0.22, 'y', X.violet, 'glow', 10);
      g.s(-0.34, 0.34, 0, 1.7, d - 0.34, d + 0.34);
    } else if (k < 0.55) {         // a dish on a pole, pointing at nothing
      g.c(0, 0.04, d, 0.3, 0.08, 'y', X.steelD, 'metal', 10); g.c(0, 0.75, d, 0.035, 1.4, 'y', X.steel, 'metal', 6);
      g.c(0, 1.5, d + 0.1, 0.42, 0.05, 'd', X.alloy, 'metal', 14); g.c(0, 1.5, d + 0.2, 0.03, 0.2, 'd', X.steelD, 'metal', 6); g.c(0, 1.5, d + 0.31, 0.05, 0.05, 'd', X.red, 'glow', 8);
      g.s(-0.3, 0.3, 0, 1.9, d - 0.3, d + 0.3);
    } else if (k < 0.8) {          // something that glows, kept in a cage
      g.b(-0.4, 0.4, 0, 0.5, d - 0.4, d + 0.4, X.steelD, 'metal'); hazard(g, -0.4, 0.4, 0.4, 0.48, d + 0.4);
      for (const su of [-1, 1]) for (const sd of [-1, 1]) g.b(su * 0.37 - 0.02, su * 0.37 + 0.02, 0.5, 1.3, d + sd * 0.37 - 0.02, d + sd * 0.37 + 0.02, X.steel, 'metal');
      g.b(-0.4, 0.4, 1.3, 1.34, d - 0.4, d + 0.4, X.steel, 'metal', true);
      g.c(0, 0.9, d, 0.2, 0.3, 'y', pick(r, [X.green, X.cyan, X.amber]), 'glow', 10); g.c(0, 0.62, d, 0.08, 0.24, 'y', X.steel, 'metal', 6);
      g.s(-0.4, 0.4, 0, 1.34, d - 0.4, d + 0.4);
    } else {                       // a desk of dials
      g.b(-0.45, 0.45, 0, 0.8, 0.1, 0.8, X.steelD, 'metal'); g.b(-0.45, 0.45, 0.8, 1.25, 0.1, 0.3, X.steelD, 'metal');
      for (let u = -0.36; u < 0.4; u += 0.18) { g.c(u, 1.08, 0.3, 0.06, 0.02, 'd', C.white, 'matte', 10); g.b(u - 0.03, u + 0.03, 0.88, 0.94, 0.3, 0.304, pick(r, [X.green, X.red, X.amber, X.cyan]), 'glow'); }
      g.b(-0.3, 0.3, 0.8, 0.82, 0.4, 0.7, X.black); g.s(-0.45, 0.45, 0, 1.25, 0.1, 0.8);
    }
  });
  // A piece of something that came down hard, under a tarpaulin, taped off.
  def('xWreck', 4.4, 3.6, (g, w, r) => {
    const d = 1.8;
    g.c(0.3, 0.42, d, 1.55, 0.3, 'y', X.alloy, 'metal', 20); g.c(0.3, 0.2, d, 1.0, 0.24, 'y', X.steelD, 'metal', 16); g.c(0.3, 0.7, d, 0.7, 0.3, 'y', X.alloy, 'metal', 16); g.c(0.3, 0.9, d, 0.45, 0.14, 'y', X.cyan, 'glow', 12);
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.3; g.c(0.3 + Math.cos(a) * 1.45, 0.42, d + Math.sin(a) * 1.45, 0.06, 0.08, 'y', i % 3 ? X.steelD : X.green, i % 3 ? 'metal' : 'glow', 6); }
    // The tarpaulin: thrown over the west half of it, in folds.
    g.b(-1.5, 0.1, 0.06, 0.62, d - 1.5, d + 1.5, X.tarp); g.b(-1.2, 0.45, 0.62, 0.92, d - 1.0, d + 1.1, X.tarpD); g.b(-0.7, 0.6, 0.92, 1.08, d - 0.6, d + 0.7, X.tarp);
    g.b(-1.75, -1.5, 0, 0.36, d - 1.2, d + 1.3, X.tarpD); g.b(-1.0, 0.0, 0, 0.3, d + 1.5, d + 1.7, X.tarpD); g.b(-1.2, -0.2, 0, 0.26, d - 1.72, d - 1.5, X.tarp);
    // Bits of it, laid out and numbered, and one that is still warm.
    for (let i = 0; i < 6; i++) { const u = 1.0 + r() * 0.9, dd = d - 1.3 + i * 0.5 + r() * 0.2, s = 0.1 + r() * 0.16; g.b(u, u + s * 1.6, 0, 0.03 + r() * 0.08, dd, dd + s, i === 2 ? X.amber : X.alloy, i === 2 ? 'glow' : 'metal'); g.b(u + s * 1.6 + 0.04, u + s * 1.6 + 0.12, 0, 0.1, dd, dd + 0.004, X.haz); }
    // Posts and tape round the lot.
    const P = [[-2.1, 0.1], [2.1, 0.1], [2.1, 3.5], [-2.1, 3.5]];
    P.forEach(([u, dd], i) => { g.c(u, 0.45, dd, 0.03, 0.9, 'y', X.haz, 'metal', 6); g.c(u, 0.03, dd, 0.12, 0.06, 'y', X.black, 'matte', 8); g.s(u - 0.05, u + 0.05, 0, 0.9, dd - 0.05, dd + 0.05); const [u2, d2] = P[(i + 1) % 4]; if (i !== 1) g.b(Math.min(u, u2) - 0.005, Math.max(u, u2) + 0.005, 0.76, 0.82, Math.min(dd, d2) - 0.005, Math.max(dd, d2) + 0.005, i % 2 ? X.haz : X.black, 'matte', true); });
    g.s(-1.75, 1.85, 0, 1.08, d - 1.6, d + 1.6);
    g.mark('label', 0, 3.512, 0.5, { k: 4, w: 0.8, h: 0.5 });
  });
  // A wall of clocks, each telling the time somewhere that matters down here.
  def('xClocks', 3.3, 0.06, (g, w, r) => {
    g.b(-1.65, 1.65, 1.0, 1.95, 0, 0.02, X.steelD, 'metal');
    [9, 10, 8, 11, 12].forEach((k, i) => {
      const u = -1.28 + i * 0.64, y = 1.58, a = r() * 6.28, b = r() * 6.28;
      g.c(u, y, 0.03, 0.23, 0.03, 'd', X.black, 'matte', 16); g.c(u, y, 0.047, 0.2, 0.006, 'd', k === 8 ? X.green : C.white, k === 8 ? 'glow' : 'matte', 16);
      g.b(u + Math.min(0, Math.cos(a) * 0.16) - 0.008, u + Math.max(0, Math.cos(a) * 0.16) + 0.008, y + Math.min(0, Math.sin(a) * 0.16) - 0.008, y + Math.max(0, Math.sin(a) * 0.16) + 0.008, 0.051, 0.053, X.black);
      g.b(u + Math.min(0, Math.cos(b) * 0.1) - 0.012, u + Math.max(0, Math.cos(b) * 0.1) + 0.012, y + Math.min(0, Math.sin(b) * 0.1) - 0.012, y + Math.max(0, Math.sin(b) * 0.1) + 0.012, 0.053, 0.055, X.red);
      g.mark('label', u, 0.026, 1.16, { k, w: 0.56, h: 0.14 });
    });
  });
  // A warning, bolted to the wall at a height a toy can read.
  def('xSign', 1.2, 0.04, (g, w, r, o = {}) => { g.b(-0.5, 0.5, 0.45, 1.15, 0, 0.02, X.haz); for (const u of [-0.484, 0.484]) for (const y of [0.468, 1.132]) g.c(u, y, 0.022, 0.011, 0.006, 'd', X.steel, 'metal', 6); g.b(-0.52, 0.52, 0.43, 0.45, 0, 0.025, X.black); g.b(-0.52, 0.52, 1.15, 1.17, 0, 0.025, X.black); g.mark('label', 0, 0.026, 0.8, { k: o.k != null ? o.k : pick(r, [4, 5, 6]), w: 0.94, h: 0.62 }); });
  // A steel table with something small under a sheet, a lamp over it and a tray of instruments.
  def('xTable', 2.0, 1.0, (g, w, r) => {
    g.b(-0.9, 0.9, 0.82, 0.86, 0.1, 0.9, X.alloy, 'metal', true);
    for (const u of [-0.84, 0.84]) for (const d of [0.16, 0.84]) g.bs(u - 0.025, u + 0.025, 0, 0.82, d - 0.025, d + 0.025, X.steelD, 'metal');
    g.b(-0.62, -0.1, 0.86, 0.88, 0.3, 0.7, C.white); g.b(-0.58, -0.14, 0.88, 0.9, 0.34, 0.66, C.card);      // papers, and a chart on them
    g.b(0.0, 0.32, 0.86, 1.02, 0.4, 0.62, X.steelD, 'metal'); g.c(0.16, 1.08, 0.51, 0.03, 0.12, 'y', X.alloy, 'metal', 8); g.b(0.04, 0.12, 1.02, 1.04, 0.44, 0.58, X.cyan, 'glow');      // a scope of some kind
    g.b(0.6, 0.85, 0.86, 0.88, 0.25, 0.55, X.steel, 'metal'); for (let i = 0; i < 4; i++) g.b(0.63 + i * 0.05, 0.65 + i * 0.05, 0.88, 0.89, 0.28, 0.5, X.alloy, 'metal');
    g.c(-0.85, 1.3, 0.15, 0.015, 0.9, 'y', X.steelD, 'metal', 6); g.b(-0.86, -0.3, 1.74, 1.76, 0.14, 0.5, X.steelD, 'metal', true); g.c(-0.3, 1.7, 0.5, 0.16, 0.08, 'y', X.steelD, 'metal', 10); g.c(-0.3, 1.655, 0.5, 0.13, 0.008, 'y', X.cyan, 'glow', 10);
    g.s(-0.9, 0.9, 0.8, 1.06, 0.1, 0.9);
  });

  // ---- the three rooms ----
  RECIPES.xVault = R => {
    const { L, W } = R;
    R.force('xPedestal', L / 2, W / 2, 'b+', 3.2);            // and 3 m of clear floor all round it
    // The north wall, which is what you see from the door: three jars spaced out along it (each with something different in
    // it: src/specimens.js), with racks between. (There were six in a row, and more about the floor: the owner, 2026-12-04,
    // "we don't need so many".) The boards and the clocks are on the west wall: beside the jars, every picture a jar made
    // was hung over a board.
    // (Five jars stood along here, a different being in each; then the owner, 2026-12-05: two visitors in all, one in each
    // of two cylinders. The elder is here, its easel beside it; the young one is next door, in Observation 2.)
    { const ld = (R.entries || []).find(e => e[0] < 0.8); if (ld) R.force(['xSign', 1.2, { k: 16 }], 0.02, Math.max(0.8, ld[1] - 1.7), 'a+'); }      // beside the door to Observation 2
    R.walls(['xCapRack', ['xCylinder', 1.8, { who: 'elder' }], ['xEasel', 1.4], 'xDevice', 'xCapRack'], { walls: 'side0', gap: 1.2, once: true });
    R.walls([['xSecret', 2.0, { kind: 'cell' }], 'filing', 'filing', 'whiteboard', ['xSign', 1.2, { k: 5 }], 'xClocks', ['whiteboard', 2.1], 'xDevice', 'xCrate'], { walls: 'end0', gap: 0.25, once: true });
    R.walls(['xCrate', 'xDevice', 'xCrate', ['xSign', 1.2, { k: 4 }], 'serverRack', 'serverRack', ['xSecret', 2.0, { kind: 'monitors' }], 'xCrate', 'xDevice'], { walls: 'end1', gap: 0.25, once: true });
    R.walls(['xCrate', 'filing', 'filing', 'xCrate', ['xSign', 1.2, { k: 6 }], 'xDevice', 'extinguisher', 'xCrate', 'xCrate', 'filing', 'xDevice', 'xCrate'], { walls: 'side1', gap: 0.3, once: true });
    for (const [a, b, f] of [[5.2, W - 5.4, 'b-'], [L - 5.2, W - 5.4, 'b-'], [5.2, 5.4, 'b+']]) if (R.putC('xWreck', a, b, f, 0.3)) break;
    R.scatter(['xCrate', 'xDevice', 'xCrate', 'xDevice', 'xCrate', 'xCrate'], 9, { gap: 0.9 });
    R.services('coldlights', 'pipes', 'pipes2');
  };
  // Observation 2: the Director's room for showing pictures to a visitor. The young one's cylinder against the far wall
  // from the door, its easel beside it with a blank canvas, a stand in front of the glass to hold a picture up to it, the
  // booth's dark window with a stool before it, and a desk with the log on its screen.
  RECIPES.xLab = R => {
    const { L, W } = R, mid = W / 2;
    R.force(['xCylinder', 1.8, { who: 'young' }], 0.95, mid - 0.6, 'a+');
    R.force(['xEasel', 1.4], 0.5, mid + 1.75, 'a+');
    R.force('xCardStand', 2.85, mid - 0.6, 'a-');
    R.force('xObsWindow', L * 0.58, W - 0.06, 'b-');
    R.force('xStool', L * 0.58, W - 1.1, 'b-');
    R.force('xLogDesk', L * 0.62, 0.41, 'b+');
    R.walls(['whiteboard', ['sink', 1.3, { lab: true }], 'filing', ['xSign', 1.2, { k: 7 }], 'xShelfJars', 'workbench'], { gap: 0.25, once: true });
    R.services('coldlights', 'pipes');
  };
  RECIPES.xBrief = R => {
    R.grid(['meetingTable', 2.0], { da: 2.0, db: 3.4, face: 'b+', centre: true, ma: 2.4 });
    R.walls(['whiteboard', 'xClocks', 'filing', 'filing', ['xSign', 1.2, { k: 6 }], 'serverRack', 'filing', 'xDevice'], { gap: 0.3, once: true });
    R.services('coldlights');
  };
  OPTS.xBrief = { side: true };
  FITOUT.unshift([/^Sub-level 9/i, 'xVault'], [/^Observation/i, 'xLab'], [/^Debriefing room/i, 'xBrief']);
  installFinaleFit({ def, RECIPES, FITOUT, OPTS, C, pick });      // and further on, the base under Butler Field (src/finalefit.js)
}
