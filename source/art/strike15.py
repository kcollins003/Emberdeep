# 3.15 Part B: per-weapon strikes. Cut sheet E (PAINT12-NOTES: 4x4, side view facing right, fists closed and empty; rows backhand cut, spinning flourish,
# wide sweep, two-handed smash) for every class and tier, and append the 16 frames to the packed hero atlases after the present 58 (frames 58-73) as acts
# backhand, flourish, sweep, smash. Then the masks are rebuilt (art/hero_masks.py; grips for the new frames are in art/hero_fix.py).
# usage (from the game folder): python3 art/strike15.py [cut|pack|all] [class ...]
#   cut  -> art/pilot/<class>_<tier>_e.{png,webp,json} and shots/strike15-cut-<class>.png
#   pack -> the three atlases of each class get 74 frames; the manifest gets n 74 and the four acts; then the masks.
# Method as art/walk13.py (BUILD313B.md): anim_build.py cannot rebuild the heroes here (the cut sheets A-C are gone), so the packed 58-frame atlases are decoded
# and re-encoded once with the 16 new frames at the same quality (q84). A class whose three sheets E are not all here is left alone.
import os, sys, json, hashlib, io, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from slice import figures
from walk13 import key, box, man, figh, TIERS
RAW = {'warrior': ('147-warrior-E', '148-warrior-E-light', '149-warrior-E-heavy'), 'rogue': ('150-rogue-E', '151-rogue-E-light', '152-rogue-E-heavy'),
       'sorcerer': ('153-sorcerer-E', '154-sorcerer-E-light', '155-sorcerer-E-heavy'), 'conjurer': ('156-conjurer-E', '157-conjurer-E-light', '158-conjurer-E-heavy')}
ROWS = ('backhand', 'flourish', 'sweep', 'smash')
FIRST = 58
P = 'art/pilot'; OUT = 'art/anim'

def torso_x(m, b):
    ys, xs = np.where(m[b[1]:b[1] + int((b[3] - b[1]) * 0.66)]); return xs.mean()

