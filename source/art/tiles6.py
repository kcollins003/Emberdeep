# Stage 6: cut a ROWSxCOLS sheet of tiles on magenta (calm floors, wall caps). The painted tiles are not square (about 314x283), so each is squashed to a square rather than cropped.
# usage: tiles6.py sheet.png 5x3 name,... out size [--lum N] [--contrast K] [--sat K] [--flat PX] [--keep-lum SUFFIX]
#   --flat PX   take out blotchy light and dark (a PX-wide blur of the brightness is subtracted, its mean added back) so neighbouring tiles meet at the same brightness
#   --keep-lum S  tiles whose name ends in S (the lip tile) are not flattened and take their brightness from the upper 70% only, so the lit lip stays lit
# Prints brightness mean and spread per tile (pass marks: calm floors <= 7, caps <= 9) and writes shots/tiles6-<sheet>.png: each tile 4x4 with turns and mirrors, at 2x, to look for seams.
import sys, os, numpy as np
from PIL import Image, ImageEnhance
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from slice import key
a = sys.argv[1:]; opt = lambda k, d: type(d)(a[a.index(k) + 1]) if k in a else d
src, grid, names, out, SZ = a[0], a[1], a[2].split(','), a[3], int(a[4]); R, C = map(int, grid.split('x'))
LUM, CON, SAT, FLAT, KEEP = opt('--lum', 52.0), opt('--contrast', 0.7), opt('--sat', 1.0), opt('--flat', 0.0), opt('--keep-lum', '#')
im0 = Image.open(src).convert('RGB'); solid = key(im0)[..., 3] > 128; H, W = solid.shape; tot = 0; tiles = []
lumof = lambda x: (x[..., :3] * [0.3, 0.59, 0.11]).sum(-1)
for i, nm in enumerate(names):
    if nm == '-': continue
    r, c = i // C, i % C; y0, y1, x0, x1 = r * H // R, (r + 1) * H // R, c * W // C, (c + 1) * W // C
    ys, xs = np.where(solid[y0:y1, x0:x1])
    if not len(ys): print('EMPTY', nm); continue
    bx0, by0, bx1, by1 = x0 + xs.min(), y0 + ys.min(), x0 + xs.max() + 1, y0 + ys.max() + 1; ix, iy = (bx1 - bx0) * 0.02, (by1 - by0) * 0.02
    t = im0.crop((round(bx0 + ix), round(by0 + iy), round(bx1 - ix), round(by1 - iy))).resize((SZ, SZ), Image.LANCZOS)
    keep = nm.endswith(KEEP); A = np.asarray(t).astype(np.float32)
    if FLAT and not keep: L = lumof(A); A = A + (L.mean() - ndi.gaussian_filter(L, FLAT * SZ / 96))[..., None]
    ref = lumof(A[:int(SZ * 0.7)] if keep else A).mean(); A = np.clip(A * (LUM / max(1, ref)), 0, 255)
    t = Image.fromarray(A.astype(np.uint8)); t = ImageEnhance.Contrast(t).enhance(CON); t = ImageEnhance.Color(t).enhance(SAT)
    t.save(os.path.join(out, nm + '.webp'), 'WEBP', quality=80, method=6); t.save(os.path.join(out, nm + '.png')); tot += os.path.getsize(os.path.join(out, nm + '.webp'))
    L = lumof(np.asarray(t).astype(np.float32)); rows = L.mean(1)
    lip = '' if not keep else ' lip rows %d..%d of %d' % (int(np.argmax(np.diff(rows[SZ // 2:])) + SZ // 2 + 1), SZ, SZ)
    print(nm, 'box', bx1 - bx0, by1 - by0, 'mean', round(L.mean()), 'spread', round(L.std(), 1) if not keep else round(L[:int(SZ * 0.7)].std(), 1), lip); tiles.append(t)
print('total bytes', tot)
# check picture: every tile repeated 4x4 with the game's turns and mirrors, at 2x
if tiles:
    n = len(tiles); cols = C; rows = (n + cols - 1) // cols; S = SZ * 4
    P = Image.new('RGB', (cols * (S + 8), rows * (S + 8)), (255, 0, 255))
    for k, t in enumerate(tiles):
        for j in range(16):
            v = (j * 7 + k) % 8; u = t.rotate(90 * (v & 3)); u = u.transpose(Image.FLIP_LEFT_RIGHT) if v >= 4 else u
            P.paste(u, ((k % cols) * (S + 8) + (j % 4) * SZ, (k // cols) * (S + 8) + (j // 4) * SZ))
    os.makedirs('shots', exist_ok=True); P.resize((P.width * 2, P.height * 2), Image.NEAREST).save('shots/tiles6-' + os.path.basename(src)[:-4] + '.png')
