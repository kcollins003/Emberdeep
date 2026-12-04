from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True).new_page()
    errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}"); page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(400)
    page.tap('[data-k="warrior"]'); page.wait_for_timeout(200)
    page.evaluate("for(const k of ['cleave','leap','warcry','whirl'])P.skills[k]=3; P.bar=['cleave','leap','warcry','whirl']; P.level=22; P.attr.vit+=60; P.attr.str+=40; P.maxFloor=20; P.equip.weapon=makeItem(20,{base:'axe',rar:2}); P.equip.chest=makeItem(20,{base:'chest',rar:2}); recalc(); UI.floor=20; ACT.descend({});")
    page.evaluate("(()=>{ const bo=G.boss; G.pl.x=bo.x-3; G.pl.y=bo.y+1; G.map.px=-1; S.auto=true; let n=0; for(let i=0;i<30*14;i++){ update(1/30); if(i%40===0) castSkill(P.bar[n++%4]); if(G.zones.length&&G.projs.length>3&&i>120) break; } })()")
    page.wait_for_timeout(200); page.screenshot(path='test/12-boss.png')
    print(page.evaluate("JSON.stringify({boss:G.boss&&[G.boss.name,Math.round(G.boss.hp/G.boss.maxHp*100)],hp:Math.round(G.pl.hp),max:G.st.maxHp,zones:G.zones.length,projs:G.projs.length,mode:G.mode})"), errs)
    b.close()
