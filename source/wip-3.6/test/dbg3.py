from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = br.new_context(viewport={'width':390,'height':844}).new_page(); errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}"); page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(400)
    page.click('[data-k="warrior"]'); page.wait_for_timeout(100)
    print(page.evaluate("""(()=>{ P.maxFloor=7; UI.floor=7; ACT.descend({}); G.ens.forEach(e=>e.dead=true); G.ens=[]; G.haz=[{k:'spike',x:G.pl.x,y:G.pl.y,t:0}]; G.lurk=[]; const pl=G.pl; const log=[]; let ups=0; for(let i=0;i<30*8;i++){ const h0=pl.hp; update(1/30); const h=G.haz[0]; if(h.up) ups++; if(pl.hp<h0-0.5) log.push([i,(h.ph||0).toFixed(2),Math.round(h0-pl.hp)]); } return JSON.stringify({ups,log,mode:G.mode,inv:pl.inv,hp:pl.hp,max:G.st.maxHp}); })()"""))
    print(errs); br.close()
