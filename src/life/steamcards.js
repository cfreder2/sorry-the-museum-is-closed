// Monet's steam, as the Gare Saint-Lazare has it (src/life/16571-arrival-normandy-train.js), and as it is when it gets
// out (src/escape/steam.js): the marks it is painted in, and how a puff is heaped up of them. One draw call: soft cards
// that face the eye.
//
//   const St = steamCards(max, steamColours(col));   // col(hex, k): a colour drawn towards the work's own palette
//   St.mesh                                          // add it where it belongs (the kit guards it); its place is its parent's
//   St.light = (x, y, z, o) => { o.kd = ...; o.kl = ...; o.lm = ...; }      // how much day there is at a place (0..1), how
//                                                    // much of it falls there (a bar of light, or not), and how much lamp
//   St.begin(ex, ey, ez, rx, rz, roll)               // each frame: the eye, and which way is to its right (in the mesh's
//                                                    // own space); roll: a clock for the turning over
//   St.puff(id, gen, x, y, z, r, alpha, wide, flat, age, floorY, body)      // one puff: NK cards
//   St.k = { haze, lump, touch, cream, pale, dim }   // how solid its haze and its lumps are, how big its touches against them,
//                                                    // how far a touch on the lit side goes to cream in a little light, how
//                                                    // far towards pale grey-blue on that side out of the light, and how much
//                                                    // light there is in its colours at all (1 under his roof; less out in a gallery)
//   St.card(x, y, z, w, h, cell, alpha, rot, r, g, b)         // one mark by itself (a lamp's halo)
//   St.end()                                         // sorted far to near, and written
//
// A puff is a breath of haze, two scumbled lumps (a round brush scrubbed in short arcs; each lump one tone), seven small
// touches scattered over them and past their edge (bent ones laid round the billow, dabs, wisps), and a curl of impasto
// where the light is. Each touch is wholly one colour: cream if day falls on its middle and it is on the lit side of
// its puff, a pale cool blue or green on the other, slate and grey-green out of the light; in one puff in three a few
// are cobalt and lilac, in its shade. There is no outline and no disc.
//
// What it costs a phone is the fill: every card is a square of fragments. So each card is cut down to how far its own
// mark reaches (measured from the marks once they are drawn), a card with nothing in it is not drawn at all, the haze
// is small and is never drawn out under the glass, and near the eye no card is wider than four tenths of its distance.
// From the look camera the roof's steam is about two screens of fragments at its fullest.
import * as THREE from 'three';
import { canvasTexture, rng, lerp } from '../paintlife.js';

const TAU = Math.PI * 2;
const sstep = THREE.MathUtils.smoothstep;
const hh = (i, g, n) => { const q = Math.sin(i * 127.1 + g * 311.7 + n * 74.7) * 43758.5453; return q - Math.floor(q); };
export const NK = 11;
const TCH = 7, LV = [-0.5, 0.866];                           // seven touches to a puff; on the screen, the light is up and to the left

