# 3.16.1 1B "compare with what is worn": the item card's two columns (This / Worn), row-matched lines with up/down marks on the new piece's side,
# power/set/sockets named on both sides, the ring switch, the empty slot, every slot and grade, shop and stash cards, pixel mode and the 375x667 fit.
# usage: python3 test/cmp16.py      one line per check ending True/False, then FAILED [...] and ERRORS [...]. Screenshots shots/cmp16-*.png
import json, time
from playwright.sync_api import sync_playwright
BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]
src = open('test/story.py').read(); H = src.split("H = r'''")[1].split("'''")[0]
URL = 'file:///home/claude/game/web/index.html'; errs = []; fails = []; T0 = time.time()
def chk(name, ok, extra=''):
    print(name, str(extra).replace('False', 'no').replace('True', 'yes')[:600], bool(ok))
    if not ok: fails.append(name)
J = r'''
window.__mk = function(base, rar, ilvl, o){ const mr=Math.random; Math.random=mulberry32(__seed=(window.__seed||11)+7); try { return makeItem(ilvl||14, Object.assign({base, rar, ember:false}, o||{})); } finally { Math.random=mr; } };
window.__card = function(it, where){ (where==='shop'?P.shop:where==='stash'?P.stash:P.inv).push(it); openSheet(it.id); return window.__read(); };
window.__read = function(){ const C=$('card'), w=C.querySelector('.cmpw'); if(!w) return {cmp:false};
  const rows=[...w.querySelectorAll('.cmpr')].map(r=>{ const s=r.querySelectorAll(':scope > span'); return { a:s[0].innerText.trim(), b:s[1].innerText.trim(), eq:r.classList.contains('eq'), up:!!s[0].querySelector('.cmpd.up'), dn:!!s[0].querySelector('.cmpd.dn'), aup:s[0].classList.contains('upc'), bdn:s[1].classList.contains('dnc') }; });
  const o=w.querySelector('.cmpo b'), bt=C.querySelector('.acts .btn');
  return { cmp:true, worn:o?o.innerText:'', wornCol:o?o.style.color:'', img:(w.querySelector('.cmpo img')||{}).src||'', no:(w.querySelector('.cmpno')||{}).innerText||'', rows, sw:[...w.querySelectorAll('.cmpsw button')].map(b=>[b.dataset.slot,b.classList.contains('on')]),
    toggle:(w.querySelector('.cmpall')||{}).innerText||'', equipIn: bt ? bt.getBoundingClientRect().bottom - C.getBoundingClientRect().top <= C.clientHeight + 0.5 : null, btn: bt?bt.innerText.split('\n')[0]:'', cardH:C.clientHeight }; };
window.__clear = function(){ closeSheet(); P.inv.length=0; P.stash.length=0; P.shop.length=0; };
0;
'''
def shot(page, path): page.wait_for_timeout(260); page.screenshot(path=path)   # after the card's slide-in (0.18 s)
def boot(b, w=390, h=844):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
    page.add_init_script("window.__noBreak=true; try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1');localStorage.setItem('emberdeep.read1','1')}catch(e){}")
    page.goto(URL); page.wait_for_timeout(900); page.evaluate(BOT); page.evaluate(H)
    page.click('[data-k="warrior"]'); page.wait_for_timeout(300)
    page.evaluate("(()=>{ __hero(14,'warrior'); P.maxFloor=20; P.unl=P.unl||{}; for(const u of UNLOCKS) P.unl[u[0]]=1; P.unq=[]; if(G.mode!=='camp') enterCamp(); UI.tab='bag'; openPanel&&openPanel('bag'); recalc(); })()")
    page.wait_for_timeout(300); page.evaluate(J); return ctx, page

