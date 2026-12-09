# 3.14 Part 2: the standing dressing blocks the way, breaks into rubble, and now and then drops something.
# usage: python3 test/break14.py [section]   -> one line per check ending True/False, then FAILED [...] and ERRORS [...]; screenshots shots/break14-*.png
#        python3 test/break14.py walk          -> only the steering frame captures (shots/break14-walk-*.png)
import json, os, sys, time, traceback
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
URL = 'file:///home/claude/game/web/index.html'; errs = []; fails = []; T0 = time.time()
SEEDS = int(os.environ.get('BRK_SEEDS', '300'))
def chk(name, ok, extra=''):
    print(name, str(extra).replace('False', 'no').replace('True', 'yes')[:600], bool(ok))
    if not ok: fails.append(name)
C = r'''
window.__box = el => { if(typeof el==='string') el=document.querySelector(el); if(!el) return null; const r=el.getBoundingClientRect(); return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]; };
window.__floor = function(f, seed){ const mr=Math.random; Math.random=mulberry32(seed); try { G.run={k:0,g:0,f:0,l:0}; startFloor(f); } finally { Math.random=mr; } closeModal&&closeModal(); closeSheet&&closeSheet(); $('panel').hidden=true; $('hud').hidden=false; if(typeof campBarSync==='function') campBarSync(); FL.card=null; G.zcPend=false; if(G.omen) G.omen.ask=0; hideLore(true); P.unq=[]; tutHide(); return G.map; };
window.__solid = () => (G.map.blkL||[]).filter(d=>d.solid&&!d.broke);
// an independent check at hero width: a 4-per-tile grid, free where the hero's circle fits between walls and standing pieces
window.__reach = function(useP){
  const m=G.map, K=4, W=m.w*K, Hh=m.h*K, r=0.24, P_=useP?__solid():[], free=new Uint8Array(W*Hh), seen=new Uint8Array(W*Hh);
  for(let y=0;y<Hh;y++) for(let x=0;x<W;x++){ const cx=(x+0.5)/K, cy=(y+0.5)/K; if(!freeAt(cx,cy,r)) continue; let ok=true; for(const d of P_){ if(Math.abs(d.x-cx)<0.6&&Math.abs(d.y-cy)<0.6&&dist(d.x,d.y,cx,cy)<BRK_R+r){ ok=false; break; } } if(ok) free[y*W+x]=1; }
  const s=Math.floor((m.start.cy+0.5)*K)*W+Math.floor((m.start.cx+0.5)*K), q=[s]; seen[s]=1;
  for(let i=0;i<q.length;i++){ const c=q[i]; for(const d of [1,-1,W,-W]){ const n=c+d; if(free[n]&&!seen[n]){ seen[n]=1; q.push(n); } } }
  const at=(x,y)=>{ for(let dy=-2;dy<=2;dy++) for(let dx=-2;dx<=2;dx++){ const i=(Math.floor(y*K)+dy)*W+Math.floor(x*K)+dx; if(seen[i]) return true; } return false; };
  const out={stairs:m.stairs?at(m.stairs.x,m.stairs.y):true, boss:G.boss?at(G.boss.x,G.boss.y):true, props:G.props.map(p=>at(p.x,p.y)), rooms:m.rooms.map(r=>{ for(let y=r.y;y<r.y+r.h;y++) for(let x=r.x;x<r.x+r.w;x++) if(at(x+0.5,y+0.5)) return true; return false; })};
  return out;
};
0;
'''
def boot(b, w=390, h=844, init=''):
    ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1');localStorage.setItem('emberdeep.read1','1')}catch(e){}" + init)
    page.goto(URL); page.wait_for_timeout(900); page.evaluate(BOT); page.evaluate(H); page.evaluate(C)
    page.click('[data-k="warrior"]'); page.wait_for_timeout(400); page.evaluate("__hero(12,'warrior'); P.story.door=0; enterCamp(); S.sfx=false; S.music=false")
    return ctx, page
