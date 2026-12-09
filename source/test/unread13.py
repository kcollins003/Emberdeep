# 3.13.2: "I had 1 unread, tapped it, read it and dismissed it; the notification did not go away, and tapping it did nothing."
# For every kind of readable thing (echo, omen, boss answer, the Company laid to rest, Ysolde's notes, the Company's scraps, a roll entry, Pell's pages,
# a slate, the bestiary, Pell's closing page): mark it unread, open it by the taps a player uses (the camp painting's Chronicle plate, the Chronicle's
# Read, the camp's "Read · N unread", the pause menu's Chronicle on a floor, the line in the corner, "Read first" at the stairs, the roll's own buttons),
# close it, and check every count, badge and dot is gone. Then the Ledger's dot, and the stale marks of an old save (cleaned on load, never counted).
# usage: python3 test/unread13.py [section ...]  -> one line per check ending True/False, then FAILED [...] and ERRORS [...]
import json, sys, time, traceback
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
CO = open('test/company.py').read(); ST = CO.split("ST = r'''")[1].split("'''")[0]
URL = 'file:///home/claude/game/web/index.html'; errs = []; fails = []; ONLY = set(sys.argv[1:])
def chk(name, ok, extra=''):
    print(name, str(extra).replace('False', 'no').replace('True', 'yes')[:500], bool(ok))
    if not ok: fails.append(name)
UR = r'''
// every kind's state as the game leaves it when the thing is found, then its mark
window.__clean = function(){ __fresh(); const s=P.story; s.dn={}; s.bk={}; s.wd.pp={}; s.cv.seen=s.cv.seen||{}; UI.mOpen=null; UI.rollOpen=undefined; UI.chOpen=undefined; s.th=0; };
window.__mk = function(k, f){ const s=P.story, t=k[0], id=k.slice(1);
  if(t==='e'){ s.e[+id]=1; s.nw[k]=1; } if(t==='o'){ s.o[+id]=1; s.nw[k]=1; } if(t==='b'){ s.b[+id]=1; s.s[k]=1; s.nw[k]=1; }
  if(t==='y'||t==='k'){ s.ys[k]=f||8; s.nw[k]=1; } if(t==='r'){ s.co[id]=f||9; } if(t==='c'){ s.co[id]=7; }
  if(t==='p'){ s.co.pell=1; s.pc.pg=Math.max(s.pc.pg|0,+id); s.nw.roll=1; } if(t==='w'){ s.co.pell=1; s.wd.pp[id]=1; s.nw.roll=1; }
  if(t==='n') s.dn[k]=f||26; if(t==='m'){ s.bk[id]=Math.max(mtBestAt(id), 1); s.nw.best=1; }
  urMark(k); return !!readDoc(k); };
// every count, badge and dot that says "something unread" (the Trophy hall's dot is not one: it counts trophies)
window.__badges = function(){ const q=s=>[...document.querySelectorAll(s)], vis=el=>el && !el.hidden && el.offsetParent!==null, s=P.story, out=[];
  if(urList().length) out.push('urList '+urList().join(','));
  if(Object.keys(s.ur||{}).length) out.push('ur '+Object.keys(s.ur).join(','));
  if(storyNew()) out.push('storyNew '+Object.keys(s.nw).join(','));
  if(ledgerDot()) out.push('ledgerDot');
  if(!$('panel').hidden){
    if(q('#tabs [data-t=chron] .dot').length) out.push('tab dot');
    if(q('#pbody .unread').length) out.push('unread row');
    if(q('#pbody [data-act=readall]').length) out.push('readall button');
    if(q('#pbody .ucount').length) out.push('plate count');
    for(const n of q('#pbody .ndot')){ const b=n.closest('button'); if(b && b.dataset.k==='feats') continue; out.push('ndot '+(b?b.innerText:'').replace(/\s+/g,' ').slice(0,24)); }
  }
  if(G.mode==='dungeon'){ if(vis($('bReadFirst'))) out.push('read first'); if(q('#bDescend .ecount').length) out.push('stairs count'); }
  return JSON.stringify(out); };
window.__tapToast = function(){ const a=document.querySelectorAll('#toasts .tap'); const t=a.length?a[a.length-1]:null; if(!t) return false; t.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})); return true; };
window.__stairs = function(){ __quiet(); G.lurk=[]; const s=G.map.stairs; G.pl.x=s.x; G.pl.y=s.y; G.paused=false; for(let i=0;i<3;i++) update(1/30); hudDirty(); hudFrame(); };
0;
'''
KINDS = ['e3', 'o4', 'b5', 'ctam', 'y1', 'k01', 'rcorwin', 'p1', 'n1', 'mrat', 'wcarry']
def boot(b, init=''):
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, has_touch=True, is_mobile=True); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1');localStorage.setItem('emberdeep.read1','1')}catch(e){}" + init)
    page.goto(URL); page.wait_for_timeout(1000); page.evaluate(BOT); page.evaluate(H); page.evaluate(ST); page.evaluate(UR)
    return ctx, page
