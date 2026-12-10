# 3.17 Round 2 "Familiars at camp and in the field" (STAGE317.md): eight-way rows, the second attack and the defend row (drawing only: combat equal to 3.16.1),
# the camp routine (walkable floor, perches, depth, taps), the five things to do with a familiar (pet, play, praise, scold, treat), mood, lines, fallbacks.
# usage: python3 test/bond17.py [section ...]   -> checks, one line each ending True/False, then FAILED [...] and ERRORS [...]; shots/bond17-*.png
#        python3 test/bond17.py base           -> (re)record test/bond17-base.json: the familiar combat numbers of the build at BOND_URL (recorded from 3.16.1)
import json, os, sys, time, traceback, math
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
URL = os.environ.get('BOND_URL', 'file:///home/claude/game/web/index.html'); errs = []; fails = []; T0 = time.time()
BASE = 'test/bond17-base.json'
ARGS = sys.argv[1:]; ONLY = set(a for a in ARGS if a != 'base')
def chk(name, ok, extra=''):
    print(name, str(extra).replace('False', 'no').replace('True', 'yes')[:600], bool(ok))
    if not ok: fails.append(name)
KINDS = ['hound', 'rat', 'crow', 'toad', 'fox', 'owl', 'wolf', 'cat', 'beetle', 'drake']
F = r'''
window.__clr = function(){ try{ P.unq=[]; tutHide(); hideTip(); zoneHide(); }catch(e){} $('toasts').innerHTML=''; $('banner').classList.remove('show'); };
window.__fam = function(kind, o){ o=o||{}; const R=mulberry32(o.seed||77); const f=famMake(kind, R, {rar:o.rar, bond:o.bond||1}); if(o.temper) f.temper=o.temper; if(o.traits) f.traits=o.traits.slice(); if(o.coat!==undefined) f.coat=o.coat; f.acc=[(o.acc||[])[0]||null,(o.acc||[])[1]||null]; P.fam.own=P.fam.own.filter(x=>x.id!==f.id); P.fam.own.push(f); if(o.out!==false) P.fam.out=f.id; return f; };
window.__acc = function(type, rar, lines){ return {id:'a'+type+(rar||2), acc:type, rar:rar||2, ilvl:10, lines:(lines||[]).map(k=>[k, FAM_TUNE.line[k]]), name:'Test '+type, tier:1}; };
window.__floor = function(f){ P.maxFloor=Math.max(P.maxFloor,f); P.story.intro=1; if(G.mode!=='dungeon'){ G.mode='dungeon'; } startFloor(f); closeModal&&closeModal(); __clr(); for(const e of G.ens) e.dead=true; G.ens=[]; $('panel').hidden=true; $('hud').hidden=false; $('title').hidden=true; FL.slowT=0; G.stop=0; G.pl.inv=0; return G.map; };
window.__body = function(){ return G.allies.find(a=>a.fam && !a.dead && !a.half) || null; };
window.__flat = function(){
  const m=G.map; for(let y=1;y<m.h-1;y++) for(let x=1;x<m.w-1;x++){ const i=y*m.w+x; if(!m.t[i]){ m.t[i]=1; m.vr[i]=0; } m.seen[i]=1; }
  G.ens=[]; G.props=[]; G.haz=[]; G.lurk=[]; G.items=[]; G.zones=[]; G.projs=[]; G.allies=[]; G.fx=[]; G.shake=0; G.stair=null; G.stop=0;
  const pl=G.pl; pl.x=Math.floor(m.w/2)+0.5; pl.y=Math.floor(m.h/2)+0.5; pl.inv=0; pl.flash=0; pl.swing=null; pl.roll=null; pl.whirl=0; pl.leap=null; updateVis(true);
};
// the familiar's fight, recorded: 30 s (1800 frames at 60 fps, update + render each frame) on a flat floor with three tough skeletons that strike the hero,
// the world's stream and the familiar's own stream seeded. Each kind at bond 5, loyal, no traits, no accessory; the cat also gets one lethal blow (its rescue);
// the hero rolls at 8 s and 20 s (the "dodge" moment). What is kept: every frame the familiar's damage total changed (frame, total), its lunges, its signature
// moments, the hero's life lost, the enemies' life lost, the familiar's place every second.
window.__fcombat = function(kind, seed){
  if (!window.__pl0) { window.frame = function(){}; }
  const mr = Math.random, pn = performance.now; Math.random = mulberry32(seed); famRng = mulberry32(seed ^ 0x5151); performance.now = () => G.time * 1000;   // the camera's zoom reads the clock: a fake one keeps two runs the same
  try {
    P.equip.ring1 = P.equip.ring2 = P.equip.offhand = null; recalc();
    G.time = 50; G.stop = 0; G.shake = 0; G.boss = null; G.mini = null; G.famStat = null; G.famDown = {}; G.famDownMsg = null; G.famHalf = 0;
    FL.p.length = 0; FL.dec.length = 0; FL.lights.length = 0; FL.fps = 60; FL.q = 1; FL.kx = FL.ky = 0; FL.flash = 0; FL.amb = 0; FL.slowT = 0; FL.slowAcc = 0;
    P.fam.own = []; P.fam.cat = 0; const f = __fam(kind, {bond: 5, temper: 'loyal', traits: []});
    __flat(); const pl = G.pl, st = G.st; pl.hp = st.maxHp; pl.face = 1; pl.dir = 0; pl.famShell = 0; pl.famHoot = null; pl.cds = {}; st.dodge = 0; st.block = 0;
    G.famSyncT = 0; famSync(); const a = __body(); a.x = pl.x - 0.8; a.y = pl.y + 0.3; a.sigT = 1.5;
    const ens = [[2.2, 0], [-2.4, 0.6], [0.4, 2.3]].map(([dx, dy]) => { const e = spawnEnemy('skel', pl.x + dx, pl.y + dy, 6, 0); e.aggro = true; e.hp = e.maxHp = 1e9; return e; });
    const out = { dealt: [], lunge: [], sig: [], hurt: 0, enHp: 0, pos: [], saved: 0, shell: [], hoot: [], def: [], rows: {} }; let d0 = 0, l0 = 0, s0 = a.sigT, sh0 = 0, dA;
    input.attack = false; input.mx = input.my = 0;
    for (let i = 0; i < 1800; i++) {
      const low = kind === 'cat' && i >= 900 && i < 1100 && !f.h.saved; if (low) pl.hp = 1;
      if (i === 480 || i === 1200) evade();
      const hp0 = pl.hp;
      update(1 / 60); render();
      if (pl.dead) { out.dead = i; break; }
      out.hurt += Math.max(0, hp0 - pl.hp); if (!low) pl.hp = st.maxHp;
      const b = __body(), D = (G.famStat && G.famStat.dealt) || 0;
      if (Math.abs(D - d0) > 1e-9) { out.dealt.push([i, +D.toFixed(6)]); d0 = D; }
      if (b) { if (b.lunge > l0 + 0.1) out.lunge.push(i); l0 = b.lunge; if (b.sigT > s0 + 0.5) out.sig.push([i, +b.sigT.toFixed(4)]); s0 = b.sigT; if (i % 60 === 0) out.pos.push([+b.x.toFixed(5), +b.y.toFixed(5)]); }
      if ((pl.famShell || 0) > sh0 + 0.01) out.shell.push([i, +pl.famShell.toFixed(4)]); sh0 = pl.famShell || 0;
      if (pl.famHoot && !out.hoot.length) out.hoot.push(i);
      if (b) { if (b.defAt !== dA) { if (b.defAt !== undefined) out.def.push(i); dA = b.defAt; } if (b._fr) out.rows[b._fr] = (out.rows[b._fr] || 0) + 1; }   // 3.17 drawing marks (not in the 3.16.1 record)
    }
    out.enHp = ens.reduce((s, e) => s + (e.maxHp - e.hp), 0); out.enHp = +out.enHp.toFixed(4); out.hurt = +out.hurt.toFixed(4); out.saved = f.h.saved; out.stat = G.famStat ? Object.fromEntries(Object.entries(G.famStat).map(([k, v]) => [k, +v.toFixed(5)])) : null;
    return out;
  } finally { Math.random = mr; performance.now = pn; }
};
0;
'''
def boot(b, w=390, h=844, init='', dpr=1, url=None):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, has_touch=True, is_mobile=True); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e) + ' ' + ' | '.join(str(getattr(e, 'stack', '') or '').split('\n')[1:3])))
    page.add_init_script("window.__noBreak=true; try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1');localStorage.setItem('emberdeep.read1','1')}catch(e){}" + init)
    page.goto(url or URL); page.wait_for_timeout(900); page.evaluate(BOT); page.evaluate(H); page.evaluate(F)
    return ctx, page
def hero(page, origin='warrior', f=8):
    page.click('[data-k="%s"]' % origin); page.wait_for_timeout(400); page.evaluate("Math.random=mulberry32(4242); __hero(%d,'%s'); P.maxFloor=12; P.unl={}; unlockCheck(true); P.unq=[]; Math.random=mulberry32(99)" % (f, origin))
def J(page, js): return json.loads(page.evaluate(js))
def section(name, fn, b):
    if ONLY and name not in ONLY: return
    t = time.time()
    try: fn(b)
    except Exception:
        print('Traceback in section', name); traceback.print_exc(); fails.append('section ' + name)
    print('-- section %s %.0f s' % (name, time.time() - t), flush=True)

def combat_run(b, url=None, keep=False):
    ctx, page = boot(b, url=url); hero(page)
    page.evaluate("Math.random=mulberry32(7); __floor(6)")
    # every kind's painted frames loaded first, so the drawing path is the painted one in every run
    # every kind's painted frames, and the skeletons' and the hero's, loaded first: the first painted draw of a creature takes one Math.random() (animPick's
    # breathing offset), so a sheet landing mid-run would move the world's stream at a different frame each time (that made the 3.16.1 record itself wobble)
    page.evaluate("for(const k of KINDS_FAM) animLoad('fam_'+k); animFor(MON.skel); heroAnim()"); page.wait_for_timeout(2000)
    page.evaluate("animFor(MON.skel); heroAnim()"); page.wait_for_timeout(500)
    # and a whole run first, thrown away, so whatever the fight draws (the floor's own skeleton sheet, the hero's strikes, sparks) is in before the record starts
    page.evaluate("__fcombat('toad', 1)"); page.wait_for_timeout(1500); page.evaluate("__fcombat('hound', 2)"); page.wait_for_timeout(500)
    out = {}
    for k in KINDS:
        out[k] = J(page, "JSON.stringify(__fcombat('%s', %d))" % (k, 1000 + KINDS.index(k)))
    loaded = J(page, "JSON.stringify(KINDS_FAM.filter(k=>ANIMS['fam_'+k]&&ANIMS['fam_'+k].ok))")
    if keep: return out, loaded, ctx, page
    ctx.close(); return out, loaded

