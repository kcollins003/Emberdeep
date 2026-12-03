# Bring staged sheets in and cut them. usage: ingest.py "NN-file:cutname:refkey:GRID:extra slicer options" ...   -> art/raw, art/pilot, shots/contact.png
import sys, os, shutil, subprocess
from PIL import Image
UP = '/mnt/user-data/uploads/Emberdeep Art'; outs = []
for spec in sys.argv[1:]:
    f, cut, ref, grid, *opt = spec.split(':'); src = f'{UP}/{f}.png'
    if os.path.exists(src): shutil.copy(src, f'art/raw/{f}.png')
    r = subprocess.run(['python3', 'art/pilot_slice.py', f'art/raw/{f}.png', cut, grid, f'art/out/{ref}.webp'] + (opt[0].split() if opt and opt[0] else ['--idle', '2']), capture_output=True, text=True)
    lines = r.stdout.strip().split('\n'); print(cut, '|', ' '.join(l for l in lines if 'cell' in l or 'split' in l), r.stderr[-300:])
    hs = [float(l.split()[1]) for l in lines if l.strip().startswith('r1c')]; print('   walk heights', hs)
    outs.append(cut)
ims = [Image.open(f'art/pilot/{c}.png') for c in outs]; W = sum(i.width for i in ims) + 10 * len(ims); H = max(i.height for i in ims)
o = Image.new('RGB', (W, H), (40, 34, 30)); x = 0
for i in ims: o.paste(i, (x, 0), i); x += i.width + 10
k = min(1, 1900 / W); o.resize((int(W * k), int(H * k)), Image.LANCZOS).save('shots/contact.png'); print('contact', o.size)
