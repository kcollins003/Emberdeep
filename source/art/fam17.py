# 3.17 (STAGE317 round 2): each familiar kind's second and third sheets added to its animation sheet.
#   sheet W (4 x 4): rows toward the viewer (south), away (north), toward the lower right (south-east), toward the upper right (north-east); four walk frames each
#   sheet F (4 x 4): rows second attack, defend, rest poses (sit, sniff, play, eat), moods (delighted, proud, ashamed, yawn)
# The kind's 3.15 frames (art/pilot/fam_<kind>.png: idle, walk, attack, hit + fall, frames 0-15) are kept exactly; W becomes frames 16-31, F frames 32-47.
# usage (from the game folder): python3 art/fam17.py [kind ...]      (then also the sleep step below for each kind whose sleep sheet is in)
#        python3 art/fam17.py sleep [kind ...]  (3.17.1) only the sleep step: each kind's sleep sheet added as one more row of four frames, see sleep()
#   default: every kind whose W and F sheets are both in art/raw (named <number>-fam-<kind>-W.png and <number>-fam-<kind>-F.png; files with "try" are skipped).
#   A kind without both sheets is left exactly as 3.15 made it (16 frames): the game falls back to the side walk, the first attack, the hit frame, the idle frame.
#   -> art/pilot/fam17_<kind>.{png,json}, art/anim/fam_<kind>.<sha8>.webp (the old file of that kind removed), manifest.json + cache.json entries,
#      shots/bond17-cut-<kind>.png (the 48 frames on grey and dark floor with each row's foot line, and the side walk beside the new rows at the same scale)
#   then: python3 build.py
# The key and the cut are art/fam15.py's (tight near the sheet's own magenta, decontaminated soft edge, protected insides; each row on its own lowest foot line,
# centred on its frames' mean upper-body centre), at the same scale (0.345 of a 1254 px sheet) so the new frames match the old ones.
# W rows are painted larger than the side frames (the front and back views fill the cell): they are brought down so that the three-quarter rows stand about
# 1.2 x the height of the kind's own side walk (a three-quarter view from above shows a little of the back, so it reads a touch taller than the side view).
import os, sys, json, glob, hashlib, numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib.util
_s = importlib.util.spec_from_file_location('fam15', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fam15.py')); F15 = importlib.util.module_from_spec(_s); _s.loader.exec_module(F15)
KINDS = F15.KINDS; SC = F15.SC; CELL = F15.CELL; FOOT = F15.FOOT; REF = F15.REF
OUT = 'art/anim'; P = 'art/pilot'; SH = 'shots'
# per kind, per sheet, per row: an extra scale (the painter drew the toad's tongue row at about 0.8 of the other rows: PAINT14-NOTES)
ROWK = {('toad', 'F', 0): 1.25,
        # 3.17.2: the drake's W sheet (203) is a stockier drake than 168's long low lizard, so the height rule (1.2 x the side walk's height) left its W rows at
        # about half the side walk's painted area (the other kinds 0.6-1.2): brought up to about 0.7 of it
        ('drake', 'W', 0): 1.15, ('drake', 'W', 1): 1.15, ('drake', 'W', 2): 1.15, ('drake', 'W', 3): 1.15}
# per kind: extra key options for the new sheets (the fox's glow halos as on 163; the crow's lilac sheen is protected by the inside rule)
KEYOPT = dict(F15.KEYOPT)
# per kind: the new sheets' colour brought toward the first sheet's (a colour transfer on the a/b channels of Lab, lightness kept, blended by this much):
# the crow came back with a lilac-purple sheen and the toad khaki rather than moss green (PAINT14-NOTES); the others a little pinker or paler than their first sheet
MATCH = {'crow': 0.9, 'toad': 0.7, 'hound': 0.75, 'rat': 0.6, 'fox': 0.5, 'owl': 0.6, 'wolf': 0.6, 'cat': 0.6,
         'drake': 0.6}   # 3.17.2: 203/204 a little pinker than 168 (PAINT14-NOTES); the beetle's 201/202 match 167 as painted
def match(A, ref, k, ab=None, lk=0.0):
    """colour transfer toward ref on Lab's a/b channels (blended by ab, default MATCH[k]); lk > 0 also brings the lightness (mean and spread) toward ref by that much
    (3.17.2: the sleep sheets came back lighter than the first sheets, the beetle's 213 much brighter)"""
    from skimage import color
    ab = MATCH.get(k, 0) if ab is None else ab
    a = np.asarray(A).astype(np.float32) / 255; r = np.asarray(ref).astype(np.float32) / 255
    ma, mr = a[..., 3] > 0.5, r[..., 3] > 0.5
    La, Lr = color.rgb2lab(a[..., :3]), color.rgb2lab(r[..., :3]); out = La.copy()
    for c in (1, 2):
        sa, sr = La[..., c][ma], Lr[..., c][mr]
        out[..., c] = (La[..., c] - sa.mean()) * (sr.std() / max(1e-3, sa.std())) + sr.mean()
    out[..., 1:] = La[..., 1:] + (out[..., 1:] - La[..., 1:]) * ab
    if lk:
        sa, sr = La[..., 0][ma], Lr[..., 0][mr]
        tl = (La[..., 0] - sa.mean()) * (sr.std() / max(1e-3, sa.std())) + sr.mean(); out[..., 0] = La[..., 0] + (tl - La[..., 0]) * lk
    rgb = np.clip(color.lab2rgb(out), 0, 1); a[..., :3] = rgb
    return Image.fromarray((a * 255).round().astype(np.uint8))
ACTS17 = {'w_s': [[16, 17, 18, 19], 0], 'w_n': [[20, 21, 22, 23], 0], 'w_se': [[24, 25, 26, 27], 0], 'w_ne': [[28, 29, 30, 31], 0],
          'atk2': [[32, 33, 34, 35], 0], 'def': [[36, 37, 38, 39], 0], 'rest': [[40, 41, 42, 43], 0], 'mood': [[44, 45, 46, 47], 0]}

def sheet(k, which):
    c = [p for p in sorted(glob.glob(f'art/raw/*-fam-{k}-{which}.png')) if 'try' not in os.path.basename(p)]
    return c[-1] if c else None

def row_heights(path, ko):
    rgba, _ = F15.key(Image.open(path), **ko); cells = F15.cells_of(rgba, 4, 4); out = []
    for r in range(4):
        hs = [F15.box(cells[r][c]) for c in range(4)]; out.append(float(np.median([b[3] - b[1] for b in hs if b])))
    return out, rgba, cells

def cut_rows(rgba, cells, k, which, scale):
    """four rows of four 128 px cells, each row on its own lowest foot line and centred on its mean upper-body centre (as fam15.cut_kind), at SC x scale"""
    H, W = rgba.shape[:2]; cw, ch = W / 4, H / 4; A = Image.new('RGBA', (CELL * 4, CELL * 4), (0, 0, 0, 0)); info = []
    for r in range(4):
        s = SC * scale * ROWK.get((k, which, r), 1)
        bs = [F15.box(cells[r][c]) for c in range(4)]
        low = max(b[3] - r * ch for b in bs if b)
        cxs = []
        for c, b in enumerate(bs):
            ys, xs = np.where(cells[r][c][b[1]:b[1] + int((b[3] - b[1]) * 0.66)]); cxs.append(xs.mean() + b[0] - c * cw)
        rcx = float(np.mean(cxs))
        for c, b in enumerate(bs):
            m = cells[r][c]; px = rgba.copy(); px[..., 3] = np.where(m, px[..., 3], 0)
            im = Image.fromarray(px).crop(b); w, h = max(1, round(im.width * s)), max(1, round(im.height * s)); im = im.resize((w, h), Image.LANCZOS)
            if w > CELL or h > CELL: im.thumbnail((CELL, CELL), Image.LANCZOS); w, h = im.size
            dx = round(CELL / 2 + (b[0] - c * cw - rcx) * s); dy = round(FOOT - (low - (b[1] - r * ch)) * s)
            dx = max(0, min(CELL - w, dx)); dy = max(0, min(CELL - h, dy))
            cell = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0)); cell.paste(im, (dx, dy)); A.alpha_composite(cell, (c * CELL, r * CELL))
            info.append({'h': h, 'w': w, 'place': [dx, dy]})
    return A, info

