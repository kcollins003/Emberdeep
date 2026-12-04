# Stage 6 "Place": cut all eleven sheets (105 to 115) in one go. Run from the game folder: python3 art/place6.py
# Floors and caps: art/tiles6.py. Standing dressing and ground decals: art/cells.py, then the decals are dimmed (they were painted brighter than asked and must sit under loot).
# Camp and zone cards: art/scene.py into art/scene/ (separate files, not embedded).
import os, subprocess, sys, numpy as np
from PIL import Image, ImageEnhance
R = 'art/raw/'; run = lambda *c: subprocess.run([sys.executable] + list(c), check=True)
Z = lambda ks: ','.join('t%d_%s' % (z, k) for z in range(5) for k in ks)
run('art/tiles6.py', R + '111-floors.png', '5x3', Z(['c0', 'c1', 'c2']), 'art/out', '96', '--lum', '52', '--contrast', '0.75', '--sat', '0.8', '--flat', '24')
run('art/tiles6.py', R + '112-wallcaps.png', '5x3', Z(['k0', 'k1', 'ke']), 'art/out', '96', '--lum', '34', '--contrast', '0.8', '--flat', '24', '--keep-lum', 'ke')
run('art/cells.py', R + '113-props-a.png', 'd_crate,d_crates,d_pillar,d_pillarb,d_rubble,d_bones,d_rack,d_shelf,d_sarc,d_altar,d_candles,d_urns,d_tent,d_fire,d_stalag,d_shroom', 'art/out', 'bottom', '112')
run('art/cells.py', R + '114-props-b.png', 'd_ice,d_icepillar,d_drift,d_knight,d_anvil,d_furnace,d_cage,d_chains,d_obelisk,d_crystal,d_spire,d_idol,d_banner,d_table,d_cauldron,d_well', 'art/out', 'bottom', '112')
G = 'g_runner,g_rug,g_bones,g_stain,g_web,g_cracks,g_moss,g_straw,g_ice,g_snow,g_lava,g_scorch,g_runes,g_rift,g_grate,g_puddle'
run('art/cells.py', R + '115-decals.png', G, 'art/out', 'center', '96')
# decals: darker and duller; the glowing ones (lava, runes, rift) keep more of their light. A 1 px softer edge takes the last of the pink fringe off thin strands.
DIM = {'g_lava': 0.8, 'g_runes': 0.72, 'g_rift': 0.75, 'g_ice': 0.66, 'g_snow': 0.6, 'g_web': 0.7}
tot = 0
for k in G.split(','):
    im = Image.open('art/out/%s.png' % k).convert('RGBA'); A = np.asarray(im).astype(np.float32); d = DIM.get(k, 0.6)
    A[..., :3] *= d; A[..., 3] = np.where(A[..., 3] < 250, A[..., 3] * 0.8, A[..., 3])
    im = ImageEnhance.Color(Image.fromarray(np.clip(A, 0, 255).astype(np.uint8))).enhance(0.85)
    im.save('art/out/%s.webp' % k, 'WEBP', quality=78, method=6); im.save('art/out/%s.png' % k); tot += os.path.getsize('art/out/%s.webp' % k)
print('decals dimmed, bytes', tot)
# standing pieces a little lighter on the page (quality 80 instead of cells.py's 84): the web app stays under 3.3 MB
import glob
for f in glob.glob('art/out/d_*.png'): Image.open(f).save(f[:-4] + '.webp', 'WEBP', quality=80, method=6)
print('dressing bytes', sum(os.path.getsize(f) for f in glob.glob('art/out/d_*.webp')))
run('art/scene.py', R + '105-camp.png', 'camp', '720', '--crop', '0.07,0.70', '--q', '76')
for i, n in enumerate(['crypt', 'caverns', 'vault', 'hellforge', 'abyss']):
    run('art/scene.py', R + '%d-card-%s.png' % (106 + i, n), 'zone%d' % i, '800', '--card', '--dark', '0.4' if n == 'vault' else '0.55')