def base(b):
    out, loaded = combat_run(b)
    json.dump({'from': URL, 'kinds': out}, open(BASE, 'w'))
    for k, v in out.items(): print(k, 'dealt', v['dealt'][-1] if v['dealt'] else 0, 'lunges', len(v['lunge']), 'sig', len(v['sig']), 'hurt', v['hurt'], 'en', v['enHp'], 'saved', v['saved'], 'shell', len(v['shell']), 'dead', v.get('dead'))
    print('painted frames loaded for', loaded)


# ---------------- the field: eight directions, the second attack, the defend row ----------------
DIRS = [('E', 0), ('SE', 45), ('S', 90), ('SW', 135), ('W', 180), ('NW', 225), ('N', 270), ('NE', 315)]
WANT = {'E': None, 'SE': ('w_se', False), 'S': ('w_s', False), 'SW': ('w_se', True), 'W': None, 'NW': ('w_ne', True), 'N': ('w_n', False), 'NE': ('w_ne', False)}
FIELD = r"""window.__walkDir = function(deg){ FL.p.length=0; FL.lights.length=0; FL.dec.length=0; G.fx=[]; const a=__body(), pl=G.pl; a._b=null; a._a=null; const r=deg*Math.PI/180, dx=Math.cos(r), dy=Math.sin(r); a.x=pl.x+1.2-dx*0.25; a.y=pl.y-dy*0.25; a.lunge=0; a.flash=0; a.defAt=-9;
  for(let i=0;i<10;i++){ a.x+=dx*0.05; a.y+=dy*0.05; G.time+=1/60; render(); } window.__mv={dx,dy,x0:pl.x+1.2-dx*0.25,y0:pl.y-dy*0.25,n:10}; return JSON.stringify({row:a._fr||null, flip:!!a._ffl, f8:a._b&&a._b.f8}); };
// while a direction is shown, the game's own loop keeps it walking that way (the fight's update is held), so the screenshot catches the walk
if(!window.__upd0){ window.__upd0=update; update=function(dt){ if(window.__mv){ const a=__body(); if(a){ const m=__mv; m.n=(m.n+1)%24; if(m.n===0){ a.x=m.x0; a.y=m.y0; if(a._b){ a._b.px=a.x; a._b.py=a.y; } if(a._a){ a._a.px=a.x; a._a.py=a.y; } } a.x+=m.dx*0.05; a.y+=m.dy*0.05; G.time+=dt; } return; } return __upd0(dt); }; }
0"""
def field(b):
    from PIL import Image, ImageDraw
    ctx, page = boot(b, dpr=2); hero(page); page.evaluate(FIELD)
    page.evaluate("Math.random=mulberry32(7); __floor(6); __flat(); for(const k of KINDS_FAM) animLoad('fam_'+k)"); page.wait_for_timeout(1500)
    bad = []; strips = []
    for k in KINDS:
        page.evaluate("P.fam.own=[]; __fam('%s',{bond:5, acc:[__acc('collar',2,['bite'])]}); G.allies=[]; G.famSyncT=0; famSync(); G.paused=true; const a=__body(); a.tt=99; a.tgt=null" % k)
        ext = J(page, "JSON.stringify(famExt(ANIMS['fam_%s']))" % k); crops = []
        for nm, deg in DIRS:
            r = J(page, "__walkDir(%d)" % deg); w = WANT[nm] if ext else None; page.wait_for_timeout(120)
            got = (r['row'], r['flip']) if r['row'] else None
            if got != w and not (w is None and got is None): bad.append((k, nm, r))
            if w is None and r['row']: bad.append((k, nm, r))
            page.screenshot(path='/tmp/_d.png', clip={'x': 135, 'y': 300, 'width': 160, 'height': 150}); crops.append(Image.open('/tmp/_d.png').copy())
        o = Image.new('RGB', (8 * 320, 330), (20, 16, 14)); d = ImageDraw.Draw(o)
        for i, c in enumerate(crops): o.paste(c, (i * 320, 30)); d.text((i * 320 + 8, 8), '%s %s' % (k, DIRS[i][0]), fill=(255, 230, 180))
        o.save('shots/bond17-dir-%s.png' % k)
    page.evaluate("window.__mv=null")
    allext = [k for k in KINDS if json.load(open('art/anim/manifest.json'))['fam_' + k].get('ext')]
    chk('field: eight-way rows for every kind with sheet W (S, N, SE, NE as painted; SW and NW mirrored; E and W the side walk); 3.17.2: all ten have it, the beetle and drake too (%s)' % ', '.join(allext), not bad and len(allext) == len(KINDS), bad)
    # hysteresis: wobbling 5 degrees round the S/SE edge (67.5) does not flicker
    page.evaluate("P.fam.own=[]; __fam('hound',{bond:5}); G.allies=[]; famSync(); const a=__body(); a.tt=99")
    r = J(page, """(()=>{ const a=__body(), pl=G.pl; a._b=null; a._a=null; a.x=pl.x+1; a.y=pl.y; const seen=[]; let ch=0, last;
      for(let i=0;i<120;i++){ const deg=(i<20?90:67.5+((i%6)<3?5:-5))*Math.PI/180; a.x+=Math.cos(deg)*0.04; a.y+=Math.sin(deg)*0.04; G.time+=1/60; render(); const f=a._b.f8; if(i>=20 && last!==undefined && f!==last) ch++; last=f; }
      return JSON.stringify({changes:ch, f8:last}); })()""")
    chk('field: the eight-way facing has the hero\'s hysteresis (a path wobbling round a sector edge does not flicker between rows)', r['changes'] <= 1, r)
    # the second attack alternates; the defend row on the mark; a moment when struck
    r = J(page, """(()=>{ const a=__body(), pl=G.pl, M=ANIMS['fam_hound'].M.acts, rows=[]; a._b=null; a._a=null; a.x=pl.x+1; a.y=pl.y; a.lx=a.x+1; a.ly=a.y; a.defAt=-9;
      for(let s=0;s<4;s++){ a.lunge=0.2; let r=null; for(let i=0;i<8;i++){ a.lunge-=1/60; G.time+=1/60; render(); if(a._fr) r=a._fr; } rows.push(r); for(let i=0;i<40;i++){ a.lunge=0; G.time+=1/60; render(); } }
      a.defAt=G.time; G.time+=0.1; render(); const d=a._fr; for(let i=0;i<40;i++){ G.time+=1/60; render(); } a.flash=0.12; G.time+=1/60; render(); const h=a._fr; a.flash=0; for(let i=0;i<30;i++){ G.time+=1/60; render(); } const after=a._fr;
      return JSON.stringify({rows, d, h, after}); })()""")
    chk('field: strikes alternate the first and the second attack; the defend row plays on its mark and for a moment when struck, then ends', r['rows'] in ([None, 'atk2', None, 'atk2'], ['atk2', None, 'atk2', None]) and r['d'] == 'def' and r['h'] == 'def' and r['after'] is None, r)
    flat = [k for k in KINDS if not json.load(open('art/anim/manifest.json'))['fam_' + k].get('ext')]; fk = flat[0] if flat else 'drake'
    page.evaluate("P.fam.own=[]; __fam('%s',{bond:5}); G.allies=[]; famSync(); const a=__body(); a.tt=99" % fk)
    r = J(page, """(()=>{ const a=__body(), pl=G.pl, rows=[]; a._b=null; a._a=null; a.x=pl.x+1; a.y=pl.y; a.lx=a.x+1; a.ly=a.y;
      for(let s=0;s<2;s++){ a.lunge=0.2; let r=null; for(let i=0;i<8;i++){ a.lunge-=1/60; G.time+=1/60; render(); if(a._fr) r=a._fr; } rows.push(r); for(let i=0;i<40;i++){ a.lunge=0; G.time+=1/60; render(); } }
      a.defAt=G.time; G.time+=0.1; render(); return JSON.stringify({rows, d:a._fr}); })()""")
    if flat: chk('field: a kind without sheet F (%s) keeps its first attack and shows its hit frame as its defend' % fk, r['rows'] == [None, None] and r['d'] == 'hit', r)
    # the drawing takes no random draw of its own: over 600 frames of walking every way, strikes and defends, no Math.random() call comes from famAnimDraw
    # except through animPick's one-time breathing offset (as 3.16.1's animDraw); famFace8, the rows and the overlay take none
    page.evaluate("P.fam.own=[]; __fam('hound',{bond:5, acc:[__acc('collar',2,['bite'])]}); G.allies=[]; famSync(); const a=__body(); a.tt=99")
    r = J(page, """(()=>{ const a=__body(), pl=G.pl, mr=Math.random; let own=0, all=0; a._a=null; a._b=null;
      Math.random=function(){ all++; const s=new Error().stack; if(s.includes('famAnimDraw') && !s.includes('animPick')) own++; return mr(); };
      try{ for(let i=0;i<600;i++){ const r=i/600*12.6; a.x=pl.x+1.2+Math.cos(r)*0.6; a.y=pl.y+Math.sin(r)*0.6; if(i%90===10) a.lunge=0.2; else a.lunge=Math.max(0,(a.lunge||0)-1/60); if(i%150===40) a.defAt=G.time; if(i%200===77) a.flash=0.12; else a.flash=Math.max(0,a.flash-1/60); G.time+=1/60; render(); } }
      finally{ Math.random=mr; } return JSON.stringify({own, rows:a._b&&a._b.n}); })()""")
    chk('field: the familiar\'s drawing (eight-way rows, second attack, defend, overlay) takes no random draw of its own', r['own'] == 0, r)
    # attack and defend pictures for the lead
    for k in ('hound', 'cat', 'crow'):
        page.evaluate("P.fam.own=[]; __fam('%s',{bond:5}); G.allies=[]; famSync(); const a=__body(); a.tt=99; a._b=null; a._a=null; a.x=G.pl.x+1.2; a.y=G.pl.y; a.face=1; a.lx=a.x+1; a.ly=a.y" % k)
        crops = []
        for st in ('a1', 'a2', 'def'):
            if st == 'def': page.evaluate("const a=__body(); a.lunge=0; for(let i=0;i<40;i++){ G.time+=1/60; render(); } a.defAt=G.time; G.time+=0.27; render()")
            else: page.evaluate("const a=__body(); for(let i=0;i<40;i++){ a.lunge=0; G.time+=1/60; render(); } a.lunge=0.2; for(let i=0;i<5;i++){ a.lunge-=1/60; G.time+=1/60; render(); }")
            page.screenshot(path='/tmp/_d.png', clip={'x': 135, 'y': 300, 'width': 160, 'height': 150}); crops.append(Image.open('/tmp/_d.png').copy())
        o = Image.new('RGB', (3 * 320, 300), (20, 16, 14))
        for i, c in enumerate(crops): o.paste(c, (i * 320, 0))
        o.save('shots/bond17-fight-%s.png' % k)
    page.evaluate("G.paused=false"); ctx.close()

