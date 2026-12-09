// The visitors on Sub-level 9: the two who came in the craft, caught by the Director, kept in two glass cylinders. Alive,
// unhurt, adrift in the green. They love pictures (their dreaming is what wakes the paintings upstairs: they look at a
// work and copy it, they never take one), and they paint by thinking.
//
//   the elder      in the store, a cylinder against the north wall, an easel beside it. Tap the glass: it looks up, comes to
//                  the glass, puts a hand flat to it; then turns to the easel and paints, by thinking, the Moon with the Earth
//                  over it and your toy on it, as it is tonight.
//   the young one  next door in Observation 2, the Director's room for showing it pictures: its cylinder, an easel with a
//                  blank canvas, a stand in front of the glass to hold a picture up to it, the booth's dark window, the log.
//                  Tap: the same look and hand; then it paints home, a family of them holding hands outside a museum.
//                  Show it a postcard (carry one to the stand, E): it looks at it, and paints that picture on the canvas.
// Every picture they paint comes in stroke by stroke, and then lives (src/livecanvas.js), and stays: the last card shown is
// on the young one's canvas from then on.
//
// The postcards: five, of pictures hung tonight (living ones first), lying about where a toy can reach them: the
// debriefing room's table, the store near the elder, the observation desk (with a note on it: TRY ANOTHER), and the
// Museum Shop's two rooms. Pull up, E: it rides on the toy (src/features.js, carry), and a little card shows at the top
// right. The clues to the room (in the world, the Director's few words): chalk arrows across the store to its door, the
// door's sign, the clipboards, the log on the screen, the whiteboard (src/boardtext.js).
//
// Kept between visits: what each has painted, the cards shown, the last one. Telepathy, not light: nothing here lights
// the room (the canvases and the beings are their own colour, the sheen and the stream of thought additive).
//
// For tests: G.specimens = { list, tap(i), cards, take(i), show(), state }.
// For the end (the mice break the glass): import { buildVisitor, VISITORS } from './visitor.js'.

import * as THREE from 'three';
import { feature } from './features.js';
import { buildVisitor, linkVisitors, VISITORS } from './visitor.js';
import { livingCanvas, paintMoonAndToy, paintHome } from './livecanvas.js';
import { imageUrl } from './collection.js';

const KEY = 'after-hours.visitors';
const TAU = Math.PI * 2;
const SL9 = new Set(['X-vault', 'X-lab', 'X-brief', 'X-stair', 'X-lift9']);      // where they can be seen from
const NOTE = { elder: 'It isn’t stealing them. It copies them.', young: 'Paintings move when it dreams.' };
const LOOK = 3.0, PAINT = { own: 9.5, card: 7.5 }, ADMIRE = 2.6;
const CARD_ROOMS = ['X-brief', 'X-vault', 'X-lab', 'F1-shop', 'F1-shopS'];
const takes = a => a && a.work && !a.work.c && a.work.img && !a.obj && !a.mini && a.w > 0.2 && a.h > 0.2;
const ease = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
const angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const _v = new THREE.Vector3(), _w = new THREE.Vector3();

// ---------------------------------------------------------------- small textures
function canvasTex(w, h, draw, srgb = true) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; draw(cv.getContext('2d'), w, h); const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const HAND = '"Marker Felt", "Bradley Hand", "Segoe Print", "Comic Sans MS", cursive';
// a clipboard with the Director's note on it
function noteTex(text) {
  return canvasTex(256, 320, (c) => {
    c.fillStyle = '#6b4a2a'; c.fillRect(0, 0, 256, 320); c.fillStyle = '#f2ecdc'; c.fillRect(18, 38, 220, 266);
    c.fillStyle = 'rgba(80,110,160,.25)'; for (let y = 78; y < 300; y += 26) c.fillRect(26, y, 204, 1.5);
    c.fillStyle = '#8f949a'; c.fillRect(84, 14, 88, 34); c.fillStyle = '#5c6066'; c.fillRect(100, 22, 56, 10);
    c.fillStyle = '#1d2a4a'; c.font = `bold 30px ${HAND}`;
    const words = text.split(' '), lines = []; let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width > 196 && line) { lines.push(line); line = w; } else line = t; }
    if (line) lines.push(line);
    lines.slice(0, 6).forEach((l, i) => c.fillText(l, 30, 104 + i * 36));
    c.font = 'italic 24px Georgia, serif'; c.fillText('— D.', 168, 290);
  });
}
// the log on the observation desk's screen
function logTex() {
  return canvasTex(512, 320, (c, w, h) => {
    c.fillStyle = '#031208'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#1c3a26'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1);
    c.font = 'bold 30px "Courier New", monospace'; c.fillStyle = '#7dffa8'; c.fillText('OBSERVATION 2 · LOG', 22, 46);
    c.font = '24px "Courier New", monospace';
    [['21:02', 'shown: a card'], ['21:04', 'it painted it'], ['21:05', 'the paint MOVES'], ['22:40', 'upstairs: paintings moving'], ['23:15', 'counts to ten. again.'], ['23:58', 'shown: nothing. nothing.']]
      .forEach(([t, s], i) => { c.fillStyle = '#4fa06a'; c.fillText(t, 22, 94 + i * 36); c.fillStyle = i === 2 ? '#d8ffe4' : '#8fe8a8'; c.fillText(s, 116, 94 + i * 36); });
    c.fillStyle = '#7dffa8'; c.fillRect(116, 94 + 5 * 36 + 10, 14, 4);
  });
}
// the yellow sticky note on the desk, by the card the Director tried
function stickyTex() {
  return canvasTex(160, 160, (c, w, h) => { c.fillStyle = '#f3df5a'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(0, 0, w, 20); c.fillStyle = '#c8241e'; c.font = `bold 34px ${HAND}`; c.textAlign = 'center'; c.fillText('TRY', w / 2, 70); c.fillText('ANOTHER', w / 2, 112); c.strokeStyle = '#c8241e'; c.lineWidth = 4; c.beginPath(); c.moveTo(24, 130); c.lineTo(w - 24, 126); c.stroke(); });
}
// chalk on the floor: arrows, and the name of the room they point to
function chalkTex(word) {
  return canvasTex(256, 128, (c, w, h) => {
    c.strokeStyle = 'rgba(235,238,230,0.85)'; c.lineCap = 'round'; c.lineJoin = 'round';
    for (let k = 0; k < 2; k++) { c.lineWidth = 7 - k * 3; c.beginPath(); c.moveTo(20 + k, 64 + k); c.lineTo(200, 62 - k); c.moveTo(168, 30 + k); c.lineTo(214, 63); c.lineTo(170, 96 - k); c.stroke(); }
    if (word) { c.fillStyle = 'rgba(235,238,230,0.8)'; c.font = `bold 30px ${HAND}`; c.fillText(word, 30, 40); }
  });
}

