// What is pinned to the noticeboards in the back rooms, and how each board is drawn (src/noticeboards.js hangs the picture on
// the board and reads it close up; src/furnish.js puts up the boards and leaves a 'notice' mark for each).
//
// The owner, 2026-12-09: "The bulletin board is boring, if there is one, I should be able to read it." So each board is cork
// with real notes on it, the sort staff leave each other: a rota, a plan of the store, a polaroid, a lost-and-found card, a
// stern memo, a sticky note in marker. Written warm and plain, for families; nobody real is named anywhere on them. (The night
// guards Lou and Franky, Jim the Janitor and the Director are the game's own.)
//
// A note: { k: kind, t: its heading (or none), lines: [...], by: who signed it, c: its paper's colour, pic: a polaroid's picture,
// plan: a plan's boxes [[x, y, w, h, label], ...] (0 to 1 of the note) }. Kinds: memo (typed, on white), sticky (marker, a
// square), lined (pencil, a page off a pad), rota (a table: each line 'a | b | c'), plan (squared paper, boxes), photo (a polaroid,
// its caption in marker), card (an index card, typed). A line starting '~' is crossed out.
//
// No three.js here; drawing is to a 2D canvas.

export const BOARDS = {
  // the stores (the partition walls in a general store, src/furnish.js tempWall)
  store1: { title: 'The stores’ noticeboard', notes: [
    { k: 'memo', t: 'PLEASE RETURN THE PALLET TRUCK', lines: ['The pallet truck lives HERE, by the racking.', 'Not in the lift. Not in the café.', 'Not in the Director’s parking space.', 'It has wheels so that it can come back.'], by: 'Stores' },
    { k: 'rota', t: 'STORE ROTA · DECEMBER', lines: ['Mon | Pat | dust the casts', 'Tue | Sam | count the boxes', 'Wed | Pat | dust the casts again', 'Thu | Sam | count the boxes again (they came out different)', 'Fri | whoever lost the bet | the top shelf'] },
    { k: 'plan', t: 'WHERE THINGS LIVE', plan: [[0.04, 0.1, 0.18, 0.8, 'racking'], [0.27, 0.1, 0.18, 0.8, 'racking'], [0.52, 0.1, 0.2, 0.32, 'crates'], [0.52, 0.55, 0.2, 0.35, 'statues (GENTLY)'], [0.78, 0.1, 0.18, 0.3, 'kettle'], [0.78, 0.6, 0.18, 0.3, 'pallet truck (in theory)']] },
    { k: 'photo', pic: 'mouse', lines: ['Our mouse, again. He has been here longer than some of the crates.', 'Please do not feed him crackers. Who keeps feeding him crackers?'] },
    { k: 'card', t: 'FOUND IN THE STORE', lines: ['one red mitten', 'one bus pass (expired)', 'one plaster nose. Not ours? Please check the casts.'], c: '#fbf8ee' },
    { k: 'sticky', lines: ['The ladder is for the TOP shelves.', 'It is not a lookout tower.'], by: 'Health & Safety', c: '#f6e27a' },
  ] },
  store2: { title: 'A noticeboard in the stores', notes: [
    { k: 'memo', t: 'HANDLE WITH CARE', lines: ['The statues in the crating frames are plaster casts, waiting to go back to the sculpture store.', 'Plaster is not a toy.', 'Please walk round them.'], by: 'The Registrar' },
    { k: 'lined', t: 'Stocktake Friday', lines: ['Count everything once.', 'If you count it twice, write down the smaller number and stop worrying.'], by: 'Sam' },
    { k: 'photo', pic: 'forklift', lines: ['Christmas jumper day. Winner: the forklift.', 'We put the jumper on it. It looked very happy.'] },
    { k: 'card', t: 'LOST', lines: ['one tape measure, yellow, 5 m', 'last seen measuring the big crate', 'if the big crate has it, please ask the big crate to give it back'], c: '#fbf8ee' },
    { k: 'rota', t: 'WHO SWEEPS', lines: ['Week 1 | Sam', 'Week 2 | Pat', 'Week 3 | Jim (Jim says it is always his week)', 'Week 4 | Jim'] },
    { k: 'sticky', lines: ['Kettle rules:', '1. Fill it.', '2. Boil it.', '3. Do not boil it empty and blame the mice.'], c: '#f4b6c8' },
  ] },
  store3: { title: 'A noticeboard by the racking', notes: [
    { k: 'memo', t: 'HOW WE SHELVE', lines: ['Heavy things at the bottom.', 'Light things at the top.', 'Breakable things nowhere near the pallet truck.'], by: 'Stores' },
    { k: 'rota', t: 'TEA ROUND', lines: ['Mon | Sam | milk, no sugar', 'Tue | Pat | sugar, no milk', 'Wed | Jim | just hot water, thanks', 'Thu | the mouse | crumbs (we did not ask him)'] },
    { k: 'photo', pic: 'cake', lines: ['Sam’s birthday in the stores.', 'The cake came in a crate marked FRAGILE. It still got squashed.'] },
    { k: 'card', t: 'FOUND BY THE RACKING', lines: ['one left boot', 'one right boot (a different boot)', 'one tiny wheel, very fast-looking'], c: '#fbf8ee' },
    { k: 'sticky', lines: ['Who keeps moving the ladder?', 'It was by the racking.', 'Now it is by the kettle.'], by: 'Pat', c: '#9fd3e6' },
    { k: 'lined', t: 'Crate 14', lines: ['It says THIS WAY UP on two sides.', 'We have stood it on both.', 'It is still not happy.'], by: 'Sam' },
  ] },
  // the loading dock and the receiving bays
  dock: { title: 'The loading dock’s noticeboard', notes: [
    { k: 'memo', t: 'COURIERS', lines: ['Ring the bell ONCE.', 'The bell works.', 'We heard you the first time.', 'And the second. And the ninth.'], by: 'The dock' },
    { k: 'rota', t: 'DELIVERIES THIS WEEK', lines: ['Mon 07:30 | paintings back from a loan', 'Wed 09:00 | paper towels (a LOT of paper towels)', 'Fri 14:00 | a crate marked THIS WAY UP, upside down'] },
    { k: 'photo', pic: 'cake', lines: ['The forklift is twenty! It had a cake.', 'It did not eat the cake. We did.'] },
    { k: 'sticky', lines: ['The pallet truck is not a go-kart.', 'Yes, it goes faster downhill.', 'No, that is not the point.'], by: 'The Registrar', c: '#f6e27a' },
    { k: 'card', t: 'FOUND ON THE DOCK', lines: ['one glove (left)', 'one sandwich (gone now, sorry)', 'one very small aerial off a very small car'], c: '#fbf8ee' },
    { k: 'lined', t: 'The dock door sticks', lines: ['Lift it, then push it.', 'Do not kick it. That is how it got stuck.'], by: 'Jim' },
  ] },
  // security control
  security: { title: 'The security room’s noticeboard', notes: [
    { k: 'memo', t: 'NOTICE TO ALL NIGHT STAFF', lines: ['From tonight our new robots will patrol at night.', 'They do not need tea breaks.'], by: 'The Director' },
    { k: 'sticky', lines: ['Robots don’t need tea breaks.', 'Robots also can’t MAKE tea.', 'Just saying.'], by: 'L.', c: '#f6e27a' },
    { k: 'rota', t: 'NIGHT ROTA', lines: ['Mon | ~Lou~ robots', 'Tue | ~Franky~ robots', 'Wed | ~Lou~ robots', 'Thu | ~Franky~ robots', 'Fri | robots (and a mouse, by the look of it)'] },
    { k: 'photo', pic: 'cake', lines: ['Lou and Franky’s last night shift.', 'The cake says THANKS FOR NOTHING, ROBOTS.'] },
    { k: 'card', t: 'FOUND IN THE CONTROL ROOM', lines: ['one whistle', 'one torch with no batteries', 'one battery with no torch', 'ask Franky'], c: '#fbf8ee' },
    { k: 'lined', t: 'Radio check', lines: ['Say “over” at the end.', 'Do not say “over and out”.', 'It is one or the other.', 'Over.'], by: 'Dave' },
  ] },
  // the staff entrance, the lockers
  staff: { title: 'The staff noticeboard', notes: [
    { k: 'memo', t: 'SIGN IN. SIGN OUT.', lines: ['If you forget, the clock will guess.', 'The clock is a terrible guesser.', 'It thinks Pat has worked here since 1953.'], by: 'Human resources' },
    { k: 'sticky', lines: ['Choir practice: Wednesdays in the stairwell.', 'The echo is free.', 'All voices welcome. Mostly.'], c: '#9fd3e6' },
    { k: 'photo', pic: 'cat', lines: ['Whose cat is this?', 'We do not have a museum cat.', 'It has been in crate 9 since Tuesday and seems very settled.'] },
    { k: 'card', t: 'LOST AND FOUND', lines: ['LOST: one blue umbrella', 'FOUND: eleven blue umbrellas', 'please come and choose yours'], c: '#fbf8ee' },
    { k: 'lined', t: 'Bake sale!', lines: ['We raised enough for a new kettle.', 'Thank you, everybody.', 'Whoever made the green cupcakes: what WAS that?'], by: 'Sam' },
    { k: 'sticky', lines: ['Whoever drew the moustache on the safety poster:', 'it suits him. It can stay.'], c: '#f6e27a' },
  ] },
  // the canteen, the mess rooms
  canteen: { title: 'The canteen’s noticeboard', notes: [
    { k: 'rota', t: 'THIS WEEK’S MENU', lines: ['Mon | soup', 'Tue | soup', 'Wed | a surprise (soup)', 'Thu | soup with croutons (a treat)', 'Fri | fish, or soup'] },
    { k: 'memo', t: 'PLEASE WASH YOUR MUG', lines: ['Your mug has been in the sink so long it has its own mug.'], by: 'The kitchen' },
    { k: 'sticky', lines: ['Fridge clear-out on Friday.', 'Anything left in will be thrown away, or named and adopted.'], c: '#f4b6c8' },
    { k: 'photo', pic: 'goose', lines: ['The summer picnic.', 'The goose in the middle was not invited.'] },
    { k: 'card', t: 'FOUND UNDER A TABLE', lines: ['one fork', 'just the one', 'it looks lonely'], c: '#fbf8ee' },
    { k: 'lined', t: 'Quiz night, Thursday', lines: ['Theme: famous paintings.', 'No looking at the walls.'], by: 'Pat' },
  ] },
  // the offices and the front desks
  office: { title: 'The office noticeboard', notes: [
    { k: 'memo', t: 'MEMO: THE DIRECTOR’S CHAIR', lines: ['Staff are reminded that the Director’s chair is the Director’s chair.', 'It is not a “spinny chair”.', 'It does not spin.', 'Please stop spinning it.'], by: 'The Director' },
    { k: 'sticky', lines: ['The printer on floor 2 is fixed!', '(It is not fixed.)'], c: '#f6e27a' },
    { k: 'lined', t: 'Birthday card for Pat', lines: ['In my top drawer. Sign it.', 'Do not eat the sweets taped to it.', 'I have counted them.'], by: 'Sam' },
    { k: 'rota', t: 'MEETING ROOM', lines: ['Mon 10:00 | budget (bring biscuits)', 'Tue 14:00 | budget again (more biscuits)', 'Thu 11:00 | why did the budget go on biscuits'] },
    { k: 'photo', pic: 'goose', lines: ['Team photo, summer outing.', 'The goose has asked for a copy.'] },
    { k: 'card', t: 'FOUND', lines: ['reading glasses, red', 'probably yours, if you can’t read this'], c: '#fbf8ee' },
  ] },
  office2: { title: 'A noticeboard', notes: [
    { k: 'memo', t: 'VISITOR BADGES', lines: ['Visitors must wear a badge at all times.', 'The badge must face outwards.', 'It is not a secret badge.'], by: 'Reception' },
    { k: 'sticky', lines: ['Coffee machine: press the BIG button.', 'Not the little button.', 'The little button is for cleaning, and it will clean you.'], c: '#9fd3e6' },
    { k: 'lined', t: 'Lift 2', lines: ['Lift 2 is slow. Please wait for it.', 'Shouting at it does not help.'], by: 'The building engineers' },
    { k: 'photo', pic: 'mouse', lines: ['Spotted in the post tray at 9 o’clock.', 'If it is yours, it would like its crumbs back.'] },
    { k: 'card', t: 'LOST', lines: ['one stapler, red', 'answers to “Stapler”'], c: '#fbf8ee' },
    { k: 'memo', t: 'A REMINDER', lines: ['The Director’s portrait in the corridor is to be dusted, not decorated.', 'The paper hat has been removed.', 'Twice.'], by: 'The Director’s office' },
  ] },
  // the service corridors and the goods lift lobbies
  corridor: { title: 'A corridor noticeboard', notes: [
    { k: 'memo', t: 'FIRE DOORS', lines: ['Keep them shut.', 'Do not prop them open with a mop bucket.'], by: 'Facilities' },
    { k: 'sticky', lines: ['Trolleys: keep left.', 'Trolley drivers: no racing.', 'We have seen the skid marks.'], by: 'Jim', c: '#f6e27a' },
    { k: 'lined', t: 'Wet floor signs', lines: ['They live in my cupboard.', 'Not in the middle of the floor “just in case”.'], by: 'Jim' },
    { k: 'photo', pic: 'mop', lines: ['The shiniest floor in the building.', 'Three hours of polishing. Please walk on tiptoe.'] },
    { k: 'card', t: 'THANK YOU', lines: ['to whoever fixed the flickering light by the lift!', '(it is flickering again)'], c: '#fbf8ee' },
    { k: 'rota', t: 'CLEANING', lines: ['Floors | Jim', 'Windows | Jim', 'Everything else | Jim', 'Thanking Jim | everybody, please'] },
  ] },
};
// Which boards are put up in a room, by its recipe (src/furnish.js), first to last as its boards are hung.
const BY_RECIPE = { generalStore: ['store1', 'store2', 'store3'], loadingDock: ['dock'], packing: ['dock'], securityControl: ['security'], staffEntrance: ['staff'], lockers: ['staff'], messRoom: ['canteen', 'staff'], canteen: ['canteen'],
  office: ['office', 'office2'], reception: ['office2', 'office'], serviceCorridor: ['corridor', 'staff'], liftLobby: ['corridor'] };
