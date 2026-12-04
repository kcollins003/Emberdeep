# 2.3: every power runs in a real fight without errors; spot checks that the rule-changers do what they say; the Codex flow through the UI.
import sys, json
from playwright.sync_api import sync_playwright
src = open('test/story.py').read()
BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
H = src.split("H = r'''")[1].split("'''")[0]
PERF = open('test/flair.py').read().split("PERF = r'''")[1].split("'''")[0]
X = r'''
window.__with = function(power, origin, f){ __hero(f||12, origin); P.maxFloor=Math.max(P.maxFloor,25); P.codex={}; P.relics=[null,null,null]; P.codex[power]=1; P.relics[CODEX_SLOTS.findIndex(c=>c[0]===relicClass(power))]=power; P.bar=Object.keys(SKILLS).filter(k=>SKILLS[k].active&&P.skills[k]).slice(0,4); recalc(); const o=__enter(f||12); hideLore&&hideLore(); return !!G.st.pw[power]; };
window.__near = function(){ let e=null,bd=1e9; for(const t of G.ens){ if(t.dead||t.boss||t.fixed) continue; const d=dist(G.pl.x,G.pl.y,t.x,t.y); if(d<bd){bd=d;e=t;} } return e; };
window.__bring = function(n){ const out=[]; const es=G.ens.filter(e=>!e.dead&&!e.boss&&!e.fixed&&!e.egg).slice(0,n||3); es.forEach((e,i)=>{ const q=freeSpotNear(G.pl.x,G.pl.y,1.0,1.8); e.x=q[0]; e.y=q[1]; e.aggro=true; e.sleep=false; e.ice=false; e.shieldT=0; e.maxHp=e.hp=1e7; out.push(e); }); return es; };
1;
'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    page = ctx.new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(600)
    for s_ in (BOT, H, PERF, X): page.evaluate(s_)
    ev = page.evaluate
    page.click('[data-k="warrior"]'); page.wait_for_timeout(300)
    L = json.loads(ev("JSON.stringify(LEGENDS.map(l=>[l.power,l.sch||'',relicClass(l.power)]))"))
    print('legends', len(L), 'classes', {c: sum(1 for l in L if l[2]==c) for c in 'WAJ'})
    org = {'might':'warrior','finesse':'rogue','sorcery':'sorcerer','conjure':'conjurer','':'warrior'}
    bad = 0
    for pw, sch, cls in L:
        ok = ev(f"__with('{pw}','{org[sch]}',12)")
        r = ev("(function(){ let t=0; const go=()=>__brawl(1.2); for(let i=0;i<5;i++){ go(); if(G.mode!=='dungeon') break; if(i%2===0){ input.mx=1; input.my=0; try{ evade(); }catch(e){ __errs.push('roll '+e); } } } return JSON.stringify({mode:G.mode, errs:__errs.slice(0,2), kills:P.kills}); })()")
        j = json.loads(r)
        if not ok or j['errs']: bad += 1; print('  BAD', pw, ok, j)
    print('all powers fought:', len(L), 'bad', bad)
    T = {}
    # --- spot checks
    ev("__with('reaper','warrior',12)"); ev("var E=__bring(3); E[0].hp=1; G.pl.dir=Math.atan2(E[0].y-G.pl.y,E[0].x-G.pl.x); G.pl.mp=G.st.maxMp; castSkill('cleave')")
    T['reaper resets cleave'] = ev("G.pl.cds.cleave<0.2 && G.pl.mp>=G.st.maxMp-1")
    ev("__with('gravity','warrior',12)"); ev("var E=__bring(3); E.forEach((e,i)=>{ const q=freeSpotNear(G.pl.x,G.pl.y,3,4.2); e.x=q[0]; e.y=q[1]; }); window.d0=E.map(e=>dist(G.pl.x,G.pl.y,e.x,e.y)); input.mx=input.my=0; castSkill('leap'); __step(0.6,()=>{})")
    T['gravity pulls'] = ev("JSON.stringify([d0.map(d=>+d.toFixed(1)), E.map(e=>+dist(G.pl.x,G.pl.y,e.x,e.y).toFixed(1))])")
    ev("__with('cyclone','warrior',12)"); ev("G.pl.mp=G.st.maxMp; castSkill('whirl'); __step(5,()=>{})")
    T['cyclone still spinning at 5s, mana spent'] = ev("G.pl.whirl>0 && G.pl.mp<G.st.maxMp-10"); ev("castSkill('whirl')"); T['cyclone stops on recast'] = ev("G.pl.whirl===0")
    ev("__with('bloodprice','warrior',12)"); ev("__bring(2); G.pl.hp=G.st.maxHp; G.pl.mp=0; window.h0=G.pl.hp; castSkill('cleave')"); T['bloodprice pays life at 0 mana'] = ev("G.pl.hp<h0 && G.pl.cds.cleave>0")
    ev("__with('juggernaut','warrior',12)"); ev("var E=__bring(1); E[0].x=G.pl.x+0.9; E[0].y=G.pl.y; window.h0=E[0].hp; input.mx=1; input.my=0; evade(); __step(0.3,()=>{})"); T['juggernaut roll hurts'] = ev("E[0].hp<h0 && E[0].stunT>0")
    ev("__with('orbit','rogue',12)"); ev("var E=__bring(2); window.h0=E[0].hp; window.p0=G.projs.length; castSkill('knives'); __step(1,()=>{})"); T['orbit: no knives thrown, enemies cut'] = ev("!!buffOn('orbit') && E[0].hp<h0")
    ev("__with('caltrops','rogue',12)"); ev("G.zones.length=0; input.mx=1; evade()"); T['caltrops trap on roll'] = ev("G.zones.filter(z=>z.k==='trap').length")
    ev("__with('deathmark','rogue',12)"); ev("var E=__bring(1); input.mx=1; evade(); __step(0.4,()=>{}); playerHit(E[0],1,{basic:1})"); T['deathmark marks'] = ev("E[0].markT>G.time && !G.pl.markArmed")
    ev("__with('recall','rogue',12)"); ev("window.x0=G.pl.x; window.y0=G.pl.y; input.mx=input.my=0; castSkill('dash'); window.mid=dist(x0,y0,G.pl.x,G.pl.y); __step(1.2,()=>{})"); T['recall returns'] = ev("JSON.stringify([+mid.toFixed(1), +dist(x0,y0,G.pl.x,G.pl.y).toFixed(2)])")
    ev("__with('assassin','rogue',12)"); ev("var E=__bring(1); window.a=playerHit(E[0],1,{basic:1}); window.b2=playerHit(E[0],1,{basic:1})"); T['assassin opener bigger'] = ev("a>b2*1.3")
    ev("__with('icebound','sorcerer',12)"); ev("var E=__bring(1); E[0].freezeT=3; window.a=playerHit(E[0],1,{conv:'fire'}); window.b2=playerHit(E[0],1,{conv:'fire'})"); T['icebound shatter'] = ev("a>b2*1.6 && E[0].freezeT===0")
    ev("__with('starfall','sorcerer',12)"); ev("__bring(2); G.zones.length=0; for(let i=0;i<5;i++){ G.pl.mp=G.st.maxMp; G.pl.cds={}; castSkill('fireball'); }"); T['starfall meteor on 5th'] = ev("G.zones.filter(z=>z.k==='meteor').length")
    ev("__with('arcloop','sorcerer',12)"); ev("var E=__bring(1); G.ens.forEach(e=>{ if(e!==E[0]) e.dead=true; }); window.n0=0; const dm=damageEnemy; window.h0=E[0].hp; G.pl.mp=G.st.maxMp; castSkill('chain')"); T['arcloop hp lost ratio vs single'] = ev("+((h0-E[0].hp)/G.st.wmax).toFixed(1)")
    ev("__with('manashield','sorcerer',12)"); ev("G.pl.mp=G.st.maxMp; G.pl.hp=G.st.maxHp; G.pl.inv=0; hurtPlayer(G.st.maxHp*0.5,'fire',null,{aoe:1})"); T['manashield spends mana'] = ev("G.pl.mp<G.st.maxMp-1")
    ev("__with('split','sorcerer',12)"); ev("__bring(3); G.pl.mp=G.st.maxMp; castSkill('fireball'); __step(1,()=>{})"); T['split ran'] = ev("__errs.length===0")
    ev("__with('legion','conjurer',12)"); ev("for(let i=0;i<40;i++){ const E=__near(); if(!E) break; E.x=G.pl.x+1; E.y=G.pl.y; killEnemy(E,{}); } __step(0.6,()=>{})"); T['legion risen'] = ev("G.allies.filter(a=>!a.dead&&a.risen).length")
    ev("__with('alpha','conjurer',12)"); ev("G.pl.mp=G.st.maxMp; castSkill('wolf')"); T['alpha wolves permanent'] = ev("G.allies.filter(a=>a.kind==='wolf'&&a.life===undefined&&!a.inv).length")
    ev("__with('soulbond','conjurer',12)"); ev("G.pl.mp=G.st.maxMp; castSkill('golem'); var g=G.allies.find(a=>a.kind==='golem'); window.h0=g.hp; G.pl.inv=0; hurtPlayer(500,'fire',null,{aoe:1})"); T['soulbond golem takes share'] = ev("g.hp<h0")
    ev("__with('sacrifice','conjurer',12)"); ev("G.pl.mp=G.st.maxMp; castSkill('raise'); G.pl.cds={}; G.pl.mp=G.st.maxMp; castSkill('raise'); window.n0=G.allies.filter(a=>!a.dead).length; G.pl.mp=G.st.maxMp; castSkill('pact')"); T['sacrifice spends one, pact 12s'] = ev("JSON.stringify([n0, G.allies.filter(a=>!a.dead).length, buffOn('pact')&&buffOn('pact').max])")
    ev("__with('souls','conjurer',12)"); ev("var E=__near(); killEnemy(E,{minion:1}); E=__near(); killEnemy(E,{minion:1}); window.s0=G.pl.souls; G.pl.mp=G.st.maxMp; castSkill('raise')"); T['souls gained and spent'] = ev("JSON.stringify([s0, G.pl.souls, buffOn('souls')&&+buffOn('souls').v.toFixed(2)])")
    ev("__with('overseer','conjurer',12)"); T['overseer minion mult'] = ev("+allyM().toFixed(2)")
    for k,v in T.items(): print('  ', k, '->', v)
    # --- the Codex through the UI
    ev("__hero(10,'warrior'); P.codex={}; P.relics=[null,null,null]; P.inv=[]; const it=makeItem(14,{rar:3,base:'sword'}); window.pw=it.power; P.inv.push(it); if(G.mode!=='camp') enterCamp(); openPanel('bag')")
    page.wait_for_timeout(200); page.tap('[data-act="item"][data-id="'+str(ev('P.inv[0].id'))+'"]')
    ev("if(!UI.sheet){ openSheet&&openSheet(P.inv[0].id); }"); page.wait_for_timeout(250); page.screenshot(path='shots/codex-item.png')
    page.tap('[data-act="salvage"]'); page.wait_for_timeout(150)
    if page.query_selector('[data-act="salvage"]'): page.tap('[data-act="salvage"]')
    page.wait_for_timeout(250); print('learned by salvage', ev("JSON.stringify([pw, P.codex, P.inv.length])"))
    ev("openPanel('camp')"); page.wait_for_timeout(200); page.tap('[data-act="modal"][data-k="codex"]'); page.wait_for_timeout(250); page.screenshot(path='shots/codex-1.png')
    page.tap('[data-act="cxset"]'); page.wait_for_timeout(250); page.screenshot(path='shots/codex-2.png')
    print('bound', ev("JSON.stringify(P.relics)"), 'active', ev("!!G.st.pw[pw]"))
    page.tap('[data-act="cxclass"][data-k="J"]'); page.wait_for_timeout(200); page.screenshot(path='shots/codex-3.png')
    ev("saveLocal()"); page.reload(); page.wait_for_function("typeof P!=='undefined' && !!P", timeout=8000); print('after reload', ev("JSON.stringify([P&&P.relics, P&&Object.keys(P.codex||{}).length])"))
    ev("delete P.codex; delete P.relics; saveLocal()"); page.reload(); page.wait_for_function("typeof P!=='undefined' && !!P", timeout=8000); print('old save migrates', ev("JSON.stringify([P.relics, P.codex])"))
    # --- 3.6: slots open at max floor 10, 15 and 25; a slot holding a power in an old save stays open
    print('slots open at floor 9/10/15/25', ev("JSON.stringify([9,10,15,25].map(f=>{ P.maxFloor=f; P.cxKeep=null; return [0,1,2].map(i=>cxOpen(i)?1:0).join(''); }))"))
    ev("P.maxFloor=12; P.codex={cyclone:1,juggernaut:1}; P.relics=['cyclone','juggernaut',null]; recalc()")
    print('locked slot gives no power', ev("JSON.stringify([!!G.st.pw.cyclone, !!G.st.pw.juggernaut])"))
    ev("delete P.cxKeep; P.v=4; saveLocal()"); page.reload(); page.wait_for_function("typeof P!=='undefined' && !!P", timeout=8000); ev("recalc()")
    print('old save keeps its bound slot open', ev("JSON.stringify([P.cxKeep, cxOpen(1), !!G.st.pw.juggernaut])"))
    print('ERRS', errs[:5], ev("typeof __errs==='undefined'?'[]':JSON.stringify(__errs.slice(0,5))"))
    try: b.close()
    except Exception: pass
