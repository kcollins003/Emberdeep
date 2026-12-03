# Cut a magenta-backed sheet of interface pieces: each piece is trimmed to its own edge and saved at a set size.
# usage: ui.py sheet.png ROWSxCOLS name:W[xH],name:W[xH],...   (row by row, '-' to skip)   -> art/out/ui_<name>.webp
import sys, os, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from slice import key, figures
src, grid, spec = sys.argv[1:4]; rows, cols = map(int, grid.split('x')); out = 'art/out'
rgba = key(Image.open(src)); cells = figures(rgba, rows, cols)
for i, sp in enumerate(spec.split(',')):
    if sp == '-': continue
    nm, sz = sp.split(':'); W, H = (list(map(int, sz.split('x'))) * 2)[:2]
    m = cells[i // cols][i % cols]; ys, xs = np.where(m); b = (xs.min() + 2, ys.min() + 2, xs.max() - 1, ys.max() - 1)   # shave the soft outer edge
    px = rgba.copy(); px[..., 3] = np.where(m, px[..., 3], 0); im = Image.fromarray(px).crop(b)
    print(nm, 'source', im.size, '->', (W, H)); im = im.resize((W, H), Image.LANCZOS)
    im.save(f'{out}/ui_{nm}.webp', 'WEBP', quality=86, method=6); im.save(f'{out}/ui_{nm}.png'); print('  ', os.path.getsize(f'{out}/ui_{nm}.webp'), 'bytes')
