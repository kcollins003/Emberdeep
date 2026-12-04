# Tutorial end-to-end: fresh device, pick an origin, play every step with real taps where the step asks for a tap.
import sys
from playwright.sync_api import sync_playwright
exec(open('test/run.py').read().split("def main")[0].split("BOT = r'''")[0])
BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
STEP = r'''
window.__tutRun = function(secs){
  const dt=1/30; let t=0; const errs=[];
  while(t<secs && G.tut){
    t+=dt; const T=G.tut, s0=TUT[T.step], pl=G.pl; if(G.paused) return {step:T.step, h:s0.h, paused:1, errs};
    let e=null, bd=1e9; for(const x of G.ens){ if(x.dead) continue; const d=dist(pl.x,pl.y,x.x,x.y); if(d<bd){bd=d;e=x;} }
    let tx=null, ty=null; input.attack=false;
    let it=null; for(const g of G.items) if(dist(pl.x,pl.y,g.x,g.y)<8) it=g;
    if(e){ tx=e.x; ty=e.y; const reach=G.st.proj?5:G.st.range*0.8; if(bd-e.r<reach && los(pl.x,pl.y,e.x,e.y)){ tx=null; input.attack=true; } if(bd<4 && s0.h==='Use your skill') castSkill(P.bar[0]); }
    else if(it){ tx=it.x; ty=it.y; }
    else if(s0.h==='Loot' && !T.item){ tx=39.5; ty=6.5; }
    else if(s0.h==='Descend'){ tx=G.map.stairs.x; ty=G.map.stairs.y; if(onStairs()){ input.mx=input.my=0; return {step:T.step,h:s0.h,stairs:1,errs}; } }
    else if(T.at){ tx=T.at[0]; ty=T.at[1]; }
    else return {step:T.step, h:s0.h, wait:1, errs};
    if(tx!==null){ const v=__bfsStep(tx,ty), l=Math.hypot(v[0],v[1])||1; input.mx=v[0]/l; input.my=v[1]/l; } else { input.mx=input.my=0; }
    if(s0.h==='Roll' && pl.x>30 && pl.x<35 && !(pl.rollCd>0)) evade();
    try{ update(dt); }catch(err){ errs.push(String(err.stack||err)); break; }
  }
  const T=G.tut; return {step:T?T.step:-1, h:T?TUT[T.step].h:'done', mode:G.mode, errs};
};'''
def main():
    which = sys.argv[1] if len(sys.argv)>1 else 'warrior'
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        ctx = b.new_context(viewport={'width':390,'height':780}, device_scale_factor=2, has_touch=True, is_mobile=True)
        page = ctx.new_page(); errs=[]
        page.on('pageerror', lambda e: errs.append(str(e))); page.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        page.goto('file:///home/claude/game/dist/index.html'); page.wait_for_timeout(500); page.evaluate(BOT); page.evaluate(STEP)
        page.screenshot(path='shots/t0-title.png')
        page.tap('[data-act="modal"][data-k="guide"]'); page.wait_for_timeout(150); page.screenshot(path='shots/t0-guide.png')
        for i in range(1,9): page.tap(f'[data-act="gsec"][data-i="{i}"] >> nth=0'); page.wait_for_timeout(30)
        page.screenshot(path='shots/t0-guide9.png'); page.tap('[data-act="mclose"]')
        page.tap('[data-act="modal"][data-k="options"]'); page.wait_for_timeout(100); page.screenshot(path='shots/t0-options.png'); page.tap('#mcard [data-act="toggle"][data-k="lefty"]'); page.tap('#mcard [data-act="toggle"][data-k="lefty"]'); page.tap('[data-act="mclose"]')
        page.tap('[data-act="modal"][data-k="credits"]'); page.wait_for_timeout(100); page.screenshot(path='shots/t0-credits.png'); page.tap('[data-act="mclose"]')
        print('title modal closed', page.evaluate("$('modal').hidden && UI.modal===null"), 'tutorial toggle text:', page.inner_text('[data-act="tuttoggle"]'))
        page.screenshot(path='shots/t0-pick.png')
        page.tap(f'[data-k="{which}"]'); page.wait_for_timeout(300)
        print('started', page.evaluate("JSON.stringify({mode:G.mode, tut:!!G.tut, step:G.tut&&G.tut.step, card:!$('tut').hidden, ptut:P.tut})"))
        page.screenshot(path='shots/t1-move.png')
        seen=set(); guard=0
        while guard<80:
            guard+=1
            r = page.evaluate('__tutRun(4)')
            if r['errs']: print('ERR', r['errs']); break
            if r['h'] not in seen:
                seen.add(r['h']); page.wait_for_timeout(120); page.screenshot(path=f"shots/t{r['step']+1}-{r['h'].split()[0].lower()}.png"); print('step', r['step']+1, r['h'], page.evaluate("JSON.stringify({hp:Math.round(G.pl?G.pl.hp:0), hl:[...document.querySelectorAll('.hl')].map(e=>e.id)})"))
            if r['h']=='done': break
            if r['h']=='Loot' and page.evaluate("!!G.tut.item && P.inv.some(i=>i.id===G.tut.item)"):
                page.tap('#bBag'); page.wait_for_timeout(150); page.screenshot(path='shots/t5-bag.png')
                page.evaluate("openSheet && 0"); iid = page.evaluate("G.tut.item")
                page.tap(f'[data-id="{iid}"]'); page.wait_for_timeout(150); page.screenshot(path='shots/t5-sheet.png')
                page.tap('#card [data-act="equip"]'); page.wait_for_timeout(100); page.tap('#closeP'); page.wait_for_timeout(100)
            if r['h']=='Drink' and r.get('wait'): page.tap('#bFlask'); page.wait_for_timeout(80)
            if r['h']=='Grow stronger' and r.get('wait'):
                page.tap('#bMenu'); page.wait_for_timeout(150); page.screenshot(path='shots/t8-hero.png')
                if page.evaluate("!!P.autoAttr"):
                    page.tap('[data-act="tab"][data-t="skills"]'); page.wait_for_timeout(120); page.screenshot(path='shots/t8-skills.png')
                    if page.locator('[data-act="learn"]:not([disabled])').count(): page.tap('[data-act="learn"]:not([disabled]) >> nth=0')   # skill points open on floor 3 (3.6), so usually none here
                else: page.tap('[data-act="attr"] >> nth=0')
                page.wait_for_timeout(80); page.tap('#closeP'); page.wait_for_timeout(100)
            if r.get('stairs'):
                page.tap('#bDescend'); page.wait_for_timeout(300); break
        print('after', page.evaluate("JSON.stringify({mode:G.mode, tut:G.tut, ptut:P.tut, ls:localStorage.getItem('emberdeep.tut'), modal:UI.modal, gold:P.gold, gems:P.gems, lvl:P.level, deaths:P.deaths, feats:Object.keys(P.feats)})"))
        page.screenshot(path='shots/t9-tour.png')
        for i in range(4): page.tap('[data-act="mnext"]'); page.wait_for_timeout(60)
        page.screenshot(path='shots/t9-tour5.png'); page.tap('[data-act="mclose"]'); page.wait_for_timeout(200)
        page.screenshot(path='shots/t9-camp.png')
        page.tap('[data-act="tab"][data-t="system"]'); page.wait_for_timeout(150); page.screenshot(path='shots/t9-system.png', full_page=False)
        page.evaluate("$('pbody').scrollTop=400"); page.wait_for_timeout(80); page.screenshot(path='shots/t9-system2.png')
        page.tap('[data-act="modal"][data-k="feats"]'); page.wait_for_timeout(120); page.screenshot(path='shots/t9-feats.png'); page.tap('[data-act="mclose"]')
        # replay + skip + death-proofing
        page.tap('[data-act="replaytut"]'); page.wait_for_timeout(200)
        print('replay', page.evaluate("JSON.stringify({mode:G.mode, tut:!!G.tut, hud:!$('hud').hidden})"))
        page.evaluate("hurtPlayer(99999,'phys',null,{by:'test'})"); print('death-proof', page.evaluate("JSON.stringify({mode:G.mode, hp:G.pl.hp>0, deaths:P.deaths})"))
        page.tap('[data-act="tutskip"]'); page.wait_for_timeout(80); page.tap('[data-act="tutskip"]'); page.wait_for_timeout(250)
        print('skipped', page.evaluate("JSON.stringify({mode:G.mode, tut:G.tut, modal:UI.modal&&UI.modal.kind, card:$('tut').hidden})"))
        print('ERRORS', errs[:8]); b.close()
main()
