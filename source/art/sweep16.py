# 3.16.1 1A: the true side arc. Cut the sweep repaint (sheets 173-184, PAINT13-NOTES "Sweep repaint": 2x2, cells 627 px, feet line at about 0.865 of the cell,
# side view facing right, fists closed and empty) for every class and tier, and put its four frames in place of frames 66-69 (act `sweep`) of the twelve hero
# atlases. Then the masks are rebuilt (art/hero_masks.py; grips for 66-69 are in art/hero_fix.py).
# usage (from the game folder): python3 art/sweep16.py [cut|pack|all] [class ...]
#   cut  -> art/pilot/<class>_<tier>_s.{png,json} (four cells in the class's cell size) and shots/sweep16-cut-<class>.png
#   pack -> frames 66-69 of the three atlases of each class replaced; the manifest's src updated; then the masks.
# Method as art/strike15.py (BUILD315B.md), with two changes:
#  - Scale and place: by feet and height to the other sheet E rows. The new sheets are painted at twice the source size of sheet E (627 px cells against
#    313.5), so sheet E's scale cannot be reused; the scale makes the new guard (frame 4) as tall in the cell as sheet E's guards (median of its four
#    guard cells), the guard's upper body stands where sheet E's guard stands (the class idle's x), and the four frames stand on the sheet's own feet line.
#    One map for the whole sheet, taken from the standard tier, used for light and heavy too (the painter registered them within a few px).
#  - Packing: frames 42-73 are taken from the lossless cut sheets (art/pilot/<class>_<tier>_{d,e}.png, with the new sweep in 66-69), so only frames 0-41
#    take one more lossy generation (they have no lossless source here). Measured: PSNR of the decoded atlases against the cut sheets is printed.
import os, sys, json, hashlib, io, numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from slice import figures
from walk13 import key, box, man, TIERS
from strike15 import torso_x
RAW = {'warrior': ('173-warrior-sweep', '174-warrior-sweep-light', '175-warrior-sweep-heavy'), 'rogue': ('176-rogue-sweep', '177-rogue-sweep-light', '178-rogue-sweep-heavy'),
       'sorcerer': ('179-sorcerer-sweep', '180-sorcerer-sweep-light', '181-sorcerer-sweep-heavy'), 'conjurer': ('182-conjurer-sweep', '183-conjurer-sweep-light', '184-conjurer-sweep-heavy')}
FIRST = 66; P = 'art/pilot'; OUT = 'art/anim'

def magentaish(a):
    return int(((a[..., 0] > 170) & (a[..., 2] > 150) & (a[..., 1] < 90) & (a[..., 3] > 80)).sum())

