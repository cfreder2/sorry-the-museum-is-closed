// Steel shelving that can be knocked about, on paper: which rooms have it, what a unit is, and what stands on it.
// No three.js in here (src/furnish.js lays it out with this; src/shelves.js makes it move and draws it; src/loose.js
// moves what falls off it).
//
// A room in SHELF_ROOMS has its shelving made of real parts: each unit (a run of one to three bays, bolted together) is
// four or six uprights and four steel decks, solid only where it is solid, so a toy can jump through between two decks.
// It rocks on its bottom edge, front or back, when the toy runs into it; hard enough, it goes over; going over, it can
// take the next one with it. What is on the decks is one loose thing each (src/loose.js, the `stock` kinds), at rest until
// the shelf moves or the toy hits it. Every room src/knockables.js physRoom allows has its shelving made this way (whatever
// recipe furnishes it, each 'shelf' it asks for of a sort there is stock for), laid out as it always was; a room in
// SHELF_ROOMS is laid out for dominoes as well (its recipe lays its rows close: see shelfRuns).

export const SHELF_ROOMS = new Set(['B1-riceW']);      // (laid out for dominoes: every other room where shelving is real, src/knockables.js physRoom, keeps its own layout)

export const SHELF = {
  H: 2.25,                         // to the top of the uprights
  D: 0.5,                          // deep
  LEVELS: [0.15, 0.75, 1.35, 1.95], // the top of each deck
  DECK: 0.03,                      // a deck's thickness (its lips hang a little lower: drawn, not solid)
  POST: 0.05,                      // an upright, square
  BAY: 1.15,                       // about this wide between uprights
  PITCH: 1.75,                     // rows laid for dominoes: back to back this far apart (a 1.25 m aisle between)
};

// The stock: what each kind is called in src/loose.js, and what a bay of each sort holds. (A bay is filled from one
// end to the other with one sort, as a store is kept: the casts together, the ceramics together, the archive boxes.)
export const STOCK = ['s_carton', 's_archive', 's_crate', 's_tube', 's_frame', 's_vase', 's_jar', 's_bust', 's_horse', 's_seated', 's_hand', 's_straw', 's_binders', 's_tin'];
// width along the deck (with the gap after it), tallest it may be; by kind (the shapes themselves are src/loose.js's)
const SIZE = {
  s_carton: [0.42, 0.32], s_archive: [0.4, 0.29], s_crate: [0.6, 0.44], s_tube: [0.86, 0.12], s_frame: [0.1, 0.5], s_vase: [0.26, 0.38],
  s_jar: [0.26, 0.3], s_bust: [0.36, 0.5], s_horse: [0.44, 0.4], s_seated: [0.28, 0.44], s_hand: [0.18, 0.34], s_straw: [0.52, 0.24], s_binders: [0.36, 0.33], s_tin: [0.2, 0.22],
};
// The sorts a bay can be given, by deck: the bottom one takes what is heavy (and is often left empty: a clear way through),
// the top one what is light.
const SORTS = {
  bottom: [['crates', 3], ['archive', 3], ['straw', 1], ['empty', 4]],
  mid: [['casts', 3], ['ceramics', 3], ['archive', 3], ['cartons', 3], ['frames', 1], ['binders', 2], ['tins', 1], ['empty', 1]],
  top: [['cartons', 4], ['tubes', 3], ['archive', 2], ['frames', 1], ['empty', 1]],
};
const FILL = {
  crates: ['s_crate'], archive: ['s_archive'], straw: ['s_straw', 's_jar'], cartons: ['s_carton'], tubes: ['s_tube'], frames: ['s_frame'], binders: ['s_binders', 's_archive'],
  casts: ['s_bust', 's_horse', 's_seated', 's_hand', 's_bust'], ceramics: ['s_vase', 's_jar', 's_vase', 's_straw'], tins: ['s_tin', 's_tin', 's_carton'],
};
const pickW = (r, list) => { let n = 0; for (const [, w] of list) n += w; let t = r() * n; for (const [k, w] of list) { if ((t -= w) < 0) return k; } return list[0][0]; };
const pick = (r, a) => a[Math.floor(r() * a.length) % a.length];
// colours, by kind (the shapes carry their own detail; this is the tint each instance is given)
const TINT = {
  s_carton: [0xffffff, 0xf2e6d2, 0xe8d8c0, 0xfff4e4], s_archive: [0xffffff, 0xdfe6ee, 0xeef0e8], s_crate: [0xffffff, 0xf0e2c8], s_tube: [0xffffff, 0xe8dcc4, 0xd8d0c0],
  s_frame: [0xffffff, 0xf4f0e6], s_vase: [0x8fae9c, 0x3a5a8a, 0xc8b89a, 0xa85c3c, 0xe8e4da, 0x5a7a6a], s_jar: [0x3a5a8a, 0xe8e4da, 0x8fae9c, 0x6a3a2a], s_bust: [0xf2eee6, 0xe2ded2, 0xd8cfc0],
  s_horse: [0x8a6a3a, 0x6a5a3a, 0x5a6a5a], s_seated: [0xe8e2d6, 0xc88a5a, 0xd8cfc0], s_hand: [0xf2eee6, 0xe2ded2], s_straw: [0xffffff], s_binders: [0xffffff], s_tin: [0xffffff, 0xe8e8e8],
};

