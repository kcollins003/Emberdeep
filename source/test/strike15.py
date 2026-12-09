# 3.15 Part B "per-weapon strikes": sheet E (frames 58-73: backhand, flourish, sweep, smash), a strike sequence per weapon, and each weapon's own swing feel (drawing only).
# usage: python3 test/strike15.py           -> checks (combat against 3.14.0: the warrior's six weapons; 'full' adds the rogue's); one line per check ending True/False, then FAILED [...] and ERRORS [...]
#        python3 test/strike15.py base      -> (re)record test/strike15-base.json, the combat numbers of the build at STRIKE_URL (it was recorded from the 3.14.0 build)
#        python3 test/strike15.py sweep [class ...]  -> 3.16.1: shots/sweep16-<class>-<axe|spear|staff>.png and sweep16-strip60.png; not in the suite
#        python3 test/strike15.py shots [class ...]  -> shots/strike15-<class>-<weapon>.png (every frame of every move, weapon in hand); not in the suite
import json, os, sys, time, traceback
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
URL = os.environ.get('STRIKE_URL', 'file:///home/claude/game/web/index.html'); errs = []; fails = []; T0 = time.time()
BASE = 'test/strike15-base.json'
FULL = len(sys.argv) > 1 and sys.argv[1] == 'full'
def chk(name, ok, extra=''):
    print(name, str(extra).replace('False', 'no').replace('True', 'yes')[:700], bool(ok))
    if not ok: fails.append(name)
W = r'''
window.__flat = function(){
  const m=G.map; for(let y=1;y<m.h-1;y++) for(let x=1;x<m.w-1;x++){ const i=y*m.w+x; if(!m.t[i]){ m.t[i]=1; m.vr[i]=0; } m.seen[i]=1; }
  G.ens=[]; G.props=[]; G.haz=[]; G.lurk=[]; G.items=[]; G.zones=[]; G.projs=[]; G.allies=[]; G.fx=[]; G.shake=0; G.stair=null; G.stop=0;
  const pl=G.pl; pl.x=Math.floor(m.w/2)+0.5; pl.y=Math.floor(m.h/2)+0.5; pl.inv=0; pl.flash=0; pl.swing=null; pl.roll=null; pl.whirl=0; pl.leap=null; updateVis(true);
};
window.__an = null;
if(!window.__hp0){ window.__hp0 = heroPick; heroPick = function(pl, A, moving){ const r = window.__hp0(pl, A, moving); window.__an = { i:r.i, j:r.j, k:r.k, act:r.act, mv:r.mv||'', ag:r.ag }; return r; }; }
// the combat numbers of swinging at a dummy: every swing's length, the moment its hit lands, what the dummy lost on that frame, with the world's random stream seeded.
// update() and render() both run every frame, so a drawing that drew on Math.random would show here as different damage.
window.__combat = function(wb, n, seed){
  // the game's own loop stopped and the hero put back as he stood, so every weapon starts from the same state at the same clock
  if (!window.__pl0) { window.frame = function(){}; G.pl.aimPiece = null; window.__pl0 = JSON.stringify(G.pl); }
  for (const k in G.pl) delete G.pl[k]; Object.assign(G.pl, JSON.parse(window.__pl0)); G.time = 50; G.stop = 0; G.shake = 0; G.boss = null; G.mini = null;
  FL.p.length = 0; FL.dec.length = 0; FL.lights.length = 0; FL.fps = 60; FL.q = 1; FL.kx = FL.ky = 0; FL.flash = 0; FL.amb = 0; FL.slowT = 0; FL.slowAcc = 0;   // the particle pool and the frame-rate watch decide how many draws a burst takes
  const mr = Math.random; Math.random = mulberry32(seed);
  try {
    for (const sl of ['helm', 'chest', 'gloves', 'boots', 'amulet']) { const it = makeItem(14, { rar: 2, base: sl }); it.plus = 6; P.equip[sl] = it; } P.equip.ring1 = P.equip.ring2 = null;   // the gear too, so two page loads agree
    P.equip.weapon = makeItem(10, { base: wb, rar: 1 }); P.equip.offhand = null; recalc(); __flat(); const pl = G.pl, st = G.st; pl.hp = st.maxHp; pl.face = 1; pl.dir = 0;
    const e = spawnEnemy('skel', pl.x + Math.min(0.9, (st.proj ? 2 : st.range) * 0.6), pl.y, 3, 0); e.aggro = false; e.hp = e.maxHp = 1e12; e.mcd = 99; e.cd = 99; e.spd = 0;
    const out = { aps: st.aps, range: st.range, arc: st.arc, reachL: st.reachL || 0, proj: !!st.proj, sw: [] }; let cur = null, guard = 0;
    input.attack = true; input.mx = input.my = 0;
    while (out.sw.length < n && guard++ < n * 400) {
      const h0 = e.hp, had = pl.swing, hit0 = had ? had.hit : false;
      update(1 / 60); render(); pl.hp = st.maxHp; e.mcd = 99; e.cd = 99;
      if (pl.swing && pl.swing !== had) { if (cur) out.sw.push(cur); cur = { t0: G.time, dur: pl.swing.dur, hitAt: null, dmg: 0 }; }
      const s = pl.swing || had;
      if (cur && s && s.hit && !hit0) cur.hitAt = s.t;
      if (cur) cur.dmg += h0 - e.hp;
    }
    input.attack = false;
    return out;
  } finally { Math.random = mr; }
};
0;
'''
WEAPONS = ['dagger', 'sword', 'axe', 'mace', 'spear', 'staff']
def boot(b, w=390, h=844, dpr=2):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, has_touch=True, is_mobile=True); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
    page.add_init_script("window.__noBreak=true; try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1');localStorage.setItem('emberdeep.read1','1')}catch(e){}")
    page.goto(URL); page.wait_for_timeout(1000); page.evaluate(BOT); page.evaluate(H)
    return ctx, page
