// The visitors' crystal, as it grows: one look wherever it is (the great crystals out on the Moon's plain, src/moonbase.js;
// the crystals growing on the frames of the sleeping works, src/framecrystals.js).
//
// A six-sided prism with a pointed end: glass you can see into (a fresnel rim, the light inside brightest at the foot,
// a few flecks that catch as you pass), and a core of light inside it, a narrower prism of the same colour. Instanced:
// the colour per prism (instanceColor). No light of its own: emissive.
//
// `hook` lets a user add to the shaders without a second copy of them: { vertexHead, vertex (after begin_vertex: may
// change `transformed`), project (replaces project_vertex; must set mvPosition and gl_Position), fragmentHead, fragment
// (at the end of emissivemap_fragment, after the glass's own light: may scale totalEmissiveRadiance and diffuseColor.a,
// or discard) }, and a cache key. Without one it is the Moon's crystal exactly.

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// The unit prism: radius 1, from its foot (y 0) to its point (y 1); tf of it the point.
export function crystalUnit(tf) {
  const g = mergeGeometries([new THREE.CylinderGeometry(1, 1, 1 - tf, 6, 1, true).translate(0, (1 - tf) / 2, 0), new THREE.ConeGeometry(1, tf, 6, 1, true).translate(0, 1 - tf / 2, 0)].map(q => q.toNonIndexed()));
  g.computeVertexNormals(); return g;
}

const H = (h, k) => (h && h[k]) || '';

export function crystalGlass(hook = null, key = 'moonxtal') {
  const glass = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.06, metalness: 0.0, transparent: true, opacity: 0.4, depthWrite: false, flatShading: true });
  glass.onBeforeCompile = sh => {
    if (hook && hook.uniforms) Object.assign(sh.uniforms, hook.uniforms);
    let vs = 'varying float vH; varying vec3 vL;\n' + H(hook, 'vertexHead') + '\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vH = position.y; vL = position * vec3(1.0, 3.0, 1.0);\n' + H(hook, 'vertex'));
    if (hook && hook.project) vs = vs.replace('#include <project_vertex>', hook.project);
    sh.vertexShader = vs;
    sh.fragmentShader = 'varying float vH; varying vec3 vL;\n' + H(hook, 'fragmentHead') + '\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  { float fr = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.2);
    float fl = fract(sin(dot(floor(vL * 5.0), vec3(12.9898, 78.233, 37.719))) * 43758.5453);
    float tw = step(0.93, fl) * (0.5 + 0.5 * sin(dot(vViewPosition, vec3(2.3, 1.7, 2.9)) + fl * 40.0));
    totalEmissiveRadiance += diffuseColor.rgb * (0.32 + 0.55 * (1.0 - vH) * (1.0 - vH) + 0.9 * fr) + vec3(0.6) * tw * 0.35;
    diffuseColor.a = clamp(opacity + 0.5 * fr + 0.25 * (1.0 - vH), 0.0, 0.92); }
  ${H(hook, 'fragment')}`);
  };
  glass.customProgramCacheKey = () => key;
  return glass;
}

export function crystalCore(hook = null, key = 'moonxtalcore') {
  const core = new THREE.MeshBasicMaterial({ color: 0xffffff });
  core.onBeforeCompile = sh => {
    if (hook && hook.uniforms) Object.assign(sh.uniforms, hook.uniforms);
    let vs = 'varying float vH;\n' + H(hook, 'vertexHead') + '\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vH = position.y;\n' + H(hook, 'vertex'));
    if (hook && hook.project) vs = vs.replace('#include <project_vertex>', hook.project);
    sh.vertexShader = vs;
    sh.fragmentShader = 'varying float vH;\n' + H(hook, 'fragmentHead') + '\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb *= mix(1.25, 0.35, vH);\n' + H(hook, 'coreFragment'));
  };
  core.customProgramCacheKey = () => key;
  return core;
}