// The middle decks of a unit on a shelf of some other sort than a general store's (src/knockables.js SHELF_STOCK): an
// objects store's casts and pots, a paint shop's tins, a records room's boxes and binders.
const MIDS = {
  objects: [['casts', 3], ['ceramics', 3], ['frames', 1], ['empty', 1]],
  tins: [['tins', 4], ['cartons', 2], ['empty', 1]],
  archive: [['archive', 4], ['binders', 3], ['cartons', 1], ['empty', 1]],
  supplies: [['cartons', 4], ['binders', 2], ['tins', 2], ['empty', 1]],
};

// Lay out what stands on one unit. `put(type, u, d, y, yaw0, col, flip)`: a thing of that kind with its middle at u across
// and d out, standing on height y (a deck's top), turned yaw0 from square (and flip: turned end for end). `sort`: what kind
// of shelf it is (MIDS), or none: a general store's.
export function stockUnit(r, w, bays, put, sortOf) {
  const { D, LEVELS } = SHELF, bw = w / bays, margin = 0.035;
  let empties = 0;
  LEVELS.forEach((y, li) => {
    const deck = li === 0 ? 'bottom' : li === LEVELS.length - 1 ? 'top' : 'mid', hmax = li === LEVELS.length - 1 ? 0.5 : LEVELS[li + 1] - y - SHELF.DECK - 0.03;
    for (let b = 0; b < bays; b++) {
      let sort = pickW(r, deck === 'mid' && MIDS[sortOf] ? MIDS[sortOf] : SORTS[deck]);
      if (deck === 'bottom' && b === bays - 1 && !empties) sort = 'empty';      // every unit keeps one bottom bay clear: a way through, for a toy in the air
      if (sort === 'empty') { if (deck === 'bottom') empties++; continue; }
      const u0 = -w / 2 + b * bw + POSTW + margin, u1 = -w / 2 + (b + 1) * bw - POSTW - margin, kinds = FILL[sort];
      let u = u0 + r() * 0.06, many = 0;
      for (let n = 0; n < 12; n++) {
        if (sort === 'frames' && many >= 4 + Math.floor(r() * 3)) break;      // a few frames to a bay, leaning together: not a row of them end to end
        const type = pick(r, kinds), [sw, sh] = SIZE[type];
        if (sh > hmax) { if (n > 4) break; continue; }
        if (u + sw > u1) break;
        if (r() < (sort === 'casts' || sort === 'ceramics' ? 0.12 : 0.08)) { u += sw * 0.6; continue; }      // a gap where something has been taken out
        const along = type === 's_tube' || type === 's_frame';
        const d = type === 's_frame' ? D * 0.5 + (r() - 0.5) * 0.06 : type === 's_tube' ? 0.1 + r() * 0.3 : D * 0.5 + (r() - 0.5) * 0.08;
        const yaw0 = along ? (r() - 0.5) * 0.05 : (r() - 0.5) * (sort === 'casts' || sort === 'ceramics' ? 0.9 : 0.14);
        put(type, u + sw / 2, d, y, yaw0, pick(r, TINT[type]), r() < 0.5); many++;
        u += sw + (sort === 'frames' ? 0.004 : 0.02 + r() * 0.05);
        if (type === 's_tube' && r() < 0.6) { const d2 = d < D / 2 ? d + 0.13 : d - 0.13; put(type, u - sw / 2 - 0.02, d2, y, (r() - 0.5) * 0.05, pick(r, TINT[type]), r() < 0.5); }      // tubes two deep
      }
    }
  });
}
const POSTW = SHELF.POST / 2;

