from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':780}, device_scale_factor=2, has_touch=True, is_mobile=True)
    page = ctx.new_page(); errs=[]; page.on('pageerror', lambda e: errs.append(str(e))); page.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    ext=[]; page.on('request', lambda r: ext.append(r.url) if not r.url.startswith('http://localhost:8765') and not r.url.startswith('data:') and not r.url.startswith('blob:') else None)
    page.goto('http://localhost:8765/'); page.wait_for_timeout(1500); ev=page.evaluate
    print('external requests', ext)
    print('fonts', ev("document.fonts.check('20px \"Pirata One\"') && document.fonts.check('20px \"Jersey 15\"')"), 'sw', ev("navigator.serviceWorker.getRegistration().then(r=>!!(r&&(r.active||r.installing||r.waiting)))"), 'controller', ev("navigator.serviceWorker.ready.then(r=>r.active.state)"))
    print('manifest', ev("fetch('manifest.webmanifest').then(r=>r.json()).then(m=>m.name+' '+m.display+' icons:'+m.icons.length)"), 'cached', ev("caches.keys().then(async ks=>{ const c=await caches.open(ks[0]); return ks[0]+' '+(await c.keys()).length })"))
    page.screenshot(path='shots/w1-title.png')
    # make a hero, play a little, export a code
    page.tap('[data-act="tuttoggle"]'); page.tap('[data-k="rogue"]'); page.wait_for_timeout(300)
    ev("P.level=9; P.gold=777; P.maxFloor=6; P.inv.push(makeItem(6,{rar:3})); P.equip.weapon.sock=[{k:'ruby',t:1}]; P.equip.weapon.lk=1; S.autoEq=true; S.salv=1; recalc(); saveLocal(); renderPanel()")
    page.tap('[data-act="tab"][data-t="system"]'); page.wait_for_timeout(100); ev("$('pbody').scrollTop=9999"); page.wait_for_timeout(80); page.screenshot(path='shots/w2-system.png')
    page.tap('[data-act="modal"][data-k="savecode"]'); page.wait_for_timeout(150); page.screenshot(path='shots/w3-savecode.png')
    code = ev("$('codeTxt').value"); print('code length', len(code), code[:24])
    ctx.grant_permissions(['clipboard-read','clipboard-write']); page.tap('[data-act="copycode"]'); page.wait_for_timeout(200); print('clipboard ok', ev("navigator.clipboard.readText().then(t=>t.length)")==len(code))
    page.tap('[data-act="mclose"]')
    # offline: reload with the network off
    ctx.set_offline(True); page.reload(); page.wait_for_timeout(1200)
    print('offline reload', ev("JSON.stringify({title:!$('title').hidden, hero:!!P&&P.level, fonts:document.fonts.check('20px \"Pirata One\"')})")); page.screenshot(path='shots/w4-offline.png')
    ctx.set_offline(False)
    # fresh device (new context): load the code from the title screen
    c2 = b.new_context(viewport={'width':390,'height':780}, device_scale_factor=2, has_touch=True, is_mobile=True); p2 = c2.new_page(); e2=[]; p2.on('pageerror', lambda e: e2.append(str(e)))
    p2.goto('http://localhost:8765/'); p2.wait_for_timeout(800)
    p2.tap('#ver [data-k="loadcode"]'); p2.wait_for_timeout(150)
    p2.tap('[data-act="loadcode"]'); p2.wait_for_timeout(80); print('empty ->', p2.inner_text('#mcard .vd'))
    p2.fill('#loadTxt', code[:200]); p2.tap('[data-act="loadcode"]'); p2.wait_for_timeout(80); print('truncated ->', p2.inner_text('#mcard .vd')); p2.screenshot(path='shots/w5-loaderr.png')
    p2.fill('#loadTxt', '  '+code[:300]+'\n'+code[300:]+'  '); p2.tap('[data-act="loadcode"]'); p2.wait_for_timeout(300)
    print('loaded on fresh device', p2.evaluate("JSON.stringify({mode:G.mode, lvl:P.level, gold:P.gold, floor:P.maxFloor, origin:P.origin, legend:P.inv.some(i=>i.rar===3), gem:P.equip.weapon.sock[0].k, lock:P.equip.weapon.lk, autoEq:S.autoEq, salv:S.salv, modal:UI.modal, stored:!!localStorage.getItem(SAVE_KEY)})"))
    p2.screenshot(path='shots/w6-loaded.png')
    # a hero from before the story is told the charge once; skipping it is enough
    p2.tap('#mcard [data-act="mclose"]'); p2.wait_for_timeout(150); print('charge dismissed', p2.evaluate("UI.modal===null && P.story.intro===1 && localStorage.getItem('emberdeep.charge')==='1'"))
    # replacing an existing hero needs a second tap; typing in the box is not game input
    p2.tap('[data-act="tab"][data-t="system"]'); p2.evaluate("$('pbody').scrollTop=9999"); p2.tap('[data-act="modal"][data-k="loadcode"]'); p2.wait_for_timeout(100)
    p2.evaluate("P.gold=1"); p2.fill('#loadTxt', code); p2.tap('[data-act="loadcode"]'); p2.wait_for_timeout(100); print('needs second tap', p2.evaluate("P.gold")==1, '| text kept', p2.evaluate("$('loadTxt').value.length")==len(code), '|', p2.inner_text('[data-act="loadcode"]'))
    p2.tap('[data-act="loadcode"]'); p2.wait_for_timeout(200); print('replaced', p2.evaluate("P.gold")==777)
    # file import
    open('/tmp/save.txt','w').write(code); p2.evaluate("P.gold=2; openModal('loadcode')"); p2.set_input_files('#loadFile', '/tmp/save.txt'); p2.wait_for_timeout(200); print('file filled box', p2.evaluate("$('loadTxt').value.length")==len(code))
    p2.evaluate("closeModal()")
    # TV size with a keyboard
    c3 = b.new_context(viewport={'width':1920,'height':1080}); p3 = c3.new_page(); e3=[]; p3.on('pageerror', lambda e: e3.append(str(e)))
    p3.goto('http://localhost:8765/'); p3.wait_for_timeout(800); p3.screenshot(path='shots/w7-tv-title.png')
    p3.click('[data-act="tuttoggle"]'); p3.click('[data-k="warrior"]'); p3.wait_for_timeout(200); p3.screenshot(path='shots/w8-tv-camp.png'); p3.click('[data-act="descend"]'); p3.wait_for_timeout(300); p3.screenshot(path='shots/w9-tv-charge.png'); p3.keyboard.press('Escape'); p3.wait_for_timeout(600); print('tv: escape skips the charge and descends', p3.evaluate("G.mode+' f'+G.floor")); p3.screenshot(path='shots/w9-tv-play.png')
    print('ERR', errs, e2, e3); b.close()