// Eight cells (white: the bristles' light; alpha: the mark). 0, 1 a scumbled lump; 2, 3 a bent touch, loaded and dry
// (the curved strokes he rounds a billow with: laid round a puff with their hollow side to its middle); 4 a curl of
// impasto, a loaded brush turned on itself (his thickest whites); 5 a dab; 6 a soft breath, for the haze under them
// and a lamp's halo; 7 a wisp.
let MARKS = null;
export function steamMarks() {
  if (MARKS) return MARKS;
  const r = rng(1877);
  return MARKS = canvasTexture(512, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.lineCap = 'round';
    const clip = (k, fn) => { g.save(); g.beginPath(); g.rect((k % 4) * 128, (k >> 2) * 128, 128, 128); g.clip(); g.translate((k % 4) * 128, (k >> 2) * 128); fn(); g.restore(); };
    const lump = () => {
      const gr = g.createRadialGradient(64, 66, 0, 64, 66, 44); gr.addColorStop(0, 'rgba(190,190,190,0.42)'); gr.addColorStop(0.6, 'rgba(186,186,186,0.26)'); gr.addColorStop(1, 'rgba(180,180,180,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
      // (scrubbed round and round: short arcs about its middle, lighter above and to the left, each its own grey)
      for (let i = 0; i < 150; i++) {
        const a = r() * TAU, rr = Math.pow(r(), 0.62) * 42, x = 64 + Math.cos(a) * rr * 1.1, y = 66 + Math.sin(a) * rr * 0.9, v = Math.max(96, Math.min(255, 168 + Math.floor((r() - 0.5) * 120) - Math.floor((x - 64) * 0.5 + (y - 66) * 0.9)));
        const t = a + Math.PI / 2 + (r() - 0.5) * 0.9, l = (6 + r() * 11) * (1 - 0.5 * rr / 46), k = -(2 + r() * 6), fade = 1 - Math.pow(rr / 44, 3.2);
        g.strokeStyle = `rgba(${v},${v},${v},${(0.5 + 0.42 * r()) * Math.max(0.12, fade)})`; g.lineWidth = 3.5 + r() * 5.5;
        g.beginPath(); g.moveTo(x - Math.cos(t) * l, y - Math.sin(t) * l); g.quadraticCurveTo(x + Math.cos(a) * k, y + Math.sin(a) * k, x + Math.cos(t) * l, y + Math.sin(t) * l); g.stroke();
      }
    };
    clip(0, lump); clip(1, lump);
    // (bristle by bristle along a bend whose middle is below the cell: full where the brush was set down, parting at its tail)
    const bent = dry => () => {
      const from = r() < 0.5 ? -1 : 1;
      for (let b = 0; b < 12; b++) {
        const rad = 62 + b * 2.6 + (r() - 0.5) * 1.6, e = Math.abs(b - 5.5) / 5.5, half = 0.66 - e * e * 0.2 - r() * 0.08, v = 150 + Math.floor(r() * 105);
        for (let s = 0; s < 18; s++) {
          const q0 = s / 18, q1 = (s + 1) / 18, along = from < 0 ? q0 : 1 - q0;
          if (along > (dry ? 0.4 : 0.72) && r() < (along - (dry ? 0.4 : 0.72)) * (dry ? 1.5 : 1.9)) continue;
          g.strokeStyle = `rgba(${v},${v},${v},0.95)`; g.lineWidth = 3.6;
          g.beginPath(); g.arc(64, 138, rad, -Math.PI / 2 + lerp(-half, half, q0), -Math.PI / 2 + lerp(-half, half, q1) + 0.02); g.stroke();
        }
      }
    };
    clip(2, bent(false)); clip(3, bent(true));
    clip(4, () => {
      for (let b = 0; b < 8; b++) {
        const rad = 16 + b * 3.6 + (r() - 0.5) * 1.5, a0 = -2.7 + (r() - 0.5) * 0.3, a1 = a0 + 2.0 + r() * 0.8 - b * 0.05, v = 212 + Math.floor(r() * 43);
        for (let s = 0; s < 20; s++) {
          const q0 = s / 20, q1 = (s + 1) / 20;
          if (q0 > 0.5 && r() < (q0 - 0.5) * 1.7) continue;
          g.strokeStyle = `rgba(${v},${v},${v},0.95)`; g.lineWidth = 4.8 - q0 * 1.6;
          g.beginPath(); g.arc(62, 68, rad, lerp(a0, a1, q0), lerp(a0, a1, q1) + 0.05); g.stroke();
        }
      }
      for (let i = 0; i < 6; i++) { const v = 226 + Math.floor(r() * 29); g.fillStyle = `rgba(${v},${v},${v},0.95)`; g.beginPath(); g.ellipse(62 + Math.cos(-2.7) * (18 + i * 4.6), 68 + Math.sin(-2.7) * (18 + i * 4.6), 5.5, 4.5, 0, 0, TAU); g.fill(); }
    });
    clip(5, () => {
      for (let i = 0; i < 16; i++) { const y = 64 + (r() - 0.5) * 34, e = Math.pow(Math.abs(y - 64) / 20, 2), v = 156 + Math.floor(r() * 99); g.strokeStyle = `rgba(${v},${v},${v},0.96)`; g.lineWidth = 5 + r() * 5; g.beginPath(); g.moveTo(26 + e * 14 + r() * 8, y); g.quadraticCurveTo(64, y - 5 + r() * 10, 104 - e * 16 - r() * 12, y + (r() - 0.5) * 6); g.stroke(); }
    });
    clip(6, () => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 52); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.6)'); gr.addColorStop(0.75, 'rgba(255,255,255,0.16)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); });
    clip(7, () => {
      for (let i = 0; i < 14; i++) { const y = 64 + (r() - 0.5) * 22, v = 200 + Math.floor(r() * 55), x0 = 8 + r() * 26, x1 = 120 - r() * 30; g.strokeStyle = `rgba(${v},${v},${v},${0.35 + 0.4 * r()})`; g.lineWidth = 3 + r() * 5; g.beginPath(); g.moveTo(x0, y + (r() - 0.5) * 8); g.bezierCurveTo(48, y - 10 + r() * 6, 84, y + 6 - r() * 6, x1, y + (r() - 0.5) * 10); g.stroke(); }
    });
    // (how far each cell's mark reaches from its middle, across and up: a card is cut down to that, so no fragment of
    // it is drawn where its mark is not; most of a lump's square is empty)
    const d = g.getImageData(0, 0, w, h).data;
    for (let k = 0; k < 8; k++) {
      let mx = 0, my = 0; const x0 = (k % 4) * 128, y0 = (k >> 2) * 128;
      for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) if (d[((y0 + y) * w + x0 + x) * 4 + 3] > 3) { mx = Math.max(mx, Math.abs(x - 63.5)); my = Math.max(my, Math.abs(y - 63.5)); }
      EXT[k].set(Math.min(1, (mx + 2) / 64), Math.min(1, (my + 2) / 64));
    }
  }, false);
}
const EXT = Array.from({ length: 8 }, () => new THREE.Vector2(1, 1));

