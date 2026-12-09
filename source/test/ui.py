from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width':390,'height':844}, has_touch=True, is_mobile=True).new_page()
    errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}"); page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(400)
    print('fps', page.evaluate("new Promise(r=>{let n=0;const t0=performance.now();(function f(){n++; if(performance.now()-t0<1000) requestAnimationFrame(f); else r(n);})()})"))
    page.tap('[data-k="rogue"]'); page.wait_for_timeout(200)
    page.evaluate("P.gold=99999; addMats({scrap:500,dust:500,crystal:500,ember:20}); P.level=13; P.pts=30; P.sp=12; P.maxFloor=20; unlockCheck(true); for(let i=0;i<24;i++)P.inv.push(makeItem(10,{rar:i%4})); for(const k of GEM_KEYS){addGem(k,0,7);addGem(k,2,2);} restock(); renderPanel();")
    def tab(t): page.tap(f'#tabs [data-t="{t}"]'); page.wait_for_timeout(80)
    def tapall(sel, limit=40):
        n=page.locator(sel).count(); c=0
        for i in range(min(n,limit)):
            loc=page.locator(sel)
            if loc.count()==0: break
            el=loc.nth(min(i,loc.count()-1))
            if el.is_enabled() and el.is_visible():
                el.tap(); c+=1; page.wait_for_timeout(30)
        return c
    tab('hero'); print('attr taps', tapall('[data-act="attr"]',8)); 
    page.tap('[data-act="respec"]'); page.tap('[data-act="respec"]'); print('after respec pts', page.evaluate('P.pts+" sp "+P.sp'))
    tab('skills'); print('learn taps', tapall('[data-act="learn"]',30), page.evaluate('JSON.stringify(P.bar)')); print('assign', tapall('[data-act="assign"]',10), page.evaluate('JSON.stringify(P.bar)'))
    tab('gems'); print('gems join on their own, combine buttons', page.locator('[data-act="combine"]').count(), page.evaluate('JSON.stringify(P.gems)'))
    tab('trade')
    for k in ['weapon','offhand','helm','chest','gloves','boots','amulet','ring']:
        d0=page.evaluate('P.mats.dust'); page.tap(f'[data-act="gamble"][data-k="{k}"]'); page.wait_for_timeout(40); print(' gambled', k, 'slot ok', page.evaluate("UI.sheet&&BASES[findItem(UI.sheet.id).it.base].slot")==k, 'paid dust', d0-page.evaluate('P.mats.dust')>0); page.tap('#card [data-act="closeSheet"]'); page.wait_for_timeout(30)
    print('flask', tapall('[data-act="flask"]',6), page.evaluate('JSON.stringify(P.flask)'))
    # buy first shop item
    page.locator('#pbody .grid').first.locator('button.cell').first.tap(); page.wait_for_timeout(60); page.tap('[data-act="buy"]'); page.wait_for_timeout(60); print('shop left', page.evaluate('P.shop.length'), 'inv', page.evaluate('P.inv.length'))
    page.evaluate('closeSheet()')
    page.tap('[data-act="sellall"][data-r="0"]'); page.tap('[data-act="sellall"][data-r="0"]'); print('after sell commons inv', page.evaluate('P.inv.length'))
    tab('forge')
    # work a rare item fully
    rid = page.evaluate("P.inv.find(i=>i.rar===2&&BASES[i.base].maxSock>0).id")
    page.evaluate(f"openSheet({rid}); UI.det=true; renderSheet()"); page.wait_for_timeout(60)   # 3.6: forge work sits under Details
    for act in ['temper','temper','addsock','addsock','gempick']:
        loc=page.locator(f'#card [data-act="{act}"]')
        if loc.count() and loc.first.is_enabled(): loc.first.tap(); page.wait_for_timeout(40)
    if page.locator('#card [data-act="pickgem"]').count(): page.locator('#card [data-act="pickgem"]').first.tap(); page.wait_for_timeout(40)
    page.locator('#card [data-act="ench"]').nth(1).tap(); page.wait_for_timeout(40)
    print('ench buttons after lock', page.locator('#card [data-act="ench"]').count())
    print('no reforge button', page.locator('#card [data-act="reforge"]').count()==0)
    print('item now', page.evaluate(f"JSON.stringify((i=>({{n:itemName(i),plus:i.plus,sock:i.sock,aff:i.aff.map(affText),ench:i.ench}}))(findItem({rid}).it))"))
    page.screenshot(path='test/15-forge-worked.png')
    page.tap('#card [data-act="pull"]'); page.wait_for_timeout(40)
    page.tap('#card [data-act="equip"]'); page.wait_for_timeout(60)
    print('equipped', page.evaluate(f"Object.values(P.equip).some(i=>i&&i.id==={rid})"), 'sheet hidden', page.evaluate("$('sheet').hidden"))
    mid = page.evaluate("P.inv.find(i=>i.rar===1).id"); page.evaluate(f"openSheet({mid}); UI.det=true; renderSheet()"); page.tap('#card [data-act="uprar"]'); page.wait_for_timeout(40); print('raised', page.evaluate(f"findItem({mid}).it.rar"))
    page.tap('#card [data-act="salvage"]'); page.tap('#card [data-act="salvage"]'); page.wait_for_timeout(40); print('salvaged gone', page.evaluate(f"!findItem({mid})"))
    tab('bag'); page.tap('[data-act="sort"]'); page.tap('[data-act="salvall"][data-r="1"]'); page.wait_for_timeout(40); page.tap('[data-act="salvall"][data-r="1"]'); page.wait_for_timeout(40); print('inv after salvage all magic', page.evaluate("P.inv.map(i=>i.rar).sort().join('')"))
    # unequip
    wid=page.evaluate("P.equip.weapon.id"); page.evaluate(f"openSheet({wid})"); page.tap('#card [data-act="unequip"]'); print('weapon off', page.evaluate("P.equip.weapon===null"), 'dps', page.evaluate("recalc(),Math.round(G.st.dps)"))
    tab('system'); print('toggles', tapall('[data-act="toggle"]',4), tapall('[data-act="filt"]',2), page.evaluate('JSON.stringify(S)'))
    page.screenshot(path='test/16-system.png')
    # save/load roundtrip
    page.evaluate("saveLocal()"); lvl=page.evaluate("P.gold"); page.wait_for_timeout(1500)   # 3.12: a wait before the reload, as voices.py (3.11): headless file:// storage can miss writes made just before a reload
    page.reload(); page.wait_for_function("typeof P!=='undefined' && !!P", timeout=8000); page.wait_for_timeout(100); print('after reload continue btn', page.locator('[data-act="cont"]').count(), page.evaluate("P&&P.gold")==lvl)
    page.screenshot(path='test/17-title-continue.png')
    page.tap('[data-act="cont"]'); page.wait_for_timeout(100); tab('system'); page.tap('[data-act="abandon"]'); page.tap('[data-act="abandon"]'); page.wait_for_timeout(100)
    print('abandoned', page.evaluate("P===null && !$('title').hidden"), page.locator('.origin').count())
    print('ERR', errs)
    b.close()
