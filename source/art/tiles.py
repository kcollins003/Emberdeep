# Cut a 4x4 sheet of square tiles. usage: tiles.py sheet.png name,... out size  (names: 16, '-' skips; a name ending in 'w' or containing '_w' is a wall and kept lighter)
import sys, os, numpy as np
from PIL import Image, ImageEnhance
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from slice import key, figures
src, names, out, SZ = sys.argv[1], sys.argv[2].split(','), sys.argv[3], int(sys.argv[4])
im0 = Image.open(src).convert('RGB'); rgba = key(im0); solid = rgba[..., 3] > 128; H, W = solid.shape; tot = 0
for i, nm in enumerate(names):
    if nm == '-': continue
    r, c = i // 4, i % 4; m = np.zeros_like(solid); m[r * H // 4:(r + 1) * H // 4, c * W // 4:(c + 1) * W // 4] = solid[r * H // 4:(r + 1) * H // 4, c * W // 4:(c + 1) * W // 4]; ys, xs = np.where(m)
    if not len(ys): print('EMPTY', nm); continue
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1; side = min(x1 - x0, y1 - y0); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; h = side * 0.47
    t = im0.crop((round(cx - h), round(cy - h), round(cx + h), round(cy + h))).resize((SZ, SZ), Image.LANCZOS)
    a = np.asarray(t).astype(np.float32); lum = (a * [0.3, 0.59, 0.11]).sum(-1).mean(); target = 92 if '_w' in nm else 58
    a = np.clip(a * (target / max(1, lum)), 0, 255); t = Image.fromarray(a.astype(np.uint8)); t = ImageEnhance.Contrast(t).enhance(0.9 if '_w' in nm else 0.8)
    t.save(os.path.join(out, nm + '.webp'), 'WEBP', quality=80, method=6); t.save(os.path.join(out, nm + '.png')); tot += os.path.getsize(os.path.join(out, nm + '.webp')); print(nm, 'box', x1 - x0, y1 - y0, 'lum', round(lum))
print('total bytes', tot)