def section(name, fn):
    t = time.time()
    try: fn()
    except Exception:
        print('Traceback in section', name); traceback.print_exc(); fails.append('section ' + name)
    print('-- section %s %.0f s' % (name, time.time() - t))
# a standing piece in an open spot, the hero two tiles off it, nothing else on the floor
PICK = """(()=>{ const m=G.map; for(const e of G.ens) if(!e.boss) e.dead=true; G.ens=G.ens.filter(e=>!e.dead); G.items=[];
  const L=__solid().filter(d=>{ for(const [dx,dy] of [[-2,0],[2,0],[0,2],[-1,1],[1,1]]) if(solid(d.x+dx,d.y+dy)) return false; return !G.props.some(p=>dist(p.x,p.y,d.x,d.y)<2.5); });
  const d=L[0]; window.__d=d; if(!d) return null; d.hp=window.__hp||2; G.pl.x=d.x-2; G.pl.y=d.y; G.pl.inv=1e9; updateVis(true); return [d.k, +d.x.toFixed(2), +d.y.toFixed(2)]; })()"""

def b1(b):
    ctx, page = boot(b); ev = page.evaluate
    ev("__floor(12, 101)")
    ev("window.__hp=1e9")   # the hero swings at a piece in reach when nothing else is there (as at a barrel, Auto-strike or not): these checks keep it standing
    k = ev(PICK); chk('a standing piece in an open spot found (floor 12, seed 101)', k is not None, k)
    # walk straight at it: stopped at the edge, then slides round
    r = ev("""(()=>{ const d=__d, pl=G.pl; S.auto=false; let minD=9, path=[]; for(let i=0;i<90;i++){ input.mx=1; input.my=0; update(1/30); minD=Math.min(minD, dist(pl.x,pl.y,d.x,d.y)); if(i%10===0) path.push([+(pl.x-d.x).toFixed(2), +(pl.y-d.y).toFixed(2)]); } input.mx=0; return {minD:+minD.toFixed(3), need:+(BRK_R+pl.r*0.8).toFixed(3), endX:+(pl.x-d.x).toFixed(2), endY:+(pl.y-d.y).toFixed(2), path}; })()""")
    chk('blocking: walking straight at a piece never enters it (hero centre stays 0.54 off)', r['minD'] >= r['need'] - 0.02, r)
    chk('sliding: pushing straight on, the hero slides round it and comes out the far side within 3 s', r['endX'] > 0.3, r)
    # a monster walks round it to the hero too
    r = ev("""(()=>{ const d=__d, pl=G.pl; pl.x=d.x+2; pl.y=d.y; updateVis(true); const e=spawnEnemy('skel', d.x-2, d.y, 12, 0); e.aggro=true; e.dmg=0; e.maxHp=e.hp=1e9; S.auto=false; pl.swing=null; let t=0, minD=9;   /* the hero must not cut it down on the way */ while(t<6 && dist(e.x,e.y,pl.x,pl.y)>e.r+pl.r+0.4){ update(1/30); t+=1/30; minD=Math.min(minD, dist(e.x,e.y,d.x,d.y)); } return {t:+t.toFixed(2), minD:+minD.toFixed(3), need:+(BRK_R+e.r*0.8).toFixed(3)}; })()""")
    chk('a skeleton walking at the hero through a piece goes round it and arrives (under 3 s for 4 tiles)', r['t'] < 3 and r['minD'] >= r['need'] - 0.02, r)
    # shots and sight pass
    r = ev("""(()=>{ const d=__d; return {los: los(d.x-1.5, d.y, d.x+1.5, d.y)}; })()""")
    chk('sight passes a piece (it is not a wall)', r['los'])
    r = ev("""(()=>{ const d=__d, pl=G.pl; pl.x=d.x-2; pl.y=d.y; for(const e of G.ens) if(!e.boss) e.dead=true; const e=spawnEnemy('skel', d.x+1.5, d.y, 12, 0); e.maxHp=e.hp=1e6; e.dmg=0; e.spd=0; const hp0=e.hp; G.projs.push({x:pl.x+0.4,y:pl.y,vx:12,vy:0,r:0.18,life:0.75,own:'p',col:'#fff',hit:t=>{ t.hp-=10; }}); for(let i=0;i<15;i++) update(1/30); return {hit:e.hp<hp0, whole:d.solid&&!d.broke}; })()""")
    chk('a shot at a monster flies past a piece and hits; the piece is untouched', r['hit'] and r['whole'], r)
    # __noBreak and pixel mode: walk-through as 3.13
    ev("window.__hp=2; __d.hp=2")
    for flag in ['window.__noBreak=true', 'S.pixel=true']:
        r = ev("""(()=>{ %s; const d=__d, pl=G.pl; for(const e of G.ens) if(!e.boss) e.dead=true; G.ens=G.ens.filter(e=>!e.dead); pl.x=d.x-2; pl.y=d.y; let minD=9; for(let i=0;i<60;i++){ input.mx=1; input.my=0; update(1/30); minD=Math.min(minD, dist(pl.x,pl.y,d.x,d.y)); } input.mx=0; aoe(d.x,d.y,1.5,()=>{}); const o={minD:+minD.toFixed(3), whole:!d.broke}; window.__noBreak=false; S.pixel=false; return o; })()""" % flag)
        chk('%s: the hero walks through the piece and a blast does not break it (as 3.13)' % flag, r['minD'] < 0.2 and r['whole'], r)
    ctx.close()

