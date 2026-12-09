// Member Services (F1-member), fitted out as the museum's own members' desk. The owner, 2026-12-09: "member services area
// needs a huge improvement in terms of its overall appearance. it looks generic, blocky, unfinished."
//
// It was a 'counter', some sofas and brochure stands and two rows of stanchions on bare painted walls under an office's
// tiled ceiling. Now, the room being the way from the lobby to the north range and the Fullerton Hall lobby (its aisle,
// its doorways and the way to each are kept clear as in every room, src/furnish.js Room):
//   * the walls: walnut panelling to dado height with a rail and a skirting, a deep cornice under the ceiling, and the
//     plaster above in warm limestone (src/interiors.js); the ceiling the plain cream one, not tiles;
//   * on the west side, the members' desk: a long walnut counter with fielded panels and a gilt line along its front, a
//     brass kick plate and the museum's roundel, under a limestone top; on it two green banker's lamps, a bell, a card
//     terminal and a stand of leaflets; behind it, at desk height, two lit screens, the membership-card printer with a
//     card coming out of it, and the staff's chairs; against the wall behind, a cabinet of welcome packs under a claret
//     panel with MEMBER SERVICES on it in gilt (src/members.js letters it and lights it), with a picture light over it;
//     and three pendant lamps over the desk. In front of it, the queue, between rope and counter (the stanchions);
//   * at the north end, no back office (the owner, 2026-12-09: "this is a place customers go"): a large painting, a bench
//     before it, a lamp and plants;
//   * across the aisle, the members' lounge: a rug, a chesterfield and two club chairs in oxblood leather round a coffee
//     table, lamps on side tables, paintings over them; and racks of membership leaflets in every colour, a MEMBERSHIP
//     stand, an upholstered bench before more paintings, plants in the corners. The paintings are real works from the
//     museum's collection (the owner: "we would have real art here"), chosen and hung by src/members.js.
// The paintings, the rug and the lettering are marks ('msSign', 'msPoster', 'msRug') for src/members.js, and so are the
// pools of light under the lamps ('msPool'); everything else is drawn here, into the room's batches, as every fit-out is.
//
// No three.js and no DOM in here: src/furnish.js calls installMemberFit with what it lends.

