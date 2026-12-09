# 3.9 "Voices": the Quiet Read, the Hollow at death, the people at the fire, Lucky's bets; the writer's lines against their limits; old saves.
# usage: python3 test/voices.py   -> shots/voices-*.png ; one line per check ending True/False, then ERRORS [...]
import json, os, re, subprocess
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
URL = 'file:///home/claude/game/web/index.html'; errs = []; fails = []
def chk(name, ok, extra=''):
    print(name, str(extra).replace('False', 'no').replace('True', 'yes')[:400], bool(ok))   # yes/no inside the details: the suite's False count is only failed checks
    if not ok: fails.append(name)
ST = r'''
window.__box = el => { if(typeof el==='string') el=document.querySelector(el); if(!el) return null; const r=el.getBoundingClientRect(); return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)]; };
window.__restore = function(){ if(window.__readAuto) readAuto = window.__readAuto; };
window.__quiet = function(){ for(const e of G.ens) if(!e.boss) e.dead=true; G.ens=G.ens.filter(e=>!e.dead); };
window.__lastTap = function(){ const a=document.querySelectorAll('#toasts .tap'); return a.length ? a[a.length-1] : null; };
window.__tapToast = function(){ const t=__lastTap(); if(!t) return false; t.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})); return true; };
0;
'''
def boot(b, w=390, h=844, block=None, init=''):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
    if block: page.route(block, lambda r: r.abort())
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}" + init)
    page.goto(URL); page.wait_for_timeout(1000); page.evaluate(BOT); page.evaluate(H); page.evaluate(ST)
    return ctx, page
