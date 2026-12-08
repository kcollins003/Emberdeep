# Story update, part 2: zone bosses, the finale and its endings, the charge, old saves, the Chronicle.
import sys, json
from playwright.sync_api import sync_playwright
BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
H = open('test/story.py').read().split("H = r'''")[1].split("'''")[0]
def main():
    only = sys.argv[1:]
    def want(name): return not only or name in only
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
        page = ctx.new_page(); errs=[]
        page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
        page.on('console', lambda m: errs.append('CONSOLE '+m.text) if m.type=='error' and 'fonts' not in m.text and 'ERR_' not in m.text else None)
        page.add_init_script("try{localStorage.setItem('emberdeep.tut','1'); if(!sessionStorage.getItem('keepcharge')) localStorage.setItem('emberdeep.charge','1')}catch(e){}")
        def load():
            page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(600); page.evaluate(BOT); page.evaluate(H)
        load(); ev = page.evaluate
        def shot(n): ev("$('toasts').innerHTML=''; $('banner').classList.remove('show')"); page.wait_for_timeout(120); page.screenshot(path=f'shots/s2-{n}.png')
        page.click('[data-k="warrior"]'); page.wait_for_timeout(300)
        if want('boss'):
            ev("__hero(5)"); print('enter 5:', ev("__enter(5)"), 'boss', ev("G.boss&&G.boss.name"), 'echo', ev("G.props.filter(p=>p.k==='echo').length"))
            ev("__goto(G.boss.x,G.boss.y,120,5)"); r = ev("__fight(180, ()=>!G.boss)")
            print(' fight', r, 'b:', ev("JSON.stringify(P.story.b)"), 's:', ev("JSON.stringify(P.story.s)"), 'stairs', ev("!!G.map.stairs"), 'maxFloor', ev("P.maxFloor"))
            ev("__wait(4)"); print(' answer hook (3.9, no card):', ev("[...document.querySelectorAll('#toasts .tap')].map(t=>t.textContent).pop()||'(none)'"), 'card', ev("$('lore').hidden?'(none)':$('lore').innerText.slice(0,90)"), 'unread', ev("JSON.stringify(P.story.ur)")); shot('boss5')
            # killing it again gives no second spark and no second card
            ev("hideLore(true); $('toasts').innerHTML=''"); ev("__enter(5)"); ev("__goto(G.boss.x,G.boss.y,120,5)"); ev("__fight(180, ()=>!G.boss)"); ev("__wait(4)")
            print(' again: sparks', ev("sparkCount()"), 'card', ev("$('lore').hidden?'(none)':$('lore').innerText.slice(0,40)"), 'hook', ev("[...document.querySelectorAll('#toasts .tap')].map(t=>t.textContent).pop()||'(none)'"))
        if want('finale'):
            ev("__hero(25)"); ev("P.maxFloor=25")
            print('enter 25:', ev("__enter(25)"), 'boss', ev("G.boss&&G.boss.name+' fin:'+!!G.boss.fin+' hp '+Math.round(G.boss.maxHp)"), 'flame', ev("JSON.stringify(G.props.filter(p=>p.k==='flame').map(p=>[p.x,p.y]))"), 'echo', ev("G.props.filter(p=>p.k==='echo').length"), 'theme', ev("G.map.theme.name"))
            shot('f25-arrive')
            ev("__goto(G.boss.x,G.boss.y,180,6)"); shot('f25-boss')
            r = ev("(()=>{ window.__dk=0; window.__mv=8; window.__said=0; const r=__fight(400, ()=>{ if(G.fin.dark>0){ __dk=Math.max(__dk,G.fin.dark); __mv=Math.min(__mv,G.visR||8); if(!window.__darkShot){ window.__darkShot=1; return true; } } __said=Math.max(__said,G.fin.said); return !G.boss; }); return r; })()")
            print(' first gutter stop:', r, ev("JSON.stringify({dark:G.fin.dark, visR:G.visR, said:G.fin.said, bossHp:G.boss?Math.round(G.boss.hp/G.boss.maxHp*100):0})")); shot('f25-gutter')
            # standing by the Flame keeps sight
            print(' by the flame', ev("(()=>{ if(!(G.fin.dark>0)) return 'dark over'; const F=G.fin; G.pl.x=F.x; G.pl.y=F.y+1; __step(0.1); return 'visR '+G.visR; })()"))
            r = ev("__fight(500, ()=>{ __said=Math.max(__said,G.fin?G.fin.said:0); return !G.boss; })")
            print(' fight', r, ev("JSON.stringify({fin:P.story.fin, end:P.story.end, phase:G.fin.phase, stairs:!!G.map.stairs, maxFloor:P.maxFloor, said:__said, maxDark:__dk, minVis:__mv, ens:G.ens.filter(e=>!e.dead).length})"))
            ev("__wait(4.2)"); shot('f25-kneels'); print(' loot on the floor', ev("G.items.length"), 'bag', ev("P.inv.length"))
            print(' to flame', ev("__goto(G.fin.x,G.fin.y+0.9,60,0.5)"), ev("__wait(1.2)"), 'modal', ev("JSON.stringify(UI.modal)"), 'paused', ev("G.paused"))
            shot('f25-truth')
            page.tap('#mcard [data-act="mnext"]'); page.wait_for_timeout(150); shot('f25-choice')
            print(' kindle disabled:', ev("document.querySelector('[data-act=finchoose][data-k=kindle]').disabled"), 'sparks', ev("sparkCount()"))
            d0 = ev("G.st.atkM")
            page.tap('#mcard [data-act="finchoose"][data-k="carry"]'); page.wait_for_timeout(200); shot('f25-ending')
            print(' chose', ev("JSON.stringify({end:P.story.end, won:P.story.won, page:UI.modal&&UI.modal.page, maxFloor:P.maxFloor, stairs:G.map.stairs, phase:G.fin.phase})"), 'atkM x', round(ev("G.st.atkM")/d0,3), 'feats', ev("JSON.stringify(['won','kindle'].map(k=>P.feats[k]||0))"))
            page.tap('#mcard [data-act="finhome"]'); page.wait_for_timeout(250); shot('camp-won'); print(' swept: bag', ev("P.inv.length"), '|', ev("UI.runMsg"))
            print(' home', ev("G.mode"), 'title in camp:', ev("$('pbody').querySelector('h3 small').textContent"), 'floor sel max', ev("P.maxFloor"))
            # replay: she fights again, the stair opens at once, and the Flame lets you choose again
            ev("__hero(25)"); print(' replay enter:', ev("__enter(25)"), 'boss', ev("!!G.boss"))
            ev("__goto(G.boss.x,G.boss.y,180,6)"); r = ev("__fight(600, ()=>!G.boss)"); print(' replay fight', r, 'stairs', ev("!!G.map.stairs"), 'phase', ev("G.fin.phase"))
            print(' to flame', ev("__goto(G.fin.x,G.fin.y+0.9,60,0.5)"), ev("__wait(4.6)"), 'modal', ev("JSON.stringify(UI.modal)")); shot('f25-rechoose')
            page.tap('#mcard [data-act="mclose"]'); page.wait_for_timeout(150)
            print(' declined; stays closed while standing there:', ev("(()=>{ __wait(2.5); return UI.modal===null; })()"), 'reopens after stepping away:', ev("(()=>{ __goto(G.fin.x,G.fin.y+3.4,20,0.4); __goto(G.fin.x,G.fin.y+0.9,20,0.5); __wait(1.2); return !!UI.modal; })()"))
            # every spark in hand: the third choice opens
            ev("for(const f of [5,10,15,20]) P.story.s['b'+f]=1; for(const f of OMEN_FLOORS) P.story.s['o'+f]=1; P.story.s.tale=1; recalc(); renderModal()")
            print(' kindle now enabled:', ev("!document.querySelector('[data-act=finchoose][data-k=kindle]').disabled"), 'sparks', ev("sparkCount()"))
            page.tap('#mcard [data-act="finchoose"][data-k="kindle"]'); page.wait_for_timeout(200); shot('f25-kindle')
            print(' kindle', ev("JSON.stringify({end:P.story.end, won:P.story.won, mult:storyMult()})"))
            page.tap('#mcard [data-act="mclose"]'); page.wait_for_timeout(150); ev("__goto(G.fin.x,G.fin.y+3,20,0.4)"); shot('f25-kindled')
            print(' descend to 26:', ev("(()=>{ const s=G.map.stairs; __goto(s.x,s.y,60,0.4); return onStairs(); })()"))
            page.wait_for_timeout(200); page.tap('#bDescend'); page.wait_for_timeout(300); print('  now on', ev("G.floor+' '+G.map.theme.name+' omen:'+G.omen+' fin:'+G.fin"))
            # beaten but not yet chosen: she is gone and the Flame waits
            ev("enterCamp(); P.story.end=null; P.story.fin=1; recalc()"); print(' beaten, unchosen:', ev("__enter(25)"), ev("JSON.stringify({boss:!!G.boss, ens:G.ens.filter(e=>e.boss).length, phase:G.fin.phase, stairs:!!G.map.stairs})"))
            print('  flame', ev("__goto(G.fin.x,G.fin.y+0.9,240,0.5)"), ev("__wait(1.2)"), ev("JSON.stringify(UI.modal)")); ev("closeModal()")
        if want('post'):
            ev("__hero(40); P.maxFloor=60; enterCamp()")
            out=[]
            for f in [26,27,28,30,33,36,39,42,48,51,54,57]:
                out.append(str(f)+':'+ev(f"__enter({f})")+('+' if ev("!!(G.omen&&G.omen.again)") else ''))
            print('post-game omens', ' '.join(out))
            n0 = ev("sparkCount()"); ev("__enter(27)")
            r = ev("__fight(400, ()=>G.omen.done)"); print(' floor 27 returns:', ev("G.omen.def.name"), r, 'sparks before/after', n0, ev("sparkCount()"), 'story.o keys', ev("Object.keys(P.story.o).join()"), 'lore', ev("$('lore').hidden?'(none)':$('lore').innerText.slice(0,60)"))
        if want('death'):
            ev("__hero(24)"); ev("P.deaths=1; P.story.dl=[12]; enterCamp()")
            print('enter 24:', ev("__enter(24)"), ev("G.ens.map(e=>e.name).join(' | ')"))
            r = ev("(()=>{ const e=G.ens[0]; G.st.maxHp=10; G.pl.hp=1; G.st.dodge=0; G.st.block=0; hurtPlayer(99999,'phys',e); return G.mode+' slain:'+G.slain+' dl:'+JSON.stringify(P.story.dl)+' deaths:'+P.deaths; })()")
            print(' ', r, '|', ev("$('deathTxt').textContent")); shot('death-hollow')
            page.tap('#bRise'); page.wait_for_timeout(200)
        if want('chron'):
            ev("enterCamp(); for(let f=1;f<=14;f++) P.story.e[f]=1; P.story.o={2:2,4:1,7:2,9:1,12:2}; P.story.b={5:1,10:1}; P.story.s={b5:1,b10:1,o2:1,o7:1,o12:1}; P.story.nw={e14:1,o12:1,b10:1}; P.maxFloor=14; P.story.end=null; P.story.fin=0; recalc(); UI.chOpen=undefined; UI.tab='camp'; renderPanel()")
            shot('camp-mid')
            page.tap('[data-act="tab"][data-t="chron"] >> nth=0'); page.wait_for_timeout(150); shot('chron-mid')
            print('chron: open chapter', ev("UI.chOpen"), 'entries', ev("document.querySelectorAll('#pbody .entry').length"), 'new marks', ev("document.querySelectorAll('#pbody .entry.new').length"), 'unread left', ev("JSON.stringify(P.story.nw)"))
            page.tap('[data-act="chap"][data-i="1"]'); page.wait_for_timeout(150); shot('chron-ch2')
            print(' chapter 2 open:', ev("UI.chOpen"), 'entries', ev("document.querySelectorAll('#pbody .entry').length"), 'unread left', ev("JSON.stringify(P.story.nw)"), 'dot', ev("storyNew()"))
            print(' locked chapter is disabled:', ev("document.querySelector('[data-act=chap][data-i=\"3\"]').disabled"))
            # tapping a stat label explains it; tapping lore prose does not
            page.tap('#pbody .kv span >> nth=0'); page.wait_for_timeout(120); print(' tip on Sparks:', ev("$('tip').hidden?'(none)':$('tip').innerText.slice(0,50)")); ev("hideTip()"); page.wait_for_timeout(200)
            page.tap('#pbody .entry p >> nth=0'); page.wait_for_timeout(120); print(' tip on lore prose:', ev("$('tip').hidden?'(none)':$('tip').innerText.slice(0,50)"))
            ev("UI.floor=9; UI.tab='camp'; renderPanel()"); print(' floor notes 9:', ev("document.querySelector('.floorsel small').textContent"), '| 12:', ev("(()=>{UI.floor=12;renderPanel();return document.querySelector('.floorsel small').textContent})()"), '| 13:', ev("(()=>{UI.floor=13;renderPanel();return document.querySelector('.floorsel small').textContent})()"))
            ev("UI.floor=3; ACT.descend({}); openPanel('chron')"); page.wait_for_timeout(150); shot('chron-dungeon'); print(' dungeon tabs', ev("tabsFor().map(t=>t[0]).join(',')")); ev("closePanel()")
            ev("openPanel('hero')"); page.wait_for_timeout(100); print(' hero tab sparks row:', ev("[...document.querySelectorAll('#pbody .kv span')].filter(s=>s.textContent==='Sparks').map(s=>s.nextElementSibling.textContent).join()")); ev("closePanel(); enterCamp()")
        if want('migrate'):
            # a hero saved before the story existed, on a device that has never heard the charge
            ev("(()=>{ enterCamp(); newCharacter('warrior'); P.tut=1; P.level=22; P.maxFloor=21; P.bossKills=4; P.deaths=3; delete P.story; localStorage.setItem(SAVE_KEY, JSON.stringify({t:Date.now(),P,S})); localStorage.removeItem('emberdeep.charge'); sessionStorage.setItem('keepcharge','1'); })()")
            load(); ev = page.evaluate
            print('old save: story on load', ev("JSON.stringify(P.story)"), 'sparks', ev("sparkCount()"), 'charge flag', ev("localStorage.getItem('emberdeep.charge')"))
            shot('title-old'); page.tap('[data-act="cont"]'); page.wait_for_timeout(300)
            print(' camp modal', ev("JSON.stringify(UI.modal)")); shot('charge-1')
            n=0
            while ev("!!UI.modal && UI.modal.kind==='charge'") and n<8:
                n+=1; last = ev("!document.querySelector('#mcard [data-act=mnext]')")
                if last: shot('charge-last'); print('  last page:', ev("document.querySelector('#mcard h4').textContent"), '|', ev("document.querySelector('#mcard .btn.go').textContent")); page.tap('#mcard .btn.go'); page.wait_for_timeout(200)
                else: page.tap('#mcard [data-act="mnext"]'); page.wait_for_timeout(120)
            print(' pages seen', n, 'intro', ev("P.story.intro"), 'flag', ev("localStorage.getItem('emberdeep.charge')"), 'mode', ev("G.mode"), 'chron dot', ev("storyNew()"))
            shot('camp-old'); page.tap('[data-act="tab"][data-t="chron"] >> nth=0'); page.wait_for_timeout(150); shot('chron-old')
            # a brand-new hero on a device that has not heard it: the charge is told at the first descent, then the descent happens
            ev("localStorage.removeItem('emberdeep.charge'); newCharacter('rogue'); P.tut=1; enterCamp()"); page.wait_for_timeout(150)
            print('new hero: modal at camp', ev("JSON.stringify(UI.modal)"))
            page.tap('[data-act="descend"]'); page.wait_for_timeout(200); print(' after Descend: mode', ev("G.mode"), 'modal', ev("JSON.stringify(UI.modal)")); shot('charge-new')
            page.tap('#mcard [data-act="mnext"]'); page.wait_for_timeout(100); page.tap('#mcard [data-act="mnext"]'); page.wait_for_timeout(100); shot('charge-new3')
            print('  last button:', ev("document.querySelector('#mcard .btn.go').textContent")); page.tap('#mcard .btn.go'); page.wait_for_timeout(300)
            print(' began: mode', ev("G.mode"), 'floor', ev("G.floor"), 'intro', ev("P.story.intro"), 'modal', ev("JSON.stringify(UI.modal)"), 'paused', ev("G.paused")); shot('charge-began')
            # skipping it also counts, and a second new hero on this device is not told again
            ev("localStorage.removeItem('emberdeep.charge'); newCharacter('sorcerer'); P.tut=1; enterCamp()"); page.tap('[data-act="descend"]'); page.wait_for_timeout(150); page.tap('#mcard [data-act="mclose"]'); page.wait_for_timeout(250)
            print(' skipped: mode', ev("G.mode"), 'intro', ev("P.story.intro"), 'flag', ev("localStorage.getItem('emberdeep.charge')"))
            ev("newCharacter('conjurer'); P.tut=1; enterCamp()"); page.tap('[data-act="descend"]'); page.wait_for_timeout(250); print(' second new hero: mode', ev("G.mode"), 'modal', ev("JSON.stringify(UI.modal)"))
            # save code round trip keeps the story
            print(' save code keeps story:', ev("(()=>{ P.story.e[3]=1; P.story.s.o2=1; const c=saveCode(); const d=readSaveCode(c); return JSON.stringify(d.P.story.e)+JSON.stringify(d.P.story.s); })()"))
        print('PAGE ERRORS', errs[:8], 'js errs', ev("__errs.slice(0,5)"))
        b.close()
main()