# ---------------- camp ----------------
CAMP_SETUP = """P.maxFloor=12; P.unl={}; unlockCheck(true); P.unq=[]; P.story.end=null; const s=P.story; for(const k of ['stone','bell','lantern','record','link']) mtS().ks[k]=1; for(const r of ROLL) s.co[r.id]=7;
  window.__fireNow=undefined; G.mode='dungeon'; enterCamp(); closeModal&&closeModal(); UI.tab='camp'; renderPanel();"""
def camp_boot(b, w=390, h=844, dpr=2, init=''):
    ctx, page = boot(b, w=w, h=h, dpr=dpr, init=init); hero(page); page.evaluate(CAMP_SETUP); page.wait_for_timeout(1500); page.evaluate("renderPanel()"); page.wait_for_timeout(300)
    return ctx, page
def put(page, k, o='{bond:5}'):
    page.evaluate("P.fam.own=[]; __fam('%s',%s); famCampReset(); UI.tab='camp'; renderPanel()" % (k, o)); page.wait_for_timeout(700); page.evaluate("renderPanel()"); page.wait_for_timeout(200)

HOUR = r"""(kind)=>{ famCampStop(); const f=famOut(); famCampInit(f); const out={pts:0, off:[], places:{}, sleeps:0, perch:{}, maxLift:0, ph:{}, line:0, still:0, spots:{}};
  const L=famCampPlaces(kind); let last=null, ph0=FC.ph;
  for(let i=0;i<3600*20;i++){ famCampStep(0.05); out.ph[FC.ph]=(out.ph[FC.ph]||0)+0.05;
    if(FC.ph!==ph0){ if(FC.ph==='sleep'){ out.sleeps++; const k=FC.at.s+(FC.lift>0?'(perch)':''); out.spots[k]=(out.spots[k]||0)+1; } if(FC.ph==='stay'&&FC.at){ out.places[FC.at.w]=(out.places[FC.at.w]||0)+1; if(FC.lift>0) out.perch[FC.at.w]=[+FC.x.toFixed(1),+FC.y.toFixed(1),+FC.lift.toFixed(1)]; } ph0=FC.ph; }
    // the ground track: every point while it walks, except the stretch onto or off a perch (that is a hop or a flight up)
    const seg=FC.ph==='walk'?FC.pts[FC.pi]:null, perchSeg=FC.ph==='walk' && ((FC.pts.length&&FC.pts[FC.pts.length-1][2]>0&&FC.pi>=FC.pts.length-1) || (FC.liftFrom>0&&FC.pi===0));
    if((FC.ph==='walk' && !perchSeg) || ((FC.ph==='stay'||FC.ph==='sleep') && !(FC.lift>0))){ out.pts++; if(!famOnFloor(FC.x,FC.y)) out.off.push([+FC.x.toFixed(1),+FC.y.toFixed(1),FC.ph,FC.at&&FC.at.w]); }
    out.maxLift=Math.max(out.maxLift,FC.lift); }
  out.off=out.off.slice(0,8); out.want=L.map(p=>p.w); return JSON.stringify(out); }"""
def hour(b):
    ctx, page = camp_boot(b)
    bad = []; allp = {}
    for k in KINDS:
        put(page, k)
        r = J(page, "(%s)('%s')" % (HOUR, k)); allp[k] = r
        if r['off'] or not r['pts'] or set(r['places']) != set(r['want']) or r['sleeps'] < 20: bad.append((k, r['off'], r['places'], r['want'], r['sleeps']))
        print('   ', k, 'points', r['pts'], 'places', r['places'], 'naps', r['sleeps'], 'where', r['spots'], 'time asleep %.0f%%' % (100 * r['ph'].get('sleep', 0) / 3600), 'perches', r['perch'])
        fire = sum(v for kk, v in r['spots'].items() if kk.startswith('fire')) / max(1, r['sleeps'])
        if not (0.6 <= fire if k in ('fox', 'drake', 'beetle', 'toad') else fire <= 0.45 if k in ('hound', 'wolf', 'cat', 'rat') else 0.25 <= fire <= 0.75): bad.append((k, 'where it naps', r['spots']))
    chk('camp: over a simulated hour every kind stays on the lit floor (inside the walkable outline, off the fire pit and where the people stand, asleep too), visits each of its places and naps, by the fire or at the feet as its kind prefers (fox, drake, beetle, toad mostly by the fire; hound, wolf, cat, rat mostly at the feet; crow and owl either)', not bad, bad)
    r = J(page, """JSON.stringify((()=>{ const bad=[]; for(const [a,b] of FAM_EDGE){ for(const k of KINDS_FAM){ const p=famNodeAt(k,a), q=famNodeAt(k,b); for(let t=0;t<=1;t+=0.02){ const x=p[0]+(q[0]-p[0])*t, y=p[1]+(q[1]-p[1])*t; if(!famOnFloor(x,y)){ bad.push([k,a,b,+x.toFixed(1),+y.toFixed(1)]); break; } } } } return bad.slice(0,6); })())""")
    chk('camp: every walk between waypoints stays on the floor (sampled every 2%)', not r, r)
    r = J(page, """JSON.stringify((()=>{ const bad=[]; for(const k of KINDS_FAM) for(const s of ['fire','feet']){ const sp=famSleepSpot(k,s), q=FAM_NODE[sp.via]; for(let t=0;t<=1;t+=0.02){ const x=q[0]+(sp.x-q[0])*t, y=q[1]+(sp.y-q[1])*t; if(!famOnFloor(x,y) && !(sp.lift>0)){ bad.push([k,s,+x.toFixed(1),+y.toFixed(1)]); break; } } } return bad; })())""")
    chk('camp: the walk from each sleep spot\'s approach node to the spot stays on the floor (every kind, both spots; the flight up to a perch, as the hour above, is not a floor walk)', not r, r)
    ctx.close()

# each kind at each of its places, and where its body sits against the plates' labels, keepsakes and candles
GEOM = r"""(()=>{ const sc=FCD.sc, S=sc.getBoundingClientRect(), B=famCampBody(), box=[S.left+B.fx-B.hw, S.top+B.top, S.left+B.fx+B.hw, S.top+B.fy]; const R=e=>{ const q=e.getBoundingClientRect(); return [q.left,q.top,q.right,q.bottom]; };
  const ov=(a,q)=>Math.max(0,Math.min(a[2],q[2])-Math.max(a[0],q[0]))*Math.max(0,Math.min(a[3],q[3])-Math.max(a[1],q[1])), area=(box[2]-box[0])*(box[3]-box[1]), o={};
  for(const e of sc.querySelectorAll('.spot')){ const v=ov(box,R(e.querySelector('span')))/area; if(v>0.01) o['plate '+e.getAttribute('aria-label').split(',')[0]]=+v.toFixed(2); }
  for(const e of sc.querySelectorAll('.keepimg')){ const v=ov(box,R(e))/area; if(v>0.01) o['keepsake '+e.dataset.id]=+v.toFixed(2); }
  sc.querySelectorAll('.ccandle').forEach((e,j)=>{ const v=ov(box,R(e))/area; if(v>0.01) o['candle '+j]=+v.toFixed(2); });
  return JSON.stringify({box:box.map(Math.round), on:o, z:FCD.z, x:FC.x, y:FC.y, lift:FC.lift, at:FC.at&&FC.at.w, sc:[S.left,S.top,S.width,S.height]}); })()"""
# asleep at a spot (s: 'fire' or 'feet'), drawn; returns where its body is on the page
LIE = r"""(s)=>{ famRowClose(); famCampStop(); famCampLie(famSleepSpot(FC.kind, s)); FC.ph='sleep'; FC.t=0; FC.dur=1e9; FC.act=null; FC.hold=0; famCampDraw(); const S=FCD.sc.getBoundingClientRect(), B=famCampBody();
  return JSON.stringify({cx:S.left+B.fx, cy:S.top+(B.top+B.fy)/2, x:FC.x, y:FC.y, lift:FC.lift, s:FC.at.s}); }"""
GOTO = r"""(w)=>{ famCampStop(); FC.ph='sleep'; FC.t=0; FC.dur=0.01; FC.plan=[]; let guard=0; const want=famCampPlaces(FC.kind).find(p=>p.w===w);
  while(guard++<40000){ famCampStep(1/30); if(FC.ph==='wake'){ FC.plan=[want,{w:'sleep'}]; } if(FC.ph==='stay' && FC.at && FC.at.w===w) break; if(FC.ph==='stay') FC.t=FC.dur; }
  FC.t=0.5; famCampDraw(); return FC.at&&FC.at.w; }"""
def places(b):
    from PIL import Image
    ctx, page = camp_boot(b)
    over = []; z = {}
    for k in KINDS:
        put(page, k)
        for w in J(page, "JSON.stringify(famCampPlaces('%s').map(p=>p.w))" % k):
            got = page.evaluate("(%s)('%s')" % (GOTO, w)); page.wait_for_timeout(120)
            g = J(page, GEOM); z[k + ':' + w] = g['z']
            if any(v > 0.125 for v in g['on'].values()) or sum(g['on'].values()) > 0.25: over.append((k, w, g['on']))
            S = g['sc']; cx = S[0] + S[2] * g['x'] / 100; cy = S[1] + S[3] * (g['y'] - g['lift']) / 100
            page.screenshot(path='shots/bond17-camp-%s-%s.png' % (k, w), clip={'x': max(0, min(390 - 200, cx - 100)), 'y': max(0, cy - 120), 'width': 200, 'height': 160})
        # asleep at each spot, for the record (3.17.1: no bed)
        for s_ in ('fire', 'feet'):
            q = J(page, "(%s)('%s')" % (LIE, s_)); page.wait_for_timeout(300)
            page.screenshot(path='shots/bond17-sleep-%s-%s.png' % (k, s_), clip={'x': max(0, min(150, q['cx'] - 120)), 'y': max(0, q['cy'] - 95), 'width': 240, 'height': 150})
    chk('camp: at each of its places no kind stands with more than an eighth of its body box under any one plate\'s label, keepsake or candle (a quarter all told; the box is the body\'s rectangle, so this overstates)', not over, over)
    print('    drawing order at each place (1 behind a nearer person, 2 in front):', z)
    # the whole camp: the hound sitting by the fire, asleep at the hero's feet, asleep by the fire
    put(page, 'hound'); page.evaluate("(%s)('fire')" % GOTO); page.wait_for_timeout(300); page.screenshot(path='shots/bond17-camp.png', clip={'x': 0, 'y': 0, 'width': 390, 'height': 560})
    for s_ in ('feet', 'fire'): page.evaluate("(%s)('%s')" % (LIE, s_)); page.wait_for_timeout(300); page.screenshot(path='shots/bond17-sleep-camp-%s.png' % s_, clip={'x': 0, 'y': 0, 'width': 390, 'height': 560})
    ctx.close()