// The colours of his steam. In the shade: the haze, the lumps, what a touch may be (slate blue, grey-green, lilac
// grey), and the deep ones (cobalt, lilac); a pale grey-blue for the side the light is on. In the light: cream and
// white for the lit side, pale cool blues and greens for the other.
export function steamColours(col) {
  const C = (list, a) => list.map(h => col(h, a));
  return {
    haze: [col('#5f6f94', 0.1), col('#9fb0ca', 0.06)], lump: [C(['#73849e', '#78908a', '#7f82a4'], 0.1), C(['#c9c8bc', '#b6c4bc', '#b8c6d4', '#d0cec0'], 0.08)],
    shade: C(['#647898', '#6f8884', '#7a80a6', '#6b8098', '#8490ac', '#748890', '#8a86ae'], 0.1), deep: C(['#4c6c9e', '#756e9c', '#56769e', '#7f78a2', '#486494', '#5f7f8e'], 0.3), pale: col('#a6b4ca', 0.1),
    lit: C(['#ece8d8', '#f6f4ea', '#dde5ea', '#e4e9da', '#f0ecde'], 0.05), cool: C(['#b2c2d6', '#bac9c0', '#b6b4d2', '#c0cedc', '#a9bcd0'], 0.06), deepL: C(['#6f8ebc', '#9690b8', '#7c98be'], 0.22),
    lamp: col('#bfe6cf', 0.05),
  };
}

