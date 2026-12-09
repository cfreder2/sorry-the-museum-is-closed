// The two visitors in the Lunar Museum of Art (the owner, 2026-12-08): "The aliens should be walking around looking at the
// museum, and when they view a painting, it should do that mind thing and the painting should animate." And: "you should be
// able to interact with the aliens on the moon, and they should paint your apartment and bedroom and thank you. They should
// paint love and friendship for your car. And for you. A galaxy of art lovers."
//
// Still the two of them (src/visitor.js; src/guests.js brings them out of the saucer). Here they:
//   * drift round the room from picture to picture, hovering, the legs trailing as they go (round the dais, clear of each
//     other and of the toy), and stop a little way out from a picture, beside the floor its show plays on;
//   * look at it: turn to it, the bird's tilt of the head, a lean; then the mind thing: the glow inside the head comes up,
//     a shimmer of motes goes from the brow toward the foot of the picture (never nearer it than 40 cm, never over it), the
//     green glow comes up on the wall round its frame, and its living-painting show plays: the same show a look plays
//     (src/paintlife.js, hosted here by src/voyage.js _lifeFor), seen from the room wherever you are. And it stays awake
//     (the owner, 2026-12-09): it plays on after they move on, so the room fills with living pictures as they go round, the
//     few woken last playing at once (KEEP), every one woken keeping a faint breathing glow round its frame. None wakes
//     while you are in a look; a few seconds between wakings. You wake them too: pull up to one and stop, or look at it;
//   * notice you: once, as you come in, the nearer of the two comes over to you and waits, glowing; any time you are near
//     one, its head glows and the label at the top shows its name and E talk (tap it on glass);
//   * thank you: E, and it speaks in your head (a few words, src/words.js), turns to an easel that unfolds beside it and
//     paints you a picture there, stroke by stroke (src/moonpaint.js), then sends it to the wall by the door, where it
//     hangs with its label. One gift each time you talk: your apartment, your bedroom, love and friendship for your car,
//     and, painted by the two of them together, for you: a galaxy of art lovers. Given, it stays given
//     (localStorage after-hours.moongifts; a new game forgets it, src/guests.js setFreed).
//
// Nothing here lights anything: the gifts are framed as the museum's own pictures (src/craft.js framedArt, the dome's own
// light on them), the easel is the room's wood, the shimmer is the visitors' own haze (additive). Their materials are
// warmed against the voyage's scene as they are made.
//
//   const mv = moonVisit({ pair, held, parent, voyage, reduce })   // once landed (src/guests.js)
//   mv.drive(i, fig, st, dt)    // each figure, before its live(): where it is, what it looks at, the state it lives
//   mv.after(dt)                // after both have lived: the shimmers, the easel, the canvases, the label, E
//   mv.quiet(fig)               // true while its hands are wanted (the young one's mouse stays still on its palm)
//   mv.kid(j, fig, st, dt)      // each of their children (src/moonfamily.js), before its live(): at its parent's side
//
// Their children (the owner, 2026-12-09: "the two artists and their children, who browse and view art"): each keeps to a
// parent's side, a step back, and looks at what the parent looks at; at a picture it leans in, head on one side, and
// glows as the picture wakes. Now and then, while its parent stands about, it runs on ahead to a picture still asleep,
// turns, bounces and looks back, and the parent comes (the tug). Near the gifts' easel it watches the painting. And if
// the young one painted "Home" for you on Sub-level 9, that picture (the four of them outside a museum: src/livecanvas.js
// paintHome) stands on an easel inside the door, alive as it was there.
//   mv.dispose()

import * as THREE from 'three';
import { framedArt } from './craft.js';
import { gift as paintGift, GIFTS } from './moonpaint.js';
import { thoughtHaze } from './visitor.js';
import { LOWMEM } from './budget.js';
import { MOTIF, motifVoice } from './motif.js';
import { GLYPH_GREEN } from './glyphs.js';
import { paintHome, livingMaterial } from './livecanvas.js';
import { paintedHome } from './moonfamily.js';

export const GIFTS_KEY = 'after-hours.moongifts';
// (kept as { gift: who painted it }: 'elder', 'young', 'both')
export function giftsGiven() { try { const o = JSON.parse(localStorage.getItem(GIFTS_KEY) || '{}'), m = new Map(); if (o && typeof o === 'object') for (const id of GIFTS) if (Array.isArray(o) ? o.includes(id) : o[id]) m.set(id, Array.isArray(o) ? null : String(o[id])); return m; } catch { return new Map(); } }
function saveGiven(m) { try { localStorage.setItem(GIFTS_KEY, JSON.stringify(Object.fromEntries(m))); } catch { /* a private window: it lasts the visit */ } }
const BY = { elder: 'The elder', young: 'The young one', both: 'The two of them' };
export function forgetGifts() { try { localStorage.removeItem(GIFTS_KEY); } catch { /* fine */ } }

// What they say (docs/ON-SCREEN-WORDS.md W795-W804): a few words in your head, never a direction.
const SAY = {
  thanks: 'Thank you, friend.',                 // W795: the first time you talk to one
  gift: 'A gift for you.',                      // W796: it turns to paint
  car: 'For your car.', drone: 'For your drone.',      // W799, W800
  forYou: 'And for you.',                       // W802
  bedroom: 'Your room.', loveCar: 'Love and friendship.', you: 'A galaxy of art lovers.',      // W798, W801, W803 (no line for the apartment when it is done: the owner, 2026-12-09, "it shouldn't say 'your home' when she gives you the gift". Its label says what it is.)
  after: 'We love art. And you.',               // W804: every gift given
};
// The gifts: the label on the wall under each (W806-W809), who paints it, where it hangs (the angle round the drum: the
// two short walls either side of each bay by the door), the line when it is done
const GIFT = {
  apartment: { title: 'Your Apartment', a: 0.245, done: null },
  bedroom: { title: 'Your Bedroom', a: 0.675, done: 'bedroom' },
  car: { title: 'Love and Friendship, for Your Car', titleDrone: 'Love and Friendship, for Your Drone', a: -0.245, done: 'loveCar' },
  you: { title: 'A Galaxy of Art Lovers, for You', a: -0.675, done: 'you' },
};
const CW = LOWMEM ? 512 : 1024, CH = CW * 3 / 4, GW = 1.2, GH = 0.9;      // (the canvas: pixels, and metres)

const TAU = Math.PI * 2;
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const _v = new THREE.Vector3(), _w = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler(), UP = new THREE.Vector3(0, 1, 0);

