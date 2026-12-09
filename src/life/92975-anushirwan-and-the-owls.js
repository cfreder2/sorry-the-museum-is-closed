// Iran (Tabriz), King Anushirwan and the Owls, from the Khamsa of Nizami (Safavid, about 1535), Gallery 143. The word:
// listen.
//
// A page from a copy of Nizami's five poems, ink, opaque watercolour and gold on paper, eighteen centimetres high. The
// museum tells the story it shows, from the first and hardest of the five, the Treasury of Mysteries, a poem about
// governing justly. The great Sasanian king Anushirwan and his adviser, on horseback, have lost their hunting party and
// come to a village that is falling into ruin. Two owls sit on a crumbling wall a little left of the middle; the king
// hears them hooting and wonders what they are saying. The adviser tells him: one owl is giving his daughter to the
// other and asks a bride-price, this ruined village and one or two more; the other answers that if the king goes on as
// he is, he can give him a hundred thousand. The painter, the museum says, gave it "crumbling candy-colored tile work,
// melting corncob-shaped walls, a snake emerging from a crack in a wall, and a pair of lizards scrambling on the rocks".
// The king is pointing at the owls. That is the picture: a king made to stop and listen to two small birds on a ruin.
// So the word is the thing he does, and the thing a look at it asks: listen.
//
// Look at it and a piece of the ruined village comes out on the floor under the picture as paint comes onto paper,
// soaking in in small pools: first the sage ground with its grass and small plants; then, at the back, his peach brick
// walls in their melting corncob fingers, the white star-lattice panel and two pink star-tiled fingers; then the pink
// brick wall the owls sit on, its left end broken off along a crack and stepped, with loose peach and coral bricks on
// its steps and its top, and a coral wall; then, in front, the brown rock with its two lizards on its face and a
// white-tiled corner with its blue band and its battlements. Everything is cut flat, as he painted it, a few
// centimetres thick, each wall's face his own pattern in a fine dark line (brick by brick, star by star). Then the two
// owls come out beside the frame, the first from its left side and the second from its right, a little below its foot;
// each flies down close to the wall well to the side of the picture, comes in low along the front of the ruin gliding
// on level wings, and hops up onto the wall, where they sit side by side with air between them, as in the picture, and
// fold their wings. They settle; they half turn to each other. The first owl calls, twice: each hoot a held pose, the
// bird tipped forward, its head thrust out and down, its throat and breast swelling, its tail cocked up. The second
// tilts its head right over one way and then the other, as an owl listens. Then it answers, four short hoots and a long
// one, and the ruin answers with it: at each short hoot a big loose brick (his peach, his coral) slips off the wall and
// tumbles forward onto the sage, a small puff of paint dust where it lands; and at the long one the crack opens, the
// broken stepped end of the owls' wall jolts, tips forward faster and faster and falls flat on the ground with a
// bounce, throwing its last bricks off ahead of it (one soft rumble, a thump, a clatter, the dust). Then both owls turn
// their heads right round over their shoulders and look up at the picture, where the king is listening, and back to
// each other. While you keep looking they stay: they blink, call softly now and then, one preens, the other looks down
// at the lizards; the lizards dash a little way and freeze, and do their push-ups. When you stop, each owl goes back
// the way it came, off the wall, out low along the ruin, up beside the frame and into it, and the ruin soaks away into
// the floor.
//
// The lizards: one starts low on the rock and dashes up it, freezes, and bobs up and down on its arms; the other comes
// after. They take no notice of the bricks, which never fall near them. The upper one is also what gets out of this
// picture (src/escape/lizard.js); while it is out, the show has the other alone.
//
// How it is made: three draw calls, one material (src/life/nizami.js). The ruin and the ground are one mesh, and the
// stepped end of the owls' wall that falls is a second, cut along the same crack and painted in the same courses: each
// wall an outline measured off his walls, cut flat and given its depth, its face painted once on a canvas (his bricks
// outlined one by one, his eight-pointed stars, the lattice of six-pointed ones, the blue band with its gold scroll,
// the rock's streaks), the ground a ragged sheet of his sage with fine grass strokes. The owls, the lizards and the
// loose bricks are one rig, with the puffs of dust (pale round touches): each owl as he painted his: flat colour with
// no light or shade modelled on it, his mauve-brown, a fine dark line round its outline; the folded wing a little
// darker, with its edge drawn and a few pale spots, a few fine dark streaks down the breast, a round head with a face
// of two discs a little paler in dark rims, small dark eyes with no glint, a small hooked beak and two tufts; lids that
// come down to blink, open wings of barred feathers for flight and a barred tail; each lizard a head, two lengths of
// body, three of tail and four splayed legs with long-fingered hands. Every form has a fine line round it and no light
// or shadow is modelled on it, as on the page. Nothing is solid: the toy drives through the ruin. The tallest wall
// stands 1.2 m, under the frame's rail (1.3 m) and 0.84 m to the left of the picture's middle. The owls come out 0.5 m
// clear of the frame's sides, a little below its foot, and fly beside it, never across it: low near the ruin, and the
// owls' wall drawn low enough, that from every camera, the toy's own Low and Inside ones close in front of the picture
// included, the guard has nothing of them to cut (checked with the toy 1.3 m and 2 m out, across the width of the ruin,
// arriving and going back). The frame's work allocates nothing; the only objects made while it plays are the few a
// sound asks for.
//
// The sounds all have a source here: the owls' hoots (soft, low, the second owl's a little higher, its long last hoot
// quavering), the bricks' knocks as they land, one low rumble under the clatter, and the faintest brush of wings as they
// land and leave (an owl flies all but silently). No tune: nothing is added to say where the picture is from (care rules
// 5 and 10). With "Reduce motion and flashing" on (read as the show runs), the wingbeats are half as fast and half as
// deep, the heads turn and the lizards bob at half speed, the bricks and the wall's broken end fall and turn at half
// speed, the long hoot does not quaver, and every sound (the bricks'
// knocks and the rumble most) is softer and comes in gently; nothing here flashes at any setting. The line on screen is
// "Two owls are talking."
//
// What it does not do: nobody comes out. The king, his adviser and the young man watching from behind the wall stay in
// the picture, and the show ends by sending the eye up to the king, as the owls look up at him; making the riders come
// out would make it about them, and it is about what they hear. The snake stays in its crack (a common fear: nothing
// that would come near the toy), the horses stay, Nizami's verses in their panels are never rebuilt, copied, imitated
// or read out, no script of any kind is drawn, and no music is played under a picture of a poem about justice.
import * as THREE from 'three';
import { lifeFor, ease, ramp, clamp01, lerp, flight } from '../paintlife.js';
import { LOWMEM } from '../budget.js';
import { noise } from './stagecraft.js';
import { Ink, ribbon } from './gongbi.js';
import { pagePaint, soakAt, creatures, owlGeos, owlPose, poseOwl, OWL, lizardGeos, lizardList, lizardParts, showLizard, lizardPose, poseLizard, brickGeo, INK, NC } from './nizami.js';

const TAU = Math.PI * 2;
const sm = (x, a, b) => ease.smooth(ramp(x, a, b));
const hump = (t, a, b) => (t <= a || t >= b ? 0 : Math.sin(Math.PI * (t - a) / (b - a)));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------------------------------------------------------------- the place
// Everything on the stage is in his units, the stage's own frame (x along the wall to the viewer's right, y up, z out
// into the room from the picture's plane), and the stage is drawn 1.4 times that in the room (so that from the look camera,
// which must keep the whole of this small, high picture in view, the owls are big enough to read): his owls stand
// 0.35 m, the lizards are 0.38 m from snout to tail.
const SCALE = 1.4, GRAV = 9.8 / SCALE, GROUND = 0.008, SOAK = 0.55;
const PPM = 420;            // the walls' faces: pixels a metre on the canvas
const PPG = 210;            // the ground's

