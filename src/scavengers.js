// The scavengers: a security robot lying wrecked in a corner of Gallery 227, three glowing mice taking it to pieces, and
// the duct they leave by, which goes all the way down to a vent that looks into Sub-level 9. (Where the duct goes, and
// what is solid in it, is src/scavplan.js; this draws exactly that, and plays what happens in it.)
//
//   * The set, there from the start of a game, in the north-east corner of the room (plan.scav.scene, 7.8 m by 7.4 m):
//     the robot (the building's own: src/guards.js's body and head, toppled, dented, its lamp and visor dark, a scorch of
//     the visitors' green on its flank, a spark from its opened panel now and then), its head rolled a little way off,
//     its service plate (UNIT 7, nothing more), and three display cases that were standing EMPTY when it
//     happened: two smashed, one on its side, each with its card, "OBJECT TEMPORARILY REMOVED". No work of art is in
//     them or near them: the room's own cases and its picture are where they were, whole, and nothing here is drawn on
//     or over a work.
//   * Three mice on the wreck: one prying at a panel, one head-first in the robot's head, and one on top keeping watch,
//     who wears an eyepiece over one eye with a small lit reticle in front of it. (That one is Pip. The name is for
//     whoever works on this next: nothing in the game says it.)
//   * The first time the toy comes into the room, a scene, fifteen and a half seconds (T, below; the owner, 2026-12-04:
//     the first cut was not clear, and wanted them to chatter, do more mouse-like things, and Pip to scan the toy and
//     say what it makes of it). The wreck and the mice at work, talking to each other in squeaks (a question, an
//     answer, from inside the robot's head too); Pip washes its face and sniffs the air, hears the toy and snaps round;
//     close on Pip, sat up on its haunches, the eyepiece coming down over its eye; through it, the reticle eases onto
//     the toy, goes over it and closes in, under it "Scanning for threat level…", then a lock and "Threat level 0.
//     Possible friend."; the three talk it over (Pip to the others, a nudge, the one from the head out with a lit cell
//     in its mouth), Pip looks at the toy and over at the grille; they go to the grille low in the east wall, which goes
//     over in front of them and is left lying on the floor, and Pip waits beside it, sat up, turned to the toy, until
//     the others are in, squeaks, and goes in last: follow. Skipped as the others are (the button; Esc or P; a pad's B
//     or Menu). Reduce motion: still cameras, cut; the reticle already on the toy, the lines whole; no grooming, twitching
//     or sparks. Never in a race, the
//     heist, a look, another scene, a robot's grip or a ride; the green lamp's gift waits for it (src/greenlamp.js,
//     _errand). Once a game ('after-hours.scav'); a new game puts all of it back.
//   * The duct. Through the grille the camera goes in with the toy and keeps to the middle of the duct behind it. The
//     slides pull a toy down them (and let one climb that means to); a fan set in the floor of the east run lifts
//     whatever crosses it; the mice's stash is off the foot of the slides; strips of light in the lid, warm under the
//     building and green near the store. The first time through, the three mice are ahead, stopping to look back and
//     running on, and at the end they go between the bars where the toy cannot.
//   * The vent: 3.2 m up the south wall of Sub-level 9 storage, barred. Pull up to it and the camera looks down
//     through the bars at the saucer on its pedestal and the robots that guard it (src/vaultguard.js). What is said
//     there depends on what the player has done: been down by the goods lift or not, robots running or shut down
//     (src/robotctl.js), the saucer taken or not. The file gets its page ('overlook', src/story.js).
//   * The way out: from the chamber a ramp up to a second grille, in the lower level's service corridor, which gives
//     when the toy comes to it from inside and is open from then on, both ways.
//
// What it costs. The set: one merged mesh of painted parts, the cases' glass, the shards on the floor, one sheet of
// lettering, one of marks on the floor, the grille's leaf, a cloud of sparks (points). The mice: two meshes each and a
// pool of light, and Pip's eyepiece, while they are there. The duct: its lining, its floor, its lights and what they
// throw, one of each for each of four stretches, built at the start and streamed and culled like anything else in the
// building (src/stream.js, src/visible.js); in it the camera's far plane is drawn in to sixty metres (twenty-two in
// the slides), since nothing further off can be seen from inside a tube of sheet steel. No light is added to the scene: what glows is emissive,
// and the lining takes the toy's own headlamp.
//
// For tests: G.scav = { state, inDuct, sealed, s (metres along it), beat, T, begin(), skip(), open(which), overlook, sayLook() }.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { feature, features } from './features.js';
import { confine } from './plan.js';
import { placingNow } from './placing.js';
import { openScavengers, ductAt, inScav, floorOf } from './scavplan.js';
import { ductFollow } from './ductcam.js';
import { mice, mouseGeometry, poseTail, TAIL_ROOT } from './mice.js';
import { MOTIF, hz } from './motif.js';
import { story } from './story.js';
import * as TX from './textures.js';
import { louvre } from './grille.js';      // (the same grille as every other vent's)

const KEY = 'after-hours.scav';
const GALV = 0x9aa3ab, GALV2 = 0x7b848d, DARK = 0x3a3f46, IRON = 0x2a2d32, BRASS = 0x8a7340, PLINTH = 0x2b2927, SOOT = 0x0b0d0c, COPPER = 0xb8733a, PLASTER = 0xcfc8b8;
const WARM = new THREE.Color(1.5, 1.05, 0.55), GREEN = new THREE.Color(0.32, 1.25, 0.5);
const MOUSE = 1.75;                // the museum's mice are this much bigger than life (src/mice.js)
// The scene, in seconds from the moment it has the toy.
// find: the wide shot, the three at work and talking; alarm: Pip hears the toy; eye: close on Pip, sat up; raise: the
// eyepiece down over its eye; pov: through it, the scan; lock, verdict: what it makes of the toy; huddle: they talk it
// over; go: off to the grille, Pip first; leave: Pip, waiting beside the grille for the toy to see, goes in last.
const T = { find: 0, alarm: 2.5, eye: 3.1, raise: 4.25, pov: 5.0, lock: 7.5, verdict: 7.85, huddle: 9.7, go: 11.8, grille: 12.85, leave: 14.3, end: 15.5 };
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const span = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

// Pieces painted a colour and merged, as the robots and the staff vent are made.
function paint(g, hex) { const q = g.index ? g.toNonIndexed() : g; if (q.attributes.uv) q.deleteAttribute('uv'); const c = new THREE.Color(hex), n = q.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } q.setAttribute('color', new THREE.BufferAttribute(a, 3)); return q; }
const box = (x0, x1, y0, y1, z0, z1, hex) => { const g = new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return paint(g, hex); };
// A box w by h by d with its foot on the floor at (x, y, z), turned by rot about the upright (and tipped first, if asked).
const slab = (w, h, d, x, y, z, rot, hex, tip = null) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, h / 2, 0); if (tip) g.applyMatrix4(tip); g.rotateY(rot); g.translate(x, y, z); return paint(g, hex); };
function selfLit(mat, k) {
  mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += vColor.rgb * ' + k.toFixed(3) + ';'); };
  mat.customProgramCacheKey = () => 'selfLit' + k;
  return mat;
}
// Flat pieces with a picture on them, gathered and made one mesh: four corners in order, and the part of the picture.
class Sheets {
  constructor() { this.p = []; this.uv = []; this.c = []; }
  quad(a, b, c, d, u0 = 0, v0 = 0, u1 = 1, v1 = 1, col = null) {
    this.p.push(...a, ...b, ...c, ...a, ...c, ...d); this.uv.push(u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1);
    if (col) for (let i = 0; i < 6; i++) this.c.push(col.r, col.g, col.b);
  }
  get empty() { return !this.p.length; }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    if (this.c.length) g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeVertexNormals(); return g;
  }
  mesh(mat) { const m = new THREE.Mesh(this.geo(), mat); m.matrixAutoUpdate = false; return m; }
}
// A louvred leaf in the x-y plane, w by h, its foot on y = 0 and centred on x = 0, facing +z: a frame, blades, a stile.
// The lettering: the robot's service plate, and the card left in each empty case. One sheet.
function lettering() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 512; const c = cv.getContext('2d');
  // the plate: engraved steel, screwed on at its corners
  c.fillStyle = '#b9bfc4'; c.fillRect(0, 0, 512, 256); c.strokeStyle = '#3a4046'; c.lineWidth = 6; c.strokeRect(10, 10, 492, 236);
  for (const [x, y] of [[28, 28], [484, 28], [28, 228], [484, 228]]) { c.fillStyle = '#5a6168'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); c.strokeStyle = '#2a2e33'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 5, y - 5); c.lineTo(x + 5, y + 5); c.stroke(); }
  // (only its number: the owner, 2026-12-04, "it can be labeled unit 7"; where it is switched off is not said here)
  c.fillStyle = '#16191d'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.font = '900 112px "Arial Black", Arial, sans-serif'; c.fillText('UNIT 7', 256, 132, 440);
  // the card: the museum's own cream, a rule, plain words
  c.fillStyle = '#efe6cf'; c.fillRect(0, 256, 512, 256); c.strokeStyle = '#1d3a2c'; c.lineWidth = 5; c.strokeRect(14, 270, 484, 228);
  c.fillStyle = '#1d3a2c'; c.font = '600 54px "Iowan Old Style", Palatino, Georgia, serif'; c.fillText('OBJECT', 256, 326); c.fillText('TEMPORARILY', 256, 384); c.fillText('REMOVED', 256, 442);
  c.font = 'italic 22px "Iowan Old Style", Palatino, Georgia, serif'; c.fillText('for conservation', 256, 480);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// What Pip's eyepiece shows in front of the eye: a ring, four ticks and a dot.
function reticleTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d');
  c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.arc(32, 32, 20, 0, 7); c.stroke();
  c.lineWidth = 3; for (const [x0, y0, x1, y1] of [[32, 2, 32, 16], [32, 48, 32, 62], [2, 32, 16, 32], [48, 32, 62, 32]]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
  c.fillStyle = '#fff'; c.beginPath(); c.arc(32, 32, 3.5, 0, 7); c.fill();
  return new THREE.CanvasTexture(cv);
}

const CSS = `
body.scine #hud > :not(#sskip) { display: none !important; }
#sskip { position: absolute; right: max(18px, env(safe-area-inset-right)); top: max(18px, env(safe-area-inset-top)); z-index: 3; pointer-events: auto; cursor: pointer; font: clamp(12px, 1.1vw, 14px) var(--mono, monospace); letter-spacing: .14em; text-transform: uppercase; color: var(--gilt-dim, #a8966a); background: rgba(10,11,16,.5); border: 1px solid rgba(168,150,106,.4); border-radius: 3px; padding: 11px 16px; min-height: 40px; }
#sskip:hover { color: var(--gilt, #e2cd94); border-color: var(--gilt, #e2cd94); }
#sskip[hidden] { display: none; }
#sfade { position: fixed; inset: 0; background: #000; opacity: 0; pointer-events: none; transition: opacity .2s ease; z-index: 24; }
.reduce #sfade { transition: opacity .2s linear !important; }
#scope { position: fixed; inset: 0; pointer-events: none; z-index: 23; opacity: 0; transition: opacity .18s linear; background: radial-gradient(ellipse at 50% 50%, rgba(40,255,120,.10) 0%, rgba(10,60,30,.34) 55%, rgba(0,8,3,.94) 78%); mix-blend-mode: normal; }
#scope.on { opacity: 1; }
#scope::before { content: ''; position: absolute; inset: 0; background: repeating-linear-gradient(0deg, rgba(0,0,0,.16) 0 2px, transparent 2px 5px); }
#scope .ret { position: absolute; left: 0; top: 0; width: 22vmin; height: 22vmin; margin: -11vmin 0 0 -11vmin; border: 2px solid rgba(140,255,170,.95); border-radius: 50%; box-shadow: 0 0 14px rgba(80,255,140,.7), inset 0 0 14px rgba(80,255,140,.35); }
#scope .ret::before, #scope .ret::after { content: ''; position: absolute; background: rgba(140,255,170,.95); }
#scope .ret::before { left: 50%; top: -14%; width: 2px; height: 128%; margin-left: -1px; -webkit-mask: linear-gradient(#000 0 22%, transparent 22% 78%, #000 78%); mask: linear-gradient(#000 0 22%, transparent 22% 78%, #000 78%); }
#scope .ret::after { top: 50%; left: -14%; height: 2px; width: 128%; margin-top: -1px; -webkit-mask: linear-gradient(90deg, #000 0 22%, transparent 22% 78%, #000 78%); mask: linear-gradient(90deg, #000 0 22%, transparent 22% 78%, #000 78%); }
#scope .ret { transition: border-color .3s, box-shadow .3s; }
#scope .ret.lock { border-color: #fff; box-shadow: 0 0 22px rgba(120,255,160,.95), inset 0 0 18px rgba(120,255,160,.5); }
#scope .tag { position: absolute; left: 0; top: 0; font: 700 clamp(12px, 2.3vmin, 19px) var(--mono, ui-monospace, Menlo, monospace); letter-spacing: .08em; color: rgba(160,255,185,.95); text-shadow: 0 0 8px rgba(60,255,120,.8), 0 1px 3px #000; white-space: nowrap; }
#scope .tag.ok { color: #f2fff4; }
`;

let st = load();
function load() { let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { s = null; } return { seen: false, in: false, led: false, look: false, out: false, stash: false, ...(s && typeof s === 'object' ? s : {}) }; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* a private window: it lasts the visit */ } }