export function steamCards(max, C) {
  const geo = new THREE.PlaneGeometry(1, 1);
  const aInfo = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3).setUsage(THREE.DynamicDrawUsage), aCol = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aInfo', aInfo); geo.setAttribute('aCol', aCol);
  const u = { tMarks: { value: steamMarks() }, uGone: { value: 0 }, uExt: { value: EXT } };
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
  mat.userData.u = u;
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    // (each card stands where its middle is and faces the eye, turned on the screen by aInfo.z; as big as its parent makes it)
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aInfo; attribute vec3 aCol; uniform vec2 uExt[8]; varying vec3 vInfo; varying vec3 vCol; varying vec2 vQ;')
      .replace('#include <project_vertex>', `vec4 mvPosition = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.0);
  // (the card cut down to its mark's reach, and its mark with it)
  int ck = int(floor(aInfo.x + 0.5)); vec2 ex = uExt[0];
  for (int i = 1; i < 8; i++) if (i == ck) ex = uExt[i];
  vec2 pq = position.xy * ex;
  float cs = cos(aInfo.z), sn = sin(aInfo.z); vec2 q = vec2(cs * pq.x - sn * pq.y, sn * pq.x + cs * pq.y);
  // (and near the eye no card is wider than four tenths of its distance: close to, the steam is its touches, not a wall of it)
  vec2 sc = vec2(instanceMatrix[0][0], instanceMatrix[1][1]) * length(modelViewMatrix[0].xyz);
  sc *= min(1.0, 0.4 * max(-mvPosition.z, 0.01) / max(abs(sc.x), abs(sc.y)));
  mvPosition.xy += q * sc;
  vQ = pq + 0.5; vInfo = aInfo; vCol = aCol;
  gl_Position = projectionMatrix * mvPosition;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D tMarks; uniform float uGone; varying vec3 vInfo; varying vec3 vCol; varying vec2 vQ;')
      .replace('#include <map_fragment>', `{
  float kd = floor(vInfo.x + 0.5); vec2 cell = vec2(mod(kd, 4.0), 1.0 - floor(kd / 4.0));
  vec4 tx = texture2D(tMarks, (clamp(vQ, 0.02, 0.98) + cell) * vec2(0.25, 0.5));
  float a = tx.a * vInfo.y * (1.0 - uGone);
  if (a < 0.012) discard;
  // (it comes apart in specks, as everything that goes home does)
  if (uGone > 0.0) { vec2 gq = floor(gl_FragCoord.xy / 2.0); if (fract(sin(dot(gq, vec2(12.9898, 78.233))) * 43758.5453) < uGone * 1.02) discard; }
  // (the bristles' light and dark in the mark: most in a lump, which is all brushwork)
  diffuseColor = vec4(vCol * (kd > 5.5 && kd < 6.5 ? 1.0 : kd < 1.5 ? 0.42 + 0.72 * tx.r : 0.6 + 0.48 * tx.r), a);
}`);
  };
  mat.customProgramCacheKey = () => 'monet-steam';
  const mesh = new THREE.InstancedMesh(geo, mat, max);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.count = 0; mesh.frustumCulled = false; mesh.name = 'steam';
  // scratch: one row per card, then written far to near
  const px = new Float32Array(max), py = new Float32Array(max), pz = new Float32Array(max), sx = new Float32Array(max), sy = new Float32Array(max);
  const pk = new Float32Array(max), pa = new Float32Array(max), pr = new Float32Array(max), pc = new Float32Array(max * 3);
  const Lt = { kd: 0, kl: 0, lm: 0 }, la = Math.atan2(LV[1], LV[0]);
  // (whole puffs are put in order, far to near; the cards of one are already in theirs)
  const gS = new Int32Array(max), gN = new Int32Array(max), gD = new Float32Array(max), gO = new Int32Array(max);
  let n = 0, ng = 0, ex = 0, ey = 0, ez = 0, rgx = 1, rgz = 0, roll = 0;
  // (each puff's own numbers, worked out once: four to a touch)
  const own = new Map(), numbers = id => { let H = own.get(id); if (!H) { H = new Float32Array(TCH * 4); for (let j = 0; j < TCH; j++) for (let q = 0; q < 4; q++) H[j * 4 + q] = hh(id, j + 3, 5 + q); own.set(id, H); } return H; };
  const S = {
    mesh, C, u, max, k: { haze: 0.34, lump: 0.86, touch: 1, cream: 1, pale: 0.55, dim: 1 },
    light(x, y, z, o) { o.kd = 0.6; o.kl = 0.6; o.lm = 0; },
    begin(x, y, z, rx, rz, t) { n = 0; ng = 0; ex = x; ey = y; ez = z; rgx = rx; rgz = rz; roll = t; },
    card(x, y, z, w, h, cell, alpha, rot, r, g, b) {
      if (n >= max) return;
      px[n] = x; py[n] = y; pz[n] = z; sx[n] = w; sy[n] = h; pk[n] = cell; pa[n] = alpha; pr[n] = rot; pc[n * 3] = r; pc[n * 3 + 1] = g; pc[n * 3 + 2] = b;
      gS[ng] = n; gN[ng] = 1; gD[ng] = (x - ex) * (x - ex) + (y - ey) * (y - ey) + (z - ez) * (z - ez); ng++; n++;
    },
    // One puff: its number (which gives it its own marks), which of its lives this is, its middle, its radius, how much
    // of it there is, how it is drawn out (wide, flat: 1 for round), its age in seconds. floorY: nothing of it goes under this.
    // body: how much of its lumps and haze there is (less, and the touches carry it).
    puff(id, gen, cx, cy, cz, r, al, wide, flat, age, floorY = 0.02, body = 1) {
      if (n + NK > max) return;
      const K = S.k, cz_ = hh(id, gen, 9), n0 = n;
      gS[ng] = n; gD[ng] = (cx - ex) * (cx - ex) + (cy - ey) * (cy - ey) + (cz - ez) * (cz - ez);
      const H = numbers(id), dir = id % 2 ? 1 : -1, turn = roll * 0.2 * dir + id * 1.7 + age * 0.08 * dir;
      for (let j = 0; j < NK; j++) {
        // where this card is in the puff (across and up on the screen, of its radius), its mark, its size, how solid
        let ox = 0, oy = 0, cell = 6, sw = 1.9, sh = 1.9, solid = K.haze * body, rot = 0, sideK = 0.5, gate = -1, c0, c1;
        if (j === 0) { c0 = C.haze[0]; c1 = C.haze[1]; }
        else if (j < 3) {
          const w = turn * 0.5 + j * 2.4, e = j === 1 ? -1 : 1; ox = e * 0.46 + 0.12 * Math.cos(w); oy = -e * (0.1 + 0.25 * hh(id, gen, 6)) + 0.12 * Math.sin(w); cell = (id + j) % 2; sw = 2.3 - 0.3 * (j - 1); sh = sw * 0.84; solid = K.lump * body; rot = turn * 0.4 + j;
          sideK = 0.5 + 1.1 * (ox * LV[0] + oy * LV[1]); c0 = C.lump[0][(id + j) % 3]; c1 = C.lump[1][(id * 2 + j) % 4];
        } else if (j < 3 + TCH) {
          const h0 = (j - 3) * 4, g1 = H[h0], g2 = H[h0 + 1], g3 = H[h0 + 2], g4 = H[h0 + 3], th = turn * (0.6 + 0.8 * g4) + g1 * TAU, rho = 0.2 + 0.78 * g2;
          ox = Math.cos(th) * rho * 1.15; oy = Math.sin(th) * rho * 0.85; sideK = 0.5 + 0.5 * (Math.cos(th) * LV[0] + Math.sin(th) * LV[1]) * Math.min(1, rho * 1.6);
          cell = g3 < 0.56 ? (g3 < 0.34 ? 2 : 3) : g3 < 0.84 ? 5 : 7; sw = (0.74 + 0.4 * g4) * K.touch; sh = cell === 7 ? sw * 0.55 : cell === 5 ? sw * 0.8 : sw; if (cell === 7) sw *= 1.5;
          solid = 0.93; rot = th - Math.PI / 2 + (g4 - 0.5) * 1.1;
          // (mostly near the lump's own colour; in the shade of one puff in three, a few of cobalt and of lilac)
          const acc = id % 3 === 1 && sideK < 0.5 && g4 < 0.75; c0 = acc ? C.deep[Math.floor(g2 * C.deep.length)] : C.shade[Math.floor(g1 * C.shade.length)];
          c1 = acc ? C.deepL[Math.floor(g2 * C.deepL.length)] : sideK > 0.52 ? C.lit[Math.floor(g2 * C.lit.length)] : C.cool[Math.floor(g2 * C.cool.length)];
          gate = acc ? 0.4 : 1;
        } else {
          // (the curl: not on every puff, and never twice the same: its size, its place, its turn, and which way round)
          const th = la + (cz_ - 0.5) * 1.3 + 0.5 * Math.sin(turn * 0.8 + 1.3), rho = 0.28 + 0.3 * hh(id, gen, 10); ox = Math.cos(th) * rho; oy = Math.sin(th) * rho; cell = 4; sh = 0.52 + 0.46 * cz_; sw = id % 2 ? -sh : sh;
          solid = id % 3 === 2 ? 0 : 0.95; rot = turn * 1.2 + cz_ * TAU; sideK = 1; c0 = C.pale; c1 = C.lit[(id + gen) % C.lit.length];
        }
        const x = cx + rgx * ox * r * wide, y = Math.max(floorY, cy + oy * r * flat), z = cz + rgz * ox * r * wide;
        S.light(x, y, z, Lt);
        // (in a little light the cream goes first to the touches on the lit side, as he lays it)
        const kl = Lt.kl, lm = Lt.lm, o3 = n * 3, lc = C.lamp, kk = Math.min(1, kl * (j === 0 ? 0.3 : gate < 0 ? sstep(sideK, 0.2, 0.6) : gate * (1 + K.cream * sstep(sideK, 0.55, 0.9))));
        // (a touch on the side the light is on is paler even in the shade; in the light it is cream)
        const pk_ = j >= 1 ? sstep(sideK, 0.45, 0.95) * K.pale : 0, pale = C.pale, br = (0.62 + 0.38 * Math.max(kl, lm * 0.7)) * K.dim;
        pc[o3] = lerp(lerp(lerp(c0.r, pale.r, pk_), c1.r, kk), lc.r, lm * 0.5) * br; pc[o3 + 1] = lerp(lerp(lerp(c0.g, pale.g, pk_), c1.g, kk), lc.g, lm * 0.5) * br; pc[o3 + 2] = lerp(lerp(lerp(c0.b, pale.b, pk_), c1.b, kk), lc.b, lm * 0.5) * br;
        px[n] = x; py[n] = y; pz[n] = z; sx[n] = sw * r * (j === 0 ? Math.min(wide, 1.15) : j < 3 ? wide : 1); sy[n] = sh * r * (j < 3 ? flat : 1);
        // (as a puff thins, its touches go before its body: none is left hanging in the air)
        pk[n] = cell; pa[n] = al * solid * (j >= 3 ? Math.min(1, al * 1.7) : 1) * (j === NK - 1 ? kk : 1); pr[n] = rot;
        if (pa[n] >= 0.012) n++;      // (within a puff the haze first, then the lumps, then the touches; a card with nothing in it is not drawn at all)
      }
      if (n > n0) { gN[ng] = n - n0; ng++; }
    },
    end() {
      // (an insertion sort of the puffs by how far they are: a few dozen of them, so it costs nothing, and makes nothing)
      for (let i = 0; i < ng; i++) { const d = gD[i]; let j = i - 1; while (j >= 0 && gD[gO[j]] < d) { gO[j + 1] = gO[j]; j--; } gO[j + 1] = i; }
      const M = mesh.instanceMatrix.array, AI = aInfo.array, AC = aCol.array; let q = 0;
      for (let g = 0; g < ng; g++) for (let i = gS[gO[g]], e = i + gN[gO[g]]; i < e; i++, q++) {
        const m = q * 16;
        M[m] = sx[i]; M[m + 1] = 0; M[m + 2] = 0; M[m + 3] = 0; M[m + 4] = 0; M[m + 5] = sy[i]; M[m + 6] = 0; M[m + 7] = 0; M[m + 8] = 0; M[m + 9] = 0; M[m + 10] = 1; M[m + 11] = 0;
        M[m + 12] = px[i]; M[m + 13] = py[i]; M[m + 14] = pz[i]; M[m + 15] = 1;
        AI[q * 3] = pk[i]; AI[q * 3 + 1] = pa[i]; AI[q * 3 + 2] = pr[i];
        AC[q * 3] = pc[i * 3]; AC[q * 3 + 1] = pc[i * 3 + 1]; AC[q * 3 + 2] = pc[i * 3 + 2];
      }
      mesh.count = n; mesh.visible = n > 0;
      mesh.instanceMatrix.needsUpdate = true; aInfo.needsUpdate = true; aCol.needsUpdate = true;
      return n;
    },
  };
  return S;
}