// The walls: an outline (counter-clockwise, its foot on y 0, x from 0 to w), where its middle stands (u along the wall,
// o out), turned yaw, d thick; its pattern, its side colour, when it soaks in.
const bullet = (w, h, lean = 0, wob = 0) => {
  const P = [[0, 0], [w, 0]], top = h - w * 0.72;
  for (let i = 1; i <= 6; i++) { const y = top * i / 6; P.push([w + wob * Math.sin(i * 1.7), y]); }
  for (let i = 1; i < 16; i++) { const a = i / 16 * Math.PI, rr = 1 + 0.1 * Math.sin(a) * Math.sin(a * 2); P.push([w / 2 + (w / 2) * Math.cos(a) * rr, top + w * 0.72 * Math.pow(Math.sin(a), 0.85)]); }
  for (let i = 5; i >= 1; i--) { const y = top * i / 6; P.push([-wob * Math.sin(i * 2.3), y]); }
  return P.map(([x, y]) => [x + lean * y, y]);
};
const lumpy = (w, peaks, end0, end1, n = 40) => {
  const P = [[0, 0], [w, 0], [w, end1]];
  for (let i = n - 1; i >= 1; i--) {
    const x = w * i / n; let y = Math.max(end0 + (end1 - end0) * x / w, 0);
    for (const [c, h, r] of peaks) { const q = (x - c) / r; if (Math.abs(q) < 1) y = Math.max(y, h * Math.pow(1 - q * q, 0.5)); }
    P.push([x, y]);
  }
  P.push([0, end0]); return P;
};
// the owls' wall, in two pieces in one frame (x from the wall's left end): the main wall, its top a melting edge, flat
// where they sit; and its left end, broken down in three steps with loose bricks on them, standing against it along a
// crack. That end is what gives way at the second owl's long hoot.
const OWLMAIN = [[0.155, 0], [0.745, 0], [0.745, 0.3], [0.737, 0.345], [0.72, 0.385], [0.697, 0.418], [0.672, 0.44], [0.647, 0.452], [0.625, 0.459], [0.585, 0.462], [0.545, 0.458], [0.5, 0.463], [0.45, 0.461], [0.4, 0.464], [0.35, 0.46], [0.3, 0.463], [0.25, 0.461], [0.215, 0.462], [0.2, 0.455], [0.185, 0.43], [0.165, 0.39], [0.175, 0.335], [0.157, 0.27], [0.17, 0.2], [0.155, 0.12], [0.167, 0.05]];
const OWLSTEP = [[0, 0], [0.155, 0], [0.167, 0.05], [0.155, 0.12], [0.17, 0.2], [0.157, 0.27], [0.175, 0.335], [0.135, 0.331], [0.108, 0.33], [0.104, 0.3], [0.101, 0.268], [0.075, 0.265], [0.052, 0.264], [0.049, 0.232], [0.046, 0.2], [0.02, 0.199], [0, 0.198]];
const OWLWALL_AT = [-0.5, 0.45], OWLWALL_YAW = 0.1;
// (the wall drawn 0.78 times that high, so the owls on it sit low enough that from the toy's own low cameras, close in
// front of the picture, not a feather of them is ever seen across its canvas)
const WALL_K = 0.78;
for (const P of [OWLMAIN, OWLSTEP]) for (const p of P) p[1] *= WALL_K;
const LATTICE = [[0, 0], [0.42, 0], [0.42, 0.49], [0.405, 0.515], [0.378, 0.51], [0.36, 0.545], [0.33, 0.553], [0.305, 0.59], [0.27, 0.6], [0.25, 0.64], [0, 0.64]];
const CORAL = [[0, 0], [0.36, 0], [0.36, 0.2], [0.354, 0.262], [0.34, 0.31], [0.322, 0.35], [0.298, 0.38], [0.27, 0.396], [0.24, 0.402], [0.02, 0.402], [0, 0.39]];
const BATTLE = (w, h) => { const P = [[0, 0], [w, 0], [w, h]]; const n = Math.round(w / 0.068); for (let i = n - 1; i >= 0; i--) { const x0 = w * i / n, x1 = w * (i + 1) / n, m0 = x0 + (x1 - x0) * 0.22, m1 = x0 + (x1 - x0) * 0.78; P.push([x1, h], [m1, h], [m1, h + 0.035], [m0, h + 0.035], [m0, h]); } P.push([0, h]); return P; };
const PIECES = [
  { key: 'peachA', pts: bullet(0.16, 0.86, -0.02, 0.004), u: -0.6, o: 0.15, yaw: 0.1, d: 0.07, pat: 'peach', side: '#cf9670', at: 0.16 },
  { key: 'peachB', pts: bullet(0.15, 0.72, 0.03, 0.004), u: -0.45, o: 0.21, yaw: 0.06, d: 0.07, pat: 'peach', side: '#cf9670', at: 0.22 },
  { key: 'peachC', pts: bullet(0.13, 0.57, 0.0, 0.003), u: -0.73, o: 0.27, yaw: 0.22, d: 0.06, pat: 'peach', side: '#cf9670', at: 0.28 },
  { key: 'lattice', pts: LATTICE, u: -0.08, o: 0.17, yaw: 0, d: 0.05, pat: 'lattice', side: '#cbc4b4', at: 0.2 },
  { key: 'starA', pts: bullet(0.17, 0.66, 0.0, 0.003), u: 0.21, o: 0.12, yaw: -0.05, d: 0.06, pat: 'star', side: '#c08a92', at: 0.24 },
  { key: 'starB', pts: bullet(0.14, 0.52, 0.025, 0.003), u: 0.36, o: 0.17, yaw: -0.12, d: 0.06, pat: 'star', side: '#c08a92', at: 0.3 },
  { key: 'owlwall', pts: OWLMAIN, frame: OWLWALL_AT, yaw: OWLWALL_YAW, d: 0.075, pat: 'pink', side: '#b57d82', at: 0.38 },
  { key: 'owlstep', pts: OWLSTEP, frame: OWLWALL_AT, yaw: OWLWALL_YAW, d: 0.075, pat: 'pink', side: '#b57d82', at: 0.4, alone: true },
  { key: 'coral', pts: CORAL, u: 0.56, o: 0.34, yaw: -0.35, d: 0.06, pat: 'coral', side: '#c75a44', at: 0.42 },
  { key: 'rock', pts: lumpy(0.6, [[0.1, 0.255, 0.1], [0.25, 0.357, 0.13], [0.41, 0.306, 0.11], [0.53, 0.221, 0.08]], 0.11, 0.1), u: 0.44, o: 0.68, yaw: -0.18, d: 0.12, pat: 'rock', side: '#8a6a60', at: 0.48 },
  { key: 'whiteF', pts: BATTLE(0.34, 0.3), u: -0.72, o: 0.68, yaw: 0.15, d: 0.05, pat: 'white', side: '#cfc8b8', at: 0.54 },
  { key: 'whiteS', pts: BATTLE(0.22, 0.3), u: -0.895, o: 0.53, yaw: 0.15 + Math.PI / 2, d: 0.05, pat: 'white', side: '#cfc8b8', at: 0.6 },
];
// the ground: a ragged sheet of his sage from the foot of the wall out, only as far as the ruin needs
const GROUND_U = [-0.95, 0.92], GROUND_O = [0.03, 0.88];
const PLANTS = [[0.74, 0.86, 0.075], [-0.38, 0.92, 0.065], [0.02, 0.98, 0.06], [-0.9, 0.36, 0.07], [0.86, 0.5, 0.06]];
// where the owls sit on their wall (x along it, from its left end), and which way they face (yaw: 0 out into the room)
const PERCH = [{ x: 0.265, yaw: 0.3 }, { x: 0.535, yaw: -0.3 }];      // (side by side, with air between them, as on the page)