def b2(b):
    ctx, page = boot(b); ev = page.evaluate
    # 300 seeds over the five zones (floors 1 to 24, boss floors among them): nothing that was reachable is cut off, at hero width
    r = ev("""(()=>{ const out={bad:[], n:0, kept:{}, solid:{}, pieces:{}}; window.__noBreak=false;
      for(let s=1;s<=%d;s++){ const f=1+(s*7)%%24; __floor(f, 5000+s); const z=Math.min(4,Math.floor((f-1)/5)), a=__reach(false), c=__reach(true); out.n++;
        const lost=[]; if(a.stairs&&!c.stairs) lost.push('stairs'); if(a.boss&&!c.boss) lost.push('boss'); a.props.forEach((v,i)=>{ if(v&&!c.props[i]) lost.push('prop '+G.props[i].k); }); a.rooms.forEach((v,i)=>{ if(v&&!c.rooms[i]) lost.push('room '+i); });
        if(lost.length) out.bad.push([f,5000+s,lost.slice(0,3)]);
        out.kept[z]=(out.kept[z]||0)+G.map.blkKept; out.solid[z]=(out.solid[z]||0)+G.map.blkN; out.pieces[z]=(out.pieces[z]||0)+1; }
      return out; })()""" % SEEDS)
    per = {z: [round(r['solid'][z] / r['pieces'][z], 1), round(r['kept'][z] / r['pieces'][z], 1), r['pieces'][z]] for z in r['solid']}
    print('  per zone [standing pieces per floor, kept walk-through per floor, floors]:', per)
    chk('%d seeds, five zones: nothing reachable at hero width without the pieces is cut off with them' % r['n'], not r['bad'], r['bad'][:5])
    # the start never boxed in, doorways and corridors clear
    r = ev("""(()=>{ let bad=0, n=0; for(let s=1;s<=60;s++){ const f=1+(s*5)%24; __floor(f, 7000+s); const m=G.map, W=m.w; for(const d of __solid()){ n++; const x=Math.floor(d.x), y=Math.floor(d.y); let c=0; for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) if(m.t[(y+dy)*W+x+dx]) c++; const inR=m.rooms.some(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h); if(!inR) bad++; if(dist(d.x,d.y,m.start.cx+0.5,m.start.cy+0.5)<1.2) bad++; } } return {bad, n}; })()""")
    chk('no standing piece in a corridor or on the start', r['bad'] == 0, r)
    # fixed seed: the dressing is exactly where it was (with and without breaking) and the world's stream is not touched
    r = ev("""(()=>{ const snap=nb=>{ window.__noBreak=nb; __floor(13, 4242); const mr=Math.random; Math.random=mulberry32(4242); const o=JSON.stringify({d:G.map.dressS.map(d=>[d.k,d.x,d.y,!!d.fl]), e:G.ens.map(e=>[e.key,e.x,e.y]), p:G.props.map(p=>[p.k,p.x,p.y])}); Math.random=mr; return o; }; snap(true); const a=snap(true); snap(false); const c=snap(false), a2=snap(true); const A=JSON.parse(a), Cc=JSON.parse(c), A2=JSON.parse(a2), dif=(x,y)=>Object.keys(x).filter(k=>JSON.stringify(x[k])!==JSON.stringify(y[k]));   /* a floor's dressing also depends on what was visited before it (presence traces, scenes): compare arrivals with the same history */ window.__noBreak=false; return {same:a===c, n:a.length, onoff:dif(A,Cc), onon:dif(A,A2), ex:dif(A,Cc).map(k=>[A[k].filter(x=>!JSON.stringify(Cc[k]).includes(JSON.stringify(x))).slice(0,3), Cc[k].filter(x=>!JSON.stringify(A[k]).includes(JSON.stringify(x))).slice(0,3)])}; })()""")
    chk('fixed seed: dressing, monsters and props the same with breaking on and off', r['same'], r)
    r = ev("""(()=>{ const go=nb=>{ window.__noBreak=nb; const mr=Math.random; Math.random=mulberry32(99); G.run={k:0,g:0,f:0,l:0}; startFloor(8); const n=Math.random(); Math.random=mr; return n; }; const a=go(true), c=go(false); window.__noBreak=false; return [a,c]; })()""")
    chk('fixed seed: the world stream after arriving is the same with breaking on and off (the setup draws nothing from it)', r[0] == r[1], r)
    ctx.close()

