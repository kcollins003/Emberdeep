# 3.2: every boss animates through idle, wind-up, cast, walk and death and leaves a body; variant monsters use their own bodies; painted echo, frozen keeper and wisp draw.
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True).new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto('file:///home/claude/game/web/index.html'); page.wait_for_timeout(1200); page.evaluate(BOT); page.evaluate(H); ev = page.evaluate
    page.add_style_tag(content='#lore,#toasts{display:none!important}'); page.click('[data-k="warrior"]'); page.wait_for_timeout(300); ev("__hero(8,'warrior'); recalc(); if(G.mode!=='camp') enterCamp(); __enter(3); hideLore&&hideLore()"); page.wait_for_timeout(800)
    print('version', ev("VERSION"), 'own', ev("Object.keys(ANIM_SRC).filter(k=>ANIM_SRC[k].own).join(',')"))
    for f in (5, 10, 15, 20, 'fin'):
        ev("""(f)=>{ const pl=G.pl; G.ens.forEach(e=>{e.dead=true}); G.ens=[]; FL.bodies=[]; P.god=1; S.auto=false; spawnBoss(f==='fin'?LAST_FLOOR:f, pl.x+1.2, pl.y-0.6); const e=G.boss; e.aggro=false; e.hp=e.maxHp=1e6; e.cd=99; e.mcd=99; e.face=-1; window.__b=e; animFor(e.d); updateVis&&updateVis(); }""", f)
        page.wait_for_timeout(1500); nm = ev("__b.name"); A = ev("(()=>{const A=animFor(__b.d); return A? (__b.d._an||__b.d._ak)+' acts '+Object.keys(ANIM_SRC[__b.d._an||__b.d._ak].acts).join('/') : 'FOUR-POSE'})()"); print(nm, '|', A)
        tag = str(f); page.screenshot(path=f'shots/a3-{tag}-idle.png')
        ev("__b.atkAt=G.time"); page.wait_for_timeout(260); page.screenshot(path=f'shots/a3-{tag}-atk.png')
        ev("__b.castAt=G.time"); page.wait_for_timeout(450); page.screenshot(path=f'shots/a3-{tag}-cast.png')
        ev("__b.hp=1; __b.maxHp=10; damageEnemy(__b,{phys:99999},{})"); page.wait_for_timeout(500); page.screenshot(path=f'shots/a3-{tag}-dying.png'); page.wait_for_timeout(1600); page.screenshot(path=f'shots/a3-{tag}-dead.png')
        print('   dead', ev("__b.dead"), 'bodies', ev("FL.bodies.length"), 'keep', ev("FL.bodies.map(b=>b.keep?1:0).join('')"))
        ev("G.boss=null; G.mode==='play'||0"); ev("document.querySelectorAll('.modal,.sheet').length")
    # props and the wisp
    ev("""()=>{ const pl=G.pl; FL.bodies=[]; G.ens.forEach(e=>{e.dead=true}); G.ens=[]; G.props.push({k:'echo',x:pl.x-1.5,y:pl.y-1.2},{k:'statue',x:pl.x,y:pl.y-1.4},{k:'captive',x:pl.x+1.5,y:pl.y-1.2}); }""")
    page.wait_for_timeout(500); page.screenshot(path='shots/a3-props.png')
    print('pics', ev("[!!pic('p_echo'),!!pic('p_statue'),!!artImg('wisp',1)].join(',')"))
    print('ERR', errs); b.close()
