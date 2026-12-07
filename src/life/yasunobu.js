// Kano Yasunobu's animals, drawn: for src/life/158485-monkey-trainers.js and the donkey that gets out of it
// (src/escape/donkey.js).
//
// His monkey is a soft blot of dark wash, furred at its edge, with hardly a hard line on it but for the fingers and the
// small face, only a little lighter than the wash; his donkey a grey wash under two great sheaves of straw roped high,
// a ragged crown over the rope and a long loose skirt under it, its legs and head
// put in with a line that swells and thins, a dark upright mane, long ears set apart. Modelled in 3D they read as models
// (two rounds said so), so here they are what he made: drawings, each pose painted once into one texture by the 2D
// canvas, and shown as flat cards turned to the eye. The somersault is a tucked drawing turned through its arc; the
// donkey's walk is four drawings keyed to its gait; seen from straight in front or behind, the donkey has a drawing of
// that too, never an edge.
//
//   makeAtlas(col, { low })   a generator (a pose at a time, so a build can be spread over frames) -> { tex, F }:
//                             F[name] = { r: [u0, v0, du, dv], w, h (metres), pivot (metres up the card) }
//   new Cards(n, tex)         n cards in one draw call: put(i, ...) then flush(camera position, in its own space)
//   donkeyViews(state, ph, along)  the donkey's drawings for its state and the way it is seen (two, dissolving, near head on)
import * as THREE from 'three';

const TAU = Math.PI * 2;
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

// ------------------------------------------------------------------ the sheet of drawings --
// 2048 x 1088: row 0 the monkey (eight cells of 256); rows 1 and 2 the donkey (cells of 384 x 288; row 2 also its front
// and back and two clumps of grass); row 3 the rest of the monkey and his stick.
const AW = 2048, AH = 1088;
const MC = 256, DW = 384, DH = 288;
const MPX = 395;          // the monkey's drawings: pixels to a metre (as drawn; the show sizes them again, SCM)
const DPX = 370;          // the donkey's (the show's SCD, the escapee's SC)
const CELLS = {
  walkA: [0, 0, MC, MC], walkB: [256, 0, MC, MC], crouch: [512, 0, MC, MC], stand: [768, 0, MC, MC], look: [1024, 0, MC, MC], gather: [1280, 0, MC, MC], tuck: [1536, 0, MC, MC], land: [1792, 0, MC, MC],
  scratch: [0, 832, MC, MC], tap: [256, 832, MC, MC], stick: [512, 832, MC, MC], sitLook: [768, 832, MC, MC],
  dStand: [0, 256, DW, DH], dUp: [384, 256, DW, DH], dGraze: [768, 256, DW, DH], dWalk0: [1152, 256, DW, DH], dWalk1: [1536, 256, DW, DH],
  dWalk2: [0, 544, DW, DH], dWalk3: [384, 544, DW, DH], dFront: [768, 544, DW, DH], dBack: [1152, 544, DW, DH],
  grassA: [1536, 544, 256, DH], grassB: [1792, 544, 256, DH],
};
// (each drawing's foot is at the middle of its cell's bottom edge, 10 px up)
const FOOT = 10;
export const TINT = 0.72;        // (see Cards, below)

function rngOf(seed) { let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
// (a colour as the canvas takes it: its sRGB hex, as the game's colours are written)
const css = (c, a = 1) => { const h = c.getHex(); return `rgba(${(h >> 16) & 255},${(h >> 8) & 255},${h & 255},${a})`; };

// ---- marks
// A line that swells and thins, as his does: pts [[x, y], ...], w its width at its fullest; lifted to a point at both ends.
function brushLine(g, pts, w, R, { taper = [0.15, 0.1], wob = 0.35 } = {}) {
  const n = pts.length; if (n < 2) return;
  const L = [], Rr = [], len = []; let tot = 0;
  for (let i = 0; i < n; i++) { if (i) tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); len.push(tot); }
  const ph = R() * TAU, ph2 = R() * TAU;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
    const q = tot ? len[i] / tot : 0, end = Math.min(1, q / taper[0], (1 - q) / taper[1]);
    const ww = w * 0.5 * Math.max(0.08, Math.sqrt(Math.max(0, end))) * (1 + wob * Math.sin(q * 7 + ph) * Math.sin(q * 3.1 + ph2));
    L.push([pts[i][0] + nx * ww, pts[i][1] + ny * ww]); Rr.push([pts[i][0] - nx * ww, pts[i][1] - ny * ww]);
  }
  g.beginPath(); g.moveTo(L[0][0], L[0][1]); for (let i = 1; i < n; i++) g.lineTo(L[i][0], L[i][1]); for (let i = n - 1; i >= 0; i--) g.lineTo(Rr[i][0], Rr[i][1]); g.closePath(); g.fill();
}
// a smooth run of points through a few
function curve(ctrl, k = 6) {
  const out = [];
  for (let i = 0; i < ctrl.length - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)], p1 = ctrl[i], p2 = ctrl[i + 1], p3 = ctrl[Math.min(ctrl.length - 1, i + 2)];
    for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); }
  }
  out.push(ctrl[ctrl.length - 1]); return out;
}
// a dry stroke: a few fine lines side by side, broken here and there
function dry(g, x0, y0, x1, y1, w, R, n = 4) {
  const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
  for (let k = 0; k < n; k++) {
    const o = (k / Math.max(1, n - 1) - 0.5) * w, s = R() * 0.3, e = 1 - R() * 0.35;
    g.lineWidth = 0.7 + R() * 1.1; g.beginPath(); g.moveTo(x0 + dx * s + nx * o, y0 + dy * s + ny * o); g.lineTo(x0 + dx * e + nx * o * 0.6, y0 + dy * e + ny * o * 0.6); g.stroke();
  }
}

