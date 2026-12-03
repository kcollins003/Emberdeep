# Cut several versions of the same 4x4 hero sheet with ONE shared transform taken from the reference sheet, so the versions line up pixel for pixel.
# usage: slice_ref.py ref.png sheet.png names(4, comma) suffix out [anchor=ref|own]
import sys, os, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from slice import key, figures
CELL = int(os.environ.get('CELL', 120)); SHR = float(os.environ.get('SHR', 0.86))
ref, src, names, suf, out = sys.argv[1], sys.argv[2], sys.argv[3].split(','), sys.argv[4], sys.argv[5]; anchor = sys.argv[6] if len(sys.argv) > 6 else 'ref'
R = key(Image.open(ref)); RC = figures(R); T = key(Image.open(src).resize(Image.open(ref).size, Image.LANCZOS)); TC = figures(T)
def box(m):
    ys, xs = np.where(m); return (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1) if len(ys) else None
for r, nm in enumerate(names):
    if nm == '-': continue
    rb = [box(RC[r][c]) for c in range(4)]; hmax = max(b[3] - b[1] for b in rb); wmax = max(b[2] - b[0] for b in rb)
    sc = min(CELL * 0.9 / hmax, CELL * 0.98 / wmax) * SHR; S = Image.new('RGBA', (CELL * 4, CELL), (0, 0, 0, 0)); offs = []
    for c in range(4):
        m = TC[r][c]; tb = box(m)
        if not tb: continue
        a = rb[c] if anchor == 'ref' else tb; ax, ay = (a[0] + a[2]) / 2, a[3]
        px = T.copy(); px[..., 3] = np.where(m, px[..., 3], 0); im = Image.fromarray(px).crop(tb)
        w, h = max(1, round(im.width * sc)), max(1, round(im.height * sc)); im = im.resize((w, h), Image.LANCZOS)
        dx = round(c * CELL + CELL / 2 + (tb[0] - ax) * sc); dy = round(CELL - 6 + (tb[1] - ay) * sc)
        tmp = Image.new('RGBA', S.size, (0, 0, 0, 0)); tmp.paste(im, (dx, dy)); cellmask = Image.new('L', S.size, 0); cellmask.paste(255, (c * CELL, 0, (c + 1) * CELL, CELL)); S.paste(tmp, (0, 0), Image.composite(tmp.split()[3], Image.new('L', S.size, 0), cellmask))
        offs.append((round(((tb[0] + tb[2]) / 2 - (rb[c][0] + rb[c][2]) / 2)), tb[3] - rb[c][3], (tb[2] - tb[0]) - (rb[c][2] - rb[c][0]), (tb[3] - tb[1]) - (rb[c][3] - rb[c][1])))
    S.save(os.path.join(out, nm + suf + '.webp'), 'WEBP', quality=84, method=6); S.save(os.path.join(out, nm + suf + '.png'))
    print(nm + suf, os.path.getsize(os.path.join(out, nm + suf + '.webp')), 'shift(dx,dfeet,dw,dh) per pose', offs)
