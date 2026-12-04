# 2.1 flair: drive each origin through real fights with rendering on, take screenshots mid-action, catch errors, time the frame.
import sys, json
from playwright.sync_api import sync_playwright
src = open('test/story.py').read()
BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
H = src.split("H = r'''")[1].split("'''")[0]
URL = sys.argv[1] if len(sys.argv) > 1 else 'file:///home/claude/game/dist/index.html'
TAG = sys.argv[2] if len(sys.argv) > 2 else 'fl'
PERF = r'''
window.__perf = function(n){ let u=0, r=0, mx=0; for(let i=0;i<n;i++){ const a=performance.now(); try{ update(1/60); }catch(e){ __errs.push(String(e.stack||e)); } const b=performance.now(); try{ render(); }catch(e){ __errs.push('R '+String(e.stack||e)); } const c=performance.now(); u+=b-a; r+=c-b; mx=Math.max(mx,c-a); if(G.pl&&G.pl.hp<G.st.maxHp*0.4) G.pl.hp=G.st.maxHp; }
  return JSON.stringify({upd:+(u/n).toFixed(2), rend:+(r/n).toFixed(2), worst:+mx.toFixed(1), parts:(typeof FL!=='undefined'?FL.p.length:-1), fx:G.fx.length, ens:G.ens.filter(e=>!e.dead).length}); };
window.__brawl = function(secs){ return __step(secs, dt=>{ const pl=G.pl, st=G.st; if(pl.hp<st.maxHp*0.4) pl.hp=st.maxHp; pl.mp=st.maxMp; let e=null, bd=1e9; for(const t of G.ens){ if(t.dead||t.ice) continue; const d=dist(pl.x,pl.y,t.x,t.y); if(d<bd){bd=d;e=t;} } if(!e) return true; e.aggro=true; const reach=st.proj?5:st.range*0.8; if(bd-e.r<reach && los(pl.x,pl.y,e.x,e.y)){ input.mx=input.my=0; input.attack=true; pl.dir=Math.atan2(e.y-pl.y,e.x-pl.x); for(const id of P.bar) if(id) castSkill(id); } else { const v=__bfsStep(e.x,e.y), l=Math.hypot(v[0],v[1])||1; input.mx=v[0]/l; input.my=v[1]/l; input.attack=false; } try{ render(); }catch(err){ __errs.push('R '+String(err.stack||err)); return true; } }); };
'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    ctx = b.new_context(viewport={'width':390,'height':844}, device_scale_factor=2, has_touch=True, is_mobile=True)
    page = ctx.new_page(); errs=[]
    page.on('pageerror', lambda e: errs.append('PAGEERR '+str(e)))
    page.on('console', lambda m: errs.append('CONSOLE '+m.text) if m.type=='error' and 'fonts' not in m.text and 'ERR_' not in m.text else None)
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}")
    page.goto(URL); page.wait_for_timeout(700)
    page.screenshot(path=f'shots/{TAG}-title.png')
    page.evaluate(BOT); page.evaluate(H); page.evaluate(PERF)
    ev = page.evaluate
    def shot(n):
        ev("G.paused=true; $('toasts').innerHTML=''; $('banner').classList.remove('show'); $('lore').hidden=true"); page.wait_for_timeout(90); page.screenshot(path=f'shots/{TAG}-{n}.png'); ev("G.paused=false")
    first=True
    for origin, floors in [('warrior',[3,10]),('rogue',[8]),('sorcerer',[13,18]),('conjurer',[22])]:
        if first: page.click(f'[data-k="{origin}"]'); page.wait_for_timeout(300); first=False
        for f in floors:
            ev(f"__hero({f},'{origin}')"); ev("for(const k in SKILLS) if(SKILLS[k].school===SKILLS[ORIGINS[P.origin].skill].school) P.skills[k]=3; P.bar=Object.keys(SKILLS).filter(k=>P.skills[k]).slice(0,4); recalc()")
            print(origin, f, 'enter', ev(f"__enter({f})"), 'bar', ev("P.bar.join(',')"))
            ev("hideLore&&hideLore()")
            for i in range(4):
                r = ev("__brawl(%s)" % (2.2 if i==0 else 0.9+i*0.35)); shot(f'{origin}-{f}-{i}')
            print('  perf', ev("__perf(240)"), 'state', r, 'errs', ev("JSON.stringify(__errs.slice(0,3))"))
            ev("if(G.mode==='dungeon'){ G.paused=false; }")
    print('ERRS', errs[:6], ev("JSON.stringify(__errs.slice(0,6))"))
    try: b.close()
    except Exception: pass
