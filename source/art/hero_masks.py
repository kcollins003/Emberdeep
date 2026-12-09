# For each hero class whose three armour tiers are packed (art/anim/hero_<class>{,_l,_h}.*.webp): work out, per frame, which part of the picture is head, chest, arms and legs,
# and where the hands are, by running art/hero_masks.js in a headless browser. Writes art/anim/hero_<class>_m.<hash>.webp (four white pictures stacked: head, chest, arms, legs),
# adds "mask", "hands" and "heads" to that class's entry in art/anim/manifest.json, and saves a picture to check by eye in shots/masks-<class>.png.
# usage: python3 art/hero_masks.py [class ...]      Per-class settings and hand-made corrections live in HERO below.
import json, sys, os, base64, hashlib, io, glob
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
OUT = 'art/anim'
# hair: what the unarmoured painting's hair looks like (the head is found by it). heads: {frame: [x, y]} as fractions of the cell, where the finder gets it wrong.
# single: frames where gear is not mixed (the chest piece decides the whole figure), for poses the finder cannot read.
# grip: {frame: [x, y, angle]} where the weapon hand's fist is (fractions of the cell) and which way the weapon points, in degrees (0 = forward, -90 = straight up, 90 = down);
#       add 'b' as a fourth value to draw the weapon behind the body. 3.16.1: an optional fifth value shortens the weapon along its length (foreshortened, pointing at the viewer). A frame with no grip shows no weapon (the roll's tumble, lying dead).
HERO = {
    'warrior': {'hair': 'dark', 'heads': {}, 'single': [], 'grip': {}},
    'rogue': {'hair': 'dark', 'heads': {}, 'single': [], 'grip': {}},
    'sorcerer': {'hair': 'light', 'heads': {}, 'single': [], 'grip': {}},
    'conjurer': {'hair': 'light', 'heads': {}, 'single': [], 'grip': {}},
}
try: exec(open('art/hero_fix.py').read())     # corrections, kept apart so this file stays readable
except FileNotFoundError: pass
PAGE = '''<canvas id=c></canvas><script>%s
async function run(src, M, O) {
  const load = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = u; }), C = M.cell, cut = im => { const o = []; for (let i = 0; i < M.n; i++) { const c = document.createElement('canvas'); c.width = c.height = C; c.getContext('2d', { willReadFrequently: true }).drawImage(im, (i %% M.cols) * C, Math.floor(i / M.cols) * C, C, C, 0, 0, C, C); o.push(c); } return o; };
  const [a, l, h] = await Promise.all(src.map(load)), std = cut(a), light = cut(l), heavy = cut(h), K = masksPainted(std, light, heavy, O), rows = Math.ceil(M.n / M.cols);
  const A = document.createElement('canvas'); A.width = C * M.cols; A.height = C * rows; const ax = A.getContext('2d'), id = ax.createImageData(A.width, A.height);
  const Z = 4, D = document.createElement('canvas'); D.width = C * M.cols * Z; D.height = C * rows * Z; const dx = D.getContext('2d'); dx.imageSmoothingEnabled = false; dx.fillStyle = '#2a2420'; dx.fillRect(0, 0, D.width, D.height);
  const COL = ['#ff4040', '#40d060', '#4080ff', '#e0c040'], heads = [], hands = [], found = [];
  K.forEach((m, fi) => {
    const ox = (fi %% M.cols) * C, oy = Math.floor(fi / M.cols) * C, d = m.map(c => c.getContext('2d').getImageData(0, 0, C, C).data);
    for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) { const i = (y * C + x) * 4, o = ((oy + y) * A.width + ox + x) * 4; id.data[o] = d[0][i + 3]; id.data[o + 1] = d[1][i + 3]; id.data[o + 2] = d[2][i + 3]; id.data[o + 3] = 255; }
    // the check picture: the unarmoured figure on the left half tone, regions as colour
    dx.globalAlpha = 1; dx.drawImage(light[fi], ox * Z, oy * Z, C * Z, C * Z); dx.globalAlpha = 0.42;
    for (let r = 0; r < 4; r++) { const t = document.createElement('canvas'); t.width = t.height = C; const tx = t.getContext('2d'); tx.fillStyle = COL[r]; tx.fillRect(0, 0, C, C); tx.globalCompositeOperation = 'destination-in'; tx.drawImage(m[r], 0, 0); tx.drawImage(light[fi], 0, 0); dx.drawImage(t, ox * Z, oy * Z, C * Z, C * Z); }
    dx.globalAlpha = 1; dx.strokeStyle = '#fff'; dx.lineWidth = 1.5; dx.beginPath(); dx.arc((ox + m.head[0] * C) * Z, (oy + m.head[1] * C) * Z, m.head[2] * C * Z, 0, 7); dx.stroke();
    const gp = O.grip && O.grip[fi] ? O.grip[fi] : null;
    // tenths of the cell as faint ticks, to read positions off by eye
    dx.fillStyle = 'rgba(255,255,255,0.28)'; for (let q = 1; q < 10; q++) for (let w = 1; w < 10; w++) dx.fillRect((ox + q * C / 10) * Z - (q === 5 || w === 5 ? 1.5 : 0.5), (oy + w * C / 10) * Z - (q === 5 || w === 5 ? 1.5 : 0.5), q === 5 || w === 5 ? 3 : 1, q === 5 || w === 5 ? 3 : 1);
    m.hands.forEach((p, k) => { dx.fillStyle = '#000'; dx.fillRect((ox + p[0] * C) * Z - 6, (oy + p[1] * C) * Z - 7, 12, 14); dx.fillStyle = '#fff'; dx.font = 'bold 12px sans-serif'; dx.fillText(k, (ox + p[0] * C) * Z - 4, (oy + p[1] * C) * Z + 4); });
    if (gp) { const gx = (ox + gp[0] * C) * Z, gy = (oy + gp[1] * C) * Z, an = gp[2] * Math.PI / 180, Lw = C * 0.42 * Z * (gp[4] || 1); dx.strokeStyle = gp[3] ? '#f0f' : '#ff0'; dx.lineWidth = 3; dx.beginPath(); dx.moveTo(gx - Math.cos(an) * Lw * 0.15, gy - Math.sin(an) * Lw * 0.15); dx.lineTo(gx + Math.cos(an) * Lw, gy + Math.sin(an) * Lw); dx.stroke(); dx.fillStyle = '#f00'; dx.beginPath(); dx.arc(gx, gy, 4, 0, 7); dx.fill(); }
    dx.fillStyle = '#fff'; dx.font = '12px sans-serif'; dx.fillText(fi, ox * Z + 4, oy * Z + 14);
    heads.push([+m.head[0].toFixed(3), +m.head[1].toFixed(3)]); found.push(m.hands.map(h => [+h[0].toFixed(3), +h[1].toFixed(3)])); hands.push(gp ? (gp[4] ? [gp[0], gp[1], gp[2], gp[3] ? 1 : 0, gp[4]] : [gp[0], gp[1], gp[2], gp[3] ? 1 : 0]) : null);
  });
  ax.putImageData(id, 0, 0); return { mask: A.toDataURL('image/png'), dbg: D.toDataURL('image/png'), heads, hands, found };
}
</script>'''
def uri(p): return 'data:image/webp;base64,' + base64.b64encode(open(p, 'rb').read()).decode()
def main(classes):
    man = json.load(open(f'{OUT}/manifest.json')); todo = [c for c in classes if all('hero_' + c + s in man for s in ('', '_l', '_h'))]
    for c in classes:
        if c not in todo and 'hero_' + c in man: print('hero', c, ': not all three tiers are packed yet, so it mixes nothing (standard only)')
    if not todo: return
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox']); page = b.new_page(); page.set_content(PAGE % open('art/hero_masks.js').read())
        for c in todo:
            M = man['hero_' + c]; O = dict(HERO[c]); O['heads'] = {str(k): v for k, v in O['heads'].items()}; O['grip'] = {str(k): v for k, v in O.get('grip', {}).items()}
            r = page.evaluate('([s, M, O]) => run(s, M, O)', [[uri(man['hero_' + c + s]['src'].replace('anim/', OUT + '/')) for s in ('', '_l', '_h')], M, O])
            rgb = np.asarray(Image.open(io.BytesIO(base64.b64decode(r['mask'].split(',')[1]))).convert('RGB')).astype(np.int16); hh, ww = rgb.shape[:2]
            # four white pictures stacked top to bottom (head, chest, arms, legs), each solid only where its part is: the game can lay them over a painting without reading pixels
            st = np.zeros((hh * 4, ww, 4), np.uint8); st[..., :3] = 255
            for q in range(4): st[q * hh:(q + 1) * hh, :, 3] = rgb[..., q] if q < 3 else np.clip(255 - rgb.sum(axis=2), 0, 255)
            im = Image.fromarray(st, 'RGBA'); buf = io.BytesIO(); im.save(buf, 'WEBP', lossless=True, exact=True, method=4); h = hashlib.sha1(buf.getvalue()).hexdigest()[:8]
            for f in glob.glob(f'{OUT}/hero_{c}_m.*.webp'): os.remove(f)
            name = f'hero_{c}_m.{h}.webp'; open(f'{OUT}/{name}', 'wb').write(buf.getvalue()); dbg = Image.open(io.BytesIO(base64.b64decode(r['dbg'].split(',')[1]))); dbg.save(f'shots/masks-{c}.png'); Cz = dbg.width // M['cols']; rows = dbg.height // Cz
            for part, (r0, r1) in enumerate(((0, (rows + 1) // 2), ((rows + 1) // 2, rows))): dbg.crop((0, r0 * Cz, dbg.width, r1 * Cz)).save(f'shots/masks-{c}-{part + 1}.png')
            json.dump(r['found'], open(f'art/pilot/hands-{c}.json', 'w'))   # 3.13: the fists the finder saw (numbered on the check picture), for setting grips
            M['mask'] = 'anim/' + name; M['grip'] = r['hands']; M['heads'] = r['heads']; M.pop('hands', None); print('hero', c, 'masks', len(buf.getvalue()), 'bytes; check shots/masks-%s.png' % c)
        b.close()
    json.dump(man, open(f'{OUT}/manifest.json', 'w'))
if __name__ == '__main__': main(sys.argv[1:] or list(HERO))
