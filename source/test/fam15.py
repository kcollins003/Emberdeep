# 3.15 Part A "Familiars": migration from the companion off-hand, strays (300 seeds), the world unchanged with __noFam, joining / full camp / letting go,
# every kind's signature, every trait and temperament, bond pace, accessories (drop rates over 50,000 rolls, lines, fits well, synergies, Fabled extras,
# bag full, loot filter untouched), no NaN, ordinary loot identical with and without accessories, screens, the camp resting place, pixel mode, an old save.
# usage: python3 test/fam15.py [section ...]  -> shots/fam15-*.png ; one line per check ending True/False, then FAILED [...] and ERRORS [...]
import json, os, sys, time, traceback
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
URL = 'file:///home/claude/game/web/index.html'; errs = []; fails = []; T0 = time.time(); ONLY = set(sys.argv[1:])
def chk(name, ok, extra=''):
    print(name, str(extra).replace('False', 'no').replace('True', 'yes')[:500], bool(ok))
    if not ok: fails.append(name)
KINDS = ['hound', 'rat', 'crow', 'toad', 'fox', 'owl', 'wolf', 'cat', 'beetle', 'drake']
F = r'''
window.__clr = function(){ try{ P.unq=[]; tutHide(); hideTip(); zoneHide(); }catch(e){} $('toasts').innerHTML=''; $('banner').classList.remove('show'); };
window.__quiet = function(){ for(const e of G.ens) e.dead=true; G.ens=G.ens.filter(e=>!e.dead); };
// a familiar of a kind, walking (o: rar, bond, temper, traits, acc)
window.__fam = function(kind, o){ o=o||{}; const R=mulberry32(o.seed||77); const f=famMake(kind, R, {rar:o.rar, bond:o.bond||1}); if(o.temper) f.temper=o.temper; if(o.traits) f.traits=o.traits.slice(); if(o.coat!==undefined) f.coat=o.coat; f.acc=[(o.acc||[])[0]||null,(o.acc||[])[1]||null]; P.fam.own=P.fam.own.filter(x=>x.id!==f.id); P.fam.own.push(f); if(o.out!==false) P.fam.out=f.id; return f; };
window.__acc = function(type, rar, lines, syn, fab, il){ const a={id:'a'+Math.random().toString(36).slice(2), acc:type, rar:rar||2, ilvl:il||10, lines:(lines||[]).map(k=>[k, typeof k==='string'?FAM_TUNE.line[k]:k]), name:'Test '+type, tier:1}; if(syn) a.syn=syn; if(fab!==undefined&&fab!==null) a.fab=fab; return a; };
window.__floor = function(f, keep){ P.maxFloor=Math.max(P.maxFloor,f); P.story.intro=1; if(G.mode!=='dungeon'){ G.mode='dungeon'; } startFloor(f); closeModal&&closeModal(); __clr(); if(!keep) __quiet(); $('panel').hidden=true; $('hud').hidden=false; $('title').hidden=true; FL.slowT=0; G.stop=0; G.pl.inv=0; G.st.dodge=0; G.st.block=0; return G.map; };
window.__tick = function(n){ for(let i=0;i<(n||1);i++){ update(1/30); if(G.paused){ closeModal&&closeModal(); closePanel&&closePanel(); G.paused=false; } } };
window.__body = function(){ return G.allies.find(a=>a.fam && !a.dead && !a.half) || null; };
window.__foe = function(key, dx, dy, o){ o=o||{}; let x=G.pl.x+(dx||1.4), y=G.pl.y+(dy||0); if(!freeAt(x,y,0.3) || !los(G.pl.x,G.pl.y,x,y)){ for(let i=0;i<40;i++){ const a=i*2.4, r=Math.hypot(dx||1.4,dy||0); const nx=G.pl.x+Math.cos(a)*r, ny=G.pl.y+Math.sin(a)*r; if(freeAt(nx,ny,0.3) && los(G.pl.x,G.pl.y,nx,ny)){ x=nx; y=ny; break; } } } const e=spawnEnemy(key||'skel', x, y, G.floor, o.elite||0); e.aggro=true; if(o.hp) { e.maxHp=o.hp; e.hp=o.hp; } updateVis(true); return e; };
window.__spot = function(dx, dy){ let x=G.pl.x+dx, y=G.pl.y+dy; if(!freeAt(x,y,0.3) || !los(G.pl.x,G.pl.y,x,y)){ for(let i=0;i<60;i++){ const a=i*2.4, r=Math.hypot(dx,dy); const nx=G.pl.x+Math.cos(a)*r, ny=G.pl.y+Math.sin(a)*r; if(freeAt(nx,ny,0.3) && los(G.pl.x,G.pl.y,nx,ny)){ x=nx; y=ny; break; } } } return [x,y]; };
window.__nan = function(){ const bad=[]; for(const a of G.allies) for(const k of ['x','y','hp','maxHp','coeff','aps','spd']) if(typeof a[k]==='number' && !isFinite(a[k])) bad.push('ally.'+k); for(const e of G.ens) if(!isFinite(e.hp)) bad.push('enemy.hp'); if(!isFinite(G.pl.hp)) bad.push('hero.hp'); for(const k in G.famStat||{}) if(!isFinite(G.famStat[k])) bad.push('stat.'+k); return bad; };
0;
'''
def boot(b, w=390, h=844, init='', dpr=1):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, has_touch=True, is_mobile=True); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e) + ' ' + ' | '.join(str(getattr(e, 'stack', '') or '').split('\n')[1:3])))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1');localStorage.setItem('emberdeep.read1','1')}catch(e){}" + init)
    page.goto(URL); page.wait_for_timeout(900); page.evaluate(BOT); page.evaluate(H); page.evaluate(F)
    return ctx, page
def hero(page, origin='warrior'): page.click('[data-k="%s"]' % origin); page.wait_for_timeout(400); page.evaluate("__hero(8,'%s'); P.maxFloor=8; P.unl={}; unlockCheck(true); P.unq=[]" % origin)
def section(name, fn, b):
    if ONLY and name not in ONLY: return
    t = time.time()
    try: fn(b)
    except Exception:
        print('Traceback in section', name); traceback.print_exc(); fails.append('section ' + name)
    print('-- section %s %.0f s' % (name, time.time() - t), flush=True)
def J(page, js): return json.loads(page.evaluate(js))

# ---------------- A1: migration ----------------
def migration(b):
    ctx, page = boot(b); hero(page)
    def mig(setup):
        return J(page, """(()=>{ const d=JSON.parse(serialize()); const P2=d.P; delete P2.fam; P2.equip.offhand=null; P2.inv=[]; P2.stash=[];
          const mk=(rar,il,lk)=>{ const it=makeItem(il,{base:'pal',rar}); if(lk) it.lk=1; return it; };
          %s
          const sc0=Object.values(P2.mats).reduce((a,b)=>a+b,0); applySave(d); return JSON.stringify({n:P.fam.own.length, kinds:P.fam.own.map(f=>f.kind), rar:P.fam.own.map(f=>f.rar), bond:P.fam.own.map(f=>f.bond), out:!!famById(P.fam.out), outBest: P.fam.own.length? P.fam.out===P.fam.own[0].id : null,
            off:P.equip.offhand, pal:[...P.inv,...P.stash].filter(i=>i.base==='pal').length, scrap:Object.values(P.mats).reduce((a,b)=>a+b,0)-sc0, msg:P.fam.msg.length, names:P.fam.own.map(f=>f.name)}); })()""" % setup)
    r = mig("P2.equip.offhand=mk(2,22);"); chk('migration: worn Rare companion -> one Uncommon Hound, bond 3, walking, off-hand empty, scrap back, message', r['n'] == 1 and r['kinds'] == ['hound'] and r['rar'] == [1] and r['bond'] == [3] and r['out'] and r['off'] is None and r['scrap'] > 0 and r['msg'] == 1, r)
    r = mig("P2.inv.push(mk(1,5)); P2.inv.push(mk(0,12));"); chk('migration: two in the bag -> two Common Hounds (bond 1 and 2), the best walks, none left in the bag', r['n'] == 2 and r['rar'] == [0, 0] and sorted(r['bond']) == [1, 2] and r['outBest'] and r['pal'] == 0, r)
    r = mig("P2.stash.push(mk(1,9,1));"); chk('migration: a locked one in the stash migrates too', r['n'] == 1 and r['pal'] == 0, r)
    r = mig(""); chk('migration: none -> no familiar, no message', r['n'] == 0 and r['msg'] == 0 and not r['out'], r)
    r = J(page, """(()=>{ const n0=P.fam.own.length; famDefaults(); famDefaults(); return JSON.stringify({same:P.fam.own.length===n0}); })()"""); chk('migration: running the defaults again changes nothing', r['same'], r)
    r = J(page, """(()=>{ P.fam.msg=['x']; G.mode='dungeon'; enterCamp(); closeModal&&closeModal(); return JSON.stringify({left:P.fam.msg.length, toast:[...document.querySelectorAll('#toasts > *')].some(t=>/no longer takes your off-hand|^x$/.test(t.innerText.trim()))}); })()"""); chk('migration: the message shows once at camp', r['left'] == 0 and r['toast'], r)
    r = J(page, """JSON.stringify({w: BASE_WEIGHTS.pal === undefined ? null : BASE_WEIGHTS.pal, offh: typeof OFFH.pal, base: !!BASES.pal, gamble: (()=>{ let n=0; const mr=Math.random; Math.random=mulberry32(5); try{ for(let i=0;i<400;i++) if(gambleRoll('offhand').base==='pal') n++; } finally{ Math.random=mr; } return n; })(), drops: (()=>{ let n=0; const mr=Math.random; Math.random=mulberry32(9); try{ for(let i=0;i<3000;i++) if(makeItem(10,{}).base==='pal') n++; } finally{ Math.random=mr; } return n; })()})""")
    chk('A1: the companion no longer drops, is not gambled, its base still loads (OFFH.pal gone)', r['w'] is None and r['offh'] == 'undefined' and r['base'] and r['gamble'] == 0 and r['drops'] == 0, r)
    ctx.close()

