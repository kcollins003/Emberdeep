# 3.10.1 "Sight": combat frames, fog edge, item picture, frozen silhouettes, omen art, HUD icons, boss face, Hollows and ghosts, hero at camp, trophy rise, remains, soft weather, sheets 129/130.
# usage: python3 test/sight.py              -> checks, shots/sight-*.png ; one line per check ending True/False, then FAILED [...] and ERRORS [...]
#        python3 test/sight.py views TAG    -> only the five comparison views (shots/sight-TAG-*.png) and the crowded-fight frame time
import json, sys, time, traceback
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
import os
URL = os.environ.get('SIGHT_URL', 'file:///home/claude/game/web/index.html'); errs = []; fails = []; T0 = time.time()
def chk(name, ok, extra=''):
    print(name, str(extra).replace('False', 'no').replace('True', 'yes')[:400], bool(ok))
    if not ok: fails.append(name)
ST = r'''
window.__clr = function(){ try{ P.unq=[]; tutHide(); }catch(e){} $('toasts').innerHTML=''; $('banner').classList.remove('show'); };
window.__quiet = function(){ for(const e of G.ens) if(!e.boss) e.dead=true; G.ens=G.ens.filter(e=>!e.dead); };
window.__bossAt = function(f){ __quiet(); const b=G.boss; __clr(); for(let i=0;i<40;i++) update(1/30); __clr(); b.aggro=false; b._intro=0; const q=freeSpotNear(b.x, b.y+3.5, 0.3, 2); G.pl.x=q[0]; G.pl.y=q[1]; updateVis(true); b.aggro=true; return b; };
window.__brawl = function(secs){ return __step(secs, dt=>{ const pl=G.pl, st=G.st; if(pl.hp<st.maxHp*0.4) pl.hp=st.maxHp; pl.mp=st.maxMp; let e=null, bd=1e9; for(const t of G.ens){ if(t.dead||t.ice) continue; const d=dist(pl.x,pl.y,t.x,t.y); if(d<bd){bd=d;e=t;} } if(!e) return true; e.aggro=true; const reach=st.proj?5:st.range*0.8; if(bd-e.r<reach && los(pl.x,pl.y,e.x,e.y)){ input.mx=input.my=0; input.attack=true; pl.dir=Math.atan2(e.y-pl.y,e.x-pl.x); for(const id of P.bar) if(id) castSkill(id); } else { const v=__bfsStep(e.x,e.y), l=Math.hypot(v[0],v[1])||1; input.mx=v[0]/l; input.my=v[1]/l; input.attack=false; } try{ render(); }catch(err){ __errs.push('R '+String(err.stack||err)); return true; } }); };
// the frame-time measure of test/flair.py: update + render n times
window.__perf = function(n){ let u=0, r=0, mx=0; const rs=[]; for(let i=0;i<n;i++){ const a=performance.now(); try{ update(1/60); }catch(e){ __errs.push(String(e.stack||e)); } const b=performance.now(); try{ render(); }catch(e){ __errs.push('R '+String(e.stack||e)); } const c=performance.now(); u+=b-a; r+=c-b; rs.push(c-b); mx=Math.max(mx,c-a); if(G.pl&&G.pl.hp<G.st.maxHp*0.4) G.pl.hp=G.st.maxHp; for(const e of G.ens) if(!e.boss && e.hp<e.maxHp*0.3) e.hp=e.maxHp; }
  rs.sort((x,y)=>x-y); const tr=rs.slice(0, Math.floor(n*0.97)); return {upd:+(u/n).toFixed(2), rend:+(r/n).toFixed(2), trim:+(tr.reduce((a,b)=>a+b,0)/tr.length).toFixed(2), med:+rs[n>>1].toFixed(2), worst:+mx.toFixed(1), ens:G.ens.filter(e=>!e.dead).length, allies:G.allies.length, fx:G.fx.length}; };
// a crowded fight: the hero in a room with n of the zone's monsters awake around them (life kept up so the crowd stays), minions out, weather and lights on
window.__crowd = function(n){ const pl=G.pl; pl.inv=1e6; const pool=G.map.theme.pool.filter(k=>MON[k].ai!=='exploder'); let k=0; for(let i=0;i<n*4 && k<n;i++){ const q=freeSpotNear(pl.x,pl.y,1.6,5.5); if(q[0]===pl.x&&q[1]===pl.y) continue; const e=spawnEnemy(pool[k%pool.length],q[0],q[1],G.floor, k%6===0?1:0); e.aggro=true; e.maxHp*=60; e.hp=e.maxHp; k++; } for(const id of P.bar) if(id) castSkill(id, true); return k; };
window.__view = function(){ G.paused=true; __clr(); $('lore').hidden=true; };
// what one render() draws: fillRect calls (style, w, h, y) and drawImage sources; fn runs with the spies on
window.__spy = function(fn){ const c=ctx, o={fr:[], di:[], fx:[]}; const fr=c.fillRect, di=c.drawImage, fd=window.fxDraw; c.fillRect=function(...a){ o.fr.push([String(c.fillStyle), a[2], a[3], a[1], a[0]]); return fr.apply(c,a); }; c.drawImage=function(...a){ o.di.push(a[0]); return di.apply(c,a); }; window.fxDraw=function(k,...a){ o.fx.push(k); return fd(k,...a); }; try{ fn(); } finally { c.fillRect=fr; c.drawImage=di; window.fxDraw=fd; } return o; };
// stand near e (a free spot), wake nothing else
window.__near = function(e, d){ const q=freeSpotNear(e.x, e.y+(d||2), 0.1, 1.2); G.pl.x=q[0]; G.pl.y=q[1]; updateVis(true); };
// stand r0 to r1 tiles from e on an open spot that sees it, by a fixed search (no random draw; nearest to straight below first); false if there is none
window.__nearFree = function(e, r0, r1){ for(let r=r0;r<=r1;r+=0.4) for(let k=0;k<16;k++){ const a=1.5708+(k%2?1:-1)*Math.ceil(k/2)*0.3927, x=e.x+Math.cos(a)*r, y=e.y+Math.sin(a)*r; if(freeAt(x,y,0.35) && los(x,y,e.x,e.y)){ G.pl.x=x; G.pl.y=y; updateVis(true); return true; } } return false; };
window.__mk = function(key, dx, dy){ const pl=G.pl, q=freeSpotNear(pl.x+(dx||1.5), pl.y+(dy||0), 0, 0.8); const e=spawnEnemy(key, q[0], q[1], G.floor); return e; };
0;
'''
def boot(b, w=390, h=844, block=None, init=''):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e) + ' @ ' + ' | '.join(l.strip() for l in str(getattr(e, 'stack', '') or '').split('\n')[1:3])))
    if block: page.route(block, lambda r: r.abort())
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1');localStorage.setItem('emberdeep.read1','1')}catch(e){}" + init)
    page.goto(URL); page.wait_for_timeout(1000); page.evaluate(BOT); page.evaluate(H); page.evaluate(ST)
    return ctx, page
