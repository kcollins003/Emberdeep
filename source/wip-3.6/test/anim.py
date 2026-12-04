# 3.0: painted animation frames load per floor, play by state, leave bodies, and are let go when no longer used.
import sys
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True).new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto('file:///home/claude/game/web/index.html'); page.wait_for_timeout(1200); page.evaluate(BOT); page.evaluate(H); ev = page.evaluate
    page.click('[data-k="warrior"]'); page.wait_for_timeout(300); ev("__hero(8,'warrior'); recalc(); if(G.mode!=='camp') enterCamp(); __enter(3); hideLore&&hideLore()"); page.wait_for_timeout(1200)
    print('manifest', ev("Object.keys(ANIM_SRC).join(',')"), '| loaded on floor 3:', ev("Object.keys(ANIMS).filter(k=>ANIMS[k].ok).join(',')"), '| MB', ev("(animMem()/1e6).toFixed(1)"))
    # line up one of each Crypt creature beside the hero, asleep, and look at them idle
    ev("""(()=>{ const pl=G.pl; G.ens.forEach(e=>{ if(!e.boss) e.dead=true; }); G.ens=G.ens.filter(e=>!e.dead); window.__m={};
      ['rat','skel','archer','zombie','bat'].forEach((k,i)=>{ const e=spawnEnemy(k, pl.x-2.4+i*1.2, pl.y-1.3, 3, 0); e.aggro=false; e.hp=e.maxHp=1e6; e.face=1; e.mcd=99; e.cd=99; __m[k]=e; }); P.god=1; updateVis&&updateVis(); })()""")
    page.wait_for_timeout(1500); print('loaded:', ev("Object.keys(ANIMS).filter(k=>ANIMS[k].ok).join(',')"), '| acts now:', ev("Object.keys(__m).map(k=>k+':'+(animFor(__m[k].d)?(animPick(__m[k],animFor(__m[k].d),true),AN.act+AN.i):'four-pose')).join(' ')"))
    page.screenshot(path='shots/anim-idle.png')
    ev("for(const k in __m){ __m[k].windT=0.2; __m[k].lt=G.pl; } __m.archer.windT=0; __m.archer.aimT=0.1"); ev("G.paused=true"); page.wait_for_timeout(250); page.screenshot(path='shots/anim-windup.png')
    print('wind-up frames:', ev("Object.keys(__m).map(k=>{const A=animFor(__m[k].d); if(!A) return k+':-'; animPick(__m[k],A,true); return k+':'+AN.act+AN.i}).join(' ')"))
    ev("G.paused=false; for(const k in __m){ __m[k].windT=0; __m[k].aimT=0; }"); page.wait_for_timeout(120)
    # a hit, then deaths: bodies must appear and stay
    ev("for(const k in __m){ __m[k].flash=0.12; }"); page.wait_for_timeout(60); page.screenshot(path='shots/anim-hit.png')
    ev("for(const k in __m){ const e=__m[k]; e.hp=1; e.maxHp=10; damageEnemy(e,{phys:99999},{}); }")
    print('killed:', ev("Object.keys(__m).filter(k=>__m[k].dead).length"), 'bodies:', ev("FL.bodies.length"))
    page.wait_for_timeout(200); page.screenshot(path='shots/anim-death1.png'); page.wait_for_timeout(1500); page.screenshot(path='shots/anim-death2.png')
    print('bodies after 1.7s:', ev("FL.bodies.length"))
    # walking: let two skeletons chase
    ev("P.god=1; const a=spawnEnemy('skel',G.pl.x+3,G.pl.y+1.5,3,0), z=spawnEnemy('zombie',G.pl.x-3,G.pl.y+1.5,3,0); a.aggro=z.aggro=true; window.__w=[a,z]"); page.wait_for_timeout(700); page.screenshot(path='shots/anim-walk.png')
    print('walking acts:', ev("__w.map(e=>{const A=animFor(e.d); animPick(e,A,false); return AN.act+AN.i+(AN.j>=0?'>'+AN.j:'')}).join(' ')"))
    # the Bone King
    ev("__enter(5); hideLore&&hideLore()"); page.wait_for_timeout(1500)
    print('floor 5 loaded:', ev("Object.keys(ANIMS).filter(k=>ANIMS[k].ok).join(',')"), 'MB', ev("(animMem()/1e6).toFixed(1)"))
    ev("const B=G.boss; G.ens.forEach(e=>{ if(e!==B) e.dead=true; }); B.x=G.pl.x+2.2; B.y=G.pl.y-0.4; B.aggro=false; B.face=-1; updateVis&&updateVis()"); page.wait_for_timeout(500); page.screenshot(path='shots/anim-bk-idle.png')
    ev("G.boss.castAt=G.time"); page.wait_for_timeout(450); page.screenshot(path='shots/anim-bk-cast.png'); print('boss act mid-cast:', ev("(animPick(G.boss,animFor(G.boss.d),true),AN.act+AN.i)"))
    ev("G.boss.hp=1; damageEnemy(G.boss,{phys:9e9},{})"); page.wait_for_timeout(700); page.screenshot(path='shots/anim-bk-death1.png'); page.wait_for_timeout(2500); page.screenshot(path='shots/anim-bk-death2.png')
    print('boss dead:', ev("!G.boss||G.boss.dead"), 'bodies', ev("FL.bodies.length"))
    # two floors on, the Crypt sheets nobody used are let go; the toggle turns it all off
    ev("closeModal&&closeModal(); __enter(8); hideLore&&hideLore()"); page.wait_for_timeout(900); ev("__enter(9); hideLore&&hideLore()"); page.wait_for_timeout(900)
    print('floor 9 (Caverns) holds:', ev("Object.keys(ANIMS).join(',')"), 'MB', ev("(animMem()/1e6).toFixed(1)"))
    ev("S.still=true; animZone()"); print('four-pose toggle: sheets held', ev("Object.keys(ANIMS).length"), 'animFor', ev("animFor(MON.goblin)")); ev("S.still=false")
    print('ERR', errs, ev("typeof __errs")); b.close()