// ---------------------------------------------------------------- the faces: his patterns, on a canvas
function face(g, pc, P, pat, R) {
  const [rx, ry, , rh] = pc.rect, toPx = ([x, y]) => [rx + 4 + x * PPM, ry + 4 + (rh - 8) - y * PPM];
  const path = () => { g.beginPath(); P.forEach((p, i) => { const [x, y] = toPx(p); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); g.closePath(); };
  const W = pc.w * PPM, H = pc.h * PPM, x0 = rx + 4, yb = ry + rh - 4;
  // (the rect round it in the edge's own dark, so its border never bleeds a light colour into the line)
  g.fillStyle = INK; g.fillRect(rx, ry, pc.rect[2], rh);
  g.save(); path(); g.clip();
  const bricks = (bw, bh, fills, mortar, lw, outline = null) => {
    let row = 0;
    for (let y = yb; y > yb - H - bh; y -= bh, row++) for (let x = x0 - (row % 2 ? bw / 2 : 0); x < x0 + W; x += bw) {
      g.fillStyle = fills[Math.floor(R() * fills.length)]; g.fillRect(x, y - bh, bw, bh);
      if (outline) { g.strokeStyle = outline; g.lineWidth = lw; g.strokeRect(x + lw / 2, y - bh + lw / 2, bw - lw, bh - lw); }
    }
    if (mortar) { g.strokeStyle = mortar; g.lineWidth = lw; row = 0; for (let y = yb; y > yb - H - bh; y -= bh, row++) { g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + W, y); g.stroke(); for (let x = x0 - (row % 2 ? bw / 2 : 0); x < x0 + W; x += bw) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - bh); g.stroke(); } } }
  };
  if (pat === 'peach') bricks(18, 8, ['#e8b48a', '#ebba92', '#e3ad84', '#efc29c'], null, 1.3, '#b06f4b');
  else if (pat === 'pink') bricks(22, 9, ['#c88c90', '#cd9397', '#c3858a', '#d29ba0', '#bf8186'], '#e7c3c2', 1.6);
  else if (pat === 'coral') bricks(20, 9, ['#de6c53', '#e2765c', '#d9654d', '#e5806a'], '#f2a891', 1.5);
  else if (pat === 'star') {
    g.fillStyle = '#d7a2a9'; g.fillRect(x0, yb - H, W, H);
    const s = 26, star = (cx, cy, r) => { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + TAU / 32, q = i % 2 ? r * 0.55 : r; g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } g.closePath(); };
    for (let j = 0; j * s < H + s; j++) for (let i = -1; i * s < W + s; i++) {
      const cx = x0 + i * s + (j % 2 ? s / 2 : 0), cy = yb - j * s;
      star(cx, cy, 10.5); g.fillStyle = '#f3ede4'; g.fill(); g.strokeStyle = '#7e3236'; g.lineWidth = 1.5; g.stroke();
      g.beginPath(); g.arc(cx, cy, 2.4, 0, TAU); g.fillStyle = '#b48a3c'; g.fill();
      g.beginPath(); g.arc(cx + s / 2, cy - s / 2, 1.9, 0, TAU); g.fillStyle = '#c69e4e'; g.fill();
    }
  } else if (pat === 'lattice') {
    g.fillStyle = '#ece6d7'; g.fillRect(x0, yb - H, W, H);
    const s = 24, h3 = s * Math.sqrt(3) / 2;
    g.strokeStyle = '#3a3331'; g.lineWidth = 1.4;
    for (let k = -40; k < 60; k++) for (const a of [0, Math.PI / 3, 2 * Math.PI / 3]) { const c = Math.cos(a), sn = Math.sin(a), ox = x0 + W / 2 + (-sn) * k * h3, oy = yb - H / 2 + c * k * h3; g.beginPath(); g.moveTo(ox - c * 900, oy - sn * 900); g.lineTo(ox + c * 900, oy + sn * 900); g.stroke(); }
    // small dark six-pointed stars at the crossings, gold in their hearts
    for (let j = 0; j * h3 < H + h3; j++) for (let i = -1; i * s < W + s; i++) {
      const cx = x0 + W / 2 + (i - Math.round(W / 2 / s)) * s + (j % 2 ? s / 2 : 0), cy = yb - j * h3;
      g.beginPath(); for (let q = 0; q < 12; q++) { const a = q / 12 * TAU + Math.PI / 6, r = q % 2 ? 2.6 : 5.6; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.fillStyle = '#2f2826'; g.fill();
      g.beginPath(); g.arc(cx, cy, 1.4, 0, TAU); g.fillStyle = '#c8a24e'; g.fill();
    }
  } else if (pat === 'rock') {
    g.fillStyle = '#a7887c'; g.fillRect(x0, yb - H, W, H);
    // his rocks are streaked up their faces, dark and pale, following the lumps
    for (let i = 0; i < 160; i++) {
      const x = x0 + R() * W, len = 20 + R() * 60, y = yb - R() * H * 0.9, dark = R() < 0.55;
      g.strokeStyle = dark ? `rgba(110,80,70,${0.35 + 0.3 * R()})` : `rgba(214,190,176,${0.3 + 0.3 * R()})`; g.lineWidth = 1.2 + R() * 2.4; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (R() - 0.5) * 10, y - len / 2, x + (R() - 0.5) * 14, y - len); g.stroke();
    }
    // and the hollows between the lumps a little darker, down from the top
    g.globalAlpha = 0.25; g.fillStyle = '#6e5148'; for (const c of [0.17, 0.33, 0.47]) { g.beginPath(); g.ellipse(x0 + c * PPM, yb - H * 0.55, 9, H * 0.45, 0, 0, TAU); g.fill(); } g.globalAlpha = 1;
  } else if (pat === 'white') {
    g.fillStyle = '#efe9dc'; g.fillRect(x0, yb - H, W, H);
    // white tiles in a grid, each with a blue lozenge; the battlements and a band of lapis with a gold scroll at the top
    const s = 20; g.strokeStyle = '#bdb6a6'; g.lineWidth = 1;
    for (let y = yb; y > yb - H; y -= s) for (let x = x0; x < x0 + W; x += s) { g.strokeRect(x, y - s, s, s); const cx = x + s / 2, cy = y - s / 2; g.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + TAU / 32, q = i % 2 ? 3.6 : 7.2; g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } g.closePath(); g.fillStyle = '#2d4b9b'; g.fill(); g.beginPath(); g.arc(cx, cy, 1.5, 0, TAU); g.fillStyle = '#efe9dc'; g.fill(); }
    // (above the band, the battlements: plain white)
    const by = yb - 0.3 * PPM, bh = 0.06 * PPM;
    g.fillStyle = '#efe9dc'; g.fillRect(x0, yb - H - 4, W, by - (yb - H - 4));
    g.fillStyle = '#26428f'; g.fillRect(x0, by, W, bh);
    g.strokeStyle = '#d2a84f'; g.lineWidth = 2;
    for (let x = x0 - 10; x < x0 + W + 10; x += 22) { g.beginPath(); g.moveTo(x, by + bh * 0.55); g.bezierCurveTo(x + 6, by + bh * 0.1, x + 12, by + bh * 0.1, x + 11, by + bh * 0.5); g.bezierCurveTo(x + 10, by + bh * 0.9, x + 17, by + bh * 0.9, x + 22, by + bh * 0.55); g.stroke(); g.beginPath(); g.arc(x + 11, by + bh * 0.5, 2.2, 0, TAU); g.fillStyle = '#e9d9b4'; g.fill(); }
  }
  // wear: where the face has come away, the darker core under it, its broken edge in his line; and a crack or two
  if (pat === 'peach' || pat === 'pink' || pat === 'coral' || pat === 'star') {
    const under = { peach: '#c58f6a', pink: '#a87378', coral: '#b8533f', star: '#b98189' }[pat], n = 1 + Math.floor(R() * 2.4);
    for (let i = 0; i < n; i++) {
      const cx = x0 + W * (0.2 + 0.6 * R()), cy = yb - H * (0.15 + 0.6 * R()), r = 6 + R() * Math.min(W, H) * 0.12;
      g.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU, q = r * (0.6 + 0.5 * R()); g.lineTo(cx + Math.cos(a) * q * 1.2, cy + Math.sin(a) * q * 0.8); } g.closePath();
      g.fillStyle = under; g.fill(); g.strokeStyle = 'rgba(42,28,24,0.75)'; g.lineWidth = 1.3; g.stroke();
    }
    for (let i = 0; i < 2; i++) {
      let x = x0 + W * (0.15 + 0.7 * R()), y = yb - H * (0.55 + 0.4 * R()); g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (R() - 0.5) * 10; y += 5 + R() * 8; g.lineTo(x, y); }
      g.strokeStyle = 'rgba(42,28,24,0.7)'; g.lineWidth = 1.2; g.stroke();
    }
  }
  g.restore();
  // the line round it
  path(); g.strokeStyle = INK; g.lineWidth = 3.4; g.lineJoin = 'round'; g.stroke();
}

// The ground: his sage, thick with fine grass strokes, a darker green in tufts; its edge broken, stroke by stroke.
function* ground(g, rect, R) {
  const [rx, ry, rw, rh] = rect, W = (GROUND_U[1] - GROUND_U[0]), D = GROUND_O[1] - GROUND_O[0];
  const edge = (x, y) => {      // >0 inside: a lobed outline, round the ruin, deeper at the back
    const u = x / W * 2 - 1, v = y / D * 2 - 1, a = Math.atan2(v, u), r = Math.hypot(u * 1.0, v * 1.0);
    const e = 0.93 + 0.05 * Math.sin(a * 3 + 1.1) + 0.035 * Math.sin(a * 7 + 0.4) + 0.02 * Math.sin(a * 13 + 2.0);
    return (v < -0.2 ? Math.max(e - r, 0.92 - Math.abs(u)) : e - r);
  };
  const toPx = (x, y) => [rx + x * PPG, ry + (D - y) * PPG];
  const img = g.createImageData(rw, rh);
  for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) {
    if (i === 0 && j % 20 === 19) yield 'ground rows';
    const x = i / PPG, y = D - j / PPG, e = edge(x, y), o = (j * rw + i) * 4, n = R();
    img.data[o] = 112 + n * 9; img.data[o + 1] = 130 + n * 9; img.data[o + 2] = 96 + n * 8;
    img.data[o + 3] = e > 0.012 ? 255 : e > -0.02 && n < (e + 0.02) / 0.032 ? 255 : 0;
  }
  // (through a canvas of its own: putImageData ignores the scale a phone's half-size sheet is drawn at)
  const off = document.createElement('canvas'); off.width = rw; off.height = rh; off.getContext('2d').putImageData(img, 0, 0); g.drawImage(off, rx, ry);
  return { edge, toPx, W, D };
}
function* grass(g, G, R) {
  const { edge, toPx, W, D } = G;
  const cols = ['#647552', '#6e7f5b', '#586948', '#8a9a74', '#7f8f69', '#4d5e3e', '#647552'];
  for (let i = 0; i < 4200; i++) {
    const x = R() * W, y = R() * D; if (edge(x, y) < 0.035) continue;
    const [px, py] = toPx(x, y), len = 3 + R() * 6, a = -Math.PI / 2 + (R() - 0.5) * 1.1;
    g.strokeStyle = cols[Math.floor(R() * cols.length)]; g.lineWidth = 0.8 + R() * 0.8; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len); g.stroke();
    if (i % 350 === 349) yield 'grass';
  }
  // tufts of a darker green, and a scatter of tiny pale flowers, as on his ground
  for (let i = 0; i < 90; i++) {
    const x = R() * W, y = R() * D; if (edge(x, y) < 0.03) continue;
    const [px, py] = toPx(x, y); g.strokeStyle = R() < 0.5 ? '#4f5c40' : '#5c6a48'; g.lineWidth = 1.2;
    for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.28; g.beginPath(); g.moveTo(px, py); g.lineTo(px + Math.cos(a) * 9, py + Math.sin(a) * 9); g.stroke(); }
    if (R() < 0.4) { g.beginPath(); g.arc(px + (R() - 0.5) * 8, py - 8, 1.6, 0, TAU); g.fillStyle = R() < 0.5 ? '#e7dcc6' : '#d9806a'; g.fill(); }
  }
}
// a small plant of his ground, a rosette of pointed leaves and three small red flowers (its root at the foot of the cell)
function plant(g, [rx, ry, rw, rh], R) {
  const cx = rx + rw / 2, by = ry + rh - 3;
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.3 + (R() - 0.5) * 0.1, len = rh * (0.45 + 0.35 * Math.cos((i - 4) * 0.3)) * (0.85 + 0.2 * R()), ex = cx + Math.cos(a) * len, ey = by + Math.sin(a) * len;
    const nx = -Math.sin(a), ny = Math.cos(a), wd = 5 + R() * 2;
    g.beginPath(); g.moveTo(cx, by); g.quadraticCurveTo((cx + ex) / 2 + nx * wd, (by + ey) / 2 + ny * wd, ex, ey); g.quadraticCurveTo((cx + ex) / 2 - nx * wd, (by + ey) / 2 - ny * wd, cx, by);
    g.fillStyle = i % 2 ? '#3f5b3c' : '#4a6844'; g.fill(); g.strokeStyle = '#1f2a1c'; g.lineWidth = 1.2; g.stroke();
  }
  for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * 0.55, len = rh * 0.62; g.beginPath(); g.arc(cx + Math.cos(a) * len, by + Math.sin(a) * len, 5, 0, TAU); g.fillStyle = '#cf5a3f'; g.fill(); g.strokeStyle = '#5a1f16'; g.lineWidth = 1.2; g.stroke(); }
}

