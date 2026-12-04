from playwright.sync_api import sync_playwright
BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':780}, device_scale_factor=2, has_touch=True, is_mobile=True)
    page = ctx.new_page(); errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}"); page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(400); page.evaluate(BOT)
    page.tap('[data-k="warrior"]'); page.wait_for_timeout(200); ev = page.evaluate
    print('default on for a new install', ev("S.autoEq===true"))
    ev("""(()=>{ P.level=14; P.maxFloor=12; P.attr.str+=40; P.attr.vit+=25; Math.random=mulberry32(5);
      for(const b of ['sword','shield','helm','chest','gloves','boots','amulet','ring']){ const it=makeItem(10,{base:b,rar:1}); P.equip[BASES[b].slot==='ring'?'ring1':BASES[b].slot]=it; }
      P.equip.ring2=null; recalc(); UI.floor=1; ACT.descend({}); G.ens=[];
      window.drop=(it)=>{ const pl=G.pl; G.items.push({k:'item',x:pl.x,y:pl.y,item:it,t:1}); tryPickup(0.016); return it; };
      window.better=(base,mult)=>{ const cur=P.equip[BASES[base].slot==='ring'?'ring1':BASES[base].slot]; const it=JSON.parse(JSON.stringify(cur||makeItem(10,{base,rar:1}))); it.id=uid(); delete it.lk; if(it.dmg) it.dmg=[it.dmg[0]*mult,it.dmg[1]*mult]; if(it.armor) it.armor*=mult; it.sock=it.sock.map(()=>null); return it; };
      window.snap=()=>{ recalc(); return [G.st.dps,G.st.offS,G.st.def]; }; })()""")
    # 1 off: upgrade goes to the bag
    print('off -> bag', ev("(()=>{ S.autoEq=false; const it=drop(better('sword',1.5)); const r=P.inv.includes(it)&&P.equip.weapon!==it; P.inv=[]; return r; })()"))
    ev("S.autoEq=true")
    # 2 on: equips, old goes to bag marked new, stats never drop
    print('on -> worn', ev("JSON.stringify((()=>{ const a=snap(), old=P.equip.weapon, it=drop(better('sword',1.5)), b=snap(); return {worn:P.equip.weapon===it, oldInBag:P.inv.includes(old), oldNew:old.nw===1, up:b.every((x,i)=>x>=a[i]*0.99), runE:G.run.e, bagUp:G.bagUp}; })())"))
    print('old magic piece salvaged when auto-salvage magic is on', ev("JSON.stringify((()=>{ S.asMagic=true; P.inv=[]; const old=P.equip.gloves, m0=JSON.stringify(P.mats); const it=drop(better('gloves',4)); const r={ worn:P.equip.gloves===it, oldGone:!P.inv.includes(old), mats:JSON.stringify(P.mats)!==m0}; const o2=P.equip.gloves; o2.plus=2; const it2=drop(better('gloves',4)); r.temperedKept=P.equip.gloves===it2&&P.inv.includes(o2); S.asMagic=false; const o3=P.equip.helm; const it3=drop(better('helm',4)); r.magicKeptWhenSwitchOff=P.inv.includes(o3); P.inv=[]; return r; })())"))
    # 3 gems move across
    print('gems', ev("JSON.stringify((()=>{ const w=P.equip.weapon; w.sock=[{k:'ruby',t:2},{k:'emerald',t:1}]; recalc(); const it=better('sword',1.3); it.sock=[null,null]; drop(it); return {worn:P.equip.weapon===it, newSock:it.sock.map(g=>g&&g.k), oldSock:w.sock, pouch:Object.keys(P.gems).length}; })())"))
    # 4 locked worn piece is pinned
    print('locked pin', ev("JSON.stringify((()=>{ const h=P.equip.helm; h.lk=1; const it=drop(better('helm',2)); const r={worn:P.equip.helm===it, inBag:P.inv.includes(it), verdict:verdict(it).k}; delete h.lk; return r; })())"))
    # 5 worn legendary is never replaced
    print('legendary kept', ev("JSON.stringify((()=>{ const L=makeItem(10,{base:'chest',rar:3}); P.equip.chest=L; recalc(); const it=better('chest',1); it.rar=2; it.power=undefined; it.armor*=4; drop(it); const v=verdict(it); return {stillLegend:P.equip.chest===L, k:v.k, loses:v.loses}; })())"))
    # 6 a trade-off (more Damage, less Toughness) is left for the player
    print('trade-off kept', ev("JSON.stringify((()=>{ const r=makeItem(10,{base:'ring',rar:1}); r.aff=[{a:AFFIXES.find(x=>x.stat==='life'&&x.where.includes('J')).id,v:60}]; P.equip.ring1=r; P.equip.ring2=JSON.parse(JSON.stringify(r)); P.equip.ring2.id=uid(); recalc(); const it=makeItem(14,{base:'ring',rar:1}); it.aff=[{a:AFFIXES.find(x=>x.stat==='dmgPct'&&x.where.includes('ring')).id,v:24}]; const v=verdict(it); drop(it); return {worn:P.equip.ring1===it||P.equip.ring2===it, auto:v.auto, moreDamage:v.off>0, lessToughness:v.tough<0}; })())"))
    # 7 melee<->ranged never auto
    print('style kept', ev("JSON.stringify((()=>{ const it=makeItem(14,{base:'staff',rar:1}); it.dmg=[it.dmg[0]*6,it.dmg[1]*6]; drop(it); return {worn:P.equip.weapon===it, k:verdict(it).k}; })())"))
    # 8 two upgrades for one slot on the floor at once: ends on the better, never steps down
    print('two at once', ev("JSON.stringify((()=>{ const pl=G.pl, a=better('boots',1.5), b2=better('boots',3); a.aff=[]; b2.aff=[]; P.equip.boots.aff=[]; recalc(); G.items.push({k:'item',x:pl.x+2,y:pl.y,item:b2,t:1},{k:'item',x:pl.x+2.2,y:pl.y,item:a,t:1}); tryPickup(0.016); const t0=snap()[2]; pl.x+=2; tryPickup(0.016); tryPickup(0.016); pl.x-=2; return {worn:P.equip.boots===b2?'big':P.equip.boots===a?'small':'old', toughUp:snap()[2]>=t0}; })())"))
    # 9 bag full: occupied slot waits, empty slot still fills
    print('bag full', ev("JSON.stringify((()=>{ while(P.inv.length<INV_MAX) P.inv.push(makeItem(1,{base:'boots',rar:0})); const it=drop(better('gloves',2)); const r1=P.equip.gloves===it; G.items=[]; P.equip.amulet=null; recalc(); const am=drop(makeItem(10,{base:'amulet',rar:1})); const r2=P.equip.amulet===am; P.inv=[]; G.items=[]; return {occupiedEquipped:r1, emptyEquipped:r2}; })())"))
    # 10 manual equip moves gems; equip-all respects locks
    print('manual gems', ev("JSON.stringify((()=>{ S.autoEq=false; const w=P.equip.weapon; w.sock=[{k:'ruby',t:2}]; const it=better('sword',1.1); it.sock=[null]; drop(it); UI.sheet={id:it.id}; ACT.equip({}); return {worn:P.equip.weapon===it, sock:it.sock[0]&&it.sock[0].k, old:w.sock[0]}; })())"))
    print('equip-all vs lock', ev("JSON.stringify((()=>{ P.equip.helm.lk=1; const it=drop(better('helm',2)); ACT.equipups(); const r=P.equip.helm!==it; delete P.equip.helm.lk; ACT.equipups(); return {skippedWhileLocked:r, equippedAfterUnlock:P.equip.helm===it, flags:P.inv.some(i=>i.skipEq)}; })())"))
    # UI: toggle in bag, lock on a worn piece
    page.tap('#bBag'); page.wait_for_timeout(150); ev("$('pbody').scrollTop=9999"); page.wait_for_timeout(80); page.screenshot(path='shots/a1-auto.png')
    page.tap('[data-act="toggle"][data-k="autoEq"]'); page.wait_for_timeout(60); print('toggle on', ev("S.autoEq"), 'saved', ev("JSON.parse(localStorage.getItem('emberdeep.settings')).autoEq"))
    wid = ev("P.equip.weapon.id"); ev(f"openSheet({wid})"); page.wait_for_timeout(100); page.tap('#card [data-act="details"]'); page.wait_for_timeout(60); page.tap('#card [data-act="lock"]'); page.wait_for_timeout(80); page.screenshot(path='shots/a2-wornlock.png'); print('worn locked', ev("P.equip.weapon.lk"))
    ev("closeSheet(); closePanel()")
    # tutorial never auto-equips
    print('tutorial off', ev("(()=>{ enterCamp(); beginTutorial(); const it=better('sword',3); const pl=G.pl; G.items.push({k:'item',x:pl.x,y:pl.y,item:it,t:1}); tryPickup(0.016); return P.equip.weapon!==it && P.inv.includes(it); })()"))
    print('ERR', errs); b.close()
