ST = r'''
window.__want = function(ns){ for(const n of ns) if(SCENE_SRC[n]) sceneLoad(n); return ns.filter(n=>SCENE_SRC[n]); };
window.__have = function(ns){ return ns.every(n=>!SCENE_SRC[n] || (SCENES[n]&&SCENES[n].ok)); };
window.__apics = sel => document.querySelectorAll((sel||'body')+' .apic:not(.face):not(.folk)').length;   // 3.9: the people at the fire show their faces from floor 1; this counts emblems (3.10.1: and stand on the camp painting, .folk)
window.__box = el => { if(typeof el==='string') el=document.querySelector(el); if(!el) return null; const r=el.getBoundingClientRect(); return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]; };
// a descent in progress with the boon modal forced to hold the given choices
window.__boon = function(opts){ if(!G.run) G.run={k:P.kills,g:P.gold,f:0,l:0}; if(!G.run.boons) G.run.boons={st:{},pw:{},sk:{}}; UI.boon={opts, next:()=>{}}; openModal('boon'); };
// the same rules as the trophy table, written out again by hand, to cross-check trophyCount() on a real save
window.__expectTrophies = function(){ const F=P.feats||{}, s=P.story||{}, b=s.b||{}, any=ids=>ids.some(i=>F[i]); return [
  !!b[5], !!b[10], !!b[15], !!b[20], !!s.fin, any(['won','kindle']), any(['echo1','echoes']), Object.keys(s.o||{}).length>0, Object.keys(s.s||{}).length>0,
  any(['first','k1000','k5000']), any(['f10','f21','f30']), any(['l20','l40','pg10']), any(['leg']), any(['set']), any(['plus']), any(['gem']), any(['hoard','mini']), any(['vault','curse']), any(['rift','rift10','dread','daily3']), any(['hc10'])].filter(Boolean).length; };
0;
'''
# 3.8 Stage 7 "Reward": boon and relic emblems, faces, death and victory scenes, the trophy hall; the pixel toggle, missing-file fallbacks, old saves, nothing early.
# usage: python3 test/reward.py   -> shots/reward-*.png ; one line per check ending True/False, then ERRORS [...]. A painting not made yet is reported, and its checks skipped.
import json, os, subprocess
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
URL = 'file:///home/claude/game/web/index.html'; OLDURL = 'file:///home/claude/emberdeep/index.html'; errs = []
def chk(name, ok, extra=''): print(name, str(extra).replace('False', 'no').replace('True', 'yes'), bool(ok))   # yes/no inside the details, so the suite's False count is only failed checks
def skip(name, why): print('SKIP', name, '(' + why + ')')
def boot(b, w=390, h=844, block=None, init=''):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
    page.reqs = []
    if block: page.route(block, lambda r: (page.reqs.append(r.request.url), r.abort()))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}" + init)
    page.goto(URL); page.wait_for_timeout(1000); page.evaluate(BOT); page.evaluate(H); page.evaluate(ST)
    return ctx, page
