# Keeper allies borrow the warrior's painted frames (tinted): they must load, pick frames and draw without errors
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); H = src.split("H = r'''")[1].split("'''")[0]; BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True).new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto('file:///home/claude/game/web/index.html'); page.wait_for_timeout(1200); page.evaluate(BOT); page.evaluate(H); ev = page.evaluate
    page.add_style_tag(content='#lore,#toasts{display:none!important}')
    page.click('[data-k="conjurer"]'); page.wait_for_timeout(300); ev("__hero(8,'conjurer'); recalc(); if(G.mode!=='camp') enterCamp(); __enter(3); hideLore&&hideLore()"); page.wait_for_timeout(600)
    ev("""()=>{ const pl=G.pl; S.auto=false; P.god=1; G.ens.forEach(e=>{e.dead=true}); G.ens=[]; ['tam','wren','odo'].forEach((k,i)=>{ if(ALLY[k]) summonAlly(k, pl.x-1.2+i*1.2, pl.y-1.3, {life:99, dmgM:1}); }); }""")
    page.wait_for_timeout(1800)
    print('allies', ev("G.allies.map(a=>a.kind+':'+(animFor(ALLY[a.kind])?'anim '+ALLY[a.kind]._ak:'four-pose')).join(' ')"))
    page.screenshot(path='shots/ally.png', clip={'x':45,'y':230,'width':300,'height':260})
    ev("const e=spawnEnemy('skel', G.pl.x+2.5, G.pl.y-1.3, 3, 0); e.hp=e.maxHp=1e6;"); page.wait_for_timeout(2500); page.screenshot(path='shots/ally2.png', clip={'x':45,'y':230,'width':300,'height':260})
    print('ERR', errs); b.close()