def main():
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx, page = boot(b); ev = page.evaluate
        chk('the card is open to compare (item cards unlocked)', ev("lootGate('card')"))
        # every slot: a rare against a worn rare of the same slot
        slots = {}
        for base in ev("Object.keys(BASES)"):
            r = ev("(([bs])=>{ __clear(); const sl=BASES[bs].slot==='ring'?'ring1':BASES[bs].slot; P.equip[sl]=__mk(bs==='ring'?'ring':(BASES[bs].slot==='offhand'?'shield':bs),2,12); if(bs==='ring') P.equip.ring2=__mk('ring',2,12); recalc(); const it=__mk(bs,2,16); const r=__card(it); r.wantWorn=itemName(P.equip[verdict(it).slot]); return r; })", [base])
            first = r['rows'][0]['a'] if r.get('rows') else ''
            ok = r['cmp'] and r['worn'] == r['wantWorn'] and len(r['rows']) >= 1
            if base in ('sword', 'axe', 'mace', 'dagger', 'spear', 'staff'): ok = ok and 'damage' in first and 'attacks/s' in r['rows'][1]['a']
            if base in ('helm', 'chest', 'gloves', 'boots'): ok = ok and 'armor' in first
            if base == 'shield': ok = ok and 'armor' in first and 'Block' in r['rows'][1]['a']
            slots[base] = ok
            if not ok: print('  slot', base, r)
            if base in ('sword', 'ring', 'shield'): shot(page, 'shots/cmp16-slot-%s.png' % base)
        chk('every slot: the card shows This / Worn with the worn piece named; weapons start with damage and speed, armour with armor, the shield with armor then block', all(slots.values()), [k for k, v in slots.items() if not v])
        # differences on the new side only; equal lines dimmed; lines only one side has
        r = ev("""(()=>{ __clear(); const w=__mk('sword',2,12); { const ks=Object.keys(AFFIXES).filter(k=>AFFIXES[k].stat!=='resFire' && !w.aff.some(a=>AFFIXES[a.a].stat===AFFIXES[k].stat)); while(w.aff.length<4) w.aff.push({a:ks.shift(), v:6}); } P.equip.weapon=w; recalc(); const it=JSON.parse(JSON.stringify(w)); it.id=uid(); it.dmg=[w.dmg[0]+10,w.dmg[1]+10]; it.aff=w.aff.slice(0,2).map(a=>Object.assign({},a)); it.aff[0].v+=5;
            it.aff.push({a:Object.keys(AFFIXES).find(k=>!w.aff.some(x=>AFFIXES[x.a].stat===AFFIXES[k].stat) && AFFIXES[k].stat==='resFire') || Object.keys(AFFIXES).find(k=>!w.aff.some(x=>AFFIXES[x.a].stat===AFFIXES[k].stat)), v:9}); return __card(it); })()""")
        rows = r['rows']; dmg = rows[0]; aps = rows[1]
        chk('weapon damage up by 10: a green up-arrow and "+10" on the new side, nothing marked on the worn side', dmg['up'] and '+10' in dmg['a'] and '▲' not in dmg['b'], dmg)
        chk('equal attack speed: dimmed, no mark', aps['eq'] and not aps['up'] and not aps['dn'], aps)
        chk('a raised stat line shows the difference ("+5"); a line only the new piece has is on its side with a blank opposite; lines only the worn piece has are on the worn side with a red mark on the new side',
            any(x['up'] and '+5' in x['a'] for x in rows) and any(x['up'] and x['b'] == '' for x in rows) and any(x['dn'] and x['b'] != '' and 'lost' in x['a'] for x in rows), rows)
        shot(page, 'shots/cmp16-diff.png')
        # a worse piece: red down-arrows
        r = ev("""(()=>{ __clear(); const w=__mk('chest',2,20); P.equip.chest=w; recalc(); const it=JSON.parse(JSON.stringify(w)); it.id=uid(); it.armor=Math.max(1,w.armor-7); return __card(it); })()""")
        chk('armor 7 lower: a red down-arrow and "−7"', r['rows'][0]['dn'] and '7' in r['rows'][0]['a'], r['rows'][0])
        # each grade, worn and new; the worn name in its grade colour
        g = {}
        for rar in range(5):
            r = ev("(([rr])=>{ __clear(); P.equip.helm=__mk('helm',rr,16); recalc(); const it=__mk('helm',(rr+2)%5,16); const r=__card(it); r.want=RAR[rr].col; return r; })", [rar])
            col = r['want'].lstrip('#'); rgb = 'rgb(%d, %d, %d)' % tuple(int(col[i:i + 2], 16) for i in (0, 2, 4))
            g[rar] = r['cmp'] and r['wornCol'] == rgb and len(r['rows']) >= 1
            if rar == 3: shot(page, 'shots/cmp16-grade-legendary.png')
        chk('every grade worn (Common to Set) is compared, its name in its grade colour', all(g.values()), g)
        # powers gained and lost, set pieces
        r = ev("(()=>{ __clear(); P.equip.weapon=__mk('sword',2,16); recalc(); return __card(__mk('sword',3,16)); })()")
        pw = [x for x in r['rows'] if '✦' in x['a'] or '✦' in x['b']]
        chk('a legendary over a rare: its power named on the new side in green, blank on the worn side', len(pw) == 1 and pw[0]['aup'] and pw[0]['b'] == '', pw)
        shot(page, 'shots/cmp16-power-gained.png')
        r = ev("(()=>{ __clear(); P.equip.weapon=__mk('sword',3,16); recalc(); return __card(__mk('sword',2,16)); })()")
        pw = [x for x in r['rows'] if '✦' in x['b']]
        chk('a rare over a legendary: the lost power named on the worn side in red', len(pw) == 1 and pw[0]['bdn'] and pw[0]['a'] == '', pw)
        shot(page, 'shots/cmp16-power-lost.png')
        r = ev("(()=>{ __clear(); const s=__mk('helm',4,16); P.equip.helm=__mk('helm',2,16); recalc(); return __card(s); })()")
        st = [x for x in r['rows'] if '◈' in x['a']]
        chk('a set piece: its set named on the new side in green', len(st) == 1 and st[0]['aup'], r['rows'])
        shot(page, 'shots/cmp16-set.png')
        r = ev("(()=>{ __clear(); const a=__mk('helm',4,16), b=JSON.parse(JSON.stringify(a)); b.id=uid(); P.equip.helm=a; recalc(); __card(b); UI.cmpAll=true; renderSheet(); return __read(); })()")
        st = [x for x in r['rows'] if '◈' in x['a']]
        chk('the same set piece on both sides: the set line is equal (dimmed)', len(st) == 1 and st[0]['eq'], st)
        r = ev("(()=>{ __clear(); const w=__mk('helm',2,16); w.sock=[{k:Object.keys(GEMS)[0],t:1}]; P.equip.helm=w; recalc(); const it=__mk('helm',2,16); it.sock=[null,null]; return __card(it); })()")
        sk = [x for x in r['rows'] if 'socket' in x['a'] or 'socket' in x['b']]
        chk('sockets named on both sides (2 empty sockets against 1 socket with a gem)', len(sk) == 1 and '2 sockets' in sk[0]['a'] and '1 socket' in sk[0]['b'], sk)
        # rings
        r = ev("""(()=>{ __clear(); P.equip.ring1=__mk('ring',2,10); P.equip.ring2=__mk('ring',1,18); recalc(); const it=__mk('ring',2,16); const r=__card(it); r.def=slotFor(it); r.n1=itemName(P.equip.ring1); r.n2=itemName(P.equip.ring2); return r; })()""")
        on = [s for s, o in r['sw'] if o]
        chk('a ring compares with the ring Equip would replace; the Ring 1 / Ring 2 switch marks it', r['sw'] and on == [r['def']] and r['worn'] == (r['n1'] if r['def'] == 'ring1' else r['n2']), r['sw'])
        other = 'ring2' if r['def'] == 'ring1' else 'ring1'
        page.tap('#card .cmpsw [data-slot="%s"]' % other); page.wait_for_timeout(80); r2 = ev("__read()")
        chk('the switch shows the other ring', [s for s, o in r2['sw'] if o] == [other] and r2['worn'] == (r['n1'] if other == 'ring1' else r['n2']), r2['worn'])
        shot(page, 'shots/cmp16-rings.png')
        r = ev("(()=>{ __clear(); P.equip.ring1=__mk('ring',2,10); P.equip.ring2=null; recalc(); return __card(__mk('ring',2,16)); })()")
        chk('a free ring hand: "Nothing worn there." on the ring it would go to', r['no'] == 'Nothing worn there.' and [s for s, o in r['sw'] if o] == ['ring2'], r)
        # empty slot
        r = ev("(()=>{ __clear(); P.equip.helm=null; recalc(); return __card(__mk('helm',2,16)); })()")
        chk('empty slot: "Nothing worn there." and the piece\'s own lines', r['no'] == 'Nothing worn there.' and ev("document.querySelectorAll('#card ul.lines li').length") >= 1, r['no'])
        shot(page, 'shots/cmp16-empty.png')
        # off-hand against off-hand whatever the type
        r = ev("(()=>{ __clear(); P.equip.offhand=__mk('shield',2,16); recalc(); const r=__card(__mk('tome',2,16)); r.want=itemName(P.equip.offhand); return r; })()")
        chk('a tome against a worn shield (off-hand against off-hand)', r['cmp'] and r['worn'] == r['want'] and any('armor' in x['b'] and x['a'] == '' or 'lost' in x['a'] for x in r['rows']), r['rows'][:3])
        # the worn piece's own card: nothing extra
        r = ev("(()=>{ __clear(); openSheet(P.equip.weapon.id); return __read(); })()")
        chk('tapping a worn piece shows no comparison', not r['cmp'])
        # shop and stash cards; ground items have no card in this game
        r = ev("(()=>{ __clear(); P.equip.boots=__mk('boots',2,16); recalc(); const r=__card(__mk('boots',2,18),'shop'); return r; })()")
        chk('a shop card compares too (Buy stays the first button)', r['cmp'] and r['worn'] and r['btn'].startswith('Buy'), r['btn'])
        shot(page, 'shots/cmp16-shop.png')
        r = ev("(()=>{ __clear(); const r=__card(__mk('gloves',2,18),'stash'); return r; })()")
        chk('a stash card compares too', r['cmp'] and r['worn'], r['worn'])
        chk('ground items: no card exists for an item on the floor (findItem knows equip, bag, shop and stash only), so there is no ground card to compare on', ev("(()=>{ const it=__mk('helm',2,16); return findItem(it.id)===null; })()"))
        ctx.close()
        # 375x667: a Rare with three lines against a worn Rare with three lines keeps Equip on the first screen; a long legendary folds the equal lines
        ctx, page = boot(b, 375, 667); ev = page.evaluate
        r = ev("""(()=>{ __clear(); const w=__mk('helm',2,16); w.aff=w.aff.slice(0,3); while(w.aff.length<3) w.aff.push(Object.assign({},w.aff[0])); P.equip.helm=w; recalc(); const it=__mk('helm',2,18); it.aff=it.aff.slice(0,3); return __card(it); })()""")
        chk('375x667: a Rare with three lines against a worn Rare: Equip is on the first screen', r['equipIn'] and r['btn'] == 'Equip', {'btn': r['btn'], 'rows': len(r['rows']), 'cardH': r['cardH']})
        shot(page, 'shots/cmp16-375-rare.png')
        # a legendary sword with eight lines against the same sword with one line raised: power text, eight rows, sockets
        r = ev("""(()=>{ __clear(); const w=__mk('sword',3,30); const ks=Object.keys(AFFIXES).filter(k=>!w.aff.some(a=>a.a===k)); while(w.aff.length<8) w.aff.push({a:ks[w.aff.length], v:10}); w.sock=[{k:Object.keys(GEMS)[0],t:2},null]; P.equip.weapon=w; recalc(); const it=JSON.parse(JSON.stringify(w)); it.id=uid(); it.aff[0].v+=3; return __card(it); })()""")
        worst = r
        chk('375x667: a long card folds the equal lines away, Equip stays on the first screen, and a "show all" toggle is there', r['equipIn'] and 'Show all' in r['toggle'], {'toggle': r['toggle'], 'rows': len(r['rows']), 'eq': [x['eq'] for x in r['rows']]})
        shot(page, 'shots/cmp16-375-fold.png')
        page.tap('#card .cmpall'); page.wait_for_timeout(80); r = ev("__read()")
        chk('"show all" brings the equal lines back (dimmed)', any(x['eq'] for x in r['rows']) and len(r['rows']) > len(worst['rows']), len(r['rows']))
        shot(page, 'shots/cmp16-375-all.png')
        # every slot at 375x667, rares with their usual lines: Equip on the first screen
        bad = ev("""(()=>{ const bad=[]; for(const bs of Object.keys(BASES)){ __clear(); const sl=BASES[bs].slot==='ring'?'ring1':BASES[bs].slot; P.equip[sl]=__mk(bs,2,20); if(bs==='ring') P.equip.ring2=__mk('ring',2,20); recalc(); const r=__card(__mk(bs,2,22)); if(!r.equipIn) bad.push(bs); } return bad; })()""")
        chk('375x667: every slot, rare against rare: the first button is on the first screen', not bad, bad)
        # pixel mode
        r = ev("(()=>{ S.pixel=true; __clear(); P.equip.weapon=__mk('axe',2,16); recalc(); const r=__card(__mk('axe',2,18)); return r; })()")
        chk('pixel mode: the same comparison, with the pixel icon as the worn piece\'s picture', r['cmp'] and r['img'].startswith('data:') and len(r['rows']) >= 2, r['img'][:30])
        shot(page, 'shots/cmp16-pixel.png')
        ev("S.pixel=false")
        ctx.close(); b.close()
    print('FAILED', fails); print('ERRORS', errs[:8]); print('time %.0f s' % (time.time() - T0))
main()
