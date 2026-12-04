# Pilot slicer: cut a magenta-backed animation sheet into frames that play in place, and score how far each frame drifts from the game's current painting.
# usage: pilot_slice.py sheet.png name ROWSxCOLS ref.webp [--like other_name]
#   ref.webp   the creature's current four-pose strip (art/out/<x>.webp); pose 0 is the reference
#   --idle N   only the first N frames of row 1 are standing idle frames (default: the whole row)
#   --stand a,b  frame numbers (row by row from 0) that stand at full height, for a sheet with no idle row; --stand-h 0.97 if they stand a little lower than the idle
#   --fly [--ground a,b]  a flying creature: frames are held by the bright chest, not stood on their lowest point; the frames named after --ground lie on the floor
#   --scale-of X   use the scale an already-cut sheet X got (a second sheet of the same character)
#   --like X   reuse the per-frame placement of an already-cut sheet X (hero armour tiers must line up pixel for pixel with the standard one)
# writes art/pilot/<name>.webp (atlas, COLS x ROWS cells) and art/pilot/<name>.json (cell size, foot line, drift per frame)
import sys, os, json, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from slice import key, figures
src, name, grid, refp = sys.argv[1:5]; like = sys.argv[sys.argv.index('--like') + 1] if '--like' in sys.argv else None
rows, cols = map(int, grid.split('x')); OUT = 'art/pilot'
def box(m):
    ys, xs = np.where(m); return (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1) if len(ys) else None
def meancol(px, m): return [float(px[..., c][m].mean()) for c in range(3)]
# reference: pose 0 of the strip the game uses today
R = np.asarray(Image.open(refp).convert('RGBA')); RC = R.shape[0]; r0 = R[:, :RC]; rm = r0[..., 3] > 80; rb = box(rm); rh, rw = rb[3] - rb[1], rb[2] - rb[0]; rcol = meancol(r0, rm)
rgba = key(Image.open(src)); cells = figures(rgba, rows, cols)
# two figures painted touching come out as one blob in one cell: where a cell's figure is far wider than a cell, cut that blob along the grid lines instead
cw = rgba.shape[1] / cols
for r in range(rows):
    for c in range(cols):
        b = box(cells[r][c])
        if b and b[2] - b[0] > cw * 1.45:
            m = cells[r][c].copy(); print('split a blob that spans cells in row', r, 'from column', c)
            for c2 in range(cols):
                part = np.zeros_like(m); x0, x1 = int(round(c2 * cw)), int(round((c2 + 1) * cw)); part[:, x0:x1] = m[:, x0:x1]
                if c2 == c: cells[r][c2] = part
                elif part.any(): cells[r][c2] = cells[r][c2] | part
frames = [(r, c, cells[r][c], box(cells[r][c])) for r in range(rows) for c in range(cols)]
FLY = '--fly' in sys.argv; GROUND = [int(v) for v in sys.argv[sys.argv.index('--ground') + 1].split(',')] if '--ground' in sys.argv else []
def anchor(px, m):
    lum = 0.3 * px[..., 0] + 0.59 * px[..., 1] + 0.11 * px[..., 2]; bright = m & (lum > np.percentile(lum[m], 82)); ys, xs = np.where(bright); return ys.mean(), xs.mean()
if FLY: ra = anchor(r0.astype(np.float32), rm); REFA = rb[3] - ra[0]
if like:
    L = json.load(open(f'{OUT}/{like}.json')); sc, C, FOOT = L['scale'] * L['srcw'] / rgba.shape[1], L['cell'], L['foot']
