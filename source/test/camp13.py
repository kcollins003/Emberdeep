# 3.13 Part A "The camp, warmer": the pinned Descend bar and the cut page (A1), the receipt at the fire (A2), the fire's sound (A3, headless only),
# the fire burning low until tapped (A4), one size rule for everyone on the painting (A5).
# usage: python3 test/camp13.py            -> checks + shots/camp13-*.png ; one line per check ending True/False, then FAILED [...] and ERRORS [...]
#        python3 test/camp13.py shots      -> only the A5 comparison screenshots (CAMP_URL=... and CAMP_TAG=before to shoot another build)
import json, os, sys, time, traceback
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
URL = os.environ.get('CAMP_URL', 'file:///home/claude/game/web/index.html'); TAG = os.environ.get('CAMP_TAG', 'after'); errs = []; fails = []; T0 = time.time()
def chk(name, ok, extra=''):
    print(name, str(extra).replace('False', 'no').replace('True', 'yes')[:500], bool(ok))
    if not ok: fails.append(name)
C = r'''
window.__box = el => { if(typeof el==='string') el=document.querySelector(el); if(!el) return null; const r=el.getBoundingClientRect(); return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]; };
window.__end = function(e){ const s=P.story; s.fin=1; s.end=e; s.ends=s.ends||{}; s.ends[e]=1; if(typeof worldChose==='function') worldChose(e); };
window.__camp = function(){ closeModal&&closeModal(); P.note36=0; P.unq=[]; enterCamp(); closeModal&&closeModal(); UI.tab='camp'; renderPanel(); $('pbody').scrollTop=0; };
// a run: descend from camp, let fn change what the run brought, come back (dead: by dying)
window.__run = function(fn, dead){ UI.floor=Math.min(P.maxFloor, UI.floor||1); ACT.descend({}); closeModal&&closeModal(); if(fn) fn(); if(dead){ die(); } enterCamp(); closeModal&&closeModal(); return P.story.rcp ? P.story.rcp.t : null; };
window.__hour = 3600e3;
0;
'''
def boot(b, w=390, h=844, init='', dpr=1, reduced=False):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, has_touch=True, is_mobile=True, reduced_motion='reduce' if reduced else 'no-preference'); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1');localStorage.setItem('emberdeep.read1','1')}catch(e){}" + init)
    page.goto(URL); page.wait_for_timeout(900); page.evaluate(BOT); page.evaluate(H); page.evaluate(C)
    return ctx, page
def hero(page, origin='warrior'): page.click('[data-k="%s"]' % origin); page.wait_for_timeout(500)
def settle(page, ms=1400):   # the painting, the people and the hero strip load lazily
    page.wait_for_timeout(ms); page.evaluate("renderPanel()"); page.wait_for_timeout(250)
def section(name, fn):
    t = time.time()
    try: fn()
    except Exception:
        print('Traceback in section', name); traceback.print_exc(); fails.append('section ' + name)
    print('-- section %s %.0f s' % (name, time.time() - t))