// The green on the wall round a woken picture's frame: one plane a picture, laid on the wall behind its frame (so the
// frame and the canvas, standing out in front of it, hide all of it but what reaches past the frame's edge), shaded by how
// far each point is outside the frame: bright at the frame's edge, gone within half a metre. At a waking a brighter light
// runs once round it (not when motion is reduced). Additive, one draw for every picture; never on the picture.
const RIM = 0.5;
function rimGlow(n) {
  const g = new THREE.PlaneGeometry(1, 1);
  const half = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2), glow = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2);
  g.setAttribute('aHalf', half); g.setAttribute('aGlow', glow);
  const m = new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(GLYPH_GREEN) } },
    vertexShader: `attribute vec2 aHalf; attribute vec2 aGlow; varying vec2 vP; varying vec2 vHalf; varying vec2 vGlow;
      void main() { vHalf = aHalf; vGlow = aGlow; vP = (uv - 0.5) * 2.0 * (aHalf + ${RIM.toFixed(2)});
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 uCol; varying vec2 vP; varying vec2 vHalf; varying vec2 vGlow;
      void main() {
        if (vGlow.x < 0.002) discard;
        vec2 q = max(abs(vP) - vHalf, 0.0); float d = length(q);
        float a = vGlow.x * (exp(-d / 0.11) * 0.8 + exp(-d / 0.035) * 0.5) * (1.0 - smoothstep(${(RIM * 0.6).toFixed(2)}, ${RIM.toFixed(2)}, d));
        // the light running round: a bright patch at its place on the way round (vGlow.y, 0..1 from the bottom middle)
        if (vGlow.y > 0.0) { float u = fract(atan(vP.x, -vP.y) / 6.2831853 + 1.0), r = abs(u - vGlow.y); r = min(r, 1.0 - r); a += smoothstep(0.09, 0.0, r) * exp(-d / 0.08) * 1.4 * sin(3.14159 * vGlow.y); }
        gl_FragColor = vec4(uCol * a, 1.0);
      }`,
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false,
  });
  const mesh = new THREE.InstancedMesh(g, m, n); mesh.name = 'the green round the woken pictures'; mesh.frustumCulled = false; mesh.renderOrder = 3;
  const zero = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) mesh.setMatrixAt(i, zero);
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), placed = [];
  return {
    mesh,
    /** picture i (a slot) at its place: p, its middle on the wall side (src/craft.js framedArt's origin, 5 cm out from the
     *  wall); rot, its turn; n, out of the wall; hw, hh, its frame's outer half size */
    place(i, p, rot, nx, nz, hw, hh) {
      if (placed[i] === hw + hh) return; placed[i] = hw + hh;
      M.compose(P.set(p.x - nx * 0.038, p.y, p.z - nz * 0.038), Q.setFromAxisAngle(Y, rot), S.set(2 * (hw + RIM), 2 * (hh + RIM), 1));
      mesh.setMatrixAt(i, M); mesh.instanceMatrix.needsUpdate = true; half.setXY(i, hw, hh); half.needsUpdate = true;
    },
    set(i, k, run) { if (glow.getX(i) === k && glow.getY(i) === run) return; glow.setXY(i, k, run); glow.needsUpdate = true; },
    dispose() { g.dispose(); m.dispose(); mesh.removeFromParent(); },
  };
}

function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, x, t }; }

// A plain wooden easel: two legs splayed in front, one behind, a ledge, a top bar. Its front faces +z; the canvas rests at
// y ~1.12, tilted back a little.
function easelGeo() {
  const parts = [], leg = (x0, z0, x1, z1, h) => { const d = new THREE.Vector3(x1 - x0, h, z1 - z0), g = new THREE.BoxGeometry(0.04, d.length(), 0.03); g.translate(0, d.length() / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())); g.translate(x0, 0, z0); return g; };
  parts.push(leg(-0.32, 0.12, -0.05, -0.02, 1.62), leg(0.32, 0.12, 0.05, -0.02, 1.62), leg(0, -0.5, 0, -0.06, 1.5));
  parts.push(new THREE.BoxGeometry(0.62, 0.035, 0.07).translate(0, 0.7, 0.06), new THREE.BoxGeometry(0.2, 0.05, 0.04).translate(0, 1.55, -0.01));
  const pos = [], nor = [];
  for (const g of parts) { const q = g.toNonIndexed(); pos.push(...q.attributes.position.array); nor.push(...q.attributes.normal.array); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  return g;
}

