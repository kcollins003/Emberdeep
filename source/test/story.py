# Story update: echoes, chapters, the ten omen floors, the finale, endings, old-save migration and the Chronicle.
import sys, json
from playwright.sync_api import sync_playwright
BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
H = r'''
window.__errs = [];
// 3.7: zone cards hold the world for 2.4 s of game time; the harness lays floors out for tests and the bot, so it uses the plain banner (test/place.py puts the card back)
window.__zoneCard = window.__zoneCard || zoneCard; zoneCard = function(zi, a, b){ banner(a, b); };
// a hero strong enough to test a floor's rule rather than its balance
// 3.14: after a fight that brought a level with points, the game opens the pause panel by itself; the harness plays on as a player who has turned that off (test/fix14.py puts it back)
window.__lvlAfter = window.__lvlAfter || (typeof lvlAfterFight === 'function' ? lvlAfterFight : null); if (window.__lvlAfter) lvlAfterFight = function(){ G.lvlOpen = null; };
window.__bellAsk = window.__bellAsk || (typeof bellAsk === 'function' ? bellAsk : null); if (window.__bellAsk) bellAsk = function(){ if (G.omen && G.omen.id === 'bell') G.omen.ask = 0; return false; };   // 3.14: as in test/run.py
window.__hero = function(f, origin){
  if(!P || P.origin!==(origin||'warrior')) newCharacter(origin||'warrior');
  P.story.intro=1; P.tut=1; P.level=Math.min(40,f+10); P.attr.str=40+f*10; P.attr.vit=40+f*10; P.attr.dex=20+f*3; P.maxFloor=Math.max(P.maxFloor,f); P.pts=0;
  const bases={weapon:P.origin==='sorcerer'?'staff':P.origin==='rogue'?'dagger':'sword',helm:'helm',chest:'chest',gloves:'gloves',boots:'boots',amulet:'amulet'};
  for(const sl in bases){ const it=makeItem(f+4,{rar:2,base:bases[sl]}); it.plus=6; P.equip[sl]=it; }
  for(const k in SKILLS) if(SKILLS[k].school===SKILLS[ORIGINS[P.origin].skill].school) P.skills[k]=3;
  recalc();
};
window.__enter = function(f){ if(G.mode!=='camp') enterCamp(); UI.floor=f; ACT.descend({}); return G.omen?G.omen.id:(G.fin?'fin':'none'); };
window.__step = function(secs, fn){ const dt=1/30; let t=0; while(t<secs && G.mode==='dungeon'){ t+=dt; if(G.paused) return 'paused'; if(fn && fn(dt)===true) return 'done'; try{ update(dt); }catch(e){ __errs.push(String(e.stack||e)); return 'err'; } } return G.mode==='dungeon'?'time':G.mode; };
// walk to a point, fighting whatever is in reach on the way
window.__goto = function(x, y, secs, near, noFight){
  near=near||0.6;
  return __step(secs||40, dt=>{ const pl=G.pl, st=G.st; if(pl.hp<st.maxHp*0.5) useFlask(); if(pl.hp<st.maxHp*0.3) pl.hp=st.maxHp;
    if(dist(pl.x,pl.y,x,y)<near){ input.mx=input.my=0; input.attack=false; return true; }
    let e=null, bd=1e9; if(!noFight) for(const t of G.ens){ if(t.dead||t.ice||t.sleep) continue; const d=dist(pl.x,pl.y,t.x,t.y); if(d<bd && t.aggro){bd=d;e=t;} }
    const reach=st.proj?5:st.range*0.8;
    if(e && bd-e.r<reach && los(pl.x,pl.y,e.x,e.y)){ input.mx=input.my=0; input.attack=true; for(const id of P.bar) if(id) castSkill(id); }
    else { const v=__bfsStep(x,y), l=Math.hypot(v[0],v[1])||1; input.mx=v[0]/l; input.my=v[1]/l; input.attack=false; } });
};
window.__wait = function(secs){ input.mx=input.my=0; input.attack=false; return __step(secs, ()=>{ if(G.pl.hp<G.st.maxHp*0.3) G.pl.hp=G.st.maxHp; }); };
window.__fight = function(secs, until){ return __step(secs, dt=>{ const pl=G.pl, st=G.st; if(pl.hp<st.maxHp*0.5) useFlask(); if(pl.hp<st.maxHp*0.3) pl.hp=st.maxHp; if(until && until()) return true;
    let e=null, bd=1e9; for(const t of G.ens){ if(t.dead||t.ice) continue; const d=dist(pl.x,pl.y,t.x,t.y); if(d<bd){bd=d;e=t;} }
    if(!e){ input.mx=input.my=0; input.attack=false; return; }
    const reach=st.proj?5:st.range*0.8;
    if(bd-e.r<reach && los(pl.x,pl.y,e.x,e.y)){ input.mx=input.my=0; input.attack=true; for(const id of P.bar) if(id) castSkill(id); }
    else { const v=__bfsStep(e.x,e.y), l=Math.hypot(v[0],v[1])||1; input.mx=v[0]/l; input.my=v[1]/l; input.attack=false; } }); };
window.__st = function(){ const o=G.omen; return JSON.stringify({f:G.floor, mode:G.mode, omen:o&&o.id, n:o&&o.n, need:o&&o.need, done:o&&!!o.done, sparks:sparkCount(), visR:+(G.visR||0).toFixed(2), tflow:+G.tflow.toFixed(2), ens:G.ens.filter(e=>!e.dead).length, allies:G.allies.length, hp:Math.round(G.pl?G.pl.hp/G.st.maxHp*100:0), lore:!$('lore').hidden?$('lore').innerText.slice(0,60):'', errs:__errs.length}); };
'''
def main():
    only = sys.argv[1:]
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        page = ctx.new_page(); errs=[]
        page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
        page.on('console', lambda m: errs.append('CONSOLE '+m.text) if m.type=='error' and 'fonts' not in m.text and 'ERR_' not in m.text else None)
        page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
        page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(600)
        page.evaluate(BOT); page.evaluate(H)
        ev = page.evaluate
        def shot(n): ev("$('toasts').innerHTML=''; $('banner').classList.remove('show')"); page.wait_for_timeout(120); page.screenshot(path=f'shots/s-{n}.png')
        def want(name): return not only or name in only
        page.click('[data-k="warrior"]'); page.wait_for_timeout(300)
        print('new hero story', ev("JSON.stringify(P.story)"), 'feats', ev("FEATS.length"), 'tabs', ev("tabsFor().map(t=>t[0]).join(',')"))
        if want('camp'):
            shot('camp0')
            page.tap('[data-act="tab"][data-t="chron"] >> nth=0'); shot('chron0')
            page.tap('[data-act="tab"][data-t="camp"] >> nth=0')
        if want('f1'):
            ev("__hero(1)"); print('enter 1:', ev("__enter(1)"), ev("__st()"))
            shot('f1-arrive')
            print(' echo prop', ev("JSON.stringify(G.props.filter(p=>p.k==='echo').map(p=>({x:p.x,y:p.y,f:p.f})))"), 'chapter shown', ev("JSON.stringify(P.story.c)"))
            ev("(()=>{const p=G.props.find(p=>p.k==='echo'); return __goto(p.x,p.y,60,0.5);})()"); print(' after echo', ev("__st()"), ev("JSON.stringify(P.story.e)"), ev("JSON.stringify(P.story.nw)"))
            print(' hook (3.9, no card):', ev("[...document.querySelectorAll('#toasts .tap')].map(t=>t.textContent).pop()||'(none)'"), 'unread', ev("JSON.stringify(P.story.ur)"))
            ev("openRead(['e1'],'tap')"); shot('f1-echo'); ev("closeModal()")
            ev("hideLore()"); ev("openPanel('chron')"); shot('chron-f1'); ev("closePanel()")
        # ---- omens ----
        if want('vigil'):
            ev("__hero(2)"); print('enter 2:', ev("__enter(2)"), ev("__st()")); shot('o2-arrive')
            ev("openRead(['o2'],'tap')"); shot('o2-rule'); ev("closeModal()")
            r = ev("(()=>{ const out=[]; for(const p of G.props.filter(p=>p.k==='brazier')){ out.push(__goto(p.x,p.y,60,0.7)+':'+G.visR.toFixed(1)); if(G.props.indexOf(p)===G.props.findIndex(q=>q.k==='brazier')) window.__shotNow=1; } return out.join(' '); })()")
            print(' braziers', r, ev("__st()"), 'o:', ev("JSON.stringify(P.story.o)"), 's:', ev("JSON.stringify(P.story.s)")); shot('o2-done')
        if want('bell'):
            ev("__hero(4)"); print('enter 4:', ev("__enter(4)"), ev("__st()"), 'asleep', ev("G.ens.filter(e=>e.sleep).length")); shot('o4-arrive')
            # first blow doubles and wakes; neighbours wake a moment later
            print(' sleeper test', ev("(()=>{ const e=G.ens.find(e=>e.sleep&&!e.elite); const pl=G.pl; pl.x=e.x-1.2; pl.y=e.y; if(!freeAt(pl.x,pl.y,0.3)){pl.x=e.x+1.2;} updateVis(true); const hp0=e.hp; const a=e.sleep; playerHit(e,0.01,{}); const woke=!e.sleep; return JSON.stringify({asleep:a,woke,aggro:e.aggro}); })()"))
            shot('o4-sleepers')
            r = ev("(()=>{ const b=G.omen.bell; const r1=__goto(b.x,b.y,90,0.9); const r2=__wait(1.6); return r1+' '+r2+' rung:'+!!G.omen.rung+' left:'+G.omen.left+' cap:'+G.flowCap; })()"); print(' bell', r); shot('o4-rung')
            r = ev("__fight(240, ()=>G.omen.done)"); print(' fight', r, ev("__st()"), 's:', ev("JSON.stringify(P.story.s)"), 'cap', ev("G.flowCap")); shot('o4-done')
            if r != 'done': print('  STALL', ev("(()=>{ const pl=G.pl, m=G.map; return 'pl '+pl.x.toFixed(1)+','+pl.y.toFixed(1)+' free:'+freeAt(pl.x,pl.y,0.24)+' auto:'+S.auto+' inp '+JSON.stringify(input)+' paused:'+G.paused+' :: '+G.ens.filter(e=>!e.dead).map(e=>e.key+(e.woke?'w':'')+(e.minion?'m':'')+' @'+e.x.toFixed(1)+','+e.y.toFixed(1)+' d'+dist(e.x,e.y,pl.x,pl.y).toFixed(1)+' flow'+m.flow[Math.floor(e.y)*m.w+Math.floor(e.x)]+' ai:'+e.ai+' aggro:'+e.aggro+' hp'+Math.round(e.hp)+'/'+Math.round(e.maxHp)+(e.elite?' E'+e.mods.join(','):'')).join(' | '); })()"))
        if want('camp7'):
            ev("__hero(7)"); print('enter 7:', ev("__enter(7)"), ev("__st()"), 'ghosts', ev("G.allies.map(a=>a.kind+(a.inv?'*':'')).join(',')")); shot('o7-arrive')
            r = ev("(()=>{ const out=[]; for(const p of G.props.filter(p=>p.k==='remains')){ out.push(__goto(p.x,p.y,90,0.8)); out.push(__wait(1.4)); out.push('n'+G.omen.n+'a'+G.allies.length); } return out.join(' '); })()")
            print(' remains', r, ev("__st()"), 's:', ev("JSON.stringify(P.story.s)")); shot('o7-done')
            # ghosts must not follow to the next floor
            print(' next floor allies', ev("(()=>{ startFloor(8); return G.allies.length+' omen:'+G.omen; })()"))
        if want('hatch'):
            ev("__hero(9)"); print('enter 9:', ev("__enter(9)"), ev("__st()"), 'eggs', ev("G.ens.filter(e=>e.egg).length")); shot('o9-arrive')
            print(' hatch test', ev("(()=>{ const e=G.ens.find(e=>e.egg); const n0=G.ens.length; G.pl.x=e.x+1.9; G.pl.y=e.y; if(!freeAt(G.pl.x,G.pl.y,0.3)) G.pl.x=e.x-1.9; S.auto=false; updateVis(true); const r=__wait(1.9); S.auto=true; return r+' eggdead:'+e.dead+' hatchlings:'+G.ens.filter(x=>x.key==='hatchling'&&!x.dead).length; })()"))
            shot('o9-hatched')
            r = ev("(()=>{ let g=0; while(!G.omen.done && g++<30){ const e=G.ens.filter(e=>e.egg&&!e.dead).sort((a,b)=>dist(a.x,a.y,G.pl.x,G.pl.y)-dist(b.x,b.y,G.pl.x,G.pl.y))[0]; if(!e) break; __step(30, dt=>{ const pl=G.pl; if(pl.hp<G.st.maxHp*0.4) pl.hp=G.st.maxHp; if(e.dead) return true; const d=dist(pl.x,pl.y,e.x,e.y); if(d-e.r<G.st.range*0.9 && los(pl.x,pl.y,e.x,e.y)){ input.mx=input.my=0; input.attack=true; } else { const v=__bfsStep(e.x,e.y), l=Math.hypot(v[0],v[1])||1; input.mx=v[0]/l; input.my=v[1]/l; input.attack=false; } }); } return 'broken '+G.omen.n+'/'+G.omen.need+' eggsLeft '+G.ens.filter(e=>e.egg&&!e.dead).length; })()")
            print(' eggs', r, ev("__st()"), 's:', ev("JSON.stringify(P.story.s)")); shot('o9-done')
        if want('host'):
            ev("__hero(12)"); print('enter 12:', ev("__enter(12)"), ev("__st()"), 'ice', ev("G.ens.filter(e=>e.ice).length")); shot('o12-arrive')
            print(' immune test', ev("(()=>{ const e=G.ens.find(e=>e.ice); const hp=e.hp; const d=damageEnemy(e,{phys:99999},{}); return 'dmg:'+d+' hpSame:'+(e.hp===hp)+' nearest:'+!!nearestEnemy(50,false); })()"))
            r = ev("(()=>{ const out=[]; for(const p of G.props.filter(p=>p.k==='statue')){ out.push(__goto(p.x,p.y,90,1.6)); } return out.join(' ')+' n'+G.omen.n+' allies'+G.allies.length+' thawed'+G.ens.filter(e=>!e.ice&&!e.dead).length; })()")
            print(' statues', r, ev("__st()"), 's:', ev("JSON.stringify(P.story.s)")); shot('o12-done')
        if want('hour'):
            ev("__hero(14)"); print('enter 14:', ev("__enter(14)"), ev("__st()"), 'spikes', ev("G.haz.filter(h=>h.k==='spike').length")); shot('o14-arrive')
            print(' still', ev("(()=>{ S.auto=false; __wait(1.0); const a=G.tflow; input.mx=1; __step(0.5); const b2=G.tflow; input.mx=0; S.auto=true; return 'still:'+a.toFixed(2)+' moving:'+b2.toFixed(2); })()"))
            # a projectile in the air must hang there while the hero stands still
            print(' frozen shot', ev("(()=>{ S.auto=false; const pl=G.pl; let dx=1,dy=0; for(const d of [[1,0],[-1,0],[0,1],[0,-1]]) if(freeAt(pl.x+d[0]*2,pl.y+d[1]*2,0.3)&&freeAt(pl.x+d[0],pl.y+d[1],0.3)){dx=d[0];dy=d[1];break;} G.projs.push({x:pl.x+dx*2,y:pl.y+dy*2,vx:dy*1,vy:dx*1,r:0.16,life:50,own:'e',dmg:1,el:'phys',col:'#fff'}); const p=G.projs[G.projs.length-1]; __wait(1.0); const x1=p.x+p.y; __wait(1.0); const moved=Math.abs(p.x+p.y-x1); const alive=G.projs.includes(p); S.auto=true; p.dead=true; return 'moved '+moved.toFixed(3)+' in 1s alive:'+alive; })()"))
            shot('o14-still')
            r = ev("(()=>{ const p=G.props.find(p=>p.k==='hourglass'); return __goto(p.x,p.y,120,0.7)+' tflow:'+G.tflow+' haste:'+!!buffOn('haste'); })()")
            print(' hourglass', r, ev("__st()"), 's:', ev("JSON.stringify(P.story.s)")); shot('o14-done')
        if want('bellows'):
            ev("__hero(17)"); print('enter 17:', ev("__enter(17)"), ev("__st()"), 'plates', ev("G.props.filter(p=>p.k==='plate').length"), 'rooms', ev("G.map.rooms.length")); shot('o17-arrive')
            print(' off plate', ev("(()=>{ const pl=G.pl; let q=null; for(let i=0;i<200&&!q;i++){ const c=freeSpotNear(pl.x,pl.y,0.5,4); if(!onPlate(c[0],c[1])) q=c; } pl.x=q[0]; pl.y=q[1]; G.ens=G.ens.filter(e=>dist(e.x,e.y,pl.x,pl.y)>14); G.omen.t=0.05; pl.hp=G.st.maxHp; S.auto=false; __wait(0.1); return 'hp% after breath '+Math.round(pl.hp/G.st.maxHp*100)+' on:'+onPlate(pl.x,pl.y)+' fireRes:'+G.st.res.fire; })()"))
            shot('o17-burn')
            print(' on plate', ev("(()=>{ const pl=G.pl, p=G.props.filter(p=>p.k==='plate').sort((a,b)=>dist(a.x,a.y,pl.x,pl.y)-dist(b.x,b.y,pl.x,pl.y))[0]; const r=__goto(p.x,p.y,40,0.5); G.omen.t=0.05; pl.hp=G.st.maxHp; pl.burnT=0; __wait(0.1); const h=Math.round(pl.hp/G.st.maxHp*100); G.omen.t=2.2; __wait(0.4); S.auto=true; return r+' hp% after breath '+h+' on:'+onPlate(pl.x,pl.y); })()"))
            shot('o17-plate')
            r = ev("(()=>{ const pl=G.pl; G.omen.n=11; const q=freeSpotNear(pl.x,pl.y,3,4.5); const e=spawnEnemy('imp',q[0],q[1],17,0); e.hp=e.maxHp*0.3; const p=G.props.filter(p=>p.k==='plate').sort((a,b)=>dist(a.x,a.y,pl.x,pl.y)-dist(b.x,b.y,pl.x,pl.y))[0]; pl.x=p.x; pl.y=p.y; G.omen.t=0.2; __wait(0.5); return 'n'+G.omen.n+' done:'+!!G.omen.done+' impdead:'+e.dead; })()")
            print(' forge kill', r, ev("__st()"), 's:', ev("JSON.stringify(P.story.s)")); shot('o17-done')
        if want('chain'):
            ev("__hero(19)"); print('enter 19:', ev("__enter(19)"), ev("__st()"), 'anchors', ev("G.ens.filter(e=>e.anchor).length")); shot('o19-arrive')
            r = ev("(()=>{ const out=[]; for(const a of G.ens.filter(e=>e.anchor)){ out.push(__goto(a.x,a.y,120,1.0)); out.push(__fight(60, ()=>a.dead)); out.push('n'+G.omen.n); } return out.join(' ')+' allies:'+G.allies.map(a=>a.kind).join(','); })()")
            print(' anchors', r, ev("__st()"), 's:', ev("JSON.stringify(P.story.s)")); shot('o19-done')
        if want('unlit'):
            ev("__hero(22)"); print('enter 22:', ev("__enter(22)"), ev("__st()"), 'lamps', ev("G.props.filter(p=>p.k==='lamp').length")); shot('o22-arrive')
            print(' drain', ev("(()=>{ S.auto=false; const l0=G.omen.light; __wait(5); const l1=G.omen.light; G.omen.light=0.5; G.pl.hp=G.st.maxHp; __wait(8); S.auto=true; return 'light '+l0+'->'+l1.toFixed(1)+' then out: light '+G.omen.light+' visR '+G.visR.toFixed(2)+' hp% '+Math.round(G.pl.hp/G.st.maxHp*100); })()"))
            shot('o22-dark')
            r = ev("(()=>{ const out=[]; for(const p of G.props.filter(p=>p.k==='lamp')){ out.push(__goto(p.x,p.y,120,0.7)+':'+Math.round(G.omen.light)); } return out.join(' '); })()")
            print(' lamps', r, ev("__st()"), 's:', ev("JSON.stringify(P.story.s)")); shot('o22-done')
        if want('fell'):
            ev("__hero(24)"); ev("P.deaths=5; P.story.dl=[3,7,19]")
            print('enter 24:', ev("__enter(24)"), ev("__st()"), 'hollows', ev("G.ens.map(e=>e.name+(e.elite===2?'**':'*')).join(' | ')"), 'props', ev("G.props.filter(p=>p.k==='grave').length")); shot('o24-arrive')
            ev("(()=>{ const e=G.ens[0]; return __goto(e.x,e.y,60,4); })()"); shot('o24-hollow')
            print(' fight', ev("__fight(300, ()=>G.omen.done)"), ev("__st()"), 's:', ev("JSON.stringify(P.story.s)")); shot('o24-done')
        print('PAGE ERRORS', errs[:8], 'js errs', ev("__errs.slice(0,5)"))
        b.close()
main()