def perch(b):
    ctx, page = camp_boot(b)
    out = {}
    for k, w, who in (('crow', 'merrow', 'merrow'), ('crow', 'lectern', None), ('crow', 'lucky', 'lucky'), ('owl', 'merrow', None), ('owl', 'lectern', None), ('owl', 'dagna', None), ('rat', 'stall', None), ('rat', 'lucky', 'lucky'), ('cat', 'stash', None)):
        put(page, k); page.evaluate("(%s)('%s')" % (GOTO, w)); page.wait_for_timeout(100)
        g = J(page, GEOM); r = J(page, "JSON.stringify({fig:%s, lift:FC.lift, x:FC.x, y:FC.y, z:FCD.z})" % ("campFig('%s')" % who if who else 'null'))
        fy = r['y'] - r['lift']
        if who:
            f = r['fig']; w2 = f['fig'] * 0.3 / (720 / 680)
            ok = abs(r['x'] - f['x']) <= w2 + 2.5 and f['y'] - f['fig'] <= fy <= f['y'] and r['z'] == 2
        else: ok = r['lift'] > 0 and r['z'] == (1 if (k, w) == ('owl', 'dagna') else 2)   # the anvil stands behind Dagna: the owl on its horn is drawn behind her
        out[k + ':' + w] = (ok, round(r['x'], 1), round(fy, 1), r['z'])
    hand = {'crow:lectern': (74, 86, 52, 62), 'owl:lectern': (74, 86, 52, 62), 'owl:merrow': (62.5, 67, 22, 38), 'owl:dagna': (6, 14, 32, 37), 'rat:stall': (84, 94, 33, 40), 'cat:stash': (5, 24, 52, 57)}   # the book's page, the stall's post top, the anvil's horn, the crate top, the chest lid (% of the painting, by eye)
    for key, (x0, x1, y0, y1) in hand.items():
        v = out[key]; out[key] = (v[0] and x0 <= v[1] <= x1 and y0 <= v[2] <= y1,) + v[1:]
    chk('camp: perches sit on the thing: the crow on Merrow\'s shoulder and the book, the owl on the stall post, the book and the anvil horn (behind Dagna, as the anvil is), the rat on the crates and Lucky\'s crate, the cat on the chest lid; in front of the person on a shoulder', all(v[0] for v in out.values()), out)
    ctx.close()

# taps on everything else with the familiar parked on top of it
TAPSPY = """window.__tapped=[]; document.addEventListener('click', e=>{ const t=e.target.closest&&e.target.closest('[data-act]'); __tapped.push(t?t.dataset.act+(t.dataset.t?':'+t.dataset.t:'')+(t.dataset.id?':'+t.dataset.id:''):(e.target.className||e.target.tagName)); }, true); 0"""
PARK = r"""(sel, j)=>{ const sc=FCD.sc, S=sc.getBoundingClientRect(); let e=sc.querySelectorAll(sel)[j]; if(!e) return null; const t=e.matches('.spot')?e.querySelector('span'):e, q=t.getBoundingClientRect(), cx=(q.left+q.right)/2, cy=(q.top+q.bottom)/2;
  famCampStop(); FC.ph='stay'; FC.t=0; FC.dur=1e9; FC.lift=0; FC.hold=0; FC.act=null; FC.pose=['rest',0]; FC.x=(cx-S.left)/S.width*100;
  const s=famCampStand(60); FC.y=(cy-S.top)/S.height*100; for(let i=0;i<4;i++){ const B=famCampBody(); FC.y+=((cy-S.top)-(B.top+B.fy)/2)/S.height*100; }
  famCampDraw(); const B=famCampBody(); const cover=cx>=S.left+B.fx-B.hw && cx<=S.left+B.fx+B.hw && cy>=S.top+B.top && cy<=S.top+B.fy;
  return JSON.stringify({cx,cy,cover,act:e.dataset.act||null, z:FCD.z}); }"""
def taps(b):
    ctx, page = camp_boot(b); page.evaluate(TAPSPY)
    bad = []; n = 0
    for k in ('hound', 'crow', 'rat'):
        put(page, k)
        for fire in ('lit', 'low'):
            page.evaluate("window.__fireNow=Date.now()+%d; P.story.fr.t=Date.now(); UI.tab='camp'; renderPanel()" % (0 if fire == 'lit' else 3600e3)); page.wait_for_timeout(200)
            for sel, cnt in (('.spot', 8), ('.keeps', 5), ('.ccandle', 9), ('.ffeed', 1), ('.speech', 1)):
                for j in range(cnt):
                    for who in ((['dagna', 'merrow', 'lucky'] if sel == '.speech' else [None])):
                        if who: page.evaluate("P.story.cv.cur={who:'%s', id:(campLines().find(L=>L.who==='%s')||{}).id, x:[]}; UI.tab='camp'; renderPanel()" % (who, who)); page.wait_for_timeout(80)
                        r = page.evaluate("(%s)('%s', %d)" % (PARK, sel, j))
                        if not r: continue
                        r = json.loads(r); page.evaluate("__tapped=[]"); page.mouse.click(r['cx'], r['cy']); page.wait_for_timeout(60)
                        st = J(page, "JSON.stringify({row:FCD.rowOpen, tapped:__tapped, tab:UI.tab, modal:UI.modal&&UI.modal.kind})"); n += 1
                        want_act = r['act']
                        ok = not st['row'] and r['cover'] and (want_act is None or (st['tapped'] and st['tapped'][0].startswith(want_act)))
                        if not ok: bad.append((k, fire, sel, j, who, r, st))
                        page.evaluate("closeModal&&closeModal(); FCD.rowOpen=false; $('toasts').innerHTML=''; UI.tab='camp'; renderPanel(); $('pbody').scrollTop=0"); page.wait_for_timeout(60)
                        if fire == 'low' and sel == '.ffeed': page.evaluate("window.__fireNow=Date.now()+3600e3; P.story.fr.t=Date.now(); renderPanel()")
    chk('camp: with the familiar parked on top of each plate, keepsake, candle, the fire (low) and each person\'s speech mark (and Lucky), a tap there still lands on it and never opens the familiar\'s row (%d taps)' % n, not bad, bad[:6])
    # and a tap on the familiar itself, on open floor, opens the row; on its bed (asleep), the old button opens it too
    put(page, 'hound'); page.evaluate("window.__fireNow=undefined; P.story.fr.t=Date.now(); renderPanel()"); page.evaluate("(%s)('stash')" % GOTO)
    r = J(page, "(()=>{ const S=FCD.sc.getBoundingClientRect(), B=famCampBody(); return JSON.stringify({x:S.left+B.fx, y:S.top+(B.top+B.fy)/2}); })()")
    page.mouse.click(r['x'], r['y']); page.wait_for_timeout(80); o1 = J(page, "JSON.stringify({row:FCD.rowOpen, held:FC.hold, tab:UI.tab, sc:!!FCD.sc, tapped:window.__tapped})")
    q = J(page, "(()=>{ const r=FCD.sc.getBoundingClientRect(); return JSON.stringify([r.left+12, r.top+r.height*0.2]); })()"); page.mouse.click(q[0], q[1]); page.wait_for_timeout(80); o2 = J(page, "JSON.stringify({row:FCD.rowOpen, held:FC.hold})")
    q = J(page, "(%s)('feet')" % LIE); page.mouse.click(q['cx'], q['cy']); page.wait_for_timeout(80); o3 = J(page, "JSON.stringify({row:FCD.rowOpen, ph:FC.ph})")
    page.evaluate("famRowClose()")
    chk('camp: a tap on the familiar opens its row (in front of the chest: over the Stash plate\'s button but not its label) (it holds still while the row is open); a tap elsewhere closes it; asleep, a tap on it opens it too (it stays asleep)', o1['row'] and o1['held'] and not o2['row'] and not o2['held'] and o3['row'] and o3['ph'] == 'sleep', [o1, o2, o3])
    ctx.close()

# the row at 375 x 667: readable, tappable, clear of the familiar; each action's frame for every kind
def row(b):
    from PIL import Image, ImageDraw
    ctx, page = camp_boot(b, w=375, h=667, dpr=2)
    bad = []
    for k in KINDS:
        put(page, k)
        for w in J(page, "JSON.stringify(famCampPlaces('%s').map(p=>p.w))" % k)[:3]:
            page.evaluate("(%s)('%s')" % (GOTO, w)); page.evaluate("famRowOpen()"); page.wait_for_timeout(60)
            r = J(page, """(()=>{ const R=e=>e.getBoundingClientRect(), rw=R(FCD.row), S=FCD.sc.getBoundingClientRect(), B=famCampBody(), body=[S.left+B.fx-B.hw, S.top+B.top, S.left+B.fx+B.hw, S.top+B.fy];
              const bs=[...FCD.row.querySelectorAll('button')].map(b=>{ const q=R(b); return {w:Math.round(q.width), h:Math.round(q.height), own:document.elementFromPoint((q.left+q.right)/2,(q.top+q.bottom)/2)===b||b.contains(document.elementFromPoint((q.left+q.right)/2,(q.top+q.bottom)/2)), fs:parseFloat(getComputedStyle(b).fontSize)}; });
              const ov=Math.max(0,Math.min(rw.right,body[2])-Math.max(rw.left,body[0]))*Math.max(0,Math.min(rw.bottom,body[3])-Math.max(rw.top,body[1]));
              return JSON.stringify({bs, inView: rw.left>=0 && rw.right<=innerWidth && rw.top>=0 && rw.bottom<=innerHeight, overBody:+(ov/((body[2]-body[0])*(body[3]-body[1]))).toFixed(2), row:[rw.left,rw.top,rw.right,rw.bottom].map(Math.round)}); })()""")
            five = r['bs'][:5]; six = r['bs'][5]
            if not (all(q['w'] >= 44 and q['h'] >= 44 and q['own'] and q['fs'] >= 12 for q in five) and six['w'] >= 36 and six['own'] and r['inView'] and r['overBody'] <= 0.05): bad.append((k, w, r))
            if k == 'hound' and w == 'stash': page.screenshot(path='shots/bond17-row.png', clip={'x': 0, 'y': 40, 'width': 375, 'height': 420})
            if k == 'owl' and w == 'merrow': page.screenshot(path='shots/bond17-row-high.png', clip={'x': 0, 'y': 40, 'width': 375, 'height': 420})
            page.evaluate("famRowClose()")
    chk('camp at 375x667: the row\'s five buttons are 44 px or more with 12 px words, the sixth (to the Familiar screen) 36 px or more, each takes its own tap, all on screen, and it never covers the familiar (at each place of every kind)', not bad, bad[:4])
    # each action's frame, every kind (the right animal, the right mood)
    page.evaluate("window.__fireNow=undefined; P.gold=1e6")
    for k in KINDS:
        put(page, k); page.evaluate("(%s)('%s')" % (GOTO, MOODAT[k]))
        crops = []
        for a in ('pet', 'play', 'praise', 'scold', 'treat'):
            page.evaluate("P.fam.bd.did={}; P.fam.bd.xp=0; famCampAct('%s', true); famCampDraw()" % a); page.wait_for_timeout(60)
            S = J(page, "(()=>{ const S=FCD.sc.getBoundingClientRect(), B=famCampBody(); return JSON.stringify([S.left+B.fx, S.top+(B.top+B.fy)/2]); })()")
            page.screenshot(path='/tmp/_m.png', clip={'x': max(0, min(375 - 80, S[0] - 40)), 'y': max(0, S[1] - 40), 'width': 80, 'height': 66}); crops.append(Image.open('/tmp/_m.png').copy().resize((320, 264)))
        o = Image.new('RGB', (5 * 324, 292), (20, 16, 14)); d = ImageDraw.Draw(o)
        for i, c in enumerate(crops): o.paste(c, (i * 324, 26)); d.text((i * 324 + 6, 6), ('%s ' % k) + ['pet: delighted', 'play: play bow', 'praise: proud', 'scold: ashamed', 'treat: eating'][i], fill=(255, 230, 180))
        o.save('shots/bond17-mood-%s.png' % k); page.evaluate("FC.act=null")
    ctx.close()