def b3(b):
    ctx, page = boot(b); ev = page.evaluate
    # monsters still reach the hero: up to six walkers per floor, woken at once, hero still; seconds to melee reach, with and without the pieces
    r = ev("""(()=>{ const res={on:[], off:[]}, N=%d;
      for(let s=1;s<=N;s++){ const f=1+(s*11)%%24;
        for(const mode of ['off','on']){ window.__noBreak = mode==='off'; __floor(f, 9000+s); const pl=G.pl; pl.inv=1e9; S.auto=false; input.mx=input.my=0; input.attack=false;
          const fl=G.map.flow, W=G.map.w; const cand=G.ens.filter(e=>!e.boss&&!e.dead&&e.ai==='melee'&&!brkFlyer(e)); const pick=[];
          for(const e of cand){ const d=fl[Math.floor(e.y)*W+Math.floor(e.x)]; if(d>2&&d<=14) pick.push(e); if(pick.length>=6) break; }
          for(const e of G.ens) if(!pick.includes(e)&&!e.boss) e.dead=true; G.ens=G.ens.filter(e=>!e.dead);
          for(const e of pick){ e.aggro=true; e.sleep=false; e.dmg=0; e.mods=[]; }
          if(mode==='on') window.__brkN=0; let t=0; const got=new Map(); while(t<20 && got.size<pick.length){ update(1/30); t+=1/30; pl.hp=G.st.maxHp; for(const e of pick) if(!got.has(e)&&!e.dead&&dist(e.x,e.y,pl.x,pl.y)<e.r+pl.r+0.6) got.set(e,t); }
          if(mode==='on') res.touch=(res.touch||0)+window.__brkN; res['l'+mode]=pick.filter(e=>!got.has(e)).map(e=>[f,9000+s,e.key,+e.x.toFixed(1),+e.y.toFixed(1)]); if(mode==='on'){ const a=JSON.stringify(res.loff.map(x=>x[2])), c=JSON.stringify(res.lon.map(x=>x[2])); if(a!==c) (res.diff=res.diff||[]).push([res.loff, res.lon]); } res[mode].push([pick.length, got.size,  [...got.values()].reduce((a,b)=>a+b,0), Math.max(0,...got.values())]);
        } }
      window.__noBreak=false; const sum=a=>({n:a.reduce((x,y)=>x+y[0],0), got:a.reduce((x,y)=>x+y[1],0), mean:+(a.reduce((x,y)=>x+y[2],0)/Math.max(1,a.reduce((x,y)=>x+y[1],0))).toFixed(2), worst:+Math.max(...a.map(y=>y[3])).toFixed(2)});
      return {off:sum(res.off), on:sum(res.on), touch:res.touch, diff:res.diff||[]}; })()""" % SEEDS)
    print('  monsters arrive (walkers 3 to 14 tiles off by the flow field):', r)
    chk('monsters arrive: as many reach melee range with the pieces as without', r['on']['got'] >= r['off']['got'] and r['on']['n'] == r['off']['n'], r)
    chk('monsters arrive: the mean time is within 15%% of before (%.2f s against %.2f s)' % (r['on']['mean'], r['off']['mean']), r['on']['mean'] <= r['off']['mean'] * 1.15, r)
    ctx.close()

