// What has been learned at the hands-on exhibits (src/exhibits.js): a line for each one played to its end, kept between
// visits and shown in the Field-trip notebook above the works seen (main.js, openNotebook). A new game empties it with
// the rest of the notebook. Nothing is counted on the screen: it is a list to read, not a score.
const KEY = 'after-hours.learned';
let list = null;
const read = () => {
  if (list) return list;
  try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); list = Array.isArray(a) ? a.filter(e => e && typeof e.id === 'string' && typeof e.title === 'string' && typeof e.text === 'string') : []; } catch { list = []; }      // (only what learn() writes: a record of another shape is left out)
  return list;
};
/** The entries, oldest first: { id, title, where, text }. */
export const lessons = () => read().slice();
export const learned = id => read().some(e => e.id === id);
/** Keep an entry. True the first time. */
export function learn(id, title, where, text) {
  const L = read(); if (L.some(e => e.id === id)) return false;
  L.push({ id, title, where, text });
  try { localStorage.setItem(KEY, JSON.stringify(L)); } catch { /* a private window: it lasts the visit */ }
  return true;
}
export function forget() { list = []; try { localStorage.removeItem(KEY); } catch { /* fine */ } }