/** The board the n-th noticeboard of a room of this recipe gets (`h`: a number of the room's own, so that like rooms differ). */
export function boardFor(recipe, n, h = 0) { const l = BY_RECIPE[recipe] || ['corridor', 'staff', 'office2']; return l[(n + h) % l.length]; }

/** Plain words of a board, for the page (screen readers) and for the tracker. */
export function plainText(id) { const B = BOARDS[id]; return B ? B.notes.map(n => [n.t, ...(n.lines || []).map(l => l.replace(/~/g, '')), ...(n.plan || []).map(q => q[4]), n.by && '— ' + n.by].filter(Boolean).join(' / ')).join('\n') : ''; }

// ---------------------------------------------------------------- drawing
const HAND = '"Marker Felt", "Bradley Hand", "Segoe Print", "Chalkboard SE", "Comic Sans MS", "Comic Neue", cursive';
const PENCIL = '"Bradley Hand", "Segoe Print", "Chalkboard SE", "Comic Sans MS", cursive';
const TYPE = '"Courier New", Courier, monospace';
const SANS = '"Helvetica Neue", Arial, sans-serif';
const rnd = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const hashS = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h || 1; };

/** Where each note of board `id` is, as fractions of the board: [{ x, y, w, h, rot }] (x, y its middle). The same every time. */
export function layout(id, aspect) {
  const B = BOARDS[id], n = B.notes.length, cols = 3, rows = Math.ceil(n / cols), r = rnd(hashS(id)), out = [];
  for (let i = 0; i < n; i++) {
    const c = i % cols, rw = Math.floor(i / cols), N = B.notes[i], cw = 1 / cols, ch = 1 / rows;
    const big = N.k === 'memo' || N.k === 'rota' || N.k === 'plan', sq = N.k === 'sticky' || N.k === 'photo';
    let w = cw * (big ? 0.88 : sq ? 0.66 : 0.8), h = ch * (big ? 0.86 : 0.8);
    if (sq) h = Math.min(h, w * aspect * (N.k === 'photo' ? 1.18 : 1)), w = Math.min(w, h / aspect / (N.k === 'photo' ? 1.18 : 1));
    out.push({ x: cw * (c + 0.5) + (r() - 0.5) * (cw - w) * 0.7, y: ch * (rw + 0.5) + (r() - 0.5) * (ch - h) * 0.6, w, h, rot: (r() - 0.5) * (sq ? 0.12 : 0.06) });
  }
  return out;
}

