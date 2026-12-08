ST = r'''
zoneCard = window.__zoneCard || zoneCard;   // the harness swaps the card for the banner; this test wants the real one
// stage a phone-size shot of a zone in play: the hero in the best-dressed room, a rat, a bat and the zone's smallest monster, loot of three grades and gold on the floor, the world held still
window.__stage = function(){
  tutHide(); if(window.hideLore) hideLore(true); zoneHide(); const m=G.map; let best=null, bn=-1;
  const inR=(r,o)=>o.x>=r.x&&o.x<r.x+r.w&&o.y>=r.y&&o.y<r.y+r.h;
  for(const r of m.rooms){ if(r===m.start||r.boss) continue; const n=m.dressS.filter(d=>inR(r,d)).length+m.dressG.filter(d=>inR(r,d)).length*0.5+(r.w*r.h>50?1:0); if(n>bn){bn=n;best=r;} }
  const pl=G.pl; pl.x=best.cx+0.5; pl.y=best.cy+0.5; camX=pl.x; camY=pl.y;
  G.ens=[]; G.lurk=[]; G.zones=[]; G.projs=[]; G.items=[]; G.allies=[];
  const small=m.theme.pool.slice().sort((a,b)=>MON[a].r-MON[b].r)[0];
  const sp=(k,dx,dy)=>{ const e=spawnEnemy(k,pl.x+dx,pl.y+dy,G.floor,0); e.aggro=false; return e; };
  sp('rat',1.7,-1.1); sp('bat',-1.9,-0.9); sp(small,1.4,1.5);
  [0,1,2].forEach((r,i)=>G.items.push({k:'item',item:makeItem(G.floor,{rar:r}),x:pl.x-1.6+i*1.1,y:pl.y+2.2,t:1}));
  G.items.push({k:'gold',amt:20,x:pl.x+1.9,y:pl.y+0.4,t:1});
  updateVis(true); FL.iris=0; FL.flash=0; $('toasts').innerHTML=''; $('banner').classList.remove('show'); G.paused=true; return best.w+'x'+best.h+' '+bn;
};
// the same view without Stage 6: calm floors, caps and dressing switched off (the "before" shot)
window.__before = function(on){ for(const k in ART) if(/^(t\d_[ck]|d_|g_)/.test(k)) ART[k].ok=!on; for(const k in tileCache) delete tileCache[k]; };
'''
# 3.7 Stage 6 "Place": camp scene and its stations, zone cards, calm floors and wall caps, dressed rooms, the pixel toggle, missing-file fallbacks, sameness of seeded layouts.
# usage: python3 test/place.py   -> shots/place-*.png ; one line per check ending True/False, then ERRORS [...]
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
URL = 'file:///home/claude/game/web/index.html'; errs = []
def chk(name, ok, extra=''): print(name, extra, bool(ok))
def boot(b, w=390, h=844, block=False):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
    if block: page.route('**/scene/**', lambda r: r.abort())
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto(URL); page.wait_for_timeout(1200); page.evaluate(BOT); page.evaluate(H); page.evaluate(ST)
    page.click('[data-k="warrior"]'); page.wait_for_timeout(300); return ctx, page
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx, page = boot(b); ev = page.evaluate
    # ---- camp scene: a hero with the forge and trader open
    ev("__hero(12,'warrior'); recalc(); P.note36=0; P.unq=[]; enterCamp(); UI.runMsg=''; renderPanel()"); page.wait_for_timeout(900); ev("renderPanel()"); page.wait_for_timeout(200)
    chk('camp scene shown', ev("document.body.classList.contains('camped') && !!document.querySelector('.campscene') && !!document.querySelector('#pbody h3 small')"))
    spots = ev("[...document.querySelectorAll('.spot[data-t]')].map(e=>e.dataset.t)"); chk('camp stations (floor 12)', sorted(spots) == sorted(['forge', 'trade', 'bag', 'stash', 'chron']), spots)
    dy = ev("(()=>{const r=document.querySelector('[data-act=descend]').getBoundingClientRect(); return [Math.round(r.top), Math.round(r.bottom), innerHeight]})()"); chk('Descend visible without scrolling at 390x844', dy[1] < dy[2], dy)
    chk('camp canvas idle behind the panel', ev("(()=>{ let n=0; const o=ctx.drawImage; ctx.drawImage=function(){n++; return o.apply(this,arguments)}; render(); ctx.drawImage=o; return n===0 })()"))
    page.screenshot(path='shots/place-camp.png')
    ev("$('pbody').scrollTop=600"); page.wait_for_timeout(200); page.screenshot(path='shots/place-camp-scrolled.png'); ev("$('pbody').scrollTop=0"); page.wait_for_timeout(100)
    for t in ['forge', 'trade', 'bag', 'stash', 'chron']:
        ev("UI.tab='camp'; renderPanel(); $('pbody').scrollTop=0"); page.wait_for_timeout(150)
        page.tap(f'.spot[data-t="{t}"]'); page.wait_for_timeout(250)
        chk('station ' + t + ' opens its tab', ev("UI.tab") == t, ev("UI.tab"))
        if t == 'forge': page.screenshot(path='shots/place-camp-tabs.png')
    # a hero before floor 8: no forge or trader in the picture, and tapping where they stand opens nothing
    ev("P.maxFloor=3; P.unl={}; unlockCheck(true); UI.tab='camp'; UI.floor=3; renderPanel(); $('pbody').scrollTop=0"); page.wait_for_timeout(250)
    spots = ev("[...document.querySelectorAll('.spot[data-t]')].map(e=>e.dataset.t)"); chk('locked stations hidden (floor 3)', 'forge' not in spots and 'trade' not in spots, spots)
    for t, c in [('forge', 0), ('trade', 1)]:
        pt = ev(f"(()=>{{const r=document.querySelector('.campscene').getBoundingClientRect(), c=CAMP_SPOTS[{c}]; return [r.left+r.width*c[2]/100, r.top+r.height*c[3]/100]}})()")
        page.touchscreen.tap(pt[0], pt[1]); page.wait_for_timeout(250); chk('locked ' + t + ' does nothing', ev("UI.tab") == 'camp' and not ev("UI.modal") and ev("$('tip').hidden"), ev("UI.tab"))
    page.screenshot(path='shots/place-camp-locked.png')
    # floor picker carries the zone's card once the hero has seen it
    ev("P.maxFloor=12; P.zc=7; UI.floor=12; unlockCheck(true); renderPanel()"); page.wait_for_timeout(700); ev("renderPanel()"); page.wait_for_timeout(150)
    chk('floor slab shows the seen zone card', ev("!!document.querySelector('.slab.zcbg')")); page.screenshot(path='shots/place-camp-picker.png')
    ev("P.zc=1; UI.floor=12; renderPanel()"); page.wait_for_timeout(300); chk('no card behind an unseen zone', not ev("!!document.querySelector('.slab.zcbg')"))
    ctx.close()
    # ---- zone cards, then each zone in play (phone size 390x780)
    ctx, page = boot(b, 390, 780); ev = page.evaluate
    for z in range(5):
        f = z * 5 + 1
        ev(f"__hero({f},'warrior'); P.zc=0; P.kills=50; FL.card=null"); r = ev(f"__enter({f})"); page.wait_for_timeout(450)
        st = ev("JSON.stringify({show:!$('zcard').hidden, name:$('zcard').querySelector('b').textContent, sub:$('zcard').querySelector('i').textContent, hold:!!FL.card, zc:P.zc})")
        ok = ev("!$('zcard').hidden && !!FL.card && $('zcard').querySelector('b').textContent===G.map.theme.name && (P.zc & (1<<%d))>0" % z)
        ev("hideLore&&hideLore(true); tutHide()"); page.wait_for_timeout(500); page.screenshot(path=f'shots/place-card{z}.png'); chk(f'zone card {z}', ok, st)
        if z == 0:
            x0 = ev("[G.pl.x,G.pl.y,G.time]"); ev("input.mx=1"); page.wait_for_timeout(400); x1 = ev("[G.pl.x,G.pl.y]"); ev("input.mx=0")
            chk('the world holds while the card is up', abs(x1[0] - x0[0]) < 1e-6, [x0, x1])
            page.tap('#zcard'); page.wait_for_timeout(400); chk('a tap skips the card', ev("!FL.card && $('zcard').hidden"))
            page.screenshot(path='shots/place-card-skipped.png')
            ev("FL.card=null; __enter(3)"); page.wait_for_timeout(450); chk('seen zone, not its first floor: plain banner', ev("$('zcard').hidden && $('banner').classList.contains('show') && $('banner').children[0].textContent===G.map.theme.name"))
        page.wait_for_timeout(2400)
    chk('card gone after its time', ev("!FL.card"))
    # each zone in play with calm floors, caps and dressing; then the same view without them (before)
    for z, f in enumerate([3, 8, 13, 18, 23]):
        ev(f"__hero({f},'warrior'); P.zc=31; P.kills=50"); ev(f"__enter({f})"); page.wait_for_timeout(350); room = ev("__stage()"); page.wait_for_timeout(500)
        T = ev("(()=>{const T=tilesFor(G.map.theme); return {art:T.art, calm:T.calm, cap:!!T.cap, dS:G.map.dressS.length, dG:G.map.dressG.length, kinds:G.map.kinds.join(',')}})()")
        chk(f'zone {z} floor {f}: calm floors, caps, dressing', T['art'] and T['calm'] and T['cap'] and T['dS'] > 10 and T['dG'] > 5, T)
        page.screenshot(path=f'shots/place-zone{z}.png'); ev("__before(true)"); page.wait_for_timeout(300); page.screenshot(path=f'shots/place-zone{z}-before.png'); ev("__before(false); G.paused=false")
    # caps: a wall top shut in by other tops has no lip; tops beside floor have one on that side
    m = ev("""(()=>{ const m=G.map, W=m.w; let shut=-1, open=0, faces=0; for(let y=2;y<m.h-2;y++) for(let x=2;x<W-2;x++){ const i=y*W+x; if(m.t[i]) continue; if(m.t[i+W]){faces++; continue;} const v=m.crack&&!m.crack.open?m.crack:null; if(v && Math.abs(x+0.5-v.cx)<3.6 && Math.abs(y+0.5-v.cy)<3.6) continue;
        const k=capMask(m,x,y,i), any=m.t[i-1]||m.t[i+1]||m.t[i-W]||(!m.t[i+W]&&m.t[i+2*W]); if(!any && shut<0) shut=k; if(any && !k) return 'missing lip at '+x+','+y; if(any) open++; } return JSON.stringify({shut,open,faces}); })()""")
    chk('caps: lip only where a top meets open ground', m.startswith('{') and '"shut":0' in m, m)
    vt = ev("""(()=>{ for(let n=0;n<40;n++){ __enter(4+n%6); FL.card=null; const m=G.map, c=m.crack; if(!c) continue; const W=m.w, ax=Math.round(c.cx-0.5), ay=Math.round(c.cy-0.5);
        const bits=()=>{ let b=0; for(let y=ay-1;y<=ay+1;y++) for(let x=ax-1;x<=ax+1;x++) for(const [dx,dy,bit] of [[-1,0,8],[1,0,2],[0,1,4]]){ const X=x+dx, Y=y+dy, i=Y*W+X; if(m.t[i]||m.t[i+W]) continue; if(capMask(m,X,Y,i)&bit) b++; } return b; };
        m.cap=null; const before=bits(); openVault(); const after=bits(); return JSON.stringify({floor:G.floor, before, after}); } return 'no vault'; })()""")
    chk('a hidden vault shows no lip until it is opened', '"before":0' in vt and '"after":0' not in vt, vt)
    ev("__enter(5)"); page.wait_for_timeout(400); ev("FL.card=null; zoneHide(); hideLore&&hideLore(true); tutHide(); const r=G.map.rooms.find(r=>r.boss); G.pl.x=r.cx+0.5; G.pl.y=r.y+r.h-2.5; camX=G.pl.x; camY=G.pl.y; G.boss.aggro=false; updateVis(true); G.paused=true; $('toasts').innerHTML=''; $('banner').classList.remove('show'); FL.iris=0")
    page.wait_for_timeout(500); page.screenshot(path='shots/place-boss.png'); chk('boss lair has its pillars', ev("G.map.dressS.filter(d=>d.k===DRESS_TALL[0]).length>=3")); ev("G.paused=false")
    # ---- dressing never sits on a doorway, near a chest, shrine, hazard or the stairs, or outside a room; and it changes nothing seeded
    bad = ev("""(()=>{ const out=[]; for(let n=0;n<50;n++){ const f=1+(n%24); __hero(f); __enter(f); FL.card=null; const m=G.map, W=m.w;
        for(const d of m.dressS){ const tx=Math.floor(d.x), ty=Math.floor(d.y), r=m.rooms.find(r=>tx>=r.x&&tx<r.x+r.w&&ty>=r.y&&ty<r.y+r.h); if(!r){out.push('outside '+f); continue;}
          if(!m.t[ty*W+tx]) out.push('on wall '+f);
          const door=[[0,-1],[0,1],[-1,0],[1,0]].some(([dx,dy])=>{ const x=tx+dx,y=ty+dy; return (x<r.x||x>=r.x+r.w||y<r.y||y>=r.y+r.h) && m.t[y*W+x]; }); if(door) out.push('doorway '+f+' '+d.k);
          for(const p of G.props) if(dist(p.x,p.y,d.x,d.y)<0.95 && !p.vault) out.push('near '+p.k+' '+f);
          for(const h of G.haz) if(dist(h.x,h.y,d.x,d.y)<0.95) out.push('near hazard '+f);
          if(m.stairs && dist(m.stairs.x,m.stairs.y,d.x,d.y)<1.2) out.push('near stairs '+f); }
        enterCamp(); } return out.slice(0,8).join(' | ')||'none'; })()""")
    chk('50 floors: no dressing on doorways, by props, hazards, stairs, or outside rooms', bad == 'none', bad)
    same = ev("""(()=>{ const snap=()=>JSON.stringify({r:G.map.rooms.map(r=>[r.x,r.y,r.w,r.h]), e:G.ens.map(e=>[e.d.name,+e.x.toFixed(4),+e.y.toFixed(4),e.elite]), p:G.props.map(p=>[p.k,p.x,p.y]), h:G.haz.map(h=>[h.k,h.x,h.y]), s:G.map.stairs, st:G.map.start.cx, next:Math.random()});
        const run=(dress)=>{ const mr=Math.random; Math.random=mulberry32(4242); const keep=window.dressFloor; if(!dress) window.dressFloor=function(m){ m.dressG=[]; m.dressS=[]; }; let calls=0;
          try{ genFloor(8,false,false); const R=Math.random; Math.random=function(){calls++; return R();}; dressFloor(G.map); Math.random=R; return [snap(), calls]; } finally { window.dressFloor=keep; Math.random=mr; } };
        const a=run(false), b=run(true); return JSON.stringify({same:a[0]===b[0], randomCallsInDress:b[1]}); })()""")
    chk('seeded floor 8 identical with and without dressing (no Math.random used)', '"same":true' in same and '"randomCallsInDress":0' in same, same)
    rift = ev("""(()=>{ __hero(20); const go=()=>{ enterCamp(); startFloor(10,{L:2,t:240,prog:0,need:10,guard:false,done:false,seed:777}); return JSON.stringify([G.map.rooms.map(r=>[r.x,r.y,r.w,r.h]),G.ens.map(e=>[e.d.name,+e.x.toFixed(3)]),G.map.dressS.map(d=>d.k+d.x)]); }; const a=go(), b=go(); enterCamp(); return a===b; })()""")
    chk('a seeded rift is laid out and dressed the same twice', rift)
    ctx.close()
    # ---- pixel mode: exactly the old game
    ctx, page = boot(b, 390, 780); ev = page.evaluate
    ev("S.pixel=true; artReady(); __hero(8,'warrior'); P.zc=0; enterCamp()"); page.wait_for_timeout(500); ev("renderPanel()")
    chk('pixel: old camp tab', ev("!document.body.classList.contains('camped') && !document.querySelector('.campscene') && !!document.querySelector('#pbody h3')"))
    ev("P.kills=50; __enter(6)"); page.wait_for_timeout(450)
    chk('pixel: plain banner, no card', ev("$('zcard').hidden && !FL.card && $('banner').classList.contains('show')"))
    ev("hideLore&&hideLore(true); tutHide()"); page.wait_for_timeout(300)
    chk('pixel: pixel tiles, no caps, no dressing drawn', ev("(()=>{const T=tilesFor(G.map.theme); return !T.art && !T.cap && pic('d_crate')===null && pic('g_rug')===null})()"))
    page.screenshot(path='shots/place-pixel.png')
    ev("S.pixel=false; artReady()"); page.wait_for_timeout(600); chk('painted again after the toggle', ev("(()=>{const T=tilesFor(G.map.theme); return T.art && T.calm && !!T.cap})()"))
    ev("enterCamp()"); page.wait_for_timeout(700); ev("renderPanel()"); chk('camp scene back after the toggle', ev("document.body.classList.contains('camped') && !!document.querySelector('.campscene')"))
    # missing keys: no calm floor or lip for the Crypt, three pieces gone
    ev("delete ART.t0_c0; delete ART.t0_ke; delete ART.d_crate; delete ART.d_sarc; delete ART.g_rug; for(const k in tileCache) delete tileCache[k]; __hero(3); __enter(3)"); page.wait_for_timeout(600)
    chk('missing keys fall back (old floors and tops, no errors)', ev("(()=>{const T=tilesFor(G.map.theme); return T.art && !T.calm && !T.cap})()") and not errs)
    # an old save: no P.zc at all
    ev("delete P.zc; FL.card=null; P.kills=50; __enter(11)"); page.wait_for_timeout(450); chk('old save without P.zc: card shows and the bit is set', ev("!$('zcard').hidden && P.zc===4"))
    ctx.close()
    # ---- scene files missing (blocked): old camp tab, plain banner at once
    ctx, page = boot(b, 390, 844, block=True); ev = page.evaluate
    ev("__hero(8,'warrior'); P.zc=0; enterCamp()"); page.wait_for_timeout(700); ev("renderPanel()")
    chk('no scene file: old camp tab', ev("!document.body.classList.contains('camped') && !document.querySelector('.campscene') && !!document.querySelector('#pbody h3')"))
    page.screenshot(path='shots/place-noscene-camp.png')
    ev("P.kills=50; window.__t0=performance.now(); __enter(6); window.__bt=0; const o=new MutationObserver(()=>{ if(!window.__bt && $('banner').classList.contains('show')) window.__bt=performance.now()-__t0; }); o.observe($('banner'),{attributes:true})"); page.wait_for_timeout(700)
    bt = ev("window.__bt || ($('banner').classList.contains('show') ? -1 : 0)"); chk('no scene file: plain banner within 0.4 s, no card', ev("$('zcard').hidden && !FL.card") and (bt == -1 or 0 < bt <= 420), round(bt))
    page.screenshot(path='shots/place-noscene-floor.png')
    ctx.close(); b.close()
print('ERRORS', errs)
