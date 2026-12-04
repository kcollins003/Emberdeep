from playwright.sync_api import sync_playwright
BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':780}, device_scale_factor=2, has_touch=True, is_mobile=True)
    page = ctx.new_page(); errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}"); page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(400); page.evaluate(BOT)
    page.tap('[data-k="warrior"]'); page.wait_for_timeout(200)
    ev = page.evaluate
    # a mid-game hero wearing rares, with a mixed bag
    ev("""(()=>{ P.level=14; P.maxFloor=12; P.attr.str+=40; P.attr.vit+=25; P.gold=3000;
      for(const b of ['sword','shield','helm','chest','gloves','boots','amulet','ring']){ const it=makeItem(10,{base:b,rar:2}); const sl=BASES[b].slot==='ring'?'ring1':BASES[b].slot; P.equip[sl]=it; }
      P.equip.ring2=makeItem(4,{base:'ring',rar:1});
      Math.random=mulberry32(7);
      for(let i=0;i<8;i++) P.inv.push(makeItem(4,{rar:i%2}));          // clearly lesser
      for(let i=0;i<5;i++) P.inv.push(makeItem(15,{rar:2}));            // could be anything
      const big=makeItem(18,{base:'sword',rar:2}); big.dmg=[big.dmg[0]*2,big.dmg[1]*2]; big.aff=P.equip.weapon.aff.slice(); P.inv.push(big); window.__big=big.id;
      P.inv.push(makeItem(12,{rar:3})); recalc(); })()""")
    t = ev("(()=>{const t0=performance.now(); for(let i=0;i<200;i++) computeStats(); return (performance.now()-t0)/200})()"); print('computeStats ms', round(t,3))
    print('verdicts', ev("JSON.stringify((()=>{const vs=bagVerdicts(), c={}; for(const it of P.inv){const k=vs.get(it.id).k; c[k]=(c[k]||0)+1;} return c;})())"), 'big is', ev("verdict(P.inv.find(i=>i.id===__big)).k"))
    print('invariants', ev("""JSON.stringify((()=>{ const cur=computeStats(), bad=[]; for(const it of P.inv){ const v=verdict(it,cur), c=compareItem(it, v.slot);
        if(!v.gems){ const hi=Math.max(c.dps,c.skill), lo=Math.min(c.dps,c.skill);
          if(v.k==='up' && !(v.off+v.tough>=0.03)) bad.push('up is not a net gain '+it.id);
          if(v.k==='down' && !(v.off+v.tough<=-0.03)) bad.push('down is not a net loss '+it.id); if(v.k==='up' && v.style) bad.push('style change called an upgrade');
          if(v.auto && (v.off<-0.001||v.tough<-0.001)) bad.push('auto-equip would give something up '+it.id);
          if(v.k!=='diff' && it.rar>=3 && !v.empty) bad.push('a new power not called Different'); } } return bad; })())"""))
    ev("UI.tab='bag'; renderPanel()"); page.wait_for_timeout(150); page.screenshot(path='shots/i1-bag.png')
    print('first cells', ev("JSON.stringify([...document.querySelectorAll('#pbody .grid')[1].querySelectorAll('button.cell')].slice(0,6).map(e=>e.className.replace('cell ','')))"))
    print('summary', page.inner_text('.bagsum').replace('\n',' | '))
    # filters
    for k in ['up','diff','wep','arm','jew','all']:
        page.tap(f'[data-act="bagf"][data-k="{k}"]'); page.wait_for_timeout(50); print(' filter', k, ev("document.querySelectorAll('#pbody .grid')[1].querySelectorAll('button.cell').length"))
        if k=='diff': page.screenshot(path='shots/i2-different.png')
    # sorts cycle
    names=[]
    for i in range(5): page.tap('[data-act="sort"]'); page.wait_for_timeout(40); names.append(page.inner_text('[data-act="sort"]'))
    print('sorts', names, 'saved', ev("JSON.parse(localStorage.getItem('emberdeep.settings')).sort"))
    # item card: verdict + lock
    page.tap(f'[data-id="{ev("__big")}"]'); page.wait_for_timeout(120); page.screenshot(path='shots/i3-card.png'); print('card verdict:', page.inner_text('#card .chip'), '|', page.inner_text('#card .dl').replace('\n',' | '))
    page.tap('#card [data-act="close"]') if page.locator('#card [data-act="close"]').count() else ev("closeSheet()")
    lid = ev("(()=>{const vs=bagVerdicts(); return P.inv.find(i=>vs.get(i.id).k==='down'&&i.rar===1).id})()")
    page.tap(f'[data-id="{lid}"]'); page.wait_for_timeout(100); print('downgrade card:', page.inner_text('#card .chip'), '|', page.inner_text('#card .why')); page.tap('#card [data-act="details"]'); page.wait_for_timeout(60); page.tap('#card [data-act="lock"]'); page.wait_for_timeout(80)
    print('locked', ev(f"findItem({lid}).it.lk"), 'salvage disabled', ev("document.querySelector('#card [data-act=\"salvage\"]').disabled"), 'sell disabled', ev("document.querySelector('#card [data-act=\"sell\"]').disabled")); page.screenshot(path='shots/i4-locked.png'); ev("closeSheet()")
    # equip upgrades
    before = ev("JSON.stringify([Math.round(G.st.dps), Math.round(G.st.tough)])"); nup = ev("bagScan()")
    page.tap('[data-act="equipups"]'); page.wait_for_timeout(120)
    print('equip upgrades', nup, before, '->', ev("recalc(), JSON.stringify([Math.round(G.st.dps), Math.round(G.st.tough)])"), 'big worn', ev("P.equip.weapon.id===__big"), 'ups left', ev("bagScan()"))
    # salvage all magic: one confirm; locked survives, rares and legendaries survive
    n0 = ev("P.inv.length"); m0 = ev("JSON.stringify(P.mats)"); page.tap('[data-act="salvall"][data-r="1"]'); page.wait_for_timeout(60); print('needs confirm', ev("P.inv.length")==n0); page.tap('[data-act="salvall"][data-r="1"]'); page.wait_for_timeout(100)
    print('salvaged all magic', n0, '->', ev("P.inv.length"), 'materials gained', ev("JSON.stringify(P.mats)")!=m0, 'locked kept', ev(f"!!findItem({lid})"), 'legendary kept', ev("P.inv.some(i=>i.rar===3)"), 'unlocked magic left', ev("P.inv.filter(i=>i.rar===1&&!i.lk).length"))
    page.screenshot(path='shots/i5-after.png')
    # auto-scrap on pickup
    ev("S.asMagic=true; S.autoEq=false; S.filt=0; ACT.descend({});")
    r = ev("""JSON.stringify((()=>{ const pl=G.pl, out={}; const drop=(it)=>{ G.items.push({k:'item',x:pl.x,y:pl.y,item:it,t:1}); const n=P.inv.length, m=JSON.stringify(P.mats); tryPickup(0.016); return P.inv.length>n?'bag':JSON.stringify(P.mats)!==m?'scrap':'ground'; };
        const junk=makeItem(3,{base:'sword',rar:1}); out.junkMagic=drop(junk);
        const good=makeItem(20,{base:'sword',rar:0}); good.dmg=[good.dmg[0]*3,good.dmg[1]*3]; out.commonUpgrade=drop(good);
        out.legend=drop(makeItem(3,{rar:3})); out.set=drop(makeItem(3,{rar:4}));
        const rj=makeItem(2,{base:'helm',rar:2}); out.rareJunk=drop(rj);
        const gm=makeItem(20,{base:'sword',rar:1}); gm.dmg=[gm.dmg[0]*3,gm.dmg[1]*3]; out.magicUpgrade=drop(gm); out.commonJunk=drop(makeItem(2,{base:'boots',rar:0}));
        S.asMagic=false; out.off=drop(makeItem(2,{base:'boots',rar:1})); out.salvagedCount=G.run.s; out.bagUp=G.bagUp; G.items=[]; return out; })())""")
    print('pickup', r)
    # ground marker + hud arrow
    ev("(()=>{ const pl=G.pl; const g=makeItem(22,{base:'sword',rar:1}); g.dmg=[g.dmg[0]*3,g.dmg[1]*3]; G.items.push({k:'item',x:pl.x+1.5,y:pl.y,item:g,t:0}); G.items.push({k:'item',x:pl.x-1.5,y:pl.y,item:makeItem(2,{base:'helm',rar:1}),t:0}); G.ens=[]; update(0.016); hudDirty(); })()")
    page.wait_for_timeout(250); print('ground verdicts', ev("JSON.stringify(G.items.filter(g=>g.k==='item').map(g=>g.v))"), 'hud arrow shown', ev("!$('bagUp').hidden")); page.screenshot(path='shots/i6-ground.png')
    # gems carried over: gemmed sword worn, bare identical drop must not read as lesser because of the gem
    print('gem carry', ev("""JSON.stringify((()=>{ const w=P.equip.weapon; w.sock=[{k:'ruby',t:3}]; recalc(); const tw=JSON.parse(JSON.stringify(w)); tw.id=uid(); tw.sock=[null]; tw.dmg=[w.dmg[0]*1.05,w.dmg[1]*1.05]; const v=verdict(tw); const raw=compareItem(tw,'weapon'); return {k:v.k, gems:v.gems, rawDps:+raw.dps.toFixed(3), judgedDps:+v.dps.toFixed(3)}; })())"""))
    # ring slot: picks the weaker ring to replace
    print('ring slot', ev("(()=>{ const r=makeItem(12,{base:'ring',rar:2}); return verdict(r).slot+' (ring2 is the weak magic ring)'; })()"))
    print('ERR', errs); b.close()