// The parts that are solid, in the unit's own frame (u across, d out from its back, y up from the floor): the uprights at
// every bay's edge, front and back, and each deck. (u0, u1, y0, y1, d0, d1)
export function unitSolids(w, bays) {
  const { H, D, LEVELS, DECK, POST } = SHELF, out = [], bw = w / bays, e = w / 2;
  for (let k = 0; k <= bays; k++) {
    const u = Math.max(-e + POST / 2, Math.min(e - POST / 2, -e + k * bw));
    for (const d of [POST / 2, D - POST / 2]) out.push([u - POST / 2, u + POST / 2, 0, H, d - POST / 2, d + POST / 2]);
  }
  for (const y of LEVELS) out.push([-e, e, y - DECK, y, 0, D]);
  return out;
}

// How heavy a unit is (a toy car is 1; it scales how hard it must be hit, src/shelves.js) and how high its weight sits.
export function unitMass(w, nItems) { return 2.2 * w + 0.12 * nItems; }

// Rows for dominoes, in room R (src/furnish.js's Room): on each side of the aisle, `runs` runs of `per` units, each unit
// as wide as that side (bays of about a metre), back to back PITCH apart and all facing along the room, so that one going
// over meets the next. Between the runs, floor for whatever else the room keeps. The aisles between the rows of a run are
// kept free of the rest of the room's things (they are where a unit falls). Returns how many were set down.
export function shelfRuns(R, spec, { runs = 4, per = 5 } = {}) {
  const { L, W } = R, A = R.aisle, mid = R.mid, P = SHELF.PITCH, D = SHELF.D;
  let n = 0;
  for (const side of [-1, 1]) {
    const b0 = side < 0 ? 0.06 : mid + A + 0.12, b1 = side < 0 ? mid - A - 0.12 : W - 0.06, w = b1 - b0;
    if (w < 1.0) continue;
    const bays = Math.max(1, Math.round(w / SHELF.BAY)), span = (per - 1) * P + D, room = L - 2.0, gap = Math.max(1.5, (room - runs * span) / Math.max(1, runs - 1));
    const stagger = side > 0 ? Math.min(gap * 0.4, 3) : 0;
    for (let k = 0; k < runs; k++) {
      const a0 = 1.0 + stagger + k * (span + gap);
      for (let i = 0; i < per; i++) {
        const a = a0 + i * P; if (a + D > L - 0.6) break;
        if (R.put([spec[0], w, { ...(spec[2] || {}), bays }], a, (b0 + b1) / 2, 'a+', 0.04)) {
          n++;
          if (i < per - 1) R.taken.push(R.rect(a + D + 0.09, a + P - 0.09, b0, b1));      // the aisle to the next one: nothing else is to stand in it
        }
      }
    }
  }
  return n;
}