# ---------------- A1: the bar and the page ----------------
def a1(b):
    for (w, h) in [(390, 844), (375, 667)]:
        ctx, page = boot(b, w, h); ev = page.evaluate; hero(page); settle(page)
        tag = '%d' % w
        def bar(): return ev("({bar:__box('#campDescend'), foot:__box('#pfoot'), vh:innerHeight, fire:__box('#atFire .kick'), line:__box('#atFire .atline, #atFire .rcpt'), txt:($('campDescend')||{}).textContent||'', hidden:$('campbar')?$('campbar').hidden:true})")
        r = bar(); first = r
        chk('%s new hero: bar on the first screen, above and clear of the currency bar' % tag, r['bar'] and r['bar'][1] >= 0 and r['bar'][1] + r['bar'][3] <= r['foot'][1] + 1, r)
        chk('%s new hero: the bar reads Descend · Floor 1' % tag, r['txt'] == 'Descend · Floor 1', r['txt'])
        chk('%s new hero: one Descend in the page, and it is the bar (same data-act)' % tag, ev("document.querySelectorAll('[data-act=descend]').length===1 && !!document.querySelector('#campbar [data-act=descend]')"))
        page.screenshot(path='shots/camp13-a1-%s-new.png' % tag)
        chk('%s new hero: the safe-ground explainer shows on the first visit' % tag, ev("!!document.querySelector('.campwhy')"))
        # floor 12
        ev("__hero(12,'warrior'); recalc(); __camp()"); settle(page)
        r = bar()
        chk('%s floor 12: bar on the first screen, clear of the currency bar' % tag, r['bar'][1] >= 0 and r['bar'][1] + r['bar'][3] <= r['foot'][1] + 1, r)
        chk('%s floor 12: the bar does not cover the first line of At the fire' % tag, r['line'] is None or r['line'][1] + 20 <= r['bar'][1], r)
        chk('%s floor 12: the bar does not move (same box as the new hero)' % tag, r['bar'] == first['bar'], [r['bar'], first['bar']])
        chk('%s the bar text follows the picker' % tag, (ev("ACT.floor({d:'-1'}); renderPanel(); $('campDescend').textContent")) == 'Descend · Floor 11')
        ev("UI.floor=12; renderPanel()")
        page.screenshot(path='shots/camp13-a1-%s-f12.png' % tag)
        gone = ev("""(()=>{ const t=$('pbody').innerText; return {deep:/Deepest floor reached/.test(t), power:/Attack damage/.test(t), kills:/\\bKills\\b/.test(t)&&/Bosses slain/.test(t), forge:/Forge tempers/.test(t), last:/Last run/.test(t), slabDescend:!!document.querySelector('#pbody [data-act=descend]')}; })()""")
        chk('%s cut: deepest-floor line, power numbers, kills row, Forge/Trade hint, Last run, the slab\'s own Descend' % tag, not any(gone.values()), gone)
        # two "more" taps and a bet: the bar does not move
        ev("(()=>{ for(let i=0;i<2;i++) if(campCanMore()) { campMore(); } renderPanel(); })()"); page.wait_for_timeout(100)
        r2 = bar(); chk('%s after two more taps: the bar has not moved' % tag, r2['bar'] == first['bar'], r2['bar'])
        if ev("!!document.querySelector('[data-act=bettake]')"):
            ev("document.querySelector('[data-act=bettake]').click()"); page.wait_for_timeout(100)
        r2 = bar(); chk('%s after a bet: the bar has not moved' % tag, r2['bar'] == first['bar'], r2['bar'])
        if w == 375: page.screenshot(path='shots/camp13-a1-375-f12-more.png')
        # Dread, Daily and Rifts sit right under the stair slab
        ev("P.maxFloor=24; P.dreadMax=2; P.keys=2; recalc(); unlockCheck(); __camp()"); settle(page, 400)
        o = ev("""(()=>{ const sl=[...document.querySelectorAll('#pbody > .slab, #pbody > *')]; const fl=document.querySelector('#pbody .floorsel'); const stair=fl&&fl.closest('.slab'); const i=sl.indexOf(stair); const next=sl.slice(i+1, i+4).map(e=>e.innerText.slice(0,24)); return {i, next}; })()""")
        chk('%s endgame: Dread, Daily trial and Rifts right under the stair slab' % tag, o['i'] >= 0 and any('Dread' in x for x in o['next']) and any('Daily' in x for x in o['next']), o)
        # each ending world: the bar in place
        for e in ['carry', 'keep', 'kindle']:
            ev("__end('%s'); P.maxFloor=26; recalc(); __camp()" % e); settle(page, 500)
            r = bar(); chk('%s after the %s ending: bar in the same place' % (tag, e), r['bar'] == first['bar'] and r['bar'][1] + r['bar'][3] <= r['foot'][1] + 1, r['bar'])
            page.screenshot(path='shots/camp13-a1-%s-%s.png' % (tag, e))
        # only on the Camp tab at camp
        ev("UI.tab='bag'; renderPanel()"); chk('%s the bar is not on the Bag tab' % tag, ev("$('campbar').hidden"))
        ev("UI.tab='camp'; renderPanel()")
        ev("UI.floor=3; ACT.descend({}); closeModal&&closeModal()"); page.wait_for_timeout(200)
        chk('%s Descend from the bar went down; no bar in the dungeon panel' % tag, ev("G.mode==='dungeon' && (openPanel('bag'), $('campbar').hidden)"))
        ev("closePanel()")
        ctx.close()
    # explainer: first three visits only; pixel mode has the bar too; Descend by tapping the bar, boon gate included
    ctx, page = boot(b); ev = page.evaluate; hero(page); settle(page, 600)
    v = ev("(()=>{ const o=[]; for(let i=0;i<5;i++){ o.push([P.story.cv.n, !!document.querySelector('.campwhy')]); G.mode='dungeon'; __camp(); } return o; })()")
    chk('the safe-ground explainer on visits 1 to 3 only', [x[1] for x in v] == [x[0] <= 3 for x in v] and v[0][1] and not v[-1][1], v)
    ev("S.pixel=true; __camp()"); page.wait_for_timeout(300)
    chk('pixel mode: the bar is there too', ev("!$('campbar').hidden && !!document.querySelector('#campbar [data-act=descend]')"))
    page.screenshot(path='shots/camp13-a1-pixel.png')
    ev("S.pixel=false; __camp()")
    page.tap('#campDescend'); page.wait_for_timeout(300)
    chk('tapping the bar descends (floor 1)', ev("G.mode==='dungeon' && G.floor===1"))
    ev("__hero(20,'warrior'); P.maxFloor=20; enterCamp(); UI.floor=20; renderPanel(); window.__bg=0; const o=boonGate; boonGate=function(f){ window.__bg++; return o(f); }; 0"); page.wait_for_timeout(200)
    page.tap('#campDescend'); page.wait_for_timeout(300)
    chk('the bar goes through the boon gate as before', ev("window.__bg===1"))
    ctx.close()

