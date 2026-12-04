from playwright.sync_api import sync_playwright
exec(open('test/run.py').read().split("def main")[0])
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = br.new_context(viewport={'width':390,'height':844}).new_page(); errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}"); page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(400); page.evaluate(BOT)
    page.click('[data-k="rogue"]'); page.wait_for_timeout(100)
    page.evaluate("P.maxFloor=6; UI.floor=6; ACT.descend({}); G.ens.forEach(e=>e.dead=true); G.ens=[];")
    r=page.evaluate("(()=>{ let q; for(let k=0;k<50;k++){ q=freeSpotNear(G.pl.x,G.pl.y,2,3); if(los(G.pl.x,G.pl.y,q[0],q[1])) break; } const h=spawnEnemy('hoarder',q[0],q[1],G.floor,0); const x0=h.x,y0=h.y; S.auto=false; input.mx=input.my=0; for(let i=0;i<30*5;i++) update(1/30); const moved=dist(h.x,h.y,x0,y0), far=dist(h.x,h.y,G.pl.x,G.pl.y); const gold=G.items.filter(i=>i.k==='gold').length; for(let i=0;i<30*11;i++) update(1/30); return JSON.stringify({aggro:h.aggro, moved:moved.toFixed(1), far:far.toFixed(1), goldTrail:gold, escaped:h.dead, inList:G.ens.includes(h)}); })()")
    print('hoarder', r)
    print('ERR', errs); br.close()