// ---- the monkey
// A pose, in its own pixels (x ahead, y up from the ground under it): hip, sh (shoulder), head [x, y, r, turn of the face
// (0 ahead, + up)], aN/aF (the near and far arm: elbow, hand), lN/lF (leg: knee, foot), tail (points), stick [x0, y0, x1,
// y1] or null, hipR/shR (the trunk's half thickness there).
const MP = {
  stand: { hip: [6, 82], sh: [20, 150], head: [36, 172, 21, 0.05], aN: [[34, 128], [64, 140]], aF: [[24, 120], [42, 118]], lN: [[26, 46], [14, 2]], lF: [[-2, 44], [-12, 2]], tail: [[-14, 78], [-26, 50], [-24, 22], [-18, 4]], stick: [64, 140, 132, 104] },
  tap: { hip: [6, 78], sh: [22, 144], head: [38, 164, 21, -0.15], aN: [[36, 118], [58, 108]], aF: [[24, 116], [40, 110]], lN: [[26, 44], [14, 2]], lF: [[-2, 42], [-12, 2]], tail: [[-14, 74], [-26, 48], [-24, 22], [-18, 4]], stick: [58, 108, 104, 4] },
  look: { hip: [4, 84], sh: [14, 152], head: [22, 178, 21, 1.05], aN: [[28, 124], [48, 116]], aF: [[18, 118], [34, 112]], lN: [[24, 46], [14, 2]], lF: [[-2, 44], [-12, 2]], tail: [[-16, 80], [-30, 52], [-28, 24], [-20, 4]], stick: [48, 116, 104, 60] },
  walkA: { hip: [-32, 70], sh: [38, 80], head: [64, 92, 19, 0.05], aN: [[48, 42], [58, 2]], aF: [[30, 42], [24, 2]], lN: [[-14, 42], [-34, 2]], lF: [[-40, 44], [-20, 2]], tail: [[-54, 72], [-72, 52], [-76, 26], [-70, 8]], stick: null, hipR: 23, shR: 21 },
  walkB: { hip: [-32, 72], sh: [38, 78], head: [64, 90, 19, 0.02], aN: [[32, 42], [24, 2]], aF: [[48, 42], [60, 2]], lN: [[-38, 44], [-18, 2]], lF: [[-14, 42], [-36, 2]], tail: [[-54, 74], [-74, 56], [-80, 30], [-74, 10]], stick: null, hipR: 23, shR: 21 },
  crouch: { hip: [-12, 36], sh: [6, 98], head: [22, 122, 20, 0.1], aN: [[24, 62], [40, 4]], aF: [[14, 60], [26, 30]], lN: [[24, 54], [24, 2]], lF: [[16, 50], [8, 2]], tail: [[-34, 22], [-56, 10], [-72, 6]], stick: null, hipR: 27, shR: 21 },
  sitLook: { hip: [-12, 36], sh: [2, 100], head: [8, 126, 20, 0.7], aN: [[22, 64], [34, 40]], aF: [[12, 62], [24, 36]], lN: [[24, 56], [26, 2]], lF: [[16, 52], [8, 2]], tail: [[-34, 22], [-56, 10], [-72, 6]], stick: [34, 40, 92, 6], hipR: 27, shR: 21 },
  scratch: { hip: [-12, 36], sh: [0, 98], head: [-4, 120, 20, -0.6], aN: [[18, 62], [34, 6]], aF: [[10, 60], [22, 30]], lN: [[26, 66], [-8, 74]], lF: [[16, 50], [8, 2]], tail: [[-34, 22], [-56, 10], [-72, 6]], stick: [34, 6, 96, 2], hipR: 27, shR: 21 },
  gather: { hip: [0, 52], sh: [24, 112], head: [42, 128, 21, 0.25], aN: [[4, 100], [-22, 84]], aF: [[0, 96], [-18, 80]], lN: [[34, 34], [16, 2]], lF: [[22, 32], [-2, 2]], tail: [[-20, 50], [-44, 40], [-60, 24]], stick: [-22, 84, -74, 46], hipR: 26, shR: 22 },
  tuck: { hip: [-4, 70], sh: [14, 116], head: [36, 122, 20, -0.35], aN: [[30, 98], [40, 82]], aF: [[24, 96], [34, 80]], lN: [[34, 100], [16, 72]], lF: [[28, 94], [8, 70]], tail: [[-22, 64], [-34, 84], [-24, 100]], stick: [40, 82, 16, 58], hipR: 25, shR: 21 },
  land: { hip: [-4, 58], sh: [20, 118], head: [38, 138, 21, 0.2], aN: [[40, 104], [62, 112]], aF: [[30, 100], [48, 98]], lN: [[30, 38], [16, 2]], lF: [[6, 34], [-10, 2]], tail: [[-24, 56], [-46, 50], [-62, 32]], stick: [62, 112, 128, 80], hipR: 26, shR: 22 },
};
const segDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy || 1, t = clamp(((px - ax) * dx + (py - ay) * dy) / l, 0, 1); return Math.hypot(px - ax - dx * t, py - ay - dy * t); };
function drawMonkey(g, P, R, c) {
  const hipR = P.hipR || 24, shR = P.shR || 20, [hx, hy, hr, ht] = P.head;
  // the forms, as capsules: [ax, ay, bx, by, ra, rb]; near ones and far ones
  const far = [[P.sh[0] - 4, P.sh[1] - 4, ...P.aF[0], 8, 6], [...P.aF[0], ...P.aF[1], 6, 5], [P.hip[0] - 4, P.hip[1] - 4, ...P.lF[0], 12, 8], [...P.lF[0], ...P.lF[1], 7, 5]];
  const body = [[...P.hip, ...P.sh, hipR, shR], [P.sh[0], P.sh[1], hx, hy - hr * 0.3, shR * 0.62, hr * 0.7], [hx, hy, hx, hy, hr, hr], [...P.sh, ...P.aN[0], 9, 7], [...P.aN[0], ...P.aN[1], 7, 5], [...P.hip, ...P.lN[0], 14, 9], [...P.lN[0], ...P.lN[1], 8, 5]];
  const tail = curve(P.tail, 5);
  const inside = (x, y, list, pad = 0) => list.some(q => { const d = segDist(x, y, q[0], q[1], q[2], q[3]), t = clamp(((x - q[0]) * (q[2] - q[0]) + (y - q[1]) * (q[3] - q[1])) / (((q[2] - q[0]) ** 2 + (q[3] - q[1]) ** 2) || 1), 0, 1); return d < q[4] + (q[5] - q[4]) * t - pad; });
  const capsule = (q) => { const [ax, ay, bx, by, ra, rb] = q, dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy); g.beginPath(); if (d < 0.5) { g.arc(ax, ay, ra, 0, TAU); g.fill(); return; } const nx = -dy / d, ny = dx / d, a = Math.atan2(dy, dx); g.moveTo(ax + nx * ra, ay + ny * ra); g.lineTo(bx + nx * rb, by + ny * rb); g.arc(bx, by, rb, a + Math.PI / 2, a - Math.PI / 2, true); g.lineTo(ax - nx * ra, ay - ny * ra); g.arc(ax, ay, ra, a - Math.PI / 2, a + Math.PI / 2, true); g.closePath(); g.fill(); };
  const washLayer = (list, col, alpha, blur, pools) => {
    // (a layer the size of the drawing's cell, in the same terms as the sheet)
    const [cx0, cy0, cw, ch] = c.cell, lay = document.createElement('canvas'); lay.width = Math.ceil(cw); lay.height = Math.ceil(ch); const lg = lay.getContext('2d', { willReadFrequently: true });
    lg.setTransform(new DOMMatrix().translate(-cx0, -cy0).multiply(g.getTransform()));
    lg.fillStyle = col; const keep = g; g = lg; for (const q of list) capsule(q); g = keep;
    lg.strokeStyle = col; lg.lineCap = 'round'; if (list === body) { lg.lineWidth = 6.5; lg.beginPath(); lg.moveTo(tail[0][0], tail[0][1]); for (const p of tail) lg.lineTo(p[0], p[1]); lg.stroke(); }
    // the wash pools: darker in soft patches toward the back and under, lighter where the brush was lifted
    lg.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < pools; i++) { const q = list[Math.floor(R() * list.length)], t = R(), x = q[0] + (q[2] - q[0]) * t + (R() - 0.5) * 16, y = q[1] + (q[3] - q[1]) * t + (R() - 0.5) * 16, r = 6 + R() * 16; const gr = lg.createRadialGradient(x, y, 0, x, y, r); const front = q === list[0] && (x - (q[0] + q[2]) / 2) > 0, dk = front ? R() < 0.25 : R() < 0.85;   /* (pale only down the front of the trunk: never on the head) */ gr.addColorStop(0, dk ? 'rgba(20,16,12,0.26)' : 'rgba(214,204,184,0.3)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); lg.fillStyle = gr; lg.beginPath(); lg.arc(x, y, r, 0, TAU); lg.fill(); }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = alpha; g.filter = `blur(${blur}px)`; g.drawImage(lay, cx0, cy0); g.restore();
  };
  // far limbs, a paler wash behind
  washLayer(far, css(c.far, 1), 0.8, 1.6, 6);
  // the body: his soft dark wash
  washLayer(body, css(c.wash, 1), 0.9, 2.0, 34);
  // the fur at the edge: short strokes out from the form, flowing back and down, darker; and dry strokes over the back
  g.strokeStyle = css(c.fur, 0.32); g.lineCap = 'round';
  const all = [...body];
  for (const q of body) {
    const [ax, ay, bx, by, ra, rb] = q, len = Math.hypot(bx - ax, by - ay), n = Math.round(6 + (len + (ra + rb) * 3) * 0.3);
    for (let i = 0; i < n; i++) {
      const t = R(), a = R() * TAU, r = ra + (rb - ra) * t, cx = ax + (bx - ax) * t, cy = ay + (by - ay) * t, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
      if (inside(x, y, all.filter(o => o !== q), 1.5) || (Math.cos(a) > 0.3 && R() < 0.8)) continue;
      const fx = Math.cos(a) * 0.7 - 0.45, fy = Math.sin(a) * 0.7 - 0.4, fl = Math.hypot(fx, fy) || 1, l = 2 + R() * 3.5;
      g.lineWidth = 0.7 + R() * 0.8; g.beginPath(); g.moveTo(x - Math.cos(a) * 2, y - Math.sin(a) * 2); g.quadraticCurveTo(x + fx / fl * l * 0.5 + Math.cos(a), y + fy / fl * l * 0.5 + Math.sin(a), x + fx / fl * l, y + fy / fl * l); g.stroke();
    }
  }
  g.strokeStyle = css(c.fur, 0.25);
  for (let i = 0; i < 40; i++) { const q = body[Math.floor(R() * 2)], t = R(), x = q[0] + (q[2] - q[0]) * t + (R() - 0.5) * 22, y = q[1] + (q[3] - q[1]) * t + (R() - 0.5) * 22; if (!inside(x, y, body, 3)) continue; dry(g, x, y, x - 4 - R() * 6, y - 5 - R() * 7, 2.5, R, 2); }
  // the chest and belly: a few pale hairs, as he puts them
  g.strokeStyle = css(c.face, 0.3);
  { const dx = P.sh[0] - P.hip[0], dy = P.sh[1] - P.hip[1], d = Math.hypot(dx, dy) || 1, nx = dy / d, ny = -dx / d; for (let i = 0; i < 30; i++) { const t = 0.1 + R() * 0.8, x = P.hip[0] + dx * t + nx * (hipR * (0.35 + R() * 0.5)), y = P.hip[1] + dy * t + ny * (hipR * (0.35 + R() * 0.5)); g.lineWidth = 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + nx * 3 - dx / d * 5, y + ny * 3 - dy / d * 5); g.stroke(); } }
  // the crown, darker; a few dark accents along the back, lost and found
  { const cx = hx - Math.cos(ht) * hr * 0.42, cy = hy - Math.sin(ht) * hr * 0.42 + hr * 0.12, cr = hr * 0.72, gr = g.createRadialGradient(cx, cy, cr * 0.4, cx, cy, cr); gr.addColorStop(0, css(c.crown, 0.55)); gr.addColorStop(1, css(c.crown, 0)); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, cr, 0, TAU); g.fill(); }
  // the face, in profile and turned the way it looks: a small mid-toned face under an overhanging dark brow, the muzzle
  // out, the eye a dark dash under the brow, a nostril, the line of the mouth; the ear a curl of line behind
  const fa = ht, fx = Math.cos(fa), fy = Math.sin(fa), ux = -fy, uy = fx;
  const P2 = (a, b) => [hx + fx * a * hr + ux * b * hr, hy + fy * a * hr + uy * b * hr];
  const prof = [P2(0.05, 0.38), P2(0.58, 0.3), P2(0.62, 0.12), P2(0.95, -0.08), P2(0.92, -0.3), P2(0.62, -0.42), P2(0.38, -0.5), P2(0.12, -0.32)];
  g.save(); g.filter = 'blur(1.8px)'; g.fillStyle = css(c.face, 0.75); g.beginPath(); { const cv = curve([...prof, prof[0]], 4); g.moveTo(cv[0][0], cv[0][1]); for (const p of cv) g.lineTo(p[0], p[1]); } g.fill(); g.restore();
  g.strokeStyle = css(c.ink, 0.85); g.lineWidth = 1.3; g.beginPath(); g.arc(hx - fx * hr * 0.3 + ux * hr * 0.08, hy - fy * hr * 0.3 + uy * hr * 0.08, hr * 0.2, fa + 0.8, fa + 3.4); g.stroke();
  g.fillStyle = css(c.ink, 0.92);
  brushLine(g, [P2(-0.05, 0.42), P2(0.3, 0.42), P2(0.62, 0.3)], 3.4, R, { wob: 0.2, taper: [0.1, 0.35] });                 // the brow, overhanging
  { const [x, y] = P2(0.4, 0.17); g.beginPath(); g.ellipse(x, y, 2.4, 1.1, fa - 0.2, 0, TAU); g.fill(); }                         // the eye
  { const [x, y] = P2(0.9, -0.06); g.beginPath(); g.arc(x, y, 1.1, 0, TAU); g.fill(); }                                            // the nostril
  brushLine(g, [P2(0.88, -0.28), P2(0.7, -0.33), P2(0.5, -0.33)], 1.5, R, { wob: 0.2 });                                           // the mouth
  g.strokeStyle = css(c.ink, 0.45); g.lineWidth = 1; g.beginPath(); for (const p of [P2(0.62, 0.12), P2(0.95, -0.08), P2(0.92, -0.3)]) g.lineTo(p[0], p[1]); g.stroke();      // the muzzle's edge, faint
  // hands and feet: small and dark, the fingers in a few fine lines
  const digits = (x, y, ang, n, l) => { g.strokeStyle = css(c.ink, 0.85); for (let i = 0; i < n; i++) { const a = ang + (i - (n - 1) / 2) * 0.28; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.6 + 1, x + Math.cos(a) * l, y + Math.sin(a) * l - 1); g.stroke(); } };
  g.fillStyle = css(c.fur, 0.85);
  for (const [k, f] of [[P.aN[0], P.aN[1]], [P.aF[0], P.aF[1]]]) { const a = Math.atan2(f[1] - k[1], f[0] - k[0]); g.beginPath(); g.ellipse(f[0], f[1], 5, 3.5, a, 0, TAU); g.fill(); digits(f[0] + Math.cos(a) * 3, f[1] + Math.sin(a) * 3, a, 4, 7); }
  for (const [k, f] of [[P.lN[0], P.lN[1]], [P.lF[0], P.lF[1]]]) { const a = f[1] < 8 ? 0 : Math.atan2(f[1] - k[1], f[0] - k[0]); g.beginPath(); g.ellipse(f[0] + 3, f[1] + 2, 7, 3.5, a, 0, TAU); g.fill(); digits(f[0] + 8, f[1] + 2, a, 4, 7); }
  // the stick: a peeled switch, the tip curled over
  if (P.stick) {
    const [x0, y0, x1, y1] = P.stick, dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy), nx = -dy / d, ny = dx / d, pts = [];
    for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push([x0 - dx * 0.12 + dx * 1.12 * t + nx * 2 * Math.sin(t * 3), y0 - dy * 0.12 + dy * 1.12 * t + ny * 2 * Math.sin(t * 3)]); }
    const ta = Math.atan2(dy, dx); for (let i = 1; i <= 6; i++) { const a = ta + i / 6 * 2.6, r = 7; pts.push([x1 + Math.cos(ta) * 0 + (Math.cos(a - Math.PI / 2) - Math.cos(ta - Math.PI / 2)) * r, y1 + (Math.sin(a - Math.PI / 2) - Math.sin(ta - Math.PI / 2)) * r]); }
    g.fillStyle = css(c.ink, 0.95); brushLine(g, pts, 3.2, R, { taper: [0.05, 0.25], wob: 0.15 });
  }
}

