// What stands still of the Laboratory's kit (src/labkit.js has what moves): the low shelves the glassware is on, the
// fridge, the Tesla coil and the Bunsen bench. The owner, 2026-12-09: "The labratory needs more science experiemnts that
// work, open the fridge, etc. it should have beakers on shelves you can knock over and they break and fize and sparkle".
// Drawn and made solid with the rest of the room's fit-out (src/furnish.js, by way of src/finalefit.js's bLab recipe); each
// leaves a mark where src/labkit.js puts what moves. Everything is low: the toy has to reach it.
//
// No three.js and no DOM in here.

export function installLabKitFit({ def, X, C, hazard }) {
  const WHITE = 0xe4e6e2;
  // A low steel shelf, four boards, a white back to see the glass against. The glassware is src/labkit.js's (it falls off);
  // on the bottom board, what is too heavy to: big jugs and a box.
  def('bLabShelf', 1.6, 0.4, (g, w, r) => {
    const e = w / 2, H = 1.08, T = [0.1, 0.42, 0.74, 1.06];      // (no lid over the top board: the tall glass stands up out of it)
    for (const u of [-e + 0.02, e - 0.02]) for (const d of [0.03, 0.37]) g.b(u - 0.022, u + 0.022, 0, H, d - 0.022, d + 0.022, X.steelD, 'metal');      // (2 mm proud of the boards' ends: flush, they fought)
    g.b(-e + 0.04, e - 0.04, 0.1, H + 0.22, 0.0, 0.015, WHITE);
    for (const y of T) { g.b(-e, e, y - 0.025, y, 0.015, 0.395, C.steelL, 'metal', true); g.b(-e, e, y - 0.045, y, 0.395, 0.4, X.steelD, 'metal'); }      // (each board up to its lip's back: on to its front, their fronts and tops were one)
    // the bottom board's jugs: a big carboy or two and a box of something
    for (let u = -e + 0.18, n = 0; u < e - 0.2 && n < 4; u += 0.36 + r() * 0.12, n++) {
      if (r() < 0.35) { g.b(u - 0.12, u + 0.12, 0.1, 0.27, 0.08, 0.34, C.card); continue; }
      g.k(u, 0.1, 0.2, [[0.1, 0], [0.12, 0.04], [0.12, 0.18], [0.05, 0.24], [0.03, 0.29]], pick3(r, [0x6fa8c8, 0xb8c4c8, 0x8fc89c]), 'matte', 10);
    }
    g.s(-e, e, 0, H + 0.24, 0, 0.4);
    g.mark('labshelf', 0, 0, 0, { w, d: 0.4, tiers: T.slice(1), u0: -e + 0.07, u1: e - 0.07 });
  });

  // A tall rack standing on its own, in rows across the room: glass on both faces of four boards. All of it is src/labkit.js's
  // (it goes over, and takes the next one in its row with it); here, only the floor it needs. The owner, 2026-12-09: "The lab
  // should have rows of shelves you can knock over".
  def('bLabRack', 2.0, 0.5, (g, w) => { g.mark('labrack', 0, 0.25, 0, { w, d: 0.5, h: 1.75, tiers: [0.12, 0.56, 1.0, 1.44] }); });

  // The lab fridge: white, its door src/labkit.js's (it swings open, the light comes on). Here, the cabinet with its front
  // open: the sides, back, top and plinth, three wire shelves inside.
  def('bLabFridge', 0.8, 0.74, (g, w) => {
    const e = w / 2, H = 1.55, D = 0.69, t = 0.04, IN = 0xcfd6da;
    g.b(-e, -e + t, 0.1, H, 0, D, WHITE); g.b(e - t, e, 0.1, H, 0, D, WHITE);
    g.b(-e, e, H - t, H, 0, D, WHITE); g.b(-e, e, 0.1, 0.14, 0, D, WHITE); g.b(-e, e, 0.1, H, 0, t, WHITE);
    g.b(-e + t, e - t, 0.14, H - t, t, t + 0.005, IN);
    g.b(-e + 0.01, e - 0.01, 0, 0.1, 0.03, D - 0.04, X.black);
    for (const y of [0.5, 0.88, 1.2]) { g.b(-e + t, e - t, y - 0.012, y, t + 0.01, D - 0.03, C.steelL, 'metal', true); g.b(-e + t, e - t, y - 0.02, y + 0.01, D - 0.04, D - 0.03, C.steelL, 'metal'); }
    g.b(-e + 0.1, e - 0.1, H, H + 0.06, 0.1, 0.5, X.steelD, 'metal');      // its compressor's cowl, on top
    g.s(-e, e, 0, H + 0.06, 0, D + 0.05);
    g.mark('labfridge', 0, D, 0, { w, h: H, d: D, t, shelves: [0.14, 0.5, 0.88, 1.2] });
  });

  // A Tesla coil in a hazard ring on the floor: its base, the copper of its coils; the round top and the lightning are
  // src/labkit.js's.
  def('bTesla', 1.8, 1.8, (g) => {
    const d = 0.9;
    g.c(0, 0.004, d, 0.86, 0.008, 'y', X.haz, 'matte', 28); g.c(0, 0.006, d, 0.8, 0.008, 'y', 0x202226, 'matte', 28);
    g.c(0, 0.15, d, 0.3, 0.3, 'y', X.steelD, 'metal', 16); g.c(0, 0.31, d, 0.32, 0.03, 'y', X.steel, 'metal', 16);
    for (let i = 0; i < 5; i++) g.c(0, 0.36 + i * 0.025, d, 0.27 - i * 0.012, 0.012, 'y', C.copper, 'metal', 16);      // the primary: a flat spiral
    g.c(0, 0.88, d, 0.075, 1.12, 'y', C.copper, 'metal', 12);
    for (let i = 0; i < 9; i++) g.c(0, 0.42 + i * 0.12, d, 0.08, 0.02, 'y', 0x7a4424, 'metal', 12);
    g.c(0, 1.47, d, 0.04, 0.06, 'y', X.steelD, 'metal', 8);
    g.b(0.32, 0.46, 0, 0.42, d - 0.12, d + 0.12, X.navy, 'metal'); g.b(0.34, 0.44, 0.3, 0.34, d + 0.12, d + 0.124, X.green, 'glow');      // its box of tricks
    g.s(-0.34, 0.46, 0, 1.55, d - 0.34, d + 0.34);
    g.mark('tesla', 0, d, 1.52, { r: 0.86 });
  });

  // A low bench with a Bunsen burner on it under a tripod; the round flask on the tripod and the flame are src/labkit.js's, and
  // so is the glassware at the other end of the bench (it falls off, as the shelves' does).
  def('bBunsenBench', 1.6, 0.62, (g, w) => {
    const e = w / 2, h = 0.56, bu = -e + 0.42, bd = 0.32;
    g.b(-e, e, h - 0.04, h, 0, 0.62, 0x2a2c30, 'matte', true);
    for (const u of [-e + 0.05, e - 0.05]) for (const d of [0.05, 0.57]) g.b(u - 0.025, u + 0.025, 0, h - 0.04, d - 0.025, d + 0.025, X.steelD, 'metal');
    g.b(-e + 0.05, e - 0.05, 0.14, 0.16, 0.05, 0.57, C.steelL, 'metal', true);
    // the burner and its hose to the gas tap at the back
    g.c(bu, h + 0.01, bd, 0.05, 0.02, 'y', X.steelD, 'metal', 10); g.c(bu, h + 0.08, bd, 0.014, 0.14, 'y', X.alloy, 'metal', 8);
    g.c(bu - 0.02, h + 0.035, bd, 0.006, 0.02, 'u', X.steelD, 'metal', 6);
    g.b(bu - 0.2, bu - 0.03, h, h + 0.014, bd - 0.008, bd + 0.008, C.orange); g.b(bu - 0.21, bu - 0.19, h, h + 0.014, 0.05, bd, C.orange);
    g.b(bu - 0.25, bu - 0.17, h, h + 0.08, 0.02, 0.06, X.steel, 'metal');
    // the tripod and its gauze
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; g.c(bu + Math.cos(a) * 0.09, h + 0.11, bd + Math.sin(a) * 0.09, 0.006, 0.22, 'y', X.steelD, 'metal', 5); }
    g.c(bu, h + 0.215, bd, 0.1, 0.01, 'y', X.steelD, 'metal', 12); g.b(bu - 0.08, bu + 0.08, h + 0.22, h + 0.225, bd - 0.08, bd + 0.08, C.steel, 'metal', true);
    hazard(g, -e + 0.04, -e + 0.8, h - 0.03, h - 0.005, 0.622);
    g.s(-e, e, 0, h, 0, 0.62);
    g.mark('bunsen', bu, bd, h, { gauze: 0.225 });
    g.mark('labshelf', 0, 0, 0, { w, d: 0.62, tiers: [h], u0: 0.02, u1: e - 0.06, bench: true });
  });
}
const pick3 = (r, a) => a[Math.floor(r() * a.length) % a.length];
