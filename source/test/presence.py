# 3.10 "Presence": boss voices and the name reveal, Ysolde ahead, the scene recipes and their traces, provenance; the writer's lines against their limits; old saves.
# usage: python3 test/presence.py   -> shots/presence-*.png ; one line per check ending True/False, then FAILED [...] and ERRORS [...]
import json, os, re, subprocess, traceback, time
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
URL = 'file:///home/claude/game/web/index.html'; errs = []; fails = []; T0 = time.time()
def chk(name, ok, extra=''):
    print(name, str(extra).replace('False', 'no').replace('True', 'yes')[:400], bool(ok))   # yes/no inside the details: the suite's False count is only failed checks
    if not ok: fails.append(name)
ST = r'''
window.__clr = function(){ try{ P.unq=[]; tutHide(); }catch(e){} $('toasts').innerHTML=''; $('banner').classList.remove('show'); };
window.__quiet = function(){ for(const e of G.ens) if(!e.boss) e.dead=true; G.ens=G.ens.filter(e=>!e.dead); };
window.__lastTap = function(){ const a=document.querySelectorAll('#toasts .tap'); return a.length ? a[a.length-1] : null; };
window.__quotes = function(){ return [...document.querySelectorAll('#toasts > *')].map(t=>t.innerText).filter(t=>t.trim().startsWith('"')); };
window.__faces = function(){ return [...document.querySelectorAll('#toasts > *')].filter(t=>t.innerText.trim().startsWith('"') && t.querySelector('.face')).length; };
// the hero beside the boss of this floor, nothing else awake; the entrance starts on the next update
window.__bossAt = function(f){ __quiet(); const b=G.boss; __clr(); for(let i=0;i<40;i++) update(1/30); __clr(); b.aggro=false; b._intro=0; const q=freeSpotNear(b.x, b.y+3.5, 0.3, 2); G.pl.x=q[0]; G.pl.y=q[1]; updateVis(true); b.aggro=true; return b; };
window.__intro = function(){ let n=0; update(1/30); const I=FL.intro, out={on:!!I, line:I&&I.line||'', name:I&&I.name||'', sub:I&&I.sub||''}; while(FL.intro && n<400){ update(1/30); n++; } out.held=(n+1)/30; return out; };
window.__dieTo = function(b){ G.pl.inv=0; hurtPlayer(1e9,'phys',b,{aoe:1}); return G.mode; };
window.__nearStand = function(s){ for(let i=0;i<60;i++){ const q=freeSpotNear(s.x,s.y,3.4,4.2); if(los(q[0],q[1],s.x,s.y)) return q; } return freeSpotNear(s.x,s.y,3.4,4.2); };
window.__tracePt = function(i){ const p=G.map.scene.traces[i]; return p ? [p.x,p.y,p.id] : null; };
window.__lights = function(){ const m=G.map; return Array.from(flairLights(m, (x,y)=>visAt(x,y), (x,y)=>m.seen[Math.floor(y)*m.w+Math.floor(x)])); };
window.__yaLit = function(){ const L=__lights(), Y=G.ya; if(!Y) return false; for(let i=0;i<L.length;i+=5) if(L[i+3]==='#ffd27a' && Math.abs(L[i]-Y.x)<0.01 && Math.abs(L[i+1]-Y.y)<0.01 && L[i+4]>0.01) return true; return false; };
// stand a moment where the scene is in view (for the screenshots)
window.__viewScene = function(){ const sc=G.map.scene, r=sc.room, ys=G.map.dressS.filter(d=>d.scene).map(d=>d.y).concat(G.map.dressG.filter(d=>d.scene).map(d=>d.y)), xs=G.map.dressS.filter(d=>d.scene).map(d=>d.x);
  const cy=(Math.min(...ys)+Math.max(...ys))/2, cx=Math.floor((Math.min(...xs)+Math.max(...xs))/2); let y=Math.floor(Math.min(r.y+r.h-1, cy+2.2))+0.5, x=cx+0.5;
  for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,-1],[2,0],[-2,0],[0,1]]) if(freeAt(x+dx,y+dy,0.3)){ x+=dx; y+=dy; break; }
  __quiet(); G.pl.x=x; G.pl.y=y; updateVis(true); __clr(); for(let i=0;i<36;i++) update(1/30); __clr(); };
0;
'''
def boot(b, w=390, h=844, block=None, init=''):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
    if block: page.route(block, lambda r: r.abort())
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1');localStorage.setItem('emberdeep.read1','1')}catch(e){}" + init)
    page.goto(URL); page.wait_for_timeout(1000); page.evaluate(BOT); page.evaluate(H); page.evaluate(ST)
    return ctx, page
def hero(page, origin='warrior'): page.click('[data-k="%s"]' % origin); page.wait_for_timeout(400)
def section(name, fn):
    t = time.time()
    try: fn()
    except Exception:
        print('Traceback in section', name); traceback.print_exc(); fails.append('section ' + name)
    print('-- section %s %.0f s' % (name, time.time() - t))
