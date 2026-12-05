// A vent's grille: a frame of angle round sloping louvre blades and a stile down the middle, its colours on its
// vertices, ready to merge. One for every grille in the building (the scavengers' duct, the staff vent, the front
// vent), so they all look like the same make of thing. Its foot at y 0, centred on x, its face to +z.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const GALV = 0x9aa3ab, GALV2 = 0x7b848d, DARK = 0x3a3f46;

function paint(g, hex) {
  const q = g.index ? g.toNonIndexed() : g; if (q.attributes.uv) q.deleteAttribute('uv');
  const c = new THREE.Color(hex), n = q.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  q.setAttribute('color', new THREE.BufferAttribute(a, 3)); return q;
}
const box = (x0, x1, y0, y1, z0, z1, hex) => { const g = new THREE.BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return paint(g, hex); };

/** w wide, h high, with `blades` louvres; `rim`: the width of the frame's angle. */
export function louvre(w, h, blades, hex = GALV, frame = DARK, rim = 0.045) {
  const parts = [box(-w / 2, w / 2, 0, rim, -0.02, 0.02, frame), box(-w / 2, w / 2, h - rim, h, -0.02, 0.02, frame), box(-w / 2, -w / 2 + rim, 0, h, -0.02, 0.02, frame), box(w / 2 - rim, w / 2, 0, h, -0.02, 0.02, frame)];
  for (let i = 0; i < blades; i++) { const y = rim + (h - 2 * rim) * (i + 0.5) / blades, g = new THREE.BoxGeometry(w - 2 * rim, 0.008, (h - 2 * rim) / blades * 1.25); g.rotateX(-0.72); g.translate(0, y, 0); parts.push(paint(g, hex)); }
  parts.push(box(-rim * 0.31, rim * 0.31, rim, h - rim, -0.03, -0.012, frame));
  return mergeGeometries(parts);
}
