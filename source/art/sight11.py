# 3.10.1 "Sight": cut sheets 129 (odds and ends, 4x4) and 130 (the camp's people, 3x2). Run from the game folder: python3 art/sight11.py [--skip k1,k2]
# 129 -> art/out/*.webp (embedded): i_scrap, the currency icons c_*, the sleep wisp, the chain link, the cold plate, and the two bronze frames ui_mini / ui_chip
#        (their magenta middles must come out see-through: checked below; the spares sp1..sp4 are not cut).
# 130 -> art/cut11/pe_*.png, then art/atlas7.py lays them into the lazy atlas art/scene/people.<hash>.webp (never embedded). Every figure keeps its place in its
#        cell (one scale for all six), so the three share a foot line and row 2 sits exactly on row 1 for the two-frame breath.
# A cell that fails its look is left out with --skip: the game then keeps its fallback for that piece alone. Check pictures: shots/sight-cut129.png, shots/atlas-people.png.
import os, sys, subprocess, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from slice import key, figures
run = lambda *c: subprocess.run([sys.executable] + list(c), check=True)
skip = set(sys.argv[sys.argv.index('--skip') + 1].split(',')) if '--skip' in sys.argv else set()
R129, R130 = 'art/raw/129-odds.png', 'art/raw/130-camp-people.png'
C129 = 'i_scrap,c_gold,c_dust,c_crystal,c_ember,c_shard,c_key,ui_mini,ui_chip,x_sleep,x_chain,x_plate,-,-,-,-'.split(',')
SIZE = {'i_scrap': 96, 'c_gold': 64, 'c_dust': 64, 'c_crystal': 64, 'c_ember': 64, 'c_shard': 64, 'c_key': 64, 'ui_mini': 192, 'ui_chip': 64, 'x_sleep': 64, 'x_chain': 96, 'x_plate': 112}
for k in SIZE:   # a piece left out must not linger from an earlier cut
    if k in skip:
        for e in ('webp', 'png'):
            if os.path.exists('art/out/%s.%s' % (k, e)): os.remove('art/out/%s.%s' % (k, e))
if os.path.exists(R129):
    for sz in sorted(set(SIZE.values())):
        names = ','.join(k if k != '-' and k not in skip and SIZE[k] == sz else '-' for k in C129)
        if names.replace('-', '').replace(',', ''): run('art/cells.py', R129, names, 'art/out', 'center', str(sz))
    for k in ('ui_mini', 'ui_chip'):   # the frames: their middles must be see-through
        if k in skip or not os.path.exists('art/out/%s.png' % k): continue
        A = np.asarray(Image.open('art/out/%s.png' % k).convert('RGBA')); s = A.shape[0]; mid = A[int(s * 0.4):int(s * 0.6), int(s * 0.4):int(s * 0.6), 3]
        print('%s middle: max alpha %d (want 0)' % (k, mid.max()))
    tot = sum(os.path.getsize('art/out/%s.webp' % k) for k in SIZE if k not in skip and os.path.exists('art/out/%s.webp' % k))
    print('sheet 129: %d pieces, %d bytes embedded' % (len([k for k in SIZE if k not in skip]), tot))
    # a check picture: every piece on dark, mid and light grey
    ks = [k for k in SIZE if os.path.exists('art/out/%s.png' % k)]; W = Image.new('RGBA', (len(ks) * 100, 300), (0, 0, 0, 255))
    for i, k in enumerate(ks):
        im = Image.open('art/out/%s.png' % k).convert('RGBA').resize((96, 96), Image.LANCZOS)
        for j, bg in enumerate([(30, 30, 30), (110, 110, 110), (220, 220, 220)]): W.paste(Image.new('RGBA', (100, 100), bg + (255,)), (i * 100, j * 100)); W.alpha_composite(im, (i * 100 + 2, j * 100 + 2))
    if os.path.isdir('shots'): W.convert('RGB').save('shots/sight-cut129.png')
else: print('sheet 129 not here: nothing cut (the game keeps its fallbacks)')
P130 = ['pe_dagna', 'pe_merrow', 'pe_lucky', 'pe_dagna_b', 'pe_merrow_b', 'pe_lucky_b']
if os.path.exists(R130):
    os.makedirs('art/cut11', exist_ok=True)
    sheet = Image.open(R130).convert('RGB'); rgba = key(sheet); cells = figures(rgba, 2, 3); H, Wd = rgba.shape[:2]; ch, cw = H // 2, Wd // 3
    for i, k in enumerate(P130):
        f = 'art/cut11/%s.png' % k
        if k in skip:
            if os.path.exists(f): os.remove(f)
            continue
        r, c = i // 3, i % 3; m = cells[r][c]
        if not m.any(): print('EMPTY', k); continue
        px = rgba.copy(); px[..., 3] = np.where(m, px[..., 3], 0)
        Image.fromarray(px[r * ch:(r + 1) * ch, c * cw:(c + 1) * cw]).resize((256, 256), Image.LANCZOS).save(f)   # the whole cell: same scale, same feet line for all six
    run('art/atlas7.py', 'people', '192', '3', ','.join(P130), '--src', 'art/cut11')
else: print('sheet 130 not here: no camp people (nobody is drawn, as before)')