# ---------------- A2: the receipt ----------------
def a2(b):
    ctx, page = boot(b); ev = page.evaluate; hero(page); settle(page, 500)
    chk('first-ever visit: no receipt', ev("!document.querySelector('.rcpt') && !P.story.rcp"))
    ev("__hero(12,'warrior'); P.maxFloor=12; recalc(); __camp()")
    R = 'RECEIPT'
    one = {
        'floorNew': ("()=>{ P.maxFloor=13; }", "vText(RECEIPT.floorNew,{n:13})"),
        'boss': ("()=>{ const e={boss:1, name:'The Bone King', x:0, y:0}; rcBoss(e); }", "vText(RECEIPT.boss,{name:bossName({boss:1,name:'The Bone King',x:0,y:0})})"),
        'level': ("()=>{ P.level+=1; }", "vText(RECEIPT.level,{n:P.level,d:1})"),
        'legend': ("()=>{ rcAdd('leg'); }", "vText(RECEIPT.legend,{n:1})"),
        'legends': ("()=>{ rcAdd('leg'); rcAdd('leg'); }", "vText(RECEIPT.legends,{n:2})"),
        'echo': ("()=>{ rcAdd('ech'); }", "vText(RECEIPT.echo,{n:1})"),
        'shards': ("()=>{ P.shards=(P.shards||0)+3; }", "vText(RECEIPT.shards,{n:3})"),
        'key': ("()=>{ P.keys=(P.keys||0)+1; }", "vText(RECEIPT.key,{n:1})"),
        'gold': ("()=>{ P.gold+=210; }", "vText(RECEIPT.gold,{n:fmt(210)})"),
    }
    for k, (fn, want) in one.items():
        r = ev("(()=>{ const t=__run(%s); return [t, RECEIPT.lead+' '+%s+'.']; })()" % (fn, want))
        chk('receipt, one item: ' + k, r[0] == r[1], r)
    r = ev("""(()=>{ const t=__run(()=>{ P.gold+=99; P.keys+=1; P.shards+=1; rcAdd('ech'); rcAdd('leg'); P.level+=2; rcBoss({boss:1,name:'Gorrak',x:0,y:0}); P.maxFloor=14; }); return [t, P.level]; })()""")
    chk('receipt: four at most, in order (first floor, boss, level, legendary)', r[0].startswith(ev("RECEIPT.lead")) and r[0].count(',') == 3 and r[0].index(ev("vText(RECEIPT.floorNew,{n:14})")) < r[0].index('Gorrak') < r[0].index(ev("vText(RECEIPT.level,{n:%d,d:2})" % r[1])) < r[0].index(ev("vText(RECEIPT.legend,{n:1})")) and 'gold' not in r[0], r)
    r = ev("(()=>{ P.gold=1000; return __run(()=>{ P.gold+=300; }, true); })()")
    lost = ev("Math.floor(1300*0.1)")
    chk('receipt after a death with gold dropped', r == ev("RECEIPT.lead+' '+vText(RECEIPT.goldLost,{n:fmt(300),l:fmt(%d)})+'.'" % lost), [r, lost])
    r = ev("(()=>{ P.gold=0; return __run(null, true); })()")
    chk('receipt after a death with nothing gained and nothing dropped: the lesson', r == ev("RECEIPT.bareDead"), r)
    r = ev("(()=>{ P.gold=0; return __run(()=>{ P.gold+=9; }, true); })()")
    chk('receipt after a death with no gold dropped (9 gold: a tenth rounds to 0): plain gold', r == ev("RECEIPT.lead+' '+vText(RECEIPT.gold,{n:fmt(9)})+'.'"), r)
    r = ev("__run(null)")
    chk('receipt: a live return with nothing: your life', r == ev("RECEIPT.bare"), r)
    chk('the receipt is the first line inside At the fire', ev("(()=>{ const a=$('atFire'); const k=a.querySelector('.kick'); return k && k.nextElementSibling && k.nextElementSibling.classList.contains('rcpt'); })()"))
    page.screenshot(path='shots/camp13-a2-receipt.png')
    # reload mid-run: what was counted is kept; then from the title with no run since: the last one again, dimmer; dropped once the next descent starts
    ev("UI.floor=12; ACT.descend({}); closeModal&&closeModal(); P.gold+=77; rcAdd('ech'); saveLocal()")
    data = ev("localStorage.getItem(SAVE_KEY)"); page.wait_for_timeout(500)
    page.reload(); page.wait_for_timeout(900); ev(BOT); ev(H); ev(C)
    if not ev("!!localStorage.getItem(SAVE_KEY)"):
        # under load, headless Chromium sometimes loses a local-storage write across a quick reload (voices.py has the same flake): put the same save back and reload again
        print('(the save was lost across the reload; writing the same save back and reloading)')
        ev("localStorage.setItem(SAVE_KEY, %s)" % json.dumps(data)); page.reload(); page.wait_for_timeout(900); ev(BOT); ev(H); ev(C)
    try: page.wait_for_selector('[data-act="cont"]', timeout=15000)
    except Exception:
        print('no Continue after reload: title', ev("($('title')||{}).hidden"), '| menu', ev("($('tmenu')||{}).innerText||''")[:120], '| mode', ev("G.mode"), '| P', ev("!!P"), '| save', ev("(()=>{ const d=localStorage.getItem(SAVE_KEY); return d?d.length:0; })()")); page.screenshot(path='shots/camp13-reload-debug.png'); raise
    page.click('[data-act="cont"]'); page.wait_for_timeout(500)
    r = ev("({t:P.story.rcp&&P.story.rcp.t, dim:!!document.querySelector('.rcpt.dim'), shown:!!document.querySelector('.rcpt')})")
    chk('reload mid-run: the receipt is built from what was counted', r['t'] and '77' in r['t'] and 'echo' in r['t'] and r['shown'] and not r['dim'], r)
    ev("showTitle()"); page.click('[data-act="cont"]'); page.wait_for_timeout(400)
    r = ev("({t:P.story.rcp&&P.story.rcp.t, dim:!!document.querySelector('.rcpt.dim')})")
    chk('from the title with no run since: the last receipt, dimmer', r['t'] and r['dim'], r)
    page.screenshot(path='shots/camp13-a2-dim.png')
    ev("UI.floor=12; ACT.descend({}); closeModal&&closeModal()")
    chk('the next descent drops it', ev("P.story.rcp===null"))
    ev("enterCamp()")
    ev("S.pixel=true; __run(()=>{ P.gold+=5; }); renderPanel()"); page.wait_for_timeout(200)
    chk('pixel mode: the receipt shows (it is text)', ev("!!document.querySelector('.rcpt') && document.querySelector('.rcpt').textContent.includes('5 gold')"))
    ev("S.pixel=false")
    # an old save: no rc, no rcp: no receipt, no error
    ev("delete P.story.rc; delete P.story.rcp; storyDefaults(); __camp()")
    chk('old save without the receipt state: loads, nothing shown', ev("!document.querySelector('.rcpt')"))
    ctx.close()

