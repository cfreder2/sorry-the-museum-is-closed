// Where the look stands for a work that comes alive (the owner, 2026-12-09: "When looking at paintings, make sure the
// camera frames the animation so the whole painting is visible too"; and on the craft, "you view it too close so you can't
// see any animation"). The look camera of a living work used to stand low and near (src/paintlife.js stage.cam), so what
// came out filled the view and the top of a big work was cut off. Now it stands where all of it is in view at once: the
// whole work, its frame and a little over it, and the floor in front of it most of the way out to the edge of its stage
// (stage.out), the stage's width (stage.half) half way out, in the part of the screen the label card leaves (s.wide). It tries a camera at a
// toy's height, a child's and a grown-up's, and takes whichever can stand nearest (the show biggest); square to the wall,
// looking a little down. If the room will not let it stand that far back (a gallery's wall behind it, the craft's hull),
// it stands where it can and opens the lens until it all fits.
// Used by the museum's looks and the Moon museum's (main.js studyPose) and the craft's (src/voyage.js _cabLookCam).
//
//   const fov = frameLife(a, fl, aspect, wide, t, at, look, confine?)
//     a: the work ({ x, y, z, w, h, rot, nx, nz } and its frame's reach, a.reach or a.frame); fl: a.floorFrame ({ y, out,
//     half }); aspect, the screen's; wide, the share of it left for the work (1, or 0.72 with the label up); t, seconds into
//     the look (it drifts in a little); at, look: set; confine(at): moves at to where the camera can stand. Returns the fov.

const BASE = 50, MAXFOV = 78, HEIGHTS = [0.85, 1.15, 1.45];

export function frameLife(a, fl, aspect, wide, t, at, look, confine = null) {
  const reach = Math.max(0.04, a.reach || a.frame || 0.08), nx = a.nx != null ? a.nx : Math.sin(a.rot), nz = a.nz != null ? a.nz : Math.cos(a.rot);
  const tx = Math.cos(a.rot), tz = -Math.sin(a.rot);
  const top = a.y + a.h / 2 + reach + 0.2, out = Math.max(0.6, fl.out || 1.8) * 0.8, half = a.w / 2 + reach + 0.1, stage = Math.max(half, fl.half || 1.2);
  const F = BASE * Math.PI / 180, tv = Math.tan(F / 2), th = tv * aspect * wide * 0.95;
  // the nearest a camera at height H can stand (out from the wall), with everything in view
  let best = null;
  for (const H of HEIGHTS) {
    const eye = fl.y + H;
    for (let d = out + 0.45; d < 16; d += 0.05) {
      const aT = Math.atan2(top - eye, d), aB = -Math.atan2(H, d - out);
      if (aT - aB <= F * 0.86 && half / d <= th && stage / (d - out * 0.6) <= th * 1.1) { if (!best || d < best.d - 1e-6) best = { d, H }; break; }
    }
  }
  if (!best) best = { d: 16, H: HEIGHTS[HEIGHTS.length - 1] };
  const d = best.d * (1 - 0.03 * Math.min(1, t / 30));            // (and drifts in, very slowly)
  const side = (1 - wide) * d * tv * aspect;                       // (the work in the middle of what the label leaves)
  at.set(a.x + nx * d - tx * side, fl.y + best.H, a.z + nz * d - tz * side);
  if (confine) confine(at);
  // from where it stands: the pitch that has the top of the frame and the near floor the same way in from the edges, and
  // the lens wide enough for both (and for the width)
  const dd = Math.max(0.3, (at.x - a.x) * nx + (at.z - a.z) * nz), eye = at.y, near = Math.max(0.15, dd - out);
  const aT = Math.atan2(top - eye, dd), aB = -Math.atan2(eye - fl.y, near), pitch = (aT + aB) / 2;
  let fov = Math.max(BASE, (aT - aB) / 0.86 * 180 / Math.PI);
  const hNeed = Math.max(half / dd, stage / Math.max(0.3, dd - out * 0.6) / 1.1) / (aspect * wide * 0.95);
  fov = Math.max(fov, 2 * Math.atan(hNeed) * 180 / Math.PI);
  // (at the work, as it was to be framed: if the camera was moved along the wall to stand, it turns back to it)
  look.set(a.x - tx * side, eye + Math.tan(pitch) * dd, a.z - tz * side);
  return Math.min(MAXFOV, fov);
}