function wrap(g, text, maxW) { const words = String(text).split(/\s+/), out = []; let line = ''; for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t.replace(/~/g, '')).width > maxW && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }
// Lines into a box, as big as will fit (never bigger than `max` px): [{ text, fs }] laid out from the top. Returns the size used.
function fitText(g, lines, font, maxW, maxH, max, lh = 1.22) {
  for (let fs = max; fs >= 7; fs -= Math.max(1, fs * 0.06)) {
    g.font = `${fs}px ${font}`; const all = []; for (const l of lines) all.push(...wrap(g, l, maxW));
    if (all.length * fs * lh <= maxH) return { fs, all };
  }
  g.font = `7px ${font}`; const all = []; for (const l of lines) all.push(...wrap(g, l, maxW)); return { fs: 7, all };
}
function drawLine(g, text, x, y, fs) {
  const parts = String(text).split('~'); let cx = x;
  parts.forEach((p, i) => { g.fillText(p, cx, y); const w = g.measureText(p).width; if (i % 2 === 1) { g.save(); g.strokeStyle = g.fillStyle; g.lineWidth = Math.max(1, fs * 0.09); g.beginPath(); g.moveTo(cx - 2, y + fs * 0.55); g.lineTo(cx + w + 2, y + fs * 0.5); g.stroke(); g.restore(); } cx += w + (i % 2 === 1 ? g.measureText(' ').width : 0); });
}
function pin(g, x, y, s, col) {
  g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(x + s * 0.35, y + s * 0.45, s * 0.9, s * 0.6, 0, 0, 7); g.fill();
  const gr = g.createRadialGradient(x - s * 0.3, y - s * 0.3, s * 0.1, x, y, s); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.25, col); gr.addColorStop(1, '#000000'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill();
}
function tape(g, x, y, w, rot) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = 'rgba(236,232,210,0.82)'; g.fillRect(-w / 2, -w * 0.17, w, w * 0.34); g.restore(); }