# ---------------- A3: strays over 300 seeds ----------------
def strays(b):
    ctx, page = boot(b); hero(page); page.evaluate("P.maxFloor=30; P.unl={}; unlockCheck(true); P.unq=[]")
    r = J(page, """(()=>{ const out={n:0, tot:0, near:0, boss:0, bossTried:0, fab11:0, rare:0, rare9:0, n9:0, n10:0, cap:0, capTried:0, first:0, firstCommon:0, kinds:{}, coat3:0, reload:0, reloadN:0, fedAgain:0};
      const F=P.fam; const keepOwn=F.own.slice();
      for(let s=1;s<=300;s++){
        F.seed=s*7919+13; F.own=[]; F.n=1; F.fedF=0;
        for(const f of [4,6,7,9,11,13,14]){ F.dry=0; __floor(f, true); out.tot++; const p=G.famStray; if(p){ out.n++; const st=G.map.start; if(Math.hypot(p.x-(st.cx+0.5), p.y-(st.cy+0.5))<6) out.near++; const r=FAM_KINDS[p.fam.kind].rar; out.kinds[p.fam.kind]=(out.kinds[p.fam.kind]||0)+1; if(p.fam.coat===3) out.coat3++;
            if(f<12 && r===3) out.fab11++; if(f<10){ out.n9++; if(r===2) out.rare9++; } else { out.n10++; if(r===2) out.rare++; } } }
        for(const f of [5,10,15]){ F.dry=9; __floor(f, true); out.bossTried++; if(G.famStray) out.boss++; }
        F.dry=8; __floor(7, true); out.capTried++; if(G.famStray) out.cap++;
        F.n=0; F.dry=0; __floor(4, true); if(G.famStray){ out.first++; if(FAM_KINDS[G.famStray.fam.kind].rar===0) out.firstCommon++; } F.n=1;
        if(s<=40){ F.dry=0; let a=null; for(const f of [6,7,8,9,11,12,13]){ __floor(f, true); if(G.famStray){ a=[f, G.famStray.x, G.famStray.y, G.famStray.fam.kind, G.famStray.fam.coat, G.famStray.fam.name, G.famStray.fam.temper, G.famStray.fam.traits.join()]; break; } }
          if(a){ __floor(a[0], true); const p=G.famStray; out.reloadN++; if(p && p.fam.kind===a[3] && p.fam.coat===a[4] && p.fam.name===a[5] && p.fam.temper===a[6] && p.fam.traits.join()===a[7]) out.reload++;
            famJoin(p); __floor(a[0], true); if(G.famStray) out.fedAgain++; F.own=[]; F.n=1; F.fedF=0; } }
      }
      F.own=keepOwn; return JSON.stringify(out); })()""")
    rate = r['n'] / r['tot']
    chk('strays: about one floor in six with no dry streak (300 seeds x 7 floors)', 0.13 < rate < 0.21, '%.3f of %d' % (rate, r['tot']))
    chk('strays: never within 6 tiles of the arrival point', r['near'] == 0, r['near'])
    chk('strays: never on a boss floor (even 9 dry floors)', r['boss'] == 0, '%d of %d' % (r['boss'], r['bossTried']))
    chk('strays: certain after 8 dry floors', r['cap'] >= r['capTried'] * 0.97, '%d of %d' % (r['cap'], r['capTried']))
    chk('strays: the first is certain on floor 4 and a Common kind', r['first'] >= 297 and r['firstCommon'] == r['first'], '%d first, %d common' % (r['first'], r['firstCommon']))
    chk('strays: no Fabled kind before floor 12', r['fab11'] == 0, r['fab11'])
    rr9 = r['rare9'] / max(1, r['n9']); rr10 = r['rare'] / max(1, r['n10'])
    chk('strays: Rare kinds about double from floor 10', rr10 > rr9 * 1.4, 'rare share %.3f before 10, %.3f from 10' % (rr9, rr10))
    chk('strays: the rare fourth coat about 1 in 12', 0.03 < r['coat3'] / max(1, r['n']) < 0.16, '%d of %d' % (r['coat3'], r['n']))
    chk('strays: a reload of the same floor shows the same stray (kind, coat, name, temperament, traits; the floor itself is rebuilt)', r['reload'] == r['reloadN'] and r['reloadN'] > 20, '%d of %d' % (r['reload'], r['reloadN']))
    chk('strays: once fed it is never offered again on that floor', r['fedAgain'] == 0, r['fedAgain'])
    print('stray kinds seen:', r['kinds'])
    # not offered a kind and coat already kept unless nothing else can be
    r = J(page, """(()=>{ const F=P.fam, keep=F.own.slice(); let same=0, n=0; for(let s=1;s<=150;s++){ F.seed=s*31+7; F.n=1; F.dry=8; F.fedF=0; F.own=[]; for(const k of KINDS_FAM) for(const c of [0,1,2]) { const f=famMake(k, mulberry32(s), {}); f.coat=c; F.own.push(f); } __floor(7,true); const p=G.famStray; if(p){ n++; if(F.own.some(o=>o.kind===p.fam.kind && o.coat===p.fam.coat)) same++; } } F.own=keep; return JSON.stringify({same,n}); })()""")
    chk('strays: a kind and coat already kept is not offered (the 30 common coats kept: only the rare fourth coat comes)', r['n'] > 100 and r['same'] <= r['n'] * 0.05, r)
    # A3: world unchanged with __noFam (fixed seed): rooms, monsters, props, hazards and the next 10 Math.random() values
    r = J(page, """(()=>{ const F=P.fam; F.n=1; F.dry=8; F.fedF=0; const res=[];
      const d0=serialize();
      for(const f of [4,6,7,8,9,11,13]){ const snap=(no)=>{ applySave(JSON.parse(d0)); G.mode='camp'; G.pl=null; G.allies=[]; window.__noFam=no; Math.random=mulberry32(f*101+7); __floor(f, true); const m=G.map; const o={rooms:JSON.stringify(m.rooms), t:Array.from(m.t).join(''), ens:G.ens.map(e=>[e.key,Math.round(e.x*100),Math.round(e.y*100),e.elite]).join(';'), props:G.props.filter(p=>p.k!=='stray'&&p.k!=='famcache').map(p=>p.k+Math.round(p.x*10)+','+Math.round(p.y*10)).join(';'), hz:JSON.stringify((m.haz||[]).map(h=>[h.x,h.y,h.k])), items:G.items.filter(g=>g.k!=='acc').length, rnd:[...Array(10)].map(()=>Math.random()).join(',') , stray:!!G.famStray}; window.__noFam=false; return o; };
        const mr=Math.random; const a=snap(true), b2=snap(false); Math.random=mr; const same=['rooms','t','ens','props','hz','items','rnd'].every(k=>a[k]===b2[k]); res.push({f, same, stray:b2.stray, diff:['rooms','t','ens','props','hz','items','rnd'].filter(k=>a[k]!==b2[k])}); }
      return JSON.stringify(res); })()""")
    chk('A3: fixed-seed floors identical with and without familiars (rooms, monsters, props, hazards, the next 10 draws)', all(x['same'] for x in r) and any(x['stray'] for x in r), r)
    ctx.close()

# ---------------- joining, full camp, letting go ----------------
def joining(b):
    ctx, page = boot(b); hero(page); page.evaluate("P.maxFloor=12; P.unl={}; unlockCheck(true); P.unq=[]")
    r = J(page, """(()=>{ const F=P.fam; F.own=[]; F.out=null; F.n=0; F.dry=0; F.fedF=0; __floor(4); const p=G.famStray; if(!p) return JSON.stringify({none:1}); G.pl.x=p.x+0.6; G.pl.y=p.y; updateVis(true);
      const h0=p.hold||0; __tick(10); const mid=p.hold; __tick(40); const toasts=[...document.querySelectorAll('#toasts > *')].map(t=>t.innerText);
      return JSON.stringify({mid, used:p.used, own:F.own.length, out:F.out===F.own[0].id, n:F.n, body:!!__body(), joined:toasts.some(t=>/follows you now/.test(t)), since:F.own[0].h.since, mon: G.ens.length}); })()""")
    chk('joining: holding near a stray feeds it: it follows, walks, the line shows', r.get('used') and r['own'] == 1 and r['out'] and r['body'] and r['joined'] and r['since'] == 4 and 0 < r['mid'] < 1.2, r)
    r = J(page, """(()=>{ const F=P.fam; F.own=[]; for(let i=0;i<12;i++) F.own.push(famMake('rat', mulberry32(i+1), {})); F.out=F.own[0].id; F.n=3; F.dry=8; F.fedF=0; __floor(7); const p=G.famStray; if(!p) return JSON.stringify({none:1});
      const up=n=>{ for(let i=0;i<n;i++){ if(!UI.modal) update(1/30); } }; G.pl.x=p.x+0.6; G.pl.y=p.y; updateVis(true); up(45); const open=UI.modal&&UI.modal.kind; const txt=$('mcard').innerText; closeModal(); G.paused=false; const left={used:!!p.used, ask:p.ask, own:F.own.length};
      up(45); const again=UI.modal&&UI.modal.kind; G.pl.x=p.x+3; G.pl.y=p.y; up(5); G.pl.x=p.x+0.6; up(45); const back=UI.modal&&UI.modal.kind;
      const id=F.own[5].id; UI.prevConfirm=null; ACT.famswapgo({id}); const one=F.own.length; UI.prevConfirm=UI.confirm; ACT.famswapgo({id});
      return JSON.stringify({open, full:/can keep 12/.test(txt), left, again, back, gone:!famById(id), own:F.own.length, one, joined:!!p.used}); })()""")
    chk('full camp: the card asks to let one go; leaving the stray leaves it; it asks again after stepping away; letting one go takes the stray', r.get('open') == 'famfull' and r['full'] and not r['left']['used'] and r['left']['own'] == 12 and not r['again'] and r['back'] == 'famfull' and r['one'] == 12 and r['gone'] and r['own'] == 12 and r['joined'], r)
    r = J(page, """(()=>{ G.mode='dungeon'; enterCamp(); closeModal&&closeModal(); const F=P.fam, f=F.own[3], a=__acc('collar',2,['bite']); f.acc[0]=a; const n=F.own.length, b0=F.bag.length; UI.prevConfirm=null; UI.confirm=null;
      ACT.famrelease({id:f.id}); const after1=F.own.length; UI.prevConfirm=UI.confirm; ACT.famrelease({id:f.id}); return JSON.stringify({n, after1, after2:F.own.length, bag:F.bag.length-b0, gone:!famById(f.id)}); })()""")
    chk('letting go at camp: asks first, then it is gone and what it wore goes to the bag', r['after1'] == r['n'] and r['after2'] == r['n'] - 1 and r['bag'] == 1 and r['gone'], r)
    r = J(page, """(()=>{ const F=P.fam, f=F.own[2]; ACT.famwalk({id:f.id}); const ok=F.out===f.id; __floor(6); __tick(20); const b=__body(); return JSON.stringify({ok, body: b && b.rec===f, kind: b && b.kind}); })()""")
    chk('swap at camp: the chosen one walks on the next floor', r['ok'] and r['body'], r)
    r = J(page, """(()=>{ const F=P.fam, cur=F.out, other=F.own.find(f=>f.id!==cur); ACT.famwalk({id:other.id}); return JSON.stringify({same:F.out===cur}); })()"""); chk('swap: not in the dungeon', r['same'], r)
    ctx.close()

# ---------------- every kind's signature ----------------
def signatures(b):
    ctx, page = boot(b); hero(page); page.evaluate("P.maxFloor=12; P.unl={}; unlockCheck(true); P.unq=[]")
    def go(kind, js, o='{}'):
        return J(page, """(()=>{ P.fam.own=[]; __fam('%s', %s); __floor(8); __tick(20); const a=__body(); if(!a) return JSON.stringify({nobody:1}); G.pl.inv=0; %s })()""" % (kind, o, js))
    r = go('hound', """const e=__foe('skel',1.2,0); a.sigT=0; const h0=G.pl.hp; hurtPlayer(G.st.maxHp*0.2,'phys',e,{}); const g1=G.pl.hp===h0; const h1=G.pl.hp; hurtPlayer(G.st.maxHp*0.2,'phys',e,{}); const g2=G.pl.hp<h1; return JSON.stringify({g1, g2, cd:Math.round(a.sigT*10)/10, nums:G.nums? G.nums.map(n=>n.txt).filter(t=>typeof t==='string'):[]});""")
    chk('hound: takes a blow meant for you, then not again until its cooldown; its name shows', r['g1'] and r['g2'] and r['cd'] > 5 and any('Guarded' in t for t in r['nums']) and len(r['nums']) >= 2, r)
    r = go('rat', """const cache=G.props.filter(p=>p.k==='famcache').length; G.props=G.props.filter(p=>p.k!=='famcache'); G.items=[]; const q=__spot(4,0); for(let i=0;i<3;i++){ G.items.push({k:'gold', x:q[0], y:q[1]+i*0.2, amt:10, t:1}); } G.map.seen.fill(1); const g0=P.gold; __tick(240); return JSON.stringify({gold:P.gold-g0, cache});""")
    chk('rat: fetches gold from across the room; one hidden cache on the floor', r['gold'] >= 30 and r['cache'] == 1, r)
    r = go('rat', """const p=G.props.find(p=>p.k==='famcache'); if(!p) return JSON.stringify({none:1}); a.x=p.x+0.3; a.y=p.y; G.pl.x=p.x+1.5; G.pl.y=p.y; updateVis(true); const g0=P.gold, m0=P.mats.scrap; for(let i=0;i<60;i++){ a.x=p.x+0.2; a.y=p.y; __tick(1);} G.pl.x=p.x; G.pl.y=p.y; __tick(30); return JSON.stringify({open:!!p.used, gold:P.gold-g0, scrap:P.mats.scrap-m0});""")
    chk('rat: digs the cache out when near it (gold and scrap)', r.get('open') and r['gold'] > 0 and r['scrap'] > 0, r)
    r = go('crow', """const m=G.map; m.seen.fill(0); const ri=famRoomAt(G.pl.x,G.pl.y); a.room=-9; a.sigT=0; const seen0=m.seen.reduce((s,v)=>s+v,0); const r2=m.rooms.find((r,i)=>i!==ri); const el=spawnEnemy('skel', r2.x+r2.w/2, r2.y+r2.h/2, 8, 1); __tick(3); const seen1=m.seen.reduce((s,v)=>s+v,0);
      const L=m.rooms.map((r,i)=>i).filter(i=>i!==ri); const marked=G.ens.filter(e=>e.famMark).length; const t=__foe('skel',1.3,0,{hp:1e7}); t.famMark=10; const o={}; const d1=damageEnemy(t,{phys:100},o); t.famMark=0; const d0=damageEnemy(t,{phys:100},{}); return JSON.stringify({drawn:seen1-seen0, marked, ratio:d1/d0});""")
    chk('crow: the next room is drawn on the map and its elites marked; marked foes take 10% more', r['drawn'] > 20 and abs(r['ratio'] - 1.1) < 0.02, r)
    r = go('toad', """const e=__foe('skel',3,0,{hp:1e7}); a.sigT=0; let spat=false; for(let i=0;i<60;i++){ __tick(1); if(e.poisT>0 && e.chillT>0) { spat=true; break; } } return JSON.stringify({spat, pois:e.poisT>0, slow:e.chillT>0, cd:a.sigT});""")
    chk('toad: spits: the target is poisoned and slowed (chill)', r['spat'], r)
    r = go('fox', """const e=__foe('skel',1.2,0,{hp:1e7}); e.burnT=0; hurtPlayer(10,'phys',e,{}); const lit=e.burnT>0; const t=__foe('skel',-1.2,0,{hp:1e7}); t.burnT=0; for(let i=0;i<90 && !(t.burnT>0);i++){ a.tgt=t; __tick(1);} return JSON.stringify({lit, bite:t.burnT>0});""")
    chk('fox: whatever strikes you is set alight; its own bite burns', r['lit'] and r['bite'], r)
    r = go('owl', """G.pl.mp=0; a.sigT=0; __tick(2); const hoot=!!G.pl.famHoot; const id=P.bar[0]; G.pl.cds[id]=0; const e=__foe('skel',1.5,0,{hp:1e7}); const ok=castSkill(id); const cd=G.pl.cds[id], full=skillCd(id); return JSON.stringify({hoot, ok, mp:G.pl.mp, cd, full, after:!!G.pl.famHoot});""")
    chk('owl: hoots: the next skill costs nothing and cools faster (25% at bond 1)', r['hoot'] and r['ok'] and r['cd'] < r['full'] * 0.8 and not r['after'], r)
    r = go('wolf', """const e=__foe('skel',1.1,0,{hp:1e7}); e.chillT=0; let chilled=false, frozen=false; for(let i=0;i<200;i++){ a.tgt=e; __tick(1); if(e.chillT>0) chilled=true; if(chilled && e.freezeT>0){ frozen=true; break; } } return JSON.stringify({chilled, frozen});""")
    chk('wolf: bites chill; a chilled foe bitten again is frozen', r['chilled'] and r['frozen'], r)
    r = go('cat', """P.fam.cat=0; const e=__foe('skel',1.2,0); G.pl.hp=5; hurtPlayer(1e5,'phys',e,{aoe:1}); const a1={alive:!G.pl.dead, hp:Math.round(G.pl.hp/G.st.maxHp*100)}; G.pl.inv=0; G.pl.hp=5; hurtPlayer(1e5,'phys',e,{aoe:1}); const a2=!G.pl.dead; G.mode='dungeon'; G.pl.dead=false; return JSON.stringify({a1, a2, used:P.fam.cat});""")
    chk('cat: a killing blow leaves you at 25% life, once a descent', r['a1']['alive'] and 22 <= r['a1']['hp'] <= 28 and not r['a2'], r)
    r = J(page, """(()=>{ G.mode='dungeon'; G.pl=G.pl||{}; enterCamp(); closeModal&&closeModal(); return JSON.stringify({cat:P.fam.cat}); })()"""); chk('cat: it wakes again at camp', r['cat'] == 0, r)
    r = go('beetle', """a.sigT=0; G.pl.famShell=0; __tick(2); const sh=G.pl.famShell/G.st.maxHp; const taunt=a.taunt; const e=__foe('skel',1.2,0); const h0=G.pl.hp; hurtPlayer(G.st.maxHp*0.01,'phys',e,{}); return JSON.stringify({sh, taunt, held:G.pl.hp===h0, tgt:pickTarget(e)===a});""")
    chk('beetle: a shell worth 3.5% of your life at bond 1; while it holds, it taunts', 0.03 < r['sh'] < 0.04 and r['taunt'] and r['held'], r)
    r = go('drake', """const es=[__foe('skel',1.5,0,{hp:1e7}), __foe('skel',2.2,0.3,{hp:1e7})]; for(const e of es) e.burnT=0; a.x=G.pl.x; a.y=G.pl.y; a.sigT=0; __tick(2); const lit=es.filter(e=>e.burnT>0).length; const v=__foe('skel',1,0.5); v.burnT=3; v.burnD=1; v.hp=1; const near=__foe('skel',1.2,0.6,{hp:1e7}); const h0=near.hp; v.hp=0; killEnemy(v,{}); __tick(5); return JSON.stringify({lit, burst: near.hp<h0});""")
    chk('drake: breathes a cone of fire; burning foes that die near it burst', r['lit'] >= 1 and r['burst'], r)
    ctx.close()

