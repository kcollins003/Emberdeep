# 3.10 "Presence": cut sheet 128 (sixteen scene pieces). Run from the game folder: python3 art/presence10.py [--skip q_a,q_b]
# Standing pieces stand on the cell's base line (cells.py bottom); the hatch is a floor decal, centred and dimmed like the Stage 6 decals.
# A cell that fails its look (see STAGE310.md section 7) is left out with --skip: its alt in SCENE_RECIPES takes over in the game.
import os, subprocess, sys, numpy as np
from PIL import Image, ImageEnhance
R = 'art/raw/128-scene-props.png'; run = lambda *c: subprocess.run([sys.executable] + list(c), check=True)
skip = set(sys.argv[sys.argv.index('--skip') + 1].split(',')) if '--skip' in sys.argv else set()
CELLS = 'q_coffin,q_coffin_open,q_coffin_lid,q_candles_dead,q_bedroll,q_bedroll_b,q_bedroll_tied,q_fire_dead,q_core,q_vessel,q_vessel_dark,q_hatch,q_chain_end,q_lectern,q_candle_one,q_oil'.split(',')
stand = ','.join('-' if k == 'q_hatch' or k in skip else k for k in CELLS)
flat = ','.join(k if k == 'q_hatch' and k not in skip else '-' for k in CELLS)
for k in skip:   # a piece left out must not linger from an earlier cut
    for e in ('webp', 'png'):
        if os.path.exists('art/out/%s.%s' % (k, e)): os.remove('art/out/%s.%s' % (k, e))
run('art/cells.py', R, stand, 'art/out', 'bottom', '112')
if 'q_hatch' not in skip:
    run('art/cells.py', R, flat, 'art/out', 'center', '112')
    im = Image.open('art/out/q_hatch.png').convert('RGBA'); A = np.asarray(im).astype(np.float32)
    A[..., :3] *= 0.7; A[..., 3] = np.where(A[..., 3] < 250, A[..., 3] * 0.8, A[..., 3])
    im = ImageEnhance.Color(Image.fromarray(np.clip(A, 0, 255).astype(np.uint8))).enhance(0.85); im.save('art/out/q_hatch.png')
tot = 0
for k in CELLS:
    if k in skip or not os.path.exists('art/out/%s.png' % k): continue
    Image.open('art/out/%s.png' % k).save('art/out/%s.webp' % k, 'WEBP', quality=80, method=6); tot += os.path.getsize('art/out/%s.webp' % k)
print('sheet 128: %d pieces, %d bytes embedded' % (len([k for k in CELLS if k not in skip]), tot))