feature({
  id: 'scavengers',

  init(k) {
    const S = this.S = k.plan.scav; this.k = k; this.t = 0;
    if (!S) return;
    const G = k.G, me = this;
    this.v1 = new THREE.Vector3(); this.v2 = new THREE.Vector3(); this.v3 = new THREE.Vector3();
    this.gd = features.find(f => f.id === 'guards') || null;
    const root = this.root = new THREE.Group(); root.name = 'scavengers'; root.userData.scav = true; k.group.add(root);
    this.mat = selfLit(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.25 }), 0.4);
    this.halo = TX.radial(0, 1.2);
    this.poolM = new THREE.MeshBasicMaterial({ map: this.halo, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });      // light lying on a floor: each patch its own colour
    this._graph();
    this._set(k);
    this._duct(k);
    this._grilles(k);
    this.sparks = k.puffs(36, { color: 0xbfe0ff, size: 0.05 }); this.sparkT = 3;
    this.cam = { at: { x: 0, y: 0, z: 0 }, look: { x: 0, y: 0, z: 0 }, fov: 0 };
    this.v4 = new THREE.Vector3(); this.dc = { on: false, at: null };
    // Where the camera may be (src/ductcam.js): in a piece of the duct, clear of its floor and its lid, with the duct all
    // round it for 18 cm. (By height as well as plan: one slide of the helter-skelter runs under the next.)
    const H = S.H, PIECES = S.pieces, inPiece = (q, x, y, z, lo, hi) => x >= (q.bx0 ?? q.x0) && x <= (q.bx1 ?? q.x1) && z >= q.z0 && z <= q.z1 && y >= floorOf(q, x, z) + lo && y <= floorOf(q, x, z) + H - hi;
    const R = 0.18, RING = [[R, 0], [-R, 0], [0, R], [0, -R], [R * 0.7, R * 0.7], [-R * 0.7, R * 0.7], [R * 0.7, -R * 0.7], [-R * 0.7, -R * 0.7]];
    this.safe = c => {
      if (!PIECES.some(q => inPiece(q, c.x, c.y, c.z, 0.14, 0.14))) return false;
      for (const [dx, dz] of RING) if (!PIECES.some(q => inPiece(q, c.x + dx, c.y, c.z + dz, -0.05, -0.05))) return false;
      return true;
    };
    this._grilleSet(0, st.seen, true); this._grilleSet(1, st.out, true);
    G.scav = {
      get state() { return st; }, get inDuct() { return !!me.inDuct; }, get s() { return me.sToy || 0; }, get beat() { return me.run ? me.run.beat : null; }, get T() { return me.run ? me.run.T : null; },
      get due() { return !st.seen && !!me.S && G.roomId === me.S.scene.room; }, get sealed() { return !!me.inDuct && !!me.sealed && !me.atLook; }, get busy() { return !!me.run; }, get overlook() { return !!me.atLook; }, get length() { return me.L; },
      begin: () => me._begin(k), skip: () => me.skip(), open: n => me._grilleSet(n, true), sayLook: () => me._lookWords(k, true), rate: 1, onFrame: null,
    };
  },

  // ---------------------------------------------------------------- the middle of the duct, as lines to follow
  _graph() {
    const S = this.S, N = S.nodes, adj = this.adj = N.map(() => []);
    S.edges.forEach((e, i) => { adj[e.a].push(i); adj[e.b].push(i); });
    // the way through, mouth to vent, as one line (the camera's, and the mice's)
    const prev = new Map([[0, null]]), q = [0];
    while (q.length) { const n = q.shift(); for (const ei of adj[n]) { const e = S.edges[ei], m = e.a === n ? e.b : e.a; if (!prev.has(m)) { prev.set(m, n); q.push(m); } } }
    const line = []; for (let n = S.vent.node; n != null; n = prev.get(n)) line.unshift(N[n]);
    this.line = line; this.cum = [0]; for (let i = 1; i < line.length; i++) this.cum.push(this.cum[i - 1] + Math.hypot(line[i].x - line[i - 1].x, line[i].y - line[i - 1].y, line[i].z - line[i - 1].z));
    this.L = this.cum[this.cum.length - 1];
  },
  // The point s metres along the way through, into out; its heading into this.hx, this.hz.
  _at(s, out) {
    const P = this.line, C = this.cum; let i = 1; while (i < P.length - 1 && C[i] < s) i++;
    const a = P[i - 1], b = P[i], L = C[i] - C[i - 1] || 1, f = Math.max(-0.3, Math.min(1.4, (s - C[i - 1]) / L)), hl = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    this.hx = (b.x - a.x) / hl; this.hz = (b.z - a.z) / hl;
    return out.set(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f, a.z + (b.z - a.z) * f);
  },
  // Where a point is on the graph: the nearest edge, how far along it (0 to 1), how far off it. Into this.pr.
  _project(p) {
    const S = this.S, N = S.nodes, out = this.pr || (this.pr = { e: -1, f: 0, d: 1e9 }); out.d = 1e9; out.e = -1;
    for (let i = 0; i < S.edges.length; i++) {
      const e = S.edges[i], a = N[e.a], b = N[e.b], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, l2 = dx * dx + dy * dy + dz * dz || 1;
      const f = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy + (p.z - a.z) * dz) / l2)), d = Math.hypot(p.x - a.x - dx * f, (p.y - a.y - dy * f) * 0.6, p.z - a.z - dz * f);
      if (d < out.d) { out.d = d; out.e = i; out.f = f; }
    }
    return out;
  },
  // From a place on the graph, `dist` metres along it the way `dir` points (+1 towards an edge's b, -1 towards its a); at a
  // join it takes the way that turns least, never the edge it came by. Past a mouth it goes straight on, into the room.
  _walk(ei, f, dir, dist, out) {
    const S = this.S, N = S.nodes; let guard = 0;
    while (guard++ < 12) {
      const e = S.edges[ei], a = N[e.a], b = N[e.b], room = dir > 0 ? (1 - f) * e.len : f * e.len;
      if (dist <= room) { const g = f + dir * dist / e.len; return out.set(a.x + (b.x - a.x) * g, a.y + (b.y - a.y) * g, a.z + (b.z - a.z) * g); }
      dist -= room; const n = dir > 0 ? e.b : e.a, from = dir > 0 ? a : b, at = N[n], hx = at.x - from.x, hz = at.z - from.z, hl = Math.hypot(hx, hz) || 1;
      let best = -1, bd = -2, bdir = 1;
      for (const j of this.adj[n]) { if (j === ei) continue; const q = S.edges[j], d2 = q.a === n ? 1 : -1, to = N[d2 > 0 ? q.b : q.a], tx = to.x - at.x, tz = to.z - at.z, tl = Math.hypot(tx, tz) || 1, dot = (hx * tx + hz * tz) / (hl * tl); if (dot > bd) { bd = dot; best = j; bdir = d2; } }
      if (best < 0) { const open = S.mouths.some(m => m.node === n); return open ? out.set(at.x + hx / hl * dist, at.y, at.z + hz / hl * dist) : out.set(at.x, at.y, at.z); }
      ei = best; dir = bdir; f = dir > 0 ? 0 : 1;
    }
    return out;
  },

  // ---------------------------------------------------------------- the set in Gallery 227
  _set(k) {
    const S = this.S, sc = S.scene, y = sc.y, gd = this.gd, P = [], GL = [], glass = new Sheets(), glint = new Sheets(), text = new Sheets(), marks = new Sheets();
    const R = TX.rng(227), W = sc.wreck, a = W.yaw, ax = Math.sin(a), az = Math.cos(a), M = new THREE.Matrix4();
    // ---- the robot: on its side, its base towards the room and its neck towards the corner
    const lay = new THREE.Matrix4().makeRotationY(a - Math.PI / 2).setPosition(W.x, y + 0.385, W.z);      // (the lying body's own frame: +x from its base to its neck, +y up)
    if (gd && gd.bodyGeo) {
      const b = gd.bodyGeo.clone(), p = b.attributes.position, c = b.attributes.color, hit = new THREE.Vector3(-0.2, 0.46, 0.25);
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), yy = p.getY(i), z = p.getZ(i), d = Math.hypot(x - hit.x, yy - hit.y, z - hit.z);
        // dented where it was struck, and where it came down; burnt where it was struck, with the visitors' green round the burn
        const dent = Math.max(0, 1 - d / 0.3) * 0.07 + Math.max(0, 1 - Math.hypot(x + 0.3, yy - 0.3) / 0.25) * 0.04, r = Math.hypot(x, z) || 1;
        p.setXYZ(i, x - x / r * dent, yy, z - z / r * dent);
        const burn = Math.max(0, Math.min(1, 1.25 - d / 0.2)), rim = Math.max(0, 1 - Math.abs(d - 0.24) / 0.05), k2 = 0.7 * (1 - burn * 0.94);
        c.setXYZ(i, c.getX(i) * k2 + rim * 0.01, c.getY(i) * k2 + rim * 0.2, c.getZ(i) * k2 + rim * 0.05);
      }
      b.applyMatrix4(M.makeRotationZ(-Math.PI / 2)); b.translate(-0.39, 0, 0);
      // What the toy runs into: the lying body as it is, a short box for each 15 cm of its length, each as wide as the body is
      // there (one square round the whole of it stood out where it is narrow and fell short of its ends: invisible walls).
      { b.computeBoundingBox(); const bb = b.boundingBox, pp = b.attributes.position, n = Math.ceil((bb.max.x - bb.min.x) / 0.15), L = (bb.max.x - bb.min.x) / n, rr = new Float32Array(n), V = new THREE.Vector3();
        for (let i = 0; i < pp.count; i++) { const j = Math.min(n - 1, Math.max(0, Math.floor((pp.getX(i) - bb.min.x) / L))); rr[j] = Math.max(rr[j], Math.hypot(pp.getY(i), pp.getZ(i))); }
        const d = V.set(1, 0, 0).transformDirection(lay), dx = Math.abs(d.x), dz = Math.abs(d.z);
        this.bodySolids = [];
        for (let j = 0; j < n; j++) { if (!rr[j]) continue; const c = V.set(bb.min.x + (j + 0.5) * L, 0, 0).applyMatrix4(lay), r = rr[j] * 0.9, hx = dx * L / 2 + dz * r, hz = dz * L / 2 + dx * r;
          this.bodySolids.push({ x0: c.x - hx, x1: c.x + hx, z0: c.z - hz, z1: c.z + hz, y0: y, y1: c.y + rr[j] }); } }
      b.applyMatrix4(lay); b.computeVertexNormals(); P.push(b);
      // its head, come off and rolled against the wreck's shadow: on its side, the lens to the floor
      const h = gd.headGeo.clone(), hc = h.attributes.color; for (let i = 0; i < hc.count; i++) hc.setXYZ(i, hc.getX(i) * 0.7, hc.getY(i) * 0.7, hc.getZ(i) * 0.7);
      const hm = new THREE.Matrix4().makeRotationY(a + 2.1).multiply(M.makeRotationX(1.95)).setPosition(sc.head.x, y + 0.235, sc.head.z), up = new THREE.Matrix4().makeTranslation(0, -0.86, 0);
      h.applyMatrix4(up); h.applyMatrix4(hm); P.push(h);
      const dead = paint(gd.glowGeo.clone(), 0x14171b); dead.applyMatrix4(up); dead.applyMatrix4(hm); P.push(dead);       // its visor and beacon: out
      const lens = paint(gd.lensGeo.clone(), 0x07090b); lens.applyMatrix4(up); lens.applyMatrix4(hm); P.push(lens);
    }
    const inLay = g => { g.applyMatrix4(lay); return g; };
    // its underside, and the three little wheels nobody ever sees
    { const d = new THREE.CylinderGeometry(0.36, 0.36, 0.02, 20); d.rotateZ(Math.PI / 2); d.translate(-0.375, 0, 0); P.push(inLay(paint(d, 0x33383e))); const hub = new THREE.CylinderGeometry(0.12, 0.12, 0.03, 12); hub.rotateZ(Math.PI / 2); hub.translate(-0.39, 0, 0); P.push(inLay(paint(hub, 0x1b1e22)));
      for (const t of [0.4, 2.5, 4.6]) { const w = new THREE.CylinderGeometry(0.07, 0.07, 0.06, 12); w.rotateZ(Math.PI / 2); w.translate(-0.41, Math.cos(t) * 0.24, Math.sin(t) * 0.24); P.push(inLay(paint(w, 0x101113))); } }
    // the panel the mice have got open, in its upper flank: the hole, what is in it, and the plate bent back on its last screw
    { P.push(inLay(box(-0.1, 0.16, 0.27, 0.34, -0.2, 0.04, 0x07080a)));
      for (const zz of [-0.15, -0.08, -0.01]) { const cy = new THREE.CylinderGeometry(0.022, 0.022, 0.05, 8); cy.translate(0.03 + zz * 0.3, 0.345, zz); P.push(inLay(paint(cy, 0x7a4a22))); }
      const pl = new THREE.BoxGeometry(0.26, 0.012, 0.24); pl.translate(0.13, 0, 0); pl.rotateZ(1.05); pl.translate(0.16, 0.34, -0.08); P.push(inLay(paint(pl, 0xaeb4bc)));
      this.panel = new THREE.Vector3(0.03, 0.4, -0.08).applyMatrix4(lay); }
    // what has come off it: bolts, a spring of wire, a wheel
    for (let i = 0; i < 14; i++) { const g = new THREE.CylinderGeometry(0.012, 0.012, 0.03 + R() * 0.03, 6); g.rotateZ(Math.PI / 2); g.rotateY(R() * 6.3); g.translate(W.x + (R() - 0.5) * 2.6, y + 0.013, W.z + (R() - 0.5) * 2.4); P.push(paint(g, R() < 0.5 ? 0x8d949b : 0x5d646b)); }
    { const w = new THREE.CylinderGeometry(0.075, 0.075, 0.05, 14); w.translate(W.x - 1.25, y + 0.026, W.z + 0.7); P.push(paint(w, 0x111214)); const t = new THREE.TorusGeometry(0.05, 0.008, 5, 12); t.rotateX(Math.PI / 2); t.translate(W.x + 0.9, y + 0.012, W.z + 0.95); P.push(paint(t, COPPER)); }
    // the burn, lit: a small green heart to it, in the parts that glow
    { const g = new THREE.CircleGeometry(0.05, 12); g.rotateX(-0.72); g.translate(0.07, 0.215, 0.262); GL.push(inLay(paint(g, 0x2fae5a))); }
    // ---- its service plate, on the flank that faces the room, big enough to read from a toy
    { P.push(inLay(box(-0.29, 0.25, -0.22, 0.07, 0.28, 0.398, 0x2a2e35)));
      const zf = 0.402, c0 = this.v1.set(-0.27, -0.2, zf).applyMatrix4(lay).toArray(), c1 = this.v1.set(0.23, -0.2, zf).applyMatrix4(lay).toArray(), c2 = this.v1.set(0.23, 0.05, zf).applyMatrix4(lay).toArray(), c3 = this.v1.set(-0.27, 0.05, zf).applyMatrix4(lay).toArray();
      text.quad(c0, c1, c2, c3, 0, 0.5, 1, 1);
      this.plate = new THREE.Vector3(-0.02, -0.08, zf).applyMatrix4(lay); this.plateN = new THREE.Vector3(0, 0, 1).transformDirection(lay); }
    // ---- three display cases, EMPTY when it happened. (Nothing of the collection is in them: a card in each says so.)
    this.solids = [...(this.bodySolids || [{ x0: W.x - 0.62, x1: W.x + 0.62, z0: W.z - 0.62, z1: W.z + 0.62, y0: y, y1: y + 0.74 }]), { x0: sc.head.x - 0.27, x1: sc.head.x + 0.27, z0: sc.head.z - 0.27, z1: sc.head.z + 0.27, y0: y, y1: y + 0.45 }];
    const A = 0.32, PH = 0.9, GH = 0.62, pane = new THREE.Color(1, 1, 1), shard = (x, z, s, col = pane) => { const t = R() * 6.3, p = i => [x + Math.cos(t + i * 2.1 + R() * 0.6) * s * (0.5 + R()), y + 0.014, z + Math.sin(t + i * 2.1 + R() * 0.6) * s * (0.5 + R())]; const q = [p(0), p(1), p(2)]; glint.quad(q[0], q[1], q[2], q[2], 0.5, 0.5, 0.5, 0.5, col); };
    for (const cs of sc.cases) {
      const cr = Math.cos(cs.rot), sr = Math.sin(cs.rot), at = (u, w, h) => [cs.x + u * cr + w * sr, y + h, cs.z - u * sr + w * cr];
      if (cs.kind === 'smashed') {
        P.push(slab(A * 2, PH, A * 2, cs.x, y, cs.z, cs.rot, PLINTH));
        this.solids.push({ x0: cs.x - A - 0.06, x1: cs.x + A + 0.06, z0: cs.z - A - 0.06, z1: cs.z + A + 0.06, y0: y, y1: y + PH + 0.3 });
        // its brass: two posts standing, one bent over, one on the floor with the top frame
        const post = (u, w, lean, to) => { const g = new THREE.BoxGeometry(0.016, GH, 0.016); g.translate(0, GH / 2, 0); if (lean) g.applyMatrix4(M.makeRotationAxis(this.v1.set(Math.cos(to), 0, Math.sin(to)).normalize(), lean)); const p = at(u, w, PH); g.rotateY(cs.rot); g.translate(p[0], p[1], p[2]); P.push(paint(g, BRASS)); };
        post(-A + 0.02, -A + 0.02, 0, 0); post(A - 0.02, -A + 0.02, 0.2, 1); post(-A + 0.02, A - 0.02, 1.1, 2.4);
        { const p = at(A + 0.5, A + 0.2, 0.012), g = new THREE.BoxGeometry(0.016, 0.016, GH); g.rotateY(cs.rot + 0.7); g.translate(p[0], p[1], p[2]); P.push(paint(g, BRASS));
          for (const [du, dw, len, r] of [[0.75, -0.25, A * 2, 0.4], [0.95, 0.1, A * 2, 1.9]]) { const q = at(A + du, dw, 0.012), f = new THREE.BoxGeometry(len, 0.02, 0.03); f.rotateY(cs.rot + r); f.translate(q[0], q[1], q[2]); P.push(paint(f, BRASS)); } }
        // what is left of the glass: a jagged foot of it standing in two sides, and the rest across the floor
        for (const [u0, w0, u1, w1] of [[-A + 0.02, -A + 0.02, A - 0.02, -A + 0.02], [-A + 0.02, -A + 0.02, -A + 0.02, A - 0.02]]) {
          for (let i = 0; i < 5; i++) { const f0 = i / 5, f1 = (i + 1) / 5, h = 0.08 + R() * 0.3; glass.quad(at(u0 + (u1 - u0) * f0, w0 + (w1 - w0) * f0, PH + 0.012), at(u0 + (u1 - u0) * f1, w0 + (w1 - w0) * f1, PH + 0.012), at(u0 + (u1 - u0) * (f0 + f1) / 2, w0 + (w1 - w0) * (f0 + f1) / 2, PH + h), at(u0 + (u1 - u0) * (f0 + f1) / 2, w0 + (w1 - w0) * (f0 + f1) / 2, PH + h)); }
        }
        for (let i = 0; i < 26; i++) { const d = 0.35 + R() * 1.25, t = cs.rot + 0.5 + (R() - 0.5) * 2.6; shard(cs.x + Math.cos(t) * d, cs.z + Math.sin(t) * d, 0.03 + R() * 0.07); }
        // the card, on the plinth where the label stood
        text.quad(at(-0.17, 0, PH + 0.004), at(0.17, 0, PH + 0.004), at(0.17, -0.17, PH + 0.06), at(-0.17, -0.17, PH + 0.06), 0, 0, 1, 0.5);
      } else {
        // over on its side: the plinth along the floor, its case burst, the card face up beside it
        const tip = new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition(PH / 2, 0, 0);
        P.push(slab(A * 2, PH, A * 2, cs.x, y, cs.z, cs.rot, PLINTH, tip));
        // (what the toy runs into: four short boxes along it, not one square round it, which stood out from a plinth lying askew)
        for (let j = 0; j < 4; j++) { const u = -PH / 2 + (j + 0.5) * PH / 4, l = PH / 8, ex = Math.abs(cr) * l + Math.abs(sr) * A + 0.03, ez = Math.abs(sr) * l + Math.abs(cr) * A + 0.03, cx = cs.x + u * cr, cz = cs.z - u * sr; this.solids.push({ x0: cx - ex, x1: cx + ex, z0: cz - ez, z1: cz + ez, y0: y, y1: y + A * 2 }); }
        for (const [du, dw, r] of [[-0.95, 0.3, 0.3], [-1.15, -0.2, 1.5], [-0.8, -0.45, 2.3], [-1.3, 0.1, 0.9]]) { const q = at(du, dw, 0.012), f = new THREE.BoxGeometry(GH, 0.016, 0.016); f.rotateY(cs.rot + r); f.translate(q[0], q[1], q[2]); P.push(paint(f, BRASS)); }
        for (let i = 0; i < 30; i++) { const d = 0.5 + R() * 1.3, t = Math.atan2(sr, -cr) + (R() - 0.5) * 1.8; shard(cs.x + Math.cos(t) * d, cs.z + Math.sin(t) * d, 0.03 + R() * 0.08); }
        text.quad(at(-0.75, 0.48, 0.006), at(-0.41, 0.48, 0.006), at(-0.41, 0.65, 0.006), at(-0.75, 0.65, 0.006), 0, 0, 1, 0.5);
      }
    }
    // chips of plaster off the wall behind, where the bolt that missed went in
    for (let i = 0; i < 10; i++) { const s = 0.02 + R() * 0.04; P.push(slab(s, s * 0.5, s * 1.3, sc.x1 - 0.2 - R() * 1.0, y, sc.z0 + 0.15 + R() * 1.6, R() * 3, PLASTER)); }
    // ---- on the floor: the burn where it fell, and what its skirt scraped on the way down
    const greens = new Sheets();
    { const dk = new THREE.Color(0.8, 0.8, 0.8), sc2 = new THREE.Color(0.55, 0.55, 0.55), gn = new THREE.Color(0.02, 0.2, 0.06), fl = (to, x, z, sx, sz, r, col) => { const c = Math.cos(r), s = Math.sin(r), p = (u, w) => [x + u * c * sx - w * s * sz, y + 0.011, z + u * s * sx + w * c * sz]; to.quad(p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), 0, 0, 1, 1, col); };
      fl(marks, W.x + 0.1, W.z, 1.5, 1.2, a, dk); fl(greens, W.x + ax * 0.2, W.z + az * 0.2, 0.9, 0.7, a + 0.6, gn);
      for (let i = 0; i < 5; i++) fl(marks, W.x - ax * (1.2 + i * 0.5) + (R() - 0.5) * 0.3, W.z - az * (1.2 + i * 0.5) + (R() - 0.5) * 0.3, 0.42, 0.07, a + Math.PI / 2 + (R() - 0.5) * 0.5, sc2); }
    // ---- the meshes
    const body = new THREE.Mesh(mergeGeometries(P.map(g => { if (!g.attributes.normal) g.computeVertexNormals(); return g; })), this.mat); body.matrixAutoUpdate = false; body.name = 'the wreck in Gallery 227'; this.root.add(body);
    this.glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
    if (GL.length) { const m = new THREE.Mesh(mergeGeometries(GL), this.glowMat); m.matrixAutoUpdate = false; this.root.add(m); this.burn = m; }
    const gm = glass.mesh(new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.62, 0.72), transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); gm.renderOrder = 7; this.root.add(gm);
    const sm = glint.mesh(new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 0.38, 0.45), vertexColors: true, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); sm.renderOrder = 4; this.root.add(sm);
    this.textTex = lettering();
    const tm = text.mesh(new THREE.MeshStandardMaterial({ map: this.textTex, roughness: 0.8, emissive: 0xffffff, emissiveMap: this.textTex, emissiveIntensity: 0.3, side: THREE.DoubleSide })); this.root.add(tm);
    // (a dark mark on the boards: nothing is drawn of it but the light it takes away, most in its middle)
    const mm = marks.mesh(new THREE.MeshBasicMaterial({ map: this.halo, vertexColors: true, transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneMinusSrcColorFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    mm.renderOrder = 2; this.root.add(mm);
    const gg = greens.mesh(this.poolM); gg.renderOrder = 3; this.root.add(gg);
  },

  // ---------------------------------------------------------------- the duct: its lining, its floor, its lights
  _duct(k) {
    const S = this.S, H = S.H, by = Object.fromEntries(S.pieces.map(q => [q.id, q]));
    const CH = [['mouth', 'slide1', 'landing1', 'slide2', 'landing2', 'slide3', 'landing3', 'slide4'], ['north', 'stashway', 'stash', 'corner1'], ['east', 'corner2'], ['slide5', 'chamber', 'ramp', 'out']];
    const sheet = TX.duct(), plate = TX.chequer();
    const wallM = new THREE.MeshStandardMaterial({ map: sheet, color: new THREE.Color(0.62, 0.64, 0.68), roughness: 0.55, metalness: 0.35, emissive: new THREE.Color(0.3, 0.28, 0.25), emissiveMap: sheet, side: THREE.DoubleSide });
    const floorM = new THREE.MeshStandardMaterial({ map: plate, color: new THREE.Color(0.6, 0.6, 0.62), roughness: 0.6, metalness: 0.3, emissive: new THREE.Color(0.3, 0.27, 0.23), emissiveMap: plate, side: THREE.DoubleSide });
    const poolM = this.poolM;
    const f = (q, x, z) => floorOf(q, x, z), V = S.vent, vq = by.chamber;
    this.ductMeshes = [];
    for (const ids of CH) {
      const W = new Sheets(), F = new Sheets(), GLs = [], PO = new Sheets(), parts = [];
      for (const id of ids) {
        const q = by[id]; if (!q) continue;
        const len = q.axis === 'x' || (!q.axis && q.x1 - q.x0 >= q.z1 - q.z0) ? q.x1 - q.x0 : q.z1 - q.z0, wid = q.axis === 'x' || (!q.axis && q.x1 - q.x0 >= q.z1 - q.z0) ? q.z1 - q.z0 : q.x1 - q.x0, alongX = q.axis ? q.axis === 'x' : q.x1 - q.x0 >= q.z1 - q.z0;
        const c = [[q.x0, q.z0], [q.x1, q.z0], [q.x1, q.z1], [q.x0, q.z1]].map(([x, z]) => [x, f(q, x, z), z]);
        const ru = alongX ? len / 0.6 : wid / 0.6, rv = alongX ? wid / 0.6 : len / 0.6;
        F.quad([c[0][0], c[0][1] + 0.004, c[0][2]], [c[1][0], c[1][1] + 0.004, c[1][2]], [c[2][0], c[2][1] + 0.004, c[2][2]], [c[3][0], c[3][1] + 0.004, c[3][2]], 0, 0, ru, rv);
        W.quad([c[0][0], c[0][1] + H, c[0][2]], [c[1][0], c[1][1] + H, c[1][2]], [c[2][0], c[2][1] + H, c[2][2]], [c[3][0], c[3][1] + H, c[3][2]], 0, 0, alongX ? len / 1.1 : wid / 1.1, alongX ? wid / 1.1 : len / 1.1);
        // its four sides, less where another piece opens off it and where it opens into a room
        for (const [ax, at, lo, hi] of [['x', q.x0, q.z0, q.z1], ['x', q.x1, q.z0, q.z1], ['z', q.z0, q.x0, q.x1], ['z', q.z1, q.x0, q.x1]]) {
          let gaps = S.joins.filter(j => (j.a === id || j.b === id) && j.ax === ax && Math.abs(j.at - at) < 0.02).map(j => [j.lo, j.hi]);
          if ((id === 'mouth' || id === 'out') && ax === 'x' && at === q.x0) gaps = [[lo, hi]];
          let hole = null; if (id === 'chamber' && ax === 'z' && at === q.z0) hole = [V.lo, V.hi, V.h];      // the vent: the wall stands round it
          gaps.sort((p, n) => p[0] - n[0]); let u = lo; const runs = [];
          for (const [a, b] of gaps) { if (a - u > 0.02) runs.push([u, a]); u = Math.max(u, b); } if (hi - u > 0.02) runs.push([u, hi]);
          const pt = (uu, up) => (ax === 'x' ? [at, f(q, at, uu) + up, uu] : [uu, f(q, uu, at) + up, at]);
          for (const [a, b] of runs) {
            if (hole) { for (const [p0, p1] of [[a, hole[0]], [hole[1], b]]) if (p1 - p0 > 0.01) W.quad(pt(p0, 0), pt(p1, 0), pt(p1, H), pt(p0, H), 0, 0, (p1 - p0) / 1.1, 1); W.quad(pt(hole[0], hole[2]), pt(hole[1], hole[2]), pt(hole[1], H), pt(hole[0], H), 0, 0, 1.4, 0.3); }
            else W.quad(pt(a, 0), pt(b, 0), pt(b, H), pt(a, H), 0, 0, Math.max(1, Math.round((b - a) / 1.1)), 1);
          }
        }
        // the flanges where its lengths meet, and a strip of light in the lid every so often
        const a0 = alongX ? q.x0 : q.z0, a1 = alongX ? q.x1 : q.z1, c0 = alongX ? q.z0 : q.x0, c1 = alongX ? q.z1 : q.x1, cm = (c0 + c1) / 2;
        const P3 = (u, w, up) => { const x = alongX ? u : w, z = alongX ? w : u; return [x, f(q, x, z) + up, z]; };
        const open = (side, u) => S.joins.some(j => (j.a === id || j.b === id) && j.ax === (alongX ? 'z' : 'x') && Math.abs(j.at - side) < 0.02 && u > j.lo - 0.05 && u < j.hi + 0.05);      // (no rib across the mouth of another piece)
        for (let u = a0 + 0.75; u < a1 - 0.4; u += 1.5) {
          const p = P3(u, c0, 0), e = 0.02, i = 0.003;      // (i: 3 mm in off the sheet, so a flange's back is not in the lining's plane, seen from outside the duct)
          if (!open(c0, u)) parts.push(alongX ? box(u - e, u + e, p[1], p[1] + H - i, c0 + i, c0 + 0.025 + i, GALV2) : box(c0 + i, c0 + 0.025 + i, p[1], p[1] + H - i, u - e, u + e, GALV2));
          if (!open(c1, u)) parts.push(alongX ? box(u - e, u + e, p[1], p[1] + H - i, c1 - 0.025 - i, c1 - i, GALV2) : box(c1 - 0.025 - i, c1 - i, p[1], p[1] + H - i, u - e, u + e, GALV2));
          parts.push(alongX ? box(u - e, u + e, p[1] + H - 0.025 - i, p[1] + H - i, c0 + i, c1 - i, GALV2) : box(c0 + i, c1 - i, p[1] + H - 0.025 - i, p[1] + H - i, u - e, u + e, GALV2));
        }
        const green = id === 'chamber' || id === 'slide5' || id === 'corner2' || id === 'stash', every = id === 'east' || id === 'north' ? 5.5 : 3.2, col = green ? GREEN : WARM, kq = id === 'out' ? 1.5 : id === 'east' ? 0.75 : 1;
        for (let u = a0 + Math.min(1.4, len / 2); u < a1 - 0.3; u += every) {
          const gcol = id === 'east' && u > a1 - 9 ? GREEN : col, p = P3(u, cm, H - 0.02), g = new THREE.BoxGeometry(alongX ? 0.5 : 0.08, 0.02, alongX ? 0.08 : 0.5);
          if (q.axis) g.applyMatrix4(new THREE.Matrix4().makeRotationAxis(this.v1.set(alongX ? 0 : 1, 0, alongX ? 1 : 0), (alongX ? 1 : -1) * Math.atan((q.h1 - q.h0) / len)));
          g.translate(p[0], p[1], p[2]); const cc = gcol.clone().multiplyScalar(1.6 * kq); GLs.push(paint(g, 0xffffff)); { const a = GLs[GLs.length - 1].attributes.color; for (let i = 0; i < a.count; i++) a.setXYZ(i, cc.r, cc.g, cc.b); }
          const s = 1.1, pc = gcol.clone().multiplyScalar(0.2 * kq), fq = (du, dw) => P3(u + du, cm + dw, 0.012);
          PO.quad(fq(-s, -wid / 2), fq(s, -wid / 2), fq(s, wid / 2), fq(-s, wid / 2), 0, 0, 1, 1, pc);
        }
      }
      // what belongs to this stretch besides
      if (ids.includes('mouth')) this._boot(parts);
      if (ids.includes('stash')) this._stash(parts, GLs, PO, by.stash);
      if (ids.includes('east')) this._fan(parts);
      if (ids.includes('chamber')) this._vent(parts, W, vq);
      const add = (m, name) => { m.name = name; m.matrixAutoUpdate = false; m.updateMatrix(); this.root.add(m); this.ductMeshes.push(m); return m; };
      add(W.mesh(wallM), 'duct lining: ' + ids[0]); add(F.mesh(floorM), 'duct floor: ' + ids[0]);
      if (parts.length) add(new THREE.Mesh(mergeGeometries(parts), this.mat), 'duct fittings: ' + ids[0]);
      if (GLs.length) add(new THREE.Mesh(mergeGeometries(GLs), this.glowMat), 'duct lights: ' + ids[0]);
      if (!PO.empty) { const m = add(PO.mesh(poolM), 'duct light on the floor: ' + ids[0]); m.renderOrder = 3; }
    }
  },
  // The boot on the corridor's side of the wall: a low box of riveted sheet, what anybody in the corridor sees of it.
  _boot(P) {
    const B = this.S.boot, t = 0.03;
    P.push(box(B.x0, B.x1, B.y, B.top, B.z0 - t, B.z0, GALV), box(B.x0, B.x1, B.y, B.top, B.z1, B.z1 + t, GALV), box(B.x1, B.x1 + t, B.y, B.top, B.z0 - t, B.z1 + t, GALV), box(B.x0, B.x1 + t, B.top, B.top + t, B.z0 - t, B.z1 + t, GALV));
    for (const zz of [B.z0 - t, B.z1 + t]) for (let x = B.x0 + 0.12; x < B.x1; x += 0.3) for (const yy of [B.y + 0.08, B.top - 0.08]) { const r = new THREE.SphereGeometry(0.012, 6, 4); r.translate(x, yy, zz); P.push(paint(r, GALV2)); }
    // an angle round its foot, outside it. (Not one block under the whole of it: the duct goes down through the floor in
    // there, and the block hung across the head of the first slide, a dark slab filling the view going in and coming out.)
    const e = 0.02, y1 = B.y + 0.05;
    P.push(box(B.x0, B.x1 + t + e, B.y, y1, B.z0 - t - e, B.z0 - t, DARK), box(B.x0, B.x1 + t + e, B.y, y1, B.z1 + t, B.z1 + t + e, DARK), box(B.x1 + t, B.x1 + t + e, B.y, y1, B.z0 - t, B.z1 + t, DARK));
  },
  // The mice's stash, in the little room at the end of its own passage: what they have carried off so far.
  _stash(P, GL, PO, q) {
    const y = q.h0, x = q.x0 + 0.5, z = (q.z0 + q.z1) / 2, R = TX.rng(9), gd = this.gd;
    for (let i = 0; i < 22; i++) { const g = new THREE.CylinderGeometry(0.012, 0.012, 0.03 + R() * 0.03, 6); g.rotateZ(Math.PI / 2); g.rotateY(R() * 6.3); g.translate(x + R() * 0.7 - 0.2, y + 0.013 + (i % 3) * 0.012, z + (R() - 0.5) * 1.2); P.push(paint(g, R() < 0.5 ? 0x8d949b : COPPER)); }
    for (const [dx, dz, r] of [[0.05, -0.5, 0.07], [0.25, 0.42, 0.07], [0.5, -0.15, 0.07]]) { const w = new THREE.CylinderGeometry(r, r, 0.05, 12); w.rotateX(Math.PI / 2 - 0.25); w.translate(x + dx, y + r, z + dz); P.push(paint(w, 0x111214)); }
    { const a = new THREE.CylinderGeometry(0.006, 0.006, 0.34, 6); a.rotateZ(1.2); a.translate(x + 0.2, y + 0.07, z + 0.1); P.push(paint(a, 0x9aa0a8)); }      // an aerial
    if (gd && gd.glowGeo) { const v = gd.glowGeo.clone(); v.translate(0, -0.85, 0); v.scale(0.9, 0.9, 0.9); v.rotateX(-0.5); v.rotateY(1.3); v.translate(x + 0.1, y + 0.1, z); const c = new THREE.Color(0.25, 1.1, 1.6); GL.push(paint(v, 0xffffff)); const at = GL[GL.length - 1].attributes.color; for (let i = 0; i < at.count; i++) at.setXYZ(i, c.r * 0.7, c.g * 0.7, c.b * 0.7); }      // a visor, still lit: they like that one
    { const c = new THREE.CylinderGeometry(0.16, 0.16, 0.07, 3, 1, false, 0, 1.1); c.translate(x + 0.55, y + 0.036, z + 0.45); P.push(paint(c, 0xe0b53a)); }      // and a rind of cheese
    P.push(slab(0.2, 0.004, 0.14, x + 0.45, y + 0.004, z - 0.5, 0.4, 0xe8e2d0));                                                                     // a page, chewed
    this.stashAt = { x: x + 0.2, y, z };
  },
  // The fan: set in the floor of the east run, a ring round it and a grille over it, its rotor turning underneath.
  _fan(P) {
    const F = this.S.fan, r = F.r, y = F.y;
    { const t = new THREE.TorusGeometry(r + 0.03, 0.03, 6, 22); t.rotateX(Math.PI / 2); t.translate(F.x, y + 0.02, F.z); P.push(paint(t, IRON)); }
    for (let i = -3; i <= 3; i++) { const w = Math.sqrt(Math.max(0.001, r * r - (i * r / 3.5) ** 2)); P.push(box(F.x + i * r / 3.5 - 0.008, F.x + i * r / 3.5 + 0.008, y + 0.03, y + 0.045, F.z - w, F.z + w, DARK)); }
    { const d = new THREE.CircleGeometry(r, 20); d.rotateX(-Math.PI / 2); d.translate(F.x, y + 0.006, F.z); P.push(paint(d, 0x050607)); }
    const blades = []; for (let i = 0; i < 5; i++) { const b = new THREE.BoxGeometry(r * 0.86, 0.006, 0.13); b.translate(r * 0.5, 0, 0); b.rotateX(0.35); b.rotateY(i * Math.PI * 2 / 5); blades.push(paint(b, 0x6c747c)); }
    { const hub = new THREE.CylinderGeometry(0.07, 0.07, 0.03, 10); blades.push(paint(hub, 0x2a2d32)); }
    const m = this.rotor = new THREE.Mesh(mergeGeometries(blades), this.mat); m.position.set(F.x, y + 0.018, F.z); m.userData.always = true; this.root.add(m);
  },
  // The vent over the store: the sides of the hole through the wall, its bars, and a frame round it on the store's side.
  _vent(P, W, q) {
    const V = this.S.vent, y = V.y, z0 = V.z, z1 = q.z0, top = y + V.h;
    W.quad([V.lo, y, z0], [V.hi, y, z0], [V.hi, y, z1], [V.lo, y, z1], 0, 0, 1.4, 0.4); W.quad([V.lo, top, z0], [V.hi, top, z0], [V.hi, top, z1], [V.lo, top, z1], 0, 0, 1.4, 0.4);
    W.quad([V.lo, y, z0], [V.lo, y, z1], [V.lo, top, z1], [V.lo, top, z0], 0, 0, 0.4, 0.5); W.quad([V.hi, y, z0], [V.hi, y, z1], [V.hi, top, z1], [V.hi, top, z0], 0, 0, 0.4, 0.5);
    for (let x = V.lo + 0.1; x < V.hi - 0.02; x += 0.2) P.push(box(x - 0.011, x + 0.011, y, top, z1 - 0.05, z1 - 0.028, IRON));      // the bars: a mouse's width apart
    P.push(box(V.lo, V.hi, y + V.h * 0.5 - 0.012, y + V.h * 0.5 + 0.012, z1 - 0.062, z1 - 0.05, IRON));
    const e = 0.06, zf = z0 - 0.02;
    P.push(box(V.lo - e, V.hi + e, y - e, y, zf, z0, DARK), box(V.lo - e, V.hi + e, top, top + e, zf, z0, DARK), box(V.lo - e, V.lo, y, top, zf, z0, DARK), box(V.hi, V.hi + e, y, top, zf, z0, DARK));
  },

  // ---------------------------------------------------------------- the two grilles
  _grilles(k) {
    const S = this.S, P = [];
    this.leaves = S.mouths.map((m, i) => {
      const r = k.plan.byId[m.room], y = r.y, w = m.hi - m.lo, g = louvre(w, m.h, 9);
      // a frame of angle round the hole, on the room's side
      const e = 0.05, x = m.x + m.nx * 0.0165;      // (its back a millimetre short of the wall's line: not into the duct's mouth, whose sides are in the same planes as its ends)
      P.push(box(x - 0.0155, x + 0.0155, y, y + m.h + e, m.lo - e, m.lo, DARK), box(x - 0.0155, x + 0.0155, y, y + m.h + e, m.hi, m.hi + e, DARK), box(x - 0.0155, x + 0.0155, y + m.h, y + m.h + e, m.lo - e, m.hi + e, DARK));
      const leaf = new THREE.Mesh(g, this.mat), pivot = new THREE.Group(); leaf.rotation.y = -Math.PI / 2; pivot.add(leaf);      // (its face to the room, its foot on the pivot)
      pivot.position.set(m.x + m.nx * 0.03, y + 0.006, m.z); pivot.userData.always = true; this.root.add(pivot);
      return { m, pivot, k: 0, want: 0, i };
    });
    const fr = new THREE.Mesh(mergeGeometries(P), this.mat); fr.matrixAutoUpdate = false; fr.name = 'grille frames'; this.root.add(fr);
  },
  // Open (or shut) a grille: its leaf goes over on its foot, into the room, and lies there; and it is no longer in the way.
  _grilleSet(n, open, now = false) {
    const L = this.leaves && this.leaves[n]; if (!L) return;
    L.want = open ? 1 : 0; L.m.gate.off = !!open; if (now) { L.k = L.want; this._leaf(L); }
  },
  _leaf(L) { const e = L.k < 1 ? L.k * L.k : 1; L.pivot.rotation.z = (Math.PI / 2 - 0.015) * e * (L.m.nx < 0 ? 1 : -1); },

  // ---------------------------------------------------------------- the three mice
  _mice(k) {
    if (this.trio) return true;
    if (!mice.placed) return false;
    const src = mice.list && mice.list[0] && mice.list[0].fig && mice.list[0].fig.children[0];
    const fur = src ? src.material : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, color: 0xb8d8b4, emissive: 0x55cc66, emissiveIntensity: 0.6 });      // (the museum's own mice's coat, their very material: no shader of its own to make)
    const G0 = mouseGeometry(), glow = TX.radial(0, 1.2), poolGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const poolMat = new THREE.MeshBasicMaterial({ map: glow, color: new THREE.Color(0.24, 0.75, 0.32), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    this.trio = [0, 1, 2].map(i => {
      const g = new THREE.Group(); g.rotation.order = 'YXZ'; g.userData.always = true;
      const fig = new THREE.Group(); fig.scale.setScalar(MOUSE); g.add(fig);
      const tailG = i ? mouseGeometry().tail : G0.tail, tail = new THREE.Mesh(tailG, fur); tail.position.set(...TAIL_ROOT);
      fig.add(new THREE.Mesh(G0.body, fur), tail);
      const pool = new THREE.Mesh(poolGeo, poolMat); pool.scale.setScalar(1.5); pool.renderOrder = 2; pool.userData.always = true;
      this.root.add(g, pool);
      return { i, g, fig, tail, pool, x: 0, y: 0, z: 0, yaw: 0, pitch: 0, spd: 0, ph: i * 2.1, show: false, lat: [0.26, -0.24, 0.02][i], lag: [0, 0.55, 1.1][i] };
    });
    // Pip's eyepiece: a band round the head, a little housing over one eye, a lit lens, and the reticle it throws in front.
    // (A headset, in black against the green of him: the band over the crown, an earpiece with a short aerial, a square
    // housing over the left eye with an amber lens in it, and the reticle, amber too, hung in the air a nose's length ahead.)
    { const pip = this.trio[0], parts = [], BLK = 0x05060a;
      const band = new THREE.TorusGeometry(0.0225, 0.0034, 5, 16, Math.PI * 1.15); band.rotateZ(-0.08 * Math.PI); band.rotateY(0.12); band.translate(0, 0.047, 0.05); parts.push(paint(band, BLK));
      const hs = new THREE.BoxGeometry(0.021, 0.019, 0.013); hs.rotateY(0.35); hs.translate(0.0138, 0.0522, 0.0712); parts.push(paint(hs, BLK));
      const ear = new THREE.CylinderGeometry(0.0075, 0.0075, 0.006, 10); ear.rotateZ(Math.PI / 2); ear.translate(0.0235, 0.048, 0.05); parts.push(paint(ear, BLK));
      const aer = new THREE.CylinderGeometry(0.0009, 0.0009, 0.04, 4); aer.rotateZ(-0.25); aer.translate(0.029, 0.068, 0.048); parts.push(paint(aer, 0x30343a));
      pip.fig.add(new THREE.Mesh(mergeGeometries(parts), new THREE.MeshBasicMaterial({ vertexColors: true })));
      const lit = []; { const ln = new THREE.CircleGeometry(0.0064, 12); ln.rotateY(0.35); ln.translate(0.0162, 0.0522, 0.0782); lit.push(ln.toNonIndexed()); const tip = new THREE.SphereGeometry(0.0024, 6, 4); tip.translate(0.034, 0.0875, 0.048); lit.push(tip.toNonIndexed()); }
      this.lensMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.1, 0.25), toneMapped: false }); pip.fig.add(new THREE.Mesh(mergeGeometries(lit), this.lensMat));
      const rt = new THREE.Mesh(new THREE.PlaneGeometry(0.036, 0.036), new THREE.MeshBasicMaterial({ map: reticleTex(), color: new THREE.Color(2.4, 0.9, 0.2), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
      rt.rotation.y = 0.35; rt.position.set(0.0245, 0.0522, 0.1); rt.renderOrder = 8; pip.fig.add(rt); this.reticle = rt; }
    // what the last one out carries: a lit cell from inside the robot, in its mouth
    { const c = new THREE.CylinderGeometry(0.006, 0.006, 0.03, 8); c.rotateZ(Math.PI / 2); c.translate(0, 0.04, 0.108); const m = new THREE.Mesh(c, new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 1.6, 2.2), toneMapped: false })); m.visible = false; this.trio[2].fig.add(m); this.cell = m; }
    if (k.G.warm) k.G.warm(this.root);
    this._perch();
    return true;
  },
  // Where each is when it is at work on the wreck: Pip on top, one at the panel, one in the head.
  _perch() {
    const S = this.S, sc = S.scene, W = sc.wreck, y = sc.y, a = W.yaw, ax = Math.sin(a), az = Math.cos(a), px = az, pz = -ax, t = this.trio; if (!t) return;
    const on = !st.seen;
    Object.assign(t[0], { x: W.x + ax * 0.1, y: y + 0.69, z: W.z + az * 0.1, yaw: a + 2.2, pitch: 0, show: on });
    Object.assign(t[1], { x: W.x - px * 0.5 + ax * 0.4, y, z: W.z - pz * 0.5 + az * 0.4, yaw: Math.atan2(px, pz), pitch: -0.75, show: on });      // (on the room's side of it, forepaws up on the shell)
    Object.assign(t[2], { x: sc.head.x + Math.sin(a + 2.1) * 0.2, y: y + 0.14, z: sc.head.z + Math.cos(a + 2.1) * 0.2, yaw: a + 2.1 + Math.PI, pitch: 0.35, show: on });
    for (const m of t) { m.x0 = m.x; m.y0 = m.y; m.z0 = m.z; m.yaw0 = m.yaw; m.pitch0 = m.pitch; m.spd = 0; m.scale = 1; }
    if (this.cell) this.cell.visible = false;
  },
  _pose(m, dt) {
    m.g.visible = m.pool.visible = !!m.show; if (!m.show) return;
    const run = Math.min(1, m.spd / 2.5); m.ph += dt * (run ? 10 + m.spd * 2.2 : 2.2);
    const bob = run ? Math.abs(Math.sin(m.ph)) * 0.012 : 0, c = Math.sin(m.ph * 2) * run, s = MOUSE * (m.scale == null ? 1 : m.scale);
    // Sat up (m.sit, 0 to 1), it rocks back onto its haunches: the body is turned about them, not about its middle (which
    // put its rump through the floor), so the haunches stay where they were and the head comes up.
    const sit = m.sit || 0, base = m.pitch + (run ? Math.sin(m.ph) * 0.08 : 0), pitch = base - 0.62 * sit + (m.nod || 0), yaw = m.yaw + (m.twitch || 0);
    let oy = 0, oz = 0;
    if (sit) { const hy = 0.012 * s, hz = -0.04 * s, rot = a => [hy * Math.cos(a) - hz * Math.sin(a), hy * Math.sin(a) + hz * Math.cos(a)], p0 = rot(base), p1 = rot(pitch); oy = p0[0] - p1[0]; oz = p0[1] - p1[1]; }
    m.g.position.set(m.x + (m.dx || 0) + Math.sin(m.yaw) * oz, m.y + 0.002 + bob + oy, m.z + (m.dz || 0) + Math.cos(m.yaw) * oz); m.g.rotation.set(pitch, yaw, 0);
    const q = m.squash || 0; m.fig.scale.set(s * (1 - 0.03 * c + q * 0.5), s * (1 - 0.06 * c - q), s * (1 + 0.09 * c));
    const fl = m.flick || 0; m.tph = (m.tph || 0) + dt * (0.6 + 9 * fl) * (run ? 1.6 : 1);
    poseTail(m.tail.geometry, run ? m.ph : m.tph, 0.012 + 0.028 * (1 - run) + 0.05 * fl, 0.03 * Math.sin(m.ph * 0.23) * (1 - run), TAIL_ROOT[1] + (m.pitch < -0.2 ? 0 : 0));
    m.pool.position.set(m.x, m.floor != null ? m.floor + 0.006 : m.y + 0.006, m.z); m.pool.material.opacity = 0.8;
  },
  // One mouse's chatter: three to five little notes, each 40 ms, in its own voice (Pip lowest), shaped by what it is saying.
  _chirp(k, m, shape = 'q', vol = 0.014) {
    const base = [2350, 2900, 3400][m.i] * (0.97 + Math.random() * 0.06), S = { q: [1, 1.12, 1.27], a: [1.24, 1.06, 0.93], up: [1, 1.34], hm: [0.92, 0.98, 0.92], trill: [1, 1.19, 1, 1.19, 1.34], alarm: [1.5, 1.42, 1.5] }[shape] || [1, 1.2];
    S.forEach((r, i) => k.synth.note(base * r, shape === 'alarm' ? 0.05 : 0.04, { type: 'sine', vol: vol * (i === S.length - 1 ? 0.85 : 1), at: i * (shape === 'trill' ? 0.045 : 0.06), attack: 0.004 }));
  },
  _squeak(k, n = 0, vol = 0.02) { const a = MOTIF[n % 4], b = MOTIF[(n % 4) + 1]; k.synth.note(hz(a.midi + 36), 0.05, { type: 'sine', vol }); k.synth.note(hz(b.midi + 36), b.beats > 1 ? 0.12 : 0.05, { type: 'sine', vol: vol * 0.9, at: 0.09 }); },

  // ---------------------------------------------------------------- the scene
  // Is the toy free for it? (As the green lamp's gift asks: src/greenlamp.js _free.)
  _free(k) {
    const G = k.G, v = G.vehicle;
    return G.state === 'play' && !G.racing && G.mode !== 'race' && !k.plan.racing && !G.ride && !G.held && !G.study && !G.cutscene && !G.cineEye && !(G.heist && G.heist.active) && !!v && !v.rail;
  },
  _ui() {
    if (this.skipEl) return;
    document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
    const b = this.skipEl = document.createElement('button'); b.id = 'sskip'; b.type = 'button'; b.tabIndex = -1; b.hidden = true; b.textContent = 'Skip';
    // (No preventDefault on the pointerdown: it would cancel the focus a click gives, and in itch's frame the keys would never arrive.)
    b.addEventListener('pointerdown', () => this.skip());
    (document.getElementById('hud') || document.body).append(b);
    const f = this.fadeEl = document.createElement('div'); f.id = 'sfade'; document.body.append(f);
    const s = this.scopeEl = document.createElement('div'); s.id = 'scope'; s.innerHTML = '<i class="ret"></i><b class="tag" role="status"></b>'; document.body.append(s);
    this.retEl = s.querySelector('.ret'); this.tagEl = s.querySelector('.tag');
  },
  _begin(k) {
    if (this.run || !this.S || !this._mice(k)) return false;
    const G = k.G, v = G.vehicle, S = this.S, sc = S.scene, y = sc.y, W = sc.wreck, m0 = S.mouths[0], cam = G.camera;
    this._ui(); this._perch(); for (const m of this.trio) m.show = true;
    st.seen = true; save();                                             // from here on it has been seen: leave now and the grille is open next time
    if (G.tm && G.tm.event) G.tm.event('scavengers', sc.room, { play: Math.round((G.tm && G.tm.play) || 0), toy: v.kind });
    const calm = !!(G.set && G.set.reduce) || !!k.museum.calm, p = v.pos.clone();
    const toToy = Math.atan2(p.x - W.x, p.z - W.z), l0 = cam.getWorldDirection(new THREE.Vector3()).multiplyScalar(4).add(cam.position);
    // The cameras. Wide: low, out in the room on the toy's side of the wreck, the mice on it against the dark corner.
    // (on the room's side of it, its flank and its plate to the lens and the dark corner behind; not the toy's side, which may be its underside)
    const ax = Math.sin(W.yaw), az = Math.cos(W.yaw), wide = new THREE.Vector3(W.x - az * 2.7 + ax * 0.9, y + 0.55, W.z + ax * 2.7 + az * 0.9), wideLook = new THREE.Vector3(W.x + ax * 0.3, y + 0.42, W.z + az * 0.3);
    const pip = this.trio[0], pipHead = new THREE.Vector3(pip.x, pip.y + 0.09, pip.z);
    if (this.cell) this.cell.visible = false; this.lensMat.color.setRGB(2.6, 1.1, 0.25).multiplyScalar(0.18);      // (the cell is got out later; the eyepiece is up, dark, until it is wanted)
    const closeA = wrap(toToy + 0.6), close = new THREE.Vector3(pip.x + Math.sin(closeA) * 0.62, pip.y + 0.13, pip.z + Math.cos(closeA) * 0.62);
    // The last: from beside the wreck, looking along their run to the grille.
    const gx = m0.x, gz = m0.z, run = new THREE.Vector3(W.x - 1.3, y + 1.5, W.z - 1.4), runLook = new THREE.Vector3(gx - 1.2, y + 0.2, gz + 0.7);
    // Their ways to the grille: off the wreck, round the room's own case, and in.
    const via = [{ x: gx - 2.0, z: gz + 0.25 }, { x: gx - 0.5, z: gz }, { x: gx + 0.9, z: gz }];
    for (const m of this.trio) {
      m.path = [{ x: m.x0, z: m.z0 }, { x: W.x + (m.x0 - W.x) * 1.5 + 0.5, z: W.z + (m.z0 - W.z) * 1.5 - 0.7 }, ...via.map(q => ({ x: q.x, z: q.z + m.lat * 0.5 }))];
      // (Pip, first, stops beside the grille and waits: out from the wall and off to one side of the way the others go in)
      if (m === pip) { m.path.splice(3, 0, { x: gx - 0.85, z: gz + 0.62 }); m.holdI = 3; }
      m.cum = [0]; for (let i = 1; i < m.path.length; i++) m.cum.push(m.cum[i - 1] + Math.hypot(m.path[i].x - m.path[i - 1].x, m.path[i].z - m.path[i - 1].z)); m.s = 0;
      m.holdS = m === pip ? m.cum[3] : Infinity; m.atHold = null; m.runYaw = null;
    }
    // The huddle: the three of them talking it over (the one from the head backed out of it by then), from the wide shot's
    // side (the plate's: from the toy's, the robot's base stands in the way), brought in near enough to see who turns to whom.
    const [, pry, dig] = this.trio, dgx = dig.x0 - Math.sin(dig.yaw0) * 0.28, dgz = dig.z0 - Math.cos(dig.yaw0) * 0.28;
    const hLook = new THREE.Vector3((pip.x0 + pry.x0 + dgx) / 3, y + 0.36, (pip.z0 + pry.z0 + dgz) / 3), hud = { at: wide.clone().lerp(hLook, 0.3).setY(y + 0.78), look: hLook.setY(y + 0.3) };
    this.run = { T: 0, beat: 'find', calm, fired: {}, skip: null, p, yaw: v.yaw, py: v.pos.y, c0: cam.position.clone(), l0, fov0: cam.fov, wide, wideLook, close, pipHead, run, runLook, toToy, hud,
      eye: { at: new THREE.Vector3(), look: new THREE.Vector3(), fov: cam.fov } };
    this.held = k.hold(() => {}); v.vel.set(0, 0, 0);
    G.cutscene = inp => { if (this.run && this.run.T > 0.5 && (inp.took('pause') || inp.took('back'))) this.skip(); inp.queue.clear(); };
    const gd = this.gd; if (gd) { this.gdHold = gd; gd.grace = Math.max(gd.grace || 0, G.t + 1e6); }      // (no robot takes the toy in the middle of this)
    document.body.classList.add('scine'); this.skipEl.hidden = false;
    return true;
  },
  skip() { const r = this.run; if (!r || r.skip != null) return false; r.skip = 0; if (this.fadeEl) this.fadeEl.style.opacity = '1'; return true; },
  _once(key, at, fn) { const r = this.run; if (r.T >= at && !r.fired[key]) { r.fired[key] = true; fn(); } },
  _play(dt, k) {
    const r = this.run, G = k.G, v = G.vehicle, S = this.S, sc = S.scene, y = sc.y, calm = r.calm, t3 = this.trio; if (G.scav.rate) dt *= G.scav.rate;
    r.T += dt;
    if (r.skip != null && (r.skip += dt) > 0.24) return this._end(k);
    const t = r.T;
    r.beat = t < T.eye ? 'find' : t < T.pov ? 'eye' : t < T.huddle ? 'pov' : t < T.go ? 'huddle' : 'go';
    v.pos.y = r.py; v.vel.set(0, 0, 0); if (v.speed !== undefined) v.speed = 0; v.yaw = r.yaw; v.sync(0);
    // ---- the mice
    const [pip, pry, dig] = t3, toward = (m, x, z) => Math.atan2(x - m.x, z - m.z), atToy = m => toward(m, r.p.x, r.p.z);
    const turn = (m, want, f) => m.yaw0 + wrap(want - m.yaw0) * f, jig = (f, a) => (calm ? 0 : Math.sin(t * f) * a);
    const say = (key, at, m, shape, vol) => this._once(key, at, () => { this._chirp(k, m, shape, vol); m.flick = 1; });
    for (const m of t3) { m.sit = 0; m.nod = 0; m.twitch = 0; m.squash = 0; m.dx = 0; m.dz = 0; m.flick = Math.max(0, (m.flick || 0) - dt * 1.5); }
    if (t < T.go) {
      for (const m of t3) { m.spd = 0; m.x = m.x0; m.y = m.y0; m.z = m.z0; m.pitch = m.pitch0; }
      const work = 1 - ease(span(t, T.alarm, T.alarm + 0.3)), relax = ease(span(t, T.huddle, T.huddle + 0.6));
      // Pip, on top, keeping watch: washes its face, sniffs the air, hears the toy and snaps round to it; sits up on its
      // haunches, puts its eyepiece down over its eye and looks (the scan); then, at ease, turns to the others and talks it
      // over; looks at the toy, and over at the grille: this way.
      { const groom = calm ? 0 : span(t, 0.3, 0.45) * (1 - span(t, 1.35, 1.55));
        pip.sit = Math.max(0.75 * groom, 0.6 * ease(span(t, T.alarm, T.alarm + 0.25)), ease(span(t, T.eye + 0.1, T.eye + 0.6))) * (1 - 0.6 * relax) * (1 - ease(span(t, T.huddle + 1.7, T.huddle + 2.0)));
        pip.nod = groom * Math.sin(t * 34) * 0.07; pip.squash = groom * Math.sin(t * 17) * 0.04;
        pip.twitch = jig(41, 0.035) * (span(t, 1.6, 1.7) * (1 - span(t, 2.3, 2.4)) + span(t, T.eye + 0.6, T.eye + 0.7) * (1 - span(t, T.raise - 0.1, T.raise)));
        const look = pip.yaw0 + (calm ? 0 : Math.sin(t * 1.3) * 0.3) * (1 - span(t, T.alarm - 0.2, T.alarm));
        const snap = calm ? (t >= T.alarm ? 1 : 0) : ease(span(t, T.alarm, T.alarm + 0.22));
        pip.yaw = look + wrap(atToy(pip) - look) * snap;
        if (t >= T.huddle) {      // to the others, back to the toy, then a turn of the head to the grille
          const m0 = S.mouths[0], others = toward(pip, (pry.x + dig.x) / 2, (pry.z + dig.z) / 2), g = toward(pip, m0.x, m0.z);
          const a1 = ease(span(t, T.huddle, T.huddle + 0.35)), a2 = ease(span(t, T.huddle + 1.2, T.huddle + 1.45)), a3 = ease(span(t, T.huddle + 1.6, T.huddle + 1.8));
          let w = atToy(pip); w += wrap(others - w) * a1 * (1 - a2); w += wrap(g - w) * a3; pip.yaw = w;
        }
        pip.pitch = pip.pitch0 - 0.12 * ease(span(t, T.alarm, T.alarm + 0.3)) * (1 - relax); }
      say('p-hm', 1.8, pip, 'hm', 0.011); say('p-alarm', T.alarm, pip, 'alarm', 0.024); say('p-look', T.eye + 0.5, pip, 'q', 0.014);
      say('p-trill', T.huddle + 0.15, pip, 'trill', 0.017); say('p-come', T.huddle + 1.65, pip, 'q', 0.016);
      // The one at the panel heaves at it, asks the one in the head something, stops dead at the alarm and looks; after,
      // it gets down off the shell and turns to Pip, and is nudged.
      { const ask = (1 - ease(span(t, 1.15, 1.45))) * ease(span(t, 0.45, 0.7)), back = ease(span(t, T.huddle + 1.25, T.huddle + 1.5));
        pry.pitch = pry.pitch0 + jig(7, 0.09) * work * (1 - ask) + 0.5 * (1 - work) * (1 - relax) - pry.pitch0 * relax;
        pry.yaw = turn(pry, toward(pry, dig.x0, dig.z0), 0.35 * ask * work) + wrap(atToy(pry) - pry.yaw0) * (1 - work) * (1 - relax);
        if (relax > 0) pry.yaw = turn(pry, toward(pry, pip.x, pip.z), relax * (1 - back)) + wrap(atToy(pry) - pry.yaw0) * back;
        pry.sit = 0.35 * relax * (1 - ease(span(t, T.huddle + 1.7, T.huddle + 2.0)));
        const shove = span(t, T.huddle + 1.0, T.huddle + 1.12) * (1 - span(t, T.huddle + 1.25, T.huddle + 1.5)), sx = pry.x0 - dig.x0, sz = pry.z0 - dig.z0, sl = Math.hypot(sx, sz) || 1;
        pry.dx = sx / sl * 0.06 * shove; pry.dz = sz / sl * 0.06 * shove; }
      say('r-q', 0.5, pry, 'q', 0.013); say('r-ok', 1.75, pry, 'up', 0.012); say('r-up', T.huddle + 0.6, pry, 'a', 0.013);
      // The one in the robot's head, busy in there, answers from inside (muffled), backs out at the alarm and looks; after,
      // comes out with its prize, a lit cell, in its mouth, turns to Pip and nudges the other.
      { const back = ease(span(t, T.alarm + 0.1, T.alarm + 0.55)), nudge = span(t, T.huddle + 0.9, T.huddle + 1.0) * (1 - span(t, T.huddle + 1.3, T.huddle + 1.5));
        dig.x = dig.x0 - Math.sin(dig.yaw0) * 0.28 * back; dig.z = dig.z0 - Math.cos(dig.yaw0) * 0.28 * back; dig.y = dig.y0 * (1 - back) + y * back; dig.pitch = dig.pitch0 * (1 - back) - 0.15 * back * (1 - relax);
        dig.yaw = dig.yaw0 + jig(9, 0.12) * work + wrap(atToy(dig) - dig.yaw0) * back * (1 - relax);
        if (relax > 0) { const toPip = toward(dig, pip.x, pip.z); dig.yaw = turn(dig, toPip, relax) + wrap(toward(dig, pry.x0, pry.z0) - toPip) * nudge * relax; }
        const shove = span(t, T.huddle + 0.95, T.huddle + 1.08) * (1 - span(t, T.huddle + 1.2, T.huddle + 1.45)), sx = pry.x0 - dig.x, sz = pry.z0 - dig.z, sl = Math.hypot(sx, sz) || 1;
        dig.dx = sx / sl * 0.09 * shove; dig.dz = sz / sl * 0.09 * shove; dig.ph += dt * 6 * work; }
      say('d-a', 0.95, dig, 'a', 0.008); say('d-up', 2.05, dig, 'up', 0.009); say('d-ha', T.huddle + 0.95, dig, 'trill', 0.012);
      this._once('cell', T.huddle + 0.3, () => { if (this.cell) this.cell.visible = true; });
    } else {
      // And they go: off the wreck, across the floor and in at the grille. Pip goes first, but waits beside the grille, sat
      // up and turned to the toy, until the others are in; a squeak, a turn of the head to the grille; then it goes too.
      for (const m of t3) {
        const lead = m === pip, wait = lead && t < T.leave, tt = lead && t >= T.leave ? t - T.leave : t - T.go - m.lag * 0.38; if (tt < 0) { m.spd = 0; continue; }
        m.spd = Math.min(7.2, 2 + tt * 9); m.pitch = 0;
        if (wait && m.s + m.spd * dt >= m.holdS) {
          m.s = m.holdS; m.spd = 0; const h = m.path[m.holdI]; m.x = h.x; m.z = h.z; m.y = y; if (m.atHold == null) m.atHold = t;
          const turned = calm ? 1 : ease(span(t, m.atHold, m.atHold + 0.3)), want = atToy(m), from = m.runYaw == null ? want : m.runYaw;
          m.yaw = from + wrap(want - from) * turned + wrap(toward(m, S.mouths[0].x, S.mouths[0].z) - want) * ease(span(t, T.leave - 0.7, T.leave - 0.45)) * turned;
          m.sit = turned * (1 - ease(span(t, T.leave - 0.45, T.leave - 0.2))); m.twitch = jig(41, 0.03) * turned;
          say('p-beckon', m.atHold + 0.2, m, 'trill', 0.018);
          continue;
        }
        m.s += m.spd * dt;
        const C = m.cum, P = m.path; let i = 1; while (i < P.length - 1 && C[i] < m.s) i++;
        const a = P[i - 1], b = P[i], f = Math.max(0, Math.min(1, (m.s - C[i - 1]) / (C[i] - C[i - 1] || 1)));
        m.x = a.x + (b.x - a.x) * f; m.z = a.z + (b.z - a.z) * f; m.yaw = m.runYaw = Math.atan2(b.x - a.x, b.z - a.z);
        m.y = Math.max(y, m.y0 - (m.s / 0.5) * (m.y0 - y)); if (m.s >= C[C.length - 1]) m.show = false;
      }
      this._once('patter', T.go, () => { for (let i = 0; i < 9; i++) k.synth.noise(0.03, { vol: 0.012, lp: 5200, at: 0.12 + i * 0.16 }); });
      this._once('patter2', T.leave, () => { for (let i = 0; i < 4; i++) k.synth.noise(0.03, { vol: 0.01, lp: 5200, at: 0.08 + i * 0.15 }); });
    }
    for (const m of t3) { m.floor = y; this._pose(m, dt); }
    this._once('grille', T.grille, () => { this._grilleSet(0, true); k.synth.noise(0.16, { vol: 0.07, lp: 2600 }); k.synth.note(190, 0.3, { type: 'triangle', vol: 0.04 }); k.synth.noise(0.1, { vol: 0.05, lp: 1800, at: 0.42 }); });
    // ---- a spark from the opened panel as the scene begins (not with Reduce motion)
    if (!calm) this._once('spark', 0.9, () => this._spark(k, 10));
    // ---- the eyepiece: down over the eye, its lens lighting; dimmed again once it is done looking
    { const on = calm ? (t >= T.raise ? 1 : 0) : ease(span(t, T.raise, T.raise + 0.25)), off = 1 - 0.5 * ease(span(t, T.huddle + 0.2, T.huddle + 0.6));
      this.lensMat.color.setRGB(2.6, 1.1, 0.25).multiplyScalar((0.18 + 0.82 * on) * off);
      this._once('click', T.raise, () => { k.synth.note(3300, 0.02, { type: 'square', vol: 0.006 }); k.synth.note(880, 0.12, { type: 'sine', vol: 0.01, at: 0.03 }); }); }
    // ---- the camera (set first: the reticle is put where the toy is in this frame's view, not the last frame's)
    const e = r.eye, into = calm ? 1 : ease(span(t, 0, 1.3));
    if (t < T.eye) { e.at.lerpVectors(r.c0, this.v2.copy(r.wide).lerp(r.wideLook, calm ? 0 : 0.06 * span(t, 1.3, T.eye)), into); e.look.lerpVectors(r.l0, r.wideLook, into); e.fov = r.fov0 + (50 - r.fov0) * into; }
    else if (t < T.pov) { const up = 0.045 * pip.sit; e.at.copy(r.close); e.at.y += up; if (!calm) e.at.lerp(r.pipHead, 0.1 * span(t, T.eye, T.pov)); e.look.copy(r.pipHead); e.look.y += up; e.fov = 30; }
    else if (t < T.huddle) { e.at.set(pip.x + Math.sin(pip.yaw) * 0.24, pip.y + 0.14, pip.z + Math.cos(pip.yaw) * 0.24); e.look.copy(r.p).setY(r.py + 0.12); e.fov = calm ? 34 : 40 - 6 * ease(span(t, T.pov, T.lock)); }
    else if (t < T.go) {
      // the three of them talking it over, seen from the toy's side of them, near enough to see who turns to whom
      e.at.copy(r.hud.at); if (!calm) e.at.lerp(r.hud.look, 0.08 * span(t, T.huddle, T.go)); e.look.copy(r.hud.look); e.fov = 44;
    } else {
      const q = calm ? 1 : ease(span(t, T.go, T.go + 0.7));
      e.at.copy(r.hud.at).lerp(r.run, q); e.look.copy(r.hud.look).lerp(r.runLook, q); e.fov = 44 + 10 * q;
      // and Pip, waiting beside the grille: close, from the toy's side, at a toy's height (it stays on it as Pip goes in)
      if (pip.atHold != null) {
        const w = calm ? 1 : ease(span(t, pip.atHold, pip.atHold + 0.6)), h = pip.path[pip.holdI], dx = r.p.x - h.x, dz = r.p.z - h.z, dl = Math.hypot(dx, dz) || 1;
        e.at.lerp(this.v3.set(h.x + dx / dl * 1.2, y + 0.3, h.z + dz / dl * 1.2), w); e.look.lerp(this.v2.set(h.x, y + 0.13, h.z), w); e.fov += (40 - e.fov) * w;
      }
    }
    G.cineEye = e;
    // ---- what the eyepiece sees: the reticle eases onto the toy, goes over it, closes on it and locks; Pip's readout under it
    const pov = t >= T.pov && t < T.huddle, sE = this.scopeEl;
    if (sE) {
      sE.classList.toggle('on', pov);
      if (pov) {
        const c = this.scopeCam || (this.scopeCam = new THREE.PerspectiveCamera());
        c.fov = e.fov; c.aspect = G.camera.aspect; c.near = 0.05; c.far = 100; c.position.copy(e.at); c.up.set(0, 1, 0); c.lookAt(e.look); c.updateMatrixWorld(); c.updateProjectionMatrix();
        const q = this.v1.copy(r.p).setY(r.py + 0.1).project(c), w = innerWidth, h = innerHeight, tx = (q.x + 1) / 2 * w, ty = (1 - q.y) / 2 * h, u = Math.min(w, h);
        const find = calm ? 1 : ease(span(t, T.pov + 0.2, T.pov + 1.3)), sweep = calm ? 0 : ease(span(t, T.pov + 0.9, T.pov + 1.4)) * (1 - ease(span(t, T.lock - 0.9, T.lock)));
        const ox = Math.sin((t - T.pov - 0.9) * 4.2) * 0.07 * u * sweep, oy = Math.sin((t - T.pov - 0.9) * 2.9) * 0.045 * u * sweep;
        const lock = t >= T.lock, x = tx - 0.22 * w * (1 - find) + ox, yy = ty - 0.18 * h * (1 - find) + oy, sc2 = 1 - 0.38 * (calm ? (lock ? 1 : 0) : ease(span(t, T.pov + 1.2, T.lock)));
        this.retEl.style.transform = `translate(${x.toFixed(1)}px, ${yy.toFixed(1)}px) scale(${sc2.toFixed(3)})`; this.retEl.classList.toggle('lock', lock);
        const ok = t >= T.verdict, line = ok ? 'Threat level 0. Possible friend.' : 'Scanning for threat level…', from = ok ? T.verdict : T.pov + 0.35, n = calm ? line.length : Math.floor((t - from) * 34);
        this.tagEl.style.transform = `translate(${tx.toFixed(1)}px, ${(ty + 0.14 * u).toFixed(1)}px) translateX(-50%)`; this.tagEl.textContent = t < from ? '' : line.slice(0, Math.max(0, n));
        this.tagEl.classList.toggle('ok', ok);
        if (!calm && t > T.pov + 0.45 && t < T.lock - 0.2) { const i = Math.floor((t - T.pov - 0.45) / 0.32); this._once('tick' + i, 0, () => k.synth.note(1900 + (i % 2) * 140, 0.02, { type: 'square', vol: 0.006 })); }
        if (lock) this._once('lock', 0, () => { k.synth.note(1760, 0.07, { type: 'square', vol: 0.018 }); k.synth.note(2349, 0.12, { type: 'square', vol: 0.018, at: 0.09 }); });
        if (ok) this._once('friend', 0, () => k.synth.chime([1568, 1976, 2349], { gap: 0.09, dur: 0.35, vol: 0.016 }));
      }
    }
    if (G.scav.onFrame) G.scav.onFrame(t);
    if (t >= T.end) this._end(k);
  },
  // It is over (played out, or skipped): the mice gone, the grille down, the toy where it was, and a line.
  _end(k, quiet = false) {
    const r = this.run, G = k.G, v = G.vehicle; if (!r) return;
    this.run = null; G.cineEye = null; G.cutscene = null;
    if (this.held) { k.hold(null); this.held = null; }
    document.body.classList.remove('scine'); if (this.skipEl) this.skipEl.hidden = true; if (this.fadeEl) this.fadeEl.style.opacity = '0'; if (this.scopeEl) this.scopeEl.classList.remove('on');
    for (const m of this.trio || []) { m.show = false; m.sit = m.nod = m.twitch = m.squash = m.dx = m.dz = m.flick = 0; this._pose(m, 0); }
    if (this.lensMat) this.lensMat.color.setRGB(2.6, 1.1, 0.25);
    this._grilleSet(0, true, true);
    v.pos.y = r.py; v.vel.set(0, 0, 0); v.yaw = r.yaw; v.sync(0);
    if (this.gdHold) { this.gdHold.grace = G.t + (quiet ? 20 : 6); this.gdHold = null; }
    if (quiet) return;
    if (G.renderer && G.renderer.domElement) G.renderer.domElement.focus({ preventScroll: true });
    // (no "They went into the duct.": it was just seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
  },
  _spark(k, n = 5) { const p = this.panel; if (!p) return; this.sparks.emit(p.x, p.y, p.z, n, { spread: 0.05, up: 0.9, life: 0.5, out: 0.7 }); if (k.close({ x: p.x, y: p.y, z: p.z }, 14, 3)) { k.synth.noise(0.04, { vol: 0.03, lp: 8000 }); k.synth.note(2100, 0.03, { type: 'square', vol: 0.012 }); } },

  // ---------------------------------------------------------------- what is said at the vent
  _lookWords(k, again = false) {
    const G = k.G, been = !!(G.secret && G.secret.arrived), taken = !!(G.secret && G.secret.taken), dark = !!(G.robots && G.robots.vaultDark), none = G.set.guards === false || G.mode !== 'explore';
    const b = null;
    // (only that this vent does not open, which nothing shows: no "So that is where they keep it.", "Sub-level 9, from above.",
    // "The pedestal is empty." or "The saucer, and the robots dark round it.", which are seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    const a = been || taken ? null : 'This vent does not open.'; void dark; void none;
    void again; if (a) k.say(a, 0, 6, true);      // (both at once, the first first: a line that waits its turn would wait behind whatever was said on the way down, and be said when it was no longer so)
    return [a, b];
  },

  // ---------------------------------------------------------------- each frame
  update(dt, k) {
    const S = this.S; if (!S) return;
    const G = k.G, v = k.v, p = k.pos, plan = k.plan; this.t += dt;
    // Made solid once everything dealt across the building has been dealt (src/scavplan.js says why not sooner); and what
    // stands on the gallery floor with it.
    if (!this.opened && plan.stripped) {
      this.opened = true; openScavengers(plan);
      for (const o of this.solids) plan.obstacles.push({ ...o, scav: true });
      this._grilleSet(0, st.seen, true); this._grilleSet(1, st.out, true);
    }
    if (!this.opened) return;
    const sc = S.scene, inRoom = G.roomId === sc.room, nearSet = Math.abs(p.y - sc.y) < 5 && Math.abs(p.x - (sc.x0 + sc.x1) / 2) < 45 && Math.abs(p.z - (sc.z0 + sc.z1) / 2) < 45;
    // ---- the grilles' leaves, going over
    for (const L of this.leaves) if (L.k !== L.want) { L.k = L.want > L.k ? Math.min(1, L.k + dt / 0.32) : Math.max(0, L.k - dt / 0.3); this._leaf(L); }
    // ---- the scene, or the mice at their work until it has been played
    if (this.run) this._play(dt, k);
    else if (nearSet && !st.seen) {
      if (this._mice(k)) {
        const t = this.t, [pip, pry, dig] = this.trio, calm = !!G.set.reduce;
        pip.yaw = pip.yaw0 + Math.sin(t * 0.8) * 0.5; pry.pitch = pry.pitch0 + (calm ? 0 : Math.sin(t * 7) * 0.09); dig.yaw = dig.yaw0 + (calm ? 0 : Math.sin(t * 9) * 0.12); dig.ph += dt * 6;
        for (const m of this.trio) { m.show = true; m.floor = sc.y; this._pose(m, dt); }
        if (inRoom && this._free(k) && !v.air) this._begin(k);
      }
    } else if (this.trio && !this.lead) for (const m of this.trio) if (m.show) { m.show = false; this._pose(m, 0); }
    // ---- a spark from the wreck now and then; the burn's green, breathing
    if (nearSet) {
      if ((this.sparkT -= dt) <= 0 && !this.run) { this.sparkT = (G.set.reduce ? 9 : 3) + Math.random() * 5; this._spark(k, G.set.reduce ? 2 : 6); }
      this.sparks.update(dt);
    }
    // (The plate is read on the robot itself: no card over the screen and no line about it, the owner, 2026-12-04.)
    // ---- in the duct
    this._inside(dt, k);
    if (this.rotor && this.rotor.visible !== false) this.rotor.rotation.y += dt * (G.set.reduce ? 2 : 17);
  },

  _inside(dt, k) {
    const S = this.S, G = k.G, v = k.v, p = k.pos, cam = G.camera;
    const deep = !G.held && ductAt(k.plan, p), pr = deep ? this._project(p) : null;
    // each stretch of it goes on the map once the toy has been along it (src/map.js; the owner, 2026-12-04: not before)
    if (deep) { const q = S.pieces.find(s => p.x >= s.x0 - 0.1 && p.x <= s.x1 + 0.1 && p.z >= s.z0 - 0.1 && p.z <= s.z1 + 0.1 && Math.abs(p.y - floorOf(s, p.x, p.z)) < 0.6); if (q && !(st.went || (st.went = [])).includes(q.id)) { st.went.push(q.id); save(); } }
    if (deep !== !!this.inDuct) {
      this.inDuct = deep;
      if (deep) { this.fromDuct = true; if (this.far0 == null) this.far0 = cam.far; if (!st.in) { st.in = true; save(); } }
      else if (this.far0 != null) { cam.far = this.far0; cam.updateProjectionMatrix(); }
      this.fwd = 0; this.atLook = false; this.sealed = false;
    }
    if (!deep) { this._mouthCam(dt, k); if (this.lead) this._lead(dt, k, -1); return; }
    const E = S.edges[pr.e], N = S.nodes, a = N[E.a], b = N[E.b], tx = (b.x - a.x), tz = (b.z - a.z), tl = Math.hypot(tx, tz) || 1;
    // which way it is going along the duct (kept until it plainly goes the other way)
    const sp = Math.hypot(v.vel.x, v.vel.z), hx = sp > 0.5 ? v.vel.x / sp : Math.sin(v.yaw), hz = sp > 0.5 ? v.vel.z / sp : Math.cos(v.yaw), dot = (hx * tx + hz * tz) / tl;
    const wasFwd = this.fwd;
    if (!this.fwd || this.edge !== pr.e) { const was = this.fwd; this.fwd = Math.abs(dot) > 0.25 || !was ? (dot >= 0 ? 1 : -1) : was; this.edge = pr.e; }
    else if (dot * this.fwd < -0.45) this.fwd = -this.fwd;
    if (wasFwd && wasFwd !== this.fwd) this.cut = true;      // (turned round: the camera cuts to the other side of the toy, rather than sweep through it)
    // how far along the way through (for the mice, and for tests)
    { const i = this.line.indexOf(a), j = this.line.indexOf(b); if (i >= 0 && j >= 0) this.sToy = this.cum[i] + (this.cum[j] - this.cum[i]) * pr.f; }
    // ---- at the vent: the camera goes to the bars and looks down into the store
    const L = S.look, V = S.vent, atLook = Math.abs(p.x - L.x) < 1.1 && p.z < L.z + (this.atLook ? 2.55 : 1.35) && Math.abs(p.y - L.y) < 0.6;      // (up to the bars; and it is left a little further back than it is come to)
    if (atLook !== this.atLook) {
      this.atLook = atLook;
      if (atLook) {
        const first = !st.look; st.look = true; save();
        if (first) { story.add('overlook'); if (G.tm && G.tm.event) G.tm.event('overlook', null, { play: Math.round((G.tm && G.tm.play) || 0), toy: v.kind, robots: G.robots && G.robots.vaultDark ? 'dark' : 'on', been: !!(G.secret && G.secret.arrived), taken: !!(G.secret && G.secret.taken) }); try { window.dispatchEvent(new CustomEvent('museum:scav', { detail: { event: 'overlook' } })); } catch { /* fine */ } }
        const key = [!!(G.secret && G.secret.arrived), !!(G.secret && G.secret.taken), !!(G.robots && G.robots.vaultDark)].join();
        if (this.lookKey !== key) { this.lookKey = key; this._lookWords(k); }      // (and nothing the times after: no "The vent over Sub-level 9." The owner, 2026-12-09: "These type of 'alerts' need to be purged")
        if (!this.toldBack) { this.toldBack = true; k.say('Back up to leave.', 6.4, 3, false, { keep: true }); }      // (kept, a direction: the owner could not see the way out of the duct, 2026-12-04)      // (the camera is at the bars, the toy out of sight behind it: the owner could not see how to get out, 2026-12-04)
      }
    }
    const c = this.cam;
    if (G.view !== 'fpv') {
      if (atLook) {
        this.sealed = false; this.dc.on = false; c.hard = false; c.near = 0;
        const u = (G.secret && G.secret.ufoAt) || { x: V.x + 5.9, y: V.y - 3.2 + 0.56, z: V.z - 10 }, vy = k.plan.byId[S.vault].y;
        c.at.x = V.x + 0.2; c.at.y = V.y + 0.38; c.at.z = V.z + 0.3; c.look.x = u.x - 0.6; c.look.y = vy + 1.0; c.look.z = u.z + 0.4; c.fov = 46;      // (beyond the bars, in the thickness of the wall: nothing of the toy is in the way)
        if (this.far0 != null && cam.far !== this.far0) { cam.far = this.far0; cam.updateProjectionMatrix(); }
      } else {
        this._stand(dt, k, this._walk(pr.e, pr.f, -this.fwd, 1.15, this.v1), this._walk(pr.e, pr.f, this.fwd, 1.3, this.v2));
        // (nothing far off can be seen from in here, whichever way the tube points: no further than the longest run is long,
        // and in the slides, where no length of it is more than a few metres, a third of that. Near a mouth, or the vent, the
        // room beyond is in view, and it is as far as it ever is.)
        const open = Math.hypot(p.x - V.x, p.z - V.z) < 9 || S.mouths.some(m => Math.hypot(p.x - m.x, p.z - m.z) < 2.6 && Math.abs(p.y - k.plan.byId[m.room].y) < 1.6);
        this.sealed = !open;      // (and no polished floor is in sight: src/main.js leaves the floor's reflection undrawn meanwhile)
        const far = open ? this.far0 : p.y > S.levels.foot + 0.6 ? 22 : 60; if (cam.far !== far) { cam.far = far; cam.updateProjectionMatrix(); }
      }
      k.camClose = c;
    } else this.dc.on = false;
    // ---- the slides: a toy on one is pulled down it, unless it is being driven up
    const q = S.pieces.find(s => s.slide && p.x >= s.x0 && p.x <= s.x1 && p.z >= s.z0 && p.z <= s.z1 && Math.abs(p.y - floorOf(s, p.x, p.z)) < 0.25);
    if (q && v.kind === 'car' && !v.air) {
      const len = q.axis === 'x' ? q.x1 - q.x0 : q.z1 - q.z0, g = (q.h1 - q.h0) / len, dx = q.axis === 'x' ? -Math.sign(g) : 0, dz = q.axis === 'z' ? -Math.sign(g) : 0;      // (dx, dz): down the slide
      const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), up = -(fx * dx + fz * dz), climbing = (v.throttle || 0) * up > 0.15;      // (its nose up the slide and the throttle on, or backing up it)
      if (!climbing) { const pull = 3.4 * dt; v.vel.x += dx * pull; v.vel.z += dz * pull; }
    }
    // ---- the fan: what crosses it is lifted
    { const F = S.fan, d = Math.hypot(p.x - F.x, p.z - F.z);
      if (d < F.r + 0.12 && Math.abs(p.y - F.y) < 0.5) {
        if (!this.onFan) { this.onFan = true; k.synth.noise(0.4, { vol: 0.05, lp: 900 }); if (v.kind === 'car' && !v.air) { v.vy = 2.3; v.air = true; v.airT = 0; v.pos.y += 0.02; } else if (v.kind === 'drone') v.vel.y = Math.max(v.vel.y, 1.6); }
      } else if (d > F.r + 0.5) this.onFan = false; }
    // ---- the stash
    if (!st.stash && this.stashAt && Math.hypot(p.x - this.stashAt.x, p.z - this.stashAt.z) < 1.5) { st.stash = true; save(); k.synth.chime([1175, 1568], { gap: 0.1, dur: 0.6, vol: 0.03 }); }      // (no "A mouse’s stash." line: it is seen, and the chime. The owner, 2026-12-09: alerts purged)
    // ---- the grille at the far end gives, from inside
    if (!st.out) { const m = S.mouths[1]; if (Math.abs(p.z - m.z) < 0.7 && p.x < m.x + 1.5 && Math.abs(p.y - k.plan.byId[m.room].y) < 0.5) { st.out = true; save(); this._grilleSet(1, true); k.synth.noise(0.16, { vol: 0.07, lp: 2600 }); k.synth.note(170, 0.3, { type: 'triangle', vol: 0.04 }); if (G.tm && G.tm.event) G.tm.event('scav-out', null, { play: Math.round((G.tm && G.tm.play) || 0) }); } }      // (no "The grille gives.": it is seen. The owner, 2026-12-09: alerts purged)
    // ---- the hum of the building
    if ((this.humT = (this.humT || 0) - dt) <= 0) { this.humT = 2.3; k.synth.note(55, 2.9, { type: 'sine', vol: 0.03, attack: 0.9 }); k.synth.note(82.4, 2.9, { type: 'sine', vol: 0.012, attack: 1.1 }); }
    // ---- the mice, ahead
    if (st.seen && !st.led && this._mice(k)) { if (!this.lead) this.lead = { s: Math.min(this.L, (this.sToy || 0) + 5), go: false, t: 0 }; }
    if (this.lead) this._lead(dt, k, this.sToy || 0);
  },
  // The camera in the duct: behind the toy on the duct's own line (`back`), looking along it past the toy (`ahead`); and
  // eased there only so far as it stays inside the tube (src/ductcam.js), then stood there as it is. (Eased from here and
  // again by src/main.js, at speed it ran half a metre behind and cut every bend: under the floor at the head of a slide,
  // up through the lid at its foot, out of the shell at a corner.)
  _stand(dt, k, back, ahead) {
    const c = this.cam, p = k.pos, near = Math.hypot(back.x - p.x, back.z - p.z) < 0.7, lift = near ? 0.56 : 0.42;      // (round a corner from it: up, and looking down on it)
    this.lift = this.dc.on && this.lift != null ? this.lift + (lift - this.lift) * Math.min(1, dt * 4) : lift;
    if (this.cut) this.dc.on = false;
    const at = ductFollow(this.dc, this.v4.set(back.x, back.y + this.lift, back.z), this.safe, dt, this.cut ? null : k.G.camera.position);
    this.cut = false;
    c.at.x = at.x; c.at.y = at.y; c.at.z = at.z; c.look.x = ahead.x; c.look.y = ahead.y + 0.2; c.look.z = ahead.z; c.fov = 0; c.hard = true; c.near = 0.08;
  },
  // In the mouth of it, inside the grille but not yet in the duct proper (src/scavplan.js ductAt), on the way out: the
  // camera stays in the duct behind the toy until the toy is out in the room, when the usual camera has room behind it.
  // (Left to the usual camera there, it hung at the toy's height over the slide behind, above the duct's lid.) Going in,
  // the usual camera is behind the toy in the room, and stays there until the toy is in.
  _mouthCam(dt, k) {
    const S = this.S, G = k.G, v = k.v, p = k.pos;
    if (!inScav(k.plan, p, 0.05)) this.fromDuct = false;
    if (G.held || G.view === 'fpv' || !S.open || !this.fromDuct) { this.dc.on = false; return; }      // (only coming out of it: not driving past the grille in the room)
    const m = S.mouths.reduce((a, b) => (Math.hypot(b.x - p.x, b.z - p.z) < Math.hypot(a.x - p.x, a.z - p.z) ? b : a));
    const sp = Math.hypot(v.vel.x, v.vel.z), hx = sp > 0.3 ? v.vel.x / sp : Math.sin(v.yaw), hz = sp > 0.3 ? v.vel.z / sp : Math.cos(v.yaw);
    if (hx * m.nx + hz * m.nz <= 0.2) { this.dc.on = false; return; }      // (going in, or along the wall past it)
    const pr = this._project(p), e = S.edges[pr.e], a = S.nodes[e.a], b = S.nodes[e.b], out = (b.x - a.x) * m.nx + (b.z - a.z) * m.nz > 0 ? 1 : -1;
    this._stand(dt, k, this._walk(pr.e, pr.f, -out, 1.15, this.v1), this._walk(pr.e, pr.f, out, 1.3, this.v2));
    if (this.far0 != null && G.camera.far !== this.far0) { G.camera.far = this.far0; G.camera.updateProjectionMatrix(); }
    k.camClose = this.cam;
  },
  // The three of them ahead of the toy, the first time through: they sit and look back until it is close, then run on to
  // well ahead; at the bars they go between, where the toy cannot.
  _lead(dt, k, sT) {
    const Ld = this.lead, t3 = this.trio, G = k.G, L = this.L; if (!Ld || !t3) return;
    if (sT < 0) { if ((Ld.away = (Ld.away || 0) + dt) > 20) { for (const m of t3) { m.show = false; this._pose(m, 0); } } return; }
    Ld.away = 0; Ld.t += dt;
    const gap = Ld.s - sT;
    if (!Ld.go && (gap < 6.5 || gap > 40)) { Ld.go = true; if (gap < 6.5) this._squeak(k, Math.floor(Ld.t) % 4, 0.022); }
    if (Ld.go) { const spd = gap < -1 ? 16 : 9.5; Ld.s = Math.min(L + 1.6, Ld.s + spd * dt); if (Ld.s - sT > 12.5 && Ld.s < L - 0.4) Ld.go = false; Ld.spd = spd; } else Ld.spd = 0;
    if (Ld.s >= L - 0.35 && !Ld.through && gap < 9) { Ld.go = true; Ld.through = true; this._squeak(k, 0, 0.03); setTimeout(() => this._squeak(k, 2, 0.026), 300); }
    if (Ld.s >= L - 0.35 && !Ld.through) { Ld.s = L - 0.35; Ld.go = false; Ld.spd = 0; }
    for (const m of t3) {
      const s = Math.max(0, Ld.s - m.lag * 0.75), q = this._at(Math.min(s, L + 1.4), this.v3), px = this.hz, pz = -this.hx, past = s > L - 0.1;
      m.x = q.x + px * m.lat * (past ? 0.3 : 1); m.z = q.z + pz * m.lat * (past ? 0.3 : 1); m.y = q.y; m.floor = q.y; m.spd = Ld.spd; m.pitch = 0;
      m.yaw = Ld.spd ? Math.atan2(this.hx, this.hz) : Math.atan2(-this.hx, -this.hz) + Math.sin(Ld.t * 1.1 + m.i) * 0.3;      // (stopped: looking back at what is following)
      m.scale = past ? Math.max(0.55, 1 - (s - L + 0.1) * 0.5) : 1; m.show = s < L + 1.2;
      this._pose(m, dt);
    }
    if (this.cell) this.cell.visible = true;
    if (Ld.through && Ld.s >= L + 1.5) { for (const m of t3) { m.show = false; this._pose(m, 0); } this.lead = null; st.led = true; save(); void G; }      // (no "Between the bars and gone.": it is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
  },

  // (Not while the things dealt across the building are finding their places, src/placing.js: they keep clear of every
  // spot there is, and would be dealt differently for these. Nothing here is theirs to keep clear of.)
  spots() {
    const S = this.S; if (!S || placingNow()) return [];
    const sc = S.scene, V = S.vent;
    return [{ kind: 'thing', id: 'scav-wreck', name: 'The wrecked robot, and the mice at it (Gallery 227)', x: sc.wreck.x, y: sc.y, z: sc.wreck.z },
      { kind: 'thing', id: 'scav-grille', name: 'The grille the mice leave by', x: S.mouths[0].x - 0.6, y: sc.y, z: S.mouths[0].z },
      { kind: 'thing', id: 'scav-vent', name: 'The vent over Sub-level 9 (in the duct)', x: S.look.x, y: V.y, z: S.look.z },
      { kind: 'thing', id: 'scav-out', name: 'The duct’s way out, in the service corridor', x: S.mouths[1].x - 0.6, y: S.levels.out, z: S.mouths[1].z }];
  },
  // A new night: nothing of the scene is left running.
  reset(k) { if (this.run) this._end(k, true); if (this.far0 != null && k.G.camera) { k.G.camera.far = this.far0; k.G.camera.updateProjectionMatrix(); } this.inDuct = false; this.atLook = false; this.lead = null; },
  // A new game: the mice back on the wreck, both grilles shut.
  fresh(k) {
    st = { seen: false, in: false, led: false, look: false, out: false, stash: false }; save(); this.lookKey = null; this.lead = null;
    if (!this.S) return;
    this._grilleSet(0, false, true); this._grilleSet(1, false, true); if (this.trio) this._perch();
  },
});
