// bake dir (mesh bins + PNGs) -> lion GLB with JPEG textures at the given size.
import fs from 'node:fs';
import { Document, NodeIO } from '@gltf-transform/core';
import sharp from 'sharp';
const [, , dir, out, size = '1024', q = '85'] = process.argv;
const rd = (n, T) => { const b = fs.readFileSync(`${dir}/${n}.bin`); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };
const doc = new Document(); const buf = doc.createBuffer();
const acc = (type, arr) => doc.createAccessor().setType(type).setArray(arr).setBuffer(buf);
const jpg = async (name, opts = {}) => doc.createTexture(name).setMimeType('image/jpeg')
  .setImage(await sharp(`${dir}/${name}.png`).resize(+size, +size).jpeg({ quality: +q, chromaSubsampling: opts.full ? '4:4:4' : '4:2:0' }).toBuffer());
const mat = doc.createMaterial('lion')
  .setBaseColorTexture(await jpg('basecolor'))
  .setMetallicFactor(0.04).setRoughnessFactor(0.95)      // Tripo's roughness/metal map is flat (G ~243, B ~10): two numbers do
  .setNormalTexture(await jpg('normal_os', { full: true }))
  .setExtras({ normalSpace: 'object' });          // object-space normal map: set normalMapType = ObjectSpaceNormalMap after loading
const prim = doc.createPrimitive().setMaterial(mat)
  .setAttribute('POSITION', acc('VEC3', rd('pos', Float32Array)))
  .setAttribute('NORMAL', acc('VEC3', rd('nrm', Float32Array)))
  .setAttribute('TEXCOORD_0', acc('VEC2', rd('uv', Float32Array)))
  .setIndices(acc('SCALAR', rd('idx', Uint32Array)));
doc.createScene().addChild(doc.createNode('lion').setMesh(doc.createMesh('lion').addPrimitive(prim)));
fs.writeFileSync(out, await new NodeIO().writeBinary(doc));
console.log(out, (fs.statSync(out).size / 1e6).toFixed(2), 'MB');
