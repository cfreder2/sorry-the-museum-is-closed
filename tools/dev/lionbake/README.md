# lionbake: a Tripo statue down to a game-sized GLB

Tripo's export is about 5M triangles, and its texture is cut into about 490k UV islands, so a simplifier can't keep those UVs. Instead the shape is simplified on its own, given fresh UVs, and the full-detail model is baked onto it.

Run these in a scratch folder, not in the repo. The scratch folder needs:

- `npm i three @gltf-transform/core @gltf-transform/functions meshoptimizer sharp puppeteer-core`
- a Python venv with `pip install xatlas trimesh embreex numpy pillow scipy`

1. `node --max-old-space-size=12000 fbx2glb.mjs <model.fbx> <model.fbm dir> raw.glb`
2. `node --max-old-space-size=14000 lowpoly.mjs 20000 raw.glb`. That writes `high_*.bin` and `low_20000_{pos,idx}.bin`.
3. `python -I bake.py low_20000 <model.fbm dir> bake20k 2048`
4. `node make_glb.mjs bake20k lion_<side>.glb 1024`
5. To check the result: serve the scratch folder's parent, then run `node render.mjs <port> high lion_<side>.glb`.
   viewer.html expects Tripo's textures at `../lionzip/<name>.fbm/`.

The FBX's UVs have v=0 at the bottom of Tripo's images; bake.py flips them. The normal map is in object space,
so after loading set `material.normalMapType = THREE.ObjectSpaceNormalMap` (the material's extras say `normalSpace: 'object'`).
Tripo's roughness/metal map was flat (roughness about 0.95, metal about 0.04), so make_glb.mjs uses those two numbers in its place.

North lion, 12 Dec 2026: 20,000 triangles, 1K base colour and normal maps, 1.36 MB (assets/models/lion_north.glb).