def section(name, fn):
    if ONLY and name not in ONLY: return
    t = time.time()
    try: fn()
    except Exception:
        print('Traceback in section', name); traceback.print_exc(); fails.append('section ' + name)
    print('-- section %s %.0f s' % (name, time.time() - t))
def J(page, js): return json.loads(page.evaluate(js))
def tap(page, sel): page.click(sel); page.wait_for_timeout(120)
def close_read(page):
    n = 0
    while page.evaluate("!!(UI.modal && UI.modal.kind==='read')") and n < 20:
        tap(page, '#mcard [data-act=mclose]'); n += 1
    return n

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio'])

    # ---- 1. the camp: the painting's Chronicle plate, the Chronicle's Read, Close; and the camp's own "Read · N unread"
    def s1():
        ctx, page = boot(b); page.click('[data-k="warrior"]'); page.wait_for_timeout(400); ev = page.evaluate
        ev("__hero(26); P.maxFloor=30; UI.tab='camp'; renderPanel()")
        for k in KINDS:
            ev("__clean(); UI.tab='camp'; renderPanel()"); ok = ev("__mk('%s')" % k); ev("renderPanel()")
            before = J(page, "__badges()")
            plate = ev("!!document.querySelector('#pbody .spot[data-t=chron] .ucount')")
            if plate: tap(page, '#pbody .spot[data-t=chron]')
            else: tap(page, '#tabs [data-t=chron]')
            tap(page, '#pbody .unread [data-act=readall]')
            opened = ev("!!(UI.modal && UI.modal.kind==='read' && UI.read && UI.read.list[0]==='%s')" % k)
            close_read(page); after = J(page, "__badges()")
            tap(page, '#tabs [data-t=camp]'); after2 = J(page, "__badges()")
            chk('camp %s: marked, counted, opened from the Chronicle, all marks gone after Close' % k, ok and before and opened and not after and not after2, [before, plate, opened, after, after2])
            # the camp tab's own button
            ev("__clean(); UI.tab='camp'; renderPanel()"); ev("__mk('%s')" % k); ev("renderPanel()")
            tap(page, '#pbody .descent [data-act=readall]'); opened = ev("!!(UI.modal && UI.modal.kind==='read')"); close_read(page)
            after = J(page, "__badges()"); tap(page, '#tabs [data-t=chron]'); after2 = J(page, "__badges()")
            chk('camp %s: "Read · 1 unread" on the camp page, then the Chronicle: nothing left' % k, opened and not after and not after2, [opened, after, after2])
        # the roll's own buttons for the Company's entries, Pell's pages and his closing page
        for k, sel in [('rcorwin', '.rollrow.got[data-id=corwin]'), ('p1', '.pgbtn[data-id=p1]'), ('wcarry', '.pgbtn[data-id=wcarry]')]:
            ev("__clean(); UI.tab='chron'; renderPanel()"); ev("__mk('%s')" % k); ev("renderPanel()")
            if not ev("!!document.querySelector('#pbody %s')" % sel): tap(page, '#pbody [data-act=rollopen]')
            tap(page, '#pbody ' + sel); opened = ev("!!(UI.modal && UI.modal.kind==='read')"); close_read(page)
            after = J(page, "__badges()"); tap(page, '#tabs [data-t=camp]'); after2 = J(page, "__badges()")
            chk('camp %s: opened from the roll, all marks gone' % k, opened and not after and not after2, [opened, after, after2])
        # two at once: Next walks the second, both gone
        ev("__clean(); UI.tab='chron'; renderPanel()"); ev("__mk('e3'); __mk('mrat'); renderPanel()")
        n0 = ev("urList().length"); tap(page, '#pbody .unread [data-act=readall]'); tap(page, '#mcard [data-act=readnext]'); close_read(page)
        chk('two unread: Read, Next, Close: nothing left', n0 == 2 and not J(page, "__badges()"), [n0, J(page, "__badges()")])
        ctx.close()
    section('camp', s1)

    # ---- 2. on a floor (the owner's case): the pause menu's Chronicle, Read, Close; the line in the corner; Read first at the stairs
    def s2():
        ctx, page = boot(b); page.click('[data-k="warrior"]'); page.wait_for_timeout(400); ev = page.evaluate
        ev("__hero(8); P.maxFloor=30; __enter(8); __quiet(); __clr()"); page.wait_for_timeout(200)
        for k in KINDS:
            ev("if(UI.modal) closeModal(); if(!$('panel').hidden) closePanel(); __clean(); G.paused=false; __quiet()"); ok = ev("__mk('%s', 8)" % k)
            tap(page, '#bMenu'); tap(page, '#tabs [data-t=chron]')
            before = J(page, "__badges()")
            tap(page, '#pbody .unread [data-act=readall]'); opened = ev("!!(UI.modal && UI.modal.kind==='read')")
            close_read(page); after = J(page, "__badges()")
            # what the owner did next: tap the row again. It must be gone; if anything is left it must open
            left = ev("!!document.querySelector('#pbody .unread [data-act=readall]')")
            if left: tap(page, '#pbody .unread [data-act=readall]')
            again = ev("!!UI.modal")
            if again: close_read(page)
            tap(page, '#closeP'); after2 = J(page, "__badges()")
            chk('floor %s: pause menu, Chronicle, Read, Close: the row, the count and the dots are gone' % k, ok and before and opened and not after and not left and not after2, [before, opened, after, left, again, after2])
        # the line in the corner (a floor kind found here) and Read first at the stairs
        for k in ['e8', 'k01', 'y1', 'n1', 'rcorwin']:
            ev("if(UI.modal) closeModal(); if(!$('panel').hidden) closePanel(); __clean(); G.paused=false; __quiet(); __clr()"); ev("__mk('%s', 8)" % k)
            ev("hookToast('a line', null, '%s')" % k); page.wait_for_timeout(100)
            ev("__tapToast()"); page.wait_for_timeout(150); opened = ev("!!(UI.modal && UI.modal.kind==='read')"); close_read(page)
            ev("__stairs()"); page.wait_for_timeout(150); after = J(page, "__badges()")
            tap(page, '#bMenu'); tap(page, '#tabs [data-t=chron]'); after2 = J(page, "__badges()"); tap(page, '#closeP')
            chk('floor %s: the line in the corner opens it; then no Read first at the stairs, no count, no dot' % k, opened and not after and not after2, [opened, after, after2])
            ev("__clean(); __mk('%s', 8); G.paused=false; __stairs()" % k); page.wait_for_timeout(150)
            rf = ev("!$('bReadFirst').hidden"); before = J(page, "__badges()")
            if rf: tap(page, '#bReadFirst')
            opened = ev("!!(UI.modal && UI.modal.kind==='read')"); close_read(page); ev("__stairs()"); page.wait_for_timeout(150); after = J(page, "__badges()")
            floorkind = k[0] in 'ekyn' or k == 'rcorwin'
            chk('floor %s: Read first at the stairs (%s), then nothing left' % (k, 'shown' if rf else 'not a floor note'), (rf == floorkind) and (opened or not rf) and not after, [rf, before, opened, after])
        ctx.close()
    section('floor', s2)

    # ---- 3. the Ledger's dot: a board opened by notes read; looking at it clears the dot in the Chronicle, on a floor too
    def s3():
        ctx, page = boot(b); page.click('[data-k="warrior"]'); page.wait_for_timeout(400); ev = page.evaluate
        ev("__hero(8); P.maxFloor=30; __enter(8); __quiet(); __clr()")
        ev("__clean(); __read(5); P.story.tr['coffin.a.1']=1; G.paused=false")
        dot0 = ev("ledgerDot()"); tap(page, '#bMenu'); tap(page, '#tabs [data-t=chron]')
        b0 = J(page, "__badges()"); tap(page, '#pbody .ledgo'); page.wait_for_timeout(150)
        row = ev("!!document.querySelector('#mcard .ledrow[data-act=ledboard]')")
        if row: tap(page, '#mcard .ledrow[data-act=ledboard]')
        while ev("!!UI.modal"):
            ev("closeModal()"); page.wait_for_timeout(100)
        after = J(page, "__badges()")
        chk('the Ledger: the dot shows for a new board, and goes once the board is looked at (the Chronicle redrawn on a floor)', dot0 and 'ledgerDot' in b0 and row and not after, [dot0, b0, row, after])
        ctx.close()
    section('ledger', s3)

    # ---- 4. stale marks: never counted, never drawn, and dropped from the save on load; a real one survives and reads away
    def s4():
        ctx, page = boot(b); page.click('[data-k="warrior"]'); page.wait_for_timeout(400); ev = page.evaluate
        ev("__hero(26); P.maxFloor=30; __clean(); UI.tab='camp'; renderPanel()")
        STALE = "{e99:1, zz:2, k99:3, n99:4, mnosuch:5, b25:6, rnobody:7, p9:8, y9:9, wnone:10, cnobody:11}"
        ev("Object.assign(P.story.ur, %s); Object.assign(P.story.nw, {e99:1, k99:1, q:1, e7:1, o2:1, n99:1, roll:1, best:1, end:1}); P.story.dn.n99=26; renderPanel()" % STALE)
        live = J(page, "JSON.stringify({ur:urList(), nw:storyNew(), badges:JSON.parse(__badges()).filter(x=>!/^ur /.test(x))})")
        chk('stale marks are never counted or drawn (before any load)', not live['ur'] and not live['nw'] and not live['badges'], live)
        ev("__mk('e3'); P.story.dn={}; for(const f of [5,10,15,20]){ P.story.b[f]=1; P.story.s['b'+f]=1; } for(const B of coBoards()) P.story.lg.seen[B.id]=1; saveLocal()"); page.wait_for_timeout(1500)
        SAVE = ev("localStorage.getItem(SAVE_KEY)")
        page.reload(); page.wait_for_timeout(1000); page.evaluate(BOT); page.evaluate(H); page.evaluate(ST); page.evaluate(UR)
        if not ev("!!document.querySelector('[data-act=\"cont\"]')"):   # storage lost under load: put the same save back and boot again
            ev("localStorage.setItem(SAVE_KEY, %s)" % json.dumps(SAVE)); page.reload(); page.wait_for_timeout(1000); page.evaluate(BOT); page.evaluate(H); page.evaluate(ST); page.evaluate(UR)
        page.tap('[data-act="cont"]'); page.wait_for_timeout(600)
        st = J(page, "JSON.stringify({ur:Object.keys(P.story.ur), nw:Object.keys(P.story.nw), list:urList()})")
        chk('on load the stale marks are gone from the save; the real unread note is kept', st['ur'] == ['e3'] and st['list'] == ['e3'] and st['nw'] == ['e3'], st)
        ev("UI.tab='camp'; renderPanel()"); b1 = J(page, "__badges()")
        if ev("!!document.querySelector('#pbody .spot[data-t=chron] .ucount')"): tap(page, '#pbody .spot[data-t=chron]')
        else: tap(page, '#tabs [data-t=chron]')
        tap(page, '#pbody .unread [data-act=readall]'); close_read(page); after = J(page, "__badges()")
        chk('the owner\'s stuck "1 unread": after a load only a real note is counted, and reading it clears every mark', len(b1) > 0 and not after, [b1, after])
        # an old save whose only mark cannot be opened: nothing shown, nothing to tap
        ev("P.story.ur={k99:1}; P.story.nw={k99:1}; for(const B of coBoards()) P.story.lg.seen[B.id]=1; saveLocal(); applySave(JSON.parse(localStorage.getItem(SAVE_KEY))); UI.tab='chron'; renderPanel()")
        st = J(page, "JSON.stringify({ur:P.story.ur, nw:P.story.nw, b:JSON.parse(__badges())})")
        chk('a save whose one unread cannot be opened loads with no count and no dot', not st['ur'] and not st['nw'] and not st['b'], st)
        ctx.close()
    section('stale', s4)
    b.close()
print('FAILED', fails)
print('ERRORS', errs[:5])
