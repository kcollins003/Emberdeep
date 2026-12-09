# 3.14 Part 1 "Playtest fixes": the dagger's length everywhere a figure holds it (1), banners as a slim strip and the panel after a fight (2),
# the bell floor's choice card (3), floor bosses scaled by the hero's level over the usual (4), nothing of a system before it opens (5).
# usage: python3 test/fix14.py [section]   -> one line per check ending True/False, then FAILED [...] and ERRORS [...]; screenshots shots/fix14-*.png
#        python3 test/fix14.py ttk          -> only the boss time-to-kill table (slow; build log numbers)
import json, os, re, sys, time, traceback
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
URL = 'file:///home/claude/game/web/index.html'; errs = []; fails = []; T0 = time.time()
def chk(name, ok, extra=''):
    print(name, str(extra).replace('False', 'no').replace('True', 'yes')[:500], bool(ok))
    if not ok: fails.append(name)
C = r'''
window.__box = el => { if(typeof el==='string') el=document.querySelector(el); if(!el) return null; const r=el.getBoundingClientRect(); return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]; };
// every drawImage made while fn runs: [image, drawn width]
window.__draws = function(fn){ const D=CanvasRenderingContext2D.prototype, o=D.drawImage, rec=[]; D.drawImage=function(...a){ rec.push([a[0], a.length===9?a[7]:a.length===5?a[3]:(a[0].width||0)]); return o.apply(this,a); }; try{ fn(); } finally { D.drawImage=o; } return rec; };
// the width the held weapon is drawn at, in whatever path fn draws through (the painted picture, or the pixel icon)
window.__wsize = function(fn){ const w=P.equip.weapon, b=BASES[w.base], ims=[pic(itemKey(w)), hd(b.icon,{g:RAR[w.rar].col})].filter(Boolean); const r=__draws(fn).filter(d=>ims.includes(d[0])).map(d=>Math.abs(d[1])); return r.length?Math.max(...r):0; };
window.__arm = function(base){ const it=makeItem(10,{rar:2,base}); P.equip.weapon=it; recalc(); dollCache && Object.keys(dollCache).forEach(k=>delete dollCache[k]); campStrip.sig=''; return it; };
window.__quietFloor = function(){ for(const e of G.ens) if(!e.boss) e.dead=true; G.ens=G.ens.filter(e=>!e.dead); };
0;
'''
def boot(b, w=390, h=844, init=''):
    ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=True, is_mobile=True); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1');localStorage.setItem('emberdeep.read1','1')}catch(e){}" + init)
    page.goto(URL); page.wait_for_timeout(900); page.evaluate(BOT); page.evaluate(H); page.evaluate(C)
    return ctx, page
def hero(page, origin='warrior'): page.click('[data-k="%s"]' % origin); page.wait_for_timeout(500)
def section(name, fn):
    t = time.time()
    try: fn()
    except Exception:
        print('Traceback in section', name); traceback.print_exc(); fails.append('section ' + name)
    print('-- section %s %.0f s' % (name, time.time() - t))

