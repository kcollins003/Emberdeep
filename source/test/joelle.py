# Joelle's feedback (3.4.1): mana back on basic hits and fast out of a fight, shrine timers wait for fighting, barrels can be aimed at, explosive barrels have a fuse, points can be undone, tutorial card stands out
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); H = src.split("H = r'''")[1].split("'''")[0]; BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True).new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto('file:///home/claude/game/web/index.html'); page.wait_for_timeout(1200); ev = page.evaluate
    page.click('[data-k="sorcerer"]'); page.wait_for_timeout(1500); page.screenshot(path='shots/j-tut.png'); print('tutorial showing', ev("!$('tut').hidden"), 'bg', ev("getComputedStyle($('tut')).backgroundColor"))
    page.evaluate(BOT); page.evaluate(H)
    ev("__hero(6,'sorcerer'); recalc(); if(G.mode!=='camp') enterCamp(); __enter(3); hideLore&&hideLore(); G.tut=null; tutHide()"); page.wait_for_timeout(500)
    ev("S.auto=false; P.god=1; G.ens.forEach(e=>{e.dead=true}); G.ens=[]")
    # mana: out of a fight it refills fast
    ev("G.pl.mp=0; G.pl.ooc=10"); page.wait_for_timeout(1000); fast = ev("G.pl.mp"); ev("G.pl.mp=0; G.pl.ooc=0"); page.wait_for_timeout(1000); slow = ev("G.pl.mp"); print('mana per second out of a fight', round(fast,1), 'in a fight', round(slow,1), 'of', ev("G.st.maxMp"))
    r = ev("()=>{ const e=spawnEnemy('skel',G.pl.x+1,G.pl.y,3,0); e.hp=e.maxHp=1e6; G.pl.mp=0; playerHit(e,1,{basic:1}); const m=G.pl.mp; e.dead=true; return m; }"); print('mana from one basic hit', round(r,1))
    # shrine: timer stands still out of a fight
    ev("setBuff('power',60); G.pl.ooc=10"); page.wait_for_timeout(1200); a = ev("G.pl.buffs.power.t"); ev("G.pl.ooc=0"); page.wait_for_timeout(1200); c = ev("G.pl.buffs.power.t"); print('shrine left after 1.2s idle', round(a,1), 'then 1.2s fighting', round(c,1))
    # barrels: a staff aims at a plain barrel with nothing to fight; an explosive one hisses first
    ev("()=>{ const pl=G.pl; G.props=G.props.filter(p=>p.k!=='barrel'&&p.k!=='tnt'); window.__b1={k:'barrel',x:pl.x+2.5,y:pl.y}; window.__b2={k:'tnt',x:pl.x-3,y:pl.y}; G.props.push(__b1,__b2); S.auto=true; }"); page.wait_for_timeout(1500)
    print('plain barrel broken by auto-aim', ev("__b1.gone===true"), '| tnt untouched', ev("!__b2.gone"))
    ev("S.auto=false; input.attack=true"); page.wait_for_timeout(700); print('tnt lit', ev("!!__b2.fuse"), 'still standing', ev("!__b2.gone"), 'warning ring', ev("G.zones.some(z=>z.safe)")); page.screenshot(path='shots/j-tnt.png'); page.wait_for_timeout(1100); ev("input.attack=false"); print('tnt gone', ev("__b2.gone===true"))
    # undo
    ev("enterCamp(); P.pts=10; openPanel('hero')"); page.wait_for_timeout(300); s0 = ev("P.attr.str"); page.click('[data-act="attr"][data-k="str"][data-n="5"]'); page.wait_for_timeout(200); s1 = ev("P.attr.str"); page.click('[data-act="attrundo"]'); page.wait_for_timeout(200); print('str', s0, '->', s1, '-> undo', ev("P.attr.str"), 'points', ev("P.pts"))
    page.screenshot(path='shots/j-hero.png'); print('foot padding', ev("getComputedStyle($('pfoot')).paddingBottom+' '+getComputedStyle($('pfoot')).paddingLeft"))
    print('ERR', errs); b.close()
