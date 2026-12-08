# Stage 7: cut a ROWSxCOLS sheet of single objects (emblems, faces, trophies) into one PNG each, for art/atlas7.py.
# usage: cells7.py sheet.png ROWSxCOLS name1,name2,...('-' to skip) outdir center|bottom CELL [--solid]
#   --solid  for closed shapes (emblems, round faces): the shape's mask is closed and its holes filled; more than 2 px inside its edge the colour is
#            taken straight from the sheet at full alpha, so violet paint inside an emblem is not keyed away. Only the 2 px edge ring keeps key()'s soft
#            alpha and pink-spill repair. Each cell keeps only its largest shape (stray specks dropped).
# Prints per cell the share of half-transparent pixels inside the shape (pass mark with --solid: under 4%), EMPTY for a cell with nothing,
# and the count of cells found against the count asked for. PNG only, no webp: nothing from Stage 7 is embedded.
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from slice import key
def figures(rgba, rows, cols):
    """one mask per cell: each shape goes to the cell its centre of mass falls in. A shape taller or wider than 1.4 cells (two emblems touching across
    a grid line) is split first: eroded until it falls apart, then every pixel goes to the nearest piece."""
    H, W = rgba.shape[:2]; solid = rgba[..., 3] > 40; lab, n = ndi.label(ndi.binary_dilation(solid, iterations=3)); ch, cw = H / rows, W / cols
    cells = [[np.zeros_like(solid) for _ in range(cols)] for _ in range(rows)]; pieces = []
    for l, sl in enumerate(ndi.find_objects(lab), 1):
        if sl is None: continue
        m = (lab == l) & solid
        if m.sum() < 30: continue
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if h > 1.4 * ch or w > 1.4 * cw:
            for it in range(1, 40):
                e = ndi.binary_erosion(m, iterations=it); l2, n2 = ndi.label(e); big = [i for i in range(1, n2 + 1) if (l2 == i).sum() > 200]
                if len(big) >= 2: break
            if len(big) >= 2:
                seeds = np.zeros(m.shape, np.int32)
                for j, i in enumerate(big, 1): seeds[l2 == i] = j
                idx = ndi.distance_transform_edt(seeds == 0, return_distances=False, return_indices=True); near = seeds[idx[0], idx[1]]
                print('split a shape spanning cells into', len(big), 'after', it, 'px of erosion')
                for j in range(1, len(big) + 1): pieces.append(m & (near == j))
                continue
        pieces.append(m)
    for m in pieces:
        c = ndi.center_of_mass(m); cells[min(rows - 1, int(c[0] / ch))][min(cols - 1, int(c[1] / cw))] |= m
    return cells
a = sys.argv[1:]; solid = '--solid' in a; a = [x for x in a if x != '--solid']
src, grid, names, out, mode, CELL = a[0], a[1], a[2].split(','), a[3], a[4], int(a[5])
R, C = map(int, grid.lower().split('x')); os.makedirs(out, exist_ok=True)
sheet = Image.open(src).convert('RGB'); orig = np.asarray(sheet); rgba = key(sheet); cells = figures(rgba, R, C)
if len(names) != R * C: print('WARNING: %d names for a %dx%d grid' % (len(names), R, C))
found = 0; bad = []
for i, nm in enumerate(names):
    if nm == '-' or i >= R * C: continue
    m = cells[i // C][i % C]
    if not m.any(): print('EMPTY', nm); continue
    px = rgba.copy()
    if solid:
        F = ndi.binary_fill_holes(ndi.binary_closing(m, iterations=2) | m)
        lab, n = ndi.label(F)
        if n > 1: F = lab == (1 + int(np.argmax(ndi.sum(F, lab, range(1, n + 1)))))
        inner = ndi.binary_erosion(F, iterations=2)
        px[inner, :3] = orig[inner]; px[inner, 3] = 255
        px[..., 3] = np.where(F, px[..., 3], 0); m = F
    else:
        px[..., 3] = np.where(m, px[..., 3], 0)
    ys, xs = np.where(m); b = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
    al = px[..., 3][m]; half = float(((al > 0) & (al < 200)).sum()) / max(1, m.sum()); found += 1
    im = Image.fromarray(px).crop(b); sc = min(CELL * 0.94 / im.width, CELL * (0.94 if mode == 'center' else 0.9) / im.height)
    w, h = max(1, round(im.width * sc)), max(1, round(im.height * sc)); im = im.resize((w, h), Image.LANCZOS)
    S = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0)); S.alpha_composite(im, ((CELL - w) // 2, (CELL - h) // 2 if mode == 'center' else CELL - round(CELL * 0.05) - h))
    S.save(os.path.join(out, nm + '.png'))
    flag = '' if not solid or half < 0.04 else '  <-- over 4%'
    if flag: bad.append(nm)
    print('%-16s %4dx%-4d half-transparent %5.1f%%%s' % (nm, b[2] - b[0], b[3] - b[1], half * 100, flag))
want = len([n for n in names if n != '-'])
print('cells found %d of %d%s' % (found, want, '' if found == want else '  <-- WRONG COUNT: look at the sheet'), ('over 4%: ' + ' '.join(bad)) if bad else '')
