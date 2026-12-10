#!/usr/bin/env node
// Texture pop: two faces of different looks drawn in one plane, overlapping. The depth buffer cannot tell them apart (no
// depth trick can: they are at the same depth), so which one shows changes from pixel to pixel as the camera moves. This
// finds them before the owner does.
//
//   node tools/dev/zfight.mjs [--port 9161] [--at sl9,lab,space,landed,opened] [--baseline] [--shots 8 [--shots-dir d]]
//                             [--all-hits] [--nobake] [--area 2] [--frac 0.1] [--gap 1.5] [--flat 0.25] [--deg 1] [--reach 0.5]
//                             [--probe x,y,z;...] [--out data/zfight.json] [--base tools/dev/zfight-baseline.json]
//
// Serve the game first (python3 tools/dev/serve.py 9161 .). It boots the game headless with ?audit (the fit-out keeps its
// vertices after upload) and ?zfight (src/furnish.js tags each run of a batch's vertices with the room, recipe and item that
// drew it), and keeps, for every mesh, where in src/ it was made (a stack taken in THREE.Mesh's constructor). Then, in the
// page, every triangle of every shown mesh, in world space:
//   * what a batch (src/bake.js) draws is looked at as its pieces, which stay in the scene, so each keeps its own name; the
//     fit-out's chunks (shown only near the camera) and the park's big features (built hidden until the toy comes near) are
//     looked at as shown; in the voyage, its own scenes too;
//   * skipped: anything drawn with a polygon offset, without depth writes or depth test, or wireframe (a decal or a glow
//     laid over something on purpose), and triangles under --area (they cannot overlap by more);
//   * filed by plane (the normal to 0.05, the plane's distance to 5 mm, each filed in the next bin too when near an edge),
//     then swept in each plane for pairs whose 2-D bounds overlap.
// A pair FIGHTS when the normals are within --deg (1°); both are seen from one side (back to back counts only if one is
// double-sided); they overlap by more than --area (2 cm²) and --frac (10 %) of the smaller; the planes are within --flat
// (0.25 mm) at the overlap, or within --gap (1.5 mm) and the overlap is still 3 pixels across at the distance where the
// depth buffer stops telling them apart (24 bits, the camera's near plane: about z² / 500 000 m); and they LOOK different:
// another material type, colour (the material's times the vertex colour: a batch carries many colours), glow, roughness,
// metalness or texture (or the same texture laid on differently). Not a fight: the same look over the same look, and one
// mesh's very same triangle twice (it comes out the same every frame).
// And it must be SEEN: from the middle of the overlap, rays go out toward wherever an eye could be (along the normal, and 45°
// off it four ways, to 5 m). A ray is stopped if, walking out along it, it comes out of more faces than it went into (the
// overlap is inside something closed: a picture's back against its board, the inside of a train), if the first face it meets
// is within --reach (0.5 m: a nook no eye gets into), if it looks down from a floor or the ground (src/plan.js groundAt), or
// if nowhere along it before that first face is somewhere an eye can be (in a room or a duct, or out of doors above the
// street and outside the building's mass). Stopped every way, the overlap is buried: counted, not listed.
// Hits are grouped by room (the plan; else "outside" and the 24 m square) and by the two things that fight, with where
// (the biggest overlap, the bounds of all of them), how much, the two meshes' names, materials and colours, the source
// (the furnish tag, or the first frames in src/ of where the mesh was made) and the biggest pair's two triangles.
// --probe prints each ray's verdict for hits near the points given, to see why something is or is not listed.
//
// The world is looked at as it is after a plain boot (?mode=explore&saved&noopen, some 30 s); --at also boots each of
// src/devstart.js's jumps listed and looks again, for what only exists there (some 35 s each).
//
// Writes data/zfight.json (not kept). With --baseline, also tools/dev/zfight-baseline.json: the hits as they are now. Without
// it, the run fails (exit 1) only on a hit that is not in the baseline (a hit is its room, its two things and where it is to
// half a metre). --shots N: a screenshot of each of the N biggest hits in each view. Puppeteer: the copy inside mermaid-cli,
// or $PUPPETEER. tools/systems_check.mjs --zfight runs it after its own check.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..', '..');
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args[i + 1]; }, has = n => args.includes('--' + n);
const port = opt('port', 9161), ats = String(opt('at', '')).split(',').filter(Boolean), SHOTS = +opt('shots', 0);
const OUT = path.resolve(ROOT, opt('out', 'data/zfight.json')), BASE = path.resolve(ROOT, opt('base', 'tools/dev/zfight-baseline.json'));
const P = { probe: opt('probe') ? opt('probe').split(';').map(q => q.split(',').map(Number)) : null, area: +opt('area', 2) / 1e4, frac: +opt('frac', 0.1), gap: +opt('gap', 1.5) / 1000, flat: +opt('flat', 0.25) / 1000, deg: +opt('deg', 1), reach: +opt('reach', 0.5), budget: +opt('budget', 90) };
const PUP = process.env.PUPPETEER || '/Users/cfreder2/.nvm/versions/node/v24.10.0/lib/node_modules/@mermaid-js/mermaid-cli/node_modules/puppeteer/lib/esm/puppeteer/puppeteer.js';
const puppeteer = (await import(PUP)).default;
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---- in the page, before the game: where each mesh was made ----
function hook() {
  addEventListener('DOMContentLoaded', () => import('/vendor/three.module.min.js').then(T => {
    const p = T.Mesh.prototype, f = p.updateMorphTargets;      // (called by Mesh's constructor, after the geometry and material are set)
    p.updateMorphTargets = function () { const L = Error.stackTraceLimit; Error.stackTraceLimit = 14; const e = {}; Error.captureStackTrace(e); Error.stackTraceLimit = L; this.__zfMade = e; return f.apply(this, arguments); };
  }));
}

