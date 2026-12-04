import json
from playwright.sync_api import sync_playwright
src = open('test/story.py').read()
BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
H = src.split("H = r'''")[1].split("'''")[0]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    page = ctx.new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    page.add_init_script("window.__boons=true; try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(700)
    page.evaluate(BOT); page.evaluate(H); ev = page.evaluate
    page.click('[data-k="warrior"]'); page.wait_for_timeout(300)
    ev("__hero(9,'warrior'); P.maxFloor=20; unlockCheck(true); if(G.mode!=='camp') enterCamp(); UI.floor=9; openPanel('camp')"); page.wait_for_timeout(200)
    page.tap('[data-act="descend"]'); page.wait_for_timeout(400); page.screenshot(path='shots/boon-1.png')
    print('modal', ev("UI.modal&&UI.modal.kind"), 'opts', ev("JSON.stringify(UI.boon.opts)"), 'mode', ev("G.mode"))
    hp0 = ev("computeStats().maxHp"); d0 = ev("computeStats().dps")
    seen = {}
    for rnd in range(14):
        if not ev("!!UI.boon"):
            # walk the stairs: put the hero on them and press descend
            ev("G.ens.forEach(e=>{ if(e.boss) e.dead=true; }); G.boss=null; if(!G.map.stairs) G.map.stairs={x:G.pl.x,y:G.pl.y}; G.pl.x=G.map.stairs.x; G.pl.y=G.map.stairs.y; 0"); page.wait_for_timeout(250)
            ev("$('bDescend').hidden=false; $('bDescend').click()"); page.wait_for_timeout(350)
        if not ev("!!UI.boon"): print('no draft at', rnd, ev("G.floor"), ev("JSON.stringify(G.run.boons)")); break
        opts = json.loads(ev("JSON.stringify(UI.boon.opts)")); 
        for o in opts: seen[o['t']] = seen.get(o['t'],0)+1
        i = rnd % len(opts)
        if rnd == 3: page.tap('[data-act="mclose"]')
        else: page.tap(f'[data-act="boon"][data-i="{i}"]')
        page.wait_for_timeout(350)
    print('floor', ev("G.floor"), 'mode', ev("G.mode"), 'paused', ev("G.paused"), 'boons', ev("JSON.stringify(G.run.boons)"))
    print('offered kinds', seen, 'count', ev("boonCount()"), 'hp', hp0, '->', ev("G.st.maxHp"), 'dps', round(d0), '->', ev("Math.round(G.st.dps)"), 'flaskMax', ev("flaskMax()"), 'pw', ev("Object.keys(G.st.pw).join(',')"))
    ev("__fight(4)"); print('fight ok', ev("G.mode"), ev("JSON.stringify(__errs)"))
    ev("openPanel('hero')"); page.wait_for_timeout(250); page.screenshot(path='shots/boon-2.png')
    print('log', ev("JSON.stringify({bo:Object.keys(logS.bo||{}).length, bt:logS.bt, ch:logS.ch, first:logS.first})"))
    ev("closePanel(); enterCamp()"); print('after camp', ev("JSON.stringify(G.run&&G.run.boons)"), 'hp back', ev("computeStats().maxHp")==hp0)
    print('ERR', errs)
    try: b.close()
    except Exception: pass
