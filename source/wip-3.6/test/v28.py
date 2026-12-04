from playwright.sync_api import sync_playwright
src = open('test/story.py').read()
BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
H = src.split("H = r'''")[1].split("'''")[0]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True).new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(1200); page.screenshot(path='shots/v28-title-new.png')
    page.evaluate(BOT); page.evaluate(H); ev = page.evaluate
    page.click('[data-k="warrior"]'); page.wait_for_timeout(300)
    ev("__hero(8,'warrior'); P.equip.helm=null; P.equip.gloves=makeItem(24,{rar:2,base:'gloves'}); P.equip.chest=makeItem(4,{rar:1,base:'chest'}); P.equip.boots=makeItem(30,{rar:3,base:'boots'}); recalc(); if(G.mode!=='camp') enterCamp(); openPanel('bag')"); page.wait_for_timeout(400)
    print('look', ev("JSON.stringify(heroLook())")); page.screenshot(path='shots/v28-bag.png')
    ev("openPanel('skills')"); page.wait_for_timeout(200); print('first school', ev("document.querySelector('#pbody .slab b').textContent"))
    ev("closePanel(); __enter(8)"); ev("hideLore&&hideLore(); const h=G.haz.find(z=>z.k==='spike'); if(h){ G.pl.x=h.x+1.2; G.pl.y=h.y; } window.__hz=!!h; G.ens.forEach(e=>e.dead=true); updateVis&&updateVis()"); page.wait_for_timeout(300)
    for i in range(3): page.wait_for_timeout(900); page.screenshot(path=f'shots/v28-trap{i}.png')
    print('spike on floor', ev("__hz"), 'haz kinds', ev("JSON.stringify([...new Set(G.haz.map(h=>h.k))])"))
    ev("saveLocal()"); page.reload(); page.wait_for_timeout(1200); page.screenshot(path='shots/v28-title.png')
    print('ERR', errs, ev("typeof __errs"))
    b.close()