# the rules of the five actions
def acts(b):
    ctx, page = camp_boot(b); put(page, 'hound'); page.evaluate("window.__snd=[]; SNDS.spy=(id)=>__snd.push(id)")
    f = lambda js: J(page, js)
    r = f("""(()=>{ const B=P.fam.bd, fm=famOut(); B.did={}; B.xp=0; fm.xp=6; fm.bond=4; const x0=fm.xp; const a=famDo('pet'), b=famDo('pet'); return JSON.stringify({a:a.xp, b:b.xp, gained:+(fm.xp-x0).toFixed(3), line:a.line===FAM_ACT.hound.pet.split('{name}').join(fm.name)}); })()""")
    chk('pet: any time; only the first of a visit gives a little bond xp (0.05 of a floor); the kind\'s line with its name', r['a'] == 0.05 and r['b'] == 0 and r['gained'] == 0.05 and r['line'], r)
    r = f("""(()=>{ const B=P.fam.bd, fm=famOut(); const a=famDo('play'), b=famDo('play'); return JSON.stringify({a:a.xp, once:!!b.once, line:b.line===FAM_BOND_TXT.once.split('{name}').join(fm.name), mood:famMood(fm)}); })()""")
    chk('play: once a visit (0.12), then "has had enough of that for now"; mood Happy', r['a'] == 0.12 and r['once'] and r['line'] and r['mood'] == 'happy', r)
    r = f("""(()=>{ const B=P.fam.bd, fm=famOut(); P.gold=5; const c=famTreatCost(), n=famDo('treat'); P.gold=c+7; const a=famDo('treat'), b=famDo('treat'); return JSON.stringify({c, n:!!n.noGold, nline:n.line===FAM_BOND_TXT.noGold, a:a.xp, cost:a.cost, left:P.gold, once:!!b.once, btn:FAM_BOND_TXT.treatCost.replace('{n}',c)}); })()""")
    chk('treat: costs about a tenth of a floor\'s gold at the deepest floor (floor 12: %s); none without the gold ("nothing it wants"); once a visit (0.15)' % r['c'], r['c'] == 135 and r['n'] and r['nline'] and r['a'] == 0.15 and r['cost'] == 135 and r['left'] == 7 and r['once'], r)
    r = f("""(()=>{ const B=P.fam.bd, fm=famOut(); const a=famDo('praise'); B.sv[fm.id]=fm.h.saved; fm.h.saved++; const b=famDo('praise'), c=famDo('praise'); return JSON.stringify({a:a.xp, as:!!a.saved, b:b.xp, bs:b.saved, c:c.xp, xp:B.xp}); })()""")
    chk('praise: cosmetic unless it saved you on the last descent; then "saved your life down there" and the most xp, once; the visit\'s total capped at half a floor', r['a'] == 0 and not r['as'] and r['bs'] and r['b'] == 0.18 and r['c'] == 0 and abs(r['xp'] - 0.5) < 1e-9, r)
    r = f("""(()=>{ const B=P.fam.bd, fm=famOut(); B.did={}; B.xp=0.45; P.gold=1e4; const a=famDo('treat'); return JSON.stringify({a:a.xp, xp:B.xp}); })()""")
    chk('the cap: a visit\'s actions give at most half a floor of bond xp in all', abs(r['a'] - 0.05) < 1e-9 and abs(r['xp'] - 0.5) < 1e-9, r)
    r = f("""(()=>{ const fm=famOut(); famDo('scold'); const s1=famMood(fm), card1=(UI.tab='fam', TABS.fam()); famDo('pet'); const s2=famMood(fm); famDo('scold'); P.fam.bd.did.treat=0; P.gold=1e4; famDo('treat'); const s3=famMood(fm); return JSON.stringify({s1,s2,s3, shown:card1.includes(FAM_MOOD.sulking[0])}); })()""")
    chk('scold: Sulking (shown on the Familiar screen) until the next pet (Content) or treat (Happy); no penalty', r['s1'] == 'sulking' and r['s2'] == 'content' and r['s3'] == 'happy' and r['shown'], r)
    r = f("""(()=>{ const fm=famOut(), B=P.fam.bd; B.mood[fm.id]='happy'; const T=FAM_TUNE.K.hound.cd; const c0=famCd(fm,T); rcStart(); G.mode='dungeon'; const c1=famCd(fm,T), m1=famMood(fm); famBondFloor(); const c1b=famCd(fm,T); famBondFloor(); const c2=famCd(fm,T), m2=famMood(fm); G.mode='camp';
      B.mood[fm.id]='content'; rcStart(); G.mode='dungeon'; famBondFloor(); const c3=famCd(fm,T); G.mode='camp'; return JSON.stringify({r1:+(c1/c0).toFixed(4), r1b:+(c1b/c0).toFixed(4), r2:+(c2/c0).toFixed(4), r3:+(c3/c0).toFixed(4), m1, m2}); })()""")
    chk('mood: Happy makes the signature come back 5% sooner on the next descent\'s first floor only, then Content; Content changes nothing', r['r1b'] == 0.95 and r['r2'] == 1 and r['r3'] == 1 and r['m1'] == 'happy' and r['m2'] == 'content', r)
    r = f("""(()=>{ const B=P.fam.bd, v0=B.v; B.did={pet:1,play:1}; G.mode='dungeon'; enterCamp(); closeModal&&closeModal(); const v1=B.v, d1=Object.keys(B.did).length; B.did={play:1}; G.mode='title'; enterCamp(); closeModal&&closeModal(); return JSON.stringify({v0, v1, d1, v2:B.v, d2:Object.keys(B.did).length}); })()""")
    chk('visits: coming up from a descent is a new visit (the once-a-visit actions open again); a reload at camp is the same visit', r['v1'] == r['v0'] + 1 and r['d1'] == 0 and r['v2'] == r['v1'] and r['d2'] == 1, r)
    page.evaluate("UI.tab='camp'; renderPanel(); __snd=[]"); page.wait_for_timeout(300); page.evaluate("(%s)('stash')" % GOTO)
    page.evaluate("P.fam.bd.did={}; P.fam.bd.xp=0; famRowOpen()"); page.click('.famrow5 [data-a="pet"]'); page.wait_for_timeout(150)
    r = f("JSON.stringify({act:FC.act, say:!!document.querySelector('.famsay'), text:(document.querySelector('.famsay')||{}).textContent, fx:!!document.querySelector('.famfx'), snd:__snd.filter(s=>s.startsWith('f.')), row:FCD.rowOpen})")
    page.screenshot(path='shots/bond17-said.png', clip={'x': 0, 'y': 40, 'width': 390, 'height': 440})
    chk('choosing one: the pose for about 2 s, the kind\'s line by it, warm motes, the kind\'s call; the row closes', r['act'] == 'pet' and r['say'] and r['fx'] and 'f.hound' in r['snd'] and not r['row'] and FAMACT_HOUND_PET in (r['text'] or ''), r)
    page.wait_for_timeout(2300); r = f("JSON.stringify({act:FC.act})"); chk('the pose ends after about 2 s', r['act'] is None, r)
    # every kind's every line comes out as written
    r = f("""JSON.stringify(KINDS_FAM.flatMap(k=>Object.keys(FAM_ACT_NAMES).filter(a=>{ P.fam.own=[]; const fm=__fam(k,{bond:3}); P.fam.bd.did={}; P.fam.bd.xp=0; P.fam.bd.sv={}; P.gold=1e6; const r=famDo(a); return !r || r.line!==FAM_ACT[k][a].split('{name}').join(fm.name); }).map(a=>k+':'+a)))""")
    chk('every kind\'s five lines come out as written, with its name', r == [], r)
    ctx.close()
FAMACT_HOUND_PET = 'leans on your leg'
MOODAT = {'hound': 'stash', 'rat': 'pack', 'crow': 'lucky', 'toad': 'stair', 'fox': 'pack', 'owl': 'lectern', 'wolf': 'pack', 'cat': 'lucky', 'beetle': 'forge', 'drake': 'forge'}