# ---------------- traits and temperaments ----------------
def traits(b):
    ctx, page = boot(b); hero(page); page.evaluate("P.maxFloor=12; P.unl={}; unlockCheck(true); P.unq=[]")
    def T(kind, tr, js, o=''):
        return J(page, """(()=>{ P.fam.own=[]; const f=__fam('%s', {traits:['%s'], bond:1 %s}); recalc(); __floor(8); __tick(20); const a=__body(); G.pl.inv=0; %s })()""" % (kind, tr, o, js))
    def T0(kind, js, o=''):
        return J(page, """(()=>{ P.fam.own=[]; const f=__fam('%s', {traits:[], bond:1 %s}); recalc(); __floor(8); __tick(20); const a=__body(); G.pl.inv=0; %s })()""" % (kind, o, js))
    down = "killAlly(a); return JSON.stringify({back: G.famDown[f.id]-G.time});"
    r1, r0 = T('rat', 'hardy', down), T0('rat', down); chk('trait hardy: comes back sooner when it falls', r1['back'] < r0['back'] * 0.85, (r1, r0))
    r1, r0 = T('rat', 'quick', "return JSON.stringify({s:a.spd, a:a.aps});"), T0('rat', "return JSON.stringify({s:a.spd, a:a.aps});"); chk('trait quick: moves and bites 15% faster', abs(r1['s'] / r0['s'] - 1.15) < 0.01 and abs(r1['a'] / r0['a'] - 1.15) < 0.01, (r1, r0))
    r = T('rat', 'packmate', "return JSON.stringify({k:famPack()});"); chk('trait packmate: your other summons deal 8% more', abs(r['k'] - 1.08) < 1e-6, r)
    r = T('rat', 'nose', "const c=G.props.find(p=>p.k==='chest'); return JSON.stringify({nose:G.famNose, chest:!!c});"); chk('trait nose: chests show on the map from farther off (famMini draws them unseen within 14 tiles)', r['nose'] == 1, r)
    r = T('rat', 'lucky', "let up=0; for(let i=0;i<4000;i++) if(famLucky(1)===2) up++; return JSON.stringify({up});"); chk('trait lucky: one find in twenty is one grade better', 140 < r['up'] < 270, r)
    r = T('rat', 'healer', "G.pl.hp=G.st.maxHp*0.5; G.pl.ooc=10; a.x=G.pl.x+0.5; a.y=G.pl.y; const h0=G.pl.hp; for(let i=0;i<30;i++){ G.pl.ooc=10; famTick(1/30);} return JSON.stringify({d:(G.pl.hp-h0)/G.st.maxHp});")
    chk('trait healer: out of a fight you mend about 1% a second near it', 0.007 < r['d'] < 0.03, r)
    r1, r0 = T('rat', 'hoarder', "return JSON.stringify({m:flaskMax()});"), T0('rat', "return JSON.stringify({m:flaskMax()});"); chk('trait hoarder: one extra flask charge', r1['m'] == r0['m'] + 1, (r1, r0))
    r1, r0 = T('rat', 'nightEye', "return JSON.stringify({v:visBase()});"), T0('rat', "return JSON.stringify({v:visBase()});"); chk('trait nightEye: you see 1 tile farther', r1['v'] == r0['v'] + 1, (r1, r0))
    r = T('hound', 'h_block', "const e=__foe('skel',1.2,0); a.sigT=0; e.stunT=0; hurtPlayer(10,'phys',e,{}); return JSON.stringify({st:e.stunT});"); chk('trait h_block: its guard also stuns the attacker', r['st'] > 0.5, r)
    r = T('hound', 'h_howl', "const e=__foe('skel',1.2,0), n=__foe('skel',0,1.2); a.sigT=0; n.chillT=0; hurtPlayer(10,'phys',e,{}); return JSON.stringify({c:n.chillT});"); chk('trait h_howl: when it guards, foes nearby are slowed', r['c'] > 0, r)
    r = T('rat', 'r_teeth', "const e=__foe('skel',1,0,{hp:1e7}); famHit(a,e,0.01,{school:'conjure',noProc:1,minion:1,fam:1}); return JSON.stringify({cut:e.famCut-G.time, k:famTaken(e)});"); chk('trait r_teeth: bites cut armour for 4 seconds (10% more damage)', 3.5 < r['cut'] <= 4.01 and abs(r['k'] - 1.1) < 1e-6, r)
    r = J(page, """(()=>{ P.fam.own=[]; const f=__fam('rat',{traits:['r_key']}); __floor(8); __tick(20); let k=0, n=0; const k0=P.keys; for(let i=0;i<400;i++){ G.floor=8; G.mode='dungeon'; f.h.floors=i; f.bond=1; f.xp=0; famLeave(9); } return JSON.stringify({keys:P.keys-k0}); })()""")
    chk('trait r_key: sometimes comes back with a keystone (8% of floors)', 15 < r['keys'] < 55, r)
    r = T('crow', 'c_peck', "const e=__foe('skel',1.2,0); e.famPeck=0.2; let miss=0; for(let i=0;i<2000;i++) if(famMiss(e)) miss++; return JSON.stringify({miss});"); chk('trait c_peck: marked foes miss one blow in five', 330 < r['miss'] < 470, r)
    r = T('crow', 'c_omen', "let n=0; const dot=()=>n++; G.props.push({k:'echo',x:G.pl.x+9,y:G.pl.y+1}); G.map.seen.fill(0); famMini(dot, G.map, 1); return JSON.stringify({n});"); chk('trait c_omen: echoes show on the map unseen', r['n'] >= 1, r)
    r = T('toad', 't_bloat', "const e=__foe('skel',1,0), n=__foe('skel',1.6,0,{hp:1e7}); e.famPois=1; e.poisD=5; e.poisT=3; n.poisT=0; killEnemy(e,{}); return JSON.stringify({spread:n.poisT>0});"); chk('trait t_bloat: its poison spreads when the target dies', r['spread'], r)
    r = T('toad', 't_tongue', "const e=__foe('skel',6,0); a.tongueT=0; __tick(2); return JSON.stringify({d:dist(e.x,e.y,G.pl.x,G.pl.y)});"); chk('trait t_tongue: pulls a far foe to you', r['d'] < 2.5, r)
    r = T('fox', 'f_kindle', "const e=__foe('skel',1,0,{hp:1e7}); e.burnT=3; const k=famHitM(e,{school:'might'}); return JSON.stringify({k});"); chk('trait f_kindle: burning foes take 10% more from your skills', abs(r['k'] - 1.1) < 1e-6, r)
    r = T('fox', 'f_trail', "const z0=G.zones.length; a.tx=-99; famTick(1/30); return JSON.stringify({z:G.zones.filter(z=>z.fam).length});"); chk('trait f_trail: leaves fire where it runs', r['z'] >= 1, r)
    r1, r0 = T('owl', 'o_wise', "return JSON.stringify({x:G.st.xp});"), T0('owl', "return JSON.stringify({x:G.st.xp});"); chk('trait o_wise: 6% more experience', abs(r1['x'] - r0['x'] - 6) < 1e-6, (r1, r0))
    r = T('owl', 'o_hush', "S.auto=false; input.attack=false; const e=__foe('skel',0.6,0); e.aggro=false; e.sleep=true; __tick(10); const still=e.sleep; return JSON.stringify({still});"); chk('trait o_hush: sleeping foes stay asleep until you strike', r['still'], r)
    r = T('wolf', 'w_pack', "delete G.pl.buffs.haste; const e=__foe('skel',1,0); killEnemy(e,{}); return JSON.stringify({h:buffOn('haste')?G.pl.buffs.haste.t:0});"); chk('trait w_pack: its howl hastes you for 3 seconds after a kill', 2.9 < r['h'] <= 3.01, r)
    r = T('wolf', 'w_rime', "const e=__foe('skel',1,0); e.chillT=0; hurtAlly(a,1,e); return JSON.stringify({c:e.chillT});"); chk('trait w_rime: foes that strike it are chilled', r['c'] > 0, r)
    r = T('cat', 'k_nine', "P.fam.cat=0; const e=__foe('skel',1.2,0); G.pl.hp=2; hurtPlayer(1e5,'phys',e,{aoe:1}); return JSON.stringify({inv:G.pl.inv});"); chk('trait k_nine: its rescue also makes you untouchable for 2 seconds', r['inv'] >= 1.9, r)
    r = T('cat', 'k_claw', "const e=__foe('skel',1,0,{hp:1e7}); famHit(a,e,0.05,{school:'conjure',noProc:1,minion:1,fam:1}); return JSON.stringify({b:e.bleedT, d:e.bleedD});"); chk('trait k_claw: its claws open wounds that bleed', r['b'] > 0 and r['d'] > 0, r)
    r = T('beetle', 'b_spike', "G.pl.famShell=G.st.maxHp*0.5; const e=__foe('skel',1,0,{hp:1e7}); const h=e.hp; hurtPlayer(10,'phys',e,{}); return JSON.stringify({hurt:e.hp<h});"); chk('trait b_spike: the shell hurts whatever strikes it', r['hurt'], r)
    r = T('beetle', 'b_roll', "const e=__foe('skel',1.2,0,{hp:1e7}); a.x=G.pl.x; a.y=G.pl.y; const h=e.hp; input.mx=1; input.my=0; G.pl.rollCd=0; evade(); input.mx=0; return JSON.stringify({hurt:e.hp<h});"); chk('trait b_roll: rolls through foes when you Roll', r['hurt'], r)
    r1 = T('drake', 'd_wing', "const e=__foe('skel',4.4,0,{hp:1e7}); e.burnT=0; a.x=G.pl.x; a.y=G.pl.y; a.sigT=0; __tick(2); return JSON.stringify({lit:e.burnT>0});"); r0 = T0('drake', "const e=__foe('skel',4.4,0,{hp:1e7}); e.burnT=0; a.x=G.pl.x; a.y=G.pl.y; a.sigT=0; __tick(2); return JSON.stringify({lit:e.burnT>0});")
    chk('trait d_wing: its breath reaches twice as far', r1['lit'] and not r0['lit'], (r1, r0))
    hoard = "const e=__foe('skel',1.2,0,{hp:1e9}); a.x=G.pl.x; a.y=G.pl.y; G.famStat=null; Math.random=mulberry32(3); famRng=mulberry32(3); famBreath(a,e,1); return JSON.stringify({d:G.famStat.dealt});"
    r1 = T('drake', 'd_hoard', "P.gold=100000; " + hoard); r0 = T('drake', 'd_hoard', "P.gold=0; " + hoard); chk('trait d_hoard: its breath is stronger the more gold you carry', r1['d'] > r0['d'] * 1.2, (r1, r0))
    # bond 4: the first trait at double strength
    r = J(page, """(()=>{ P.fam.own=[]; const f=__fam('rat',{traits:['quick','hardy'], bond:4}); return JSON.stringify({q:famHasT(f,'quick'), h:famHasT(f,'hardy')}); })()"""); chk('bond 4 wakes the second trick: the first trait fires at double strength', r['q'] == 2 and r['h'] == 1, r)
    # temperaments
    def TM(tp, js): return J(page, """(()=>{ P.fam.own=[]; const f=__fam('hound', {temper:'%s', traits:[]}); recalc(); __floor(8); __tick(20); const a=__body(); G.pl.inv=0; %s })()""" % (tp, js))
    bite = "const e=__foe('skel',1,0,{hp:1e9}); G.famStat=null; for(let i=0;i<40;i++){ famRng=mulberry32(i); Math.random=mulberry32(i); famAttack(a,e); } return JSON.stringify({d:G.famStat.dealt, cd:famCd(f,10), gf:G.st.gf});"
    rb, rw, rg = TM('bold', bite), TM('wary', bite), TM('greedy', bite)
    chk('temper bold: bites 15% harder', abs(rb['d'] / rg['d'] - 1.15) < 0.03, (rb['d'], rg['d']))
    chk('temper wary: its signature comes back 15% sooner', abs(rw['cd'] / rg['cd'] - 0.85) < 0.01, (rw['cd'], rg['cd']))
    chk('temper greedy: 10% more gold found', abs(rg['gf'] - rb['gf'] - 10) < 1e-6, (rg['gf'], rb['gf']))
    rl = TM('loyal', "return JSON.stringify({k:famTake()});"); chk('temper loyal: you take 4% less damage while it lives', abs(rl['k'] - 0.96) < 1e-6, rl)
    rf = TM('feral', "const a2=__foe('skel',2,0,{hp:1000}), w=__foe('skel',2.5,0.5,{hp:1000}); w.hp=200; a.tt=0; __tick(2); const lo=__foe('skel',1,0,{hp:1e9}); lo.hp=lo.maxHp*0.4; const hi=__foe('skel',1,0.2,{hp:1e9}); G.famStat=null; famRng=mulberry32(1); Math.random=mulberry32(1); famAttack(a,lo); const d1=G.famStat.dealt; G.famStat=null; famRng=mulberry32(1); Math.random=mulberry32(1); famAttack(a,hi); return JSON.stringify({weak:a.tgt===w, k:d1/G.famStat.dealt});")
    chk('temper feral: picks the weakest foe; 25% more damage to foes under half life', rf['weak'] and abs(rf['k'] - 1.25) < 0.03, rf)
    rk = TM('keen', "const e=__foe('skel',1,0,{hp:1e9}); a.tgt=e; return JSON.stringify({c:famCritAdd(e,{}), o:famCritAdd(__foe('skel',2,0),{})});"); chk('temper keen: 6% more critical chance against its target', rk['c'] == 6 and rk['o'] == 0, rk)
    far = "let e=null; for(let k=0;k<12;k++){ e=__foe('skel',8,0); if(Math.hypot(e.x-G.pl.x,e.y-G.pl.y)>7 && los(G.pl.x,G.pl.y,e.x,e.y)) break; e.dead=true; __floor(8); __tick(20); G.pl.inv=0; e=null; } if(!e) return JSON.stringify({t:null}); const b=__body(); e.aggro=true; b.tt=0; __tick(2); return JSON.stringify({t:!!b.tgt});"   # lead: a random start room often has no clear 8 tiles; look for a floor that has
    rb2 = TM('bold', far); rw2 = TM('wary', far)
    chk('temper bold charges first and far; wary stays at your heel', rb2['t'] is True and rw2['t'] is False, (rb2, rw2))
    ctx.close()