// ---------------------------------------------------------------- shapes into geometry
const _pm = new THREE.Matrix4(), _pq = new THREE.Quaternion(), _pv = new THREE.Vector3(), _ps = new THREE.Vector3(1, 1, 1), _py = new THREE.Vector3(0, 1, 0), _px = new THREE.Vector3(1, 0, 0);
const pieceMatrix = (pc, into = new THREE.Matrix4()) => pc.frame ? into.compose(_pv.set(pc.frame[0], 0, pc.frame[1]), _pq.setFromAxisAngle(_py, pc.yaw), _ps) : into.compose(_pv.set(pc.u, 0, pc.o), _pq.setFromAxisAngle(_py, pc.yaw), _ps).multiply(_pm.makeTranslation(-pc.w / 2, 0, 0));
// One wall: its outline cut flat and given its depth; the faces take its patch of the canvas, the sides its side colour.
function wallGeo(pc, TW, TH, M = pieceMatrix(pc)) {
  const sh = new THREE.Shape(pc.pts.map(([x, y]) => new THREE.Vector2(x, y)));
  let g = new THREE.ExtrudeGeometry(sh, { depth: pc.d, bevelEnabled: false, curveSegments: 1 });
  g = g.index ? g.toNonIndexed() : g;
  g.translate(0, 0, -pc.d / 2); g.computeVertexNormals();
  const n = g.attributes.position.count, P = g.attributes.position, N = g.attributes.normal, uv = new Float32Array(n * 2), col = new Float32Array(n * 3), ink = new Float32Array(n * 3);
  const [rx, ry, , rh] = pc.rect, sw = pc.swatch, sc = new THREE.Color(pc.side);
  for (let i = 0; i < n; i++) {
    const cap = Math.abs(N.getZ(i)) > 0.9;
    if (cap) { uv[i * 2] = (rx + 4 + P.getX(i) * PPM) / TW; uv[i * 2 + 1] = 1 - (ry + (rh - 4) - P.getY(i) * PPM) / TH; col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = 1; }
    else { uv[i * 2] = (sw[0] + 6) / TW; uv[i * 2 + 1] = 1 - (sw[1] + 6) / TH; col[i * 3] = sc.r; col[i * 3 + 1] = sc.g; col[i * 3 + 2] = sc.b; }
    ink[i * 3] = 0; ink[i * 3 + 1] = pc.at + 0.04 * P.getY(i); ink[i * 3 + 2] = 0;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aInk', new THREE.BufferAttribute(ink, 3));
  g.applyMatrix4(M);
  return g;
}
function groundGeo(rect, TW, TH) {
  const nu = 30, no = 16, W = GROUND_U[1] - GROUND_U[0], D = GROUND_O[1] - GROUND_O[0], pos = [], nor = [], uv = [], col = [], ink = [];
  const [rx, ry, , rh] = rect, vert = (i, j) => {
    const x = W * i / nu, y = D * j / no; pos.push(GROUND_U[0] + x, GROUND, GROUND_O[0] + y); nor.push(0, 1, 0);
    uv.push((rx + x * PPG) / TW, 1 - (ry + (D - y) * PPG) / TH); col.push(0.8, 0.84, 0.8); ink.push(0, 0.02 + 0.16 * y / D + 0.04 * Math.abs(x / W - 0.5), 0);
  };
  for (let j = 0; j < no; j++) for (let i = 0; i < nu; i++) { vert(i, j); vert(i + 1, j + 1); vert(i + 1, j); vert(i, j); vert(i, j + 1); vert(i + 1, j + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aInk', new THREE.Float32BufferAttribute(ink, 3));
  return g;
}
// a plant: two of its cards crossed, standing on the ground
function plantGeo(rect, TW, TH, [u, o, h], at, turn) {
  const pos = [], uv = [], col = [], ink = [], nor = [], [rx, ry, rw, rh] = rect, w = h * rw / rh;
  for (const a of [turn, turn + Math.PI / 2]) {
    const c = Math.cos(a) * w / 2, s = Math.sin(a) * w / 2, q = [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]];
    for (const [sx, sy] of q) { pos.push(u + c * sx, GROUND + sy * h - 0.002, o + s * sx); uv.push((rx + (sx * 0.5 + 0.5) * rw) / TW, 1 - (ry + rh - sy * rh) / TH); col.push(1, 1, 1); ink.push(2, at, 0); nor.push(0, 1, 0); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aInk', new THREE.Float32BufferAttribute(ink, 3));
  return g;
}
function mergeAll(list) {
  let n = 0; for (const g of list) n += g.attributes.position.count;
  const out = new THREE.BufferGeometry();
  for (const [name, sz] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3], ['aInk', 3]]) { const a = new Float32Array(n * sz); let o = 0; for (const g of list) { a.set(g.attributes[name].array, o); o += g.attributes[name].array.length; } out.setAttribute(name, new THREE.BufferAttribute(a, sz)); }
  for (const g of list) g.dispose();
  return out;
}

// The outline's top at x (the highest point of the outline over it), for standing things on a wall.
function topAt(P, x) { let best = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) { const y = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); if (y > best) best = y; } } return best; }

// ---------------------------------------------------------------- the owls' and lizards' times
// The owls: [appears, takes off, lands]; where each comes out (beside the frame, at its own height in the picture).
const OWL_T = [{ show: 1.5, go: 1.5, land: 3.05 }, { show: 2.0, go: 2.0, land: 3.6 }];
// The hoots: [owl, when, how long, loud]. The first asks, twice; the second answers, four short and one long.
const HOOTS = [[0, 4.3, 0.34, 1], [0, 4.85, 0.46, 1], [1, 6.05, 0.2, 0.85], [1, 6.4, 0.2, 0.85], [1, 6.75, 0.2, 0.9], [1, 7.1, 0.22, 0.9], [1, 7.5, 0.8, 1]];
const PIC = [8.3, 9.45];      // both look up at the picture, then back
const IDLE0 = 10, IDLE = 9;   // then, while you keep looking: a loop
// The lizards on the rock's face: [time, x, y (on the face), yaw (pi: straight up)]; a dash between one and the next.
const LIZ_MAIN = [
  [[0, 0.43, 0.1, Math.PI + 0.45], [3.4, 0.43, 0.1, Math.PI + 0.45], [3.75, 0.34, 0.245, Math.PI + 0.3], [5.9, 0.34, 0.245, Math.PI + 0.3], [6.12, 0.3, 0.27, Math.PI - 0.2]],
  [[0, 0.15, 0.065, Math.PI - 0.55], [5.0, 0.15, 0.065, Math.PI - 0.55], [5.3, 0.2, 0.16, Math.PI - 0.35], [9.0, 0.2, 0.16, Math.PI - 0.35], [9.3, 0.14, 0.215, Math.PI + 0.4]],
];
const LIZ_IDLE = [
  [[0, 0.3, 0.27, Math.PI - 0.2], [2.0, 0.3, 0.27, Math.PI - 0.2], [2.3, 0.38, 0.19, 0.9], [6.5, 0.38, 0.19, 0.9], [6.85, 0.3, 0.27, Math.PI - 0.2]],
  [[0, 0.14, 0.215, Math.PI + 0.4], [3.5, 0.14, 0.215, Math.PI + 0.4], [3.8, 0.21, 0.14, Math.PI - 0.4], [7.5, 0.21, 0.14, Math.PI - 0.4], [7.8, 0.14, 0.215, Math.PI + 0.4]],
];
// (the routes were laid out on a rock 1/0.85 as high: their heights are scaled to it)
for (const R of [...LIZ_MAIN, ...LIZ_IDLE]) for (const p of R) p[2] *= 0.85;
const LIZ_PUSH = [[4.4, 0.32], [4.75, 0.32], [8.65, 0.3]], LIZ_PUSH2 = [[6.0, 0.3], [6.35, 0.3]], LIZ_PUSH_IDLE = [[[4.0, 0.3], [4.35, 0.3]], [[5.4, 0.3]]];
const IDLE_HOOTS = [2.6, 2.95];
const STEP_LAND = 0.6;      // (the wall's broken end lands this long after the long hoot begins)
const BLINK = [[3.75, 5.7, 7.95, 9.95], [4.25, 6.0, 8.05, 10.2]], BLINK_IDLE = [[0.8, 4.2, 7.5], [1.2, 5.0, 8.2]];
const crossed = (a, b, x) => a < x && b >= x;      // (a moment x passed between two clocks)
const LIZ_S = 0.8, LIZ_STRIDE = 0.05, OWL_S = 1.15;

