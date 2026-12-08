# 3.11 "The Company": cut the four spare cells of sheet 129 (k_flask, k_candle, k_scroll, k_quill) and, if it is here, the optional sheet 131
# (3x3 lost belongings: k_boots, k_bird, k_sword, k_string, k_knife, k_shield, k_gloves, k_page, k_candle_out). Run from the game folder:
#   python3 art/company11.py [--skip k1,k2]
# Every piece goes to art/out/<key>.webp (embedded, quality 80) and .png. A piece left out (--skip, or a sheet not here) keeps its fallback in the game.
# Check picture: shots/company-cut.png (each piece on dark, mid and light grey).
import os, sys, subprocess
from PIL import Image
run = lambda *c: subprocess.run([sys.executable] + list(c), check=True)
skip = set(sys.argv[sys.argv.index('--skip') + 1].split(',')) if '--skip' in sys.argv else set()
R129 = 'art/raw/129-odds.png'
R131 = next((f for f in ('art/raw/131-company-tokens.png', 'art/raw/131-tokens.png') if os.path.exists(f)), 'art/raw/131-company-tokens.png')
C129 = '-,-,-,-,-,-,-,-,-,-,-,-,k_flask,k_candle,k_scroll,k_quill'.split(',')
C131 = 'k_boots,k_bird,k_sword,k_string,k_knife,k_shield,k_gloves,k_page,k_candle_out'.split(',')
ALL = [k for k in C129 if k != '-'] + C131
for k in ALL:   # a piece left out must not linger from an earlier cut
    if k in skip:
        for e in ('webp', 'png'):
            if os.path.exists('art/out/%s.%s' % (k, e)): os.remove('art/out/%s.%s' % (k, e))
def q80(names):   # cells.py writes quality 84; the brief asks 80
    for k in names:
        f = 'art/out/%s.png' % k
        if os.path.exists(f): Image.open(f).save('art/out/%s.webp' % k, 'WEBP', quality=80, method=6)
done = []
if os.path.exists(R129):
    names = ','.join(k if k != '-' and k not in skip else '-' for k in C129)
    run('art/cells.py', R129, names, 'art/out', 'center', '96'); q80([k for k in C129 if k != '-' and k not in skip]); done += [k for k in C129 if k != '-' and k not in skip]
else: print('sheet 129 not here: the spares are not cut (the game keeps q_oil, a drawn candle, p_echo and i_tome)')
if os.path.exists(R131):
    names = ','.join(k if k not in skip else '-' for k in C131)
    run('art/cells.py', R131, names, 'art/out', 'center', '96', '3'); q80([k for k in C131 if k not in skip]); done += [k for k in C131 if k not in skip]
else: print('sheet 131 not here: the item-icon fallbacks stay')
tot = sum(os.path.getsize('art/out/%s.webp' % k) for k in done if os.path.exists('art/out/%s.webp' % k))
print('company pieces: %d, %d bytes embedded' % (len(done), tot))
ks = [k for k in ALL if os.path.exists('art/out/%s.png' % k)]
if ks and os.path.isdir('shots'):
    W = Image.new('RGBA', (len(ks) * 100, 300), (0, 0, 0, 255))
    for i, k in enumerate(ks):
        im = Image.open('art/out/%s.png' % k).convert('RGBA').resize((96, 96), Image.LANCZOS)
        for j, bg in enumerate([(30, 30, 30), (110, 110, 110), (220, 220, 220)]): W.paste(Image.new('RGBA', (100, 100), bg + (255,)), (i * 100, j * 100)); W.alpha_composite(im, (i * 100 + 2, j * 100 + 2))
    W.convert('RGB').save('shots/company-cut.png')
