// raw.glb (from fbx2glb.mjs) -> high_*.bin (for baking) and low_<tris>_{pos,idx}.bin (shape only, UVs ignored).
import fs from 'node:fs';
import { NodeIO } from '@gltf-transform/core';
import { MeshoptSimplifier as S } from 'meshoptimizer';
import { weld } from '@gltf-transform/functions';
await S.ready;
const targets = process.argv[2].split(',').map(Number);   // usage: lowpoly.mjs 20000[,40000] [raw.glb]
const d = await new NodeIO().read(process.argv[3] || 'raw.glb');
await d.transform(weld());                                 // FBXLoader gives unindexed triangles
const p = d.getRoot().listMeshes()[0].listPrimitives()[0];
const idx = p.getIndices().getArray(), pos = p.getAttribute('POSITION').getArray();
const nrm = p.getAttribute('NORMAL').getArray(), uv = p.getAttribute('TEXCOORD_0').getArray();
const w = (n, a) => fs.writeFileSync(n, Buffer.from(a.buffer, a.byteOffset, a.byteLength));
w('high_pos.bin', pos); w('high_nrm.bin', nrm); w('high_uv.bin', uv); w('high_idx.bin', new Uint32Array(idx));

// Weld by position alone: one vertex per point in space, so the UV cuts don't hold the simplifier back.
const remap = S.generatePositionRemap(pos, 3);          // vertex -> first vertex at the same position
const newId = new Int32Array(remap.length).fill(-1); let n = 0;
for (let i = 0; i < remap.length; i++) if (remap[i] === i) newId[i] = n++;
const P = new Float32Array(n * 3);
for (let i = 0; i < remap.length; i++) if (remap[i] === i) P.set(pos.subarray(i * 3, i * 3 + 3), newId[i] * 3);
const I = new Uint32Array(idx.length);
for (let t = 0; t < idx.length; t++) I[t] = newId[remap[idx[t]]];
console.log('position-welded verts', n, 'tris', I.length / 3, 'scale', S.getScale(P, 3));

for (const t of targets) {
  console.time('simplify ' + t);
  const [out, err] = S.simplify(I, P, 3, t * 3, 0.2, ['Prune', 'Regularize']);
  console.timeEnd('simplify ' + t);
  const [packed, vc] = S.compactMesh(out);               // rewrites out in place; packed maps old vertex -> new (or ~0)
  const LP = new Float32Array(vc * 3);
  for (let i = 0; i < packed.length; i++) if (packed[i] !== 0xffffffff) LP.set(P.subarray(i * 3, i * 3 + 3), packed[i] * 3);
  const LI = out;
  w(`low_${t}_pos.bin`, LP); w(`low_${t}_idx.bin`, LI);
  console.log(`low ${t}: tris ${LI.length / 3} verts ${vc} relative error ${err.toFixed(5)}`);
}
