from playwright.sync_api import sync_playwright
exec(open('test/run.py').read().split("def main")[0])
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for attempt in range(8):
        page = b.new_context(viewport={'width':390,'height':844}).new_page()
        page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}"); page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(300); page.evaluate(BOT)
        page.click('[data-k="rogue"]'); page.wait_for_timeout(100)
        prev=None; stall=0
        for i in range(15):
            log=page.evaluate('__bot(120)')
            st=page.evaluate("JSON.stringify({mode:G.mode,f:G.floor,k:P.kills,pl:[G.pl.x.toFixed(2),G.pl.y.toFixed(2),Math.round(G.pl.hp)],ens:G.ens.filter(e=>!e.dead).length,boss:G.boss&&[G.boss.x.toFixed(1),G.boss.y.toFixed(1),Math.round(G.boss.hp),G.boss.aggro],inp:input,sw:!!G.pl.swing,tg:window.__tg&&[window.__tg.key,window.__tg.x.toFixed(2),window.__tg.y.toFixed(2),window.__tg.dead,Math.round(window.__tg.hp),window.__tg.shieldT,window.__tg.mods], items:G.items.length, deaths:window.__log.deaths})")
            if log['errs']: print('ERRS', log['errs'][-1]); break
            import json; k=json.loads(st)['k']
            if k==prev: stall+=1
            else: stall=0
            prev=k
            if stall>=2: print('STALL', st); 
            if stall>=2:
                print(page.evaluate("(()=>{const m=G.map,pl=G.pl;let rows=[];for(let y=Math.floor(pl.y)-5;y<=Math.floor(pl.y)+5;y++){let r='';for(let x=Math.floor(pl.x)-9;x<=Math.floor(pl.x)+9;x++){const en=G.ens.find(e=>!e.dead&&Math.floor(e.x)===x&&Math.floor(e.y)===y);const it=G.items.find(e=>Math.floor(e.x)===x&&Math.floor(e.y)===y);r+=(x===Math.floor(pl.x)&&y===Math.floor(pl.y))?'@':en?'E':it?'i':m.t[y*m.w+x]?'.':'#';}rows.push(r);}return rows.join('\\n')})()"))
                break
        else: print('ok run', attempt, st[:80])
        page.close()
    b.close()
