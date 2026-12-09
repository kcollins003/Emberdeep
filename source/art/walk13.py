# 3.13 B2: the eight-way walk. Cut sheet D (4x4: rows south, north, south-east, north-east; four frames each) for every class and tier, and append the
# 16 frames to the packed hero atlases (art/anim/hero_<class>{,_l,_h}.*.webp) after the present 42, as acts walk_s, walk_n, walk_se, walk_ne.
# Then the masks are rebuilt (art/hero_masks.py; grips for the new frames are in art/hero_fix.py).
# usage (from the game folder): python3 art/walk13.py [cut|pack|all] [class ...]
#   cut  -> art/pilot/<class>_<tier>_d.{png,webp,json} (cells already in the class's group cell size, feet on its foot line) and shots/walk13-cut-<class>.png
#   pack -> the three atlases of each class get 58 frames; the manifest gets n 58 and the four acts; then the masks.
# Why not art/anim_build.py: the cut sheets it packs from (art/pilot/*.png) are not in this workspace any more (only the .webp copies), so it cannot rebuild the
# heroes; this appends to the packed atlases instead (the 42 old frames are decoded and re-encoded once at the same quality). anim_build.py knows sheet D too,
# for a later full rebuild.
# A class whose three sheets D are not all here keeps its side walk (nothing is appended).
import os, sys, json, glob, hashlib, io, numpy as np
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from slice import key as key0, figures
RAW = {'warrior': ('133-warrior-D', '134-warrior-D-light', '135-warrior-D-heavy'), 'rogue': ('137-rogue-D', '138-rogue-D-light', '139-rogue-D-heavy'),
       'sorcerer': ('140-sorcerer-D', '141-sorcerer-D-light', '142-sorcerer-D-heavy'), 'conjurer': ('143-conjurer-D', '144-conjurer-D-light', '145-conjurer-D-heavy')}
TIERS = (('std', ''), ('light', '_l'), ('heavy', '_h'))
# rows whose fourth cell is a second stride instead of a passing pose (PAINT11-NOTES): the walk plays cell 2 again as its fourth frame.
# Warrior row 3 cell 4 is a knee-up passing pose painted higher in its cell (feet 21 px up): it is used, standing on the row's own foot line.
REUSE = {'sorcerer': ['se'], 'conjurer': ['se']}
ROWS = ('s', 'n', 'se', 'ne')
P = 'art/pilot'; OUT = 'art/anim'

def key(im):
    """the usual key, then the figure's inside is protected: a pixel at least 3 px from anything background-coloured keeps its own colour, fully opaque
    (145's pink-violet runes are close enough to magenta that the plain key thins them)"""
    rgb = np.asarray(im.convert('RGB')).astype(np.float32); out = key0(im)
    bgc = np.median(rgb[:8, :8].reshape(-1, 3), axis=0)
    near = np.sqrt(((rgb - bgc) ** 2).sum(axis=2)) < 50
    far = ndi.distance_transform_edt(~near) >= 3
    inside = ndi.binary_fill_holes(out[..., 3] > 40) & far
    fix = inside & (out[..., 3] < 255)
    out[fix, :3] = rgb[fix].astype(np.uint8); out[fix, 3] = 255
    return out, int(fix.sum())

def box(m):
    ys, xs = np.where(m); return (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1) if len(ys) else None

def man(): return json.load(open(f'{OUT}/manifest.json'))