def ready(page, origin='warrior', f=2):
    page.click('[data-k="%s"]' % origin); page.wait_for_timeout(300)
    # the hero and the floor are made on a seeded stream, so two page loads stand on the same floor (lights, torches) for the combat record
    page.evaluate("(()=>{ const mr=Math.random; Math.random=mulberry32(4242); try { __hero(%d,'%s'); __enter(%d); } finally { Math.random=mr; } zoneHide(); hideLore&&hideLore(true); tutHide&&tutHide(); $('toasts').innerHTML=''; })()" % (f, origin, f))
    page.wait_for_function("!!heroAnim()", timeout=20000); page.evaluate(W)

def combat(page, n=200):
    """the combat record per weapon: warrior and rogue, each weapon, 200 swings, the same seed"""
    out = {}
    for wb in WEAPONS:
        out[wb] = page.evaluate("__combat('%s', %d, 7151)" % (wb, n))
    return out


SEQ = {'dagger': ['thrust', 'backhand', 'flourish'], 'sword': ['slash', 'backhand'], 'axe': ['chop', 'sweep'], 'mace': ['chop', 'smash'], 'spear': ['thrust', 'sweep'], 'staff': ['thrust', 'smash', 'sweep']}
OLD = {'dagger': 'thrust', 'sword': 'slash', 'axe': 'chop', 'mace': 'chop', 'spear': 'thrust', 'staff': 'thrust'}
# swing at a dummy with the attack held; per swing: the move shown, and the frame on screen at the frame the hit landed (update + render each frame)
J_SWINGS = r"""(([wb, n, gap]) => {
  P.equip.weapon = makeItem(10, { base: wb, rar: 1 }); recalc(); __flat(); const pl = G.pl, st = G.st; pl.face = 1; pl.dir = 0;
  const e = spawnEnemy('skel', pl.x + Math.min(0.9, (st.proj ? 2 : st.range) * 0.6), pl.y, 3, 0); e.aggro = false; e.hp = e.maxHp = 1e12; e.mcd = 99; e.cd = 99; e.spd = 0;
  const out = []; let cur = null, guard = 0, last = null;
  const frame = () => { const had = pl.swing, h0 = had ? had.hit : false; update(1 / 60); window.__an = null; render(); pl.hp = st.maxHp; e.mcd = 99; e.cd = 99; const a = window.__an || {};
    if (pl.swing && pl.swing !== had) { cur = { mv: a.mv, first: a.i, at: null }; out.push(cur); }
    if (cur && pl.swing && pl.swing.hit && !h0) { cur.at = a.i; cur.k = +(pl.swing.t / pl.swing.dur).toFixed(3); } };
  while (out.length < n + 1 && guard++ < 5000) { if (gap && out.length === gap[0] && pl.swing === null && !window.__gapDone) { input.attack = false; const au = S.auto; S.auto = false; for (let i = 0; i < gap[1] * 60; i++) frame(); S.auto = au; window.__gapDone = 1; } input.attack = true; frame(); }
  input.attack = false; window.__gapDone = 0; return out.slice(0, n); })"""
