# Pack cut animation sheets (art/pilot/*.png from pilot_slice.py) into one atlas per creature for the game, and write the manifest the build embeds.
# usage: python3 art/anim_build.py   -> art/anim/<key>.<hash>.webp + art/anim/manifest.json
# Frame numbers in "acts" index the packed list: sheets are joined in order, keeping only the frames named in "take".
import json, os, hashlib, glob, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
P = 'art/pilot'; OUT = 'art/anim'; os.makedirs(OUT, exist_ok=True)
M16 = lambda **kw: dict({'idle': [[0, 1], 520], 'cast': [[2, 3], 230], 'walk': [[4, 5, 6, 7], 0], 'attack': [[8, 9, 10, 11], 0], 'hit': [[12], 200], 'death': [[12, 13, 14, 15], [110, 150, 190]]}, **kw)
CFG = {
    'goblin': {'sheets': [['goblin_sheet', None]], 'stride': 1.0, 'acts': M16(death=[[12, 13, 14, 15], [110, 150, 190], {'flip': [15]}])},
    'skel': {'sheets': [['skel_a', None]], 'stride': 1.0, 'acts': M16()},
    'zombie': {'sheets': [['zombie_a', None]], 'stride': 0.8, 'acts': M16()},
    'archer': {'sheets': [['archer_a', None]], 'stride': 1.0, 'acts': M16()},
    'rat': {'sheets': [['rat_a', None]], 'stride': 0.7, 'acts': M16(death=[[12, 13, 14, 15], [110, 150, 190], {'flip': [15]}])},
    'spider': {'sheets': [['spider_a', None]], 'stride': 0.8, 'acts': M16()},
    'mage': {'sheets': [['mage_a', None]], 'stride': 1.0, 'acts': M16()},
    'shaman': {'sheets': [['shaman_a', None]], 'stride': 1.0, 'acts': M16()},
    'ogre': {'sheets': [['ogre_a', None]], 'stride': 1.2, 'acts': M16()},
    'yeti': {'sheets': [['yeti_a', None]], 'stride': 1.2, 'acts': M16()},
    'slime': {'sheets': [['slime_a', None]], 'stride': 0.9, 'acts': M16()},
    'ghost': {'sheets': [['ghost_a', None]], 'stride': 1.0, 'acts': M16()},
    'hound': {'sheets': [['hound_a', None]], 'stride': 1.3, 'acts': M16()},
    'imp': {'sheets': [['imp_a', None]], 'stride': 0.9, 'fly': 1, 'acts': M16()},
    'demon': {'sheets': [['demon_a', None]], 'stride': 1.2, 'acts': M16()},
    'horror': {'sheets': [['horror_a', None]], 'stride': 1.2, 'acts': M16()},
    'bloat': {'sheets': [['bloat_a', None]], 'stride': 0.9, 'acts': M16()},
    'golem': {'sheets': [['golem_a', None]], 'stride': 1.3, 'acts': M16()},
    'bat': {'sheets': [['bat_a', None]], 'stride': 0.9, 'fly': 1, 'acts': M16()},
    # bodies of their own for monsters that used to be recolours; "own" is the monster's name in the game, and its four-pose fallback stays the recoloured strip
    'wolf': {'sheets': [['wolf_a', None]], 'own': 'Frost Wolf', 'stride': 1.3, 'acts': M16()},
    'frozen': {'sheets': [['frozen_a', None]], 'own': 'Frozen Dead', 'stride': 0.8, 'acts': M16()},
    'shade': {'sheets': [['shade_a', None]], 'own': 'Shade', 'stride': 1.0, 'acts': M16()},
    'lurker': {'sheets': [['lurker_a', None]], 'own': 'Tunnel Lurker', 'stride': 0.8, 'acts': M16()},
    'sapper': {'sheets': [['sapper_a', None]], 'own': 'Sapper', 'stride': 1.0, 'acts': M16()},
    # bosses painted over three images: sheet A (idle 4, attack 6, cast 6), the walk on its own (8), then hit 2 + death 6. Until the third image exists a boss has no painted death and falls the old way.
    'broodmother': {'sheets': [['broodmother_a', None], ['broodmother_w', None], ['broodmother_d', None]], 'optional': ['broodmother_d'], 'stride': 2.0, 'acts': {'idle': [[0, 1, 2, 3], 300], 'attack': [[4, 5, 6, 7, 8, 9], 0], 'cast': [[10, 11, 12, 13, 14, 15], 150], 'walk': [[16, 17, 18, 19, 20, 21, 22, 23], 0], 'hit': [[24, 25], 160], 'death': [[26, 27, 28, 29, 30, 31], [240, 260, 240, 220, 240]]}},
    'lich': {'sheets': [['lich_a', None], ['lich_w', None], ['lich_d', None]], 'optional': ['lich_d'], 'stride': 1.5, 'acts': {'idle': [[0, 1, 2, 3], 300], 'attack': [[4, 5, 6, 7, 8, 9], 0], 'cast': [[10, 11, 12, 13, 14, 15], 150], 'walk': [[16, 17, 18, 19, 20, 21, 22, 23], 0], 'hit': [[24, 25], 160], 'death': [[26, 27, 28, 29, 30, 31], [260, 280, 240, 220, 260]]}},
    'pitlord': {'sheets': [['pitlord_a', None], ['pitlord_w', None], ['pitlord_d', None]], 'optional': ['pitlord_d'], 'stride': 1.8, 'acts': {'idle': [[0, 1, 2, 3], 300], 'attack': [[4, 5, 6, 7, 8, 9], 0], 'cast': [[10, 11, 12, 13, 14, 15], 150], 'walk': [[16, 17, 18, 19, 20, 21, 22, 23], 0], 'hit': [[24, 25], 160], 'death': [[26, 27, 28, 29, 30, 31], [260, 280, 240, 220, 260]]}},
    'ysolde': {'sheets': [['ysolde_a', None], ['ysolde_w', None], ['ysolde_d', None]], 'optional': ['ysolde_d'], 'stride': 1.5, 'acts': {'idle': [[0, 1, 2, 3], 300], 'attack': [[4, 5, 6, 7, 8, 9], 0], 'cast': [[10, 11, 12, 13, 14, 15], 150], 'walk': [[16, 17, 18, 19, 20, 21, 22, 23], 0], 'hit': [[24, 25], 160], 'death': [[26, 27, 28, 29, 30, 31], [260, 280, 240, 220, 260]]}},
    # the Bone King: idle and the first four attack frames from sheet A, the walk painted on its own, the rest from sheet B
    'boneking': {'sheets': [['boneking_a', [0, 1, 2, 3, 12, 13, 14, 15]], ['boneking_w', None], ['boneking_b', None]], 'stride': 1.5,
                 'acts': {'idle': [[0, 1, 2, 3], 300], 'walk': [[8, 9, 10, 11, 12, 13, 14, 15], 0], 'attack': [[4, 5, 6, 7, 16, 17], 0], 'hit': [[18, 19], 160],
                          'cast': [[20, 21, 22, 23, 24, 25], 150], 'death': [[26, 27, 28, 29, 30, 31], [260, 300, 220, 200, 260]]}},
}
# 3.15: the ten familiar kinds (sheets 159-168), cut by art/fam15.py into art/pilot/fam_<kind>.png (already in their 128 px cells, feet on the line).
# art/fam15.py packs them itself (this script cannot rebuild the heroes here, see below); these entries keep them in a later full rebuild.
for _k, _st in {'hound': 1.1, 'rat': 0.6, 'crow': 0.9, 'toad': 0.7, 'fox': 0.9, 'owl': 1.0, 'wolf': 0.9, 'cat': 0.85, 'beetle': 0.6, 'drake': 0.8}.items():
    CFG['fam_' + _k] = {'sheets': [['fam_' + _k, None]], 'stride': _st, 'fly': 1 if _k in ('crow', 'owl') else 0, 'acts': M16(idle=[[0, 1, 2, 3], 420], cast=None)}
    del CFG['fam_' + _k]['acts']['cast']