def hero(page, origin='warrior'): page.click('[data-k="%s"]' % origin); page.wait_for_timeout(400)
def section(name, fn):
    t = time.time()
    try: fn()
    except Exception:
        print('Traceback in section', name); traceback.print_exc(); fails.append('section ' + name)
    print('-- section %s %.0f s' % (name, time.time() - t))
def settle(page, secs=1.2):   # let lazy sheets arrive while the game runs
    for _ in range(int(secs / 0.3)):
        page.evaluate("__step(0.3)"); page.wait_for_timeout(300)

# ---- the five views compared before and after, and the frame time in a crowded fight
def views(b, tag, nosight=False):
    init = "window.__noSight=1;" if nosight else ''
    out = {}
    ctx, page = boot(b, init=init); hero(page, 'rogue'); ev = page.evaluate
    # a fight in the Caverns (the edge of sight, weather, bodies)
    ev("__hero(8,'rogue'); __enter(8); hideLore&&hideLore()"); settle(page); ev("__brawl(2.5)"); settle(page, 0.9); ev("__brawl(0.8)")
    ev("__view()"); page.wait_for_timeout(120); page.screenshot(path='shots/sight-%s-fight.png' % tag); ev("G.paused=false")
    # the frozen floor (12, the Stilled Host): stand by a frozen one
    ev("__hero(12,'rogue'); __enter(12); hideLore&&hideLore()"); settle(page)
    r = ev("(()=>{ const I=G.ens.filter(e=>e.ice&&!e.dead); if(!I.length) return 0; I.sort((a,b)=>dist(a.x,a.y,G.pl.x,G.pl.y)-dist(b.x,b.y,G.pl.x,G.pl.y)); const e=I[0]; const q=freeSpotNear(e.x,e.y+2.2,0.2,1.2); G.pl.x=q[0]; G.pl.y=q[1]; updateVis(true); return I.length; })()")
    settle(page, 0.9); ev("__step(0.2)"); ev("__view()"); page.wait_for_timeout(120); page.screenshot(path='shots/sight-%s-frozen.png' % tag); ev("G.paused=false"); out['ice'] = r
    # a Frost Nova freeze on floor 13
    ev("__hero(13,'sorcerer'); __enter(13); hideLore&&hideLore()"); settle(page)
    ev("(()=>{ __quiet(); const pl=G.pl; for(let i=0;i<4;i++){ const q=freeSpotNear(pl.x,pl.y,1.4,2.4); const e=spawnEnemy(['wolf','frozen','wraith','skel'][i],q[0],q[1],13); e.aggro=true; e.freezeT=4; } })()"); settle(page, 0.6)
    ev("__view()"); page.wait_for_timeout(120); page.screenshot(path='shots/sight-%s-freeze.png' % tag); ev("G.paused=false")
    # the boss bar (floor 5), after the entrance
    ev("__hero(5,'warrior'); __enter(5); hideLore&&hideLore()"); settle(page); ev("__bossAt(5)")
    ev("(()=>{ let n=0; update(1/30); while(FL.intro && n<400){ update(1/30); n++; } })()"); settle(page, 0.6); ev("__brawl(1.0)"); ev("G.boss.hp=G.boss.maxHp*0.62")
    ev("__view()"); page.wait_for_timeout(120); page.screenshot(path='shots/sight-%s-boss.png' % tag); ev("G.paused=false")
    # a legendary item card and a set card (camp)
    ev("enterCamp()"); page.wait_for_timeout(300)
    ev("(()=>{ const L=makeItem(20,{rar:3,base:'sword'}); P.inv.push(L); openSheet(L.id); })()"); page.wait_for_timeout(300)
    page.screenshot(path='shots/sight-%s-card.png' % tag)
    out['card'] = ev("(()=>{ const c=$('card').getBoundingClientRect(); const bs=[...document.querySelectorAll('#card button')].map(b=>b.getBoundingClientRect().bottom); return {top:Math.round(c.top), bottom:Math.round(c.bottom), btn:Math.round(Math.max(...bs)), h:innerHeight, scroll:$('card').scrollHeight>$('card').clientHeight+2}; })()")
    ev("closeSheet()"); ev("(()=>{ const ks=Object.keys(SETS); const L=makeItem(20,{rar:4,base:'chest'}); P.inv.push(L); openSheet(L.id); })()"); page.wait_for_timeout(300)
    page.screenshot(path='shots/sight-%s-setcard.png' % tag); ev("closeSheet()")
    # the camp
    ev("UI.tab='camp'; renderPanel()"); page.wait_for_timeout(900)
    page.screenshot(path='shots/sight-%s-camp.png' % tag)
    # frame time: a crowded fight in the Hellforge (embers, lights, minions), conjurer
    ev("__hero(18,'conjurer'); __enter(18); hideLore&&hideLore()"); settle(page)
    ev("__quiet(); __crowd(22)"); settle(page, 1.5); ev("__brawl(1.0)")
    P = [ev("__perf(240)") for _ in range(3)]
    ev("__view()"); page.wait_for_timeout(120); page.screenshot(path='shots/sight-%s-crowd.png' % tag); ev("G.paused=false")
    out['perf'] = P; out['errs'] = ev("JSON.stringify(__errs.slice(0,4))")
    ctx.close()
    return out