def hero(page, origin='warrior'): page.click('[data-k="%s"]' % origin); page.wait_for_timeout(300)
def load(page, ns):
    got = page.evaluate("__want(%s)" % json.dumps(ns))
    try: page.wait_for_function("__have(%s)" % json.dumps(ns), timeout=8000)
    except Exception: print('  scenes not loaded in time:', ns)
    return got
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio'])
    ctx, page = boot(b); hero(page); ev = page.evaluate
    # ---- 1. manifest
    have = ev("['icons','faces','trophies','hall','death','end','end_kindle','end_carry','end_keep'].filter(n=>SCENE_SRC[n])"); print('scene files in the manifest:', have)
    for n in ['icons', 'faces', 'trophies', 'hall', 'death', 'end']:
        if n not in have: print('MISSING scene', n, '(not painted or not cut yet)')
    miss = ev("""(()=>{ const K=SCENE_SRC.icons?SCENE_SRC.icons.keys:{}, F=SCENE_SRC.faces?SCENE_SRC.faces.keys:{}, T=SCENE_SRC.trophies?SCENE_SRC.trophies.keys:{}, m=[];
      for(const id in BOONS) if(!('b_'+id in K)) m.push('b_'+id); for(const L of LEGENDS) if(!('r_'+L.power in K)) m.push('r_'+L.power); for(const id in SETS) if(!('st_'+id in K)) m.push('st_'+id);
      for(const k of ['cx_W','cx_A','cx_J','b_spark','b_ember']) if(!(k in K)) m.push(k);
      for(const f of ['ysolde','orrin','keeper','pell','tam','wren','odo','wright','lich','smithking','brood','pitlord','boneking','smith','trader','gambler']) if(!('f_'+f in F)) m.push('f_'+f);
      for(const t of TROPHIES) if(!('tr_'+t.k in T)) m.push('tr_'+t.k); return m; })()""")
    print('missing keys (%d):' % len(miss), ' '.join(miss)); chk('manifest: 12 boons, 57 powers, 6 sets, 3 slots, spark, ember, 16 faces, 20 trophies keyed', 'icons' in have and 'faces' in have and 'trophies' in have and not miss, len(miss))
    ICONS, FACES, TRO, HALL, DEATH, END = ('icons' in have), ('faces' in have), ('trophies' in have), ('hall' in have), ('death' in have), ('end' in have)
    # ---- 2. trophy table
    t = ev("""(()=>{ const ids=FEATS.map(f=>f[0]), c={}; for(const T of TROPHIES) for(const f of T.f) c[f]=(c[f]||0)+1;
      return {feats:ids.length, bad:ids.filter(i=>c[i]!==1), extra:Object.keys(c).filter(k=>!ids.includes(k)), nospot:TROPHIES.filter(T=>!HALL_SPOTS[T.k]).map(T=>T.k), n:TROPHIES.length}; })()""")
    chk('every feat in exactly one trophy, 20 trophies, each with a spot', t['feats'] == 28 and not t['bad'] and not t['extra'] and not t['nospot'] and t['n'] == 20, t)
    close = ev("""(()=>{ const W=338, Hh=W*1.5, k=Object.keys(HALL_SPOTS), out=[]; for(let i=0;i<k.length;i++) for(let j=i+1;j<k.length;j++){ const a=HALL_SPOTS[k[i]], c=HALL_SPOTS[k[j]]; const d=Math.hypot((a[0]-c[0])*W/100,(a[1]-c[1])*Hh/100); if(d<44) out.push(k[i]+'-'+k[j]+' '+Math.round(d)); } return out; })()""")
    chk('no two hall spots closer than 44 px (hall 338 px wide)', not close, close)
    # ---- 3. boons
    ev("__hero(20,'warrior'); P.note36=0; enterCamp(); renderPanel()"); load(page, ['icons', 'faces'])
    if ICONS:
        ev("__boon([{t:'stat',id:'fury'},{t:'stat',id:'glass'},{t:'power',id:'ember'}])"); page.wait_for_timeout(500)
        bx = ev("[...document.querySelectorAll('.boon')].map(e=>{const p=e.querySelector('.apic,.sic'); return p?Math.round(p.getBoundingClientRect().width):0})")
        chk('boon modal: stat, pact and relic echo each have a 56 px picture', bx == [56, 56, 56], bx); page.screenshot(path='shots/reward-boon.png')
        ev("closeModal(); __boon([{t:'skill',id:P.bar.find(x=>x)},{t:'stat',id:'hunger'},{t:'power',id:'widow'}])"); page.wait_for_timeout(500)
        bx = ev("[...document.querySelectorAll('.boon')].map(e=>{const p=e.querySelector('.apic,.sic'); return p?Math.round(p.getBoundingClientRect().width):0})")
        chk('boon modal: skill boon has its 56 px skill picture', bx == [56, 56, 56], bx); page.screenshot(path='shots/reward-boon2.png')
        ev("UI.boon.opts=[{t:'stat',id:'fury'},{t:'stat',id:'glass'},{t:'power',id:'ember'}]; renderModal()"); page.tap('.boon[data-i="0"]'); page.wait_for_timeout(300)
        ev("G.run.boons.st.glass=1; G.run.boons.pw.ember=1; G.run.boons.sk[P.bar.find(x=>x)]=2; openPanel('hero')"); page.wait_for_timeout(300)
        rows = ev("[...document.querySelectorAll('.boonrow')].map(r=>{const p=r.querySelector('.apic,.sic'); return p?Math.round(p.getBoundingClientRect().width):0})")
        chk('Hero tab: each boon row has a 28 px picture', rows and all(r == 28 for r in rows), rows)
        ev("document.querySelector('.boonrow').scrollIntoView({block:'center'})"); page.wait_for_timeout(150); page.screenshot(path='shots/reward-boonlist.png')
        ev("$('panel').hidden=true")
    else: skip('boon pictures', 'no icons atlas')
    # ---- 4. codex
    ev("""__hero(26,'warrior'); P.note36=0; const ks={W:['ember','widow','storm','grave'],A:['frostheart','wind','gravity','juggernaut'],J:['second','banner','orbit','alpha']};
      for(const c in ks) for(const k of ks[c]) P.codex[k]=1; P.relics=['storm','gravity','orbit']; unlockCheck(true); enterCamp(); recalc()""")
    if ICONS:
        for c in 'WAJ':
            ev("UI.cx='%s'; openModal('codex')" % c); page.wait_for_timeout(250)
            r = ev("({s:[...document.querySelectorAll('.cxs')].map(e=>!!e.querySelector('.apic')), p:[...document.querySelectorAll('.cxp')].map(e=>!!e.querySelector('.apic')), still:[...document.querySelectorAll('#mcard p.sub')].filter(e=>/Still out there/.test(e.textContent)).map(e=>e.querySelectorAll('.apic').length)})")
            chk('codex %s: every slot and known row has an emblem, "Still out there" has none' % c, all(r['s']) and len(r['p']) == 4 and all(r['p']) and r['still'] and not any(r['still']), r)
            page.screenshot(path='shots/reward-codex-%s.png' % c.lower()); ev("closeModal()")
        ev("P.maxFloor=12; P.relics=['storm',null,null]; P.unl={}; unlockCheck(true); UI.cx='W'; openModal('codex')"); page.wait_for_timeout(250)
        r = ev("[...document.querySelectorAll('.cxs')].map(e=>[!!e.querySelector('.apic.dim'), e.querySelector('b').textContent])")
        chk('codex floor 12: slots two and three dim, "Floor 15" and "Floor 25"', r[1] == [True, 'Floor 15'] and r[2] == [True, 'Floor 25'] and not r[0][0], r); page.screenshot(path='shots/reward-codex-f12.png'); ev("closeModal()")
    else: skip('codex emblems', 'no icons atlas')
    # ---- 5. item card
    if ICONS:
        ev("__hero(26,'warrior'); const L=makeItem(24,{rar:3,base:'sword'}); P.inv.unshift(L); window.__L=L.id; const T=makeItem(24,{rar:4}); P.inv.unshift(T); window.__T=T.id; openPanel('bag'); openSheet(__L)"); page.wait_for_timeout(300)
        chk('legendary card: emblem in the power line', ev("!!document.querySelector('#card .pow .apic')"), ev("document.querySelector('#card .pow') && document.querySelector('#card .pow').textContent.slice(0,50)"))
        page.screenshot(path='shots/reward-card.png'); ev("openSheet(__T)"); page.wait_for_timeout(300)
        chk('set card: crest in the set box', ev("!!document.querySelector('#card .setbox .spic')")); page.screenshot(path='shots/reward-card-set.png'); ev("closeSheet(); $('panel').hidden=true")
    # ---- 7. faces
    if FACES:
        ev("__hero(17,'warrior'); __enter(6)"); page.wait_for_timeout(300); load(page, ['faces'])
        ev("echoFind({f:6,x:G.pl.x,y:G.pl.y,k:'echo'})"); page.wait_for_timeout(400)
        chk('echo on floor 6 (3.9: a hook, then the reader) carries a face', ev("!!document.querySelector('#toasts .tap .face')") and ev("openRead(['e6'],'tap') && !!document.querySelector('#mcard .readhead .face')")); page.screenshot(path='shots/reward-echo.png')
        ev("closeModal(); enterCamp(); P.story.e={1:1,5:1,6:1,16:1}; P.story.b={5:1}; P.story.nw={}; openPanel('chron')")
        sig = []; ans = []
        for i in [0, 1, 3]:
            ev("UI.chOpen=%d; renderPanel()" % i); page.wait_for_timeout(150)
            sig.append(ev("[...document.querySelectorAll('.sig')].filter(e=>e.querySelector('.face')).length")); ans.append(ev("[...document.querySelectorAll('.entry.answer')].map(e=>!!e.querySelector('.face')).concat([...document.querySelectorAll('.entry.miss')].map(e=>!!e.querySelector('.face')))"))
            if i == 0: ev("document.querySelector('.entry.answer') && document.querySelector('.entry.answer').scrollIntoView({block:'center'})"); page.wait_for_timeout(100); page.screenshot(path='shots/reward-chron.png')
        chk('Chronicle: four echo signatures carry faces', sum(sig) == 4, sig)
        chk('Chronicle: chapter I answer has the Bone King, unanswered chapter II none', ans[0] and ans[0][0] is True and not any(ans[1]), ans)
        ev("UI.tab='forge'; renderPanel()"); page.wait_for_timeout(150); chk('Forge heading has the smith', ev("!!document.querySelector('#pbody h3 .face')")); page.screenshot(path='shots/reward-forge.png')
        ev("UI.tab='trade'; renderPanel()"); page.wait_for_timeout(150); n = ev("document.querySelectorAll('#pbody h3 .face').length"); chk('Trade headings have the trader (and the gambler at 17)', n >= 2, n); page.screenshot(path='shots/reward-trade.png')
        ev("P.story.fin=1; openModal('fin',0)"); page.wait_for_timeout(200); chk('finale page 0: Ysolde', ev("!!document.querySelector('#mcard .face')")); page.screenshot(path='shots/reward-fin0.png'); ev("closeModal()")
    else: skip('faces', 'no faces atlas')
    # ---- 9. victory
    if END:
        ev("__hero(25,'warrior'); P.story.fin=1; P.story.end=null; enterCamp(); openModal('fin',1)"); load(page, ['end']); ev("renderModal()"); page.wait_for_timeout(300)
        vis = ev("[...document.querySelectorAll('.choice')].map(e=>e.getBoundingClientRect().bottom<=innerHeight)")
        chk('finale choice page: painting, and the three choices on screen', ev("!!document.querySelector('.finpic')") and len(vis) == 3 and all(vis), vis); page.screenshot(path='shots/reward-fin1.png')
        ev("finChoose('carry'); UI.modal.page=2; renderModal()"); page.wait_for_timeout(400); ev("renderModal()")
        chk('finale end page: painting, and "Return to the Last Fire" reachable', ev("!!document.querySelector('.finpic') && (b=>{b.scrollIntoView(); const r=b.getBoundingClientRect(); return r.bottom<=innerHeight && r.top>=0})(document.querySelector('[data-act=finhome]'))"))
        ev("$('mcard').scrollTop=0"); page.wait_for_timeout(100); page.screenshot(path='shots/reward-fin2.png')
        if 'end_kindle' in have:
            ev("for(let i=0;i<15;i++) P.story.s['x'+i]=1; finChoose('kindle'); UI.modal.page=2; renderModal()"); load(page, ['end_kindle']); ev("renderModal()"); page.wait_for_timeout(200)
            chk('Kindler ending uses its own painting', ev("(document.querySelector('.finpic')||{style:{}}).style.backgroundImage.includes('end_kindle')")); page.screenshot(path='shots/reward-fin-kindle.png')
        ev("closeModal()")
    else: skip('victory', 'no end painting')
    # ---- 10. trophy hall
    if HALL and TRO:
        ev("localStorage.removeItem(SAVE_KEY); P=null; UI.picking=true; showTitle()"); page.wait_for_timeout(200); hero(page, 'rogue'); page.wait_for_timeout(300)
        ev("if(G.mode!=='camp') enterCamp(); P.note36=0; renderPanel()"); page.wait_for_timeout(300)
        chk('new hero: 0 trophies, no Trophies station', ev("trophyCount()===0 && !document.querySelector('.sphall')"), ev("trophyCount()"))
        ev("UI.tab='system'; renderPanel()"); page.tap('#pbody [data-k="feats"]'); load(page, ['hall', 'trophies']); page.wait_for_timeout(300)
        chk('hall opens from System with 20 places, none earned', ev("document.querySelectorAll('.hall .tro').length===20 && !document.querySelector('.tro.got')"), ev("document.querySelectorAll('.hall .tro').length"))
        page.tap('.tro[data-k="gem"]'); page.wait_for_timeout(150); tx = ev("document.querySelector('.troinfo').textContent")
        chk('an unknown place names nothing', tx.strip() == 'Nothing stands here yet.' and 'gem' not in tx.lower() and 'Perfect' not in tx, tx); page.screenshot(path='shots/reward-hall-empty.png'); ev("closeModal()")
        # mid hero
        ev("""__hero(12,'warrior'); P.kills=1200; P.story.b={5:1,10:1}; P.story.e={1:1,6:1}; P.equip.weapon=makeItem(14,{rar:3,base:'sword'}); P.th=0; P.feats={}; P.unl={}; unlockCheck(true); enterCamp(); UI.tab='camp'; renderPanel()"""); page.wait_for_timeout(700); ev("renderPanel()")
        got = ev("TROPHIES.filter(trophyHas).map(T=>T.k)"); print('mid hero trophies:', got)
        chk('mid hero earns crown fang skulls depth legend pages', all(k in got for k in ['crown', 'fang', 'skulls', 'depth', 'legend', 'pages']), got)
        chk('rift not known (rifts open at 18), gem known (gems at 11)', ev("!trophyKnown(TROPHIES.find(T=>T.k==='rift')) && trophyKnown(TROPHIES.find(T=>T.k==='gem'))"))
        st = ev("!!document.querySelector('.campscene .sphall')"); dl = ev("[...document.querySelectorAll('.descent .btn')].map(b=>b.textContent).find(t=>/Trophy hall/.test(t))||''")
        chk('camp: Trophies station on the painting, descent button "n of 20" with a dot', st and ('of 20' in dl) and ev("!!document.querySelector('.descent [data-k=feats] .ndot')"), [st, dl]); page.screenshot(path='shots/reward-camp-hall.png')
        page.tap('.sphall'); load(page, ['hall', 'trophies']); page.wait_for_timeout(300)
        pips = ev("document.querySelectorAll('.tro[data-k=skulls] .pips b.on').length"); chk('skulls shows 2 pips', pips == 2, pips)
        sz = ev("(()=>{ const h=document.querySelector('.hall').getBoundingClientRect(); return [...document.querySelectorAll('.tro')].filter(e=>{const r=e.getBoundingClientRect(); return r.width<44||r.height<44||r.left<h.left-1||r.right>h.right+1||r.top<h.top-1||r.bottom>h.bottom+1}).map(e=>e.dataset.k) })()")
        chk('every place at least 44 x 44 and inside the hall', not sz, sz)
        chk('P.th set on open', ev("P.th===trophyCount()"), ev("P.th"))
        page.screenshot(path='shots/reward-hall-mid.png')
        chk('Close reachable at 390 x 844', ev("(b=>{b.scrollIntoView(); const r=b.getBoundingClientRect(); return r.bottom<=innerHeight})(document.querySelector('#mcard [data-act=mclose]'))"))
        page.tap('#mcard [data-act=mclose]'); page.wait_for_timeout(200); ev("renderPanel()")
        chk('the dot is gone after a visit', not ev("!!document.querySelector('.descent [data-k=feats] .ndot')"))
        # full hero
        ev("""__hero(30,'warrior'); P.hc=1; for(const f of FEATS) P.feats[f[0]]=1; P.story.b={5:1,10:1,15:1,20:1}; P.story.fin=1; P.story.end='kindle'; P.story.o={3:2}; for(let i=0;i<15;i++) P.story.s['x'+i]=1; P.maxFloor=30; unlockCheck(true); enterCamp(); openModal('feats')"""); load(page, ['hall', 'trophies']); page.wait_for_timeout(300)
        chk('full hero: 20 of 20, the Flame burns whole', ev("trophyCount()===20 && document.querySelectorAll('.tro.got').length===20 && !!document.querySelector('.tro.whole[data-k=flame]')"), ev("trophyCount()"))
        page.screenshot(path='shots/reward-hall-full.png'); names = []
        for k in ['crown', 'skulls', 'rift']:
            page.tap('.tro[data-k="%s"]' % k); page.wait_for_timeout(120); names.append(ev("document.querySelector('.troinfo b').textContent + ' / ' + document.querySelectorAll('.troinfo .feat').length"))
        chk('taps name each trophy and list its feats', all(' / ' in n for n in names) and names[2].endswith('/ 4'), names); page.screenshot(path='shots/reward-hall-tap.png'); ev("closeModal()")
    else: skip('trophy hall', 'hall or trophies not painted')
    # ---- 13. nothing early
    for f in [1, 9]:
        ev("__hero(%d,'warrior'); P.maxFloor=%d; P.unl={}; unlockCheck(true); P.story.e={}; for(const sl of SLOTS) P.equip[sl]=null; P.inv=[]; enterCamp()" % (f, f)); page.wait_for_timeout(300); n = {}
        for tab in ['camp', 'bag', 'hero', 'skills', 'system']:
            ev("UI.tab='%s'; renderPanel()" % tab); page.wait_for_timeout(80); n[tab] = ev("__apics('#pbody')")
        chk('floor %d hero: no emblems on Camp, Bag, Hero, Skills, System' % f, not any(n.values()), n)
    if ICONS:
        ev("const L=makeItem(9,{rar:3,base:'sword'}); P.inv.push(L); openSheet(L.id)"); page.wait_for_timeout(200); chk('floor 9: a legendary card shows its emblem', ev("__apics('#card')") >= 1); ev("closeSheet()")
    g = ev("(GUIDE.find(g=>g[0]==='What opens when')||[])[1]")
    ctx.close()
    ctxo = b.new_context(); po = ctxo.new_page(); po.goto(OLDURL); po.wait_for_timeout(800); ov = po.evaluate("VERSION"); og = po.evaluate("(GUIDE.find(g=>g[0]==='What opens when')||[])[1]"); ctxo.close()
    # 3.15: the table gains one row, Familiars on floor 4; otherwise unchanged
    chk('guide "What opens when" unchanged since %s (but for the Familiars row)' % ov, g and (g == og or g.replace('<b>Floor 4</b>: Familiars<br>', '') == og), (len(g or ''), len(og or '')))
    # ---- 8. death
    if DEATH:
        for w, h, tag in [(390, 844, ''), (844, 390, '-wide'), (768, 1024, '-pad')]:
            ctx, page = boot(b, w, h); hero(page); ev = page.evaluate
            ev("__hero(3,'warrior'); P.equip.helm=makeItem(30,{rar:2,base:'helm'}); P.equip.boots=null; P.equip.offhand=makeItem(5,{rar:3,base:'shield'}); recalc(); __enter(3)"); load(page, ['death'])
            ev("hurtPlayer(1e9,'phys',null,{aoe:1})"); page.wait_for_timeout(200)
            if not tag: chk('death: Wake at camp tappable within 200 ms', ev("G.mode==='dead' && !$('death').hidden && (r=>r.width>0&&r.bottom<=innerHeight)($('bRise').getBoundingClientRect()) && document.elementFromPoint(...(r=>[r.left+r.width/2,r.top+r.height/2])($('bRise').getBoundingClientRect()))===$('bRise')"))
            page.wait_for_timeout(1400)
            r = ev("({scene:$('death').classList.contains('scene'), box:__box('#death .dscene'), hero:__box('#deathHero'), h2:__box('#death h2'), btn:__box('#bRise'), txt:__box('#deathTxt'), vw:innerWidth, vh:innerHeight})")
            cov = r['box'] and r['box'][0] <= 0 and r['box'][1] <= 0 and r['box'][0] + r['box'][2] >= r['vw'] and r['box'][1] + r['box'][3] >= r['vh']
            chk('death%s: scene shown and covering the screen' % tag, r['scene'] and cov, r['box'])
            if not tag:
                hb = r['hero']; inside = hb[0] >= 0 and hb[1] >= 0 and hb[0] + hb[2] <= r['vw'] and hb[1] + hb[3] <= r['vh']
                ov = lambda a, c: not (a[0] + a[2] <= c[0] or c[0] + c[2] <= a[0] or a[1] + a[3] <= c[1] or c[1] + c[3] <= a[1])
                chk('death: hero inside the screen, clear of the heading, text and button', inside and not ov(hb, r['h2']) and not ov(hb, r['btn']) and not ov(hb, r['txt']), r)
                try: dr = ev("(()=>{ try { const c=$('deathHero'), b=document.createElement('canvas'); b.width=c.width; b.height=c.height; return c.toDataURL().length>b.toDataURL().length+500 } catch(e){ return 'tainted' } })()")
                except Exception: dr = 'err'
                chk('death: hero drawn on the canvas', dr is True or dr == 'tainted', dr)
            page.screenshot(path='shots/reward-death%s.png' % tag)
            if not tag:
                page.tap('#bRise'); page.wait_for_timeout(300); chk('death: Wake at camp opens camp, scene gone', ev("G.mode==='camp' && !$('death').classList.contains('scene')"))
                ev("S.still=true; __enter(3)"); page.wait_for_timeout(200); ev("hurtPlayer(1e9,'phys',null,{aoe:1})"); page.wait_for_timeout(1600)
                chk('death with Four-pose monsters: scene with the turned hero', ev("$('death').classList.contains('scene')")); page.screenshot(path='shots/reward-death-still.png')
                ev("S.still=false"); page.tap('#bRise'); page.wait_for_timeout(200)
                ev("P.hc=1; __enter(3)"); page.wait_for_timeout(200); ev("hurtPlayer(1e9,'phys',null,{aoe:1})"); page.wait_for_timeout(1600)
                chk('hardcore death: same scene, "Return to the title"', ev("$('death').classList.contains('scene') && $('bRise').textContent==='Return to the title'")); page.screenshot(path='shots/reward-death-hc.png')
            ctx.close()
    else: skip('death scene', 'no death painting')
    # ---- 11. old save
    if not os.path.exists('shots/old-3.5.0.html'):
        try: open('shots/old-3.5.0.html', 'wb').write(subprocess.run(['git', '-C', '/home/claude/emberdeep', 'show', '0db26a2:index.html'], capture_output=True, check=True).stdout)
        except Exception as e: print('could not get the 3.5.0 page', e)
    if os.path.exists('shots/old-3.5.0.html') and os.path.getsize('shots/old-3.5.0.html') > 100000:
        c = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True); po = c.new_page(); po.on('pageerror', lambda e: errs.append('OLD ' + str(e)))
        po.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
        po.goto('file:///home/claude/game/shots/old-3.5.0.html'); po.wait_for_timeout(600); po.tap('[data-k="warrior"]'); po.wait_for_timeout(200)
        old = json.loads(po.evaluate("""(()=>{ P.level=26; P.maxFloor=16; P.kills=1500; P.bossKills=3; P.story.b={5:1,10:1,15:1}; P.story.e={1:1,2:1,7:1}; P.story.o={3:2}; P.story.s={b5:1,b10:1}; P.cnt.hoard=2; P.equip.weapon=makeItem(15,{rar:3,base:'sword'}); recalc(); checkFeats(); saveLocal();
          return JSON.stringify({save:localStorage.getItem(SAVE_KEY), key:SAVE_KEY, set:localStorage.getItem('emberdeep.settings'), ver:VERSION}); })()""")); c.close()
        ctx, page = boot(b, init=";try{if(!localStorage.getItem(%s)){localStorage.setItem(%s,%s);}}catch(e){}" % (json.dumps(old['key']), json.dumps(old['key']), json.dumps(old['save']))); ev = page.evaluate
        chk('old save (%s) loads: P.v 5, P.th not set' % old['ver'], ev("!!P && P.v===5 && P.th===undefined"), ev("P && [P.v, P.th]"))
        page.tap('[data-act="cont"]'); page.wait_for_timeout(400)
        ev("UI.tab='system'; renderPanel()"); page.tap('#pbody [data-k="feats"]'); load(page, ['hall', 'trophies']); page.wait_for_timeout(300)
        n = ev("[trophyCount(), __expectTrophies()]"); chk('old save: hall opens, trophies match its own records', n[0] == n[1] and n[0] >= 6 and (not (HALL and TRO) or ev("!!document.querySelector('.hall')")), n)
        page.screenshot(path='shots/reward-hall-oldsave.png'); ev("closeModal()")
        ev("const d=JSON.parse(localStorage.getItem(SAVE_KEY)); if(d&&typeof d==='object'){ delete d.story; delete d.cnt; delete d.feats; localStorage.setItem(SAVE_KEY, JSON.stringify(d)); window.__cut=1 }")
        if ev("window.__cut === 1"):
            page.reload(); page.wait_for_timeout(800); page.evaluate(BOT); page.evaluate(H); page.evaluate(ST); page.tap('[data-act="cont"]'); page.wait_for_timeout(300)
            ev("UI.tab='system'; renderPanel()"); page.tap('#pbody [data-k="feats"]'); load(page, ['hall', 'trophies']); page.wait_for_timeout(300)
            chk('a save with story, cnt and feats cut out: hall still opens', ev("!!UI.modal && UI.modal.kind==='feats' && (!!document.querySelector('.hall') || !!document.querySelector('.feat'))"), ev("trophyCount()"))
        else: print('save is not plain JSON: cut-field check skipped')
        ctx.close()
    # ---- 12. fallbacks: every scene file blocked
    ctx, page = boot(b, block='**/scene/**'); hero(page); ev = page.evaluate
    ev("__hero(26,'warrior'); P.codex={ember:1,storm:1}; P.relics=['storm',null,null]; P.note36=0; unlockCheck(true); enterCamp()"); page.wait_for_timeout(400)
    ev("__boon([{t:'stat',id:'fury'},{t:'stat',id:'glass'},{t:'power',id:'ember'}])"); page.wait_for_timeout(300); a1 = ev("__apics('#mcard')"); ev("closeModal()")
    n0 = len([u for u in page.reqs if '/icons.' in u])
    for i in range(10): ev("UI.cx='W'; openModal('codex'); closeModal()")
    page.wait_for_timeout(300); n1 = len([u for u in page.reqs if '/icons.' in u])
    ev("openModal('codex')"); a2 = ev("__apics('#mcard')"); ev("closeModal()")
    ev("const L=makeItem(24,{rar:3,base:'sword'}); P.inv.unshift(L); openPanel('bag'); openSheet(L.id)"); page.wait_for_timeout(200); a3 = ev("__apics('#card')"); ev("closeSheet()")
    ev("UI.tab='forge'; renderPanel()"); a4 = ev("__apics('#pbody')"); ev("UI.tab='chron'; P.story.e={1:1}; P.story.b={5:1}; UI.chOpen=0; renderPanel()"); a5 = ev("__apics('#pbody')")
    ev("UI.tab='system'; renderPanel()"); page.tap('#pbody [data-k="feats"]'); page.wait_for_timeout(600)
    f1 = ev("!document.querySelector('.hall') && document.querySelectorAll('#mcard .feat').length===FEATS.length"); ev("closeModal(); renderPanel()"); lbl = ev("document.querySelector('#pbody [data-k=feats]').textContent")
    ev("P.story.fin=1; openModal('fin',1)"); page.wait_for_timeout(400); fp = ev("!!document.querySelector('.finpic')"); ev("closeModal()")
    ev("__enter(3)"); page.wait_for_timeout(200); ev("echoFind({f:3,x:G.pl.x,y:G.pl.y,k:'echo'})"); lf = ev("!!document.querySelector('#toasts .tap .face')")
    ev("hurtPlayer(1e9,'phys',null,{aoe:1})"); page.wait_for_timeout(1600); ds = ev("$('death').classList.contains('scene') || !$('death').querySelector('.dscene').hidden")
    chk('files blocked: boon modal, Codex, card, Forge, Chronicle without pictures', a1 == 0 and a2 == 0 and a3 == 0 and a4 == 0 and a5 == 0, [a1, a2, a3, a4, a5])
    chk('files blocked: feats list, button back to "View feats"', f1 and lbl == 'View feats', lbl)
    chk('files blocked: no finale painting, no face on the echo hook, red death wash', not fp and not lf and not ds, [fp, lf, ds])
    chk('files blocked: at most one icons request while the Codex is drawn ten times', n1 - n0 <= 1, [n0, n1])
    page.screenshot(path='shots/reward-blocked-death.png'); ctx.close()
    if ICONS and FACES:
        ctx, page = boot(b, block='**/scene/icons.*'); hero(page); ev = page.evaluate
        ev("__hero(12,'warrior'); __enter(6)"); load(page, ['faces']); ev("echoFind({f:6,x:G.pl.x,y:G.pl.y,k:'echo'})"); page.wait_for_timeout(200)
        chk('icons blocked: faces still show', ev("!!document.querySelector('#toasts .tap .face')")); ctx.close()
    if HALL and TRO:
        ctx, page = boot(b, block='**/scene/trophies.*'); hero(page); ev = page.evaluate
        ev("__hero(12,'warrior'); P.kills=50; enterCamp(); UI.tab='system'; renderPanel()"); page.tap('#pbody [data-k="feats"]'); page.wait_for_timeout(800)
        chk('trophies blocked: the hall stays a list', ev("!document.querySelector('.hall') && document.querySelectorAll('#mcard .feat').length>0")); ctx.close()
    # missing keys, the pixel toggle
    ctx, page = boot(b); hero(page); ev = page.evaluate
    if ICONS:
        ev("__hero(26,'warrior'); enterCamp()"); load(page, ['icons', 'faces'])
        r = ev("(()=>{ const K=SCENE_SRC.icons.keys; delete K.r_ember; delete K.b_fury; delete K.st_pyre; return [relicPic('ember',40)===atlasPic('icons','cx_W',40), boonPic({t:'stat',id:'fury'},56)===atlasPic('icons','b_ember',56,'bpic'), setPic('pyre',36)==='', relicPic('ember',40)!=='']; })()")
        chk('a missing key falls back alone: slot emblem, plain ember, no crest', all(r), r)
        ev("P.codex={storm:1,widow:1}; P.relics=['storm',null,null]; UI.cx='W'; openModal('codex')"); page.wait_for_timeout(200); on = ev("__apics('#mcard')")
        ev("S.pixel=true; artReady(); renderModal()"); page.wait_for_timeout(300); off = ev("__apics('#mcard')")
        ev("closeModal(); const L=makeItem(24,{rar:3,base:'sword'}); P.inv.unshift(L); window.__L=L.id; openPanel('bag'); openSheet(L.id)"); page.wait_for_timeout(200); offc = ev("__apics('#card')"); ev("closeSheet(); $('panel').hidden=true")
        ev("UI.tab='system'; openPanel('system')"); page.wait_for_timeout(100); lbl = ev("document.querySelector('#pbody [data-k=feats]').textContent")
        ev("S.pixel=false; artReady(); UI.cx='W'; openModal('codex')"); page.wait_for_timeout(500); back = ev("__apics('#mcard')"); ev("closeModal()")
        chk('Classic pixel sprites: no pictures, "View feats"; off again: pictures back without a reload', on > 0 and off == 0 and offc == 0 and lbl == 'View feats' and back > 0, [on, off, offc, lbl, back])
        page.screenshot(path='shots/reward-pixel.png')
    ctx.close()
    # ---- 6. emblem and face sheets for the eye
    if ICONS or FACES:
        ctx, page = boot(b, 900, 1300); hero(page); ev = page.evaluate; load(page, ['icons', 'faces'])
        ev("""(()=>{ const d=document.createElement('div'); d.id='__sheet'; d.style.cssText='position:fixed;inset:0;z-index:99999;background:#3a3a3a;overflow:auto;padding:6px;display:flex;flex-wrap:wrap;align-content:flex-start;gap:2px;font:10px sans-serif;color:#ddd';
          const K=SCENE_SRC.icons?Object.keys(SCENE_SRC.icons.keys):[]; let h='';
          for(const k of K) h+=`<div style="width:86px;text-align:center">${atlasPic('icons',k,56)}<br>${k}</div>`;
          h+='<div style="width:100%;height:6px"></div>'; for(const k of K) h+=`<div style="width:42px;text-align:center">${atlasPic('icons',k,28)}</div>`;
          d.innerHTML=h; document.body.appendChild(d); })()"""); page.wait_for_timeout(300); page.screenshot(path='shots/reward-emblems.png')
        ev("""(()=>{ const d=$('__sheet'); const K=SCENE_SRC.faces?Object.keys(SCENE_SRC.faces.keys):[]; d.innerHTML=K.map(k=>`<div style="width:120px;text-align:center">${atlasPic('faces',k,96,'face')}<br>${k}</div>`).join('') + '<div style="width:100%"></div>' + K.map(k=>`<div style="width:44px">${atlasPic('faces',k,36,'face')}</div>`).join(''); })()""")
        page.wait_for_timeout(200); page.screenshot(path='shots/reward-faces.png'); ctx.close()
    b.close()
print('ERRORS', errs)
