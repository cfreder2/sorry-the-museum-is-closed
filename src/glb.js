// A small reader for the game's own .glb models (assets/models), in place of three's whole GLTFLoader: one mesh, one
// material, its textures stored in the file as JPEGs. tools/dev/lionbake makes them.
//   const { geometry, maps, extras } = await readGLB(url);   maps.base / maps.normal / maps.mr / maps.emissive: Textures
// Textures come flipY false, as glTF lays its UVs; the base colour is sRGB.

import * as THREE from 'three';

const COMPONENTS = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
const ARRAYS = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };

export async function readGLB(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  const buf = await res.arrayBuffer(), dv = new DataView(buf);
  if (dv.getUint32(0, true) !== 0x46546c67) throw new Error(`${url}: not a GLB`);
  let json = null, bin = null;
  for (let at = 12; at < dv.byteLength;) {
    const len = dv.getUint32(at, true), type = dv.getUint32(at + 4, true), body = at + 8;
    if (type === 0x4e4f534a) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, body, len)));
    else if (type === 0x004e4942) bin = body;
    at = body + len;
  }
  const view = i => { const v = json.bufferViews[i]; return new Uint8Array(buf, bin + (v.byteOffset || 0), v.byteLength); };
  const accessor = i => {
    const a = json.accessors[i], T = ARRAYS[a.componentType], n = COMPONENTS[a.type], size = n * T.BYTES_PER_ELEMENT;
    const src = view(a.bufferView), stride = json.bufferViews[a.bufferView].byteStride || size, off = a.byteOffset || 0;
    const bytes = new Uint8Array(a.count * size);                        // a tight copy: aligned for the typed array, and out of any interleaving
    if (stride === size) bytes.set(src.subarray(off, off + a.count * size));
    else for (let k = 0; k < a.count; k++) bytes.set(src.subarray(off + k * stride, off + k * stride + size), k * size);
    return new THREE.BufferAttribute(new T(bytes.buffer), n);
  };
  const prim = json.meshes[0].primitives[0];
  const geometry = new THREE.BufferGeometry();
  for (const [gl, name] of [['POSITION', 'position'], ['NORMAL', 'normal'], ['TEXCOORD_0', 'uv']]) if (prim.attributes[gl] !== undefined) geometry.setAttribute(name, accessor(prim.attributes[gl]));
  if (prim.indices !== undefined) geometry.setIndex(accessor(prim.indices));
  geometry.computeBoundingSphere();

  const mat = json.materials[prim.material] || {}, pbr = mat.pbrMetallicRoughness || {};
  const texture = async (ref, srgb) => {
    if (!ref) return null;
    const img = json.images[json.textures[ref.index].source];
    const bmp = await createImageBitmap(new Blob([view(img.bufferView)], { type: img.mimeType }), { imageOrientation: 'none', colorSpaceConversion: 'none' });
    const t = new THREE.Texture(bmp); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 4; t.needsUpdate = true;
    return t;
  };
  const [base, normal, mr, emissive] = await Promise.all([texture(pbr.baseColorTexture, true), texture(mat.normalTexture, false), texture(pbr.metallicRoughnessTexture, false), texture(mat.emissiveTexture, true)]);
  return { geometry, maps: { base, normal, mr, emissive }, factors: { metalness: pbr.metallicFactor ?? 1, roughness: pbr.roughnessFactor ?? 1 }, extras: mat.extras || {} };
}