# the camp line: now and then, at most once a visit, never again for 6 visits; at the top of "At the fire"
def lines(b):
    ctx, page = camp_boot(b); put(page, 'hound')
    r = J(page, r"""(()=>{ const B=P.fam.bd, shown=[], per=[]; for(let v=0; v<60; v++){ B.v++; B.did={}; B.xp=0; let n=0; famCampInit(famOut()); for(let i=0;i<20*600;i++){ famCampStep(0.05); if(famCampLineNew){ famCampLineNew=0; n++; shown.push([B.v, B.cur.t]); } } per.push(n); }
      const by={}; for(const [v,t] of shown){ (by[t]=by[t]||[]).push(v); } let gap=99; for(const t in by){ const L=by[t]; for(let i=1;i<L.length;i++) gap=Math.min(gap, L[i]-L[i-1]); }
      return JSON.stringify({visits:60, lines:shown.length, most:Math.max(...per), gap, kinds:Object.keys(by).length}); })()""")
    chk('camp lines: now and then (%d in 60 visits of 10 minutes), at most one a visit, the same line not again within 6 visits' % r['lines'], 0 < r['lines'] < 60 and r['most'] <= 1 and r['gap'] > 6, r)
    page.evaluate("const B=P.fam.bd; B.cur={v:B.v, t:FAM_CAMP.hound[0][1].split('{name}').join(famOut().name)}; renderPanel()"); page.wait_for_timeout(200)
    r = J(page, "JSON.stringify({first:(()=>{ const a=$('atFire'); if(!a) return null; const k=a.querySelector('.kick'); return k&&k.nextElementSibling&&k.nextElementSibling.className; })(), style:getComputedStyle(document.querySelector('.famline')).fontStyle})")
    chk('camp lines: shown as a small italic line at the top of "At the fire"', r['first'] == 'famline' and r['style'] == 'italic', r)
    page.evaluate("$('atFire').scrollIntoView({block:'center'})"); page.wait_for_timeout(300); page.locator('#atFire').screenshot(path='shots/bond17-line.png')
    page.evaluate("const B=P.fam.bd; B.v++; renderPanel()"); r = J(page, "JSON.stringify({gone:!document.querySelector('.famline')})"); chk('camp lines: gone on the next visit', r['gone'], r)
    ctx.close()

# reduced motion, coals, a hidden page or tab; what it costs
def still(b):
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, reduced_motion='reduce', has_touch=True, is_mobile=True); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
    page.add_init_script("window.__noBreak=true; try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1');localStorage.setItem('emberdeep.read1','1')}catch(e){}")
    page.goto(URL); page.wait_for_timeout(900); page.evaluate(BOT); page.evaluate(H); page.evaluate(F); hero(page); page.evaluate(CAMP_SETUP); page.wait_for_timeout(1200); put(page, 'fox')
    r = J(page, "(()=>{ const x0=FC.x, y0=FC.y, s0=FC.at&&FC.at.s; const fr=new Set(); for(let i=0;i<20*600;i++){ famCampStep(0.05); if(i%10===0){ famCampDraw(); fr.add(FCD.fi); } } return JSON.stringify({ph:FC.ph, moved:FC.x!==x0||FC.y!==y0, s:FC.at&&FC.at.s, s0, cls:FCD.el.className, anim:getComputedStyle(FCD.pic).animationName, frames:[...fr]}); })()")
    chk('reduced motion: it stays asleep where it lay down on arrival (ten minutes), with no breathing movement (no CSS breath, and its painted asleep frame held: 3.17.2)', r['ph'] == 'sleep' and not r['moved'] and r['s'] == r['s0'] and r['anim'] == 'none' and r['frames'] == [48], r)
    ctx.close()
    ctx, page = camp_boot(b, dpr=1); out = {}
    for k in ('fox', 'hound', 'owl'):
        put(page, k)
        for start in ('stay', 'feet'):
            js = "FC.ph='stay'; FC.x=30; FC.y=60; FC.at=null;" if start == 'stay' else "famCampLie(famSleepSpot(FC.kind,'feet')); FC.ph='sleep'; FC.dur=1e9;"
            out[k + ':' + start] = J(page, "(()=>{ famCampStop(); window.__fireNow=Date.now()+10*3600e3; P.story.fr.t=Date.now(); renderPanel(); famCampStop(); %s for(let i=0;i<20*120;i++) famCampStep(0.05); const r={ph:FC.ph, s:FC.at&&FC.at.s, lift:FC.lift, x:+FC.x.toFixed(1), y:+FC.y.toFixed(1)}; window.__fireNow=undefined; P.story.fr.t=Date.now(); renderPanel(); return JSON.stringify(r); })()" % js)
    chk('coals: it sleeps by the fire pit (on the ground, even the owl) while the fire is down to coals, whether it was about or asleep at the feet', all(v['ph'] == 'sleep' and v['s'] == 'fire' and v['lift'] == 0 for v in out.values()), out)
    put(page, 'fox')
    # the loop: counted callbacks and style writes for 3 s asleep, 3 s walking; nothing with another tab or a hidden page
    page.evaluate("""window.__cb=0; window.__wr=0; const _raf=window.requestAnimationFrame; window.requestAnimationFrame=function(fn){ return _raf(t=>{ if(String(fn).includes('famCampLoop')||fn===famCampLoop) __cb++; fn(t); }); };
      window.__obs=()=>{ if(window.__mo) __mo.disconnect(); window.__mo=new MutationObserver(m=>{ __wr+=m.length; }); __mo.observe(document.querySelector('.campscene'), {attributes:true, subtree:true, attributeFilter:['style','class']}); }; 0""")
    page.evaluate("famCampStop(); FC.ph='sleep'; FC.t=0; FC.dur=1e9; famCampStart()"); page.evaluate("__obs(); __cb=0; __wr=0"); page.wait_for_timeout(3000); a = J(page, "JSON.stringify({cb:__cb, wr:__wr})")
    page.evaluate("famCampStop(); FC.ph='sleep'; FC.t=0; FC.dur=0.01; famCampStart()"); page.wait_for_timeout(1500); page.evaluate("__obs(); __cb=0; __wr=0"); page.wait_for_timeout(3000); w = J(page, "JSON.stringify({cb:__cb, wr:__wr, ph:FC.ph})")
    page.evaluate("UI.tab='bag'; renderPanel(); __cb=0; __wr=0"); page.wait_for_timeout(1500); t = J(page, "JSON.stringify({cb:__cb, run:FCD.run})")
    page.evaluate("UI.tab='camp'; renderPanel()"); page.wait_for_timeout(300)
    page.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}); document.dispatchEvent(new Event('visibilitychange')); __cb=0"); page.wait_for_timeout(1500); hdn = J(page, "JSON.stringify({cb:__cb, run:FCD.run})")
    page.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>false}); document.dispatchEvent(new Event('visibilitychange'))"); page.wait_for_timeout(300); back = J(page, "JSON.stringify({run:FCD.run})")
    chk('low power: asleep it wakes about once a second (%s in 3 s, %s style writes); walking it moves one element by transform each frame (%s callbacks, %s style writes in 3 s); nothing runs on another tab (%d callbacks) or a hidden page (%d); it starts again when shown' % (a['cb'], a['wr'], w['cb'], w['wr'], t['cb'], hdn['cb']),
        a['cb'] <= 4 and a['wr'] <= 2 and w['cb'] > 30 and 0 < w['wr'] <= 2 * w['cb'] + 10 and t['cb'] == 0 and not t['run'] and hdn['cb'] == 0 and not hdn['run'] and back['run'], [a, w, t, hdn, back])
    ctx.close()

def ends(b):
    ctx, page = camp_boot(b, dpr=1); put(page, 'owl'); out = []
    for end in (None, 'carry', 'keep', 'kindle'):
        for fire in ('lit', 'low'):
            page.evaluate("P.story.end=%s; window.__fireNow=Date.now()+%d; P.story.fr.t=Date.now(); UI.tab='camp'; renderPanel()" % (json.dumps(end), 0 if fire == 'lit' else 3600e3)); page.wait_for_timeout(150)
            r = page.evaluate("(%s)('merrow')" % GOTO); g = J(page, "JSON.stringify({el:!!(FCD.el&&FCD.el.isConnected), cls:FCD.el&&FCD.el.className, at:FC.at&&FC.at.w})")
            z = J(page, "(%s)('feet')" % LIE); zz = J(page, "JSON.stringify({el:!!(FCD.el&&FCD.el.isConnected), op:getComputedStyle(FCD.el).opacity, ph:FC.ph})")
            out.append((end, fire, g['el'] and g['at'] == 'merrow' and zz['el'] and zz['op'] == '1' and zz['ph'] == 'sleep'))
            page.evaluate("(%s)('merrow')" % GOTO)
            if fire == 'low' or end: page.screenshot(path='shots/bond17-end-%s-%s.png' % (end or 'none', fire), clip={'x': 0, 'y': 60, 'width': 390, 'height': 400})
    page.evaluate("window.__fireNow=undefined; P.story.end=null")
    chk('ending worlds and fire states: the routine runs in each (owl on the stall post) and it sleeps at the hero\'s feet in each, dimmed with the people on a low fire', all(o[2] for o in out), out)
    ctx.close()

def pixel(b):
    ctx, page = camp_boot(b, dpr=1); put(page, 'cat')
    r = J(page, "(()=>{ S.pixel=true; campScene(); UI.tab='camp'; renderPanel(); const w=!!document.querySelector('.famwalk, .famsleep, .famname'); UI.tab='fam'; renderPanel(); const btn=document.querySelectorAll('.famacts .famb').length; return JSON.stringify({w, btn}); })()")
    page.evaluate("P.fam.bd.did={}; P.fam.bd.xp=0"); page.click('.famacts [data-a="play"]'); page.wait_for_timeout(100)
    r2 = J(page, "JSON.stringify({said:(document.querySelector('.famsaid')||{}).textContent||'', mood:document.querySelector('.fammood')&&document.querySelector('.fammood').textContent})")
    page.screenshot(path='shots/bond17-pixel.png', clip={'x': 0, 'y': 0, 'width': 390, 'height': 600})
    chk('pixel mode: no walking or art at camp; the five actions are on the Familiar screen with their line and the mood', not r['w'] and r['btn'] == 5 and 'Lucky' in r2['said'] and 'Happy' in (r2['mood'] or ''), [r, r2])
    page.evaluate("S.pixel=false"); ctx.close()

def oldsave(b):
    ctx, page = camp_boot(b, dpr=1); put(page, 'wolf')
    r = J(page, """(()=>{ const d=JSON.parse(serialize()); delete d.P.fam.bd; applySave(d); const B=P.fam.bd; return JSON.stringify({ok:!!B, v:B.v, mood:famMood(famOut()), did:typeof B.did}); })()""")
    chk('old save without the bond state: defaults (visit 0, Content), no error', r['ok'] and r['v'] == 0 and r['mood'] == 'content' and r['did'] == 'object', r)
    r = J(page, """(()=>{ const d=JSON.parse(serialize()); d.P.fam.bd={v:'x', did:null, mood:{a:'furious'}, sv:[], ln:7, cur:5}; applySave(d); const B=P.fam.bd; return JSON.stringify({v:B.v, did:typeof B.did, mood:Object.keys(B.mood).length, sv:Array.isArray(B.sv), cur:B.cur}); })()""")
    chk('a broken bond state is mended', r['v'] == 0 and r['did'] == 'object' and r['mood'] == 0 and not r['sv'] and r['cur'] is None, r)
    r = J(page, """(()=>{ const fm=famOut(); P.fam.bd.mood[fm.id]='sulking'; P.fam.bd.ln={'wolf:pack':3}; saveLocal(); applySave(loadLocal()); return JSON.stringify({m:famMood(famOut()), ln:P.fam.bd.ln['wolf:pack'], v:P.v}); })()""")
    chk('saved and loaded: mood and line history kept; P.v stays 5', r['m'] == 'sulking' and r['ln'] == 3 and r['v'] == 5, r)
    ctx.close()