def cut(cls):
    M = man(); E = M['hero_' + cls]; C = E['cell']; FOOT = C - 6
    ej = json.load(open(f'{P}/{cls}_std_e.json')); idle_x = ej['idle_x']
    Es = np.asarray(Image.open(f'{P}/{cls}_std_e.png').convert('RGBA'))
    # sheet E's guard cells (column 4 of each row): their height in the cell and where their upper body stands
    gh = []
    for r in range(4):
        a = Es[r * C:(r + 1) * C, 3 * C:4 * C, 3] > 80; b = box(a); gh.append(b[3] - b[1])
    target = float(np.median(gh))
    place = None
    for (t, suf), raw in zip(TIERS, RAW[cls]):
        rgba, fixed = key(Image.open(f'art/raw/{raw}.png')); cells = figures(rgba, 2, 2); H, W = rgba.shape[:2]; cw, ch = W / 2, H / 2
        frames = [(r, c, cells[r][c], box(cells[r][c])) for r in range(2) for c in range(2)]
        if place is None:
            r, c, m, b = frames[3]
            sc = target / (b[3] - b[1]); gx = torso_x(m, b) - c * cw
            feet = float(np.median([b[3] - r * ch for r, c, m, b in frames]))
            place = {'sc': sc, 'gx': gx, 'feet': feet, 'target': target}
        sc = place['sc']; A = Image.new('RGBA', (C * 4, C), (0, 0, 0, 0)); info = []
        for i, (r, c, m, b) in enumerate(frames):
            px = rgba.copy(); px[..., 3] = np.where(m, px[..., 3], 0)
            lx, ly = b[0] - c * cw, b[1] - r * ch
            dx = round(idle_x + (lx - place['gx']) * sc); dy = round(FOOT + (ly - place['feet']) * sc)
            im = Image.fromarray(px).crop(b); w, h = max(1, round(im.width * sc)), max(1, round(im.height * sc)); im = im.resize((w, h), Image.LANCZOS)
            cell = Image.new('RGBA', (C, C), (0, 0, 0, 0)); cell.paste(im, (dx, dy)); A.alpha_composite(cell, (i * C, 0))
            a = np.asarray(cell)[..., 3] > 80; bb = box(a)
            info.append({'place': [dx, dy, int(b[0]), int(b[1])], 'box': bb})
            if bb and (bb[0] < 1 or bb[1] < 1 or bb[2] > C - 1 or bb[3] > C - 1): print('  WARNING', cls, t, 'frame', i, 'touches the cell edge', bb)
        A.save(f'{P}/{cls}_{t}_s.png')
        json.dump({'name': f'{cls}_{t}_s', 'cell': C, 'foot': FOOT, 'scale': sc, 'srcw': W, 'idle_x': idle_x, 'place': place, 'frames': info, 'protected': fixed,
                   'magentaish': magentaish(np.asarray(A))}, open(f'{P}/{cls}_{t}_s.json', 'w'))
        print(cls, t, 'scale %.4f' % sc, 'cell', C, 'protected', fixed, 'px; magenta-ish left', magentaish(np.asarray(A)), 'boxes', [f['box'] for f in info])
    # a check picture per class: per tier, the old sweep (66-69, from the atlas), the new four, the guard of sheet E and the idle; feet line drawn
    sh = Image.new('RGBA', (C * 10, C * 3), (60, 52, 46, 255))
    for k, (t, suf) in enumerate(TIERS):
        cur = Image.open('art/' + M['hero_' + cls + suf]['src']).convert('RGBA'); cols = M['hero_' + cls + suf]['cols']
        fr = lambda i: cur.crop(((i % cols) * C, (i // cols) * C, (i % cols + 1) * C, (i // cols + 1) * C))
        for j in range(4): sh.alpha_composite(fr(FIRST + j), (j * C, k * C))
        sh.alpha_composite(Image.open(f'{P}/{cls}_{t}_s.png'), (4 * C, k * C))
        sh.alpha_composite(fr(0), (8 * C, k * C)); sh.alpha_composite(fr(65), (9 * C, k * C))
    d = ImageDraw.Draw(sh)
    for y in range(0, sh.height, C): d.line([(0, y + FOOT), (sh.width, y + FOOT)], fill=(90, 200, 255, 120))
    for x in range(0, sh.width, C): d.line([(x, 0), (x, sh.height)], fill=(0, 0, 0, 160) if x != 4 * C and x != 8 * C else (255, 220, 0, 255))
    sh.resize((sh.width * 2, sh.height * 2), Image.NEAREST).convert('RGB').save(f'shots/sweep16-cut-{cls}.png')

def pack(cls):
    M = man()
    for (t, suf) in TIERS:
        k = 'hero_' + cls + suf; E = M[k]; C = E['cell']; cols = E['cols']; n = E['n']
        assert n == 74 and cols == 8, (k, n, cols)
        old = Image.open('art/' + E['src']).convert('RGBA')
        D = Image.open(f'{P}/{cls}_{t}_d.png').convert('RGBA'); Eo = Image.open(f'{P}/{cls}_{t}_e.png').convert('RGBA'); S = Image.open(f'{P}/{cls}_{t}_s.png').convert('RGBA')
        def src(i):
            if i < 42: return old.crop(((i % cols) * C, (i // cols) * C, (i % cols + 1) * C, (i // cols + 1) * C))
            if i < 58: j = i - 42; return D.crop(((j % 4) * C, (j // 4) * C, (j % 4 + 1) * C, (j // 4 + 1) * C))
            if FIRST <= i < FIRST + 4: j = i - FIRST; return S.crop((j * C, 0, (j + 1) * C, C))
            j = i - 58; return Eo.crop(((j % 4) * C, (j // 4) * C, (j % 4 + 1) * C, (j // 4 + 1) * C))
        A = Image.new('RGBA', (C * cols, C * (-(-n // cols))), (0, 0, 0, 0))
        for i in range(n): A.alpha_composite(src(i), ((i % cols) * C, (i // cols) * C))
        buf = io.BytesIO(); A.save(buf, 'WEBP', quality=84, method=6); h = hashlib.sha1(buf.getvalue()).hexdigest()[:8]; name = f'{k}.{h}.webp'
        before = os.path.getsize('art/' + E['src'])
        new = np.asarray(Image.open(io.BytesIO(buf.getvalue())).convert('RGBA')).astype(np.float64)
        def psnr(lo, hi, ref):
            sl = slice((lo // cols) * C, (hi // cols) * C); a = new[sl]; r = np.asarray(ref).astype(np.float64)[sl]; mk = r[..., 3] > 0
            mse = ((a[..., :3] - r[..., :3]) ** 2)[mk].mean(); return 10 * np.log10(255 ** 2 / mse) if mse else 99
        p_old = psnr(0, 40, old); p_cut = psnr(48, 72, A)   # rows of frames 0-39 against the old atlas; rows 48-71 against the lossless composite
        if os.path.basename(E['src']) != name and os.path.exists('art/' + E['src']): os.remove('art/' + E['src'])
        open(f'{OUT}/{name}', 'wb').write(buf.getvalue()); E['src'] = 'anim/' + name
        print(k, 'sweep replaced: %d -> %d bytes; frames 0-39 vs the old atlas PSNR %.1f dB, frames 48-71 vs the lossless cuts %.1f dB' % (before, len(buf.getvalue()), p_old, p_cut))
    json.dump(M, open(f'{OUT}/manifest.json', 'w'))
    try:
        cache = json.load(open(f'{OUT}/cache.json'))
        for (t, suf) in TIERS:
            k = 'hero_' + cls + suf
            if k in cache: cache[k]['man'] = M[k]; cache[k]['sig'] = 'sweep16'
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
