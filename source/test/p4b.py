from playwright.sync_api import sync_playwright
exec(open('test/run.py').read().split("def main")[0])
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = br.new_context(viewport={'width':390,'height':844}, device_scale_factor=2).new_page(); errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}"); page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(400); page.evaluate(BOT)
    page.click('[data-k="warrior"]'); page.wait_for_timeout(200)
    page.evaluate("P.maxFloor=8;")
    r=page.evaluate("""(()=>{ ACT.daily({}); const R=G.rift; const res={need:R.need, elites:G.ens.filter(e=>e.elite).length, mut:R.mut};
      for(const e of G.ens.filter(x=>x.elite)) { G.pl.x=G.pl.x; damageEnemy(e,{phys:1e12},{}); }
      res.progAfter=R.prog; for(let i=0;i<30;i++){ G.stop=0; update(1/30);} res.done=R.done; res.daily=JSON.parse(JSON.stringify(P.daily)); res.keys=P.keys; res.shards=P.shards; res.stairs=!!G.map.stairs; res.time=R.t.toFixed(1); res.onStairs=onStairs();
      return JSON.stringify(res); })()""")
    print('daily complete', r)
    page.wait_for_timeout(300); page.screenshot(path='test/52-daily-done.png')
    page.click('#bDescend'); page.wait_for_timeout(200)
    print('left via portal', page.evaluate("G.mode"))
    r=page.evaluate("""(()=>{ ACT.daily({}); const R=G.rift; for(let i=0;i<60;i++){G.stop=0;update(1/30);} for(const e of G.ens.filter(x=>x.elite)) damageEnemy(e,{phys:1e12},{}); for(let i=0;i<30;i++){ G.stop=0; update(1/30);} return JSON.stringify({done:R.done, daily:P.daily, keys:P.keys, shards:P.shards}); })()""")
    print('second clear', r)
    page.evaluate("enterCamp(); UI.tab='camp'; renderPanel(); document.getElementById('pbody').scrollTop=330;"); page.wait_for_timeout(150); page.screenshot(path='test/50-daily-camp.png')
    print('ERR', errs); br.close()