# heroes: 42 frames over three sheets, painted three times over in the same poses: standard, unarmoured (_l) and heavy (_h).
#   A: idle 4, run 8 (its 4 punches are no longer used)   B: (2 punches unused) hit 2, cast 6, death 6   C: roll 4, slash 4, chop 4, thrust 4
# The three paintings must share one cell size so they lie exactly over each other; "group" does that. The hero has no weapon in the paint: his right hand is a closed fist and the game
# draws the weapon into it, at the point and angle given per frame in art/hero_fix.py.
HERO_ACTS = {'idle': [[0, 1, 2, 3], 300], 'walk': [[4, 5, 6, 7, 8, 9, 10, 11], 0], 'hit': [[12, 13], 150], 'cast': [[14, 15, 16, 17, 18, 19], 90], 'death': [[20, 21, 22, 23, 24, 25], [200, 220, 200, 180, 260]],
             'roll': [[26, 27, 28, 29], 0], 'slash': [[30, 31, 32, 33], 0], 'chop': [[34, 35, 36, 37], 0], 'thrust': [[38, 39, 40, 41], 0]}
# a class whose sheet C is not painted in all three outfits yet keeps the older 32-frame set (punches for strikes, a spun run frame for the roll)
HERO_OLD = {'idle': [[0, 1, 2, 3], 300], 'walk': [[4, 5, 6, 7, 8, 9, 10, 11], 0], 'attack': [[12, 13, 14, 15, 16, 17], 0], 'hit': [[18, 19], 150], 'cast': [[20, 21, 22, 23, 24, 25], 90], 'death': [[26, 27, 28, 29, 30, 31], [200, 220, 200, 180, 260]]}
# 3.13: sheet D (cut by art/walk13.py, already in the group's cell size): 42-45 walk south, 46-49 north, 50-53 south-east, 54-57 north-east, when all three tiers are cut.
# NOTE: the cut sheets A-C (art/pilot/*.png) are not in this workspace any more, only their .webp copies, so this script cannot rebuild the heroes as it stands;
# art/walk13.py appended sheet D to the packed atlases instead. With the PNGs back, this packs the same 58 frames.
for cls in ('warrior', 'rogue', 'sorcerer', 'conjurer'):
    full = all(os.path.exists(f'{P}/{cls}_{t}_c.json') for t in ('std', 'light', 'heavy'))
    walk8 = full and all(os.path.exists(f'{P}/{cls}_{t}_d.json') for t in ('std', 'light', 'heavy'))
    for suf, t in (('', 'std'), ('_l', 'light'), ('_h', 'heavy')):
        CFG['hero_' + cls + suf] = {'sheets': [[f'{cls}_{t}', list(range(12))], [f'{cls}_{t}_b', list(range(2, 16))], [f'{cls}_{t}_c', None]] if full else [[f'{cls}_{t}', None], [f'{cls}_{t}_b', None]], 'stride': 1.0, 'group': 'hero_' + cls, 'hero': 2 if full else 1, 'acts': dict(HERO_ACTS if full else HERO_OLD)}
        if walk8:
            import walk13; CFG['hero_' + cls + suf]['sheets'].append([f'{cls}_{t}_d', None]); CFG['hero_' + cls + suf]['acts'].update(walk13.ACTS(cls))