# ---------------- A4: the fire ----------------
def a4(b):
    ctx, page = boot(b); ev = page.evaluate; hero(page)
    chk('a new hero\'s fire counts as just fed (lit)', ev("fireState()==='lit' && Math.abs(P.story.fr.t-Date.now())<60000"))
    ev("__hero(12,'warrior'); recalc(); __camp()"); settle(page)
    st = ev("""(()=>{ const f=P.story.fr, n=Date.now(), o={}; window.__fireNow=n; for(const [k,a] of [['m5',5*60e3],['m19',19*60e3],['m21',21*60e3],['h7',7*3600e3],['h9',9*3600e3]]){ f.t=n-a; o[k]=fireState(); } window.__fireNow=undefined; f.t=Date.now(); return o; })()""")
    chk('three states by time since fed: lit < 20 min, low to 8 h, coals after', st == {'m5': 'lit', 'm19': 'lit', 'm21': 'low', 'h7': 'low', 'h9': 'coals'}, st)
    chk('lit: no tap target on the fire', ev("__camp(), !document.querySelector('.ffeed')"))
    page.screenshot(path='shots/camp13-fire-lit.png')
    # low: hint once, the scene dims, a target of at least 56 px
    ev("P.story.fr.h=0; P.story.fr.t=Date.now()-__hour; __camp()"); page.wait_for_timeout(200)
    r = ev("({cls:document.querySelector('.campscene').className, hint:($('atFire').querySelector('.fhint')||{}).textContent||'', btn:__box('.ffeed'), h:P.story.fr.h})")
    chk('low: the scene shows it, and the hint shows the first time', 'fire-low' in r['cls'] and r['hint'] == ev("FIRE_HINT") and r['h'] == 1, r)
    chk('the fire\'s tap area is at least 56 px', r['btn'] and r['btn'][2] >= 56 and r['btn'][3] >= 56, r['btn'])
    page.screenshot(path='shots/camp13-fire-low.png')
    ev("G.mode='dungeon'; __camp()")
    chk('the hint shows only once per hero', ev("fireState()==='low' && !document.querySelector('.fhint')"))
    # the fire tap does not open Pack, Lucky or Trophies, and those still open
    hits = ev("""(()=>{ const at=el=>{ const r=el.getBoundingClientRect(); return document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); }; const f=document.querySelector('.ffeed'); const o={fire: at(f)===f};
      for(const s of ['.spot[data-t=bag]', '.spot.spluck', '.spot.sphall']){ const e=document.querySelector(s); if(e) o[s]=at(e)===e || e.contains(at(e)); } return o; })()""")
    chk('the fire, Pack, Lucky and Trophies each get their own taps', all(hits.values()), hits)
    seen0 = ev("JSON.stringify(P.story.cv.seen)")
    page.tap('.ffeed'); page.wait_for_timeout(200)
    r = ev("({tab:UI.tab, modal:!!UI.modal, st:fireState(), l:P.story.fr.l, flare:document.querySelector('.campscene').className.includes('fire-flare'), seen:JSON.stringify(P.story.cv.seen)})")
    chk('feeding from low: one tap, the fire is lit, a low line with no speaker, the flare', r['tab'] == 'camp' and not r['modal'] and r['st'] == 'lit' and r['l']['w'] == '' and r['l']['t'] in ev("FIRE_FED.low") and r['flare'], r)
    chk('feeding makes no change to cv.seen', r['seen'] == seen0)
    chk('the line shows in At the fire under the receipt', ev("!!$('atFire').querySelector('.ffed') && $('atFire').querySelector('.ffed').textContent===P.story.fr.l.t"))
    page.screenshot(path='shots/camp13-fire-fed.png')
    page.wait_for_timeout(1000); ev("renderPanel()")
    chk('the flare ends after about 0.9 s', ev("!document.querySelector('.campscene').className.includes('fire-flare') && !document.querySelector('.ffeed')"))
    for t in ['bag']:
        ev("P.story.fr.t=Date.now()-__hour; __camp()")
        page.tap('.spot[data-t=bag]'); page.wait_for_timeout(150)
        chk('Pack still opens with the fire low', ev("UI.tab==='bag' && fireState()==='low'"))
    ev("__camp()"); page.tap('.spot.spluck'); page.wait_for_timeout(150)
    chk('Lucky still opens with the fire low', ev("UI.tab==='camp' && P.story.cv.cur && P.story.cv.cur.who==='lucky' && fireState()==='low'"))
    # coals: each bucket, {d}, speakers
    ev("__camp()")
    for name, hrs, bucket in [('hours', 10, 'hours'), ('day', 30, 'day'), ('days', 24 * 3.5, 'days'), ('long', 24 * 10, 'long')]:
        r = ev("""(()=>{ P.story.fr.t=Date.now()-%s*__hour; __camp(); const c=document.querySelector('.campscene').className; fireFeed(); renderPanel(); const L=P.story.fr.l; const B=FIRE_FED['%s']; return {c, L, ok:B.some(x=>x.who===L.w && vText(x.t,{d:Math.floor(%s/24)})===L.t), named:($('atFire').querySelector('.ffed .who b')||{}).textContent||''}; })()""" % (hrs, bucket, hrs))
        chk('feeding from coals, %s bucket: a line from that bucket, said by a named speaker' % name, 'fire-coals' in r['c'] and r['ok'] and r['L']['w'] and r['named'], r)
        if name == 'days': chk('{d} is the whole days away (3)', '3 days' in r['L']['t'], r['L']['t'])
        if name == 'hours': page.screenshot(path='shots/camp13-fire-fed-coals.png')
    page.wait_for_timeout(1000); ev("P.story.fr.t=Date.now()-30*__hour; __camp()"); page.wait_for_timeout(150); page.screenshot(path='shots/camp13-fire-coals.png')
    # whoever talks, their speech mark leaves the fire's tap area free
    r = ev("""(()=>{ const o={}; for(const w of ['lucky','dagna','merrow']){ const L=campLines().find(x=>x.who===w); P.story.cv.cur={who:w, id:L.id, x:[]}; renderPanel(); const f=document.querySelector('.ffeed'), r=f.getBoundingClientRect(); const h=document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); o[w]=h===f; } return o; })()""")
    chk('with any of the three talking, the fire still takes its own tap (the speech mark is not over it)', all(r.values()), r)
    r = ev("(()=>{ const w=new Set(); for(let i=0;i<9;i++){ P.story.fr.t=Date.now()-30*__hour; fireFeed(); w.add(P.story.fr.l.w); } return [...w].sort(); })()")
    chk('before Lucky is named, all three can speak over the fire', r == ['dagna', 'lucky', 'merrow'], r)
    r = ev("(()=>{ const o=luckyNamed; luckyNamed=()=>true; const w=new Set(); try{ for(let i=0;i<9;i++){ P.story.fr.t=Date.now()-30*__hour; fireFeed(); w.add(P.story.fr.l.w); } } finally { luckyNamed=o; } return [...w].sort(); })()")
    chk('once Lucky is named (Pell), only Dagna and Merrow speak here', r == ['dagna', 'merrow'], r)
    r = ev("(()=>{ const o=campLines; campLines=()=>[]; try{ P.story.fr.t=Date.now()-30*__hour; fireFeed(); } finally { campLines=o; } return P.story.fr.l; })()")
    chk('nobody left at the fire: a low line', r['w'] == '' and r['t'] in ev("FIRE_FED.low"), r)
    # each ending world: dims that world's fire, feeding returns to it
    for e in ['carry', 'keep', 'kindle']:
        if e != 'keep':
            # 3.13 B, the lead's call: in Carry and Kindle the fire takes no wood (their world lines say so): always lit, no tap target, no hint; fr still keeps time
            r = ev("""(()=>{ __end('%s'); const t0=Date.now()-30*__hour; P.story.fr.t=t0; P.story.fr.h=0; P.story.fr.l=null; __camp(); const c=document.querySelector('.campscene').className; return {c, st:fireState(), tap:!!document.querySelector('.ffeed'), hint:!!document.querySelector('.fhint'), fed:fireFeed(), keep:P.story.fr.t===t0, h:P.story.fr.h}; })()""" % e)
            chk('%s world: the fire never burns low (lit after 30 h), nothing to tap, no hint, feeding does nothing, fr keeps its time' % e, 'end-' + e in r['c'] and 'fire-coals' not in r['c'] and 'fire-low' not in r['c'] and r['st'] == 'lit' and not r['tap'] and not r['hint'] and not r['fed'] and r['keep'] and r['h'] == 0, r)
            page.screenshot(path='shots/camp13-fire-coals-%s.png' % e); continue
        r = ev("""(()=>{ __end('%s'); P.story.fr.t=Date.now()-30*__hour; __camp(); const a=document.querySelector('.campscene').className; const w=new Set(); for(let i=0;i<6;i++){ P.story.fr.t=Date.now()-30*__hour; fireFeed(); w.add(P.story.fr.l.w); } __camp(); const b=document.querySelector('.campscene').className; return {a,b,w:[...w]}; })()""" % e)
        chk('%s world: coals dim it, feeding returns to it, speakers still at the fire' % e, 'end-' + e in r['a'] and 'fire-coals' in r['a'] and 'end-' + e in r['b'] and 'fire-low' not in r['b'] and 'fire-coals' not in r['b'] and len(r['w']) >= 2, r)
        page.wait_for_timeout(1000); ev("P.story.fr.t=Date.now()-30*__hour; __camp()"); page.wait_for_timeout(150); page.screenshot(path='shots/camp13-fire-coals-%s.png' % e)
        ev("P.story.fr.t=Date.now()-__hour; __camp()"); page.wait_for_timeout(150); page.screenshot(path='shots/camp13-fire-low-%s.png' % e)
    ev("P.story.end=null; P.story.fin=0; __camp()")
    # old save, Descend unfed, pixel mode, the test clock
    r = ev("(()=>{ delete P.story.fr; storyDefaults(); return {st:fireState(), t:Math.abs(P.story.fr.t-Date.now())<60000}; })()")
    chk('old save: the fire counts as fed now', r['st'] == 'lit' and r['t'], r)
    ev("window.__fireNow=Date.now()+9*__hour; __camp()")
    chk('window.__fireNow sets the clock (9 h on: coals)', ev("fireState()==='coals'"))
    ev("window.__fireNow=undefined")
    ev("S.pixel=true; P.story.fr.t=Date.now()-30*__hour; __camp()"); page.wait_for_timeout(150)
    chk('pixel mode: no fire state shown, nothing to tap, the time still kept', ev("!document.querySelector('.ffeed') && !document.querySelector('.fire-coals') && fireState()==='coals'"))
    ev("S.pixel=false; __camp()")
    page.tap('#campDescend'); page.wait_for_timeout(300)
    chk('Descend works with the fire unfed', ev("G.mode==='dungeon'"))
    ctx.close()
    # reduced motion: no flare, just the state change
    ctx, page = boot(b, reduced=True); ev = page.evaluate; hero(page); ev("__hero(12,'warrior'); P.story.fr.t=Date.now()-__hour; __camp()"); settle(page, 800)
    page.tap('.ffeed'); page.wait_for_timeout(100)
    chk('reduced motion: fed with no flare animation', ev("fireState()==='lit' && !document.querySelector('.fflare')"))
    ctx.close()

