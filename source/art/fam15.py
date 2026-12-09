# 3.15 A: the ten familiar kinds (sheets 159-168, 4x4 on magenta: idle, move, attack, hit + fall) cut into monster-style animations, and the rest, accessory and
# portrait sheets (169-172) into lazy atlases.
# usage (from the game folder): python3 art/fam15.py [kinds|atlas|all]
#   kinds -> art/pilot/fam_<kind>.{png,webp,json}, art/anim/fam_<kind>.<sha8>.webp, manifest.json + cache.json entries (the heroes are not rebuilt:
#            art/anim_build.py cannot rebuild them in this workspace, see BUILD313B; this appends its own entries the way art/strike15.py did), shots/fam15-cut-<kind>.png
#   atlas -> art/cut15/*.png and the atlases famrest (20 cells: r_<kind>, r_<kind>_b), famacc (18: a_<type>_<tier>), famface (10: f_<kind>), shots/atlas-fam*.png
# The key: tight near the sheet's own magenta (PAINT13 lists the risky sheets: drake, cat, crow, rat, fox glow), with the soft edge colour-decontaminated
# (glow halos keep their colour, not a pink fringe), then walk13's protection: a pixel at least 3 px from anything background-coloured, inside the filled
# silhouette, keeps its own colour at full opacity (the cat's mauve fur, the crow's violet sheen, the drake's pink-red scales).
# Placement: one scale for all ten (the Frost Wolf sheet's, 0.345 of a 1254 px sheet: the painter drew every kind at its camera), each ROW stands on its own
# lowest foot line (a gallop's airborne frame or a flyer's glide keeps its painted lift; rows 2-4 painted 10-30 px higher than row 1 come down to the line),
# and each row is centred on its frames' mean body centre (a lunge moves forward as painted instead of being re-centred).
import os, sys, json, glob, hashlib, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from slice import figures
KINDS = ['hound', 'rat', 'crow', 'toad', 'fox', 'owl', 'wolf', 'cat', 'beetle', 'drake']
RAW = {k: f'art/raw/{159 + i}-fam-{k}.png' for i, k in enumerate(KINDS)}
FLY = {'crow': 1, 'owl': 1}
KEYOPT = {'fox': {'halo': 18}, 'drake': {'halo': 3, 'smoke': 5}, 'hound': {'halo': 2}, 'beetle': {'halo': 2}}
SC = 0.345; CELL = 128; FOOT = CELL - 6; REF = 120
P = 'art/pilot'; OUT = 'art/anim'; SH = 'shots'; C15 = 'art/cut15'
os.makedirs(C15, exist_ok=True)

