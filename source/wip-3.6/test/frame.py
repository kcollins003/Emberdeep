# 2.9 Frame: screenshots of the dungeon view for looking at camera, type, bars, loot and rim light.
# usage: python3 test/frame.py [tag]   -> shots/frame-<tag>-*.png
import sys
from playwright.sync_api import sync_playwright
tag = sys.argv[1] if len(sys.argv) > 1 else 'x'
src = open('test/story.py').read()
BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
H = src.split("H = r'''")[1].split("'''")[0]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True).new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto('file:///home/claude/game/web/index.html'); page.wait_for_timeout(1200)
    page.evaluate(BOT); page.evaluate(H); ev = page.evaluate
    page.click('[data-k="warrior"]'); page.wait_for_timeout(300)
    ev("__hero(8,'warrior'); recalc(); if(G.mode!=='camp') enterCamp();"); page.wait_for_timeout(300)
    page.screenshot(path=f'shots/frame-{tag}-camp.png')
    ev("openPanel('bag')"); page.wait_for_timeout(300); page.screenshot(path=f'shots/frame-{tag}-bag.png')
    ev("openPanel('hero')"); page.wait_for_timeout(300); page.screenshot(path=f'shots/frame-{tag}-hero.png')
    ev("openPanel('skills')"); page.wait_for_timeout(300); page.screenshot(path=f'shots/frame-{tag}-skills.png')
    ev("openPanel('sys')"); page.wait_for_timeout(300); page.screenshot(path=f'shots/frame-{tag}-sys.png')
    ev("openPanel('bag'); const it=makeItem(12,{rar:3}); P.inv.push(it); UI.sel=null; renderPanel&&renderPanel()"); page.wait_for_timeout(200)
    try:
        page.click('#pbody .grid .cell.r3', timeout=1500); page.wait_for_timeout(350); page.screenshot(path=f'shots/frame-{tag}-card.png'); ev("closeSheet&&closeSheet()")
        page.click('#pbody .kv span', timeout=1500); page.wait_for_timeout(350); page.screenshot(path=f'shots/frame-{tag}-tip.png')
    except Exception as e: print('card/tip skipped', str(e)[:80])
    ev("closePanel(); __enter(3)"); ev("hideLore&&hideLore()"); page.wait_for_timeout(500)
    # stand the hero next to a few monsters, hurt one, drop loot of each grade, show numbers
    ev("""(()=>{ const pl=G.pl; let n=0; for(const e of G.ens){ if(e.boss) continue; if(n<4){ e.x=pl.x+[1.6,-1.7,1.2,-1.1][n]; e.y=pl.y+[-0.6,-0.4,1.3,1.4][n]; e.hp=e.maxHp*[0.5,1,0.8,0.25][n]; e.aggro=false; e.sleep=false; n++; } else e.dead=true; }
      for(let r=0;r<5;r++){ const it=makeItem(6,{rar:r}); G.items.push({k:'item',item:it,x:pl.x-2.4+r*1.2,y:pl.y+2.6,t:1}); }
      G.nums.push({x:pl.x+1.6,y:pl.y-0.6,txt:'37',col:'#f1ead8',t:0.25}); G.nums.push({x:pl.x-1.7,y:pl.y-0.4,txt:'214!',col:'#ffd23a',t:0.2,big:1}); G.nums.push({x:pl.x,y:pl.y,txt:'-12',col:'#ff5a4a',t:0.3});
      updateVis&&updateVis(); })()""")
    page.wait_for_timeout(250); page.screenshot(path=f'shots/frame-{tag}-fight.png')
    ev("__enter(5)"); ev("hideLore&&hideLore()"); page.wait_for_timeout(1200); page.screenshot(path=f'shots/frame-{tag}-boss.png')
    print('boss', ev("G.boss&&G.boss.name"), 'ERR', errs, ev("typeof __errs"))
    b.close()
