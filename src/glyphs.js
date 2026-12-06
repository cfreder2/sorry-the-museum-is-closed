// The visitors' numerals, 1 to 20: how the craft counts the pictures it has room for (src/finale.js ROOM).
//
// Drawn by the game, never a font. Every numeral is a ring, and in it fives and ones, counted in fives as the call is
// five notes:
//   * a spoke for each five, from the ring in towards the middle: the first at the top, then right, bottom, left (clockwise);
//   * a dot for each one over the fives, on the diagonals between the spokes: the first top right, then on round clockwise.
// So 1 is a ring with one dot, 4 four dots, 5 one spoke, 7 one spoke and two dots, 19 three spokes and four dots, and 20 the
// ring quartered: four spokes, no dots, the row full. Past twenty (the craft takes twenty; you may wake more) a dot in the
// middle stands for twenty more: 21 is that and one dot, 40 that and four spokes. 0 is an empty slot: the ring alone.
// Every part is at least two units wide on a 24-unit square, apart from the next by at least one, so at 12 pixels on a
// phone a numeral is still its spokes and dots.
//
// One module for every place a numeral is drawn: the HUD's row and the pause screen (SVG strings, coloured by CSS
// currentColor), the map and the radar (drawGlyph, sprite, on a 2D canvas), the woken works' walls (atlas: one texture,
// every numeral in it, src/twenty.js) and the power-up's projected row (rowCanvas, src/greenlamp.js).

// The slots in a row: the living works the craft wants awake before it will go (the owner, 2026-12-06: "let's go with the 10
// instead of the 20", so an 8-year-old can finish). The craft still carries twenty pictures (src/finale.js ROOM): the rest
// of its easels are filled from the works you looked at most. The numerals themselves still run to twenty (NUMS).
export const ROOM = 10;
const NUMS = 20;                             // the numerals without the middle dot: 1 to 20
// The count as words: "7 / 10", and past the ten "10 / 10 +1" (the owner, 2026-12-05: not "11 / 10"). [shown, rest]
export const countParts = n => n > ROOM ? [ROOM, `/ ${ROOM} +${n - ROOM}`] : [n, `/ ${ROOM}`];
export const countText = n => countParts(n).join(' ');
export const GLYPH_GREEN = '#7dffa0';        // the visitors' green, as the HUD and the map draw it
const R = 10.1, RW = 2.0;                    // the ring's radius and its line (units of a 24-unit square, centred)
const S0 = 4.6, SW = 2.3;                    // a spoke: from this far out to the ring; its width
const DD = 6.0, DR = 1.95;                   // a dot: how far out on its diagonal; its radius
const CR = 2.2;                              // the middle dot (twenty more)

// What a numeral is made of: { spokes: 0..4, dots: 0..4, twenty: bool }.
export function parts(n) {
  n = Math.max(0, Math.floor(+n || 0));
  if (n === 0) return { spokes: 0, dots: 0, twenty: false, empty: true };
  const over = n > NUMS, m = over ? ((n - 1) % NUMS) + 1 : n;      // (21..40 as 1..20 with the middle dot)
  return { spokes: Math.floor(m / 5), dots: m % 5, twenty: over, empty: false };
}
// Its strokes in the 24-unit square, centred on 0,0, y down: spokes as [x0, y0, x1, y1], dots as [x, y, r].
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];                 // top, right, bottom, left
const DIAG = [[1, -1], [1, 1], [-1, 1], [-1, -1]].map(([x, y]) => [x * Math.SQRT1_2, y * Math.SQRT1_2]);      // top right, then clockwise
export function shape(n) {
  const p = parts(n);
  return {
    ...p,
    spokeLines: DIRS.slice(0, p.spokes).map(([x, y]) => [x * S0, y * S0, x * R, y * R]),
    dotAt: [...DIAG.slice(0, p.dots).map(([x, y]) => [x * DD, y * DD, DR]), ...(p.twenty ? [[0, 0, CR]] : [])],
  };
}

// ---------------------------------------------------------------- SVG (the HUD, the pause screen, the file)
const f = x => +x.toFixed(2);
// One numeral as an <svg>, in currentColor. n 0: an empty slot. cls: classes for the svg.
export function glyphSVG(n, cls = '') {
  const g = shape(n);
  let s = `<svg class="gl${g.empty ? ' e' : ''}${cls ? ' ' + cls : ''}" viewBox="-12 -12 24 24" aria-hidden="true"><circle r="${R}" fill="none" stroke="currentColor" stroke-width="${RW}"/>`;
  if (g.spokeLines.length) s += `<path d="${g.spokeLines.map(([a, b, c, d]) => `M${f(a)} ${f(b)}L${f(c)} ${f(d)}`).join('')}" stroke="currentColor" stroke-width="${SW}" stroke-linecap="butt"/>`;
  for (const [x, y, r] of g.dotAt) s += `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="currentColor"/>`;
  return s + '</svg>';
}
// The row: `count` numerals filled in order, the rest empty slots (never more than ROOM shown: the row stays full).
export function rowSVG(count, cls = '') {
  let s = ''; for (let i = 0; i < ROOM; i++) s += glyphSVG(i < count ? i + 1 : 0, cls); return s;
}

