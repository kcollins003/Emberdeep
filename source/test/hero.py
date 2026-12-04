# 3.3: the hero plays painted frames with the exact gear mix, and the weapon sits in the hand. usage: hero.py [class ...]
import base64, sys, subprocess, time
srv = subprocess.Popen(['python3', '-m', 'http.server', '8765', '--directory', '/home/claude/game/web'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(0.8)
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); H = src.split("H = r'''")[1].split("'''")[0]; BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for o in (sys.argv[1:] or ['warrior']):
        page = b.new_context(service_workers='block', viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True).new_page(); errs=[]
        page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
        page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
        page.goto('http://127.0.0.1:8765/index.html'); page.wait_for_timeout(1200); page.evaluate(BOT); page.evaluate(H); ev = page.evaluate
        page.add_style_tag(content='#lore,#toasts{display:none!important}')
        page.click(f'[data-k="{o}"]'); page.wait_for_timeout(300); ev(f"__hero(6,'{o}'); recalc(); if(G.mode!=='camp') enterCamp(); __enter(2); hideLore&&hideLore()"); page.wait_for_timeout(600)
        ev("window.__mk=(b)=>makeItem(10,{base:b,rar:2}); S.auto=false; P.god=1; G.ens.forEach(e=>{e.dead=true}); G.ens=[]; heroAnim()"); page.wait_for_timeout(1500)
        print(o, 'anim', ev("(()=>{const A=heroAnim(); return A? 'ok mix '+!!A.mix+' frames '+A.f.length+' cell '+A.M.cell : 'FOUR-POSE'})()"))
        if ev("!heroAnim()"): print('ERR', errs); continue
        # every frame in several gear mixes
        u = ev("""()=>{ const A=heroAnim(), L=A.mix?[[1,1,1,1],[0,0,0,0],[2,2,2,2],[2,0,0,0],[0,2,0,0],[0,0,2,0],[0,0,0,2],[1,2,0,1],[2,1,2,0]]:[[1,1,1,1]], real=heroLook, C=110, n=A.f.length, c=document.createElement('canvas'); c.width=C*16; const R=Math.ceil(n/16); c.height=C*R*L.length; const x=c.getContext('2d'); x.fillStyle='#28221e'; x.fillRect(0,0,c.width,c.height);
          L.forEach((lk,i)=>{ window.heroLook=()=>lk; for(let f=0;f<n;f++){ const im=heroFrame(A,f,false); x.drawImage(im,(f%16)*C,(i*R+(f>>4))*C,C,C); } x.fillStyle='#fff'; x.font='12px monospace'; x.fillText('helm,chest,gloves,boots = '+lk.join(','),4,i*R*C+12); });
          window.heroLook=real; return c.toDataURL(); }""")
        open(f'shots/hero-frames-{o}.png','wb').write(base64.b64decode(u.split(',')[1]))
        def shot(n):
            page.screenshot(path=f'shots/hero-{o}-{n}.png', clip={'x':75,'y':250,'width':240,'height':240})
        full = ev("heroAnim().M.hero===2"); print('  full set', full)
        ev("window.heroLook=()=>[2,1,0,1]; input.mx=0; input.my=0; G.pl.face=1")
        for wb in ['sword','axe','spear','staff','dagger','mace']:
            ev("(b)=>{ const it=__mk(b); P.equip.weapon=it; if(b==='sword'||b==='mace') P.equip.offhand=__mk('shield'); else P.equip.offhand=null; recalc(); }", wb); page.wait_for_timeout(250); shot(f'{wb}-idle')
            for k in (0.08, 0.25, 0.45, 0.85):
                ev(f"(k)=>{{ const pl=G.pl; pl.dir=0; pl.face=1; pl.swing={{t:k*5,dur:5,hit:true}}; }}", k); page.wait_for_timeout(120); shot(f'{wb}-sw{int(k*100)}')
            ev("G.pl.swing=null")
        ev("P.equip.weapon=__mk('sword'); P.equip.offhand=__mk('shield'); recalc(); input.mx=1"); page.wait_for_timeout(240); shot('run1'); page.wait_for_timeout(110); shot('run2'); page.wait_for_timeout(110); shot('run3'); ev("input.mx=0")
        for k in (0.1, 0.35, 0.6, 0.9):
            ev(f"(k)=>{{ G.pl.roll={{dx:0.001,dy:0,t:k*9,dur:9}}; }}", k); page.wait_for_timeout(120); shot(f'roll{int(k*100)}')
        ev("G.pl.roll=null; G.pl.castT=0.3"); page.wait_for_timeout(130); shot('cast1'); page.wait_for_timeout(150); shot('cast2'); page.wait_for_timeout(500)
        ev("G.pl.hitT=0.16"); page.wait_for_timeout(60); shot('hit'); page.wait_for_timeout(400)
        ev("G.pl.face=-1"); page.wait_for_timeout(200); shot('left'); ev("G.pl.face=1")
        print('  acts seen', ev("HERO_AN.act"), 'hand', ev("[HERO_AN.hx.toFixed(2),HERO_AN.hy.toFixed(2)].join(',')"))
        ev("P.god=0; G.pl.inv=0; G.pl.hp=1; hurtPlayer(99999,'phys',null,{})"); page.wait_for_timeout(350); page.screenshot(path=f'shots/hero-{o}-dying.png'); page.wait_for_timeout(1500); page.screenshot(path=f'shots/hero-{o}-dead.png')
        print('  dead', ev("G.pl.dead"), 'mode', ev("G.mode"), 'ERR', errs); page.close()
    b.close()
srv.terminate()