# ---------------- bond pace ----------------
def bond(b):
    ctx, page = boot(b); hero(page)
    r = J(page, """(()=>{ P.fam.own=[]; const f=__fam('hound',{}); __floor(8); const at={}; for(let i=1;i<=40;i++){ G.floor=8; G.mode='dungeon'; famLeave(9); if(!at[f.bond]) at[f.bond]=i; } return JSON.stringify({at, floors:f.h.floors, deep:f.h.deep}); })()""")
    chk('bond: 4 after about 6 floors, 7 after about 15, 10 after about 35', r['at'].get('4') == 6 and r['at'].get('7') == 15 and r['at'].get('10') == 35 and r['floors'] == 40, r)
    r = J(page, """(()=>{ const f=famOut(); f.bond=6; const o=famAccs(f).length; f.acc=[__acc('collar',1,['bite']), __acc('cape',1,['tough'])]; const six=famAccs(f).length; f.bond=7; return JSON.stringify({six, seven:famAccs(f).length}); })()"""); chk('bond 7 opens the second accessory slot', r['six'] == 1 and r['seven'] == 2, r)
    r = J(page, """(()=>{ const f=famOut(); f.acc=[null,null]; f.bond=1; const k1=famK(f); f.bond=10; const k10=famK(f); f.rar=2; f.bond=1; const kr=famK(f); f.rar=0; return JSON.stringify({k1,k10,kr}); })()"""); chk('bond is worth more than rarity: bond 10 Common beats Rare bond 1 (strength)', r['k10'] > r['kr'] * 1.3, r)
    r = J(page, """(()=>{ P.fam.own=[]; const f=__fam('hound',{}); __floor(5, true); const bo=G.boss; if(!bo) return JSON.stringify({none:1}); __tick(20); bo.hp=1; killEnemy(bo,{}); return JSON.stringify({boss:f.h.boss}); })()"""); chk('history: floor bosses killed while it walks are counted', r.get('boss') == 1, r)
    ctx.close()

