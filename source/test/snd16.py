# 3.16.1 1C "sounds for everything": the synth layer (src/02c-sound.js), headless only. Nothing here plays through a speaker: rows are rendered in an
# OfflineAudioContext, and the live checks run in headless Chromium (no audio device).
# usage: python3 test/snd16.py         -> checks; one line per check ending True/False, then FAILED [...] and ERRORS [...]; writes shots/snd16/*.wav
#        python3 test/snd16.py doc     -> (re)writes SOUNDS.md from the table in the code
import json, os, sys, time, base64, struct, wave
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
URL = 'file:///home/claude/game/web/index.html'; errs = []; fails = []; T0 = time.time()
def chk(name, ok, extra=''):
    print(name, str(extra).replace('False', 'no').replace('True', 'yes')[:700], bool(ok))
    if not ok: fails.append(name)
W = r'''
window.__flat = function(){
  const m=G.map; for(let y=1;y<m.h-1;y++) for(let x=1;x<m.w-1;x++){ const i=y*m.w+x; if(!m.t[i]){ m.t[i]=1; m.vr[i]=0; } m.seen[i]=1; }
  G.ens=[]; G.props=[]; G.haz=[]; G.lurk=[]; G.items=[]; G.zones=[]; G.projs=[]; G.allies=[]; G.fx=[]; G.shake=0; G.stair=null; G.stop=0;
  const pl=G.pl; pl.x=Math.floor(m.w/2)+0.5; pl.y=Math.floor(m.h/2)+0.5; pl.inv=0; pl.flash=0; pl.swing=null; pl.roll=null; pl.whirl=0; pl.leap=null; updateVis(true);
};
// sixty monsters of every kind in a ring round the hero, awake
window.__brawl = function(n){ __flat(); const pl=G.pl, ks=Object.keys(MON); for(let i=0;i<n;i++){ const a=i/n*6.283, r=1.6+(i%4)*0.9, e=spawnEnemy(ks[i%ks.length], pl.x+Math.cos(a)*r, pl.y+Math.sin(a)*r, 8, 0); e.aggro=true; e.hp=e.maxHp=1e9; } input.attack=true; };
window.__keep = function(){ const pl=G.pl; pl.hp=G.st.maxHp*0.9; pl.dead=false; };
window.__ids = function(){
  const ids=new Set(); const add=(id,p)=>ids.add(JSON.stringify([id,p||1]));
  for(const k in MON){ const M=SND_MON[k]; if(!M){ ids.add(JSON.stringify(['MISSING mon '+k,1])); continue; } for(const ev of ['wake','hurt','die']) add('m.'+M[0]+'.'+ev, M[1]); add(M[2], M[1]); }
  for(const b of BOSSES.concat([FINAL_BOSS])){ const B=SND_BOSS[b.spr]; if(!B){ ids.add(JSON.stringify(['MISSING boss '+b.spr,1])); continue; } add('b.enter',B[1]*1.4); add('b.die',B[1]*1.4); add('b.fanfare'); add('b.phase', Math.max(0.8,B[1]*1.5)); for(const mv of (b.moves||[])) add('b.'+mv, Math.max(0.8,B[1]*1.5)); for(const ev of ['wake','hurt','die']) add('m.'+B[0]+'.'+ev, B[1]); }
  for(const k in FAM_KINDS){ add('f.'+k); add('f.bite', SND_FAMP[k]); }
  for(const mv of ['slash','chop','thrust','backhand','flourish','sweep','smash']) add('s.'+mv);
  for(const wb of ['dagger','sword','axe','mace','spear','staff']) add('w.'+wb);
  for(const k in SKILLS) if(SKILLS[k].active){ if(!SNDC['k.'+k]) ids.add(JSON.stringify(['MISSING skill '+k,1])); else add('k.'+k); }
  for(const id of ['h.smash','land.fire','land.cold','land.light','land.pois','crit','block','h.roll','h.dodge','hurt','h.heart','drink','die','h.step','h.rubble','k.leap.land','k.trap.snap',
    'f.spit','f.join','f.bond','w.barrel','w.fuse','boom','w.wood','w.stone','w.pottery','w.bone','w.ice','w.metal','w.crystal','w.chest','w.shrine','w.spike','w.stairs','bell','spark','rumble','lore',
    'level','p.gold','p.scrap','gem','p.item0','p.item1','rare','legend','p.acc','p.key','u.unlock','u.betwon','u.betlost','u.temper','coin','u.tap','u.banner','u.death','growl','pick','ember','kill','cast','zap','ice','dash','cry','swing','hit','crack']) add(id);
  for(const id in SNDC) add(id);
  return [...ids].map(s=>JSON.parse(s));
};
0;
'''
WAVS = [('w.sword', 'sword-lands'), ('s.flourish', 'flourish-double-swish'), ('m.bone.wake', 'skeleton-wakes'), ('ma.arrow', 'bone-archer-shoots'), ('m.heavy.wake', 'ogre-growls'),
        ('b.enter', 'boss-appears'), ('f.hound', 'hound-barks'), ('f.owl', 'owl-hoots'), ('boom', 'barrel-explodes'), ('level', 'level-up')]

