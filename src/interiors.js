// What a gallery looks like inside: its walls, its floor, its ceiling and its mouldings, by what hangs in it.
//
// The owner, 2026-12-08, with eighteen photographs of the Art Institute's galleries: "Improve the interior of the room with
// photos where possible. Notice floors, ceilings, wall colors, frames, place card placement." What the photographs show:
//   * the Impressionists (240s): deep navy in the Monet room, grey-blue round the Seurat, slate blue for the Caillebotte
//     (201), grey elsewhere; basket-weave parquet; white cornices, laylights;
//   * the Old Masters (202-224): deep, rich colours (oxblood, bottle green, plum, dark teal); parquet;
//   * decorative arts and the medieval rooms (230s): sage green, herringbone;
//   * the Arts and Crafts room (246): grey-blue, parquet, a lit ceiling of track lights;
//   * Africa and the Americas (227, 263): warm white with terracotta, light herringbone, wooden portals;
//   * Greek and Roman (150s): an aubergine wall, light oak boards, windows;
//   * Asia (101-143): warm limestone, light boards;
//   * American art (160s, 260s-270s): grey-blue and greige, herringbone;
//   * the Modern Wing (180s-190s, 280s-290s, 390s): white, pale oak boards.
// Every ceiling is white or cream, whatever the walls (not the room's own paint as it was), and the mouldings are pale.
//
// look(room) is { wall, trim, ceil, floor } or null (a room nothing here is said of keeps what src/plan.js gives it): wall
// and trim and ceil as colours of paint (a wall's is darkened by WALL_K, since the galleries' lights bring it up again);
// floor: 'basket', 'herring', 'oak' (pale boards), 'boards' (the old dark boards) or 'stone'.

import * as THREE from 'three';
import { canvas, tex, rng } from './textures.js';

const WALL_K = 0.62;      // (paint as photographed, under the lights; as a material's colour, to come out so under the game's)
const C = h => h;
const IMPRESS = [0x26324a, 0x6f7b88, 0x4c5a6b, 0x7d8288, 0x5d6a78];      // navy, grey-blue, slate, warm grey, blue-grey
const OLD = [0x5a2a2a, 0x2e4538, 0x4a3445, 0x2f4a4f, 0x6a3b2c, 0x3b3f5c];      // oxblood, bottle green, plum, teal, rust, indigo
const SAGE = [0x8a957a, 0x7d8a72, 0x939b84];
const STONE = [0xb5a88f, 0xa99c84];
const WHITE = [0xe6e4df, 0xdedbd4];
const WARM = [0xd9d2c6];
const AMER = [0x7a8794, 0x8c877c, 0x6d7a72];
const ANTIQ = [0x3e2b42, 0xb7ab95];
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const pick = (pal, id) => pal[hash(id) % pal.length];

export function look(r) {
  if (!r || r.kind === 'hall' || r.kind === 'corridor' || r.floor === 'LL' || r.floor === 'X') return null;
  // Member Services: warm limestone over its walnut panelling, a cream ceiling, the stone floor it always had (the owner,
  // 2026-12-09: "it looks generic, blocky, unfinished"; src/memberfit.js)
  if (r.id === 'F1-member') return { wall: new THREE.Color(0xdcc49a).multiplyScalar(WALL_K).getHex(), trim: 0xe9e2d0, ceil: 0xf0ebe0, floor: 'stone', glow: 0.2 };      // (glow: its lamps are on, the members' desk being staffed: src/museum.js)
  const m = /^G(\d+)/.exec(r.id || ''); if (!m) return null;
  const n = +m[1], id = r.id;
  let wall, floor, trim = 0xe2dccd, ceil = 0xeeebe2;
  if (n === 200) { wall = 0xf4ecdb; floor = 'stone'; trim = 0xe9e3d4; ceil = 0xf0ece2; }                   // the Grand Staircase: pale limestone (src/grandstair.js)
  else if (n === 243) { wall = 0x26324a; floor = 'basket'; trim = 0xf0ede4; }                         // the Monet room: navy, a white cornice
  else if (n === 240) { wall = 0x6f7b88; floor = 'basket'; }                                         // the Seurat
  else if (n === 201) { wall = 0x4c5a6b; floor = 'herring'; }                                        // the Caillebotte
  else if (n === 246) { wall = 0x7a8794; floor = 'basket'; }                                         // Arts and Crafts
  else if (n >= 240 && n <= 248 || n === 225 || n === 226) { wall = pick(IMPRESS, id); floor = 'basket'; }
  else if (n >= 202 && n <= 224) { wall = pick(OLD, id); floor = 'basket'; trim = 0xd8cdb4; }
  else if (n >= 230 && n <= 239) { wall = pick(SAGE, id); floor = 'herring'; }
  else if (n === 227 || n === 263) { wall = WARM[0]; floor = 'herring'; trim = 0xb56a4a; }            // terracotta
  else if (n >= 150 && n <= 154) { wall = n === 151 ? ANTIQ[0] : pick(ANTIQ, id); floor = 'oak'; }
  else if (n >= 101 && n <= 143) { wall = pick(STONE, id); floor = 'oak'; trim = 0xcfc4ad; }
  else if (n >= 160 && n <= 161 || n >= 260 && n <= 279) { wall = pick(AMER, id); floor = 'herring'; }
  else if (n >= 180 && n <= 199 || n >= 280 && n <= 299 || n >= 390 && n <= 399) { wall = pick(WHITE, id); floor = 'oak'; trim = 0xeeeeea; ceil = 0xf4f4f2; }
  else return null;
  const w = new THREE.Color(wall).multiplyScalar(WALL_K);
  return { wall: w.getHex(), trim, ceil, floor };
}