# ---------------- A3: the sound (headless only) ----------------
def a3(b):
    ctx, page = boot(b); ev = page.evaluate
    chk('no audio context before a gesture: the fire is silent', ev("!actx || !window.__fireSnd.on"))
    hero(page); ev("__hero(12,'warrior'); __camp()"); page.tap('#pbody h3'); page.wait_for_timeout(300); ev("renderPanel()"); page.wait_for_timeout(300)
    s = ev("({ctx:actx&&actx.state, snd:window.__fireSnd, duck:fireDuck()})")
    if s['ctx'] != 'running':
        chk('audio context running in the headless browser (needed for the sound checks)', False, s); ctx.close(); return
    chk('on the Camp tab at camp: one fire voice, music ducked to 70%', s['snd']['on'] and s['snd']['voices'] == 1 and s['duck'] == 0.7, s)
    lv = {}
    for st, hrs in [('lit', 0), ('low', 1), ('coals', 30)]:
        ev("P.story.fr.t=Date.now()-%s*__hour; renderPanel()" % hrs); page.wait_for_timeout(400); lv[st] = ev("window.__fireSnd.level")
    chk('loudness follows the fire: lit > low > coals, low about half', lv['lit'] > lv['low'] > lv['coals'] > 0 and abs(lv['low'] / lv['lit'] - 0.5) < 0.05, lv)
    chk('the bed stays well under the music (peak gain)', lv['lit'] <= 0.025, lv)
    m0 = ev("window.__fireSnd.made")
    ev("P.story.fr.t=Date.now()-__hour; __camp()"); page.wait_for_timeout(150); page.tap('.ffeed'); page.wait_for_timeout(200)
    chk('feeding plays the whoosh and pops (new nodes made)', ev("window.__fireSnd.made") - m0 >= 6, ev("window.__fireSnd"))
    for i in range(20):
        ev("UI.tab='bag'; renderPanel()"); ev("UI.tab='camp'; renderPanel()")
    page.wait_for_timeout(1600)
    s = ev("window.__fireSnd")
    chk('20 tab flips: still one fire voice, no stacked nodes', s['on'] and s['voices'] == 1 and s['live'] <= 12, s)
    ev("UI.tab='bag'; renderPanel()"); page.wait_for_timeout(300)
    chk('another tab: the fire stops, the music comes back', not ev("window.__fireSnd.on") and ev("fireDuck()") == 1)
    ev("UI.tab='camp'; renderPanel()"); page.wait_for_timeout(200)
    ev("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true}); document.dispatchEvent(new Event('visibilitychange'))"); page.wait_for_timeout(200)
    chk('page hidden: the fire stops', not ev("window.__fireSnd.on"))
    ev("delete document.hidden; document.dispatchEvent(new Event('visibilitychange'))"); page.wait_for_timeout(200)
    chk('page shown again at camp: it comes back', ev("window.__fireSnd.on"))
    ev("S.sfx=false"); page.wait_for_timeout(400)
    chk('sound switched off: the fire stops', not ev("window.__fireSnd.on"))
    ev("S.sfx=true; renderPanel()"); page.wait_for_timeout(200)
    page.tap('#campDescend'); page.wait_for_timeout(400)
    chk('descending: the fire stops', not ev("window.__fireSnd.on"))
    page.wait_for_timeout(1500); chk('after stopping, its nodes are let go', ev("window.__fireSnd.live") == 0, ev("window.__fireSnd"))
    ctx.close()

