from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    page = b.new_context(viewport={'width':900,'height':720}).new_page()
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}"); page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(400)
    page.evaluate('''(()=>{ document.body.innerHTML='<canvas id=x width=900 height=720 style="background:#3b3a40"></canvas>'; const c=document.getElementById('x').getContext('2d'); c.imageSmoothingEnabled=false; let i=0;
      const put=(img,l)=>{ const x=(i%11)*80+8, y=Math.floor(i/11)*96+8; c.drawImage(img,x,y,72,72); c.fillStyle='#fff'; c.font='11px monospace'; c.fillText(l,x,y+78); i++; };
      for(const k of ['rat','skel','zombie','bat','spider','goblin','ogre','slime','wraith','wolf','imp','demon','cultist','bloat','hoarder','priest']){ put(hd(MON[k].spr,MON[k].pal,false,0),k); put(hd(MON[k].spr,MON[k].pal,false,1),k+' 2'); }
      for(const b of BOSSES) put(hd(b.spr,b.pal),b.name.slice(0,10));
      for(const k in ORIGINS){ put(hd('hero',ORIGINS[k].pal,false,0),k); put(hd('hero',ORIGINS[k].pal,false,1),k+' 2'); }
      for(const k of ['chest','barrel','shrine','stairs','sword','axe','mace','dagger','spear','staff','shield','tome','helm','chest_i','gloves','boots','amulet','ring','gem','potion','coin']) put(hd(k,{g:'#f4d24a'}),k);
      const bad=[]; for(const k in SPR){ const r=SPR[k].split('/'); if(r.length!==8||r.some(x=>x.length!==8)) bad.push(k+':'+r.map(x=>x.length).join(',')); } window.__bad=bad; })()''')
    print('bad sprites', page.evaluate('__bad'))
    page.screenshot(path='test/sheet.png')
    b.close()
