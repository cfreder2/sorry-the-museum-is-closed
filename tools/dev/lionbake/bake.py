"""Bake the high-poly Tripo lion onto a simplified copy.

usage: bake.py <low_prefix> <tex_dir> <out_dir> [res]
Reads high_{pos,nrm,uv,idx}.bin and <low_prefix>_{pos,idx}.bin from the working directory.
Writes <out_dir>/{pos,nrm,uv,idx}.bin and basecolor.png, normal_os.png (object-space), rm.png.
"""
import sys, os, time
import numpy as np
from PIL import Image
import xatlas, trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector
from scipy import ndimage as ndi

Image.MAX_IMAGE_PIXELS = None
low_prefix, tex_dir, out_dir = sys.argv[1:4]
RES = int(sys.argv[4]) if len(sys.argv) > 4 else 2048
os.makedirs(out_dir, exist_ok=True)
t0 = time.time()
def log(*a): print(f'[{time.time() - t0:6.1f}s]', *a, flush=True)

hp = np.fromfile('high_pos.bin', np.float32).reshape(-1, 3)
hn = np.fromfile('high_nrm.bin', np.float32).reshape(-1, 3)
hu = np.fromfile('high_uv.bin', np.float32).reshape(-1, 2)
hi = np.fromfile('high_idx.bin', np.uint32).reshape(-1, 3)
lp = np.fromfile(low_prefix + '_pos.bin', np.float32).reshape(-1, 3)
li = np.fromfile(low_prefix + '_idx.bin', np.uint32).reshape(-1, 3)
log('high', len(hi), 'tris; low', len(li), 'tris')

# low-poly smooth normals (area weighted): they only aim the bake rays
fn = np.cross(lp[li[:, 1]] - lp[li[:, 0]], lp[li[:, 2]] - lp[li[:, 0]])
ln = np.zeros_like(lp)
for k in range(3): np.add.at(ln, li[:, k], fn)
ln /= np.linalg.norm(ln, axis=1, keepdims=True) + 1e-12

# fresh UVs
atlas = xatlas.Atlas()
atlas.add_mesh(lp, li, ln)
po = xatlas.PackOptions(); po.resolution = RES; po.padding = 4; po.bilinear = True
co = xatlas.ChartOptions()
atlas.generate(co, po)
vmap, nidx, nuv = atlas[0]
P, N, UV, I = lp[vmap], ln[vmap], nuv.astype(np.float32), nidx.astype(np.uint32)
log('atlas', atlas.width, 'x', atlas.height, 'charts', atlas.chart_count, 'utilization', round(float(atlas.utilization), 3), 'verts', len(P))

# rasterise every low triangle into texel space; texel (x, y) centre is uv ((x+.5)/R, (y+.5)/R), image row 0 = v 0
R = RES
tri_of = np.full((R, R), -1, np.int32)
bary = np.zeros((R, R, 3), np.float32)
uvp = UV * R
for t, (a, b, c) in enumerate(I):
    A, B, C = uvp[a], uvp[b], uvp[c]
    x0, x1 = int(np.floor(min(A[0], B[0], C[0]))), int(np.ceil(max(A[0], B[0], C[0])))
    y0, y1 = int(np.floor(min(A[1], B[1], C[1]))), int(np.ceil(max(A[1], B[1], C[1])))
    x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, R - 1), min(y1, R - 1)
    if x1 < x0 or y1 < y0: continue
    xs, ys = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
    v0, v1 = B - A, C - A
    den = v0[0] * v1[1] - v1[0] * v0[1]
    if abs(den) < 1e-12: continue
    px, py = xs - A[0], ys - A[1]
    w1 = (px * v1[1] - v1[0] * py) / den
    w2 = (v0[0] * py - px * v0[1]) / den
    w0 = 1 - w1 - w2
    e = -0.6 / max(np.sqrt(abs(den)), 1)          # a little past the edges, so seams are covered
    inside = (w0 >= e) & (w1 >= e) & (w2 >= e)
    yy, xx = (ys[inside] - 0.5).astype(int), (xs[inside] - 0.5).astype(int)
    strict = (w0[inside] >= 0) & (w1[inside] >= 0) & (w2[inside] >= 0)
    # a texel strictly inside wins over one only near an edge
    take = strict | (tri_of[yy, xx] < 0)
    yy, xx = yy[take], xx[take]
    tri_of[yy, xx] = t
    bary[yy, xx] = np.stack([w0[inside][take], w1[inside][take], w2[inside][take]], 1)
