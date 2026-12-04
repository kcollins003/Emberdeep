import sys, json
from playwright.sync_api import sync_playwright
exec(open('test/run.py').read().split("def main")[0])
FUZZ = r'''
window.__fuzz = function(n){
  const bad=[]; const skip={abandon:1,descend:1,rift:1,daily:1,origin:1,cont:1,newhero:1,hc:1,back:1};
  const inv=()=>{ const ids={}; const all=[...SLOTS.map(s=>P.equip[s]).filter(Boolean),...P.inv,...P.stash,...P.shop]; for(const it of all){ if(ids[it.id]) return 'dup item '+itemName(it); ids[it.id]=1; if(!BASES[it.base]) return 'bad base'; if(it.aff.some(a=>!AFFIXES[a.a]||!isFinite(a.v))) return 'bad affix on '+itemName(it); }
    if(P.gold<0||!isFinite(P.gold)) return 'gold '+P.gold; for(const k in P.mats) if(P.mats[k]<0||!isFinite(P.mats[k])) return 'mat '+k+' '+P.mats[k];
    if(P.pts<0||P.sp<0||P.pg.pts<0) return 'neg points'; if(P.inv.length>INV_MAX) return 'inv overflow '+P.inv.length; if(P.stash.length>STASH_MAX) return 'stash overflow';
    for(const k in P.gems) if(P.gems[k]<=0) return 'gem count '+k; if(P.shards<0||P.keys<0) return 'neg key/shard';
    const socketed={}; for(const it of all) for(const g of it.sock) if(g&&g.L){ if(socketed[g.L]) return 'lgem twice '+g.L; socketed[g.L]=1; }
    for(const id in P.lgems){ if(!!P.lgems[id].in!==!!socketed[id]) return 'lgem flag mismatch '+id+' in='+P.lgems[id].in+' socketed='+!!socketed[id]; }
    const st=computeStats(); for(const k of ['dps','skillPow','tough','maxHp','maxMp','armor','aps']) if(!isFinite(st[k])||st[k]<0) return 'stat '+k+'='+st[k];
    for(const sl of SLOTS){ const it=P.equip[sl]; if(it){ const want=BASES[it.base].slot; if(want!==sl && !(want==='ring'&&sl.startsWith('ring'))) return 'wrong slot '+sl+' holds '+it.base; } }
    for(const id of P.bar) if(id && (!SKILLS[id]||!SKILLS[id].active||!rank(id))) return 'bar has '+id;
    for(const id in P.skills) if(P.skills[id]>MAX_RANK) return 'rank over '+id;
    return null; };
  let last='';
  for(let i=0;i<n;i++){
    try{
      const r=Math.random();
      if(r<0.12){ const tabs=tabsFor(); UI.tab=tabs[Math.floor(Math.random()*tabs.length)][0]; closeSheet(); renderPanel(); last='tab '+UI.tab; }
      else if(r<0.3){ const all=[...SLOTS.map(s=>P.equip[s]).filter(Boolean),...P.inv,...P.stash,...P.shop]; if(all.length){ const it=all[Math.floor(Math.random()*all.length)]; openSheet(it.id); last='sheet '+itemName(it); } }
      else { const root=UI.sheet&&Math.random()<0.85?document.getElementById('card'):document.getElementById('panel'); const els=[...root.querySelectorAll('[data-act]:not([disabled])')].filter(e=>!skip[e.dataset.act]); if(els.length){ const el=els[Math.floor(Math.random()*els.length)]; last='act '+el.dataset.act+' '+JSON.stringify(el.dataset); el.click(); } }
      if(Math.random()<0.02){ P.gold+=3000; addMats({scrap:20,dust:20,crystal:10,ember:1}); P.shards+=3; }
      if(Math.random()<0.03 && P.inv.length<INV_MAX-2){ P.inv.push(makeItem(1+Math.floor(Math.random()*30),{})); }
      if(Math.random()<0.01){ P.pts+=5; P.sp+=2; P.pg.pts+=2; }
    }catch(e){ bad.push('EXC after '+last+': '+(e.stack||e)); break; }
    const v=inv(); if(v){ bad.push(v+' after '+last); break; }
  }
  return bad;
};
'''
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    tot=[]
    for seed in range(int(sys.argv[1]) if len(sys.argv)>1 else 6):
        page = br.new_context(viewport={'width':390,'height':844}).new_page(); errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
        page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}"); page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(250); page.evaluate(BOT); page.evaluate(FUZZ)
        page.click(f'[data-k="{["warrior","rogue","sorcerer","conjurer"][seed%4]}"]'); page.wait_for_timeout(80)
        page.evaluate("S.sfx=false;S.music=false; P.level=25; P.pts=40; P.sp=20; P.gold=20000; P.maxFloor=18; P.dreadMax=3; P.riftMax=4; P.keys=3; P.shards=12; addMats({scrap:200,dust:200,crystal:80,ember:6}); for(let i=0;i<28;i++)P.inv.push(makeItem(5+i%20,{rar:i%5})); for(const k of GEM_KEYS){addGem(k,0,6);addGem(k,1,3);} restock(); renderPanel();")
        bad=page.evaluate("__fuzz(2500)")
        print('seed',seed,'bad',bad[:2],'pageerr',errs[:2])
        tot+=bad+errs
        page.close()
    print('TOTAL ISSUES', len(tot))
    br.close()
