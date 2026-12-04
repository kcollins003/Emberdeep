import glob, os, shutil, hashlib, json, re
css=open('src/style.css').read()
js='\n'.join(open(f).read() for f in sorted(glob.glob('src/0*.js')))
import base64
art={os.path.basename(f)[:-5]:'data:image/webp;base64,'+base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob('art/out/*.webp'))}
js='const ART_SRC = '+json.dumps(art)+';\n'+js
# animation sheets live in their own files beside the page (anim/), loaded when a floor needs them; only the small manifest is embedded
import shutil as _sh
_man = json.load(open('art/anim/manifest.json')) if os.path.exists('art/anim/manifest.json') else {}
js = 'const ANIM_SRC = ' + json.dumps(_man, separators=(',', ':')) + ';\n' + js
for _o in ['dist/anim', 'web/anim']:
    _sh.rmtree(_o, ignore_errors=True); os.makedirs(_o, exist_ok=True)
    for _k in _man:
        for _f in ('src', 'mask'):
            if _man[_k].get(_f): _sh.copy('art/anim/' + _man[_k][_f].split('/')[-1], _o)
# 3.7: painted scenes (camp, zone cards) are files of their own under scene/, like anim/; only the manifest is embedded
_scn = json.load(open('art/scene/manifest.json')) if os.path.exists('art/scene/manifest.json') else {}
js = 'const SCENE_SRC = ' + json.dumps(_scn, separators=(',', ':')) + ';\n' + js
for _o in ['dist/scene', 'web/scene']:
    _sh.rmtree(_o, ignore_errors=True); os.makedirs(_o, exist_ok=True)
    for _k in _scn: _sh.copy('art/scene/' + _scn[_k]['src'].split('/')[-1], _o)
tpl=open('src/index.tpl.html').read().replace('/*__JS__*/',js)
ver=re.search(r"const VERSION = '([^']+)'", js).group(1)
# 1) Claude artifact: one file, fonts from Google
head_art='''<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Pirata+One&family=PT+Sans:wght@400;700&display=swap" rel="stylesheet">'''
html=tpl.replace('<!--__HEAD__-->',head_art+'\n<link rel="artifact-thumbnail" href="thumb.jpg">').replace('/*__CSS__*/',css)
os.makedirs('dist',exist_ok=True)
open('dist/index.html','w').write(html); open('dist/game.js','w').write(js)
# 2) standalone web app: bundled fonts, manifest, icons, offline
W='web'; os.makedirs(W+'/fonts',exist_ok=True); os.makedirs(W+'/icons',exist_ok=True)
F='/home/claude/fonts/node_modules/@fontsource/'
shutil.copy(F+'pirata-one/files/pirata-one-latin-400-normal.woff2',W+'/fonts/pirata-one.woff2')
for wt in (400,700): shutil.copy(F+'pt-sans/files/pt-sans-latin-%d-normal.woff2'%wt,W+'/fonts/pt-sans-%d.woff2'%wt)
fontcss='''@font-face { font-family: "Pirata One"; src: url("fonts/pirata-one.woff2") format("woff2"); font-display: swap; }
@font-face { font-family: "PT Sans"; font-weight: 400; src: url("fonts/pt-sans-400.woff2") format("woff2"); font-display: swap; }
@font-face { font-family: "PT Sans"; font-weight: 700; src: url("fonts/pt-sans-700.woff2") format("woff2"); font-display: swap; }
'''
head_web='''<meta name="description" content="Emberdeep: an old-school dungeon crawler. Descend, kill, loot, go deeper.">
<meta name="theme-color" content="#0a0706">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<meta name="apple-mobile-web-app-title" content="Emberdeep">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png?v=2">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png?v=2">
<link rel="preload" href="fonts/pirata-one.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="fonts/pt-sans-400.woff2" as="font" type="font/woff2" crossorigin>
<script>window.EMBER_WEB = 1;</script>'''
web=tpl.replace('<!--__HEAD__-->',head_web).replace('/*__CSS__*/',fontcss+css)
open(W+'/index.html','w').write(web)
json.dump({"name":"Emberdeep","short_name":"Emberdeep","description":"An old-school dungeon crawler. Descend, kill, loot, go deeper.","start_url":"./","scope":"./","display":"fullscreen","display_override":["fullscreen","standalone"],"orientation":"any","background_color":"#0a0706","theme_color":"#0a0706","categories":["games"],
  "icons":[{"src":"icons/icon-192.png","sizes":"192x192","type":"image/png"},{"src":"icons/icon-512.png","sizes":"512x512","type":"image/png"},{"src":"icons/icon-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]}, open(W+'/manifest.webmanifest','w'), indent=1)
shell=['./','index.html','manifest.webmanifest']+([_scn['camp']['src']] if 'camp' in _scn else [])+['fonts/pirata-one.woff2','fonts/pt-sans-400.woff2','fonts/pt-sans-700.woff2','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','icons/favicon-32.png']
tag=ver+'-'+hashlib.sha1(web.encode()).hexdigest()[:8]
open(W+'/sw.js','w').write('''// Emberdeep offline support. The page is fetched fresh when online and served from cache when not.
const CACHE = 'emberdeep-%s', SHELL = %s;
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('emberdeep-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') { e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./', cp)); return res; }).catch(() => caches.match('./').then(m => m || caches.match('index.html')))); return; }
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })));
});
''' % (tag, json.dumps(shell)))
open(W+'/.nojekyll','w').write('')
print(len(html),'bytes artifact;',len(web),'bytes web; cache',tag)
