// A wool rug drawn whole on a canvas (one flat sheet over the floor: never layers of boxes, which fight each other for the
// same height, the owner, 2026-12-09: "the carpet doesn't work"). Member Services' (src/members.js) and every room's that
// src/furnish.js Room.rug lays (src/prints.js paints those).
// A wool rug, long side along the canvas: a navy outer border with a gold guard stripe, a running vine in the border, a
// claret field under a faint lattice, a medallion of rings at its heart, corner pieces, and the weave over all of it.
export const RUGS = [
  { nv: '#1c2c4a', gd: '#b48c3e', cl: '#6a1e22', clD: '#561a1d', ivory: '#e6d6b0' },      // navy and claret, gold (Member Services)
  { nv: '#2a1a14', gd: '#a8843a', cl: '#1e3a2c', clD: '#173024', ivory: '#e2d4ae' },      // bottle green in brown
  { nv: '#5a1c1c', gd: '#c8a050', cl: '#1c2c4a', clD: '#16233c', ivory: '#e8dcbc' },      // navy in oxblood
  { nv: '#3a3024', gd: '#b8a070', cl: '#8a6a3a', clD: '#76582e', ivory: '#ece2c8' },      // camel and tobacco
];
export function rugSheet(c, w, h, r, P = RUGS[0]) {
  const { nv, gd, cl, clD, ivory } = P;
  c.fillStyle = nv; c.fillRect(0, 0, w, h);
  const B = h * 0.12, G = h * 0.018;
  c.fillStyle = gd; c.fillRect(G, G, w - 2 * G, h - 2 * G); c.fillStyle = nv; c.fillRect(2 * G, 2 * G, w - 4 * G, h - 4 * G);
  // the vine in the border: a wave with leaves
  c.strokeStyle = gd; c.lineWidth = Math.max(2, h * 0.008);
  const vine = (x0, y0, x1, y1) => {
    const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, A = B * 0.22, step = B * 1.1;
    c.beginPath(); for (let t = 0; t <= L; t += 4) { const o = Math.sin(t / step * Math.PI) * A; c.lineTo(x0 + ux * t + nx * o, y0 + uy * t + ny * o); } c.stroke();
    for (let t = step / 2, n = 0; t < L; t += step, n++) { const sg = n % 2 ? -1 : 1; c.fillStyle = n % 2 ? gd : ivory; c.beginPath(); c.ellipse(x0 + ux * t + nx * A * sg, y0 + uy * t + ny * A * sg, B * 0.13, B * 0.07, Math.atan2(uy, ux) + sg * 0.6, 0, 7); c.fill(); }
  };
  const m = B / 2 + G;
  vine(m, m, w - m, m); vine(m, h - m, w - m, h - m); vine(m, m, m, h - m); vine(w - m, m, w - m, h - m);
  c.fillStyle = gd; c.fillRect(B, B, w - 2 * B, h - 2 * B);
  c.fillStyle = cl; c.fillRect(B + G, B + G, w - 2 * B - 2 * G, h - 2 * B - 2 * G);
  // a lattice in the field, faint
  c.strokeStyle = clD; c.lineWidth = Math.max(1, h * 0.006);
  const s0 = h * 0.11; c.save(); c.beginPath(); c.rect(B + G, B + G, w - 2 * B - 2 * G, h - 2 * B - 2 * G); c.clip();
  for (let x = -h; x < w + h; x += s0) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + h, h); c.stroke(); c.beginPath(); c.moveTo(x, h); c.lineTo(x + h, 0); c.stroke(); }
  c.restore();
  // the medallion: a lozenge of rings, gold, navy, ivory, claret, a rosette at its heart
  const cx = w / 2, cy = h / 2, R = h * 0.3;
  const lozenge = (rx, ry, fill) => { c.fillStyle = fill; c.beginPath(); c.moveTo(cx - rx, cy); c.quadraticCurveTo(cx - rx * 0.35, cy - ry * 0.35, cx, cy - ry); c.quadraticCurveTo(cx + rx * 0.35, cy - ry * 0.35, cx + rx, cy); c.quadraticCurveTo(cx + rx * 0.35, cy + ry * 0.35, cx, cy + ry); c.quadraticCurveTo(cx - rx * 0.35, cy + ry * 0.35, cx - rx, cy); c.fill(); };
  for (const [k, f] of [[1, gd], [0.94, nv], [0.8, ivory], [0.75, cl], [0.5, gd], [0.45, nv]]) lozenge(R * 2.1 * k, R * 0.98 * k, f);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; c.fillStyle = i % 2 ? gd : ivory; c.beginPath(); c.ellipse(cx + Math.cos(a) * R * 0.22, cy + Math.sin(a) * R * 0.22, R * 0.14, R * 0.06, a, 0, 7); c.fill(); }
  c.fillStyle = cl; c.beginPath(); c.arc(cx, cy, R * 0.1, 0, 7); c.fill();
  // corner pieces in the field
  for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const x = sx ? w - B - G : B + G, y = sy ? h - B - G : B + G, dx = sx ? -1 : 1, dy = sy ? -1 : 1, q = h * 0.2;
    c.fillStyle = nv; c.beginPath(); c.moveTo(x, y); c.lineTo(x + dx * q * 1.4, y); c.quadraticCurveTo(x + dx * q * 0.6, y + dy * q * 0.6, x, y + dy * q); c.fill();
    c.strokeStyle = gd; c.lineWidth = Math.max(2, h * 0.006); c.beginPath(); c.moveTo(x + dx * q * 1.4, y); c.quadraticCurveTo(x + dx * q * 0.6, y + dy * q * 0.6, x, y + dy * q); c.stroke();
  }
  // the weave: fine rows and speckle; and a softer middle where feet have been
  const img = c.getImageData(0, 0, w, h), d = img.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, k = 1 + (r() - 0.5) * 0.16 + ((x + (y & 1)) % 3 === 0 ? -0.05 : 0.02); d[i] *= k; d[i + 1] *= k; d[i + 2] *= k; }
  c.putImageData(img, 0, 0);
  const wear = c.createRadialGradient(cx, cy, 0, cx, cy, w * 0.45); wear.addColorStop(0, 'rgba(255,240,220,0.06)'); wear.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = wear; c.fillRect(0, 0, w, h);
}