# packing is slow, so an atlas is only rebuilt when the cut sheets it is made from have changed
def sig(c): return hashlib.sha1(json.dumps([[n, t, os.path.getmtime(f'{P}/{n}.png'), os.path.getsize(f'{P}/{n}.png')] for n, t in c['sheets']] + [c.get('cellC', 0)]).encode()).hexdigest()
try: OLD = json.load(open(f'{OUT}/cache.json'))
except Exception: OLD = {}
man = {}; NEW = {}; keep = set()
for key, c in CFG.items():
    c['sheets'] = [sh for sh in c['sheets'] if sh[0] not in c.get('optional', []) or os.path.exists(f'{P}/{sh[0]}.json')]
    if not all(os.path.exists(f'{P}/{n}.json') for n, _ in c['sheets']): print('skip', key, '(sheets not cut yet)'); continue
    # a group shares the largest cell any of its members needs
    if c.get('group') and 'cellC' not in c:
        mem = [k2 for k2, c2 in CFG.items() if c2.get('group') == c['group'] and all(os.path.exists(f'{P}/{n}.json') for n, _ in c2['sheets'])]
        gc = max(json.load(open(f'{P}/{n}.json'))['cell'] for k2 in mem for n, _ in CFG[k2]['sheets'])
        for k2 in mem: CFG[k2]['cellC'] = gc
    sg = sig(c)
    if key in OLD and OLD[key]['sig'] == sg and os.path.exists(OLD[key]['man']['src'].replace('anim/', OUT + '/')):
        man[key] = OLD[key]['man']; NEW[key] = OLD[key]; keep.add(os.path.basename(man[key]['src'])); print(key, 'unchanged'); continue
    frames = []; ref = None
    for n, take in c['sheets']:
        m = json.load(open(f'{P}/{n}.json')); im = Image.open(f'{P}/{n}.png'); C = m['cell']; ref = ref or m['refcell']
        for i in (take if take is not None else range(m['rows'] * m['cols'])):
            fr = im.crop(((i % m['cols']) * C, (i // m['cols']) * C, (i % m['cols'] + 1) * C, (i // m['cols'] + 1) * C)); frames.append((fr, m['foot']))
    # one cell size for the creature: widest frame decides; every frame keeps its centre and stands on the same line
    C = c.get('cellC') or max(max(f.width for f, _ in frames), max(f.height for f, _ in frames)); cols = min(8, len(frames)); rows = -(-len(frames) // cols); A = Image.new('RGBA', (C * cols, C * rows), (0, 0, 0, 0))
    for i, (fr, foot) in enumerate(frames): A.alpha_composite(fr, ((i % cols) * C + (C - fr.width) // 2, (i // cols) * C + (C - 6) - foot))
    tmp = f'{OUT}/{key}.webp'; A.save(tmp, 'WEBP', quality=84, method=6); h = hashlib.sha1(open(tmp, 'rb').read()).hexdigest()[:8]; name = f'{key}.{h}.webp'; os.rename(tmp, f'{OUT}/{name}')
    c['acts'] = {k: v for k, v in c['acts'].items() if max(v[0]) < len(frames)}   # acts whose frames are not painted yet are left out
    man[key] = {'src': 'anim/' + name, 'cell': C, 'cols': cols, 'n': len(frames), 'ref': ref, 'stride': c['stride'], 'fly': c.get('fly', 0), 'acts': c['acts']}
    if c.get('own'): man[key]['own'] = c['own']
    if c.get('hero'): man[key]['hero'] = c['hero']
    NEW[key] = {'sig': sg, 'man': man[key]}; keep.add(name)
    print(key, len(frames), 'frames, cell', C, os.path.getsize(f'{OUT}/{name}'), 'bytes', '%.1f MB decoded' % (len(frames) * C * C * 4 / 1e6))
for f in glob.glob(f'{OUT}/*.webp'):
    if os.path.basename(f) not in keep and '_m.' not in f: os.remove(f)
json.dump(NEW, open(f'{OUT}/cache.json', 'w'))
json.dump(man, open(f'{OUT}/manifest.json', 'w')); print('manifest:', list(man))
# heroes: armour regions and hands, read from the paint
import hero_masks; hero_masks.main(list(hero_masks.HERO))