def perf(b, nosight=False, runs=3):
    ctx, page = boot(b, init="window.__noSight=1;" if nosight else ''); hero(page, 'conjurer'); ev = page.evaluate
    ev("__hero(18,'conjurer'); __enter(18); hideLore&&hideLore()"); settle(page)
    ev("__quiet(); __crowd(22)"); settle(page, 1.5); ev("__brawl(1.0)")
    P = [ev("__perf(240)") for _ in range(runs)]
    ctx.close(); return P
if __name__ == '__main__' and len(sys.argv) > 1 and sys.argv[1] == 'perf':
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio'])
        for i in range(int(sys.argv[2]) if len(sys.argv) > 2 else 1):
            print('new drawing', json.dumps(perf(b))); print('__noSight  ', json.dumps(perf(b, True)))
        print('ERRORS', errs[:6]); b.close()
    sys.exit(0)
if __name__ == '__main__' and len(sys.argv) > 2 and sys.argv[1] == 'views':
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio'])
        o = views(b, sys.argv[2], len(sys.argv) > 3 and sys.argv[3] == 'nosight')
        print(json.dumps(o)); print('ERRORS', errs[:6])
        b.close()
    sys.exit(0)

if __name__ == '__main__':
  with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio'])
    ctx, page = boot(b); hero(page); ev = page.evaluate
    def shot(n, wait=120):
        ev("__view()"); page.wait_for_timeout(wait); page.screenshot(path='shots/sight-%s.png' % n); ev("G.paused=false")

    # ---- A0 combat frames
    def a0():
        ev("__hero(3,'warrior'); __enter(3); hideLore&&hideLore(); __quiet()"); settle(page)
        ev("window.__sk=__mk('skel',3.5,0); window.__sk2=__mk('skel',-3.5,0.5); for(const q of [__sk,__sk2]){ q.maxHp=q.hp=1e7; q.aggro=false; q.spd=0; } animFor(__sk.d); input.attack=false"); settle(page, 0.9)
        r = json.loads(ev("""JSON.stringify((()=>{ const e=__sk, A=animFor(e.d); if(!A) return {A:0}; e.windT=0; e.lunge=0; e.cd=9; e.aimT=0; G.time+=1;
          const pick=()=>{ const F=animPick(e, A, true); return F.act; };
          damageEnemy(e,{phys:1},{}); const t0=e.hitAt, a1=pick(); G.time+=0.05; const a2=pick(); G.time+=0.06; const a3=pick();
          G.time+=0.3; e.windT=0.3; damageEnemy(e,{phys:1},{}); const w1=pick(); e.windT=0;
          G.time+=0.5; const h0=e.hitAt; damageEnemy(e,{phys:1},{tick:1}); const tk=e.hitAt===h0;
          G.time+=0.5; damageEnemy(e,{phys:1},{}); const h1=e.hitAt; G.time+=0.1; damageEnemy(e,{phys:1},{}); const rate=e.hitAt===h1;
          e.hp=e.maxHp; return {A:1, a1, a2, a3, w1, tk, rate}; })())"""))
        chk('hit frame on a blow, gone after 90 ms', r.get('a1') == 'hit' and r.get('a2') == 'hit' and r.get('a3') != 'hit', r)
        chk('a wind-up is never replaced by the hit frame', r.get('w1') == 'attack', r)
        chk('a cloud tick shows no hit frame; at most one per 0.25 s', r.get('tk') and r.get('rate'), r)
        r = json.loads(ev("""JSON.stringify((()=>{ const e=__sk, A=animFor(e.d); e.windT=0; e.hitAt=-9; e.kbAt=undefined; let xs=[], sy=[]; const cap=(img,x,y,sc,fl,l,Q)=>{ xs.push(x); sy.push(Q.sy); };
          G.time+=1; const x0=e.x; damageEnemy(e,{phys:1},{crit:1}); const o1=[]; for(const dt of [0,0.06,0.13]){ const g=G.time; G.time+=dt; xs=[]; animDraw(e,A,true,poseReset(),false,cap,e.x,e.y,1,null); o1.push(+(xs[0]-e.x).toFixed(3)); G.time=g; }
          const moved=e.x!==x0; e.hitAt=-9; e.kbAt=undefined;
          const b2=[]; [__sk, __sk2].forEach((q,n)=>{ q.windT=0; q.aggro=false; if(!q._a) animPick(q,animFor(q.d),true); q._a.id=n*1.5; sy=[]; animDraw(q,animFor(q.d),true,poseReset(),false,cap,q.x,q.y,1,null); b2.push(+sy[0].toFixed(6)); });
          return {kb:o1, moved, breath:b2}; })())"""))
        # the breath phases come from each body's random a.id: pinned 1.5 apart (two random ids near the same trough rounded to the same 4 decimals)
        kb = r['kb']; chk('a crit draws the target pushed about 0.1 tile, back by 120 ms; its position is untouched', abs(abs(kb[0]) - 0.1) < 0.02 and 0 < abs(kb[1]) < 0.1 and abs(kb[2]) < 0.001 and not r['moved'], r)
        chk('idle bodies breathe up to 2% from the feet, out of phase', all(1 <= v <= 1.0201 for v in r['breath']) and r['breath'][0] != r['breath'][1], r)
        # a boss flinches on a blow (not only when stunned)
        ev("__hero(5,'warrior'); __enter(5); hideLore&&hideLore()"); settle(page); ev("__bossAt(5)"); ev("(()=>{ let n=0; update(1/30); while(FL.intro && n<400){ update(1/30); n++; } })()"); settle(page, 0.9)
        # animPick latches a running wind-up in e._a.w and, once windT is 0, takes it as the blow landing now (the recovery wins, rightly): clear the latch too
        r = ev("(()=>{ const e=G.boss, A=animFor(e.d); if(!A) return 'noA'; e.windT=0; e.castAt=0; e.cd=9; e.stunT=0; e.lunge=0; e.dashT=0; e.chargeT=0; e.aimT=0; G.time+=2; if(e._a){ e._a.st=-9; e._a.w=0; e._a.m=0; } e.atkAt=0; damageEnemy(e,{phys:1},{}); return animPick(e,A,false).act; })()")
        chk('the Bone King shows his hit frame on a blow, not stunned', r == 'hit', r)
        # whirlwind runs through its strikes
        r = ev("(()=>{ const pl=G.pl, A=heroAnim(); if(!A) return 'noA'; pl.whirl=1; const out=new Set(); for(const sp of [0.2,1.8,3.4,5.0]){ pl.spin=sp; out.add(heroPick(pl,A,false).i); } pl.whirl=0; return out.size; })()")
        chk('whirlwind shows four different strike frames as it turns', r == 4, r)
        # one evaluate: the fixed steps and the measured render, so no wall-clock frame runs between them (one 50 ms frame ages the 0.2 s arc out);
        # what would hold the world still (a hit stop, the slow-down, a card, a roll or leap) is cleared first
        r = json.loads(ev("JSON.stringify((()=>{ const pl=G.pl; G.paused=false; G.stop=0; FL.slowT=0; if(FL.card) zoneHide(); FL.intro=null; pl.roll=null; pl.leap=null; pl.whirlT=0; pl.whirl=0.6; pl.spin=1; for(let i=0;i<5;i++) update(1/30); return __spy(()=>render()).fx; })())"))
        chk('the painted crescent turns with the whirlwind', 'fx_slash' in r, r[:6]); shot('whirl', 60)
        ev("G.pl.whirl=0; G.boss.hitAt=G.time; G.boss.kbAt=G.time; G.boss.kbx=0; G.boss.kby=-1"); shot('bosshit', 30)
    section('A0 combat frames', a0)

    # ---- A1.5 the fog edge
    def fog():
        ev("__hero(8,'rogue'); __enter(8); hideLore&&hideLore()"); settle(page); ev("__brawl(2.0)"); settle(page, 0.6)
        # pinned: the floor round the hero is remembered (seen) beyond what he sees now, so both draws have dark-but-known tiles to wash (after a short
        # brawl that was luck: with none on screen both counts were 0); the camera is put on the hero and its zoom held, so both renders cover the same tiles
        r = json.loads(ev("""JSON.stringify((()=>{ const m=G.map, pl=G.pl, px=Math.floor(pl.x), py=Math.floor(pl.y); for(let y=Math.max(0,py-22);y<=Math.min(m.h-1,py+22);y++) for(let x=Math.max(0,px-14);x<=Math.min(m.w-1,px+14);x++) m.seen[y*m.w+x]=1; fogDirty=true; miniDirty=true; const z=camZ;
          const seen=on=>{ window.__noSight=on?0:1; camX=pl.x; camY=pl.y; camZ=z; camT=performance.now(); const ids=[]; const pe=window.poseEnemy; window.poseEnemy=function(e,s){ ids.push(G.ens.indexOf(e)); return pe(e,s); }; let o; try{ o=__spy(()=>render()); } finally { window.poseEnemy=pe; } window.__noSight=0; return {ids:ids.sort((a,b)=>a-b).join(','), wash:o.fr.filter(f=>f[0].indexOf('rgba(8, 6, 6, 0.62)')>=0||f[0].indexOf('rgba(8,6,6,0.62)')>=0).length, fr:o.fr.length}; };
          const a=seen(true), b=seen(false); return {cv: !!fogCv && fogCv.width===G.map.w*FOG_K, a, b}; })())"""))
        chk('the fog canvas exists, one per map (4 px a tile)', r['cv'], r['cv'])
        chk('the same enemies are drawn with the new edge as with the old', r['a']['ids'] == r['b']['ids'], r)
        chk('the new edge draws in runs: fewer fill calls than the per-tile wash', r['b']['wash'] > 0 and r['a']['wash'] < r['b']['wash'] and r['a']['fr'] < r['b']['fr'], r)
        r = ev("(()=>{ const v=fogV; update(1/60); render(); const same=fogV===v; G.pl.x+=1.05; for(let i=0;i<3;i++) update(1/60); render(); return [same, fogV!==v]; })()")
        chk('the fog is rebuilt only when what is seen changes', r[1], r)
        shot('fog'); ev("window.__noSight=1"); shot('fog-old'); ev("window.__noSight=0")
    section('fog', fog)

    # ---- A1.6 the item card
    def card():
        ev("enterCamp()"); page.wait_for_timeout(300)
        for nm, js in [('legend', "makeItem(20,{rar:3,base:'sword'})"), ('set', "makeItem(20,{rar:4,base:'chest'})"), ('magic', "makeItem(9,{rar:1,base:'helm'})")]:
            ev("(()=>{ const L=%s; P.inv.push(L); openSheet(L.id); })()" % js); page.wait_for_timeout(250)
            r = ev("(()=>{ const i=document.querySelector('#card .cpic img'), c=$('card').getBoundingClientRect(), bs=[...document.querySelectorAll('#card .acts button, #card > .btn, #card button.btn')].map(b=>b.getBoundingClientRect().bottom); return {pic: !!i && i.naturalWidth>0, ph: i?Math.round(i.getBoundingClientRect().height):0, top: Math.round(c.top), btn: Math.round(Math.max(0,...bs)), h: innerHeight}; })()")
            # 3.16.1 1B: the card also compares with what is worn; the tallest (a set chest with its set box) may scroll to Close: its first button must be on screen
            r['b0'] = ev("Math.round(document.querySelector('#card .acts .btn').getBoundingClientRect().bottom)")
            chk('%s card shows the item picture and its first button (Equip) is on screen at 390 x 844 (the rest fit, or the card scrolls to them)' % nm, r['pic'] and r['b0'] <= r['h'] and r['top'] >= 0, r)
            page.screenshot(path='shots/sight-card-%s.png' % nm); ev("closeSheet()")
        ev("S.pixel=true; artReady()")
        ev("(()=>{ const L=makeItem(20,{rar:3,base:'sword'}); P.inv.push(L); openSheet(L.id); })()"); page.wait_for_timeout(200)
        chk('pixel mode: no picture on the card', ev("!document.querySelector('#card .cpic')")); ev("closeSheet(); S.pixel=false; artReady()")
    section('card', card)

    # ---- A1.7 frozen creatures
    def frozen():
        ev("__hero(12,'rogue'); __enter(12); hideLore&&hideLore()"); settle(page)
        # stand 3.1 to 4.7 tiles off, in its sight (a fixed search, no random draw): within 2.7 tiles the hero thaws it in 0.6 s, and __near's random
        # spot (1 to 3.4 tiles) sometimes was that close, so the settle thawed it and nothing iced was drawn
        ev("(()=>{ const I=G.ens.filter(e=>e.ice&&!e.dead); I.sort((a,b)=>dist(a.x,a.y,G.pl.x,G.pl.y)-dist(b.x,b.y,G.pl.x,G.pl.y)); window.__ice=I[0]; for(const e of G.ens) if(!e.ice) e.dead=true; G.ens=G.ens.filter(e=>!e.dead); if(!__nearFree(__ice, 3.1, 4.7)) __near(__ice, 2.2); })()"); settle(page, 0.9)
        r = json.loads(ev("""JSON.stringify((()=>{ const e=__ice; const o=__spy(()=>render()); const box=o.fr.filter(f=>/127, ?212, ?255/.test(f[0])).length; const A=animFor(e.d), T=A&&A.t['#bfe8ff']; return {box, tint: !!(T&&T.filter(Boolean).length), rim: !!(T&&T.filter(Boolean).some(c=>c.ice)), nT: T?T.filter(Boolean).length:0}; })())"""))
        chk('floor 12: a frozen creature is drawn from its own iced, rimmed frame, no box', r['box'] == 0 and r['tint'] and r['rim'], r)
        chk('one iced frame per body (frozen holds one pose)', r['nT'] == 1, r)
        shot('frozen')
        ev("__hero(13,'sorcerer'); __enter(13); hideLore&&hideLore()"); settle(page)
        ev("(()=>{ __quiet(); const pl=G.pl; for(let i=0;i<4;i++){ const q=freeSpotNear(pl.x,pl.y,1.4,2.4); const e=spawnEnemy(['wolf','frozen','wraith','skel'][i],q[0],q[1],13); e.aggro=true; e.freezeT=6; } })()"); settle(page, 0.9)
        r = json.loads(ev("JSON.stringify(__spy(()=>render()).fr.filter(f=>/127, ?212, ?255/.test(f[0])).length)"))
        chk('a Frost Nova freeze: no box either', r == 0, r); shot('freeze')
    section('frozen', frozen)

    # ---- A1.8 omen rooms from existing art
    def omens():
        ev("__hero(7,'warrior'); __enter(7); hideLore&&hideLore()"); settle(page, 1.5)
        r = ev("(()=>{ const f=G.props.find(p=>p.k==='campfire'); __spy(()=>render()); return {fire: !!f, tint: !!(ART.d_fire && ART.d_fire.t && ART.d_fire.t['#9fe0d0']), bodies: ['tam','wren','odo'].map(k=>ALLY[k]._ak)}; })()")
        chk("floor 7: the Company's fire is the painted fire, ghost-teal", r['fire'] and r['tint'], r)
        chk('floor 7: Tam, Wren and Odo have three different bodies', len(set(r['bodies'])) == 3 and all(r['bodies']), r['bodies'])
        settle(page, 1.5); ev("(()=>{ for(const a of G.allies){ a.x=G.pl.x+(a.kind==='tam'?-1:a.kind==='wren'?1:0); a.y=G.pl.y-1; } })()"); shot('camp7')
        ev("__hero(17,'warrior'); __enter(17); hideLore&&hideLore()"); settle(page)
        r = ev("(()=>{ const P0=G.props.find(p=>p.k==='plate'); if(!P0) return {plate:0}; G.pl.x=P0.x; G.pl.y=P0.y+2; updateVis(true); __quiet(); const o=__spy(()=>render()); const xp=pic('x_plate'), gg=pic('g_grate'); return {plate:1, x: !!xp && o.di.includes(xp), g: !!gg && o.di.includes(gg), hasX: !!xp}; })()")
        chk('floor 17: the plates are painted iron (x_plate, or g_grate without sheet 129)', r.get('plate') and (r['x'] if r['hasX'] else r['g']), r); shot('plates')
        ev("__hero(19,'warrior'); __enter(19); hideLore&&hideLore()"); settle(page)
        r = ev("(()=>{ const C=G.props.find(p=>p.k==='captive'); if(!C) return {c:0}; G.pl.x=C.x; G.pl.y=C.y+2; updateVis(true); const o=__spy(()=>render()); const cg=pic('d_cage'), xc=pic('x_chain'); return {c:1, cage: o.di.includes(cg), chain: xc ? o.di.filter(i=>i===xc).length : -1}; })()")
        chk('floor 19: the spark sits in a cage; chains of painted links when sheet 129 is in', r.get('c') and r['cage'] and r['chain'] != 0, r); shot('spark')
        ev("__hero(2,'warrior'); __enter(2); hideLore&&hideLore()"); settle(page)
        r = ev("(()=>{ const E=G.props.find(p=>p.k==='echo'&&!p.used)||G.props.find(p=>p.k==='brazier'); if(!E) return {e:0}; G.pl.x=E.x; G.pl.y=E.y+1.5; updateVis(true); const o=__spy(()=>render()); return {e:E.k, runes: o.di.includes(pic('g_runes'))||o.di.includes(pic('g_scorch'))}; })()")
        chk('a decal lies under a story prop (runes under the echo / scorch under a lit brazier)', r.get('e') and r['runes'], r)
        # the Sapper's flask
        ev("__hero(9,'warrior'); __enter(9); hideLore&&hideLore(); __quiet()"); settle(page)
        r = ev("(()=>{ const e=__mk('sapper', 3, 0); if(!e) return 'nosapper'; e.aggro=true; let z=null; for(let i=0;i<200 && !z;i++){ update(1/30); z=G.zones.find(q=>q.k==='tele'&&q.fx!==undefined); G.pl.hp=G.st.maxHp; } if(!z) return 'nozone'; z.t=0.5; const o=__spy(()=>render()); return o.fx.includes('fx_p_flask'); })()" if ev("!!MON.sapper") else "'nosapper'")
        chk('a Sapper throws a painted flask in an arc before the bomb lands', r is True, r); shot('flask', 30)
        # d_well in a grotto
        r = ev("(()=>{ for(let i=0;i<30;i++){ const f=6+(i%4); __enter(f); hideLore&&hideLore(); if(G.map.dressS.some(d=>d.k==='d_well' && !d.scene)) return f; } return 0; })()")
        chk('d_well stands in the middle of a Caverns grotto', r, r)
    section('omens', omens)

    # ---- A1.9 HUD icons
    def hud():
        ev("__hero(14,'warrior'); __enter(14); hideLore&&hideLore(); __quiet()"); settle(page); ev("sceneLoad('icons')"); settle(page, 0.6)
        r = ev("""(()=>{ const pl=G.pl; pl.buffs.ironskin={t:6,v:1}; pl.buffs.warcry={t:4,v:1}; if(G.run&&G.run.boons){ G.run.boons.st.fury=1; G.run.boons.st.vigor=1; } const o=__spy(()=>drawHud()); const by=(safeTop+52)*DPR, h=14*DPR;
          const row=o.fr.filter(f=>Math.abs(f[3]-by)<1); return {icon: o.di.includes(pic('s_iron')) && o.di.includes(pic('s_warcry')), boons: !!(G.run&&G.run.boons), atlas: o.di.filter(i=>SCENES.icons&&i===SCENES.icons.im).length, tall: Math.max(0,...row.map(f=>f[2])), h, right: Math.max(0,...row.map(f=>f[4]+f[1]))/DPR, max: VW/DPR-104}; })()""")
        chk('HUD: Iron Skin and War Cry as their painted icons', r['icon'], r)
        chk('HUD: the chip row is no taller than before (14 px)', r['tall'] <= r['h'] + 0.01, r)
        chk('HUD: boons of the descent as medallions in the same row, short of the minimap', (not r['boons']) or r['atlas'] >= 2, r)
        shot('hud')
    section('hud', hud)

    # ---- A2.10 boss bar face, plaque banner, no banner over the entrance
    def bossbar():
        ev("__hero(5,'warrior'); P.story.b[5]=0; __enter(5); hideLore&&hideLore()"); settle(page); ev("sceneLoad('faces'); sceneLoad('trophies')"); settle(page, 0.6); ev("__bossAt(5)")
        r = ev("(()=>{ update(1/30); const on=!!FL.intro; banner('The Crypt','Floor 5'); const shown=$('banner').classList.contains('show'); let n=0; while(FL.intro && n<400){ update(1/30); n++; } return {on, shown, after: $('banner').classList.contains('show'), plq: $('banner').classList.contains('plq'), h: $('banner').getBoundingClientRect().height}; })()")
        # 3.14: every banner is the slim strip under the HUD now; the painted plaque (127 px tall at 390) is no longer used for banners
        chk('a banner asked for during the entrance waits, then shows (as the 3.14 strip, not the plaque)', r['on'] and not r['shown'] and r['after'] and not r['plq'] and r['h'] <= 52, r)
        page.wait_for_timeout(500); page.screenshot(path='shots/sight-banner.png'); settle(page, 0.6)
        r = ev("(()=>{ const o=__spy(()=>drawHud()); return o.di.includes(SCENES.faces&&SCENES.faces.im) && o.di.includes(UI_RING); })()")
        chk("the boss bar carries the Bone King's face in the bronze ring", r, r); shot('bossbar')
        # the trophy rises the first time only
        r = ev("(()=>{ const b=G.boss; G.pl.inv=1e6; b.hp=1; damageEnemy(b,{phys:1e9},{}); for(let i=0;i<20;i++) update(1/30); return G.fx.filter(f=>f.k==='trophy').map(f=>f.key); })()")
        chk('the Hollow Crown rises from the Bone King the first time', r == ['tr_crown'], r); ev("for(let i=0;i<10;i++) update(1/30)"); shot('trophy', 30)
        ev("for(let i=0;i<70;i++) update(1/30); __enter(5); hideLore&&hideLore()"); settle(page); ev("__bossAt(5)"); ev("(()=>{ let n=0; update(1/30); while(FL.intro && n<400){ update(1/30); n++; } })()")
        r = ev("(()=>{ const b=G.boss; b.hp=1; damageEnemy(b,{phys:1e9},{}); for(let i=0;i<5;i++) update(1/30); return G.fx.filter(f=>f.k==='trophy').length; })()")
        chk('a second kill raises no trophy', r == 0, r)
    section('boss bar', bossbar)

    # ---- A2.11 Hollows and the Company
    def hollows():
        for cls in ['rogue', 'sorcerer']:
            ev("__hero(24,'%s'); __enter(24); hideLore&&hideLore()" % cls); settle(page, 2.1)
            r = ev("(()=>{ const H=G.ens.filter(e=>e.hollow&&!e.dead); if(!H.length) return {n:0}; const e=H[0]; __near(e,2); const A=animFor(e.d); for(const q of G.ens) if(q!==e) q.aggro=false; let drawn=false; if(A){ const o=__spy(()=>render()); drawn=true; } e.windT=0.3; const F=A?animPick(e,A,false):null; const act=F?F.act:''; e.windT=0; return {n:H.length, key:e.d._ak, sty:e.d._sty, act, ha: !!heroAnim()}; })()")
            chk('floor 24 (%s): the Hollows wear the hero\'s class and wind up a strike' % cls, r.get('key') == 'hero_' + cls and r.get('act') == 'attack', r)
            settle(page, 0.6); shot('hollow-%s' % cls)
        # hero sheets of other classes are let go after two floors
        ev("__hero(7,'warrior'); __enter(7); hideLore&&hideLore()"); settle(page, 1.5); ev("render()")
        a = ev("Object.keys(ANIMS).filter(k=>k.startsWith('hero'))")
        for f in (8, 9, 10): ev("__enter(%d); hideLore&&hideLore()" % f); settle(page, 0.6)
        r = ev("Object.keys(ANIMS).filter(k=>k.startsWith('hero'))")
        chk('the Company\'s and other classes\' hero sheets are let go two floors later', any(k.startswith('hero_rogue') or k.startswith('hero_conjurer') for k in a) and not any(k.startswith('hero_rogue') or k.startswith('hero_conjurer') or k.startswith('hero_sorcerer') for k in r), [a, r])
    section('hollows', hollows)

    # ---- A2.12 the hero at the camp fire
    def camp():
        ev("enterCamp(); UI.tab='camp'; renderPanel()"); page.wait_for_timeout(1500)
        r = ev("(()=>{ const h=document.querySelector('.camphero'), c=h&&h.querySelector('canvas'), sp=[...document.querySelectorAll('.campscene .spot')].map(s=>{ const b=s.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; }); const pl=document.querySelector('.campscene .spot span'); return {hero: !!c && c.width>0, h: h?Math.round(h.getBoundingClientRect().height):0, plate: pl?getComputedStyle(pl).fontSize:'', spots: sp}; })()")
        chk('the hero stands at the camp fire in their gear (idle strip)', r['hero'] and r['h'] > 40, r)
        chk('the name plates are smaller; every tap box is still 44 px or more', r['plate'] == '16px' and all(w >= 44 and h >= 44 for w, h in r['spots']), r)
        page.screenshot(path='shots/sight-camp.png')
        # sheet 130: the three at their places, two frames each, the speaker marked
        r = ev("(()=>{ const f=[...document.querySelectorAll('.campfolk')]; return {n:f.length, two:f.every(x=>x.querySelectorAll('.apic').length===2), who:f.map(x=>x.dataset.who), talk:f.filter(x=>x.classList.contains('talk')).map(x=>x.dataset.who), cur:P.story.cv.cur&&P.story.cv.cur.who}; })()")
        chk('sheet 130: Dagna, Merrow and Lucky stand in the camp, each breathing in two frames', r['n'] == 3 and r['two'], r)
        chk('the one speaking at the fire is marked', (not r['cur']) or r['talk'] == [r['cur']], r)
        # sheet 129 in the panels: currency icons in the footer, name kept for the tap
        r = ev("(()=>{ const f=$('pfoot'); return {ico: f.querySelectorAll('img.cico').length, txt: f.textContent.includes('Arcane Dust'), h: Math.round(f.getBoundingClientRect().height)}; })()")
        chk('sheet 129: the footer shows currency icons and still names them for a tap', r['ico'] >= 4 and r['txt'], r)
        page.evaluate("document.querySelector('.campscene').scrollIntoView()"); page.screenshot(path='shots/sight-camp-folk.png')
    section('camp', camp)
    # ---- sheet 129 on the canvas: scrap, the minimap frame, the chip rim, the sleep wisp
    def odds():
        ev("__hero(4,'warrior'); __enter(4); hideLore&&hideLore()"); settle(page)
        # the hero stands by the sleeper on an open spot found by a fixed search (__near's random spot can fall back into a wall, and from there
        # nothing is lit: no wisp, no scrap); the scrap goes on the first open tile beside the hero in his sight (a fixed list; at a blind +0.8 tile
        # it sometimes sat in a wall, unlit, not drawn). It carries materials like a real drop and is taken away after the render (without them, a
        # wall-clock frame that picked it up threw in tryPickup)
        r = ev("(()=>{ const s=G.ens.find(e=>e.sleep&&!e.dead); if(s && !__nearFree(s, 2.0, 3.6)) __near(s,2.4); let sp=null; for(const [dx,dy] of [[0.8,0],[-0.8,0],[0,0.8],[0,-0.8],[0.7,0.7],[-0.7,0.7],[0.7,-0.7],[-0.7,-0.7]]){ const x=G.pl.x+dx, y=G.pl.y+dy; if(freeAt(x,y,0.2) && los(G.pl.x,G.pl.y,x,y)){ sp=[x,y]; break; } } sp=sp||[G.pl.x,G.pl.y]; const it={k:'scrap', x:sp[0], y:sp[1], t:1, mat:{scrap:1}}; G.items.push(it); G.pl.buffs.ironskin={t:5,v:1}; updateVis(true); const o=__spy(()=>render()); G.items=G.items.filter(g=>g!==it); return {sleep: !!s, wisp: !!pic('x_sleep') && o.di.includes(pic('x_sleep')), scrap: !!pic('i_scrap') && o.di.includes(pic('i_scrap')), frame: !!UI_IMG.ui_mini && o.di.includes(UI_IMG.ui_mini), chip: !!UI_IMG.ui_chip && o.di.includes(UI_IMG.ui_chip)}; })()")
        chk('sheet 129: a sleeper breathes a pale wisp, not a "z"', r['sleep'] and r['wisp'], r)
        chk('sheet 129: scrap on the floor is the scrap heap, the minimap has its bronze frame, the buff chip its rim', r['scrap'] and r['frame'] and r['chip'], r)
        shot('odds')
    section('odds', odds)

    # ---- A2.14 old remains
    def remains():
        r = ev("""(()=>{ let found=0, scene=0, same=true; for(let i=0;i<24;i++){ __enter(1+(i%4)); hideLore&&hideLore(); const m=G.map;
            const old=m.dressS.filter(d=>d.old); found+=old.length; if(m.scene) scene+=old.filter(d=>{ const r=m.scene.room; return d.x>=r.x&&d.x<r.x+r.w&&d.y>=r.y&&d.y<r.y+r.h; }).length;
            const P0=G.props.slice(), T0=(m.torches||[]).slice(), S0=JSON.stringify(P.story.sc), dress=ns=>{ G.props=P0.slice(); m.torches=T0.slice(); P.story.sc=JSON.parse(S0); window.__noSight=ns; dressFloor(m); window.__noSight=0; return JSON.stringify(m.dressS.filter(d=>!d.old&&!d.scene).map(d=>[d.k,d.x,d.y])); };
            const a=dress(1), b2=dress(0); if(a!==b2) same=false; if(found && i>8) break; }
            return {found, scene, same}; })()""")
        chk('old remains lie in some Crypt rooms, never in a scene room', r['found'] > 0 and r['scene'] == 0, r)
        chk('the rest of the dressing is exactly as without them', r['same'], r)
        ev("(()=>{ const d=G.map.dressS.find(d=>d.old); if(d){ G.pl.x=d.x; G.pl.y=d.y+1.6; updateVis(true); } __quiet(); })()"); settle(page, 0.9); shot('remains')
    section('remains', remains)

    # ---- A2.15 soft weather
    def weather():
        for f in (12, 18):
            ev("__hero(%d,'warrior'); __enter(%d); hideLore&&hideLore(); __quiet()" % (f, f)); settle(page)
            r = ev("(()=>{ let n=0; const fr=ctx.fillRect; ctx.fillRect=function(...a){ n++; return fr.apply(ctx,a); }; try{ drawAmbient(Math.max(0,THEMES.indexOf(G.map.theme))); } finally { ctx.fillRect=fr; } return {squares:n, dot: Object.keys(ambDots).length}; })()")
            chk('floor %d: weather as soft round motes, no squares' % f, r['squares'] == 0 and r['dot'] > 0, r); shot('weather-%d' % f)
    section('weather', weather)

    # ---- missing sheets and pixel mode
    def fallbacks():
        ev("__hero(17,'warrior'); const _x=ART.x_plate; delete ART.x_plate; window.__xp=_x; __enter(17); hideLore&&hideLore()"); settle(page)
        r = ev("(()=>{ const P0=G.props.find(p=>p.k==='plate'); G.pl.x=P0.x; G.pl.y=P0.y+2; updateVis(true); const o=__spy(()=>render()); return o.di.includes(pic('g_grate')); })()")
        chk('without x_plate the plates fall back to g_grate', r, r); ev("if(window.__xp) ART.x_plate=window.__xp")
        ev("__hero(19,'warrior'); const _c=ART.x_chain; delete ART.x_chain; window.__xc=_c; __enter(19); hideLore&&hideLore()"); settle(page)
        r = ev("(()=>{ const C=G.props.find(p=>p.k==='captive'); G.pl.x=C.x; G.pl.y=C.y+2; updateVis(true); let dash=0; const sl=ctx.setLineDash; ctx.setLineDash=function(a){ if(a&&a.length) dash++; return sl.call(ctx,a); }; try{ render(); } finally { ctx.setLineDash=sl; } return dash; })()")
        chk('without x_chain the chains are the dashed line', r > 0, r); ev("if(window.__xc) ART.x_chain=window.__xc")
        ev("S.pixel=true; artReady()")
        ev("__hero(12,'warrior'); __enter(12); hideLore&&hideLore()"); settle(page)
        r = ev("(()=>{ let fd=0; const f0=window.fogDraw; window.fogDraw=function(){ fd++; return f0.apply(this,arguments); }; try{ for(let i=0;i<5;i++){ update(1/30); render(); } } finally { window.fogDraw=f0; } return {fd, errs: __errs.length}; })()")
        chk('pixel mode: the old edge, nothing new drawn, no error', r['fd'] == 0 and r['errs'] == 0, r)
        ev("S.pixel=false; artReady()")
    section('fallbacks', fallbacks)
    ctx.close()
    # sheet 130 blocked: nobody at the camp but the hero, no error
    def blocked():
        c2, pg = boot(b, block='**/scene/people*'); hero(pg); e2 = pg.evaluate
        e2("__hero(9,'warrior'); enterCamp(); UI.tab='camp'; renderPanel()"); pg.wait_for_timeout(1800)
        r = e2("({people: document.querySelectorAll('.campfolk').length, hero: !!document.querySelector('.camphero canvas')})")
        chk('sheet 130 blocked or missing: nobody drawn but the hero, no error', r['people'] == 0, r); pg.screenshot(path='shots/sight-camp-nopeople.png'); c2.close()
    section('blocked', blocked)
    # frame time: the new drawing against __noSight in the same build
    def frame():
        a = perf(b, False, 2); n = perf(b, True, 2)
        m = lambda P: round(sum(x['rend'] for x in P) / len(P), 2)
        print('frame time (crowded fight, mean render ms): new %.2f, __noSight %.2f' % (m(a), m(n)), a, n)
        chk('frame time measured', True)
    section('frame', frame)
    print('time %d s' % (time.time() - T0)); print('FAILED', fails); print('ERRORS', errs[:8])
    b.close()
