# Cut sheet 63 (3x3 round elite badges) into art/out/m_<mod>.webp, 64 px each.
import sys, numpy as np
from PIL import Image
sys.path.insert(0, 'art'); import slice as S
NAMES = ['swift', 'mighty', 'vamp', 'molten', 'frost', 'shock', 'shield', 'tele', 'regen']
rgba = S.key(Image.open(sys.argv[1])); c = S.figures(rgba, 3, 3); im = Image.fromarray(rgba)
for i, n in enumerate(NAMES):
    m = c[i // 3][i % 3]; ys, xs = np.where(m); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; s = max(x1 - x0, y1 - y0)
    a = rgba.copy(); a[..., 3] = a[..., 3] * m; t = Image.new('RGBA', (s, s), (0, 0, 0, 0)); t.alpha_composite(Image.fromarray(a).crop((x0, y0, x1, y1)), ((s - (x1 - x0)) // 2, (s - (y1 - y0)) // 2))
    t = t.resize((64, 64), Image.LANCZOS); t.save(f'art/out/m_{n}.webp', 'WEBP', quality=86, method=6); t.save(f'art/out/m_{n}.png'); print(n, s)
