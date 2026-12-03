from playwright.sync_api import sync_playwright
src = open('test/story.py').read()
BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
H = src.split("H = r'''")[1].split("'''")[0]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True).new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(700)
    page.evaluate(BOT); page.evaluate(H); ev = page.evaluate
    page.click('[data-k="warrior"]'); page.wait_for_timeout(300)
    for o in ['warrior','sorcerer']:
        ev(f"__hero(14,'{o}'); if(G.mode!=='camp') enterCamp(); openPanel('bag')"); page.wait_for_timeout(300)
        u1 = ev("heroDollURL()"); page.screenshot(path=f'shots/doll-{o}-1.png')
        ev("P.equip.weapon=makeItem(20,{rar:3,base:'axe'}); P.equip.chest=makeItem(22,{rar:3,base:'chest'}); P.equip.offhand=makeItem(20,{rar:2,base:'shield'}); P.equip.helm=null; recalc(); renderPanel()"); page.wait_for_timeout(300)
        u2 = ev("heroDollURL()"); page.screenshot(path=f'shots/doll-{o}-2.png')
        print(o, 'has doll', bool(u1), 'changes with gear', u1 != u2, 'in bag', ev("!!document.querySelector('#pbody .doll img')"))
        ev("openPanel('hero')"); page.wait_for_timeout(200); print('  in hero tab', ev("!!document.querySelector('#pbody .doll img')"))
    ev("S.pixel=true; renderPanel()"); page.wait_for_timeout(200); print('pixel fallback', bool(ev("heroDollURL()"))); 
    print('ERR', errs); b.close()
