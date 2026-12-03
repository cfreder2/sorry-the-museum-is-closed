// By touch: the left thumb on the glass (src/input.js: one stick wherever it comes down, 58 px from rest to full).
// On a phone the game starts with "drive for me" on: a thumb held down goes at an easy pace, sliding it steers, lifting it
// stops, and pulling it back backs up. touchTick is one moment of that, as play.mjs's tick is of the keys.
let cdp = null, thumb = false; const OX = 170, OY = 250, RAD = 58;
export async function useTouch(p) { cdp = await p.createCDPSession(); }
async function stick(x, y) {
  if (!thumb) { thumb = true; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: OX, y: OY, id: 1 }] }); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: OX + x * RAD, y: OY - y * RAD, id: 1 }] });
}
export async function lift() { if (thumb) { thumb = false; await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); } }
export async function touchTick(p, s, x, z, speed, st) {
  const dx = x - s.x, dz = z - s.z, dist = Math.hypot(dx, dz), now = Date.now();
  let d = Math.atan2(dx, dz) - s.yaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  const turn = Math.max(-1, Math.min(1, -d * 2));
  if (!st.back && dist < 1.3 && Math.abs(d) > 1.0 && now > (st.cool || 0)) { st.back = true; st.since = now; }
  else if (st.back && (Math.abs(d) < 0.35 || dist > 1.9 || now - st.since > 1100)) { st.back = false; st.cool = now + 1300; }
  if (st.back) { if (s.vf > -0.7) await stick(-turn, -0.9); else await lift(); return; }
  const want = Math.abs(d) > 0.9 ? Math.min(speed, 0.8) : Math.min(speed, 0.5 + dist * 1.6);
  if (s.vf > want + 0.3) await lift(); else await stick(turn, 0);
}
