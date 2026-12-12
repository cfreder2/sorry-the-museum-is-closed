// FBX -> GLB (geometry + Tripo's PBR textures), node only.
import fs from 'node:fs';
import path from 'node:path';
// FBXLoader asks for <img> elements for its textures; we attach the textures ourselves, so hand it inert ones.
const fakeEl = () => ({ addEventListener() {}, removeEventListener() {}, setAttribute() {}, style: {} });
globalThis.document = { createElementNS: fakeEl, createElement: fakeEl };
globalThis.self = globalThis;
globalThis.window = globalThis;
const THREE = await import('three');
const { FBXLoader } = await import('three/addons/loaders/FBXLoader.js');
const { Document, NodeIO } = await import('@gltf-transform/core');

const [, , fbxPath, texDir, outPath] = process.argv;
const buf = fs.readFileSync(fbxPath);
const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
console.time('parse');
const root = new FBXLoader().parse(ab, '');
console.timeEnd('parse');
root.updateMatrixWorld(true);

const meshes = [];
root.traverse(o => { if (o.isMesh) meshes.push(o); });
console.log('meshes', meshes.length);

const doc = new Document();
const bufD = doc.createBuffer();
const scene = doc.createScene('lion');
const tex = n => { const p = path.join(texDir, n); return fs.existsSync(p) ? doc.createTexture(n).setImage(fs.readFileSync(p)).setMimeType('image/jpeg').setURI(n) : null; };
const files = fs.readdirSync(texDir);
const find = suf => files.find(f => f.endsWith(suf));
const mat = doc.createMaterial('bronze');
const bc = find('_basecolor.jpg'), nm = find('_normal.jpg'), rm = find('_rm.jpg');
if (bc) mat.setBaseColorTexture(tex(bc));
if (nm) mat.setNormalTexture(tex(nm));
if (rm) mat.setMetallicRoughnessTexture(tex(rm)).setMetallicFactor(1).setRoughnessFactor(1);
console.log('textures', { bc, nm, rm });

const box = new THREE.Box3();
for (const m of meshes) {
  const g = m.geometry.clone().applyMatrix4(m.matrixWorld);
  box.expandByObject(m);
  const prim = doc.createPrimitive().setMaterial(mat);
  for (const [name, gl] of [['position', 'POSITION'], ['normal', 'NORMAL'], ['uv', 'TEXCOORD_0']]) {
    const a = g.getAttribute(name);
    if (!a) continue;
    prim.setAttribute(gl, doc.createAccessor(gl).setType(a.itemSize === 3 ? 'VEC3' : 'VEC2').setArray(new Float32Array(a.array)).setBuffer(bufD));
  }
  if (g.index) prim.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(g.index.array)).setBuffer(bufD));
  const tris = (g.index ? g.index.count : g.getAttribute('position').count) / 3;
  console.log('mesh', m.name, 'tris', tris, 'attrs', Object.keys(g.attributes), 'material', [].concat(m.material).map(x => x.name));
  scene.addChild(doc.createNode(m.name).setMesh(doc.createMesh(m.name).addPrimitive(prim)));
}
console.log('bbox min', box.min.toArray().map(v => +v.toFixed(3)), 'max', box.max.toArray().map(v => +v.toFixed(3)));
await new NodeIO().write(outPath, doc);
console.log('wrote', outPath, (fs.statSync(outPath).size / 1e6).toFixed(1), 'MB');
