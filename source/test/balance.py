import sys, json
from playwright.sync_api import sync_playwright
exec(open('test/run.py').read().split("def main")[0])
RUNS = int(sys.argv[1]) if len(sys.argv)>1 else 3
SECS = int(sys.argv[2]) if len(sys.argv)>2 else 1500
with sync_playwright() as p:
    br = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    allerr=[]
    for o in ['warrior','rogue','sorcerer','conjurer']:
        rows=[]
        for r in range(RUNS):
            page = br.new_context(viewport={'width':390,'height':844}).new_page(); errs=[]; page.on('pageerror', lambda e: errs.append(str(e)))
            page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}"); page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(250); page.evaluate(BOT)
            page.evaluate("window.__drops=[0,0,0,0,0]; const _d=dropItem; dropItem=function(x,y,it){ window.__drops[it.rar]++; return _d(x,y,it); }; S.music=false; S.sfx=false;")
            page.click(f'[data-k="{o}"]'); page.wait_for_timeout(80)
            done=0
            while done<SECS:
                log=page.evaluate('__bot(150)'); done+=150
                if log['errs']: break
            st=json.loads(page.evaluate("JSON.stringify({f:P.maxFloor,lvl:P.level,deaths:window.__log.deaths,kills:P.kills,drops:window.__drops,keys:P.keys,gold:P.gold,errs:window.__log.errs.slice(0,1)})"))
            bossd=sum(1 for f in log['floors'] if f.get('dead') and f['f']%5==0)
            rows.append(st); allerr+=errs+st['errs']
            page.close()
        n=len(rows)
        print(f"{o:9s} floor {sum(r['f'] for r in rows)/n:5.1f}  lvl {sum(r['lvl'] for r in rows)/n:5.1f}  deaths {sum(r['deaths'] for r in rows)/n:5.1f}  drops C/M/R/L/S per run {[round(sum(r['drops'][i] for r in rows)/n,1) for i in range(5)]}  keys {sum(r['keys'] for r in rows)/n:.1f}  runs {[(r['f'],r['deaths']) for r in rows]}")
    print('ERRORS', allerr[:5])
    br.close()