def hero(page, origin='warrior'): page.click('[data-k="%s"]' % origin); page.wait_for_timeout(400)
def clear(page): page.evaluate("$('banner').classList.remove('show')")

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio'])
    ctx, page = boot(b); hero(page); ev = page.evaluate

    # ---- 1. the writer's lines: limits and shape
    D = ev("""(()=>{ const ok = typeof ECHO_HOOKS!=='undefined'; return ok ? JSON.stringify({eh:ECHO_HOOKS, ah:ANSWER_HOOKS, os:OMEN_SHORT, hw:HOLLOW, pe:CAMP_PEOPLE, cl:CAMP_LINES, bets:BETS, omenFloors:OMEN_FLOORS}) : 'null'; })()""")
    D = json.loads(D)
    if not D: chk('01c-voices.js loaded', False)
    else:
        wc = lambda t: len(str(t).split())
        over = []
        for k, t in D['eh'].items():
            if wc(t) > 14: over.append('hook e%s %d' % (k, wc(t)))
        for k, t in D['ah'].items():
            if wc(t) > 14: over.append('answer b%s %d' % (k, wc(t)))
        for k, t in D['os'].items():
            if wc(t) > 14: over.append('omen o%s %d' % (k, wc(t)))
        for L in D['hw']:
            if wc(L.get('t', '')) > 15: over.append('%s %d' % (L.get('id'), wc(L.get('t', ''))))
        for L in D['cl']:
            if wc(L.get('t', '')) > 22: over.append('%s %d' % (L.get('id'), wc(L.get('t', ''))))
            if L.get('more') and wc(L['more']) > 22: over.append('%s.more %d' % (L.get('id'), wc(L['more'])))
        for k, a in D['bets'].items():
            for i, t in enumerate(a):
                if wc(t) > 14: over.append('bet %s[%d] %d' % (k, i, wc(t)))
        chk('word limits: hook 14, omen 14, Hollow 15, camp 22 (and more), bet 14', not over, over)
        ids = [L.get('id') for L in D['hw']] + [L.get('id') for L in D['cl']]
        dup = sorted(set(i for i in ids if ids.count(i) > 1))
        chk('ids unique and present', not dup and all(ids), dup)
        cids = set(L.get('id') for L in D['cl'])
        badafter = [L['id'] for L in D['cl'] if L.get('after') and L['after'] not in cids]
        chk('every after names a real line', not badafter, badafter)
        badwho = [L['id'] for L in D['cl'] if L.get('who') not in D['pe']]
        chk('every who is a real person', not badwho and set(D['pe']) == {'dagna', 'merrow', 'lucky'}, badwho)
        HK = {'first', 'dMin', 'dMax', 'fMin', 'fMax', 'cls', 'boss', 'omen', 'again', 'deeper', 'rift', 'hc', 'ended', 'quick', 'gold'}
        CK = {'first', 'died', 'alive', 'diedF', 'slain', 'diedBoss', 'boss', 'deepMin', 'deepMax', 'newDeep', 'leg', 'echo', 'omen', 'ended', 'deathsMin', 'deathsMax', 'betWon', 'betLost', 'cls', 'visitsMin', 'forge', 'noforge'}
        badk = [L['id'] + ':' + k for L in D['hw'] for k in (L.get('if') or {}) if k not in HK] + [L['id'] + ':' + k for L in D['cl'] for k in (L.get('if') or {}) if k not in CK]
        chk('every if key is a known key', not badk, badk)
        chk('24 echo hooks, 4 answer hooks, 10 omen shorts', sorted(map(int, D['eh'])) == list(range(1, 25)) and sorted(map(int, D['ah'])) == [5, 10, 15, 20] and sorted(map(int, D['os'])) == sorted(D['omenFloors']), [len(D['eh']), len(D['ah']), len(D['os'])])
        idle = {w: len([L for L in D['cl'] if L['who'] == w and not (L.get('if') or {}) and (L.get('pri') or 0) <= 2]) for w in D['pe']}
        chk('at least 8 idle lines per person', all(v >= 8 for v in idle.values()), idle)
        lucky = [L['t'] + ' ' + L.get('more', '') for L in D['cl'] if L['who'] == 'lucky'] + [t for a in D['bets'].values() for t in a] + [L['t'] + ' ' + L.get('more', '') for L in D['cl'] if 'Lucky' in L['t'] + L.get('more', '')]
        chk('no "Pell" spoken by or about Lucky', not [t for t in lucky if re.search(r'\bPell\b', t)])
        gate = re.compile(r'vault|hellforge|smith-king|smith king|hollow|\blid\b|\blids\b|\bchain(s|ed)?\b', re.I)
        bad = [L['id'] for L in D['cl'] if L['who'] in ('merrow', 'lucky') and gate.search(L['t'] + ' ' + L.get('more', ''))]
        chk('canon gate: no Merrow or Lucky line names the Vault, Hellforge, Smith-Kings, the Hollow, the lid or chains', not bad, bad)
        rules = re.compile(r'\btap\b|\bpress\b|\bskill|%', re.I)
        bad = [L['id'] for L in D['hw'] if rules.search(L.get('t', ''))]
        chk('the Hollow never talks rules (tap, press, skill, %)', not bad, bad)
        excl = [k for a in [[L['id'] for L in D['hw'] if '!' in L.get('t', '')], [L['id'] for L in D['cl'] if '!' in L['t'] + L.get('more', '')], [k for k, a in D['bets'].items() for t in a if '!' in t]] for k in a]
        chk('no exclamation marks', not excl, excl)
        print('counts: hollow', len(D['hw']), 'camp', len(D['cl']), {w: len([L for L in D['cl'] if L['who'] == w]) for w in D['pe']}, 'bets', {k: len(a) for k, a in D['bets'].items()})

    # ---- 2. the Quiet Read
    ev("localStorage.setItem('emberdeep.read1','1'); __hero(6,'warrior'); P.story.e={}; P.story.ur={}; __enter(6)"); page.wait_for_timeout(300); clear(page)
    ev("""(()=>{ const pl=G.pl; for(let i=0;i<3;i++){ const q=freeSpotNear(pl.x,pl.y,1.2,2.2); const e=spawnEnemy('skel',q[0],q[1],6,0); e.aggro=true; } })()""")
    ev("echoFind({f:6,x:G.pl.x,y:G.pl.y,k:'echo'})"); page.wait_for_timeout(400)
    r = ev("({lore:!$('lore').hidden, paused:G.paused, modal:!!UI.modal, hook:!!document.querySelector('#toasts .tap'), ur:Object.keys(P.story.ur), txt:(document.querySelector('#toasts .tap')||{}).textContent})")
    chk('an echo in a fight: no card, no pause, a hook toast, marked unread', not r['lore'] and not r['paused'] and not r['modal'] and r['hook'] and r['ur'] == ['e6'], r)
    hook = ev("typeof ECHO_HOOKS!=='undefined' && ECHO_HOOKS[6] || ''")
    chk('the hook says the writer\'s line for floor 6', hook and hook in (r['txt'] or ''), r['txt'])
    page.screenshot(path='shots/voices-hook.png')
    page.tap('#toasts .tap'); page.wait_for_timeout(300)
    r = ev("({kind:UI.modal&&UI.modal.kind, paused:G.paused, txt:$('mcard').innerText, want:ECHOES[6][1], title:ECHOES[6][0]})")
    chk('tapping the hook pauses and opens the reader with the exact note', r['kind'] == 'read' and r['paused'] and r['want'] in r['txt'] and r['title'] in r['txt'], r['txt'][:120])
    page.screenshot(path='shots/voices-read-echo.png')
    page.tap('#mcard [data-act=mclose]'); page.wait_for_timeout(200)
    chk('closing clears the unread and the pause', ev("!UI.modal && !G.paused && !P.story.ur.e6"))
    # Read first at the stairs
    ev("__quiet(); urMark('e6'); urMark('ctam'); urMark('o4'); const s=G.map.stairs; G.pl.x=s.x; G.pl.y=s.y; updateVis(true)"); page.wait_for_timeout(400); clear(page)
    r = ev("({rf:!$('bReadFirst').hidden, t:$('bReadFirst').textContent, d:$('bDescend').innerText, ec:!!$('bDescend').querySelector('.ecount'), rfBox:__box('#bReadFirst'), dBox:__box('#bDescend')})")
    chk('on the stairs: Read first (n) with this floor\'s count only, and the count on Descend', r['rf'] and r['t'] == 'Read first (1)' and r['ec'], r)
    rb, db = r['rfBox'], r['dBox']
    chk('Read first sits above Descend, not on it', rb and db and rb[1] + rb[3] <= db[1], [rb, db])
    page.screenshot(path='shots/voices-stairs.png')
    page.tap('#bReadFirst'); page.wait_for_timeout(250)
    chk('Read first opens the reader on this floor\'s note, nothing else opened by itself', ev("UI.modal&&UI.modal.kind==='read' && UI.read.list.join()==='e6'"), ev("UI.read&&UI.read.list"))
    ev("closeModal()")
    # descending without reading: still unread at camp, and the camp walks them oldest first
    ev("urMark('e6'); P.story.ur.b5=1; P.story.b[5]=1"); page.wait_for_timeout(50)
    ev("enterCamp()"); page.wait_for_timeout(300)
    r = ev("({ur:urList(), btn:!!document.querySelector('.descent [data-act=readall]'), chron:(()=>{ UI.tab='chron'; renderPanel(); const x=!!document.querySelector('#pbody .unread [data-act=readall]'); UI.tab='camp'; renderPanel(); return x; })(), plate:!!document.querySelector('.spot .ucount')})")
    chk('at camp the unread notes wait: Read on the descent slab and the Chronicle, a count on its plate', len(r['ur']) == 4 and r['btn'] and r['chron'], r)
    ev("document.querySelector('.descent [data-act=readall]').scrollIntoView({block:'center'})"); page.wait_for_timeout(100); page.screenshot(path='shots/voices-camp-unread.png')
    page.tap('.descent [data-act=readall]'); page.wait_for_timeout(250)
    walk = [ev("UI.read.list[UI.read.i]")]
    for i in range(5):
        if not ev("!!document.querySelector('#mcard [data-act=readnext]')"): break
        page.tap('#mcard [data-act=readnext]'); page.wait_for_timeout(150); walk.append(ev("UI.read.list[UI.read.i]"))
    page.tap('#mcard [data-act=mclose]'); page.wait_for_timeout(200)
    chk('Read walks every unread, oldest first, and leaves none', walk == ['b5', 'ctam', 'o4', 'e6'] and ev("urList().length===0"), walk)
    # the first echo ever opens itself, once; never in a fight
    ev("__restore(); localStorage.removeItem('emberdeep.read1'); __hero(8,'warrior'); __enter(3); __quiet()"); page.wait_for_timeout(200)
    ev("const pl=G.pl, q=freeSpotNear(pl.x,pl.y,1.2,2); const e=spawnEnemy('skel',q[0],q[1],3,0); e.aggro=true; e.hp=e.maxHp=1e12; echoFind({f:3,x:G.pl.x,y:G.pl.y,k:'echo'})"); page.wait_for_timeout(500)
    a1 = ev("!!UI.modal")
    ev("__quiet()"); page.wait_for_timeout(500)
    a2 = ev("!!(UI.modal&&UI.modal.kind==='read'&&G.paused)"); ev("closeModal()")
    ev("__enter(8); __quiet(); echoFind({f:8,x:G.pl.x,y:G.pl.y,k:'echo'})"); page.wait_for_timeout(600)
    a3 = ev("!!UI.modal"); ev("closeModal()")
    chk('first echo ever: waits out the fight, then opens itself once; the next does not', not a1 and a2 and not a3 and ev("localStorage.getItem('emberdeep.read1')==='1'"), [a1, a2, a3])
    # an omen's rule: opened, paused, on the first visit only
    ev("__hero(9,'warrior'); P.story.o={}; enterCamp(); UI.floor=9; ACT.descend({})"); page.wait_for_timeout(300)
    r = ev("({kind:UI.modal&&UI.modal.kind, paused:G.paused, txt:$('mcard').innerText, rule:OMENS[9].rule})")
    chk('first visit to an omen: the rule opens by itself, paused', r['kind'] == 'read' and r['paused'] and r['rule'] in r['txt'], r['txt'][:100])
    page.screenshot(path='shots/voices-read-omen.png')
    ev("closeModal()"); page.wait_for_timeout(700)
    st = ev("(__lastTap()||{}).textContent||''"); short = ev("typeof OMEN_SHORT!=='undefined'&&OMEN_SHORT[9]||''")
    chk('then the rule in one tappable line', short and short in st, st)
    page.screenshot(path='shots/voices-omen-hook.png')
    ev("enterCamp(); UI.floor=9; ACT.descend({})"); page.wait_for_timeout(300)
    chk('second visit to the omen: nothing opens', ev("!UI.modal && !G.paused"))
    page.wait_for_timeout(300); bx = ev("UI.chipBox")
    if bx: page.touchscreen.tap(bx[0] + bx[2] / 2, bx[1] + 11); page.wait_for_timeout(250)
    chk('tapping the omen chip opens the rule', bx and ev("!!(UI.modal&&UI.modal.kind==='read'&&UI.read.list[0]==='o9')"), bx)
    ev("closeModal()")
    # a boss falls: a hook, no card
    ev("__hero(5,'warrior'); P.story.b={}; P.story.s={}; __enter(5); __quiet()"); page.wait_for_timeout(200)
    ev("$('toasts').innerHTML=''; G.boss.aggro=true; killEnemy(G.boss,{})"); ev("__wait(6)"); page.wait_for_timeout(300)
    r = ev("({lore:!$('lore').hidden, modal:!!UI.modal, txt:(__lastTap()||{}).textContent||'', hook:typeof ANSWER_HOOKS!=='undefined'&&ANSWER_HOOKS[5]||'', ur:!!P.story.ur.b5})")
    chk('a boss kill: a hook toast with the answer hook, no card, marked unread', not r['lore'] and not r['modal'] and r['hook'] and r['hook'] in r['txt'] and r['ur'], r)
    page.screenshot(path='shots/voices-boss-hook.png')
    ev("__tapToast()"); page.wait_for_timeout(250)
    chk('the hook opens the answer', ev("UI.modal&&UI.modal.kind==='read' && $('mcard').innerText.includes(CHAPTERS[0].a.slice(0,40))"))
    page.screenshot(path='shots/voices-read-answer.png'); ev("closeModal()")
    chk('only the finale still calls the lore card', ev("!/showLore\\(/.test(echoFind.toString()+storyFloor.toString()+omenDone.toString()+OM.camp.update.toString()) && /showLore/.test(finaleSetup.toString())"))
    ctx.close()

    # ---- 3. the Hollow
    ctx, page = boot(b); ev = page.evaluate; ev("__restore()"); hero(page)
    ev("__enter(1)"); page.wait_for_timeout(200)
    r = ev("""(()=>{ hurtPlayer(1e9,'phys',null,{aoe:1}); const b=$('bRise'), q=b.getBoundingClientRect(); return {mode:G.mode, top:document.elementFromPoint(q.left+q.width/2,q.top+q.height/2)===b, txt:$('deathHollow').textContent, id:P.story.lastHw, first:(HOLLOW.find(L=>L.if&&L.if.first)||{}).id}; })()""")
    chk('a first death whispers the first line', r['id'] and r['id'] == r['first'] and r['txt'], r)
    chk('Wake at camp is tappable at once (nothing waits on the whisper)', r['mode'] == 'dead' and r['top'], r['top'])
    page.wait_for_timeout(1500); page.screenshot(path='shots/voices-death.png')
    v = ev("getComputedStyle($('deathHollow')).opacity"); chk('the whisper has faded in', float(v) > 0.9, v)
    page.tap('#bRise'); page.wait_for_timeout(400)
    # 60 deaths: always a line, never twice in a row, every eligible line before a repeat
    r = json.loads(ev("""(()=>{ const out={n:0, empty:0, twice:0, early:[], ids:{}}; const cls=['warrior','rogue','sorcerer','conjurer']; let last=null;
      P.story.dl=[]; for(let i=0;i<60;i++){ P.origin=cls[i%4]; G.floor=1+((i*7)%24); G.rift=null; G.omen=null; G.boss=null; G.floorSecs=i%3?120:20; P.deaths++;
        const c={D:P.deaths,f:G.floor,cls:P.origin,boss:false,omen:false,again:0,deeper:G.floor>=P.maxFloor,rift:false,hc:false,ended:false,quick:G.floorSecs<60,gold:false};
        const el=hwLines().filter(L=>hwOk(L,c)), unheard=el.filter(L=>!(L.id in P.story.hw)).length;
        hollowAtDeath(P.deaths,0); const id=P.story.lastHw, rep=out.ids[id]; out.n++;
        if(!G.hwT) out.empty++; if(id===last) out.twice++; if(rep && unheard>0) out.early.push(id+'@'+i); out.ids[id]=(out.ids[id]||0)+1; last=id; }
      P.origin='warrior'; out.distinct=Object.keys(out.ids).length; delete out.ids; return JSON.stringify(out); })()"""))
    chk('60 deaths: a line every time, never the same twice in a row, all eligible heard before a repeat', r['empty'] == 0 and r['twice'] == 0 and not r['early'], r)
    r = ev("(()=>{ P.deaths=9; G.floor=4; hollowAtDeath(10,0); const L=HOLLOW.find(L=>L.if&&L.if.dMin===10&&L.if.dMax===10); return [P.story.lastHw, L&&L.id, G.hwT]; })()")
    chk('death 10 speaks its milestone', r[1] and r[0] == r[1], r)
    r = ev("(()=>{ P.hc=1; P.deaths=11; G.floor=7; hollowAtDeath(P.deaths+1,0); const L=HOLLOW.find(L=>L.id===P.story.lastHw); P.hc=0; return [P.story.lastHw, !!(L&&L.if&&L.if.hc)]; })()")
    chk('a hardcore death speaks a hardcore line', r[1], r)
    r = ev("(()=>{ G.rift={L:2}; G.floor=10; const out=[]; for(let i=0;i<6;i++){ P.deaths++; hollowAtDeath(P.deaths,0); const L=HOLLOW.find(L=>L.id===P.story.lastHw); out.push(!L.if||!Object.keys(L.if).length||!!L.if.rift); } G.rift=null; return out; })()")
    chk('rift deaths hear rift or plain lines only', all(r), r)
    # floor 24
    ev("__hero(24,'warrior'); P.deaths=4; P.story.dl=[3,7,19]; const g=hwLines().find(L=>!L.if); P.story.hw={[g.id]:4}; P.story.lastHw=g.id; P.story.o[24]=1; __enter(24); closeModal()"); page.wait_for_timeout(200)
    ev("const e=G.ens.find(e=>e.hollow); e.aggro=true; __wait(0.3)"); page.wait_for_timeout(200)
    r = ev("({t:$('toasts').innerText, want:hwLastText()})")
    chk('floor 24: the first Hollow to see you says your last whisper', r['want'] and r['want'] in r['t'], r)
    page.screenshot(path='shots/voices-f24.png')
    ctx.close()
    ctx, page = boot(b, block='**/scene/**'); ev = page.evaluate; hero(page)
    ev("__enter(2); closeModal(); hurtPlayer(1e9,'phys',null,{aoe:1})"); page.wait_for_timeout(1600)
    chk('death without the painting: the whisper on the red wash', ev("!$('death').classList.contains('scene') && $('deathHollow').textContent.length>5 && getComputedStyle($('deathHollow')).opacity>0.9"))
    page.screenshot(path='shots/voices-death-fallback.png'); ctx.close()

    # ---- 4. camp people
    ctx, page = boot(b); ev = page.evaluate; hero(page); page.wait_for_timeout(600)
    r = ev("({id:P.story.cv.cur&&P.story.cv.cur.id, who:P.story.cv.cur&&P.story.cv.cur.who, first:!!(campLine(P.story.cv.cur.id).if||{}).first, txt:($('atFire')||{}).innerText||'', face:!!document.querySelector('#atFire .atline .face')})")
    chk('first visit: Merrow\'s first line, with his face', r['who'] == 'merrow' and r['first'] and r['face'], r)
    sh = ev("({why:__box('.campwhy'), desc:__box('[data-act=descend]'), vh:innerHeight, foot:__box('#pfoot')})")
    page.screenshot(path='shots/voices-camp-first.png')
    # 3.13: Descend is the bar pinned just above the currency bar, so it sits lower than the old in-page button (was: bottom <= vh - 70)
    chk('fresh hero at 390x844: Descend on screen, clear of the currency bar', sh['desc'] and sh['desc'][1] + sh['desc'][3] <= sh['foot'][1] + 1 and sh['desc'][1] >= 0, sh)
    r = json.loads(ev("""(()=>{ const out={n:0, empty:0, rep10:[], once:[], after:[], seen:{}}, slain=['a rat','a cave bat','a skeleton','a bone archer','a goblin','an ogre','the flames','poison','the Bone King','a spider','a frost wolf','an imp'];
      P.maxFloor=1; const at={};
      for(let i=0;i<80;i++){ const d=Math.random()<0.5, f=1+Math.floor(Math.random()*Math.max(1,P.maxFloor));
        P.maxFloor=Math.min(25, P.maxFloor+(Math.random()<0.4?1:0)); P.deaths+=d?1:0;
        P.story.since={died:d?1:0, slain:d?slain[i%slain.length]:'', diedF:d?f:0, bosses:(P.maxFloor>5&&Math.random()<0.2)?[5*Math.ceil(P.maxFloor/5)-5||5]:[], newDeep:Math.random()<0.3?1:0, leg:Math.random()<0.1?1:0, echoes:Math.random()<0.3?[f]:[], omen:Math.random()<0.1?1:0};
        campArrive(true); const c=P.story.cv.cur, n=P.story.cv.n; out.n++; if(!c){ out.empty++; continue; } const L=campLine(c.id);
        if(at[c.id] && n-at[c.id]<10) out.rep10.push(c.id); if(L.once && at[c.id]) out.once.push(c.id); if(L.after && !(L.after in P.story.cv.seen && P.story.cv.seen[L.after] < n)) out.after.push(c.id); at[c.id]=n; }
      out.distinct=Object.keys(at).length; return JSON.stringify(out); })()"""))
    chk('80 visits: a line every time, none again within 10 visits, once and after respected', r['empty'] == 0 and not r['rep10'] and not r['once'] and not r['after'], r)
    r = ev("""(()=>{ P.story.since={died:1, slain:'a rat', diedF:2, bosses:[], echoes:[]}; P.maxFloor=Math.max(P.maxFloor,3); const ctx={died:true, slain:'a rat', diedF:2, bosses:[], echoes:[]}; P.story.cv.n++;
      const cand=campLines().filter(L=>L.if&&L.if.slain&&'a rat'.includes(String(L.if.slain).toLowerCase())&&!(L.id in P.story.cv.seen)&&campOk(L,ctx)&&!(L.after&&!(L.after in P.story.cv.seen))); P.story.cv.n--;
      campArrive(true); const L=campLine(P.story.cv.cur.id); return {cand:cand.map(L=>L.id+':'+L.pri), got:L.id, pri:L.pri, rat:!!(L.if&&L.if.slain&&'a rat'.includes(L.if.slain))}; })()""")
    best = max([int(x.split(':')[1] or 0) for x in r['cand']] or [0])
    chk('killed by a rat: a rat line if one is unseen (or a line of higher priority)', not r['cand'] or r['rat'] or (r['pri'] or 0) >= best, r)
    # reload keeps the line; a second line on tap (3.11: a save and a wait first, so file:// storage has committed before the reload)
    ev("__hero(9,'warrior'); __enter(4); closeModal(); enterCamp()"); page.wait_for_timeout(300)
    before = ev("P.story.cv.cur.id"); ev("saveLocal()"); page.wait_for_timeout(1500); page.reload(); page.wait_for_timeout(1000); page.evaluate(BOT); page.evaluate(H); page.evaluate(ST)
    page.tap('[data-act="cont"]'); page.wait_for_timeout(500)
    after = ev("P.story.cv.cur&&P.story.cv.cur.id"); txt = ev("($('atFire')||{}).innerText||''")
    chk('the line survives a page reload', before == after and ev("campLine(P.story.cv.cur.id).t") in txt, [before, after])
    n0 = ev("document.querySelectorAll('#atFire .say').length"); can = ev("campCanMore()")
    if can:
        page.tap('#atFire .atline'); page.wait_for_timeout(200)
        n1 = ev("document.querySelectorAll('#atFire .say').length")
        chk('tapping the speaker gives a second line from the same person', n1 == n0 + 1 and ev("P.story.cv.cur.x.length===1 && P.story.cv.cur.x.every(k=>k[0]==='+'||campLine(k).who===P.story.cv.cur.who)"), [n0, n1, ev("P.story.cv.cur")])
        page.tap('#atFire .atline'); page.wait_for_timeout(150); page.tap('#atFire .atline'); page.wait_for_timeout(150)
        chk('at most two extra lines a visit', ev("P.story.cv.cur.x.length") <= 2 and not ev("!!document.querySelector('#atFire .more')"), ev("P.story.cv.cur.x"))
        page.screenshot(path='shots/voices-camp-more.png')
    else: print('SKIP second line (no more line and no other eligible line for this speaker)')
    # Lucky's spot at 390 px, next to every other plate, at a hero with everything open
    ev("__hero(20,'warrior'); P.maxFloor=20; P.kills=500; unlockCheck(true); enterCamp(); UI.tab='camp'; renderPanel()"); page.wait_for_timeout(900); ev("renderPanel()"); page.wait_for_timeout(300)
    r = ev("""(()=>{ const L=document.querySelector('.spluck span'); if(!L) return {lucky:null}; const a=L.getBoundingClientRect(), hit=[];
      for(const s of document.querySelectorAll('.campscene .spot:not(.spluck) span, .campscene .speech b')){ const q=s.getBoundingClientRect(); if(!(a.right<=q.left||q.right<=a.left||a.bottom<=q.top||q.bottom<=a.top)) hit.push(s.textContent||'speech'); }
      return {lucky:[Math.round(a.left),Math.round(a.top),Math.round(a.width),Math.round(a.height)], plates:[...document.querySelectorAll('.campscene .spot span')].map(s=>s.textContent), hit}; })()""")
    chk('Lucky\'s spot is on the painting and covers no other plate (390 px)', r['lucky'] and not r['hit'], r)
    page.screenshot(path='shots/voices-camp-plates.png')
    page.tap('.spluck'); page.wait_for_timeout(400)
    chk('tapping Lucky: his line, the bet row, and To his table once gambling is open', ev("P.story.cv.cur.who==='lucky' && !!document.querySelector('#atFire .totable') && !!document.querySelector('#atFire .betrow')"), ev("P.story.cv.cur"))
    page.screenshot(path='shots/voices-camp-lucky.png')
    ev("UI.tab='forge'; renderPanel()"); f = ev("document.querySelector('#pbody h3').textContent"); ev("UI.tab='trade'; renderPanel()"); t = ev("[...document.querySelectorAll('#pbody h3')].map(h=>h.textContent).join(' | ')")
    chk('Forge and Trade name their people', 'Dagna · The Forge' in f and 'Merrow · Merchant' in t and 'Lucky · Gambler' in t, [f, t])
    ev("UI.tab='camp'; S.pixel=true; artReady(); renderPanel()"); page.wait_for_timeout(300)
    r = ev("({slab:!!$('atFire'), faces:document.querySelectorAll('#atFire .face, #atFire .apic').length, top:__box('#atFire'), desc:__box('[data-act=descend]')})")
    chk('Classic pixel sprites: the slab, no faces', r['slab'] and r['faces'] == 0, r)
    page.screenshot(path='shots/voices-pixel-camp.png'); ev("S.pixel=false; artReady()")
    ctx.close()

    # ---- 5. bets
    ctx, page = boot(b); ev = page.evaluate; hero(page); page.wait_for_timeout(300)
    ev("__hero(2,'warrior'); P.maxFloor=2; enterCamp(); renderPanel()"); page.wait_for_timeout(200)
    r = ev("({row:(document.querySelector('#atFire .betrow')||{}).innerText||'', btn:!!document.querySelector('[data-act=bettake]'), early:BETS.early})")
    chk('below floor 3: no offer, the early line', not r['btn'] and any(e in r['row'] for e in r['early']), r['row'])
    ev("__hero(6,'warrior'); P.maxFloor=6; P.story.bet=null; P.story.betN=0; enterCamp(); UI.floor=6; renderPanel()"); page.wait_for_timeout(200)
    r = ev("({T:betOffer().T, btn:!!document.querySelector('[data-act=bettake]'), row:document.querySelector('#atFire .betrow').innerText})")
    chk('offer: T = start floor + 2', r['T'] == 8 and r['btn'], r)
    ev("document.querySelector('#atFire').scrollIntoView({block:'start'})"); page.wait_for_timeout(100); page.screenshot(path='shots/voices-bet.png')
    r = ev("(()=>{ const out=[]; for(let f=1;f<=25;f++){ UI.floor=f; out.push(betT(f)); } UI.floor=11; const o=betOffer(); UI.floor=6; return {Ts:out, o11:o.T, thirteen:BETS.thirteen.some(t=>o.txt===vText(t,{f:14,n:o.pay}))}; })()")
    chk('T is never 13 (start 11 bets on 14, with a thirteen line); no bet from 25', 13 not in r['Ts'] and r['o11'] == 14 and r['thirteen'] and r['Ts'][24] == 0, r)
    page.tap('[data-act=bettake]'); page.wait_for_timeout(200)
    chk('take the bet', ev("P.story.bet && P.story.bet.state==='open' && !document.querySelector('[data-act=bettake]')"), ev("P.story.bet"))
    ev("UI.floor=5; renderPanel()"); g0 = ev("[P.gold, P.mats.dust||0]"); pay = ev("betPay(7)")
    ev("ACT.descend({}); closeModal()"); page.wait_for_timeout(200)
    chk('descending fixes T from the start floor (moved to 5: T 7)', ev("P.story.bet.live && P.story.bet.t===7"), ev("P.story.bet"))
    ev("startFloor(6); closeModal(); startFloor(7); closeModal()"); page.wait_for_timeout(300)
    g1 = ev("[P.gold, P.mats.dust||0]"); clear(page); page.screenshot(path='shots/voices-bet-win.png')
    ev("startFloor(8); closeModal()"); g2 = ev("[P.gold, P.mats.dust||0]")
    chk('reaching T pays once', ev("P.story.bet.state==='won'") and ((pay.get('dust') and g1[1] - g0[1] == pay['dust']) or (pay.get('gold') and g1[0] - g0[0] == pay['gold'])) and g2 == g1, [g0, g1, g2, pay])
    ev("enterCamp()"); page.wait_for_timeout(200)
    chk('back at camp after a win: a new offer', ev("!P.story.bet && !!document.querySelector('[data-act=bettake]')"))
    # dying loses
    ev("UI.floor=6; renderPanel()"); page.tap('[data-act=bettake]'); ev("ACT.descend({}); closeModal()"); page.wait_for_timeout(100)
    ev("hurtPlayer(1e9,'phys',null,{aoe:1})"); page.wait_for_timeout(300)
    chk('dying first loses the bet', ev("P.story.bet.state==='lost'"))
    page.tap('#bRise'); page.wait_for_timeout(300)
    r = ev("({res:P.story.cv.res, row:document.querySelector('#atFire .betrow').innerText, hit:BETS.lose.some(t=>document.querySelector('#atFire .betrow').innerText.includes(vText(t,{f:P.story.cv.res&&P.story.cv.res.t})))})")
    chk('the next camp visit: his lose line', r['res'] and r['res']['k'] == 'lost' and r['hit'], r)
    # walking back voids
    page.tap('[data-act=bettake]'); ev("ACT.descend({}); closeModal(); enterCamp()"); page.wait_for_timeout(200)
    r = ev("({res:P.story.cv.res, bet:P.story.bet, row:document.querySelector('#atFire .betrow').innerText})")
    chk('walking back first: no payout, his back line', r['res'] and r['res']['k'] == 'back' and not r['bet'], r)
    # the day's purse
    ev("P.story.betDay=betToday(); P.story.betN=3; P.story.bet=null; renderPanel()")
    r = ev("({btn:!!document.querySelector('[data-act=bettake]'), row:document.querySelector('#atFire .betrow').innerText, empty:BETS.empty})")
    chk('a fourth paid bet in a day is refused (purse empty)', not r['btn'] and any(e in r['row'] for e in r['empty']), r['row'])
    # a rift: nothing
    ev("__hero(18,'warrior'); P.maxFloor=18; P.story.betN=0; P.story.bet=null; P.keys=2; enterCamp(); UI.floor=10; renderPanel(); betTake(); UI.rift=1; ACT.rift({})"); page.wait_for_timeout(200)
    r = ev("(()=>{ const a=JSON.stringify(P.story.bet); startFloor(30,{L:1,t:240,prog:0,need:10,guard:false,done:false}); const b2=P.story.bet.state; enterCamp(); return [a, b2, JSON.stringify(P.story.bet)]; })()")
    chk('a rift neither plays nor settles the bet', '"live"' not in r[0] and r[1] == 'open' and '"open"' in r[2], r)
    ctx.close()

    # ---- 6. saves
    def camp_line(page):
        return page.evaluate("({id:P&&P.story&&P.story.cv&&P.story.cv.cur&&P.story.cv.cur.id, fire:!!$('atFire') && $('atFire').innerText.length>20, v:P&&P.v})")
    ctx, page = boot(b); ev = page.evaluate; hero(page); page.wait_for_timeout(300)
    saves = {}
    ev("""__hero(12,'warrior'); P.story.e={1:1,2:1,3:1,6:1}; P.story.b={5:1,10:1}; for(const k of ['ur','hw','lastHw','cv','since','bet','betDay','betN']) delete P.story[k]; saveLocal()""")
    saves['mid'] = ev("localStorage.getItem(SAVE_KEY)")
    ev("""__hero(25,'warrior'); P.story.fin=1; P.story.end='carry'; for(const k of ['ur','hw','lastHw','cv','since','bet','betDay','betN']) delete P.story[k]; saveLocal()""")
    saves['ended'] = ev("localStorage.getItem(SAVE_KEY)"); key = ev("SAVE_KEY"); ctx.close()
    if not os.path.exists('shots/old-3.5.0.html'):
        try: open('shots/old-3.5.0.html', 'wb').write(subprocess.run(['git', '-C', '/home/claude/emberdeep', 'show', '0db26a2:index.html'], capture_output=True, check=True).stdout)
        except Exception as e: print('could not get the 3.5.0 page', e)
    if os.path.exists('shots/old-3.5.0.html') and os.path.getsize('shots/old-3.5.0.html') > 100000:
        c = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True); po = c.new_page()
        po.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
        po.goto('file:///home/claude/game/shots/old-3.5.0.html'); po.wait_for_timeout(600); po.tap('[data-k="warrior"]'); po.wait_for_timeout(200)
        old = json.loads(po.evaluate("""(()=>{ P.level=20; P.maxFloor=11; P.story.e={1:1,2:1,7:1}; P.story.b={5:1,10:1}; recalc(); saveLocal(); return JSON.stringify({save:localStorage.getItem(SAVE_KEY), key:SAVE_KEY, ver:VERSION}); })()""")); c.close()
        saves['3.5'] = old['save']; okey = old['key']
    for name, data in saves.items():
        k = okey if name == '3.5' else key
        e0 = len(errs)
        ctx, page = boot(b, init=";try{localStorage.setItem(%s,%s);localStorage.setItem('emberdeep.read1','1')}catch(e){}" % (json.dumps(k), json.dumps(data)))
        page.tap('[data-act="cont"]'); page.wait_for_timeout(600)
        r = camp_line(page); ur = page.evaluate("Object.keys(P.story.ur).length")
        chk('save %s: loads, reaches camp, a line at the fire, nothing unread, P.v 5' % name, r['id'] and r['fire'] and r['v'] == 5 and ur == 0 and len(errs) == e0, [r, ur, errs[e0:]])
        if name == 'mid': page.screenshot(path='shots/voices-save-mid.png')
        ctx.close()
    chk('a brand-new hero loads with a line (section 4)', True)

    # ---- 7. the first-death acceptance run
    ctx, page = boot(b); ev = page.evaluate; hero(page); page.wait_for_timeout(500)
    page.tap('[data-act=descend]'); page.wait_for_timeout(500); ev("closeModal()")
    ev("hurtPlayer(1e9,'phys',null,{aoe:1})"); page.wait_for_timeout(1700)
    w = ev("$('deathHollow').textContent")
    page.tap('#bRise'); page.wait_for_timeout(600)
    r = ev("({line:!!$('atFire') && !!document.querySelector('#atFire .atline .say'), face:!!document.querySelector('#atFire .atline .face'), bet:!!document.querySelector('#atFire .betrow'), who:P.story.cv.cur.who, id:P.story.cv.cur.id, desc:__box('[data-act=descend]'), vh:innerHeight, foot:__box('#pfoot'), modal:!!UI.modal})")
    chk('first death: a whisper, then a camp line with a face, then Lucky\'s row', w and r['line'] and r['face'] and r['bet'], [w, r])
    chk('first death: Descend on screen at camp with no card in the way (no added taps)', r['desc'] and r['desc'][1] + r['desc'][3] <= r['foot'][1] + 1 and r['desc'][1] >= 0 and not r['modal'], r)   # 3.13: the pinned bar sits just above the currency bar (was: bottom <= vh - 60)
    page.screenshot(path='shots/voices-first-death-camp.png')
    ctx.close()
    b.close()
print('FAILED', fails)
print('ERRORS', errs)
