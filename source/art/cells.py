# Cut a 4x4 sheet of single objects into one image each. usage: cells.py sheet.png name1,name2,...(16, '-' to skip) out mode(center|bottom) cell
import sys, os, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from slice import key, figures
src, names, out, mode, CELL = sys.argv[1], sys.argv[2].split(','), sys.argv[3], sys.argv[4], int(sys.argv[5]); G = int(sys.argv[6]) if len(sys.argv) > 6 else 4  # G: cells per side (4, or 3 for a 3x3 sheet)
rgba = key(Image.open(src)); cells = figures(rgba, G, G); tot = 0
for i, nm in enumerate(names):
    if nm == '-': continue
    m = cells[i // G][i % G]; ys, xs = np.where(m)
    if not len(ys): print('EMPTY', nm); continue
    b = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); px = rgba.copy(); px[..., 3] = np.where(m, px[..., 3], 0)
    im = Image.fromarray(px).crop(b); sc = min(CELL * 0.94 / im.width, CELL * (0.94 if mode == 'center' else 0.9) / im.height)
    w, h = max(1, round(im.width * sc)), max(1, round(im.height * sc)); im = im.resize((w, h), Image.LANCZOS)
    S = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0)); S.alpha_composite(im, ((CELL - w) // 2, (CELL - h) // 2 if mode == 'center' else CELL - round(CELL * 0.05) - h))
    S.save(os.path.join(out, nm + '.webp'), 'WEBP', quality=84, method=6); S.save(os.path.join(out, nm + '.png')); tot += os.path.getsize(os.path.join(out, nm + '.webp'))
print('wrote', len([n for n in names if n != '-']), 'total bytes', tot)