# ---------------- A5: one size rule ----------------
def a5(b):
    ctx, page = boot(b, dpr=2); ev = page.evaluate; hero(page)
    if TAG == 'after':
        r = ev("(()=>{ const f={}; for(const k of ['hero','dagna','merrow','lucky']) f[k]=campFig(k); return f; })()")
        stand = lambda y: ev("campStand(%s)" % y) * 100
        chk('one rule: each standing figure\'s painted height is a + b * feetY', all(abs(r[k]['fig'] - stand(r[k]['y'])) < 0.01 for k in ['hero', 'dagna', 'merrow']), r)
        chk('seated Lucky is 0.62 of a standing figure at his depth', abs(r['lucky']['fig'] - 0.62 * stand(r['lucky']['y'])) < 0.01, r['lucky'])
        chk('nearer is larger: the hero (lower on the picture) is taller than Merrow', r['hero']['fig'] > r['merrow']['fig'], [r['hero']['fig'], r['merrow']['fig']])
    for o, gear, f in [('warrior', 'std', 12), ('warrior', 'light', 12), ('warrior', 'heavy', 12), ('rogue', 'std', 12), ('rogue', 'light', 12), ('rogue', 'heavy', 12), ('sorcerer', 'std', 12), ('sorcerer', 'light', 12), ('sorcerer', 'heavy', 12),
                       ('conjurer', 'std', 12), ('conjurer', 'light', 12), ('conjurer', 'heavy', 12), ('warrior', 'new', 1)]:
        js = "(()=>{ newCharacter('%s'); P.tut=1; P.story.intro=1; %s recalc(); __camp(); })()" % (o, "" if gear == 'new' else "__hero(%d,'%s');" % (f, o))
        ev(js)
        if gear == 'light': ev("for(const s of ['helm','chest','gloves','boots']) P.equip[s]=null; recalc(); __camp()")
        if gear == 'heavy': ev("for(const s of ['helm','chest','gloves','boots']) P.equip[s]=makeItem(30,{rar:3,base:s}); recalc(); __camp()")
        settle(page, 1500); box = ev("__box('.campscene')")
        page.screenshot(path='shots/camp13-a5-%s-%s-%s.png' % (TAG, o, gear), clip={'x': box[0], 'y': box[1], 'width': box[2], 'height': box[3]})
        if TAG == 'after' and gear in ('std', 'new'):
            r = ev("""(()=>{ const at=el=>{ const r=el.getBoundingClientRect(); return document.elementFromPoint(r.left+r.width/2, r.top+r.height/2); }; const o={}; for(const e of document.querySelectorAll('.campscene .spot')){ const h=at(e); o[e.getAttribute('aria-label')]=h===e||e.contains(h); } return o; })()""")
            chk('%s %s: every plate still takes its own tap' % (o, gear), all(r.values()), r)
    for e in ['carry', 'keep', 'kindle']:
        ev("__hero(12,'warrior'); __end('%s'); P.maxFloor=26; recalc(); __camp()" % e); settle(page, 1000); box = ev("__box('.campscene')")
        page.screenshot(path='shots/camp13-a5-%s-end-%s.png' % (TAG, e), clip={'x': box[0], 'y': box[1], 'width': box[2], 'height': box[3]})
    if TAG == 'after':
        r = ev("""(()=>{ const c=P.story.cv; c.cur={who:'dagna', id:(campLines().find(L=>L.who==='dagna')||{}).id, x:[]}; renderPanel(); const s=document.querySelector('.speech'), f=document.querySelector('.campfolk[data-who=dagna]'); if(!s||!f) return {s:!!s,f:!!f}; const a=s.getBoundingClientRect(), b=f.getBoundingClientRect(); return {s:true, f:true, cx:Math.round(a.left+a.width/2), fx:Math.round(b.left+b.width/2), sy:Math.round(a.top+a.height/2), ftop:Math.round(b.top + b.height*0.07), glow:f.classList.contains('talk')}; })()""")
        chk('the speech mark sits over the head of the one talking (Dagna), and she glows', r.get('s') and r.get('f') and abs(r['cx'] - r['fx']) < 30 and r['sy'] < r['ftop'] + 40 and r['glow'], r)
    ctx.close()