feature({
  id: 'specimens',
  secrets: [['specimens', 'Two visitors, two pictures']],

  init(k) {
    this.k = k; this.t = 0; this.built = false; this.play = null; this.cards = [];
    const P = k.plan, M = P.marks || [], sec = m => P.byId[m.room] && P.byId[m.room].secret;
    this.jars = M.filter(m => m.kind === 'jar' && m.who && sec(m));
    this.easels = M.filter(m => m.kind === 'easel' && sec(m));
    this.stand = M.find(m => m.kind === 'cardstand' && sec(m)) || null;
    this.logMark = M.find(m => m.kind === 'log' && sec(m)) || null;
    let st = null; try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { st = null; }
    this.st = { painted: [], shown: [], last: null, ...(st || {}) };
    const me = this;
    k.G.specimens = {
      get list() { return (me.vis || me.jars.map(j => ({ j }))).map(s => ({ who: s.j.who, room: s.j.room, x: s.j.x, y: s.j.y, z: s.j.z, fx: s.j.fx, fz: s.j.fz, mode: s.mode || 'drift', easel: s.e ? { x: s.e.x, y: s.e.y, z: s.e.z, fx: s.e.fx, fz: s.e.fz } : null, reveal: s.reveal, life: s.life })); },
      tap: i => { if (!me.built) me._build(k); const s = me.vis[i]; if (s) me._tap(s); return !!s; },
      get cards() { return me.cards.map(c => ({ id: c.work.id, title: c.work.t, room: c.room, x: c.at.x, y: c.at.y, z: c.at.z, state: c.state, img: !!(c.work._cardTex && c.work._cardTex.image && c.work._cardTex.image.width) })); },
      take: i => { const c = me.cards[i]; if (c && c.state === 'spot') return me._take(c); return false; },
      show: () => { if (!me.built) me._build(k); const s = me.vis && me.vis.find(q => q.j.who === 'young'), c = me.cards.find(q => q.state === 'carried'); if (s && c) { me._show(s, c); return true; } return false; },
      get state() { return JSON.parse(JSON.stringify(me.st)); },
      set cam(c) { me.testCam = c; },
      get chalk() { return me.chalkN || 0; },
      get playing() { return me.vis ? me.vis.filter(s => s.mode !== 'drift').map(s => s.j.who + ':' + s.mode) : []; },
      // (src/freeing.js: the two, built if they are not yet, for the mice to free. One with .held is moved by whoever holds it)
      get vis() { if (!me.built && me.jars.length) me._build(k); return me.vis || []; },
    };
    // the postcards: once every feature is up (the living works are known by then)
    setTimeout(() => { try { this._cards(k); } catch (e) { console.error('specimens: cards', e); } }, 0);
  },
  _save() { try { localStorage.setItem(KEY, JSON.stringify(this.st)); } catch { /* a private window: it lasts the visit */ } },

  // ---------------------------------------------------------------- the postcards
  _cards(k) {
    const P = k.plan, arts = (k.museum.arts || []).filter(takes), seen = new Set(), pool = [];
    for (const a of arts) { if (seen.has(a.work.id)) continue; seen.add(a.work.id); pool.push(a); }
    const living = pool.filter(a => !!a.floorFrame);      // (src/paintlife.js frames every living work's look: the ones that come alive)
    const pick = (living.length >= 5 ? living : pool).slice().sort((a, b) => a.work.id - b.work.id);
    if (!pick.length) return;
    const step = Math.max(1, Math.floor(pick.length / CARD_ROOMS.length));
    const g = this.cardGroup = new THREE.Group(); g.name = 'postcards'; k.group.add(g);
    const glintT = canvasTex(64, 64, (c) => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.3, 'rgba(200,255,220,.5)'); r.addColorStop(1, 'rgba(200,255,220,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); });
    this.glintMat = new THREE.SpriteMaterial({ map: glintT, color: new THREE.Color(0.6, 1.0, 0.75), transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    CARD_ROOMS.forEach((rid, i) => {
      const R = P.byId[rid], art = pick[(i * step + 3) % pick.length]; if (!R || !art) return;
      const at = this._surface(k, R, rid);
      const c = { i, room: rid, art, work: art.work, at, state: 'spot', try: rid === 'X-lab' };
      if (this.st.shown.includes(art.work.id)) c.state = 'shown';
      c.mesh = this._cardMesh(c, 0.2); c.mesh.position.copy(at); c.mesh.rotation.set(-Math.PI / 2, (i * 2.3) % TAU, 0, 'YXZ');
      c.glint = new THREE.Sprite(this.glintMat); c.glint.scale.setScalar(0.32); c.glint.position.set(at.x, at.y + 0.06, at.z);
      g.add(c.mesh, c.glint);
      if (c.try) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.11), new THREE.MeshBasicMaterial({ map: stickyTex(), color: new THREE.Color(0.85, 0.85, 0.85) })); s.rotation.set(-Math.PI / 2, 0, 0.3); s.position.set(at.x + 0.15, at.y + 0.004, at.z + 0.03); g.add(s); c.sticky = s; }
      c.mesh.visible = c.glint.visible = c.state === 'spot';
      this.cards.push(c);
    });
    this._chip();
  },
  // Where a card lies in a room: on the top of a table or a desk or a crate a toy can pull up to (in the store, the one
  // nearest the elder; in Observation 2, the log desk; elsewhere the one nearest the middle), or failing that the floor.
  _surface(k, R, rid) {
    const y0 = R.y, cx = (R.x0 + R.x1) / 2, cz = (R.z0 + R.z1) / 2;
    let ref = { x: cx, z: cz };
    if (rid === 'X-vault') { const j = this.jars.find(q => q.room === rid); if (j) ref = j; }
    if (rid === 'X-lab' && this.logMark) ref = this.logMark;
    let best = null, bd = 1e9;
    for (const o of k.plan.obstacles) {
      if (o.shut || o.x1 < R.x0 || o.x0 > R.x1 || o.z1 < R.z0 || o.z0 > R.z1) continue;
      const top = o.y1 - y0; if (top < 0.55 || top > 1.3 || o.y0 - y0 > 0.5) continue;
      const w = o.x1 - o.x0, d = o.z1 - o.z0; if (w < 0.35 || d < 0.35 || w * d > 12) continue;
      const ox = (o.x0 + o.x1) / 2, oz = (o.z0 + o.z1) / 2, dist = Math.hypot(ox - ref.x, oz - ref.z) + (rid === 'X-vault' && Math.hypot(ox - ref.x, oz - ref.z) < 1.6 ? 5 : 0);
      if (dist < bd) { bd = dist; best = o; }
    }
    if (!best) return new THREE.Vector3(cx + (R.x1 - cx) * 0.3, y0 + 0.012, cz);
    // on its top, towards the middle of the room (where a toy will come from)
    const x = Math.max(best.x0 + 0.14, Math.min(best.x1 - 0.14, cx)), z = Math.max(best.z0 + 0.14, Math.min(best.z1 - 0.14, cz));
    const px = (best.x0 + best.x1) / 2 + (x - (best.x0 + best.x1) / 2) * 0.6, pz = (best.z0 + best.z1) / 2 + (z - (best.z0 + best.z1) / 2) * 0.6;
    return new THREE.Vector3(px, best.y1 + 0.006, pz);
  },
  _workTex(work) {
    if (work._cardTex) return work._cardTex;
    const t = new THREE.TextureLoader().load(imageUrl(work, 400), undefined, undefined, () => { if (work.lq) new THREE.TextureLoader().load(work.lq, q => { q.colorSpace = THREE.SRGBColorSpace; t.image = q.image; t.needsUpdate = true; }); });
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return (work._cardTex = t);
  },
  // A postcard: the picture on a white card with a margin (it is a reproduction: the picture whole, nothing on it).
  _cardMesh(c, w) {
    const asp = (c.work.w && c.work.h) ? c.work.w / c.work.h : (c.art.w / c.art.h || 1), long = w, pw = asp >= 1 ? long : long * asp, ph = asp >= 1 ? long / asp : long;
    const g = new THREE.Group();
    const card = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.024, ph + 0.024, 0.003), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.78, 0.76, 0.7) }));
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), new THREE.MeshBasicMaterial({ map: this._workTex(c.work), color: new THREE.Color(0.9, 0.9, 0.9) })); pic.position.z = 0.0021;
    g.add(card, pic); g.userData.size = [pw, ph];
    return g;
  },
  _take(c) {
    // (DROP in the inventory, src/inventory.js: it goes back where it was found, as on a new night)
    const put = () => { c.state = 'spot'; c.mesh.visible = c.glint.visible = true; this._chip(); return 'The postcard is back where you found it.'; };
    const k = this.k, item = { id: 'card:' + c.work.id, mesh: this._cardMesh(c, 0.13), lift: 0.05, card: c, name: c.work.t ? `A postcard: ${c.work.t}` : 'A postcard', put };
    item.mesh.rotation.set(-0.35, Math.PI, 0); item.mesh.userData.notToy = true; item.mesh.traverse(o => { o.userData.notToy = true; });
    if (!k.carry.take(item)) return false;
    c.state = 'carried'; c.mesh.visible = c.glint.visible = false; if (c.sticky) c.sticky.visible = true;
    k.synth.note(1320, 0.12, { type: 'sine', vol: 0.04 }); k.synth.note(1760, 0.16, { type: 'sine', vol: 0.03, at: 0.08 });
    // (no "A postcard." on picking it up: it is seen carried, and a tried one has its sticky note. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    this._chip();
    return true;
  },
  // The small card at the top right while one is carried.
  _chip() {
    const c = this.cards.find(q => q.state === 'carried');
    let el = this.chipEl;
    if (!el) {
      el = this.chipEl = document.createElement('div'); el.className = 'cardchip'; el.setAttribute('aria-hidden', 'true');
      const css = document.createElement('style');
      // (under the radar, centred on it, at each of its sizes in style.css #map: it sat over the radar's edge at top 132px)
      css.textContent = '.cardchip{position:fixed;right:calc(max(14px, env(safe-area-inset-right)) + 62px);top:calc(max(14px, env(safe-area-inset-top)) + 180px);width:46px;height:58px;background:#efe9dc;border-radius:3px;box-shadow:0 2px 10px rgba(0,0,0,.5);padding:4px;box-sizing:border-box;pointer-events:none;z-index:30;transform:rotate(4deg);transition:opacity .3s}.cardchip img{width:100%;height:100%;object-fit:cover;display:block}.cardchip[hidden]{display:none}.studying .cardchip,.cine .cardchip{opacity:0}@media (max-width:720px){.cardchip{width:32px;height:40px;padding:3px;right:calc(max(14px, env(safe-area-inset-right)) + 44px);top:calc(max(14px, env(safe-area-inset-top)) + 128px)}}@media (max-height:520px){.cardchip{width:32px;height:40px;padding:3px;right:calc(max(14px, env(safe-area-inset-right)) + 36px);top:calc(max(12px, env(safe-area-inset-top)) + 156px)}}';
      document.head.appendChild(css); el.appendChild(document.createElement('img')); (document.getElementById('hud') || document.body).appendChild(el);      // (in the HUD, so it goes when the HUD does)
    }
    el.hidden = !c;
    if (c) { const img = el.firstChild; img.alt = c.work.t || ''; const src = imageUrl(c.work, 400); if (img.dataset.src !== src) { img.dataset.src = src; img.onerror = () => { if (c.work.lq && img.src !== c.work.lq) img.src = c.work.lq; }; img.src = src; } }      // (the card's own picture, already loaded)
  },

  // ---------------------------------------------------------------- the visitors, built the first time anyone is down there
  _build(k) {
    this.built = true;
    const g = this.group = new THREE.Group(); g.name = 'the visitors'; g.userData.always = true; k.group.add(g);
    const P = k.plan;
    this.vis = this.jars.map((j, i) => {
      const who = j.who, fig = buildVisitor(who), face = Math.atan2(j.fx || 0, j.fz == null ? 1 : j.fz);
      fig.g.position.set(j.x, j.y + 0.14, j.z); fig.g.rotation.y = face; g.add(fig.g);
      // the easel in the same room, the canvas on it
      const e = this.easels.find(q => q.room === j.room) || null, cv = livingCanvas();
      if (e) {
        cv.mesh.position.set(e.x, e.y, e.z); cv.mesh.rotation.set(-0.07, Math.atan2(e.fx, e.fz), 0, 'YXZ'); g.add(cv.mesh);
      }
      // the Director's clipboard, leant on the plinth beside its plate
      const fx = j.fx || 0, fz = j.fz == null ? 1 : j.fz, sx = fz, sz = -fx;
      const note = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.325), new THREE.MeshBasicMaterial({ map: noteTex(NOTE[who] || ''), color: new THREE.Color(0.8, 0.8, 0.78) }));
      note.position.set(j.x + fx * (j.r + 0.17) + sx * 0.42, j.y - 0.24 + 0.2, j.z + fz * (j.r + 0.17) + sz * 0.42); note.rotation.set(-0.3, face, 0, 'YXZ'); g.add(note);
      const s = { i, j, who, fig, face, e, cv, mode: 'drift', t: 0, w: 0, think: 0, reach: 0, paint: 0, off: new THREE.Vector2(), yaw: face, reveal: 0, life: 0, pic: null, R: P.byId[j.room] };
      // what it has painted already (kept): there on the canvas, alive
      if (who === 'young' && this.st.last) this._putCard(s, this.st.last, 1);
      else if (this.st.painted.includes(who)) this._putOwn(s, 1);
      return s;
    });
    if (this.vis.length > 1) linkVisitors(this.vis[0].fig, this.vis[1].fig);      // the two, across the store: the colour passes between them
    // the stand's clipboard, the log, the chalk across the store, and what is held up on the stand
    if (this.stand) {
      const m = this.stand, face = Math.atan2(m.fx, m.fz);
      const clip = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.3), new THREE.MeshBasicMaterial({ map: noteTex('Subject paints what it is shown.'), color: new THREE.Color(0.8, 0.8, 0.78) }));
      clip.position.set(m.x - m.fx * 0.32, m.y - 0.25, m.z - m.fz * 0.32); clip.rotation.set(0.1, face + Math.PI, 0, 'YXZ'); g.add(clip);
      this.held = new THREE.Group(); this.held.position.set(m.x + m.fx * 0.02, m.y + 0.02, m.z + m.fz * 0.02); this.held.rotation.set(-0.3, face, 0, 'YXZ'); g.add(this.held);
      if (this.st.last) this._hold(this.st.last);
    }
    if (this.logMark) {
      const m = this.logMark, scr = new THREE.Mesh(new THREE.PlaneGeometry(m.w, m.h), new THREE.MeshBasicMaterial({ map: logTex(), color: new THREE.Color(1.1, 1.1, 1.1), toneMapped: false }));
      scr.position.set(m.x + m.fx * 0.004, m.y, m.z + m.fz * 0.004); scr.rotation.y = Math.atan2(m.fx, m.fz); g.add(scr);
    }
    this._chalk(k, g);
    // the stream of thought, from the brow to the canvas (one at a time paints)
    const N = 70, pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
    this.stream = new THREE.Points(pg, new THREE.PointsMaterial({ color: new THREE.Color(0.75, 0.6, 1.4), size: 0.045, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    this.stream.frustumCulled = false; this.stream.visible = false; g.add(this.stream);
    this.streamP = Array.from({ length: N }, (_, i) => ({ ph: i / N, u: Math.random() - 0.5, v: Math.random() - 0.5, a: Math.random() * TAU }));
    // bubbles off a tap
    const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(40 * 3), 3));
    this.burst = new THREE.Points(bg, new THREE.PointsMaterial({ color: new THREE.Color(0.8, 1.5, 1.0), size: 0.06, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    this.burst.frustumCulled = false; this.burst.visible = false; g.add(this.burst);
    this.bub = Array.from({ length: 40 }, () => ({ a: Math.random() * TAU, r: Math.random(), sp: 0.6 + Math.random() * 0.8, ph: Math.random() }));
    const hide = () => { this.stream.visible = false; this.burst.visible = false; };
    this.stream.visible = this.burst.visible = true;
    if (k.G.warm) { const p = k.G.warm(g); if (p && p.then) p.then(hide, hide); else hide(); } else hide();
  },
  // Chalk on the store's floor: arrows from the debriefing room's door across to the door of Observation 2, and its name.
  _chalk(k, g) {
    const P = k.plan, door = (a, b) => P.doors.find(d => (d.a === a && d.b === b) || (d.a === b && d.b === a));
    const d1 = door('X-vault', 'X-brief'), d2 = door('X-lab', 'X-vault'), V = P.byId['X-vault']; if (!d1 || !d2 || !V) return;
    const ax = (d1.x0 + d1.x1) / 2 - 1.6, az = (d1.z0 + d1.z1) / 2, bx = (d2.x0 + d2.x1) / 2 + 1.6, bz = (d2.z0 + d2.z1) / 2;
    const n = 4, plain = chalkTex(''), named = chalkTex('OBS 2'), yaw = Math.atan2(bx - ax, bz - az);
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n, x = ax + (bx - ax) * f, z = az + (bz - az) * f;
      if (k.plan.obstacles.some(o => !o.shut && x > o.x0 - 0.5 && x < o.x1 + 0.5 && z > o.z0 - 0.3 && z < o.z1 + 0.3 && o.y0 < V.y + 0.3 && o.y1 > V.y)) continue;      // (not under a crate)
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.55), new THREE.MeshBasicMaterial({ map: i === n - 1 ? named : plain, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, color: new THREE.Color(0.8, 0.8, 0.8) }));
      m.position.set(x, V.y + 0.012, z); m.rotation.set(-Math.PI / 2, yaw - Math.PI / 2, 0, 'YXZ'); m.renderOrder = 2; g.add(m); this.chalkN = (this.chalkN || 0) + 1;
    }
  },

  active(k) {
    const on = (!!k.room && SL9.has(k.room.id) || !!(k.G.freeing && k.G.freeing.sl9)) && k.G.state !== 'title';      // (or the camera is down there for the mice freeing them: src/freeing.js)
    if (on && !this.built && this.jars.length) this._build(k);
    if (this.group && this.group.visible !== on) this.group.visible = on;
    return on;
  },

  // ---------------------------------------------------------------- the pictures
  _fit(s, aspect) { const e = s.e, mw = (e && e.maxW) || 1.2, mh = (e && e.maxH) || 1.05; let w = mw, h = w / aspect; if (h > mh) { h = mh; w = h * aspect; } s.cv.size(w, h); s.cv.mesh.position.set(e.x, e.y + h / 2, e.z); s.cv.mesh.position.x += e.fx * 0.02; s.cv.mesh.position.z += e.fz * 0.02; s.cw = w; s.ch = h; },
  _putOwn(s, done) {
    if (!s.e) return;
    const pic = s.who === 'elder' ? paintMoonAndToy(this.k.G) : paintHome();
    if (s.pic && s.pic.own) { s.pic.tex.dispose(); s.pic.mask.dispose(); }
    s.pic = { ...pic, own: true }; this._fit(s, pic.aspect); s.cv.set(pic.tex, pic.mask); s.reveal = done ? 1 : 0; s.life = done ? 1 : 0;
  },
  _putCard(s, w, done) {
    if (!s.e) return;
    const work = this._workOf(w), tex = this._workTex(work), asp = work.w && work.h ? work.w / work.h : 1.25;
    s.pic = { tex, mask: null, aspect: asp, own: false, id: work.id }; this._fit(s, asp); s.cv.set(tex, null); s.reveal = done ? 1 : 0; s.life = done ? 1 : 0;
  },
  _workOf(w) { const a = (this.k.museum.arts || []).find(q => q.work && q.work.id === w.id); return a ? a.work : w; },
  _hold(w) {
    if (!this.held) return;
    for (const c of [...this.held.children]) this.held.remove(c);
    const work = this._workOf(w), m = this._cardMesh({ work, art: { w: work.w || 1, h: work.h || 1 } }, 0.3); m.position.y = m.userData.size[1] / 2 + 0.01; this.held.add(m);
  },

  // ---------------------------------------------------------------- tap the glass, show a card
  _knock(s) {
    const k = this.k;
    k.synth.note(1850, 0.06, { type: 'sine', vol: 0.05 }); k.synth.note(1650, 0.07, { type: 'sine', vol: 0.045, at: 0.13 }); k.synth.noise(0.05, { vol: 0.03, lp: 3200 }); k.synth.noise(0.05, { vol: 0.025, lp: 3200, at: 0.13 });
    for (let i = 0; i < 8; i++) k.synth.note(500 + i * 90 + Math.random() * 60, 0.05, { type: 'sine', vol: 0.012, at: 0.25 + i * 0.07 });
    this.burstAt = { s, t: 0 }; this.burst.visible = true;
  },
  _tap(s) {
    if (!s || s.mode !== 'drift') return;
    this._knock(s);
    s.mode = 'look'; s.t = 0; s.target = 'toy';
    s.next = this.st.painted.includes(s.who) ? null : 'own';
    try { const G = this.k.G; if (G.tm && G.tm.event) G.tm.event('specimen', s.who, {}); } catch { /* fine */ }
  },
  _show(s, c) {
    if (!s || s.mode === 'paint') return;
    const k = this.k; k.carry.drop('card:' + c.work.id);
    c.state = 'shown'; if (!this.st.shown.includes(c.work.id)) this.st.shown.push(c.work.id);
    this.st.last = { id: c.work.id, img: c.work.img, t: c.work.t, w: c.work.w, h: c.work.h, lq: c.work.lq }; this._save();
    this._hold(c.work); this._chip();
    k.synth.note(880, 0.12, { type: 'sine', vol: 0.03 });
    s.mode = 'look'; s.t = 0; s.target = 'stand'; s.next = 'card'; s.card = c.work;
  },
  _startPaint(s) {
    const k = this.k;
    if (s.next === 'own') this._putOwn(s, 0); else if (s.next === 'card') this._putCard(s, s.card, 0);
    s.mode = 'paint'; s.t = 0; s.dur = s.next === 'own' ? PAINT.own : PAINT.card;
    [392, 494, 587].forEach((f, i) => k.synth.note(f * (s.who === 'young' ? 1.12 : 1), 1.6, { type: 'sine', vol: 0.022, at: i * 0.22 }));
  },
  _done(s) {
    const k = this.k, first = !this.st.painted.includes(s.who);
    if (s.next === 'own' && first) { this.st.painted.push(s.who); if (s.who === 'young') { this.st.last = null; if (this.held) for (const c of [...this.held.children]) this.held.remove(c); } this._save(); }
    k.synth.chime([523, 659, 784, 1047].map(f => f * (s.who === 'young' ? 1.12 : 1)), { gap: 0.12, dur: 1.6, vol: 0.022 });
    if (s.next === 'own' && this.st.painted.length >= 2) k.find('specimens');      // (the secret's card only: no "It painted you.", "Home.", "It paints what it is shown." or "Two visitors, two pictures.": the picture is seen. The owner, 2026-12-09: "These type of 'alerts' need to be purged")
    s.mode = 'admire'; s.t = 0;
  },

  near(v, k) {
    if (!k.room || Math.hypot(v.vel.x, v.vel.z) > 3) return null;
    const rid = k.room.id;
    // a postcard to pick up
    let card = null, cd = 1.5;
    for (const c of this.cards) { if (c.state !== 'spot' || c.room !== rid || Math.abs(v.pos.y - c.at.y) > 1.6) continue; const d = Math.hypot(v.pos.x - c.at.x, v.pos.z - c.at.z); if (d < cd) { cd = d; card = c; } }
    // a cylinder
    let best = null, bd = 2.3;
    if (this.built && SL9.has(rid)) for (const s of this.vis) { if (s.j.room !== rid || s.j.gone || Math.abs(v.pos.y - s.j.y) > 1.4) continue; const d = Math.hypot(v.pos.x - s.j.x, v.pos.z - s.j.z); if (d < bd) { bd = d; best = s; } }
    if (card && (!best || cd < bd - 0.6)) return { verb: 'TAKE', hint: 'E to take the postcard.', card: [card.work.t || 'A postcard', card.try ? 'A postcard, and a note: TRY ANOTHER.' : 'A postcard.', 'take it'], act: () => this._take(card) };
    if (!best) return null;
    const title = best.who === 'elder' ? 'Subject 1' : 'Subject 2';
    if (best.mode !== 'drift') return { verb: 'TAP', hint: 'Watch.', card: [title, 'It is busy.', 'watch'], act: () => {} };
    const held = this.cards.find(c => c.state === 'carried');
    if (best.who === 'young' && held) return { verb: 'SHOW', hint: 'E to show it the postcard.', card: [title, held.work.t || 'A postcard', 'show it'], act: () => this._show(best, held) };
    return { verb: 'TAP', hint: 'E to tap the glass.', card: [title, NOTE[best.who], 'tap the glass'], act: () => this._tap(best) };
  },

  update(dt, k) {
    const calm = !!(k.G.set && k.G.set.reduce), rate = calm ? 0.7 : 1;
    this.t += dt; const t = this.t, p = k.pos;
    if (!this.vis) return;
    let painting = null;
    for (const s of this.vis) {
      s.t += dt;
      const j = s.j, fig = s.fig;
      if (s.held || j.gone) { if (!s.held && fig.g.visible) fig.g.visible = false; continue; }      // (freed, src/freeing.js: moved by it, or gone from here)
      // where it looks: the toy, the stand, the canvas
      const toy = _v.set(p.x, p.y + 0.2, p.z);
      let look = null, want = { w: 0, think: 0, reach: 0, paint: 0, glass: 0 };
      if (s.mode === 'look') {
        const T = s.t; look = s.target === 'stand' && this.held ? this.held.getWorldPosition(_w) : toy;
        want = { w: 1, think: s.target === 'stand' ? ease(T / 1.5) : 0.2, reach: s.target === 'toy' && T > 0.9 && T < 2.6 ? 1 : 0, paint: 0, glass: s.target === 'toy' ? 1 : 0.6 };
        if (T > LOOK) { if (s.next) this._startPaint(s); else { s.mode = 'admire'; s.t = 0; } }
      } else if (s.mode === 'paint') {
        const T = s.t; look = s.e ? _w.set(s.cv.mesh.position.x, s.cv.mesh.position.y, s.cv.mesh.position.z) : toy;
        want = { w: 1, think: 1, reach: 0, paint: Math.min(1, T * 2), glass: s.who === 'elder' ? -0.2 : 0 }      // (in the middle, the elder a little back from the canvas side, while it paints: drawn to the glass, its conducting hands went through it: the owner, 2026-12-06);
        s.reveal = ease(T / s.dur); s.life = 0; painting = s;
        if (T >= s.dur) { s.reveal = 1; this._done(s); }
      } else if (s.mode === 'admire') {
        look = toy; want = { w: 0.8, think: 0.25, reach: 0, paint: 0, glass: 0.4 };
        if (s.t > ADMIRE) { s.mode = 'drift'; s.t = 0; }
      }
      if (s.pic && s.mode !== 'paint') s.life = Math.min(1, s.life + dt / 2.2);
      const k1 = Math.min(1, dt * (calm ? 1.4 : 2.6));
      s.w += (want.w - s.w) * k1; s.think += (want.think - s.think) * k1; s.reach += (want.reach - s.reach) * Math.min(1, dt * 3.5); s.paint += (want.paint - s.paint) * k1;
      // to the glass, towards what it looks at (inside the cylinder: it floats)
      let gx = 0, gz = 0;
      if (look && want.glass) { const dx = look.x - j.x, dz = look.z - j.z, dl = Math.hypot(dx, dz) || 1, rr = (j.r - 0.25) * want.glass; gx = dx / dl * rr; gz = dz / dl * rr; }
      s.off.x += (gx - s.off.x) * Math.min(1, dt * 1.6); s.off.y += (gz - s.off.y) * Math.min(1, dt * 1.6);
      fig.g.position.set(j.x + s.off.x, j.y + 0.14 + Math.sin(t * 0.55 * rate + s.i * 1.7) * (calm ? 0.012 : 0.03), j.z + s.off.y);
      // the body turns to it; the head does the rest
      const toYaw = look ? Math.atan2(look.x - fig.g.position.x, look.z - fig.g.position.z) : s.face + Math.sin(t * 0.13 + s.i) * 0.35;
      s.yaw += angD(toYaw, s.yaw) * Math.min(1, dt * (look ? 1.8 : 0.4)); fig.g.rotation.y = s.yaw;
      let lp = 0; if (look) { const hy = fig.g.position.y + fig.spec.h * 0.9, hd = Math.hypot(look.x - fig.g.position.x, look.z - fig.g.position.z); lp = Math.atan2(hy - look.y, Math.max(0.3, hd)); }
      fig.live(t * rate, { wake: s.w, think: s.think, reach: s.reach, paint: s.paint, lookYaw: look ? angD(toYaw, s.yaw) : 0, lookPitch: lp * 0.85, lean: look ? Math.min(0.12, lp * 0.15) : 0, calm }, dt);
      if (s.e) s.cv.tick(calm ? t * 0.5 : t, s.reveal, s.life, calm ? 0.5 : 1);
    }
    // the stream of thought, while one paints: from its brow to where the strokes are going down
    if (painting && painting.e) {
      const s = painting, P = this.stream.geometry.attributes.position, b = s.fig.brow.getWorldPosition(_v), C = s.cv.mesh.position, yaw = Math.atan2(s.e.fx, s.e.fz), ux = Math.cos(yaw), uz = -Math.sin(yaw);
      this.stream.visible = true; this.stream.material.opacity = 0.85 * Math.min(1, s.t) * Math.min(1, (s.dur - s.t) * 2);
      this.streamP.forEach((q, i) => {
        const f = (q.ph + t * (calm ? 0.25 : 0.45)) % 1; if (f < 0.02) { q.u = Math.random() - 0.5; q.v = Math.random() - 0.5; }
        const tx = C.x + ux * q.u * s.cw + s.e.fx * 0.05, ty = C.y + q.v * s.ch, tz = C.z + uz * q.u * s.cw + s.e.fz * 0.05;
        const mx = (b.x + tx) / 2, my = Math.max(b.y, ty) + 0.35, mz = (b.z + tz) / 2, iu = 1 - f, wob = Math.sin(t * 3 + q.a) * 0.03 * (calm ? 0 : 1);
        P.setXYZ(i, iu * iu * b.x + 2 * iu * f * mx + f * f * tx + wob, iu * iu * b.y + 2 * iu * f * my + f * f * ty, iu * iu * b.z + 2 * iu * f * mz + f * f * tz - wob);
      });
      P.needsUpdate = true;
      // the camera stands back to see it painted, the cylinder and the canvas both, while the toy is near
      if (Math.hypot(p.x - s.j.x, p.z - s.j.z) < 4.5 && k.G.view !== 'fpv') k.camClose = this._shot(s);
    } else if (this.stream.visible) this.stream.visible = false;
    if (this.testCam) k.camClose = this.testCam;
    // bubbles off the tap
    if (this.burstAt) {
      const B = this.burstAt, j = B.s.j; B.t += dt; const pos = this.burst.geometry.attributes.position;
      this.bub.forEach((q, i) => { const f = (q.ph + B.t * q.sp) % 1, a = q.a + f * 3; pos.setXYZ(i, j.x + Math.cos(a) * j.r * 0.8 * q.r, j.y + 0.1 + f * j.h * 0.9, j.z + Math.sin(a) * j.r * 0.8 * q.r); });
      pos.needsUpdate = true; this.burst.material.opacity = 0.9 * (1 - Math.min(1, B.t / 2.2)); if (B.t > 2.3) { this.burst.visible = false; this.burstAt = null; }
    }
  },
  // Where the camera stands while a picture is painted: out in front of the cylinder and the easel, both in the shot.
  _shot(s) {
    const j = s.j, C = s.cv.mesh.position, nx = s.e.fx, nz = s.e.fz, R = s.R;
    const mx = (j.x + C.x) / 2, mz = (j.z + C.z) / 2, d = 3.3 + Math.hypot(C.x - j.x, C.z - j.z) * 0.35;
    let ax = mx + nx * d, az = mz + nz * d;
    if (R) { ax = Math.max(R.x0 + 0.4, Math.min(R.x1 - 0.4, ax)); az = Math.max(R.z0 + 0.4, Math.min(R.z1 - 0.4, az)); }
    return { at: { x: ax, y: j.y + 1.25, z: az }, look: { x: mx, y: j.y + 1.25, z: mz }, fov: 58 };
  },

  spots() {
    const out = (this.jars || []).map(j => ({ kind: 'secret', id: 'specimens', name: `${j.who === 'elder' ? 'The elder' : 'The young one'}: tap the glass`, x: j.x, y: j.y, z: j.z }));
    for (const c of this.cards) out.push({ kind: 'thing', id: 'card', name: `Postcard: ${c.work.t}`, x: c.at.x, y: c.at.y, z: c.at.z });
    return out;
  },
  // A new night: postcards not shown go back where they were; anyone mid-picture finishes it at once.
  reset() {
    for (const c of this.cards) if (c.state === 'carried') { c.state = 'spot'; c.mesh.visible = c.glint.visible = true; }
    this._chip();
    if (this.vis) for (const s of this.vis) { if (s.mode === 'paint') { s.reveal = 1; s.life = 1; } s.mode = 'drift'; s.t = 0; }
  },
  fresh() {
    this.st = { painted: [], shown: [], last: null }; this._save();
    for (const c of this.cards) { c.state = 'spot'; c.mesh.visible = c.glint.visible = true; }
    if (this.held) for (const c of [...this.held.children]) this.held.remove(c);
    if (this.vis) for (const s of this.vis) { s.cv.set(null, null); s.pic = null; s.reveal = 0; s.life = 0; s.mode = 'drift'; }
    this._chip();
  },
});