def build(k):
    sw, sf = sheet(k, 'W'), sheet(k, 'F')
    if not (sw and sf):
        # no new sheets yet: its 3.15 frames are only moved to the centre of their cells (16 frames, the side walk, the first attack, the hit frame as defend)
        base = Image.open(f'{P}/fam_{k}.png').convert('RGBA'); A, shifts = recentre(base); A.save(f'{P}/fam17_{k}.png')
        json.dump({'name': 'fam_' + k, 'rows': 4, 'cols': 4, 'cell': CELL, 'sheets': [F15.RAW[k]], 'rowshift': shifts}, open(f'{P}/fam17_{k}.json', 'w'))
        print(f'{k:7s} sheets W/F not both in art/raw: its 16 frames re-centred only (rows moved {shifts} px)'); pack(k, A, shifts[0], ext=False); return False
    ko = KEYOPT.get(k, {})
    # the kind's own side walk in source px (its first sheet), to bring the W rows to the same size
    orig, _, _ = row_heights(F15.RAW[k], ko)
    hw, rw, cw_ = row_heights(sw, ko)
    wk = float(np.clip(1.2 * orig[1] / np.mean(hw[2:4]), 0.62, 1.05))
    _, rf, cf = row_heights(sf, ko)
    AW, iw = cut_rows(rw, cw_, k, 'W', wk)
    AF, iF = cut_rows(rf, cf, k, 'F', 1.0)
    base = Image.open(f'{P}/fam_{k}.png').convert('RGBA'); bj = json.load(open(f'{P}/fam_{k}.json'))
    if k in MATCH: AW, AF = match(AW, base, k), match(AF, base, k)
    A = Image.new('RGBA', (CELL * 4, CELL * 12), (0, 0, 0, 0)); A.alpha_composite(base, (0, 0)); A.alpha_composite(AW, (0, CELL * 4)); A.alpha_composite(AF, (0, CELL * 8))
    A, shifts = recentre(A)
    A.save(f'{P}/fam17_{k}.png')
    json.dump({'name': 'fam_' + k, 'rows': 12, 'cols': 4, 'cell': CELL, 'foot': FOOT, 'refcell': REF, 'scale': SC, 'wscale': wk, 'sheets': [F15.RAW[k], sw, sf], 'frames': bj['frames'] + iw + iF, 'rowshift': shifts}, open(f'{P}/fam17_{k}.json', 'w'))
    a = np.asarray(A); left = int(((a[..., 0] > 170) & (a[..., 2] > 150) & (a[..., 1] < 90) & (a[..., 3] > 128)).sum())
    print(f'{k:7s} W scale x{wk:.2f} (side walk {orig[1]:.0f} px, three-quarter rows {np.mean(hw[2:4]):.0f} px); magenta-ish left {left}')
    check(k, A); pack(k, A, shifts[0]); return True