def key(im, lo=90, hi_gap=14, halo=0, smoke=0, prot=3, hR=170):
    """tight magenta key with decontaminated soft edges and protected insides. Returns RGBA uint8 and the count of protected pixels."""
    rgb = np.asarray(im.convert('RGB')).astype(np.float32); R, G, B = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    border = np.concatenate([rgb[:6].reshape(-1, 3), rgb[-6:].reshape(-1, 3), rgb[:, :6].reshape(-1, 3), rgb[:, -6:].reshape(-1, 3)])
    bg = np.median(border, axis=0); mb = float(np.minimum(bg[0], bg[2]) - bg[1])
    m = np.minimum(R, B) - G
    hi = mb - hi_gap
    a = np.clip((hi - m) / (hi - lo), 0, 1)
    # the soft edge: what is left after taking the background out at that opacity
    soft = (a > 0.02) & (a < 1)
    F = rgb.copy(); aa = np.maximum(a, 0.02)[..., None]
    F[soft] = np.clip((rgb[soft] - (1 - aa[soft]) * bg) / aa[soft], 0, 255)
    # magenta never survives in a soft edge: blue held to at most green + 40 there, red likewise when green is low
    e = soft & (F[..., 2] > F[..., 1] + 40) & (F[..., 0] > F[..., 1] + 40)
    F[e, 2] = np.minimum(F[e, 2], F[e, 1] + 40)
    a[a < 0.06] = 0
    out = np.dstack([F, a[..., None] * 255]).clip(0, 255).astype(np.uint8)
    # protect the inside (walk13.key): far from any background-coloured pixel and inside the silhouette -> own colour, opaque
    near = np.sqrt(((rgb - bg) ** 2).sum(axis=2)) < 50
    far = ndi.distance_transform_edt(~near) >= prot
    inside = ndi.binary_fill_holes(out[..., 3] > 40) & far
    fix = inside & (out[..., 3] < 255)
    out[fix, :3] = rgb[fix].astype(np.uint8); out[fix, 3] = 255
    if halo:
        # a glow painted soft into the magenta (163's ear and tail tips): within <halo> px of the outside, a pink-leaning pixel is glow over magenta;
        # its opacity comes from how magenta it is (lower floor than the body key) and the magenta is taken back out of its colour
        outside = near; band = (ndi.distance_transform_edt(~outside) <= halo) & ~outside
        g = band & (m > -30) & (R > hR)   # only the bright glow: dark legs and outlines keep their own colour
        ah = np.clip((hi - m) / (hi + 30), 0, 1)
        k = g & (ah < a + 1)
        aa2 = np.maximum(ah[k], 0.05)[:, None]
        col = np.clip((rgb[k] - (1 - aa2) * bg) / aa2, 0, 255); col[:, 2] = np.minimum(col[:, 2], col[:, 1] * 0.6 + 20)
        out[k, :3] = col.astype(np.uint8); out[k, 3] = np.minimum(out[k, 3], (ah[k] * 255)).astype(np.uint8)
    if smoke:
        # 168's thin smoke at the nostrils is see-through grey over magenta and keys to a violet wisp: pink-leaning pixels near the outside go
        sb = (ndi.distance_transform_edt(~near) <= smoke) & (m > 40); out[sb, 3] = 0
    # specks: blobs under 40 px that are not near a figure go
    solid = out[..., 3] > 40; lab, n = ndi.label(solid); sz = ndi.sum(solid, lab, range(1, n + 1))
    small = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s < 40]); out[small, 3] = 0
    out[out[..., 3] == 0, :3] = 0   # no magenta hiding under zero opacity (a resize must not pull it back in)
    return out, int(fix.sum())

def box(m):
    ys, xs = np.where(m); return (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1) if len(ys) else None

def cells_of(rgba, rows, cols):
    cells = figures(rgba, rows, cols); cw = rgba.shape[1] / cols
    # a figure painted touching its neighbour (a tail tip on the line) comes out as one blob: cut it on the grid
    for r in range(rows):
        for c in range(cols):
            b = box(cells[r][c])
            if b and b[2] - b[0] > cw * 1.2:
                mm = cells[r][c].copy()
                for c2 in range(cols):
                    part = np.zeros_like(mm); x0, x1 = int(round(c2 * cw)), int(round((c2 + 1) * cw)); part[:, x0:x1] = mm[:, x0:x1]
                    if c2 == c: cells[r][c2] = part
                    elif part.any(): cells[r][c2] = cells[r][c2] | part
    # and keep each cell's mask inside its own cell
    ch = rgba.shape[0] / rows
    for r in range(rows):
        for c in range(cols):
            mm = np.zeros_like(cells[r][c]); y0, y1, x0, x1 = int(round(r * ch)), int(round((r + 1) * ch)), int(round(c * cw)), int(round((c + 1) * cw)); mm[y0:y1, x0:x1] = cells[r][c][y0:y1, x0:x1]; cells[r][c] = mm
    return cells