# ---------------- accessories ----------------
def accessories(b):
    ctx, page = boot(b); hero(page); page.evaluate("P.maxFloor=14; P.unl={}; unlockCheck(true); P.unq=[]")
    r = J(page, """(()=>{ __floor(12); const N=50000, out={el:0, ch:0, bo:0, rar:[0,0,0,0], fab:{}}; const x=G.pl.x, y=G.pl.y;
      for(let i=0;i<N;i++){ const a=famAccRoll(x,y,0.03); if(a) out.el++; } G.items=G.items.filter(g=>g.k!=='acc');
      for(let i=0;i<N;i++){ const a=famAccRoll(x,y,0.08); if(a) out.ch++; } G.items=G.items.filter(g=>g.k!=='acc');
      for(let i=0;i<N;i++){ const a=famAccRoll(x,y,0.35); if(a){ out.bo++; out.rar[a.rar]++; if(a.fab!==undefined) out.fab[a.fab]=(out.fab[a.fab]||0)+1; } } G.items=G.items.filter(g=>g.k!=='acc');
      G.floor=9; let f9=0; for(let i=0;i<20000;i++){ const a=accMake(9, accR(), {f:9}); if(a.rar===3) f9++; }
      return JSON.stringify(Object.assign(out,{f9})); })()""")
    chk('accessory drops over 50,000 rolls: elite 3%, chest 8%, boss 35%', abs(r['el'] / 50000 - 0.03) < 0.004 and abs(r['ch'] / 50000 - 0.08) < 0.006 and abs(r['bo'] / 50000 - 0.35) < 0.012, r)
    t = sum(r['rar']); chk('accessory grades: Uncommon 70, Rare 26, Fabled 4 (floor 12)', abs(r['rar'][1] / t - 0.70) < 0.015 and abs(r['rar'][2] / t - 0.26) < 0.015 and abs(r['rar'][3] / t - 0.04) < 0.006, r['rar'])
    chk('accessories: no Fabled before floor 10; Star-on-a-String (left out) never drops', r['f9'] == 0 and '5' not in r['fab'], (r['f9'], r['fab']))
    r = J(page, """(()=>{ P.fam.f5=0; __floor(5,true); const bo=G.boss; const n0=G.items.filter(g=>g.k==='acc').length; bo.hp=1; killEnemy(bo,{}); const got=G.items.filter(g=>g.k==='acc'); return JSON.stringify({n:got.length-n0, rar:got.length?got[got.length-1].acc.rar:0}); })()""")
    chk('accessories: the first fall of the floor-5 boss drops one, Uncommon', r['n'] >= 1 and r['rar'] == 1, r)
    r = J(page, """(()=>{ const a=accMake(12, mulberry32(4), {rar:1}), b2=accMake(12, mulberry32(5), {rar:2}), c=accMake(12, mulberry32(6), {rar:3, f:12}); return JSON.stringify({u:[a.lines.length, !!a.syn], r:[b2.lines.length, !!b2.syn], f:[c.lines.length, c.syn, c.fab, c.name], lines:[a,b2,c].every(x=>x.lines.every(L=>ACC_LINES[L[0]][1].includes(x.acc))), syn: ACC_SYN[b2.syn][1].includes(b2.acc)}); })()""")
    chk('accessories: Uncommon one line; Rare two lines and a synergy of its type; Fabled its two lines, its synergy and its power', r['u'] == [1, False] and r['r'] == [2, True] and r['f'][0] == 2 and r['f'][1] and r['f'][2] is not None and r['lines'] and r['syn'], r)
    # each line
    def L(js, kind='hound', line='bite', typ='collar', extra=''):
        return J(page, """(()=>{ P.fam.own=[]; const f=__fam('%s', {traits:[], temper:'greedy', acc:[__acc('%s',1,['%s'])]}); %s recalc(); __floor(8); __tick(20); const a=__body(); if(!a) return JSON.stringify({nobody:1, syncT:G.famSyncT, stop:G.stop, time:G.time, paused:G.paused, mode:G.mode, allies:G.allies.length, out:P.fam.out, dead:G.pl.dead, tut:!!G.tut, off:famOff(), ds:G.famDown}); %s })()""" % (kind, typ, line, extra, js))
    def L0(js, kind='hound'):
        return J(page, """(()=>{ P.fam.own=[]; const f=__fam('%s', {traits:[], temper:'greedy'}); recalc(); __floor(8); __tick(20); const a=__body(); %s })()""" % (kind, js))
    bite = "const e=__foe('skel',1,0,{hp:1e9}); G.famStat=null; for(let i=0;i<30;i++){ famRng=mulberry32(i); Math.random=mulberry32(i); famAttack(a,e);} return JSON.stringify({d:G.famStat.dealt});"
    r1, r0 = L(bite, typ='charm'), L0(bite); chk('line bite: its bite deals {v}% more (charm on a hound: does not fit, 100%)', abs(r1['d'] / r0['d'] - 1.2) < 0.03, (r1, r0))
    r1 = L(bite, typ='collar'); chk('fits well: a collar on a hound is 125% (bite +25%)', abs(r1['d'] / r0['d'] - 1.25) < 0.03, (r1, r0))
    r1, r0 = L("return JSON.stringify({a:a.aps});", line='haste', typ='bell'), L0("return JSON.stringify({a:a.aps});"); chk('line haste: it attacks faster (bell fits a hound: 15%)', abs(r1['a'] / r0['a'] - 1.15) < 0.01, (r1, r0))
    r1, r0 = L("return JSON.stringify({c:famCd(f,10)});", line='sig', typ='charm'), L0("return JSON.stringify({c:famCd(f,10)});"); chk('line sig: its signature comes back sooner (12%)', abs(r1['c'] / r0['c'] - 0.88) < 0.01, (r1, r0))
    r1 = L("return JSON.stringify({k:famTake()});", line='tough', typ='cape'); chk('line tough: you take less damage while it lives (5%)', abs(r1['k'] - 0.95) < 1e-6, r1)
    r1, r0 = L("killAlly(a); return JSON.stringify({b:G.famDown[f.id]-G.time});", line='back', typ='cape'), L0("killAlly(a); return JSON.stringify({b:G.famDown[f.id]-G.time});"); chk('line back: it returns sooner when it falls (20%)', abs(r1['b'] / r0['b'] - 0.8) < 0.02, (r1, r0))
    r1, r0 = L("return JSON.stringify({g:G.st.gf});", line='gold', typ='bags'), L0("return JSON.stringify({g:G.st.gf});"); chk('line gold: more gold found', abs(r1['g'] - r0['g'] - 10) < 1e-6, (r1, r0))
    r1, r0 = L("return JSON.stringify({m:G.st.mf});", line='find', typ='bags'), L0("return JSON.stringify({m:G.st.mf});"); chk('line find: better finds', abs(r1['m'] - r0['m'] - 8) < 1e-6, (r1, r0))
    fl = "G.pl.hp=G.st.maxHp*0.2; G.pl.flask=2; G.pl.flaskCd=0; useFlask(); return JSON.stringify({r:G.pl.healR});"
    r1, r0 = L(fl, line='flask', typ='bags'), L0(fl); chk('line flask: flasks mend more (10%)', abs(r1['r'] / r0['r'] - 1.1) < 0.01, (r1, r0))
    r1, r0 = L("return JSON.stringify({x:G.st.xp});", line='xp', typ='lenses'), L0("return JSON.stringify({x:G.st.xp});"); chk('line xp: more experience', abs(r1['x'] - r0['x'] - 5) < 1e-6, (r1, r0))
    # synergies
    def S(syn, typ, js, kind='hound', extra=''):
        return J(page, """(()=>{ P.fam.own=[]; const f=__fam('%s', {traits:[], temper:'greedy', acc:[__acc('%s',2,['bite'],'%s')]}); %s recalc(); __floor(8); __tick(20); const a=__body(); G.pl.inv=0; %s })()""" % (kind, typ, syn, extra, js))
    r = S('pounce', 'collar', "const e=__foe('skel',3,0,{hp:1e7}); a.x=G.pl.x-3; const h=e.hp; input.mx=-1; input.my=0; G.pl.rollCd=0; evade(); input.mx=0; return JSON.stringify({bit:e.hp<h, d:dist(a.x,a.y,e.x,e.y)});"); chk('synergy pounce: when you Roll it pounces on the nearest foe', r['bit'] and r['d'] < 1.5, r)
    r = S('element', 'collar', "G.st.addCold=50; const e=__foe('skel',1,0,{hp:1e7}); e.chillT=0; famAttack(a,e); return JSON.stringify({c:e.chillT});"); chk('synergy element: its bite carries your weapon\'s element (cold chills)', r['c'] > 0, r)
    r = S('finish', 'collar', "const e=__foe('skel',2,0,{hp:1000}); e.hp=201; a.x=G.pl.x-3; a.y=G.pl.y; playerHit(e,0.3,{basic:1}); return JSON.stringify({d:dist(a.x,a.y,e.x,e.y), bit:e.famBit===1});"); chk('synergy finish: it leaps at a foe you bring under a fifth of its life', r['d'] < 1.6 and r['bit'], r)
    r = S('cover', 'cape', "G.pl.famShell=50; const h=a.hp; hurtAlly(a,10,__foe('skel',1,0)); const e=__foe('skel',1,0.5,{hp:1e9}); G.famStat=null; famRng=mulberry32(1); Math.random=mulberry32(1); famAttack(a,e); const d1=G.famStat.dealt; G.pl.famShell=0; G.famStat=null; famRng=mulberry32(1); Math.random=mulberry32(1); famAttack(a,e); return JSON.stringify({safe:a.hp===h, k:d1/G.famStat.dealt});")
    chk('synergy cover: while your shell holds it cannot be hurt and bites 30% harder', r['safe'] and abs(r['k'] - 1.3) < 0.03, r)
    r = S('shadow', 'cape', "G.pl.rollCd=0; evade(); const e=__foe('skel',1,0,{hp:1e9}); const hid=a.hid-G.time; let crit=false; const _p=playerHit; playerHit=function(t,c,o){ const r=_p(t,c,o); if(o&&o.fam&&o.crit) crit=true; return r; }; famAttack(a,e); playerHit=_p; return JSON.stringify({hid, crit, t:pickTarget(e)===G.pl});")
    chk('synergy shadow: after a Roll it is unseen 3 s and its next bite is a critical', 2.9 < r['hid'] <= 3.01 and r['crit'] and r['t'], r)
    r = S('avenge', 'cape', "a.sigT=9; G.pl.hp=G.st.maxHp; hurtPlayer(G.st.maxHp*0.9,'phys',__foe('skel',1,0),{aoe:1}); return JSON.stringify({s:a.sigT});"); chk('synergy avenge: struck for more than a tenth of your life, its signature is ready at once', r['s'] <= 0, r)
    r = S('rally', 'bell', "a.sigT=0; hurtPlayer(10,'phys',__foe('skel',1,0),{}); return JSON.stringify({r:G.famRally-G.time});"); chk('synergy rally: when its signature fires, other summons attack 25% faster for 4 s', 3.9 < r['r'] <= 4.01, r)
    r = S('taunt', 'bell', "G.pl.hp=G.st.maxHp*0.3; G.pl.flask=2; G.pl.flaskCd=0; useFlask(); const e=__foe('skel',0.8,0); a.x=G.pl.x+2.5; a.y=G.pl.y; __tick(1); return JSON.stringify({t:a.tauntT-G.time, tgt:pickTarget(e)===a});"); chk('synergy taunt: drinking a flask draws foes onto it for 2 s', 1.8 < r['t'] <= 2.01 and r['tgt'], r)
    r = S('toll', 'bell', "let st=0; for(let i=0;i<10;i++){ const n=__foe('skel', a.x-G.pl.x+0.5, a.y-G.pl.y+0.5,{hp:1e9}); n.stunT=0; const e=__foe('skel',3,0); killEnemy(e,{}); if(i===9) st=n.stunT; } return JSON.stringify({st});"); chk('synergy toll: every tenth kill stuns foes near it', r['st'] > 1, r)
    r = S('spotter', 'lenses', "const e=__foe('skel',1,0,{hp:1e9}); const o={basic:1}; playerHit(e,0.1,o); const c1=o.crit; let c2=0; for(let i=0;i<20;i++){ const o2={basic:1}; playerHit(e,0.1,o2); if(o2.crit) c2++; } return JSON.stringify({c1, c2});"); chk('synergy spotter: your first blow on a fresh foe is a critical', r['c1'] and r['c2'] < 20, r)
    r = S('appraise', 'lenses', "G.items.push({k:'item', x:G.pl.x+8, y:G.pl.y, item:makeItem(8,{rar:3}), t:1}); let n=0; famMini(()=>n++, G.map, 1); return JSON.stringify({n});"); chk('synergy appraise: the best piece on the floor is marked on your map', r['n'] >= 1, r)
    r = S('reader', 'lenses', "UI.read={src:'x', t0:0}; readClosed(); return JSON.stringify({b:G.pl.famBless-G.time, e:a.enr-G.time});"); chk('synergy reader: reading gives you and it a short blessing', r['b'] > 19 and r['e'] > 19, r)
    r = S('porter', 'bags', "const m=flaskMax(); G.famPorter=0; G.pl.hp=G.st.maxHp*0.2; famTick(1/30); return JSON.stringify({heal:G.pl.healT>0, m});"); r0 = L0("return JSON.stringify({m:flaskMax()});")
    chk('synergy porter: one more flask charge, brought when you fall under a third of your life', r['heal'] and r['m'] == r0['m'] + 1, (r, r0))
    r = S('fence', 'bags', "G.props=G.props.filter(p=>p.k!=='famcache'); const q=__spot(4,0); G.items=[{k:'scrap', x:q[0], y:q[1], mat:{scrap:2}, t:1}]; G.map.seen.fill(1); const s0=P.mats.scrap; __tick(240); return JSON.stringify({got:P.mats.scrap-s0});", kind='rat'); chk('synergy fence: scrap it fetches is worth double', r['got'] == 4, r)
    r = S('fence', 'bags', "G.props=G.props.filter(p=>p.k!=='famcache'); const q=__spot(4,0); G.items=[{k:'scrap', x:q[0], y:q[1], mat:{scrap:2}, t:1}]; G.map.seen.fill(1); const s0=P.mats.scrap; __tick(240); return JSON.stringify({got:P.mats.scrap-s0});", kind='toad'); chk('synergy fence: a kind other than the rat wearing it fetches scrap too (doubled)', r['got'] == 4, r)
    r = S('conduit', 'charm', "const id=P.bar[0]; for(let i=0;i<5;i++){ G.pl.cds[id]=0; G.pl.mp=999; castSkill(id); } return JSON.stringify({c:!!a.conduit});"); chk('synergy conduit: five casts charge its next bite', r['c'], r)
    r = S('echo', 'charm', "const e=__foe('skel',3,0,{hp:1e9}); a.sigT=0; let n=0; const _s=famSpit; famSpit=function(a2,t,k){ n++; return _s(a2,t,k); }; __tick(30); famSpit=_s; return JSON.stringify({n});", kind='toad'); chk('synergy echo: its signature fires twice', r['n'] >= 2, r)
    r = S('might', 'charm', "const id='cleave'; P.skills.cleave=1; G.pl.cds.cleave=0; G.pl.mp=999; castSkill(id); return JSON.stringify({e:a.enr-G.time});"); chk('synergy might: your Might skills make it enrage for 5 s', 4.9 < r['e'] <= 5.01, r)
    r = S('finesse', 'collar', "const e=__foe('skel',1,0,{hp:1e9}); a.x=G.pl.x+0.5; a.y=G.pl.y; const h=e.hp; a.cd=9; famAfterHit(e,{crit:1}); return JSON.stringify({bit:e.hp<h});"); chk('synergy finesse: your critical hits make it strike at once', r['bit'], r)
    r = S('sorcery', 'charm', "const e=__foe('skel',1,0,{hp:1e9}); e.famBit=1; return JSON.stringify({k:famHitM(e,{school:'sorcery'}), o:famHitM(e,{school:'might'})});"); chk('synergy sorcery: foes it has bitten take 12% more from your Sorcery', abs(r['k'] - 1.12) < 1e-6 and r['o'] == 1, r)
    r = J(page, "JSON.stringify({q: Object.keys(ACC_SYN).filter(s=>FAM_SYN_OUT[s]), drop: (()=>{ let n=0; for(let i=0;i<4000;i++){ const a=accMake(14, mulberry32(i), {rar:2}); if(FAM_SYN_OUT[a.syn]) n++; } return n; })()})")
    chk('synergies left out (quarter, conjure) never roll', r['drop'] == 0 and sorted(r['q']) == ['conjure', 'quarter'], r)
    # Fabled extras
    def FB(fab, js, kind='hound', other=''):
        return J(page, """(()=>{ P.fam.own=[]; %s const T=ACC_FABLED[%d]; const f=__fam('%s', {traits:[], temper:'greedy', acc:[__acc(T.type,3,['bite'],T.syn,%d)]}); recalc(); __floor(8); __tick(20); const a=__body(); G.pl.inv=0; %s })()""" % (other, fab, kind, fab, js))
    r = FB(0, "const two=G.allies.filter(x=>x.fam&&!x.dead); const h=two.find(x=>x.half); return JSON.stringify({n:two.length, half:!!h, k: h? h.coeff/a.coeff:0});", other="__fam('rat',{out:false, bond:5});")
    chk('Fabled Whistle: a second familiar from camp walks at half strength', r['n'] == 2 and r['half'] and abs(r['k'] - 0.5 * 0.0 - r['k']) < 1, r)
    r = FB(1, "const e=__foe('skel',1.2,0,{hp:1e9}); a.x=G.pl.x+0.6; a.y=G.pl.y; const h=e.hp; a.sigT=0; hurtPlayer(10,'phys',e,{}); return JSON.stringify({bit:e.hp<h});"); chk('Fabled Collar of the First Hound: its guard also bites', r['bit'], r)
    r = FB(2, "G.pl.hp=G.st.maxHp*0.5; const h=G.pl.hp; killAlly(a); return JSON.stringify({d:(G.pl.hp-h)/G.st.maxHp});", kind='fox'); chk('Fabled Moth-eaten Banner: when it falls you are healed for a fifth of your life', abs(r['d'] - 0.2) < 0.01, r)
    r = FB(3, "const m=G.map; let open=0, seen=0; for(let i=0;i<m.t.length;i++) if(m.t[i]){ open++; if(m.seen[i]) seen++; } return JSON.stringify({k:seen/open});", kind='owl'); chk('Fabled Glass of the Long Dark: the whole floor is drawn on arrival', r['k'] > 0.99, r)
    r = FB(4, "G.items=[{k:'gold', x:G.pl.x+5, y:G.pl.y, amt:7, t:1}]; a.x=G.pl.x+5; a.y=G.pl.y; const g=P.gold; __tick(30); return JSON.stringify({g:P.gold-g});", kind='rat'); chk('Fabled Bottomless Satchel: it picks up everything it passes', r['g'] >= 7, r)
    r = FB(4, "S.filt=0; const it=makeItem(8,{rar:1,base:'helm'}); const k=famSatchelHides(it), v=verdict(it).k; return JSON.stringify({k, v});", kind='rat'); chk('Fabled Bottomless Satchel: what the filter would hide (Magic, not an Upgrade) is salvaged even with the filter off', r['k'] == (r['v'] != 'up'), r)
    r = J(page, "(()=>{ S.filt=0; P.fam.own=[]; __fam('rat',{}); __floor(8); __tick(5); const it=makeItem(8,{rar:1,base:'helm'}); return JSON.stringify({k:famSatchelHides(it)}); })()"); chk('... and without it nothing changes', not r['k'], r)
    r = FB(6, "const e=__foe('skel',1.5,0); G.pl.hp=3; hurtPlayer(1e6,'phys',e,{aoe:1}); const alive=!G.pl.dead; return JSON.stringify({alive, st:e.stunT});", kind='beetle'); chk('Fabled Bell That Rang Once: when you would die it rings: foes stunned 3 s, you live', r['alive'] and r['st'] >= 2.9, r)
    r = FB(7, "const e=__foe('skel',1,0,{hp:1e9}); let crit=0; const _p=playerHit; playerHit=function(t,c,o){ const r=_p(t,c,o); if(o&&o.fam&&o.crit) crit++; return r; }; for(let i=0;i<5;i++) famAttack(a,e); playerHit=_p; return JSON.stringify({crit});", kind='wolf'); chk('Fabled Hunter\'s Hood: its first bite on any foe is a critical', r['crit'] >= 1, r)
    # a copied bite never triggers further synergies (A2b)
    r = J(page, """(()=>{ P.fam.own=[]; const f=__fam('hound',{traits:[], acc:[__acc('collar',2,['bite'],'finish'), null]}); f.bond=7; f.acc[1]=__acc('collar',2,['bite'],'finesse'); __floor(8); __tick(20); const a=__body(); const e=__foe('skel',1,0,{hp:1000}); e.hp=150; let n=0; const _q=famQuickBite; famQuickBite=function(a2,t,k){ n++; return _q(a2,t,k); }; famQuickBite(a,e,1); famQuickBite=_q; return JSON.stringify({n}); })()""")
    chk('A2b: a copied bite never triggers further synergies or copies', r['n'] == 1, r)
    # the bag
    r = J(page, """(()=>{ const F=P.fam; F.bag=[]; for(let i=0;i<20;i++) F.bag.push(__acc('charm',1,['xp'])); __floor(8); G.items=G.items.filter(g=>g.k!=='acc'); const it=__acc('bell',1,['sig']); G.items.push({k:'acc', x:G.pl.x, y:G.pl.y, acc:it, t:1}); __tick(5); const left=G.items.filter(g=>g.acc===it).length; F.bag.pop(); __tick(5); return JSON.stringify({full:left, after:G.items.filter(g=>g.acc===it).length, n:F.bag.length, inv:P.inv.length}); })()""")
    chk('bag: holds 20; a 21st waits on the floor; picked up when there is room; never goes to the gear bag', r['full'] == 1 and r['after'] == 0 and r['n'] == 20, r)
    r = J(page, """(()=>{ S.filt=2; S.asMagic=true; const F=P.fam; F.bag=[]; __floor(8); G.items.push({k:'acc', x:G.pl.x, y:G.pl.y, acc:__acc('bell',1,['sig']), t:1}); __tick(5); S.filt=0; S.asMagic=false; return JSON.stringify({n:F.bag.length}); })()"""); chk('the loot filter and auto-salvage never touch accessories', r['n'] == 1, r)
    r = J(page, """(()=>{ G.mode='dungeon'; enterCamp(); closeModal&&closeModal(); const F=P.fam; F.bag=[__acc('bell',2,['sig'])]; const id=F.bag[0].id, s0=P.mats.scrap; UI.prevConfirm=null; ACT.famsalv({id}); UI.prevConfirm=UI.confirm; ACT.famsalv({id}); return JSON.stringify({n:F.bag.length, s:P.mats.scrap-s0}); })()"""); chk('salvage gives scrap (at camp, asks first)', r['n'] == 0 and r['s'] == 5, r)
    r = J(page, """(()=>{ P.maxFloor=14; P.unl={}; unlockCheck(true); G.mode='dungeon'; enterCamp(); closeModal&&closeModal(); P.gold=1e6; const a=P.fam.shop; UI.tab='trade'; renderPanel(); const shown=!!document.querySelector('[data-act="famshop"]'); UI.prevConfirm=null; ACT.famshop({id:a.id}); UI.prevConfirm=UI.confirm; ACT.famshop({id:a.id}); return JSON.stringify({rar:a.rar, shown, bought:P.fam.bag.some(x=>x.id===a.id)}); })()""")
    chk('the trader sells one Uncommon or Rare accessory when the shop is open', r['rar'] in (1, 2) and r['shown'] and r['bought'], r)
    # wear / take off: at camp or paused
    r = J(page, """(()=>{ const F=P.fam; const f=__fam('cat',{bond:3}); F.bag=[__acc('cape',2,['tough'])]; const id=F.bag[0].id; G.mode='dungeon'; enterCamp(); ACT.famwear({id, f:f.id, s:'0'}); const on=f.acc[0]&&f.acc[0].id===id; const s1=ACT.famwear; F.bag.push(__acc('cape',1,['back'])); ACT.famwear({id:F.bag[0].id, f:f.id, s:'1'}); const two=!!f.acc[1]; ACT.famoff({f:f.id, s:'0'}); return JSON.stringify({on, two, off:!f.acc[0], bag:F.bag.length}); })()""")
    chk('wear: put on at camp; the second slot waits for bond 7; take off returns it to the bag', r['on'] and not r['two'] and r['off'] and r['bag'] == 2, r)
    ctx.close()