def figh(A, C, i, cols=8):
    f = A[(i // cols) * C:(i // cols + 1) * C, (i % cols) * C:(i % cols + 1) * C, 3] > 80; ys, xs = np.where(f); return ys.max() - ys.min() + 1, ys.max() + 1

def cut(cls):
    M = man(); E = M['hero_' + cls]; C = E['cell']; FOOT = C - 6
    std = np.asarray(Image.open('art/' + E['src']).convert('RGBA'))
    idle_h = np.median([figh(std, C, i)[0] for i in range(4)])
    place = None; report = []
    for (t, suf), raw in zip(TIERS, RAW[cls]):
        src = f'art/raw/{raw}.png'
        rgba, fixed = key(Image.open(src)); cells = figures(rgba, 4, 4); H, W = rgba.shape[:2]
        frames = [(r, c, cells[r][c], box(cells[r][c])) for r in range(4) for c in range(4)]
        if place is None:
            # one scale for the sheet: the front row (upright) stands as tall as the class's painted idle; head size follows
            sc = idle_h / np.median([b[3] - b[1] for r, c, m, b in frames if r == 0])
            place = {'sc': sc, 'f': []}
            for r, c, m, b in frames:
                ys, xs = np.where(m[b[1]:b[1] + int((b[3] - b[1]) * 0.66)]); cx = xs.mean()
                # stand on the row's foot line: the median lowest point of the row's four cells (so a raised-foot pose floats as painted, it does not sink)
                rowfoot = np.median([bb[3] - (rr * H / 4) for rr, cc, mm, bb in frames if rr == r]) + r * H / 4
                place['f'].append((cx, rowfoot))
        sc = place['sc']; A = Image.new('RGBA', (C * 4, C * 4), (0, 0, 0, 0)); info = []
        for i, (r, c, m, b) in enumerate(frames):
            cx, rowfoot = place['f'][i]
            px = rgba.copy(); px[..., 3] = np.where(m, px[..., 3], 0)
            # the same source-to-cell map for every tier of a frame, so the tiers lie on each other (the masks mix them per frame)
            x0 = C / 2 - (cx - b[0]) * sc; y0 = FOOT - (rowfoot - b[1]) * sc
            im = Image.fromarray(px).crop(b); w, h = max(1, round(im.width * sc)), max(1, round(im.height * sc)); im = im.resize((w, h), Image.LANCZOS)
            dx, dy = round(x0), round(y0); cell = Image.new('RGBA', (C, C), (0, 0, 0, 0)); cell.paste(im, (dx, dy)); A.alpha_composite(cell, (c * C, r * C))
            a = np.asarray(cell)[..., 3] > 80; bb = box(a)
            info.append({'place': [dx, dy, b[0], b[1]], 'box': bb})
            if bb and (bb[0] < 1 or bb[1] < 1 or bb[2] > C - 1 or bb[3] > C - 1): print('  WARNING', cls, t, 'frame', i, 'touches the cell edge', bb)
        A.save(f'{P}/{cls}_{t}_d.png'); A.save(f'{P}/{cls}_{t}_d.webp', 'WEBP', quality=84, method=6)
        json.dump({'name': f'{cls}_{t}_d', 'rows': 4, 'cols': 4, 'cell': C, 'foot': FOOT, 'refcell': E['ref'], 'scale': sc, 'srcw': W, 'frames': info}, open(f'{P}/{cls}_{t}_d.json', 'w'))
        if t == 'std': S0 = np.asarray(A)
        else:
            T = np.asarray(A); iou = []
            for k in range(16):
                r, c = k // 4, k % 4; x = S0[r * C:(r + 1) * C, c * C:(c + 1) * C, 3] > 80; y = T[r * C:(r + 1) * C, c * C:(c + 1) * C, 3] > 80; iou.append(round(float((x & y).sum() / (x | y).sum()), 2))
            report.append((t, iou))
        print(cls, t, 'scale %.4f' % sc, 'cell', C, 'protected', fixed, 'px', ('overlap with std ' + str(report[-1][1])) if t != 'std' else '')
    # a check picture: the three tiers' 16 cells, with the class's present idle and side walk frame beside them for size
    sh = Image.new('RGBA', (C * 5, C * 4 * 3 + 20), (60, 52, 46, 255))
    for k, (t, suf) in enumerate(TIERS):
        A = Image.open(f'{P}/{cls}_{t}_d.png'); sh.alpha_composite(A, (0, k * C * 4))
        cur = Image.open('art/' + M['hero_' + cls + suf]['src']).convert('RGBA')
        for j, fi in enumerate((0, 4, 6, 8)): sh.alpha_composite(cur.crop(((fi % 8) * C, (fi // 8) * C, (fi % 8 + 1) * C, (fi // 8 + 1) * C)), (C * 4, k * C * 4 + j * C))
    from PIL import ImageDraw
    d = ImageDraw.Draw(sh)
    for y in range(0, sh.height, C): d.line([(0, y + FOOT), (sh.width, y + FOOT)], fill=(90, 200, 255, 120))
    sh.resize((sh.width * 2, sh.height * 2), Image.NEAREST).convert('RGB').save(f'shots/walk13-cut-{cls}.png')

ACTS = lambda cls: {'walk_' + r: [[42 + 4 * k + q for q in ((0, 1, 2, 1) if r in REUSE.get(cls, []) else (0, 1, 2, 3))], 0] for k, r in enumerate(ROWS)}

def pack(cls):
    M = man()
    for (t, suf) in TIERS:
        k = 'hero_' + cls + suf; E = M[k]; C = E['cell']
        if E['n'] != 42: print(k, 'already has', E['n'], 'frames: packing from its first 42')
        old = Image.open('art/' + E['src']).convert('RGBA'); D = Image.open(f'{P}/{cls}_{t}_d.png').convert('RGBA')
        n = 58; cols = 8; rows = -(-n // cols); A = Image.new('RGBA', (C * cols, C * rows), (0, 0, 0, 0))
        for i in range(42): A.alpha_composite(old.crop(((i % 8) * C, (i // 8) * C, (i % 8 + 1) * C, (i // 8 + 1) * C)), ((i % cols) * C, (i // cols) * C))
        for j in range(16):
            i = 42 + j; A.alpha_composite(D.crop(((j % 4) * C, (j // 4) * C, (j % 4 + 1) * C, (j // 4 + 1) * C)), ((i % cols) * C, (i // cols) * C))
        buf = io.BytesIO(); A.save(buf, 'WEBP', quality=84, method=6); h = hashlib.sha1(buf.getvalue()).hexdigest()[:8]; name = f'{k}.{h}.webp'
        before = os.path.getsize('art/' + E['src'])
        if os.path.basename(E['src']) != name and os.path.exists('art/' + E['src']): os.remove('art/' + E['src'])
        open(f'{OUT}/{name}', 'wb').write(buf.getvalue())
        E['src'] = 'anim/' + name; E['n'] = n; E['cols'] = cols; E['acts'] = {**{a: v for a, v in E['acts'].items() if not a.startswith('walk_')}, **ACTS(cls)}
        print(k, 'packed 58 frames:', before, '->', len(buf.getvalue()), 'bytes')
    json.dump(M, open(f'{OUT}/manifest.json', 'w'))
    # keep anim_build's cache from thinking these are stale copies of something else
    try:
        cache = json.load(open(f'{OUT}/cache.json'))
        for (t, suf) in TIERS:
            k = 'hero_' + cls + suf
            if k in cache: cache[k]['man'] = M[k]; cache[k]['sig'] = 'walk13'
        json.dump(cache, open(f'{OUT}/cache.json', 'w'))
    except Exception as e: print('cache not updated:', e)

if __name__ == '__main__':
    a = sys.argv[1:]; what = a[0] if a and a[0] in ('cut', 'pack', 'all') else 'all'; cl = [x for x in a if x in RAW] or list(RAW)
    cl = [c for c in cl if all(os.path.exists(f'art/raw/{r}.png') for r in RAW[c])]
    if what in ('cut', 'all'):
        for c in cl: cut(c)
    if what in ('pack', 'all'):
        for c in cl: pack(c)
        import hero_masks; hero_masks.main(cl)
