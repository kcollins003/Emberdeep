# Cut a sheet of effect frames painted on pure black into strips with see-through backgrounds: how bright a pixel is becomes how solid it is, so the game can lay the light over anything.
# usage: fx.py sheet.png ROWSxCOLS name:frames[:size[:solid]],...   frames are taken in reading order; size is the output cell (default 112);
#        "solid" keeps anything that is not near-black fully opaque (arrows, rocks) instead of fading with brightness.   -> art/out/fx_<name>.webp
import sys, numpy as np
from PIL import Image
src, grid, spec = sys.argv[1:4]; rows, cols = map(int, grid.split('x'))
im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32); H, W = im.shape[:2]; ch, cw = H / rows, W / cols; i = 0
for sp in spec.split(','):
    q = sp.split(':'); nm, n = q[0], int(q[1]); S = int(q[2]) if len(q) > 2 and q[2] else 112; solid = len(q) > 3
    if nm == '-': i += n; continue
    out = Image.new('RGBA', (S * n, S), (0, 0, 0, 0))
    for k in range(n):
        r, c = divmod(i, cols); i += 1; cell = im[int(r * ch):int((r + 1) * ch), int(c * cw):int((c + 1) * cw)]
        mx = cell.max(axis=2); a = np.clip((mx - 14) * (6.0 if solid else 1.5), 0, 255)
        # fade the outer rim of the cell so a neighbour's glow never shows as a hard edge
        yy, xx = np.mgrid[0:cell.shape[0], 0:cell.shape[1]]; e = np.minimum(np.minimum(xx, cell.shape[1] - 1 - xx), np.minimum(yy, cell.shape[0] - 1 - yy)) / (cell.shape[0] * 0.05); a *= np.clip(e, 0, 1)
        rgb = cell if solid else np.clip(cell * 255.0 / np.maximum(mx, 1)[..., None], 0, 255)      # un-darken: the alpha now carries the brightness
        px = np.dstack([rgb, a]).astype(np.uint8); out.alpha_composite(Image.fromarray(px, 'RGBA').resize((S, S), Image.LANCZOS), (k * S, 0))
    out.save(f'art/out/fx_{nm}.webp', 'WEBP', quality=82, alpha_quality=90, method=6); out.save(f'art/out/fx_{nm}.png'); print('fx_' + nm, n, 'frames', out.size)
