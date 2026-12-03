# Pack cut animation sheets (art/pilot/*.png from pilot_slice.py) into one atlas per creature for the game, and write the manifest the build embeds.
# usage: python3 art/anim_build.py   -> art/anim/<key>.<hash>.webp + art/anim/manifest.json
# Frame numbers in "acts" index the packed list: sheets are joined in order, keeping only the frames named in "take".
import json, os, hashlib, glob
from PIL import Image
P = 'art/pilot'; OUT = 'art/anim'; os.makedirs(OUT, exist_ok=True)
M16 = lambda **kw: dict({'idle': [[0, 1], 520], 'cast': [[2, 3], 230], 'walk': [[4, 5, 6, 7], 0], 'attack': [[8, 9, 10, 11], 0], 'hit': [[12], 200], 'death': [[12, 13, 14, 15], [110, 150, 190]]}, **kw)
CFG = {
    'goblin': {'sheets': [['goblin_sheet', None]], 'stride': 1.0, 'acts': M16(death=[[12, 13, 14, 15], [110, 150, 190], {'flip': [15]}])},
    'skel': {'sheets': [['skel_a', None]], 'stride': 1.0, 'acts': M16()},
    'zombie': {'sheets': [['zombie_a', None]], 'stride': 0.8, 'acts': M16()},
    'archer': {'sheets': [['archer_a', None]], 'stride': 1.0, 'acts': M16()},
    'rat': {'sheets': [['rat_a', None]], 'stride': 0.7, 'acts': M16()},
    'bat': {'sheets': [['bat_a', None]], 'stride': 0.9, 'fly': 1, 'acts': M16()},
    # the Bone King: idle and the first four attack frames from sheet A, the walk painted on its own, the rest from sheet B
    'boneking': {'sheets': [['boneking_a', [0, 1, 2, 3, 12, 13, 14, 15]], ['boneking_w', None], ['boneking_b', None]], 'stride': 1.5,
                 'acts': {'idle': [[0, 1, 2, 3], 300], 'walk': [[8, 9, 10, 11, 12, 13, 14, 15], 0], 'attack': [[4, 5, 6, 7, 16, 17], 0], 'hit': [[18, 19], 160],
                          'cast': [[20, 21, 22, 23, 24, 25], 150], 'death': [[26, 27, 28, 29, 30, 31], [260, 300, 220, 200, 260]]}},
}
for f in glob.glob(f'{OUT}/*.webp'): os.remove(f)
man = {}
for key, c in CFG.items():
    if not all(os.path.exists(f'{P}/{n}.json') for n, _ in c['sheets']): print('skip', key, '(sheets not cut yet)'); continue
    frames = []; ref = None
    for n, take in c['sheets']:
        m = json.load(open(f'{P}/{n}.json')); im = Image.open(f'{P}/{n}.png'); C = m['cell']; ref = ref or m['refcell']
        for i in (take if take is not None else range(m['rows'] * m['cols'])):
            fr = im.crop(((i % m['cols']) * C, (i // m['cols']) * C, (i % m['cols'] + 1) * C, (i // m['cols'] + 1) * C)); frames.append((fr, m['foot']))
    # one cell size for the creature: widest frame decides; every frame keeps its centre and stands on the same line
    C = max(max(f.width for f, _ in frames), max(f.height for f, _ in frames)); cols = min(8, len(frames)); rows = -(-len(frames) // cols); A = Image.new('RGBA', (C * cols, C * rows), (0, 0, 0, 0))
    for i, (fr, foot) in enumerate(frames): A.alpha_composite(fr, ((i % cols) * C + (C - fr.width) // 2, (i // cols) * C + (C - 6) - foot))
    tmp = f'{OUT}/{key}.webp'; A.save(tmp, 'WEBP', quality=84, method=6); h = hashlib.sha1(open(tmp, 'rb').read()).hexdigest()[:8]; name = f'{key}.{h}.webp'; os.rename(tmp, f'{OUT}/{name}')
    used = {i for a in c['acts'].values() for i in a[0]}; assert max(used) < len(frames), (key, max(used), len(frames))
    man[key] = {'src': 'anim/' + name, 'cell': C, 'cols': cols, 'n': len(frames), 'ref': ref, 'stride': c['stride'], 'fly': c.get('fly', 0), 'acts': c['acts']}
    print(key, len(frames), 'frames, cell', C, os.path.getsize(f'{OUT}/{name}'), 'bytes', '%.1f MB decoded' % (len(frames) * C * C * 4 / 1e6))
json.dump(man, open(f'{OUT}/manifest.json', 'w')); print('manifest:', list(man))