def cut_kind(k):
    rgba, fixed = key(Image.open(RAW[k]), **KEYOPT.get(k, {}))
    cells = cells_of(rgba, 4, 4); H, W = rgba.shape[:2]; cw, ch = W / 4, H / 4
    A = Image.new('RGBA', (CELL * 4, CELL * 4), (0, 0, 0, 0)); info = []
    for r in range(4):
        bs = [box(cells[r][c]) for c in range(4)]
        # the row's feet: its lowest painted point (in cell coordinates); its centre: the mean of the frames' upper-body centres
        low = max(b[3] - r * ch for b in bs if b)
        cxs = []
        for c, b in enumerate(bs):
            ys, xs = np.where(cells[r][c][b[1]:b[1] + int((b[3] - b[1]) * 0.66)]); cxs.append(xs.mean() + b[0] - c * cw)
        rcx = float(np.mean(cxs))
        for c, b in enumerate(bs):
            m = cells[r][c]; px = rgba.copy(); px[..., 3] = np.where(m, px[..., 3], 0)
            im = Image.fromarray(px).crop(b); w, h = max(1, round(im.width * SC)), max(1, round(im.height * SC)); im = im.resize((w, h), Image.LANCZOS)
            dx = round(CELL / 2 + (b[0] - c * cw - rcx) * SC); dy = round(FOOT - (low - (b[1] - r * ch)) * SC)
            dx = max(0, min(CELL - w, dx)); dy = max(0, min(CELL - h, dy))
            cell = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0)); cell.paste(im, (dx, dy)); A.alpha_composite(cell, (c * CELL, r * CELL))
            info.append({'h': h, 'w': w, 'place': [dx, dy]})
    A.save(f'{P}/fam_{k}.png'); A.save(f'{P}/fam_{k}.webp', 'WEBP', quality=84, method=6)
    json.dump({'name': 'fam_' + k, 'rows': 4, 'cols': 4, 'cell': CELL, 'foot': FOOT, 'refcell': REF, 'scale': SC, 'srcw': W, 'frames': info}, open(f'{P}/fam_{k}.json', 'w'))
    # magenta-ish pixels left in the cut (r>170, b>150, g<90, opaque)
    a = np.asarray(A); left = int(((a[..., 0] > 170) & (a[..., 2] > 150) & (a[..., 1] < 90) & (a[..., 3] > 128)).sum())
    print(f'{k:7s} protected {fixed:6d} px; magenta-ish left in the cut {left}; idle h {np.median([f["h"] for f in info[:4]]):.0f} px of {CELL}')
    check(k, A)
    return A

def check(k, A):
    """the 16 frames three times over: on mid grey, on dark floor colour and on the game's green-grey, with the foot line"""
    S = 2; W = CELL * 4 * S; o = Image.new('RGB', (W * 3 + 20, CELL * 4 * S + 18), (30, 26, 24)); d = ImageDraw.Draw(o)
    for j, bgc in enumerate([(128, 128, 128), (38, 33, 30), (70, 96, 70)]):
        bgi = Image.new('RGBA', (W, CELL * 4 * S), bgc + (255,)); big = A.resize((W, CELL * 4 * S), Image.LANCZOS); bgi.alpha_composite(big)
        o.paste(bgi.convert('RGB'), (j * (W + 10), 18)); dd = ImageDraw.Draw(o)
        for r in range(4): y = 18 + (r * CELL + FOOT) * S; dd.line([(j * (W + 10), y), (j * (W + 10) + W, y)], fill=(255, 210, 90), width=1)
    d.text((4, 3), f'fam_{k}: rows idle, move, attack, hit+fall; yellow = foot line', fill=(255, 255, 255))
    o.save(f'{SH}/fam15-cut-{k}.png')

def pack(k, A):
    tmp = f'{OUT}/fam_{k}.webp'; A.save(tmp, 'WEBP', quality=84, method=6); h = hashlib.sha1(open(tmp, 'rb').read()).hexdigest()[:8]
    for old in glob.glob(f'{OUT}/fam_{k}.*.webp'): os.remove(old)
    name = f'fam_{k}.{h}.webp'; os.rename(tmp, f'{OUT}/{name}')
    acts = {'idle': [[0, 1, 2, 3], 420], 'walk': [[4, 5, 6, 7], 0], 'attack': [[8, 9, 10, 11], 0], 'hit': [[12], 200], 'death': [[12, 13, 14, 15], [110, 150, 190]]}
    stride = {'hound': 1.1, 'rat': 0.6, 'crow': 0.9, 'toad': 0.7, 'fox': 0.9, 'owl': 1.0, 'wolf': 0.9, 'cat': 0.85, 'beetle': 0.6, 'drake': 0.8}[k]
    e = {'src': 'anim/' + name, 'cell': CELL, 'cols': 4, 'n': 16, 'ref': REF, 'stride': stride, 'fly': FLY.get(k, 0), 'acts': acts, 'fam': 1}
    M = json.load(open(f'{OUT}/manifest.json')); M['fam_' + k] = e; json.dump(M, open(f'{OUT}/manifest.json', 'w'))
    try:
        cache = json.load(open(f'{OUT}/cache.json')); cache['fam_' + k] = {'sig': 'fam15', 'man': e}; json.dump(cache, open(f'{OUT}/cache.json', 'w'))
    except Exception as ex: print('cache not updated:', ex)
    print('   packed', name, os.path.getsize(f'{OUT}/{name}'), 'bytes')