def checks(b):
    ctx, page = boot(b, 160, 240, 1); ready(page); ev = page.evaluate; ev("window.frame=function(){}")   # a small page: the checks draw thousands of frames
    M = ev("ANIM_SRC.hero_warrior.acts")
    chk('manifest: backhand 58-61, flourish 62-65, sweep 66-69, smash 70-73 (n 74)', M.get('backhand', [0])[0] == [58, 59, 60, 61] and M['flourish'][0] == [62, 63, 64, 65] and M['sweep'][0] == [66, 67, 68, 69] and M['smash'][0] == [70, 71, 72, 73] and ev("ANIM_SRC.hero_warrior.n") == 74)
    chk('every class and tier: 74 frames, the same acts, cell and masks', ev("['warrior','rogue','sorcerer','conjurer'].every(c=>['','_l','_h'].every(s=>{ const m=ANIM_SRC['hero_'+c+s]; return m.n===74 && ['backhand','flourish','sweep','smash'].every(a=>JSON.stringify(m.acts[a])===JSON.stringify(ANIM_SRC['hero_'+c].acts[a])) && m.cell===ANIM_SRC['hero_'+c].cell; }) && !!ANIM_SRC['hero_'+c].mask)"))
    # 3.16.1: the sweep's wind-up (66) trails the weapon behind the body too
    chk('every new frame has a grip; only the backhand cocked pose (58), the flourish back view (63) and the sweep wind-up (66) are behind the body', ev("['warrior','rogue','sorcerer','conjurer'].every(c=>{ const g=ANIM_SRC['hero_'+c].grip; for(let i=58;i<74;i++){ if(!g[i]) return false; if(!!g[i][3] !== (i===58 || i===63 || i===66)) return false; } return true; })"))
    # 3.16.1 1A: the true side arc (sheets 173-184 in 66-69)
    chk('sweep16: every class and tier has the repainted sweep (the manifest names the sweep16 atlases; 74 frames)', ev("['warrior','rogue','sorcerer','conjurer'].every(c=>['','_l','_h'].every(s=>ANIM_SRC['hero_'+c+s].n===74))") and all(json.load(open('art/pilot/%s_%s_s.json' % (c, t)))['frames'] for c in ('warrior', 'rogue', 'sorcerer', 'conjurer') for t in ('std', 'light', 'heavy')))
    chk('sweep16 grips: 66 behind, 67 in front and foreshortened (length factor under 1), 68 level forward (within 20 degrees), 69 guard', ev("['warrior','rogue','sorcerer','conjurer'].every(c=>{ const g=ANIM_SRC['hero_'+c].grip; return g[66][3]===1 && g[67][3]===0 && g[67][4]>0.3 && g[67][4]<1 && Math.abs(g[68][2])<=20 && !g[69][3]; })"))
    r = ev("""(()=>{ const pl=G.pl; P.equip.weapon=makeItem(10,{base:'axe',rar:1}); recalc(); __flat(); const calls=[]; const o=sweepRing; sweepRing=function(f,k,X,Y,R,h){ calls.push(h); return o(f,k,X,Y,R,h); };
      try { HERO_AN.swT=G.time; HERO_AN.swW='axe'; HERO_AN.sw=null; HERO_AN.sq=0; const sw={t:0.3,dur:0.7,hit:true}; pl.swing=sw; pl.face=1; window.__an=null; render(); const mv=(window.__an||{}).mv;
        G.fx.push({k:'arc',x:pl.x,y:pl.y,dir:0,arc:2,r:1.5,t:0.05,dur:0.16,col:'#f1ead8',bas:1}); render(); const f=G.fx[G.fx.length-1]; pl.swing=null; G.fx=[]; return {mv, fmv:f.mv, calls}; } finally { sweepRing=o; } })()""")
    chk('sweep16 trail: the sweep wake is a ring drawn in two halves, the far half under the hero (heroDraw) and the near half over him (fx pass)', r['mv'] == 'sweep' and r['fmv'] == 'sweep' and -1 in r['calls'] and 1 in r['calls'] and r['calls'].index(-1) < r['calls'].index(1), r)
    # the sequences, and the frame on screen when the hit lands
    for cls in ('warrior', 'rogue'):
        if cls != 'warrior': ctx.close(); ctx, page = boot(b, 160, 240, 1); ready(page, cls); ev = page.evaluate; ev("window.frame=function(){}")
        for wb, seq in SEQ.items():
            r = ev(J_SWINGS + "(['%s', 7, null])" % wb)
            got = [x['mv'] for x in r]; want = [seq[i % len(seq)] for i in range(7)]
            A = ev("ANIM_SRC.hero_%s.acts" % cls)
            blow = all(x['at'] == A[x['mv']][0][2] for x in r)   # contact frame (cell 3 of the move) on screen as the hit lands
            chk('%s %s: swings run %s; the move\'s contact frame is on screen as the hit lands' % (cls, wb, '-'.join(seq)), got == want and blow, [(x['mv'], x['first'], x['at'], x.get('k')) for x in r])
    # the count starts again after 1.2 s without a swing, not after 1.0 s
    r1 = ev(J_SWINGS + "(['sword', 4, [1, 1.3]])"); r2 = ev(J_SWINGS + "(['sword', 4, [1, 1.0]])")
    chk('reset: after 1.3 s without a swing the sword starts again on its slash; after 1.0 s it carries on', [x['mv'] for x in r1] == ['slash', 'slash', 'backhand', 'slash'] and [x['mv'] for x in r2] == ['slash', 'backhand', 'slash', 'backhand'], ([x['mv'] for x in r1], [x['mv'] for x in r2]))
    r = ev(J_SWINGS + "(['dagger', 5, [3, 1.5]])")
    chk('reset: the dagger after a pause starts again on its thrust', [x['mv'] for x in r] == ['thrust', 'backhand', 'flourish', 'thrust', 'backhand'], [x['mv'] for x in r])
    # drawing extras: the flourish after-image, the smash's crack and camera kick, the weapon's own trail
    r = ev("""(()=>{ const pl=G.pl; P.equip.weapon=makeItem(10,{base:'mace',rar:1}); recalc(); __flat(); HERO_AN.swT=-99; const sw1={t:0.1,dur:0.7,hit:false}; pl.swing=sw1; render(); pl.swing=null; render(); const sw={t:0,dur:0.7,hit:false}; pl.swing=sw; HERO_AN.swT=G.time; window.__an=null; render(); const mv=(window.__an||{}).mv; sw.t=0.3; sw.hit=true; FL.kx=FL.ky=0; render(); const n=STRIKE_FX.length, kx=Math.hypot(FL.kx,FL.ky); pl.swing=null; render(); return {mv, n, kx}; })()""")
    chk('the smash leaves a crack and dust (STRIKE_FX) and kicks the camera', r['mv'] == 'smash' and r['n'] >= 1 and r['kx'] > 0, r)
    r = ev("""(()=>{ const pl=G.pl; P.equip.weapon=makeItem(10,{base:'dagger',rar:1}); recalc(); __flat(); HERO_AN.swT=G.time; HERO_AN.swW="dagger"; HERO_AN.sw=null; HERO_AN.sq=1; const sw={t:0.08,dur:0.45,hit:false}; pl.swing=sw; window.__an=null; render(); const a=window.__an; pl.swing=null; return {mv:a.mv, ag:a.ag, i:a.i}; })()""")
    chk('the flourish draws an after-image of the pose it just left', r['mv'] == 'flourish' and r['ag'] == 62 and r['i'] == 63, r)
    r = ev("""(()=>{ const out={}; for(const wb of ['dagger','sword','axe','mace','spear','staff']){ P.equip.weapon=makeItem(10,{base:wb,rar:1}); recalc(); __flat(); const pl=G.pl; pl.swing={t:0.3,dur:0.7,hit:true}; HERO_AN.swT=-99; render(); G.fx.push({k:'arc',x:pl.x,y:pl.y,dir:0,arc:2,r:1.5,t:0.04,dur:0.16,col:'#f1ead8',bas:1}); render(); const f=G.fx[G.fx.length-1]; out[wb]=[f.mv,f.wb]; pl.swing=null; } return out; })()""")
    chk('each weapon\'s swing wake is drawn its own way (the arc fx is tagged with the move and weapon)', all(r[w][0] == OLD[w] and r[w][1] == w for w in r), r)
    # whirlwind: the back-view turn in its cycle
    r = ev("(()=>{ const pl=G.pl, A=heroAnim(); pl.whirl=1; const out=[]; for(const sp of [0.2,1.8,3.4,5.0]){ pl.spin=sp; out.push(heroPick(pl,A,false).i); } pl.whirl=0; return out; })()")
    chk('whirlwind turns through four frames, the flourish\'s back view among them', len(set(r)) == 4 and 63 in r, r)
    # a class without sheet E keeps the 3.14 strike for its weapon, whatever the count
    r = ev("""(()=>{ const out={}; const acts=ANIM_SRC.hero_rogue.acts, keep={}; for(const a of ['backhand','flourish','sweep','smash']){ keep[a]=acts[a]; delete acts[a]; } try { for(const wb of ['dagger','sword','axe','mace','spear','staff']) out[wb]=0; } finally {} window.__keep=keep; return 1; })()""")
    for wb in SEQ:
        r = ev(J_SWINGS + "(['%s', 4, null])" % wb)
        if [x['mv'] for x in r] != [OLD[wb]] * 4: fails.append('fallback ' + wb); print('fallback', wb, [x['mv'] for x in r], False)
    ev("(()=>{ const acts=ANIM_SRC.hero_rogue.acts; for(const a in window.__keep) acts[a]=window.__keep[a]; })()")
    chk('missing sheet E: every weapon keeps its 3.14 strike on every swing (acts removed, then put back)', not any(f.startswith('fallback') for f in fails))
    # pixel mode and four-pose: no painted hero, and a swing's wake is the 3.14 crescent
    r = ev("""(()=>{ S.pixel=true; const a=heroAnim(); __flat(); const pl=G.pl; P.equip.weapon=makeItem(10,{base:'axe',rar:1}); recalc(); STRIKE_FX.length=0; HERO_AN.sq=1; pl.swing={t:0.3,dur:0.7,hit:true}; render(); G.fx.push({k:'arc',x:pl.x,y:pl.y,dir:0,arc:2,r:1.5,t:0.04,dur:0.16,col:'#f1ead8',bas:1}); render(); const f=G.fx[G.fx.length-1]; pl.swing=null; S.pixel=false; S.still=true; const b=heroAnim(); S.still=false; return {a:a===null, b:b===null, mv:f.mv, fx:STRIKE_FX.length}; })()""")
    chk('pixel mode and four-pose: no painted hero; the swing wake is the 3.14 crescent, no crack', r['a'] and r['b'] and r['mv'] == '' and r['fx'] == 0, r)
    ctx.close()
    # combat: the same numbers as 3.14.0, swing for swing (200 swings per weapon, warrior and rogue; update and render every frame on the world's seeded stream)
    B = json.load(open(BASE))['rec']
    for cls in (('warrior', 'rogue') if FULL else ('warrior',)):   # the suite compares the warrior's six weapons; 'full' adds the rogue's (both are in the record)
        ctx, page = boot(b, 160, 240, 1); ready(page, cls); rec = combat(page); ctx.close()
        for wb in WEAPONS:
            a, o = rec[wb], B[cls][wb]
            same = json.dumps(a, sort_keys=True) == json.dumps(o, sort_keys=True)
            chk('combat %s %s: 200 swings, damage, swing length, hit moment, attack speed, reach and arc identical to 3.14.0' % (cls, wb), same and len(a['sw']) == 200,
                {'swings': len(a['sw']), 'dmg': round(sum(x['dmg'] for x in a['sw']), 3), 'dmg314': round(sum(x['dmg'] for x in o['sw']), 3), 'dur': a['sw'][0]['dur'], 'hitAt': a['sw'][0]['hitAt'], 'aps': a['aps'], 'range': a['range']})