# 3.17.1: no bed. Asleep it is the animal that walks: its own sheet, at the size the routine draws it at that depth, its coat as it walks; by the fire or at the hero's feet
SIZE = r"""(s)=>{ const o=JSON.parse((%s)(s)), el=FCD.el, r=el.getBoundingClientRect(), cs=getComputedStyle(FCD.pic), M=ANIM_SRC['fam_'+FC.kind];
  o.w=r.width; o.want=famCampCellPct(FC.kind)/100*FCD.H*famCampStand(FC.y)/famCampStand(60); o.img=cs.backgroundImage; o.src=M.src; o.f=getComputedStyle(el).filter; o.cls=el.className; o.anim=cs.animationName; o.fi=FCD.fi; o.at=FC.at.s; o.zzf=M.acts.sleep?M.acts.sleep[0]:null;
  // walking at the same depth (a step along the floor, the same y)
  FC.ph='walk'; FC.hold=0; FC.pts=[[FC.x+3,FC.y,0]]; FC.pi=0; FC.lift=o.lift; famCampDraw(); const r2=el.getBoundingClientRect(); o.ww=r2.width; o.wimg=getComputedStyle(FCD.pic).backgroundImage; o.wf=getComputedStyle(el).filter;
  FC.ph='sleep'; famCampDraw(); return JSON.stringify(o); }""" % LIE
def sleep(b):
    ctx, page = camp_boot(b); bad = []; frames = {}
    for k in KINDS:
        for coat in (0, 3):
            put(page, k, '{bond:5, coat:%d}' % coat)
            for s_ in ('fire', 'feet'):
                o = J(page, "(%s)('%s')" % (SIZE, s_)); frames[k] = o['fi']
                why = []
                if abs(o['w'] / o['want'] - 1) > 0.03 or abs(o['w'] / o['ww'] - 1) > 0.03: why.append(('size', round(o['w'], 1), round(o['want'], 1), round(o['ww'], 1)))
                if o['src'] not in o['img'] or o['img'] != o['wimg']: why.append('not its walking sheet')
                if o['f'] != o['wf']: why.append(('colour', o['f'], o['wf']))
                if o['zzf'] is None or o['fi'] not in o['zzf'][:2]: why.append(('not its painted asleep frame', o['fi'], o['zzf']))
                if 'zz' in o['cls'] or o['anim'] != 'none': why.append(('CSS breath on painted frames', o['cls'], o['anim']))
                if o['at'] != s_: why.append(('spot', o['at']))
                if why: bad.append((k, coat, s_, why))
    chk('asleep it is drawn from its own walking sheet at exactly the size the routine draws it at that depth (within 3%, against both the rule and the walking picture), its colour as it walks (coat 0 and 3), on its painted asleep frames (3.17.2: sheets 205-214) with no CSS breath; every kind at both spots', not bad, bad[:4])
    print('    asleep frame per kind:', frames)
    # 3.17.2: every kind has its painted sleep act (art/fam17.py sleep): four frames after its 48
    acts = {k: J(page, "JSON.stringify(ANIM_SRC['fam_%s'].acts.sleep||null)" % k) for k in KINDS}
    chk('asleep: every kind has its painted sleep frames (manifest act "sleep" = frames 48-51 after its 48) and shows frame 48 or 49 asleep', all(acts[k] and acts[k][0] == [48, 49, 50, 51] for k in KINDS) and all(frames[k] in (48, 49) for k in KINDS), {'acts': acts, 'frames': frames})
    # the interim breath stays defined for a kind without painted frames (none now): a slow scale of about 2% on the feet line, no tilt or shift
    r = J(page, r"""(()=>{ let kf=null; for(const sh of document.styleSheets){ let rules; try{ rules=sh.cssRules; }catch(e){ continue; } for(const ru of rules) if(ru.type===7 && ru.name==='fambreath') kf=ru.cssText; } return JSON.stringify({kf}); })()""")
    import re
    sc = [float(x) for x in re.findall(r'scaleY\(([\d.]+)\)', r['kf'] or '')]
    chk('asleep: the interim breath (for a kind without painted sleep frames) is still a slow scale of about 2%, no tilt or shift; on painted frames there is none (the two asleep frames breathe)', sc and max(sc) <= 1.025 and max(sc) >= 1.015 and 'rotate' not in r['kf'] and 'translate' not in r['kf'] and 'skew' not in r['kf'], r)
    # the painted size asleep against walking at the same depth, measured on the screen: painted pixels (the picture shown minus the picture hidden), not cells.
    # The walking picture: the side walk (crow and owl: their standing idle, since their walk is a flight)
    ratios = {}; badr = []
    page.evaluate("document.querySelectorAll('.famrow5,.famsay,.famfx,.famname').forEach(e=>e.remove())")
    for k in KINDS:
        put(page, k)
        q = J(page, "(%s)('feet')" % LIE); page.wait_for_timeout(150)
        def painted(js):
            page.evaluate("famCampStop(); " + js + " famCampDraw(); FCD.el.style.visibility='visible'"); page.wait_for_timeout(60)
            R = J(page, "(()=>{ const r=FCD.el.getBoundingClientRect(); return JSON.stringify([r.left,r.top,r.width,r.height]); })()")
            clip = {'x': max(0, R[0] - 4), 'y': max(0, R[1] - 4), 'width': R[2] + 8, 'height': R[3] + 8}
            page.screenshot(path='/tmp/_s1.png', clip=clip); page.evaluate("FCD.el.style.visibility='hidden'"); page.wait_for_timeout(40); page.screenshot(path='/tmp/_s0.png', clip=clip); page.evaluate("FCD.el.style.visibility='visible'")
            import numpy as np
            from PIL import Image
            a = np.asarray(Image.open('/tmp/_s1.png').convert('RGB')).astype(int); b0 = np.asarray(Image.open('/tmp/_s0.png').convert('RGB')).astype(int)
            m = np.abs(a - b0).sum(2) > 30
            from scipy import ndimage as ndi
            m = ndi.binary_opening(m, iterations=1)   # the drop shadow's faint edge out
            xs = np.where(m.any(0))[0]; ys = np.where(m.any(1))[0]
            return {'w': int(xs.max() - xs.min() + 1) if len(xs) else 0, 'h': int(ys.max() - ys.min() + 1) if len(ys) else 0, 'a': int(m.sum())}
        bird = k in ('crow', 'owl')
        z = painted("FC.ph='sleep'; FC.zt=0; FC.act=null;")
        wk = painted("FC.ph='stay'; FC.t=0.5; FC.pose=['idle',0]; FC.act='none';" if bird else "FC.ph='walk'; FC.hold=0; FC.sec=0; FC.ph8=0.1; FC.pts=[[FC.x+0.01,FC.y,0]]; FC.pi=0; FC.act=null;")
        page.evaluate("FC.act=null; FC.ph='sleep'; FC.zt=0; famCampDraw()")
        # the strip at camp size (the page at 2x): side walk (birds: standing idle), settling, asleep, asleep-breathing, waking, same place and clip
        R = J(page, "(()=>{ const r=FCD.el.getBoundingClientRect(); return JSON.stringify([r.left,r.top,r.width,r.height]); })()")
        clip = {'x': max(0, R[0] + R[2] * 0.1), 'y': max(0, R[1] + R[3] * 0.25), 'width': R[2] * 0.8, 'height': R[3] * 0.75}
        from PIL import Image, ImageDraw
        crops = []
        for js in (("FC.ph='stay'; FC.t=0.5; FC.pose=['idle',0]; FC.act='none';" if bird else "FC.ph='walk'; FC.hold=0; FC.sec=0; FC.ph8=0.1; FC.pts=[[FC.x+0.01,FC.y,0]]; FC.pi=0; FC.act=null;"),
                   "FC.act=null; FC.ph='settle'; FC.t=1.2;", "FC.ph='sleep'; FC.zt=0;", "FC.ph='sleep'; FC.zt=2;", "FC.ph='wake'; FC.t=0.1;"):
            page.evaluate("famCampStop(); " + js + " famCampDraw()"); page.wait_for_timeout(60); page.screenshot(path='/tmp/_s2.png', clip=clip); crops.append(Image.open('/tmp/_s2.png').copy())
        page.evaluate("FC.act=null; FC.ph='sleep'; FC.zt=0; famCampDraw()")
        cw_, ch_ = crops[0].size; o = Image.new('RGB', (cw_ * 5 + 16, ch_ + 22), (20, 16, 14)); d = ImageDraw.Draw(o)
        for i, c in enumerate(crops): o.paste(c, (i * (cw_ + 4), 22)); d.text((i * (cw_ + 4) + 4, 5), [('standing' if bird else 'walk'), 'settling', 'asleep', 'asleep-breath', 'waking'][i], fill=(255, 230, 180))
        o.save('shots/sleep172-%s.png' % k)
        ratios[k] = {'asleep': z, 'awake': wk, 'w': round(z['w'] / max(1, wk['w']), 2), 'area': round(z['a'] / max(1, wk['a']), 2)}
        lo, hi = (0.85, 1.2) if bird else (0.8, 1.12)
        if not (lo <= ratios[k]['area'] <= hi): badr.append((k, ratios[k]))
    for k in KINDS: print('    painted on screen at the feet spot, asleep over %s: width %.2f, area %.2f (asleep %s, awake %s)' % ('standing idle' if k in ('crow', 'owl') else 'side walk', ratios[k]['w'], ratios[k]['area'], ratios[k]['asleep'], ratios[k]['awake']))
    chk('asleep: the painted animal on the screen is the size of the same animal walking at that depth (painted area asleep over the side walk 0.8-1.12; crow and owl over their standing idle 0.85-1.2)', not badr, badr)
    # no bed: nothing of it on the page, and the atlas is never asked for at camp
    r = J(page, "JSON.stringify({el:document.querySelectorAll('.famsleep, .restb, .restname').length, scene:!!SCENES.famrest, req:performance.getEntriesByType('resource').filter(e=>e.name.includes('famrest')).length})")
    chk('no bed: no bed picture, name or resting button at camp, and the painted beds (atlas famrest) are not loaded', r['el'] == 0 and not r['scene'] and r['req'] == 0, r)
    # its name: small under it, only while its row is open
    put(page, 'hound'); page.evaluate("(%s)('feet')" % LIE)
    r0 = J(page, "JSON.stringify({n:document.querySelectorAll('.famname').length})")
    q = J(page, "(%s)('feet')" % LIE); page.mouse.click(q['cx'], q['cy']); page.wait_for_timeout(80)
    r1 = J(page, "(()=>{ const n=document.querySelector('.famname'), S=FCD.sc.getBoundingClientRect(), B=famCampBody(); if(!n) return JSON.stringify({n:0}); const r=n.getBoundingClientRect(); return JSON.stringify({n:1, t:n.textContent, ok:n.textContent===famOut().name, top:r.top-(S.top+B.fy), fs:parseFloat(getComputedStyle(n).fontSize), mid:Math.abs((r.left+r.right)/2-(S.left+B.fx)), row:FCD.rowOpen}); })()")
    page.screenshot(path='shots/bond17-sleep-row.png', clip={'x': 0, 'y': 40, 'width': 390, 'height': 440})
    page.mouse.click(20, 60); page.wait_for_timeout(80); r2 = J(page, "JSON.stringify({n:document.querySelectorAll('.famname').length, row:FCD.rowOpen})")
    chk('its name shows small (12 px) just under it only while its row is open, not all the time', r0['n'] == 0 and r1['n'] == 1 and r1['ok'] and r1['row'] and -1 <= r1['top'] <= 6 and r1['fs'] <= 12 and r1['mid'] < 3 and r2['n'] == 0, [r0, r1, r2])
    # taps on everything else still land with it asleep at either spot (plates' labels, Lucky, keepsakes, candles, the fire, the speech marks), fire lit and low
    page.evaluate(TAPSPY); badt = []; n = 0
    for k in ('hound', 'drake', 'owl'):
        put(page, k)
        for fire in ('lit', 'low'):
            for s_ in ('fire', 'feet'):
                for sel, cnt in (('.spot', 8), ('.keeps', 5), ('.ccandle', 9), ('.ffeed', 1), ('.speech', 1)):
                    for j in range(cnt):
                        for who in ((['dagna', 'merrow', 'lucky'] if sel == '.speech' else [None])):
                            page.evaluate("window.__fireNow=Date.now()+%d; P.story.fr.t=Date.now(); %s UI.tab='camp'; renderPanel()" % (0 if fire == 'lit' else 3600e3, ("P.story.cv.cur={who:'%s', id:(campLines().find(L=>L.who==='%s')||{}).id, x:[]};" % (who, who)) if who else ''))
                            page.evaluate("(%s)('%s')" % (LIE, s_))
                            t = J(page, "(()=>{ const e=FCD.sc.querySelectorAll('%s')[%d]; if(!e) return 'null'; const q=(e.matches('.spot')?e.querySelector('span'):e).getBoundingClientRect(); return JSON.stringify({x:(q.left+q.right)/2, y:(q.top+q.bottom)/2, act:e.dataset.act||null}); })()" % (sel, j))
                            if not t: continue
                            page.evaluate("__tapped=[]"); page.mouse.click(t['x'], t['y']); page.wait_for_timeout(40); n += 1
                            st = J(page, "JSON.stringify({row:FCD.rowOpen, tapped:__tapped})")
                            if st['row'] or (t['act'] and not (st['tapped'] and st['tapped'][0].startswith(t['act']))): badt.append((k, fire, s_, sel, j, who, t, st))
                            page.evaluate("closeModal&&closeModal(); famRowClose(); $('toasts').innerHTML=''; UI.tab='camp'; renderPanel(); $('pbody').scrollTop=0")
    page.evaluate("window.__fireNow=undefined; P.story.fr.t=Date.now(); renderPanel()")
    chk('with it asleep by the fire or at the feet, a tap on each plate, Lucky, keepsake, candle, the fire (low) and each person\'s speech mark still lands on it and never opens its row (%d taps)' % n, not badt and n > 100, badt[:5])
    # 3.17.2: the painted sleep frames in use for every kind: asleep frames 0 and 1 alternating slowly (no CSS breath), settling frame 2, waking frame 3 before the yawn
    outz = {}; badz = []
    for k in KINDS:
        put(page, k)
        r = J(page, r"""(()=>{ const M=ANIM_SRC.fam_%s, z=M.acts.sleep[0], o={z};
          try{ famCampReset(); famCampStop(); famCampInit(famOut()); famCampMeasure(); const seen=[]; FC.dur=1e9;
            for(let i=0;i<80;i++){ famCampStep(0.1); famCampDraw(); seen.push(FCD.fi); } o.asleep=[...new Set(seen)]; o.zz=FCD.el.classList.contains('zz'); o.anim=getComputedStyle(FCD.pic).animationName;
            o.sw=0; for(let i=1;i<seen.length;i++) if(seen[i]!==seen[i-1]) o.sw++;
            FC.dur=0; const w=[]; for(let i=0;i<22;i++){ famCampStep(0.1); famCampDraw(); if(FC.ph==='wake') w.push(FCD.fi); } o.wake=w;
            famCampStop(); FC.ph='walk'; FC.pts=[[FC.x+0.01,FC.y,0]]; FC.pi=0; FC.to=famSleepSpot('%s','feet'); FC.liftFrom=0; FC.wd=0; famCampStep(0.05); const st=[]; for(let i=0;i<20;i++){ famCampStep(0.1); famCampDraw(); if(FC.ph==='settle') st.push(FCD.fi); } o.settle=st; o.after=FC.ph;
            o.yawn=M.acts.mood[0][3];
          } finally { famCampReset(); } return JSON.stringify(o); })()""" % (k, k))
        z = r['z']; yawn = r['yawn']
        ok = sorted(r['asleep']) == sorted(z[:2]) and 2 <= r['sw'] <= 6 and not r['zz'] and r['anim'] == 'none' and r['wake'] and r['wake'][0] == z[3] and yawn in r['wake'] and r['wake'].index(yawn) > r['wake'].index(z[3]) and r['settle'] and r['settle'][0] == yawn and r['settle'][-1] == z[2] and r['after'] == 'sleep'
        outz[k] = {kk: r[kk] for kk in ('asleep', 'sw', 'wake', 'settle')}
        if not ok: badz.append((k, r))
    chk('the painted sleep frames are used for every kind at camp: asleep frames 0 and 1 alternating slowly (no CSS breath), settling the yawn then frame 2, waking frame 3 before the yawn', not badz, badz[:3] or outz['hound'])
    # crow and owl asleep on the stall post: their standing-asleep frames (48, 49), on the post (lifted)
    po = {}
    for k in ('crow', 'owl'):
        put(page, k); po[k] = J(page, "(()=>{ famCampStop(); famCampLie(famSleepSpot(FC.kind,'fire')); FC.ph='sleep'; FC.zt=0; famCampDraw(); const a=FCD.fi; FC.zt=2; famCampDraw(); const b=FCD.fi; return JSON.stringify({lift:FC.lift, fr:[a,b], B:famCampBody().top}); })()")
    chk('crow and owl asleep on the stall post use their standing-asleep frames (48 and 49)', all(po[k]['lift'] > 0 and sorted(po[k]['fr']) == [48, 49] for k in po), po)
    ctx.close()