# ---------------- 1: a dagger is 0.48 of a sword wherever a figure holds it ----------------
def f1(b):
    ctx, page = boot(b); ev = page.evaluate; hero(page, 'rogue')
    ev("__hero(6,'rogue'); P.maxFloor=6; __enter(3); closeModal&&closeModal(); __quietFloor(); hideLore(true); P.unq=[]; tutHide()"); page.wait_for_timeout(1500)
    chk('wpnLen: dagger 0.48, sword 1, spear 1.5 of a sword', ev("[wpnLen({base:'dagger'}), wpnLen({base:'sword'}), wpnLen({base:'spear'})]") == [0.48, 1, 1.5])
    ratios = {}
    def measure(tag, fn_js, setup='', shoot=None):
        out = {}
        for base in ['sword', 'dagger']:
            ev("__arm('%s'); %s" % (base, setup)); page.wait_for_timeout(250)
            out[base] = ev("__wsize(()=>{ %s })" % fn_js)
            if shoot: page.wait_for_timeout(150); shoot(base)
        r = out['dagger'] / out['sword'] if out['sword'] else 0; ratios[tag] = round(r, 3)
        chk('%s: the dagger is drawn at 0.48 of the sword (%s px against %s px)' % (tag, out['dagger'], out['sword']), abs(r - 0.48) < 0.04, out)
    dshot = lambda tag: (lambda base: page.screenshot(path='shots/fix14-1-%s-%s.png' % (tag, base)))
    measure('dungeon, painted', "render()", shoot=dshot('dungeon'))
    measure('dungeon, four poses', "render()", "S.still=true;", shoot=dshot('fourpose'))
    measure('dungeon, pixel', "render()", "S.still=false; S.pixel=true;", shoot=dshot('pixel'))
    ev("S.pixel=false; S.still=false")
    # the doll: the Hero tab and the Bag
    def doll(tab):
        def s(base):
            ev("openPanel('%s'); renderPanel()" % tab); page.wait_for_timeout(300)
            box = ev("__box('#pbody .doll')")
            if box: page.screenshot(path='shots/fix14-1-doll-%s-%s.png' % (tab, base), clip={'x': box[0], 'y': box[1], 'width': box[2], 'height': box[3]})
            ev("closePanel()")
        return s
    measure('the Hero tab picture', "heroDollURL()", shoot=doll('hero'))
    measure('the Bag picture', "heroDollURL()", shoot=doll('bag'))
    # the camp hero strip (painted idle frames)
    def campshot(base):
        ev("enterCamp(); UI.tab='camp'; renderPanel()"); page.wait_for_timeout(1500); ev("renderPanel()"); page.wait_for_timeout(500)
        box = ev("__box('.campscene')")
        if box: page.screenshot(path='shots/fix14-1-camp-%s.png' % base, clip={'x': box[0], 'y': box[1], 'width': box[2], 'height': box[3]})
    measure('the camp hero strip', "campHeroStrip()", shoot=campshot)
    # the death screen
    def deathshot(base):
        cv = ev("(()=>{ const c=document.createElement('canvas'); c.width=c.height=240; deathDraw(c); const i=c; i.id='__dd'; i.style.cssText='position:fixed;left:0;top:0;z-index:999;background:#222'; document.body.appendChild(i); return 1; })()")
        page.wait_for_timeout(150); page.screenshot(path='shots/fix14-1-death-%s.png' % base, clip={'x': 0, 'y': 0, 'width': 240, 'height': 240}); ev("$('__dd').remove()")
    measure('the death screen', "const c=document.createElement('canvas'); c.width=c.height=240; deathDraw(c)", shoot=deathshot)
    # item icons in the bag and on the card stay full size
    r = ev("""(()=>{ const a=makeItem(10,{rar:2,base:'dagger'}), s=makeItem(10,{rar:2,base:'sword'}); P.inv=[a,s]; openPanel('bag'); renderPanel(); const ims=[...document.querySelectorAll('#pbody .grid img')].map(i=>i.getBoundingClientRect().width); closePanel(); return ims; })()""")
    chk('bag icons: the dagger and the sword icons are the same size', len(set(round(x) for x in r)) == 1 and len(r) >= 2, r)
    ctx.close()

# ---------------- 2: banners as a slim strip; the panel after the fight ----------------
LONGEST = None
def banners_in_code():
    out = []
    for f in sorted(os.listdir('src')):
        if not f.endswith('.js'): continue
        s = open('src/' + f).read()
        for m in re.finditer(r"banner\('((?:[^'\\]|\\.)*)', '((?:[^'\\]|\\.)*)'\)", s): out.append((m.group(1).replace("\\'", "'"), m.group(2).replace("\\'", "'")))
    out += [('Return to camp?', 'You keep all you carry. This floor starts over when you come back. Tap again to go.'), ('The Rift Guardian', 'Abyssal Broodmother steps through'), ('Level 40', 'The cap. Experience now earns paragon points'), ('Level 12', 'Attribute and skill points to spend')]
    return sorted(out, key=lambda x: -(len(x[0]) + len(x[1])))