def b4(b):
    ctx, page = boot(b); ev = page.evaluate
    SHOT = "G.pl.inv=0; FL.iris=0; FL.flash=0; G.paused=true; camX=G.pl.x; camY=G.pl.y; $('toasts').innerHTML=''; $('banner').classList.remove('show'); hideLore(true); updateVis(true)"
    ev("window.__hp=2; __floor(8, 101)"); k = ev(PICK); ev("G.pl.x=__d.x-1.4; G.pl.y=__d.y+0.5; " + SHOT); page.wait_for_timeout(400); page.screenshot(path='shots/break14-before.png')
    ev("G.paused=false; __floor(12, 101)"); k = ev(PICK)
    # two ordinary hits
    r = ev("""(()=>{ const d=__d, pl=G.pl; pl.x=d.x-1.1; pl.y=d.y; pl.dir=0; d.hp=2; d.broke=0; d.solid=1; const a=d.hp;   /* the live loop may have swung at it since */ meleeArc(G.st.range, 1.6, ()=>{}); const b=d.hp, br1=!!d.broke; meleeArc(G.st.range, 1.6, ()=>{}); return {a, b, br1, br2:!!d.broke}; })()""")
    chk('a piece takes two ordinary blows: whole after one, rubble after two', r['a'] == 2 and r['b'] == 1 and not r['br1'] and r['br2'], r)
    # lead's change: a piece is struck only while Strike is held (auto-strike alone leaves it standing)
    r = ev("""(()=>{ __floor(12, 101); eval(%s); const d=__d, pl=G.pl; pl.x=d.x-1.2; pl.y=d.y; S.auto=true; input.attack=true; input.mx=input.my=0; let t=0; while(t<4&&!d.broke){ update(1/30); t+=1/30; if(t>0.5&&t<0.6) window.__mid=1; } return {broke:!!d.broke, t:+t.toFixed(2)}; })()""" % json.dumps(PICK))
    chk('Strike held breaks a piece in reach when there is nothing to fight', r['broke'], r)
    r = ev("""(()=>{ __floor(12, 101); eval(%s); const d=__d, pl=G.pl; pl.x=d.x-1.2; pl.y=d.y; S.auto=true; input.attack=false; input.mx=input.my=0; let t=0; while(t<4&&!d.broke){ update(1/30); t+=1/30; if(t>0.5&&t<0.6) window.__mid=1; } return {broke:!!d.broke, t:+t.toFixed(2)}; })()""" % json.dumps(PICK))
    chk('auto-strike alone leaves a piece standing', not r['broke'], r)
    # and not while a monster is in reach
    r = ev("""(()=>{ __floor(12, 101); eval(%s); const d=__d, pl=G.pl; pl.x=d.x-1.2; pl.y=d.y; const e=spawnEnemy('skel', pl.x-1, pl.y, 12, 0); e.aggro=true; e.maxHp=e.hp=1e6; e.dmg=0; e.spd=0; S.auto=true; for(let i=0;i<90;i++) update(1/30); return {hp:d.hp, broke:!!d.broke}; })()""" % json.dumps(PICK))
    chk('auto-strike fights the monster, not the piece, while one is in reach', r['hp'] == 2 and not r['broke'], r)
    # mid-break and after screenshots
    ev("G.paused=false; __floor(8, 101); eval(%s); G.pl.x=__d.x-1.1; G.pl.y=__d.y; G.pl.dir=0; __d.hp=2; meleeArc(G.st.range,1.6,()=>{}); meleeArc(G.st.range,1.6,()=>{}); for(let i=0;i<3;i++) update(1/30); " % json.dumps(PICK) + SHOT); page.wait_for_timeout(40)
    page.screenshot(path='shots/break14-mid.png')
    ev("G.paused=false; for(let i=0;i<40;i++) update(1/30); G.pl.x=__d.x-1.4; G.pl.y=__d.y+0.5; " + SHOT); page.wait_for_timeout(400); page.screenshot(path='shots/break14-after.png'); ev("G.paused=false")
    # a blast breaks at once
    r = ev("""(()=>{ __floor(12, 101); eval(%s); const d=__d; aoe(d.x+0.5, d.y, 1.0, ()=>{}); return !!d.broke; })()""" % json.dumps(PICK))
    chk('an area blast breaks a piece at once', r)
    # a shot aimed at it: two shots
    r = ev("""(()=>{ __floor(12, 101); eval(%s); const d=__d, pl=G.pl; pl.x=d.x-2.5; pl.y=d.y; const sh=()=>{ G.projs.push({x:pl.x+0.4,y:pl.y,vx:12,vy:0,r:0.18,life:0.75,own:'p',col:'#fff',piece:d,hit:()=>{}}); for(let i=0;i<12;i++) update(1/30); }; sh(); const a=d.hp; sh(); return {a, broke:!!d.broke}; })()""" % json.dumps(PICK))
    chk('a shot aimed at a piece counts as a blow (two shots break it)', r['a'] == 1 and r['broke'], r)
    # rubble: walk-through; hero and walker at 70%%; a flyer not
    r = ev("""(()=>{ __floor(12, 101); eval(%s); const d=__d; aoe(d.x, d.y, 0.5, ()=>{}); const pl=G.pl, sp=(e)=>{ const x0=e.x; moveEnt(e, 0.05, 0); return +(e.x-x0).toFixed(4); };
      pl.x=d.x; pl.y=d.y; const on=sp(pl); pl.x=d.x-1.5; pl.y=d.y; const off=sp(pl);
      const w=spawnEnemy('skel', d.x, d.y, 12, 0), wOn=sp(w); const fk=Object.keys(MON).find(k=>GAIT[MON[k].spr]==='fly'), fl=spawnEnemy(fk, d.x, d.y, 12, 0), fOn=sp(fl);
      pl.x=d.x-1; pl.y=d.y; let through=true; for(let i=0;i<40;i++){ input.mx=1; input.my=0; update(1/30); } input.mx=0;
      return {on, off, wOn, fOn, fk, through: pl.x > d.x+0.3}; })()""" % json.dumps(PICK))
    chk('rubble: the hero moves at 70%% on it (%s against %s)' % (r['on'], r['off']), abs(r['on'] / r['off'] - 0.7) < 0.02, r)
    chk('rubble: a walker (skeleton) at 70%%, a flyer (%s) at full speed' % r['fk'], abs(r['wOn'] / 0.05 - 0.7) < 0.02 and abs(r['fOn'] - 0.05) < 0.001, r)
    chk('rubble never blocks: the hero walks over it', r['through'], r)
    # loot: 20,000 breaks on the floor's own stream; the world stream untouched
    r = ev("""(()=>{ __floor(12, 101); const L0=G.items.length; G.loot.cap=1e9; G.brkLoot=0; const n=20000, mr=Math.random; Math.random=mulberry32(5); const w0=Math.random(); Math.random=mulberry32(5);
      const kinds={}; let items=0; for(let i=0;i<n;i++){ const before=G.items.length; pieceBreak({k:'d_crate', x:G.pl.x, y:G.pl.y, solid:1, hp:1}); for(const g of G.items.slice(before)) kinds[g.k]=(kinds[g.k]||0)+1; if(G.items.length>2000) G.items.length=0; }
      const w1=Math.random(); Math.random=mr; return {rate:G.brkLoot/n, kinds, same:w0===w1}; })()""")
    chk('loot: %.2f%% of 20,000 breaks drop something (4 to 6%%)' % (r['rate'] * 100), 0.04 <= r['rate'] <= 0.06, r)
    chk('loot: mostly gold, some scrap, a few items', r['kinds'].get('gold', 0) > r['kinds'].get('scrap', 0) > r['kinds'].get('item', 0) > 0, r['kinds'])
    chk('loot: breaking draws nothing from the world stream', r['same'], r)
    # reload: floors are not saved, so a floor descended again after a reload is built afresh, the same pieces standing; nothing stuck
    r = ev("""(()=>{ __floor(12, 101); eval(%s); const d=__d; aoe(d.x,d.y,0.5,()=>{}); const k=[d.k,d.x,d.y]; __floor(12, 101); const again=G.map.dressS.find(x=>x.k===k[0]&&x.x===k[1]&&x.y===k[2]); return {broke:!!(again&&again.broke), solid:!!(again&&again.solid)}; })()""" % json.dumps(PICK))
    chk('a floor built again (as after a reload: floors are not saved) has its pieces standing', not r['broke'] and r['solid'], r)
    ctx.close()