lifeFor(92975, {
  title: /^King Anushirwan and the Owls/,
  word: 'listen',
  stage: { out: 1.3, half: 1.4, cam: { dist: 2.7, height: 1.2, side: 0.14, fov: 52, lookU: -0.02, lookOut: 0.5, lookH: 0.95, floorOut: 1.25 } },
  wake: 2.4, ret: 2.0,

  // The build is done a little at a time, in slices between frames (the faces' canvas, the ground's grass, the owls'
  // feathers), from when the toy comes into the next room; a look that comes before it is done waits for it with the
  // picture still, and the show's clock starts when it is ready. Only a test finishes it at once (finish()).
  build(L) {
    this.done = false; this.ready = false; this.stepMs = [];
    const job = this.job = this.make(L);
    let end = 0, frame = 16;
    const step = () => {
      if (this.job !== job || this.done) return;
      const t0 = performance.now(); if (end && t0 - end > 8) frame = frame * 0.8 + Math.min(200, t0 - end) * 0.2;
      const cap = this.hurry ? Math.max(10, frame * 0.6) : Math.min(10, Math.max(3, frame * 0.12));
      let r; do { const q0 = performance.now(); r = job.next(); const q = performance.now() - q0; if (q > (this.worst || 0)) { this.worst = q; this.worstAt = r.value || this.lastLabel || '?'; } this.lastLabel = r.value; } while (!r.done && performance.now() - t0 < cap);
      end = performance.now(); this.stepMs.push(end - t0);
      if (r.done) this.finished(L); else next();
    };
    const ch = typeof MessageChannel === 'function' ? new MessageChannel() : null, next = ch ? () => ch.port2.postMessage(0) : () => setTimeout(step, 0);
    if (ch) ch.port1.onmessage = step;
    this.finish = () => { if (this.done) return; let r; do r = job.next(); while (!r.done); this.finished(L); };
    next();
  },
  finished(L) {
    this.done = true; this.ready = true; this.stage.visible = false;
    const G = L.k && L.k.G, r = G && G.renderer;
    if (r && r.compileAsync && G.camera && L.group) {
      const was = [L.group.visible, this.stage.visible]; L.group.visible = this.stage.visible = true;
      const p = G.warm ? G.warm(L.group) : r.compileAsync(L.group, G.camera, G.scene);
      if (p && p.then) { this.ready = false; const ok = () => { this.ready = true; }; p.then(ok, ok); setTimeout(ok, 2500); }
      [L.group.visible, this.stage.visible] = was;
    }
  },
  *make(L) {
    const P = L.pal, R = mulberry(92975), c = (h, a = 0.1) => P.near(h, a);
    const stage = this.stage = new THREE.Group(); stage.name = 'ruin'; stage.visible = false;
    L.floor(0, 0, stage.position); stage.rotation.y = L.yawOut; stage.scale.setScalar(SCALE); L.group.add(stage);
    // ---- the faces' canvas: each wall's patch, packed on shelves; the ground; the plants; the sides' colours
    const TW = 1024, TH = 1024, S = LOWMEM ? 0.5 : 1;
    let sx = 0, sy = 0, shelf = 0;
    const place = (w, h) => { if (sx + w > TW) { sx = 0; sy += shelf + 2; shelf = 0; } const r = [sx, sy, w, h]; sx += w + 2; shelf = Math.max(shelf, h); return r; };
    const gw = Math.ceil((GROUND_U[1] - GROUND_U[0]) * PPG), gh = Math.ceil((GROUND_O[1] - GROUND_O[0]) * PPG);
    const gRect = place(gw, gh);
    for (const pc of PIECES) { pc.w = Math.max(...pc.pts.map(p => p[0])) + 0.0001; pc.h = Math.max(...pc.pts.map(p => p[1])); pc.minX = Math.min(...pc.pts.map(p => p[0])); }
    // (a leaning wall's outline starts left of 0 or runs past w: its patch covers its whole width)
    for (const pc of PIECES) { const lo = Math.min(0, pc.minX); if (lo < 0) { pc.pts = pc.pts.map(([x, y]) => [x - lo, y]); pc.w -= lo; } }
    for (const pc of [...PIECES].sort((a, b) => b.h - a.h)) pc.rect = place(Math.ceil(pc.w * PPM) + 8, Math.ceil(pc.h * PPM) + 8);
    const plantRects = PLANTS.map(() => place(64, 96));
    for (const pc of PIECES) pc.swatch = place(12, 12);
    const cv = document.createElement('canvas'); cv.width = TW * S; cv.height = TH * S; const g = cv.getContext('2d'); g.scale(S, S);
    yield 'canvas';
    for (const pc of PIECES) { face(g, pc, pc.pts, pc.pat, R); g.fillStyle = pc.side; g.fillRect(pc.swatch[0], pc.swatch[1], 12, 12); yield 'face ' + pc.key; }
    const GR = yield* ground(g, gRect, R); yield 'ground';
    yield* grass(g, GR, R);
    plantRects.forEach(r => plant(g, r, R)); yield 'plants';
    const tex = this.tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
    const rr = L.k && L.k.G && L.k.G.renderer; if (rr && rr.initTexture) { yield 'tex'; rr.initTexture(tex); }
    yield 'upload faces';
    // ---- the ruin and its ground: one mesh
    const geos = [groundGeo(gRect, TW, TH)];
    for (const pc of PIECES) { if (!pc.alone) geos.push(wallGeo(pc, TW, TH)); yield 'wall ' + pc.key; }
    PLANTS.forEach((p, i) => geos.push(plantGeo(plantRects[i], TW, TH, p, 0.85 + 0.05 * i, i * 1.3)));
    const setMat = this.setMat = pagePaint(tex, { glow: 0.62, edge: 1, soak: SOAK });
    const ruin = this.ruin = new THREE.Mesh(mergeAll(geos), setMat); ruin.name = 'ruin-walls';
    ruin.renderOrder = 5; L.add(ruin, stage);
    // the broken stepped end of the owls' wall, a mesh of its own (the same material) that tips over: made about the
    // foot of its face, the line it falls forward over
    const sp = PIECES.find(q => q.key === 'owlstep');
    const step = this.step = new THREE.Mesh(wallGeo(sp, TW, TH, new THREE.Matrix4().makeTranslation(0, 0, -sp.d / 2)), setMat); step.name = 'ruin-step';
    step.renderOrder = 5; step.matrixAutoUpdate = false; this.stepBase = pieceMatrix(sp, new THREE.Matrix4()).multiply(new THREE.Matrix4().makeTranslation(0, 0, sp.d / 2)); this.stepSp = sp;
    step.matrix.copy(this.stepBase); L.add(step, stage);
    yield 'ruin';
    // ---- the creatures' atlas, and the owls, the lizards and the loose bricks: one rig
    const atlas = creatures(); yield 'atlas'; if (rr && rr.initTexture) { rr.initTexture(atlas); }
    yield 'upload atlas';
    const oa = owlGeos(c, { seed: 1, tone: 1, soak: OWL_T[0].show, grp: 1 }); yield 'owl a';
    const ob = owlGeos(c, { seed: 2, tone: 1.08, soak: OWL_T[1].show, grp: 2 }); yield 'owl b';
    const lz = lizardGeos(c, { soak: 0.98, grp: 3 }); yield 'lizards';
    // the loose bricks: big, his peach and coral (they fall onto the sage, where they show), a white tile's chip, and his
    // pink for the old ones lying about; and a puff of paint dust, a pale round card
    const BIG = { w: 0.08, h: 0.034, d: 0.045 };
    const bricks = [brickGeo(c('#e9ad7e', 0.05), { ...BIG, soak: 0.5 }), brickGeo(c('#dc6a4f', 0.05), { ...BIG, soak: 0.52 }), brickGeo(c('#ece5d6', 0.05), { w: 0.034, h: 0.014, d: 0.03, soak: 0.36 }), brickGeo(c('#c88b8f', 0.05), { soak: 0.4 })];
    { const G = new Ink(); ribbon(G, [V(0, -1, 0), V(0, 1, 0)], 1, V(0, 0, 1), NC.dot, c('#d6bfa2', 0.05), { v: [0.25, 0.75] }); bricks.push(soakAt(G.geo(), -1, 0)); }
    const list = [oa.body, oa.head, oa.wingR, oa.wingL, oa.tail, oa.lid, ob.body, ob.head, ob.wingR, ob.wingL, ob.tail, ob.lid, ...lizardList(lz), ...bricks];
    let verts = 0; for (const q of list) verts += q.attributes.position.count;
    const rigMat = this.rigMat = pagePaint(atlas, { glow: 0.55, edge: 0.84, soak: 0.45, flat: 0.68 });
    const rig = this.rig = L.rig(112, verts + 64, rigMat); rig.mesh.name = 'ruin-creatures'; rig.mesh.renderOrder = 5;
    stage.add(rig.mesh);      // (guarded already: L.rig put it through L.add)
    const id = list.map(q => rig.geo(q)); yield 'rig';
    for (const q of list) q.dispose();
    const owl = k => { const o = k * 6; return { body: rig.add(id[o]), head: rig.add(id[o + 1]), wing: [rig.add(id[o + 2]), rig.add(id[o + 3])], tail: rig.add(id[o + 4]), lid: [rig.add(id[o + 5]), rig.add(id[o + 5])] }; };
    this.owls = [owl(0), owl(1)]; this.op = [owlPose(), owlPose()];
    this.lz = [lizardParts(i => rig.add(id[12 + i])), lizardParts(i => rig.add(id[12 + i]))]; this.lp = [lizardPose(), lizardPose()];
    // ---- where things stand: the perches, the rock's face, the loose bricks and where they fall to
    const byKey = {}; for (const pc of PIECES) byKey[pc.key] = pc;
    const wallM = pc => pieceMatrix(pc, new THREE.Matrix4());
    const ow = byKey.owlwall, owM = wallM(ow);
    this.perch = PERCH.map(p => ({ at: V(p.x, topAt(ow.pts, p.x), 0).applyMatrix4(owM), yaw: ow.yaw + p.yaw }));
    const rk = byKey.rock; this.face = wallM(rk).multiply(new THREE.Matrix4().makeTranslation(0, 0, rk.d / 2 + 0.001)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2));
    this.ident = new THREE.Matrix4();
    // where the owls come out: beside the frame, a little below its foot and half a metre clear of its sides
    const out = (L.hw + L.fw + 0.5) / SCALE, h0 = (L.rail - L.y - 0.15) / SCALE;
    // (one out of each side of the frame: the first from the left, the second from the right)
    this.door = [V(-out, h0, 0.14), V(out + 0.03, h0 + 0.03, 0.16)];
    const pa = this.perch[0].at, pb = this.perch[1].at;
    this.paths = [
      // (each comes down beside the frame, close to the wall and well to the side of the picture, then in low along the
      // front of the ruin, below the wall's top, and hops up onto it: never in front of the canvas from any camera, the
      // toy's own low ones included. Going back, each takes the same way backwards.)
      flight([this.door[0], V(-0.62, 0.6, 0.27), V(-0.62, 0.3, 0.5), V(-0.44, 0.26, 0.55), V(pa.x - 0.08, pa.y - 0.05, pa.z + 0.1), pa], { closed: false }),
      flight([this.door[1], V(0.62, 0.8, 0.28), V(0.66, 0.46, 0.5), V(0.36, 0.26, 0.54), V(pb.x + 0.08, pb.y - 0.05, pb.z + 0.1), pb], { closed: false }),
    ];
    // the loose bricks: on the owls' wall's top and its steps, two chips at the lattice's broken corner; each falls
    // forward onto the sage, in front of the wall, where the look camera sees it land. And a few that fell long ago.
    const la = byKey.lattice, laM = wallM(la), wM = owM;
    const at = (M, x, y, z) => V(x, y, z).applyMatrix4(M);
    const F = this.falls = [], HB = [0.034, 0.034, 0.014, 0.022];
    const fall = (geo, from, yaw, t, vx, vz, vy, spin, restYaw) => F.push({ i: rig.add(id[22 + geo]), geo, from, yaw, t, v: V(vx, vy, vz), axis: V(R() - 0.5, R() - 0.5, R() - 0.5).normalize(), spin, restYaw, h: HB[geo] });
    const T5 = this.T5 = HOOTS[6][1], top = x => topAt(ow.pts, x);
    fall(0, at(wM, 0.655, top(0.655) + 0.018, 0.008), OWLWALL_YAW + 0.1, HOOTS[2][1] + 0.05, -0.12, 0.55, 0.26, 9, 0.6);
    fall(1, at(wM, 0.705, top(0.705) + 0.016, 0.004), OWLWALL_YAW - 0.3, HOOTS[3][1] + 0.05, -0.26, 0.42, 0.3, 11, -0.4);
    fall(0, at(wM, 0.14, 0.335 * WALL_K + 0.018, 0.008), OWLWALL_YAW + 0.05, HOOTS[4][1] + 0.05, -0.2, 0.5, 0.3, 10, 1.1);
    fall(2, at(laM, 0.39, 0.515 + 0.007, 0.012), 0.2, HOOTS[5][1] + 0.05, 0.12, 0.42, 0.25, 12, 0.3);
    // (on the steps, thrown off as the end gives way)
    fall(1, at(wM, 0.035, 0.198 * WALL_K + 0.018, 0.006), OWLWALL_YAW - 0.08, T5 + 0.12, -0.24, 0.75, 0.42, 8, -0.7);
    fall(0, at(wM, 0.04, 0.198 * WALL_K + 0.052, 0.0), OWLWALL_YAW + 0.3, T5 + 0.18, -0.3, 0.68, 0.5, 12, 1.4);
    fall(0, at(wM, 0.077, 0.265 * WALL_K + 0.018, 0.004), OWLWALL_YAW - 0.25, T5 + 0.24, -0.12, 0.8, 0.45, 7, 2.2);
    fall(2, at(laM, 0.355, 0.545 + 0.007, 0.008), -0.3, T5 + 0.36, 0.16, 0.36, 0.3, 13, 0.9);
    for (const f of F) this.land(f);
    // the puffs of dust: where each big brick lands, and two along the far edge of the fallen end
    const sd = sp.d, sH = 0.335 * WALL_K;
    const edge = q => V(q, sd, sH + 0.03).applyMatrix4(this.stepBase);
    this.puffs = [];
    // (t0, dt: what it is that lands begins to fall at t0 and lands dt later, on its own clock: twice as long with Reduce motion)
    const puff = (p, t0, dt, size) => { for (let j = 0; j < 4; j++) { const a = j / 4 * TAU + R() * 0.8; this.puffs.push({ i: rig.add(id[26]), p, t0, dt, a, size: size * (0.75 + 0.5 * R()), up: 0.5 + 0.6 * R() }); } };
    for (const f of F) if (f.geo < 2) puff(f.p1, f.t, f.t1, 0.017);
    puff(edge(0.04), T5, STEP_LAND, 0.024); puff(edge(0.13), T5, STEP_LAND + 0.03, 0.024);
    this.camL = V(); this.invS = new THREE.Matrix4();
    // (lying at the walls' feet from long ago)
    this.lying = [[3, -0.62, 0.36, 0.6], [3, 0.3, 0.5, 1.3], [3, -0.82, 0.48, 2.0], [3, 0.6, 0.58, 0.9]].map(([geo, u, o, yaw]) => ({ i: rig.add(id[22 + geo]), u, o, yaw }));
    for (const b of this.lying) rig.put(b.i, b.u, GROUND + 0.011, b.o, b.yaw, 0, 0, 1);
    for (const q of this.puffs) rig.show(q.i, false);
    this.Q = new THREE.Quaternion(); this.Q2 = new THREE.Quaternion(); this.E3 = new THREE.Euler(); this.M = new THREE.Matrix4(); this.v = V(); this.v2 = V(); this.s3 = V(1, 1, 1);
    this.lastT = -1; this.calm = false; this.lizOut = false;
    this.hideAll();
  },

  // A falling brick's whole flight, worked out once: it leaves at t, flies under gravity to the ground, bounces once,
  // a short slide, and lies still (yaw restYaw, flat).
  land(f) {
    const yr = GROUND + f.h / 2, vy = f.v.y, dy = f.from.y - yr;
    f.t1 = (vy + Math.sqrt(vy * vy + 2 * GRAV * dy)) / GRAV;                 // seconds in the air
    f.vl = Math.min(0.6, 0.22 * (GRAV * f.t1 - vy));                       // up again off the ground
    f.t2 = 2 * f.vl / GRAV;                                                 // the bounce
    f.p1 = V(f.from.x + f.v.x * f.t1, yr, f.from.z + f.v.z * f.t1);
    f.rest = V(f.p1.x + f.v.x * 0.45 * f.t2 + f.v.x * 0.05, yr, f.p1.z + f.v.z * 0.45 * f.t2 + f.v.z * 0.05);
    f.q0 = new THREE.Quaternion().setFromAxisAngle(_py, f.yaw); f.qr = new THREE.Quaternion().setFromAxisAngle(_py, f.restYaw + f.yaw);
    f.q1 = new THREE.Quaternion().setFromAxisAngle(f.axis, f.spin * f.t1).multiply(f.q0);
  },

  hideAll() {
    if (!this.done) return;
    this.stage.visible = false;
  },
  live() { return this.done === true && this.ready !== false; },
  start(L) { this.off = 0; this.shown = false; this.waited = !this.live(); this.hideAll(); this.lastT = -1; this.k0 = null; this.back0 = null; },
  back(L) { this.hurry = false; this.k0 = { t: L.t - (this.off || 0) }; this.back0 = null; },
  end() { this.hurry = false; this.hideAll(); },
  reset(L) { if (this.done === false && L && L.quiet) this.finish(); this.hideAll(); this.told = false; this.off = 0; },

  // (lizOut: the upper lizard is out in the building, src/escape/lizard.js; the show plays with the other alone)
  update(L, dt) {
    if (this.done === false && L.quiet) this.finish();
    if (!this.live() && !(L.quiet && this.done === true)) { this.hurry = L.phase !== 'return'; if (this.hurry) this.off = L.t; this.hideAll(); return; }
    this.hurry = false;
    const ret = L.phase === 'return';
    if (ret && !this.shown) { this.hideAll(); return; }
    const T = L.t - (this.off || 0);
    if (!ret) this.shown = true;
    if (ret && !this.k0) this.k0 = { t: T };
    const t = ret ? this.k0.t : T, r = ret ? L.r : 0, calm = L.calm;
    const lizOut = this.lizOut; this.lizOut = false;
    this.stage.visible = true;
    const U = this.setMat.userData.u, W = this.rigMat.userData.u;
    U.uT.value = t; W.uT.value = t;
    U.uGone.value = ret ? sm(r, 0.55, 1.9) : 0; W.uGone.value = U.uGone.value;
    // ---- the owls
    if (ret && !this.back0) this.back0 = this.op.map((P, k) => { const o = OWL_T[k]; return { yaw: P.yaw, on: t >= o.show, s0: t >= o.land ? 1 : t < o.go ? 0 : ease.inOut(ramp(t, o.go, o.land)) }; });
    for (let k = 0; k < 2; k++) {
      const P = this.op[k];
      if (ret) this.owlHome(L, k, t, r, P, calm); else this.owlAt(L, k, t, P, calm);
      poseOwl(this.rig, this.owls[k], P, this.ident);
      this.showOwl(k, P.show);
    }
    W.uGoneG.value.set(ret ? this.op[0].gone : 0, ret ? this.op[1].gone : 0, ret ? sm(r, 0.15, 0.75) : 0);
    // ---- the lizards
    for (let k = 0; k < 2; k++) {
      const on = !(k === 0 && lizOut);
      showLizard(this.rig, this.lz[k], on);
      if (!on) continue;
      const P = this.lp[k]; this.lizAt(k, t, P, calm);
      poseLizard(this.rig, this.lz[k], P, this.face);
    }
    // ---- the bricks
    for (const f of this.falls) this.brickAt(f, t, calm);
    this.stepAt(t, calm);
    this.puffsAt(L, t, calm);
    this.sounds(L, t, ret, calm);
    // (no caption over the show: it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    L.voice().place();
  },

  showOwl(k, on) { const O = this.owls[k]; this.rig.show(O.body, on); this.rig.show(O.head, on); this.rig.show(O.tail, on); if (!on) { for (const i of O.wing) this.rig.show(i, false); for (const i of O.lid) this.rig.show(i, false); } },

  // An owl in the show: out of the frame's side, the flight down and round, the landing, and then what it does on the wall.
  owlAt(L, k, t, P, calm) {
    const o = OWL_T[k], pr = this.perch[k], fl = this.paths[k];
    P.show = t >= o.show; P.s = OWL_S; P.roll = 0; P.bob = 0; P.puff = 0; P.tail = 0; P.headRoll = 0; P.headPitch = 0; P.blink = 0; P.wing = 0; P.flap = 0; P.lean = 0;
    P.gone = 0;
    const beat = calm ? 1.7 : 3.4, deep = calm ? 0.45 : 0.75;
    if (t < o.land) {
      // in the air: it comes out of the side of the frame already flying (the paint soaking into it as it comes), flies
      // down beside the frame, then in low, gliding on near-level wings, and hops up to land, its body upright
      const s = t < o.go ? 0 : ease.inOut(ramp(t, o.go, o.land)), q = ramp(t, o.go, o.land);
      fl.at(s, this.v); fl.dir(Math.min(0.999, Math.max(0.001, s)), this.v2);
      P.x = this.v.x; P.y = this.v.y; P.z = this.v.z;
      P.yaw = Math.atan2(this.v2.x, this.v2.z);
      const cruise = sm(t, o.go, o.go + 0.25) * (1 - sm(q, 0.78, 0.96));
      P.pitch = 1.05 * cruise - 0.25 * sm(q, 0.8, 0.97);
      P.headPitch = -P.pitch * 0.85;
      const low = sm(q, 0.4, 0.6);
      // (the last of it a glide and a hop, the wings held level: nothing of it rises toward the picture)
      P.flap = deep * (1 - 0.75 * low) * (1 - sm(q, 0.78, 0.92)) * Math.sin((t - o.show) * beat * TAU);
      P.wing = 0.1 * low * (1 - sm(q, 0.85, 0.98));
      P.fold = 0;
    } else {
      // on the wall: the landing's give, the wings folded away, settling
      const tl = t - o.land;
      P.x = pr.at.x; P.y = pr.at.y; P.z = pr.at.z;
      const yawPerch = pr.yaw;
      const fl0 = this.paths[k]; fl0.dir(0.999, this.v2); const yawIn = Math.atan2(this.v2.x, this.v2.z);
      P.yaw = yawIn + wrap(yawPerch - yawIn) * sm(tl, 0, 0.35);
      P.pitch = -0.25 * (1 - sm(tl, 0, 0.3)) + 0.06 * hump(tl, 0.15, 0.5);
      P.bob = -0.012 * hump(tl, 0, 0.3);
      P.fold = sm(tl, 0, 0.3); P.wing = 0;
      P.roll = 0.05 * Math.sin(tl * 9) * Math.exp(-tl * 3) * (calm ? 0.5 : 1);
      P.puff = 0.6 * hump(tl, 0.45, 0.95);
      this.perched(L, k, t, P, calm);
    }
  },
  // What each does on the wall, by the show's clock (and then the loop while you keep looking).
  perched(L, k, t, P, calm) {
    const o = OWL_T[k], A = k === 0, see = A ? 0.55 : -0.5, tl = t - o.land, sp = calm ? 2 : 1;
    // turned to the other, a little after landing
    let yaw = see * sm(tl, 0.45, 0.45 + 0.35 * sp), pitch = 0, roll = 0, puff = P.puff, tail = 0, blink = 0, lean = 0;
    // each hoot a held pose: the head thrust forward and down, the throat and breast out, the tail cocked up; in quickly,
    // held for the hoot, eased out
    for (const [who, at, d, loud] of HOOTS) if (who === k) { const h = sm(t, at - 0.12, at) * (1 - sm(t, at + d, at + d + 0.2)); puff += 1.5 * loud * h; pitch += 0.42 * h; lean += h; tail += 0.75 * h; }
    // the second listens: its head tilts right over one way, then the other, lifting a little each time
    if (!A) { roll += 0.62 * hump(t, 5.0, 5.5) - 0.58 * hump(t, 5.45, 5.98); pitch -= 0.1 * (hump(t, 5.0, 5.5) + hump(t, 5.45, 5.98)); }
    else roll += 0.3 * hump(t, 5.95, 8.05);
    // the picture: both turn their heads right round over their shoulders and up, to the king, and back
    const pic = this.picYaw(k, P), up = sm(t, PIC[0], PIC[0] + 0.45 * sp) * (1 - sm(t, PIC[1], PIC[1] + 0.5 * sp));
    yaw = lerp(yaw, pic, up); pitch = lerp(pitch, -0.62, up);
    // blinks
    for (const b of BLINK[k]) blink = Math.max(blink, hump(t, b, b + 0.22));
    // the loop, while you keep looking
    if (t > IDLE0) {
      const q = (t - IDLE0) % IDLE;
      for (const b of BLINK_IDLE[k]) blink = Math.max(blink, hump(q, b, b + 0.22));
      if (A) { const h = hump(q, 1.4, 1.95); puff += 0.9 * h; pitch += 0.3 * h; tail += 0.5 * h; lean += 0.8 * h;
        const look = sm(q, 5.0, 5.0 + 0.4 * sp) * (1 - sm(q, 6.6, 6.6 + 0.4 * sp)); yaw = lerp(yaw, 1.5, look); pitch = lerp(pitch, 0.42, look); }
      else { for (const at of IDLE_HOOTS) { const h = hump(q, at - 0.06, at + 0.27); puff += 0.8 * h; pitch += 0.3 * h; tail += 0.45 * h; lean += 0.8 * h; }
        const pr = sm(q, 4.0, 4.0 + 0.35 * sp) * (1 - sm(q, 5.3, 5.3 + 0.35 * sp)); yaw = lerp(yaw, -1.55, pr); pitch = lerp(pitch, 0.75, pr); roll += pr * (0.25 + 0.08 * Math.sin(q * (calm ? 6 : 12))); }
      puff += 0.5 * hump(q, A ? 3.0 : 7.0, A ? 3.6 : 7.6);
    }
    P.headYaw = yaw; P.headPitch = pitch; P.headRoll = roll; P.puff = puff; P.tail = tail; P.blink = blink; P.lean = lean;
    P.pitch += 0.22 * Math.min(1, lean);      // (the whole bird tips forward into a hoot)
  },
  // the turn of an owl's head to look up at the picture's middle, over its shoulder
  picYaw(k, P) { const dx = 0 - P.x, dz = 0 - P.z, ang = wrap(Math.atan2(dx, dz) - P.yaw); return k === 0 ? Math.abs(ang) : -Math.abs(ang); },
  // Going back: the way it came, backwards, from wherever it has got to: off the wall, out low along the front of the
  // ruin to its side, up beside the frame, and into it, soaking away as it reaches it.
  owlHome(L, k, t0, r, P, calm) {
    const b = this.back0[k], fl = this.paths[k];
    if (!b.on) { P.show = false; P.gone = 1; return; }
    P.show = true; P.s = OWL_S; const T = (calm ? 1.6 : 1.3) * Math.max(0.35, b.s0), q = clamp01(r / T), s = b.s0 * (1 - ease.inOut(q));
    fl.at(s, this.v); fl.dir(Math.min(0.999, Math.max(0.001, s)), this.v2);
    P.x = this.v.x; P.y = this.v.y; P.z = this.v.z;
    const head = Math.atan2(-this.v2.x, -this.v2.z);
    P.yaw = b.yaw + wrap(head - b.yaw) * sm(q, 0, 0.2);
    const low = sm(s, 0.4, 0.6);
    P.pitch = 0.95 * sm(q, 0.05, 0.25) * (1 - sm(s, 0.82, 0.95)); P.headPitch = -P.pitch * 0.85; P.headYaw = 0; P.headRoll = 0; P.puff = 0; P.blink = 0; P.tail = 0; P.bob = 0; P.roll = 0; P.lean = 0;
    P.fold = b.s0 < 1 ? 0 : 1 - sm(q, 0, 0.12); P.wing = 0; P.flap = (calm ? 0.45 : 0.75) * (1 - 0.75 * low) * (1 - sm(s, 0.78, 0.92)) * Math.sin(r * (calm ? 1.7 : 3.4) * TAU);
    P.gone = sm(q, 0.5, 0.82);      // (gone before it reaches the frame's side)
  },

  // A lizard on the rock: where it is by its route (a dash from each point to the next), its push-ups, its head.
  lizAt(k, t, P, calm) {
    const idle = t > IDLE0, q = idle ? (t - IDLE0) % IDLE : t, route = idle ? LIZ_IDLE[k] : LIZ_MAIN[k];
    let i = 0; while (i < route.length - 1 && route[i + 1][0] <= q) i++;
    const a = route[i], b = route[Math.min(i + 1, route.length - 1)];
    // (a dash is a leg of the route whose two points differ; between them, it is still)
    let x = a[1], y = a[2], yaw = a[3], go = 0, dist = 0;
    for (let j = 1; j <= i; j++) dist += Math.hypot(route[j][1] - route[j - 1][1], route[j][2] - route[j - 1][2]);
    if (b !== a && (b[1] !== a[1] || b[2] !== a[2])) {
      const f = ramp(q, a[0], b[0]), e = ease.inOut(f), seg = Math.hypot(b[1] - a[1], b[2] - a[2]);
      x = lerp(a[1], b[1], e); y = lerp(a[2], b[2], e); dist += seg * e;
      const head = Math.atan2(b[1] - a[1], -(b[2] - a[2]));      // (on the face: yaw pi is straight up)
      yaw = f < 0.25 ? a[3] + wrap(head - a[3]) * sm(f, 0, 0.25) : f < 0.8 ? head : head + wrap(b[3] - head) * sm(f, 0.8, 1);
      go = hump(f, 0, 1) > 0 ? Math.min(1, Math.sin(Math.PI * f) * 2.2) : 0;
    } else if (b !== a) yaw = a[3] + wrap(b[3] - a[3]) * sm(q, a[0], b[0]);
    P.x = x; P.z = -y; P.y = 0; P.yaw = yaw; P.go = go; P.ph = dist / (LIZ_STRIDE * LIZ_S) * (calm ? 1 : 1); P.s = LIZ_S;
    let push = 0; for (const [at, d] of idle ? LIZ_PUSH_IDLE[k] : (k ? LIZ_PUSH2 : LIZ_PUSH)) push = Math.max(push, hump(q, at, at + d * (calm ? 1.6 : 1)));
    P.push = push; P.head = 0.25 * push + (k === 0 && !idle ? 0.2 * hump(q, 8.5, 9.1) : 0); P.headYaw = 0.25 * Math.sin(q * 0.7 + k * 2) * (go > 0 ? 0 : 1);
    P.curl = 0.4 * Math.sin(q * 0.45 + k * 1.7) + (go > 0 ? -0.2 : 0); P.bend = 0.12 * Math.sin(q * 0.3 + k);
  },

  // A loose brick: still in its place until it goes; in the air; one bounce; lying.
  // (Reduce motion: on a clock half as fast, so it falls and turns at half the speed)
  brickAt(f, t, calm) {
    const rig = this.rig, Q = this.Q, v = this.v;
    const s = (t - f.t) * (calm ? 0.5 : 1);
    if (s <= 0) { Q.copy(f.q0); v.copy(f.from); }
    else if (s < f.t1) { v.set(f.from.x + f.v.x * s, f.from.y + f.v.y * s - 0.5 * GRAV * s * s, f.from.z + f.v.z * s); Q.setFromAxisAngle(f.axis, f.spin * s).multiply(f.q0); }
    else if (s < f.t1 + f.t2) { const b = s - f.t1, k = b / f.t2; v.lerpVectors(f.p1, f.rest, k); v.y += f.vl * b - 0.5 * GRAV * b * b; Q.slerpQuaternions(f.q1, f.qr, ease.out(k)); }
    else { v.copy(f.rest); Q.copy(f.qr); }
    this.M.compose(v, Q, this.s3); rig.mat(f.i, this.M);
  },

  // The broken end of the owls' wall at the long hoot: a jolt as the crack opens, then it tips forward over the foot of its
  // face, faster and faster, lands flat on the ground with a small bounce, and slides a little.
  stepAt(t, calm) {
    const s = (t - this.T5) * (calm ? 0.5 : 1), M = this.step.matrix, Q = this.Q;
    let th = 0, drop = 0, slide = 0;
    if (s > 0) {
      drop = 0.012 * sm(s, 0, 0.15);
      if (s < 0.15) th = 0.07 * sm(s, 0, 0.15);
      else if (s < 0.6) { const q = (s - 0.15) / 0.45; th = 0.07 + (Math.PI / 2 - 0.07) * q * q; }
      else th = Math.PI / 2 - 0.09 * hump(s, 0.6, 0.8);
      slide = 0.035 * sm(s, 0.6, 0.85);
    }
    Q.setFromAxisAngle(_px, th); this.M.compose(this.v.set(0, -drop, slide), Q, this.s3);
    M.multiplyMatrices(this.stepBase, this.M); this.step.matrixWorldNeedsUpdate = true;
  },
  // The puffs of paint dust where things land: a few pale round touches that swell, drift up and out, and shrink away
  // (each turned to the camera).
  puffsAt(L, t, calm) {
    const rig = this.rig, st = this.stage, cam = this.camL;
    this.invS.copy(st.matrixWorld).invert(); cam.copy(L.k.G.camera.position).applyMatrix4(this.invS);
    const life = calm ? 1.1 : 0.8;
    for (const q of this.puffs) {
      const s = t - (q.t0 + q.dt * (calm ? 2 : 1));
      if (s <= 0 || s >= life) { rig.show(q.i, false); continue; }
      rig.show(q.i, true);
      const k = s / life, e = ease.out(k), r = 0.015 + 0.05 * e;
      const x = q.p.x + Math.cos(q.a) * r, z = q.p.z + Math.sin(q.a) * r * 0.8, y = q.p.y + 0.01 + q.up * 0.06 * e;
      const size = q.size * Math.sin(Math.PI * Math.min(1, k * 1.15 + 0.05)) * (calm ? 0.8 : 1);
      rig.put(q.i, x, y, z, Math.atan2(cam.x - x, cam.z - z), 0, 0, Math.max(0.001, size));
    }
  },

  // The sounds, as their moments pass: hoots, wings, the bricks landing (each when it reaches the ground), the rumble.
  sounds(L, t, ret, calm) {
    const was = this.lastT; this.lastT = t;
    if (ret || L.quiet || was < 0 || t <= was) return;
    const v = L.voice(); if (!v.ctx) return;
    const soft = calm ? 0.6 : 1;
    for (const o of OWL_T) { if (crossed(was, t, o.land - 0.05)) noise(v, 0, { d: 0.28, vol: 0.005 * soft, lp: 900, hp: 180, attack: 0.06 }); }
    for (const [who, at, d, loud] of HOOTS) if (crossed(was, t, at)) this.hoot(v, who, d, loud, calm);
    const kk = calm ? 2 : 1;
    for (const f of this.falls) { if (crossed(was, t, f.t + f.t1 * kk)) this.knock(v, f, 1, calm); if (crossed(was, t, f.t + (f.t1 + f.t2) * kk)) this.knock(v, f, 0.4, calm); }
    if (crossed(was, t, this.T5 + 0.12)) noise(v, 0, { d: 0.9, vol: 0.016 * soft, lp: 240, attack: calm ? 0.25 : 0.12 });
    if (crossed(was, t, this.T5 + STEP_LAND * kk)) { noise(v, 0, { d: 0.5, vol: 0.022 * soft, lp: 420, attack: calm ? 0.08 : 0.01 }); noise(v, 0, { d: 0.08, vol: 0.02 * soft, bp: 1400, q: 1.2, attack: calm ? 0.02 : 0.003 }); }
    if (t > IDLE0) {
      const q = (t - IDLE0) % IDLE, qw = q - (t - was);
      if (crossed(qw, q, 1.45)) this.hoot(v, 0, 0.36, 0.6, calm);
      if (crossed(qw, q, 2.6)) this.hoot(v, 1, 0.2, 0.55, calm);
      if (crossed(qw, q, 2.95)) this.hoot(v, 1, 0.24, 0.55, calm);
    }
  },
  // An owl's hoot: a soft low tone falling a little, its overtone, the breath in it. The second owl's is higher, and its
  // long last hoot quavers.
  hoot(v, who, d, loud, calm) {
    const f = who ? 452 : 392, vol = 0.03 * loud * (calm ? 0.8 : 1), at = calm ? 0.09 : 0.05;
    if (d > 0.6 && !calm) { v.chirp(f * 1.02, f * 0.9, d, { vol: vol * 0.95, flutter: 6.5 }); v.note(f * 2.01, d * 0.7, { vol: vol * 0.12, type: 'sine', attack: 0.08, to: f * 1.82 }); }
    else { v.note(f, d, { vol, type: 'sine', attack: at, to: f * 0.93 }); v.note(f * 2.01, d * 0.8, { vol: vol * 0.15, type: 'sine', attack: at + 0.01, to: f * 1.87 }); }
    noise(v, 0, { d: d * 0.9, vol: vol * 0.22, lp: f * 1.8, hp: f * 0.5, attack: at });
  },
  // a brick lands: a dry knock, and the clay's note
  knock(v, f, k, calm) {
    const soft = calm ? 0.55 : 1, vol = 0.022 * k * soft;
    noise(v, 0, { d: 0.05, vol, bp: f.geo === 2 ? 2600 : 1700, q: 1.6, attack: calm ? 0.012 : 0.002 });
    v.note(f.geo === 2 ? 620 : 330 + 40 * Math.sin(f.spin), 0.08, { vol: vol * 0.55, type: 'triangle', attack: calm ? 0.012 : 0.003, to: 220 });
  },
});

function mulberry(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