// ---- in the page: the scan ----
async function scan(P) {
  const THREE = await import('/vendor/three.module.min.js'), G = window.__ah, t0 = performance.now();
  const scene = G.scene, roots = G.voyage ? [null, G.voyage.near, G.voyage.sky].filter((r, i) => !i || r) : [scene];      // (the voyage draws scenes of its own, and not the museum's: what is left in that, the knockables piled up out of the way, is not drawn)
  for (const r of roots) if (r) r.updateMatrixWorld(true);
  const each = fn => { for (const r of roots) if (r) r.traverse(fn); };
  const away = new Set(); for (const r of roots.slice(1)) if (r) r.traverse(o => away.add(o));      // (what the voyage draws: no room of the museum's)
  const fit = new Set(G.museum && G.museum.fitout ? G.museum.fitout.chunks.map(c => c.mesh) : []);
  const tags = globalThis.__zfFitTags;
  const toy = new Set(); for (const v of [G.car, G.drone, G.vehicle && G.vehicle.group]) { const g = v && (v.group || v); if (g && g.traverse) g.traverse(o => toy.add(o)); }
  // the meshes, and why some are not looked at
  const meshes = [], skipped = {}; const skip = k => { skipped[k] = (skipped[k] || 0) + 1; };
  // the park's big features are built hidden and shown when the toy first comes near (src/features.js k.ready, _unseen): looked at as shown
  const unseen = new Set(); if (G.features && G.features.unseenNear) each(o => { if (o.visible || !o.isGroup || unseen.size > 200) return; const b = new THREE.Box3().setFromObject(o, true); if (b.isEmpty()) return; const c = b.getCenter(new THREE.Vector3()); for (const g of G.features.unseenNear({ x: c.x, y: c.y, z: c.z })) unseen.add(g); });
  const shown = o => { for (let q = o; q; q = q.parent) if (!q.visible && !fit.has(q) && !unseen.has(q)) return false; return true; };
  each(o => {
    if (!o.isMesh) return;
    if (o.userData.batch) return skip('batch (its pieces are looked at)');
    if (o.isSkinnedMesh) return skip('skinned');
    if (toy.has(o)) return skip('the toy');
    if (!shown(o)) return skip('hidden');
    const g = o.geometry, pos = g && g.attributes.position;
    if (!pos || !(pos.array || (pos.data && pos.data.array)) || (g.index && !g.index.array)) return skip('vertices let go');
    meshes.push(o);
  });
  const usable = m => m && m.visible !== false && m.depthWrite !== false && m.depthTest !== false && m.colorWrite !== false && !m.polygonOffset && !m.wireframe;
  const hex = c => '#' + c.getHexString();
  // a look: everything that makes a face come out a different colour (the vertex colour is added per triangle)
  const lookKey = m => [m.type, m.color ? m.color.getHex() : '', m.emissive ? m.emissive.getHex() + '*' + (+(m.emissiveIntensity ?? 1).toFixed(3)) : '', m.roughness != null ? m.roughness.toFixed(2) : '', m.metalness != null ? m.metalness.toFixed(2) : '', m.map ? m.map.uuid : '', m.emissiveMap ? m.emissiveMap.uuid : '', m.normalMap ? m.normalMap.uuid : '', m.isShaderMaterial ? m.uuid : '', m.opacity !== 1 && m.transparent ? m.opacity.toFixed(2) : '', m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile ? String(m.customProgramCacheKey ? m.customProgramCacheKey() : '').slice(0, 60) : ''].join('|');
  const looks = new Map(), lookList = []; const lookId = k => { let i = looks.get(k); if (i == null) { looks.set(k, i = lookList.length); lookList.push(k); } return i; };
  // triangles, in typed arrays: 9 coordinates, the normal (unit), the plane's offset, the area; the mesh, the instance, the first index; the look; which sides show
  let cap = 1 << 20, n = 0;
  let X = new Float32Array(cap * 9), NN = new Float32Array(cap * 3), D = new Float64Array(cap), AR = new Float32Array(cap), MI = new Int32Array(cap), TI = new Int32Array(cap), LK = new Int32Array(cap), SD = new Uint8Array(cap), MT = new Int32Array(cap);
  const grow = () => { cap *= 2; const r = (A, C) => { const b = new C(cap * (A.length / (cap / 2))); b.set(A); return b; }; X = r(X, Float32Array); NN = r(NN, Float32Array); D = r(D, Float64Array); AR = r(AR, Float32Array); MI = r(MI, Int32Array); TI = r(TI, Int32Array); LK = r(LK, Int32Array); SD = r(SD, Uint8Array); MT = r(MT, Int32Array); };
  const VKB = new Map(), VCP = new Map();      // (triangles with vertex colour: their look without it, and the colour, for the near-enough test below)
  const mats = [], matIx = new Map(); const matId = m => { let i = matIx.get(m); if (i == null) { matIx.set(m, i = mats.length); mats.push(m); } return i; };
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), E1 = new THREE.Vector3(), E2 = new THREE.Vector3(), Nv = new THREE.Vector3(), M = new THREE.Matrix4(), IM = new THREE.Matrix4();
  const insts = [];      // [mesh index, instance] for each (mesh, instance) looked at
  let small = 0, notDrawn = 0;
  for (let mi = 0; mi < meshes.length; mi++) {
    const o = meshes[mi], g = o.geometry, pos = g.attributes.position, idx = g.index, col = g.attributes.color;
    const ms = Array.isArray(o.material) ? o.material : [o.material];
    const count = idx ? idx.count : pos.count, dr = g.drawRange, s0 = dr.start, s1 = Math.min(count, dr.start + dr.count);
    const groups = g.groups.length ? g.groups : [{ start: 0, count, materialIndex: 0 }];
    const ni = o.isInstancedMesh ? o.count : 1;
    for (let k = 0; k < ni; k++) {
      if (o.isInstancedMesh) { o.getMatrixAt(k, IM); M.multiplyMatrices(o.matrixWorld, IM); } else M.copy(o.matrixWorld);
      const flip = M.determinant() < 0, ii = insts.length; insts.push([mi, k]);
      for (const gr of groups) {
        const mat = ms[gr.materialIndex || 0]; if (!usable(mat)) { notDrawn++; continue; }
        const mk = lookKey(mat), vc = mat.vertexColors && col && col.array, sides = mat.side === THREE.DoubleSide ? 3 : mat.side === THREE.BackSide ? 2 : 1, mid = matId(mat);
        const a0 = Math.max(s0, gr.start), a1 = Math.min(s1, gr.start + gr.count);
        for (let i = a0; i + 2 < a1; i += 3) {
          const a = idx ? idx.getX(i) : i, b = idx ? idx.getX(i + 1) : i + 1, c = idx ? idx.getX(i + 2) : i + 2;
          A.fromBufferAttribute(pos, a).applyMatrix4(M); B.fromBufferAttribute(pos, flip ? c : b).applyMatrix4(M); C.fromBufferAttribute(pos, flip ? b : c).applyMatrix4(M);
          E1.subVectors(B, A); E2.subVectors(C, A); Nv.crossVectors(E1, E2); const ar = Nv.length() / 2;
          if (!(ar >= P.area)) { small++; continue; }
          Nv.multiplyScalar(0.5 / ar);
          if (n >= cap) grow();
          const q = n * 9; X[q] = A.x; X[q + 1] = A.y; X[q + 2] = A.z; X[q + 3] = B.x; X[q + 4] = B.y; X[q + 5] = B.z; X[q + 6] = C.x; X[q + 7] = C.y; X[q + 8] = C.z;
          NN[n * 3] = Nv.x; NN[n * 3 + 1] = Nv.y; NN[n * 3 + 2] = Nv.z; D[n] = Nv.x * A.x + Nv.y * A.y + Nv.z * A.z; AR[n] = ar;
          MI[n] = ii; TI[n] = i; SD[n] = sides; MT[n] = mid;
          let ck = '';
          if (vc) { const r = (col.getX(a) + col.getX(b) + col.getX(c)) / 3, gg = (col.getY(a) + col.getY(b) + col.getY(c)) / 3, bb = (col.getZ(a) + col.getZ(b) + col.getZ(c)) / 3; ck = '|v' + Math.round(r * 255) + ',' + Math.round(gg * 255) + ',' + Math.round(bb * 255); VKB.set(n, lookId(mk)); VCP.set(n, [Math.round(r * 255), Math.round(gg * 255), Math.round(bb * 255)]); }
          LK[n] = lookId(mk + ck); n++;
        }
      }
    }
  }
  const tCollect = performance.now() - t0;
  // ---- filed by plane: the normal turned to face its biggest axis' + way (so that back-to-back faces share a bin), to 0.05; the offset to 5 mm ----
  const NS = 0.05, DS = 0.005, NT = Math.sin(P.deg * Math.PI / 180), cosT = Math.cos(P.deg * Math.PI / 180);
  const bins = new Map();
  const put = (key, t) => { let l = bins.get(key); if (!l) bins.set(key, l = []); l.push(t); };
  for (let t = 0; t < n; t++) {
    let x = NN[t * 3], y = NN[t * 3 + 1], z = NN[t * 3 + 2], d = D[t];
    const ax = Math.abs(x), ay = Math.abs(y), az = Math.abs(z), big = ax >= ay && ax >= az ? x : ay >= az ? y : z;
    if (big < 0) { x = -x; y = -y; z = -z; d = -d; }
    const opts = v => { const f = v / NS, r = Math.round(f), o = [r]; if (Math.abs(f - r) > 0.5 - NT / NS) o.push(f > r ? r + 1 : r - 1); return o; };
    const od = (() => { const f = d / DS, r = Math.round(f), o = [r]; if (Math.abs(f - r) > 0.5 - P.gap / DS) o.push(f > r ? r + 1 : r - 1); return o; })();
    for (const qx of opts(x)) for (const qy of opts(y)) for (const qz of opts(z)) for (const qd of od) put(qx + ',' + qy + ',' + qz + ',' + qd, t);
  }
  // ---- in each plane, a sweep over the 2-D bounds ----
  const area2 = Q => { let s = 0; for (let i = 0; i < Q.length; i++) { const p = Q[i], r = Q[(i + 1) % Q.length]; s += p[0] * r[1] - r[0] * p[1]; } return s / 2; };
  const clip = (subject, win) => {      // (both convex; the polygon left, or [])
    let out = subject; const ccw = area2(win) > 0 ? 1 : -1;
    for (let i = 0; i < win.length && out.length; i++) {
      const a = win[i], b = win[(i + 1) % win.length], inp = out; out = [];
      const side = q => ccw * ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]));
      for (let j = 0; j < inp.length; j++) {
        const p = inp[j], q = inp[(j + 1) % inp.length], sp = side(p), sq = side(q);
        if (sp >= 0) out.push(p);
        if ((sp >= 0) !== (sq >= 0)) { const u = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]); }
      }
    }
    return out.length >= 3 ? out : [];
  };
  const uvOf = (t, P3) => {      // the texture coordinate at a world point of triangle t (null if it has none)
    const [mi, k] = insts[MI[t]], o = meshes[mi], uv = o.geometry.attributes.uv; if (!uv || !(uv.array || (uv.data && uv.data.array))) return null;
    const g = o.geometry, idx = g.index, i = TI[t], a = idx ? idx.getX(i) : i, b = idx ? idx.getX(i + 1) : i + 1, c = idx ? idx.getX(i + 2) : i + 2;
    const q = t * 9, v0 = [X[q + 3] - X[q], X[q + 4] - X[q + 1], X[q + 5] - X[q + 2]], v1 = [X[q + 6] - X[q], X[q + 7] - X[q + 1], X[q + 8] - X[q + 2]], v2 = [P3[0] - X[q], P3[1] - X[q + 1], P3[2] - X[q + 2]];
    const dt = (p, r) => p[0] * r[0] + p[1] * r[1] + p[2] * r[2], d00 = dt(v0, v0), d01 = dt(v0, v1), d11 = dt(v1, v1), d20 = dt(v2, v0), d21 = dt(v2, v1), den = d00 * d11 - d01 * d01; if (!den) return null;
    let l1 = (d11 * d20 - d01 * d21) / den, l2 = (d00 * d21 - d01 * d20) / den; const fl = (() => { const M2 = new THREE.Matrix4(); if (o.isInstancedMesh) { o.getMatrixAt(k, M2); M2.premultiply(o.matrixWorld); } else M2.copy(o.matrixWorld); return M2.determinant() < 0; })();
    if (fl) [l1, l2] = [l2, l1];
    const l0 = 1 - l1 - l2; return [l0 * uv.getX(a) + l1 * uv.getX(b) + l2 * uv.getX(c), l0 * uv.getY(a) + l1 * uv.getY(b) + l2 * uv.getY(c)];
  };
  const sameTri = (a, b) => { const qa = a * 9, qb = b * 9; for (let i = 0; i < 3; i++) { let f = false; for (let j = 0; j < 3 && !f; j++) f = Math.abs(X[qa + i * 3] - X[qb + j * 3]) < 1e-5 && Math.abs(X[qa + i * 3 + 1] - X[qb + j * 3 + 1]) < 1e-5 && Math.abs(X[qa + i * 3 + 2] - X[qb + j * 3 + 2]) < 1e-5; if (!f) return false; } return true; };
  const seen = new Set(), hits = []; let pairs = 0, sameLook = 0, sameMesh = 0, near = 0;
  // the depth buffer's step at distance z is about z² · dz1 (24 bits, the camera's near plane); a pixel there is pxAt(z) across
  const cam = G.camera, dz1 = 1 / ((cam && cam.near || 0.03) * 16777216), pxAt = z => 2 * z * Math.tan((cam && cam.fov || 72) * Math.PI / 360) / 720;
  for (const list of bins.values()) {
    if (list.length < 2) continue;
    let l0 = LK[list[0]], one = true; for (const t of list) if (LK[t] !== l0) { one = false; break; } if (one) continue;
    const t0 = list[0], ax = Math.abs(NN[t0 * 3]), ay = Math.abs(NN[t0 * 3 + 1]), az = Math.abs(NN[t0 * 3 + 2]);
    const [iu, iv, iw] = ax >= ay && ax >= az ? [1, 2, 0] : ay >= az ? [0, 2, 1] : [0, 1, 2];      // (drop the biggest axis)
    const bx = list.map(t => { const q = t * 9; return [t, Math.min(X[q + iu], X[q + 3 + iu], X[q + 6 + iu]), Math.max(X[q + iu], X[q + 3 + iu], X[q + 6 + iu]), Math.min(X[q + iv], X[q + 3 + iv], X[q + 6 + iv]), Math.max(X[q + iv], X[q + 3 + iv], X[q + 6 + iv])]; }).sort((p, q) => p[1] - q[1]);
    const act = [];
    for (const e of bx) {
      for (let k = act.length - 1; k >= 0; k--) if (act[k][2] <= e[1] + 1e-3) act.splice(k, 1);
      for (const f of act) {
        if (f[3] >= e[4] - 1e-3 || e[3] >= f[4] - 1e-3) continue;
        const ta = f[0] < e[0] ? f[0] : e[0], tb = f[0] < e[0] ? e[0] : f[0];
        if (MI[ta] === MI[tb] && (LK[ta] === LK[tb] || sameTri(ta, tb))) { sameMesh++; continue; }      // (one mesh: the same look, or the very same triangle twice, which comes out the same in every frame: the later one)
        const dot = NN[ta * 3] * NN[tb * 3] + NN[ta * 3 + 1] * NN[tb * 3 + 1] + NN[ta * 3 + 2] * NN[tb * 3 + 2];
        if (Math.abs(dot) < cosT) continue;
        const sb = dot > 0 ? SD[tb] : ((SD[tb] & 1) << 1) | ((SD[tb] & 2) >> 1); if (!(SD[ta] & sb)) continue;      // (seen from one side, both)
        const key = ta * n + tb; if (seen.has(key)) continue; seen.add(key); pairs++;
        const qa = ta * 9, qb = tb * 9, Pa = [[X[qa + iu], X[qa + iv]], [X[qa + 3 + iu], X[qa + 3 + iv]], [X[qa + 6 + iu], X[qa + 6 + iv]]], Pb = [[X[qb + iu], X[qb + iv]], [X[qb + 3 + iu], X[qb + 3 + iv]], [X[qb + 6 + iu], X[qb + 6 + iv]]];
        const poly = clip(Pa, Pb); if (!poly.length) continue;
        const nw = Math.abs(NN[ta * 3 + iw]), ov = Math.abs(area2(poly)) / nw;
        if (ov < P.area || ov < P.frac * Math.min(AR[ta], AR[tb])) continue;
        // the gap, at the middle of the overlap: each plane's height over it along the dropped axis
        const cu = poly.reduce((s, p) => s + p[0], 0) / poly.length, cv = poly.reduce((s, p) => s + p[1], 0) / poly.length;
        const hAt = t => { const nu = NN[t * 3 + iu], nv = NN[t * 3 + iv], nW = NN[t * 3 + iw]; return (D[t] - nu * cu - nv * cv) / nW; };
        const gap = Math.abs(hAt(ta) - hAt(tb)) * nw; if (gap > P.gap) continue;
        // a little apart (over --flat): the depth buffer tells them apart up to a distance; listed only if the overlap is still 3 pixels across there
        if (gap > P.flat && Math.sqrt(ov) < 3 * pxAt(Math.sqrt(gap / dz1))) { near++; continue; }
        const c3 = [0, 0, 0]; c3[iu] = cu; c3[iv] = cv; c3[iw] = hAt(ta);
        // (one look but for its colour baked in a shade or two apart, as where light is baked into a carving: no fight can be seen at 3/255 or less)
        if (LK[ta] !== LK[tb] && VKB.has(ta) && VKB.get(ta) === VKB.get(tb)) { const p = VCP.get(ta), q = VCP.get(tb); if (Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2])) <= 3) { sameLook++; continue; } }
        if (LK[ta] === LK[tb]) {      // the same look: only if a texture is laid on differently
          const m = mats[MT[ta]]; let diff = false;
          if (m.map || mats[MT[tb]].map) { const u1 = uvOf(ta, c3), u2 = uvOf(tb, c3); diff = !u1 || !u2 || Math.abs(u1[0] - u2[0]) > 0.02 || Math.abs(u1[1] - u2[1]) > 0.02; }
          if (!diff) { sameLook++; continue; }
        }
        hits.push([ta, tb, ov, gap, c3, dot > 0 ? 1 : -1, SD[ta] & sb]);
      }
      act.push(e);
    }
  }
  const tPairs = performance.now() - t0 - tCollect;
  console.info(`zfight: ${n} triangles, ${bins.size} planes (the biggest ${(() => { let m = 0; for (const l of bins.values()) if (l.length > m) m = l.length; return m; })()}), ${hits.length} pairs overlapping, ${Math.round(tCollect)} + ${Math.round(tPairs)} ms`);
  const madeMemo = new WeakMap(), madeAt = o => { let v = madeMemo.get(o); if (!v) madeMemo.set(o, v = madeAt0(o)); return v; };
  const madeAt0 = o => {
    const e = o.__zfMade; if (!e) return [];
    const fr = String(e.stack || '').split('\n').map(s => (s.match(/\/(src\/[^:)]+):(\d+)/) || [])).filter(m => m[1]).map(m => m[1].replace(/\?.*$/, '') + ':' + m[2]);      // (without the address's ?h= stamp, which changes with the file)
    return fr.slice(0, 4);
  };
  // ---- where: the room (src/layout.js's plan) ----
  const rooms = (G.plan && G.plan.rooms) || [];
  const roomAt = p => { let best = null; for (const r of rooms) { if (p[0] < r.x0 - 0.02 || p[0] > r.x1 + 0.02 || p[2] < r.z0 - 0.02 || p[2] > r.z1 + 0.02) continue; const top = r.top != null ? r.top : r.y + (r.h || 4); if (p[1] < r.y - 0.3 || p[1] > top + 0.3) continue; const a = (r.x1 - r.x0) * (r.z1 - r.z0); if (!best || a < best.a) best = { r, a }; } return best ? best.r : null; };
  // ---- buried? From the middle of the overlap, rays toward wherever it could be seen from (along the normal, and 45° off it
  // four ways). A ray is stopped by the first opaque face it meets: at any distance (out to 5 m) if that face shows the overlap
  // its back (one-sided: the overlap is inside something closed, a box, a wall, the building's mass, and an eye there would see
  // the back of a face, which is nowhere an eye can be); within --reach (0.5 m) otherwise (a nook too tight for an eye: the back
  // of the board a picture's back lies flat against). A ray that goes down from the ground out of doors meets nothing, and is
  // stopped too (nobody looks up from under the ground). If every ray is stopped, nobody can see it: counted, not listed.
  // Faces filed in a 2 m grid near the hits, ray-marched; the big ones in a 16 m grid, and the biggest always tried. ----
  const CS = 2, BS = 16, reach = P.reach, FAR = 5, want = new Set(), cell = (x, y, z) => x + ',' + y + ',' + z;
  { const at = new Set(); for (const h of hits) at.add(cell(Math.floor(h[4][0] / CS), Math.floor(h[4][1] / CS), Math.floor(h[4][2] / CS)));
    const R = Math.ceil(FAR / CS); for (const k of at) { const [x0, y0, z0] = k.split(',').map(Number); for (let x = x0 - R; x <= x0 + R; x++) for (let y = y0 - R; y <= y0 + R; y++) for (let z = z0 - R; z <= z0 + R; z++) want.add(cell(x, y, z)); } }
  const OCC = mats.map(m => !m.transparent && !(m.opacity < 1) && !m.alphaTest && !m.alphaMap);
  const fine = new Map(), coarse = new Map(), huge = [];
  for (let t = 0; t < n; t++) {
    if (!OCC[MT[t]]) continue;
    const q = t * 9, lo = [0, 1, 2].map(k => Math.min(X[q + k], X[q + 3 + k], X[q + 6 + k])), hi = [0, 1, 2].map(k => Math.max(X[q + k], X[q + 3 + k], X[q + 6 + k]));
    const f0 = lo.map(v => Math.floor(v / CS)), f1 = hi.map(v => Math.floor(v / CS));
    if ((f1[0] - f0[0] + 1) * (f1[1] - f0[1] + 1) * (f1[2] - f0[2] + 1) <= 512) { for (let x = f0[0]; x <= f1[0]; x++) for (let y = f0[1]; y <= f1[1]; y++) for (let z = f0[2]; z <= f1[2]; z++) { const k = cell(x, y, z); if (!want.has(k)) continue; let l = fine.get(k); if (!l) fine.set(k, l = []); l.push(t); } continue; }
    const c0 = lo.map(v => Math.floor(v / BS)), c1 = hi.map(v => Math.floor(v / BS));
    if ((c1[0] - c0[0] + 1) * (c1[1] - c0[1] + 1) * (c1[2] - c0[2] + 1) <= 512) { for (let x = c0[0]; x <= c1[0]; x++) for (let y = c0[1]; y <= c1[1]; y++) for (let z = c0[2]; z <= c1[2]; z++) { const k = cell(x, y, z); let l = coarse.get(k); if (!l) coarse.set(k, l = []); l.push(t); } continue; }
    huge.push(t);
  }
  console.info(`zfight: ${fine.size} cells, ${coarse.size} big cells, ${huge.length} huge faces`);
  const stamp = new Int32Array(n); let ray = 0;
  const backTo = (t, d) => { const nd = NN[t * 3] * d[0] + NN[t * 3 + 1] * d[1] + NN[t * 3 + 2] * d[2]; return SD[t] === 2 ? nd < 0 : nd > 0; };      // (seen from the overlap, its back: one-sided, or double-sided and built facing out)
  const hitsAlong = (o, d, skipA, skipB) => {      // every opaque face along d out to FAR, nearest first: [distance, back to the overlap?, face]
    ray++; const L = [];
    const test = t => {
      if (stamp[t] === ray || t === skipA || t === skipB) return; stamp[t] = ray;
      const q = t * 9, ax = X[q], ay = X[q + 1], az = X[q + 2], e1x = X[q + 3] - ax, e1y = X[q + 4] - ay, e1z = X[q + 5] - az, e2x = X[q + 6] - ax, e2y = X[q + 7] - ay, e2z = X[q + 8] - az;
      const px = d[1] * e2z - d[2] * e2y, py = d[2] * e2x - d[0] * e2z, pz = d[0] * e2y - d[1] * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-12) return;
      const iv = 1 / det, sx = o[0] - ax, sy = o[1] - ay, sz = o[2] - az, u = (sx * px + sy * py + sz * pz) * iv; if (u < 0 || u > 1) return;
      const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = (d[0] * qx + d[1] * qy + d[2] * qz) * iv; if (v < 0 || u + v > 1) return;
      const s = (e2x * qx + e2y * qy + e2z * qz) * iv; if (!(s > P.gap + 5e-4) || s > FAR) return;
      L.push([s, backTo(t, d), t]);
    };
    const e = [o[0] + d[0] * FAR, o[1] + d[1] * FAR, o[2] + d[2] * FAR];
    for (let x = Math.floor(Math.min(o[0], e[0]) / BS); x <= Math.floor(Math.max(o[0], e[0]) / BS); x++) for (let y = Math.floor(Math.min(o[1], e[1]) / BS); y <= Math.floor(Math.max(o[1], e[1]) / BS); y++) for (let z = Math.floor(Math.min(o[2], e[2]) / BS); z <= Math.floor(Math.max(o[2], e[2]) / BS); z++) { const l = coarse.get(cell(x, y, z)); if (l) for (const t of l) test(t); }
    for (const t of huge) test(t);
    // the 2 m cells in the order the ray goes through them (Amanatides & Woo)
    let cx = Math.floor(o[0] / CS), cy = Math.floor(o[1] / CS), cz = Math.floor(o[2] / CS);
    const st = d.map(v => v > 0 ? 1 : v < 0 ? -1 : 0), tD = d.map(v => v ? Math.abs(CS / v) : Infinity);
    const tM = [0, 1, 2].map(k => d[k] > 0 ? ((Math.floor(o[k] / CS) + 1) * CS - o[k]) / d[k] : d[k] < 0 ? (Math.floor(o[k] / CS) * CS - o[k]) / d[k] : Infinity);
    for (let guard = 0; guard < 64; guard++) {
      const l = fine.get(cell(cx, cy, cz)); if (l) for (const t of l) test(t);
      const out = Math.min(tM[0], tM[1], tM[2]); if (out > FAR) break;
      if (tM[0] === out) { cx += st[0]; tM[0] += tD[0]; } else if (tM[1] === out) { cy += st[1]; tM[1] += tD[1]; } else { cz += st[2]; tM[2] += tD[2]; }
    }
    return L.sort((p, q) => p[0] - q[0] || (q[1] - p[1]));      // (two met at once, a box's bottom on another's top: the one left first)
  };
  const mod = async name => { const u = performance.getEntriesByType('resource').map(e => e.name).find(u => new RegExp('/src/' + name + '\\.js').test(u)); try { return await import(u || '/src/' + name + '.js'); } catch { return null; } };      // (the game's own copy, by the address it was loaded from)
  const planMod = await mod('plan'), scavMod = await mod('scavplan');
  const streetY = (x, z) => { try { return planMod ? planMod.streetY(G.plan, x, z) : 0; } catch { return 0; } };
  const underground = (p, d) => { if (d[1] > -0.2 || !planMod || !G.plan) return false; const u = G.plan.under; try { return planMod.groundAt(G.plan, p[0], p[2], p[1] + 0.05) >= p[1] - 0.05; } catch { return false; } finally { G.plan.under = u; } };      // (groundAt leaves what it found in plan.under: put back)
  const inDuct = p => { try { return !!scavMod && scavMod.outsideScav(G.plan, { x: p[0], y: p[1], z: p[2] }) != null; } catch { return false; } };
  // somewhere an eye can be: in a room or a duct, or out of doors, over the ground and not inside the building's mass (src/plan.js:
  // each room's block, from the street up)
  const masses = (G.plan && G.plan.masses) || [];
  const eyeCan = p => !!roomAt(p) || inDuct(p) || (p[1] > streetY(p[0], p[2]) - 0.05 && !masses.some(m => p[0] > m.x0 && p[0] < m.x1 && p[2] > m.z0 && p[2] < m.z1 && p[1] < m.top));
  // Along the ray, from the overlap out: if at any point it has come out of more faces than it went into (a face with its back to
  // the overlap is come out of, one with its front to it gone into), the overlap is inside something closed (a box, a wall, the
  // train's body round what is in it): stopped. Otherwise an eye out along the ray sees it only from before the first face it meets
  // (past one drawn toward it, the eye's view is blocked; past one with its back to the eye, the eye is behind it, in a wall or a
  // box), past the nook (--reach), and only where an eye can be (eyeCan).
  const SAMPLE = [0.6, 1.2, 2, 3, 4, 5];
  const stopped = (o, d, ta, tb, why) => {
    const far = away.has(meshes[insts[MI[ta]][0]]);      // (in the voyage's scenes the museum's plan says nothing: anywhere out of everything is open)
    const L = hitsAlong(o, d, ta, tb);
    { let k = 0; for (const [s, back] of L) { k += back ? 1 : -1; if (k > 0) { if (why) why.push('inside, out at ' + s.toFixed(2)); return true; } } }
    if (!far && underground(o, d)) { if (why) why.push('on the ground, looking down'); return true; }      // (the bottom of what stands on a floor or the ground: nothing under it is drawn, the earth)
    const end = L.length ? L[0][0] : FAR + 1e-6;      // (an eye past a face it does not see is behind it: in a wall, in a box, under the floor)
    const ok = SAMPLE.some(t => t > reach && t < end && (far || eyeCan([o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t])));
    if (why) why.push((ok ? 'seen from before ' : 'hidden: nowhere for an eye before ') + end.toFixed(2));
    return !ok;
  };
  // (each pairing of two meshes' looks within 4 m is tried by its eight biggest overlaps; the rest go as they went: open if any of
  // those was, buried if all were. The voyage's scenes have hundreds of thousands of overlaps between a handful of meshes)
  let buried = 0, untested = 0; const open = [], probes = [], tried = new Map(), Q = 8, budget = performance.now() + P.budget * 1000;
  hits.sort((p, q) => q[2] - p[2]);
  for (const h of hits) {
    const [ta, tb, , , c3, , sides] = h;
    const gk = MI[ta] + ',' + LK[ta] + ',' + MI[tb] + ',' + LK[tb] + ',' + Math.floor(c3[0] / 4) + ',' + Math.floor(c3[1] / 4) + ',' + Math.floor(c3[2] / 4);
    let gr = tried.get(gk); if (!gr) tried.set(gk, gr = { n: 0, from: 0 });
    const probing = P.probe && P.probe.some(q => Math.hypot(c3[0] - q[0], c3[1] - q[1], c3[2] - q[2]) < 0.05);
    if (away.has(meshes[insts[MI[ta]][0]])) { h[7] = 1; open.push(h); continue; }      // (the voyage's own scenes: no plan to say where an eye can be, so all of it is seen)
    if (!probing && gr.n < Q && performance.now() > budget) { untested++; if (gr.n && !gr.from) { buried++; continue; } h[7] = gr.from || 1; open.push(h); continue; }      // (out of time: as its group went, or seen)
    if (gr.n >= Q && !probing) { if (!gr.from) { buried++; continue; } h[7] = gr.from; open.push(h); continue; }
    gr.n++;
    const nA = [NN[ta * 3], NN[ta * 3 + 1], NN[ta * 3 + 2]];
    let seenFrom = 0;
    for (const sgn of [1, -1]) {
      if (!(sides & (sgn > 0 ? 1 : 2))) continue;
      const m = nA.map(v => v * sgn), t1 = Math.abs(m[1]) < 0.9 ? [m[2], 0, -m[0]] : [0, -m[2], m[1]], l1 = Math.hypot(...t1), u1 = t1.map(v => v / l1), u2 = [m[1] * u1[2] - m[2] * u1[1], m[2] * u1[0] - m[0] * u1[2], m[0] * u1[1] - m[1] * u1[0]];
      const o = [c3[0] + m[0] * 5e-4, c3[1] + m[1] * 5e-4, c3[2] + m[2] * 5e-4];
      let open1 = false;
      const probe = P.probe && P.probe.some(q => Math.hypot(c3[0] - q[0], c3[1] - q[1], c3[2] - q[2]) < 0.05);
      for (const d of [m, ...[u1, u2].flatMap(u => [1, -1].map(s => { const v = [m[0] + s * u[0], m[1] + s * u[1], m[2] + s * u[2]], l = Math.hypot(...v); return v.map(x => x / l); }))]) {
        const why = probe ? [] : null, st = stopped(o, d, ta, tb, why);
        if (probe) probes.push({ at: c3.map(v => +v.toFixed(3)), d: d.map(v => +v.toFixed(2)), stopped: st, why: why.join(), hits: hitsAlong(o, d, ta, tb).slice(0, 6).map(([s, b, t]) => [+s.toFixed(3), b ? 'back' : 'front', madeAt(meshes[insts[MI[t]][0]])[1] || madeAt(meshes[insts[MI[t]][0]])[0]]) });
        if (!st && !probe) { open1 = true; break; } if (!st) open1 = true;
      }
      if (open1) seenFrom = seenFrom || sgn;
    }
    if (!seenFrom) { buried++; continue; }
    gr.from = gr.from || seenFrom; h[7] = seenFrom; open.push(h);
  }
  const tBuried = performance.now() - t0 - tCollect - tPairs;
  console.info(`zfight: ${hits.length - buried} seen, ${buried} buried, ${untested} not tried, ${Math.round(tBuried)} ms; ${tried.size} groups`);
  // ---- who made it ----
  const chain = o => { const c = []; for (let q = o; q && !q.isScene && c.length < 6; q = q.parent) if (q.name) c.push(q.name); return c.join(' < ') || o.type; };
  const tagAt = (o, t) => { const L = tags && o.geometry && tags.get(o.geometry.attributes.position.array); if (!L || !L.length) return ''; const idx = o.geometry.index, v = idx ? idx.getX(TI[t]) : TI[t]; let lo = 0, hi = L.length / 2 - 1; if (L[0] > v) return ''; while (lo < hi) { const md = (lo + hi + 1) >> 1; if (L[md * 2] <= v) lo = md; else hi = md - 1; } return L[lo * 2 + 1]; };
  const vcol = (o, t) => { const col = o.geometry.attributes.color; if (!col || !col.array) return ''; const idx = o.geometry.index, a = idx ? idx.getX(TI[t]) : TI[t]; return '#' + new THREE.Color(col.getX(a), col.getY(a), col.getZ(a)).getHexString(); };
  const ud = o => { const u = o.userData, k = Object.keys(u).filter(k => !/^(baked|tiny|far|cullMask|batch)$/.test(k)); return k.slice(0, 6).map(k => k + (typeof u[k] === 'string' || typeof u[k] === 'number' ? '=' + String(u[k]).slice(0, 24) : '')).join(' '); };
  const dMemo = new Map(), descr = t => { const tg = tagAt(meshes[insts[MI[t]][0]], t), k = MI[t] + ',' + LK[t] + ',' + MT[t] + ',' + tg; let v = dMemo.get(k); if (!v) dMemo.set(k, v = descr0(t)); return v; };
  const descr0 = t => {
    const [mi, k] = insts[MI[t]], o = meshes[mi], m = mats[MT[t]], tag = tagAt(o, t), made = madeAt(o);
    let src = tag ? 'src/furnish.js ' + tag : made.find(f => !/src\/(bake|geo|kit|kitlook|stream|visible)\.js/.test(f)) || made[0] || '';
    return { mesh: chain(o) + (o.isInstancedMesh ? ' #' + k : ''), mat: (m.name ? m.name + ' ' : '') + m.type.replace('Material', '') + (m.color ? ' ' + hex(m.color) : '') + (m.map ? ' map' : '') + (m.side === THREE.DoubleSide ? ' double' : m.side === THREE.BackSide ? ' back' : '') + (m.transparent ? ' transparent' : ''), vcol: m.vertexColors ? vcol(o, t) : '', baked: !!o.userData.baked, fit: fit.has(o), tag, made, src, ud: ud(o), id: mi + ':' + k };
  };
  // grouped: one entry for each pair of meshes and looks in one room
  const groups = new Map();
  for (const [ta, tb, ov, gap, c3, face, , seenFrom] of open) {
    const r = away.has(meshes[insts[MI[ta]][0]]) ? null : roomAt(c3), where = away.has(meshes[insts[MI[ta]][0]]) ? 'the voyage' : r ? r.id + (r.gallery || r.name ? ' ' + (r.gallery || r.name) : '') : 'outside ' + Math.floor(c3[0] / 24) + ',' + Math.floor(c3[2] / 24);
    const da = descr(ta), db = descr(tb);
    const k = where + '|' + da.id + '|' + LK[ta] + '|' + da.tag + '|' + db.id + '|' + LK[tb] + '|' + db.tag;
    let e = groups.get(k);
    if (!e) groups.set(k, e = { where, room: r ? r.id : null, a: da, b: db, area: 0, gap: 0, tris: 0, at: c3, best: 0, lo: c3.slice(), hi: c3.slice(), facing: face > 0 ? 'same way' : 'back to back (double-sided)', normal: [NN[ta * 3], NN[ta * 3 + 1], NN[ta * 3 + 2]].map(v => +(v * seenFrom).toFixed(3)) });      // (the way it is seen from)
    e.area += ov; e.gap = Math.max(e.gap, gap); e.tris++;
    if (ov > e.best) { e.best = ov; e.at = c3; e.tri = [ta, tb].map(t => [0, 3, 6].map(k => [X[t * 9 + k], X[t * 9 + k + 1], X[t * 9 + k + 2]].map(v => +v.toFixed(3)))); }
    for (let q = 0; q < 3; q++) { e.lo[q] = Math.min(e.lo[q], c3[q]); e.hi[q] = Math.max(e.hi[q], c3[q]); }
  }
  const list = [...groups.values()].map(e => ({ ...e, area: +(e.area * 1e4).toFixed(1), gap: +(e.gap * 1000).toFixed(2), at: e.at.map(v => +v.toFixed(3)), lo: e.lo.map(v => +v.toFixed(2)), hi: e.hi.map(v => +v.toFixed(2)), best: undefined })).sort((p, q) => q.area - p.area);
  return { meshes: meshes.length, skipped, triangles: n, small, notDrawn, bins: bins.size, pairs, sameLook, sameMesh, buried, near, untested, probes, ms: { collect: Math.round(tCollect), pairs: Math.round(tPairs), buried: Math.round(tBuried), all: Math.round(performance.now() - t0) }, hits: list };
}