// ---- the donkey
// Side view (facing +x), in its own pixels: legs [[upper angle, knee] near fore, far fore, near hind, far hind] (radians from
// straight down, + forward), neck (how far it rises: 0 level ... 1 up), head (tilt down, radians), ears (0 back ... 1 forward).
const DP = {
  dStand: { legs: [[0.04, 0], [-0.04, 0], [-0.05, -0.12], [0.06, -0.1]], neck: 0.55, head: 0.95, ears: 0.4, tail: 0 },
  dUp: { legs: [[0.02, 0], [-0.05, 0], [-0.06, -0.12], [0.05, -0.1]], neck: 0.85, head: 0.7, ears: 1, tail: 0.25 },
  dGraze: { legs: [[0.08, 0], [-0.02, 0], [-0.08, -0.14], [0.04, -0.1]], neck: -0.55, head: 1.45, ears: 0.15, tail: 0.1 },
  dWalk0: { legs: [[0.32, 0.0], [-0.22, 0.25], [-0.28, -0.05], [0.24, -0.45]], neck: 0.5, head: 1.0, ears: 0.5, tail: 0.1 },
  dWalk1: { legs: [[0.08, 0.0], [0.12, 0.6], [-0.04, -0.1], [-0.12, -0.15]], neck: 0.47, head: 1.02, ears: 0.45, tail: -0.05 },
  dWalk2: { legs: [[-0.22, 0.25], [0.32, 0.0], [0.24, -0.45], [-0.28, -0.05]], neck: 0.5, head: 1.0, ears: 0.5, tail: -0.1 },
  dWalk3: { legs: [[0.12, 0.6], [0.08, 0.0], [-0.12, -0.15], [-0.04, -0.1]], neck: 0.47, head: 1.02, ears: 0.45, tail: 0.05 },
};
// One of his sheaves: a big soft mass of grey wash, roped high (about two thirds of the way up), a short ragged round crown
// bristling over the rope, and under it a long hanging skirt of loose grey strokes; no outline, no pale lines. yb its foot,
// yt its top, wb the skirt's width at the foot, wt the crown's.
function sheaf(g, cx, yb, yt, wb, wt, R, c, dim = 1) {
  const H = yt - yb, yr = yb + H * (0.64 + R() * 0.06), wr = wb * (0.42 + R() * 0.1), lean = (R() - 0.5) * 10;
  const kL = 0.85 + R() * 0.3, kR = 0.85 + R() * 0.3;
  // the skirt's two sides, from the foot (flared a little, uneven) up to the rope; the crown, round, over it
  const skirt = side => { const k = side < 0 ? kL : kR, pts = []; for (let i = 0; i <= 8; i++) { const q = i / 8, w = wb * k * (1 - q) + wr * q; pts.push([cx + lean * q * 0.6 + side * (w + (R() - 0.5) * 4), yb + (yr - yb) * q]); } return pts; };
  const L = skirt(-1), Rr = skirt(1);
  // the wash: the body of the sheaf, darker at the foot of the crown and down the middle, uneven
  g.save(); g.fillStyle = css(c.strawFill, 0.86 * dim); g.beginPath();
  g.moveTo(L[0][0], L[0][1] + (R() - 0.5) * 6); for (const p of L) g.lineTo(p[0], p[1]);
  for (let i = 0; i <= 14; i++) { const a = Math.PI - i / 14 * Math.PI, r = wt * (0.86 + R() * 0.22); g.lineTo(cx + lean * 0.7 + Math.cos(a) * r, yr + 2 + Math.sin(a) * (yt - yr) * (0.86 + R() * 0.2)); }
  for (let i = Rr.length - 1; i >= 0; i--) g.lineTo(Rr[i][0], Rr[i][1]); g.closePath(); g.fill();
  g.fillStyle = css(c.strawDeep, 0.4 * dim); for (let i = 0; i < 6; i++) { const x = cx + lean * 0.4 + (R() - 0.5) * wb * 0.9, y = yb + R() * (yr - yb) * 0.9; g.beginPath(); g.ellipse(x, y, wb * (0.2 + R() * 0.25), (yr - yb) * (0.15 + R() * 0.2), 0, 0, TAU); g.fill(); }
  g.restore();
  // the skirt: loose grey strokes hanging from the rope, past the foot here and there, a few darker
  for (let i = 0; i < 46; i++) {
    const f = R() * 2 - 1, side = f < 0 ? L : Rr, af = Math.abs(f), q0 = R() * 0.1, end = R() * 16 - 4;
    const at = q => { const i8 = Math.min(7, Math.floor(q * 8)), t = q * 8 - i8, p = side[i8], p2 = side[i8 + 1], ex = p[0] + (p2[0] - p[0]) * t; return [cx + lean * q * 0.6 + (ex - cx - lean * q * 0.6) * af, p[1] + (p2[1] - p[1]) * t]; };
    const a0 = at(1 - q0), a1 = at(0.55), a2 = at(0.1); a2[1] = yb - end; a2[0] += (R() - 0.5) * 6;
    const k = R(); g.strokeStyle = k < 0.3 ? css(c.ink, 0.55 * dim) : css(c.strawDark, (0.5 + R() * 0.35) * dim);
    g.lineWidth = 0.9 + R() * 1.8; const pts = curve([a0, a1, a2], 4); g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (const p of pts) g.lineTo(p[0], p[1]); g.stroke();
  }
  // the crown: short strokes bristling up and out from the rope in a ragged round fan, the heads dark at their tips
  for (let i = 0; i < 40; i++) {
    const a = Math.PI * (0.05 + R() * 0.9), r = (0.55 + R() * 0.6) * (yt - yr), x0 = cx + lean * 0.7 + Math.cos(a) * wr * 0.8, y0 = yr + 3;
    const x1 = cx + lean * 0.7 + Math.cos(a) * (wt * (0.7 + R() * 0.5)), y1 = yr + Math.sin(a) * r + 4;
    const k = R(); g.strokeStyle = k < 0.45 ? css(c.ink, 0.65 * dim) : css(c.strawDark, 0.8 * dim);
    g.lineWidth = 0.9 + R() * 1.6; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + x1) / 2 + (R() - 0.5) * 6, (y0 + y1) / 2 + 4, x1, y1); g.stroke();
    if (R() < 0.55) { g.fillStyle = css(c.ink, 0.55 * dim); const bow = Math.cos(a) < 0 ? -1 : 1; for (let j = 0; j < 3; j++) { g.beginPath(); g.ellipse(x1 + bow * j * 2.2, y1 - j * 2.4, 1.5, 2.3, 0.4 * bow, 0, TAU); g.fill(); } }
  }
  // the rope: dark, twisted, a few turns, high on the sheaf, not quite level
  g.fillStyle = css(c.ink, 0.9 * dim);
  const tilt = (R() - 0.5) * 5;
  for (let k = 0; k < 3; k++) { const y = yr + (k - 1) * 3.4 + (R() - 0.5) * 2; brushLine(g, [[cx + lean * 0.6 - wr * 1.3, y - 2 - tilt], [cx + lean * 0.6, y + 2], [cx + lean * 0.6 + wr * 1.3, y - 1 + tilt]], 3.4, R, { wob: 0.35 }); }
}
function leg(g, x, y, up, kn, lenU, lenL, wU, wL, R, c, dark) {
  const kx = x + Math.sin(up) * lenU, ky = y - Math.cos(up) * lenU, a2 = up + kn, fx = kx + Math.sin(a2) * lenL, fy = ky - Math.cos(a2) * lenL;
  g.fillStyle = css(dark ? c.legFar : c.leg, 1);
  const quad = (ax, ay, bx, by, wa, wb) => { const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d; g.beginPath(); g.moveTo(ax + nx * wa, ay + ny * wa); g.lineTo(bx + nx * wb, by + ny * wb); g.lineTo(bx - nx * wb, by - ny * wb); g.lineTo(ax - nx * wa, ay - ny * wa); g.closePath(); g.fill(); };
  quad(x, y + 8, kx, ky, wU, wL * 1.15); quad(kx, ky, fx, fy, wL * 1.1, wL * 0.85);
  // its line, swelling and thinning, down the front and the back of the leg; the small dark hoof
  g.fillStyle = css(c.ink, dark ? 0.6 : 0.9);
  // (two strokes a side, the brush lifted at the knee; and a few dry strokes down the leg)
  const side = s => { const a = Math.atan2(ky - y, kx - x) + s * Math.PI / 2, b = Math.atan2(fy - ky, fx - kx) + s * Math.PI / 2;
    brushLine(g, [[x + Math.cos(a) * wU, y + Math.sin(a) * wU], [(x + kx) / 2 + Math.cos(a) * (wU + wL) * 0.5, (y + ky) / 2 + Math.sin(a) * (wU + wL) * 0.5], [kx + Math.cos(a) * wL * 1.15 - (kx - x) * 0.06, ky + Math.sin(a) * wL * 1.15 - (ky - y) * 0.06]], 2.6, R, { taper: [0.3, 0.25] });
    brushLine(g, [[kx + Math.cos(b) * wL * 1.1 + (fx - kx) * 0.08, ky + Math.sin(b) * wL * 1.1 + (fy - ky) * 0.08], [(kx + fx) / 2 + Math.cos(b) * wL, (ky + fy) / 2 + Math.sin(b) * wL], [fx + Math.cos(b) * wL * 0.85, fy + Math.sin(b) * wL * 0.85]], 2.2, R, { taper: [0.2, 0.05] }); };
  side(1); side(-1);
  g.strokeStyle = css(c.coatDark, dark ? 0.35 : 0.5); for (let i = 0; i < 3; i++) { const t = 0.15 + R() * 0.6; dry(g, x + (kx - x) * t + (R() - 0.5) * wU, y + (ky - y) * t, x + (kx - x) * (t + 0.25), y + (ky - y) * (t + 0.25), 2, R, 2); }
  g.beginPath(); g.moveTo(fx - wL * 1.1, fy); g.lineTo(fx + wL * 1.4, fy); g.lineTo(fx + wL * 1.0, fy + 7); g.lineTo(fx - wL * 0.9, fy + 6); g.closePath(); g.fill();
}
function drawDonkeySide(g, P, R, c) {
  const body = [0, 150], brx = 88, bry = 44, foreX = 58, hindX = -58, legY = 126;
  const L = 0;
  // far legs, far sheaves (their tops over the back), the tail
  leg(g, foreX - 8, legY, P.legs[1][0], P.legs[1][1], 62, 58, 9, 6, R, c, true);
  leg(g, hindX - 6, legY + 4, P.legs[3][0], P.legs[3][1], 62, 58, 12, 6, R, c, true);
  sheaf(g, -40, 84, 212, 30, 34, R, c, 0.7); sheaf(g, 32, 86, 208, 28, 32, R, c, 0.7);
  { const sw = P.tail || 0; g.fillStyle = css(c.ink, 0.85); brushLine(g, curve([[-86, 168], [-98 - sw * 8, 130], [-100 - sw * 14, 92]], 5), 4, R, { taper: [0.05, 0.3] });
    g.strokeStyle = css(c.ink, 0.8); for (let i = 0; i < 9; i++) { g.lineWidth = 1.2; g.beginPath(); g.moveTo(-100 - sw * 14, 96); g.lineTo(-100 - sw * 14 + (R() - 0.5) * 12, 70 + R() * 10); g.stroke(); } }
  // the body: his grey wash, a little darker along the back, and the line of the back and the belly
  g.save(); g.filter = 'blur(1.4px)'; g.fillStyle = css(c.coat, 0.95); g.beginPath(); g.ellipse(body[0], body[1], brx, bry, 0, 0, TAU); g.fill();
  g.fillStyle = css(c.coatDark, 0.35); g.beginPath(); g.ellipse(-10, body[1] + 16, brx * 0.85, bry * 0.45, 0, 0, TAU); g.fill(); g.restore();
  g.strokeStyle = css(c.coatDark, 0.4); for (let i = 0; i < 30; i++) { const x = (R() * 2 - 1) * brx * 0.85, y = body[1] + (R() * 2 - 1) * bry * 0.7; dry(g, x, y, x - 10 - R() * 8, y - 3 - R() * 4, 2, R, 2); }
  g.fillStyle = css(c.ink, 0.9);
  brushLine(g, curve([[-84, 166], [-40, 192], [20, 190], [70, 182]], 6), 3.6, R);
  brushLine(g, curve([[-80, 128], [-30, 106], [30, 106], [76, 124]], 6), 3.2, R);
  brushLine(g, curve([[-88, 170], [-94, 148], [-84, 128]], 4), 2.6, R);
  // the neck, up and forward from the chest; the dark upright mane along its top
  const nr = P.neck, nx0 = 66, ny0 = 166, ang = 0.2 + nr * 0.45, nl = 62, nx1 = nx0 + Math.cos(ang) * nl, ny1 = ny0 + Math.sin(ang) * nl;
  const nnx = -Math.sin(ang), nny = Math.cos(ang);
  g.save(); g.fillStyle = css(c.coat, 0.95); g.beginPath(); g.moveTo(nx0 + nnx * 30 - 8, ny0 + nny * 30); g.lineTo(nx1 + nnx * 15, ny1 + nny * 15); g.lineTo(nx1 - nnx * 15, ny1 - nny * 15); g.lineTo(nx0 - nnx * 32 + 6, ny0 - nny * 32); g.closePath(); g.fill(); g.restore();
  g.fillStyle = css(c.ink, 0.9);
  brushLine(g, curve([[nx0 - nnx * 32 + 8, ny0 - nny * 32], [(nx0 + nx1) / 2 - nnx * 22, (ny0 + ny1) / 2 - nny * 22], [nx1 - nnx * 15, ny1 - nny * 15]], 4), 3.0, R);
  g.strokeStyle = css(c.ink, 0.92); g.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const t = 0.05 + i / 16 * 0.95, x = nx0 + (nx1 - nx0) * t + nnx * (30 - 15 * t), y = ny0 + (ny1 - ny0) * t + nny * (30 - 15 * t), l = 9 + R() * 6; g.lineWidth = 2 + R() * 1.5; g.beginPath(); g.moveTo(x - nnx * 2, y - nny * 2); g.lineTo(x + nnx * l + Math.cos(ang) * 2, y + nny * l + Math.sin(ang) * 2); g.stroke(); }
  // the head: heavy and long, down from the poll to a toned muzzle; the eye; the nostril and the mouth; the ears set apart
  const hd = P.head, hl = 78, px = nx1 + nnx * 4, py = ny1 + nny * 4, dirx = Math.cos(-hd), diry = Math.sin(-hd), hnx = -diry, hny = dirx;
  const H = (a, b) => [px + dirx * a + hnx * b, py + diry * a + hny * b];
  const outline = [H(-6, 0), H(0, 18), H(30, 22), H(62, 15), H(hl, 11), H(hl + 4, 0), H(hl, -12), H(58, -15), H(30, -26), H(6, -22)];
  g.save(); g.fillStyle = css(c.head, 1); g.beginPath(); const oc = curve([...outline, outline[0]], 4); g.moveTo(oc[0][0], oc[0][1]); for (const p of oc) g.lineTo(p[0], p[1]); g.fill();
  const [mx, my] = H(hl - 8, 0); const mg = g.createRadialGradient(mx, my, 2, mx, my, 22); mg.addColorStop(0, css(c.muzzle, 0.85)); mg.addColorStop(1, css(c.muzzle, 0)); g.fillStyle = mg; g.beginPath(); g.arc(mx, my, 22, 0, TAU); g.fill(); g.restore();
  g.fillStyle = css(c.ink, 0.92);
  brushLine(g, curve([H(0, 18), H(30, 22), H(62, 15), H(hl, 11), H(hl + 4, 0)], 5), 3.2, R);
  brushLine(g, curve([H(hl + 2, -4), H(hl - 2, -13), H(58, -15), H(30, -26), H(8, -24)], 5), 3.0, R);
  // the eye: a small dark almond under the line of the brow, no white in it
  { const [x, y] = H(22, 8); g.fillStyle = css(c.ink, 0.95); g.beginPath(); g.ellipse(x, y, 4.2, 1.7, -hd - 0.35, 0, TAU); g.fill(); brushLine(g, [H(14, 13), H(22, 14), H(30, 11)], 2.2, R, { wob: 0.2 }); }
  { const [x, y] = H(hl - 2, 4); g.beginPath(); g.ellipse(x, y, 2.6, 1.8, -hd, 0, TAU); g.fill(); }
  brushLine(g, [H(hl - 14, -11), H(hl - 5, -9), H(hl + 1, -6)], 2, R);
  // ears: long, from the poll, the near one forward and the far one back, apart in a V
  const ear = (sa, lenE, dim) => { const ea = Math.PI / 2 - 0.2 - (P.ears || 0) * 0.45 + sa, ex = Math.cos(ea), ey = Math.sin(ea), en = [-ey, ex], b = H(-2, 6); const tip = [b[0] + ex * lenE, b[1] + ey * lenE];
    g.fillStyle = css(c.head, dim); g.beginPath(); g.moveTo(b[0] + en[0] * 8, b[1] + en[1] * 8); g.quadraticCurveTo(b[0] + ex * lenE * 0.5 + en[0] * 13, b[1] + ey * lenE * 0.5 + en[1] * 13, tip[0], tip[1]); g.quadraticCurveTo(b[0] + ex * lenE * 0.5 - en[0] * 10, b[1] + ey * lenE * 0.5 - en[1] * 10, b[0] - en[0] * 7, b[1] - en[1] * 7); g.closePath(); g.fill();
    g.fillStyle = css(c.ink, 0.9 * dim); brushLine(g, curve([[b[0] + en[0] * 8, b[1] + en[1] * 8], [b[0] + ex * lenE * 0.5 + en[0] * 12, b[1] + ey * lenE * 0.5 + en[1] * 12], tip, [b[0] + ex * lenE * 0.5 - en[0] * 9, b[1] + ey * lenE * 0.5 - en[1] * 9], [b[0] - en[0] * 6, b[1] - en[1] * 6]], 4), 2.6, R, { taper: [0.1, 0.1] });
    g.strokeStyle = css(c.coatDark, 0.6 * dim); g.lineWidth = 1.2; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] + ex * lenE * 0.75, b[1] + ey * lenE * 0.75); g.stroke(); };
  ear(0.66, 38, 0.75); ear(0.18, 41, 1);
  // the forelock: a few short dark strokes over the poll, between the ears
  g.strokeStyle = css(c.ink, 0.8); for (let i = 0; i < 4; i++) { const b = H(-4 + i * 2, 16); g.lineWidth = 1.5; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] + hnx * 8 + dirx * 3 + (R() - 0.5) * 3, b[1] + hny * 8 + diry * 3); g.stroke(); }
  // near legs, then the near sheaves, hanging over the barrel
  leg(g, foreX, legY, P.legs[0][0], P.legs[0][1], 62, 58, 10, 6.5, R, c, false);
  leg(g, hindX, legY + 4, P.legs[2][0], P.legs[2][1], 62, 58, 13, 6.5, R, c, false);
  sheaf(g, -38, 60, 214, 36, 40, R, c, 1); sheaf(g, 36, 62, 210, 34, 38, R, c, 1);
  void L;
}
// Head on and from behind: the head long and pale in the middle (or the rump and the tail), the legs, the sheaves standing
// out on either side.
function drawDonkeyEnd(g, front, R, c) {
  for (const s of [-1, 1]) sheaf(g, s * 90, 62, 214, 34, 40, R, c, 0.92);
  const lx = front ? 22 : 26;
  for (const s of [-1, 1]) leg(g, s * lx, 120, 0, 0, 62, 56, front ? 10 : 12, 6.5, R, c, false);
  g.save(); g.filter = 'blur(1.4px)'; g.fillStyle = css(c.coat, 0.96); g.beginPath(); g.ellipse(0, 150, 54, 46, 0, 0, TAU); g.fill(); g.restore();
  g.fillStyle = css(c.ink, 0.9); brushLine(g, curve([[-52, 140], [-40, 186], [0, 196], [40, 186], [52, 140]], 6), 3.4, R);
  if (front) {
    // ears in a V over a long pale face with a toned muzzle
    for (const s of [-1, 1]) { const b = [s * 14, 212], t = [s * 44, 246]; g.fillStyle = css(c.head, 1); g.beginPath(); g.moveTo(b[0] + 9 * s, b[1] - 4); g.quadraticCurveTo(s * 48, 222, t[0], t[1]); g.quadraticCurveTo(s * 18, 242, b[0] - 7 * s, b[1] + 4); g.closePath(); g.fill(); g.fillStyle = css(c.ink, 0.9); brushLine(g, curve([[b[0] + 9 * s, b[1] - 4], [s * 44, 226], t, [s * 22, 238], [b[0] - 7 * s, b[1] + 4]], 4), 2.6, R); g.strokeStyle = css(c.coatDark, 0.6); g.lineWidth = 1.2; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(s * 36, 236); g.stroke(); }
    g.save(); g.fillStyle = css(c.head, 1); g.beginPath(); g.ellipse(0, 182, 25, 40, 0, 0, TAU); g.fill();
    const mg = g.createRadialGradient(0, 152, 2, 0, 152, 22); mg.addColorStop(0, css(c.muzzle, 0.9)); mg.addColorStop(1, css(c.muzzle, 0)); g.fillStyle = mg; g.beginPath(); g.arc(0, 152, 22, 0, TAU); g.fill(); g.restore();
    g.fillStyle = css(c.ink, 0.92); brushLine(g, curve([[-20, 214], [-26, 184], [-18, 150], [0, 142], [18, 150], [26, 184], [20, 214]], 5), 3, R);
    for (const s of [-1, 1]) { g.fillStyle = css(c.ink, 0.95); g.beginPath(); g.ellipse(s * 20, 198, 3.6, 1.4, s * 0.35, 0, TAU); g.fill(); brushLine(g, [[s * 13, 203], [s * 20, 204.5], [s * 27, 201]], 2, R, { wob: 0.2 }); g.beginPath(); g.ellipse(s * 7, 150, 2.6, 2, 0, 0, TAU); g.fill(); }
    g.strokeStyle = css(c.ink, 0.85); for (let i = 0; i < 4; i++) { g.lineWidth = 1.4; g.beginPath(); g.moveTo((i - 1.5) * 4, 222); g.lineTo((i - 1.5) * 5 + (R() - 0.5) * 3, 213); g.stroke(); }
  } else {
    // the ears' tips over the back, the tail down the middle
    for (const s of [-1, 1]) { g.fillStyle = css(c.head, 1); g.beginPath(); g.moveTo(s * 8, 200); g.quadraticCurveTo(s * 26, 226, s * 36, 242); g.quadraticCurveTo(s * 18, 222, s * 2, 198); g.closePath(); g.fill(); g.fillStyle = css(c.ink, 0.9); brushLine(g, curve([[s * 8, 200], [s * 26, 226], [s * 36, 242], [s * 18, 222]], 4), 2.4, R); }
    g.fillStyle = css(c.ink, 0.85); brushLine(g, curve([[0, 190], [2, 150], [0, 100]], 5), 4.5, R, { taper: [0.05, 0.3] });
    g.strokeStyle = css(c.ink, 0.8); for (let i = 0; i < 9; i++) { g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 104); g.lineTo((R() - 0.5) * 14, 76 + R() * 10); g.stroke(); }
  }
}
function drawGrass(g, R, c, big) {
  const n = big ? 22 : 12, H = big ? 120 : 80;
  for (let i = 0; i < n; i++) {
    const x0 = (R() - 0.5) * (big ? 120 : 70), a = (R() - 0.5) * 1.1 + (x0 > 0 ? 0.2 : -0.2), h = H * (0.45 + 0.55 * R());
    g.fillStyle = css(R() < 0.6 ? c.ink : c.fur, 0.6 + R() * 0.35);
    brushLine(g, curve([[x0, 0], [x0 + Math.sin(a) * h * 0.4, h * 0.5], [x0 + Math.sin(a) * h * 1.1, h * 0.92]], 4), 3.4 + R() * 2.4, R, { taper: [0.02, 0.6], wob: 0.2 });
  }
}