def walk(b):
    # frame captures for the build log: the hero steered along a dressed room's wall row and through its middle
    ctx, page = boot(b); ev = page.evaluate
    ev("__floor(8, 202); for(const e of G.ens) if(!e.boss) e.dead=true; G.ens=G.ens.filter(e=>!e.dead); G.pl.inv=0; S.auto=false")
    r = ev("""(()=>{ const m=G.map; const r=m.rooms.filter(r=>!r.boss&&r!==m.start).map(r=>[r, __solid().filter(d=>d.x>=r.x&&d.x<r.x+r.w&&d.y>=r.y&&d.y<r.y+r.h).length]).sort((a,b)=>b[1]-a[1])[0]; window.__R=r[0]; return [r[0].x,r[0].y,r[0].w,r[0].h,r[1]]; })()""")
    print('  room', r)
    ev("G.pl.x=__R.x+0.6; G.pl.y=__R.y+0.6; updateVis(true)")
    for i in range(12):
        ev("G.paused=false; for(let i=0;i<6;i++){ input.mx=0.9; input.my=0.25; update(1/30); } FL.iris=0; FL.flash=0; G.paused=true; camX=G.pl.x; camY=G.pl.y; $('toasts').innerHTML=''; $('banner').classList.remove('show')"); page.wait_for_timeout(120)
        page.screenshot(path='shots/break14-walk-%02d.png' % i)
    ev("input.mx=0; input.my=0")
    ctx.close()

def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else 'all'
    with sync_playwright() as p:
        b = p.chromium.launch()
        if mode == 'walk': section('walk', lambda: walk(b))
        else:
            for nm, fn in [('b1', b1), ('b2', b2), ('b3', b3), ('b4', b4)]:
                if mode in ('all', nm): section(nm, lambda fn=fn: fn(b))
        b.close()
    print('FAILED', fails); print('ERRORS', errs[:8]); print('time %.0f s' % (time.time() - T0))
main()
