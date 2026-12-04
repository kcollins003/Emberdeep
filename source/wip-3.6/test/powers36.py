# 3.6 part B: every cross-school power, set bonus and third rune does what it says, headless.
# Each check equips the item (or wears the set), triggers the skill and looks at the effect. One line per check, ending True/False.
import sys, json
from playwright.sync_api import sync_playwright
src = open('test/story.py').read()
BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
H = src.split("H = r'''")[1].split("'''")[0]
X = r'''
// wear a legendary with this power (or nothing), every active skill at rank 3, on floor 12 with no other powers
window.__eq = function(power, origin, opts){ opts=opts||{}; __hero(12, origin||'warrior'); P.maxFloor=Math.max(P.maxFloor,25); P.codex={}; P.relics=[null,null,null]; P.talents={}; P.runes={};
  for(const k in SKILLS) P.skills[k]=3; Object.assign(P.runes, opts.runes||{});
  if(power){ const L=LEGEND_BY_POWER[power], b=BASES[L.base], sl=b.slot==='ring'?'ring1':b.slot; const it=makeItem(14,{rar:2,base:L.base}); it.rar=3; it.power=power; it.lname=L.name; delete it.rname; P.equip[sl]=it; }
  if(opts.set){ const S2=SETS[opts.set]; Object.keys(S2.pieces).slice(0,opts.n||3).forEach(bk=>{ const b=BASES[bk], sl=b.slot==='ring'?'ring1':b.slot; const it=makeItem(20,{rar:2,base:bk}); it.rar=4; it.set=opts.set; it.lname=S2.pieces[bk]; delete it.rname; P.equip[sl]=it; }); }
  recalc(); __enter(12); hideLore&&hideLore(); G.allies=G.allies.filter(a=>a.pet); G.zones.length=0; G.projs.length=0;
  G.pl.mp=G.st.maxMp; G.pl.hp=G.st.maxHp; G.pl.cds={}; G.pl.inv=0; G.pl.rollCd=0; G.pl.roll=null; G.pl.leap=null; G.pl.whirl=0; G.paused=false; input.mx=input.my=0;
  for(const e of G.ens) if(!e.boss && !e.fixed && dist(G.pl.x,G.pl.y,e.x,e.y)<14){ e.sleep=true; e.aggro=false; }
  G.paused=true; return power ? !!G.st.pw[power] : true; };
// the page's own loop stays paused between steps, so nothing moves unless the test steps it
window.__step = function(secs, fn){ const dt=1/30; let t=0; while(t<secs && G.mode==='dungeon'){ t+=dt; if(fn && fn(dt)===true) break; G.paused=false; try{ update(dt); }catch(e){ __errs.push(String(e.stack||e)); } G.paused=true; } };
// bring n quiet monsters next to the hero, tough enough not to die, unless told otherwise
window.__bring = function(n, rmin, rmax){ const es=G.ens.filter(e=>!e.dead&&!e.boss&&!e.fixed&&!e.egg).slice(0,n||3); es.forEach(e=>{ let q; for(let i=0;i<40;i++){ q=freeSpotNear(G.pl.x,G.pl.y,rmin||1.0,rmax||1.8); if(los(G.pl.x,G.pl.y,q[0],q[1]) && dist(G.pl.x,G.pl.y,q[0],q[1])>=(rmin||1)*0.95) break; } e.x=q[0]; e.y=q[1]; e.aggro=false; e.sleep=false; e.ice=false; e.shieldT=0; e.freezeT=0; e.stunT=0; e.maxHp=e.hp=1e7; e.mods=[]; e.cd=99; e.mcd=99; e.spd=0; e.d=Object.assign({},e.d,{spd:0}); });
  for(const e of G.ens) if(!es.includes(e) && !e.dead && dist(G.pl.x,G.pl.y,e.x,e.y)<12){ e.dead=true; } return es; };
window.__face = function(e){ G.pl.dir=Math.atan2(e.y-G.pl.y,e.x-G.pl.x); };
window.__count = function(name){ const f=window[name]; window['__n_'+name]=0; window[name]=function(){ window['__n_'+name]++; return f.apply(this, arguments); }; window['__f_'+name]=f; };
window.__uncount = function(name){ if(window['__f_'+name]) window[name]=window['__f_'+name]; };
1;
'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    page = ctx.new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(600)
    for s_ in (BOT, H, X): page.evaluate(s_)
    ev = page.evaluate
    page.click('[data-k="warrior"]'); page.wait_for_timeout(300)
    def check(name, js):
        try: r = ev(js)
        except Exception as e: r = 'ERR ' + str(e).split('\n')[0]
        print(name, '->', r is True if r is True else r)
    def run(name, setup, js):
        r = ev("(()=>{ try{ (0,eval)(" + json.dumps(setup) + "); return ''; }catch(e){ return String(e.stack||e).split('\\n').slice(0,3).join(' | '); } })()")
        if r: print(name, '-> setup ERR', r); return
        check(name, js)
    print('legends', ev("LEGENDS.length"), 'live', ev("LEGENDS.filter(l=>!l.old).length"), 'retired', ev("JSON.stringify(LEGENDS.filter(l=>l.old).map(l=>l.power))"))
    print('codex classes', ev("JSON.stringify(['W','A','J'].map(c=>LEGENDS.filter(l=>!l.old&&relicClass(l.power)===c).length))"))
    NEW = ['rimequake','bonefall','warhorn','cinderwhirl','conductor','starwolf','lastbreath','emberpact','emberstep','echoroll','shatterfang','thornhide','collar','splitfire','cinderflask','glassember','gravecleaver','stormlash']
    print('18 new powers exist', ev("JSON.stringify(%s.filter(k=>!LEGEND_BY_POWER[k]))" % json.dumps(NEW)) == '[]')
    # ---- the 18 cross-school powers
    run('rimequake: Leap Slam lands with a Frost Nova', "__eq('rimequake','warrior'); var E=__bring(3,2.5,3.5); __face(E[0]); castSkill('leap'); __step(0.6)", "E.filter(e=>e.freezeT>0).length>=1")
    run('bonefall: Leap Slam raises 2 skeletons', "__eq('bonefall','warrior'); var E=__bring(2,2.5,3.5); castSkill('leap'); __step(0.6)", "G.allies.filter(a=>!a.dead&&a.bonefall).length===2")
    run('warhorn: War Cry calls 2 wolves when alone', "__eq('warhorn','warrior'); __bring(2); castSkill('warcry')", "G.allies.filter(a=>!a.dead&&a.kind==='wolf').length===2")
    check('warhorn: War Cry fires up minions', "allyM()>1.2")
    run('cinderwhirl: Whirlwind throws Fireballs', "__eq('cinderwhirl','warrior'); __bring(3,2,4); __count('fireBolt'); castSkill('whirl'); __step(2.1); __uncount('fireBolt')", "__n_fireBolt>=3")
    run('conductor: Chain Lightning charges a minion', "__eq('conductor','sorcerer'); castSkill('raise'); var E=__bring(2,2.5,3.5); G.pl.mp=G.st.maxMp; castSkill('chain')", "G.allies.some(a=>!a.dead&&a.charge>G.time)")
    run('starwolf: a fading wolf drops a Meteor', "__eq('starwolf','conjurer'); __bring(2,3,4); castSkill('wolf'); G.allies.forEach(a=>{ if(a.kind==='wolf') a.life=0.01; }); __step(0.1)", "G.zones.filter(z=>z.k==='meteor').length===2")
    run("lastbreath: a dying golem casts Frost Nova and gives Iron Skin", "__eq('lastbreath','conjurer'); castSkill('golem'); var g=G.allies.find(a=>a.kind==='golem'); var E=__bring(2); E.forEach(e=>{ e.x=g.x+0.6; e.y=g.y; }); killAlly(g)", "!!buffOn('ironskin') && E.some(e=>e.freezeT>0)")
    run('emberpact: Dark Pact makes skills cost life and hit harder', "__eq('emberpact','conjurer'); castSkill('raise'); __bring(2,2,3); castSkill('pact'); G.pl.mp=G.st.maxMp; window.h0=G.pl.hp; castSkill('fireball')", "!!buffOn('emberpact') && G.pl.hp<h0 && G.pl.mp===G.st.maxMp")
    run('emberstep: the roll leaves fire', "__eq('emberstep','rogue'); __bring(1,4,5); input.mx=1; evade(); __step(0.3); input.mx=0", "G.zones.filter(z=>z.k==='cloud'&&z.conv==='fire').length>=2")
    run('echoroll: rolling casts the last skill again', "__eq('echoroll','sorcerer'); __bring(1,4,5); castSkill('warcry'); G.pl.buffs={}; input.mx=1; evade(); __step(0.3); input.mx=0", "!!buffOn('warcry')")
    run('shatterfang: a crit on a frozen enemy freezes those near', "__eq('shatterfang','rogue'); var E=__bring(2); E[1].x=E[0].x+0.8; E[1].y=E[0].y; E[0].freezeT=3; G.st.crit=100; playerHit(E[0],1,{basic:1}); __step(0.2)", "E[1].freezeT>0")
    run('thornhide: Whirlwind gives Iron Skin, which hurts attackers', "__eq('thornhide','warrior'); var E=__bring(1); castSkill('whirl'); window.h0=E[0].hp; window.p0=G.pl.hp; hurtPlayer(200,'phys',E[0]); __step(0.2)", "!!buffOn('ironskin') && E[0].hp<h0")
    run('collar: a minion kill heals you', "__eq('collar','conjurer'); P.skills.blood=0; recalc(); var E=__bring(1); G.pl.hp=G.st.maxHp*0.5; window.h0=G.pl.hp; killEnemy(E[0],{minion:1})", "G.pl.hp>h0")
    run('splitfire: a Fireball kill splits in 3', "__eq('splitfire','sorcerer'); var E=__bring(1,2,3); E[0].hp=1; __face(E[0]); __count('fireBolt'); G.pl.dir=Math.atan2(E[0].y-G.pl.y,E[0].x-G.pl.x); castSkill('fireball'); __step(1); __uncount('fireBolt')", "__n_fireBolt>=4")
    run('cinderflask: the flask is a fire bomb that heals per hit', "__eq('cinderflask','warrior'); var E=__bring(3,1.6,2.2); E.forEach(e=>{ e.x=E[0].x+0.3; e.y=E[0].y+0.2; }); window.h0s=E.map(e=>e.hp); G.pl.hp=G.st.maxHp*0.3; window.h0=G.pl.hp; window.f0=G.pl.flask; useFlask(); __step(0.5)", "G.pl.hp>h0 && E.every((e,i)=>e.hp<h0s[i]) && G.pl.flask===f0-1")
    run('glassember: double damage, half life', "__eq('glassember','warrior'); window.a1=[G.st.maxHp,G.st.schoolM.might]; P.equip.ring1.power='none'; recalc(); window.a0=[G.st.maxHp,G.st.schoolM.might]; P.equip.ring1.power='glassember'; recalc()", "Math.abs(a1[0]/a0[0]-0.5)<0.02 && Math.abs(a1[1]/a0[1]-2)<0.02")
    run('gravecleaver: a Cleave kill rises', "__eq('gravecleaver','warrior'); var E=__bring(1); E[0].hp=1; __face(E[0]); castSkill('cleave'); __step(0.6)", "G.allies.filter(a=>!a.dead&&a.risen).length>=1 || JSON.stringify([E[0].dead, G.paused, G.mode, G.allies.length])")
    run('stormlash: every 5th strike casts Chain Lightning', "__eq('stormlash','rogue'); var E=__bring(2); __face(E[0]); __count('chainFrom'); G.pl.swN=0; for(let i=0;i<5;i++) basicHit(); __uncount('chainFrom')", "__n_chainFrom===1")
    # ---- the six sets: two and three pieces
    run('pyre 2: a fire skill gives Iron Skin', "__eq(null,'sorcerer',{set:'pyre',n:2}); __bring(1,3,4); castSkill('fireball')", "!!buffOn('ironskin') && !!G.st.pw.set2_pyre && !G.st.pw.set_pyre")
    run('pyre 3: Whirlwind throws a ring of Fireballs', "__eq(null,'warrior',{set:'pyre'}); __bring(1,3,4); __count('fireBolt'); castSkill('whirl'); __uncount('fireBolt')", "__n_fireBolt===8")
    run('grave 2: War Cry fires up minions', "__eq(null,'conjurer',{set:'grave',n:2}); castSkill('raise'); window.m0=allyM(); castSkill('warcry')", "allyM()>m0*1.2")
    run('grave 3: Leap Slam pulls minions to the landing', "__eq(null,'conjurer',{set:'grave'}); castSkill('raise'); var s=G.allies.find(a=>a.kind==='skel'); var E=__bring(1,3.5,4.5); __face(E[0]); castSkill('leap'); __step(0.5)", "dist(s.x,s.y,G.pl.x,G.pl.y)<1.8")
    run('fool 2: rolling gives Speed', "__eq(null,'rogue',{set:'fool',n:2}); __bring(1,4,5); input.mx=1; evade(); input.mx=0", "!!buffOn('storm')")
    run('fool 3: every roll casts Chain Lightning', "__eq(null,'rogue',{set:'fool'}); __bring(2,2,3); __count('chainFrom'); input.mx=1; evade(); input.mx=0; __uncount('chainFrom')", "__n_chainFrom===1")
    run('blood 2: Shadow Dash ends in a Cleave', "__eq(null,'rogue',{set:'blood',n:2}); var E=__bring(1,2,3); __face(E[0]); __count('cleaveSwing'); castSkill('dash'); __uncount('cleaveSwing')", "__n_cleaveSwing===1")
    run('blood 3: Leap Slam lands with a Fan of Knives', "__eq(null,'warrior',{set:'blood'}); var E=__bring(1,3,4); __face(E[0]); __count('knivesOut'); castSkill('leap'); __step(0.5); __uncount('knivesOut')", "__n_knivesOut===1")
    run('night 2: Shadow Dash brings the minions', "__eq(null,'conjurer',{set:'night',n:2}); castSkill('raise'); var s=G.allies.find(a=>a.kind==='skel'); var E=__bring(1,3,4); __face(E[0]); input.mx=-1; castSkill('dash'); input.mx=0", "dist(s.x,s.y,G.pl.x,G.pl.y)<1.6")
    run('night 3: a minion kill readies Shadow Dash', "__eq(null,'conjurer',{set:'night'}); var E=__bring(1); G.pl.cds.dash=3; killEnemy(E[0],{minion:1})", "G.pl.cds.dash===0")
    run('archon 2: minions strike with the last spell', "__eq(null,'conjurer',{set:'archon',n:2}); castSkill('raise'); var s=G.allies.find(a=>a.kind==='skel'); var E=__bring(1,3,4); castSkill('nova'); window.cv=null; var ph=playerHit; playerHit=function(e,c,o){ if(o&&o.minion) cv=o.conv; return ph(e,c,o); }; allyAttack(s,E[0]); playerHit=ph", "cv==='cold'")
    run('archon 3: a spell makes every minion burst', "__eq(null,'conjurer',{set:'archon'}); castSkill('raise'); var s=G.allies.find(a=>a.kind==='skel'); var E=__bring(1); E[0].x=s.x+0.5; E[0].y=s.y; window.n=0; var ph=playerHit; playerHit=function(e,c,o){ if(o&&o.minion&&o.conv==='fire') n++; return ph(e,c,o); }; castSkill('fireball'); playerHit=ph", "n>=1")
    # ---- the third rune of every active skill
    R = r'''window.__rune = function(id, origin){ __eq(null, origin, {runes:{[id]:2}}); return rn(id); };'''
    ev(R)
    run('rune cleave Full Circle: hits behind', "__rune('cleave','warrior'); var E=__bring(1); E[0].x=G.pl.x-1.2; E[0].y=G.pl.y; window.h0=E[0].hp; G.pl.dir=0; cleaveSwing(3,rn('cleave'),1)", "E[0].hp<h0")
    run('rune leap Shock Ring: eight shockwaves', "__rune('leap','warrior'); var E=__bring(1,3,4); __face(E[0]); castSkill('leap'); __step(1,()=>!G.pl.leap); window.np=G.projs.filter(p=>p.own==='p'&&p.pierce&&p.col==='#ffd9a0').length", "np>=7 || np")
    run('rune warcry War Drum: pulls enemies in', "__rune('warcry','warrior'); var E=__bring(1,4.2,4.8); window.d0=dist(G.pl.x,G.pl.y,E[0].x,E[0].y); castSkill('warcry')", "dist(G.pl.x,G.pl.y,E[0].x,E[0].y)<d0-1")
    run('rune whirl Hunting Spin: chases', "__rune('whirl','warrior'); var E=__bring(1,4.5,5); window.d0=dist(G.pl.x,G.pl.y,E[0].x,E[0].y); castSkill('whirl'); __step(1)", "dist(G.pl.x,G.pl.y,E[0].x,E[0].y)<d0-1.5")
    run('rune dash Double Dash: dashes twice', "__rune('dash','rogue'); var E=__bring(1,2,2.5); __face(E[0]); window.n=0; var ph=playerHit; playerHit=function(e,c,o){ if(e===E[0]) n++; return ph(e,c,o); }; castSkill('dash'); playerHit=ph", "n===2")
    run('rune knives Boomerang: knives come back', "__rune('knives','rogue'); __bring(1,5,6); castSkill('knives'); window.K=G.projs.filter(p=>p.col==='#cfe8c0'); K.forEach(p=>{ p.vx*=0.02; p.vy*=0.02; }); window.v0=K[0].vx; __step(0.7)", "K.length===12 && K.every(p=>!p.dead && p.back===0) && Math.sign(K[0].vx)===-Math.sign(v0)")
    run('rune flurry Whirling Blades: strikes all around', "__rune('flurry','rogue'); var E=__bring(1); E[0].x=G.pl.x-0.9; E[0].y=G.pl.y; castSkill('flurry'); G.pl.dir=0; window.h0=E[0].hp; basicHit()", "!!buffOn('round') && E[0].hp<h0")
    run('rune trap Lure: draws enemies in', "__rune('trap','rogue'); var E=__bring(1,4,4.5); window.d0=dist(G.pl.x,G.pl.y,E[0].x,E[0].y); castSkill('trap'); __step(0.8)", "dist(G.pl.x,G.pl.y,E[0].x,E[0].y)<d0-1")
    run('rune fireball Ricochet: bounces on', "__rune('fireball','sorcerer'); var E=__bring(2,2,2.5); for(let i=0;i<40;i++){ const q=freeSpotNear(E[0].x,E[0].y,2.6,3.6); if(los(E[0].x,E[0].y,q[0],q[1])&&dist(G.pl.x,G.pl.y,q[0],q[1])>2.6){ E[1].x=q[0]; E[1].y=q[1]; break; } } __face(E[0]); __count('fireBolt'); castSkill('fireball'); __step(0.9); __uncount('fireBolt')", "__n_fireBolt===2")
    run('rune nova Frost Bloom: blooms at the target', "__rune('nova','sorcerer'); var E=__bring(1,5.5,6.2); castSkill('nova')", "E[0].freezeT>0")
    run('rune chain Storm Web: strikes all at once', "__rune('chain','sorcerer'); var E=__bring(4,1.5,3); window.h0=E.map(e=>e.hp); castSkill('chain')", "E.every((e,i)=>e.hp<h0[i])")
    run('rune meteor Homing: follows the target', "__rune('meteor','sorcerer'); var E=__bring(1,3,4); castSkill('meteor')", "G.zones.some(z=>z.k==='meteor'&&z.follow===E[0])")
    run('rune raise Bone Brute: one big skeleton', "__rune('raise','conjurer'); castSkill('raise'); G.pl.cds={}; castSkill('raise')", "G.allies.filter(a=>!a.dead&&a.kind==='brute').length===1 || JSON.stringify(G.allies.map(a=>[a.kind,a.dead]))")
    run('rune wolf Maul: bites hit around', "__rune('wolf','conjurer'); var E=__bring(2); E[1].x=E[0].x+0.6; E[1].y=E[0].y; castSkill('wolf'); var w=G.allies.find(a=>a.kind==='wolf'); window.h1=E[1].hp; allyAttack(w,E[0])", "E[1].hp<h1")
    run('rune golem Golem Drop: lands on the target', "__rune('golem','conjurer'); var E=__bring(1,5,6); castSkill('golem'); var g=G.allies.find(a=>a.kind==='golem')", "dist(g.x,g.y,E[0].x,E[0].y)<1.6")
    run('rune pact Onslaught: minions leap to the target', "__rune('pact','conjurer'); castSkill('raise'); var s=G.allies.find(a=>a.kind==='skel'); var E=__bring(1,5,6); castSkill('pact')", "dist(s.x,s.y,E[0].x,E[0].y)<1.8")
    # ---- talents: keystones with a cost
    run('talent brute: strikes +25%, skills cost 20% more', "__eq(null,'warrior'); window.a0=[G.st.atkM, skillCost('cleave')]; P.talents={0:'brute'}; recalc()", "Math.abs(G.st.atkM/a0[0]-1.25)<0.01 && skillCost('cleave')>a0[1]")
    run('talent glass: +30% damage, 20% less life', "__eq(null,'warrior'); window.a0=[G.st.schoolM.might, G.st.maxHp]; P.talents={3:'glass'}; recalc()", "Math.abs(G.st.schoolM.might/a0[0]-1.3)<0.01 && Math.abs(G.st.maxHp/a0[1]-0.8)<0.01")
    run('talent quickstep: roll twice as fast, take 10% more', "__eq(null,'rogue'); P.talents={0:'quickstep'}; recalc(); input.mx=1; evade(); window.rc=G.pl.rollCd; input.mx=0", "Math.abs(rc-0.55)<0.01 || rc")
    run('talent bloodlust: no regen', "__eq(null,'warrior'); P.talents={2:'bloodlust'}; recalc()", "G.st.hpRegen===0")
    check('talents: three per row, one line each', "TALENTS.every(t=>t.opts.length===3 && t.opts.every(o=>o[2].length<90))")
    check('talents: old pick of a removed talent migrates', "(()=>{ P.talents={6:'fortune', 0:'brute'}; migrate36b(); return P.talents[6]==='soulfire' && P.talents[0]==='brute'; })()")
    # ---- attributes: auto-allocate
    check('auto: a new hero spends its first points', "(()=>{ newCharacter('warrior'); return P.autoAttr===true && P.pts===0 && P.attr.str===ORIGINS.warrior.attr.str+3 && P.attr.vit===ORIGINS.warrior.attr.vit+2; })()")
    check('auto: a conjurer leans on Vitality', "(()=>{ newCharacter('conjurer'); return autoMain()==='vit' && P.attr.int===ORIGINS.conjurer.attr.int+2; })()")
    check('auto: level up spends points', "(()=>{ newCharacter('rogue'); recalc(); __enter(1); const d0=P.attr.dex; gainXp(xpNeed(1)*1.2); return P.pts===0 && P.attr.dex===d0+3; })()")
    check('auto: switched off, points wait', "(()=>{ P.autoAttr=false; gainXp(xpNeed(P.level)*1.2); return P.pts===5; })()")
    check('auto: an old save keeps manual', "(()=>{ const d={t:1,P:JSON.parse(JSON.stringify(P))}; delete d.P.autoAttr; d.P.v=4; applySave(d); return !P.autoAttr; })()")
    print('runes per active skill', ev("JSON.stringify(Object.keys(RUNES).filter(k=>RUNES[k].length!==3))"))
    print('ERRORS', errs[:5], ev("JSON.stringify(__errs.slice(0,5))"))
    try: b.close()
    except Exception: pass
