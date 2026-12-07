#!/usr/bin/env node
// The queue of paintings still to be given a life, one helper each.
//   node tools/dev/queue.mjs status
//   node tools/dev/queue.mjs next <n>        picks the next n (highlights first, then spread over the rooms; never two in
//                                            flight in one room), marks them assigned, and prints one JSON line each:
//                                            { id, port, title, prompt }
//   node tools/dev/queue.mjs take <id> ...    the same for works named by hand
//   node tools/dev/queue.mjs release <id>    hand one back (a helper that never finished)
//   node tools/dev/queue.mjs skip <id> <why> leave one without a show, with the reason
// A work is done when src/life/<id>-*.js exists. tools/dev/paintings.json is every hung public-domain painting
// (tools/dev/hung.mjs <port> --queue makes the list from the running game); tools/dev/queue-state.json is what is in flight or skipped.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.join(here, '../..');
// Only a public-domain painting is ever given a life (one still in copyright would be made into a derivative): whatever the list
// says, a work that is not a public-domain painting in the saved copy (which holds nothing else: src/collection.js) is left off.
const pd = new Set(JSON.parse(fs.readFileSync(path.join(root, 'data/collection.json'), 'utf8')).works.filter(w => w.k === 'Painting' && !w.c).map(w => w.id));
const all = JSON.parse(fs.readFileSync(path.join(here, 'paintings.json'), 'utf8')).filter(w => pd.has(w.id));
const statePath = path.join(here, 'queue-state.json');
const state = fs.existsSync(statePath) ? JSON.parse(fs.readFileSync(statePath, 'utf8')) : { assigned: {}, skipped: {}, port: 8920 };
const save = () => fs.writeFileSync(statePath, JSON.stringify(state, null, 1));
const lives = fs.readdirSync(path.join(root, 'src/life')).filter(f => /^\d+-.*\.js$/.test(f));
const fileOf = new Map(lives.map(f => [Number(f.split('-')[0]), f]));
const done = w => fileOf.has(w.id);
for (const id of Object.keys(state.assigned)) if (fileOf.has(Number(id))) delete state.assigned[id];
const todo = all.filter(w => !done(w) && !state.skipped[w.id]);
const [cmd, a1, ...rest] = process.argv.slice(2);
// One work handed to a helper: a port, a note in the state, and the whole of its task message.
function give(w) {
  const port = state.port = state.port >= 8959 ? 8920 : state.port + 1;
  state.assigned[w.id] = { room: w.room, port, at: new Date().toISOString().slice(0, 16) };
  const near = all.filter(o => o.room === w.room && o.id !== w.id && done(o)).map(o => `${o.a}, ${o.t} (src/life/${fileOf.get(o.id)})`);
  const prompt = `Read your brief first and follow it exactly, including its Care rules: \`docs/PAINTING-HELPER-BRIEF.md\` in the repo you are in (a git worktree of "Sorry, the Museum is Closed"). Check your tree is current as the brief's first section says (\`git merge --ff-only main\` if \`tools/dev/queue.mjs\` is missing).

Your work: ${w.a}, ${w.t} (${w.d}), collection id ${w.id}. Medium: ${w.m || 'not given'}. Style or period: ${w.s || 'not given'}. Tonight it hangs in ${w.gallery} (room id \`${w.room}\`${w.floor ? ', floor ' + w.floor : ''}); the canvas is about ${w.w} m wide by ${w.h} m high and its bottom edge is about ${w.bottom} m above the floor. Your port: ${port}.

No starting word is given: **find it in the picture.** Look at the picture for a long time first, read what the museum says about it (its API entry and page), and choose one word that comes out of the work itself (what it is about, what moves or could move in it, its light), a word you could say in the room the work was made for. Say the word and why in your report. The idea must be from the work, not laid on it.

${near.length ? `Already alive in this room, so read their files and make yours a different idea that never collides with theirs: ${near.join('; ')}.` : 'Nothing else in this room is alive yet.'} Other helpers are making other works alive right now, in other rooms; merge main into your branch before your final render (\`git merge main\`) so you see any new neighbour.

The owner's standing instruction: **do not compromise on quality.** ${all.filter(done).length} are done and each was reviewed and sent back until it was right; yours will be too: a second helper will cross-check it against the brief, and then the judge looks at your sheet and film. A quiet show (light, colour, one thing moving) made beautifully is better than a busy one, and for a sacred, grave or private subject it is the only right answer: make it excellent. If, after real thought, the Care rules mean this work should have no show at all, say so with your reasons instead of forcing one; that is an acceptable result.

**Something may get out, where the picture offers it** (the brief's section "What gets out"): if a creature, a thing or a patch of weather in this picture could plausibly be loose in the rooms near it, build it as an escapee too; if nothing fits, or the Care rules say nothing leaves this picture, say so and build none. **Every line on screen is a few words** (the brief's "Words on screen").`;
  return { id: w.id, port, title: `${w.a.split(' ').slice(-1)[0]} ${w.t}`.slice(0, 60), room: w.room, prompt };
}
if (cmd === 'release') { delete state.assigned[a1]; save(); console.log('released', a1); }
else if (cmd === 'skip') { state.skipped[a1] = rest.join(' ') || 'skipped'; delete state.assigned[a1]; save(); console.log('skipped', a1); }
else if (cmd === 'take') {      // named works, chosen by hand (say, one for each room that has nothing alive yet)
  const out = [];
  for (const id of [a1, ...rest].map(Number)) {
    const w = todo.find(o => o.id === id); if (!w) { console.error('not in the queue (alive, skipped or not hung):', id); continue; }
    if (state.assigned[id]) { console.error('already in flight:', id); continue; }
    out.push(give(w));
  }
  save(); for (const o of out) console.log(JSON.stringify(o));
}
else if (cmd === 'next') {
  const busy = new Set(Object.values(state.assigned).map(v => v.room)), out = [];
  const free = todo.filter(w => !state.assigned[w.id]);
  const perRoom = new Map(); for (const w of free) perRoom.set(w.room, (perRoom.get(w.room) || 0) + 1);
  // Works that need the most care come last (sacred subjects, violence and death, the nude), when the brief has the most
  // behind it: many of them will be light-only shows, or none. Then highlights first; then the rooms with most left, so
  // the big galleries fill steadily; a stable order within that.
  const GRAVE = /\b(Christ|Jesus|Virgin\w*|Madonna\w*|Saints?\w*|St\.|Holy|Crucifi\w*|Lamentation\w*|Entombment|Piet[aà]|Martyr\w*|Flagellation|Mocked|Passion|Resurrection|Annunciation|Adoration|Nativity|Baptism|Assumption|Trinity|Apostle\w*|Disciple\w*|Tomb|Sepulch\w*|Deposition\w*|Descent|Calvary|Golgotha|Gethsemane|Agony\w*|Supper|Epiphany|Magi|Pentecost|Ascension|Transfiguration|Coronation|Immaculate|Rosary|Penitent\w*|Hermit\w*|Ecstasy\w*|Stigmat\w*|Relic\w*|Funeral\w*|Burial\w*|Grave|Mourning|Lament\w*|Suicide\w*|Murder\w*|Kill\w*|Slain|Slaying|Victim\w*|Hunt\w*|Putt[io]|Cherub\w*|Tournament|King David|Bethlehem|Joust\w*|Angel\w*|Magdalen\w*|Salome|Judith|Head of|Beheading\w*|Massacre\w*|Death|Dead|Dying|Corpse\w*|Skull\w*|Execution\w*|Battle\w*|Combat|Rape\w*|Abduction\w*|Slave\w*|Nude\w*|Bather\w*|Venus|Susanna|Lucretia|Bathsheba|Diana|Nymph\w*|Triptych\w*|Altarpiece\w*|Vision\w*|Miracle\w*|Temptation\w*|Last Judgment|Ecce Homo|Man of Sorrows|God|Cupid|Chastis\w*|Beat|Punish\w*|Wound\w*|Blood|Prophet\w*|Moses|Abraham|Samson|Job|Lot|Tehamana|Tahiti|Tahitian|metua|atua|Maori|Marquesas|Shoots?|Shooting|Gun|Maragato|Friar|Wrests|Clubs|Binds|Bandit\w*|Robbers?|Duel\w*|War|Soldiers?|Wounded|Prisoners?|Beggars?|Drunk\w*|Madness|Madhouse|Asylum|Hospital|Sick|Entomb\w*|Flagellat\w*|Mourn\w*|Pietà|Holy Family|Evangelist\w*|Bishop\w*|Pope|Monk\w*|Nun\w*|Devil\w*|Satan|Hell|Paradise|Heaven\w*|Eve|Adam|Noah|Jonah|Solomon|Sheba|Esther|Tobias|Jerome|Francis|Sebastian|Christopher|Anthony|Augustine|Peter|Paul|Catherine|Cecilia|George and the Dragon|Dragon|Ambush\w*|Sacrifice\w*|Bullfight\w*|Military|Cavalry|Historians of the Tribe|Major|Shot)\b/i;      // (the last few: Gauguin in Polynesia, a child sitter and another people's sacred things; held for the owner and a community reader)
  const grave = w => (GRAVE.test(w.t || '') ? 1 : 0);
  free.sort((p, q) => (grave(p) - grave(q)) || (q.b - p.b) || (perRoom.get(q.room) - perRoom.get(p.room)) || (p.room < q.room ? -1 : p.room > q.room ? 1 : q.w * q.h - p.w * p.h));
  for (const w of free) {
    if (out.length >= Number(a1 || 1)) break; if (busy.has(w.room)) continue; busy.add(w.room);
    out.push(give(w));
  }
  save(); for (const o of out) console.log(JSON.stringify(o));
} else {
  const fl = Object.keys(state.assigned).length;
  console.log(`${all.length} paintings hung; ${all.filter(done).length} alive; ${todo.length} to do (${todo.filter(w => w.b).length} highlights); ${fl} in flight; ${Object.keys(state.skipped).length} skipped`);
  if (fl) console.log('in flight:', Object.entries(state.assigned).map(([id, v]) => `${id}@${v.room}:${v.port}`).join(' '));
}
