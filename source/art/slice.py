# Cut a 4x4 magenta-backed sheet into one strip of four poses per character: keyed, trimmed, scaled to a common height, feet on a common line.
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
CELL = int(os.environ.get('CELL', 120))
def key(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32); R, G, B = a[..., 0], a[..., 1], a[..., 2]
    m = np.minimum(R, B) - G                       # how magenta a pixel is
    alpha = np.clip(1 - (m - 60) / 90, 0, 1); alpha[(m > 150)] = 0
    # pull the pink out of soft edges
    spill = np.clip(m, 0, None) * (alpha < 1) * (alpha > 0)
    R2 = R - spill * 0.9; B2 = B - spill * 0.9
    out = np.dstack([np.clip(R2, 0, 255), G, np.clip(B2, 0, 255), alpha * 255]).astype(np.uint8)
    # shave one pixel of fringe
    solid = out[..., 3] > 128; er = ndi.binary_erosion(solid, iterations=1); out[..., 3] = np.where(solid & ~er, (out[..., 3] * 0.55).astype(np.uint8), out[..., 3]); out[..., 3][~solid & (out[..., 3] < 60)] = 0
    return out
def figures(rgba, rows=4, cols=4):
    """one mask per cell: the connected blobs whose centre of mass falls in that cell (so a fist over the line stays with its owner)"""
    H, W = rgba.shape[:2]; solid = rgba[..., 3] > 40; lab, n = ndi.label(ndi.binary_dilation(solid, iterations=3))
    com = ndi.center_of_mass(solid, lab, range(1, n + 1)); size = ndi.sum(solid, lab, range(1, n + 1)); owner = {}
    for i, (c, s) in enumerate(zip(com, size)):
        if s < 30 or c[0] != c[0]: continue
        owner[i + 1] = (min(rows - 1, int(c[0] / (H / rows))), min(cols - 1, int(c[1] / (W / cols))))
    cells = [[np.zeros_like(solid) for _ in range(cols)] for _ in range(rows)]
    for l, (r, c) in owner.items(): cells[r][c] |= (lab == l) & solid
    return cells
def strip(rgba, masks, name, out):
    boxes = []
    for m in masks:
        ys, xs = np.where(m)
        if not len(ys): boxes.append(None); continue
        boxes.append((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    hmax = max(b[3] - b[1] for b in boxes if b); wmax = max(b[2] - b[0] for b in boxes if b)
    sc = min((CELL * 0.9) / hmax, (CELL * 0.98) / wmax)
    S = Image.new('RGBA', (CELL * len(masks), CELL), (0, 0, 0, 0))
    for i, (m, b) in enumerate(zip(masks, boxes)):
        if not b: continue
        px = rgba.copy(); px[..., 3] = np.where(m, px[..., 3], 0)
        im = Image.fromarray(px).crop(b); w, h = max(1, round(im.width * sc)), max(1, round(im.height * sc)); im = im.resize((w, h), Image.LANCZOS)
        S.alpha_composite(im, (i * CELL + (CELL - w) // 2, CELL - 6 - h))
    S.save(os.path.join(out, name + '.webp'), 'WEBP', quality=82, method=6); S.save(os.path.join(out, name + '.png'))
    return os.path.getsize(os.path.join(out, name + '.webp'))
if __name__ == '__main__':
    src, names = sys.argv[1], sys.argv[2].split(','); out = sys.argv[3] if len(sys.argv) > 3 else 'art/out'
    rgba = key(Image.open(src)); cells = figures(rgba)
    for r, nm in enumerate(names):
        if nm and nm != '-': print(nm, strip(rgba, cells[r], nm, out), 'bytes')