GEAR = {
    'std': "P.equip.helm=makeItem(10,{base:'helm',rar:1}); P.equip.chest=makeItem(10,{base:'chest',rar:1}); P.equip.gloves=makeItem(10,{base:'gloves',rar:1}); P.equip.boots=makeItem(10,{base:'boots',rar:1}); P.equip.offhand=null;",
    'light': "P.equip.helm=null; P.equip.chest=null; P.equip.gloves=null; P.equip.boots=null; P.equip.offhand=makeItem(10,{base:'shield',rar:1});",
    'mixed': "P.equip.helm=makeItem(22,{base:'helm',rar:2}); P.equip.chest=null; P.equip.gloves=makeItem(10,{base:'gloves',rar:1}); P.equip.boots=makeItem(22,{base:'boots',rar:2}); P.equip.offhand=makeItem(22,{base:'tome',rar:2});",
}
def shots(b, classes):
    """shots/strike15-<class>-<weapon>.png (standard gear) and, for the rogue, -light and -mixed: one row per move of the weapon's sequence, its four frames
    (each in the middle of its stretch, no cross-fade) and a fifth tile at the hit with the weapon's trail; the frame number on each tile"""
    from PIL import Image, ImageDraw
    for cls in classes:
        ctx, page = boot(b, dpr=3); ready(page, cls); ev = page.evaluate
        ev("window.frame=function(){}; zoneHide(); hideLore&&hideLore(true); $('banner').style.display='none'; $('toasts').style.display='none'; FL.card=null; const z=$('zcard'); if(z) z.hidden=true; G.fog=0; __flat(); input.attack=false; S.auto=false; for(let i=0;i<120;i++){ update(1/60); render(); } FL.iris=0;")
        for gk in (('std', 'light', 'mixed') if cls == 'rogue' else ('std',)):
            for wb in WEAPONS:
                ev(GEAR[gk] + " P.equip.weapon=makeItem(10,{base:'%s',rar:1}); recalc(); const A=heroAnim(); if(A) A.hc={};" % wb)
                page.wait_for_timeout(250)
                cut = ev("STRIKE_CUT"); seq = SEQ[wb]; rows = []
                for qi, mv in enumerate(seq):
                    tiles = []; c = cut[mv]
                    for fi in range(5):
                        if fi < 4: k = c[fi] + 0.3 * ((c[fi + 1] if fi < 3 else 1) - c[fi])
                        else: k = 0.42
                        a = ev("""(([k, qi, hit])=>{ __flat(); const pl=G.pl; camX=pl.x; camY=pl.y; pl.face=1; pl.fs=1; pl.dir=0; FL.kx=FL.ky=0; STRIKE_FX.length=0; const sw={t:k*0.7,dur:0.7,hit:hit}; HERO_AN.sw=sw; HERO_AN.sq=qi; HERO_AN.swT=G.time; HERO_AN.kk=null; pl.swing=sw;
                              if(hit){ render(); G.fx.push({k:'arc',x:pl.x,y:pl.y,dir:0,arc:G.st.arc*Math.PI/180,r:G.st.range,t:0.05,dur:0.16,col:'#f1ead8',bas:1}); FL.kx=FL.ky=0; G.time+=0.12; }
                              window.__an=null; render(); const a=window.__an||{}; return {i:a.i, mv:a.mv, x:(camO[0]+pl.x*TS)/DPR, y:(camO[1]+pl.y*TS)/DPR, ts:TS/DPR}; })""" + "(%s)" % json.dumps([k, qi, fi == 4]))
                        fn = '/tmp/_s15.png'
                        page.screenshot(path=fn, clip={'x': a['x'] - a['ts'] * 1.6, 'y': a['y'] - a['ts'] * 2.0, 'width': a['ts'] * 3.6, 'height': a['ts'] * 2.75})
                        tiles.append((Image.open(fn).copy(), ('%s %s' % (a['mv'], a['i'])) if fi < 4 else 'hit + trail'))
                    rows.append((mv, tiles))
                ev("G.pl.swing=null; G.fx=[]; STRIKE_FX.length=0;")
                w, h = rows[0][1][0][0].size; out = Image.new('RGB', (w * 5, (h + 16) * len(rows)), (20, 16, 14)); d = ImageDraw.Draw(out)
                for r, (mv, tiles) in enumerate(rows):
                    for c, (im, lab) in enumerate(tiles):
                        out.paste(im, (c * w, r * (h + 16) + 16)); d.text((c * w + 4, r * (h + 16) + 2), lab, fill=(255, 220, 120))
                name = 'shots/strike15-%s-%s%s.png' % (cls, wb, '' if gk == 'std' else '-' + gk); out.save(name); print('saved', name, out.size)
        ctx.close()