def boot(b, w=390, h=844, gesture=True):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, has_touch=True, is_mobile=True); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
    page.add_init_script("window.__noBreak=true; try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1');localStorage.setItem('emberdeep.read1','1')}catch(e){}")
    page.goto(URL); page.wait_for_timeout(900); page.evaluate(BOT); page.evaluate(H)
    return ctx, page

def enter(page, gesture=True):
    if gesture: page.tap('[data-k="warrior"]')
    else: page.evaluate("newCharacter('warrior')")
    page.wait_for_timeout(300)
    page.evaluate("(()=>{ const mr=Math.random; Math.random=mulberry32(4242); try { __hero(8,'warrior'); __enter(8); } finally { Math.random=mr; } zoneHide(); hideLore&&hideLore(true); tutHide&&tutHide(); })()")
    page.wait_for_timeout(400); page.evaluate(W)

def write_wav(path, b64, sr):
    raw = base64.b64decode(b64); w = wave.open(path, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(raw); w.close()

def offline(b):
    ctx, page = boot(b); ev = page.evaluate; page.evaluate(W)
    ids = ev("__ids()")
    miss = [i for i in ids if i[0].startswith('MISSING')]
    chk('every monster kind, boss, familiar kind and active skill maps to a row', not miss, miss)
    res = ev("""(async (ids)=>{ const out=[]; for(const [id,p] of ids){ if(!SNDC[id]) { out.push({id, none:1}); continue; } const a=await sndRender(id,{p}); const c=await sndRender(id,{p, bus:1}); out.push({id, p, raw:a.peak, peak:c.peak, rms:c.rms, len:c.len, cap:c.cap, fin:a.finite&&c.finite}); } return out; })""", [i for i in ids if not i[0].startswith('MISSING')])
    none = [r['id'] for r in res if r.get('none')]
    chk('every id the game plays has a row in SND', not none, none)
    res = [r for r in res if not r.get('none')]
    silent = [(r['id'], r['p'], round(r['peak'], 5)) for r in res if r['peak'] < 0.002]
    chk('%d renders (rows at each pitch they are used at): every one non-silent (peak over 0.002 through the bus)' % len(res), not silent, silent)
    chk('every render is finite', all(r['fin'] for r in res), [r['id'] for r in res if not r['fin']])
    over = [(r['id'], round(r['peak'], 3)) for r in res if r['peak'] > 0.7]
    chk('every render through the bus stays under the peak limit (0.7 of full scale)', not over, over)
    long = [(r['id'], r['p'], round(r['len'], 3), round(r['cap'], 3)) for r in res if r['len'] > r['cap']]
    chk('every render is shorter than its cap (its layers\' longest end + 50 ms)', not long, long)
    longest = max(res, key=lambda r: r['len']); chk('nothing rings longer than 2.5 s (the longest: %s)' % longest['id'], longest['len'] <= 2.5, round(longest['len'], 2))
    strike = max(r['raw'] for r in res if r['id'].startswith('w.') and r['id'][2:] in ('dagger', 'sword', 'axe', 'mace', 'spear', 'staff'))
    loud = ev("SND_LOUD")
    hot = [(r['id'], round(r['raw'], 3)) for r in res if r['raw'] > strike * 1.02 and r['id'] not in loud and not (r['id'].startswith('m.') and 'boss' in r['id'])]
    chk('nothing is louder than a strike landing (%.3f) except boss events, explosions and the ground hits' % strike, not hot, hot)
    quiet = {r['id']: round(r['raw'], 4) for r in res if r['id'] in ('h.step', 'h.rubble', 'u.tap')}
    chk('footsteps and UI taps barely there (under a fifth of a strike landing)', all(v < strike * 0.2 for v in quiet.values()), quiet)
    tbl = ev("Object.keys(SND).length")
    chk('one table: every row has a level, gap, priority, copies, a description and 1-3 layers', ev("Object.values(SND).every(r=>typeof r[0]==='number' && r[0]>0 && r[0]<=0.4 && typeof r[4]==='string' && r.length>=6 && r.length<=8)"), tbl)
    chk('node count per sound is small (at most 3 layers: 11 nodes with the voice gain and pan)', ev("Object.values(SNDC).every(c=>c.L.length<=3)"))
    # ten WAVs for the lead to send
    os.makedirs('shots/snd16', exist_ok=True); n = 0
    for id_, name in WAVS:
        r = ev("(async (id)=>{ const r=await sndRender(id,{bus:1, wav:1, sr:44100}); return {wav:r.wav, sr:r.sr, peak:r.peak}; })", id_)
        write_wav('shots/snd16/%02d-%s.wav' % (n + 1, name), r['wav'], r['sr']); n += 1
    chk('ten representative sounds rendered to shots/snd16/*.wav', n == 10 and len([f for f in os.listdir('shots/snd16') if f.endswith('.wav')]) >= 10, sorted(os.listdir('shots/snd16')))
    # the bus: quiet sounds pass at about unity, loud ones are held under the limit
    r = ev("(async ()=>{ const a=await sndRender('w.sword',{}), b=await sndRender('w.sword',{bus:1}), c=await sndRender('boom',{bus:1, v:6}); return [a.peak, b.peak, c.peak]; })()")
    chk('the bus: a strike passes at about unity (0.8-1.3x); six times an explosion is held under 0.7', 0.8 <= r[1] / r[0] <= 1.3 and r[2] < 0.7, [round(x, 3) for x in r])
    ctx.close()

def live(b):
    # before any gesture: no audio context, nothing made, though the game runs and the hero fights
    ctx, page = boot(b); ev = page.evaluate; enter(page, gesture=False)
    ev("__brawl(20); for(let i=0;i<240;i++){ __keep(); update(1/60); render(); } input.attack=false;")
    r = ev("({ctx: actx ? actx.state : null, made: __snd.made})")
    chk('before the first gesture: no audio context and no sound made, through 4 s of fighting', r['ctx'] is None and r['made'] == 0, r)
    ctx.close()
    ctx, page = boot(b); ev = page.evaluate; enter(page)
    page.tap('#bAtk') if page.locator('#bAtk').count() else page.mouse.click(200, 400)
    page.wait_for_timeout(300)
    st = ev("actx && actx.state")
    if st != 'running':
        chk('audio context running in the headless browser after a tap (needed for the live checks)', False, st); ctx.close(); return
    # the switch off: nothing made
    ev("S.sfx=false; __snd.made=0; __brawl(20); for(let i=0;i<240;i++){ __keep(); update(1/60); render(); } input.attack=false;")
    chk('with the sound switch off: nothing made through 4 s of fighting', ev("__snd.made") == 0, ev("__snd.made"))
    ev("S.sfx=true")
    # the game's own loop, in real time, a 60-monster brawl for 8 s: the voice cap and the per-sound limits
    ev("""__snd.made=0; __snd.maxV=0; window.__log=[]; __snd.onplay=(id,key,t,n)=>__log.push([id,key,t,n]); __brawl(60); window.__kp=setInterval(__keep, 50);""")
    page.wait_for_timeout(8000)
    r = ev("""(()=>{ clearInterval(__kp); input.attack=false; __snd.onplay=null; const L=__log, gaps={}, bad=[], per={}; let maxN=0; const last={};
      for(const [id,key,t,n] of L){ maxN=Math.max(maxN,n); if(last[key]!==undefined && t-last[key] < SNDC[id].g-0.0015) bad.push([key, +(t-last[key]).toFixed(3)]); last[key]=t; const s=Math.floor(t); per[s]=(per[s]||0)+1; }
      const ids={}; for(const [id] of L) ids[id]=(ids[id]||0)+1;
      return {n:L.length, maxN, maxV:__snd.maxV, bad:bad.slice(0,8), perSec:Math.max(0,...Object.values(per)), dropped:__snd.dropped, stolen:__snd.stolen, limited:__snd.limited, ids, fps:FL.fps}; })()""")
    chk('60-monster brawl, 8 s in real time: sounds were made (%d)' % r['n'], r['n'] > 20, {k: v for k, v in list(r['ids'].items())[:12]})
    chk('the voice cap holds: never more than 12 at once', r['maxV'] <= 12 and r['maxN'] <= 12, {'maxV': r['maxV'], 'dropped': r['dropped'], 'stolen': r['stolen']})
    chk('every sound kept its minimum gap (per sound, per monster kind)', not r['bad'], r['bad'])
    chk('no machine-gun: at most 36 sounds started in any second (busiest %d), %d held back by the limits' % (r['perSec'], r['limited']), r['perSec'] <= 36, r['perSec'])
    chk('the brawl used monster wakes, attacks, hurts and the hero\'s swings and blows', any(k.startswith('m.') and k.endswith('.hurt') for k in r['ids']) and any(k.startswith('ma.') for k in r['ids']) and any(k.startswith('s.') for k in r['ids']) and any(k.startswith('w.') for k in r['ids']), sorted(r['ids'])[:30])
    # music ducks under an explosion
    r = ev("(()=>{ __snd.last={}; snd('boom'); return sndDuck(); })()")
    chk('music ducks a little under an explosion', abs(r - 0.72) < 1e-6, r)
    ctx.close()

def hooks(b):
    """the game's events reach the table (a spy on snd; the context need not run)"""
    ctx, page = boot(b); ev = page.evaluate; enter(page, gesture=False)
    ev("window.__seen=[]; __snd.spy=(id,x,y,o)=>__seen.push(id);")
    def saw(js):
        ev("__seen.length=0; " + js + "; 0"); return ev("__seen.slice()")
    s = saw("__flat(); const e=spawnEnemy('skel', G.pl.x+3, G.pl.y, 8, 0); for(let i=0;i<10;i++) update(1/60); window.__e=e;")
    chk('a skeleton that sees the hero wakes with its bone rattle', 'm.bone.wake' in s, s)
    s = saw("const e=__e; e.mcd=0; e.x=G.pl.x+0.7; for(let i=0;i<5;i++) update(1/60);")
    chk('it swings (its attack row)', 'ma.swing' in s, s)
    s = saw("damageEnemy(__e, {fire: 5}, {crit: 1});")
    chk('struck with fire, critically: its hurt voice, the fire landing, the critical', 'm.bone.hurt' in s and 'land.fire' in s and 'crit' in s, s)
    s = saw("killEnemy(__e, {});")
    chk('it dies with its own death', 'm.bone.die' in s, s)
    s = saw("__flat(); const e=spawnEnemy('archer', G.pl.x+4, G.pl.y, 8, 0); e.aggro=true; e.cd=0; for(let i=0;i<60;i++){ __keep(); update(1/60); }")
    chk('a bone archer shoots (twang)', 'ma.arrow' in s, s)
    s = saw("__flat(); input.attack=false; const e=spawnEnemy('bloat', G.pl.x+1, G.pl.y, 8, 0); e.aggro=true; e.hp=e.maxHp=1e9; for(let i=0;i<60;i++){ __keep(); update(1/60); }")
    chk('a bloat hisses before it bursts, then the explosion', 'ma.fuse' in s and 'boom' in s, s)
    # the named boss's opening lines hold the fight (3.11); the harness lets the fight run so the moves and the rage are reached as in play
    s = saw("__flat(); window.__bnt=bossNamedTick; bossNamedTick=()=>false; spawnBoss(5, G.pl.x+4, G.pl.y); for(let i=0;i<10;i++){ __keep(); update(1/60); } G.boss.cd=0; bossAI(G.boss, 1/60, 4, G.boss.spd, true);")
    chk('a boss enters (roar) and uses a move', 'b.enter' in s and any(x in s for x in ('b.summon', 'b.volley')), s)
    s = saw("G.boss.hp=G.boss.maxHp*0.2; G.boss.noRage=false; G.boss.cd=9; bossAI(G.boss, 1/60, 4, G.boss.spd, true); killEnemy(G.boss, {}); bossNamedTick=__bnt;")
    chk('the boss enrages (phase change), dies, and the fanfare plays', 'b.phase' in s and 'b.die' in s and 'b.fanfare' in s, s)
    s = saw("__flat(); P.equip.weapon=makeItem(10,{base:'axe',rar:1}); recalc(); const e=spawnEnemy('zombie', G.pl.x+0.9, G.pl.y, 8, 0); e.hp=e.maxHp=1e9; input.attack=true; for(let i=0;i<90;i++){ __keep(); update(1/60); render(); } input.attack=false;")
    chk('the hero swings (the move\'s whoosh) and the axe lands (its thud)', any(x.startswith('s.') for x in s) and 'w.axe' in s, sorted(set(s)))
    for sk in ('cleave', 'fireball', 'raise', 'dash'):
        s = saw("__flat(); P.skills['%s']=3; G.pl.cds={}; G.pl.mp=999; const e=spawnEnemy('rat', G.pl.x+2, G.pl.y, 8, 0); castSkill('%s');" % (sk, sk))
        chk('casting %s plays its own row (k.%s), not the older shared call' % (sk, sk), 'k.' + sk in s and not any(x in ('cast', 'swing', 'dash', 'cry') for x in s), s)
    s = saw("__flat(); G.pl.rollCd=0; evade();")
    chk('a roll', 'h.roll' in s, s)
    s = saw("__flat(); G.pl.hp=1; G.pl.flask=3; G.pl.flaskCd=0; useFlask();")
    chk('the flask', 'drink' in s, s)
    s = saw("__flat(); G.props.push({k:'barrel', x:G.pl.x+1, y:G.pl.y}); breakProps(G.pl.x+1, G.pl.y, 0.5, true);")
    chk('a barrel breaks (wood)', 'w.barrel' in s, s)
    s = saw("__flat(); G.props.push({k:'tnt', x:G.pl.x+3, y:G.pl.y}); breakProps(G.pl.x+3, G.pl.y, 0.5, true); for(let i=0;i<70;i++){ __keep(); update(1/60); }")
    chk('an exploding barrel: the fuse hiss, then the boom', 'w.fuse' in s and 'boom' in s, s)
    s = saw("__flat(); G.items.push({k:'gold', x:G.pl.x, y:G.pl.y, amt:5, t:1}); for(let i=0;i<10;i++){ __keep(); update(1/60); }")
    chk('gold picked up', 'p.gold' in s, s)
    s = saw("__flat(); G.props.push({k:'chest', x:G.pl.x+0.3, y:G.pl.y}); for(let i=0;i<10;i++){ __keep(); update(1/60); }")
    chk('a chest opens', 'w.chest' in s, s)
    s = saw("gainXp(1e7);")
    chk('level up', 'level' in s, s)
    s = saw("banner('A test', 'strip');")
    chk('the banner strip', 'u.banner' in s, s)
    s = saw("const d=sndMat; window.__m=['d_crate','d_urn','d_bones','d_ice','d_anvil','d_crystal','d_pillar'].map(k=>d(k));")
    chk('decorations by material: wood, pottery, bone, ice, metal, crystal, stone', ev("__m") == ['w.wood', 'w.pottery', 'w.bone', 'w.ice', 'w.metal', 'w.crystal', 'w.stone'], ev("__m"))
    # familiars
    s = saw("""__flat(); P.fam=P.fam||{}; const kinds=Object.keys(FAM_KINDS); window.__fk={}; for(const k of kinds){ const f=famMake(k, mulberry32(3)); __seen.length=0; const a=famSpawn(f); window.__fk[k]=__seen.slice(); a.dead=true; }""")
    fk = ev("__fk")
    chk('every familiar kind arrives with its own call (f.<kind>)', all(('f.' + k) in v for k, v in fk.items()), fk)
    s = saw("__flat(); const f=famMake('toad', mulberry32(3)); const a=famSpawn(f); const e=spawnEnemy('rat', a.x+1, a.y, 8, 0); famSpit(a, e, 1); __seen.push('|'); famAllyDown(a);")
    chk('the toad spits; a familiar falls (its call, low and slow)', 'f.spit' in s and s.count('f.toad') >= 2, s)
    # random streams: the same seeded fight with the sound running and with it off
    ctx.close()

def streams(b):
    # one page, the game's loop stopped; the same seeded 40-monster fight from the same saved hero (update every frame: render's draws follow the camera, which eases
    # in real time, so they are not repeatable here; render draws no sound; the frame-rate watch, the
    # particle pool and pending callbacks reset as in test/strike15.py): sound off, on (the audio context running), off again
    ctx, page = boot(b); ev = page.evaluate; enter(page); page.mouse.click(200, 400); page.wait_for_timeout(300)
    ev("window.frame=function(){}; G.pl.aimPiece=null; window.__pl0=JSON.stringify(G.pl);")
    run = """((on)=>{ S.sfx=on; const m0=__snd.made; for(const k in G.pl) delete G.pl[k]; Object.assign(G.pl, JSON.parse(__pl0)); G.later.length=0; G.shake=0; G.stop=0; G.boss=null; G.mini=null; recalc();
      const mr=Math.random; let n=0; const R=mulberry32(99); Math.random=()=>{ n++; return R(); };
      try { FL.p.length=0; FL.dec.length=0; FL.lights.length=0; FL.fps=60; FL.q=1; FL.kx=FL.ky=0; FL.flash=0; FL.amb=0; FL.slowT=0; FL.slowAcc=0; G.time=100; __brawl(40);
        for(let i=0;i<300;i++){ __keep(); update(1/60); } } finally { Math.random=mr; input.attack=false; }
      return {n, hp:G.ens.reduce((a,e)=>a+(e.dead?0:e.hp),0), made:__snd.made-m0, ctx:actx&&actx.state}; })"""
    ev(run + "(false)")   # a first run once: it leaves state behind (not sound) that the next runs then share
    a = ev(run + "(false)"); b2 = ev(run + "(true)"); c = ev(run + "(false)")
    chk('no new calls on the world\'s random streams: a seeded 40-monster fight draws the same number (%d) with the sound off, on and off again, same outcome' % a['n'], a['n'] == b2['n'] == c['n'] and abs(a['hp'] - b2['hp']) < 1e-6 and b2['made'] > 0 and b2['ctx'] == 'running', {'off': a, 'on': b2, 'off2': c})
    ctx.close()

def perf(b):
    # two measures in a 60-monster fight in real time: (1) the time spent inside the sound code itself per frame (snd, sndTick: what sound adds to a frame,
    # steady under load), the check; (2) update+render per frame with the sound on and off, alternating blocks (noisy when other tests run beside it: reported)
    ctx, page = boot(b); ev = page.evaluate; enter(page)
    page.mouse.click(200, 400); page.wait_for_timeout(300)
    ev("""window.__ft=[]; window.__sc=0; const u=update, r=render, s0=snd, t0=sndTick; update=function(dt){ const t=performance.now(); u(dt); window.__ut=performance.now()-t; }; render=function(){ const t=performance.now(); r(); __ft.push([(window.__ut||0)+performance.now()-t, __sc]); __sc=0; };
      snd=function(a,b,c,d){ const t=performance.now(); try { return s0(a,b,c,d); } finally { __sc+=performance.now()-t; } }; sndTick=function(){ const t=performance.now(); try { return t0(); } finally { __sc+=performance.now()-t; } };""")
    res = {True: [], False: []}; cost = []
    for k in range(6):
        on = k % 2 == 1
        ev("S.sfx=%s; __brawl(60); window.__kp=setInterval(__keep, 50); __ft.length=0;" % ('true' if on else 'false'))
        page.wait_for_timeout(2500)
        v = ev("(()=>{ clearInterval(__kp); input.attack=false; const a=__ft.slice(20); return [a.reduce((x,y)=>x+y[0],0)/Math.max(1,a.length), a.reduce((x,y)=>x+y[1],0)/Math.max(1,a.length), Math.max(0,...a.map(y=>y[1])), a.length]; })()")
        res[on].append(round(v[0], 2))
        if on: cost.append(v)
    c = sum(x[1] for x in cost) / len(cost); mx = max(x[2] for x in cost); off = sum(res[False]) / 3; on = sum(res[True]) / 3
    chk('the sound code costs %.3f ms a frame on average in a 60-monster fight (worst frame %.2f ms): under 1 ms' % (c, mx), c <= 1.0, {'frames': [x[3] for x in cost]})
    print('frame time, update+render, average of three 2.5 s blocks each: sound on %.2f ms, off %.2f ms' % (on, off), res)
    ctx.close()

def doc(b):
    ctx, page = boot(b); ev = page.evaluate
    rows = ev("Object.keys(SND).map(id=>{ const r=SND[id]; return [id, r[0], r[1], r[2], r[3], r[4], r.slice(5).map(l=>l[0]==='o' ? l[1]+' '+l[2]+(l[3]!==l[2]?'→'+l[3]:'')+' Hz '+Math.round(l[4]*1000)+' ms' : 'noise '+l[1]+' '+l[2]+(l[3]!==l[2]?'→'+l[3]:'')+' Hz '+Math.round(l[4]*1000)+' ms').join(' + ')]; })")
    mon = ev("SND_MON"); boss = ev("SND_BOSS"); famp = ev("SND_FAMP"); famev = ev("SND_FAMEV"); consts = ev("({cap:SND_CAP, far:SND_FAR, ref:SND_REF, duck:SND_DUCK, trim:SND_TRIM, sec:SND_SEC})")
    ctx.close()
    L = ['# SOUNDS: every sound in Emberdeep (3.16.1)', '',
         'Written from the table `SND` in `src/02c-sound.js` by `python3 test/snd16.py doc`. Every sound is made in code (no sound files). **Nobody has heard these on a phone yet.**', '',
         'To change how loud a sound is, change the first number of its row in `SND` (the **level** column here: a linear gain; 0.24 is a sword blow landing, the yardstick; halving it is about 6 dB quieter). '
         'The other numbers: **gap** is the shortest time in seconds between two plays of that row (for a monster\'s wake and death, per kind); **pri** decides which sound is cut when %d are already sounding (5 = boss, 0 = footsteps and taps); **copies** is how many of that row may sound at once.' % consts['cap'], '',
         'Global numbers (top of `src/02c-sound.js`): at most %d voices at once; world sounds fall to half level at %d tiles and are not played past %d; the music drops to %d%% under boss entrances, boss rage, boss deaths and explosions; past %d starts in one second only priority 2 and up still start (the hero, attacks, deaths, bosses); the bus output trim is %s. Pitch varies by up to 4.5%% per play.' % (consts['cap'], consts['ref'], consts['far'], round(consts['duck'] * 100), consts['sec'], consts['trim']), '',
         'Point at a row by its **id** to have it changed.', '',
         '| id | what it is | level | gap s | pri | copies | recipe |', '|---|---|---|---|---|---|---|']
    for r in rows: L.append('| `%s` | %s | %s | %s | %s | %s | %s |' % (r[0], r[5].replace('|', '/'), r[1], r[2], r[3], r[4], r[6]))
    L += ['', '## Who uses which row', '', '**Monsters** (`SND_MON`: voice family, pitch, attack row). A monster wakes with `m.<family>.wake`, is hurt with `m.<family>.hurt`, dies with `m.<family>.die`, all at its pitch; elites and champions 1.25x louder.', '',
          '| kind | family | pitch | attack |', '|---|---|---|---|']
    for k, v in mon.items(): L.append('| %s | %s | %s | `%s` |' % (k, v[0], v[1], v[2]))
    L += ['', '**Bosses** (`SND_BOSS`, by painting): the entrance is `b.enter` plus the family\'s wake; each move plays `b.<move>`; enrage `b.phase`; death `b.die` plus the family\'s death and `b.fanfare`.', '', '| painting | family | pitch |', '|---|---|---|']
    for k, v in boss.items(): L.append('| %s | %s | %s |' % (k, v[0], v[1]))
    L += ['', '**Familiars**: each kind\'s call is its `f.<kind>` row. The same call is bent for each event (`SND_FAMEV`: pitch, time stretch, level):', '']
    for k, v in famev.items(): L.append('- %s: pitch %s, length %s, level %s' % (k, v[0], v[1], v[2]))
    L += ['', 'The bite is `f.bite` at the kind\'s pitch (%s); the toad\'s spit is `f.spit`.' % ', '.join('%s %s' % (k, v) for k, v in famp.items()), '',
          '**The hero**: a swing starts with `s.<move>` (the move the painted strike sequence will play: slash, chop, thrust, backhand, flourish, sweep, smash; dagger swings 1.2x pitch, axe and mace 0.9x); when it hits, `w.<weapon>`; the smash also `h.smash`. Hits with an element add `land.<element>`; a critical adds `crit`. Footsteps `h.step` (or `h.rubble` on rubble) every half walk cycle; below 30% life `h.heart` every 0.9-1.2 s.', '',
          '**Skills**: each active skill casts `k.<skill>`; Leap Slam lands with `k.leap.land`; a Venom Trap springs with `k.trap.snap`; the rest land through the element rows and the explosion.', '',
          '**Names kept from before 3.16.1** (`swing`, `hit`, `coin`, `level`, `boom`, `bell` and the rest at the end of the table) are still called by the game and are rows like any other.', '']
    open('SOUNDS.md', 'w').write('\n'.join(L) + '\n'); print('wrote SOUNDS.md', len(rows), 'rows')

def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else 'all'
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--autoplay-policy=user-gesture-required'])
        try:
            if mode == 'doc': doc(b)
            else:
                for f in (offline, hooks, live, streams, perf):
                    try: f(b)
                    except Exception: import traceback; traceback.print_exc(); fails.append('exception in ' + f.__name__)
        finally: b.close()
    print('FAILED', fails); print('ERRORS', errs[:8]); print('time %.0f s' % (time.time() - T0))
main()
