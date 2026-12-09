# 3.13 A5: the camp's people redrawn in the hero's build (sheet 136, 3 columns x 2 rows on magenta: Dagna, Merrow, Lucky; row 2 is the same three a breath later).
# Re-cut into the lazy atlas "people" under the same keys as sheet 130 (pe_dagna, pe_dagna_b, pe_merrow, ...), so the game needs no change beyond the measured sizes.
# Row 2 is painted about 8 px higher in its cells and 7-12 px taller: each breath frame is moved down so its feet sit exactly on its row-1 feet, and if it is more than
# 1.2% taller it is scaled down about its feet to that (a bigger change reads as a hop, not a breath). Prints each figure's painted height and feet as fractions of the cell
# (for CAMP_FIG in src/03i-camp.js). Run from the game folder: python3 art/people13.py
import os, sys, subprocess, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from slice import key, figures
SRC = 'art/raw/136-camp-people.png'; OUT = 'art/cut11'; os.makedirs(OUT, exist_ok=True)
NAMES = ['dagna', 'merrow', 'lucky']; CELL = 256; BREATH = 1.012
rgba = key(Image.open(SRC).convert('RGB')); cells = figures(rgba, 2, 3); H, W = rgba.shape[:2]; ch, cw = H // 2, W // 3
def box(m): ys, xs = np.where(m); return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
for c, nm in enumerate(NAMES):
    fig = []
    for r in range(2):
        m = cells[r][c]; px = rgba.copy(); px[..., 3] = np.where(m, px[..., 3], 0)
        cell = px[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw]; mm = m[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw]
        fig.append((Image.fromarray(cell), box(mm)))
    (im1, b1), (im2, b2) = fig
    h1, h2 = b1[3] - b1[1], b2[3] - b2[1]; k = min(1.0, h1 * BREATH / h2)
    # the breath frame: scaled about its feet if needed, then its feet put on row 1's feet (same x centre as painted)
    cut2 = im2.crop(b2); w2, hh2 = max(1, round(cut2.width * k)), max(1, round(cut2.height * k)); cut2 = cut2.resize((w2, hh2), Image.LANCZOS)
    cx2 = (b2[0] + b2[2]) / 2; out2 = Image.new('RGBA', im2.size, (0, 0, 0, 0)); out2.alpha_composite(cut2, (round(cx2 - w2 / 2), b1[3] - hh2))
    for im, suf in ((im1, ''), (out2, '_b')):
        im.resize((CELL, CELL), Image.LANCZOS).save(f'{OUT}/pe_{nm}{suf}.png')
    a = np.asarray(im1)[..., 3] > 80; ys, xs = np.where(a); a2 = np.asarray(out2)[..., 3] > 80; ys2, _ = np.where(a2)
    print('%-7s fig h %.4f  feet %.4f  top %.4f | breath: feet %+d px, head %+d px (scaled %.3f)  [fractions of the cell]' % (nm, (ys.max() + 1 - ys.min()) / ch, (ys.max() + 1) / ch, ys.min() / ch, (ys2.max() - ys.max()), (ys.min() - ys2.min()), k))
subprocess.run([sys.executable, 'art/atlas7.py', 'people', '192', '3', ','.join('pe_' + n + s for s in ('', '_b') for n in NAMES), '--src', OUT], check=True)
