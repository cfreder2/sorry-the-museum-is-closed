// Out of Tosa Mitsuoki's Autumn Maples with Poem Slips (Gallery 109): one poem slip, come untied.
// The white one with the band of blue water at its head and the gold at its foot, as so many of his are: plainly a
// slip of paper, and pale enough to be seen across a dark room. It does not ride the air as Monet's parasol does: it
// is a strip of paper, and it goes as paper goes. A draught picks it up off the floor and bowls it along broadside,
// knee high, turning over and over on its own length, pale face and dark back by turns, bowed like a sheet in the
// air, its bit of string flying from its head; the draught drops, and it sinks and lays itself out on the floor,
// always face up, its foot curled up off the boards the way paper that has hung a long time curls, the dark of its
// back showing under the curl. A few of the maple's leaves go where it goes: they are swept along behind it, each
// time it settles they come down after it one by one, spinning, and lie round it, and now and then one is left lying
// where it has been, so that it can be followed. A robot's lamp on it and the air is still: it lies where it is in
// the light, and goes home in small flat touches of his white, blue, gold and red.
// Nothing is written on it (the show's slips are blank: the poems on his are real ones, and are not ours to write).
// It keeps under knee height, far below every picture.
//
// One draw call: the slip (a face and a back), its string, the leaves that go with it and the ones it leaves behind,
// in the show's own painted texture.

import * as THREE from 'three';
import { escapeFor, paint, CELL, TAU } from './kit.js';
import { mapleAtlas, CELLS as MC, LOOSE_FACE, LEAF_HUES } from '../life/127644-autumn-maples.js';
import { rng } from '../paintlife.js';
import { LOWMEM as LOW } from '../budget.js';

const ROWS = 10, LEN = 0.72, WID = 0.118, STR = 4;      // the slip's pieces along its length; its size (twice the show's, out on the floor); its string's pieces
const N_LEAF = LOW ? 3 : 6, N_LEFT = LOW ? 4 : 8;       // the leaves that go with it; and the ones left lying where it has been
const FLY_H = 0.36, LIE = 0.014, LEFT_LIFE = 11;
const sm = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const cross = (o, a, b) => { const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0]; o[0] = x; o[1] = y; o[2] = z; return o; };
const nrm = o => { const l = Math.hypot(o[0], o[1], o[2]) || 1; o[0] /= l; o[1] /= l; o[2] /= l; return o; };
const _t = [0, 0, 0], _s = [0, 0, 0], _n = [0, 0, 0], _b = [0, 0, 0], _f = [0, 0, 0], _c = [0, 0, 0], _a = [0, 0, 0];
const CORNER = [-1, -1, -1, 1, 1, 1, 1, -1];      // a leaf's four corners: along it, across it
const HUES = ['#f0e3d0', '#f0e3d0', '#e9dcc6', '#8da3ac', '#d8a653', '#625a52', '#c54225', '#d96f35'];

// The kit's paint, on the show's texture: it glows a little in the paper's own colours (not in white, which would bleach them).
function slipPaint() {
  const m = paint({ glow: 0.46, rough: 0.93, map: mapleAtlas() }), was = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { was.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('totalEmissiveRadiance *= vColor.rgb;', 'totalEmissiveRadiance *= diffuseColor.rgb;'); };
  m.customProgramCacheKey = () => 'escapepaint-slip';
  return m;
}

