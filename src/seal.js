// Sealed underground: while the camera is in the tunnel to Butler Field or the base under it, nothing of the world
// above is drawn. Those rooms are shut in rock on every side: no window, no stair,
// nothing of the street, the park, the galleries or the light show over the field can be seen from them. Yet everything
// that is not plainly fixed (the features, the trees, the traffic, the land) was drawn there all the same, and the floor's
// reflection drew what the culling (src/visible.js) had taken out of the view: 2,000 to 8,000 draws a frame in the tunnel.
//
// So, for the two drawings of each such frame (the floor's reflection, then the view), every part of the world whose box
// lies wholly above SURFACE is switched off, and switched straight back on after: nobody else ever sees it hidden, and
// nothing is changed that anything else keeps. The base's own parts (src/finale.js, src/baserun.js) and the scavengers'
// duct over the vault are never touched (the silo shaft and its doors rise to the field, and a grille in the vault's
// ceiling looks up the duct). When the silo doors are open the base is not sealed: the sky and the field are in view.
//
// Boxes: a mesh's from its own geometry where it stands, measured once; a group's the union of its children's, measured
// again each time the list is made. A group that reaches both above and below is looked into, a few levels down. What has no box is left alone.

import * as THREE from 'three';

const SURFACE = -6;                              // metres: wholly above this, a thing is up in the world (the lower level's floors are at -4.6)
const KEEP = new Set(['finale', 'base run', 'scavengers']);
const DEPTH = 6;
const SEALED = /^B-/;      // (the tunnel and the base. Not Sub-level 9's store: its lift lobby rises through the building)

const _b = new THREE.Box3(), _m = new THREE.Box3();

export class Seal {
  constructor(root) { this.root = root; this.box = new WeakMap(); this.mixed = new WeakSet(); this.list = []; this.hid = []; this.at = -1; this.on = false; this.n = 0; }

  /** Is the camera shut in down there? */
  sealed(G, cam) {
    if (cam.y > SURFACE || !(G.state === 'play' || G.state === 'study')) return false;
    const r = G.roomId, inBase = cam.x > 100 && cam.x < 470 && cam.z > 30 && cam.z < 210;
    if (!(r ? SEALED.test(r) : inBase)) return false;
    const h = G.finale && G.finale.hangar, d = h && h.doors; if (!d || d.k > 0.001) return false;      // (the silo open: the field and the sky are in view. Not built: as before)
    return true;
  }

  // The box of o in the world, or null (none worth trusting: skinned, or nothing in it yet).
  _boxOf(o) {
    if (o.isSkinnedMesh) return null;
    const kids = o.children.length, leaf = !kids && !!(o.geometry || o.isSprite), c = leaf ? this.box.get(o) : null;
    if (c) return c;      // (a thing on its own is measured once: a group, every time, for what has been built into it since)
    const b = new THREE.Box3(); let any = false;
    if (o.isSprite) { const e = o.matrixWorld.elements, r = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6])); b.set(_m.min.set(e[12] - r, e[13] - r, e[14] - r), _m.max.set(e[12] + r, e[13] + r, e[14] + r)); any = true; }
    else if (o.isInstancedMesh) { if (o.count) { o.computeBoundingBox(); if (o.boundingBox && !o.boundingBox.isEmpty()) { b.copy(o.boundingBox).applyMatrix4(o.matrixWorld); any = true; } } }
    else if (o.geometry) { const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); if (g.boundingBox && !g.boundingBox.isEmpty() && isFinite(g.boundingBox.min.y)) { b.copy(g.boundingBox).applyMatrix4(o.matrixWorld); any = true; } }
    if (any && !isFinite(b.min.y + b.max.y + b.min.x + b.max.x + b.min.z + b.max.z)) any = false;
    let unknown = false;
    for (const k of o.children) { const cb = this._boxOf(k); if (cb) { if (any) b.union(cb); else { b.copy(cb); any = true; } } else if (k.children.length || k.geometry) unknown = true; if (this.mixed.has(k)) unknown = true; }
    if (unknown && kids) { this.mixed.add(o); } else this.mixed.delete(o);      // (something in it has no box: it is never hidden whole, only looked into)
    const out = any && isFinite(b.min.x + b.min.y + b.min.z + b.max.x + b.max.y + b.max.z) ? b : null;      // (a box with a NaN in it says nothing: one such piece poisoned the features' whole box)
    if (leaf && out) this.box.set(o, out);
    return out;
  }

  // What to switch off: worked out when the camera first goes down, and again now and then (features are built late).
  _gather() {
    const list = this.list; list.length = 0;
    const walk = (o, depth) => {
      for (const k of o.children) {
        if (KEEP.has(k.name) || k.userData.unsealed) continue;      // (unsealed: drawn down there whatever its box says, e.g. instanced mice whose box is at the origin, src/freeing.js)
        const b = this._boxOf(k); if (!b) continue;
        if (k.isLOD) { if (b.min.y > SURFACE) list.push(k); continue; }      // (a tree's levels are switched by its LOD as it is drawn: the LOD itself is put away, never a level)
        if (b.min.y > SURFACE && !this.mixed.has(k)) list.push(k);
        else if (b.max.y > SURFACE && depth < DEPTH && k.children.length) walk(k, depth + 1);
      }
    };
    walk(this.root, 0);
  }

  /** Before the frame's drawings. */
  begin(G, cam, frame) {
    this.on = false; this.n = 0;
    try {
      if (!this.sealed(G, cam)) return;
      if (this.at < 0 || frame - this.at > 120) { this._gather(); this.at = frame; }
      const hid = this.hid; hid.length = 0;
      for (const o of this.list) if (o.visible) { o.visible = false; hid.push(o); }
      if (G.runOff) for (const o of G.runOff) if (o.visible) { o.visible = false; hid.push(o); }      // (the run's things in the other half: src/baserun.js _zones)
      this.on = true; this.n = hid.length;
    } catch (e) { this.end(); console.warn('seal: ' + e); }
  }
  /** After them: everything back as it was. */
  end() { for (const o of this.hid) o.visible = true; this.hid.length = 0; this.on = false; }
}