# ---------------- 3.13 B (coder B): the people from sheet 136, the sizes, the fire art, the fed-line rule ----------------
PAINT = {'dagna': (0.23, 0.754, 0.109, 0.934), 'merrow': (0.199, 0.793, 0.109, 0.934), 'lucky': (0.152, 0.77, 0.152, 0.93),   # painted box inside the cell (art/people13.py)
         'warrior': (0.324, 0.691, 0.272, 0.956), 'rogue': (0.316, 0.669, 0.272, 0.956), 'sorcerer': (0.324, 0.676, 0.272, 0.956), 'conjurer': (0.312, 0.66, 0.312, 0.958)}
GEO = r"""(P0)=>{ const R=e=>e.getBoundingClientRect(), out={}, sc=R(document.querySelector('.campscene'));
  const fig=(e,k)=>{ const r=R(e), p=P0[k]; return {x:r.left+p[0]*r.width, r:r.left+p[1]*r.width, y:r.top+p[2]*r.height, b:r.top+p[3]*r.height}; };
  for(const e of document.querySelectorAll('.campscene .campfolk')) out[e.dataset.who]=fig(e, e.dataset.who);
  const h=document.querySelector('.campscene .camphero'); if(h){ const r=R(h), w=r.height, cx=r.left+r.width/2, p=P0[P.origin]; out.hero={x:cx+(p[0]-0.5)*w, r:cx+(p[1]-0.5)*w, y:r.top+p[2]*r.height, b:r.top+p[3]*r.height}; }
  const ov=(a,b)=>Math.max(0,Math.min(a.r,b.r)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.y,b.y)), area=a=>(a.r-a.x)*(a.b-a.y);
  const plates=[...document.querySelectorAll('.campscene .spot > span')].map(e=>{ const r=R(e); return {n:e.textContent, x:r.left,r:r.right,y:r.top,b:r.bottom}; });
  const ff=document.querySelector('.ffeed'), fr=ff?(()=>{ const r=R(ff); return {x:r.left,r:r.right,y:r.top,b:r.bottom}; })():null;
  const ks=Object.keys(out), pair={}, plate={}, fire={};
  for(let i=0;i<ks.length;i++) for(let j=i+1;j<ks.length;j++){ const a=out[ks[i]], b=out[ks[j]]; pair[ks[i]+'/'+ks[j]]=+(ov(a,b)/Math.min(area(a),area(b))).toFixed(3); }
  for(const k of ks){ plate[k]=+Math.max(0,...plates.map(p=>ov(out[k],p)/area(out[k]))).toFixed(3); if(fr) fire[k]=+(ov(out[k],fr)/area(fr)).toFixed(3); }
  const hpct=k=>+(100*(out[k].b-out[k].y)/sc.height).toFixed(1);
  return {pair, plate, fire, h:Object.fromEntries(ks.map(k=>[k,hpct(k)]))}; }"""
def bpeople(b):
    ctx, page = boot(b, dpr=2); ev = page.evaluate; hero(page)
    keys = ev("SCENE_SRC.people && Object.keys(SCENE_SRC.people.keys).sort()")
    chk('B people atlas: the six keys of sheet 130, now cut from sheet 136', keys == sorted(['pe_dagna', 'pe_dagna_b', 'pe_merrow', 'pe_merrow_b', 'pe_lucky', 'pe_lucky_b']), keys)
    chk('B CAMP_FIG measured on sheet 136 (standing figures 0.83 of the cell, feet at 0.93)', ev("Math.abs(CAMP_FIG.dagna.h-0.828)<0.01 && Math.abs(CAMP_FIG.merrow.h-0.826)<0.01 && Math.abs(CAMP_FIG.dagna.foot-0.936)<0.01"))
    r = ev("(()=>{ const keep=JSON.stringify(CAMP_PLACE), o={}; for(const k of ['hero','dagna','merrow']) CAMP_PLACE[k]=[50,55]; for(const k of ['hero','dagna','merrow']) o[k]=+campFig(k).fig.toFixed(3); Object.assign(CAMP_PLACE, JSON.parse(keep)); o.heroAt=+campFig('hero').fig.toFixed(2); o.slope=+(campStand(70)/campStand(40)).toFixed(3); return o; })()")
    chk('B hero, Dagna and Merrow at equal depth have equal standing height', r['hero'] == r['dagna'] == r['merrow'], r)
    chk('B the hero is 22-23% of the scene height where he stands; the slope stays the painting\'s floor slope (70% vs 40% depth: under 1.6x)', 22 <= r['heroAt'] <= 23 and r['slope'] < 1.6, r)
    for o in ['warrior', 'rogue', 'sorcerer', 'conjurer']:
        ev("(()=>{ newCharacter('%s'); P.tut=1; P.story.intro=1; __hero(12,'%s'); recalc(); P.story.fr.t=Date.now()-__hour; __camp(); })()" % (o, o)); settle(page, 1500)
        g = ev("(" + GEO + ")(%s)" % json.dumps(PAINT))
        chk('B %s: hero %.1f%% of the scene; no two figures overlap (painted boxes under 12%%), none covers the fire\'s tap area (under 10%%) or a plate label (under 15%%)' % (o, g['h'].get('hero', 0)), all(v < 0.12 for v in g['pair'].values()) and all(v < 0.1 for v in g['fire'].values()) and all(v < 0.15 for v in g['plate'].values()), g)
        page.screenshot(path='shots/camp13-b-people-%s.png' % o)
    for e in ['carry', 'keep', 'kindle']:
        ev("(()=>{ newCharacter('warrior'); P.tut=1; P.story.intro=1; __hero(12,'warrior'); __end('%s'); P.maxFloor=26; recalc(); __camp(); })()" % e); settle(page, 1500)
        page.screenshot(path='shots/camp13-b-people-end-%s.png' % e)
    # keepsakes, nine candles and the Company at the new sizes
    ev("""(()=>{ newCharacter('warrior'); P.tut=1; P.story.intro=1; __hero(26,'warrior'); const s=P.story; s.wd=s.wd||{rd:0,cn:0,hwc:0,hwN:0,dk:{},deep:0,stl:0,kl:0,pp:{},ws:0,ys:[],sk:{},bs:1}; s.ks={stone:1,bell:1,lantern:1,record:1,link:1}; s.fin=1; s.end='keep'; s.ends={keep:1}; if(s.lg) for(const r of ROLL) s.co[r.id]=7; recalc(); __camp(); })()"""); settle(page, 1800)
    r = ev("({keeps:document.querySelectorAll('.campscene .keepimg').length, candles:document.querySelectorAll('.campscene .ccandle').length})")
    print('keepsakes/candles drawn', r)
    box = ev("__box('.campscene')"); page.screenshot(path='shots/camp13-b-people-keepsakes.png', clip={'x': box[0], 'y': box[1], 'width': box[2], 'height': box[3]})
    ctx.close()