export function moonVisit({ pair, held, parent, voyage, reduce = () => false, kids = [] }) {
  const V = voyage, G = V.G;
  // the room: the dome's middle (its group's origin) and the radius of its wall, in parent's frame
  const L = V.moonW.layout;
  const C = V.moonW.dome.getWorldPosition(new THREE.Vector3()); parent.updateWorldMatrix(true, false); parent.worldToLocal(C);
  const RIN = Math.hypot(L.slots[0].x - C.x, L.slots[0].z - C.z) + 0.05, LINE = L.line || 1.85, FLOOR = V._floorY ? V._floorY() : 0;
  const RMIN = (L.centre ? L.centre.dais : 3) + 0.9, RMAX = RIN - 2.2;
  const jars = L.jars;
  const warm = o => { try { if (G.renderer && G.renderer.compileAsync) G.renderer.compileAsync(o, V.cam, V.near).catch(() => {}); else if (G.warm) G.warm(o); } catch { /* fine */ } };
  const toyKind = () => (V.v && V.v.kind === 'drone' ? 'drone' : 'car');
  const given = giftsGiven();

  // ---- each of the two: where it is, what it is doing
  const B = pair.map((f, i) => {
    const haze = thoughtHaze(160); haze.visible = false; haze.name = 'a thought, sent'; parent.add(haze);
    return { f, i, x: f.g.position.x, z: f.g.position.z, yaw: f.g.rotation.y, v: 0, mode: 'rest', t: 0, wait: 2 + i * 3 + Math.random() * 3, art: null, spot: null, life: null, shown: false, seen: [], haze, hz: { on: 0, p: 0, from: null, to: new THREE.Vector3(), period: 2.2 },
      think: 0, tilt: 0, lean: 0, love: 0, paint: 0, look: null, lookAt: new THREE.Vector3(), side: i ? -1 : 1, near: 0, came: false, gift: null };
  });
  const S = { came: false, inT: 0, lastShow: -1e9, clock: 0, show: null, talkLines: 0, prompt: null, wordsUntil: 0, said: new Set(),
    woke: new Map(), alive: [], lastWake: -1e9, face: { a: null, t: 0, L: null }, glowOn: new Set(), at: new Map() };

  const rims = rimGlow(Math.max(1, L.slots.length)); parent.add(rims.mesh); warm(rims.mesh);
  // their children: at a parent's side (the elder's daughter, the young one's little one)
  const K = kids.map((f, j) => ({ f, j, of: j % 2, x: f.g.position.x, z: f.g.position.z, yaw: f.g.rotation.y, v: 0, mode: 'follow', t: 0, wait: 10 + j * 7 + Math.random() * 8, art: null, side: j % 2 ? -1 : 1, lookAt: new THREE.Vector3() }));

  // ---- the gifts: one framed canvas each, made when first painted (or, given already, hung at once)
  const gifts = {};
  const labels = canvasTex(512, 64 * 4, () => {});      // (the four label plates: one small texture, a row each)
  const labMat = new THREE.MeshBasicMaterial({ map: labels.t, color: 0xcfc9bb });
  function label(id, k, by) {
    const x = labels.x, y0 = k * 64, g = GIFT[id], t = id === 'car' && toyKind() === 'drone' ? g.titleDrone : g.title;
    x.clearRect(0, y0, 512, 64); x.fillStyle = '#f3eee2'; x.fillRect(0, y0, 512, 64); x.strokeStyle = '#b8a37a'; x.lineWidth = 3; x.strokeRect(4, y0 + 4, 504, 56);
    x.fillStyle = '#1b1a17'; x.textBaseline = 'top'; let s = 24; do { x.font = `italic ${s}px "Iowan Old Style", Palatino, Georgia, serif`; s -= 1; } while (x.measureText(t).width > 480 && s > 12);
    x.fillText(t, 14, y0 + 9); x.font = '17px "Iowan Old Style", Palatino, Georgia, serif'; x.fillStyle = '#44413a'; x.fillText((BY[by] || BY.both) + ', on the Moon', 14, y0 + 38);
    labels.t.needsUpdate = true;
  }
  function wallPose(id) {
    const a = GIFT[id].a, r = RIN - 0.025;
    return { p: new THREE.Vector3(C.x + Math.sin(a) * r, FLOOR + LINE, C.z + Math.cos(a) * r), q: new THREE.Quaternion().setFromAxisAngle(UP, a + Math.PI) };
  }
  function makeGift(id) {
    if (gifts[id]) return gifts[id];
    const P = paintGift(id, CW, CH, { toy: toyKind() }), cv = canvasTex(CW, CH, (x) => P.prime(x));
    const obj = framedArt(cv.t, GW, GH); obj.name = 'a gift: ' + id; obj.visible = false; parent.add(obj);
    const k = GIFTS.indexOf(id), plate = new THREE.PlaneGeometry(0.42, 0.0525), uv = plate.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - (k + 1 - uv.getY(i)) / 4);
    const lab = new THREE.Mesh(plate, labMat); lab.position.set(GW / 2 - 0.12, -GH / 2 - 0.16, 0.012); lab.visible = false; obj.add(lab);
    label(id, k, id === 'you' ? 'both' : given.get(id) || 'both');
    const G1 = gifts[id] = { id, P, cv, obj, lab, drawn: 0, state: 'blank', t: 0, from: null, wall: wallPose(id) };
    warm(obj);
    return G1;
  }
  function hang(g) { g.obj.position.copy(g.wall.p); g.obj.quaternion.copy(g.wall.q); g.obj.scale.setScalar(1); g.obj.visible = true; g.lab.visible = true; g.state = 'hung'; }
  // the ones given before: painted out of sight a slice a frame, then hung
  const backlog = GIFTS.filter(id => given.has(id));

  // ---- the easel (one: one gift is painted at a time), and its place in the plan while it stands
  const easel = new THREE.Mesh(easelGeo(), new THREE.MeshStandardMaterial({ color: 0x6a4028, roughness: 0.7, emissive: 0x24140a, emissiveIntensity: 0.8 }));
  easel.name = 'the visitors’ easel'; easel.visible = false; parent.add(easel); warm(easel);
  const EZ = { on: 0, want: 0, box: null, n: new THREE.Vector3(), gift: null };
  function easelAt(p, yaw) {
    easel.position.copy(p); easel.rotation.set(0, yaw, 0); EZ.want = 1;
    if (EZ.box) { const i = V.P.obstacles.indexOf(EZ.box); if (i >= 0) V.P.obstacles.splice(i, 1); }
    EZ.box = { x0: p.x - 0.4, x1: p.x + 0.4, z0: p.z - 0.4, z1: p.z + 0.4, y0: p.y, y1: p.y + 1.6 }; if (V.P && V.P.obstacles) V.P.obstacles.push(EZ.box);
  }
  function easelAway() { EZ.want = 0; if (EZ.box && V.P && V.P.obstacles) { const i = V.P.obstacles.indexOf(EZ.box); if (i >= 0) V.P.obstacles.splice(i, 1); } EZ.box = null; }
  const canvasOnEasel = (out, q) => { out.set(0, 1.13, 0.06); easel.localToWorld(out); parent.worldToLocal(out); q.setFromEuler(_e.set(-0.12, easel.rotation.y, 0, 'YXZ')); return out; };

  // ---- the label at the top: its name, E talk (the voyage's own label: src/voyage.js .vlabel)
  const lab = V.$ && V.$('.vlabel');
  if (!document.getElementById('moonvisitCss')) { const st = document.createElement('style'); st.id = 'moonvisitCss'; st.textContent = 'body.vtalk #placard, body.vtalk #bLook { display: none !important; }'; document.head.append(st); }
  const onTap = () => { if (lab && lab.dataset.talk && S.prompt) talk(S.prompt); };
  if (lab) lab.addEventListener('click', onTap);
  function prompt(b) {
    if (S.prompt === b) return; S.prompt = b;
    document.body.classList.toggle('vtalk', !!b);
    if (!lab) return;
    if (!b) { if (lab.dataset.talk) { delete lab.dataset.talk; lab.hidden = true; } return; }
    lab.dataset.talk = '1'; lab.innerHTML = `<i>${b.f.spec.name}</i><small><kbd>E</kbd>talk</small>`; lab.hidden = false;      // (W805)
  }
  function say(text, delay = 0, hold = 3.2) { if (!G.words || !text) return; G.words.say(text, delay, hold); S.wordsUntil = Math.max(S.wordsUntil, G.t + delay + hold + 6); }

  // ---- where the toy is, and is it in the room
  const toyP = new THREE.Vector3();
  const toy = () => { const p = V.v && V.v.pos; if (!p) return null; toyP.copy(p); return toyP; };
  const inRoom = p => !!p && Math.hypot(p.x - C.x, p.z - C.z) < RIN - 0.8 && p.y < FLOOR + 3;
  const open = () => V.phase === 'explore' && !V.open && !V.dlook;

  // ---- the pictures, and their shows
  const arts = () => (V._domeArts ? V._domeArts() : []);
  function lives() { return V._lives ? [...V._lives.values()] : []; }
  const playing = L => !!L && L.state !== 'off' && L.state !== 'after';
  // The pictures woken here stay awake (the owner, 2026-12-09: "in the end, as the aliens explore the museum, and look at
  // the paintings they should come to life"; and "On the moon, when I view a painting, it should get its animation"). A
  // picture a visitor stops at and looks at, or one you pull up to or look at, wakes: the green comes up on the wall round
  // its frame, a note of the call, and its show plays (src/paintlife.js, the same show as at home), and it goes on playing
  // after the visitor has moved on and you have driven away. So the room fills with living pictures as they go round. The
  // shows cost a little each frame (a tenth of a millisecond each, and their draws), so only the few woken last play at once (KEEP; two on a phone short of memory): the
  // one woken longest goes back into its picture as another wakes, and is still awake, its frame's glow breathing on the
  // wall; woken again (a visitor stops at it again, or you do) it plays again. S.woke: work id -> { a, at, n }; S.alive:
  // the Lives playing for good, the one woken last at the end.
  const KEEP = LOWMEM ? 2 : 5, GAP = LOWMEM ? 20 : 7;
  const kept = L => S.alive.includes(L);
  function chime(n) { const m = V.music; try { if (m && m.ctx && m.out) motifVoice(m.ctx, m.out, MOTIF[n % 5].midi + 12, m.ctx.currentTime + 0.02, 0.8, reduce() ? 0.02 : 0.032); } catch { /* no sound yet */ } }
  function keep(L, a) {
    L.force = true;
    const j = S.alive.indexOf(L); if (j >= 0) S.alive.splice(j, 1); S.alive.push(L);
    if (a && a.work && !S.woke.has(a.work.id)) { S.woke.set(a.work.id, { a, at: S.clock, n: S.woke.size }); chime(S.woke.size - 1); }
    else if (a && a.work && j < 0) { S.woke.get(a.work.id).at = S.clock; chime(S.woke.get(a.work.id).n); }      // (woken again: the glow and the note again)
    S.lastWake = S.clock;
    while (S.alive.length > KEEP) {
      const old = S.alive.find(q => q !== L && !(V.dlook && V.dlook.life === q) && !B.some(b => b.mode === 'view' && b.life === q));
      if (!old) break; letGo(old);
    }
  }
  function letGo(L) {
    const j = S.alive.indexOf(L); if (j >= 0) S.alive.splice(j, 1);
    if (L.force != null) { L.force = null; if (!(V.dlook && V.dlook.life === L) && (L.state === 'show' || L.state === 'linger')) L.toReturn(); }
    S.trim = S.clock + (L.retDur || 1.5) + 1;
  }
  // a picture's show begun with nobody looking (by a visitor, by the toy at it), and kept
  function wake(a, L) {
    if (!L || L.made !== true) return false;
    L.force = true; if (L.state === 'off' || L.state === 'after' || L.state === 'return') { if (L.state === 'return') L.finish(); L.step(0, true); }
    keep(L, a); return true;
  }
  function canShow(L) { return !!L && L.made === true && !V.dlook && V.phase === 'explore' && S.clock - S.lastWake > GAP; }
  function startShow(b) {
    const L = b.life; if (!L) return false;
    if (!(kept(L) && playing(L)) && !wake(b.art, L)) return false;      // (playing already: it watches; its glow and note again)
    if (kept(L)) keep(L, b.art);
    S.show = { b, L }; b.shown = true; b.showAt = b.t; return true;
  }
  // the visitor moves on: its picture plays on
  function endShow(b) {
    const s = S.show; if (!s || s.b !== b) return;
    S.show = null; S.lastShow = S.clock;
  }
  // the spot to stand at a picture: out past the floor its show plays on, a little to one side, facing it
  function spotFor(a, side) {
    const ff = a.floorFrame || { out: 1.8 }, out = clamp((ff.out || 1.8) + 0.7, 2.6, 4.2), along = side * Math.min(1.1, a.w * 0.3 + 0.3);
    const tx = a.nz, tz = -a.nx;      // (along the wall)
    let x = a.x + a.nx * out + tx * along, z = a.z + a.nz * out + tz * along;
    const r = Math.hypot(x - C.x, z - C.z); if (r > RMAX + 0.3) { const k = (RMAX + 0.3) / r; x = C.x + (x - C.x) * k; z = C.z + (z - C.z) * k; }
    return { x, z, yaw: Math.atan2(a.x - x, a.z - z) };
  }
  function send(b, a) { b.art = a; b.spot = spotFor(a, b.side); b.mode = 'go'; b.t = 0; b.side = -b.side; b.life = null; b.shown = false; b.asked = false; b.showAt = 0; }
  function pick(b) {
    const list = arts(); if (!list.length) return null;
    const o = B[1 - b.i], cam = V.cam, fw = cam.getWorldDirection(_w), cp = cam.position, tp = toy();
    let best = null, bw = 0;
    for (const a of list) {
      if (b.seen.includes(a.work.id)) continue;
      if (o && o.art === a) continue;
      if (tp && Math.hypot(tp.x - a.x, tp.z - a.z) < 3.5) continue;      // (you are at it: not in your way)
      let w = 1;
      const d = Math.hypot(a.x - b.x, a.z - b.z); w *= Math.exp(-d / 14);
      _v.set(a.x - cp.x, a.y - cp.y, a.z - cp.z); const dd = _v.length(); if (dd > 0.1 && _v.dot(fw) / dd > 0.55 && dd < 16) w *= 3;      // (in your view: you see it wake)
      if (b.noLife && b.noLife.has(a.work.id)) w *= 0.3;
      if (S.woke.has(a.work.id)) w *= S.woke.size < list.length ? 0.3 : 1;      // (the ones still asleep first)
      w *= 0.6 + Math.random();
      if (w > bw) { bw = w; best = a; }
    }
    if (!best) { b.seen.length = 0; return null; }
    b.seen.push(best.work.id); if (b.seen.length > 6) b.seen.shift();
    return best;
  }

  // ---- moving: round the dais, inside the room, clear of the other one and of the toy
  function steer(b, tx, tz, dt, calm, fast = false) {
    const dx = tx - b.x, dz = tz - b.z, d = Math.hypot(dx, dz);
    let ax = tx, az = tz;
    // the straight way crosses the dais? round it, by a point on a circle clear of it
    const cx = C.x - b.x, cz = C.z - b.z, along = d > 1e-3 ? (cx * dx + cz * dz) / d : 0, off = d > 1e-3 ? Math.abs(cx * dz - cz * dx) / d : 0;
    if (along > 0 && along < d && off < RMIN + 0.4) {
      const a0 = Math.atan2(b.x - C.x, b.z - C.z), a1 = Math.atan2(tx - C.x, tz - C.z), da = angD(a1, a0), am = a0 + Math.sign(da || 1) * Math.min(Math.abs(da), 0.9), rr = Math.max(RMIN + 1.2, Math.min(RMAX, Math.hypot(b.x - C.x, b.z - C.z)));
      ax = C.x + Math.sin(am) * rr; az = C.z + Math.cos(am) * rr;
    }
    let mx = ax - b.x, mz = az - b.z; const md = Math.hypot(mx, mz) || 1; mx /= md; mz /= md;
    // the other one, the toy: kept a little way off
    const o = B[1 - b.i]; if (o) { const ox = b.x - o.x, oz = b.z - o.z, od = Math.hypot(ox, oz); if (od < 1.4 && od > 1e-3) { mx += ox / od * (1.4 - od) * 1.5; mz += oz / od * (1.4 - od) * 1.5; } }
    const tp = toy(); let block = 1;
    if (tp && b.mode !== 'come') { const ox = b.x - tp.x, oz = b.z - tp.z, od = Math.hypot(ox, oz); if (od < 1.2 && od > 1e-3) { mx += ox / od * (1.2 - od) * 2; mz += oz / od * (1.2 - od) * 2; } if (od < 0.9) block = 0.4; }
    const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
    const top = (fast ? 1.1 : d > 6 ? 0.6 : 0.42) * (calm ? 0.65 : 1), want = d > 0.06 ? Math.min(top, d * 0.55 + 0.04) * block : 0;
    b.v += (want - b.v) * Math.min(1, dt * (want > b.v ? 0.9 : 2.2));
    b.x += mx * b.v * dt; b.z += mz * b.v * dt;
    // never out of the room, never onto the dais
    const r = Math.hypot(b.x - C.x, b.z - C.z), lim = b.mode === 'view' || b.mode === 'go' ? RMAX + 0.4 : RMAX;
    if (r > lim) { b.x = C.x + (b.x - C.x) * lim / r; b.z = C.z + (b.z - C.z) * lim / r; }
    if (r < RMIN && r > 1e-3) { b.x = C.x + (b.x - C.x) * RMIN / r; b.z = C.z + (b.z - C.z) * RMIN / r; }
    if (b.v > 0.06) b.head = Math.atan2(mx, mz);
    return d;
  }

  // ---- the children
  function kid(j, f, st, dt) {
    const k = K[j], p = B[k.of]; if (!k || !p || S.off) return;
    dt = Math.min(0.1, Math.max(0, dt || 0));
    const calm = !!reduce();
    k.t += dt; k.wait -= dt;
    const fx = Math.sin(p.yaw), fz = Math.cos(p.yaw), rx = Math.cos(p.yaw), rz = -Math.sin(p.yaw);
    let tx = p.x + rx * k.side * 0.8 - fx * 0.2, tz = p.z + rz * k.side * 0.8 - fz * 0.2, fast = false, look = null, tilt = 0, lean = 0, think = 0.2, smile = 0.3, idle = true;
    // the tug: its parent standing about, it runs on to a picture still asleep, and looks back until the parent comes
    if (k.mode === 'follow' && p.mode === 'rest' && k.wait <= 0 && open()) {
      const list = arts().filter(a => !S.woke.has(a.work.id) && !B.some(b => b.art === a) && !K.some(q => q !== k && q.art === a));
      if (list.length) { list.sort((a, b) => Math.hypot(a.x - k.x, a.z - k.z) - Math.hypot(b.x - k.x, b.z - k.z)); k.art = list[Math.floor(Math.random() * Math.min(3, list.length))]; k.spot = spotFor(k.art, k.side); k.mode = 'tug'; k.t = 0; }
      else k.wait = 12;
    }
    if (k.mode === 'tug') {
      tx = k.spot.x; tz = k.spot.z; fast = true;
      const d = Math.hypot(tx - k.x, tz - k.z);
      if (d < 0.3) {
        look = k.lookAt.set(p.x, FLOOR + p.f.spec.h * 0.9, p.z); smile = 0.8; tilt = 0.3 * k.side;
        if (!k.called) { k.called = k.t; f.start && f.start('bounce'); }
        if (k.t - k.called > 1.3 && p.mode === 'rest') { send(p, k.art); }      // (it comes)
      } else look = k.lookAt.set(k.art.x, k.art.y, k.art.z);
      if (p.mode === 'go' || p.mode === 'view' || k.t > 25 || p.mode === 'talk' || p.mode === 'toEasel') { k.mode = 'follow'; k.called = 0; k.art = null; k.wait = (calm ? 30 : 18) + Math.random() * 16; }
    }
    if (k.mode === 'follow') {
      if (p.mode === 'view' && p.art) {
        // at the picture: beside the parent, a little nearer it; it leans in, its head on one side, and glows as it wakes
        const a = p.art; tx = p.spot.x + a.nz * k.side * -0.9 - a.nx * 0.5; tz = p.spot.z - a.nx * k.side * -0.9 - a.nz * 0.5;
        look = k.lookAt.set(a.x, a.y - a.h * 0.3, a.z); tilt = ss(1, 2, p.t) * 0.3 * -k.side; lean = ss(1.2, 2.4, p.t) * 0.12; think = 0.25 + 0.5 * p.hz.on; smile = 0.4 + 0.4 * p.hz.on; idle = false;
      } else if (p.mode === 'paint' || p.mode === 'toEasel' || p.mode === 'present') { look = k.lookAt.copy(easel.position).setY(FLOOR + 1.0); smile = 0.6; idle = false; }
      else if (p.mode === 'go') fast = Math.hypot(tx - k.x, tz - k.z) > 1.6;
      else if (Math.sin(S.clock * 0.5 + j * 2) > 0.7) look = k.lookAt.set(p.x, FLOOR + p.f.spec.h * 0.92, p.z);      // (now and then up at its parent)
    }
    // moving: as the parents do (round the dais, in the room), and kept a little off the others
    const d = steer(k, tx, tz, dt, calm, fast);
    for (const o of [...B, ...K]) { if (o === k) continue; const ox = k.x - o.x, oz = k.z - o.z, od = Math.hypot(ox, oz), r = o.f && o.f.spec.h > 1.2 ? 0.7 : 0.55; if (od < r && od > 1e-3) { k.x += ox / od * (r - od) * Math.min(1, dt * 4); k.z += oz / od * (r - od) * Math.min(1, dt * 4); } }
    let yawT = k.yaw; if (k.v > 0.1 && k.head != null) yawT = k.head; else if (look) yawT = Math.atan2(look.x - k.x, look.z - k.z); else if (d < 0.3) yawT = p.yaw;
    k.yaw += clamp(angD(yawT, k.yaw), -2 * dt, 2 * dt);
    f.g.position.set(k.x, FLOOR, k.z); f.g.rotation.set(0, k.yaw, 0);
    st.tilt = tilt; st.lean = lean; st.think = think; st.smile = Math.max(st.smile || 0, smile); st.idle = idle; st.roam = 0; st.focus = !!look && !idle;
    if (look) { _v.copy(look); f.g.updateWorldMatrix(true, false); parent.localToWorld(_v); f.g.worldToLocal(_v); st.lookYaw = clamp(Math.atan2(_v.x, _v.z), -1.4, 1.4); st.lookPitch = clamp(Math.atan2(f.spec.h * 0.9 - _v.y, Math.max(0.2, Math.hypot(_v.x, _v.z))), -0.7, 0.8); }
  }

  // ---- "Home", on an easel inside the door, if the young one painted it on Sub-level 9
  let home = null;
  if (paintedHome()) {
    try {
      const pic = paintHome(), a = 0.5, r = RIN - 3.4, p = new THREE.Vector3(C.x + Math.sin(a) * r, FLOOR, C.z + Math.cos(a) * r), yaw = a - 0.35;
      const e = new THREE.Mesh(easel.geometry, easel.material); e.name = 'Home, on its easel'; e.position.copy(p); e.rotation.set(0, yaw, 0); parent.add(e);
      const w = 0.9, h = w / pic.aspect, ph = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), livingMat(pic)); ph.scale.set(w, h, 1); ph.position.set(0, 0.72 + 0.02 + h / 2, 0.075); ph.rotation.x = -0.12; e.add(ph);
      const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.03, h + 0.03, 0.02), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.34, 0.25, 0.16) })); back.position.set(0, 0.72 + 0.02 + h / 2, 0.06); back.rotation.x = -0.12; e.add(back);
      const box = { x0: p.x - 0.45, x1: p.x + 0.45, z0: p.z - 0.45, z1: p.z + 0.45, y0: FLOOR, y1: FLOOR + 1.6 }; if (V.P && V.P.obstacles) V.P.obstacles.push(box);
      home = { e, ph, pic, box }; warm(e);
    } catch (e) { console.error('moon visit: Home', e); home = null; }
  }
  function livingMat(pic) { const m = livingMaterial(); m.uniforms.uMap.value = pic.tex; if (pic.mask) m.uniforms.uMask.value = pic.mask; m.uniforms.uHas.value = 1; m.uniforms.uReveal.value = 1; m.uniforms.uWet.value = 0; m.uniforms.uLife.value = 1; return m; }

  // ---- talking, and the gifts
  function nextGift() { return GIFTS.find(id => !given.has(id) && !(gifts[id] && gifts[id].state !== 'blank')); }
  function busyPainting() { return GIFTS.some(id => gifts[id] && (gifts[id].state === 'painting' || gifts[id].state === 'flying')); }
  function talk(b) {
    if (!b || !canTalk(b)) return;
    if (S.show && S.show.b === b) endShow(b);
    const id = nextGift(), first = !S.said.has('thanks');
    b.mode = 'talk'; b.t = 0; b.came = true; S.came = true; b.v = 0;
    let dly = 0;
    if (first) { say(SAY.thanks, 0, 2.6); S.said.add('thanks'); dly = 2.4; }
    if (!id || busyPainting()) { b.gift = null;      // (a thank-you the first time only: the owner, 2026-12-09, alerts purged)
      b.talkFor = first ? 3.2 : 2.6; return; }
    // (no line as it starts a gift: the painting is seen. The owner, 2026-12-09, alerts purged)
    b.gift = id; b.talkFor = dly + 2.4;
  }
  function canTalk(b) {
    if (!open() || !b) return false;
    if (b.mode === 'talk' || b.mode === 'toEasel' || b.mode === 'paint' || b.mode === 'present') return false;
    const tp = toy(); return inRoom(tp) && Math.hypot(tp.x - b.x, tp.z - b.z) < 3.0;
  }
  // set up the easel beside the one who paints, turned so it and you both see the canvas
  function beginGift(b, id) {
    const tp = toy() || _v.set(C.x, FLOOR, C.z), A = new THREE.Vector3(b.x, FLOOR, b.z);
    let dx = tp.x - A.x, dz = tp.z - A.z; const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
    const sx = -dz * b.side, sz = dx * b.side;
    const P = new THREE.Vector3(A.x + dx * 0.5 + sx * 1.0, FLOOR, A.z + dz * 0.5 + sz * 1.0);
    // inside the room, off the dais, off the jars' round, not on the toy
    const r = Math.hypot(P.x - C.x, P.z - C.z); if (r > RMAX - 0.3) { P.x = C.x + (P.x - C.x) * (RMAX - 0.3) / r; P.z = C.z + (P.z - C.z) * (RMAX - 0.3) / r; } if (r < RMIN + 0.6) { P.x = C.x + (P.x - C.x) * (RMIN + 0.6) / Math.max(r, 1e-3); P.z = C.z + (P.z - C.z) * (RMIN + 0.6) / Math.max(r, 1e-3); }
    if (jars && Math.hypot(P.x - jars.x, P.z - jars.z) < jars.r + 0.6) { const k = (jars.r + 0.6) / Math.max(1e-3, Math.hypot(P.x - jars.x, P.z - jars.z)); P.x = jars.x + (P.x - jars.x) * k; P.z = jars.z + (P.z - jars.z) * k; }
    if (Math.hypot(P.x - tp.x, P.z - tp.z) < 1.2) { P.x += sx * 0.8; P.z += sz * 0.8; }
    const n = new THREE.Vector3(A.x - P.x, 0, A.z - P.z).normalize().multiplyScalar(0.35).add(_w.set(tp.x - P.x, 0, tp.z - P.z).normalize()).normalize();      // (turned mostly to you)
    easelAt(P, Math.atan2(n.x, n.z)); EZ.n.copy(n); EZ.gift = id;
    const g = makeGift(id); g.state = 'painting'; g.t = 0; g.drawn = 0; g.cv.x.setTransform(1, 0, 0, 1, 0, 0); g.P.prime(g.cv.x); g.cv.t.needsUpdate = true; g.painters = [b];
    // where it stands to paint: in front of the canvas, a little to its side
    const painters = id === 'you' ? [b, B[1 - b.i]] : [b];
    // (beside it, not between it and you: the side the one who was asked is on already; the other, the other side)
    const a0 = Math.atan2(n.x, n.z), at = d => ({ x: P.x + Math.sin(a0 + d) * 1.3, z: P.z + Math.cos(a0 + d) * 1.3 }), L1 = at(0.8), L2 = at(-0.8);
    const near1 = Math.hypot(L1.x - b.x, L1.z - b.z) < Math.hypot(L2.x - b.x, L2.z - b.z);
    painters.forEach((p, k) => {
      p.spot = (k === 0) === near1 ? L1 : L2; p.gift = id; p.mode = 'toEasel'; p.t = 0;
      if (S.show && S.show.b === p) endShow(p);
    });
    g.painters = painters;
  }

  // ---- each frame, for each figure: where it is, and the state it lives in
  function drive(i, f, st, dt) {
    const b = B[i]; if (!b || S.off) return;      // (S.off: tests, to measure what this costs)
    dt = Math.min(0.1, Math.max(0, dt || 0));
    const calm = !!reduce(), sp = calm ? 0.7 : 1;
    b.t += dt;
    const tp = toy(), here = inRoom(tp), dToy = tp ? Math.hypot(tp.x - b.x, tp.z - b.z) : 99;
    let think = 0.15, tilt = 0, lean = 0, love = null, look = null, paint = 0, busy = false, idle = false, focus = false, smile = 0;
    // you, near: the glow comes up in its head (and it smiles: src/visitor.js looks at you itself)
    b.near += ((here && dToy < 3.6 && open() ? 1 : 0) - b.near) * Math.min(1, dt * 2);
    switch (b.mode) {
      case 'rest': {
        idle = true; b.wait -= dt;
        if (b.wait <= 0 && V.phase !== 'credits' && V.phase !== 'ending') { const a = pick(b); if (a) send(b, a); else b.wait = 3; }
        break;
      }
      case 'go': {
        const d = steer(b, b.spot.x, b.spot.z, dt, calm);
        if (d < 0.15 && b.v < 0.08) { b.mode = 'view'; b.t = 0; }
        else if (b.t > 60) { b.mode = 'rest'; b.wait = 2; }
        break;
      }
      case 'view': {
        steer(b, b.spot.x, b.spot.z, dt, calm);
        const a = b.art, T = b.t;
        look = _v.set(a.x, a.y - a.h * 0.15, a.z); b.lookAt.copy(look); look = b.lookAt;
        tilt = ss(0.8, 1.8, T) * 0.34 * b.side; lean = ss(1, 2.2, T) * 0.1; focus = T > 0.8;
        // the mind thing: the glow comes up, a shimmer reaches to the foot of the picture, its frame glows on the wall
        const mind = ss(1.6, 2.8, T);
        think = 0.15 + 0.85 * mind; love = 0.3 + 0.6 * mind;
        b.hz.to.set(a.x + a.nx * 0.75, Math.max(FLOOR + 0.3, a.y - a.h / 2 - 0.08), a.z + a.nz * 0.75); b.hz.on = mind;
        // its show: asked for (built, if it is not yet: a slice a frame, src/paintlife.js) only when one could play now
        if (!b.asked && T > 0.6 && V.phase === 'explore' && V._lifeFor && !V.dlook) { b.asked = true; try { b.life = V._lifeFor(a); } catch { b.life = null; } }
        if (b.life && !b.shown && T > 2.8 && T < 14 && (kept(b.life) && playing(b.life) || canShow(b.life))) startShow(b);
        // (it stays to see it wake: while it is being built, or another has just woken, or you are in a look, a while)
        const hold = b.shown ? b.showAt + (calm ? 14 : 11) : T < 14 && V.phase === 'explore' && (!b.asked || b.life && b.life.made !== 'broken') ? T + 1 : 6.5;
        if (T > hold) { if (S.show && S.show.b === b) endShow(b); if (!b.life && a.work) (b.noLife || (b.noLife = new Set())).add(a.work.id); b.mode = 'rest'; b.wait = (calm ? 6 : 3) + Math.random() * 4; b.hz.on = 0; }
        break;
      }
      case 'come': {
        if (!tp || !here) { b.mode = 'rest'; b.wait = 2; break; }
        // to a spot a little way in front of the toy, turned to it
        const dx = b.x - tp.x, dz = b.z - tp.z, dl = Math.hypot(dx, dz) || 1, gx = tp.x + dx / dl * 1.7, gz = tp.z + dz / dl * 1.7;
        const d = steer(b, gx, gz, dt, calm, dl > 5);
        look = b.lookAt.set(tp.x, tp.y + 0.2, tp.z); think = 0.45 + 0.35 * Math.sin(S.clock * 2.2) ** 2; love = 0.5; smile = 0.4;
        if (d < 0.25 && b.v < 0.1) { b.mode = 'wait'; b.t = 0; }
        if (b.t > 40) { b.mode = 'rest'; b.wait = 4; }
        break;
      }
      case 'wait': {
        steer(b, b.x, b.z, dt, calm);
        if (tp) look = b.lookAt.set(tp.x, tp.y + 0.2, tp.z);
        think = 0.5 + 0.4 * Math.sin(S.clock * 2.2) ** 2; love = 0.55; smile = 0.5;
        if (!here || dToy > 6 || b.t > 30) { b.mode = 'rest'; b.wait = 3; }
        break;
      }
      case 'talk': {
        steer(b, b.x, b.z, dt, calm);
        if (tp) look = b.lookAt.set(tp.x, tp.y + 0.2, tp.z);
        think = 0.9; love = 0.8; smile = 0.7; focus = false; tilt = 0.18 * b.side * Math.sin(Math.min(1, b.t / 0.6) * Math.PI / 2);
        if (tp) { b.hz.to.set(tp.x, tp.y + 0.25, tp.z); b.hz.on = ss(0.1, 0.5, b.t) * ss(b.talkFor, b.talkFor - 0.6, b.t); }
        if (b.t > b.talkFor) { b.hz.on = 0; if (b.gift && !busyPainting()) beginGift(b, b.gift); else { b.mode = 'wait'; b.t = 0; } }
        break;
      }
      case 'toEasel': {
        const d = steer(b, b.spot.x, b.spot.z, dt, calm, true);
        look = b.lookAt.copy(easel.position).setY(FLOOR + 1.1); focus = true; think = 0.6; love = 0.5;
        const g = gifts[b.gift];
        if (d < 0.2 && b.v < 0.12) { b.mode = 'paint'; b.t = 0; }
        if (b.t > 25) { b.x = b.spot.x; b.z = b.spot.z; b.mode = 'paint'; b.t = 0; }
        void g; break;
      }
      case 'paint': {
        steer(b, b.spot.x, b.spot.z, dt, calm);
        const g = gifts[b.gift];
        look = canvasOnEasel(b.lookAt, _q); focus = true; busy = true;
        paint = ss(0, 0.8, b.t) * (g && g.state === 'painting' ? 1 : ss(1.2, 0, g ? g.t : 9)); think = 0.55 + 0.35 * paint; love = 0.4 + 0.5 * paint; smile = 0.3;
        // a shimmer from its brow to the canvas (to a little in front of it)
        if (g && g.state === 'painting') { canvasOnEasel(b.hz.to, _q); b.hz.to.addScaledVector(EZ.n, 0.45); b.hz.on = 0.55; } else b.hz.on = 0;
        if (!g || g.state === 'hung') { b.mode = 'present'; b.t = 0; b.hz.on = 0; }
        break;
      }
      case 'present': {
        // it watches its picture go to the wall, then turns back to you
        steer(b, b.x, b.z, dt, calm);
        const g = gifts[b.gift];
        if (g && b.t < 3) look = b.lookAt.copy(g.obj.position); else if (tp) look = b.lookAt.set(tp.x, tp.y + 0.2, tp.z);
        think = 0.5; love = 0.7; smile = 0.8;
        if (b.t > 5) { b.mode = 'wait'; b.t = 0; b.gift = null; easelAway(); }
        break;
      }
    }
    // the near glow, on top of whatever it is doing
    if (b.near > 0.01 && (b.mode === 'rest' || b.mode === 'go' || b.mode === 'view')) { think = Math.max(think, 0.55 * b.near); love = Math.max(love || 0, 0.4 * b.near); }
    // turned: to the way it goes when it goes, else to what it looks at
    let yawT = b.yaw;
    if (b.v > 0.1 && b.head != null && b.mode !== 'paint') yawT = b.head;
    else if (look) yawT = Math.atan2(look.x - b.x, look.z - b.z);
    const turn = clamp(angD(yawT, b.yaw), -1.4 * sp * dt, 1.4 * sp * dt);
    b.yaw += turn;
    f.g.position.set(b.x, FLOOR, b.z); f.g.rotation.set(0, b.yaw, 0);
    // eased, so nothing snaps
    const e = Math.min(1, dt * 2.2);
    b.think += (think - b.think) * e; b.tilt += (tilt - b.tilt) * Math.min(1, dt * 3); b.lean += (lean - b.lean) * e; b.paint += (paint - b.paint) * Math.min(1, dt * 3);
    b.love = love;
    // the state it lives
    st.think = b.think; st.paint = b.paint; st.tilt = b.tilt; st.lean = b.lean; st.roam = 0; st.focus = focus;
    if (love != null) st.love = Math.max(st.love || 0, love);
    if (smile) st.smile = Math.max(st.smile || 0, smile);
    if (!idle || busy) { st.idle = false; st.busy = st.busy || busy; }
    if (look) {
      _v.copy(look); f.g.updateWorldMatrix(true, false); parent.localToWorld(_v); f.g.worldToLocal(_v);
      st.lookYaw = clamp(Math.atan2(_v.x, _v.z), -1.4, 1.4); st.lookPitch = clamp(Math.atan2(f.spec.h * 0.9 - _v.y, Math.max(0.2, Math.hypot(_v.x, _v.z))), -0.6, 0.8);
    }
    b.f = f;
  }

  // ---- after both have lived: the label and E, the coming over, the shimmers, the canvases
  function after(dt) {
    if (S.off) return;
    dt = Math.min(0.1, Math.max(0, dt || 0));
    const calm = !!reduce();
    S.clock += dt;
    const tp = toy(), here = inRoom(tp);
    // the visitors notice you: once, the nearer comes over (only while there is a gift to give)
    if (here && open()) S.inT += dt; else S.inT = Math.max(0, S.inT - dt * 0.5);
    if (!S.came && here && open() && nextGift() && S.inT > 2.5) {
      const near = B.filter(b => b.mode === 'rest' || b.mode === 'go' || b.mode === 'view').sort((p, q) => Math.hypot(p.x - tp.x, p.z - tp.z) - Math.hypot(q.x - tp.x, q.z - tp.z))[0];
      if (near && (Math.hypot(near.x - tp.x, near.z - tp.z) < 9 || S.inT > 25)) { if (S.show && S.show.b === near) endShow(near); near.mode = 'come'; near.t = 0; S.came = true; near.hz.on = 0; }
    }
    // the label: the nearest one you could talk to
    let pb = null, pd = 99;
    for (const b of B) { if (!canTalk(b)) continue; const d = Math.hypot(tp.x - b.x, tp.z - b.z); if (d < pd) { pd = d; pb = b; } }
    prompt(pb);
    if (pb && G.input && G.input.took('look')) talk(pb);
    // the words channel, while something of theirs is to be said (the voyage runs it only for its own lines)
    if (G.words && G.t < S.wordsUntil) G.words.run();
    // the shows they began, done going back: let go of the old ones (the voyage keeps a few built)
    if (S.trim && S.clock > S.trim && !V.dlook) { S.trim = 0; try { if (V._trimLives) V._trimLives(); } catch { /* fine */ } }
    // you, at a picture: pulled up to it and stopped, facing it (its placard up), it wakes for you as for them; looked at
    // (E), its show is the look's, and it is kept playing when the look ends
    youWake(dt);
    // the newest woken is heard as it was; the others, playing on round the room, more softly
    for (const L of S.alive) if (L._voice) L._voice.level = L === S.alive[S.alive.length - 1] || (V.dlook && V.dlook.life === L) ? 1 : 0.45;
    // the frames' glow on the wall: while a visitor looks (the mind thing), at a waking (up bright and back), and, faint and
    // slowly breathing (still when motion is reduced), round every picture woken
    const glows = S.glowW || (S.glowW = new Map()), runs = S.runW || (S.runW = new Map()); glows.clear(); runs.clear();
    for (const b of B) {
      const want = b.mode === 'view' && b.art && b.art.q ? b.hz.on * 0.55 : 0;
      b.glowK = (b.glowK || 0) + (want - (b.glowK || 0)) * Math.min(1, dt * 1.5);
      if (b.art && b.art.q && b.glowK > 0.002) { glows.set(b.art.q.i, Math.max(glows.get(b.art.q.i) || 0, b.glowK)); S.at.set(b.art.q.i, b.art); }
      haze(b, dt, calm);
    }
    for (const w of S.woke.values()) {
      if (!w.a.q) continue;
      const t = S.clock - w.at, flare = ss(0, calm ? 1.2 : 0.5, t) * (1 - ss(1.6, calm ? 4.5 : 3.4, t)), rest = (calm ? 0.45 : 0.42 + 0.1 * Math.sin(S.clock * 1.05 + w.n * 1.7)) * ss(0.4, 2.4, t);
      glows.set(w.a.q.i, Math.max(glows.get(w.a.q.i) || 0, flare, rest)); S.at.set(w.a.q.i, w.a);
      if (!calm && t < 1.8) runs.set(w.a.q.i, Math.max(0.001, t / 1.8));
    }
    for (const i of S.glowOn) if (!glows.has(i)) rims.set(i, 0, 0);
    S.glowOn.clear();
    for (const [i, g] of glows) { const a = S.at.get(i), q = a.q; rims.place(i, q.obj.position, a.rot, a.nx, a.nz, q.disp.w / 2 + q.disp.f, q.disp.h / 2 + q.disp.f); rims.set(i, g, runs.get(i) || 0); S.glowOn.add(i); }
    if (home) home.ph.material.uniforms.uT.value = calm ? S.clock * 0.5 : S.clock;      // ("Home" alive, as it was on Sub-level 9)
    // the easel: unfolds, folds away
    EZ.on += (EZ.want - EZ.on) * Math.min(1, dt * 2.5);
    easel.visible = EZ.on > 0.02; easel.scale.set(1, Math.max(0.02, EZ.on), 1);
    // the canvases: painted a stroke at a time, then to the wall
    for (const id of GIFTS) { const g = gifts[id]; if (g) giftTick(g, dt, calm); }
    // the ones given before: painted out of sight, a slice a frame (2-3 ms), then hung
    if (backlog.length) {
      const made = !!gifts[backlog[0]], g = makeGift(backlog[0]), t0 = performance.now();      // (made in a frame of its own, then painted)
      while (made && g.drawn < g.P.n && performance.now() - t0 < (LOWMEM ? 2 : 3)) { g.P.draw(g.cv.x, g.drawn, g.drawn + 40); g.drawn += 40; }
      if (g.drawn >= g.P.n) { g.drawn = g.P.n; g.cv.t.needsUpdate = true; hang(g); backlog.shift(); }
    }
  }
  function youWake(dt) {
    const dl = V.dlook;
    if (dl && !dl.cab && dl.life && dl.life.made === true && dl.life.state === 'show' && !kept(dl.life)) keep(dl.life, dl.art);
    const F = S.face, a = !dl && open() && V._face && V._face.q ? V._face : null;
    if (a !== F.a) { F.a = a; F.t = 0; F.L = null; }
    if (!a) return;
    F.t += dt;
    if (F.t > 0.4 && !F.L && V._lifeFor) { try { F.L = V._lifeFor(a) || false; } catch { F.L = false; } }      // (built while you stop: a slice a frame)
    if (F.L && F.t > 1.5 && F.L.made === true && !(kept(F.L) && playing(F.L))) wake(a, F.L);
  }
  function giftTick(g, dt, calm) {
    if (g.state === 'painting') {
      if (EZ.gift !== g.id) return;
      // on the easel, unfolding with it
      canvasOnEasel(g.obj.position, g.obj.quaternion); g.obj.visible = EZ.on > 0.3; g.obj.scale.setScalar(ss(0.3, 1, EZ.on));
      const painting = g.painters.every(p => p.mode === 'paint');
      if (!painting) return;
      g.t += dt;
      const dur = g.id === 'you' ? 20 : 16, n = g.P.n, want = Math.min(n, Math.floor(n * ss(0, 1, g.t / dur) * 1.0001));
      if (want > g.drawn) { g.P.draw(g.cv.x, g.drawn, want); g.drawn = want; g.dirty = true; }
      g.up = (g.up || 0) + dt;
      if (g.dirty && (g.up > (LOWMEM || calm ? 0.2 : 0.1) || g.drawn >= n)) { g.cv.t.needsUpdate = true; g.dirty = false; g.up = 0; }
      if (g.drawn >= n && g.t > dur + 0.6) {
        const by = g.painters.length > 1 ? 'both' : pair[g.painters[0].i].id;
        given.set(g.id, by); saveGiven(given); label(g.id, GIFTS.indexOf(g.id), by);      // (given: kept, even if the flight to the wall is cut short)
        // (to the wall by way of a point out in the room square to its place: it comes in to the wall straight, clear of the bays' walls)
        const a = GIFT[g.id].a, m = new THREE.Vector3(C.x + Math.sin(a) * (RIN - 3.5), FLOOR + LINE + 0.6, C.z + Math.cos(a) * (RIN - 3.5));
        g.state = 'flying'; g.t = 0; g.from = { p: g.obj.position.clone(), q: g.obj.quaternion.clone(), m };
      }
    } else if (g.state === 'flying') {
      g.t += dt;
      const T = calm ? 5 : 3.6, u = ss(0, 1, g.t / T), W = g.wall;
      const P0 = g.from.p, P1 = g.from.m, P2 = W.p, k0 = (1 - u) * (1 - u), k1 = 2 * u * (1 - u), k2 = u * u;
      g.obj.position.set(P0.x * k0 + P1.x * k1 + P2.x * k2, P0.y * k0 + P1.y * k1 + P2.y * k2, P0.z * k0 + P1.z * k1 + P2.z * k2);
      g.obj.quaternion.slerpQuaternions(g.from.q, W.q, u);
      if (g.t > 0.6) easelAway();
      if (g.t >= T) hang(g);      // (no line when it is done: the owner, 2026-12-09, "it shouldn't say 'your home'", and so the rest)
    }
  }
  // a shimmer: the haze of a thought, from the brow to a point (a picture's foot, the toy, the canvas), passing again and
  // again while it is on
  function haze(b, dt, calm) {
    const H = b.haze, U = H.material.uniforms, on = b.hz.on;
    b.hz.k = (b.hz.k || 0) + (on - (b.hz.k || 0)) * Math.min(1, dt * 2.5);
    H.visible = b.hz.k > 0.01;
    if (!H.visible) { b.hz.p = 0; return; }
    b.f.brow.getWorldPosition(_v); parent.worldToLocal(_v);
    const d = _v.distanceTo(b.hz.to);
    b.hz.p += dt / (b.hz.period * (calm ? 1.6 : 1)) * (1 + 0.15 * Math.min(d, 6) / 6);
    const spread = 0.5;
    if (b.hz.p > 1 + spread * 0.85) b.hz.p = 0;
    U.uA.value.copy(_v); U.uB.value.copy(b.hz.to); U.uH.value = 0.15 + 0.08 * d; U.uWide.value = 0.08; U.uSpread.value = spread;
    U.uP.value = b.hz.p; U.uK.value = b.hz.k * (calm ? 0.6 : 0.9); U.uTime.value = S.clock; U.uTw.value = calm ? 0.35 : 1;
    U.uSize.value = 0.06; U.uStr.value = 0.7;
    U.uC1.value.setRGB(...b.f.spec.waveB); U.uC2.value.setRGB(...b.f.spec.waveA);
  }
  warm(B[0].haze);

  return {
    drive, after, kid, gifts, B, S, K,
    quiet: f => { const b = B.find(q => pair[q.i] === f); return !!b && (b.mode === 'paint' || b.mode === 'toEasel' || b.mode === 'talk' || b.mode === 'view' && b.t > 1); },
    /** tests: what each is doing, and the gifts */
    state: () => ({ B: B.map(b => ({ id: pair[b.i].id, mode: b.mode, t: +b.t.toFixed(2), x: +b.x.toFixed(2), z: +b.z.toFixed(2), art: b.art && b.art.work.id, shown: b.shown, gift: b.gift })), K: K.map(k => ({ id: k.f.id, mode: k.mode, x: +k.x.toFixed(2), z: +k.z.toFixed(2), art: k.art && k.art.work.id })), home: !!home, show: S.show && S.show.L.id, given: Object.fromEntries(given), gifts: Object.fromEntries(Object.entries(gifts).map(([k, g]) => [k, { state: g.state, drawn: g.drawn, n: g.P.n }])), prompt: S.prompt && pair[S.prompt.i].id }),
    talk: i => talk(B[i]),
    /** tests: the pictures woken here (work ids), the ones playing now; wake(id) wakes one as a visitor's look does */
    awake: () => ({ woke: [...S.woke.keys()], playing: S.alive.filter(playing).map(L => L.id), keep: KEEP }),
    wake: id => { const a = arts().find(q => q.work.id === id); if (!a || !V._lifeFor) return false; const L = V._lifeFor(a); if (!L) return false; if (L.made === true) return wake(a, L); return Promise.resolve(L._ready).then(() => wake(a, L)); },
    send: (i, id) => { const a = arts().find(q => q.work.id === id); if (a && B[i]) { if (S.show && S.show.b === B[i]) endShow(B[i]); send(B[i], a); } return !!a; },
    place: (i, x, z) => { const b = B[i]; if (b) { b.x = x; b.z = z; b.v = 0; } },
    dispose() {
      prompt(null); if (lab) lab.removeEventListener('click', onTap); easelAway();
      for (const b of B) { b.haze.removeFromParent(); b.haze.geometry.dispose(); b.haze.material.dispose(); if (S.show && S.show.b === b) endShow(b); }
      for (const L of [...S.alive]) letGo(L);
      rims.dispose();
      if (home) { home.e.removeFromParent(); home.ph.geometry.dispose(); home.ph.material.dispose(); home.pic.tex.dispose(); if (home.pic.mask) home.pic.mask.dispose(); const i = V.P && V.P.obstacles ? V.P.obstacles.indexOf(home.box) : -1; if (i >= 0) V.P.obstacles.splice(i, 1); }
      for (const g of Object.values(gifts)) { g.obj.removeFromParent(); g.obj.traverse(o => { if (o.geometry) o.geometry.dispose(); }); g.obj.userData.mat && g.obj.userData.mat.dispose(); g.cv.t.dispose(); }
      easel.removeFromParent(); easel.geometry.dispose(); easel.material.dispose(); labMat.dispose(); labels.t.dispose();
    },
  };
}