ys, xs = np.nonzero(tri_of >= 0)
tt = tri_of[ys, xs]; bw = np.clip(bary[ys, xs], 0, 1); bw /= bw.sum(1, keepdims=True)
pts = (P[I[tt, 0]] * bw[:, :1] + P[I[tt, 1]] * bw[:, 1:2] + P[I[tt, 2]] * bw[:, 2:])
nrm = (N[I[tt, 0]] * bw[:, :1] + N[I[tt, 1]] * bw[:, 1:2] + N[I[tt, 2]] * bw[:, 2:])
nrm /= np.linalg.norm(nrm, axis=1, keepdims=True) + 1e-12
log('texels', len(pts))

# cast both ways from each texel's point; keep the nearer hit
hm = trimesh.Trimesh(hp, hi, process=False)
rmi = RayMeshIntersector(hm)
log('embree scene built')
MAXD = 0.03
best_d = np.full(len(pts), np.inf); best_t = np.full(len(pts), -1, np.int64); best_l = np.zeros_like(pts)
for sgn in (1, -1):
    d = nrm * sgn
    org = pts - d * 1e-4
    tri, ray, loc = rmi.intersects_id(org, d, multiple_hits=False, return_locations=True)
    dist = np.linalg.norm(loc - org[ray], axis=1)
    better = (dist < best_d[ray]) & (dist < MAXD)
    r = ray[better]
    best_d[r], best_t[r], best_l[r] = dist[better], tri[better], loc[better]
    log('rays', '+' if sgn > 0 else '-', 'hits', len(ray))
ok = best_t >= 0
log('texels with a hit', ok.sum(), 'of', len(ok), f'({ok.mean():.4f})')
# texels that missed (a crease, an overhang): nearest point on the high mesh
miss = np.nonzero(~ok)[0]
if len(miss):
    from scipy.spatial import cKDTree
    cen = hp[hi].mean(1)
    cd, ct = cKDTree(cen).query(pts[miss])
    best_t[miss], best_l[miss] = ct, cen[ct]           # the nearest high triangle's centre is close enough here
    log('nearest-triangle fallback', len(miss), 'max dist', float(cd.max()))

# what the high mesh looks like at each hit
ht = hi[best_t]
hb = trimesh.triangles.points_to_barycentric(hp[ht], best_l)
hb = np.clip(hb, 0, 1); hb /= hb.sum(1, keepdims=True)
huv = (hu[ht[:, 0]] * hb[:, :1] + hu[ht[:, 1]] * hb[:, 1:2] + hu[ht[:, 2]] * hb[:, 2:])
hnr = (hn[ht[:, 0]] * hb[:, :1] + hn[ht[:, 1]] * hb[:, 1:2] + hn[ht[:, 2]] * hb[:, 2:])
hnr /= np.linalg.norm(hnr, axis=1, keepdims=True) + 1e-12

def sampler(path):
    im = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
    H, W = im.shape[:2]
    def s(uv):  # the FBX's uv: v=0 is the BOTTOM row of Tripo's images (checked against seam colours)
        x = np.clip(uv[:, 0] * W - 0.5, 0, W - 1.001); y = np.clip((1 - uv[:, 1]) * H - 0.5, 0, H - 1.001)
        x0, y0 = np.floor(x).astype(int), np.floor(y).astype(int); fx, fy = (x - x0)[:, None], (y - y0)[:, None]
        return (im[y0, x0] * (1 - fx) * (1 - fy) + im[y0, x0 + 1] * fx * (1 - fy) + im[y0 + 1, x0] * (1 - fx) * fy + im[y0 + 1, x0 + 1] * fx * fy)
    return s

files = os.listdir(tex_dir)
find = lambda suf: os.path.join(tex_dir, next(f for f in files if f.endswith(suf)))
out = {}
out['basecolor'] = sampler(find('_basecolor.jpg'))(huv)
out['rm'] = sampler(find('_rm.jpg'))(huv)
out['normal_os'] = (hnr * 0.5 + 0.5) * 255
log('sampled')

# write, with every empty texel filled from its nearest baked one (padding for mipmaps)
filled = tri_of >= 0
_, (iy, ix) = ndi.distance_transform_edt(~filled, return_indices=True)
for name, vals in out.items():
    img = np.zeros((R, R, 3), np.float32); img[ys, xs] = vals
    img = img[iy, ix]
    # our row 0 is v = 0, which glTF puts at the top of the image: no flip needed
    Image.fromarray(np.clip(img + 0.5, 0, 255).astype(np.uint8)).save(os.path.join(out_dir, name + '.png'))
for k, a in (('pos', P), ('nrm', N), ('uv', UV)): a.astype(np.float32).tofile(os.path.join(out_dir, k + '.bin'))
I.astype(np.uint32).tofile(os.path.join(out_dir, 'idx.bin'))
log('done ->', out_dir)