// The whole sheet, a drawing at a time (yield between them). col(hex, k): the work's palette, the swatch nearest.
export function* makeAtlas(col, { low = false } = {}) {
  const k = low ? 0.5 : 1, cv = document.createElement('canvas'); cv.width = AW * k; cv.height = AH * k;
  // (drawn on the processor, not the graphics card: a card-backed canvas puts off its drawing till the sheet is sent up,
  // and then does it all in one frame; this way each drawing is done in its own slice of the build)
  const g = cv.getContext('2d', { willReadFrequently: true }); g.lineCap = 'round'; g.lineJoin = 'round';
  const C = {
    ink: col('#1c1813', 0.04), wash: col('#57514a', 0.08), far: col('#4a453f', 0.08), fur: col('#2e2924', 0.06), crown: col('#1f1b17', 0.05),
    face: col('#6a635b', 0.06), pale: col('#d9cfbb', 0.1), coat: col('#6a6259', 0.08), coatDark: col('#47413b', 0.08), head: col('#6e665d', 0.08), muzzle: col('#4f4943', 0.1),
    leg: col('#7c7468', 0.1), legFar: col('#5e574f', 0.1), strawFill: col('#7c7466', 0.08), strawDeep: col('#4f4941', 0.08), strawDark: col('#5d5546', 0.1),
  };
  const F = {};
  const cell = (name, draw, pxm, seed) => {
    const [x, y, w, h] = CELLS[name];
    C.cell = [x * k, y * k, w * k, h * k];
    g.save(); g.scale(k, k); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x + w / 2, y + h - FOOT); g.scale(1, -1);
    draw(g, rngOf(seed)); g.restore();
    g.getImageData(x * k, y * k, 1, 1);      // (the canvas carries out its drawing now, in this slice, not later in one lump)
    // (the sheet is sent up as it is, not turned over: its top row is v 0, so a cell's foot is at (y + h) / AH, its dv negative)
    F[name] = { r: [x / AW, (y + h) / AH, w / AW, -h / AH], w: w / pxm, h: h / pxm, foot: FOOT / pxm };
  };
  for (const [i, name] of ['walkA', 'walkB', 'crouch', 'stand', 'look', 'gather', 'tuck', 'land', 'scratch', 'tap', 'sitLook'].entries()) { cell(name, (gg, R) => drawMonkey(gg, MP[name], R, C), MPX, 9000 + i * 17); yield; }
  cell('stick', (gg, R) => { gg.fillStyle = css(C.ink, 0.95); const pts = []; for (let i = 0; i <= 10; i++) pts.push([-34 + i * 7, 3 + Math.sin(i * 0.5) * 1.5]); for (let i = 1; i <= 6; i++) { const a = i / 6 * 2.6; pts.push([36 + Math.sin(a) * 7, 3 + (1 - Math.cos(a)) * 7]); } brushLine(gg, pts, 3.2, R, { taper: [0.05, 0.25] }); }, MPX, 77);
  for (const [i, name] of ['dStand', 'dUp', 'dGraze', 'dWalk0', 'dWalk1', 'dWalk2', 'dWalk3'].entries()) { cell(name, (gg, R) => drawDonkeySide(gg, DP[name], R, C), DPX, 5000 + i * 31); yield; }
  cell('dFront', (gg, R) => drawDonkeyEnd(gg, true, R, C), DPX, 5401); yield;
  cell('dBack', (gg, R) => drawDonkeyEnd(gg, false, R, C), DPX, 5402); yield;
  cell('grassA', (gg, R) => drawGrass(gg, R, C, true), DPX, 31); cell('grassB', (gg, R) => drawGrass(gg, R, C, false), DPX, 32); yield;
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  // (sent up as the canvas keeps it, its colours already multiplied by their alpha and not turned over: either undone on
  // the processor costs a pass over all two million pixels in the frame it is sent up; the shader divides it out again)
  tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.premultiplyAlpha = true; tex.flipY = false;
  return { tex, F };
}