// ------------------------------------------------------------------------------------------------------ the floors --

const FLOORS = new Map();
// One texture of each kind of floor (one tile of it: `metres` across), shared.
export function floorTex(kind) {
  if (FLOORS.has(kind)) return FLOORS.get(kind);
  const t = kind === 'basket' ? basket() : kind === 'herring' ? herring() : oak();
  FLOORS.set(kind, t); return t;
}
// How many metres one tile of each covers, and whether its boards run at 45 degrees to the room (herringbone: the zigzag
// runs along the room, the boards across it on the slant).
export const FLOOR_TILE = { basket: 1.8, herring: 1.36, oak: 2.4 };

// A board of wood: its colour and grain, at (x, y) w x h px, the grain running along `alongX`.
function board(g, r, x, y, w, h, alongX, base) {
  const [hh, ss, ll] = base;
  g.fillStyle = `hsl(${hh + (r() - 0.5) * 6}, ${ss + (r() - 0.5) * 12}%, ${ll + (r() - 0.5) * 9}%)`;
  g.fillRect(x + 1, y + 1, w - 2, h - 2);
  g.globalAlpha = 0.09;
  const n = 10 + Math.floor(r() * 8);
  for (let k = 0; k < n; k++) {
    g.fillStyle = r() > 0.5 ? '#000' : '#f2d4a8';
    if (alongX) g.fillRect(x + 2, y + 2 + r() * (h - 4), w - 4, 0.8 + r() * 1.4);
    else g.fillRect(x + 2 + r() * (w - 4), y + 2, 0.8 + r() * 1.4, h - 4);
  }
  g.globalAlpha = 1;
}

// Basket weave: squares of three slats, turned a quarter each square (the Impressionist galleries).
function basket() {
  const S = 1024, [c, g] = canvas(S, S), r = rng(31), N = 4, B = S / N, base = [27, 46, 33];
  g.fillStyle = '#2a1a0e'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const along = (i + j) % 2 === 0;
    for (let k = 0; k < 3; k++) {
      if (along) board(g, r, i * B, j * B + k * B / 3, B, B / 3, true, base);
      else board(g, r, i * B + k * B / 3, j * B, B / 3, B, false, base);
    }
  }
  return tex(c, { repeat: true });
}

// Herringbone: boards four times as long as they are wide, laid in a staircase (in the texture's own square: the floor's
// coordinates turn it 45 degrees). A tile is 2k boards' widths each way, and every board is drawn whole.
function herring() {
  const S = 1024, [c, g] = canvas(S, S), r = rng(57), k = 4, W = S / (2 * k), base = [29, 40, 40];
  g.fillStyle = '#2b1b10'; g.fillRect(0, 0, S, S);
  // (a board drawn across the tile's edge is drawn again on the other side, so it wraps)
  const wrap = (x, y, w, h, along) => { const s0 = r() * 1e9 >>> 0; for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { const rr = rng(s0); if (x + dx < S && x + dx + w > 0 && y + dy < S && y + dy + h > 0) board(g, rr, x + dx, y + dy, w, h, along, base); } };
  // The horizontal ones: in row m, from x = m + 2kb, k long. The upright ones: in column j - 1, from y = j - 2kb, k long.
  for (let m = 0; m < 2 * k; m++) for (let b = -1; b <= 1; b++) wrap((m + 2 * k * b) * W, m * W, k * W, W, true);
  for (let j = 1; j <= 2 * k; j++) for (let b = -1; b <= 1; b++) wrap((j - 1) * W, (j - 2 * k * b) * W, W, k * W, false);
  return tex(c, { repeat: true });
}

// Pale oak boards, long and wide, the joints staggered (the Modern Wing; the ancient and Asian galleries).
function oak() {
  const S = 1024, [c, g] = canvas(S, S), r = rng(83), rows = 12, ph = S / rows, base = [34, 38, 62];
  g.fillStyle = '#8a6e4c'; g.fillRect(0, 0, S, S);
  for (let j = 0; j < rows; j++) {
    let x = -r() * 500;
    while (x < S) { const len = 420 + r() * 380; board(g, r, x, j * ph, len, ph, true, base); if (x + len > S) board(g, rng(j * 7 + 1), x - S, j * ph, len, ph, true, base); x += len; }
  }
  return tex(c, { repeat: true });
}
