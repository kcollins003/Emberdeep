# off-hands: each kind does its job, wears with use, and is cared for at camp
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); H = src.split("H = r'''")[1].split("'''")[0]; BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True).new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto('file:///home/claude/game/web/index.html'); page.wait_for_timeout(1200); page.evaluate(BOT); page.evaluate(H); ev = page.evaluate
    page.add_style_tag(content='#lore,#toasts{display:none!important}')
    page.click('[data-k="warrior"]'); page.wait_for_timeout(300); ev("__hero(10,'warrior'); recalc(); if(G.mode!=='camp') enterCamp(); __enter(3); hideLore&&hideLore()"); page.wait_for_timeout(700)
    ev("S.auto=false; G.ens.forEach(e=>{e.dead=true}); G.ens=[]; window.__eq=(b)=>{ const it=makeItem(12,{base:b,rar:2}); P.equip.offhand=it; recalc(); return it.name||b; }; window.__foe=()=>{ const e=spawnEnemy('skel',G.pl.x+1,G.pl.y,3,0); e.hp=e.maxHp=1e7; e.cd=99; e.spd=0; return e; }")
    def hits(n, amt=5):
        return ev("(q)=>{ const e=__foe(); const pl=G.pl; pl.hp=G.st.maxHp; let lost=0; for(let i=0;i<q[0];i++){ pl.inv=0; const h0=pl.hp; hurtPlayer(q[1],'phys',e,{}); lost+=h0-pl.hp; pl.hp=G.st.maxHp; } e.dead=true; return Math.round(lost); }", [n, amt])
    base = None
    for kind in ['shield','bracer','pal','ward','tome']:   # 'pal': the Hound familiar (3.15)
        # 3.15: the companion off-hand is a familiar now: the 'pal' row walks a Hound familiar with an empty off-hand (its guard is the old companion's)
        if kind == 'pal': ev("P.equip.offhand=null; P.fam.own=[]; const f=famMake('hound', mulberry32(1), {}); P.fam.own.push(f); P.fam.out=f.id; recalc(); G.famSyncT=0; famTick(0.01)")
        else: ev("P.fam.own=[]; P.fam.out=null; famSync()"); ev("(k)=>__eq(k)", kind)
        page.wait_for_timeout(900)
        ev("for(const a of G.allies) if(a.fam) a.sigT=0; G.pl.ooc=10"); page.wait_for_timeout(300)
        lost = hits(60, 20); care = ev("P.equip.offhand ? Math.round(P.equip.offhand.care) : 'n/a (familiar)'")
        extra = ev("JSON.stringify({pal:G.allies.filter(a=>a.fam&&!a.dead).length, ward:G.pl.ward===undefined?null:Math.round(G.pl.ward), oh:G.st.oh&&G.st.oh.k, kept:G.st.oh&&G.st.oh.kept, block:G.st.block})")
        print(kind, '| life lost to 60 blows of 20:', lost, '| care now', care, extra)
        page.screenshot(path=f'shots/oh-{kind}.png', clip={'x':75,'y':250,'width':240,'height':240})
    ev("__eq('ward'); G.pl.ooc=10"); page.wait_for_timeout(800); page.screenshot(path='shots/oh-ward2.png', clip={'x':75,'y':250,'width':240,'height':240})
    # care at camp
    ev("P.equip.offhand.care=10; recalc(); enterCamp(); openPanel('hero')"); page.wait_for_timeout(400)
    ev("openSheet(P.equip.offhand.id)")
    print('kept before care', ev("G.st.oh.kept"), '| text', ev("OFFH[P.equip.offhand.base].verb"))
    ev("ACT.care({})"); print('care after', ev("P.equip.offhand.care"), 'kept', ev("G.st.oh.kept"))
    print('ERR', errs); b.close()