export const MEMBER_ROOM = 'F1-member';
export function installMemberFit({ def, RECIPES, OPTS, C, pick, hang }) {
  const X = {
    walnut: 0x4a2c18, walnutD: 0x2e1b0e, panel: 0x5a3620, panelL: 0x6a4428, rail: 0x3a2414, oak: 0x9a7a52,
    stone: 0xe6dfd2, stoneD: 0xcfc6b4, brass: 0xc79a3c, gilt: 0xb8913f, claret: 0x5e1c22, claretD: 0x45131a,
    green: 0x1f5a36, bezel: 0x141518, screen: 0x183048, cream: 0xe9e2d0, creamD: 0xd8cfba, glass: 0x9fb2b4,
    leather: 0x4a2219, linen: 0xe8dcc0,
  };
  // the membership leaflets, in the colours of the museum's print: claret, navy, gold, teal, plum, the orange of the winter season
  const LEAF = [0xa3201e, 0x24395c, 0xd8a418, 0x1f6b6a, 0x5a2a55, 0xd2691e, 0x3d6b3a, 0xe9e2d0];

  // A green-shaded banker's lamp standing at (u, d) on a top at height y, its long shade across u; and the pool it throws.
  const bankers = (g, u, d, y) => {
    g.c(u, y + 0.012, d, 0.075, 0.024, 'y', X.brass, 'metal', 12); g.c(u, y + 0.2, d, 0.011, 0.36, 'y', X.brass, 'metal', 6);
    g.b(u - 0.012, u + 0.012, y + 0.36, y + 0.38, d - 0.06, d + 0.02, X.brass, 'metal');
    g.b(u - 0.17, u + 0.17, y + 0.37, y + 0.43, d - 0.08, d + 0.06, X.green, 'sheen', true);
    g.b(u - 0.15, u + 0.15, y + 0.362, y + 0.37, d - 0.065, d + 0.045, C.lamp, 'glow');
    g.mark('msPool', u, d, y + 0.004, { r: 0.75, k: 0.8 });
  };
  // A screen left on, standing at (u, d) on a top at height y and facing dir (+1: out along d, -1: back): a dark bezel, and a
  // page of the members' list lit on it (a red bar along the top, a photograph, rows).
  const screen = (g, u, d, y, dir, r) => {
    const w = 0.27, h = 0.34, f = d + dir * 0.016, F = (k, u0, u1, y0, y1, hex) => g.b(u0, u1, y0, y1, Math.min(f + dir * k, f + dir * (k + 0.002)), Math.max(f + dir * k, f + dir * (k + 0.002)), hex, 'glow');
    g.b(u - 0.035, u + 0.035, y, y + 0.14, d - 0.02, d + 0.02, X.bezel); g.q(u, d, 0.22, 0.17, y, y + 0.012, X.bezel);
    g.b(u - w, u + w, y + 0.12, y + 0.12 + h, d - 0.015, d + 0.015, X.bezel, 'matte', true);
    const y0 = y + 0.14, y1 = y + 0.1 + h;
    F(0, u - w + 0.02, u + w - 0.02, y0, y1, X.screen);
    F(0.002, u - w + 0.02, u + w - 0.02, y1 - 0.05, y1, 0x9a2a2a);
    F(0.002, u - w + 0.05, u - w + 0.17, y1 - 0.2, y1 - 0.07, pick(r, [0xc8a07a, 0x8a6a52, 0xd8b090]));
    for (let i = 0; i < 6; i++) { const yy = y1 - 0.08 - i * 0.033; F(0.002, u - w + 0.2, u - w + 0.2 + 0.12 + r() * 0.22, yy - 0.012, yy, 0x8fb3d8); }
    F(0.004, u + w - 0.16, u + w - 0.05, y0 + 0.02, y0 + 0.05, 0x4fae6a);
    g.q(u, d - dir * 0.24, 0.42, 0.14, y, y + 0.015, X.bezel);                       // the keyboard, in front of it
  };
  // The membership-card printer: a grey box with the hopper on top, a card coming out of the front, a green lamp.
  const printer = (g, u, d, y, dir) => {
    g.b(u - 0.15, u + 0.15, y, y + 0.2, d - 0.18, d + 0.18, 0x5c6066, 'matte');
    g.b(u - 0.12, u + 0.12, y + 0.2, y + 0.26, d - 0.05, d + 0.14, 0x3a3d42, 'matte');
    g.b(u - 0.044, u + 0.044, y + 0.08, y + 0.084, Math.min(d + dir * 0.18, d + dir * 0.25), Math.max(d + dir * 0.18, d + dir * 0.25), 0xd8a418);      // a gold card, half out
    g.b(u + 0.08, u + 0.11, y + 0.15, y + 0.17, Math.min(d + dir * 0.18, d + dir * 0.184), Math.max(d + dir * 0.18, d + dir * 0.184), C.led, 'glow');
    for (let i = 0; i < 6; i++) g.b(u - 0.32, u - 0.23, y + i * 0.004, y + 0.004 + i * 0.004, d - 0.06, d + 0.0, i % 2 ? 0xe9e2d0 : 0xd8a418);      // blank cards, a stack
  };

  // The members' desk. Its back (d = 0) is the staff's side, at desk height; its front (d = F) the public's, under the stone.
  def('msCounter', 6.0, 1.1, (g, w, r) => {
    const e = w / 2, H = 1.02, F = 1.0, n = Math.max(3, Math.round(w / 0.78)) | 1, p = w / n;
    // the staff's side: a worktop at desk height, a pedestal of drawers under the middle of it, the ends closed
    g.b(-e + 0.04, e - 0.04, 0.72, 0.75, 0.02, 0.578, X.oak, 'matte', true); g.s(-e, e, 0.72, 0.75, 0.02, 0.58);      // (between the ends, short of the body: no face of it in another's plane)
    g.bs(-0.26, 0.26, 0, 0.72, 0.08, 0.58, X.walnut); for (const y of [0.24, 0.48]) { g.b(-0.24, 0.24, y, y + 0.01, 0.075, 0.08, X.walnutD); g.b(-0.06, 0.06, y + 0.1, y + 0.12, 0.06, 0.075, X.brass, 'metal'); }
    for (const s of [-1, 1]) g.bs(s > 0 ? e - 0.04 : -e, s > 0 ? e : -e + 0.04, 0, H, 0.02, F, X.walnut);
    // the body and its front: plinth, brass kick plate, fielded panels between the stiles, a gilt line, the roundel
    g.bs(-e, e, 0.1, H, 0.58, F, X.walnut); g.b(-e + 0.04, e - 0.04, 0, 0.1, 0.62, F - 0.04, X.walnutD); g.s(-e, e, 0, 0.1, 0.58, F);
    g.b(-e + 0.04, e - 0.04, 0.015, 0.095, F - 0.045, F - 0.036, X.brass, 'metal');
    for (let i = 0; i < n; i++) {
      const u0 = -e + i * p + 0.07, u1 = -e + (i + 1) * p - 0.07;
      g.b(u0, u1, 0.2, 0.84, F, F + 0.012, X.panel); g.b(u0 + 0.035, u1 - 0.035, 0.235, 0.805, F + 0.012, F + 0.02, X.panelL);
      g.b(u0, u1, 0.835, 0.84, F + 0.012, F + 0.016, 0x7a5232);                       // (its top edge catches the light)
    }
    g.b(-e, e, 0.885, 0.9, F, F + 0.008, X.gilt, 'metal');
    g.c(0, 0.52, F + 0.03, 0.17, 0.02, 'd', X.gilt, 'metal', 20); g.c(0, 0.52, F + 0.035, 0.13, 0.02, 'd', X.claret, 'matte', 20); g.c(0, 0.52, F + 0.04, 0.05, 0.02, 'd', X.gilt, 'metal', 12);
    // the stone, overhanging the front
    g.b(-e - 0.04, e + 0.04, H, H + 0.05, 0.52, F + 0.08, X.stone, 'sheen', true); g.s(-e - 0.04, e + 0.04, H, H + 0.05, 0.52, F + 0.08);
    g.b(-e - 0.04, e + 0.04, H - 0.012, H, F + 0.02, F + 0.08, X.stoneD);
    // on the stone: a lamp at each end, a bell, the card terminal, a stand of leaflets
    const T = H + 0.05;
    bankers(g, -e + 0.45, 0.78, T); bankers(g, e - 0.45, 0.78, T);
    g.c(-0.55, T + 0.006, 0.9, 0.05, 0.012, 'y', X.walnut, 'matte', 10); g.k(-0.55, T + 0.012, 0.9, [[0.042, 0], [0.04, 0.02], [0.03, 0.04], [0.012, 0.055], [0.006, 0.07]], X.brass, 'metal', 10);
    g.b(0.65, 0.75, T, T + 0.03, 0.78, 0.94, X.bezel); g.b(0.67, 0.73, T + 0.03, T + 0.034, 0.8, 0.86, 0x4a7fb8, 'glow');
    for (let i = 0; i < 4; i++) g.b(-1.6 + i * 0.12, -1.5 + i * 0.12, T, T + 0.21, 0.86 - i * 0.015, 0.875 - i * 0.015, LEAF[(i * 3) % LEAF.length]);
    g.b(-1.64, -1.1, T, T + 0.02, 0.8, 0.9, X.glass, 'sheen');
    // the staff's side: two screens left on, the card printer, papers, a mug; their chairs, pushed back
    screen(g, -e * 0.55, 0.36, 0.75, -1, r); screen(g, e * 0.55, 0.36, 0.75, -1, r);
    printer(g, 0.0, 0.3, 0.75, -1);
    g.q(-e * 0.55 + 0.5, 0.25, 0.24, 0.3, 0.75, 0.765, C.white); g.c(e * 0.55 - 0.48, 0.8, 0.2, 0.04, 0.1, 'y', pick(r, LEAF), 'matte', 8);
    for (const u of [-e * 0.55, e * 0.55]) g.loose('swivel', u + (r() - 0.5) * 0.3, -0.42 - r() * 0.15, 1, pick(r, [0x19191b, 0x35465c]));
  });

  // The cabinet against the wall behind the desk, and the claret panel over it with the room's name (src/members.js).
  def('msBack', 4.4, 0.55, (g, w, r) => {
    const e = w / 2, top = 0.88;
    g.bs(-e, e, 0.08, top, 0.02, 0.52, X.walnut); g.b(-e + 0.03, e - 0.03, 0, 0.08, 0.05, 0.48, X.walnutD); g.s(-e, e, 0, 0.08, 0.02, 0.52);
    const nd = Math.max(2, Math.round(w / 0.55)), dw = w / nd;
    for (let i = 0; i < nd; i++) { const u0 = -e + i * dw + 0.03, u1 = -e + (i + 1) * dw - 0.03; g.b(u0, u1, 0.13, top - 0.05, 0.52, 0.53, X.panel); g.b(i % 2 ? u0 + 0.04 : u1 - 0.07, i % 2 ? u0 + 0.07 : u1 - 0.04, 0.42, 0.56, 0.53, 0.545, X.brass, 'metal'); }
    g.b(-e - 0.02, e + 0.02, top, top + 0.04, 0.0, 0.56, X.stone, 'sheen', true);
    // on it: boxes of welcome packs, a tray of cards, a telephone, flowers
    const T = top + 0.04;
    let u = -e + 0.15;
    for (let k = 0; k < 3; k++) { const c = LEAF[(k * 2 + 1) % LEAF.length]; g.b(u, u + 0.34, T, T + 0.2, 0.12, 0.42, c); g.b(u, u + 0.34, T + 0.2, T + 0.22, 0.12, 0.42, X.cream); g.b(u + 0.04, u + 0.3, T + 0.08, T + 0.12, 0.42, 0.424, X.gilt); u += 0.4; }
    g.b(0.15, 0.55, T, T + 0.03, 0.15, 0.4, X.walnutD); for (let i = 0; i < 5; i++) g.b(0.2 + i * 0.07, 0.25 + i * 0.07, T + 0.03, T + 0.09, 0.2, 0.34, i % 2 ? 0xd8a418 : X.cream);
    g.b(0.8, 1.04, T, T + 0.07, 0.2, 0.42, 0x1c1c20); g.b(0.82, 1.02, T + 0.07, T + 0.1, 0.3, 0.36, 0x1c1c20);
    g.c(e - 0.35, T + 0.13, 0.28, 0.07, 0.26, 'y', 0xe9e2d0, 'sheen', 10);
    for (let i = 0; i < 7; i++) g.c(e - 0.35 + (r() - 0.5) * 0.16, T + 0.3 + r() * 0.1, 0.28 + (r() - 0.5) * 0.14, 0.045, 0.06, 'y', pick(r, [0xc8344a, 0xe8c04a, 0xf2ece0, 0xd86a8a]), 'matte', 6);
    for (let i = 0; i < 5; i++) g.c(e - 0.35 + (r() - 0.5) * 0.12, T + 0.22, 0.28 + (r() - 0.5) * 0.1, 0.006, 0.2, 'y', 0x3d6b3a, 'matte', 4);
    // the panel on the wall: claret in a gilt bead, the room's name on a board in the middle of it, a picture light over that
    const y0 = 1.06, y1 = 3.7;
    g.b(-e, e, y0, y1, 0.0, 0.03, X.claret);
    for (const [a0, a1, b0, b1] of [[-e, e, y0, y0 + 0.03], [-e, e, y1 - 0.03, y1], [-e, -e + 0.03, y0, y1], [e - 0.03, e, y0, y1]]) g.b(a0, a1, b0, b1, 0.03, 0.045, X.gilt, 'metal');
    g.b(-e + 0.18, e - 0.18, 1.3, 2.25, 0.03, 0.036, X.claretD);                         // a sunk panel under the name
    g.b(-1.95, 1.95, 2.55, 3.31, 0.03, 0.05, X.walnutD);                                 // the board the name is on
    g.mark('msSign', 0, 0.052, 2.93, { w: 3.8, h: 0.66 });
    g.b(-1.4, 1.4, 3.46, 3.5, 0.03, 0.22, X.brass, 'metal', true); g.b(-1.36, 1.36, 3.455, 3.462, 0.1, 0.2, C.lamp, 'glow');
    for (const s of [-1, 1]) g.b(s * 1.2 - 0.015, s * 1.2 + 0.015, 3.5, 3.6, 0.03, 0.06, X.brass, 'metal');
    g.mark('msHalo', 0, 0.04, 2.93, { w: 5.4, h: 2.4 });
    g.s(-e, e, 0, T + 0.1, 0.0, 0.56);
  });

  // A rack of membership leaflets: five tiers of pockets on a walnut back, three leaflets to a tier.
  def('leafletRack', 0.9, 0.36, (g, w, r) => {
    const e = w / 2, H = 1.72;
    g.b(-e, e, 0.06, H, 0.02, 0.05, X.walnut); for (const s of [-1, 1]) g.b(s > 0 ? e - 0.03 : -e, s > 0 ? e : -e + 0.03, 0, H, 0.02, 0.34, X.walnut);
    g.b(-e + 0.03, e - 0.03, 0, 0.08, 0.05, 0.338, X.walnutD); g.b(-e, e, H, H + 0.04, 0.0, 0.08, X.rail, 'matte', true); g.b(-0.12, 0.12, H + 0.04, H + 0.1, 0.03, 0.04, X.brass, 'metal');
    for (let t = 0; t < 5; t++) {
      const y = 0.22 + t * 0.3;
      g.b(-e + 0.03, e - 0.03, y, y + 0.015, 0.05, 0.3, X.walnut, 'matte', true);
      for (let c = 0; c < 3; c++) {
        const uc = -e + 0.03 + (c + 0.5) * (w - 0.06) / 3, hw = 0.1, col = pick(r, LEAF), lean = 0.03 * c, d = 0.09 + lean * 0.3, y0 = y + 0.015, y1 = y0 + 0.27;
        for (let k = 0; k < 3; k++) g.b(uc - hw, uc + hw, y0, y1 - k * 0.004, d + k * 0.012, d + 0.01 + k * 0.012, col);      // a few deep
        const f = d + 0.034, P = (u0, u1, a, b, hex) => g.b(u0, u1, a, b, f, f + 0.003, hex);
        P(uc - hw, uc + hw, y1 - 0.075, y1 - 0.02, col === 0xe9e2d0 ? 0xa3201e : 0xf4efe4);                                 // the band across the top
        g.b(uc - hw + 0.03, uc + hw - 0.05, y1 - 0.06, y1 - 0.045, f + 0.003, f + 0.005, 0x1c1c20);                          // its title, on the band
        P(uc - hw + 0.03, uc + hw - 0.03, y0 + 0.06, y0 + 0.15, pick(r, [0xd8a418, 0x8fae9c, 0xc87a5a, 0x86a8c8, 0xe9e2d0]));      // a picture
      }
      g.b(-e + 0.03, e - 0.03, y + 0.015, y + 0.1, 0.3, 0.31, X.glass, 'sheen');                                            // the clear front of the pocket
    }
    g.s(-e, e, 0, H, 0.02, 0.34);
  });

  // A stand with the membership poster on it (src/members.js): a walnut foot, a post, a claret board in a gilt bead.
  def('joinStand', 1.0, 0.5, (g, w, r) => {
    g.bs(-0.42, 0.42, 0, 0.1, 0.06, 0.44, X.walnut); g.b(-0.44, 0.44, 0.1, 0.12, 0.04, 0.46, X.brass, 'metal');
    g.bs(-0.05, 0.05, 0.12, 0.4, 0.2, 0.3, X.walnut);
    g.bs(-0.42, 0.42, 0.35, 2.0, 0.22, 0.27, X.claret);
    for (const [a0, a1, b0, b1] of [[-0.42, 0.42, 0.35, 0.38], [-0.42, 0.42, 1.97, 2.0], [-0.42, -0.39, 0.35, 2.0], [0.39, 0.42, 0.35, 2.0]]) g.b(a0, a1, b0, b1, 0.27, 0.28, X.gilt, 'metal');
    g.mark('msPoster', 0, 0.281, 1.175, { w: 0.74, h: 1.52, join: true });
  });

  // A gallery bench, upholstered: walnut ends, a deep leather top. A toy goes under it.
  def('msBench', 1.8, 0.6, (g, w, r) => {
    const e = w / 2;
    for (const u of [-e, e - 0.07]) g.bs(u, u + 0.07, 0, 0.42, 0.02, 0.58, X.walnut);
    g.b(-e, e, 0.38, 0.42, 0.02, 0.58, X.walnut, 'matte', true); g.b(-e + 0.07, e - 0.07, 0.36, 0.38, 0.06, 0.54, X.brass, 'metal', true);
    g.cu(-e + 0.02, e - 0.02, 0.42, 0.52, 0.04, 0.56, 0.04, X.leather, 'sheen');
    for (let u = -e + 0.3; u < e - 0.2; u += 0.3) g.c(u, 0.52, 0.3, 0.012, 0.008, 'y', X.brass, 'metal', 6);      // the buttons
    g.s(-e, e, 0.36, 0.52, 0.02, 0.58);
  });

  // A painting on the wall, in a gilt frame: a work from the museum's own collection, chosen and hung by src/members.js
  // (by `i`). Hung with hang(): it has no floor of its own. (o.land: a landscape frame; o.y0: the height of its foot)
  def('msPoster', 0.84, 0.05, (g, w, r, o = {}) => {
    const e = w / 2, y0 = o.y0 || 1.3, h = e * 2 * (o.land ? 0.78 : 1.3), y1 = y0 + h, f = Math.min(0.1, w * 0.09);
    g.b(-e, e, y0, y1, 0.01, 0.03, X.walnutD);                                                  // the backboard
    for (const [a0, a1, b0, b1] of [[-e, e, y0, y0 + f], [-e, e, y1 - f, y1], [-e, -e + f, y0, y1], [e - f, e, y0, y1]]) {
      g.b(a0, a1, b0, b1, 0.03, 0.06, X.gilt, 'metal');                                          // the frame: a gilt moulding,
      g.b(Math.max(a0, -e + f * 0.2) + (a0 === -e && a1 !== e ? f * 0.15 : 0), Math.min(a1, e - f * 0.2) - (a1 === e && a0 !== -e ? f * 0.15 : 0), Math.max(b0, y0 + f * 0.2) + (b0 === y0 && b1 !== y1 ? f * 0.15 : 0), Math.min(b1, y1 - f * 0.2) - (b1 === y1 && b0 !== y0 ? f * 0.15 : 0), 0.06, 0.072, 0xd8b45a, 'metal');      // its raised bead, in from every outer edge
    }
    g.b(-e + f, e - f, y0 + f, y1 - f, 0.03, 0.04, 0x1a1410);                                    // behind the canvas, in its rebate
    g.b(-0.09, 0.09, y0 - 0.12, y0 - 0.06, 0.01, 0.018, X.brass, 'metal');                       // the label plate under it
    g.mark('msPoster', 0, 0.041, (y0 + y1) / 2, { w: w - 2 * f, h: h - 2 * f, i: o.i || 0 });
  });

  // A chesterfield, in oxblood leather: a deep buttoned back, rolled arms the height of the back, three seat cushions, turned feet.
  def('msSofa', 2.1, 0.92, (g, w, r) => {
    const e = w / 2, L = 0x7e2c1c, LD = 0x4e1810, top = 0.76;
    for (const u of [-e + 0.1, e - 0.1]) for (const d of [0.12, 0.82]) g.k(u, 0, d, [[0.035, 0], [0.045, 0.03], [0.03, 0.08], [0.04, 0.1]], X.walnut, 'sheen', 10);
    g.cu(-e, e, 0.1, 0.42, 0.04, 0.9, 0.05, L, 'sheen');
    g.cu(-e, e, 0.1, top, 0.02, 0.24, 0.07, L, 'sheen');
    for (const s of [-1, 1]) { const u = s * (e - 0.11); g.cu(u - 0.11, u + 0.11, 0.1, top - 0.08, 0.04, 0.9, 0.05, L, 'sheen'); g.c(u + s * 0.02, top - 0.08, 0.47, 0.12, 0.88, 'd', L, 'sheen', 14); }
    g.c(0, top - 0.02, 0.13, 0.11, w - 0.1, 'u', L, 'sheen', 14);                                // the back's roll along its top
    const n = 3, cw = (w - 0.44) / n;
    for (let i = 0; i < n; i++) { const u0 = -e + 0.22 + i * cw; g.cu(u0 + 0.01, u0 + cw - 0.01, 0.42, 0.53, 0.26, 0.88, 0.05, L, 'sheen'); }
    for (let row = 0; row < 3; row++) for (let u = -e + 0.28 + (row % 2) * 0.11; u < e - 0.24; u += 0.22) g.b(u - 0.012, u + 0.012, 0.56 + row * 0.07 - 0.012, 0.56 + row * 0.07 + 0.012, 0.24, 0.252, LD, 'sheen');      // the buttons, in diamonds
    g.s(-e, e, 0, top + 0.08, 0, 0.92);
  });
  // A club chair to go with it: the same leather, a low rounded back and arms, one deep cushion.
  def('msChair', 0.9, 0.88, (g, w, r) => {
    const e = w / 2, L = 0x7e2c1c, LD = 0x4e1810;
    for (const u of [-e + 0.08, e - 0.08]) for (const d of [0.1, 0.78]) g.k(u, 0, d, [[0.032, 0], [0.042, 0.03], [0.028, 0.08], [0.036, 0.1]], X.walnut, 'sheen', 10);
    g.cu(-e, e, 0.1, 0.42, 0.04, 0.86, 0.05, L, 'sheen');
    g.cu(-e, e, 0.1, 0.8, 0.02, 0.24, 0.08, L, 'sheen');
    for (const s of [-1, 1]) { const u = s * (e - 0.1); g.cu(u - 0.1, u + 0.1, 0.1, 0.6, 0.04, 0.86, 0.06, L, 'sheen'); g.c(u + s * 0.01, 0.6, 0.45, 0.1, 0.84, 'd', L, 'sheen', 14); }
    g.cu(-e + 0.2, e - 0.2, 0.42, 0.54, 0.24, 0.84, 0.05, L, 'sheen');
    for (let row = 0; row < 2; row++) for (let u = -0.16 + (row % 2) * 0.08; u < 0.17; u += 0.16) g.b(u - 0.012, u + 0.012, 0.6 + row * 0.08 - 0.012, 0.6 + row * 0.08 + 0.012, 0.24, 0.252, LD, 'sheen');
    g.s(-e, e, 0, 0.88, 0, 0.88);
  });

  // A pendant lamp, an opal globe on a brass rod from the ceiling. Hung with hang(): nothing of it is on the floor.
  // (o.pool: how far out the floor it lights is, from the lamp; o.on: the height of the top under it)
  def('msPendant', 0.4, 0.4, (g, w, r, o = {}) => {
    const y = o.y || 2.7, top = g.R.room.h - 0.005, x = g.X(0, 0.2), z = g.Z(0, 0.2), M = g.R.batch('metal');      // (up to the ceiling itself, above the height the room's things are kept under)
    M.cyl(x, g.y + (y + 0.2 + top) / 2, z, 0.008, top - y - 0.2, 1, X.brass, 6); M.cyl(x, g.y + top - 0.025, z, 0.07, 0.04, 1, X.brass, 10);
    g.c(0, y + 0.21, 0.2, 0.05, 0.05, 'y', X.brass, 'metal', 10);
    g.k(0, y, 0.2, [[0.04, 0], [0.12, 0.04], [0.15, 0.1], [0.12, 0.17], [0.05, 0.2]], 0xfff0d0, 'glow', 12);
    if (o.on) g.mark('msPool', 0, 0.2, o.on + 0.004, { r: 0.9, k: 0.45 });
    g.mark('msPool', 0, o.pool || 0.2, 0.004, { r: 1.2, k: 0.35 });
  });

  // A side table with a lamp on it: a turned walnut pedestal, a pleated linen shade lit from inside.
  def('lampTable', 0.55, 0.55, (g, w, r) => {
    g.c(0, 0.02, 0.275, 0.2, 0.04, 'y', X.walnut, 'matte', 12); g.c(0, 0.3, 0.275, 0.035, 0.56, 'y', X.walnut, 'matte', 8); g.c(0, 0.6, 0.275, 0.26, 0.03, 'y', X.walnut, 'sheen', 16);
    g.k(0, 0.615, 0.275, [[0.08, 0], [0.11, 0.08], [0.08, 0.2], [0.03, 0.26]], pick(r, [0x2c4f8a, 0xa3201e, 0x1f6b6a]), 'sheen', 10);
    g.c(0, 0.92, 0.275, 0.006, 0.12, 'y', X.brass, 'metal', 4);
    g.k(0, 0.9, 0.275, [[0.17, 0], [0.12, 0.2], [0.115, 0.2]], X.linen, 'matte', 14); g.c(0, 0.905, 0.275, 0.16, 0.01, 'y', C.lamp, 'glow', 14);
    if (r() < 0.6) g.q(0.12, 0.2, 0.16, 0.2, 0.615, 0.64, pick(r, LEAF));
    g.mark('msPool', 0, 0.275, 0.004, { r: 1.3, k: 0.7, floor: true });
    g.s(-0.22, 0.22, 0, 1.12, 0.05, 0.5);
  });

  // The walls: walnut panelling to dado height (a skirting, a field, a fielded panel every 0.9 m, a rail) broken at each
  // doorway, and a cornice in three steps under the ceiling. (src/furnish.js finish() is not run for this room: no tiles.)
  function walls(R) {
    const r = R.room, plan = R.plan, I = 0.04, x0 = r.x0 + I, x1 = r.x1 - I, z0 = r.z0 + I, z1 = r.z1 - I, y = r.y, m = R.batch('matte');
    const doors = plan.doorsOf(r.id).filter(dd => dd.y < y + 1.2 && dd.y > y - 0.5);
    const runs = (lo, hi, spans) => { const out = []; let a = lo; for (const [p, q] of spans.sort((s, t) => s[0] - t[0])) { if (p - a > 0.05) out.push([a, Math.min(p, hi)]); a = Math.max(a, q); } if (hi - a > 0.05) out.push([a, hi]); return out; };
    for (const side of ['n', 's', 'w', 'e']) {
      const alongX = side === 'n' || side === 's', at = side === 'n' ? z0 : side === 's' ? z1 : side === 'w' ? x0 : x1, sg = side === 'n' || side === 'w' ? 1 : -1, lo = alongX ? x0 : z0, hi = alongX ? x1 : z1;
      const wall = side === 'n' ? r.z0 : side === 's' ? r.z1 : side === 'w' ? r.x0 : r.x1;
      const B = (a, b, ya, yb, d0, d1, hex) => { const p = Math.min(at + sg * d0, at + sg * d1), q = Math.max(at + sg * d0, at + sg * d1); alongX ? m.box(a, b, y + ya, y + yb, p, q, hex, true) : m.box(p, q, y + ya, y + yb, a, b, hex, true); };
      B(lo, hi, r.h - 0.14, r.h - 0.005, 0, 0.2, X.cream); B(lo, hi, r.h - 0.345, r.h - 0.14, 0, 0.145, X.creamD); B(lo, hi, r.h - 0.5, r.h - 0.345, 0, 0.068, X.cream);      // (each step proud of the building's own moulding, src/museum.js, which it covers: never in the same plane)
      const spans = doors.filter(dd => (alongX ? dd.along !== 'x' : dd.along === 'x') && (alongX ? dd.z0 <= wall + 0.06 && dd.z1 >= wall - 0.06 : dd.x0 <= wall + 0.06 && dd.x1 >= wall - 0.06)).map(dd => (alongX ? [dd.x0 - 0.1, dd.x1 + 0.1] : [dd.z0 - 0.1, dd.z1 + 0.1]));
      for (const [a, b] of runs(lo, hi, spans)) {
        B(a, b, 0, 0.14, 0, 0.075, X.walnutD); B(a, b, 0.14, 0.96, 0, 0.035, X.walnut); B(a, b, 0.96, 1.01, 0, 0.065, X.rail); B(a, b, 0.935, 0.96, 0, 0.045, 0x7a5232);
        const n = Math.max(1, Math.round((b - a) / 0.9)), p = (b - a) / n;
        for (let i = 0; i < n; i++) { const u0 = a + i * p + 0.08, u1 = a + (i + 1) * p - 0.08; if (u1 - u0 < 0.2) continue; B(u0, u1, 0.24, 0.86, 0.035, 0.045, X.panel); B(u0 + 0.04, u1 - 0.04, 0.28, 0.82, 0.045, 0.052, X.panelL); }
      }
    }
  }
  // A rug, painted whole by src/members.js ('msRug'): one flat sheet a hair over the floor, nothing stacked to fight over it.
  // (a0..a1 along the room, b0..b1 across.)
  function rug(R, a0, a1, b0, b1) {
    const k = R.rect(a0, a1, b0, b1);
    R.out.marks.push({ kind: 'msRug', room: R.room.id, x0: k.x0, x1: k.x1, z0: k.z0, z1: k.z1, y: R.y + 0.006, longX: k.x1 - k.x0 > k.z1 - k.z0 });
  }

  // The room is 19 m along z (a) by 10.5 m across (b), with doors at both ends (the lobby, the north range) and in the east
  // wall (the Fullerton Hall lobby), so its aisle runs its whole length: everything here is either side of it, put by hand.
  RECIPES.memberServices = R => {
    walls(R);
    const { L, W } = R, west = R.mid - R.aisle - 0.1;      // (the floor west of the aisle is 0..west across)
    // the members' desk, the cabinet behind it, the queue in front of it, the lamps over it
    const ca = Math.min(L - 4, 7.5), cw = Math.min(6.0, L - 8), cb = west - 2.3;      // (the desk's middle along the room, how long it is, where its back is: a queue's width before it, to the rope)
    R.put(['msCounter', cw], ca, cb, 'b+');
    R.put(['msBack', Math.min(4.4, cw - 1.2)], ca, 0.02, 'b+');
    for (const a of [-1.15, 1.15]) R.put('stanchions', ca + a, west, 'b-');
    for (const a of [-2, 0, 2]) hang(R, ['msPendant', 0.4, { y: 2.75, on: 1.07, pool: 1.0 }], ca + a, cb + 0.6, 'b+');      // (over the stone, and lighting the queue)
    // north of the desk, where the public are (no back office: the staff's rooms are elsewhere): a large painting on the
    // west wall, a bench before it, a lamp and plants
    const oa = ca - cw / 2 - 0.05, pa = Math.max(1.6, oa / 2);
    hang(R, ['msPoster', 1.7, { i: 7, y0: 1.1, land: true }], pa, 0.02, 'b+');
    R.put('msBench', pa, 1.35, 'b+');
    R.put('lampTable', pa + 1.45, 0.02, 'b+');
    R.put('plant', 0.06, 0.55, 'a+'); R.put('plant', oa - 0.1, 0.5, 'a-');
    // the leaflets, the membership stand and a plant down the west wall, south of the desk
    let a = ca + cw / 2 + 0.6;
    for (let i = 0; i < 3; i++, a += 0.95) R.put('leafletRack', a + 0.45, 0.02, 'b+');
    R.put('joinStand', a + 0.9, 0.1, 'b+');
    R.put('plant', L - 0.02, 0.6, 'a-');
    hang(R, ['msPoster', 0.84, { i: 0, y0: 1.95 }], ca + cw / 2 + 2.0, 0.02, 'b+');
    // across the aisle: the members' lounge at the north end, on its rug
    const east = R.mid + R.aisle + 0.1, la = Math.min(4.0, (R.doorsAt.find(p => p[1] > W - 2) || [8.8])[0] - 4.6);
    rug(R, la - 2.7, la + 2.7, east + 0.35, W - 0.3);
    R.put('msSofa', la, W - 0.02, 'b-');
    for (const s of [-1, 1]) R.put('msChair', la + s * 1.05, east + 0.45, 'b+');
    R.put('coffeeTable', la, east + 1.85, 'b+');
    for (const s of [-1, 1]) R.put('lampTable', la + s * 1.55, W - 0.02, 'b-');
    R.put('msBench', 0.06, east + 1.4, 'a+');
    R.put('plant', 0.06, W - 0.4, 'a+');
    hang(R, ['msPoster', 1.5, { i: 1, y0: 1.2, land: true }], la, W - 0.02, 'b-');
    for (const s of [-1, 1]) hang(R, ['msPoster', 0.7, { i: s < 0 ? 2 : 3, y0: 1.3 }], la + s * 1.55, W - 0.02, 'b-');      // (under the wall lights, src/lobby.js: they light them)
    // south of the way to the Fullerton Hall lobby: leaflets, the posters and a bench before them, a plant
    const sa = (R.doorsAt.find(p => p[1] > W - 2) || [9.5])[0] + 2.1;
    for (let i = 0; i < 2; i++) R.put('leafletRack', sa + i * 0.95, W - 0.02, 'b-');
    for (let i = 0; i < 2; i++) hang(R, ['msPoster', 0.84, { i: 4 + i, y0: 1.15 }], sa + 2.5 + i * 1.25, W - 0.02, 'b-');
    R.put('msBench', sa + 3.1, east + 1.0, 'b+');
    R.put('plant', L - 0.02, W - 0.5, 'a-');
    R.put('joinStand', L - 0.02, east + 1.2, 'a-');
    hang(R, ['msPoster', 0.84, { i: 6, y0: 1.15 }], L - 0.02, 2.2, 'a-');      // and one on the south wall, by the way in from the lobby
  };
  OPTS.memberServices = {};
}
