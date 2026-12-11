// The pictures' frames on the Moon, and their fit in the bays (the owner, 2026-12-09: "the frames on the moon need to be the
// frames from earth, make them match"; and "some of the paintings are too big for the space, so watch out for that. I think
// just shrink that painting a tad?").
//
// Each picture the craft carries hangs on the Moon in the frame it hangs in at the museum: the same moulding, finish and
// width (src/frames.js frameFor, frameSize: data/frames.json, or by when and where it was made), swept round it with its
// cartouches and carving, and the same shader (frameMaterial: the picture lamp's light over the mouldings, the gilt's
// highlight). It is built at the picture's size at home, in the frame of the picture as the craft carried it, and grows
// with it as it is hung larger on the Moon, so it is the Earth frame, to scale.
//
// And every picture, frame and all, inside its bay: between the two pilasters, over the dado rail, and under the picture
// rail with room for its lamp over it. A picture that would not fit is made a little smaller, just enough; the rest are
// hung as big as they were. One taller than the line leaves room for is lifted to fit, rather than shrunk.
//
//   const F = earthFrame(a)                    // a: the cargo's picture ({ work, w, h }, metres at home) -> { spec, W, reach }
//   const k = fitBay(slot, a, F, k)            // the scale it may hang at in that slot (k at most); slot.y set to fit
//   wearEarthFrame(obj, a, F, scaleTo)        // obj: src/craft.js framedArt; its plain frame taken off, this one put on
//                                             // (aboard the craft too: src/voyage.js _cargoAboard, and again on the Moon)

import * as THREE from 'three';
import { FrameGeo, buildFrame, frameFor, frameSize, frameReach, frameMaterial, PROFILES } from './frames.js';
import { DOME, LINE } from './moon.js';
import { WALLS } from './moondome.js';

/** The frame a picture wears at home: { spec, W (its width), reach (how far it all stands out from the canvas) }, metres. */
export function earthFrame(a) {
  const spec = frameFor(a.work, false), P = PROFILES[spec.profile] || { reach: 1 };
  // (as the museum hung it, if it has tonight: museum.js setReach; else as it would)
  const hung = frameReach(a.work, null), size = frameSize(spec, a.w, a.h);
  const reach = hung != null && hung > 0 ? hung : size.reach;
  return { spec, W: reach / (P.reach || 1), reach };
}

// The bay's clear wall: between the pilasters (0.3 m wide, at its corners) and a margin; over the dado rail; under the
// picture rail, less the lamp over the frame (src/moondome.js hang: its bar 0.14 m over the frame and 4 cm more of it).
const SIDE = 0.15 + 0.08, BELOW = WALLS.dado + 0.035 + 0.06, ABOVE = WALLS.rail - 0.025 - 0.18 - 0.04;
/** The largest scale (k at most) the picture, its frame included, hangs at in slot s; s.y moved up if it must be. */
export function fitBay(s, a, F, k) {
  const fw = a.w + 2 * F.reach, fh = a.h + 2 * F.reach;
  const flat = 2 * DOME.IN * Math.tan(s.panel / DOME.IN / 2), clearW = flat - 2 * SIDE;      // (the facet the bay is: src/moondome.js facets)
  const one = s.row === 0 && Math.abs((s.y0 != null ? s.y0 : s.y) - LINE) < 1e-6;           // (one line of pictures: the usual twenty)
  const clearH = one ? ABOVE - BELOW : s.tall + 0.2;
  k = Math.min(k, clearW / fw, clearH / fh);
  if (one) { if (s.y0 == null) s.y0 = s.y; const half = fh * k / 2; s.y = Math.min(Math.max(s.y0, BELOW + half), ABOVE - half); }
  return k;
}

let MAT = null;
/** Take obj's plain frame off and put the Earth one on (built in obj's own frame: its canvas userData.w x userData.h). */
export function wearEarthFrame(obj, a, F, scaleTo = 1) {
  if (!obj || (obj.userData.earthFrame && obj.userData.earthK === scaleTo)) return;
  const w = obj.userData.w, h = obj.userData.h, kl = w / a.w, W = F.W * kl;
  // (the plain frame; or the Earth one it wore aboard, built again for the lamp over it on the Moon)
  const old = obj.userData.earthFrame || obj.children.find(o => o.isMesh && o.material && o.material !== obj.userData.mat);
  // (built facing +z, the canvas's face where framedArt has it: 3.5 cm out from obj's back; the lamp over it as it hangs)
  const G = new FrameGeo();
  buildFrame(G, { x: 0, y: 0, z: 0.035, nx: 0, nz: 1, w, h }, F.spec, W, h / 2 + F.reach * kl + 0.17 / Math.max(0.05, scaleTo));
  if (!MAT) { MAT = frameMaterial(); MAT.emissiveIntensity = 0.9; }      // (as a lit gallery's at home: museum.js, 0.05 + 0.85 at full wake)
  const m = G.mesh(MAT); m.matrixAutoUpdate = true; m.name = 'its frame, from home';
  obj.add(m);
  if (old) { old.removeFromParent(); old.geometry.dispose(); }      // (its material is the craft's, shared: kept)
  obj.userData.earthFrame = m; obj.userData.earthK = scaleTo;
}