// The sheet sent up to the graphics card a strip at a time (a generator: yield between strips), so no one frame carries
// all two million pixels: a texture made empty, then each strip copied into it. Returns the texture the cards should use
// (atlas.tex is then only the canvas's holder). Without a renderer (a test with none), the canvas texture as it is.
export function* sendUp(renderer, atlas, strips = 8) {
  if (!renderer || !renderer.copyTextureToTexture) return atlas.tex;
  const src = atlas.tex.image, W = src.width, H = src.height, sh = Math.ceil(H / strips);
  const dst = new THREE.DataTexture(null, W, H);
  dst.colorSpace = THREE.SRGBColorSpace; dst.generateMipmaps = true; dst.minFilter = THREE.LinearMipmapLinearFilter; dst.magFilter = THREE.LinearFilter;
  dst.premultiplyAlpha = true; dst.flipY = false; dst.anisotropy = 4; dst.source.dataReady = false; dst.needsUpdate = true;
  renderer.initTexture(dst); yield;
  const strip = document.createElement('canvas'); strip.width = W; strip.height = sh;
  const sg = strip.getContext('2d', { willReadFrequently: true }), st = new THREE.CanvasTexture(strip), at = new THREE.Vector2();
  for (let i = 0; i * sh < H; i++) {
    const h = Math.min(sh, H - i * sh);
    sg.clearRect(0, 0, W, sh); sg.drawImage(src, 0, i * sh, W, h, 0, 0, W, h);
    dst.generateMipmaps = (i + 1) * sh >= H;      // (the copy makes the small sizes after every strip if asked: ask only after the last)
    renderer.copyTextureToTexture(st, dst, h < sh ? new THREE.Box2(new THREE.Vector2(0, 0), new THREE.Vector2(W, h)) : null, at.set(0, i * sh));
    yield;
  }
  st.dispose();
  return dst;
}

