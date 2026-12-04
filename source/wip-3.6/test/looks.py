import base64, sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width':390,'height':844}).new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(900)
    page.click('[data-k="warrior"]'); page.wait_for_timeout(300)
    for o in (sys.argv[1:] or ['warrior','rogue','sorcerer','conjurer']):
        u = page.evaluate("""(o)=>{ newCharacter(o); const L=[[0,0,0,0],[1,1,1,1],[2,2,2,2],[2,0,0,0],[0,2,0,0],[0,0,2,0],[0,0,0,2],[1,2,0,1],[2,1,2,0]]; const real=heroLook; const C=150, c=document.createElement('canvas'); c.width=C*4; c.height=C*L.length; const x=c.getContext('2d'); x.fillStyle='#28221e'; x.fillRect(0,0,c.width,c.height);
          L.forEach((lk,i)=>{ window.heroLook=()=>lk; for(let p=0;p<4;p++){ const im=heroArt(p,false); x.drawImage(im,p*C,i*C,C,C); } x.fillStyle='#fff'; x.font='12px monospace'; x.fillText('helm,chest,gloves,boots = '+lk.join(','),4,i*C+12); });
          window.heroLook=real; return c.toDataURL(); }""", o)
        open(f'shots/looks-{o}.png','wb').write(base64.b64decode(u.split(',')[1]))
    print('ERR', errs); b.close()
