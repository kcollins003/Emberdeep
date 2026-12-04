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
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(600)
    page.evaluate(BOT); page.evaluate(H); ev = page.evaluate
    page.click('[data-k="warrior"]'); page.wait_for_timeout(300)
    ev("__hero(6)"); ev("__enter(6)")
    # drive the real frame loop so logTick runs, with the bot steering
    ev("window.__iv=setInterval(()=>{ if(G.mode!=='dungeon'||G.paused) return; const pl=G.pl, st=G.st; if(pl.hp<st.maxHp*0.4) useFlask(); let e=null,bd=1e9; for(const t of G.ens){ if(t.dead) continue; const d=dist(pl.x,pl.y,t.x,t.y); if(d<bd){bd=d;e=t;} } if(!e) return; if(bd<2){ input.mx=input.my=0; input.attack=true; for(const id of P.bar) if(id) castSkill(id);} else { const v=__bfsStep(e.x,e.y), l=Math.hypot(v[0],v[1])||1; input.mx=v[0]/l; input.my=v[1]/l; } },50)")
    page.wait_for_timeout(9000)
    print('live', ev("JSON.stringify({play:+logS.play.toFixed(1),runs:logS.runs,casts:logS.casts,hits:logS.hits,end:logS.end,hurt:Object.keys(logS.hurt).length,kills:logS.kills})"))
    ev("G.pl.hp=1; G.slain='a Test Rat'; hurtPlayer(99999,'phys',null,{raw:99999,by:'a test blow'})"); page.wait_for_timeout(400)
    print('death', ev("JSON.stringify({deaths:logS.deaths,dc:logS.dc,mode:G.mode})"))
    ev("clearInterval(__iv); if(G.mode==='dead'){ $('bRise')&&$('bRise').click(); }"); page.wait_for_timeout(500)
    ev("if(G.mode!=='camp') enterCamp(); openPanel('system')"); page.wait_for_timeout(300); page.screenshot(path='shots/log-system.png')
    page.tap('[data-act="modal"][data-k="playlog"]'); page.wait_for_timeout(300); page.screenshot(path='shots/log-modal.png')
    ex = json.loads(ev("$('logTxt').value")); print('export ok', ex['emberdeepLog'], ex['ver'], 'sittings', len(ex['s']), 'summary', json.dumps(ex['summary'])[:420], 'bytes', len(json.dumps(ex)))
    page.tap('[data-act="mclose"]'); page.wait_for_timeout(200)
    print('stored', ev("!!localStorage.getItem('emberdeep.log')"))
    page.tap('[data-act="toggle"][data-k="log"]'); page.wait_for_timeout(200)
    c0 = ev("logS.camp"); page.wait_for_timeout(800); print('off stops', ev("logOn()"), c0 == ev("logS.camp"), 'setting saved', ev("JSON.parse(localStorage.getItem('emberdeep.settings')).log"))
    page.tap('[data-act="toggle"][data-k="log"]'); page.wait_for_timeout(700); print('on again', ev("logOn()"), ev("logS.camp") > c0)
    page.tap('[data-act="clearlog"]'); page.wait_for_timeout(200); page.tap('[data-act="clearlog"]'); page.wait_for_timeout(300)
    print('erased', ev("LOG.s.length"), ev("localStorage.getItem('emberdeep.log')===null || JSON.parse(localStorage.getItem('emberdeep.log')).s.length<=1"))
    page.reload(); page.wait_for_timeout(700); print('after reload sittings', ev("LOG.s.length"), 'ERR', errs)
    try: b.close()
    except Exception: pass