// ------------------------------------------------------------------ the cards --
// n cards in one draw call (an instanced quad, its foot at its origin). Each: where, which way it faces (yaw), a turn in
// its own plane about a point up it (roll, pivot), its size, which drawing, mirrored or not, and how far it is drawn in.
// Drawn in as he would draw: the pale wash first, the dark marks last; drawn out the other way. uGone: coming apart.
const _M = new THREE.Matrix4(), _A = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), _V = new THREE.Vector3(), _S = new THREE.Vector3(), _Z = new THREE.Vector3(0, 0, 1);
export class Cards {
  constructor(n, tex) {
    this.tex = tex;
    const geo = new THREE.PlaneGeometry(1, 1); geo.translate(0, 0.5, 0);
    this.rect = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.misc = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    this.rect.setUsage(THREE.DynamicDrawUsage); this.misc.setUsage(THREE.DynamicDrawUsage);
    geo.setAttribute('aRect', this.rect); geo.setAttribute('aMisc', this.misc);
    const u = this.u = { uGone: { value: 0 } };
    // (the room is tone-mapped and graded after it is drawn (src/finish.js), which lifts a mid grey; the cards are tinted
    // down so that on the screen his greys sit under the lit wall as his ink sits under his paper: measured on the look
    // camera, the donkey's head darker than the wall behind it)
    const m = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(TINT, TINT, TINT), fog: false, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    m.userData.u = u;
    m.onBeforeCompile = sh => {
      sh.uniforms.uGone = u.uGone;
      sh.vertexShader = 'attribute vec4 aRect; attribute vec4 aMisc; varying vec3 vCard; varying vec2 vLoc;\n' + sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>
  vMapUv = aRect.xy + vec2(aMisc.x > 0.5 ? 1.0 - uv.x : uv.x, uv.y) * aRect.zw; vCard = vec3(aMisc.y, 0.0, aMisc.w); vLoc = uv;`);
      sh.fragmentShader = 'uniform float uGone; varying vec3 vCard; varying vec2 vLoc;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
  if (sampledDiffuseColor.a > 0.0) diffuseColor.rgb /= sampledDiffuseColor.a;
  {
    float show = vCard.x;
    vec2 q = vLoc * 6.0;
    float nn = 0.5 + 0.5 * sin(q.x + 1.7 * sin(q.y * 0.83 + 0.6)) * sin(q.y * 1.13 + 1.5 * sin(q.x * 0.71 + 2.1));
    float lum = dot(diffuseColor.rgb, vec3(0.33));
    // (drawn in as a wash spreads, in broad pools, the dark marks a little after the pale)
    float key = 0.8 * nn + 0.2 * (1.0 - clamp(lum * 1.6, 0.0, 1.0));
    diffuseColor.a *= smoothstep(key - 0.12, key + 0.12, show * 1.25 - 0.12);
    // (two drawings of the same thing in one place, one going and one coming (the donkey turning to face the eye): each
    // keeps the pools the other leaves, on the same noise, so together they always cover it; w > 0 keeps m2 < w, w < 0
    // keeps m2 >= -w; the pools' edges soft, the two edges fading over each other)
    float xf = vCard.z;
    if (xf != 0.0) { float m2 = 0.5 + 0.5 * sin(vLoc.x * 4.0 + 1.7 * sin(vLoc.y * 3.5 + 0.6)) * sin(vLoc.y * 5.0 + 1.5 * sin(vLoc.x * 2.5 + 2.1)); diffuseColor.a *= smoothstep(-0.06, 0.06, xf > 0.0 ? xf - m2 : m2 + xf); }
    if (uGone > 0.0) { float hh = fract(sin(dot(floor(gl_FragCoord.xy / 2.0), vec2(12.9898, 78.233))) * 43758.5453); if (hh < uGone * 1.02) discard; }
    if (diffuseColor.a < 0.02) discard;
  }`);
    };
    m.forceSinglePass = true; m.customProgramCacheKey = () => 'yasunobu-cards';
    this.mesh = new THREE.InstancedMesh(geo, m, n); this.mesh.frustumCulled = false; this.mesh.count = 0; this.mesh.renderOrder = 6;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.n = n; this.slots = Array.from({ length: n }, () => ({ on: false, m: new THREE.Matrix4(), r: [0, 0, 0, 0], f: 0, s: 1, seed: 0, d: 0 }));
    this.order = Array.from({ length: n }, (_, i) => i);
  }
  // card i: foot at (x, y, z) facing yaw; turned by roll about a point pivot metres up it; drawing fr at scale; flip; show
  // (0..1, drawn in); xf, a cross-fade with another card in the same place (see the shader: k, or -k for the one going)
  put(i, x, y, z, yaw, roll, pivot, fr, scale, flip, show, xf = 0) {
    const S = this.slots[i]; S.on = show > 0.002; if (!S.on) return;
    _E.set(0, yaw, 0); _Q.setFromEuler(_E);
    S.m.compose(_V.set(x, y, z), _Q, _S.set(1, 1, 1));
    if (roll) { _A.makeTranslation(0, pivot, 0); S.m.multiply(_A); _A.makeRotationAxis(_Z, roll); S.m.multiply(_A); _A.makeTranslation(0, -pivot, 0); S.m.multiply(_A); }
    _A.makeScale(fr.w * scale, fr.h * scale, 1); S.m.multiply(_A); _A.makeTranslation(0, -fr.foot / fr.h, 0); S.m.multiply(_A);
    S.r[0] = fr.r[0]; S.r[1] = fr.r[1]; S.r[2] = fr.r[2]; S.r[3] = fr.r[3]; S.f = flip ? 1 : 0; S.s = Math.min(1, show); S.seed = xf;
  }
  off(i) { this.slots[i].on = false; }
  // the cards on, back to front from the eye at (ex, ez) in the cards' own space
  flush(ex, ez) {
    let n = 0; const o = this.order;
    for (let i = 0; i < this.n; i++) { const S = this.slots[i]; if (!S.on) continue; S.d = (S.m.elements[12] - ex) ** 2 + (S.m.elements[14] - ez) ** 2; o[n++] = i; }
    for (let a = 1; a < n; a++) { const v = o[a], d = this.slots[v].d; let b = a - 1; while (b >= 0 && this.slots[o[b]].d < d) { o[b + 1] = o[b]; b--; } o[b + 1] = v; }
    const R = this.rect.array, M = this.misc.array;
    for (let k = 0; k < n; k++) { const S = this.slots[o[k]]; this.mesh.setMatrixAt(k, S.m); R[k * 4] = S.r[0]; R[k * 4 + 1] = S.r[1]; R[k * 4 + 2] = S.r[2]; R[k * 4 + 3] = S.r[3]; M[k * 4] = S.f; M[k * 4 + 1] = S.s; M[k * 4 + 2] = 0; M[k * 4 + 3] = S.seed; }
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = true; this.rect.needsUpdate = true; this.misc.needsUpdate = true;
  }
}
// The way a card faces the eye, and whether a drawing that faces "ahead" (to the left of its card) must be mirrored for
// a creature heading (hx, hz) at (x, z) seen from (ex, ez): { yaw, flip, along } (along: the heading's cosine to the eye).
const _view = { yaw: 0, flip: false, along: 0 };
export function viewOf(x, z, hx, hz, ex, ez) {
  const tx = ex - x, tz = ez - z, tl = Math.hypot(tx, tz) || 1, hl = Math.hypot(hx, hz) || 1;
  _view.yaw = Math.atan2(tx, tz);
  // (the eye's right, along the ground: the card's +x)
  const rx = tz / tl, rz = -tx / tl;
  _view.flip = (hx * rx + hz * rz) / hl > 0; _view.along = (hx * tx + hz * tz) / (hl * tl);
  return _view;
}
// The donkey's drawings: state 'walk' (with its phase in strides), 'stand', 'up', 'graze'; seen nearly head on or from
// behind, its front or its back. Between 28 and 38 degrees off its line the side drawing and the end drawing dissolve into
// each other (two cards), so it never pops: out.a the side drawing, out.b the end one (or null), out.k how much of b.
const WALK = ['dWalk0', 'dWalk1', 'dWalk2', 'dWalk3'];
const _dv = { a: 'dStand', b: null, k: 0 };
export function donkeyViews(state, ph, along) {
  _dv.a = state === 'walk' ? WALK[Math.floor((((ph % 1) + 1) % 1) * 4) % 4] : state === 'up' ? 'dUp' : state === 'graze' ? 'dGraze' : 'dStand';
  const x = clamp((Math.abs(along) - 0.788) / (0.883 - 0.788), 0, 1);      // (cos 38 and cos 28 degrees)
  _dv.k = x * x * (3 - 2 * x); _dv.b = _dv.k > 0 ? (along > 0 ? 'dFront' : 'dBack') : null;
  return _dv;
}
