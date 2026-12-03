# 2.9: the view is 30% closer, pulls back for a boss, and "Wider view" restores the old distance. Also the legendary slow beat and number merging.
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True).new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto('file:///home/claude/game/web/index.html'); page.wait_for_timeout(1200); page.evaluate(BOT); page.evaluate(H); ev = page.evaluate
    page.click('[data-k="warrior"]'); page.wait_for_timeout(300); ev("__hero(8,'warrior'); recalc(); if(G.mode!=='camp') enterCamp(); __enter(5); hideLore&&hideLore()"); page.wait_for_timeout(900)
    near = ev("[TS, TSB, TSC]"); print('near TS,TSB,TSC', near, 'ratio', round(near[0]/near[1], 2))
    ev("G.boss.aggro=true"); page.wait_for_timeout(1800); far = ev("TS"); print('boss TS', far); page.screenshot(path='shots/cam-boss.png')
    ev("G.boss.aggro=false"); page.wait_for_timeout(1800); print('back', ev("TS"))
    ev("S.far=true"); page.wait_for_timeout(1500); print('wider view TS', ev("TS"), 'heroY', ev("Math.round(heroSY/VH*100)")); ev("S.far=false"); page.wait_for_timeout(1500); print('heroY near', ev("Math.round(heroSY/VH*100)"))
    ev("S.pixel=true"); page.wait_for_timeout(600); print('pixel TS', ev("TS"), 'mult of 8', ev("TS%8===0"), 'body.art', ev("document.body.classList.contains('art')")); ev("artReady()"); page.wait_for_timeout(300); print('body.art after toggle', ev("document.body.classList.contains('art')")); page.screenshot(path='shots/cam-pixel.png'); ev("S.pixel=false; artReady()"); page.wait_for_timeout(300)
    ev("G.nums.length=0; num(5,5,10,'#fff'); num(5.1,5,15,'#fff'); num(5,5,7,'#fff',true)"); print('nums merged', ev("JSON.stringify(G.nums.map(n=>n.txt))"))
    ev("FL.slowT=0; dropItem(G.pl.x+1,G.pl.y,makeItem(10,{rar:3}))"); print('legendary slow', ev("FL.slowT")); ev("FL.slowT=0; dropItem(G.pl.x+1,G.pl.y,makeItem(10,{rar:1}))"); print('magic slow', ev("FL.slowT"))
    page.wait_for_timeout(500); page.screenshot(path='shots/cam-drop.png')
    ev("const e=G.ens.find(e=>!e.dead&&!e.boss)||spawnEnemy('bat',G.pl.x+1.5,G.pl.y,5,0); const bt=spawnEnemy('bat',G.pl.x-1.2,G.pl.y-0.5,5,0), sp=spawnEnemy('spider',G.pl.x+1.2,G.pl.y+0.6,5,0); bt.aggro=sp.aggro=false; window.__b=bt"); page.wait_for_timeout(400)
    print('bat rim', ev("(()=>{const f=artFor(__b.d,0,false); return f?!!artRim(f):null})()"), 'goblin rim', ev("(()=>{const d=MON.goblin||null; if(!d) return 'n/a'; const f=artFor(d,0,false); return f?!!artRim(f):null})()")); page.screenshot(path='shots/cam-rim.png')
    print('ERR', errs, ev("typeof __errs")); b.close()