def cut(cls):
    M = man(); E = M['hero_' + cls]; C = E['cell']; FOOT = C - 6
    std = np.asarray(Image.open('art/' + E['src']).convert('RGBA'))
    # the class's painted idle: its height and where its upper body stands across the cell (the strike frames are placed so the guard pose stands there)
    idle_h = np.median([figh(std, C, i)[0] for i in range(4)])
    ix = []
    for i in range(4):
        cl = std[(i // 8) * C:(i // 8 + 1) * C, (i % 8) * C:(i % 8 + 1) * C, 3] > 80; ix.append(torso_x(cl, box(cl)))
    idle_x = float(np.median(ix))
    place = None; report = []
    for (t, suf), raw in zip(TIERS, RAW[cls]):
        rgba, fixed = key(Image.open(f'art/raw/{raw}.png')); cells = figures(rgba, 4, 4); H, W = rgba.shape[:2]; cw, ch = W / 4, H / 4
        frames = [(r, c, cells[r][c], box(cells[r][c])) for r in range(4) for c in range(4)]
        if place is None:
            # one map for the whole sheet (the painter kept one figure size and one feet line), so the motion inside the cells is kept as painted:
            # scale so the guard poses (column 4 of every row) stand as tall as the idle; the guard's upper body lands on the idle's; each row stands on its own feet line
            guards = [(c, m, b) for r, c, m, b in frames if c == 3]
            # scale: sheet D's for the class (painted at the same figure size as sheets A-D; 0.344-0.364). Scaling the guard to the idle's height instead gave
            # 0.384-0.391, 6-13% bigger than every other frame, because the guard is a crouch. Without sheet D, the guard rule is used.
            try: sc = json.load(open(f'{P}/{cls}_std_d.json'))['scale']
            except Exception: sc = idle_h / np.median([b[3] - b[1] for c, m, b in guards])
            gx = float(np.median([torso_x(m, b) - c * cw for c, m, b in guards]))
            feet = [float(np.median([b[3] - r * ch for rr, cc, mm, b in frames if rr == r])) for r in range(4)]
            place = {'sc': float(sc), 'gx': gx, 'feet': feet}
        sc = place['sc']; A = Image.new('RGBA', (C * 4, C * 4), (0, 0, 0, 0)); info = []
        for i, (r, c, m, b) in enumerate(frames):
            px = rgba.copy(); px[..., 3] = np.where(m, px[..., 3], 0)
            lx, ly = b[0] - c * cw, b[1] - r * ch     # the box's corner in its own cell
            dx = round(idle_x + (lx - place['gx']) * sc); dy = round(FOOT + (ly - place['feet'][r]) * sc)
            im = Image.fromarray(px).crop(b); w, h = max(1, round(im.width * sc)), max(1, round(im.height * sc)); im = im.resize((w, h), Image.LANCZOS)
            cell = Image.new('RGBA', (C, C), (0, 0, 0, 0)); cell.paste(im, (dx, dy)); A.alpha_composite(cell, (c * C, r * C))
            a = np.asarray(cell)[..., 3] > 80; bb = box(a)
            info.append({'place': [dx, dy, int(b[0]), int(b[1])], 'box': bb})
            if bb and (bb[0] < 1 or bb[1] < 1 or bb[2] > C - 1 or bb[3] > C - 1): print('  WARNING', cls, t, 'frame', i, 'touches the cell edge', bb)
            if (b[2] - b[0]) * sc > C - 2 or dx < 0 or dx + w > C or dy < 0: print('  WARNING', cls, t, 'frame', i, 'clipped', dx, dy, w, h)
        A.save(f'{P}/{cls}_{t}_e.png'); A.save(f'{P}/{cls}_{t}_e.webp', 'WEBP', quality=84, method=6)
        json.dump({'name': f'{cls}_{t}_e', 'rows': 4, 'cols': 4, 'cell': C, 'foot': FOOT, 'refcell': E['ref'], 'scale': sc, 'srcw': W, 'idle_x': idle_x, 'place': place, 'frames': info}, open(f'{P}/{cls}_{t}_e.json', 'w'))
        if t == 'std': S0 = np.asarray(A)
        else:
            T = np.asarray(A); iou = []
            for k in range(16):
                r, c = k // 4, k % 4; x = S0[r * C:(r + 1) * C, c * C:(c + 1) * C, 3] > 80; y = T[r * C:(r + 1) * C, c * C:(c + 1) * C, 3] > 80; iou.append(round(float((x & y).sum() / (x | y).sum()), 2))
            report.append((t, iou))
        print(cls, t, 'scale %.4f' % sc, 'cell', C, 'protected', fixed, 'px', ('overlap with std ' + str(report[-1][1])) if t != 'std' else '')
    # a check picture: per tier the 16 cells, with the class's idle and its present slash, chop and thrust blows beside them; the feet line drawn
    sh = Image.new('RGBA', (C * 5, C * 4 * 3), (60, 52, 46, 255))
    for k, (t, suf) in enumerate(TIERS):
        A = Image.open(f'{P}/{cls}_{t}_e.png'); sh.alpha_composite(A, (0, k * C * 4))
        cur = Image.open('art/' + M['hero_' + cls + suf]['src']).convert('RGBA')
        for j, fi in enumerate((0, 32, 36, 40)): sh.alpha_composite(cur.crop(((fi % 8) * C, (fi // 8) * C, (fi % 8 + 1) * C, (fi // 8 + 1) * C)), (C * 4, k * C * 4 + j * C))
    d = ImageDraw.Draw(sh)
    for y in range(0, sh.height, C): d.line([(0, y + FOOT), (sh.width, y + FOOT)], fill=(90, 200, 255, 120))
    for x in range(0, sh.width, C): d.line([(x, 0), (x, sh.height)], fill=(0, 0, 0, 120))
    sh.resize((sh.width * 2, sh.height * 2), Image.NEAREST).convert('RGB').save(f'shots/strike15-cut-{cls}.png')

ACTS = {r: [[FIRST + 4 * k + q for q in range(4)], 0] for k, r in enumerate(ROWS)}

def pack(cls):
    M = man()
    for (t, suf) in TIERS:
        k = 'hero_' + cls + suf; E = M[k]; C = E['cell']
        if E['n'] != FIRST: print(k, 'has', E['n'], 'frames: packing from its first', FIRST)
        old = Image.open('art/' + E['src']).convert('RGBA'); D = Image.open(f'{P}/{cls}_{t}_e.png').convert('RGBA')
        n = FIRST + 16; cols = 8; rows = -(-n // cols); A = Image.new('RGBA', (C * cols, C * rows), (0, 0, 0, 0))
        for i in range(FIRST): A.alpha_composite(old.crop(((i % 8) * C, (i // 8) * C, (i % 8 + 1) * C, (i // 8 + 1) * C)), ((i % cols) * C, (i // cols) * C))
        for j in range(16):
            i = FIRST + j; A.alpha_composite(D.crop(((j % 4) * C, (j // 4) * C, (j % 4 + 1) * C, (j // 4 + 1) * C)), ((i % cols) * C, (i // cols) * C))
        buf = io.BytesIO(); A.save(buf, 'WEBP', quality=84, method=6); h = hashlib.sha1(buf.getvalue()).hexdigest()[:8]; name = f'{k}.{h}.webp'
        before = os.path.getsize('art/' + E['src'])
        # one more lossy generation for the old frames: measured against the decoded 58-frame atlas
        new = np.asarray(Image.open(io.BytesIO(buf.getvalue())).convert('RGBA')).astype(np.float64)[:old.height]; ref = np.asarray(old).astype(np.float64)
        msk = ref[..., 3] > 0; mse = ((new[..., :3] - ref[..., :3]) ** 2)[msk].mean(); psnr = 10 * np.log10(255 ** 2 / mse) if mse else 99
        if os.path.basename(E['src']) != name and os.path.exists('art/' + E['src']): os.remove('art/' + E['src'])
        open(f'{OUT}/{name}', 'wb').write(buf.getvalue())
        E['src'] = 'anim/' + name; E['n'] = n; E['cols'] = cols; E['acts'] = {**{a: v for a, v in E['acts'].items() if a not in ROWS}, **ACTS}
        print(k, 'packed %d frames: %d -> %d bytes; old frames re-encoded, PSNR %.1f dB' % (n, before, len(buf.getvalue()), psnr))
    json.dump(M, open(f'{OUT}/manifest.json', 'w'))
    try:
        cache = json.load(open(f'{OUT}/cache.json'))
        for (t, suf) in TIERS:
            k = 'hero_' + cls + suf
            if k in cache: cache[k]['man'] = M[k]; cache[k]['sig'] = 'strike15'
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
