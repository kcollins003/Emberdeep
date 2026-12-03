# Build the Stage 0 pilot test page: one HTML file that plays the pilot frames at game scale on the Crypt floor.
# usage: python3 art/pilot_page.py   -> art/pilot/pilot.html
import json, base64, os
P = 'art/pilot'; O = 'art/out'
def uri(path): return 'data:image/webp;base64,' + base64.b64encode(open(path, 'rb').read()).decode()
def meta(n):
    m = json.load(open(f'{P}/{n}.json')); return {'img': uri(f'{P}/{n}.webp'), 'cell': m['cell'], 'foot': m['foot'], 'cols': m['cols'], 'rows': m['rows'], 'drift': [[f['h'], f['w'], f['col']] if f else None for f in m['frames']], 'iou': m.get('iou')}
have = lambda n: os.path.exists(f'{P}/{n}.json')
SUB = []
# frame lists are indexes into the sheet, row by row; ms is how long each frame shows
if have('goblin_sheet'): SUB.append({'id': 'goblin_sheet', 'label': 'Goblin · one sheet of 16', 'scale': 1, 'old': uri(f'{O}/goblin.webp'), 'sheet': meta('goblin_sheet'),
    'acts': {'Idle': [[0, 1], 520], 'Walk': [[4, 5, 6, 7], 120], 'Attack': [[8, 9, 10, 11], [150, 70, 120, 170]], 'Shout': [[2, 3], 260], 'Hit': [[12], 260], 'Death': [[12, 13, 14, 15], [110, 150, 190, 1500], {'flip': [15]}]}})
if have('goblin_strip'): SUB.append({'id': 'goblin_strip', 'label': 'Goblin · walk as its own strip of 4', 'scale': 1, 'old': uri(f'{O}/goblin.webp'), 'sheet': meta('goblin_strip'), 'acts': {'Walk': [[0, 1, 2, 3], 120]}})
if have('boneking_a'): SUB.append({'id': 'boneking_a', 'label': 'Bone King · first 16 of 32', 'scale': 2.3, 'old': uri(f'{O}/boneking.webp'), 'sheet': meta('boneking_a'),
    'acts': {'Idle': [[0, 1, 2, 3], 300], 'Walk': [[4, 5, 6, 7, 8, 9, 10, 11], 130], 'Attack': [[12, 13, 14, 15], [200, 170, 80, 320]]}})
if have('warrior_std'):
    w = {'id': 'warrior', 'label': 'Warrior · three armour tiers', 'scale': 1, 'hero': 1, 'old': uri(f'{O}/hero_warrior.webp'), 'sheet': meta('warrior_std'),
        'acts': {'Idle': [[0, 1, 2, 3], 300], 'Run': [[4, 5, 6, 7, 8, 9, 10, 11], 80], 'Strike': [[12, 13, 14, 15], [110, 80, 70, 170]]}}
    if have('warrior_light'): w['light'] = meta('warrior_light')
    if have('warrior_heavy'): w['heavy'] = meta('warrior_heavy')
    SUB.append(w)
TILES = [uri(f'{O}/t0_f{i}.webp') for i in range(4)]
html = open('art/pilot_page.tpl.html').read().replace('/*__DATA__*/', 'const SUB = ' + json.dumps(SUB) + ', TILES = ' + json.dumps(TILES) + ';')
open(f'{P}/pilot.html', 'w').write(html); print('pilot.html', len(html), 'bytes;', [s['id'] for s in SUB])