else:
    # one scale for the whole sheet: the first row is the idle, and its median height becomes the reference height
    NI = int(sys.argv[sys.argv.index('--idle') + 1]) if '--idle' in sys.argv else cols
    ST = [int(v) for v in sys.argv[sys.argv.index('--stand') + 1].split(',')] if '--stand' in sys.argv else None
    idle = sorted(b[3] - b[1] for i, (r, c, m, b) in enumerate(frames) if b and (i in ST if ST else r == 0 and c < NI)); sc = rh * (float(sys.argv[sys.argv.index('--stand-h') + 1]) if '--stand-h' in sys.argv else 1) / idle[len(idle) // 2]
    if '--scale-of' in sys.argv: so = json.load(open(f"{OUT}/{sys.argv[sys.argv.index('--scale-of') + 1]}.json")); sc = so['scale'] * so['srcw'] / rgba.shape[1]   # a second sheet of the same character: same size as the first
    wmax = max(b[2] - b[0] for *_, b in frames if b) * sc; hmax = max(b[3] - b[1] for *_, b in frames if b) * sc
    C = int(np.ceil(max(RC, wmax * 1.25 + 8, hmax + 14) / 8) * 8); FOOT = C - 6
A = Image.new('RGBA', (C * cols, C * rows), (0, 0, 0, 0)); info = []
for i, (r, c, m, b) in enumerate(frames):
    if not b: info.append(None); continue
    px = rgba.copy(); px[..., 3] = np.where(m, px[..., 3], 0); im = Image.fromarray(px).crop(b)
    w, h = max(1, round(im.width * sc)), max(1, round(im.height * sc)); im = im.resize((w, h), Image.LANCZOS)
    if like:
        p = L['frames'][i]['place']; k = L['srcw'] / rgba.shape[1]; dx = round(p[0] + (b[0] * k - p[2]) * L['scale']); dy = round(p[1] + (b[1] * k - p[3]) * L['scale'])
    else:
        # stand it on the foot line; centre it on the middle of its body (upper two thirds), which moves less than the feet do
        ys, xs = np.where(m[b[1]:b[1] + int((b[3] - b[1]) * 0.66)]); cx = xs.mean() if len(xs) else (b[0] + b[2]) / 2
        if (b[2] - b[0]) > (b[3] - b[1]) * 1.6: cx = (b[0] + b[2]) / 2          # lying down: centre the whole thing
        dx = round(C / 2 - (cx - b[0]) * sc); dy = FOOT - h
        if FLY and i not in GROUND:
            # a flyer has no feet on the ground: hold its bright chest fur where the reference painting has it, so only the wings move
            ay, ax = anchor(px, m); dx = round(C / 2 - (ax - b[0]) * sc); dy = round(FOOT - REFA - (ay - b[1]) * sc)
        dx = max(0, min(C - w, dx))
    cell = Image.new('RGBA', (C, C), (0, 0, 0, 0)); cell.paste(im, (dx, dy)); A.alpha_composite(cell, (c * C, r * C))
    a = np.asarray(cell); am = a[..., 3] > 80; col = meancol(a, am) if am.any() else rcol
    info.append({'h': round(h / rh, 3), 'w': round(w / rw, 3), 'col': round(float(np.linalg.norm(np.array(col) - np.array(rcol))), 1), 'place': [dx, dy, b[0], b[1]]})
A.save(f'{OUT}/{name}.webp', 'WEBP', quality=84, method=6); A.save(f'{OUT}/{name}.png')
meta = {'name': name, 'rows': rows, 'cols': cols, 'cell': C, 'foot': FOOT, 'refcell': RC, 'scale': sc, 'srcw': rgba.shape[1], 'frames': info}
if like:
    # how well this version sits on the one it must match: shared outline / combined outline, per frame
    B = np.asarray(Image.open(f'{OUT}/{like}.png')); T = np.asarray(A); iou = []
    for r in range(rows):
        for c in range(cols):
            x = B[r * C:(r + 1) * C, c * C:(c + 1) * C, 3] > 80; y = T[r * C:(r + 1) * C, c * C:(c + 1) * C, 3] > 80; u = (x | y).sum(); iou.append(round(float((x & y).sum() / u), 3) if u else None)
    meta['iou'] = iou; print('overlap with', like, 'min %.2f mean %.2f' % (min(v for v in iou if v), np.mean([v for v in iou if v])), iou)
json.dump(meta, open(f'{OUT}/{name}.json', 'w'))
print(name, 'cell', C, 'scale %.3f' % sc, os.path.getsize(f'{OUT}/{name}.webp'), 'bytes')
print(' frame  height  width  colour   (1.00 = same as the painting in the game today; colour 0 = identical average colour)')
for i, f in enumerate(info):
    if f: print('  r%dc%d   %5.2f  %5.2f  %6.1f' % (i // cols, i % cols, f['h'], f['w'], f['col']))