VARIANTS = ['coffin.a', 'coffin.b', 'candle.a', 'candle.b', 'camp.a', 'camp.b', 'heap.a', 'heap.b', 'frost.a', 'frost.b', 'extract.a', 'extract.b', 'hatch.a', 'hatch.b', 'still.a', 'still.b']

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio'])

    # ---- 1. the writer's lines: limits and shape
    def s1():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        D = json.loads(ev("""JSON.stringify({ok: typeof BOSS_LINES!=='undefined', bl: typeof BOSS_LINES!=='undefined'?BOSS_LINES:[], sl: typeof SCENE_LINES!=='undefined'?SCENE_LINES:{}, ya: typeof YSOLDE_AHEAD!=='undefined'?YSOLDE_AHEAD:{},
          pv: typeof PROVENANCE!=='undefined'?PROVENANCE:{}, sp: typeof SET_PROVENANCE!=='undefined'?SET_PROVENANCE:{}, legs: LEGENDS.map(L=>[L.power, L.name]), sets: Object.keys(SETS).map(k=>[k, SETS[k].name]),
          recipes: Object.fromEntries(Object.keys(SCENE_RECIPES).map(k=>[k, Object.keys(SCENE_RECIPES[k].v)]))})"""))
        chk('01d-presence.js loaded', D['ok'])
        wc = lambda t: len(str(t).split())
        bl, sl, ya, pv, sp = D['bl'], D['sl'], D['ya'], D['pv'], D['sp']
        over = ['%s %d' % (L.get('id'), wc(L.get('t', ''))) for L in bl if wc(L.get('t', '')) > 8]
        for k, V in sl.items():
            for v, a in V.items():
                for i, t in enumerate(a):
                    if not (8 <= wc(t) <= 15): over.append('%s.%s.%d %d' % (k, v, i + 1, wc(t)))
        for S2 in ya.get('shards', []):
            if wc(S2.get('t', '')) > 50: over.append('%s.t %d' % (S2.get('id'), wc(S2['t'])))
            if wc(S2.get('hook', '')) > 14: over.append('%s.hook %d' % (S2.get('id'), wc(S2['hook'])))
            if wc(S2.get('title', '')) > 8: over.append('%s.title %d' % (S2.get('id'), wc(S2['title'])))
        if wc(ya.get('seen', '')) > 10: over.append('seen %d' % wc(ya['seen']))
        if wc(ya.get('oil', '')) > 6: over.append('oil %d' % wc(ya['oil']))
        for k, t in list(pv.items()) + list(sp.items()):
            if wc(t) > 18: over.append('prov %s %d' % (k, wc(t)))
        chk('word limits: boss 8, trace 8 to 15, shard 50, hook 14, title 8, seen 10, oil 6, provenance 18', not over, over)
        ids = [L.get('id') for L in bl]; dup = sorted(set(i for i in ids if ids.count(i) > 1))
        chk('boss line ids unique and present', not dup and all(ids), dup)
        chk('every b is 5, 15, 20 or 25 (none 10); every at is a known slot; no named lines', all(L.get('b') in (5, 15, 20, 25) for L in bl) and all(L.get('at') in ('intro', 'mid', 'low', 'fall') for L in bl), [L['id'] for L in bl if L.get('b') not in (5, 15, 20, 25) or L.get('at') not in ('intro', 'mid', 'low', 'fall')])
        BK = {'first', 'diedMin', 'diedMax', 'wonMin', 'wonMax', 'stronger', 'known', 'ended', 'cls'}
        badk = [L['id'] + ':' + k for L in bl for k in (L.get('if') or {}) if k not in BK]
        chk('every if key is a known key', not badk, badk)
        kinds = {}
        for f in (5, 15, 20):
            I = [L for L in bl if L['b'] == f and L['at'] == 'intro']; c = lambda pred: any(pred(L.get('if') or {}) for L in I)
            kinds[f] = [c(lambda w: w.get('first') == 1), c(lambda w: w.get('diedMin') == 1 and w.get('diedMax') == 2), c(lambda w: w.get('diedMin') == 3), c(lambda w: w.get('stronger') == 1), c(lambda w: w.get('wonMin') == 1), c(lambda w: w.get('known') == 1), c(lambda w: not w),
                        any(L['b'] == f and L['at'] == s for L in bl for s in ['mid']), any(L['b'] == f and L['at'] == 'low' for L in bl), any(L['b'] == f and L['at'] == 'fall' for L in bl)]
        chk('5, 15 and 20 each have the seven intro kinds, a mid, a low and a fall', all(all(v) for v in kinds.values()), kinds)
        y = [L for L in bl if L['b'] == 25]
        chk('floor 25: 4 or 5 intro lines, none first, none without if, all intro', 4 <= len(y) <= 5 and all(L['at'] == 'intro' and (L.get('if') or {}) and not (L.get('if') or {}).get('first') for L in y), [L['id'] for L in y])
        alltext = [('boss ' + L['id'], L['t']) for L in bl] + [('trace %s.%s.%d' % (k, v, i + 1), t) for k, V in sl.items() for v, a in V.items() for i, t in enumerate(a)] + [('ya ' + k, ya.get(k, '')) for k in ('seen', 'oil')] + [('shard ' + S2.get('id', '?') + '.' + k, S2.get(k, '')) for S2 in ya.get('shards', []) for k in ('t', 'hook', 'title')] + [('prov ' + k, t) for k, t in list(pv.items()) + list(sp.items())]
        bad = [n for n, t in alltext if '!' in t or '%' in t or re.search(r'\d', t) or (re.search(r'\blids?\b', t, re.I) and n != 'trace coffin.b.2') or (re.search(r'\bHollow\b', t) and n != 'prov crown')]
        chk('no line holds "!", "%", a digit, "lid" or "Hollow" (Hollow only under crown; the coffin lid of coffin.b trace 2 is the brief\'s own subject)', not bad, bad)
        bad = [L['id'] for L in bl if not (L.get('if') or {}).get('known') and (re.search(r'Orrin|Archivist|Vaultwright|Smith-King', L['t']) or (L['b'] == 20 and re.search(r'king', L['t'], re.I)))]
        chk('lines without known:1 hold no true name (and no "king" on floor 20)', not bad, bad)
        want = {k: (['n9', 'n6', 'n5', 'n4'] if k == 'camp' else v) for k, v in D['recipes'].items()}
        miss = ['%s.%s.%d' % (k, v, i + 1) for k, vs in want.items() for v in vs for i in range(2) if not (k in sl and v in sl[k] and len(sl[k][v]) > i and str(sl[k][v][i]).strip())]
        chk('SCENE_LINES has all 36', not miss and sum(len(a) for V in sl.values() for a in V.values()) == 36, miss)
        names = re.compile(r'\b(Orrin|Pell|Corwin|Sefa|Brant|Idony|Tam|Wren|Odo)\b')
        chk('no trace line names anyone', not [n for n, t in alltext if n.startswith('trace') and names.search(t)])
        sh = ya.get('shards', [])
        chk('three shards with the right bands', [S2.get('id') for S2 in sh] == ['y1', 'y2', 'y3'] and [S2.get('band') for S2 in sh] == [[16, 18], [19, 21], [23, 24]], [(S2.get('id'), S2.get('band')) for S2 in sh])
        chk('no shard holds Corwin, Sefa, Brant, Idony, lid or Hollow', not [S2['id'] for S2 in sh if re.search(r'Corwin|Sefa|Brant|Idony|\blid\b|Hollow', ' '.join(str(S2.get(k, '')) for k in ('t', 'hook', 'title')))])
        powers = sorted(p_[0] for p_ in D['legs']); setids = sorted(s_[0] for s_ in D['sets'])
        chk('PROVENANCE has exactly the 57 power ids, SET_PROVENANCE the 6 sets', sorted(pv) == powers and len(powers) == 57 and sorted(sp) == setids, [sorted(set(powers) ^ set(pv)), sorted(set(setids) ^ set(sp))])
        never = re.compile(r'\b(Orrin|Pell|Corwin|Sefa|Brant|Idony|Archivist|Vaultwrights?|chained|called home)\b|\blids?\b', re.I)
        badn = [k for k, t in list(pv.items()) + list(sp.items()) if never.search(t)]
        chk('provenance holds none of the never words; Hollow only under crown', not badn and not [k for k, t in pv.items() if 'Hollow' in t and k != 'crown'] and not [k for k, t in sp.items() if 'Hollow' in t], badn)
        cnt = lambda rx: sum(1 for t in list(pv.values()) + list(sp.values()) if re.search(rx, t))
        spare = {'Tam|Wren|Odo': cnt(r'\b(Tam|Wren|Odo)\b'), 'Captain Varn': cnt(r'Captain Varn|\bVarn\b'), 'Dagna': cnt(r'\bDagna\b'), 'Merrow': cnt(r'\bMerrow\b'), 'Lucky': cnt(r'\bLucky\b'), 'Smith-Kings': cnt(r'Smith-King')}
        chk('provenance within the sparingly counts (3, 2, 2, 2, 2, 4)', spare['Tam|Wren|Odo'] <= 3 and spare['Captain Varn'] <= 2 and spare['Dagna'] <= 2 and spare['Merrow'] <= 2 and spare['Lucky'] <= 2 and spare['Smith-Kings'] <= 4, spare)
        own = [k for k, nm in D['legs'] if k in pv and nm.lower() in pv[k].lower()] + [k for k, nm in D['sets'] if k in sp and nm.lower() in sp[k].lower()]
        chk('no provenance line contains its own item\'s name', not own, own)
        print('counts: boss', len(bl), {f: len([L for L in bl if L['b'] == f]) for f in (5, 15, 20, 25)}, 'traces', sum(len(a) for V in sl.values() for a in V.values()), 'prov', len(pv), 'sets', len(sp))
        ctx.close()
    section('1 lines', s1)

    # ---- 2. boss names: the reveal
    def s2():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        def visit(f, read=None, shot=None):
            ev("__hero(%d,'warrior'); __enter(%d); closeModal(); __bossAt(%d)" % (f, f, f))
            if shot:
                ev("update(1/30)"); n = 0
                while ev("FL.intro ? FL.intro.t : 9") < 1.5 and n < 80: ev("update(1/30)"); n += 1
                page.wait_for_timeout(60); page.screenshot(path='shots/presence-%s.png' % shot)
            r = ev("__intro()")
            r['bar'] = ev("bossName(G.boss)"); r['real'] = ev("G.boss.name")
            return r
        r = visit(5)
        chk('floor 5, a fresh hero: the entrance and the bar say The Bone King', r['name'] == 'The Bone King' and r['bar'] == 'The Bone King' and r['sub'] == 'Warden of the Crypt', r)
        ev("killEnemy(G.boss,{}); __wait(3)")
        chk('killed, answer unread', ev("!!P.story.b[5] && !!P.story.ur.b5"))
        ev("enterCamp()")
        r = visit(5)
        chk('the answer unread: still The Bone King on a return', r['name'] == 'The Bone King' and r['bar'] == 'The Bone King', r)
        ev("delete P.story.ur.b5; enterCamp()")
        r = visit(5, shot='orrin-after')
        chk('the answer read: Orrin in the entrance and the bar, his new title', r['name'] == 'Orrin' and r['bar'] == 'Orrin' and r['sub'] == 'First Warden, the Bone King' and r['real'] == 'The Bone King', r)
        ev("$('banner').classList.remove('show'); G.boss.hp=G.boss.maxHp*0.29; __wait(0.1)")
        chk('the enrage banner says Orrin', 'Orrin is enraged' in ev("$('banner').innerText"), ev("$('banner').innerText"))
        ev("__dieTo(G.boss)"); page.wait_for_timeout(300)
        dt = ev("$('deathTxt').textContent")
        chk('the death screen says Orrin, G.boss.name is still The Bone King, camp hears "the bone king"', 'by Orrin' in dt and ev("G.slain") == 'The Bone King' and 'king' in ev("P.story.since.slain||''"), [dt, ev("G.slain"), ev("P.story.since.slain")])
        r = ev("(()=>{ const ctx={died:true, slain:P.story.since.slain, diedF:5, bosses:[], echoes:[]}; return campLines().filter(L=>L.if&&L.if.slain==='king').map(L=>[L.id, campOk(L,ctx)]); })()")
        chk('a death to him still matches a slain:"king" camp line', not r or any(x[1] for x in r), r)
        page.screenshot(path='shots/presence-death-orrin.png')
        ev("enterCamp()"); visit(5); ev("killEnemy(G.boss,{}); __wait(0.2)")
        chk('the falls banner says Orrin', 'Orrin falls' in ev("$('banner').innerText"), ev("$('banner').innerText"))
        # 15 and 20
        for f, old, new, sub in [(15, 'The Frost Lich', 'The Archivist', 'Last of the Vaultwrights'), (20, 'The Pit Lord', 'The Last Smith-King', 'Tyrant of the Hellforge')]:
            ev("enterCamp(); P.story.b[%d]=0; delete P.story.b[%d]; delete P.story.ur.b%d" % (f, f, f))
            r1 = visit(f); ev("killEnemy(G.boss,{}); __wait(3); enterCamp()")
            r2 = visit(f); ev("delete P.story.ur.b%d; enterCamp()" % f)
            r3 = visit(f, shot='%s-after' % ('archivist' if f == 15 else 'smithking'))
            chk('floor %d: %s until the answer is read, then %s' % (f, old, new), r1['name'] == old and r2['name'] == old and r3['name'] == new and r3['bar'] == new and r3['sub'] == sub and r3['real'] == old, [r1['name'], r2['name'], r3])
        ev("enterCamp()"); r = visit(10); ev("killEnemy(G.boss,{}); __wait(3); delete P.story.ur.b10; enterCamp()"); r2 = visit(10)
        chk('floor 10: the Broodmother never changes name', r['name'] == 'Broodmother' and r2['name'] == 'Broodmother' and r2['bar'] == 'Broodmother', [r['name'], r2['name']])
        # a rift guardian and a floor 30 boss
        ev("enterCamp(); __hero(30,'warrior'); P.maxFloor=30; P.story.b={5:1,10:1,15:1,20:1}; P.story.ur={}; __enter(30); closeModal(); __bossAt(30)")
        r = ev("__intro()"); ev("G.boss.hp=G.boss.maxHp*0.5; __wait(0.2); G.boss.hp=G.boss.maxHp*0.2; __wait(0.2)")
        chk('floor 30: the Abyssal boss keeps its name and never speaks', r['name'].startswith('Abyssal') and not r['line'] and not ev("__quotes()").__len__() and ev("bossF(G.boss)") == 0, [r, ev("__quotes()")])
        ev("enterCamp(); P.keys=3; UI.rift=1; ACT.rift({}); closeModal()"); page.wait_for_timeout(100)
        r = ev("(()=>{ const R=G.rift; if(!R) return null; riftProg(R.need+5); __wait(1.0); const g=G.boss; if(!g) return {none:1}; __quiet(); G.pl.x=g.x; G.pl.y=g.y+3; updateVis(true); __clr(); g.aggro=true; const i=__intro(); g.hp=g.maxHp*0.5; __wait(0.2); return {name:g.name, intro:i.name, line:i.line, shown:bossName(g), q:__quotes().length, f:bossF(g)}; })()")
        chk('a rift guardian keeps its name and never speaks', r and not r.get('none') and r['name'] == r['shown'] and not r['line'] and r['q'] == 0 and r['f'] == 0, r)
        ev("enterCamp()")
        r = ev("[readDoc('b5').kick, readDoc('b10').kick, readDoc('b15').kick, readDoc('b20').kick]")
        chk('the answer page kickers', r == ["Chapter I · the Bone King's answer", 'Chapter II · answered', "Chapter III · the Archivist's record", "Chapter IV · the last Smith-King's ledgers"], r)
        ctx.close()
    section('2 names', s2)

    # ---- 3. boss lines
    def s3():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        L = lambda i: ev("(BOSS_LINES.find(L=>L.id===%s)||{}).t||''" % json.dumps(i))
        idOf = lambda t: ev("(BOSS_LINES.find(L=>L.t===%s)||{}).id||''" % json.dumps(t))
        first5 = ev("(BOSS_LINES.find(L=>L.b===5&&L.at==='intro'&&L.if&&L.if.first)||{}).id")
        d12 = ev("(BOSS_LINES.find(L=>L.b===5&&L.at==='intro'&&L.if&&L.if.diedMin===1&&L.if.diedMax===2)||{}).id")
        d3 = ev("(BOSS_LINES.find(L=>L.b===5&&L.at==='intro'&&L.if&&L.if.diedMin===3&&!L.if.diedMax)||{}).id")
        stg = ev("(BOSS_LINES.find(L=>L.b===5&&L.at==='intro'&&L.if&&L.if.stronger)||{}).id")
        won = ev("(BOSS_LINES.find(L=>L.b===5&&L.at==='intro'&&L.if&&L.if.wonMin)||{}).id")
        ev("__hero(5,'warrior'); P.level=14; P.story.b={}; P.story.bv={}; __enter(5); closeModal(); __bossAt(5)")
        ev("update(1/30)"); n = 1
        while ev("FL.intro ? FL.intro.t : 9") < 1.6 and n < 80: ev("update(1/30)"); n += 1
        line = ev("FL.intro && FL.intro.line"); page.wait_for_timeout(60); page.screenshot(path='shots/presence-orrin-first.png')
        ev("__intro()")
        chk('first meeting: the first line under the banner', idOf(line) == first5, line)
        def meet():
            ev("enterCamp(); __enter(5); closeModal(); __bossAt(5)"); return idOf(ev("__intro()")['line'])
        ev("__dieTo(G.boss); enterCamp()")
        got = meet(); chk('died once and back: the died-once line', got == d12, [got, d12])
        ev("__dieTo(G.boss); enterCamp()"); meet(); ev("__dieTo(G.boss); enterCamp()")
        got = meet(); chk('three deaths: the diedMin:3 line', got == d3, [got, ev("JSON.stringify(P.story.bv[5])")])
        ev("P.level+=2; enterCamp()")
        got = meet(); chk('two levels up after a death: the stronger line', got == stg, [got, stg])
        ev("killEnemy(G.boss,{}); __wait(3); enterCamp()")
        got = meet(); chk('after a kill: the wonMin line', got == won, [got, won])
        seq = json.loads(ev("(()=>{ const out=[]; for(let i=0;i<12;i++){ const L=bossMeet(G.boss,{}); out.push(L?L.id:null); } return JSON.stringify(out); })()"))
        chk('12 meetings: a line every time, never the same intro twice running', all(seq) and all(seq[i] != seq[i + 1] for i in range(11)), seq)
        # mid and low, once each, with a face
        r = ev("enterCamp(); __enter(5); closeModal(); __bossAt(5); const r=__intro(); $('toasts').innerHTML=''; r")
        chk('with a line the entrance holds the world 2.9 s, never more than 3.0 s', r['line'] and 2.8 <= r['held'] <= 3.0, r)
        ev("G.boss.hp=G.boss.maxHp*0.55; __wait(0.2)"); q1 = ev("__quotes()"); f1 = ev("__faces()")
        page.screenshot(path='shots/presence-mid-toast.png')
        ev("G.boss.hp=G.boss.maxHp*0.5; __wait(0.2)"); q2 = ev("__quotes()")
        ev("G.boss.hp=G.boss.maxHp*0.25; __wait(0.2)"); q3 = ev("__quotes()")
        ev("G.boss.hp=G.boss.maxHp*0.2; __wait(0.2)"); q4 = ev("__quotes()")
        chk('mid at 60% and low at 30%: one toast each, with his face', len(q1) == 1 and f1 == 1 and len(q2) == 1 and len(q3) == 2 and len(q4) == 2, [q1, f1, q3])
        # fall before the answer hook
        ev("P.story.b={}; P.story.ur={}; $('toasts').innerHTML=''; killEnemy(G.boss,{}); __wait(2.0)")
        a = ev("({q:__quotes(), hook:!!__lastTap()})"); ev("__wait(3)"); b2 = ev("({q:__quotes(), hook:!!__lastTap()})")
        chk('the fall line shows before the answer hook', len(a['q']) == 1 and not a['hook'] and b2['hook'], [a, b2])
        # pixel mode: words, no faces
        ev("enterCamp(); S.pixel=true; artReady(); __enter(5); closeModal(); __bossAt(5); __intro(); $('toasts').innerHTML=''; G.boss.hp=G.boss.maxHp*0.55; __wait(0.2)")
        chk('Classic pixel sprites: the mid toast with no face', len(ev("__quotes()")) == 1 and ev("__faces()") == 0, ev("__quotes()"))
        ev("enterCamp(); S.pixel=false; artReady()")
        # juice off: the intro line is a toast
        ev("S.juice=false; __enter(5); closeModal(); __bossAt(5); update(1/30)")
        a = ev("!!FL.intro"); ev("__wait(1)"); q = ev("__quotes()")
        chk('with juice off: no entrance, the line comes as a toast', not a and len(q) == 1, [a, q])
        ev("S.juice=true; enterCamp()")
        # the Broodmother
        ev("__hero(10,'warrior'); __enter(10); closeModal(); __bossAt(10)"); r = ev("__intro()")
        ev("G.boss.hp=G.boss.maxHp*0.5; __wait(0.2); G.boss.hp=G.boss.maxHp*0.2; __wait(0.2); killEnemy(G.boss,{}); __wait(3)")
        chk('the Broodmother: no line, no quoted toast', not r['line'] and not ev("__quotes()") and not ev("P.story.bv[10] && Object.keys(P.story.bv[10].said||{}).length"), [r, ev("__quotes()")])
        # Ysolde
        ev("enterCamp(); __hero(25,'warrior'); P.story.fin=0; P.story.end=null; P.story.bv={}; __enter(25); closeModal(); __bossAt(25)")
        r = ev("__intro()"); ev("__wait(0.3)"); q = ev("__quotes()"); canon = ev("FINALE.lines")
        chk('Ysolde, first meeting: no new line, her canon first line as a toast', not r['line'] and q and q[-1].strip() == '"' + canon[0] + '"', [r['line'], q])
        ev("G.boss.hp=G.boss.maxHp*0.6; __wait(0.2); G.boss.hp=G.boss.maxHp*0.3; __wait(0.2)"); q = ev("__quotes()")
        chk('her three canon lines unchanged, word for word', [x.strip() for x in q] == ['"' + c + '"' for c in canon], q)
        ev("__dieTo(G.boss); enterCamp(); __enter(25); closeModal(); __bossAt(25)")
        ev("update(1/30)"); n = 0
        while ev("FL.intro ? FL.intro.t : 9") < 1.6 and n < 80: ev("update(1/30)"); n += 1
        line = ev("FL.intro && FL.intro.line"); page.wait_for_timeout(60); page.screenshot(path='shots/presence-ysolde-back.png')
        chk('Ysolde after a death to her: one new line under the banner', line and idOf(line) == ev("(BOSS_LINES.find(L=>L.b===25&&L.if&&L.if.diedMin===1)||{}).id"), line)
        ctx.close()
    section('3 lines', s3)

    # ---- 4. Ysolde ahead
    def s4():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        r = json.loads(ev("""(()=>{ const out={n:0, have:0, bad:[]}; __hero(16,'warrior'); P.story.fin=0;
          for(const f of [16,18,21,23]) for(let i=0;i<40;i++){ P.story.ya={n:0,last:0}; startFloor(f); out.n++; const Y=G.ya, m=G.map; if(!Y){ const pth=tilePath(m,m.start.cx,m.start.cy,m.end.cx,m.end.cy); if(!pth||pth.length>=30) out.bad.push(f+':none'); continue; } out.have++;
            for(const q of Y.st){ const r=roomAt(m,q.tx,q.ty); if(!m.t[q.ty*m.w+q.tx]) out.bad.push(f+':wall'); if(!r||r===m.start||r.boss) out.bad.push(f+':room'); if(!tilePath(m,m.start.cx,m.start.cy,q.tx,q.ty)) out.bad.push(f+':reach'); }
            if(Y.st.length>1 && roomAt(m,Y.st[0].tx,Y.st[0].ty)===roomAt(m,Y.st[1].tx,Y.st[1].ty)) out.bad.push(f+':same room');
            if(Y.st.length>1 && dist(Y.st[1].x,Y.st[1].y,m.stairs.x,m.stairs.y)<2) out.bad.push(f+':stairs'); }
          return JSON.stringify(out); })()"""))
        chk('160 floors (16, 18, 21, 23): the first-ever floor always has her; stands on floor tiles, in the right rooms, reachable', r['have'] == r['n'] - len([x for x in r['bad'] if x.endswith('none')]) and not r['bad'] and r['have'] >= r['n'] * 0.9, r)
        r = ev("""(()=>{ const out=[]; P.story.ya={n:3,last:0};
          for(const f of [20,22,25]){ startFloor(f); out.push(f+':'+!!G.ya); }
          P.story.ya={n:0,last:0}; P.story.fin=1; startFloor(16); out.push('fin:'+!!G.ya); P.story.fin=0;
          P.story.ya={n:0,last:0}; startFloor(32,{L:1,t:240,prog:0,need:10,guard:false,done:false}); out.push('rift:'+!!G.ya);
          let run=0; for(let i=0;i<40;i++){ P.story.ya={n:2,last:17}; startFloor(18); if(G.ya) run++; } out.push('after17:'+run);
          return out; })()""")
        chk('never on 20, 22, 25, after the Flame is answered, in a rift; never two floors running', all(x.endswith('false') for x in r[:5]) and r[5] == 'after17:0', r)
        # walking up to her
        ev("""(()=>{ __hero(16,'warrior'); P.story.ys={}; for(let i=0;i<40;i++){ P.story.ya={n:0,last:0}; enterCamp(); __enter(16); closeModal(); const Y=G.ya; if(!Y || Y.st.length!==2) continue; const m=G.map, s=Y.st[0], p=tilePath(m,m.start.cx,m.start.cy,s.tx,s.ty);
          if(p.some(q=>{ const d=dist(q[0]+0.5,q[1]+0.5,s.x,s.y); return d>=6 && d<9 && los(q[0]+0.5,q[1]+0.5,s.x,s.y); }) && p.some(q=>dist(q[0]+0.5,q[1]+0.5,s.x,s.y)>=11)) break; } __quiet(); __clr(); })()""")
        r = ev("""(()=>{ const Y=G.ya, m=G.map, s=Y.st[0]; const p=tilePath(m,m.start.cx,m.start.cy,s.tx,s.ty); let far=null, mid=null;
          for(let i=p.length-1;i>=0;i--){ const d=dist(p[i][0]+0.5,p[i][1]+0.5,s.x,s.y), see=los(p[i][0]+0.5,p[i][1]+0.5,s.x,s.y); if(!mid && d>=6 && d<9 && see) mid=p[i]; if(!far && (d>=11 || (!see && d>=6))) far=p[i]; }
          window.__ws={far, mid, p}; return {two:Y.st.length, far:!!far, mid:!!mid}; })()""")
        far = ev("(()=>{ const q=__ws.far; G.pl.x=q[0]+0.5; G.pl.y=q[1]+0.5; updateVis(true); __wait(1); return {lit:__yaLit(), vis:G.ya.vis, a:G.ya.a}; })()")
        near = ev("(()=>{ const q=__ws.mid; G.pl.x=q[0]+0.5; G.pl.y=q[1]+0.5; updateVis(true); __wait(1); return {lit:__yaLit(), vis:G.ya.vis, a:+G.ya.a.toFixed(2), n:P.story.ya.n, toasts:$('toasts').innerText}; })()")
        chk('her light is in the light pass only within 10 tiles with line of sight', not far['lit'] and near['lit'] and near['vis'], [far, near])
        seen = ev("typeof YSOLDE_AHEAD!=='undefined' && YSOLDE_AHEAD.seen")
        chk('the first time ever: one toast, the light counted', seen and seen in near['toasts'] and near['n'] == 1, near)
        page.wait_for_timeout(100); page.screenshot(path='shots/presence-light-ahead.png')
        ev("G.pl.flask=flaskMax()-1; hudDirty(); $('toasts').innerHTML=''")
        r = ev("""(()=>{ const Y=G.ya, s=Y.st[0]; const q=__nearStand(s); G.pl.x=q[0]; G.pl.y=q[1]; updateVis(true); __wait(0.15); const oil=G.items.find(g=>g.k==='oil'); return {phase:Y.phase, oil:oil?[oil.x,oil.y]:null, at:[s.x,s.y], paused:G.paused, modal:!!UI.modal}; })()""")
        chk('at 4.5 tiles she leaves, and oil lies where she stood; no card, no pause', r['phase'] == 'go' and r['oil'] and abs(r['oil'][0] - r['at'][0]) < 0.01 and abs(r['oil'][1] - r['at'][1]) < 0.01 and not r['paused'] and not r['modal'], r)
        ev("__wait(0.6)"); page.screenshot(path='shots/presence-oil.png')
        r = ev("(()=>{ const f0=G.pl.flask, o=G.items.find(g=>g.k==='oil'); G.pl.x=o.x; G.pl.y=o.y; __wait(0.3); return {f0, f1:G.pl.flask, left:G.items.some(g=>g.k==='oil'), log:logS?logS.oil:null}; })()")
        chk('oil gives one flask charge', r['f1'] == r['f0'] + 1 and not r['left'], r)
        r = ev("(()=>{ const Y=G.ya, s=Y.st[1]; for(let i=0;i<120 && Y.phase==='go';i++) update(1/30); const q=__nearStand(s); G.pl.x=q[0]; G.pl.y=q[1]; updateVis(true); __wait(1.2); const sh=G.props.find(p=>p.k==='shard'); return {phase:Y.phase, shard:sh?[sh.x,sh.y,sh.id]:null, at:[s.x,s.y], oil:G.items.filter(g=>g.k==='oil').length}; })()")
        chk('at the second stand she goes out and the band\'s note lies there', r['phase'] == 'gone' and r['shard'] and r['shard'][2] == 'y1' and abs(r['shard'][0] - r['at'][0]) < 0.01, r)
        ev("$('toasts').innerHTML=''; const sh=G.props.find(p=>p.k==='shard'); G.pl.x=sh.x-1.2; G.pl.y=sh.y; updateVis(true); __wait(0.3)")
        page.screenshot(path='shots/presence-shard.png')
        ev("const sh=G.props.find(p=>p.k==='shard'); const e=spawnEnemy('imp',G.pl.x+3,G.pl.y,16,0); e.aggro=true; e.hp=e.maxHp=1e12; G.pl.x=sh.x; G.pl.y=sh.y; __wait(0.2)")
        r = ev("({hook:(__lastTap()||{}).textContent||'', want:YSOLDE_AHEAD.shards[0].hook, modal:!!UI.modal, paused:G.paused, ys:P.story.ys, ur:!!P.story.ur.y1, log:logS?logS.shardFound:null})")
        chk('walking onto the note in a fight: its hook, no card, no pause, saved', r['want'] in r['hook'] and not r['modal'] and not r['paused'] and r['ys'].get('y1') == 16 and r['ur'], r)
        page.tap('#toasts .tap'); page.wait_for_timeout(300)
        r = ev("({kind:UI.modal&&UI.modal.kind, txt:$('mcard').innerText, want:YSOLDE_AHEAD.shards[0].t, title:YSOLDE_AHEAD.shards[0].title})")
        chk('the reader shows the writer\'s note', r['kind'] == 'read' and r['want'] in r['txt'] and r['title'] in r['txt'] and 'floor 16' in r['txt'].lower(), r['txt'][:160])
        page.screenshot(path='shots/presence-shard-read.png'); ev("closeModal()")
        chk('reading it is logged; the Chronicle keeps it', ev("logS.shardRead>=1") and ev("(()=>{ UI.chOpen=3; return chronHTML().includes('Ysolde Varn, lately'); })()"))
        # a second visit to the band: oil and no note
        r = ev("""(()=>{ __quiet(); let Y=null; for(let i=0;i<30;i++){ P.story.ya={n:0,last:0}; enterCamp(); __enter(17); closeModal(); if(G.ya && G.ya.st.length===2){ Y=G.ya; break; } } if(!Y) return null; __quiet();
          for(const k of [0,1]){ const s=Y.st[k]; for(let i=0;i<120 && Y.phase==='go';i++) update(1/30); const q=__nearStand(s); G.pl.x=q[0]; G.pl.y=q[1]; updateVis(true); __wait(1.2); }
          return {shard:Y.shard, props:G.props.filter(p=>p.k==='shard').length, oil:G.items.filter(g=>g.k==='oil').length, phase:Y.phase}; })()""")
        chk('a second floor of the band: oil, and no note', r and r['shard'] is None and r['props'] == 0 and r['oil'] == 1 and r['phase'] == 'gone', r)
        # full flask: oil heals
        r = ev("(()=>{ G.pl.flask=flaskMax(); G.pl.hp=G.st.maxHp*0.5; const h0=G.pl.hp, o=G.items.find(g=>g.k==='oil'); if(!o) return null; G.pl.x=o.x; G.pl.y=o.y; __wait(0.3); return [h0, G.pl.hp, G.st.maxHp]; })()")
        chk('with the flask full, oil heals instead', r and r[1] - r[0] >= r[2] * 0.14, r)
        # the seen toast waits out a fight
        # the floor is drawn again until it has a place 6 to 9 tiles from her first stand that sees her (on some layouts the way in turns a corner, so
        # no tile of the path from the start does; that was a {nomid} now and then): on the path from the start if it can, else any floor tile
        r = ev("""(()=>{ let Y=null, mid=null; const at=(s,m,x,y)=>{ const d=dist(x+0.5,y+0.5,s.x,s.y); return m.t[y*m.w+x] && d>=6 && d<9 && los(x+0.5,y+0.5,s.x,s.y); };
          for(let i=0;i<30 && !mid;i++){ P.story.ya={n:0,last:0}; enterCamp(); __enter(19); closeModal(); Y=G.ya; if(!Y) continue;
            const s=Y.st[0], m=G.map, p=tilePath(m,m.start.cx,m.start.cy,s.tx,s.ty)||[]; for(let j=p.length-1;j>=0 && !mid;j--) if(at(s,m,p[j][0],p[j][1])) mid=p[j];
            for(let y=0;y<m.h && !mid;y++) for(let x=0;x<m.w && !mid;x++) if(at(s,m,x,y)) mid=[x,y]; }
          if(!Y) return null; if(!mid) return {nomid:1}; __quiet(); $('toasts').innerHTML='';
          G.pl.x=mid[0]+0.5; G.pl.y=mid[1]+0.5; updateVis(true); const q=freeSpotNear(G.pl.x,G.pl.y,2,3); const e=spawnEnemy('imp',q[0],q[1],19,0); e.aggro=true; e.hp=e.maxHp=1e12; e.dmg=0;
          __wait(0.8); const a=$('toasts').innerText.includes(YSOLDE_AHEAD.seen); e.dead=true; __wait(0.5); const c=$('toasts').innerText.includes(YSOLDE_AHEAD.seen); return {seen:Y.seen, during:a, after:c}; })()""")
        chk('the first-seen toast waits while an enemy is awake within 9 tiles', r and r.get('seen') and not r['during'] and r['after'], r)
        ctx.close()
    section('4 ahead', s4)

    # ---- 5. scenes
    def s5():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        found = {}
        for rv in VARIANTS:
            rid, v = rv.split('.')
            r = json.loads(ev("""(()=>{ window.__scene=%s; const R=SCENE_RECIPES[%s]; let fl=R.floors; if(%s==='camp') fl=%s==='a'?[6,8,10]:[11,13]; __hero(Math.max(...fl),'warrior');
              for(let i=0;i<30;i++){ const f=fl[i%%fl.length]; P.story.sc.last=''; startFloor(f); const S2=G.map.scene; if(!S2 || S2.id+'.'+S2.v!==%s) continue;
                const m=G.map, r=S2.room, W=m.w, t=m.t, bad=[];
                const door=(x,y)=>(x===r.x&&t[y*W+x-1])||(x===r.x+r.w-1&&t[y*W+x+1])||(y===r.y&&t[(y-1)*W+x])||(y===r.y+r.h-1&&t[(y+1)*W+x]);
                const pts=m.dressS.filter(d=>d.scene).map(d=>[d.x,d.y,'S']).concat(m.dressG.filter(d=>d.scene).map(d=>[d.x,d.y,'G'])).concat(S2.traces.map(p=>[p.x,p.y,'T']));
                for(const [x,y,k] of pts){ const tx=Math.floor(x), ty=Math.floor(y); if(tx<r.x||tx>=r.x+r.w||ty<r.y||ty>=r.y+r.h) bad.push(k+' outside'); if(door(tx,ty)) bad.push(k+' on a door'); if(!t[ty*W+tx]) bad.push(k+' on a wall'); }
                for(const p of G.props) if(p.k!=='trace' && pts.some(q=>Math.floor(q[0])===Math.floor(p.x)&&Math.floor(q[1])===Math.floor(p.y))) bad.push('prop '+p.k);
                for(const h of G.haz) if(pts.some(q=>Math.floor(q[0])===Math.floor(h.x)&&Math.floor(q[1])===Math.floor(h.y))) bad.push('hazard');
                if(r===m.start||r===m.end||r.boss) bad.push('room');
                const walk=pts.every(([x,y])=>freeAt(Math.floor(x)+0.5,Math.floor(y)+0.5,0.3));
                return JSON.stringify({f, tries:i+1, bad, traces:S2.traces.length, n:m.dressS.filter(d=>d.scene).length, walk, ids:S2.traces.map(p=>p.id)}); }
              return JSON.stringify({none:1}); })()""" % (json.dumps(rv), json.dumps(rid), json.dumps(rid), json.dumps(v), json.dumps(rv))))
            found[rv] = r
        ev("window.__scene=null")
        chk('every variant finds a fitting room within 30 floors', all(not r.get('none') for r in found.values()), {k: r.get('tries', 'none') for k, r in found.items()})
        chk('every piece and mark inside its room, off doorways, clear of props and hazards; never the start, end or boss room', all(not r.get('bad') for r in found.values() if not r.get('none')), {k: r.get('bad') for k, r in found.items() if r.get('bad')})
        chk('at most two marks; the hero can walk on every tile of the scene', all(r.get('traces', 0) <= 2 and r.get('walk') for r in found.values() if not r.get('none')), {k: [r.get('traces'), r.get('walk')] for k, r in found.items()})
        r = ev("""(()=>{ const out=[]; __hero(26,'warrior'); P.maxFloor=26; for(const f of [2,7,9,12,14,17,22,25,26]) for(const rv of [null,'coffin.a.any','still.a.any','camp.a.any']){ window.__scene=rv; P.story.tr={}; startFloor(f); closeModal(); if(G.map.scene || G.props.some(p=>p.k==='trace')) out.push(f+':'+rv); }
          window.__scene='hatch.a'; P.story.tr={}; P.keys=3; startFloor(32,{L:1,t:240,prog:0,need:10,guard:false,done:false}); if(G.map.scene) out.push('rift'); window.__scene=null; return out; })()""")
        chk('never on 2, 7, 9, 12, 14, 17, 22, 25, 26, or in a rift', not r, r)
        r = json.loads(ev("""(()=>{ const out={n:0, twice:[], perFloor:0}; P.story.sc={last:'',n:0}; P.story.tr={}; let last=null; const fl=[1,3,4,5,6,8,10,11,13,15,16,18,19,20,21,23,24];
          for(let i=0;i<60;i++){ const f=fl[i%%fl.length]; startFloor(f); const S2=G.map.scene; if(S2){ out.n++; if(S2.id===last) out.twice.push(i+':'+S2.id); last=S2.id; if(G.props.filter(p=>p.k==='trace').length>2) out.perFloor++; } }
          return JSON.stringify(out); })()""".replace('%%', '%')))
        chk('60 floors: never the same recipe on two scenes running, never more than two marks', not r['twice'] and not r['perFloor'] and r['n'] > 20, r)
        r = ev("""(()=>{ const out={}; window.__scene='camp'; __hero(13,'warrior');
          for(const f of [6,8,10,11,13]) for(let i=0;i<30;i++){ P.story.sc.last=''; startFloor(f); const S2=G.map.scene; if(!S2) continue; const d=G.map.dressS.filter(d=>d.scene&&(d.k==='q_bedroll'||d.k==='q_bedroll_b')).length+G.map.dressG.filter(d=>d.scene&&d.k==='g_straw').length; out[f]=[d, S2.state, S2.traces.map(p=>p.id.split('.')[1]).join()]; break; }
          window.__scene=null; return out; })()""")
        want = {'6': 9, '8': 9, '10': 6, '11': 5, '13': 4}; st = {'6': 'n9', '8': 'n9', '10': 'n6', '11': 'n5', '13': 'n4'}
        chk('the camp: 9, 9, 6, 5, 4 slept-in places on floors 6, 8, 10, 11, 13, with the matching line state', all(r.get(k, [0])[0] == n and r[k][1] == st[k] for k, n in want.items()), r)
        # standing on a mark
        r = ev("""(()=>{ window.__scene='frost.a'; __hero(11,'warrior'); for(let i=0;i<30;i++){ P.story.sc.last=''; enterCamp(); __enter(11); closeModal(); if(G.map.scene && G.map.scene.traces.length===2) break; } window.__scene=null; __quiet(); G.lurk=[]; __clr();
          const t=G.map.scene.traces[0]; const q=freeSpotNear(t.x,t.y,4,4.5); const e=spawnEnemy('skel',q[0],q[1],11,0); e.aggro=true; e.hp=e.maxHp=1e12; e.dmg=0; e.spd=0; G.pl.x=t.x; G.pl.y=t.y; updateVis(true); __wait(1.0);
          const a={tr:Object.keys(P.story.tr).length, toast:$('toasts').innerText}; e.dead=true; __quiet(); G.lurk=[]; G.pl.x=t.x+2.5; __wait(0.2); G.pl.x=t.x; __wait(0.25); const mid=!!P.story.tr[t.id]; __wait(0.4);
          return {blocked:a, mid, tr:P.story.tr[t.id]||0, toast:$('toasts').innerText, want:sceneLine(t.id), modal:!!UI.modal, paused:G.paused, log:logS?logS.traceSeen:null}; })()""")
        chk('an awake enemy 4 tiles away: the mark does not answer', r['blocked']['tr'] == 0 and r['want'] not in r['blocked']['toast'], r['blocked'])
        chk('standing on a mark half a second: its exact line, saved, nothing opened, nothing paused', not r['mid'] and r['tr'] == 1 and r['want'] and r['want'] in r['toast'] and not r['modal'] and not r['paused'] and r['log'] >= 1, r)
        page.wait_for_timeout(700); page.screenshot(path='shots/presence-trace-toast.png')
        r = ev("(()=>{ const t=G.map.scene.traces[0]; __wait(0.5); const a=P.story.tr[t.id]; G.pl.x=t.x+2.5; __wait(0.3); G.pl.x=t.x; __wait(0.8); return [a, P.story.tr[t.id], logS.traceSeen]; })()")
        chk('a mark is read again after stepping away (counted, logged once)', r[0] == 1 and r[1] == 2 and r[2] == 1, r)
        # the same floor with nothing of 3.10 placed: the floor's own random stream untouched
        r = json.loads(ev("""(()=>{ const out=[]; __hero(24,'warrior');
          const run=(f,seed,off)=>{ window.__noPresence=off; P.story.ya={n:0,last:0}; P.story.tr={}; P.story.sc={last:'',n:0}; const mr=Math.random; Math.random=mulberry32(seed); let res;
            try{ startFloor(f); res=JSON.stringify([G.ens.map(e=>e.key+':'+e.x.toFixed(3)+','+e.y.toFixed(3)), G.props.filter(p=>p.k!=='trace'&&p.k!=='shard').map(p=>p.k+':'+p.x.toFixed(2)+','+p.y.toFixed(2)), [0,1,2,3,4,5,6,7,8,9].map(()=>Math.random().toFixed(6))]); } finally { Math.random=mr; window.__noPresence=0; }
            return {res, scene:!!G.map.scene, ya:!!G.ya}; };
          for(const [f,seed] of [[1,11],[4,12],[8,13],[13,14],[16,15],[18,16],[21,17],[23,18]]){ const a=run(f,seed,0), b2=run(f,seed,1); out.push({f, same:a.res===b2.res, scene:a.scene, ya:a.ya, off:b2.scene||b2.ya}); }
          return JSON.stringify(out); })()"""))
        chk('a fixed seed gives the same monsters, props and loot rolls with and without scenes and her light', all(x['same'] and not x['off'] for x in r) and any(x['scene'] for x in r) and any(x['ya'] for x in r), r)
        # without sheet 128 every recipe still places with its alt pieces (q_ art removed from the page)
        r = json.loads(ev("""(()=>{ const kept={}; for(const k in ART) if(k.slice(0,2)==='q_'){ kept[k]=ART[k]; delete ART[k]; } const out={};
          for(const rv of %s){ const [id,v]=rv.split('.'); window.__scene=rv; let fl=SCENE_RECIPES[id].floors; if(id==='camp') fl=v==='a'?[6,8,10]:[11,13]; __hero(Math.max(...fl),'warrior'); let ok=0;
            for(let i=0;i<30 && !ok;i++){ P.story.sc.last=''; startFloor(fl[i%%fl.length]); const S2=G.map.scene; if(S2 && S2.id+'.'+S2.v===rv) ok=G.map.dressS.filter(d=>d.scene).every(d=>d.k.slice(0,2)!=='q_') && G.map.dressG.filter(d=>d.scene).every(d=>d.k.slice(0,2)!=='q_') ? 1 : -1; }
            out[rv]=ok; }
          window.__scene=null; Object.assign(ART, kept); return JSON.stringify(out); })()""" % json.dumps(VARIANTS)))
        chk('with every q_ picture missing, each recipe places with its alt pieces', all(v == 1 for v in r.values()), r)
        # pixel mode
        r = ev("(()=>{ S.pixel=true; window.__scene='coffin.a'; __hero(4,'warrior'); let n=0; for(let i=0;i<10;i++){ startFloor([1,3,4][i%3]); if(G.map.scene||G.props.some(p=>p.k==='trace')) n++; } window.__scene=null; S.pixel=false; return n; })()")
        chk('Classic pixel sprites: no scene and no mark is placed', r == 0, r)
        r = ev("""(()=>{ window.__scene='candle.a'; for(let i=0;i<30;i++){ P.story.sc.last=''; startFloor(3); if(G.map.scene&&G.map.scene.traces.length) break; } window.__scene=null; __quiet(); const t=G.map.scene.traces[0]; S.pixel=true; P.story.tr={}; G.pl.x=t.x; G.pl.y=t.y; __wait(1); const a=Object.keys(P.story.tr).length; S.pixel=false; return a; })()""")
        chk('pixel mode switched on mid-floor: the marks go quiet', r == 0, r)
        ctx.close()
    section('5 scenes', s5)

    # ---- screenshots: every variant at phone size, painted where the sheet is in, and four with the sheet blocked
    def shots():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        have = ev("Object.keys(ART).some(k=>k.slice(0,2)==='q_')")
        for rv in VARIANTS:
            rid, v = rv.split('.')
            ok = ev("""(()=>{ window.__scene=%s; let fl=SCENE_RECIPES[%s].floors; if(%s==='camp') fl=%s==='a'?[6,8,10]:[11,13]; __hero(Math.max(...fl),'warrior');
              for(let i=0;i<30;i++){ P.story.sc.last=''; enterCamp(); __enter(fl[i%%fl.length]); closeModal(); const S2=G.map.scene; if(S2 && S2.id+'.'+S2.v===%s){ window.__scene=null; __viewScene(); return true; } } window.__scene=null; return false; })()""" % (json.dumps(rv), json.dumps(rid), json.dumps(rid), json.dumps(v), json.dumps(rv)))
            if ok: page.wait_for_timeout(250); page.screenshot(path='shots/presence-scene-%s.png' % rv.replace('.', '-'))
        if have:
            ev("window.__keptQ={}; for(const k in ART) if(k.slice(0,2)==='q_'){ __keptQ[k]=ART[k]; delete ART[k]; }")
            for rv in ['coffin.a', 'candle.b', 'camp.a', 'extract.a']:
                rid, v = rv.split('.')
                ok = ev("""(()=>{ window.__scene=%s; let fl=SCENE_RECIPES[%s].floors; if(%s==='camp') fl=[6,8,10]; __hero(Math.max(...fl),'warrior');
                  for(let i=0;i<30;i++){ P.story.sc.last=''; enterCamp(); __enter(fl[i%%fl.length]); closeModal(); const S2=G.map.scene; if(S2 && S2.id+'.'+S2.v===%s){ window.__scene=null; __viewScene(); return true; } } window.__scene=null; return false; })()""" % (json.dumps(rv), json.dumps(rid), json.dumps(rid), json.dumps(rv)))
                if ok: page.wait_for_timeout(250); page.screenshot(path='shots/presence-alt-%s.png' % rv.replace('.', '-'))
            ev("Object.assign(ART, __keptQ)")
        ctx.close()
    section('shots', shots)

    # ---- 6. provenance
    def s6():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        ev("__hero(24,'warrior'); const L=makeItem(24,{rar:3,base:'sword'}); P.inv.unshift(L); window.__L=L; const ks=[]; for(const s in SETS) for(const bk in SETS[s].pieces) if(BASES[bk].slot!=='offhand') ks.push(bk); const T=makeItem(24,{rar:4,base:ks[ks.length-1]}); P.inv.unshift(T); window.__T=T; const M=makeItem(24,{rar:2,base:'sword'}); P.inv.unshift(M); window.__M=M; enterCamp(); openPanel('bag'); openSheet(__L.id)"); page.wait_for_timeout(300)
        r = ev("(()=>{ const c=$('card'), pw=c.querySelector('.pow'), pv=c.querySelector('.prov'); return {prov:pv?pv.textContent:'', want:provText(__L.power), after:!!(pw&&pv&&pw.nextElementSibling===pv), btns:[...c.querySelectorAll('.btn')].map(x=>{ const r=x.getBoundingClientRect(); return [Math.round(r.top),Math.round(r.bottom)]; }), vh:innerHeight}; })()")
        chk('a legendary card: its line right under the power line', r['want'] and r['prov'] == r['want'] and r['after'], r)
        chk('its buttons are on screen at 390 x 844', r['btns'] and all(0 <= t and bt <= r['vh'] for t, bt in r['btns']), r['btns'])
        page.screenshot(path='shots/presence-card-legendary.png')
        ev("closeSheet(); openSheet(__T.id)"); page.wait_for_timeout(300)
        r = ev("(()=>{ const c=$('card'), sb=c.querySelector('.setbox'), pv=sb&&sb.querySelector('.prov'); return {prov:pv?pv.textContent:'', want:setProvText(__T.set), btns:[...c.querySelectorAll('.btn')].map(x=>{ const r=x.getBoundingClientRect(); return [Math.round(r.top),Math.round(r.bottom)]; }), vh:innerHeight}; })()")
        # 3.16.1 1B: the card now also compares with what is worn; on this tall card (set box, provenance, comparison) the first button (Equip) is on screen and the card scrolls to the rest
        chk('a set piece (not an off-hand): the set\'s line under its name, Equip on screen (the card scrolls to the rest)', r['want'] and r['prov'] == r['want'] and r['btns'] and 0 <= r['btns'][0][0] and r['btns'][0][1] <= r['vh'], r)
        page.screenshot(path='shots/presence-card-set.png')
        # a legendary set piece would carry both: the heaviest card there is
        ev("closeSheet(); const ks=[]; for(const s in SETS) for(const bk in SETS[s].pieces) if(BASES[bk].slot!=='offhand') ks.push(bk); const X=makeItem(24,{rar:4,base:ks[0]}); X.power=__L.power; P.inv.unshift(X); window.__X=X; openSheet(X.id)"); page.wait_for_timeout(300)
        lay = "(()=>{ const c=$('card'), last=[...c.querySelectorAll('.btn')].pop(), r=last.getBoundingClientRect(), cs=getComputedStyle(c); return {n:c.querySelectorAll('.prov').length, bottom:Math.round(r.bottom), vh:innerHeight, scroll:c.scrollHeight>c.clientHeight && /auto|scroll/.test(cs.overflowY), sh:c.scrollHeight, ch:c.clientHeight}; })()"
        r = ev(lay)
        ev("closeSheet(); window.__PV2=Object.assign({},PROVENANCE); window.__SPV2=Object.assign({},SET_PROVENANCE); for(const k in PROVENANCE) delete PROVENANCE[k]; for(const k in SET_PROVENANCE) delete SET_PROVENANCE[k]; openSheet(__X.id)"); page.wait_for_timeout(200)
        r0 = ev(lay); ev("closeSheet(); Object.assign(PROVENANCE,__PV2); Object.assign(SET_PROVENANCE,__SPV2); openSheet(__X.id)"); page.wait_for_timeout(200)
        chk('a set piece carrying a power too (both lines): its buttons on screen, or the card scrolls to them as the same card does without the lines', r['n'] == 2 and (r['bottom'] <= r['vh'] or (r['scroll'] and (r0['bottom'] > r0['vh'] or r0['scroll'] or r['bottom'] - r0['bottom'] < 120))), [r, r0])
        page.screenshot(path='shots/presence-card-both.png')
        ev("closeSheet(); openSheet(__M.id)"); page.wait_for_timeout(200)
        chk('an item with no power: no line', ev("!$('card').querySelector('.prov')"))
        ev("closeSheet(); window.__PV=Object.assign({},PROVENANCE); window.__SPV=Object.assign({},SET_PROVENANCE); for(const k in PROVENANCE) delete PROVENANCE[k]; for(const k in SET_PROVENANCE) delete SET_PROVENANCE[k]; openSheet(__L.id)"); page.wait_for_timeout(200)
        chk('with PROVENANCE emptied the card is as in 3.9 (no line, no error)', ev("!$('card').querySelector('.prov') && !!$('card').querySelector('.pow')"))
        ev("closeSheet(); Object.assign(PROVENANCE,__PV); Object.assign(SET_PROVENANCE,__SPV); P.codex[__L.power]=1; openModal('codex')"); page.wait_for_timeout(300)
        ev("UI.cx=relicClass(__L.power); renderModal()"); page.wait_for_timeout(200)
        chk('the Codex shows it under the power', provText(ev("__L.power")) if False else ev("$('mcard').innerText.includes(provText(__L.power))"))
        page.screenshot(path='shots/presence-codex.png'); ev("closeModal()")
        ctx.close()
    section('6 provenance', s6)

    # ---- 7. saves and the log
    def s7():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        saves = {}
        ev("""__hero(12,'warrior'); P.story.e={1:1,2:1,3:1,6:1}; P.story.b={5:1,10:1}; for(const k of ['bv','ya','ys','tr','sc']) delete P.story[k]; saveLocal()"""); saves['mid'] = ev("localStorage.getItem(SAVE_KEY)")
        ev("""__hero(25,'warrior'); P.maxFloor=26; P.story.fin=1; P.story.end='carry'; P.story.b={5:1,10:1,15:1,20:1}; for(const k of ['bv','ya','ys','tr','sc']) delete P.story[k]; saveLocal()"""); saves['ended'] = ev("localStorage.getItem(SAVE_KEY)")
        key = ev("SAVE_KEY"); ctx.close()
        okey = key
        if not os.path.exists('shots/old-3.5.0.html'):
            try: open('shots/old-3.5.0.html', 'wb').write(subprocess.run(['git', '-C', '/home/claude/emberdeep', 'show', '0db26a2:index.html'], capture_output=True, check=True).stdout)
            except Exception as e: print('could not get the 3.5.0 page', e)
        if os.path.exists('shots/old-3.5.0.html') and os.path.getsize('shots/old-3.5.0.html') > 100000:
            c = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True); po = c.new_page()
            po.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
            po.goto('file:///home/claude/game/shots/old-3.5.0.html'); po.wait_for_timeout(600); po.tap('[data-k="warrior"]'); po.wait_for_timeout(200)
            old = json.loads(po.evaluate("""(()=>{ P.level=20; P.maxFloor=16; P.story.e={1:1,2:1,7:1}; P.story.b={5:1,10:1,15:1}; recalc(); saveLocal(); return JSON.stringify({save:localStorage.getItem(SAVE_KEY), key:SAVE_KEY}); })()""")); c.close()
            saves['3.5'] = old['save']; okey = old['key']
        else: chk('the 3.5.0 page for the old-save check', False)
        ctx, page = boot(b); hero(page); page.wait_for_timeout(300); page.tap('[data-act=descend]'); page.wait_for_timeout(400)
        e0 = len(errs); r = page.evaluate("({mode:G.mode, f:G.floor, bv:JSON.stringify(P.story.bv), v:P.v})"); ctx.close()
        chk('a brand-new hero: camp, down a floor, no errors', r['mode'] == 'dungeon' and r['f'] == 1 and r['v'] == 5 and len(errs) == e0, r)
        for name, data in saves.items():
            k = okey if name == '3.5' else key; e0 = len(errs)
            ctx, page = boot(b, init=";try{localStorage.setItem(%s,%s)}catch(e){}" % (json.dumps(k), json.dumps(data)))
            page.tap('[data-act="cont"]'); page.wait_for_timeout(600)
            f = {'mid': 12, 'ended': 16, '3.5': 16}[name]
            r = page.evaluate("(()=>{ const a={camp:G.mode==='camp', v:P.v, bv:P.story.bv, ya:P.story.ya, sc:P.story.sc}; enterCamp(); UI.floor=%d; ACT.descend({}); closeModal(); a.mode=G.mode; a.f=G.floor; a.light=!!G.ya; return a; })()" % f)
            ok = r['camp'] and r['v'] == 5 and r['mode'] == 'dungeon' and r['f'] == f and len(errs) == e0 and r['ya'] == {'n': 0, 'last': 0}
            if name in ('mid', '3.5'): ok = ok and r['bv'].get('5', {}).get('won') == 1 and r['bv'].get('5', {}).get('met') == 1
            if name == 'ended': ok = ok and not r['light'] and r['bv'].get('25', {}).get('won') == 1
            chk('save %s: loads, reaches camp, goes down to floor %d, seeded (bv), no errors%s' % (name, f, ', no light ahead' if name == 'ended' else ''), ok, [r, errs[e0:]])
            if name == 'mid':
                page.evaluate("enterCamp(); __hero(5,'warrior'); __enter(5); closeModal(); __bossAt(5)"); i = page.evaluate("__intro()")
                chk('a hero past floor 5 from an old save does not hear Orrin\'s first-meeting line', i['line'] and i['line'] != page.evaluate("(BOSS_LINES.find(L=>L.b===5&&L.if&&L.if.first)||{}).t"), i)
            ctx.close()
        # the log
        ctx, page = boot(b); hero(page); ev = page.evaluate
        r = ev("""(()=>{ S.log=true; logLoad && logLoad(); window.__scene='coffin.b'; __hero(4,'warrior'); for(let i=0;i<30;i++){ P.story.sc.last=''; enterCamp(); __enter(1); closeModal(); if(G.map.scene&&G.map.scene.traces.length) break; } window.__scene=null; __quiet();
          const t=G.map.scene.traces[0]; G.pl.x=t.x; G.pl.y=t.y; __wait(1);
          enterCamp(); __hero(18,'warrior'); P.story.ys={}; P.story.ya={n:0,last:0}; __enter(16); closeModal(); __quiet(); G.props.push({k:'shard',x:G.pl.x,y:G.pl.y,id:'y1'}); __wait(0.3);
          const x=JSON.parse(logExport()), s=x.s && x.s.length ? x.s[x.s.length-1] : logS; return {keys:['traceSeen','shardFound','shardRead','oil','yaSeen','bossLine'].filter(k=>k in logS), trace:logS.traceSeen, shard:logS.shardFound}; })()""")
        chk('the log holds the six new counters and counts a mark and a note', len(r['keys']) == 6 and r['trace'] >= 1 and r['shard'] >= 1, r)
        ctx.close()
    section('7 saves', s7)

    # ---- 8. the acceptance run: floors 1 to 5
    def s8():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        page.wait_for_timeout(300)
        res = {'scene': None, 'line': '', 'boss': None, 'prov': ''}
        for f in range(1, 6):
            ev("__hero(%d,'warrior'); enterCamp(); UI.floor=%d; ACT.descend({}); closeModal()" % (f, f)); page.wait_for_timeout(100)
            S2 = ev("G.map.scene ? {id:G.map.scene.id, n:G.map.scene.traces.length, room:[G.map.scene.room.cx,G.map.scene.room.cy]} : null")
            if S2 and S2['n'] and not res['line']:
                r = ev("""(()=>{ __quiet(); __clr(); const t=G.map.scene.traces[0]; const st=__goto(t.x,t.y,60,0.3,true); input.mx=input.my=0; __wait(1); return {st, toast:$('toasts').innerText, want:sceneLine(t.id), modal:!!UI.modal, paused:G.paused, block:G.map.t[Math.floor(t.y)*G.map.w+Math.floor(t.x)]}; })()""")
                if r['want'] and r['want'] in r['toast'] and not r['modal'] and not r['paused']: res['scene'] = S2['id']; res['line'] = r['want']
            if f == 5:
                ev("__bossAt(5); update(1/30)"); n = 0
                while ev("FL.intro ? FL.intro.t : 9") < 1.6 and n < 80: ev("update(1/30)"); n += 1
                il = ev("FL.intro && FL.intro.line"); page.screenshot(path='shots/presence-accept-boss.png'); ev("__intro(); $('toasts').innerHTML=''")
                ev("__fight(60, ()=>G.boss && G.boss.hp<G.boss.maxHp*0.5)"); q = ev("__quotes()")
                ev("killEnemy(G.boss,{}); __wait(3)")
                res['boss'] = [il, q]
                it = ev("(()=>{ for(const g of G.items) if(g.k==='item' && g.item.rar===3) return g.item.id; for(const it of P.inv.concat(Object.values(P.equip))) if(it && it.rar===3) return it.id; return null; })()")
                if it:
                    ev("(()=>{ __goto(G.pl.x,G.pl.y,1); for(const g of G.items) if(g.k==='item'){ P.inv.push(g.item); g.gone=true; } G.items=G.items.filter(g=>!g.gone); openPanel('bag'); openSheet(%s); })()" % json.dumps(it)); page.wait_for_timeout(300)
                    res['prov'] = ev("($('card').querySelector('.prov')||{}).textContent||''")
                    page.screenshot(path='shots/presence-accept-card.png')
        chk('floors 1 to 5: one room where something is wrong, a mark, one line (no card, no pause)', res['scene'] and res['line'], res)
        chk('the Bone King says one line under his name and one more in the fight', res['boss'] and res['boss'][0] and len(res['boss'][1]) >= 1, res['boss'])
        chk('one line of history on the legendary\'s card', res['prov'], res['prov'])
        ctx.close()
    section('8 acceptance', s8)

    # ---- pixel mode on a boss entrance
    def pix():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        ev("S.pixel=true; artReady(); __hero(15,'warrior'); P.story.b={5:1,10:1,15:1}; P.story.ur={}; __enter(15); closeModal(); __bossAt(15); update(1/30)"); n = 0
        while ev("FL.intro ? FL.intro.t : 9") < 1.6 and n < 80: ev("update(1/30)"); n += 1
        r = ev("({name:FL.intro&&FL.intro.name, line:FL.intro&&FL.intro.line})")
        chk('pixel mode: the entrance carries the true name and a line', r['name'] == 'The Archivist' and r['line'], r)
        page.screenshot(path='shots/presence-pixel-entrance.png'); ctx.close()
    section('pixel', pix)
    b.close()
print('time %.0f s' % (time.time() - T0))
print('FAILED', fails)
print('ERRORS', errs)