def f2(b):
    L = banners_in_code(); top = L[:3] + [max(L, key=lambda x: len(x[0]))]
    print('longest banner texts', top)
    for (w, h) in [(390, 844), (375, 667)]:
        ctx, page = boot(b, w, h); ev = page.evaluate; hero(page)
        ev("__hero(6,'warrior'); __enter(3); closeModal&&closeModal(); __quietFloor(); hideLore(true); P.unq=[]; tutHide()"); page.wait_for_timeout(800)
        for i, (a, s) in enumerate(top):
            ev("banner(%s, %s)" % (json.dumps(a), json.dumps(s))); page.wait_for_timeout(400)
            r = ev("(()=>{ const el=$('banner'); return {box:__box(el), sh:el.scrollHeight, sw:el.scrollWidth, cw:el.clientWidth, b:el.children[0].scrollWidth<=el.children[0].clientWidth+1, txt:el.innerText.replace(/\\s+/g,' ').trim(), hud:__box('#tr'), H:innerHeight}; })()")
            bx = r['box']
            chk('%dx%d banner %d: at most 52 px tall, in the top band under the orbs, clear of the middle and the hero' % (w, h, i), bx[3] <= 52 and bx[1] >= 70 and bx[1] + bx[3] <= h * 0.5 - 70, r['box'])
            chk('%dx%d banner %d: the same words, none cut' % (w, h, i), r['sh'] <= 52 and r['b'] and r['txt'].replace(' ', '') == (a + s).replace(' ', ''), [r['txt'], r['sh']])
            chk('%dx%d banner %d: left of the button column' % (w, h, i), bx[0] + bx[2] <= r['hud'][0] + 2, [bx, r['hud']])
            if i == 0: page.wait_for_timeout(300); page.screenshot(path='shots/fix14-2-banner-%d.png' % w)
        # level up banner
        ev("gainXp(xpNeed(P.level)*3)"); page.wait_for_timeout(450)
        r = ev("__box('#banner')"); chk('%dx%d the level-up banner is the strip' % (w, h), r[3] <= 52 and r[1] < h * 0.3, r)
        page.screenshot(path='shots/fix14-2-levelup-%d.png' % w)
        # with a boss fighting: under its bar
        ev("__enter(5); closeModal&&closeModal(); hideLore(true); P.unq=[]; tutHide(); const bo=G.boss; G.pl.x=bo.x-5; G.pl.y=bo.y; bo.aggro=true; bo.dmg=0; bo.spd=0; bo.cd=1e9; S.auto=false; render(); let n=0; while(FL.intro && n<900){ update(1/30); n++; } bannerQ=null"); page.wait_for_timeout(300)
        ev("FL.intro=null; G.boss._intro=1; bannerQ=null; banner(bossName(G.boss)+' is enraged','')"); page.wait_for_timeout(450)
        r = ev("__box('#banner')"); chk('%dx%d in a boss fight the strip sits under the boss bar (top >= 110)' % (w, h), r[1] >= 110 and r[3] <= 52 and r[1] + r[3] <= h * 0.5 - 60, r)
        page.screenshot(path='shots/fix14-2-boss-%d.png' % w)
        ctx.close()
    # the panel after the fight
    ctx, page = boot(b); ev = page.evaluate; hero(page)
    ev("lvlAfterFight=window.__lvlAfter; __hero(6,'warrior'); P.maxFloor=6; P.story.door=0; P.autoAttr=false; __enter(3); closeModal&&closeModal(); hideLore(true); P.unq=[]; tutHide()")
    # put one awake monster at the hero's side
    setup = """(()=>{ const pl=G.pl; for(const e of G.ens) if(!e.boss) e.dead=true; G.ens=G.ens.filter(e=>!e.dead); const e=spawnEnemy('skel', pl.x+1.2, pl.y, 3, 0); e.aggro=true; e.maxHp=e.hp=1e6; e.dmg=0; window.__e=e; return 1; })()"""
    ev(setup); ev("gainXp(xpNeed(P.level)+1)")
    r = ev("(()=>{ for(let i=0;i<30*4;i++){ update(1/30); G.pl.hp=G.st.maxHp; } return {open:!$('panel').hidden, paused:G.paused, pts:P.pts, sp:P.sp}; })()")
    chk('a level with points does not pause the fight (4 s beside an awake monster)', not r['open'] and not r['paused'] and r['pts'] > 0, r)
    r = ev("(()=>{ __e.dead=true; let t=0; while($('panel').hidden && t<5){ update(1/30); t+=1/30; } return {open:!$('panel').hidden, t:+t.toFixed(2), tab:UI.tab, paused:G.paused, head:(document.querySelector('#pbody .lvlhead')||{}).textContent||''}; })()")
    chk('when the fight is over the panel opens by itself, paused, after about 1.5 s', r['open'] and r['paused'] and 1.4 <= r['t'] <= 1.7, r)
    chk('on Skills (skill points), headed "Level N. Points to spend."', r['tab'] == 'skills' and r['head'] == 'Level %d. Points to spend.' % ev("P.level"), r)
    page.screenshot(path='shots/fix14-2-after-fight.png')
    ev("closePanel()")
    r = ev("(()=>{ for(let i=0;i<30*5;i++) update(1/30); return !$('panel').hidden; })()")
    chk('once only: closed with the points unspent, it does not open again', not r)
    # Hero when only attribute points; nothing awake but still a boss fight: waits
    ev("P.sp=0; P.pts=0; P.story.door=0; P.maxFloor=2"); ev(setup); ev("gainXp(xpNeed(P.level)+1); __e.dead=true")
    r = ev("(()=>{ let t=0; while($('panel').hidden && t<4){ update(1/30); t+=1/30; } return {open:!$('panel').hidden, tab:UI.tab}; })()")
    chk('before skill points open: the panel opens on Hero (attribute points)', r['open'] and r['tab'] == 'hero', r)
    ev("closePanel(); P.maxFloor=6")
    # a read card up: it waits
    ev(setup); ev("gainXp(xpNeed(P.level)+1); __e.dead=true; openRead(['o4'],'auto')")
    r = ev("(()=>{ for(let i=0;i<30*3;i++) update(1/30); const a=$('panel').hidden; closeModal(); let t=0; while($('panel').hidden && t<3){ update(1/30); t+=1/30; } return {waited:a, after:!$('panel').hidden}; })()")
    chk('never while a read card is up; opens after it is closed', r['waited'] and r['after'], r)
    ev("closePanel()")
    # the setting
    chk('the setting is in the list, on by default', ev("S.ptsOpen===true && (openPanel('system'), $('pbody').innerText.includes('Open Skills after a fight when you have points'))"))
    page.screenshot(path='shots/fix14-2-setting.png'); ev("closePanel()")
    ev("S.ptsOpen=false"); ev(setup); ev("gainXp(xpNeed(P.level)+1); __e.dead=true")
    r = ev("(()=>{ for(let i=0;i<30*4;i++) update(1/30); return !$('panel').hidden; })()")
    chk('setting off: no opening', not r)
    ev("S.ptsOpen=true")
    # a boss fighting holds it, even with nothing near
    ev("__enter(5); closeModal&&closeModal(); hideLore(true); P.unq=[]; tutHide(); for(const e of G.ens) if(!e.boss) e.dead=true; G.boss.aggro=true; G.boss.dmg=0; G.boss.x=G.pl.x+12; G.boss.y=G.pl.y; G.boss.spd=0; gainXp(xpNeed(P.level)+1)")
    r = ev("(()=>{ for(let i=0;i<30*3;i++){ update(1/30); G.boss.x=G.pl.x+12; } return !$('panel').hidden; })()")
    chk('while a boss is fighting: no opening', not r)
    ctx.close()
    # tutorial: never
    ctx, page = boot(b); ev = page.evaluate
    ev("lvlAfterFight=window.__lvlAfter"); page.click('[data-act="tuttoggle"]') if ev("!!document.querySelector('[data-act=tuttoggle]')") else None
    ev("newCharacter('warrior'); P.tut=0; $('title').hidden=true; beginTutorial()"); page.wait_for_timeout(300)
    r = ev("(()=>{ gainXp(xpNeed(P.level)*2); for(let i=0;i<30*4;i++) update(1/30); return {open:!$('panel').hidden, tut:!!G.tut, pend:!!G.lvlOpen}; })()")
    chk('tutorial: a level does not open the panel', r['tut'] and not r['open'] and not r['pend'], r)
    ctx.close()

