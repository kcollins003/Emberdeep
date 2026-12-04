# 3.4 Flair: painted skill icons, painted effects, living light, boss entrance. Takes pictures to look at and checks nothing throws.
import subprocess, time
from playwright.sync_api import sync_playwright
srv = subprocess.Popen(['python3', '-m', 'http.server', '8766', '--directory', '/home/claude/game/web'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
src = open('test/story.py').read(); H = src.split("H = r'''")[1].split("'''")[0]; BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(service_workers='block', viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True).new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto('http://127.0.0.1:8766/index.html'); page.wait_for_timeout(1200); page.evaluate(BOT); page.evaluate(H); ev = page.evaluate
    page.add_style_tag(content='#lore,#toasts{display:none!important}')
    page.click('[data-k="sorcerer"]'); page.wait_for_timeout(300); ev("__hero(12,'sorcerer'); recalc(); if(G.mode!=='camp') enterCamp(); __enter(3); hideLore&&hideLore()"); page.wait_for_timeout(900)
    print('skill icons', ev("Object.keys(SKILLS).filter(k=>ART['s_'+k]&&ART['s_'+k].ok).length"), 'of', ev("Object.keys(SKILLS).length"), '| fx', ev("Object.keys(ART).filter(k=>k.slice(0,3)==='fx_').join(' ')"))
    ev("P.bar=['fireball','nova','chain','meteor']; refreshHud()"); page.wait_for_timeout(300); page.screenshot(path='shots/f5-hud.png')
    ev("S.auto=false; P.god=1; G.ens.forEach(e=>{e.dead=true}); G.ens=[]")
    # every painted burst at once, then mid-way
    ev("""()=>{ const pl=G.pl, C=[ELCOL.fire,ELCOL.cold,ELCOL.light,ELCOL.pois,'#a878e8','#ffd9a0']; C.forEach((c,i)=>{ const x=pl.x-2.2+(i%3)*2.2, y=pl.y-3+Math.floor(i/3)*2; G.fx.push({k:'ring',x,y,r:1.1,col:c,t:0,dur:1.2}); });
      G.fx.push({k:'impact',x:pl.x-1.5,y:pl.y+1.4,r:0.5,n:6,col:'#fff',t:0,dur:1.2}); G.fx.push({k:'arc',x:pl.x,y:pl.y,dir:0,arc:1.6,r:1.6,col:'#e8dcc0',t:0,dur:1.2}); G.zones.push({k:'cloud',x:pl.x+1.6,y:pl.y+1.6,r:1.1,col:ELCOL.pois,t:0.5,dur:9,tick:9,delay:0}); }""")
    page.wait_for_timeout(330); page.screenshot(path='shots/f5-fx1.png'); page.wait_for_timeout(300); page.screenshot(path='shots/f5-fx2.png'); page.wait_for_timeout(900)
    # projectiles hanging in the air
    ev("""()=>{ const pl=G.pl; G.zones=[]; const K=[[ELCOL.fire,'p',1],[ELCOL.cold,'p',0],[ELCOL.light,'e',0],[ELCOL.pois,'e',0],['#a878e8','e',0],['#9fe0d0','p',0],['#cfe8c0','p',0],[ELCOL.phys,'e',0]]; K.forEach((q,i)=>{ G.projs.push({x:pl.x-2.4+(i%4)*1.6,y:pl.y-2.6+Math.floor(i/4)*1.3,vx:0.02,vy:0,r:i===6?0.16:0.2,life:9,own:q[1],col:q[0],big:q[2],el:i===7?'phys':'fire',dmg:0,hit:()=>{},src:i===7?{d:{name:'Bone Archer'}}:null}); });
      G.zones.push({k:'meteor',x:pl.x+0.5,y:pl.y+2,r:1.6,col:ELCOL.fire,t:0.55,delay:1,dur:1}); }""")
    page.wait_for_timeout(250); page.screenshot(path='shots/f5-proj.png'); ev("G.projs=[]; G.zones=[]")
    # living light: a dark corridor with a fireball flying down it
    ev("G.visR=3.2; const pl=G.pl; G.projs.push({x:pl.x+3,y:pl.y,vx:0.01,vy:0,r:0.24,life:9,own:'p',col:ELCOL.fire,big:1,hit:()=>{}}); light(pl.x-3,pl.y-2,3,'#7fd4ff',5)"); page.wait_for_timeout(300); page.screenshot(path='shots/f5-light.png'); ev("G.projs=[]; G.visR=8")
    # boss entrance
    ev("()=>{ const pl=G.pl; spawnBoss(5, pl.x+3.5, pl.y-1); G.boss.aggro=true; G.boss.cd=99; G.boss.mcd=99; }")
    page.wait_for_timeout(450); print('intro on', ev("!!FL.intro"), 'frozen time?', ev("G.pl.x")); page.screenshot(path='shots/f5-intro1.png'); page.wait_for_timeout(700); page.screenshot(path='shots/f5-intro2.png'); page.wait_for_timeout(1700)
    print('intro over', ev("!FL.intro"))
    print('ERR', errs); b.close()
srv.terminate()