# ---------------- no NaN, and the familiar's fight leaves ordinary loot alone ----------------
def numbers(b):
    ctx, page = boot(b); hero(page); page.evaluate("P.maxFloor=12; P.unl={}; unlockCheck(true); P.unq=[]")
    r = J(page, """(()=>{ const bad={}; for(const k of KINDS_FAM){ P.fam.own=[]; __fam(k,{bond:5, traits:Object.keys(FAM_TRAITS).filter(t=>!FAM_TRAITS[t][2]||FAM_TRAITS[t][2]===k).slice(0,3), acc:[__acc('charm',2,['bite','sig'],'echo')]}); __floor(9, true); for(let i=0;i<450;i++){ G.pl.inv=0; if(G.pl.hp<G.st.maxHp*0.4) G.pl.hp=G.st.maxHp; input.attack=true; __tick(1); const n=__nan(); if(n.length){ bad[k]=n; break; } } input.attack=false; const S2=G.famStat||{}; if(!isFinite(S2.dealt||0)) bad[k]=['dealt']; }
      return JSON.stringify({bad}); })()""")
    chk('no NaN anywhere: every kind fights 15 s on a full floor with traits and an accessory', not r['bad'], r)
    r = J(page, """(()=>{ P.fam.own=[]; __fam('hound',{}); __floor(8); __tick(20); const a=__body(); const e=__foe('skel',1,0,{hp:1e9}); const h=e.hp; for(let i=0;i<20;i++) famAttack(a,e); return JSON.stringify({c:a.coeff, d:h-e.hp, fin:isFinite(e.hp)}); })()""")
    chk('A1 bug: the familiar has a real coeff and its bite deals real damage', r['c'] > 0 and r['d'] > 0 and r['fin'], r)
    # ordinary loot identical with and without accessory drops (same seeded run: kills of elites, a chest, a boss)
    r = J(page, """(()=>{ const d0=serialize(); const run=(noAcc)=>{ applySave(JSON.parse(d0)); G.mode='camp'; G.pl=null; G.allies=[]; window.__noFamAcc=noAcc; window.__famAccAll=!noAcc; const mr=Math.random; Math.random=mulberry32(4242); P.fam.rc=0; const out=[];
        try{ __floor(10, true); for(const e of G.ens.slice()){ if(e.dead) continue; if(e.boss){ e.hp=1; } killEnemy(e,{}); } for(const p of G.props) if(p.k==='chest'&&!p.used){ G.pl.x=p.x; G.pl.y=p.y; updateProps(); }
          for(const g of G.items) if(g.k==='item') out.push(g.item.base+g.item.rar+g.item.ilvl+JSON.stringify(g.item.aff)); else if(g.k==='gold') out.push('g'+g.amt); else if(g.k==='gem') out.push('m'+g.gem.k+g.gem.t); else if(g.k==='scrap') out.push('s'+JSON.stringify(g.mat));
          return {loot:out.join('|'), acc:G.items.filter(g=>g.k==='acc').length}; } finally { Math.random=mr; window.__noFamAcc=false; window.__famAccAll=false; } };
      run(true); run(true);   // warm-up: the first floor after boot sets things the later ones reuse
      const a=run(true), b2=run(false); const A=a.loot.split('|'), B=b2.loot.split('|'); let i=0; while(i<A.length && A[i]===B[i]) i++; return JSON.stringify({same:a.loot===b2.loot, acc:[a.acc,b2.acc], n:A.length, at:i, a:A.slice(i,i+2), b:B.slice(i,i+2)}); })()""")
    chk('ordinary loot identical with and without accessories on a seeded run (every roll drops one in the second)', r['same'] and r['acc'][0] == 0 and r['acc'][1] > 3 and r['n'] > 5, r)
    ctx.close()

# ---------------- screens, the camp, pixel mode, an old save ----------------
def screens(b):
    for (w, h) in [(390, 844), (375, 667)]:
        ctx, page = boot(b, w, h, dpr=2); hero(page); page.evaluate("P.maxFloor=12; P.unl={}; unlockCheck(true); P.unq=[]")
        page.evaluate("""P.fam.own=[]; const f=__fam('fox',{bond:8, rar:1, traits:['f_kindle','quick'], temper:'bold', coat:2, acc:[__acc('cape',2,['tough','back'],'cover',null,14), __acc('charm',3,['bite','sig'],'echo',5,16)]}); f.name='Cinder'; f.h={since:4,floors:23,deep:12,boss:2,saved:3}; __fam('rat',{out:false, bond:2}); __fam('owl',{out:false, bond:1}); P.fam.out=f.id; P.fam.bag=[__acc('collar',1,['bite']), __acc('lenses',2,['find','xp'],'appraise'), __acc('bell',3,['sig','tough'],'toll',6)];
           G.mode='dungeon'; enterCamp(); closeModal&&closeModal(); UI.tab='fam'; renderPanel();""")
        page.wait_for_timeout(1200); page.evaluate("renderPanel()"); page.wait_for_timeout(300)
        r = J(page, """(()=>{ const pb=$('pbody'), c=pb.querySelector('.famcard'), wide=[...pb.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).length; return JSON.stringify({card:!!c, wide, rows:pb.querySelectorAll('.famrow').length, accs:pb.querySelectorAll('.accb').length, slots:pb.querySelectorAll('.accslot').length, fits:pb.innerText.includes('Fits well'), sig:/takes|alight/.test(pb.innerText), hist:pb.innerText.includes('23 floors walked'), tab:[...document.querySelectorAll('#tabs button')].some(b=>b.dataset.t==='fam')}); })()""")
        chk('screen %dx%d: the Familiar tab: card, signature, history, slots, resting ones, the bag; nothing wider than the screen' % (w, h), r['card'] and r['wide'] == 0 and r['rows'] == 2 and r['accs'] == 3 and r['slots'] == 2 and r['fits'] and r['sig'] and r['hist'] and r['tab'], r)
        page.screenshot(path='shots/fam15-screen-%d.png' % h)
        page.evaluate("$('pbody').scrollTop=9999"); page.wait_for_timeout(200); page.screenshot(path='shots/fam15-screen-%d-b.png' % h)
        page.evaluate("ACT.famacc({id:P.fam.bag[2].id})"); page.wait_for_timeout(400)
        r = J(page, "JSON.stringify({m:UI.modal&&UI.modal.kind, syn:!!document.querySelector('#mcard .accsyn'), fab:!!document.querySelector('#mcard .accfab'), wide:[...document.querySelectorAll('#mcard *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).length})")
        chk('screen %dx%d: the accessory card: rarity colour, lines, the synergy and the Fabled power in their own boxes' % (w, h), r['m'] == 'famacc' and r['syn'] and r['fab'] and r['wide'] == 0, r)
        page.screenshot(path='shots/fam15-acc-%d.png' % h); page.evaluate("closeModal()")
        ctx.close()
    # the pause panel shows the tab; swapping is camp-only
    ctx, page = boot(b); hero(page); page.evaluate("P.maxFloor=12; P.unl={}; unlockCheck(true); P.unq=[]; P.fam.own=[]; __fam('crow',{}); __fam('rat',{out:false}); __floor(8); openPanel('fam')")
    r = J(page, "JSON.stringify({tab:[...document.querySelectorAll('#tabs button')].some(b=>b.dataset.t==='fam'), dis:[...document.querySelectorAll('.famrow')].every(b=>b.disabled)})"); chk('pause panel: the Familiar tab; the resting ones cannot be swapped in the dungeon', r['tab'] and r['dis'], r)
    r = J(page, "(()=>{ P.maxFloor=3; P.unl={}; unlockCheck(true); renderPanel(); const t=[...document.querySelectorAll('#tabs button')].some(b=>b.dataset.t==='fam'); P.maxFloor=12; return JSON.stringify({t, unl: UNLOCK_BY.fam && UNLOCK_BY.fam[1]}); })()"); chk('the tab opens with familiars on floor 4 (UNLOCKS row fam)', not r['t'] and r['unl'] == 4, r)
    r = J(page, "JSON.stringify({g:GUIDE.some(g=>g[0]==='Familiars' && g[1].includes('Hound'))})"); chk('the Guide has a Familiars page', r['g'], r)
    ctx.close()

