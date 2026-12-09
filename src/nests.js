// The mouse nests, and the way they lead to what is under the museum.
//
// Each of the five mice (src/mice.js) goes home through a little grille low on a wall (plan.js addNests puts it there,
// cuts the plaster, and makes the run behind it something to be in). Follow a mouse home and its grille can be opened:
// pull up to it and E swings it open on its hinge. Behind it, inside the wall (or, on the lower level, in the earth) a
// short run goes to the nest: shredded paper and fluff, all of it glowing faintly green, and among it what the mice
// have carried off from below, things that are not from anywhere near here: a cracked crystal still lit from inside,
// a shard of some alloy, a chip off a circuit, a smear of goo. (They glow on their own: they are the visitors' pets, who
// came in the craft and got away from the Director. The owner, 2026-12-05.)
//
// And in each nest one thing to read, a step on the way to the saucer: three chewed pages of a TOP SECRET file, a
// photograph of something under a tarp, and a key ring with a little saucer on it and the key to the Director's desk.
// In the desk (in the Director's office, the room with the whiteboard that names the picture: src/secret.js) the last
// of it. Each one points loosely at the next. What has been opened and read, and the key, are kept between visits
// ('after-hours.nests'); a new game forgets them (fresh()). The mice themselves stay found.
//
// Drawn cheaply: every nest's run and its contents are one or two merged meshes with the light baked into their
// colours (a green glow from the nest, nothing lit for real), built the first time the toy comes near and shown only
// while it is near. The grilles are always there, and few.

import * as THREE from 'three';
import { once } from './budget.js';      // (a canvas painted once: on a phone it is let go once it is on the graphics card)
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { feature } from './features.js';
import { clue } from './cluelog.js';      // the Field-trip notebook's clue log
import { Geo } from './geo.js';
import { mice } from './mice.js';
import { roomAt } from './plan.js';
import * as TX from './textures.js';
import { hedgeMaterial } from './frost.js';

const KEY = 'after-hours.nests';
const OPEN = -1.9;                    // the grille swung open, back against the wall (radians about its hinge)
const NEAR = 16;                      // how near the toy must be before a nest is drawn
const REACH = 1.2;                    // how near the Director's desk a toy must be to try its drawer
const GREEN = new THREE.Color(0.32, 1, 0.42);

// What is in each nest to read, in the order they lead on. `say` is what is said of it when it is read; where to go next
// is said after it, and is worked out then (_line): the room the next mouse really sits in tonight, by the name the
// banner and the map print, or the room its grille is in if it has been seen home already. (The lines used to name a
// wing, "the south galleries", "the Modern Wing mouse", and the mouse was somewhere a player could not look up; and
// "upstairs, back of house" had two Director's offices to choose from.)
const CLUES = {
  // ({next}: where the next nest on the ring is, the room's own name, filled in at the start: each clue says where to go
  // next in so many words. "Samples sent to the Rice ####" asked the player to know the museum's buildings: the owner,
  // 2026-12-04, "not sure what it means. We need a smarter clue.")
  // (The story, the owner, 2026-12-05: the visitors came with their pets; the Director has the visitors in jars below; the
  // pets got away, and want help. The pages are the Director's.)
  north: { kind: 'file', title: 'PROJECT GREEN CHEESE · p.1', lines: ['Craft held at SUB-LEVEL 9.', 'Passengers: two. Alive.', 'Their pets got out.', 'Traps set in {next}.'], say: 'Page one of a chewed-up file.' },
  south: { kind: 'file', title: 'PROJECT GREEN CHEESE · p.2', lines: ['The pets glow. They beg.', 'They want their people.', 'DO NOT HELP THEM.', 'Last seen in {next}.'], say: 'The mice carry it all off.' },
  rice: { kind: 'painting', title: 'A little painting', lines: ['The night it came in.  — D.', 'P.S. Mice in {next} again!'], say: 'The moon, and a green shooting star. Signed D.' },      // (a chewed oil sketch, not the photograph of a tarp it was: the owner, 2026-12-04)
  modern: { kind: 'file', title: 'PROJECT GREEN CHEESE · p.3', lines: ['Only the Director goes down.', 'Spare desk key: LOST,', 'chewed off its ring in {next}.'], say: 'A lost key.' },
  lower: { kind: 'key', title: 'DIRECTOR · DESK', lines: ['A tiny silver saucer on a key ring,', 'warm to the touch.'], say: 'The key to the Director’s desk.' },
};
// The order the nests lead on in, a ring: each one's clue is about the next. Which nest the chain leads to now: the
// first not yet read after the one read last (so the map's "?" in src/story.js agrees with the words just read, wherever
// a player began); with none read, one whose mouse has been seen home already, or else the first. st: this file's
// saved state.
export const NEST_ORDER = ['north', 'south', 'rice', 'modern', 'lower'];
export function nextNest(st) {
  if (!st) return null;
  const n = NEST_ORDER.length; let i0 = st.last ? NEST_ORDER.indexOf(st.last) + 1 : 0;
  if (!st.last) { const seen = NEST_ORDER.findIndex(w => !st.read[w] && mice.seenHome(w)); if (seen >= 0) i0 = seen; }
  for (let j = 0; j < n; j++) { const w = NEST_ORDER[(i0 + j) % n]; if (!st.read[w]) return w; }
  return null;
}
// How the next nest is spoken of, by whose it is. {room}: where its mouse sits. {level}: the level that is on.
// (None for the north nest: the ring comes round to it only past the lower one, and by then the key is in hand.)
const LEADS = {
  south: 'A mouse in {room} has more of it.',
  rice: 'One of them lives over in the Rice building: try {room}.',
  modern: 'The mouse in {room} has been hoarding too.',
  lower: 'The mouse down on {level}, in {room}, keeps the shiniest things.',
};
const HOME = 'The mouse you saw home in {room} has more: its vent will open now.';      // (its mouse is in already)
const HAVE_KEY = 'You have the key to the Director’s desk already.';                     // (a nest read after the key was taken)
const WRONG_DESK = 'The key does not fit this one.';                                     // (the desk in the other Director's office, key in hand)
const LEVELS = { LL: 'Sub-level 1', 1: 'the first level', 2: 'the second level', 3: 'the third level' };      // as the map's tabs have them
const levelName = r => LEVELS[r.floor] || 'another level';
// A room, as the banner and the map's card name it (main.js roomTitle).
const roomName = r => (r.kind === 'hall' ? 'Griffin Court' : r.kind === 'corridor' ? 'Gallery 11' : String(r.gallery || 'a room').replace(/^Galleries /, 'Gallery '));
const DESK = { kind: 'folder', title: 'PROJECT GREEN CHEESE · ACCESS', lines: ['The way down is behind a painting.', 'My whiteboard says which one,', 'and what to touch.  — D.'], say: 'The whiteboard, here in this office.' };

