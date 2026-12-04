# 3.1: every animated creature loads, shows each act without error, dies into a body (or bursts), across all zones.
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True).new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto('file:///home/claude/game/web/index.html'); page.wait_for_timeout(1200); page.evaluate(BOT); page.evaluate(H); ev = page.evaluate
    page.click('[data-k="warrior"]'); page.wait_for_timeout(300); ev("__hero(8,'warrior'); recalc(); if(G.mode!=='camp') enterCamp(); __enter(3); hideLore&&hideLore()"); page.wait_for_timeout(800)
    keys = ev("Object.keys(MON)"); print('monster types', len(keys), '| animated bodies', ev("Object.keys(ANIM_SRC).length"))
    groups = [keys[i:i+6] for i in range(0, len(keys), 6)]
    for gi, g in enumerate(groups):
        ev("""(ks)=>{ const pl=G.pl; G.ens.forEach(e=>{ e.dead=true; }); G.ens=[]; FL.bodies=[]; window.__m={}; P.god=1; S.auto=false;
          ks.forEach((k,i)=>{ const e=spawnEnemy(k, pl.x-1.8+(i%3)*1.8, pl.y-1.6+Math.floor(i/3)*2.6, 3, 0); e.aggro=false; e.hp=e.maxHp=1e6; e.face=1; e.mcd=99; e.cd=99; e.fixed=false; __m[k]=e; animFor(e.d); }); updateVis&&updateVis(); }""", g)
        page.wait_for_timeout(1300)
        st = ev("Object.keys(__m).map(k=>k+':'+(animFor(__m[k].d)?(__m[k].d._an||__m[k].d._ak)+(__m[k].d._an?'*':__m[k].d._at?'~':''):'FOUR-POSE')).join(' ')"); print(' ', st)
        page.screenshot(path=f'shots/a2-{gi}-idle.png')
        ev("for(const k in __m){ const e=__m[k]; if(e.ai==='ranged') e.aimT=0.3; else if(e.ai==='charger') e.chargeT=0.3; else if(e.ai==='exploder') e.fuse=0.6; else { e.windT=0.3; } e.lt=G.pl; } G.paused=true"); page.wait_for_timeout(200); page.screenshot(path=f'shots/a2-{gi}-attack.png')
        ev("G.paused=false; for(const k in __m){ const e=__m[k]; e.windT=e.aimT=e.chargeT=e.fuse=0; e.castAt=G.time; }"); page.wait_for_timeout(180); page.screenshot(path=f'shots/a2-{gi}-cast.png')
        ev("for(const k in __m){ const e=__m[k]; e.hp=1; e.maxHp=10; damageEnemy(e,{phys:99999},{}); }"); page.wait_for_timeout(1500); page.screenshot(path=f'shots/a2-{gi}-dead.png')
        print('   dead', ev("Object.keys(__m).filter(k=>__m[k].dead).length"), 'bodies', ev("FL.bodies.length"), 'MB', ev("(animMem()/1e6).toFixed(1)"))
    print('ERR', errs, ev("typeof __errs")); b.close()
