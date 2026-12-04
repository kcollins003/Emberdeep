import sys
from playwright.sync_api import sync_playwright
exec(open('test/run.py').read().split("def main")[0])
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width':390,'height':844}).new_page()
    errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}"); page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(500); page.evaluate(BOT)
    page.click('[data-k="sorcerer"]'); page.wait_for_timeout(200)
    for i in range(6):
        log=page.evaluate('__bot(120)')
        print(i, page.evaluate("JSON.stringify({mode:G.mode,paused:G.paused,f:G.floor,pl:G.pl&&[G.pl.x.toFixed(1),G.pl.y.toFixed(1),Math.round(G.pl.hp)],ens:G.ens.length,stairs:G.map.stairs,inp:input, time:G.time.toFixed(0)})"), log['errs'][-1:] )
    print(errs)
    b.close()