def sweep_shots(b, classes):
    """3.16.1 1A: shots/sweep16-<class>-<weapon>.png for axe, spear and staff: the sweep at 60 fps against nothing, every third frame (the trail pushed at the hit
    as the game does), and shots/sweep16-strip60.png: the warrior's axe sweep, every frame"""
    from PIL import Image, ImageDraw
    for cls in classes:
        ctx, page = boot(b, dpr=3); ready(page, cls); ev = page.evaluate
        ev("window.frame=function(){}; zoneHide(); hideLore&&hideLore(true); $('banner').style.display='none'; $('toasts').style.display='none'; FL.card=null; const z=$('zcard'); if(z) z.hidden=true; G.fog=0; __flat(); input.attack=false; S.auto=false; for(let i=0;i<120;i++){ update(1/60); render(); } FL.iris=0;")
        for wb in ('axe', 'spear', 'staff'):
            ev(GEAR['std'] + " P.equip.weapon=makeItem(10,{base:'%s',rar:1}); recalc(); const A=heroAnim(); if(A) A.hc={};" % wb); page.wait_for_timeout(250)
            qi = SEQ[wb].index('sweep'); tiles = []; every = 1 if (cls == 'warrior' and wb == 'axe') else 3; allt = []
            ev("__flat(); window.__sw={t:0,dur:0.7,hit:false}; G.fx=[];")
            for n in range(0, 46):
                a = ev("""(([qi])=>{ const pl=G.pl; camX=pl.x; camY=pl.y; pl.face=1; pl.fs=1; pl.dir=0; FL.kx=FL.ky=0; STRIKE_FX.length=0; const sw=window.__sw; HERO_AN.sw=sw; HERO_AN.sq=qi; HERO_AN.swT=G.time; HERO_AN.kk=null; pl.swing=sw.t<sw.dur?sw:null;
                      for(const f of G.fx) f.t+=1/60; G.fx=G.fx.filter(f=>f.t<f.dur);
                      if(!sw.hit && sw.t>=sw.dur*0.38){ sw.hit=true; G.fx.push({k:'arc',x:pl.x,y:pl.y,dir:0,arc:G.st.arc*Math.PI/180,r:G.st.range,t:0,dur:0.16,col:'#f1ead8',bas:1}); }
                      window.__an=null; render(); G.time+=1/60; sw.t+=1/60; const a=window.__an||{}; return {i:a.i, mv:a.mv, x:(camO[0]+pl.x*TS)/DPR, y:(camO[1]+pl.y*TS)/DPR, ts:TS/DPR, fx:G.fx.length}; })""" + "(%s)" % json.dumps([qi]))
                if n % every: continue
                fn = '/tmp/_s16.png'; page.screenshot(path=fn, clip={'x': a['x'] - a['ts'] * 1.9, 'y': a['y'] - a['ts'] * 1.9, 'width': a['ts'] * 3.8, 'height': a['ts'] * 2.6})
                tiles.append((Image.open(fn).copy(), '%d %s %s%s' % (n, a['mv'] or '-', a['i'], ' fx' if a['fx'] else '')))
            ev("G.pl.swing=null; G.fx=[];")
            w, h = tiles[0][0].size; cols = 8; rows = -(-len(tiles) // cols); out = Image.new('RGB', (w * cols, (h + 16) * rows), (20, 16, 14)); d = ImageDraw.Draw(out)
            for i, (im, lab) in enumerate(tiles):
                out.paste(im, ((i % cols) * w, (i // cols) * (h + 16) + 16)); d.text(((i % cols) * w + 4, (i // cols) * (h + 16) + 2), lab, fill=(255, 220, 120))
            name = 'shots/sweep16-strip60.png' if every == 1 else 'shots/sweep16-%s-%s.png' % (cls, wb); out.save(name); print('saved', name, out.size)
            if every == 1:
                sub = tiles[::3]; out = Image.new('RGB', (w * cols, (h + 16) * -(-len(sub) // cols)), (20, 16, 14)); d = ImageDraw.Draw(out)
                for i, (im, lab) in enumerate(sub): out.paste(im, ((i % cols) * w, (i // cols) * (h + 16) + 16)); d.text(((i % cols) * w + 4, (i // cols) * (h + 16) + 2), lab, fill=(255, 220, 120))
                out.save('shots/sweep16-%s-%s.png' % (cls, wb))
        ctx.close()

def base(b):
    rec = {}
    for cls in os.environ.get('STRIKE_CLS', 'warrior rogue').split():
        ctx, page = boot(b, 160, 240, 1); ready(page, cls); rec[cls] = combat(page); ctx.close()
        print(cls, {w: (len(v['sw']), round(sum(s['dmg'] for s in v['sw']))) for w, v in rec[cls].items()})
    json.dump({'url': URL, 'version': 'recorded from the 3.14.0 build', 'rec': rec}, open(BASE, 'w'))
    print('saved', BASE)

def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else 'all'
    with sync_playwright() as p:
        b = p.chromium.launch()
        try:
            if mode == 'base': base(b)
            if mode in ('all', 'check', 'full'): checks(b)
            if mode == 'sweep': sweep_shots(b, tuple(sys.argv[2:]) or ('warrior', 'rogue', 'sorcerer', 'conjurer'))
            if mode == 'shots': shots(b, tuple(sys.argv[2:]) or ('warrior', 'rogue', 'sorcerer', 'conjurer'))
        except Exception:
            traceback.print_exc(); fails.append('exception')
        b.close()
    print('FAILED', fails); print('ERRORS', errs[:8]); print('time %.0f s' % (time.time() - T0))
main()