// ---- the run ----
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'zfight-'));
const browser = await puppeteer.launch({ headless: 'new', userDataDir: profile, protocolTimeout: 600000, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio'] });
const errors = [], T0 = Date.now(); let all = [], stats = [], failed = false;
const shotDir = SHOTS ? (opt('shots-dir') ? path.resolve(opt('shots-dir')) : fs.mkdtempSync(path.join(os.tmpdir(), 'zfight-shots-'))) : null;
if (shotDir) fs.mkdirSync(shotDir, { recursive: true });
try {
  for (const at of [...(has('jumps-only') ? [] : ['']), ...ats]) {      // (--jumps-only: not the plain boot)
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });
    page.on('pageerror', e => errors.push(String(e)));
    if (has('verbose')) page.on('console', m => { if (m.text().startsWith('zfight:')) console.log('  ' + m.text()); });
    { const c = await page.createCDPSession(); await c.send('Storage.clearDataForOrigin', { origin: `http://127.0.0.1:${port}`, storageTypes: 'local_storage,session_storage,indexeddb' }).catch(() => {}); await c.detach().catch(() => {}); }      // (each view from nothing: the last one's saved game, a voyage left in space, kept the next from reaching the Moon)
    await page.evaluateOnNewDocument(hook);
    const q = `?mode=explore&saved&noopen&audit&zfight${at ? '&at=' + at + (at === 'space' ? '&intro=0' : '') : ''}${has('nobake') ? '&nobake' : ''}`;
    await page.goto(`http://127.0.0.1:${port}/${q}`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction('window.__ah && /^(play|voyage)$/.test(window.__ah.state)', { timeout: 240000, polling: 500 });
    await wait(at ? 6000 : 2500);
    // (the voyage builds the Moon a while after it says it is up: scanned at a fixed moment, a run once saw only the craft and
    // missed every overlap on the Moon. Wait until what it draws has stopped growing: the same count three looks running.)
    if (at === 'landed' || at === 'opened') await page.waitForFunction('window.__ah && window.__ah.voyage && window.__ah.voyage.moonW', { timeout: 240000, polling: 500 });      // (the Moon itself, built only when the voyage gets there: src/voyage.js _toMoon)
    if (at) { let last = -1, same = 0; for (let i = 0; i < 90 && same < 3; i++) { const n = await page.evaluate(() => { const G = window.__ah; let k = 0; for (const r of [G.scene, G.voyage && G.voyage.near, G.voyage && G.voyage.sky]) if (r) r.traverse(o => { if (o.isMesh) k++; }); return k; }); same = n === last ? same + 1 : 0; last = n; await wait(1000); } }
    const r = await page.evaluate(scan, P);
    const label = at || 'explore';
    stats.push({ at: label, meshes: r.meshes, triangles: r.triangles, small: r.small, pairs: r.pairs, sameLook: r.sameLook, near: r.near, buried: r.buried, hits: r.hits.length, ms: r.ms, skipped: r.skipped });
    if (r.untested) console.log(`  (${r.untested} overlaps not tried for being seen, out of --budget ${P.budget} s: listed as seen unless their group was buried)`);
    console.log(`[${label}] ${r.meshes} meshes, ${r.triangles} triangles of ${P.area * 1e4} cm² or more (${r.small} smaller), ${r.bins} planes, ${r.pairs} pairs looked at, ${r.sameLook} overlaps of one look, ${r.near} apart enough and ${r.buried} buried (unseen); ${r.hits.length} fights. ${JSON.stringify(r.ms)} ms`);
    if (r.probes.length) console.log(JSON.stringify(r.probes, null, 0).replace(/\},\{/g, '},\n{'));
    for (const h of r.hits) { h.seen = label; h.key = keyOf(h); if (!all.some(o => o.key === h.key)) all.push(h); }
    if (SHOTS) {
      for (const k of ['Enter', 'Space']) { await page.keyboard.press(k); await wait(300); }      // (the controls card, any key)
      const top = r.hits.slice(0, SHOTS);
      for (const [i, h] of top.entries()) {
        const nrm = h.normal, c = h.at, up = Math.abs(nrm[1]) > 0.9, d = 1.4;
        const eye = [c[0] + nrm[0] * d + (up ? 0.6 : 0), c[1] + nrm[1] * d + (up ? 0 : 0.25), c[2] + nrm[2] * d + (up ? 0.6 : 0)];
        await page.evaluate((c, eye) => { const G = window.__ah; try { G.vehicle.place(c[0] + 3, c[2] + 3, 0, c[1]); } catch { /* */ } G.testEye = { at: eye, look: c }; }, c, eye);
        await wait(1800);
        const f = path.join(shotDir, `${label}-${String(i).padStart(2, '0')}.png`); await page.screenshot({ path: f });
        h.shot = f;
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
  try { fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* left behind */ }
}

function keyOf(h) {      // what a hit is, whatever else has moved: the room, the two things' names and sources, the place to half a metre
  const s = o => o.src.replace(/:\d+$/, '') + '~' + o.mesh.replace(/ #\d+$/, '').replace(/[0-9a-f]{8}-[0-9a-f-]{27}/g, '') + '~' + o.mat + '~' + o.vcol;
  const [a, b] = [s(h.a), s(h.b)].sort();
  return [h.room || h.where, a, b, h.at.map(v => Math.round(v * 2) / 2).join(',')].join(' | ');
}

// ---- the report ----
all.sort((p, q) => q.area - p.area);
const byWhere = new Map(); for (const h of all) { if (!byWhere.has(h.where)) byWhere.set(h.where, []); byWhere.get(h.where).push(h); }
const base = fs.existsSync(BASE) ? new Set(JSON.parse(fs.readFileSync(BASE, 'utf8')).keys) : null;
const fresh = base ? all.filter(h => !base.has(h.key)) : [];
const show = has('all-hits') ? Infinity : 80; let shown = 0;
console.log(`\n${all.length} fights in ${byWhere.size} places${base ? `, ${fresh.length} not in the baseline` : ''} (${Math.round((Date.now() - T0) / 1000)} s):`);
for (const [where, L] of [...byWhere.entries()].sort((p, q) => q[1].reduce((s, h) => s + h.area, 0) - p[1].reduce((s, h) => s + h.area, 0))) {
  if (shown >= show) { console.log(`  ... and more (--all-hits, or ${path.relative(ROOT, OUT)})`); break; }
  console.log(`\n${where}  (${L.length})`);
  for (const h of L) {
    if (shown++ >= show) break;
    console.log(`  ${base && !base.has(h.key) ? 'NEW ' : ''}${h.area} cm² (${h.tris} tri pairs, gap ${h.gap} mm, ${h.facing}, n ${h.normal}) at [${h.at}]${h.shot ? '  ' + h.shot : ''}`);
    for (const o of [h.a, h.b]) console.log(`      ${o.src || '?'}  |  ${o.mesh}  |  ${o.mat}${o.vcol ? ' vc ' + o.vcol : ''}${o.baked ? ' (batched)' : ''}${o.ud ? '  {' + o.ud + '}' : ''}`);
  }
}
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ when: new Date().toISOString(), thresholds: { areaCm2: P.area * 1e4, frac: P.frac, gapMm: P.gap * 1000, deg: P.deg }, stats, hits: all }, null, 1));
console.log(`\nwrote ${path.relative(ROOT, OUT)}`);
if (has('baseline')) { fs.writeFileSync(BASE, JSON.stringify({ when: new Date().toISOString(), keys: all.map(h => h.key).sort() }, null, 1)); console.log(`baseline: ${all.length} fights recorded in ${path.relative(ROOT, BASE)}`); }
else if (base && fresh.length) { failed = true; console.log(`FAIL: ${fresh.length} new fights (not in ${path.relative(ROOT, BASE)}):`); for (const h of fresh.slice(0, 20)) console.log(`  ${h.where}: ${h.area} cm² at [${h.at}]  ${h.a.src} / ${h.b.src}`); }
else if (base) console.log('PASS: no new fights');
if (errors.length) console.log('page errors:\n' + [...new Set(errors)].slice(0, 10).join('\n'));
process.exit(failed ? 1 : 0);
