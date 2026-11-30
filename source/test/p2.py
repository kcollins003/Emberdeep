from playwright.sync_api import sync_playwright
exec(open('test/run.py').read().split("def main")[0])
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = br.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    page = ctx.new_page(); errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}"); page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(500); page.evaluate(BOT)
    page.screenshot(path='test/30-title.png')
    page.tap('[data-k="conjurer"]'); page.wait_for_timeout(200)
    page.evaluate("P.level=14; P.attr.vit+=45; P.attr.int+=10; P.maxFloor=9; for(const k of ['raise','wolf','golem','pact','soulbind','gravemight','legion','reap'])P.skills[k]=3; P.bar=['raise','wolf','golem','pact']; P.equip.weapon=makeItem(9,{base:'staff',rar:2}); P.runes={raise:0,golem:0,pact:1}; recalc(); UI.tab='skills'; renderPanel(); document.getElementById('pbody').scrollTop=99999;")
    page.wait_for_timeout(150); page.screenshot(path='test/31-conjure.png')
    page.evaluate("UI.floor=8; ACT.descend({}); S.auto=true;")
    # summon everything
    r=page.evaluate("(()=>{ G.pl.mp=999; G.st.maxMp=999; castSkill('raise'); G.pl.cds={}; castSkill('raise'); G.pl.cds={}; castSkill('raise'); G.pl.cds={}; castSkill('raise'); castSkill('wolf'); castSkill('golem'); for(let i=0;i<10;i++)update(1/30); return JSON.stringify(G.allies.map(a=>a.kind+':'+a.maxHp+(a.ranged?':archer':'')+(a.magma?':magma':''))); })()")
    print('allies', r)
    r=page.evaluate("(()=>{ let t=0; const k0=P.kills; for(let i=0;i<60 && G.mode==='dungeon';i++){ G.pl.mp=999; __bot(1); for(const id of P.bar) castSkill(id); } return JSON.stringify({kills:P.kills-k0, allies:G.allies.map(a=>a.kind+' '+Math.round(a.hp/a.maxHp*100)+'%'), hp:Math.round(G.pl.hp/G.st.maxHp*100), f:G.floor, mode:G.mode}); })()")
    print('fight', r)
    page.evaluate("(()=>{ for(let i=0;i<400;i++){ G.pl.mp=999; __bot(0.2); for(const id of P.bar) castSkill(id); if(G.ens.filter(e=>!e.dead&&e.aggro&&dist(e.x,e.y,G.pl.x,G.pl.y)<5).length>=3 && G.allies.length>=3) break; } })()")
    page.wait_for_timeout(250); page.screenshot(path='test/32-minions.png')
    # enemies target golem?
    r=page.evaluate("(()=>{ const tg={pl:0,ally:0}; for(const e of G.ens){ if(e.dead||!e.aggro) continue; if(e.tgt&&e.tgt!==G.pl&&!e.tgt.dead) tg.ally++; else tg.pl++; } return JSON.stringify(tg); })()")
    print('enemy targets', r)
    # hazards / vault / tnt / lurk / mini / new monsters on fresh floors
    r=page.evaluate("(()=>{ const out={haz:0,vault:0,mini:0,lurk:0,tnt:0,floors:0,types:{}}; for(let i=0;i<40;i++){ genFloor(4+i%20); out.floors++; out.haz+=G.haz.length; if(G.map.crack) out.vault++; if(G.mini) out.mini++; out.lurk+=G.lurk.length; out.tnt+=G.props.filter(p=>p.k==='tnt').length; for(const e of G.ens) if(['priest','sapper','bigslime'].includes(e.key)) out.types[e.key]=(out.types[e.key]||0)+1; } return JSON.stringify(out); })()")
    print('gen stats over 40 floors', r)
    # deterministic feature checks on a controlled floor
    r=page.evaluate("""(()=>{ const res={}; let tries=0; do { startFloor(7); tries++; } while(!G.map.crack && tries<60); res.vaultFound=!!G.map.crack; G.ens.forEach(e=>e.dead=true); G.ens=[]; G.haz=[]; G.lurk=[]; G.mini=null;
      const c=G.map.crack, m=G.map; const dirs=[[0,1],[0,-1],[1,0],[-1,0]]; for(const d of dirs){ if(m.t[(c.y+d[1])*m.w+c.x+d[0]] && !(Math.abs(c.cx-0.5-(c.x+d[0]))<2 && Math.abs(c.cy-0.5-(c.y+d[1]))<2 && false)){ const tx=c.x+d[0], ty=c.y+d[1]; if(dist(tx,ty,c.cx,c.cy)>2.2){ G.pl.x=tx+0.5; G.pl.y=ty+0.5; G.pl.dir=Math.atan2(-d[1],-d[0]); } } }
      m.px=-1; updateVis(true); res.before=m.t[c.y*m.w+c.x]; window.__c=c; return JSON.stringify(res); })()""")
    print('vault setup', r)
    page.wait_for_timeout(300); page.screenshot(path='test/33-crack.png')
    r=page.evaluate("(()=>{ const c=__c; input.attack=true; for(let i=0;i<40;i++) update(1/30); input.attack=false; const opened=c.open; const g=G.items.filter(i=>i.k==='gold').length; const ch=G.props.find(p=>p.vault); G.pl.x=ch.x; G.pl.y=ch.y; G.map.px=-1; for(let i=0;i<5;i++) update(1/30); return JSON.stringify({opened, gold:g, chestUsed:ch.used, drops:G.items.filter(i=>i.k==='item').map(i=>RAR[i.item.rar].name)}); })()")
    print('vault', r)
    page.wait_for_timeout(300); page.screenshot(path='test/34-vault.png')
    r=page.evaluate("""(()=>{ const res={}; const pl=G.pl; const q=freeSpotNear(pl.x,pl.y,0.1,0.3);
      // spike under player
      G.haz=[{k:'spike',x:pl.x,y:pl.y,t:0}]; const hp0=pl.hp=G.st.maxHp; G.allies=[]; let hit=false; for(let i=0;i<30*5;i++){ update(1/30); if(pl.hp<hp0-1){hit=true;break;} } res.spikeHit=hit;
      G.haz=[{k:'vent',x:pl.x,y:pl.y,el:'fire',cd:0}]; pl.hp=G.st.maxHp; hit=false; for(let i=0;i<30*3;i++){ update(1/30); if(pl.hp<G.st.maxHp*0.97){hit=true;break;} } res.ventHit=hit; G.haz=[];
      // tnt
      pl.hp=G.st.maxHp; let s2; for(let k=0;k<50;k++){ s2=freeSpotNear(pl.x,pl.y,3,4); if(los(pl.x,pl.y,s2[0],s2[1])) break; } G.props.push({k:'tnt',x:s2[0],y:s2[1]}); const e=spawnEnemy('zombie',s2[0]+0.5,s2[1],G.floor,0); const eh=e.hp; breakProps(s2[0],s2[1],0.2); for(let i=0;i<15;i++) update(1/30); res.tnt={enemyHurt:e.dead||e.hp<eh, playerSafe:pl.hp>=G.st.maxHp*0.99, gone:!G.props.some(p=>p.k==='tnt')};
      G.ens.forEach(x=>x.dead=true); G.ens=[];
      // lurker
      let s3; for(let k=0;k<50;k++){ s3=freeSpotNear(pl.x,pl.y,1.5,2.2); if(los(pl.x,pl.y,s3[0],s3[1])) break; } G.lurk=[{key:'lurker',x:s3[0],y:s3[1],f:G.floor}]; update(1/30); res.lurk={spawned:G.ens.some(x=>x.key==='lurker'), left:G.lurk.length};
      G.ens.forEach(x=>x.dead=true); G.ens=[];
      // splitter
      const b=spawnEnemy('bigslime',pl.x+1,pl.y,G.floor,0); damageEnemy(b,{phys:1e9},{}); res.split=G.ens.filter(x=>!x.dead&&x.key==='slime').length; G.ens.forEach(x=>x.dead=true); G.ens=[];
      // healer
      const z=spawnEnemy('zombie',s2[0],s2[1],G.floor,0); z.hp=z.maxHp*0.3; z.aggro=true; const pr=spawnEnemy('priest',s2[0]+0.6,s2[1]+0.3,G.floor,0); pr.aggro=true; S.auto=false; for(let i=0;i<30*2;i++) update(1/30); res.healed=z.hp>z.maxHp*0.45; G.ens.forEach(x=>x.dead=true); G.ens=[];
      // lobber
      const sp=spawnEnemy('sapper',s2[0],s2[1],G.floor,0); sp.aggro=true; sp.cd=0; let zs=0; for(let i=0;i<30*3;i++){ update(1/30); zs=Math.max(zs,G.zones.filter(z=>z.k==='tele').length); } res.lobZones=zs; G.ens.forEach(x=>x.dead=true); G.ens=[]; G.zones=[];
      // mini
      const mi=spawnEnemy('skel',s2[0],s2[1],G.floor,2); makeMini(mi); mi.aggro=true; let pj=0; for(let i=0;i<30*7;i++){ pl.hp=G.st.maxHp; update(1/30); pj=Math.max(pj,G.projs.filter(p=>p.own==='e').length+G.zones.length+G.ens.filter(x=>x.minion).length); } res.mini={name:mi.name, mods:mi.mods.length, moves:pj}; const n0=G.items.length; damageEnemy(mi,{phys:1e12},{}); res.miniDrops=G.items.length-n0; res.miniCleared=G.mini===null;
      return JSON.stringify(res); })()""")
    print('features', r)
    # mini-boss screenshot
    page.evaluate("(()=>{ G.ens.forEach(x=>x.dead=true); G.ens=[]; G.items=[]; const pl=G.pl; let s2; for(let k=0;k<50;k++){ s2=freeSpotNear(pl.x,pl.y,2,3); if(los(pl.x,pl.y,s2[0],s2[1])) break; } const mi=spawnEnemy('ogre',s2[0],s2[1],G.floor,2); makeMini(mi); mi.aggro=true; G.haz=[{k:'spike',x:pl.x-1,y:pl.y,t:0.7},{k:'vent',x:pl.x+1,y:pl.y+1,el:'pois',cd:9}]; G.props.push({k:'tnt',x:pl.x-1,y:pl.y+1}); G.pl.cds={}; G.pl.mp=999; castSkill('raise'); castSkill('golem'); for(let i=0;i<30*2.4;i++){ pl.hp=G.st.maxHp; update(1/30);} })()")
    page.wait_for_timeout(250); page.screenshot(path='test/35-mini.png')
    print('ERR', errs); br.close()