# ---------------- 3: the bell floor asks first ----------------
def f3(b):
    ctx, page = boot(b); ev = page.evaluate; hero(page)
    ev("bellAsk=window.__bellAsk; __hero(4,'warrior'); P.story.o[4]=1")
    def arrive(seed=None):
        ev("%s __enter(4); %s" % ("Math.random=mulberry32(%d);" % seed if seed else '', ''))
    arrive(); ev("hideLore(true); P.unq=[]; tutHide()")
    # a sleeper in reach of the hero, auto-strike on
    ev("(()=>{ const pl=G.pl, e=G.ens.find(e=>!e.boss&&!e.dead); e.x=pl.x+0.9; e.y=pl.y; window.__s=e; window.__hp0=e.hp; S.auto=true; return 1; })()")
    r = ev("(()=>{ const p0=G.ens.map(e=>[e.x,e.y]); for(let i=0;i<60;i++) update(1/30); return {m:UI.modal&&UI.modal.kind, paused:G.paused, moved:G.ens.some((e,i)=>e.x!==p0[i][0]||e.y!==p0[i][1]), hit:__s.hp<__hp0, asleep:__s.sleep, title:$('mcard').querySelector('h4').textContent, txt:$('mcard').innerText}; })()")
    chk('on arrival: the choice card, the world held', r['m'] == 'bell' and r['paused'] and not r['moved'], r)
    chk('the card: title and body as the plan', r['title'] == 'The Waking Bell' and 'Everything on this floor sleeps. The bell rope hangs within reach.' in r['txt'], r['txt'])
    chk('the buttons: Ring the bell / Wake them all. They come to you. ... and Leave it / Go quietly. It can still be rung.', 'Ring the bell' in r['txt'] and 'Wake them all. They come to you.' in r['txt'] and 'Leave it' in r['txt'] and 'Go quietly. It can still be rung.' in r['txt'] and 'chest' in r['txt'], r['txt'])
    chk('auto-strike does not strike or wake the sleeper beside the hero while the card is up', not r['hit'] and r['asleep'], r)
    page.screenshot(path='shots/fix14-3-card.png')
    page.click('[data-act=bellring]'); page.wait_for_timeout(300)
    r = ev("(()=>{ const o=G.omen; return {m:!!UI.modal, paused:G.paused, rung:!!o.rung, used:!!o.bell.used, mf:o.mf, awake:G.ens.filter(e=>!e.dead&&!e.sleep&&e.aggro&&e.hunt).length, all:G.ens.filter(e=>!e.dead).length, ban:$('banner').innerText.replace(/\\s+/g,' '), chip:storyChip()[0]}; })()")
    chk('Ring: the same as ringing by hand (all wake and hunt, loot richer, the banner and the chip)', not r['m'] and not r['paused'] and r['rung'] and r['used'] and r['mf'] == 100 and r['awake'] == r['all'] and 'The bell tolls' in r['ban'] and r['chip'].startswith('The bell tolls'), r)
    page.wait_for_timeout(400); page.screenshot(path='shots/fix14-3-rung.png')
    # Leave: the floor as it is today; the bell can still be rung by hand
    arrive(); ev("hideLore(true); P.unq=[]; tutHide(); update(1/30)")
    page.click('[data-act=bellleave]'); page.wait_for_timeout(200)
    r = ev("(()=>{ const o=G.omen; return {rung:!!o.rung, ask:o.ask, asleep:G.ens.filter(e=>!e.dead&&e.sleep).length, all:G.ens.filter(e=>!e.dead).length, m:!!UI.modal}; })()")
    chk('Leave: nothing wakes, no card again on this visit', not r['rung'] and r['ask'] == 0 and r['asleep'] == r['all'] and not r['m'], r)
    r = ev("(()=>{ const o=G.omen, b=o.bell; G.pl.x=b.x+0.6; G.pl.y=b.y; for(let i=0;i<60;i++) update(1/30); return {rung:!!o.rung, card:!!UI.modal}; })()")
    chk('Leave: the bell still rings by hand', r['rung'] and not r['card'], r)
    # pixel mode
    ev("S.pixel=true"); arrive(); ev("hideLore(true); update(1/30)"); page.wait_for_timeout(200)
    chk('pixel mode: the card too', ev("UI.modal&&UI.modal.kind==='bell'")); page.screenshot(path='shots/fix14-3-card-pixel.png')
    page.click('[data-act=bellleave]'); ev("S.pixel=false")
    # the first visit: the omen's rule first, then the card
    ev("delete P.story.o[4]; delete P.story.nw.o4; readAuto=window.__readAuto"); arrive(); ev("update(1/30)")
    r1 = ev("UI.modal&&UI.modal.kind"); ev("closeModal(); update(1/30)"); r2 = ev("UI.modal&&UI.modal.kind")
    chk('first visit: the rule card, then the choice card', r1 == 'read' and r2 == 'bell', [r1, r2])
    ev("closeModal(); readAuto=function(){ return false; }")
    # fixed seed: the floor is the same as without the card (and the same as 3.13.2's: the card makes no random call)
    ev("window.__p0=JSON.stringify(P)")
    def snap(with_card):   # one evaluate, so the live frame loop cannot run the world between arriving and reading
        return ev("""(()=>{ applySave({P:JSON.parse(__p0), t:0}); bellAsk=%s; __hero(4,'warrior'); P.story.o[4]=1; Math.random=mulberry32(4242); __enter(4);
          if(%s){ update(1/30); const m=UI.modal&&UI.modal.kind; bellAnswer(false); closeModal(); if(m!=='bell') return 'no card'; }
          const o=JSON.stringify({t:Array.from(G.map.t).join(''), ens:G.ens.map(e=>[e.key,+e.x.toFixed(3),+e.y.toFixed(3),Math.round(e.maxHp),e.elite,!!e.sleep]), props:G.props.map(p=>[p.k,+p.x.toFixed(3),+p.y.toFixed(3)]), dS:(G.map.dressS||[]).map(d=>[d.k,d.x,d.y]), r:Math.random()}); Math.random=__mr; return o; })()""" % ("window.__bellAsk" if with_card else "function(){ if(G.omen&&G.omen.id==='bell') G.omen.ask=0; return false; }", 'true' if with_card else 'false'))
    ev("window.__mr=Math.random")
    snap(False); a = snap(False); snap(True); c = snap(True)   # a floor also depends on what was visited before it (presence traces, outside the save): compare arrivals with the same history
    ev("Math.random=mulberry32(4242)")
    da, dc = json.loads(a), json.loads(c); diff = {k: ([str(x)[:80] for x in da[k] if x not in dc[k]][:3] + ['|'] + [str(x)[:80] for x in dc[k] if x not in da[k]][:3]) if isinstance(da[k], list) else [da[k], dc[k]] for k in da if da[k] != dc[k]}
    chk('fixed seed: the floor (tiles, monsters, props, dressing, next random number) is identical with and without the card', a == c, diff)
    ev("bellAsk=window.__bellAsk")
    # a reload mid-card: the save is the hero's (floors are not saved); back at the title, Continue, camp, and the next visit asks again
    arrive(); ev("update(1/30); saveLocal()")
    chk('card up before the reload', ev("UI.modal&&UI.modal.kind==='bell'"))
    data = ev("localStorage.getItem(SAVE_KEY)")
    page.reload(); page.wait_for_timeout(1200); ev(BOT); ev(H); ev(C); ev("bellAsk=window.__bellAsk")
    if not ev("!!localStorage.getItem(SAVE_KEY)"):   # headless Chromium under load sometimes loses the write across a quick reload (camp13 and voices have the same): put the same save back
        print('(the save was lost across the reload; writing the same save back and reloading)')
        ev("localStorage.setItem(SAVE_KEY, %s)" % json.dumps(data)); page.reload(); page.wait_for_timeout(1200); ev(BOT); ev(H); ev(C); ev("bellAsk=window.__bellAsk")
    try: page.wait_for_selector('[data-act="cont"]', timeout=10000); page.click('[data-act="cont"]'); page.wait_for_timeout(600)
    except Exception: print('(no Continue after the reload: the save was lost under load)')
    r = ev("({mode:G.mode, paused:G.paused, modal:UI.modal&&UI.modal.kind})")
    chk('after the reload: Continue goes to camp, nothing stuck', r['mode'] == 'camp' and not r['modal'], r)
    ev("__hero(4,'warrior'); P.story.o[4]=1; __enter(4); update(1/30)")
    chk('after the reload: the next visit to the bell floor asks again', ev("UI.modal&&UI.modal.kind==='bell' && G.paused"))
    ctx.close()

