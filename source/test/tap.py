from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = br.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True).new_page(); errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}"); page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(400)
    page.tap('[data-k="sorcerer"]'); page.wait_for_timeout(200); page.tap('[data-act="descend"]'); page.wait_for_timeout(300)
    page.tap('#sk0'); page.wait_for_timeout(100)
    print('skill tap cd', page.evaluate("G.pl.cds.fireball"), 'projs', page.evaluate("G.projs.length"))
    f0=page.evaluate("G.pl.flask"); page.evaluate("G.pl.hp=10"); page.tap('#bFlask'); page.wait_for_timeout(100); print('flask', f0, '->', page.evaluate("G.pl.flask"))
    print(errs); br.close()