// ---------------------------------------------------------------- the cards
// What is read, drawn for the card on screen: a chewed typed page, a little painting, the key ring, the Director’s folder.
// (Also the notebook's scrapbook, src/scrapbook.js: c is { kind, title, lines }.)
export function card(c) {
  const W = 520, H = c.kind === 'painting' ? 600 : 560, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const rnd = (() => { let s = 7 + c.title.length * 13; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();
  const type = (y, text, size = 26, colour = '#1e2226', x = 46) => {
    g.font = `${size}px "Courier New", Courier, monospace`; g.fillStyle = colour; g.textBaseline = 'alphabetic';
    // '#' is blacked out
    let cx = x; for (const part of text.split(/(#+)/)) { if (!part) continue; const w = g.measureText(part).width; if (part[0] === '#') { g.fillStyle = '#101214'; g.fillRect(cx, y - size * 0.8, w, size * 0.98); g.fillStyle = colour; } else g.fillText(part, cx, y); cx += w; }
  };
  const bites = (edge) => {      // chewed: little round bites out of an edge
    g.save(); g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 14; i++) { const t = rnd(), r = 8 + rnd() * 22; let x, y; if (edge === 'r') { x = W - 10 + rnd() * 8; y = 40 + t * (H - 80); } else { x = 40 + t * (W - 80); y = H - 10 + rnd() * 8; } g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(W - 20 - rnd() * 60, H - 20 - rnd() * 60, 24 + rnd() * 30, 0, 7); g.fill(); }     // the corner, mostly gone
    g.restore();
  };
  const paw = (x, y, s, a = 0.55) => { g.save(); g.translate(x, y); g.fillStyle = `rgba(110,255,140,${a})`; g.shadowColor = '#6eff8c'; g.shadowBlur = 10; g.beginPath(); g.ellipse(0, 6 * s, 7 * s, 6 * s, 0, 0, 7); g.fill(); for (const [px, py] of [[-9, -6], [-3, -11], [4, -11], [10, -6]]) { g.beginPath(); g.ellipse(px * s, py * s, 3 * s, 4 * s, 0, 0, 7); g.fill(); } g.restore(); };
  if (c.kind === 'file' || c.kind === 'folder') {
    if (c.kind === 'folder') { g.fillStyle = '#c9a55a'; g.fillRect(10, 30, W - 20, H - 40); g.fillStyle = '#b8924a'; g.fillRect(10, 30, 170, 26); g.fillStyle = '#d7b76c'; g.fillRect(10, 56, W - 20, H - 66); }
    const x0 = c.kind === 'folder' ? 44 : 14, y0 = c.kind === 'folder' ? 84 : 14;
    g.fillStyle = '#f1ede0'; g.fillRect(x0, y0, W - x0 * 2 + (c.kind === 'folder' ? 0 : 0), H - y0 - 14);
    g.fillStyle = 'rgba(120,100,60,.08)'; for (let i = 0; i < 40; i++) g.fillRect(x0 + rnd() * (W - 2 * x0), y0 + rnd() * (H - y0), 2 + rnd() * 30, 1);
    // the stamp
    g.save(); g.translate(W * 0.62, y0 + 70); g.rotate(-0.16); g.strokeStyle = 'rgba(190,30,30,.85)'; g.lineWidth = 5; g.strokeRect(-150, -34, 300, 64); g.fillStyle = 'rgba(190,30,30,.85)'; g.font = 'bold 42px "Courier New", monospace'; g.textAlign = 'center'; g.fillText('TOP SECRET', 0, 14); g.restore();
    type(y0 + 160, c.title, 24, '#30343a', x0 + 32);
    g.fillStyle = '#30343a'; g.fillRect(x0 + 32, y0 + 172, W - 2 * x0 - 64, 2);
    let fs = 27; g.font = `${fs}px "Courier New", Courier, monospace`; const room = W - 2 * x0 - (c.kind === 'file' ? 110 : 70);      // as big as will fit (the chewed edge takes some)
    while (fs > 16 && Math.max(...c.lines.map(l => g.measureText(l).width)) > room) { fs--; g.font = `${fs}px "Courier New", Courier, monospace`; }
    c.lines.forEach((l, i) => type(y0 + 226 + i * (fs + 18), l, fs, '#1e2226', x0 + 32));
    type(H - 60, 'DO NOT REMOVE FROM SUB-LEVEL 9', 16, '#7a2020', x0 + 32);
    if (c.kind === 'folder') { g.fillStyle = '#9fa6ad'; g.fillRect(W - 120, y0 - 26, 18, 70); g.fillStyle = 'rgba(110,255,140,.9)'; g.fillRect(W - 116, y0 - 22, 10, 62); }
    else { bites('r'); bites('b'); paw(W * 0.3, H * 0.84, 1.4); paw(W * 0.42, H * 0.78, 1.4, 0.4); }
  } else if (c.kind === 'painting') {
    // A small oil sketch on board, gnawed: the moon over a dark skyline and a green star coming down across the sky,
    // dabbed in short strokes; under it a strip of the board left bare, where D. wrote on it.
    g.fillStyle = '#6a4a2a'; g.fillRect(14, 14, W - 28, H - 28);                                            // the board's edge
    const px = 30, py = 30, pw = W - 60, ph = pw * 0.86;
    const sky = g.createLinearGradient(0, py, 0, py + ph); sky.addColorStop(0, '#0d1430'); sky.addColorStop(0.7, '#1c2a52'); sky.addColorStop(1, '#2a3550'); g.fillStyle = sky; g.fillRect(px, py, pw, ph);
    const dab = (x, y, col, len, a) => { g.strokeStyle = col; g.lineWidth = 3 + rnd() * 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke(); };
    for (let i = 0; i < 520; i++) { const x = px + rnd() * pw, y = py + rnd() * ph * 0.8, t = (y - py) / ph; dab(x, y, `hsla(${222 + rnd() * 18}, ${45 + rnd() * 20}%, ${10 + t * 18 + rnd() * 8}%, .55)`, 6 + rnd() * 10, -0.3 + rnd() * 0.6); }      // the sky, in strokes
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(240,236,210,${0.5 + rnd() * 0.5})`; g.beginPath(); g.arc(px + rnd() * pw, py + rnd() * ph * 0.55, 1 + rnd() * 2.2, 0, 7); g.fill(); }
    // the moon, full, cratered in a few thicker dabs
    const mx = px + pw * 0.72, my = py + ph * 0.26, mr = pw * 0.12;
    const halo = g.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 2.6); halo.addColorStop(0, 'rgba(240,232,190,.35)'); halo.addColorStop(1, 'rgba(240,232,190,0)'); g.fillStyle = halo; g.fillRect(px, py, pw, ph);
    g.fillStyle = '#efe7c4'; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
    for (let i = 0; i < 40; i++) { const a = rnd() * 7, r = rnd() * mr * 0.85; dab(mx + Math.cos(a) * r, my + Math.sin(a) * r, `rgba(${200 + rnd() * 40},${190 + rnd() * 40},${150 + rnd() * 30},.6)`, 3 + rnd() * 5, rnd() * 3); }
    for (const [dx, dy, r] of [[-0.3, -0.2, 0.22], [0.25, 0.3, 0.16], [0.1, -0.4, 0.1]]) { g.fillStyle = 'rgba(150,140,110,.45)'; g.beginPath(); g.arc(mx + dx * mr, my + dy * mr, r * mr, 0, 7); g.fill(); }
    // the green star coming down, its trail fading back up the sky, a glow round its head
    const sx0 = px + pw * 0.14, sy0 = py + ph * 0.12, sx1 = px + pw * 0.46, sy1 = py + ph * 0.62;
    for (let i = 0; i < 60; i++) { const t = i / 59, x = sx0 + (sx1 - sx0) * t, y = sy0 + (sy1 - sy0) * t; g.strokeStyle = `rgba(${90 + t * 80},255,${130 + t * 40},${0.05 + t * 0.5})`; g.lineWidth = 2 + t * 9; g.beginPath(); g.moveTo(x - 6, y - 9); g.lineTo(x + 6, y + 9); g.stroke(); }
    const sg = g.createRadialGradient(sx1, sy1, 2, sx1, sy1, pw * 0.16); sg.addColorStop(0, 'rgba(210,255,215,1)'); sg.addColorStop(0.25, 'rgba(110,255,150,.8)'); sg.addColorStop(1, 'rgba(110,255,150,0)'); g.fillStyle = sg; g.fillRect(px, py, pw, ph);
    // the skyline under it: roofs and a dome, black, the green caught on their edges
    g.fillStyle = '#07090e'; g.beginPath(); g.moveTo(px, py + ph);
    let x = px; while (x < px + pw) { const w2 = 18 + rnd() * 40, h2 = ph * (0.08 + rnd() * 0.16); g.lineTo(x, py + ph - h2); g.lineTo(x + w2, py + ph - h2); x += w2; }
    g.lineTo(px + pw, py + ph); g.closePath(); g.fill();
    g.beginPath(); g.arc(px + pw * 0.32, py + ph * 0.86, pw * 0.09, Math.PI, 0); g.fill();
    g.strokeStyle = 'rgba(120,255,150,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(px + pw * 0.32, py + ph * 0.86, pw * 0.09, Math.PI * 1.15, Math.PI * 1.6); g.stroke();
    // the bare strip of board, and what is written on it
    g.fillStyle = '#e9dfc8'; g.fillRect(px, py + ph + 10, pw, H - (py + ph + 10) - 30);
    g.font = '28px "Marker Felt", "Bradley Hand", "Segoe Print", "Comic Sans MS", cursive'; g.fillStyle = '#2a2a3a';
    c.lines.forEach((l, i) => g.fillText(l, px + 18, py + ph + 52 + i * 34));
    // gnawed: bites out of two edges and the corner, crumbs of paint and board
    bites('b'); bites('r');
    for (let i = 0; i < 40; i++) { g.fillStyle = rnd() < 0.5 ? 'rgba(106,74,42,.9)' : 'rgba(30,40,80,.8)'; g.fillRect(W - 120 + rnd() * 100, H - 120 + rnd() * 100, 2 + rnd() * 4, 2 + rnd() * 4); }
    paw(W * 0.2, H * 0.9, 1.2);
  } else {
    // the key ring, on a scrap of brown card the mice had it on: chewed at its edges, a paw print, the green glow over it
    g.fillStyle = '#14191c'; g.fillRect(0, 0, W, H);
    const cardTop = 26, cardBot = H - 150;
    g.save(); g.translate(W / 2, (cardTop + cardBot) / 2); g.rotate(-0.025);
    const cw = W - 64, ch = cardBot - cardTop;
    const cb = g.createLinearGradient(0, -ch / 2, 0, ch / 2); cb.addColorStop(0, '#7a5a38'); cb.addColorStop(1, '#5e4428'); g.fillStyle = cb;
    g.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40; g.lineTo(-cw / 2 + t * cw, -ch / 2 + (rnd() - 0.5) * 6); } for (let i = 0; i <= 30; i++) { const t = i / 30; g.lineTo(cw / 2 + (rnd() - 0.5) * 6, -ch / 2 + t * ch); }
    for (let i = 0; i <= 40; i++) { const t = i / 40; g.lineTo(cw / 2 - t * cw, ch / 2 - (rnd() < 0.3 ? rnd() * 18 : rnd() * 4)); } for (let i = 0; i <= 30; i++) { const t = i / 30; g.lineTo(-cw / 2 + (rnd() - 0.5) * 6, ch / 2 - t * ch); } g.closePath(); g.fill();
    g.strokeStyle = 'rgba(40,26,12,.35)'; g.lineWidth = 2; for (let y = -ch / 2 + 12; y < ch / 2; y += 11) { g.beginPath(); g.moveTo(-cw / 2 + 4, y); g.lineTo(cw / 2 - 4, y + (rnd() - 0.5) * 2); g.stroke(); }      // the corrugation showing through
    g.restore();
    const glow = g.createRadialGradient(W * 0.5, H * 0.36, 10, W * 0.5, H * 0.36, W * 0.62); glow.addColorStop(0, 'rgba(110,255,150,.30)'); glow.addColorStop(0.5, 'rgba(110,255,150,.08)'); glow.addColorStop(1, 'rgba(0,0,0,.35)'); g.fillStyle = glow; g.fillRect(0, 0, W, H);
    paw(W * 0.86, cardBot - 36, 1.1, 0.35); paw(W * 0.12, cardTop + 40, 0.9, 0.25);
    const shadow = (f) => { g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 14; g.shadowOffsetX = 6; g.shadowOffsetY = 8; f(); g.restore(); };
    // the saucer: a steel disc, a ring of lights round its rim, a glass dome with a highlight
    const sx = W * 0.3, sy = H * 0.3;
    shadow(() => { const body = g.createLinearGradient(0, sy - 30, 0, sy + 30); body.addColorStop(0, '#f2f5f8'); body.addColorStop(0.45, '#aab3bd'); body.addColorStop(0.55, '#7d8792'); body.addColorStop(1, '#c4ccd4'); g.fillStyle = body; g.beginPath(); g.ellipse(sx, sy, 108, 28, 0, 0, 7); g.fill(); });
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath(); g.ellipse(sx, sy - 2, 104, 24, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    g.fillStyle = '#5d6670'; g.beginPath(); g.ellipse(sx, sy + 10, 46, 9, 0, 0, Math.PI); g.fill();
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.08 + i * 0.105), lx = sx + Math.cos(a) * 92, ly = sy + Math.sin(a) * 18; g.save(); g.shadowColor = '#6eff8c'; g.shadowBlur = 10; g.fillStyle = '#b8ffc8'; g.beginPath(); g.arc(lx, ly, 4.5, 0, 7); g.fill(); g.restore(); }
    const dome = g.createRadialGradient(sx - 14, sy - 38, 4, sx, sy - 22, 50); dome.addColorStop(0, '#e8fbff'); dome.addColorStop(0.35, '#8fd6ff'); dome.addColorStop(1, '#2f6f9a'); g.fillStyle = dome; g.beginPath(); g.ellipse(sx, sy - 16, 46, 34, 0, Math.PI, 0); g.fill();
    g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(sx - 18, sy - 34, 12, 5, -0.5, 0, 7); g.fill();
    // its loop, the split ring through it, and the key on the ring
    const rx = W * 0.53, ry = H * 0.21, rr = 34;
    const steel = (x0, y0, x1, y1) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, '#f4f6f8'); q.addColorStop(0.5, '#8e98a2'); q.addColorStop(1, '#dfe4e8'); return q; };
    g.strokeStyle = steel(sx + 90, sy - 20, sx + 120, sy); g.lineWidth = 5; g.beginPath(); g.arc(sx + 108, sy - 8, 10, 0, 7); g.stroke();
    shadow(() => { g.strokeStyle = steel(rx - rr, ry - rr, rx + rr, ry + rr); g.lineWidth = 6; g.beginPath(); g.arc(rx, ry, rr, 0, 7); g.stroke(); });
    g.strokeStyle = 'rgba(60,66,72,.8)'; g.lineWidth = 1.5; g.beginPath(); g.arc(rx, ry, rr - 3, 0.2, 5.9); g.stroke();      // (split: two turns of it)
    // the key: a trefoil bow with a hole, a collar, the shaft, a bit with its wards; brass, lit from the top left
    const kx = W * 0.55, ky = H * 0.35, brass = (x0, y0, x1, y1) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, '#f6d77a'); q.addColorStop(0.45, '#c99a3a'); q.addColorStop(1, '#7a5418'); return q; };
    g.save(); g.translate(kx, ky); g.rotate(-0.18);
    shadow(() => {
      g.fillStyle = brass(-34, -34, 34, 34);
      g.beginPath(); for (const [dx, dy] of [[0, -16], [-15, 8], [15, 8]]) { g.moveTo(dx + 17, dy); g.arc(dx, dy, 17, 0, 7); } g.fill();
      g.fillRect(-7, 18, 14, 150);
      g.fillRect(-12, 24, 24, 9); g.fillRect(-11, 38, 22, 6);
      g.beginPath(); g.moveTo(-7, 120); g.lineTo(-40, 120); g.lineTo(-40, 132); g.lineTo(-30, 132); g.lineTo(-30, 140); g.lineTo(-40, 140); g.lineTo(-40, 158); g.lineTo(-22, 158); g.lineTo(-22, 150); g.lineTo(-7, 150); g.closePath(); g.fill();      // (its bit to the left: the tag hangs to the right)
    });
    g.fillStyle = '#14191c'; g.beginPath(); g.arc(0, -2, 8, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,240,190,.55)'; g.fillRect(-5, 46, 3, 110); g.beginPath(); g.arc(-12, -20, 6, 0, 7); g.fill();
    g.restore();
    g.strokeStyle = steel(rx, ry + rr, kx, ky - 30); g.lineWidth = 5; g.beginPath(); g.moveTo(rx + 8, ry + rr - 2); g.quadraticCurveTo(kx + 6, ky - 44, kx - 2, ky - 22); g.stroke();
    // the tag: a manila luggage label on a loop of string, its words in two lines, each set to fit
    const tx = W * 0.77, ty = H * 0.6, tw = 144, th = 78;
    g.strokeStyle = '#d8cfb4'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(rx + rr - 6, ry + 14); g.quadraticCurveTo(tx - 30, ty - 70, tx - tw / 2 + 18, ty - 6); g.stroke();
    g.save(); g.translate(tx, ty); g.rotate(0.24);
    shadow(() => { g.fillStyle = '#e9dcb4'; g.beginPath(); g.moveTo(-tw / 2 + 22, -th / 2); g.lineTo(tw / 2, -th / 2); g.lineTo(tw / 2, th / 2); g.lineTo(-tw / 2 + 22, th / 2); g.lineTo(-tw / 2, th / 2 - 20); g.lineTo(-tw / 2, -th / 2 + 20); g.closePath(); g.fill(); });
    g.fillStyle = '#d6c592'; g.beginPath(); g.arc(-tw / 2 + 18, 0, 10, 0, 7); g.fill(); g.fillStyle = '#14191c'; g.beginPath(); g.arc(-tw / 2 + 18, 0, 5, 0, 7); g.fill();
    g.fillStyle = 'rgba(120,90,40,.12)'; for (let i = 0; i < 30; i++) g.fillRect(-tw / 2 + 30 + rnd() * (tw - 40), -th / 2 + rnd() * th, 2 + rnd() * 14, 1);
    const words = c.title.split(/\s*·\s*/), room = tw - 48;
    g.fillStyle = '#1d3a2c'; g.textAlign = 'center'; g.textBaseline = 'middle';
    words.forEach((t, i) => { let fz = 24; g.font = `bold ${fz}px "Courier New", monospace`; while (fz > 12 && g.measureText(t).width > room) { fz--; g.font = `bold ${fz}px "Courier New", monospace`; } g.fillText(t, 14, words.length > 1 ? (i - (words.length - 1) / 2) * 26 : 0); });
    g.restore();
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    let fs = 25; g.font = `${fs}px "Courier New", monospace`;      // (as big as will fit: at 25 px the first line ran off the card's edge)
    while (fs > 15 && Math.max(...c.lines.map(l => g.measureText(l).width)) > W - 80) { fs--; g.font = `${fs}px "Courier New", monospace`; }
    g.fillStyle = '#e8efe6'; c.lines.forEach((l, i) => g.fillText(l, 40, H - 92 + i * 34));
  }
  return cv;
}

// ---------------------------------------------------------------- geometry helpers
// Plain non-indexed geometry with a colour on every vertex, ready to merge.
// The run's surfaces, painted once and shared by every nest.
const _nt = {};
function nestTex(kind) {
  if (_nt[kind]) return _nt[kind];
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  let s = 17 + kind.length * 31; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  if (kind === 'boards') {
    for (let i = 0; i < 4; i++) { c.fillStyle = `hsl(${28 + r() * 8}, ${28 + r() * 10}%, ${34 + r() * 10}%)`; c.fillRect(0, i * 64, 256, 64); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, i * 64, 256, 3);
      for (let k = 0; k < 14; k++) { c.strokeStyle = r() < 0.5 ? 'rgba(40,22,10,.25)' : 'rgba(200,160,110,.15)'; c.lineWidth = 1 + r(); c.beginPath(); const yy = i * 64 + 6 + r() * 54; c.moveTo(0, yy); c.bezierCurveTo(80, yy + (r() - 0.5) * 8, 170, yy + (r() - 0.5) * 8, 256, yy + (r() - 0.5) * 6); c.stroke(); }
      const jx = r() * 256; c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(jx, i * 64, 3, 64); c.fillStyle = 'rgba(30,20,10,.8)'; for (const dx of [10, -10]) { c.beginPath(); c.arc(jx + dx, i * 64 + 32, 2.2, 0, 7); c.fill(); } }
    for (let k = 0; k < 900; k++) { c.fillStyle = `rgba(${r() < 0.5 ? '220,210,190' : '20,14,8'},${0.04 + r() * 0.06})`; c.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2); }      // dust
  } else if (kind === 'brick') {
    c.fillStyle = '#8a8070'; c.fillRect(0, 0, 256, 256);
    for (let row = 0; row < 8; row++) for (let col = -1; col < 4; col++) { const x = col * 64 + (row % 2) * 32 + 3, yy = row * 32 + 3; c.fillStyle = `hsl(${8 + r() * 12}, ${40 + r() * 15}%, ${28 + r() * 12}%)`; c.fillRect(x, yy, 58, 26); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(x, yy + 20, 58, 6); }
    for (let k = 0; k < 600; k++) { c.fillStyle = `rgba(${r() < 0.5 ? '230,220,200' : '0,0,0'},${0.05 + r() * 0.08})`; c.fillRect(r() * 256, r() * 256, 1 + r() * 3, 1 + r() * 2); }
  } else if (kind === 'lath') {
    c.fillStyle = '#2a2018'; c.fillRect(0, 0, 256, 256);
    for (let yy = 0; yy < 256; yy += 21) { c.fillStyle = `hsl(${30 + r() * 8}, ${30 + r() * 10}%, ${40 + r() * 12}%)`; c.fillRect(0, yy + 2, 256, 14); c.fillStyle = 'rgba(230,224,206,.55)'; for (let k = 0; k < 5; k++) c.fillRect(r() * 256, yy + 15, 10 + r() * 30, 4 + r() * 4); }      // laths, and plaster keys squeezed between
  } else {
    c.fillStyle = '#e8b0ae'; c.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 2600; k++) { const a = r() * 6.3, l = 4 + r() * 14, x = r() * 256, yy = r() * 256; c.strokeStyle = r() < 0.5 ? 'rgba(255,230,220,.35)' : 'rgba(160,80,80,.25)'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + Math.cos(a) * l, yy + Math.sin(a) * l); c.stroke(); }
    for (let x = 0; x < 256; x += 128) { c.fillStyle = 'rgba(90,60,40,.35)'; c.fillRect(x, 0, 6, 256); }      // the seams between batts
  }
  const t = new THREE.CanvasTexture(once(cv)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return (_nt[kind] = t);
}

function prep(g, hex) {
  g = g.index ? g.toNonIndexed() : g; if (g.attributes.uv) g.deleteAttribute('uv');
  if (hex != null) { const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
  return g;
}
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
function placed(g, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { M4.compose(V.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz)), S.set(sx, sy, sz)); g.applyMatrix4(M4); return g; }

// A desk as the fit-out set it down (a footprint with its back at one edge, facing (fx, fz): the top is the first 0.8 m of
// it, the chair beyond): its middle, the face of its drawer, and its top on the floor, which is what a toy pulls up to.
function deskTop(d) {
  const cx = (d.x0 + d.x1) / 2, cz = (d.z0 + d.z1) / 2, depth = Math.abs(d.fx) > 0.5 ? d.x1 - d.x0 : d.z1 - d.z0, bx = cx - d.fx * depth / 2, bz = cz - d.fz * depth / 2;
  const front = { x: bx + d.fx * 0.8, z: bz + d.fz * 0.8 }, hw = (Math.abs(d.fx) > 0.5 ? d.z1 - d.z0 : d.x1 - d.x0) / 2, wx = Math.abs(d.fz) * hw, wz = Math.abs(d.fx) * hw;
  return { cx, cz, front, top: { x0: Math.min(bx, front.x) - wx, x1: Math.max(bx, front.x) + wx, z0: Math.min(bz, front.z) - wz, z1: Math.max(bz, front.z) + wz } };
}

feature({
  id: 'nests',
  secrets: [['nests', 'The mouse nests'], ['deskkey', 'The Director’s desk']],

  // A nest's clue, with {next} filled in: where the next nest's mouse is to be found (where its run starts, which is
  // where the line said as it is read sends you too, _line; its home once it has been seen going in), else the room
  // the nest itself is in. Worked out when the card is drawn: the mice find their places in the first frame of play.
  _clue(wing, P) {
    const c = CLUES[wing], i = NEST_ORDER.indexOf(wing), w = NEST_ORDER[(i + 1) % NEST_ORDER.length], nx = (P.nests || []).find(q => q.wing === w), m = (mice.list || []).find(q => q.wing && q.wing.id === w);
    const r = m && !mice.seenHome(w) && m.pts && m.pts[0] ? roomAt(P, m.pts[0].x, m.pts[0].z, m.y + 0.1) || (nx && P.byId[nx.room]) : nx && P.byId[nx.room];
    const g = r ? String(r.gallery || r.id).replace(/\s*\(not public\)/i, '').trim() : '', name = !g ? 'another wall' : /^Gallery /.test(g) ? g : 'the ' + g.replace(/^the /i, '');      // ("Gallery 105"; "the Rice Building, west range")
    return { ...c, lines: c.lines.map(l => l.replace('{next}', name)) };
  },
  init(k) {
    this.k = k; this.t = 0; this.list = []; this.cardAt = null;
    this.load();
    const P = k.plan;
    const bare = this.bare = new THREE.MeshStandardMaterial({ color: 0xc3c9cf, emissive: 0x4a525c, emissiveIntensity: 0.6, metalness: 0.5, roughness: 0.4 });
    const steel = new THREE.MeshStandardMaterial({ color: 0x7c848c, roughness: 0.45, metalness: 0.6, emissive: 0x2c3138, emissiveIntensity: 0.7 });
    this.glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
    this.bakedMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide });
    // The run's own surfaces, painted (the baked light is in their vertex colours, the texture over it): old boards
    // underfoot, joists overhead, brick and lath at the back and sides, pink insulation between the joists.
    const tm = map => new THREE.MeshBasicMaterial({ vertexColors: true, map, side: THREE.DoubleSide });
    this.surf = { boards: tm(nestTex('boards')), brick: tm(nestTex('brick')), lath: tm(nestTex('lath')), fluff: tm(nestTex('fluff')) };
    this.rim = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 1.6, 0.55), toneMapped: false });
    const radial = TX.radial(0, 1.2);
    this.poolMat = new THREE.MeshBasicMaterial({ map: radial, color: GREEN.clone().multiplyScalar(0.55), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    this.glintMat = new THREE.SpriteMaterial({ map: radial, color: GREEN, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    for (const n of P.nests || []) {
      const v = { n, clue: this._clue(n.wing, P), ang: 0, want: 0, inner: null, shown: false, rattle: 0 };
      v.L = n.horiz ? [1, 0] : [0, 1]; v.O = n.horiz ? [0, n.sg] : [n.sg, 0];
      // ---- the grille, in its frame: sheet aluminium like the other vents, louvres, two hinges
      const g = v.group = new THREE.Group(); g.name = n.id; k.group.add(g);
      const frame = new Geo(), { VW, VH } = n;
      const box = (geo, l0, l1, h0, h1, d0, d1) => { const [ax, az] = this.W(n, l0, d0), [bx, bz] = this.W(n, l1, d1); geo.box(Math.min(ax, bx), Math.max(ax, bx), n.y + h0, n.y + h1, Math.min(az, bz), Math.max(az, bz)); };
      box(frame, -VW / 2 - 0.05, VW / 2 + 0.05, VH, VH + 0.05, -0.025, 0.02); box(frame, -VW / 2 - 0.05, -VW / 2, 0, VH, -0.025, 0.02); box(frame, VW / 2, VW / 2 + 0.05, 0, VH, -0.025, 0.02);
      g.add(frame.mesh(bare));
      // the leaf, built about its hinge: x across the opening, z out into the room
      const leaf = new Geo(), lw = VW - 0.01, lh = VH - 0.01;
      leaf.box(0, lw, 0, 0.035, -0.012, 0.012); leaf.box(0, lw, lh - 0.035, lh, -0.012, 0.012); leaf.box(0, 0.035, 0, lh, -0.012, 0.012); leaf.box(lw - 0.035, lw, 0, lh, -0.012, 0.012);
      const louvres = new THREE.Group();
      for (let y = 0.075; y < lh - 0.05; y += 0.062) { const s = new THREE.Mesh(new THREE.BoxGeometry(lw - 0.06, 0.01, 0.04), steel); s.position.set(lw / 2, y, 0); s.rotation.x = 0.7; louvres.add(s); }
      const pivot = v.pivot = new THREE.Group(), th = Math.atan2(n.nx, n.nz), lx = [Math.cos(th), -Math.sin(th)], s = Math.sign(lx[0] * v.L[0] + lx[1] * v.L[1]) || 1;
      const [hx, hz] = this.W(n, -s * VW / 2 + s * 0.005, -0.004);
      pivot.position.set(hx, n.y + 0.005, hz); pivot.rotation.y = th; v.th = th;
      pivot.add(leaf.mesh(bare), louvres); g.add(pivot);
      for (const hy of [0.1, VH - 0.1]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.07, 8), bare); h.position.set(0, hy, 0.012); pivot.add(h); }
      // the green coming through the slats from behind, and a little on the floor before it
      const glow = v.glow = new THREE.Mesh(new THREE.PlaneGeometry(VW, VH), new THREE.MeshBasicMaterial({ map: radial, color: GREEN.clone().multiplyScalar(0.9), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      { const [gx, gz] = this.W(n, 0, 0.12); glow.position.set(gx, n.y + VH / 2, gz); glow.rotation.y = th; } g.add(glow);
      const pool = v.pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), this.poolMat.clone());
      { const [px, pz] = this.W(n, 0, -0.35); pool.position.set(px, n.y + 0.006, pz); pool.scale.set(1.4, 1, 1.4); pool.renderOrder = 2; } g.add(pool);
      // once a mouse has been seen going in: a lit rim round the frame
      const rim = new Geo(); box(rim, -VW / 2 - 0.07, VW / 2 + 0.07, VH + 0.05, VH + 0.075, -0.03, -0.02); box(rim, -VW / 2 - 0.075, -VW / 2 - 0.05, 0, VH + 0.07, -0.03, -0.02); box(rim, VW / 2 + 0.05, VW / 2 + 0.075, 0, VH + 0.07, -0.03, -0.02);
      v.rimMesh = rim.mesh(this.rim); v.rimMesh.visible = false; g.add(v.rimMesh);
      if (this.state.open[n.wing]) { v.ang = v.want = OPEN; n.gate.off = true; }
      this._hinge(v);
      this.list.push(v);
    }
    // the card on screen
    const el = this.cardEl = document.createElement('div'); el.id = 'nestCard';
    el.style.cssText = 'position:fixed;left:50%;top:66%;transform:translate(-50%,-50%) rotate(1.5deg);width:min(54vmin,340px);pointer-events:none;opacity:0;transition:opacity .25s;filter:drop-shadow(0 10px 24px rgba(0,0,0,.55))';
    // Under the words on the screen, not over them (it was put last in the page at z-index 30, and what was said as it
    // was read, and THE DIRECTOR'S DESK KEY, came up behind it): before #hud in the page, and lower down, clear of the line.
    { const hud = document.getElementById('hud'); if (hud && hud.parentNode) hud.parentNode.insertBefore(el, hud); else document.body.appendChild(el); }
    this.marks = [];
  },
  // A point of nest n: `lat` along its wall, `dep` out through the wall from the room's face of it. [x, z]
  W(n, lat, dep) { return n.horiz ? [n.u + lat, n.at + n.sg * dep] : [n.at + n.sg * dep, n.u + lat]; },

  load() {
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { s = null; }
    this.state = { open: {}, read: {}, key: false, desk: false, folder: false, ...(s || {}) };
  },
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.state)); } catch { /* a private window: it lasts the visit */ } },
  _hinge(v) { v.pivot.rotation.y = v.th + v.ang; },

  // ---------------------------------------------------------------- inside: the run and the nest, built when first near
  _build(v) {
    v.clue = this._clue(v.n.wing, this.k.plan);      // (the card lying in the nest says where the next mouse is: the mice have their places by now)
    const n = v.n, k = this.k, { a, D, l0, l1, CH, VW, VH } = n, y = n.y, G = new THREE.Group(); G.name = n.id + '-inside';
    const rnd = (() => { let s = 99 + n.wing.length * 7 + Math.round(n.u * 10); return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; })();
    const P = (lat, dep, h) => { const [x, z] = this.W(n, lat, dep); return [x, y + h, z]; };
    const nrm = (lat, dep, h) => { const [ox, oz] = v.O, [lx, lz] = v.L; return [lat * lx + dep * ox, h, lat * lz + dep * oz]; };
    // where the nest is, along the wall and out from it
    const bl = (n.back.x - n.vent.x) * v.L[0] + (n.back.z - n.vent.z) * v.L[1], bd = (n.back.x - n.vent.x) * v.O[0] + (n.back.z - n.vent.z) * v.O[1];
    v.nestLat = bl; v.nestDep = bd;
    // ---- the shell: brick and lath inside the wall, dusty boards underfoot; tiled small so the baked glow falls off smoothly
    const shell = new Geo(); shell.col = [1, 1, 1];
    const S = { boards: new Geo(), brick: new Geo(), lath: new Geo(), fluff: new Geo() }; for (const q of Object.values(S)) q.col = [1, 1, 1];
    const tone = (hex, j = 0.12) => { const c = new THREE.Color(hex), f = 1 - j / 2 + rnd() * j; return [c.r * f, c.g * f, c.b * f]; };
    // A flat panel from corner A along to B and up to D (all [lat, dep, h]), split into tiles of about su by sv; onto the
    // surface `geo` (a painted one: its texture laid at `ts` metres to a repeat), or plain.
    const panel = (A, B, C, Dd, nr, hex, su = 0.2, sv = 0.1, geo = shell, ts = 0.5) => {
      const lu = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), lv = Math.hypot(Dd[0] - A[0], Dd[1] - A[1], Dd[2] - A[2]);
      const nu = Math.max(1, Math.round(lu / su)), nv = Math.max(1, Math.round(lv / sv));
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
        const at = (u, w) => [0, 1, 2].map(q => A[q] + (B[q] - A[q]) * u + (Dd[q] - A[q]) * w);
        const p = [at(i / nu, j / nv), at((i + 1) / nu, j / nv), at((i + 1) / nu, (j + 1) / nv), at(i / nu, (j + 1) / nv)].map(q => P(...q));
        const U = k => k / nu * lu / ts, W2 = k => k / nv * lv / ts;
        geo.col = tone(hex, geo === shell ? 0.12 : 0.06); geo.quad(p[0], p[1], p[2], p[3], nr, [[U(i), W2(j)], [U(i + 1), W2(j)], [U(i + 1), W2(j + 1)], [U(i), W2(j + 1)]]);
      }
    };
    const e = 0.004, d0 = a + e, d1 = a + D - e, L0 = -l0 + e, L1 = l1 - e, top = CH - e;
    panel([L0, d0, e], [L1, d0, e], null, [L0, d1, e], nrm(0, 0, 1), 0xb8a890, 0.2, 0.2, S.boards, 0.6);          // floor: old boards
    panel([L0, d0, top - 0.07], [L1, d0, top - 0.07], null, [L0, d1, top - 0.07], nrm(0, 0, -1), 0xe0b4b0, 0.2, 0.2, S.fluff, 0.45);      // insulation between the joists
    panel([L0, d1, 0], [L1, d1, 0], null, [L0, d1, CH], nrm(0, -1, 0), 0xc8a08c, 0.2, 0.1, S.brick, 0.5);          // the back: brick
    panel([L0, d0, 0], [L0, d1, 0], null, [L0, d0, CH], nrm(1, 0, 0), 0xc0a488, 0.2, 0.1, S.lath, 0.4); panel([L1, d0, 0], [L1, d1, 0], null, [L1, d0, CH], nrm(-1, 0, 0), 0xc0a488, 0.2, 0.1, S.lath, 0.4);      // the ends: lath, the plaster gone
    // the joists over it all, across the run every 40 cm, and a stud up each end
    const woodBox = (la, lb, da, db, h0, h1, hex) => { const [ax, az] = this.W(n, la, da), [bx, bz] = this.W(n, lb, db), q = new THREE.BoxGeometry(Math.abs(bx - ax), h1 - h0, Math.abs(bz - az)); q.translate((ax + bx) / 2, y + (h0 + h1) / 2, (az + bz) / 2); const c = new THREE.Color(hex), cc = new Float32Array(q.attributes.position.count * 3); for (let i = 0; i < cc.length; i += 3) { cc[i] = c.r; cc[i + 1] = c.g; cc[i + 2] = c.b; } q.setAttribute('color', new THREE.BufferAttribute(cc, 3)); woods.push(q.toNonIndexed()); };
    const woods = [];
    for (let la = L0 + 0.12; la < L1 - 0.05; la += 0.4) woodBox(la - 0.025, la + 0.025, d0, d1, top - 0.1, top, 0x9a7a58);
    for (const la of [L0 + 0.03, L1 - 0.03]) woodBox(la - 0.025, la + 0.025, d1 - 0.07, d1 - 0.005, 0, top - 0.1, 0x8a6a4a);
    // the room side, round the way in
    const hh = a ? VH + 0.1 : VH;
    panel([L0, d0, 0], [-VW / 2, d0, 0], null, [L0, d0, CH], nrm(0, 1, 0), 0x5a4a40); panel([VW / 2, d0, 0], [L1, d0, 0], null, [VW / 2, d0, CH], nrm(0, 1, 0), 0x5a4a40);
    panel([-VW / 2, d0, hh], [VW / 2, d0, hh], null, [-VW / 2, d0, CH], nrm(0, 1, 0), 0x5a4a40);
    if (a) {     // the duct through: galvanised, two sides, a floor and a top
      panel([-VW / 2 + e, 0, 0], [-VW / 2 + e, a, 0], null, [-VW / 2 + e, 0, hh], nrm(1, 0, 0), 0x8a9096, 0.25, 0.25); panel([VW / 2 - e, 0, 0], [VW / 2 - e, a, 0], null, [VW / 2 - e, 0, hh], nrm(-1, 0, 0), 0x8a9096, 0.25, 0.25);
      panel([-VW / 2, 0, e], [VW / 2, 0, e], null, [-VW / 2, a, e], nrm(0, 0, 1), 0x7a8086, 0.25, 0.25); panel([-VW / 2, 0, hh], [VW / 2, 0, hh], null, [-VW / 2, a, hh], nrm(0, 0, -1), 0x6a7076, 0.25, 0.25);
    }
    const parts = [prep(shell.build())];
    const glow = [];
    // ---- the nest: a low mound of shredded paper and fluff
    const NX = bl, ND = bd, R = Math.min(0.36, D / 2 - 0.08);
    const at = (lat, dep, h) => P(lat, dep, h);
    { // a lumpy mound of insulation, chewed paper and fluff, a hollow in the top of it where they sleep
      const m = new THREE.SphereGeometry(1, 28, 9, 0, Math.PI * 2, 0, Math.PI / 2), mp = m.attributes.position;
      for (let i = 0; i < mp.count; i++) { const px = mp.getX(i), py = mp.getY(i), pz = mp.getZ(i), an = Math.atan2(pz, px), k = 1 + 0.13 * Math.sin(an * 5 + 1.3) * Math.cos(an * 3) + 0.07 * Math.sin(an * 11 + py * 6), hollow = py > 0.75 ? 0.5 : 1; mp.setXYZ(i, px * k, py * hollow, pz * k); }
      const g2 = prep(m), cs = g2.attributes.position.count, col = new Float32Array(cs * 3), PAL = [0xe2a4a8, 0xd89a9e, 0xd8d0bc, 0xbab2a0, 0xe8c8b0, 0x9a8c78];
      for (let i = 0; i < cs; i += 3) { const c = new THREE.Color(PAL[Math.floor(rnd() * PAL.length)]); for (let q = 0; q < 3; q++) col.set([c.r, c.g, c.b], (i + q) * 3); }
      g2.setAttribute('color', new THREE.BufferAttribute(col, 3)); g2.computeVertexNormals();
      const [x, yy, z] = at(NX, ND, 0); parts.push(placed(g2, x, yy, z, 0, rnd() * 6, 0, R, 0.13, R * 0.9));
      const rim = new THREE.TorusGeometry(0.7, 0.2, 6, 22); rim.rotateX(Math.PI / 2); const [rx, ry, rz] = at(NX, ND, 0.1); parts.push(placed(prep(rim, 0xd8a0a4), rx, ry, rz, 0, 0, 0, R, 0.25, R * 0.85));
      const cup = new THREE.CircleGeometry(0.62, 16); cup.rotateX(-Math.PI / 2); parts.push(placed(prep(cup, 0x5a4a3c), rx, ry + 0.012, rz, 0, 0, 0, R, 1, R * 0.85));
      // a torn-off strip of batt dragged in, and a crumb of cheese they have not got round to
      for (let i = 0; i < 5; i++) { const [bx, by, bz] = at(NX + (rnd() - 0.5) * 0.6, ND - R * 0.9 - 0.08 + (rnd() - 0.5) * 0.12, 0.02); parts.push(placed(prep(new THREE.IcosahedronGeometry(1, 1), i % 2 ? 0xe0a2a6 : 0xeab8b8), bx, by, bz, rnd(), rnd(), rnd(), 0.07, 0.025, 0.05)); }
    }
    const PAPER = [0xe9e5d8, 0xdcd3b4, 0xcaa96c, 0xb9b5a8, 0xf2f0ea, 0xa8323a, 0xd8d0b8];
    for (let i = 0; i < 120; i++) {
      const r = Math.sqrt(rnd()) * R * 1.15, an = rnd() * Math.PI * 2, lat = NX + Math.cos(an) * r, dep = ND + Math.sin(an) * r * 0.85, h = 0.1 * Math.sqrt(Math.max(0, 1 - (r / R) ** 2)) + 0.004 + rnd() * 0.02;
      const [x, yy, z] = at(lat, dep, h), len = 0.05 + rnd() * 0.11;
      parts.push(placed(prep(new THREE.BoxGeometry(len, 0.003, 0.012 + rnd() * 0.01), PAPER[Math.floor(rnd() * PAPER.length)]), x, yy, z, (rnd() - 0.5) * 1.2, rnd() * 6.3, (rnd() - 0.5) * 0.8));
    }
    for (let i = 0; i < 26; i++) {      // fluff
      const r = Math.sqrt(rnd()) * R * 1.05, an = rnd() * 6.3, [x, yy, z] = at(NX + Math.cos(an) * r, ND + Math.sin(an) * r * 0.85, 0.03 + rnd() * 0.07), s = 0.018 + rnd() * 0.03;
      parts.push(placed(prep(new THREE.IcosahedronGeometry(1, 1), rnd() < 0.5 ? 0xc9c6bc : 0xa9b4a2), x, yy, z, rnd(), rnd(), rnd(), s, s * 0.7, s));
    }
    // ---- what they have hoarded: not from round here
    const side = (t, lat, dep) => at(NX + Math.cos(t) * lat, ND + Math.sin(t) * dep, 0);
    { // the crystal, cracked, lit from inside, and its splinters
      const [x, yy, z] = side(0.6, R + 0.08, R * 0.7);
      glow.push(placed(prep(new THREE.OctahedronGeometry(0.05, 0), 0x6dff9a), x, yy + 0.07, z, 0.3, 0.4, 0.25, 0.75, 2.2, 0.75));
      glow.push(placed(prep(new THREE.OctahedronGeometry(0.03, 0), 0xa6ffc4), x + 0.05, yy + 0.04, z - 0.03, -0.5, 1, 0.6, 0.7, 1.9, 0.7));
      glow.push(placed(prep(new THREE.OctahedronGeometry(0.022, 0), 0x50e07a), x - 0.04, yy + 0.03, z + 0.04, 0.9, 0.2, -0.7, 0.7, 2, 0.7));
      for (let i = 0; i < 8; i++) glow.push(placed(prep(new THREE.TetrahedronGeometry(0.008 + rnd() * 0.008), 0x7dffa8), x + (rnd() - 0.5) * 0.2, yy + 0.004, z + (rnd() - 0.5) * 0.2, rnd() * 3, rnd() * 3, 0));
    }
    { // a shard of some alloy, faintly iridescent
      const [x, yy, z] = side(2.3, R + 0.06, R * 0.75);
      parts.push(placed(prep(new THREE.TetrahedronGeometry(0.06), 0xc8c0ee), x, yy + 0.02, z, 0.4, 1.1, 1.2, 1.6, 0.35, 0.7));
      glow.push(placed(prep(new THREE.BoxGeometry(0.09, 0.002, 0.004), 0xd8b0ff), x, yy + 0.034, z, 0, 0.6, 0.2));
    }
    { // a chip off a circuit: green board, lit traces
      const [x, yy, z] = side(3.6, R * 0.6, R * 0.5);
      parts.push(placed(prep(new THREE.BoxGeometry(0.09, 0.005, 0.06), 0x1a3a24), x, yy + 0.1, z, 0.25, 0.7, 0.1));
      for (let i = 0; i < 5; i++) glow.push(placed(prep(new THREE.BoxGeometry(0.07 - i * 0.008, 0.002, 0.003), i % 2 ? 0x7af0ff : 0x9dff8a), x, yy + 0.106 + 0.0, z - 0.02 + i * 0.01, 0.25, 0.7, 0.1));
    }
    { // goo: smears of it
      // (each an irregular puddle, not a disc, lit only by the nest; a few bright beads in it are what glows)
      for (const [t, rr, s] of [[4.6, R + 0.12, 0.07], [5.4, R * 0.95, 0.05], [1.4, R * 0.3, 0.045], [3.1, R + 0.18, 0.04]]) {
        const [x, yy, z] = side(t, rr, rr * 0.8), q = new THREE.SphereGeometry(1, 18, 6, 0, Math.PI * 2, 0, Math.PI / 2), qp = q.attributes.position, ph = rnd() * 6;
        for (let i = 0; i < qp.count; i++) { const a = Math.atan2(qp.getZ(i), qp.getX(i)), k = 1 + 0.28 * Math.sin(a * 3 + ph) + 0.14 * Math.sin(a * 5 + ph * 2); qp.setXYZ(i, qp.getX(i) * k, qp.getY(i), qp.getZ(i) * k); }
        parts.push(placed(prep(q, 0x2f9a50), x, yy + 0.002, z, 0, rnd() * 3, 0, s, s * 0.12, s * 0.8));
        for (let b = 0; b < 3; b++) glow.push(placed(prep(new THREE.SphereGeometry(0.006 + rnd() * 0.005, 8, 5), 0x8dffb0), x + (rnd() - 0.5) * s, yy + 0.006, z + (rnd() - 0.5) * s * 0.7)); }
    }
    // ---- the light, baked in: green from the nest, falling off; a little from the room through the way in
    const [gx, gy, gz] = at(NX, ND, 0.18), [vx, vy, vz] = at(0, -0.1, 0.25);
    // (green from the nest, but only a tint over what things are: wood stays wood, paper stays paper)
    const bake = geo => { const pos = geo.attributes.position, col = geo.attributes.color; for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i), py = pos.getY(i), pz = pos.getZ(i), dn = Math.hypot(px - gx, py - gy, pz - gz), dv = Math.hypot(px - vx, py - vy, pz - vz);
      const gl = Math.exp(-dn / 0.75), lv = 0.35 * Math.exp(-dv / 0.6), f = 0.2 + 0.8 * gl + lv;
      col.setXYZ(i, col.getX(i) * f * (1 - 0.25 * gl) + 0.03 * gl, col.getY(i) * f + 0.14 * gl, col.getZ(i) * f * (1 - 0.2 * gl) + 0.04 * gl);
    } return geo; };
    const solid = bake(mergeGeometries(parts));
    G.add(new THREE.Mesh(solid, this.bakedMat));
    for (const [k2, geo] of Object.entries(S)) if (!geo.empty) G.add(new THREE.Mesh(bake(geo.build()), this.surf[k2]));
    if (woods.length) G.add(new THREE.Mesh(bake(mergeGeometries(woods)), this.surf.boards));
    const gm = mergeGeometries(glow); { const c = gm.attributes.color; for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * 1.7, c.getY(i) * 1.7, c.getZ(i) * 1.7); }
    G.add(new THREE.Mesh(gm, this.glowMat));
    // a soft pool of green on the floor round the nest, breathing
    const pool = v.inPool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), this.poolMat.clone());
    { const [x, yy, z] = at(NX, ND, 0.008); pool.position.set(x, yy, z); pool.scale.set(1.5, 1, 1.5); pool.renderOrder = 2; } G.add(pool);
    // ---- the thing to read, between the nest and the way in, with a glint on it
    const iLat = NX - Math.sign(NX || 1) * Math.min(Math.abs(NX) * 0.6, R + 0.32), iDep = a + D / 2, [ix, iy, iz] = at(iLat, iDep, 0);
    v.item = { x: ix, y: iy, z: iz, mesh: this._item(v.clue, ix, iy, iz, rnd) };
    { // the cheese: a wedge of something yellow with holes in it, beside the page and well clear of its words
      const sh = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.075, -0.024), new THREE.Vector2(0.075, 0.024)]);
      const wg = new THREE.ExtrudeGeometry(sh, { depth: 0.035, bevelEnabled: false }); wg.rotateX(-Math.PI / 2);
      const bits = [prep(wg, 0xf2c24a)];
      for (const [hx, hz, hr] of [[0.04, 0.008, 0.008], [0.058, -0.01, 0.006], [0.025, -0.004, 0.005]]) bits.push(prep(new THREE.SphereGeometry(hr, 8, 5).translate(hx, 0.036, -hz), 0xa8801c));
      const [cx, cy, cz] = at(iLat + Math.sign(NX || 1) * 0.2, iDep - D * 0.28, 0);
      G.add(new THREE.Mesh(bake(placed(mergeGeometries(bits), cx, cy + 0.001, cz, 0, rnd() * 6.3, 0)), this.bakedMat));
    }
    const glint = v.glint = new THREE.Sprite(this.glintMat.clone()); glint.position.set(ix, iy + 0.06, iz); glint.scale.setScalar(0.22); v.item.mesh.add(glint);
    G.add(v.item.mesh); v.item.mesh.visible = !this.state.read[n.wing];
    // where the camera stands inside: the end of the run away from the nest, up under the joists
    const cl = NX > 0 ? -l0 + 0.14 : l1 - 0.14, [cx, cy, cz] = at(cl, a + D * 0.68, CH - 0.12);
    v.cam = { x: cx, y: cy, z: cz };
    G.visible = false; k.group.add(G); v.inner = G;
  },
  // The thing to read, lying on the floor: pages, a photograph, or the key ring.
  _item(c, x, y, z, rnd) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    if (c.kind === 'key') {
      const metal = new THREE.MeshStandardMaterial({ color: 0xd0d6de, metalness: 0.8, roughness: 0.3, emissive: 0x3a4a44, emissiveIntensity: 0.8 });
      const brass = new THREE.MeshStandardMaterial({ color: 0xd2a043, metalness: 0.8, roughness: 0.35, emissive: 0x4a3410, emissiveIntensity: 0.9 });
      const saucer = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 6), metal); saucer.scale.set(1, 0.28, 1); saucer.position.set(-0.03, 0.01, 0); g.add(saucer);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.7, 0.7), toneMapped: false })); dome.position.set(-0.03, 0.016, 0); g.add(dome);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0025, 6, 16), metal); ring.rotation.x = Math.PI / 2; ring.position.set(0.01, 0.003, 0); g.add(ring);
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.012, 0.004, 6, 14), brass); bow.rotation.x = Math.PI / 2; bow.position.set(0.035, 0.004, 0); g.add(bow);
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.004, 0.008), brass); shaft.position.set(0.07, 0.004, 0); g.add(shaft);
      const bit = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.004, 0.012), brass); bit.position.set(0.088, 0.004, 0.008); g.add(bit);
      g.rotation.y = rnd() * 6.3; g.scale.setScalar(1.6);
      return g;
    }
    const tex = new THREE.CanvasTexture(once(card(c))); tex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, color: new THREE.Color(0.75, 0.82, 0.75), side: THREE.DoubleSide });
    const w = 0.16, h = c.kind === 'painting' ? w * 600 / 520 : w * 560 / 520;
    const page = (dx, dz, ry, lift) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.rotation.set(-Math.PI / 2 + lift, 0, ry, 'YXZ'); m.rotation.order = 'XYZ'; m.position.set(dx, 0.006 + lift * 0.02, dz); g.add(m); return m; };
    page(0, 0, rnd() * 6.3, 0.05); if (c.kind === 'file') page(0.03, 0.025, rnd() * 6.3, 0.02);
    return g;
  },

  // ---------------------------------------------------------------- the Director's desk
  _desk() {
    if (this.desk !== undefined) return this.desk;
    this.desk = null;
    const k = this.k, P = k.plan, B = k.G.boards, b = B && B.list ? B.list.find(q => q.id === 'clue') : null;
    const rid = b ? (typeof b.room === 'string' ? b.room : b.room && b.room.id) : null;
    const r = (rid && P.byId[rid]) || P.rooms.find(q => /^Director's office$/i.test(q.gallery || ''));
    const d = r && r.desk; if (!d) return null;
    // The desk was set down with its back at one edge of this footprint, facing (fx, fz): the top is the first 0.8 m of it,
    // the chair beyond. A drawer across the middle, under the top, on the chair's side.
    const { cx, cz, front, top } = deskTop(d), y = r.y;
    const G = new THREE.Group(); G.position.set(front.x, y, front.z); G.rotation.y = Math.atan2(d.fx, d.fz);      // local z: out from the front of the drawer
    const wood = new THREE.MeshStandardMaterial({ color: 0x4a2c1a, roughness: 0.6, emissive: 0x24140a, emissiveIntensity: 0.6 });
    const brass = new THREE.MeshStandardMaterial({ color: 0xd2a043, metalness: 0.8, roughness: 0.35, emissive: 0x4a3410, emissiveIntensity: 0.7 });
    const drawer = new THREE.Group(); G.add(drawer);
    const geo = new Geo(); geo.box(-0.3, 0.3, 0.6, 0.62, -0.42, 0); geo.box(-0.3, -0.285, 0.6, 0.69, -0.42, 0); geo.box(0.285, 0.3, 0.6, 0.69, -0.42, 0); geo.box(-0.3, 0.3, 0.6, 0.69, -0.43, -0.415);
    geo.box(-0.31, 0.31, 0.595, 0.7, -0.012, 0.012);      // its front
    drawer.add(geo.mesh(wood));
    const pull = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.012, 0.012), brass); pull.position.set(0, 0.66, 0.02); drawer.add(pull);
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.008, 10), new THREE.MeshBasicMaterial({ color: 0x0a0806 })); hole.position.set(0, 0.632, 0.0125); drawer.add(hole);
    const plate = new THREE.Mesh(new THREE.CircleGeometry(0.014, 12), brass); plate.position.set(0, 0.632, 0.0122); drawer.add(plate); hole.position.z = 0.0128;
    // The keyhole catches the light: a little brass glint, seen from the door, while the drawer is locked (warmer and quicker once
    // the key is in hand). Its own glow, as the mice's things have: no lamp is added for it.
    const glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: TX.radial(0, 1.2), color: new THREE.Color(1.0, 0.72, 0.3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    glint.position.set(0, 0.632, 0.03); glint.scale.setScalar(0.07); drawer.add(glint);
    // And on the top, at the back edge (the side a toy comes in by: the drawer faces the chair), a brass-edged name block, read from either side.
    { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const c = cv.getContext('2d');
      c.fillStyle = '#2a1a10'; c.fillRect(0, 0, 256, 64); c.strokeStyle = '#d2a043'; c.lineWidth = 5; c.strokeRect(4, 4, 248, 56); c.fillStyle = '#e8c27a'; c.font = 'bold 30px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('THE DIRECTOR', 128, 34);
      const t = new THREE.CanvasTexture(once(cv)); t.colorSpace = THREE.SRGBColorSpace;
      const mat = new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.35, roughness: 0.5 }), name = new THREE.Group();
      for (const s of [-1, 1]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.075), mat); q.position.set(0, 0.04, s * 0.012); q.rotation.set(-s * 0.3, s < 0 ? Math.PI : 0, 0); name.add(q); }
      name.position.set(0, 0.775, -0.74); G.add(name); }
    // the folder in it, a green clip on it
    const tex = new THREE.CanvasTexture(once(card(DESK))); tex.colorSpace = THREE.SRGBColorSpace;
    const folder = new THREE.Mesh(new THREE.PlaneGeometry(0.34 * 520 / 560, 0.34), new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(0.85, 0.85, 0.8) }));
    folder.rotation.x = -Math.PI / 2; folder.position.set(0, 0.625, -0.22); drawer.add(folder);
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.006, 0.07), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.7, 0.7), toneMapped: false })); clip.position.set(0.14, 0.63, -0.36); drawer.add(clip);
    this.k.group.add(G);
    this.desk = { room: r, G, drawer, glint, out: 0, want: 0, at: { x: front.x + d.fx * 0.25, y, z: front.z + d.fz * 0.25 }, fx: d.fx, fz: d.fz, c: { x: cx, y, z: cz }, top };
    if (this.state.desk) { this.desk.out = this.desk.want = 1; drawer.position.z = 0.32; }
    return this.desk;
  },

  // ---------------------------------------------------------------- the card
  _show(c, at) {
    this.cardEl.innerHTML = '';
    if (c) { clue('nest:' + c.title, c.kind === 'file' ? 'page' : 'letter', c.title, c.lines.join('\n'), at, { card: c.kind }); const cv = card(c); cv.style.cssText = 'width:100%;height:auto;display:block'; this.cardEl.appendChild(cv); }
    this.cardEl.style.opacity = c ? '1' : '0'; this.showing = c || null; this.cardAt = c ? { x: at.x, z: at.z, t: this.t } : null;
  },

  // ---------------------------------------------------------------- doing things
  // In a run, whatever grows outside and reaches into it (a shrub or a hedge against the outside wall, its leaves through the
  // run's lining) is put away until the toy is out again: nothing out of doors can be seen from in here anyway. (Leaves
  // in the Rice building's run: the owner, 2026-12-04.)
  _hideCrossing(v, on, k) {
    if (on) {
      if (!v.crossing) {
        const n = v.n, box = new THREE.Box3(), B = new THREE.Box3(), y = n.y;
        for (const r of [n.cham, n.duct]) if (r) B.union(new THREE.Box3(new THREE.Vector3(r.x0 - 0.3, y - 0.2, r.z0 - 0.3), new THREE.Vector3(r.x1 + 0.3, y + n.CH + 0.4, r.z1 + 0.3)));
        const scene = k.museum.group.parent || k.museum.group; v.crossing = [];
        scene.traverse(o => {
          if (!o.isMesh || !o.visible || v.inner && v.inner === o.parent) return;
          const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || !(m.alphaTest > 0 || m === hedgeMaterial())) return;
          if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); if (o.isInstancedMesh && o.computeBoundingBox) o.computeBoundingBox();
          box.copy(o.isInstancedMesh && o.boundingBox ? o.boundingBox : o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
          if (box.intersectsBox(B)) { const t = o.parent && o.parent.isLOD ? o.parent : o; if (!v.crossing.includes(t)) v.crossing.push(t); }      // (a tree's levels are switched every frame by its LOD: the tree itself is put away)
        });
      }
      for (const o of v.crossing) o.visible = false;
    } else if (v.crossing) for (const o of v.crossing) o.visible = true;
    v.hid = on;
  },
  _inside(v, p) {
    const n = v.n, q = n.cham, d = n.duct;
    const inR = (r, m = 0) => r && p.x > r.x0 - m && p.x < r.x1 + m && p.z > r.z0 - m && p.z < r.z1 + m;
    if (Math.abs(p.y - n.y) > 0.9) return false;
    if (inR(q) || inR(d)) return true;
    // in the mouth, past the plane of the wall
    const dep = (p.x - n.vent.x) * v.O[0] + (p.z - n.vent.z) * v.O[1];
    return inR(n.mouth) && dep > 0.02;
  },
  _open(v) {
    const k = this.k;
    v.want = OPEN; this.state.open[v.n.wing] = true; this.save();
    k.synth.note(520, 0.08, { type: 'square', vol: 0.025 }); k.synth.noise(0.25, { vol: 0.04, lp: 2500, at: 0.04 }); k.synth.note(330, 0.3, { type: 'triangle', vol: 0.03, at: 0.12 });
  },
  _read(v) {
    if (!this.state.read[v.n.wing]) v.clue = this._clue(v.n.wing, this.k.plan);      // (where the next mouse is, as it is now)
    const k = this.k, n = v.n, c = v.clue;
    if (this.showing === c) { this._show(null); return; }
    this._show(c, k.pos);
    if (this.state.read[n.wing]) { this._way(); return; }
    this.state.read[n.wing] = true; this.state.last = n.wing; if (c.kind === 'key') this.state.key = true; this.save();
    if (v.item) v.item.mesh.visible = false;
    k.synth.chime([1175, 1568, 2349], { vol: 0.045, gap: 0.1, dur: 1 });
    const got = this.list.filter(q => this.state.read[q.n.wing]).length;
    if (c.kind === 'key') k.callout('THE DIRECTOR’S DESK KEY');
    if (got >= this.list.length) k.find('nests');
    // (no NEST n / m, no line under the card (what it is, and where the next one is: _line, unsaid), and no "Every nest found."
    // under the secret's card: the card is read, and the map lights the way. The owner, 2026-12-09: "Why are we tracking 1 of 5 rings")
    this._marks();
    this._way();
  },
  // The map lights the way to where the clue just read sends you ("Traps set in Gallery 105": the way to Gallery 105, the
  // owner, 2026-12-08): the same place _line names, the next mouse where it sits (or its grille, once it has been seen
  // home), or with the key in hand the Director's desk.
  _way() {
    const st = this.state, P = this.k.plan, nav = this.k.G.nav; if (!nav || !nav.goTo || st.desk) return;
    let at = null, r = null;
    if (st.key) { const D = this._desk(); if (D) { r = D.room; at = { x: D.at.x + D.fx * 0.9, y: D.at.y, z: D.at.z + D.fz * 0.9 }; } }
    else {
      const w = nextNest(st); if (!w) return;
      const m = (mice.list || []).find(q => q.wing && q.wing.id === w), n = (P.nests || []).find(q => q.wing === w);
      if (m && !mice.seenHome(w) && m.pts && m.pts[0]) { at = { x: m.pts[0].x, y: m.y, z: m.pts[0].z }; r = roomAt(P, at.x, at.z, m.y + 0.1); }
      else if (n && n.vent) { r = P.byId[n.room]; at = { x: n.vent.x + (n.nx || 0) * 1.1, y: n.y, z: n.vent.z + (n.nz || 0) * 1.1 }; }      // (its grille, out in front of it: where the card sends you once its mouse is home, or if it has none tonight)
    }
    if (at) try { nav.goTo({ ...at, label: r ? (st.key ? 'the Director’s desk' : roomName(r)) : 'the next mouse' }); } catch { /* the map is somebody else's */ }
  },
  // What is said as a nest is read: what the thing is, and where the chain goes from here (nextNest above: the same answer
  // the map's "?" gives).
  _line(v) {
    const c = v.clue, st = this.state, P = this.k.plan;
    if (c.kind === 'key') return `${c.say} ${this._office()}`;
    if (st.desk) return c.say;                                        // (the desk has been opened: nothing left to send you to)
    if (st.key) return `${c.say} ${HAVE_KEY} ${this._office()}`;
    const w = nextNest(st), m = w && (mice.list || []).find(q => q.wing && q.wing.id === w);
    if (!m) return c.say;
    const elsewhere = r => (r && Math.abs(r.y - v.n.y) > 1 ? `, on ${levelName(r)},` : '');
    if (mice.seenHome(w)) { const r = P.byId[m.room]; return r ? `${c.say} ${HOME.replace('{room}', roomName(r) + elsewhere(r))}` : c.say; }
    const r = roomAt(P, m.pts[0].x, m.pts[0].z, m.y + 0.1);
    return r && LEADS[w] ? `${c.say} ${LEADS[w].replace('{room}', roomName(r)).replace('{level}', levelName(r))}` : c.say;
  },
  // Where the Director's office is, in words: its level; which end of its corridor its door is at, if it is the last door
  // along it; and the nearest gallery that has a door into that corridor. Worked out from the plan, once.
  _office() {
    if (this._off !== undefined) return this._off;
    const D = this._desk(), P = this.k.plan; this._end = '';
    if (!D) return (this._off = 'It is for the Director’s office.');
    const r = D.room, lvl = levelName(r), d0 = P.doorsOf(r.id).find(d => !d.hidden && !d.out && P.byId[d.a === r.id ? d.b : d.a]), c = d0 && P.byId[d0.a === r.id ? d0.b : d0.a];
    if (!c) return (this._off = `The Director’s office is on ${lvl}.`);
    const longZ = c.z1 - c.z0 > c.x1 - c.x0, at = d => (longZ ? (d.z0 + d.z1) / 2 : (d.x0 + d.x1) / 2), all = P.doorsOf(c.id).filter(d => !d.hidden && !d.out), mine = at(d0);
    this._end = mine <= Math.min(...all.map(at)) + 0.01 ? (longZ ? 'north' : 'west') : mine >= Math.max(...all.map(at)) - 0.01 ? (longZ ? 'south' : 'east') : '';
    let g = null, gd = Infinity; for (const d of all) { const o = P.byId[d.a === c.id ? d.b : d.a]; if (o && o.kind === 'gallery' && Math.abs(at(d) - mine) < gd) { gd = Math.abs(at(d) - mine); g = o; } }
    const behind = g ? `, behind ${roomName(g)}` : ''; this._corridor = c.id;
    return (this._off = this._end ? `The Director’s office is on ${lvl}: the last door at the ${this._end} end of the ${roomName(c)}${behind}.` : `The Director’s office is on ${lvl}, off the ${roomName(c)}${behind}.`);
  },
  // The desk in the other Director's office (the plan has two rooms of that name; the whiteboard with the clue, and so the
  // desk with the folder, is in one): it has no drawer to open, and with the key in hand it says which desk has.
  _desk2() {
    if (this.desk2 !== undefined) return this.desk2;
    this.desk2 = null;
    const D = this._desk(), P = this.k.plan; if (!D) return null;
    const r = P.rooms.find(q => q !== D.room && !q.secret && q.desk && /^Director's office/i.test(q.gallery || '')); if (!r) return null;
    this._office();
    const same = P.doorsOf(r.id).some(d => (d.a === r.id ? d.b : d.a) === this._corridor);
    return (this.desk2 = { room: r, y: r.y, top: deskTop(r.desk).top, where: this._end && same ? `The Director’s own desk is in the last office at the ${this._end} end of this corridor.` : `The Director’s own desk is in the other office: ${this._office()}` });
  },
  _openDesk() {
    const k = this.k, D = this.desk;
    if (!this.state.key) { D.rattle = 0.4; k.synth.noise(0.12, { vol: 0.04, lp: 1800 }); k.say('Locked. A little brass keyhole.', 4); return; }
    D.want = 1; this.state.desk = true; this.save();
    k.synth.note(1400, 0.05, { type: 'square', vol: 0.02 }); k.synth.noise(0.3, { vol: 0.03, lp: 900, at: 0.08 });
    if (k.find('deskkey')) k.callout('THE DIRECTOR’S DESK');
    // (no "The key turns. There is a folder inside.": the drawer is seen opening. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
  },
  _marks() {
    const G = this.k.G;
    for (const v of this.list) if (this.state.read[v.n.wing] && !this.marks.some(m => m.wing === v.n.wing)) this.marks.push({ x: v.n.vent.x, y: v.n.y, z: v.n.vent.z, colour: '#5dff7a', ring: true, wing: v.n.wing });
    const have = G.mapMarks || [], want = this.marks.filter(m => !have.includes(m));
    if (want.length) G.mapMarks = [...have, ...want];
  },

  near(veh, k) {
    if (k.G.racing) return null;
    const p = k.pos;
    for (const v of this.list) {
      const n = v.n;
      if (Math.abs(p.y - n.y) > 0.8 || Math.abs(p.x - n.vent.x) > 4 || Math.abs(p.z - n.vent.z) > 4) continue;
      // in the nest, by the thing to read
      // (Anywhere in the run, not only within 0.75 m of the page: short of that the button went to a picture hanging on the
      // gallery side of the wall instead, and what the mouse had could not be read.)
      if (v.item && this._inside(v, p)) {
        return { verb: v.clue.kind === 'key' && !this.state.read[n.wing] ? 'TAKE' : 'READ', act: () => this._read(v) };
      }
      // at the grille, in front of it
      if (v.want === OPEN) continue;
      const ahead = (p.x - n.vent.x) * n.nx + (p.z - n.vent.z) * n.nz, along = (p.x - n.vent.x) * v.L[0] + (p.z - n.vent.z) * v.L[1];
      if (ahead > -0.05 && ahead < 1.2 && Math.abs(along) < 0.9) {
        if (mice.seenHome(n.wing)) return { verb: 'OPEN', act: () => this._open(v) };
        return { verb: 'OPEN', act: () => { v.rattle = 0.45; k.synth.noise(0.1, { vol: 0.035, lp: 2600 }); k.say('Stuck fast.', 4); } };
      }
    }
    const D = this._desk();
    // Pulled up to the desk from any side: within a metre of its top, in front of it, beside it, behind it or under it.
    // (It was within 1.25 m of a spot behind the drawer, and from the door a toy meets the front: no prompt there at all.)
    if (D && Math.abs(p.y - D.at.y) < 0.8 && Math.hypot(Math.max(D.top.x0 - p.x, 0, p.x - D.top.x1), Math.max(D.top.z0 - p.z, 0, p.z - D.top.z1)) < REACH) {
      if (!this.state.desk) return { verb: 'OPEN', lock: !this.state.key, card: ['The Director’s desk', this.state.key ? 'You have its key.' : 'Locked. It needs the Director’s key.', this.state.key ? 'open it' : 'try it'], hint: this.state.key ? 'The Director’s desk. You have its key.' : null, act: () => this._openDesk() };
      return { verb: 'READ', card: ['The Director’s desk', 'A folder in the drawer.', 'read it'], act: () => { if (this.showing === DESK) { this._show(null); return; } this._show(DESK, k.pos); if (!this.state.folder) { this.state.folder = true; this.save(); } } };      // (no DESK.say, "The whiteboard, here in this office.": the folder's page says it. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    }
    const E = this._desk2();
    if (E && Math.abs(p.y - E.y) < 0.8 && Math.hypot(Math.max(E.top.x0 - p.x, 0, p.x - E.top.x1), Math.max(E.top.z0 - p.z, 0, p.z - E.top.z1)) < REACH)
      return { verb: 'OPEN', act: () => { k.synth.noise(0.12, { vol: 0.04, lp: 1800 }); k.say(this.state.key && !this.state.desk ? `${WRONG_DESK} ${E.where}` : 'Locked. A little brass keyhole.', 0, 6, true); } };
    return null;
  },

  active(k) { return !k.G.racing; },
  update(dt, k) {
    this.t += dt;
    const p = k.pos, pulse = 0.5 + 0.5 * Math.sin(this.t * 2.2);
    for (const v of this.list) {
      const n = v.n, far = Math.abs(p.y - n.y) > 3 ? 1e4 : Math.hypot(p.x - n.vent.x, p.z - n.vent.z);
      v.group.visible = far < 45;
      if (!v.group.visible) { if (v.inner && v.shown) v.inner.visible = v.shown = false; continue; }
      // the grille: swinging, or rattled
      if (v.ang !== v.want) { const s = Math.sign(v.want - v.ang); v.ang += s * dt * 3.2; if (Math.sign(v.want - v.ang) !== s) v.ang = v.want; this._hinge(v); }
      if (v.rattle > 0) { v.rattle -= dt; v.pivot.rotation.y = v.th + v.ang - Math.abs(Math.sin(v.rattle * 40)) * 0.04; if (v.rattle <= 0) this._hinge(v); }
      n.gate.off = v.ang < OPEN * 0.6;
      const seen = mice.seenHome(n.wing);
      v.rimMesh.visible = seen && v.want !== OPEN;
      v.glow.material.opacity = (seen ? 0.7 : 0.35) + 0.25 * pulse;
      v.pool.material.opacity = (seen ? 0.85 : 0.35) * (0.75 + 0.25 * pulse);
      // the inside, only while near
      const show = far < NEAR;                // (shut, it still shows green through the slats)
      if (show && !v.inner) this._build(v);
      if (v.inner && show !== v.shown) v.inner.visible = v.shown = show;
      if (!v.inner || !show) continue;
      v.inPool.material.opacity = 0.75 + 0.25 * pulse;
      if (v.glint) { v.glint.material.opacity = 0.4 + 0.45 * pulse; }
      const inside = this._inside(v, p);
      if (inside !== !!v.hid) this._hideCrossing(v, inside, k);
      if (inside) {
        k.museum.playerIndoors = true; k.G.nestIn = k.G.t;      // (main.js: in here no picture beyond the wall is 'faced')
        if (k.G.view !== 'fpv') { const c = this._cc || (this._cc = { at: null, look: { x: 0, y: 0, z: 0 } }); c.at = v.cam; c.look.x = p.x; c.look.y = p.y + 0.08; c.look.z = p.z; k.camClose = c; }
        // (no line on coming into a nest: it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
      }
    }
    // the desk drawer
    const D = this.desk;
    if (D) {
      D.glint.visible = !this.state.desk && D.out < 0.05;
      if (D.glint.visible) { const calm = !!(k.G.set && k.G.set.reduce), q = calm ? 0.5 : 0.5 + 0.5 * Math.sin(this.t * (this.state.key ? 5 : 2.4)); D.glint.material.opacity = (this.state.key ? 0.75 : 0.5) * (0.55 + 0.45 * q); D.glint.scale.setScalar((this.state.key ? 0.085 : 0.07) * (0.9 + 0.1 * q)); }
      if (D.out !== D.want) { D.out = Math.min(1, D.out + dt * 2.2); D.drawer.position.z = 0.32 * D.out * D.out * (3 - 2 * D.out); }
      if (D.rattle > 0) { D.rattle -= dt; D.drawer.position.z = D.rattle > 0 ? Math.abs(Math.sin(D.rattle * 50)) * 0.006 : 0; }
    }
    // the card goes when you drive off
    if (this.cardAt && (Math.hypot(p.x - this.cardAt.x, p.z - this.cardAt.z) > 1.2 || this.t - this.cardAt.t > 14)) this._show(null);
    if ((this.markT = (this.markT || 0) + dt) > 1) { this.markT = 0; this._marks(); }
  },

  spots() {
    const out = (this.list || []).map(v => ({ kind: 'secret', id: 'nests', name: 'Mouse nest: ' + v.n.name + (this.state.read[v.n.wing] ? ' (found)' : ''), x: v.n.back.x, y: v.n.y, z: v.n.back.z }));
    const D = this.k && this.k.G.boards ? this._desk() : null;
    if (D) out.push({ kind: 'secret', id: 'deskkey', name: 'The Director’s desk (needs the key)', x: D.at.x, y: D.at.y, z: D.at.z });
    return out;
  },
  reset() { if (this.cardEl) this._show(null); },
  // A new game: every grille shut, every nest unread, the key back where the mice keep it, the desk locked.
  fresh() {
    this.state = { open: {}, read: {}, key: false, desk: false, folder: false }; this.save();
    for (const v of this.list || []) { v.ang = v.want = 0; v.n.gate.off = false; this._hinge(v); if (v.item) v.item.mesh.visible = true; }
    if (this.desk) { this.desk.out = this.desk.want = 0; this.desk.drawer.position.z = 0; }
    const G = this.k.G; if (G.mapMarks) G.mapMarks = G.mapMarks.filter(m => !this.marks.includes(m)); this.marks = [];
    if (this.cardEl) this._show(null);
  },
});
