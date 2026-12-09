import sys, json, time
from playwright.sync_api import sync_playwright
BOT = r'''
// 3.7: zone cards hold the world for 2.4 s of game time; the harness lays floors out for tests and the bot, so it uses the plain banner (test/place.py puts the card back)
window.__zoneCard = window.__zoneCard || zoneCard; zoneCard = function(zi, a, b){ banner(a, b); };
// 3.9: the game opens an omen's rule (first visit) and the first echo ever by itself, paused; the harness plays on as a player who closes it at once (test/voices.py puts it back)
window.__readAuto = window.__readAuto || (typeof readAuto === 'function' ? readAuto : null); if (window.__readAuto) readAuto = function(){ return false; };
// 3.14: the bell floor asks first (a card, the world held); the harness answers "Leave it" at once, so the floor plays as in 3.13 (test/fix14.py puts it back)
// 3.14: after a fight that brought a level with points, the game opens the pause panel by itself; the harness plays on as a player who has turned that off (test/fix14.py puts it back)
window.__lvlAfter = window.__lvlAfter || (typeof lvlAfterFight === 'function' ? lvlAfterFight : null); if (window.__lvlAfter) lvlAfterFight = function(){ G.lvlOpen = null; };
window.__bellAsk = window.__bellAsk || (typeof bellAsk === 'function' ? bellAsk : null); if (window.__bellAsk) bellAsk = function(){ if (G.omen && G.omen.id === 'bell') G.omen.ask = 0; return false; };
window.__bfsStep = function(tx, ty){
  const m=G.map, pl=G.pl, W=m.w, sx=Math.floor(pl.x), sy=Math.floor(pl.y), gx=Math.floor(tx), gy=Math.floor(ty);
  if(sx===gx&&sy===gy) return [tx-pl.x, ty-pl.y];
  const prev=new Int32Array(W*m.h).fill(-1), q=[gx+gy*W]; prev[q[0]]=q[0];
  for(let i=0;i<q.length;i++){ const c=q[i]; if(c===sx+sy*W) break; const cx=c%W, cy=(c/W)|0;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){ const n=cx+dx+(cy+dy)*W; if(m.t[n]&&prev[n]<0){prev[n]=c;q.push(n);} } }
  const nx=prev[sx+sy*W]; if(nx<0) return [0,0];
  return [(nx%W)+0.5-pl.x, ((nx/W)|0)+0.5-pl.y];
};
window.__bot = function(seconds, opts){
  opts=opts||{}; const dt=1/30; let t=0; const log=window.__log=window.__log||{floors:[],deaths:0,errs:[]};
  let floorStart=G.time, stuckT=0, lastX=0, lastY=0;
  while(t<seconds){
    t+=dt;
    if(G.mode==='dead'){ log.deaths++; log.floors.push({f:G.floor,dead:1,lvl:P.level}); enterCamp(); }
    if(G.mode==='camp'){ if(P.story) P.story.intro=1; __manage(); if(opts.rifts && P.keys>0){ UI.rift=(P.riftMax||0)+1; ACT.rift({}); log.rifts=(log.rifts||0)+1; } else { UI.floor=opts.floor||P.maxFloor; ACT.descend({}); } floorStart=G.time; }
    if(G.mode!=='dungeon') break;
    const pl=G.pl, st=G.st;
    if(G.fin && G.fin.phase==='down' && !P.story.end){ finChoose(sparkCount()>=SPARK_MAX?'kindle':'carry'); log.won=G.time; }
    if(pl.hp<st.maxHp*0.45) useFlask();
    if(G.paused) closePanel();
    let e=null, bd=1e9; for(const x of G.ens){ if(x.dead) continue; const d=dist(pl.x,pl.y,x.x,x.y); if(d<bd){bd=d;e=x;} }
    if(e && bd>6){ if(window.__tg && !window.__tg.dead && G.ens.includes(window.__tg)){ e=window.__tg; bd=dist(pl.x,pl.y,e.x,e.y);} else window.__tg=e; } else window.__tg=e;
    let tx,ty;
    if(e && !(opts.rush)){ tx=e.x; ty=e.y; } else if(G.map.stairs){ tx=G.map.stairs.x; ty=G.map.stairs.y; }
    else if(e){ tx=e.x; ty=e.y; } else { tx=pl.x; ty=pl.y; }
    // loot nearby first
    let it=null, id=6; for(const g of G.items){ const d=dist(pl.x,pl.y,g.x,g.y); if(d<id && (g.k!=='item'||P.inv.length<INV_MAX)){id=d;it=g;} }
    window.__lock=(window.__lock||0)-dt; let goItem = it && (!e || bd>5 || window.__lock>0); if(it && (!e||bd>5)) window.__lock=2.5; if(goItem){ tx=it.x; ty=it.y; }
    const reach = st.proj?5:st.range*0.8;
    let shelter=false; const om=G.omen;
    if(om && om.id==='bellows' && om.t<3.2 && !onPlate(pl.x,pl.y)){ let bp=null, bq=1e9; for(const p of G.props) if(p.k==='plate'){ const d=dist(pl.x,pl.y,p.x,p.y); if(d<bq){bq=d;bp=p;} } if(bp){ tx=bp.x; ty=bp.y; shelter=true; } }
    if(om && om.id==='unlit' && om.light<40){ let bp=null, bq=1e9; for(const p of G.props) if(p.k==='lamp'){ const d=dist(pl.x,pl.y,p.x,p.y); if(d<bq && (!p.lit || d>3.5)){bq=d;bp=p;} } if(bp && (!e||bd>3)){ tx=bp.x; ty=bp.y; shelter=true; } }
    if(e && bd-e.r<reach && !(e.ice && bd>2.4) && los(pl.x,pl.y,e.x,e.y) && !goItem && !shelter){ input.mx=0; input.my=0; input.attack=true; window.__idle=(pl.swing||pl.whirl>0||pl.leap?0:(window.__idle||0)+dt); if(window.__idle>1.5){ log.errs.push('cannot attack visible enemy at d='+bd.toFixed(2)); break; } }
    else { const v=__bfsStep(tx,ty); const l=Math.hypot(v[0],v[1])||1; input.mx=v[0]/l; input.my=v[1]/l; input.attack=false; }
    if(e && bd<4){ for(const id of P.bar) if(id) castSkill(id); }
    try{ update(dt); }catch(err){ log.errs.push(String(err.stack||err)); break; }
    if(G.rift && onStairs()){ log.floors.push({rift:G.rift.L, win:G.rift.t>0, left:Math.round(G.rift.t), lvl:P.level}); __manage(); enterCamp(); continue; }
    if(!G.rift && onStairs() && (!G.ens.some(x=>!x.dead&&!x.minion) || opts.rush)){ log.floors.push({f:G.floor,secs:Math.round(G.time-floorStart),lvl:P.level,hp:Math.round(pl.hp/st.maxHp*100),dps:Math.round(st.dps),tough:Math.round(st.tough)}); __manage(); startFloor(G.floor+1); floorStart=G.time; }
    if((t*30|0)%300===0) __manage();
    if(Math.abs(pl.x-lastX)+Math.abs(pl.y-lastY)<0.01 && !input.attack) stuckT+=dt; else stuckT=0; lastX=pl.x; lastY=pl.y;
    if(stuckT>8){ const m=G.map; let rows=[]; for(let y=Math.floor(pl.y)-3;y<=Math.floor(pl.y)+3;y++){ let r=''; for(let x=Math.floor(pl.x)-6;x<=Math.floor(pl.x)+6;x++) r+= (x===Math.floor(pl.x)&&y===Math.floor(pl.y))?'@':(x===Math.floor(tx)&&y===Math.floor(ty))?'T':m.t[y*m.w+x]?'.':'#'; rows.push(r);} log.errs.push('stuck at '+pl.x.toFixed(2)+','+pl.y.toFixed(2)+' f'+G.floor+' tgt '+tx.toFixed(2)+','+ty.toFixed(2)+' v='+JSON.stringify(__bfsStep(tx,ty))+' inp='+JSON.stringify(input)+' paused='+G.paused+' item='+(it?it.k:'none')+' e='+(e?e.key+' d'+bd.toFixed(1):'none')+' swing='+!!pl.swing+' whirl='+pl.whirl+' leap='+!!pl.leap+'\n'+rows.join('\n')); stuckT=0; break; }
  }
  return log;
};
window.__manage = function(){
  const main = ORIGINS[P.origin].attr; const mk = P.origin==='warrior'?'str':P.origin==='rogue'?'dex':P.origin==='conjurer'?'vit':'int';
  while(P.pts>0){ P.attr[P.pts%3===0?'vit':mk]++; P.pts--; }
  const ids=Object.keys(SKILLS).filter(k=>SKILLS[k].school===SKILLS[ORIGINS[P.origin].skill].school);
  let g=0; while(P.sp>0 && (typeof opened!=='function' || opened('points')) && g++<50){ /* 3.6: skill points open on floor 3 */ const id=ids[Math.floor(Math.random()*ids.length)]; if((P.skills[id]||0)<5){ P.sp--; P.skills[id]=(P.skills[id]||0)+1; if(SKILLS[id].active&&!P.bar.includes(id)){const i=P.bar.indexOf(null); if(i>=0)P.bar[i]=id;} } }
  for(const it of P.inv.slice()){ if(upgradeScore(it)>0.03){ const sl=slotFor(it), prev=P.equip[sl]; P.inv.splice(P.inv.indexOf(it),1); P.equip[sl]=it; if(prev)P.inv.push(prev); } }
  if(P.inv.length>30){ P.inv=P.inv.filter(it=>{ if(it.rar<3){ addMats(salvageYield(it)); return false;} return true; }); }
  if(opts_temper && P.equip.weapon && (typeof opened!=='function' || opened('forge'))){ /* the forge opens on floor 8 */ let n=0; while(P.equip.weapon.plus<10 && canPay(temperCost(P.equip.weapon)) && n++<10){ pay(temperCost(P.equip.weapon)); P.equip.weapon.plus++; } }
  recalc(); hudDirty();
};
window.opts_temper = true;
'''
def main():
    mode = sys.argv[1] if len(sys.argv)>1 else 'shots'
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        page = ctx.new_page()
        errs=[]
        page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
        page.on('console', lambda m: errs.append('CONSOLE '+m.text) if m.type=='error' and 'fonts' not in m.text and 'ERR_' not in m.text else None)
        page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}"); page.goto('file:///home/claude/game/dist/index.html')
        page.wait_for_timeout(600)
        page.evaluate(BOT)
        if mode=='shots':
            page.screenshot(path='test/01-title.png')
            page.click('[data-k="warrior"]'); page.wait_for_timeout(400)
            page.screenshot(path='test/02-camp.png')
            page.click('[data-act="descend"]'); page.wait_for_timeout(3000)
            page.screenshot(path='test/03-dungeon.png')
            page.evaluate('__bot(40)'); page.wait_for_timeout(300)
            page.screenshot(path='test/04-fight.png')
            page.evaluate("for(let i=0;i<14;i++)P.inv.push(makeItem(6,{rar:i%4})); addGem('ruby',1,3); addGem('diamond',0,1); P.sp+=3;P.pts+=5; hudDirty()")
            page.click('#bBag'); page.wait_for_timeout(300)
            page.screenshot(path='test/05-bag.png')
            page.evaluate("openSheet(P.inv.find(i=>i.rar===3).id)"); page.wait_for_timeout(200)
            page.screenshot(path='test/06-sheet.png')
            page.evaluate("closeSheet(); UI.tab='skills'; renderPanel()"); page.wait_for_timeout(200)
            page.screenshot(path='test/07-skills.png')
            page.evaluate("UI.tab='hero'; renderPanel()"); page.wait_for_timeout(200)
            page.screenshot(path='test/08-hero.png')
            page.evaluate("closePanel(); enterCamp(); P.gold+=5000; addMats({scrap:30,dust:20,crystal:10,ember:2}); UI.tab='trade'; renderPanel()"); page.wait_for_timeout(200)
            page.screenshot(path='test/09-trade.png')
            page.evaluate("openSheet(P.inv.find(i=>i.rar===2).id)"); page.wait_for_timeout(200)
            page.screenshot(path='test/10-forge-sheet.png')
        elif mode=='stress':
            page.click('[data-k="rogue"]'); page.wait_for_timeout(200)
            out = page.evaluate('''(()=>{ const res=[]; const acts=Object.keys(SKILLS).filter(k=>SKILLS[k].active);
              for(const k in SKILLS) P.skills[k]=3; P.attr.vit+=60; P.attr.str+=20; P.attr.int+=30; P.level=10; P.maxFloor=30;
              const floors=[3,5,8,10,13,15,18,20,23,25,30,35];
              LEGENDS.forEach((L,i)=>{ const it=makeItem(floors[i%floors.length]+2,{rar:3,base:L.base}); let g=0; while(it.power!==L.power&&g++<200){ const j=makeItem(floors[i%floors.length]+2,{rar:3,base:L.base}); if(j.power===L.power){ Object.assign(it,j);} }
                 const sl=BASES[it.base].slot==='ring'?'ring1':BASES[it.base].slot; P.equip[sl]=it; it.sock=[{k:'ruby',t:2}];
                 const AL=acts.length; P.bar=[acts[i%AL],acts[(i+4)%AL],acts[(i+8)%AL],acts[(i+12)%AL]]; P.level=floors[i%floors.length]+6; P.attr.vit+=25; P.attr.dex+=15;
                 for(const k in RUNES) P.runes[k]=(i+Object.keys(RUNES).indexOf(k))%2;
                 const sk=Object.keys(SETS)[i%5]; for(const b in SETS[sk].pieces){ let st2; let g2=0; do { st2=makeItem(floors[i%floors.length]+2,{rar:4,base:b}); } while(st2.set!==sk && g2++<300); P.equip[BASES[b].slot==='ring'?'ring2':BASES[b].slot]=st2; }
                 enterCamp(); UI.floor=floors[i%floors.length]; ACT.descend({}); G.props.push({k:'cursed',x:G.pl.x+0.3,y:G.pl.y}); spawnEnemy('hoarder',G.pl.x+1,G.pl.y,G.floor,0);
                 let evSeen=false; let log; for(let q=0;q<15;q++){ log=__bot(10,{floor:floors[i%floors.length]}); if(G.ev) evSeen=true; if(log.errs.length) break; }
                 res.push(L.power+' set:'+sk+'='+G.st.sets[sk]+' pw:'+Object.keys(G.st.pw).join(',')+' f'+G.floor+' '+G.mode+' ev:'+evSeen+' errs:'+log.errs.join('|')); log.errs.length=0; });
              return res; })()''')
            for o in out: print(o)
        elif mode=='sim':
            origin = sys.argv[2] if len(sys.argv)>2 else 'warrior'
            secs = int(sys.argv[3]) if len(sys.argv)>3 else 1800
            page.click(f'[data-k="{origin}"]'); page.wait_for_timeout(200)
            t0=time.time()
            done=0
            while done<secs:
                log = page.evaluate('__bot(120)'); done+=120
                if log['errs']: break
            print(origin, 'sim secs', done, 'wall', round(time.time()-t0,1))
            print('deaths', log['deaths'], 'errs', '\n'.join(log['errs'][:3]), page.evaluate("G.mode+' paused:'+G.paused+' f'+G.floor"))
            for f in log['floors']: print(f)
            print(page.evaluate("JSON.stringify({lvl:P.level,gold:P.gold,mats:P.mats,gems:P.gems,kills:P.kills,inv:P.inv.length,eq:Object.values(P.equip).filter(Boolean).map(i=>itemName(i)+' r'+i.rar+' L'+i.ilvl)})"))
        print('ERRORS', errs[:10])
        b.close()
main()
