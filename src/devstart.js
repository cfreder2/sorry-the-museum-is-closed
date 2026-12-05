// Jumps for tuning the ending: ?at=<where>&n=<pictures>[&toy=car|drone]. The owner, 2026-12-05: "a way to boot the game at
// various points with a specific number of paintings ... start with all 20 and be placed at the end of the game."
//
// A jump begins a NEW game (what is saved in this browser is replaced), with the doors unlocked, the entrance hall's saucer
// scene passed, the green lamp given and n pictures awake (the Turner, the saucer's own, is always the first of them;
// n defaults to 20, and past 20 the extra are woken too). Then the toy is put where `at` says:
//
//   museum    the avenue in front of the museum (no cold open)
//   sl9       Sub-level 9, the Debriefing room, facing the blast door (the card not yet taken)
//   tunnel    the blast door open, at the tunnel's first checkpoint: the run to the ship from its start
//   check     the run's checkpoint at the security gate
//   lab       the laboratory, the blaster not yet taken
//   crates    past the loader (down), the blaster on the toy
//   power     the generator hall, the breakers still to throw
//   way       the service way, the power on
//   console   the control room, the run done, at the tone console (the craft's game)
//   freeing   the call played, the art loaded, the toy on the hangar floor in the beam: up it goes, and the mice free the
//             visitors (src/freeing.js), then the launch
//   space     the voyage, in space, carrying the n woken (the flight out past the Earth first; &intro=0 skips it)
//   landed    the voyage, landed on the Moon
//   opened    the voyage, the Moon museum open
//
// The pause screen's "new game" undoes it all. Nothing here is reached from inside the game.

const RUN = ['tunnel', 'check', 'lab', 'crates', 'power', 'way'];
export const JUMPS = ['museum', 'sl9', ...RUN, 'console', 'freeing', 'space', 'landed', 'opened'];

const takes = a => a && a.work && !a.work.c && a.work.img && !a.obj && !a.mini && a.w > 0.2 && a.h > 0.2;      // (as src/twenty.js)

/** Wake pictures until the twenty's count is n (the Turner counts; it is always awake). Returns the count. */
function wakeTo(G, pl, n) {
  if (!pl || !pl.lives) return 0;
  let have = G.twenty ? G.twenty.count : 0;
  for (const L of pl.lives) {
    if (have >= n) break;
    if (L.awake || !takes(L.art)) continue;
    if (pl.awaken(L.art, 'jump')) have++;
  }
  if (G.twenty && G.twenty.poke) G.twenty.poke();
  return have;
}

/**
 * The jump. h: what main.js lends it: { features, newGame, start, setUnlocked, startVoyage, clearVoyage, cargoFor, say }.
 * Call once the building is up and the title is showing.
 */
export async function jump(G, at, n, h) {
  if (!JUMPS.includes(at)) { console.warn(`?at=${at}: not a place. One of: ${JUMPS.join(', ')}`); at = 'museum'; }
  n = Math.max(1, Math.min(200, Number.isFinite(n) ? n | 0 : 20));
  const F = h.features, find = id => F.find(f => f.id === id);
  // A new game, begun on the avenue with the doors open.
  h.clearVoyage(); h.newGame(); h.setUnlocked(); h.start(true);
  if (G.entry && G.entry.pass) G.entry.pass();
  if (G.greenlamp && !G.greenlamp.given) G.greenlamp.give();
  const woke = wakeTo(G, find('paintlife'), n);
  // Past the museum, Sub-level 9 has been found: the hidden wall open, the store arrived in (the map shows it from then on).
  if (at !== 'museum' && G.secret && !G.secret.found) { G.secret._setFound(true); G.secret.arrived = true; G.secret._save(); if (G.secrets) G.secrets.find('vault'); }
  const v = G.vehicle, fin = G.finale, run = G.baserun, plan = G.plan.finale;
  const put = (x, z, yaw, y) => { v.place(x, z, yaw, G.toy === 'drone' ? y + 0.6 : y); G.camYaw = yaw; };
  if (at === 'sl9' && plan && plan.blast) {
    const b = plan.blast;
    put(b.x - 4, b.z, Math.PI / 2, b.y);
  } else if (RUN.includes(at) && fin && run) {
    fin.open();                                                      // the card taken, the blast door open, the base built
    const i = RUN.indexOf(at), after = s => i >= RUN.indexOf(s);
    run.set({ cp: i, blaster: after('crates'), giant: after('crates'), breakers: after('way') ? [true, true, true] : [false, false, false], power: after('way'), done: false });
    run.build(); run.cp(i);
    G.camYaw = v.yaw;
  } else if ((at === 'console' || at === 'freeing') && fin && run) {
    fin.open(); fin.setState('found');
    run.set({ cp: RUN.length - 1, blaster: true, giant: true, breakers: [true, true, true], power: true, done: true });
    run.build();
    const C = fin.console, m = C && C.mark;
    if (C && m) put(C.position.x, C.position.z, Math.atan2(-m.fx, -m.fz), C.position.y);
    if (at === 'freeing' && fin.launch && plan) {
      fin.setState('played'); fin.launch.beam(); fin.launch.skip();      // (the beam at once: everything aboard, and the cue)
      put(plan.cx - 6, plan.cz, -Math.PI / 2, plan.fl);                   // (on the hangar floor, in the beam: it takes the toy next frame)
    }
  } else if (at === 'space' || at === 'landed' || at === 'opened') {
    const cargo = await h.cargoFor(G);
    h.startVoyage(G, { cargo, toy: G.toy, stage: at === 'space' ? 'space' : at, intro: at === 'space' && new URLSearchParams(location.search).get('intro') !== '0' });      // (?at=space plays the flight out; &intro=0 skips it)
  }
  h.say(`Jumped to ${at}: ${woke} awake.`, 0.3, 4);
  console.info(`[jump] ${at}, ${woke} awake (asked ${n}), toy ${G.toy}`);
  return { at, woke };
}
