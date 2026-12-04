# Cut sheet 57 (2x2: echo scroll, frozen keeper / wisp frame 1, wisp frame 2) into p_echo, p_statue and a four-pose wisp strip.
import sys, numpy as np
from PIL import Image
sys.path.insert(0, 'art'); import slice as S
rgba = S.key(Image.open(sys.argv[1])); c = S.figures(rgba, 2, 2)
print('p_echo', S.strip(rgba, [c[0][0]], 'p_echo', 'art/out'))
print('p_statue', S.strip(rgba, [c[0][1]], 'p_statue', 'art/out'))
print('wisp', S.strip(rgba, [c[1][0], c[1][1], c[1][0], c[1][1]], 'wisp', 'art/out'))
# the wisp is a small creature: shrink it inside its cells so the usual creature scale draws it small
w = Image.open('art/out/wisp.png'); C = w.height; o = Image.new('RGBA', w.size, (0, 0, 0, 0)); k = 0.55
for i in range(w.width // C):
    f = w.crop((i * C, 0, i * C + C, C)).resize((round(C * k), round(C * k)), Image.LANCZOS); o.alpha_composite(f, (i * C + (C - f.width) // 2, C - 6 - f.height + round(6 * k)))
o.save('art/out/wisp.webp', 'WEBP', quality=84, method=6); o.save('art/out/wisp.png')