escapeFor(127644, {
  name: 'the poem slip', tag: 'POEM SLIP',
  line: 'A poem slip has come untied.',
  back: 'The slip is back on its bough.',
  count: 1, speed: 0.85, herd: 1.5, radius: 1.0, height: 0.7, need: 0.5, rest: [3, 7], react: 'still', hold: 1.8, shade: 1.6, chips: 20,
  colors: HUES,
  // his touch is flat and exact: small plain dabs, laid square to the way they go
  mark: { cell: CELL.dab, w: [0.022, 0.034], long: [1.1, 1.6], turn: 0, jit: 0.5 },
  parts(E) { const B = E.build; return [{ x: E.x, y: E.y + Math.max(0.06, B.ch || 0.06), z: E.z, r: 0.34, ry: 0.08 + 0.5 * (B.ch || 0) }]; },

  async build(E, L, { group, pal }) {
    const B = E.build, R = B.R = rng(127644 + 7), col = (h, k = 0.18) => (pal ? pal.near(h, k) : new THREE.Color(h));
    const pos = [], nor = [], colr = [], uvs = [], idx = [];
    const vert = (c, u, v) => { pos.push(0, 0, 0); nor.push(0, 1, 0); colr.push(c.r, c.g, c.b); uvs.push(u, v); return pos.length / 3 - 1; };
    const strip = (rows, cell, c, flip = false) => { const v0 = pos.length / 3; for (let i = 0; i <= rows; i++) { const v = cell[1] + (cell[3] - cell[1]) * i / rows; vert(c, cell[0], v); vert(c, cell[2], v); } for (let i = 0; i < rows; i++) { const a = v0 + i * 2, b = a + 1, d = a + 2, e = a + 3; if (flip) idx.push(a, d, b, b, d, e); else idx.push(a, b, d, b, e, d); } return v0; };
    const quad = (cell, c0, c1) => { const v0 = vert(c0, cell[0], cell[3]); vert(c0, cell[2], cell[3]); vert(c1, cell[2], cell[1]); vert(c1, cell[0], cell[1]); idx.push(v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3); return v0; };
    const white = new THREE.Color(1, 1, 1);
    B.vf = strip(ROWS, MC.slip(LOOSE_FACE), white); B.vb = strip(ROWS, MC.back, white, true); B.vs = strip(STR, MC.solid, col('#f1e8d6'));
    const leaf = i => { const h = LEAF_HUES[(i * 2 + 1) % LEAF_HUES.length]; return quad(MC.leaf(i % 3), col(h[0], 0.2), col(h[1], 0.2)); };
    B.leaf = Array.from({ length: N_LEAF }, (_, i) => ({ v0: leaf(i), size: 0.13 + 0.05 * R(), x: 0, z: 0, f: 0, yaw: R() * TAU, spin: (4 + 4 * R()) * (i % 2 ? -1 : 1), lift: 0.14 + 0.3 * R(), rate: 1.3 + 1.2 * R(), back: 0.25 + 0.5 * R(), side: (R() - 0.5) * 0.9, tilt: 0.08 + 0.2 * R(), az: R() * TAU, ph: R() * TAU, set: false }));
    B.left = Array.from({ length: N_LEFT }, (_, i) => ({ v0: leaf(i + 1), size: 0.12 + 0.05 * R(), x: 0, z: 0, age: LEFT_LIFE, yaw: 0, tilt: 0.1, az: 0 }));
    const geo = B.geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(B.pos = new Float32Array(pos), 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('normal', new THREE.BufferAttribute(B.nor = new Float32Array(nor), 3).setUsage(THREE.DynamicDrawUsage));
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(colr), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uvs), 2)); geo.setIndex(idx);
    const m = B.mesh = new THREE.Mesh(geo, slipPaint()); m.frustumCulled = false; group.add(m);
    B.f = 0; B.head = E.yaw; B.ax = E.yaw + 1.2; B.roll = 0; B.ph = 0; B.ch = LIE; B.gone = 0; B.next = 0; B.lastX = E.x; B.lastZ = E.z;
    B.px = new Float32Array(ROWS + 1); B.py = new Float32Array(ROWS + 1); B.pz = new Float32Array(ROWS + 1);
    B.hues = HUES.map(h => new THREE.Color(h));
  },

  // A leaf, laid in the mesh: its middle (from where the slip is), which way its face looks and its tip points, its size.
  card(B, v0, x, y, z, size) {
    const P = B.pos, N = B.nor, h = size / 2; cross(_b, _a, _n); let o = v0 * 3;
    for (let i = 0; i < 8; i += 2) { const qa = CORNER[i] * h, qb = CORNER[i + 1] * h; P[o] = x + _a[0] * qa + _b[0] * qb; P[o + 1] = Math.max(0.006, y + _a[1] * qa + _b[1] * qb); P[o + 2] = z + _a[2] * qa + _b[2] * qb; N[o] = _n[0]; N[o + 1] = _n[1]; N[o + 2] = _n[2]; o += 3; }
  },

  pose(E, dt, k) {
    const B = E.build, P = B.pos, N = B.nor, t = E.t, calm = E.calm, lit = E.lit > 0.02, going = E.state === 'going';
    // (what it comes apart into is what it is painted in: the kit reads the mesh's own colours, and the paper's are in its texture)
    if (E.hues !== B.hues) E.hues = B.hues;
    // up on the draught while it is going anywhere; down when the draught drops, or a lamp is on it
    const fly = E.v > 0.05 && !lit && !going ? 1 : 0;
    B.f += (fly - B.f) * Math.min(1, dt * (fly ? 1.7 : 0.9)); const f = sm(B.f);
    if (E.v > 0.05) B.head += wrap(E.yaw - B.head) * Math.min(1, dt * 2.2);
    B.ph += dt * (calm ? 0.8 : 4.2) * (0.25 + 0.75 * f);
    // it goes broadside, more or less: its length across the way it is blown, swinging about as it goes
    B.ax += wrap(B.head + 1.3 + (calm ? 0.2 : 0.45) * Math.sin(t * 0.8) - B.ax) * Math.min(1, dt * 2) * f;
    // turning over on its own length as it goes; laid flat, always face up, as it comes down
    const flat = Math.round(B.roll / TAU) * TAU;
    // (it lingers face up and is quickly over its back: the pale face is what is seen across a room)
    B.roll += dt * (calm ? 1.0 : 3.4 + (E.led > 0 ? 0.9 : 0)) * (1 - 0.68 * Math.cos(B.roll)) * f + (flat - B.roll) * Math.min(1, dt * 3.5) * (1 - f);
    const au = Math.sin(B.ax), az = Math.cos(B.ax), sx = az, sz = -au;      // along its length; and across it
    // its middle line, head to foot: bowed in the air; or lying on the floor, its foot curled up off it
    const amp = (calm ? 0.02 : 0.045) * f, h0 = LIE + (FLY_H + (calm ? 0 : 0.06 * Math.sin(t * 1.7)) - LIE) * f, bow = (0.09 + (calm ? 0 : 0.05 * Math.sin(t * 2.3))) * f;
    const stir = going ? 0.4 : calm ? 0.6 : 0.75 + 0.25 * Math.sin(t * 0.9 + 1);      // (lying: a breath under its foot, now and then)
    for (let i = 0; i <= ROWS; i++) {
      const s = i / ROWS, c = sm((s - 0.58) / 0.42), curl = (1 - f) * c, a = (0.5 - s) * LEN + 0.11 * curl * curl * stir, e = 2 * s - 1;
      B.px[i] = au * a; B.pz[i] = az * a;
      B.py[i] = h0 + bow * (e * e - 0.4) + amp * Math.sin(TAU * 1.1 * s - B.ph) + (1 - f) * (0.15 * Math.pow(c, 1.5) * stir + 0.012 * Math.max(0, 1 - s * 8));
    }
    const cam = k.G.camera.position, cx = cam.x - E.x, cy = cam.y - E.y, cz = cam.z - E.z;
    for (let i = 0; i <= ROWS; i++) {
      const s = i / ROWS, i0 = Math.max(0, i - 1), i1 = Math.min(ROWS, i + 1);
      _t[0] = B.px[i1] - B.px[i0]; _t[1] = B.py[i1] - B.py[i0]; _t[2] = B.pz[i1] - B.pz[i0]; nrm(_t);
      _s[0] = sx; _s[1] = 0; _s[2] = sz; cross(_n, _s, _t); nrm(_n); if (_n[1] < 0) { _n[0] = -_n[0]; _n[1] = -_n[1]; _n[2] = -_n[2]; }      // up from it, as it lies
      cross(_s, _t, _n); nrm(_s);
      const ro = B.roll + (calm ? 0.2 : 0.7) * f * (s - 0.5) * Math.sin(t * 1.3), cs = Math.cos(ro), sn = Math.sin(ro);
      _f[0] = _n[0] * cs + _s[0] * sn; _f[1] = _n[1] * cs + _s[1] * sn; _f[2] = _n[2] * cs + _s[2] * sn;      // the way its face looks
      nrm(cross(_b, _t, _f));
      const hw = WID / 2, a = (B.vf + i * 2) * 3, b = (B.vb + i * 2) * 3, e = 0.0012, x = B.px[i], y = Math.max(LIE, B.py[i]), z = B.pz[i];
      P[a] = x - _b[0] * hw; P[a + 1] = Math.max(0.006, y - _b[1] * hw); P[a + 2] = z - _b[2] * hw; P[a + 3] = x + _b[0] * hw; P[a + 4] = Math.max(0.006, y + _b[1] * hw); P[a + 5] = z + _b[2] * hw;
      N[a] = N[a + 3] = _f[0]; N[a + 1] = N[a + 4] = _f[1]; N[a + 2] = N[a + 5] = _f[2];
      P[b] = P[a] - _f[0] * e; P[b + 1] = P[a + 1] - _f[1] * e; P[b + 2] = P[a + 2] - _f[2] * e; P[b + 3] = P[a + 3] - _f[0] * e; P[b + 4] = P[a + 4] - _f[1] * e; P[b + 5] = P[a + 5] - _f[2] * e;
      N[b] = N[b + 3] = -_f[0]; N[b + 1] = N[b + 4] = -_f[1]; N[b + 2] = N[b + 5] = -_f[2];
    }
    B.ch = B.py[ROWS >> 1];
    // its string, from its head: a thread that faces the eye
    for (let i = 0; i <= STR; i++) {
      const q = i / STR, d = 0.2 * q, wv = (calm ? 0.005 : 0.02) * Math.sin(TAU * q * 1.2 - B.ph * 1.3) * q;
      const x = B.px[0] + au * d + sx * (wv + 0.05 * q * q * (1 - f)), z = B.pz[0] + az * d + sz * (wv + 0.05 * q * q * (1 - f)), y = Math.max(0.008, B.py[0] + (0.03 * Math.sin(q * 3.1) - 0.07 * q * q) * f - 0.012 * q * (1 - f));
      _t[0] = au; _t[1] = 0; _t[2] = az; _c[0] = cx - x; _c[1] = cy - y; _c[2] = cz - z; nrm(_c); nrm(cross(_s, _t, _c)); const w = 0.0042, a = (B.vs + i * 2) * 3;
      P[a] = x - _s[0] * w; P[a + 1] = y - _s[1] * w; P[a + 2] = z - _s[2] * w; P[a + 3] = x + _s[0] * w; P[a + 4] = y + _s[1] * w; P[a + 5] = z + _s[2] * w;
      N[a] = N[a + 3] = _c[0]; N[a + 1] = N[a + 4] = _c[1]; N[a + 2] = N[a + 5] = _c[2];
    }
    // the leaves that go with it: swept along behind, and spinning down after it when it settles
    const du = Math.sin(B.head), dz = Math.cos(B.head), hx = dz, hz = -du;
    for (let i = 0; i < B.leaf.length; i++) {
      const q = B.leaf[i], wx = E.x - du * q.back + hx * q.side, wz = E.z - dz * q.back + hz * q.side;
      if (!q.set) { q.x = wx; q.z = wz; q.set = true; }
      const fl = going ? 0 : fly; q.f += (fl - q.f) * Math.min(1, dt * (fl ? q.rate : 0.35 * q.rate));
      const lf = sm(q.f), air = lf > 0.02 ? 1 : 0;
      if (air) { const r = Math.min(1, dt * (1.6 + q.rate) * (0.6 + lf)); q.x += (wx - q.x) * r; q.z += (wz - q.z) * r; q.yaw += dt * q.spin * (calm ? 0.5 : 1) * (0.35 + 0.65 * lf); }
      const sway = (calm ? 0.01 : 0.035) * lf * Math.sin(t * 2.3 + q.ph), y = LIE + 0.45 * q.size * Math.sin(q.tilt) + q.lift * lf * (0.8 + (calm ? 0 : 0.2 * Math.sin(t * 3.1 + q.ph)));
      const tl = q.tilt + 0.5 * lf, an = q.az + (air ? q.yaw * 0.6 : 0);
      _n[0] = Math.sin(tl) * Math.cos(an); _n[1] = Math.cos(tl); _n[2] = Math.sin(tl) * Math.sin(an);
      _a[0] = Math.cos(q.yaw); _a[1] = 0; _a[2] = Math.sin(q.yaw); { const d = _a[0] * _n[0] + _a[1] * _n[1] + _a[2] * _n[2]; _a[0] -= _n[0] * d; _a[1] -= _n[1] * d; _a[2] -= _n[2] * d; nrm(_a); }
      this.card(B, q.v0, q.x - E.x + hx * sway, y, q.z - E.z + hz * sway, q.size);
    }
    // and the ones it leaves lying where it has been, one every metre or so: each lies a while, and is gone
    const gone = Math.hypot(E.x - B.lastX, E.z - B.lastZ); B.lastX = E.x; B.lastZ = E.z;
    if (gone < 2 && fly) { B.gone += gone; if (B.gone > 1.05) { B.gone = 0; const q = B.left[B.next], from = B.leaf[B.next % B.leaf.length]; B.next = (B.next + 1) % B.left.length; q.x = from.x; q.z = from.z; q.age = 0; q.yaw = Math.random() * TAU; q.az = Math.random() * TAU; q.tilt = 0.06 + 0.22 * Math.random(); } }
    for (let i = 0; i < B.left.length; i++) {
      const q = B.left[i]; q.age += dt * (going ? 4 : 1);
      const far = Math.hypot(q.x - E.x, q.z - E.z) > 7, on = q.age >= LEFT_LIFE || far ? 0 : sm(q.age / 0.5) * sm((LEFT_LIFE - q.age) / 1.5);
      _n[0] = Math.sin(q.tilt) * Math.cos(q.az); _n[1] = Math.cos(q.tilt); _n[2] = Math.sin(q.tilt) * Math.sin(q.az);
      _a[0] = Math.cos(q.yaw); _a[1] = 0; _a[2] = Math.sin(q.yaw); { const d = _a[0] * _n[0] + _a[2] * _n[2]; _a[0] -= _n[0] * d; _a[1] -= _n[1] * d; _a[2] -= _n[2] * d; nrm(_a); }
      this.card(B, q.v0, on ? q.x - E.x : 0, LIE + 0.45 * q.size * Math.sin(q.tilt), on ? q.z - E.z : 0, q.size * on);
    }
    B.geo.attributes.position.needsUpdate = true; B.geo.attributes.normal.needsUpdate = true;
  },
  onPlace(E) { const B = E.build; if (B && B.leaf) { for (const q of B.leaf) q.set = false; for (const q of B.left) q.age = LEFT_LIFE; B.lastX = E.x; B.lastZ = E.z; } },

  // The show, while it is out: that slip's long string hangs empty on the bough.
  hide(L, Sp) { if (Sp.dropSlip && Sp.LOOSE >= 0) Sp.dropSlip(Sp.LOOSE); },

  // paper, moving
  voice(E, k, vol) { if (E.v > 0.05) k.synth.noise(0.5, { vol: 0.012 * vol, lp: 4200 }); },
});
