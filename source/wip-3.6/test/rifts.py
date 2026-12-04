from playwright.sync_api import sync_playwright
exec(open('test/run.py').read().split("def main")[0])
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = br.new_context(viewport={'width':390,'height':844}).new_page(); errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}"); page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(400); page.evaluate(BOT)
    page.click('[data-k="sorcerer"]'); page.wait_for_timeout(100)
    page.evaluate("P.keys=6;")
    for i in range(20):
        log=page.evaluate("__bot(120,{rifts:true})")
        if log['errs']: break
    print('rifts opened', log.get('rifts'), 'deaths', log['deaths'], 'errs', log['errs'][:2])
    print([f for f in log['floors'] if 'rift' in f])
    print(page.evaluate("JSON.stringify({lvl:P.level,maxFloor:P.maxFloor,keys:P.keys,shards:P.shards,riftMax:P.riftMax,dreadMax:P.dreadMax,pg:P.pg.lvl})"), errs)
    br.close()
