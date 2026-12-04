# Stage 6: a painted scene (camp, zone card) as its own file beside the page, loaded when needed. Never embedded.
# usage: scene.py raw.png name width [--crop TOP,BOTTOM] [--card] [--dark K] [--q Q]
#   --crop 0.07,0.70  keep this band of the painting's height (the camp's lower stair is covered by the menu anyway)
#   --card            feather the left and right 6% to black and darken the lower third (the title sits there); --dark K sets how dark its foot gets (default 0.55)
# Writes art/scene/<name>.<sha1 8>.webp (the service worker caches by URL, so a new painting gets a new name), removes older <name>.*.webp, updates art/scene/manifest.json.
import sys, os, glob, json, hashlib, io, numpy as np
from PIL import Image
a = sys.argv[1:]; opt = lambda k, d: type(d)(a[a.index(k) + 1]) if k in a else d
src, name, W = a[0], a[1], int(a[2]); Q = opt('--q', 78); D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scene'); os.makedirs(D, exist_ok=True)
im = Image.open(src).convert('RGB')
if '--crop' in a: t, b = map(float, opt('--crop', '0,1').split(',')); im = im.crop((0, round(im.height * t), im.width, round(im.height * b)))
im = im.resize((W, round(im.height * W / im.width)), Image.LANCZOS)
if '--card' in a:
    A = np.asarray(im).astype(np.float32); h, w = A.shape[:2]; x = np.arange(w) / (w - 1); y = np.arange(h) / (h - 1); f = 0.06; K = opt('--dark', 0.55)
    side = np.clip(np.minimum(x, 1 - x) / f, 0, 1) ** 0.8; foot = 1 - (1 - K) * np.clip((y - 0.6) / 0.4, 0, 1) ** 1.2
    A *= side[None, :, None] * foot[:, None, None]; im = Image.fromarray(np.clip(A, 0, 255).astype(np.uint8))
buf = io.BytesIO(); im.save(buf, 'WEBP', quality=Q, method=6); data = buf.getvalue(); h8 = hashlib.sha1(data).hexdigest()[:8]
for old in glob.glob(os.path.join(D, name + '.*.webp')): os.remove(old)
fn = '%s.%s.webp' % (name, h8); open(os.path.join(D, fn), 'wb').write(data)
mp = os.path.join(D, 'manifest.json'); man = json.load(open(mp)) if os.path.exists(mp) else {}
man[name] = {'src': 'scene/' + fn, 'w': im.width, 'h': im.height}; json.dump(dict(sorted(man.items())), open(mp, 'w'), indent=1)
im.save(os.path.join(D, '..', '..', 'shots', 'scene-' + name + '.jpg') if os.path.isdir(os.path.join(D, '..', '..', 'shots')) else os.devnull, 'JPEG', quality=85)
print(name, im.size, len(data), 'bytes ->', 'scene/' + fn)
