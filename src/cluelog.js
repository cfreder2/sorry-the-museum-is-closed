// The clue log: every clue the player has read, word for word, where it was found, in the order found. Kept between
// visits and shown in the Field-trip notebook's Clues page (main.js, openNotebook). A new game empties it with the rest of
// the notebook. (The owner, 2026-12-06: "a permanent log of every clue you find, including all sticky notes ... separate
// from the paintings ... so you can piece together the story.")
//
// Adding a clue source (helpers, read this): at the moment the player actually reads it (its card is up, its file is
// printed), call
//     clue(id, kind, title, text, where, look)
//   id     unique and stable across visits ('note:note12', 'pc:director:mail:0'); a second call with the same id does nothing
//   kind   one of KINDS below (what it is, as the notebook names it)
//   title  a short heading, as written on the thing ('PROJECT GREEN CHEESE · p.1'); '' if it has none
//   text   the whole of what it says, lines joined with '\n'
//   where  optional: a room id, a room, a place's name, or { x, y, z }; left out, the room the toy is in now
//   look   optional: what the notebook's scrapbook needs to draw it as it looked, beyond the words (src/scrapbook.js says
//          what each kind takes: a whiteboard's marked lines and shape, a staff note's paper). Small, plain data: never a
//          picture. Left out, the scrapbook draws it from kind and text.
// Nothing is said on the screen here: the thing being read is already up.
import { roomAt } from './plan.js';

const KEY = 'after-hours.clues';
export const KINDS = {
  note: 'Night guard’s note', staff: 'Staff note', board: 'Whiteboard', file: 'Security computer', mail: 'Office mail', desk: 'Office note',
  page: 'Chewed file', story: 'Green Cheese file', plate: 'TOP SECRET', letter: 'Note', log: 'Logbook', book: 'Guest book', notice: 'Notice board', fax: 'Fax', dfile: 'Director’s file',
};
let list = null, plan = () => null, here = () => null;
const read = () => {
  if (list) return list;
  try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); list = Array.isArray(a) ? a.filter(e => e && typeof e.id === 'string' && typeof e.text === 'string') : []; } catch { list = []; }
  return list;
};
const roomName = r => (r.kind === 'hall' ? 'Griffin Court' : r.kind === 'corridor' ? 'Gallery 11' : String(r.gallery || r.id).replace(/^Galleries /, 'Gallery ').replace(/\s*\(not public\)/i, '').trim());
function placeName(where) {
  const P = plan();
  if (where == null) where = here();
  if (where == null) return 'Outdoors';
  if (typeof where === 'string') return P && P.byId[where] ? roomName(P.byId[where]) : where;
  if (where.gallery !== undefined || where.kind) return roomName(where);
  if (P && isFinite(where.x)) { const r = roomAt(P, where.x, where.z, (where.y || 0) + 0.1); return r ? roomName(r) : 'Outdoors'; }
  return '';
}

/** Where the log learns the plan and the toy's room (main.js, once). */
export function bindClues(getPlan, getRoom) { plan = getPlan; here = getRoom; }
/** Record a clue as read. True the first time. */
export function clue(id, kind, title, text, where, look) {
  const L = read(); if (!id) return false;
  const was = L.find(e => e.id === id), keep = () => { try { localStorage.setItem(KEY, JSON.stringify(L)); } catch { /* a private window: it lasts the visit */ } };
  if (was) { if (look && typeof look === 'object' && !was.look) { was.look = look; keep(); } return false; }      // (read again: one kept before it had a look gets it now)
  let at = ''; try { at = placeName(where); } catch { /* a place we cannot name */ }
  const e = { id, kind: KINDS[kind] ? kind : 'letter', title: String(title || ''), text: String(text || '').trim(), where: at, t: Date.now() };
  if (look && typeof look === 'object') e.look = look;
  L.push(e); keep();
  return true;
}
export const clues = () => read().slice();
export const hasClue = id => read().some(e => e.id === id);
export function forgetClues() { list = []; try { localStorage.removeItem(KEY); } catch { /* fine */ } }