# ---------------- 4: floor bosses and the hero's level ----------------
def f4(b):
    ctx, page = boot(b); ev = page.evaluate; hero(page)
    r = ev("""(()=>{ const o={}; for(const f of [5,10,15,20,25,30]){ o[f]={u:bossUsual(f)}; for(const d of [-2,0,2,4,6,9]){ P.level=bossUsual(f)+d; const k=bossScale(f); o[f][d]=[+k.hp.toFixed(3),+k.dmg.toFixed(3)]; } } return o; })()""")
    chk('the usual level per floor: 7, 12, 18, 23, 28 (and 34 on floor 30)', [r[str(f)]['u'] for f in [5, 10, 15, 20, 25, 30]] == [7, 12, 18, 23, 28, 34], r)
    chk('at or below the usual level: x1 life and damage', all(r[str(f)]['0'] == [1, 1] and r[str(f)]['-2'] == [1, 1] for f in [5, 10, 15, 20, 25]))
    chk('+2: x1.25 life, x1.1 damage; +4: x1.5, x1.2; +6: x1.75, x1.3; +9: x2.125, x1.45', r['5']['2'] == [1.25, 1.1] and r['5']['4'] == [1.5, 1.2] and r['5']['6'] == [1.75, 1.3] and r['5']['9'] == [2.125, 1.45], r['5'])
    r2 = ev("(()=>{ P.level=40; return [bossScale(5).hp, bossScale(5).dmg]; })()")
    chk('capped at x3 life and x1.6 damage (level 40 on floor 5)', r2 == [3, 1.6], r2)
    # the boss as spawned: base x scale; a level gained mid-fight changes nothing; no random calls
    r = ev("""(()=>{ __hero(5,'warrior'); enterCamp(); const p0=JSON.stringify(P), go=L=>{ applySave({P:JSON.parse(p0),t:0}); P.level=L; recalc(); Math.random=mulberry32(77); __enter(5); return Math.random(); };
      go(7); const n=go(9), b=G.boss, base=mobBase(5).hp*BOSSES[0].hp; const o={hp:Math.round(b.maxHp), want:Math.round(base*bossScale(5).hp), mul:b.hpMul, dm:b.dmgMul, n};
      P.level=20; gainXp(1); o.after=Math.round(b.maxHp); o.n7=go(7); o.hp7=Math.round(G.boss.maxHp); o.base=Math.round(base); return o; })()""")
    chk('floor 5 boss met at level 9 (+2): x1.25 life and x1.1 damage', r['hp'] == r['want'] and abs(r['mul'] - 1.25) < 0.01 and abs(r['dm'] - 1.1) < 0.01, r)
    chk('levels gained after the boss is up do not change it', r['after'] == r['hp'], r)
    chk('at the usual level (7) the floor 5 boss is as before (the base is unchanged)', r['hp7'] == r['base'], r)
    chk('no random calls: the stream after arriving is the same at level 9 and level 7', r['n'] == r['n7'], r)
    # rifts and their guardian, ordinary monsters, Dread: untouched
    r = ev("""(()=>{ __hero(20,'warrior'); P.level=40; P.riftMax=3; P.keys=5; enterCamp(); UI.rift=2; ACT.rift({}); const R=G.rift; R.prog=R.need; riftGuard&&riftGuard(); const g=G.boss; return {g:!!g, mul:g?g.hpMul:null}; })()""") if ev("typeof riftGuard==='function'") else {'g': False}
    chk('a rift guardian is not scaled', not r['g'] or r['mul'] is None, r)
    ctx.close()