def bfire(b):
    ctx, page = boot(b, dpr=2); ev = page.evaluate; hero(page); ev("__hero(12,'warrior'); recalc(); __camp()"); settle(page, 1800)
    chk('B fire atlas: coals, low and the two tall cells', ev("['fi_coals','fi_low','fi_tall_a','fi_tall_b'].every(k=>atlasHas('fire',k))"))
    shots = {}
    for art, tag in [(False, 'css'), (True, 'art')]:
        for st, hrs in [('lit', 0), ('low', 1), ('coals', 30)]:
            ev("FIRE_ART=%s; FIRE_FLICKER=false; P.story.fr.t=Date.now()-%s*__hour; P.story.fr.l=null; __camp()" % ('true' if art else 'false', hrs)); page.wait_for_timeout(700)
            r = ev("({fart:!!document.querySelector('.campscene .fart .apic'), cover:getComputedStyle(document.querySelector('.fcover')).display, st:fireState()})")
            if st != 'lit': chk('B fire %s, %s: %s' % (tag, st, 'the pit picture over the painted pit, the cover over the painted flame' if art else 'CSS only (no pit picture)'), r['fart'] == art and r['cover'] == 'block' and r['st'] == st, r)
            box = ev("__box('.campscene')"); fn = '/tmp/_cb_%s_%s.png' % (tag, st); page.screenshot(path=fn, clip={'x': box[0], 'y': box[1], 'width': box[2], 'height': box[3]}); shots[(tag, st)] = fn
    # lit with the two tall cells alternating, for comparison
    ev("FIRE_ART=true; FIRE_FLICKER=true; P.story.fr.t=Date.now(); __camp()"); page.wait_for_timeout(700)
    chk('B fire art, lit with flicker: two tall cells, one alternating', ev("document.querySelectorAll('.campscene .fart.tall .apic').length===2 && !!document.querySelector('.fart .flick')"))
    box = ev("__box('.campscene')"); page.screenshot(path='/tmp/_cb_art_flick.png', clip={'x': box[0], 'y': box[1], 'width': box[2], 'height': box[3]}); shots[('art', 'flicker')] = '/tmp/_cb_art_flick.png'
    ev("FIRE_FLICKER=false; FIRE_ART=%s; __camp()" % ev("String(FIRE_ART)"))
    from PIL import Image, ImageDraw
    for st in ['lit', 'low', 'coals']:
        a, c2 = Image.open(shots[('css', st)]), Image.open(shots[('art', st if st != 'lit' else 'flicker')])
        crop = lambda im: im.crop((int(im.width * 0.2), int(im.height * 0.12), int(im.width * 0.85), int(im.height * 0.72)))
        a, c2 = crop(a), crop(c2); o = Image.new('RGB', (a.width * 2 + 10, a.height + 24), (20, 16, 14)); o.paste(a, (0, 24)); o.paste(c2, (a.width + 10, 24)); d = ImageDraw.Draw(o)
        d.text((6, 5), 'CSS only (painted flame%s)' % (', CSS glow' if st == 'lit' else ' covered in CSS'), fill=(255, 220, 120)); d.text((a.width + 16, 5), 'fire art (sheet 146)%s' % (': tall cells alternating' if st == 'lit' else ''), fill=(255, 220, 120))
        o.save('shots/camp13-b-fire-%s.png' % st)
    # the fed line belongs to a fed fire: shown after feeding, gone once it burns low again, never while unfed
    r = ev("""(()=>{ __end && (P.story.end=null); P.story.fr.t=Date.now()-30*__hour; P.story.fr.l=null; __camp(); fireFeed(); renderPanel(); const a=!!$('atFire').querySelector('.ffed');
      P.story.fr.t=Date.now()-30*60e3; renderPanel(); const b=!!$('atFire').querySelector('.ffed'), l=P.story.fr.l; P.story.fr.t=Date.now()-30*__hour; renderPanel(); const c=!!$('atFire').querySelector('.ffed'); return {a,b,l,c}; })()""")
    chk('B a fed line shows after feeding, is dropped once the fire is low again, and never shows while unfed', r['a'] and not r['b'] and r['l'] is None and not r['c'], r)
    page.screenshot(path='shots/camp13-b-fire-coals-page.png')
    ctx.close()

def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else 'all'
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'] if False else [])
        if mode == 'shots': section('a5', lambda: a5(b))
        else:
            for nm, fn in [('a1', a1), ('a2', a2), ('a4', a4), ('a3', a3), ('a5', a5), ('bpeople', bpeople), ('bfire', bfire)]:
                if mode in ('all', nm): section(nm, lambda fn=fn: fn(b))
        b.close()
    print('FAILED', fails); print('ERRORS', errs[:8]); print('time %.0f s' % (time.time() - T0))
main()
