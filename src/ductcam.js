// The chase camera in a duct the toy can drive through (the mice's, src/scavengers.js; the staff vent, src/staffvent.js).
//
// A duct is a tube of sheet steel 0.75 to 0.8 m high, with slides and corners in it. A camera that is eased towards the
// spot behind the toy in a straight line (src/main.js, at a rate of 6) is never on that spot: at speed it is half a
// metre or more behind it, and on its way it cuts every bend it is led round, through the floor at the head of a slide,
// up through the lid at its foot, through the wall at a corner; and going in, it is drawn through the shell from
// wherever it was outside. So the duct's file says where the camera should be (`T`, on the duct's own line, inside it),
// and where the camera may be (`safe(p)`: inside the tube, clear of its floor, lid and walls), and this eases it
// towards T only as far as it can go and stay safe: the camera is never anywhere it is not, and is then stood there as
// it is, with no easing after (k.camClose.hard, src/main.js).
//
//   st: { on, at: {x,y,z} } kept by the caller; set st.on = false to start again (a cut, or from `from` if the way from
//   there is clear). Returns st.at.

const cp = (o, p) => { o.x = p.x; o.y = p.y; o.z = p.z; return o; };
const P = { x: 0, y: 0, z: 0 };
const mix = (a, b, t) => { P.x = a.x + (b.x - a.x) * t; P.y = a.y + (b.y - a.y) * t; P.z = a.z + (b.z - a.z) * t; return P; };

// Is the way from a to b clear (every few centimetres along it)?
export function clearWay(a, b, safe) {
  const n = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) / 0.05));
  for (let i = 0; i <= n; i++) if (!safe(mix(a, b, i / n))) return false;
  return true;
}

export function ductFollow(st, T, safe, dt, from = null, rate = 7) {
  const C = st.at || (st.at = { x: T.x, y: T.y, z: T.z });
  if (!safe(T)) { st.on = true; return cp(C, T); }      // (where it is to be is out in a room, past a mouth: no tube to keep to)
  if (!st.on) { st.on = true; return cp(C, from && clearWay(from, T, safe) ? from : T); }      // (going in: from where the camera is if that is inside, or a cut)
  const a = 1 - Math.exp(-dt * rate), wx = C.x + (T.x - C.x) * a, wy = C.y + (T.y - C.y) * a, wz = C.z + (T.z - C.z) * a;
  C.x = wx; C.y = wy; C.z = wz;
  if (safe(C)) return C;
  // Not there: as near to it as it can be, on the way back from it to T (which is safe).
  let lo = 0, hi = 1; const tx = T.x, ty = T.y, tz = T.z;
  for (let i = 0; i < 10; i++) { const m = (lo + hi) / 2; P.x = tx + (wx - tx) * m; P.y = ty + (wy - ty) * m; P.z = tz + (wz - tz) * m; if (safe(P)) lo = m; else hi = m; }
  C.x = tx + (wx - tx) * lo; C.y = ty + (wy - ty) * lo; C.z = tz + (wz - tz) * lo;
  return C;
}
