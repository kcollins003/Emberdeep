# 3.12 "What it meant": cut the optional sheet 132 (3x3 keepsakes: h_stone, h_bell, h_lantern, h_record, h_link, h_slate, h_slate_b, h_brand, h_oil). Run from the game folder:
#   python3 art/meant12.py [--skip k1,k2]
# Every piece goes to art/out/<key>.webp (embedded, quality 80) and .png, feet on the cell's foot line (bottom mode, 128 px). A piece left out (--skip, or the sheet
# not here) keeps its fallback in the game (p_grave, p_bell, tr_lantern / p_lamp_lit, i_tome, q_chain_end, k_page tinted). h_brand and h_oil are spares (unused).
# Check picture: shots/meant-cut.png (each piece on dark, mid and light grey).
import os, sys, subprocess
from PIL import Image
run = lambda *c: subprocess.run([sys.executable] + list(c), check=True)
skip = set(sys.argv[sys.argv.index('--skip') + 1].split(',')) if '--skip' in sys.argv else set()
R132 = next((f for f in ('art/raw/132-keepsakes.png', 'art/raw/132-meant.png') if os.path.exists(f)), 'art/raw/132-keepsakes.png')
C132 = 'h_stone,h_bell,h_lantern,h_record,h_link,h_slate,h_slate_b,h_brand,h_oil'.split(',')
for k in C132:   # a piece left out must not linger from an earlier cut
    if k in skip:
        for e in ('webp', 'png'):
            if os.path.exists('art/out/%s.%s' % (k, e)): os.remove('art/out/%s.%s' % (k, e))
done = []
if os.path.exists(R132):
    names = ','.join(k if k not in skip else '-' for k in C132)
    run('art/cells.py', R132, names, 'art/out', 'bottom', '128', '3')
    for k in C132:
        f = 'art/out/%s.png' % k
        if k not in skip and os.path.exists(f): Image.open(f).save('art/out/%s.webp' % k, 'WEBP', quality=80, method=6); done.append(k)
else: print('sheet 132 not here: the keepsakes and the slate keep their fallbacks')
tot = sum(os.path.getsize('art/out/%s.webp' % k) for k in done)
print('keepsake pieces: %d, %d bytes embedded' % (len(done), tot))
ks = [k for k in C132 if os.path.exists('art/out/%s.png' % k)]
if ks and os.path.isdir('shots'):
    W = Image.new('RGBA', (len(ks) * 132, 396), (0, 0, 0, 255))
    for i, k in enumerate(ks):
        im = Image.open('art/out/%s.png' % k).convert('RGBA')
        for j, bg in enumerate([(30, 30, 30), (110, 110, 110), (220, 220, 220)]): W.paste(Image.new('RGBA', (132, 132), bg + (255,)), (i * 132, j * 132)); W.alpha_composite(im, (i * 132 + 2, j * 132 + 2))
    W.convert('RGB').save('shots/meant-cut.png')