STRICT = ['dealt', 'lunge', 'sig', 'pos', 'enHp', 'saved', 'shell', 'hoot', 'dead']
def combat(b):
    base = json.load(open(BASE))['kinds']; out, loaded, ctx, page = combat_run(b, keep=True)
    ctx.close()
    chk('combat: every kind drawn from its painted frames during the run', len(loaded) == 10, loaded)
    for k in KINDS:
        a, z = base[k], out[k]
        diff = [f for f in STRICT if a.get(f) != z.get(f)]
        near = [f for f in ('hurt',) if abs(a[f] - z[f]) > max(1, abs(a[f]) * 0.01)] + ([] if abs(a['stat']['saved'] - z['stat']['saved']) <= max(0.5, a['stat']['saved'] * 0.01) else ['stat.saved']) + [s for s in ('dealt', 'raw', 'soak') if a['stat'][s] != z['stat'][s]]
        chk('combat: %s identical to 3.16.1 (its damage frame by frame, strikes, signature moments, place every second, the enemies\' losses, saves, shell, hoot; the hero\'s own losses within 1%%)' % k, not diff and not near,
            {'diff': diff, 'near': near, 'dealt': (a['dealt'][-1] if a['dealt'] else 0, z['dealt'][-1] if z['dealt'] else 0), 'strikes': (len(a['lunge']), len(z['lunge']))})
    M = json.load(open('art/anim/manifest.json')); ext = [k for k in KINDS if M['fam_' + k].get('ext')]; flat = [k for k in KINDS if k not in ext]   # kinds with sheets W and F (art/fam17.py)
    chk('combat: the second attack is drawn on alternate strikes for the kinds with sheet F (%s); never for those without (%s)' % (', '.join(ext), ', '.join(flat) or 'none'), all(out[k]['rows'].get('atk2', 0) > 0 for k in ext) and all(out[k]['rows'].get('atk2', 0) == 0 for k in flat), {k: out[k]['rows'] for k in KINDS})
    chk('combat: the defend moment comes on the hero\'s two rolls for every kind, on the hound\'s guards, the beetle\'s shell and the cat\'s rescue', all(len(out[k]['def']) >= 2 for k in KINDS) and len(out['hound']['def']) >= 2 + len(base['hound']['sig']) - 1 and len(out['beetle']['def']) >= 3 and len(out['cat']['def']) >= 3, {k: out[k]['def'] for k in KINDS})
    chk('combat: the defend row (sheet F) or, without it, the hit frame is drawn', all(out[k]['rows'].get('def', 0) > 0 for k in ext) and all(out[k]['rows'].get('hit', 0) > 0 for k in flat), {k: out[k]['rows'] for k in KINDS})

SECTIONS = [('combat', combat), ('field', field), ('hour', hour), ('places', places), ('perch', perch), ('sleep', sleep), ('taps', taps), ('row', row), ('acts', acts), ('lines', lines), ('still', still), ('ends', ends), ('pixel', pixel), ('oldsave', oldsave)]
if __name__ == '__main__':
    with sync_playwright() as p:
        b = p.chromium.launch()
        if 'base' in ARGS: base(b)
        else:
            for nm, fn in SECTIONS: section(nm, fn, b)
        b.close()
    print('FAILED', fails); print('ERRORS', errs[:10]); print('time %.0f s' % (time.time() - T0))