// Polaroid pictures, drawn in a box w x h at 0, 0.
const PICS = {
  mouse(g, w, h) { g.fillStyle = '#6e5a3c'; g.fillRect(0, 0, w, h); g.fillStyle = '#b08a52'; g.fillRect(w * 0.12, h * 0.5, w * 0.76, h * 0.5); g.strokeStyle = '#6a4e26'; g.lineWidth = w * 0.02; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(w * 0.12, h * (0.62 + i * 0.13)); g.lineTo(w * 0.88, h * (0.62 + i * 0.13)); g.stroke(); }
    g.fillStyle = '#9a9a98'; g.beginPath(); g.ellipse(w * 0.5, h * 0.4, w * 0.16, h * 0.11, 0, 0, 7); g.fill(); g.beginPath(); g.arc(w * 0.38, h * 0.3, w * 0.06, 0, 7); g.arc(w * 0.62, h * 0.3, w * 0.06, 0, 7); g.fill(); g.fillStyle = '#e8a6b0'; g.beginPath(); g.arc(w * 0.38, h * 0.3, w * 0.035, 0, 7); g.arc(w * 0.62, h * 0.3, w * 0.035, 0, 7); g.fill();
    g.fillStyle = '#111'; g.beginPath(); g.arc(w * 0.45, h * 0.38, w * 0.015, 0, 7); g.arc(w * 0.55, h * 0.38, w * 0.015, 0, 7); g.fill(); g.strokeStyle = '#9a9a98'; g.lineWidth = w * 0.015; g.beginPath(); g.moveTo(w * 0.64, h * 0.45); g.quadraticCurveTo(w * 0.85, h * 0.4, w * 0.8, h * 0.25); g.stroke();
    g.fillStyle = '#f2d98a'; g.fillRect(w * 0.47, h * 0.47, w * 0.08, h * 0.04); },      // (and a cracker)
  forklift(g, w, h) { g.fillStyle = '#5a6068'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a3c40'; g.fillRect(0, h * 0.8, w, h * 0.2); g.fillStyle = '#d8a418'; g.fillRect(w * 0.3, h * 0.45, w * 0.5, h * 0.3); g.fillStyle = '#c0281c'; g.fillRect(w * 0.32, h * 0.47, w * 0.46, h * 0.16); g.fillStyle = '#f4f0e6'; for (let i = 0; i < 5; i++) g.fillRect(w * (0.35 + i * 0.09), h * 0.53, w * 0.04, h * 0.04);
    g.fillStyle = '#222'; g.beginPath(); g.arc(w * 0.38, h * 0.78, w * 0.07, 0, 7); g.arc(w * 0.72, h * 0.78, w * 0.07, 0, 7); g.fill(); g.fillStyle = '#2a2c30'; g.fillRect(w * 0.18, h * 0.15, w * 0.04, h * 0.65); g.fillRect(w * 0.06, h * 0.72, w * 0.16, h * 0.03); g.strokeStyle = '#2a2c30'; g.lineWidth = w * 0.02; g.strokeRect(w * 0.42, h * 0.22, w * 0.3, h * 0.23); },
  cake(g, w, h) { g.fillStyle = '#3a3a44'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a5a3c'; g.fillRect(0, h * 0.75, w, h * 0.25); g.fillStyle = '#f4e8dc'; g.fillRect(w * 0.2, h * 0.45, w * 0.6, h * 0.32); g.fillStyle = '#e88aa0'; g.fillRect(w * 0.2, h * 0.45, w * 0.6, h * 0.06); g.fillStyle = '#c0281c'; g.font = `bold ${Math.round(h * 0.07)}px ${SANS}`; g.textAlign = 'center'; g.fillText('THANKS!', w * 0.5, h * 0.66); g.textAlign = 'left';
    for (let i = 0; i < 5; i++) { const x = w * (0.28 + i * 0.11); g.fillStyle = '#8ab4e8'; g.fillRect(x, h * 0.32, w * 0.025, h * 0.13); g.fillStyle = '#ffd24a'; g.beginPath(); g.ellipse(x + w * 0.012, h * 0.29, w * 0.015, h * 0.03, 0, 0, 7); g.fill(); } },
  cat(g, w, h) { g.fillStyle = '#4a4036'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9a874'; g.fillRect(w * 0.1, h * 0.45, w * 0.8, h * 0.55); g.fillStyle = '#e08a3a'; g.beginPath(); g.ellipse(w * 0.5, h * 0.48, w * 0.24, h * 0.14, 0, 0, 7); g.fill(); g.beginPath(); g.arc(w * 0.5, h * 0.34, w * 0.13, 0, 7); g.fill();
    g.beginPath(); g.moveTo(w * 0.39, h * 0.28); g.lineTo(w * 0.41, h * 0.14); g.lineTo(w * 0.47, h * 0.24); g.moveTo(w * 0.61, h * 0.28); g.lineTo(w * 0.59, h * 0.14); g.lineTo(w * 0.53, h * 0.24); g.fill(); g.strokeStyle = '#222'; g.lineWidth = w * 0.012; g.beginPath(); g.moveTo(w * 0.43, h * 0.33); g.lineTo(w * 0.47, h * 0.33); g.moveTo(w * 0.53, h * 0.33); g.lineTo(w * 0.57, h * 0.33); g.stroke(); g.fillStyle = '#222'; g.font = `bold ${Math.round(h * 0.09)}px ${SANS}`; g.fillText('9', w * 0.15, h * 0.9); },
  goose(g, w, h) { g.fillStyle = '#8ec0e8'; g.fillRect(0, 0, w, h * 0.55); g.fillStyle = '#5a9a4a'; g.fillRect(0, h * 0.55, w, h * 0.45); for (const x of [0.15, 0.8]) { g.fillStyle = ['#c0281c', '#2a4a8a'][x > 0.5 ? 1 : 0]; g.fillRect(w * (x - 0.07), h * 0.4, w * 0.14, h * 0.35); g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(w * x, h * 0.33, w * 0.07, 0, 7); g.fill(); }
    g.fillStyle = '#f4f4f0'; g.beginPath(); g.ellipse(w * 0.48, h * 0.62, w * 0.14, h * 0.09, 0, 0, 7); g.fill(); g.fillRect(w * 0.5, h * 0.35, w * 0.04, h * 0.25); g.beginPath(); g.arc(w * 0.52, h * 0.34, w * 0.045, 0, 7); g.fill(); g.fillStyle = '#e8902a'; g.beginPath(); g.moveTo(w * 0.56, h * 0.33); g.lineTo(w * 0.63, h * 0.35); g.lineTo(w * 0.56, h * 0.37); g.fill(); },
  mop(g, w, h) { g.fillStyle = '#c9c4b8'; g.fillRect(0, 0, w, h * 0.5); const gr = g.createLinearGradient(0, h * 0.5, 0, h); gr.addColorStop(0, '#b8c4c8'); gr.addColorStop(1, '#f4f8fa'); g.fillStyle = gr; g.fillRect(0, h * 0.5, w, h * 0.5); g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(w * 0.3, h * 0.75, w * 0.12, h * 0.03, 0, 0, 7); g.fill();
    g.fillStyle = '#2a4a8a'; g.fillRect(w * 0.6, h * 0.3, w * 0.12, h * 0.4); g.fillStyle = '#f0c8a0'; g.beginPath(); g.arc(w * 0.66, h * 0.24, w * 0.06, 0, 7); g.fill(); g.strokeStyle = '#b89b6e'; g.lineWidth = w * 0.02; g.beginPath(); g.moveTo(w * 0.58, h * 0.35); g.lineTo(w * 0.45, h * 0.82); g.stroke(); g.fillStyle = '#e8e0cc'; g.beginPath(); g.ellipse(w * 0.44, h * 0.85, w * 0.08, h * 0.04, 0, 0, 7); g.fill(); g.fillStyle = '#d8a418'; g.fillRect(w * 0.8, h * 0.58, w * 0.1, h * 0.18); },
};