def recentre(A):
    """fam15's cut left every frame at the left edge of its cell (its row-centre sum added the box's left edge twice, so every dx was clamped to 0): a body drawn
    left of its shadow, and a front view (narrow) far left of it. Each row is moved so the mean centre of its frames' upper two thirds sits on the cell's centre
    (a lunge still moves forward within its row). Returns the sheet and each row's shift in px (the game moves the 3.15 accessory points by row 0's)."""
    a = np.asarray(A).copy(); out = np.zeros_like(a); shifts = []
    for r in range(a.shape[0] // CELL):
        cx = []; lo, hi = CELL, 0
        for c in range(4):
            m = a[r * CELL:(r + 1) * CELL, c * CELL:(c + 1) * CELL, 3] > 40; ys, xs = np.where(m)
            if not len(ys): continue
            top, bot = ys.min(), ys.max(); up = ys <= top + (bot - top) * 0.66; cx.append(xs[up].mean()); lo = min(lo, xs.min()); hi = max(hi, xs.max())
        sh = int(round(CELL / 2 - np.mean(cx))) if cx else 0; sh = int(max(-lo, min(CELL - 1 - hi, sh))); shifts.append(sh)
        for c in range(4):
            cell = a[r * CELL:(r + 1) * CELL, c * CELL:(c + 1) * CELL]; dst = out[r * CELL:(r + 1) * CELL, c * CELL:(c + 1) * CELL]
            if sh >= 0: dst[:, sh:] = cell[:, :CELL - sh]
            else: dst[:, :CELL + sh] = cell[:, -sh:]
    return Image.fromarray(out), shifts

def check(k, A):
    S = 2; W = CELL * 4 * S; HH = CELL * 12 * S; o = Image.new('RGB', (W * 2 + 10 + CELL * S + 10, HH + 18), (30, 26, 24))
    names = ['idle', 'walk (side)', 'attack', 'hit + fall', 'W toward (S)', 'W away (N)', 'W lower right (SE)', 'W upper right (NE)', 'F second attack', 'F defend', 'F sit sniff play eat', 'F delighted proud ashamed yawn']
    big = A.resize((W, HH), Image.LANCZOS)
    for j, bgc in enumerate([(128, 128, 128), (38, 33, 30)]):
        bgi = Image.new('RGBA', (W, HH), bgc + (255,)); bgi.alpha_composite(big); o.paste(bgi.convert('RGB'), (j * (W + 10), 18))
    d = ImageDraw.Draw(o)
    for r in range(12):
        y = 18 + (r * CELL + FOOT) * S
        for j in range(2): d.line([(j * (W + 10), y), (j * (W + 10) + W, y)], fill=(255, 210, 90), width=1)
        d.text((4, 18 + r * CELL * S + 3), names[r], fill=(255, 255, 255))
    # the side walk frame beside each W row (same scale), for size
    side = A.crop((0, CELL, CELL, CELL * 2)).resize((CELL * S, CELL * S), Image.LANCZOS)
    for r in range(4, 8):
        bgi = Image.new('RGBA', (CELL * S, CELL * S), (38, 33, 30, 255)); bgi.alpha_composite(side); o.paste(bgi.convert('RGB'), (W * 2 + 20, 18 + r * CELL * S))
    d.text((4, 3), f'fam_{k}: 48 frames; yellow = foot line; right column: the side walk at the same scale', fill=(255, 255, 255))
    o.save(f'{SH}/bond17-cut-{k}.png')

def pack(k, A, shx=0, ext=True):
    tmp = f'{OUT}/fam_{k}.webp'; A.save(tmp, 'WEBP', quality=84, method=6); h = hashlib.sha1(open(tmp, 'rb').read()).hexdigest()[:8]
    for old in glob.glob(f'{OUT}/fam_{k}.*.webp'): os.remove(old)
    name = f'fam_{k}.{h}.webp'; os.rename(tmp, f'{OUT}/{name}')
    M = json.load(open(f'{OUT}/manifest.json')); e = dict(M['fam_' + k]); acts = {kk: v for kk, v in e['acts'].items() if kk not in ACTS17}
    acts.pop('sleep', None)   # a sleep row is added again by sleep() (the sheet was rebuilt without it)
    if ext: acts.update(ACTS17); e.update({'n': 48, 'ext': 1})
    else: e['n'] = 16; e.pop('ext', None)
    e.update({'src': 'anim/' + name, 'acts': acts, 'shx': shx}); M['fam_' + k] = e; json.dump(M, open(f'{OUT}/manifest.json', 'w'))
    try:
        cache = json.load(open(f'{OUT}/cache.json')); cache['fam_' + k] = {'sig': 'fam17', 'man': e}; json.dump(cache, open(f'{OUT}/cache.json', 'w'))
    except Exception as ex: print('cache not updated:', ex)
    print('   packed', name, os.path.getsize(f'{OUT}/{name}'), 'bytes')

# ---- 3.17.1: the sleep sheet ----
# art/raw/<number>-fam-<kind>-sleep.png (205-214 planned), 2 x 2 on magenta: asleep, asleep-breathing (top row), settling, waking (bottom row); "try" files skipped.
# Keyed with fam15's key and the kind's KEYOPT; each frame cut, all four on one foot line (the lowest), centred on their mean upper-body centre, at fam15's scale
# (SC for a 1254 px 4 x 4 sheet; a 2 x 2 cell is twice as wide, so SC / 2 for an animal drawn as large in its cell), times SLEEPK[kind] if the painter drew it at
# another size; colour brought toward the first sheet as the W and F rows (MATCH). The row goes after the kind's last row (frames n..n+3) of art/pilot/fam17_<kind>.png;
# the manifest entry gets acts.sleep = [[n, n+1, n+2, n+3], 0] and n + 4. The game uses it at camp with no code change (03l-fambond.js famSleepPainted).
# Check picture: shots/bond17-cut-<kind>-sleep.png (the four frames, and the kind's lying frame 15 and side walk at the same scale, on the camp floor colour).
SLEEPK = {}   # per kind: an extra scale on top of SLEEPFIT (left empty in 3.17.2: SLEEPFIT sets the size)
# 3.17.2 (sheets 205-214): the painter drew the sleeping animals 1.6-2.1 x larger in pixels than on their first sheets, and not by the same factor per kind,
# so the size is set per kind from the animal itself. The measure is painted area (alpha > 80), the animal's bulk: the asleep frame (frame 0) is scaled until
# its painted area is SLEEPFIT x the mean painted area of the kind's own reference row on the same sheet: the side walk (row 1), or for the crow and owl,
# whose walk row is a flight with the wings spread, the standing idle (row 0). Settling and waking are at the same scale (the same animal, the same head size).
# Curled mammals and the drake: 0.92 (a ring is the same body with the legs tucked away); that puts the ring at 0.6-0.75 of the walk's nose-to-tail length.
# Toad and beetle squat or fold their legs: 0.95. Crow and owl stand asleep fluffed up and upright: 1.05 and 1.0 of their standing idle (the owl's upright
# sleeper stands taller than its hunched idle, so it is held at 1.0; its belly-down frames then come to 0.73-0.82 of the idle's area).
SLEEPREF = {'crow': 0, 'owl': 0}
SLEEPFIT = {'hound': 0.92, 'rat': 0.92, 'crow': 1.05, 'toad': 0.95, 'fox': 0.92, 'owl': 1.0, 'wolf': 0.92, 'cat': 0.92, 'beetle': 0.95, 'drake': 0.92}
# colour (3.17.2): the sleep sheets came back a shade lighter than the first sheets (median RGB 5-17 levels up; the beetle's 213 brighter and more copper than 167).
# First MATCH's a/b transfer toward the first sheet, as for the W and F rows; then each channel is scaled so the asleep frame's median colour comes to the
# reference row's median (side walk, or the birds' standing idle), blended by SLEEPGAIN (1 = exactly; less where the sleeping pose shows other parts).
SLEEPAB = {'beetle': 0.9, 'drake': 0.3}
# the crow's 207 shows more lilac on its feather edges than 161 (same median, more colour): its a/b spread scaled by this; the fox's 209 glows over more of the
# tail than 163: the glow's yellow-white pixels are pulled toward the fur's orange by this much (the glow stays, smaller and less bright)
SLEEPCHROMA = {'crow': 0.7}
GLOWDIM = {'fox': 0.5}
SLEEPGAIN = {k: 0.9 for k in KINDS}
def sleep_sheet(k):
    c = [p for p in sorted(glob.glob(f'art/raw/*-fam-{k}-sleep.png')) if 'try' not in os.path.basename(p)]
    return c[-1] if c else None
def _pw(im):
    a = np.asarray(im)[..., 3] > 80; xs = np.where(a.any(0))[0]; ys = np.where(a.any(1))[0]
    return ((xs.max() - xs.min() + 1) if len(xs) else 0), ((ys.max() - ys.min() + 1) if len(ys) else 0), int(a.sum())
def sleep(k):
    src = sleep_sheet(k)
    if not src: print(f'{k:7s} no sleep sheet in art/raw: left as it is (asleep at camp on its interim frame)'); return False
    rgba, _ = F15.key(Image.open(src), **KEYOPT.get(k, {})); cells = F15.cells_of(rgba, 2, 2); H, W = rgba.shape[:2]; cw, ch = W / 2, H / 2
    j = json.load(open(f'{P}/fam17_{k}.json')); A = Image.open(f'{P}/fam17_{k}.png').convert('RGBA')
    rows = j.get('sleep_row', A.height // CELL)   # a sleep row already there (a second run) is replaced
    rr = SLEEPREF.get(k, 1); refm = [_pw(A.crop((c * CELL, rr * CELL, (c + 1) * CELL, (rr + 1) * CELL))) for c in range(4)]
    walkw = float(np.mean([m[0] for m in refm])); refa = float(np.mean([m[2] for m in refm]))
    order = [(0, 0), (0, 1), (1, 0), (1, 1)]   # asleep, asleep-breathing, settling, waking
    bs = [F15.box(cells[r][c]) for r, c in order]
    if not all(bs): print(f'{k:7s} sleep sheet {src}: a cell is empty, not used'); return False
    s0 = SC * (1254 / 4) / cw   # fam15's scale, per source cell width
    cxs = []
    for b, (r, c) in zip(bs, order):
        ys, xs = np.where(cells[r][c][b[1]:b[1] + int((b[3] - b[1]) * 0.66)]); cxs.append(xs.mean() - c * cw)   # xs are whole-sheet columns (the 3.15 cut bug added b[0] twice; the W/F rows are re-centred after, this row is not)
    rcx = float(np.mean(cxs))
    def cut(s):
        row = Image.new('RGBA', (CELL * 4, CELL), (0, 0, 0, 0))
        for q, (b, (r, c)) in enumerate(zip(bs, order)):
            px = rgba.copy(); px[..., 3] = np.where(cells[r][c], px[..., 3], 0)
            im = Image.fromarray(px).crop(b); w, h = max(1, round(im.width * s)), max(1, round(im.height * s)); im = im.resize((w, h), Image.LANCZOS)
            if w > CELL or h > CELL: im.thumbnail((CELL, CELL), Image.LANCZOS); w, h = im.size
            # each frame on its own bottom (3.17.2): the crow and owl stand in frames 0-1 and lie on the belly in 2-3, the painter's rows sit 8-86 px apart
            dx = round(CELL / 2 + (b[0] - c * cw - rcx) * s); dy = FOOT - h
            dx = max(0, min(CELL - w, dx)); dy = max(0, min(CELL - h, dy)); row.alpha_composite(im, (q * CELL + dx, dy))
        return row
    s = s0 * SLEEPK.get(k, 1)
    for _ in range(4):   # area goes with the square of the scale; a few rounds settle the resampling
        row = cut(s); got = _pw(row.crop((0, 0, CELL, CELL)))[2] / refa; s *= (SLEEPFIT.get(k, 1.0) / got) ** 0.5
    row = cut(s); fit = s / s0
    base = Image.open(f'{P}/fam_{k}.png').convert('RGBA')
    ab = SLEEPAB.get(k, MATCH.get(k, 0)); lk = 0.0
    if ab: row = match(row, base, k, ab)
    if k in SLEEPCHROMA:
        from skimage import color
        ra = np.asarray(row).astype(np.float32) / 255; L = color.rgb2lab(ra[..., :3]); L[..., 1:] *= SLEEPCHROMA[k]
        ra[..., :3] = np.clip(color.lab2rgb(L), 0, 1); row = Image.fromarray((ra * 255).round().astype(np.uint8))
    if k in GLOWDIM:
        ra = np.asarray(row).astype(np.float32); R, G = ra[..., 0], ra[..., 1]
        y = np.clip((G - 120) / 80, 0, 1) * (R > 200) * GLOWDIM[k]
        ra[..., :3] = ra[..., :3] * (1 - y[..., None]) + np.array([200, 92, 46], np.float32) * y[..., None]; row = Image.fromarray(ra.round().clip(0, 255).astype(np.uint8))
    def med(im): a = np.asarray(im); m = a[..., 3] > 200; return np.median(a[m][:, :3].astype(np.float32), axis=0)
    gb = SLEEPGAIN.get(k, 0); refc = med(A.crop((0, rr * CELL, CELL * 4, (rr + 1) * CELL))); sc0 = med(row.crop((0, 0, CELL, CELL)))
    gain = 1 + (refc / np.maximum(sc0, 1) - 1) * gb
    if gb:
        ra = np.asarray(row).astype(np.float32); ra[..., :3] = np.clip(ra[..., :3] * gain, 0, 255); row = Image.fromarray(ra.round().astype(np.uint8))
    out = Image.new('RGBA', (CELL * 4, CELL * (rows + 1)), (0, 0, 0, 0)); out.alpha_composite(A.crop((0, 0, CELL * 4, CELL * rows)), (0, 0)); out.alpha_composite(row, (0, CELL * rows))
    fr = [row.crop((q * CELL, 0, q * CELL + CELL, CELL)) for q in range(4)]
    rat = [round(float(_pw(f)[0] / walkw), 2) for f in fr]; area = [round(float(_pw(f)[2] / refa), 2) for f in fr]
    walk = out.crop((CELL, CELL, CELL * 2, CELL * 2))
    out.save(f'{P}/fam17_{k}.png'); j.update({'rows': rows + 1, 'sleep_row': rows, 'sleep_sheet': src, 'sleep_scale': s, 'sleep_fit': fit, 'sleep_ab': ab, 'sleep_gain': [round(float(g), 3) for g in gain], 'sleep_ref_row': rr, 'sleep_w_over_ref': rat, 'sleep_area_over_ref': area}); json.dump(j, open(f'{P}/fam17_{k}.json', 'w'))
    f15 = out.crop((3 * CELL, 3 * CELL, 4 * CELL, 4 * CELL))
    print(f'{k:7s} sleep frames from {src}: scale {s:.3f} (x{fit:.2f} of the first sheets\' scale); against its {"standing idle" if rr == 0 else "side walk"}: width {rat}, area {area}; '
          f'gain {np.round(gain, 3).tolist()}; median colour asleep {med(fr[0]).astype(int).tolist()} reference {refc.astype(int).tolist()}' + ('  <- look' if not 0.55 <= rat[0] <= 1.05 else ''))
    S2 = 3; o = Image.new('RGB', (CELL * 6 * S2 + 20, CELL * S2 + 20), (30, 26, 24)); d = ImageDraw.Draw(o)
    idle = out.crop((0, 0, CELL, CELL))
    for i, im in enumerate([idle if rr == 0 else walk] + fr + [f15]):
        bg = Image.new('RGBA', (CELL, CELL), (92, 70, 48, 255)); bg.alpha_composite(im); o.paste(bg.resize((CELL * S2, CELL * S2), Image.LANCZOS).convert('RGB'), (i * CELL * S2 + i * 4, 18))
        d.line([(i * CELL * S2 + i * 4, 18 + FOOT * S2), ((i + 1) * CELL * S2 + i * 4, 18 + FOOT * S2)], fill=(255, 210, 90))
    d.text((4, 3), f'fam_{k} sleep: {"standing idle" if rr == 0 else "side walk"} | asleep, asleep-breathing, settling, waking | its lying frame 15; same scale; widths over it {rat}, areas {area}', fill=(255, 255, 255))
    o.save(f'{SH}/bond17-cut-{k}-sleep.png')
    pack_sleep(k, out, rows * 4); return True
def pack_sleep(k, A, n0):
    tmp = f'{OUT}/fam_{k}.webp'; A.save(tmp, 'WEBP', quality=84, method=6); h = hashlib.sha1(open(tmp, 'rb').read()).hexdigest()[:8]
    for old in glob.glob(f'{OUT}/fam_{k}.*.webp'): os.remove(old)
    name = f'fam_{k}.{h}.webp'; os.rename(tmp, f'{OUT}/{name}')
    M = json.load(open(f'{OUT}/manifest.json')); e = dict(M['fam_' + k]); acts = dict(e['acts']); acts['sleep'] = [[n0, n0 + 1, n0 + 2, n0 + 3], 0]
    e.update({'src': 'anim/' + name, 'acts': acts, 'n': n0 + 4}); M['fam_' + k] = e; json.dump(M, open(f'{OUT}/manifest.json', 'w'))   # shx and ext kept
    try:
        cache = json.load(open(f'{OUT}/cache.json')); cache['fam_' + k] = {'sig': 'fam17', 'man': e}; json.dump(cache, open(f'{OUT}/cache.json', 'w'))
    except Exception as ex: print('cache not updated:', ex)
    print('   packed', name, os.path.getsize(f'{OUT}/{name}'), 'bytes; acts.sleep', acts['sleep'])

if __name__ == '__main__':
    args = sys.argv[1:]
    if args[:1] == ['sleep']:
        for k in (args[1:] or KINDS): sleep(k)
    else:
        for k in (args or KINDS):
            build(k)
            j = f'{P}/fam17_{k}.json'
            if sleep_sheet(k): 
                d = json.load(open(j)); d.pop('sleep_row', None); json.dump(d, open(j, 'w'))   # the sheet was rebuilt: the row goes on its end again
                sleep(k)
