# elite badges: every affix has a painted badge and they draw over an elite's name
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); H = src.split("H = r'''")[1].split("'''")[0]; BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True).new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto('file:///home/claude/game/web/index.html'); page.wait_for_timeout(1200); page.evaluate(BOT); page.evaluate(H); ev = page.evaluate
    page.add_style_tag(content='#lore,#toasts{display:none!important}')
    page.click('[data-k="warrior"]'); page.wait_for_timeout(300); ev("__hero(8,'warrior'); recalc(); if(G.mode!=='camp') enterCamp(); __enter(3); hideLore&&hideLore()"); page.wait_for_timeout(600)
    print('badges', ev("Object.keys(ELITE_MODS).map(m=>m+':'+(pic('m_'+m)?1:0)).join(' ')"))
    ev("""()=>{ const pl=G.pl; S.auto=false; P.god=1; G.ens.forEach(e=>{e.dead=true}); G.ens=[]; const ks=Object.keys(ELITE_MODS); [[-1.6,-1.2,[0,1,2]],[0,-1.6,[3,4,5]],[1.6,-1.2,[6,7,8]]].forEach(([dx,dy,m],i)=>{ const e=spawnEnemy(['skel','goblin','zombie'][i], pl.x+dx, pl.y+dy, 3, 2); e.mods=m.map(q=>ks[q]); e.elite=e.elite||2; e.aggro=false; e.cd=99; e.spd=0; e.name=e.name||'Elite'; }); updateVis&&updateVis(); }""")
    page.wait_for_timeout(900); page.screenshot(path='shots/elite.png', clip={'x':0,'y':200,'width':390,'height':300})
    print('ERR', errs); b.close()