function drawNote(g, N, W, H, r) {
  const k = N.k, pad = W * 0.07;
  const paper = N.c || (k === 'memo' ? '#f7f5ee' : k === 'lined' ? '#f3f1e6' : k === 'rota' ? '#fdfcf6' : k === 'plan' ? '#f6f8f4' : k === 'photo' ? '#f5f4ee' : '#fbf8ee');
  g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(W * 0.025, H * 0.025, W, H);      // its shadow on the cork
  g.fillStyle = paper; g.fillRect(0, 0, W, H);
  const ink = k === 'sticky' ? '#1c1a24' : k === 'lined' ? '#3a3c44' : '#24262c';
  g.fillStyle = ink; g.textBaseline = 'top';
  let y = pad * 0.9;
  if (k === 'photo') {
    const ph = H * 0.68 - pad, pw = W - pad * 1.2; g.save(); g.translate(pad * 0.6, pad * 0.6); (PICS[N.pic] || PICS.mouse)(g, pw, ph); g.restore();
    const ft = fitText(g, N.lines, HAND, W - pad * 1.2, H - ph - pad * 1.5, H * 0.07); g.fillStyle = '#1d3f8a';
    ft.all.forEach((l, i) => g.fillText(l, pad * 0.6, ph + pad * 0.9 + i * ft.fs * 1.2)); return;
  }
  if (k === 'lined') { g.strokeStyle = 'rgba(70,110,170,.3)'; g.lineWidth = Math.max(1, H * 0.003); for (let ly = H * 0.16; ly < H; ly += H * 0.075) { g.beginPath(); g.moveTo(0, ly); g.lineTo(W, ly); g.stroke(); } g.strokeStyle = 'rgba(200,60,60,.35)'; g.beginPath(); g.moveTo(W * 0.1, 0); g.lineTo(W * 0.1, H); g.stroke(); }
  if (k === 'card') { g.strokeStyle = 'rgba(70,110,170,.35)'; g.lineWidth = Math.max(1, H * 0.004); for (let ly = H * 0.3; ly < H; ly += H * 0.12) { g.beginPath(); g.moveTo(0, ly); g.lineTo(W, ly); g.stroke(); } g.strokeStyle = 'rgba(200,50,50,.55)'; g.beginPath(); g.moveTo(0, H * 0.2); g.lineTo(W, H * 0.2); g.stroke(); }
  if (k === 'plan') { g.strokeStyle = 'rgba(80,140,120,.25)'; g.lineWidth = 1; const s = W / 24; for (let x = 0; x < W; x += s) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let yy = 0; yy < H; yy += s) { g.beginPath(); g.moveTo(0, yy); g.lineTo(W, yy); g.stroke(); } }
  const font = k === 'sticky' ? HAND : k === 'lined' ? PENCIL : k === 'card' ? TYPE : SANS;
  if (N.t) {
    const ft = fitText(g, [N.t], k === 'lined' || k === 'sticky' ? font : SANS, W - pad * 2, H * 0.22, H * (k === 'memo' ? 0.085 : 0.075), 1.1);
    g.font = `bold ${ft.fs}px ${k === 'lined' || k === 'sticky' ? font : SANS}`; g.fillStyle = k === 'memo' ? '#a01e18' : k === 'card' ? '#b02a20' : ink;
    for (const l of ft.all) { g.fillText(l, pad, y); y += ft.fs * 1.12; }
    if (k === 'memo') { g.fillRect(pad, y + ft.fs * 0.1, W - pad * 2, Math.max(1.5, H * 0.006)); y += ft.fs * 0.4; }
    y += ft.fs * 0.35; g.fillStyle = ink;
  }
  const bottom = H - pad * (N.by ? 2.2 : 0.8);
  if (k === 'plan') {
    const x0 = pad, y0 = y, pw = W - pad * 2, ph = bottom - y;
    g.strokeStyle = '#2a3a6a'; g.lineWidth = Math.max(1.5, W * 0.006); g.strokeRect(x0, y0, pw, ph);
    for (const [bx, by, bw, bh, lab] of N.plan) {
      const X = x0 + bx * pw, Y = y0 + by * ph, Ww = bw * pw, Hh = bh * ph; g.strokeRect(X, Y, Ww, Hh);
      if (/racking/.test(lab)) for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(X, Y + Hh * i / 5); g.lineTo(X + Ww, Y + Hh * i / 5); g.stroke(); }
      const ft = fitText(g, [lab], HAND, Ww * 0.9, Hh * 0.9, W * 0.05, 1.05); g.fillStyle = /GENTLY/.test(lab) ? '#b02a20' : '#2a3a6a';
      ft.all.forEach((l, i) => g.fillText(l, X + Ww * 0.06, Y + Hh * 0.08 + i * ft.fs * 1.05)); g.fillStyle = ink;
    }
    g.fillStyle = '#2a3a6a'; g.font = `${Math.round(W * 0.04)}px ${HAND}`; g.fillText('door ↓', x0 + pw * 0.45, y0 + ph + 2); return;
  }
  if (k === 'rota') {
    const rows = N.lines.map(l => l.split('|').map(s => s.trim())), maxH = bottom - y, rh = Math.min(maxH / rows.length, H * 0.12);
    const ncol = Math.max(...rows.map(r0 => r0.length)), cw0 = ncol === 3 ? 0.18 : 0.34, cw1 = ncol === 3 ? 0.28 : 0.66;
    g.strokeStyle = 'rgba(40,40,50,.45)'; g.lineWidth = Math.max(1, H * 0.003);
    rows.forEach((row, i) => {
      const ry = y + i * rh; g.beginPath(); g.moveTo(pad, ry); g.lineTo(W - pad, ry); g.stroke();
      const xs = [pad, pad + (W - pad * 2) * cw0, pad + (W - pad * 2) * (cw0 + cw1)], ws = [(W - pad * 2) * cw0, (W - pad * 2) * cw1, (W - pad * 2) * (1 - cw0 - cw1)];
      row.forEach((cell, j) => { if (j >= xs.length) return; const ft = fitText(g, [cell], j === 0 ? SANS : HAND, ws[j] - W * 0.015, rh * 0.92, rh * 0.42, 1.08); g.fillStyle = j === 0 ? ink : '#1d3f8a'; ft.all.forEach((l, q) => drawLine(g, l, xs[j] + W * 0.008, ry + rh * 0.08 + q * ft.fs * 1.08, ft.fs)); });
    });
    g.beginPath(); g.moveTo(pad, y + rows.length * rh); g.lineTo(W - pad, y + rows.length * rh); g.stroke();
  } else {
    const ft = fitText(g, N.lines, font, W - pad * 2 - (k === 'lined' ? W * 0.06 : 0), bottom - y, H * (k === 'sticky' ? 0.1 : 0.072));
    g.fillStyle = k === 'sticky' ? '#1c1a24' : ink;
    ft.all.forEach((l, i) => drawLine(g, l, pad + (k === 'lined' ? W * 0.06 : 0), y + i * ft.fs * 1.22, ft.fs));
  }
  if (N.by) { const fs = Math.round(H * 0.06); g.font = `${fs}px ${k === 'memo' || k === 'card' ? SANS : font}`; g.fillStyle = k === 'memo' ? '#555' : ink; g.textAlign = 'right'; g.fillText('— ' + N.by, W - pad, H - pad * 1.9, W - pad * 2); g.textAlign = 'left'; }
}