# ---- the lazy atlases ----
def grid_cells(src, rows, cols, lo=90, size=256, align=None, pad=0.04, **ko):
    """cut an even grid; each cell keeps its painted place (no re-centring), squared to size. align: per row dy in source px added (170's row 2 sits 3 px high)."""
    rgba, fixed = key(Image.open(src), lo=lo, **ko); H, W = rgba.shape[:2]; cw, ch = W / cols, H / rows; out = []
    for r in range(rows):
        for c in range(cols):
            x0, y0 = int(round(c * cw)), int(round(r * ch)); x1, y1 = int(round((c + 1) * cw)), int(round((r + 1) * ch))
            cell = Image.fromarray(rgba[y0:y1, x0:x1].copy())
            if align and align.get(r): sh = Image.new('RGBA', cell.size, (0, 0, 0, 0)); sh.alpha_composite(cell, (0, align[r])); cell = sh
            sq = max(cell.size); o = Image.new('RGBA', (sq, sq), (0, 0, 0, 0)); o.alpha_composite(cell, ((sq - cell.width) // 2, (sq - cell.height) // 2))
            out.append(o.resize((size, size), Image.LANCZOS))
    return out, fixed

def atlases():
    import subprocess
    # resting places: two rows of five (the second a breath later); 170's row 2 is painted 3 px higher: moved down to sit on row 1's bed
    keys = []
    for sheet, kinds, al in (('art/raw/169-fam-rest-a.png', KINDS[:5], None), ('art/raw/170-fam-rest-b.png', KINDS[5:], {1: 3})):
        cs, fx = grid_cells(sheet, 2, 5, align=al, prot=6, halo=6, hR=0); print(os.path.basename(sheet), 'protected', fx)
        for i, k in enumerate(kinds):
            cs[i].save(f'{C15}/r_{k}.png'); cs[5 + i].save(f'{C15}/r_{k}_b.png')
    keys = [f'r_{k}{s}' for k in KINDS for s in ('', '_b')]
    subprocess.run([sys.executable, 'art/atlas7.py', 'famrest', '160', '4', ','.join(keys), '--src', C15, '--q', '80'], check=True)
    # accessories: 6 columns (collar, cape, lenses, bell, bags, charm) x 3 tiers (crude, well made, ornate)
    cs, fx = grid_cells('art/raw/171-fam-accessories.png', 3, 6, lo=80, halo=6, hR=150); print('171 protected', fx)
    T = ['collar', 'cape', 'lenses', 'bell', 'bags', 'charm']; ak = []
    for i, im in enumerate(cs): k = f'a_{T[i % 6]}_{i // 6}'; im.save(f'{C15}/{k}.png'); ak.append(k)
    subprocess.run([sys.executable, 'art/atlas7.py', 'famacc', '128', '6', ','.join(ak), '--src', C15, '--q', '82'], check=True)
    # portraits: 5 x 2 in kind order
    cs, fx = grid_cells('art/raw/172-fam-portraits.png', 2, 5, prot=6, halo=8, hR=0); print('172 protected', fx)
    fk = []
    for i, k in enumerate(KINDS): cs[i].save(f'{C15}/f_{k}.png'); fk.append(f'f_{k}')
    subprocess.run([sys.executable, 'art/atlas7.py', 'famface', '160', '5', ','.join(fk), '--src', C15, '--q', '82'], check=True)
    # rest-place measure: the painted box of each (for the camp table), fractions of the cell
    for k in KINDS:
        a = np.asarray(Image.open(f'{C15}/r_{k}.png'))[..., 3] > 80; b = box(a); print(f'rest {k:7s} box x {b[0]/256:.3f}-{b[2]/256:.3f} y {b[1]/256:.3f}-{b[3]/256:.3f}')

if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'all'; only = sys.argv[2:] or KINDS
    if what in ('kinds', 'all'):
        for k in only: pack(k, cut_kind(k))
    if what in ('atlas', 'all'): atlases()