// ---------------------------------------------------------------- 2D canvas (the map, the radar, the textures)
// drawGlyph(c, n, x, y, size, { colour, rim, rimW, ring }): centred at x, y, `size` pixels across. rim: a dark edge round
// every stroke first (rimW units wide), so it reads on a light floor or wall as on a dark one. ring: the ring's own colour,
// if not the numeral's (an empty slot's dimmer ring).
export function drawGlyph(c, n, x, y, size, o = {}) {
  const g = shape(n), k = size / 24, col = o.colour || GLYPH_GREEN;
  c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = 'butt';
  const pass = (colour, extra) => {
    c.strokeStyle = o.ring && !extra ? o.ring : colour; c.fillStyle = colour;
    c.lineWidth = RW + extra; c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = colour; c.lineWidth = SW + extra; c.beginPath(); for (const [a, b, cc, d] of g.spokeLines) { c.moveTo(a, b); c.lineTo(cc, d); } c.stroke();
    for (const [dx, dy, r] of g.dotAt) { c.beginPath(); c.arc(dx, dy, r + extra / 2, 0, Math.PI * 2); c.fill(); }
  };
  if (o.rim) pass(o.rim, o.rimW ?? 2.2);
  pass(col, 0);
  c.restore();
}
// A numeral drawn once at a size and kept (the radar draws the same few every frame): a canvas `px` pixels across, with
// its rim. drawImage it centred.
const SPRITES = new Map();
export function sprite(n, px, o = {}) {
  px = Math.max(6, Math.round(px)); const key = `${n}|${px}|${o.colour || ''}|${o.rim || ''}`;
  let cv = SPRITES.get(key); if (cv) return cv;
  if (SPRITES.size > 400) SPRITES.clear();
  const pad = Math.ceil(px * 0.12); cv = document.createElement('canvas'); cv.width = cv.height = px + 2 * pad;
  drawGlyph(cv.getContext('2d'), n, cv.width / 2, cv.height / 2, px, { rim: 'rgba(2,10,5,.92)', ...o });
  SPRITES.set(key, cv); return cv;
}

// Every numeral from 1 to 40 on one canvas, a cell each (8 across, 5 down; cell i holds numeral i + 1), each on a dark
// disc of its own: red is the numeral, alpha the disc (src/twenty.js colours it on the wall: a dark tag with the green
// on it reads on a lit cream wall as on a dark one).
export const ATLAS = { cols: 8, rows: 5, n: 40 };
export function atlas(cell = 96) {
  const cv = document.createElement('canvas'); cv.width = ATLAS.cols * cell; cv.height = ATLAS.rows * cell;
  const c = cv.getContext('2d');
  for (let i = 0; i < ATLAS.n; i++) {
    const x = (i % ATLAS.cols + 0.5) * cell, y = (Math.floor(i / ATLAS.cols) + 0.5) * cell;
    c.fillStyle = 'rgb(0,0,0)'; c.beginPath(); c.arc(x, y, cell * 0.47, 0, Math.PI * 2); c.fill();
    drawGlyph(c, i + 1, x, y, cell * 0.74, { colour: '#ffffff' });
  }
  return cv;
}

// The row the saucer projects (src/greenlamp.js): ROOM slots on one canvas, `filled` of them lit; a slot `cell` pixels
// across with a little air between. White on clear (the shader colours it); an empty slot's ring at half strength.
export function rowCanvas(filled, cell = 64) {
  const gap = Math.round(cell * 0.18), cv = document.createElement('canvas');
  cv.width = ROOM * cell + (ROOM - 1) * gap + 8; cv.height = cell + 8;
  const c = cv.getContext('2d');
  for (let i = 0; i < ROOM; i++) drawGlyph(c, i < filled ? i + 1 : 0, 4 + i * (cell + gap) + cell / 2, 4 + cell / 2, cell * 0.92, { colour: '#ffffff', ring: i < filled ? '#ffffff' : 'rgba(255,255,255,.5)' });
  return { canvas: cv, cell, gap };
}
