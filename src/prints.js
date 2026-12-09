// The pictures on the walls of the back rooms: offices, the Director's, the lounges, a show wall waiting for its exhibition.
// They were a few patches of paint in a frame; the owner, 2026-12-09: "The low poly, no texture stuff looks bad... polish up
// the furniture". A museum hangs its own pictures in its offices too: each frame src/furnish.js leaves a mark in
// ('artPrint', picture(..., real)) gets a public-domain painting from the saved collection, one not hung in the galleries
// tonight, as near the shape of the frame as there is, the whole of it shown (never cropped) on the dark of the rebate.
// Each one is fetched only when the camera first comes within a room or two of it; nothing runs once they are all in.
// (Member Services hangs its own: src/members.js.)
import * as THREE from 'three';
import { feature } from './features.js';
import { imageUrl } from './collection.js';
import { keepTrue } from './finish.js';
import { rugSheet, RUGS } from './rugs.js';
import { LOWMEM, once } from './budget.js';

const NEAR = 22;      // metres: fetch a picture when the camera comes this close

feature({
  id: 'prints',
  init(k) {
    const marks = (k.plan.marks || []).filter(m => m.kind === 'artPrint');
    this.todo = [];
    const g = this.group = new THREE.Group(); g.name = 'prints'; k.group.add(g);
    // the rugs (src/furnish.js Room.rug): each painted whole, its pattern by its colour (src/rugs.js)
    const rugs = (k.plan.marks || []).filter(m => m.kind === 'rugSheet'), S = LOWMEM ? 0.5 : 1;
    rugs.forEach((m, i) => {
      const lx = m.x1 - m.x0, lz = m.z1 - m.z0, long = Math.max(lx, lz), short = Math.min(lx, lz), W = Math.round(768 * S), H = Math.max(64, Math.round(W * short / long));
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; let s = 131 + i * 17; const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
      rugSheet(cv.getContext('2d'), W, H, rnd, RUGS[[0, 1, 2, 3][Math.max(0, m.pal)] || 0]);
      const t = new THREE.CanvasTexture(once(cv)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      const q = new THREE.PlaneGeometry(long, short); q.rotateX(-Math.PI / 2); if (lz > lx) q.rotateY(Math.PI / 2); q.translate((m.x0 + m.x1) / 2, m.y, (m.z0 + m.z1) / 2);
      const o = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ map: t, roughness: 0.97, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.1, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
      o.matrixAutoUpdate = false; o.updateMatrix(); g.add(o);
    });
    if (!marks.length) return;
    fetch('data/collection.json').then(r => r.json()).then(data => {
      const hung = new Set(((k.museum && k.museum.arts) || []).map(a => a.work && a.work.id));
      const here = w => !/artic\.edu/.test(imageUrl(w, 843));
      const pool = (data.works || []).filter(w => w && !w.c && w.k === 'Painting' && w.img && w.iw > 0 && w.ih > 0 && !hung.has(w.id) && here(w)).sort((a, b) => a.id - b.id);
      if (!pool.length) return;
      const used = new Set();
      marks.forEach((m, i) => {
        const want = m.h / m.w; let best = null, bd = 1e9;
        for (let j = 0; j < Math.min(pool.length, 160); j++) { const w = pool[(i * 53 + j * 31 + 7) % pool.length]; if (used.has(w.id)) continue; const d = Math.abs(Math.log((w.ih / w.iw) / want)); if (d < bd) { bd = d; best = w; } if (bd < 0.04) break; }
        if (!best) return;
        used.add(best.id);
        const a = best.ih / best.iw, pw = a > want ? m.h / a : m.w, ph = a > want ? m.h : m.w * a;
        const q = new THREE.PlaneGeometry(pw, ph); q.rotateY(Math.atan2(m.fx, m.fz)); q.translate(m.x, m.y, m.z);
        const mat = keepTrue(new THREE.MeshBasicMaterial({ color: 0x2a2622 }));      // a work of art: no grade or glow over it (src/finish.js)
        const o = new THREE.Mesh(q, mat); o.matrixAutoUpdate = false; o.updateMatrix(); o.userData.work = best; g.add(o);
        this.todo.push({ m, work: best, mat });
      });
    }).catch(() => { /* no collection: the frames stay dark */ });
  },
  active() { return this.todo && this.todo.length > 0; },
  update(dt, k) {
    const cam = k.G.camera && k.G.camera.position; if (!cam) return;
    if ((this.tick = (this.tick || 0) + dt) < 0.5) return; this.tick = 0;
    this.todo = this.todo.filter(p => {
      if (Math.hypot(cam.x - p.m.x, cam.z - p.m.z) > NEAR || Math.abs(cam.y - p.m.y) > 8) return true;
      const onTex = t => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (p.mat.map) p.mat.map.dispose(); p.mat.map = t; p.mat.color.setRGB(0.82, 0.8, 0.76); p.mat.needsUpdate = true; };
      if (p.work.lq) new THREE.TextureLoader().load(p.work.lq, t => { if (!p.mat.map) onTex(t); });
      new THREE.TextureLoader().load(imageUrl(p.work, 843), onTex, undefined, () => {});
      return false;
    });
  },
});
