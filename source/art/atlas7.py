# Stage 7: lay cut cells into one lazy atlas file under art/scene/ (never embedded). The game shows a cell with a CSS background position.
# usage: atlas7.py name CELL COLS key1,key2,... [--src art/cut7] [--q 80]
# A key with no PNG leaves its cell empty and is left out of the manifest's key list (so each key falls back alone). Writes
# art/scene/<name>.<sha1 8>.webp, removes older <name>.*.webp, sets manifest entry {src, w, h, cell, cols, keys: {key: index}},
# and a check picture shots/atlas-<name>.png (atlas on mid grey, each key's name under its cell). Look at it.
import sys, os, glob, json, hashlib, io
from PIL import Image, ImageDraw
a = sys.argv[1:]; opt = lambda k, d: type(d)(a[a.index(k) + 1]) if k in a else d
name, CELL, COLS, keys = a[0], int(a[1]), int(a[2]), a[3].split(','); SRC = opt('--src', 'art/cut7'); Q = opt('--q', 80)
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, 'scene'); SH = os.path.join(HERE, '..', 'shots'); os.makedirs(D, exist_ok=True)
rows = (len(keys) + COLS - 1) // COLS; W, H = CELL * COLS, CELL * rows
A = Image.new('RGBA', (W, H), (0, 0, 0, 0)); have = {}; miss = []
for i, k in enumerate(keys):
    f = os.path.join(SRC, k + '.png')
    if not os.path.exists(f): miss.append(k); continue
    im = Image.open(f).convert('RGBA').resize((CELL, CELL), Image.LANCZOS); A.alpha_composite(im, ((i % COLS) * CELL, (i // COLS) * CELL)); have[k] = i
if not have: print(name, 'no cells cut yet: atlas not written'); sys.exit(0)
buf = io.BytesIO(); A.save(buf, 'WEBP', quality=Q, method=6); data = buf.getvalue(); h8 = hashlib.sha1(data).hexdigest()[:8]
for old in glob.glob(os.path.join(D, name + '.*.webp')): os.remove(old)
fn = '%s.%s.webp' % (name, h8); open(os.path.join(D, fn), 'wb').write(data)
mp = os.path.join(D, 'manifest.json'); man = json.load(open(mp)) if os.path.exists(mp) else {}
man[name] = {'src': 'scene/' + fn, 'w': W, 'h': H, 'cell': CELL, 'cols': COLS, 'keys': have}; json.dump(dict(sorted(man.items())), open(mp, 'w'), indent=1)
if os.path.isdir(SH):
    LH = 14; chk = Image.new('RGBA', (W, H + rows * LH), (110, 110, 110, 255)); d = ImageDraw.Draw(chk)
    for i, k in enumerate(keys):
        x, y = (i % COLS) * CELL, (i // COLS) * (CELL + LH)
        chk.alpha_composite(A.crop((x, (i // COLS) * CELL, x + CELL, (i // COLS) * CELL + CELL)), (x, y))
        d.text((x + 3, y + CELL + 1), k if k in have else k + ' (none)', fill=(255, 255, 255, 255) if k in have else (255, 200, 120, 255))
    chk.convert('RGB').save(os.path.join(SH, 'atlas-%s.png' % name))
print(name, '%dx%d' % (W, H), len(data), 'bytes ->', 'scene/' + fn, '| %d of %d keys' % (len(have), len(keys)), ('missing: ' + ' '.join(miss)) if miss else '')
