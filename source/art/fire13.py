# 3.13 A4: the camp's fire pit (sheet 146, 2x2 on magenta: coals, low, tall leaning left, tall leaning right; the pit stones in the same place in every cell).
# -> the lazy atlas "fire" (keys fi_coals, fi_low, fi_tall_a, fi_tall_b), used by src/03i-camp.js when FIRE_ART is on.
# Every cell is cut with the same square box, so the stones register exactly. The painter's warnings, handled here:
#   - the stones are lit warm in every cell (the painting's own fire light): coals darkens and cools everything but the glowing embers; low a little
#   - the soft flame edges carry magenta: blue is held at or under green everywhere (fire and stones never need more)
#   - the smoke wisp in the coals cell is see-through over magenta and keys to a pink fringe: it is cut away (the game draws its smoke in CSS)
# Prints where the stone ring sits in the cut cell (for FIRE_PIT). Run from the game folder: python3 art/fire13.py
import os, sys, subprocess, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from slice import key
SRC = 'art/raw/146-camp-fire.png'; OUT = 'art/cut13'; os.makedirs(OUT, exist_ok=True)
NAMES = ['fi_coals', 'fi_low', 'fi_tall_a', 'fi_tall_b']; BOX = (33, 0, 594, 561); RING_TOP = 285   # cell px: the stones start about y 289
rgba = key(Image.open(SRC).convert('RGB')); H, W = rgba.shape[:2]; C = W // 2
for i, nm in enumerate(NAMES):
    r, c = i // 2, i % 2; cell = rgba[r * C:(r + 1) * C, c * C:(c + 1) * C].astype(np.float32).copy()
    rgb, a = cell[..., :3], cell[..., 3]
    rgb[..., 2] = np.minimum(rgb[..., 2], rgb[..., 1])        # magenta spill at the soft flame edges: fire and stones never have more blue than green
    if nm == 'fi_coals':
        a[:RING_TOP - 30] = 0                                   # the smoke wisp goes (CSS draws one)
        yy = np.arange(C)[:, None]; a[(yy < RING_TOP) & (a < 250)] = 0   # and its soft foot just above the logs
        lum = rgb @ np.array([0.3, 0.59, 0.11]); ember = (rgb[..., 0] > 150) & (rgb[..., 0] > rgb[..., 1] * 1.9) & (np.arange(C)[:, None] > RING_TOP) & (np.abs(np.arange(C)[None, :] - C / 2) < C * 0.3)
        k = np.where(ember, 1.0, 0.36)[..., None]; grey = lum[..., None]
        rgb[:] = (rgb * 0.6 + grey * 0.4) * k                   # cooled and dark, the embers keep their glow
        rgb[ember] = rgb[ember] * 1.1
    elif nm == 'fi_low':
        rgb[:] = rgb * 0.78
    cell[..., :3] = np.clip(rgb, 0, 255); cell[..., 3] = a
    im = Image.fromarray(cell.astype(np.uint8)).crop(BOX); im.save(f'{OUT}/{nm}.png')
    m = np.asarray(im)[..., 3] > 80; ys, xs = np.where(m[RING_TOP:]);
    print(nm, 'cut', im.size, 'ring x %.3f-%.3f bottom %.3f of the cut cell' % (xs.min() / im.width, xs.max() / im.width, (ys.max() + RING_TOP) / im.height))
subprocess.run([sys.executable, 'art/atlas7.py', 'fire', '256', '2', ','.join(NAMES), '--src', OUT, '--q', '82'], check=True)