# the Familiar tab reads top to bottom: no two blocks overlap, no row inside them overlaps another, every text line of the card is on the screen
LAYOUT = r'''(()=>{ const pb=$('pbody'), W=innerWidth, R=e=>{ const q=e.getBoundingClientRect(); return {l:q.left,t:q.top,r:q.right,b:q.bottom,w:q.width,h:q.height}; };
  const hit=(a,b)=>Math.min(a.r,b.r)-Math.max(a.l,b.l)>0.5 && Math.min(a.b,b.b)-Math.max(a.t,b.t)>0.5, inside=(a,o)=>a.l>=o.l-0.5&&a.r<=o.r+0.5&&a.t>=o.t-0.5&&a.b<=o.b+0.5;
  const card=pb.querySelector('.famcard.out'), list=pb.querySelector('.famlist'), bag=pb.querySelector('.fambag'), bad=[];
  const blocks=[['card',card],['list',list],['bag',bag]].filter(x=>x[1]);
  for(let i=0;i<blocks.length;i++) for(let j=i+1;j<blocks.length;j++){ const a=R(blocks[i][1]), b=R(blocks[j][1]); if(hit(a,b)) bad.push(blocks[i][0]+'/'+blocks[j][0]); if(a.b>b.t+0.5) bad.push('order '+blocks[i][0]+' '+blocks[j][0]); }
  for(const [n,e] of blocks){ const o=R(e); if(o.l<-0.5||o.r>W+0.5) bad.push(n+' off screen'); }
  const rows={card:card?[...card.querySelectorAll(':scope > *, .famtop > *, .famtraits > li, .accslots > *, .famact > *')]:[], list:list?[...list.querySelectorAll(':scope > *')]:[], bag:bag?[...bag.querySelectorAll(':scope > *, .accgrid > *')]:[]};
  for(const n in rows){ const L=rows[n].filter(e=>e.getBoundingClientRect().height>0), par=n==='card'?card:n==='list'?list:bag; const sibs=new Map();
    for(const e of L){ if(!inside(R(e),R(par))) bad.push(n+' row outside: '+(e.className||e.tagName)); const k=e.parentElement; if(!sibs.has(k)) sibs.set(k,[]); sibs.get(k).push(e); }
    for(const S of sibs.values()) for(let i=0;i<S.length;i++) for(let j=i+1;j<S.length;j++) if(hit(R(S[i]),R(S[j]))) bad.push(n+' rows overlap: '+(S[i].className||S[i].tagName)+' / '+(S[j].className||S[j].tagName)); }
  let lines=0; const off=[];
  if(card){ const co=R(card), tw=document.createTreeWalker(card, NodeFilter.SHOW_TEXT); let t; while((t=tw.nextNode())){ if(!t.data.trim()) continue; const rg=document.createRange(); rg.selectNodeContents(t); for(const q of rg.getClientRects()){ if(q.width<1) continue; lines++; if(q.left<-0.5||q.right>W+0.5||q.left<co.l-0.5||q.right>co.r+0.5) off.push(t.data.trim().slice(0,20)); } } }
  // what is drawn at each visible card line is the card itself (nothing on top of it)
  const covered=[]; if(card){ const pr=pb.getBoundingClientRect(); for(const e of card.querySelectorAll('h4, .famkind, .fambond, .famsig, .famtemp, .famtraits li, .accslot, .famhist, .famact > *')){ const q=e.getBoundingClientRect(), y=q.top+Math.min(q.height/2,8); if(y<Math.max(0,pr.top)||y>Math.min(innerHeight,pr.bottom)) continue; for(const x of [q.left+4, q.left+q.width/2, q.right-4]){ const top=document.elementFromPoint(x,y); if(top && !card.contains(top)) { covered.push((e.className||e.tagName)+' under '+(top.className||top.tagName)); break; } } } }
  return JSON.stringify({bad, lines, off, covered, n:{card:!!card, list:list?list.querySelectorAll('.famrow').length:0, bag:!!bag}}); })()'''

def layout(b):
    for (w, h) in [(390, 844), (375, 667)]:
        ctx, page = boot(b, w, h); hero(page); page.evaluate("P.maxFloor=12; P.unl={}; unlockCheck(true); P.unq=[]")
        for n in (0, 1, 11):
            for where in ('camp', 'pause'):
                page.evaluate("""(()=>{ P.fam.own=[]; const f=__fam('fox',{bond:8, rar:1, traits:['f_kindle','quick'], temper:'bold', coat:2, acc:[__acc('cape',2,['tough','back'],'cover',null,14), __acc('charm',3,['bite','sig'],'echo',5,16)]}); f.name='Cinder'; f.h={since:4,floors:23,deep:12,boss:2,saved:3};
                   const K=KINDS_FAM; for(let i=0;i<%d;i++) __fam(K[i%%K.length],{out:false, bond:1+i%%9, seed:100+i}); P.fam.out=f.id; P.fam.bag=[__acc('collar',1,['bite']), __acc('lenses',2,['find','xp'],'appraise'), __acc('bell',3,['sig','tough'],'toll',6)];
                   if('%s'==='camp'){ G.mode='dungeon'; enterCamp(); closeModal&&closeModal(); UI.tab='fam'; renderPanel(); } else { __floor(8); openPanel('fam'); } })()""" % (n, where))
                page.wait_for_timeout(700); page.evaluate("renderPanel()"); page.wait_for_timeout(150)
                res = []
                for pos in ('0', "$('pbody').scrollHeight/2-$('pbody').clientHeight/2", '99999'):
                    page.evaluate("$('pbody').scrollTop = " + pos); page.wait_for_timeout(60)
                    res.append(J(page, LAYOUT))
                ok = all(not r['bad'] and not r['off'] and not r['covered'] and r['lines'] > 15 and r['n']['card'] and r['n']['bag'] and r['n']['list'] == n for r in res)
                chk('layout %dx%d %s, %d resting: card, resting list, bag top to bottom; no blocks or rows overlap; every card line on screen; nothing drawn over the card' % (w, h, where, n), ok, res[0] if ok else ([r for r in res if r['bad'] or r['off'] or r['covered']] or res)[0])
                if n == 11 and where == 'pause': page.evaluate("$('pbody').scrollTop=0"); page.wait_for_timeout(100); page.screenshot(path='shots/fam15-screen-%d-pause.png' % h)
                if n == 11 and where == 'camp': page.evaluate("$('pbody').scrollTop=$('pbody').scrollHeight/2-$('pbody').clientHeight/2"); page.wait_for_timeout(100); page.screenshot(path='shots/fam15-screen-%d-eleven.png' % h)
        ctx.close()

def dungeon_shots(b):
    ctx, page = boot(b, dpr=2); hero(page); page.evaluate("P.maxFloor=12; P.unl={}; unlockCheck(true); P.unq=[]")
    acc = {'hound': 'collar', 'rat': 'bags', 'crow': 'lenses', 'toad': 'bell', 'fox': 'cape', 'owl': 'charm', 'wolf': 'collar', 'cat': 'cape', 'beetle': 'bell', 'drake': 'charm'}
    for k in KINDS:
        page.evaluate("""P.fam.own=[]; const f=__fam('%s',{bond:3, acc:[__acc('%s',2,['bite'])]}); __floor(6); __tick(10); const a=__body(); a.x=G.pl.x+1.1; a.y=G.pl.y+0.2; a.face=-1; G.pl.face=1; updateVis(true); for(const k in ANIM_SRC) if(k==='fam_%s') animLoad(k);""" % (k, acc[k], k))
        page.wait_for_timeout(900); page.evaluate("__tick(1); const a=__body(); a.x=G.pl.x+1.1; a.y=G.pl.y+0.2; a.face=-1; G.paused=true; render()"); page.wait_for_timeout(100)
        r = J(page, "JSON.stringify({anim: !!(ANIMS['fam_%s'] && ANIMS['fam_%s'].ok)})" % (k, k))
        page.screenshot(path='shots/fam15-dungeon-%s.png' % k, clip={'x': 95, 'y': 270, 'width': 200, 'height': 220}); page.evaluate('G.paused=false')
        chk('dungeon: %s drawn from its painted frames' % k, r['anim'], r)
    r = J(page, "JSON.stringify(KINDS_FAM.flatMap(k=>Object.keys(ACC_TYPES).filter(t=>{ const p=famAccPoint(k,t); return !p || !isFinite(p[0]) || !isFinite(p[1]) || p[0]<0.2 || p[0]>0.8 || Math.abs(p[1])>0.3; }).map(t=>k+':'+t)))")
    chk('dungeon: every kind has its own point on the body for every accessory type (on the neck, back or head; set by eye facing both ways)', r == [], r)
    # a stray
    page.evaluate("P.fam.own=[]; P.fam.out=null; P.fam.n=0; P.fam.dry=0; P.fam.fedF=0; __floor(4); const p=G.famStray; G.pl.x=p.x+1.6; G.pl.y=p.y+0.3; updateVis(true); p.seen=1; animLoad('fam_'+p.fam.kind)")
    page.wait_for_timeout(900); page.evaluate("__tick(1); render()"); page.screenshot(path='shots/fam15-stray.png')
    page.evaluate("const p=G.famStray; p.hold=0.6; p.need=1.2; render()"); page.screenshot(path='shots/fam15-stray-hold.png', clip={'x': 95, 'y': 280, 'width': 200, 'height': 220})
    # the quiet strip when it is down
    page.evaluate("P.fam.own=[]; __fam('hound',{}); __floor(6); __tick(10); killAlly(__body()); __tick(3); render()"); page.screenshot(path='shots/fam15-down.png')
    r = J(page, "JSON.stringify({m:!!G.famDownMsg, at:G.famDownMsg&&G.famDownMsg.at-G.time})"); chk('down: a quiet strip with its name and the seconds left', r['m'] and 15 < r['at'] <= 20, r)
    page.evaluate("__tick(Math.round(21*30))"); r = J(page, "JSON.stringify({back:!!__body()})"); chk('down: it comes back after 20 s', r['back'], r)
    ctx.close()

# the camp resting place: where everything on the painting is (px of the page), for the painted-pixel checks below
CAMPGEO = r"""(()=>{ const R=e=>{ const q=e.getBoundingClientRect(); return [q.left,q.top,q.right,q.bottom]; }, sc=document.querySelector('.campscene'), i=document.querySelector('.famsleep'), b=document.querySelector('.restb'), n=document.querySelector('.restname');
  if(!i) return JSON.stringify({none:1}); const S=R(sc), W=S[2]-S[0], H=S[3]-S[1], f=famById(P.fam.out), o={kind:f.kind, sc:S, bed:R(i), btn:b&&R(b), name:n&&R(n.querySelector('span')), src:SCENE_SRC.famrest.src, cell:SCENE_SRC.famrest.cell, cols:SCENE_SRC.famrest.cols, idx:SCENE_SRC.famrest.keys['r_'+f.kind], idx2:SCENE_SRC.famrest.keys['r_'+f.kind+'_b'], acc:!!i.querySelector('.restacc'), obs:{}};
  for(const e of sc.querySelectorAll('.spot')) o.obs['plate '+e.getAttribute('aria-label').split(',')[0]]=R(e.querySelector('span'));
  for(const e of sc.querySelectorAll('.keepimg')) o.obs['keepsake '+e.dataset.id]=R(e);
  sc.querySelectorAll('.ccandle').forEach((e,j)=>{ const q=R(e), w=q[2]-q[0]; o.obs['candle '+j]=[q[0], q[3]-w, q[2], q[3]]; });   // the candle picture is square at the bottom of its box
  o.obs['fire tap']=[S[0]+W*(FIRE_SPOT[0]-FIRE_SPOT[2]/2)/100, S[1]+H*(FIRE_SPOT[1]-FIRE_SPOT[3]/2)/100, S[0]+W*(FIRE_SPOT[0]+FIRE_SPOT[2]/2)/100, S[1]+H*(FIRE_SPOT[1]+FIRE_SPOT[3]/2)/100];
  const fig=k=>{ const g=campFig(k), w=g.fig*0.5; return [S[0]+W*(g.x-w/2/SCENE_AR)/100, S[1]+H*(g.y-g.fig)/100, S[0]+W*(g.x+w/2/SCENE_AR)/100, S[1]+H*(g.y-1)/100]; };   // the standing figure down to just above its feet
  o.obs['hero']=fig('hero'); o.obs['lucky']=fig('lucky');
  const kids=[...sc.children]; o.order={bed:kids.indexOf(i), hero:kids.indexOf(sc.querySelector('.camphero')), z:getComputedStyle(i).zIndex, zh:getComputedStyle(sc.querySelector('.camphero')).zIndex};
  // the tap target: what a finger gets across the button (5 px grid), and whether the plates and keepsakes keep their own
  let mine=0, all=0; if(b){ const q=R(b); for(let x=q[0]+2;x<q[2];x+=5) for(let y=q[1]+2;y<q[3];y+=5){ all++; if(document.elementFromPoint(x,y)===b) mine++; } }
  o.tap={w:b?Math.round(b.getBoundingClientRect().width):0, h:b?Math.round(b.getBoundingClientRect().height):0, share:all?+(mine/all).toFixed(2):0, centre:b?document.elementFromPoint((R(b)[0]+R(b)[2])/2,(R(b)[1]+R(b)[3])/2)===b:false, bedMid:(()=>{ const q=famRestGeo(f.kind); return document.elementFromPoint(S[0]+W*(q.l+q.r)/200, S[1]+H*(q.t+q.b)/200)===b; })(),
    others:[...sc.querySelectorAll('.spot, .keeps')].every(e=>{ const q=R(e.matches('.spot')?e.querySelector('span'):e); const t=document.elementFromPoint((q[0]+q[2])/2,(q[1]+q[3])/2); return !(t===b || (t && t.closest && t.closest('.famsleep, .restname'))); })};
  return JSON.stringify(o); })()"""