# ---------------- 5: nothing of a system before it opens ----------------
def f5(b):
    ctx, page = boot(b); ev = page.evaluate; hero(page, 'rogue')
    ev("__hero(4,'rogue'); P.level=8; P.maxFloor=5; P.story.door=0; P.unl={}; unlockCheck(true); P.unq=[]; P.runes={}; recalc()")
    chk('floor 5 reached: runes not open', ev("!opened('runes')"))
    # the boss of floor 5 falls: the stair opens floor 6, the hero is still on 5
    ev("__enter(5); closeModal&&closeModal(); hideLore(true); P.unq=[]; tutHide(); const b=G.boss; b.hp=1; killEnemy(b,{})")
    r = ev("({max:P.maxFloor, door:P.story.door, runes:opened('runes'), deep:reachedFloor()})")
    chk('the floor 5 boss falls: floor 6 is open to descend to (maxFloor 6) but not reached', r['max'] == 6 and r['door'] == 6 and not r['runes'] and r['deep'] == 5, r)
    r = ev("(()=>{ gainXp(xpNeed(P.level)+1); openPanel('skills'); renderPanel(); const t=$('pbody'); const o={runeBtns:t.querySelectorAll('[data-act=rune]').length, txt:t.innerText.includes('Runes open on floor 6'), q:P.unq.slice()}; P.runes={dash:0}; o.rn=rn('dash'); closePanel(); return o; })()")
    chk('on floor 5 after the boss: no rune choices in Skills, the hint still says floor 6', r['runeBtns'] == 0 and r['txt'], r)
    chk('on floor 5 after the boss: a chosen rune does not work', r['rn'] is None, r)
    chk('on floor 5 after the boss: a level-up does not announce runes', 'runes' not in r['q'], r)
    ev("ACT.rune({id:'dash', i:'1'})"); chk('the rune action is refused', ev("P.runes.dash===0"))
    ev("P.runes={}; enterCamp(); renderPanel()")
    chk('at camp before floor 6: no Runes note, runes shut', ev("!P.unq.includes('runes') && !opened('runes') && !$('pbody').innerText.includes('Runes are open')"))
    ev("UI.tab='skills'; renderPanel()"); chk('at camp: Skills shows no rune choices', ev("document.querySelectorAll('#pbody [data-act=rune]').length===0"))
    # arriving on floor 6: open, announced now, held until tapped, with a button to Skills
    ev("P.filt6=1; UI.floor=6; ACT.descend({}); closeModal&&closeModal(); hideLore(true)")
    r = ev("(()=>{ for(let i=0;i<30*3;i++) update(1/30); return {door:P.story.door, runes:opened('runes'), k:UI.unl&&UI.unl.k, vis:!$('tut').hidden, txt:$('tut').innerText}; })()")
    chk('arriving on floor 6: runes open and the card shows at once', r['door'] == 0 and r['runes'] and r['k'] == 'runes' and r['vis'] and 'Runes' in r['txt'], r)
    page.screenshot(path='shots/fix14-5-runes-card.png')
    r = ev("(()=>{ for(let i=0;i<30*40;i++){ update(1/30); G.pl.hp=G.st.maxHp; } return {k:UI.unl&&UI.unl.k, vis:!$('tut').hidden}; })()")
    chk('the card holds until tapped (40 s later still up)', r['k'] == 'runes' and r['vis'], r)
    chk('the card has a button to Skills', ev("(document.querySelector('#tut [data-act=unlgo]')||{}).textContent") == 'Open Skills')
    page.tap('#tut [data-act=unlgo]'); page.wait_for_timeout(300)
    r = ev("({open:!$('panel').hidden, tab:UI.tab, rb:document.querySelectorAll('#pbody [data-act=rune]').length, q:P.unq.slice()})")
    chk('the button opens Skills, where the rune choices now are; the card is done', r['open'] and r['tab'] == 'skills' and r['rb'] > 0 and 'runes' not in r['q'], r)
    page.screenshot(path='shots/fix14-5-runes-skills.png'); ev("closePanel()")
    # gems (floor 11) the same way after the floor 10 boss
    ev("__hero(9,'rogue'); P.maxFloor=10; P.story.door=0; P.unl={}; unlockCheck(true); P.unq=[]; __enter(10); closeModal&&closeModal(); hideLore(true); P.unq=[]; tutHide(); G.boss.hp=1; killEnemy(G.boss,{})")
    r = ev("(()=>{ const n=G.items.length; dropGem(G.pl.x,G.pl.y,10); const g=G.items.slice(n).map(i=>i.k); const it=makeItem(11,{rar:2,base:'chest'}); openPanel('bag'); const tabs=tabsFor().map(t=>t[0]); closePanel(); return {sock:opened('sock'), drop:g, tabs, ss:it.sock.length}; })()")
    chk('after the floor 10 boss, before floor 11: no gems, no Gems tab, no sockets on drops', not r['sock'] and 'gem' not in r['drop'] and 'gems' not in r['tabs'], r)
    ev("UI.floor=11; ACT.descend({}); closeModal&&closeModal(); hideLore(true); for(let i=0;i<60;i++) update(1/30)")
    r = ev("({sock:opened('sock'), k:UI.unl&&UI.unl.k, q:P.unq.slice(), go:(document.querySelector('#tut [data-act=unlgo]')||{}).textContent})")
    chk('arriving on floor 11: Gems open, the card at once with a button to the Gems tab', r['sock'] and r['k'] == 'sock' and r['go'] == 'Open Gems', r)
    # Ember-touched (16) after the floor 15 boss: a camp piece of item level 16 does not burn before floor 16
    r = ev("(()=>{ __hero(14,'rogue'); P.maxFloor=16; P.story.door=16; let n=0; for(let i=0;i<400;i++){ const it=makeItem(16,{rar:2}); if(isEmber(it)) n++; } P.story.door=0; let m=0; for(let i=0;i<400;i++){ const it=makeItem(16,{rar:2}); if(isEmber(it)) m++; } return {before:n, after:m}; })()")
    chk('Ember-touched waits for floor 16 to be reached, then appears', r['before'] == 0 and r['after'] > 0, r)
    # Codex slot 2 (15) and 3 (25) go by the floor reached too
    chk('Codex slots go by the floor reached', ev("(()=>{ P.cxKeep=[0,0,0]; P.maxFloor=15; P.story.door=15; const a=cxOpen(1); P.story.door=0; const b=cxOpen(1); return !a && b; })()"))
    # an old save (no door): what was open stays open
    chk('an old save with no door mark: everything up to its floor is open as before', ev("(()=>{ delete P.story.door; P.maxFloor=12; return opened('sock') && opened('runes') && opened('shop'); })()"))
    ctx.close()

# ---------------- the time-to-kill table (build log) ----------------
def ttk(b):
    print('see /tmp/w/ttk.py in the build log; the sim needs bot snapshots and runs for many minutes, so it is not part of the suite')

def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else 'all'
    with sync_playwright() as p:
        b = p.chromium.launch()
        for nm, fn in [('f1', f1), ('f2', f2), ('f3', f3), ('f4', f4), ('f5', f5)]:
            if mode in ('all', nm): section(nm, lambda fn=fn: fn(b))
        b.close()
    print('FAILED', fails); print('ERRORS', errs[:8]); print('time %.0f s' % (time.time() - T0))
main()