/** Board `id` drawn on canvas context g, W x H px: cork, and every note pinned to it. */
export function drawBoard(g, id, W, H) {
  const B = BOARDS[id], L = layout(id, W / H), r = rnd(hashS(id + ':pins'));
  g.fillStyle = '#b58a58'; g.fillRect(0, 0, W, H);
  const cr = rnd(hashS(id + ':cork')); for (let i = 0; i < W * H / 260; i++) { const v = cr(); g.fillStyle = v < 0.5 ? `rgba(90,58,28,${0.1 + cr() * 0.2})` : `rgba(235,200,150,${0.08 + cr() * 0.16})`; g.fillRect(cr() * W, cr() * H, 1 + cr() * W / 500, 1 + cr() * W / 500); }
  for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(50,30,10,0.5)'; g.beginPath(); g.arc(r() * W, r() * H, W * 0.003, 0, 7); g.fill(); }      // (old pin holes)
  B.notes.forEach((N, i) => {
    const q = L[i], w = q.w * W, h = q.h * H;
    g.save(); g.translate(q.x * W, q.y * H); g.rotate(q.rot); g.translate(-w / 2, -h / 2);
    drawNote(g, N, w, h, r);
    g.restore();
    const col = ['#c0281c', '#2a5ab8', '#2a8a3a', '#e8b020', '#e8e8e8'][Math.floor(r() * 5)];
    if (N.k === 'photo') { tape(g, q.x * W - w * 0.3, q.y * H - h * 0.48, w * 0.32, -0.5 + q.rot); tape(g, q.x * W + w * 0.3, q.y * H - h * 0.48, w * 0.32, 0.5 + q.rot); }
    else pin(g, q.x * W + Math.sin(q.rot) * h * 0.45, q.y * H - h * 0.45, Math.max(3, W * 0.009), col);
  });
}