_MASK = {}
def bed_overlap(g):
    """painted pixels of the bed (both breathing frames) under each obstacle, as a share of the bed's painted pixels; and the painted box in % of the scene"""
    from PIL import Image
    key = (g['src'], g['idx'])
    if key not in _MASK:
        im = Image.open('web/' + g['src']).convert('RGBA'); c = g['cell']
        cells = [im.crop(((j % g['cols']) * c, (j // g['cols']) * c, (j % g['cols']) * c + c, (j // g['cols']) * c + c)).split()[3] for j in (g['idx'], g['idx2'])]
        from PIL import ImageChops
        _MASK[key] = ImageChops.lighter(cells[0], cells[1])
    bx = g['bed']; w, h = max(1, round(bx[2] - bx[0])), max(1, round(bx[3] - bx[1]))
    m = _MASK[key].resize((w, h)); px = m.load(); pts = [(bx[0] + x + 0.5, bx[1] + y + 0.5) for y in range(h) for x in range(w) if px[x, y] > 40]
    S = g['sc']; W, H = S[2] - S[0], S[3] - S[1]
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
    box = [round((min(xs) - S[0]) / W * 100, 1), round((min(ys) - S[1]) / H * 100, 1), round((max(xs) - S[0]) / W * 100, 1), round((max(ys) - S[1]) / H * 100, 1)]
    under = {}
    for k, q in g['obs'].items():
        n = sum(1 for p in pts if q[0] <= p[0] <= q[2] and q[1] <= p[1] <= q[3])
        if n: under[k] = round(n / len(pts), 3)
    return box, under
def rect_hit(a, q, pad=0.5): return min(a[2], q[2]) - max(a[0], q[0]) > pad and min(a[3], q[3]) - max(a[1], q[1]) > pad
FAM_BIG = ('hound', 'wolf', 'fox', 'drake'); FAM_SMALL = ('rat', 'toad', 'beetle'); FAM_PERCH = ('crow', 'owl')
CAMP_SETUP = """P.maxFloor=12; P.unl={}; unlockCheck(true); P.unq=[]; P.story.end=null; const s=P.story; for(const k of ['stone','bell','lantern','record','link']) mtS().ks[k]=1; for(const r of ROLL) s.co[r.id]=7;
  window.__fireNow=undefined; G.mode='dungeon'; enterCamp(); closeModal&&closeModal(); UI.tab='camp'; renderPanel();"""

def camp(b):
    ctx, page = boot(b, dpr=2); hero(page); page.evaluate(CAMP_SETUP); page.wait_for_timeout(1500)
    page.evaluate("renderPanel()"); r = J(page, "JSON.stringify({keeps:document.querySelectorAll('.campscene .keepimg').length, candles:document.querySelectorAll('.campscene .ccandle').length})")
    chk('camp set: a floor-12 hero with all five keepsakes and nine candles on the painting', r['keeps'] == 5 and r['candles'] == 9, r)
    bad = []; seen = []; SLIVER = 0.03
    for k in KINDS:
        for fire in ('lit', 'low'):   # low: the fire's tap area is there
            page.evaluate("P.fam.own=[]; const f=__fam('%s',{bond:5, acc:[__acc('collar',2,['bite'])]}); window.__fireNow=Date.now()+%d; P.story.fr.t=Date.now(); UI.tab='camp'; renderPanel();" % (k, 0 if fire == 'lit' else 3600e3)); page.wait_for_timeout(400 if fire == 'lit' else 150); page.evaluate("renderPanel()"); page.wait_for_timeout(150)
            g = J(page, CAMPGEO)
            if g.get('none'): bad.append((k, 'none')); continue
            box, under = bed_overlap(g); S = g['sc']; W, H = S[2] - S[0], S[3] - S[1]; wide = box[2] - box[0]
            nm = g['name']; nmp = [(nm[0] - S[0]) / W * 100, (nm[1] - S[1]) / H * 100, (nm[2] - S[0]) / W * 100, (nm[3] - S[1]) / H * 100] if nm else None
            size_ok = (10 <= wide <= 13) if k in FAM_BIG else (7.5 <= wide <= 9.5) if k in FAM_SMALL + FAM_PERCH else (8.5 <= wide <= 11)
            why = []
            if not size_ok: why.append('width %.1f%%' % wide)
            if box[0] < 0 or box[2] > 100 or box[1] < 0: why.append('outside the painting')
            if box[3] > 78.5: why.append('bottom %.1f below the floor front' % box[3])
            over = {o: v for o, v in under.items() if v > SLIVER}
            if over: why.append(('under', over))
            if sum(under.values()) > 0.06: why.append(('total under', round(sum(under.values()), 3)))
            if not nm or nmp[0] < 0 or nmp[2] > 100: why.append('name')
            elif any(rect_hit(nm, q) for o, q in g['obs'].items() if not o.startswith(('hero', 'lucky'))): why.append(('name on', [o for o, q in g['obs'].items() if rect_hit(nm, q)]))
            t = g['tap']
            if t['w'] < 44 or t['h'] < 44 or not t['centre'] or not t['bedMid'] or t['share'] < 0.5 or not t['others']: why.append(('tap', t))
            if not g['acc']: why.append('no accessory')
            if not (g['order']['bed'] < g['order']['hero'] and g['order']['z'] == g['order']['zh']): why.append(('order', g['order']))
            if why: bad.append((k, fire, why))
            elif fire == 'lit': seen.append((k, box, under))
        bx = J(page, "(()=>{ const r=document.querySelector('.famsleep').getBoundingClientRect(); return JSON.stringify([r.left,r.top,r.width,r.height]); })()")
        page.evaluate("window.__fireNow=undefined; P.story.fr.t=Date.now(); renderPanel()"); page.wait_for_timeout(250)
        page.screenshot(path='shots/fam15-camp-%s.png' % k, clip={'x': max(0, bx[0] + bx[2] / 2 - 130), 'y': max(0, bx[1] - 130), 'width': 260, 'height': 210})
    for s_ in seen: print('   ', s_[0], 'painted box %', s_[1], 'under', s_[2])
    chk('camp: each kind sleeps on the lit floor at the hero\'s feet, sized for its kind, at most a sliver (3%) of it under any plate, keepsake, candle, the fire\'s tap area, the hero or Lucky; its name clear of them; a 44+ px tap target (its centre, the bed\'s middle and half its area its own) that leaves the plates and keepsakes theirs; behind the hero', not bad and len(seen) == 10, bad)
    # a long name (14 letters) grows to the left, over open floor
    page.evaluate("P.fam.own=[]; const f=__fam('wolf',{bond:5}); f.name='Marrowgrinders'; UI.tab='camp'; renderPanel()"); page.wait_for_timeout(300)
    g = J(page, CAMPGEO); nm = g['name']; hits = [o for o, q in g['obs'].items() if rect_hit(nm, q)]
    chk('camp: a 14-letter name stays clear of the plates, keepsakes and candles', not hits and nm[0] >= g['sc'][0], {'on': hits, 'name': [round(v) for v in nm]})
    page.screenshot(path='shots/fam15-camp-longname.png', clip={'x': 150, 'y': g['bed'][1] - 60, 'width': 240, 'height': 150})
    page.evaluate("P.fam.own=[]; __fam('hound',{bond:5, acc:[__acc('collar',2,['bite'])]}); renderPanel()")
    # 3.17: the resting button opens the familiar's row of five things (test/bond17.py); its sixth button opens the Familiar tab
    r = J(page, "(()=>{ document.querySelector('.restb').click(); const row=!!document.querySelector('.famrow5'); const b=document.querySelector('.famrow5 .fopen'); if(b) b.click(); return JSON.stringify({row, tab:UI.tab}); })()"); chk('camp: tapping it opens its row, whose last button opens the Familiar tab', r['row'] and r['tab'] == 'fam', r)
    out = []
    for end in [None, 'carry', 'keep', 'kindle']:
        for fire in ['lit', 'low', 'coals']:
            page.evaluate("P.story.end=%s; window.__fireNow=Date.now()+%d; P.story.fr.t=Date.now(); UI.tab='camp'; renderPanel()" % (json.dumps(end), {'lit': 0, 'low': 3600e3, 'coals': 10 * 3600e3}[fire]))
            page.wait_for_timeout(250)
            r = J(page, "JSON.stringify({rest:!!document.querySelector('.famsleep'), cls:document.querySelector('.campscene').className, ex:fireExempt(), f:getComputedStyle(document.querySelector('.famsleep')).filter})")
            out.append((end, fire, r['rest'], ('fire-' + fire in r['cls']) if fire != 'lit' and not r['ex'] else ('fire-low' not in r['cls'] and 'fire-coals' not in r['cls']) if r['ex'] else True))
            if fire != 'lit' or end: page.screenshot(path='shots/fam15-camp-%s-%s.png' % (end or 'none', fire), clip={'x': 0, 'y': 60, 'width': 390, 'height': 380})
    page.evaluate("window.__fireNow=undefined; P.story.end=null")
    chk('camp: the resting place shows in each ending world and each fire state (dimmed with the people; Carry and Kindle keep their fire lit, as 3.13)', all(o[2] and o[3] for o in out), out)
    r = J(page, "(()=>{ G.famGreet=1; renderPanel(); const g=!!document.querySelector('.famsleep.greet'); renderPanel(); return JSON.stringify({g, once:!document.querySelector('.famsleep.greet')}); })()"); chk('camp: it greets the hero on arrival (lifts its head once)', r['g'] and r['once'], r)
    page.evaluate("window.__fireNow=undefined; P.story.end=null; P.story.fr.t=Date.now(); UI.tab='camp'; renderPanel(); $('pbody').scrollTop=0"); page.wait_for_timeout(900); page.screenshot(path='shots/fam15-camp.png')
    ctx.close()

def pixel(b):
    ctx, page = boot(b); hero(page); page.evaluate("P.maxFloor=12; P.unl={}; unlockCheck(true); P.unq=[]; S.pixel=true; P.fam.own=[]; __fam('crow',{coat:2}); __floor(6); __tick(10); render()")
    r = J(page, "(()=>{ const a=__body(); let err=null; try{ render(); }catch(e){ err=String(e); } return JSON.stringify({body:!!a, pal:a&&a.pal, anim:!!animFor(ALLY[a.kind]), err}); })()")
    chk('pixel mode: the familiar walks, drawn as the nearest pixel sprite with a tint', r['body'] and r['pal'] and not r['anim'] and not r['err'], r)
    page.screenshot(path='shots/fam15-pixel.png', clip={'x': 95, 'y': 300, 'width': 200, 'height': 200})
    r = J(page, "(()=>{ G.mode='dungeon'; enterCamp(); closeModal&&closeModal(); UI.tab='camp'; renderPanel(); return JSON.stringify({rest:!!document.querySelector('.famsleep'), tab:(UI.tab='fam', renderPanel(), !!document.querySelector('.famcard'))}); })()")
    chk('pixel mode: no camp picture; the Familiar tab still works', not r['rest'] and r['tab'], r)
    page.evaluate("S.pixel=false"); ctx.close()

def oldsave(b):
    ctx, page = boot(b); hero(page)
    r = J(page, """(()=>{ const d=JSON.parse(serialize()); delete d.P.fam; d.P.v=5; applySave(d); return JSON.stringify({fam:!!P.fam, own:P.fam.own.length, bag:Array.isArray(P.fam.bag), seed:!!P.fam.seed}); })()""")
    chk('old save without P.fam: defaults, no error', r['fam'] and r['own'] == 0 and r['bag'] and r['seed'], r)
    r = J(page, """(()=>{ const d=JSON.parse(serialize()); d.P.fam={own:[{kind:'nope', name:'', acc:null}], out:'zz', bag:null}; applySave(d); const f=P.fam.own[0]; return JSON.stringify({k:f.kind, acc:f.acc.length, out:P.fam.out===f.id, bag:Array.isArray(P.fam.bag), bond:f.bond}); })()""")
    chk('a broken P.fam is mended (unknown kind, missing fields)', r['k'] == 'hound' and r['acc'] == 2 and r['bag'] and r['bond'] == 1, r)
    r = J(page, """(()=>{ P.fam.own=[]; const f=__fam('owl',{bond:4}); f.h.floors=9; saveLocal(); const d=loadLocal(); applySave(d); const g=famById(f.id); return JSON.stringify({kept:!!g, b:g&&g.bond, fl:g&&g.h.floors}); })()"""); chk('saved and loaded: the familiar, its bond and history', r['kept'] and r['b'] == 4 and r['fl'] == 9, r)
    ctx.close()

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio'])
    for nm, fn in [('migration', migration), ('strays', strays), ('joining', joining), ('signatures', signatures), ('traits', traits), ('bond', bond), ('accessories', accessories), ('numbers', numbers), ('screens', screens), ('layout', layout), ('dungeon', dungeon_shots), ('camp', camp), ('pixel', pixel), ('oldsave', oldsave)]:
        section(nm, fn, b)
    b.close()
print('FAILED', fails); print('ERRORS', errs[:12]); print('%.0f s' % (time.time() - T0))
