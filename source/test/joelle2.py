# Joelle round 2 (3.5.0): the Chronicle says what it is and notes are signed; the camp says what it is for; the Camp button warns the floor starts over.
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); H = src.split("H = r'''")[1].split("'''")[0]; BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True).new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto('file:///home/claude/game/web/index.html'); page.wait_for_timeout(1200); ev = page.evaluate
    page.click('[data-k="warrior"]'); page.wait_for_timeout(600); page.evaluate(BOT); page.evaluate(H)
    ev("__hero(8,'warrior'); recalc(); if(G.mode!=='camp') enterCamp(); hideLore&&hideLore()"); page.wait_for_timeout(400)
    ev("P.maxFloor=6; for(const f in ECHOES){ if(+f<=4) P.story.e[f]=1; }")
    print('camp explainer', ev("(()=>{UI.tab='camp'; openPanel&&openPanel('camp'); const e=document.querySelector('.campwhy'); return e?e.textContent.slice(0,90):'MISSING'})()")); page.wait_for_timeout(300); page.screenshot(path='shots/j2-camp.png')
    print('chronicle intro', ev("(()=>{const d=document.createElement('div'); d.innerHTML=chronHTML(); const e=d.querySelector('.campwhy'), s=d.querySelectorAll('.sig'); return (e?e.textContent.slice(0,80):'MISSING')+' | signed notes '+s.length+' | first '+(s[0]?s[0].textContent:'')})()"))
    ev("UI.tab='chron'; openPanel&&openPanel('chron')"); page.wait_for_timeout(300); page.screenshot(path='shots/j2-chron.png')
    print('ERR', errs)
