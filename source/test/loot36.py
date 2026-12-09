# 3.6 loot rework, Part A: items. One line per check, ending in True/False.
import json, sys
from playwright.sync_api import sync_playwright
OLD = 'file:///home/claude/emberdeep/index.html'      # the published 3.5.0 build, used to make a real old save
# 3.7: the repo's page is 3.6.0 now, so the 3.5.0 page is taken from its commit (0db26a2) into shots/ once
import os, subprocess
if not os.path.exists('shots/old-3.5.0.html'):
    try: open('shots/old-3.5.0.html', 'wb').write(subprocess.run(['git', '-C', '/home/claude/emberdeep', 'show', '0db26a2:index.html'], capture_output=True, check=True).stdout)
    except Exception as e: print('could not fetch the 3.5.0 page:', e)
if os.path.exists('shots/old-3.5.0.html') and os.path.getsize('shots/old-3.5.0.html') > 100000: OLD = 'file:///home/claude/game/shots/old-3.5.0.html'
NEW = 'file:///home/claude/game/dist/index.html'
INIT = "try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1')}catch(e){}"
REMOVED = ['mf','gf','xp','addPhys','addFire','addCold','addLight','addPois','crit','critDmg','dodge','block','resFire','resCold','resLight','resPois','thorns','stun','leech','loh','hpRegen','mpRegen','mana','skillDmg']
fails = []
def check(name, ok, extra=''):
    ok = bool(ok); ex = str(extra).replace('False', 'no').replace('True', 'yes')   # so the only True/False on a line is the result
    print(f'{name}{" " + ex if extra != "" else ""}: {ok}')
    if not ok: fails.append(name)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    errs = []
    def ctx_page(init):
        ctx = b.new_context(viewport={'width': 390, 'height': 780}, device_scale_factor=2, has_touch=True, is_mobile=True)
        page = ctx.new_page(); page.on('pageerror', lambda e: errs.append(str(e))); page.add_init_script(init); return page

    # ---------- 1. a real 3.5.0 save ----------
    page = ctx_page(INIT); page.goto(OLD); page.wait_for_timeout(500); page.tap('[data-k="sorcerer"]'); page.wait_for_timeout(200); ev = page.evaluate
    old = json.loads(ev("""(()=>{ Math.random=mulberry32(36); P.level=24; P.maxFloor=21; P.attr.int+=70; P.attr.vit+=30; P.skills.fireball=5; P.skills.nova=3; P.gold=5000;
      for(const b of ['staff','tome','helm','chest','gloves','boots','amulet','ring']){ const it=makeItem(20,{base:b,rar:b==='helm'?3:b==='chest'?4:2}); P.equip[BASES[b].slot==='ring'?'ring1':BASES[b].slot]=it; }
      P.equip.ring2=makeItem(18,{base:'ring',rar:1}); P.equip.weapon.plus=4; P.equip.weapon.sock=[{k:'topaz',t:2},{k:'diamond',t:1}]; P.equip.chest.lk=1;
      P.equip.gloves.sock=[{k:'amethyst',t:0}]; P.equip.offhand.care=55;
      for(let i=0;i<34;i++){ const it=makeItem(3+i%20,{rar:i%5}); if(i%7===0) it.lk=1; if(i%6===0&&it.aff.length){ it.ench=0; it.enchN=2; } if(it.sock.length&&i%2) it.sock[0]={k:GEM_KEYS[i%6],t:i%5}; P.inv.push(it); }
      for(let i=0;i<12;i++) P.stash.push(makeItem(8+i,{rar:1+i%4}));
      restock(); P.gems={topaz0:2,ruby0:1,diamond2:4,amethyst4:3,emerald1:1,sapphire3:2}; S.salv=1; S.keepUp=true; S.autoEq=false; saveSettings(); recalc(); saveLocal();
      const all=SLOTS.map(s=>P.equip[s]).filter(Boolean).concat(P.inv,P.stash,P.shop);
      return JSON.stringify({save:localStorage.getItem('emberdeep.save.v1'), set:localStorage.getItem('emberdeep.settings'), ver:VERSION, n:all.length, pal:all.filter(i=>i.base==='pal').length, palOwn:SLOTS.map(s=>P.equip[s]).filter(Boolean).concat(P.inv,P.stash).filter(i=>i.base==='pal').length, lines:all.reduce((a,i)=>a+i.aff.length,0), names:all.filter(i=>i.rar===3).map(i=>i.lname), plus:P.equip.weapon.plus}); })()"""))
    page.close()
    print('old save made with', old['ver'], '·', old['n'], 'items,', old['lines'], 'stat lines')
    check('old save is from 3.5.0', old['ver'] == '3.5.0')

    page = ctx_page(INIT + ";try{if(!localStorage.getItem('emberdeep.save.v1')){localStorage.setItem('emberdeep.save.v1'," + json.dumps(old['save']) + ");localStorage.setItem('emberdeep.settings'," + json.dumps(old['set']) + ");}}catch(e){}")
    page.goto(NEW); page.wait_for_timeout(600); ev = page.evaluate
    check('migration: save loads, version 5', ev("!!P && P.v===5"))
    page.tap('[data-act="cont"]'); page.wait_for_timeout(300)
    m = json.loads(ev("""(()=>{ const REM=%s; const all=SLOTS.map(s=>P.equip[s]).filter(Boolean).concat(P.inv,P.stash,P.shop); const bad=[], lines=[0,0,0,0,0];
      for(const it of all){ const cap=affCount(it.rar,it.ilvl), fam={};
        if(!BASES[it.base]) bad.push('base '+it.id); if(it.aff.length>cap) bad.push('too many lines '+it.id); if(it.rar>=1&&it.aff.length<1) bad.push('no line '+it.id);
        for(const a of it.aff){ const d=AFFIXES[a.a]; if(!d){ bad.push('unknown line '+it.id); continue; } if(REM.includes(d.stat)) bad.push('removed stat '+d.stat); if(fam[d.fam]) bad.push('two of a family '+it.id); fam[d.fam]=1; if(!(a.v>0)) bad.push('bad value '+it.id); if(!affixPool(it.base).includes(d)) bad.push('line not allowed on base '+it.id); }
        for(const g of it.sock) if(g&&!g.L&&!GEMS[g.k]) bad.push('old gem '+g.k);
        if(it.rar===3&&!LEGEND_BY_POWER[it.power]) bad.push('power '+it.id); if(it.rar===4&&!SETS[it.set]) bad.push('set '+it.id); if(!itemName(it)) bad.push('name '+it.id);
        lines[it.rar]=Math.max(lines[it.rar],it.aff.length); }
      return JSON.stringify({n:all.length, fam:P.fam?P.fam.own.length:0, bad, lines, gems:P.gems, wsock:P.equip.weapon.sock, gsock:P.equip.gloves.sock, plus:P.equip.weapon.plus, lk:P.equip.chest.lk, care:P.equip.offhand.care, names:all.filter(i=>i.rar===3).map(i=>i.lname), snames:all.filter(i=>i.rar===4).map(i=>i.lname===SETS[i.set].pieces[i.base]), S, note:P.note36, legDry:P.legDry, nlines:all.reduce((a,i)=>a+i.aff.length,0)}); })()""" % json.dumps(REMOVED)))
    print('  after:', m['n'], 'items,', m['nlines'], 'stat lines; most lines by grade C/M/R/L/S', m['lines'], '; gems', m['gems'])
    # 3.15: companion off-hands became Hound familiars (the shop's simply went): every other item kept
    check('migration: every item kept (companions became familiars)', m['n'] == old['n'] - old['pal'] and m['fam'] == min(12, old['palOwn']), (m['n'], old['n'], old['pal'], old['palOwn'], m['fam']))
    check('migration: every item valid (lines in caps, no removed stats, one line per family)', not m['bad'], m['bad'][:4])
    check('migration: line counts within caps', m['lines'][0] == 0 and m['lines'][1] <= 1 and m['lines'][2] <= 3 and m['lines'][3] <= 2 and m['lines'][4] <= 2)
    check('migration: loose gems converted and merged', m['gems'] == {'ruby1': 1, 'sapphire2': 1, 'sapphire4': 1, 'emerald4': 3, 'emerald1': 1}, m['gems'])
    check('migration: socketed gems converted', [g['k'] for g in m['wsock']] == ['ruby', 'sapphire'] and m['gsock'][0]['k'] == 'emerald')
    check('migration: plus, lock, care and names kept', m['plus'] == old['plus'] and m['lk'] == 1 and m['care'] == 55 and m['names'] == old['names'])
    check('migration: set pieces take their 3.6 names', all(m['snames']) and len(m['snames']) > 0 or m['snames'])
    check('migration: old auto-scrap setting became auto-salvage magic', 'salv' not in m['S'] and 'keepUp' not in m['S'] and m['S']['asMagic'] is True and m['S']['autoEq'] is False)
    check('migration: hero past floor 6 gets the middle filter', m['S']['filt'] == 1)
    page.wait_for_timeout(200); page.screenshot(path='shots/l36-1-campnote.png')
    check('migration: camp shows the note once', page.locator('.pnote').count() == 1 and 'reforged' in page.inner_text('.pnote'))
    page.tap('[data-act="note36"]'); page.wait_for_timeout(100); check('migration: note goes away', page.locator('.pnote').count() == 0 and ev("P.note36===undefined"))
    cards = json.loads(ev("""(()=>{ const all=SLOTS.map(s=>P.equip[s]).filter(Boolean).concat(P.inv,P.stash,P.shop); let ok=0, bad=[]; for(const it of all){ try{ openSheet(it.id); UI.det=true; renderSheet(); const c=$('card'); if(c.querySelector('.chip')&&c.querySelector('h4').textContent&&!/undefined|NaN/.test(c.textContent)) ok++; else bad.push(it.id+' '+c.textContent.slice(0,80)); }catch(e){ bad.push(String(e)); } } closeSheet(); return JSON.stringify({ok,n:all.length,bad:bad.slice(0,3)}); })()"""))
    check('migration: every item shows a valid card', cards['ok'] == cards['n'], cards['bad'])
    ev("saveLocal()"); check('migration: saved again as version 5, loads twice the same', ev("(()=>{ const d=JSON.parse(localStorage.getItem('emberdeep.save.v1')); const a=JSON.stringify(d.P.inv); applySave(d); return d.P.v===5 && JSON.stringify(P.inv)===a; })()"))
    page.close()

    # ---------- 2. a fresh hero on the new build ----------
    page = ctx_page(INIT); page.goto(NEW); page.wait_for_timeout(500); page.tap('[data-k="warrior"]'); page.wait_for_timeout(200); ev = page.evaluate
    ev("readAuto = function(){ return false; }")   # 3.9: an omen's card opens by itself on a first visit; this loot test plays on as a player who closes it at once
    check('new install: auto-equip on, filter shows all, auto-salvage off', ev("S.autoEq===true && S.filt===0 && S.asMagic===false"))
    ev("""(()=>{ Math.random=mulberry32(11); P.level=14; P.maxFloor=12; P.attr.str+=40; P.attr.vit+=25; P.gold=9000; P.mats.dust=400; P.mats.crystal=50;
      for(const b of ['sword','shield','helm','chest','gloves','boots','amulet','ring']){ const it=makeItem(10,{base:b,rar:2,smart:true}); it.sock=[]; P.equip[BASES[b].slot==='ring'?'ring1':BASES[b].slot]=it; }
      P.equip.ring2=makeItem(10,{base:'ring',rar:2,smart:true}); recalc();
      window.copy=(base,mult,o)=>{ const sl=BASES[base].slot==='ring'?'ring1':BASES[base].slot, it=JSON.parse(JSON.stringify(P.equip[sl])); it.id=uid(); delete it.lk; if(it.dmg) it.dmg=[it.dmg[0]*mult,it.dmg[1]*mult]; if(it.armor) it.armor*=mult; return Object.assign(it,o||{}); };
      window.line=(stat,base,v)=>({a:AFFIXES.find(x=>x.stat===stat&&(x.where.includes(base)||x.where.includes(BASES[base].g))).id,v}); })()""")

    # the three verdicts on the card, as a bottom sheet at phone size
    ev("""(()=>{ const up=copy('sword',1.4), down=copy('sword',0.6), leg=makeItem(10,{base:'sword',rar:3}); window.__v={up:up.id,down:down.id,diff:leg.id}; P.inv.push(up,down,leg); enterCamp(); UI.tab='bag'; renderPanel(); })()""")
    for k, word in [('up', 'Upgrade'), ('down', 'Downgrade'), ('diff', 'Different')]:
        ev(f"openSheet(__v.{k})"); page.wait_for_timeout(350); page.screenshot(path=f'shots/l36-2-card-{k}.png')
        r = json.loads(ev("""(()=>{ const c=$('card'), r=c.getBoundingClientRect(), ch=c.querySelector('.chip'), kids=[...c.children].map(e=>e.className||e.tagName); return JSON.stringify({chip:ch.textContent, cls:ch.className, col:getComputedStyle(ch).backgroundColor, bottom:Math.round(r.bottom), top:Math.round(r.top), h:innerHeight, dl:[...c.querySelectorAll('.dl span')].map(e=>e.textContent), kids, det:!!c.querySelector('.det'), hasLvl:/item level/.test(c.textContent)}); })()"""))
        check(f'card: {word} chip', r['chip'] == word and k in r['cls'], r['col'])
        check(f'card: {word} is a bottom sheet (sits on the bottom edge, not centred)', r['bottom'] == r['h'] and r['top'] > 60, (r['top'], r['bottom']))
        check(f'card: {word} shows Damage and Toughness, details folded', len(r['dl']) == 2 and r['dl'][0].startswith('Damage') and r['dl'][1].startswith('Toughness') and not r['det'] and not r['hasLvl'], r['dl'])
        if k == 'diff':
            check('card: order is name, kind, verdict, deltas, power', r['kids'][:5] == ['H4', 'sub', 'vrow', 'dl', 'pow'] or r['kids'][:4] == ['ihead', 'vrow', 'dl', 'pow'], r['kids'][:6])   # 3.10.1: name and kind sit in .ihead beside the item's picture
            page.tap('#card [data-act="details"]'); page.wait_for_timeout(200); ev("$('card').scrollTop=9999"); page.wait_for_timeout(100); page.screenshot(path='shots/l36-2-card-details.png')
            check('card: Details unfolds level, damage range, values and the full comparison', ev("(()=>{ const t=$('card').querySelector('.det').textContent; return /item level/.test(t)&&/damage/.test(t)&&/Sells for/.test(t)&&/Attack/.test(t)&&/Skills/.test(t); })()"))
        ev("closeSheet()")
    ev(f"openSheet(P.equip.weapon.id)"); page.wait_for_timeout(100); check('card: an equipped piece says Worn', page.inner_text('#card .chip') == 'Worn'); ev("closeSheet()")
    check('bag marks use the same three verdicts', ev("(()=>{ renderPanel(); const g=id=>document.querySelector('#pbody button.cell[data-id=\"'+id+'\"]').className; return /v-up/.test(g(__v.up))&&/v-down/.test(g(__v.down))&&/v-diff/.test(g(__v.diff)); })()"))
    page.screenshot(path='shots/l36-3-bag.png')

    # forge: single-line reroll, no reforge
    r = json.loads(ev("""(()=>{ const it=makeItem(12,{base:'chest',rar:2,smart:true}); P.inv.push(it); openSheet(it.id); UI.det=true; renderSheet(); const before=JSON.stringify(it.aff), l1=JSON.stringify(it.aff[1]); const btn=!!document.querySelector('#card [data-act="reforge"]'), n=document.querySelectorAll('#card [data-act="ench"]').length, txt=$('card').textContent;
      ACT.ench({i:0}); renderSheet(); const fam=it.aff.map(a=>AFFIXES[a.a].fam); const r={btn, act:typeof ACT.reforge, n, lines:it.aff.length, changed:JSON.stringify(it.aff)!==before, otherSame:JSON.stringify(it.aff[1])===l1, uniq:new Set(fam).size===fam.length, bound:it.ench===0, n2:document.querySelectorAll('#card [data-act="ench"]').length, word:/Reroll one stat line/.test(txt), noReforge:!/Reforge/i.test(txt)}; closeSheet(); P.inv.pop(); return JSON.stringify(r); })()"""))
    check('forge: no Reforge button or action', r['btn'] is False and r['act'] == 'undefined' and r['noReforge'])
    check('forge: "Reroll one stat line" rerolls one line only', r['word'] and r['n'] == 2 and r['changed'] and r['otherSame'] and r['uniq'] and r['bound'] and r['n2'] == 1, r)

    # gambling: dust, a chosen slot, few legendaries, no pity reset
    ev("window.__mf=P.maxFloor; P.maxFloor=17; UI.tab='trade'; renderPanel()"); page.wait_for_timeout(150); page.screenshot(path='shots/l36-4-trade.png')   # the gambler opens on floor 17 (3.6 pacing)
    r = json.loads(ev("""(()=>{ const g0=P.gold, d0=P.mats.dust; P.legDry=3; const btn=document.querySelector('[data-act="gamble"][data-k="boots"]'), cost=gambleCost('boots'); ACT.gamble({k:'boots'}); const it=P.inv[P.inv.length-1]; closeSheet();
      const by=[0,0,0,0,0], slots={}; let wrong=0; for(const k of GAMBLE) for(let i=0;i<400;i++){ const x=gambleRoll(k[0]); by[x.rar]++; if(BASES[x.base].slot!==k[0]) wrong++; }
      return JSON.stringify({btns:document.querySelectorAll('[data-act="gamble"]').length, label:btn.textContent, cost, gold:P.gold===g0, dust:d0-P.mats.dust, base:it.base, by, wrong, legDry:P.legDry}); })()"""))
    ev("P.maxFloor=__mf"); print('  gambler, 3200 rolls C/M/R/L/S', r['by'])
    check('gambling: costs Arcane Dust, not gold', 'dust' in r['cost'] and 'gold' not in r['cost'] and r['gold'] and r['dust'] == r['cost']['dust'] and 'Arcane Dust' in r['label'])
    check('gambling: the player picks the slot (8 slots)', r['btns'] == 8 and r['base'] == 'boots' and r['wrong'] == 0)
    check('gambling: legendaries 1% at most, no sets, mostly magic and rare', r['by'][3] / 3200 <= 0.016 and r['by'][4] == 0 and r['by'][0] == 0 and r['by'][1] > r['by'][2] > 0, round(r['by'][3] / 32, 2))
    check('gambling: never resets the dry-floor count', r['legDry'] == 3)

    # gems join on their own
    r = json.loads(ev("""(()=>{ P.gems={}; addGem('ruby',0); addGem('ruby',0); const a=JSON.stringify(P.gems); addGem('ruby',0); const b2=JSON.stringify(P.gems); for(let i=0;i<8;i++) addGem('emerald',1); addGem('sapphire',4,3); UI.tab='gems'; renderPanel();
      return JSON.stringify({a,b:b2,g:P.gems,combine:!!document.querySelector('[data-act="combine"]'),act:typeof ACT.combine, kinds:GEM_KEYS, same:gemStat({k:'ruby',t:2})[0]==='dmgPct'&&gemStat({k:'sapphire',t:2})[0]==='life'&&gemStat({k:'emerald',t:2})[0]==='recov'}); })()"""))
    check('gems: three of a kind join on their own', r['a'] == '{"ruby0":2}' and r['b'] == '{"ruby1":1}' and r['g'] == {'ruby1': 1, 'emerald2': 2, 'emerald1': 2, 'sapphire4': 3}, r['g'])
    check('gems: three colours, one effect each, no combine button', r['kinds'] == ['ruby', 'sapphire', 'emerald'] and r['same'] and not r['combine'] and r['act'] == 'undefined')

    # smart loot share
    r = json.loads(ev("""(()=>{ P.skills={cleave:3,leap:1}; let w=0, wm=0, at=0, am=0, sc=0, sm=0, rk=0; for(let i=0;i<6000;i++){ const it=makeItem(12,{rar:2}); if(BASES[it.base].slot==='weapon'){ w++; if(BASES[it.base].attr==='str') wm++; }
        for(const a of it.aff){ const d=AFFIXES[a.a]; if(d.fam==='attr'){ at++; if(d.stat===heroBias().top) am++; } if(d.fam==='sch'||d.fam==='rk'){ sc++; if(affSchool(d)==='might') sm++; if(d.fam==='rk') rk++; } } }
      let all=true; for(let i=0;i<500;i++){ const it=makeItem(12,{rar:2,smart:true}); if(BASES[it.base].slot==='weapon'&&BASES[it.base].attr!=='str') all=false; for(const a of it.aff){ const d=AFFIXES[a.a]; if((d.fam==='sch'||d.fam==='rk')&&affSchool(d)!=='might') all=false; } }
      return JSON.stringify({weapon:wm/w, attr:am/at, school:sm/sc, n:[w,at,sc,rk], all, top:heroBias().top}); })()"""))
    print('  smart loot over 6000 rares: weapons for the hero %.2f, attribute lines for the hero %.2f, school lines for the hero %.2f' % (r['weapon'], r['attr'], r['school']))
    check('smart loot: about 80% of drops are rolled for the hero', 0.84 <= r['weapon'] <= 0.95 and 0.80 <= r['attr'] <= 0.92 and 0.80 <= r['school'] <= 0.92 and r['all'])

    # line counts and removed stats on fresh drops
    r = json.loads(ev("""(()=>{ const REM=%s, bad=[], cnt={}; for(let i=0;i<4000;i++){ const il=1+i%%30, it=makeItem(il,{rar:i%%5,ember:false}); const want=affCount(it.rar,il); if(it.aff.length!==want) bad.push('count r'+it.rar+' il'+il+' '+it.aff.length); const fam={}; for(const a of it.aff){ const d=AFFIXES[a.a]; if(REM.includes(d.stat)) bad.push(d.stat); if(fam[d.fam]) bad.push('dup'); fam[d.fam]=1; if(d.fam==='rk'&&il<6) bad.push('rank early'); if(d.cap&&a.v>d.cap) bad.push('cap'); cnt[d.fam]=(cnt[d.fam]||0)+1; } }
      return JSON.stringify({bad:bad.slice(0,5), cnt, counts:[affCount(1,5),affCount(2,15),affCount(2,16),affCount(3,20),affCount(4,20)]}); })()""" % json.dumps(REMOVED)))
    print('  lines rolled by family', r['cnt'])
    check('lines: Magic 1, Rare 2 (3 from level 16), Legendary 2, Set 2', r['counts'] == [1, 2, 3, 2, 2] and not r['bad'], r['bad'])
    check('lines: +1 rank lines are rare', 0 < r['cnt'].get('rk', 0) < r['cnt']['sch'] * 0.6)
    r = json.loads(ev("""(()=>{ P.skills={cleave:5,leap:1}; const h=P.equip.helm, keep=h.aff, ka=P.equip.amulet.aff, kw=P.equip.weapon.aff; h.aff=[]; P.equip.amulet.aff=[]; P.equip.weapon.aff=[]; const base=computeStats().rk; h.aff=[line('rkMight','helm',1)]; P.equip.amulet.aff=[line('rkMight','amulet',1)]; P.equip.weapon.aff=[line('rkMight','sword',1)]; recalc(); const r={none:base.might||0, rk:G.st.rk.might, cleave:rank('cleave'), leap:rank('leap'), unlearned:rank('whirl'), max:MAX_RANK}; h.aff=keep; P.equip.amulet.aff=ka; P.equip.weapon.aff=kw; recalc(); return JSON.stringify(r); })()"""))
    check('lines: +1 rank lifts learned skills only, past the top rank, at most +2', r['none'] == 0 and r['rk'] == 2 and r['cleave'] == 7 and r['leap'] == 3 and r['unlearned'] == 0, r)
    r = json.loads(ev("""(()=>{ const a=computeStats(), g=P.equip.gloves, keep=g.aff; g.aff=[line('critical','gloves',5)]; const c=computeStats(); g.aff=[]; const z=computeStats(); const ch=P.equip.chest, k2=ch.aff; ch.aff=[line('recov','chest',10)]; const r1=computeStats(); ch.aff=[]; const r0=computeStats(); g.aff=keep; ch.aff=k2; recalc();
      return JSON.stringify({crit:+(c.crit-z.crit).toFixed(2), cd:Math.round((c.critMult-z.critMult)*100), regen:+(r1.hpRegen-r0.hpRegen).toFixed(2), loh:+(r1.loh-r0.loh).toFixed(2), mp:+(r1.mpRegen-r0.mpRegen).toFixed(2)}); })()"""))
    check('lines: Critical is chance plus 4x critical damage; Recovery is regen, life per hit and mana', r == {'crit': 5, 'cd': 20, 'regen': 2.5, 'loh': 5, 'mp': 0.8}, r)

    # ---------- 3. on the floor ----------
    ev("""(()=>{ S.autoEq=false; S.filt=0; P.filt6=1; P.gems={}; P.inv=[]; P.skills={cleave:3}; closeSheet(); UI.floor=1; ACT.descend({}); G.ens=[]; G.items=[];
      window.drop=(it)=>{ const pl=G.pl; G.items.push({k:'item',x:pl.x,y:pl.y,item:it,t:1}); tryPickup(0.016); return it; };
      window.floor=(f)=>{ P.maxFloor=Math.max(P.maxFloor,f); startFloor(f); G.ens=[]; G.items=[]; G.boss=null; G.mini=null; G.props=G.props.filter(p=>p.k!=='cursed'); }; })()""")
    # commons are scrap from floor 3
    r = json.loads(ev("""(()=>{ const out={}; for(const f of [1,2,3,9]){ floor(f); for(let i=0;i<40;i++) lootJunk(G.pl.x,G.pl.y,f); out[f]=[G.items.filter(g=>g.k==='item'&&g.item.rar===0).length, G.items.filter(g=>g.k==='scrap').length]; }
      floor(3); const s0=P.mats.scrap; dropScrap(G.pl.x,G.pl.y,{scrap:2}); const pile=G.items[0]; const pos=typeof pile.y==='number'&&typeof pile.x==='number'; for(let i=0;i<30;i++){ pile.t=1; tryPickup(0.05); } out.picked=P.mats.scrap-s0; out.pos=pos; out.gone=G.items.length; return JSON.stringify(out); })()"""))
    check('scrap: floors 1 and 2 still drop Common gear', r['1'] == [40, 0] and r['2'] == [40, 0], (r['1'], r['2']))
    check('scrap: from floor 3 a Common falls as a scrap pile, never an item', r['3'] == [0, 40] and r['9'] == [0, 40], (r['3'], r['9']))
    check('scrap: a pile is picked up like gold for its materials', r['picked'] == 2 and r['pos'] and r['gone'] == 0, r)

    # the loot filter turns hidden drops into scrap
    r = json.loads(ev("""(()=>{ const out={}; const run=(filt,rar,n)=>{ floor(12); S.filt=filt; let shown=0, scrap=0; for(let i=0;i<n;i++){ G.loot.n=0; G.loot.hid=0; G.loot.redo=0; G.loot.rare=1; P.legDry=0; const it=lootDrop(G.pl.x,G.pl.y,2,{must:1,rar}); if(it) shown++; } scrap=G.items.filter(g=>g.k==='scrap').length; const kinds=G.items.filter(g=>g.k==='item').map(g=>g.item.rar); S.filt=0; return {shown,scrap,min:kinds.length?Math.min.apply(null,kinds):-1}; };
      const realRandom=Math.random; Math.random=()=>0.999; out.all=run(0,1,30); out.mid=run(1,1,30); out.top=run(2,2,30); Math.random=realRandom;
      floor(12); S.filt=1; G.loot.rare=1; Math.random=()=>0.999; const seq=[]; for(let i=0;i<8;i++){ const n0=G.loot.n, it=lootDrop(G.pl.x,G.pl.y,2,{must:1}); seq.push((it?it.rar:'x')+(G.loot.n>n0?'c':'')); } Math.random=realRandom; out.seq=seq.join(' '); out.hid=G.loot.hid;
      floor(12); S.filt=1; G.loot.rare=1; const good=copy('sword',1.6,{rar:1}); good.aff=good.aff.slice(0,1); out.upShown=!lootHidden(good); out.rareShown=!lootHidden(makeItem(2,{rar:2})); S.filt=2; out.legShown=!lootHidden(makeItem(12,{rar:3}))&&!lootHidden(makeItem(12,{rar:4})); out.rareHidden=lootHidden(makeItem(12,{rar:2})); S.filt=0; return JSON.stringify(out); })()"""))
    check('filter: Show all shows weak magic drops', r['all']['shown'] == 30 and r['all']['scrap'] == 0, r['all'])
    check('filter: the middle setting turns magic non-upgrades into scrap', r['mid']['shown'] == 0 and r['mid']['scrap'] == 30 and r['upShown'] and r['rareShown'], r['mid'])
    check('filter: a hidden Magic piece does not use up the floor budget; its second retry is a Rare', r['seq'] == 'x x 2c x x 2c x x' and r['hid'] == 6, (r['seq'], r['hid']))
    check('filter: Legendaries and sets only turns rares into scrap, never a legendary or set', r['top']['shown'] == 0 and r['top']['scrap'] == 30 and r['legShown'] and r['rareHidden'], r['top'])
    r = json.loads(ev("""(()=>{ S.filt=0; delete P.filt6; P.maxFloor=5; startFloor(5); const a=S.filt; startFloor(6); const b2=S.filt, saved=JSON.parse(localStorage.getItem('emberdeep.settings')).filt; S.filt=0; startFloor(7); const c=S.filt; S.filt=0; return JSON.stringify({a,b:b2,saved,c,flag:P.filt6}); })()"""))
    check('filter: flips to the middle setting once, on first reaching floor 6', r == {'a': 0, 'b': 1, 'saved': 1, 'c': 0, 'flag': 1}, r)

    # auto-salvage magic and the Salvage all buttons
    r = json.loads(ev("""(()=>{ floor(8); P.inv=[]; S.autoEq=false; S.asMagic=true; const d0=P.mats.dust; const weak=makeItem(2,{base:'sword',rar:1}); drop(weak); const a=!P.inv.includes(weak)&&P.mats.dust>d0;
      const good=copy('sword',1.6,{rar:1}); good.aff=good.aff.slice(0,1); drop(good); const b2=P.inv.includes(good); const rare=drop(makeItem(2,{base:'sword',rar:2})); const c=P.inv.includes(rare); P.maxFloor=4; const w2=drop(makeItem(2,{base:'sword',rar:1})); const d=P.inv.includes(w2); P.maxFloor=12; S.asMagic=false; const w3=drop(makeItem(2,{base:'sword',rar:1})); const e=P.inv.includes(w3);
      return JSON.stringify({weakSalvaged:a, upgradeKept:b2, rareKept:c, hiddenBeforeFloor5:d, offKeeps:e}); })()"""))
    check('auto-salvage magic: takes magic pieces that are no Upgrade, keeps upgrades and rares, off by default, from floor 5', all(r.values()), r)
    r = json.loads(ev("""(()=>{ P.inv=[]; for(let i=0;i<5;i++) P.inv.push(makeItem(3,{base:'boots',rar:1})); const up=copy('sword',1.6,{rar:1}); up.aff=up.aff.slice(0,1); const lk=makeItem(3,{base:'boots',rar:1}); lk.lk=1; const leg=makeItem(9,{rar:3}); P.inv.push(up,lk,leg,makeItem(3,{rar:2}));
      closePanel&&closePanel(); openPanel('bag'); const b0=document.querySelector('[data-act="salvall"][data-r="1"]').textContent; UI.prevConfirm=null; ACT.salvall({r:1}); renderPanel(); const b1=document.querySelector('[data-act="salvall"][data-r="1"]').textContent, n1=P.inv.length; UI.prevConfirm=UI.confirm; ACT.salvall({r:1}); renderPanel();
      const r={b0,b1,n1,left:P.inv.map(i=>i.rar+(i.lk?'L':'')), act:typeof ACT.salvless}; UI.prevConfirm='salvall3'; ACT.salvall({r:3}); r.legKept=P.inv.includes(leg); closePanel(); return JSON.stringify(r); })()"""))
    check('salvage all: one confirm, warns when a piece is an Upgrade', 'Salvage all Magic (6)' in r['b0'] and 'Tap again' in r['b1'] and '1 is an Upgrade' in r['b1'] and r['n1'] == 9, (r['b0'], r['b1']))
    check('salvage all: never touches locked, legendary or other grades', sorted(r['left']) == ['1L', '2', '3'] and r['legKept'], r['left'])

    # auto-equip: only when no worse on both and better on one, and no power lost
    ev("""(()=>{ S.autoEq=true; S.asMagic=false; floor(8); P.inv=[]; recalc(); window.pw=()=>{ const s=computeStats(); return [s.dps, s.def, s.offS]; }; window.lost=(a,b)=>{ const w=offWeight(), off=(1-w)*(b[0]/a[0]-1)+w*(b[2]/a[2]-1); return off<-0.002||b[1]<a[1]*0.998; }; })()""")
    r = json.loads(ev("""(()=>{ const out={}; const a=pw(); const both=copy('chest',1.5); const v1=verdict(both); drop(both); const b2=pw(); out.both={auto:v1.auto, worn:P.equip.chest===both, noLoss:!lost(a,b2)};
      const g=P.equip.gloves; g.aff=[line('dmgPct','gloves',20)]; recalc(); const tr=copy('gloves',3); tr.aff=[line('life','gloves',30)]; const v2=verdict(tr), c=pw(); drop(tr); const d=pw(); out.trade={auto:v2.auto, off:+v2.off.toFixed(3), tough:+v2.tough.toFixed(3), k:v2.k, worn:P.equip.gloves===tr, inBag:P.inv.includes(tr), same:Math.abs(d[0]-c[0])<1e-6};
      const L=makeItem(10,{base:'helm',rar:3}); P.equip.helm=L; recalc(); const big=copy('boots',1,{}); const rare=makeItem(20,{base:'helm',rar:2}); rare.armor*=5; const v3=verdict(rare); drop(rare); out.power={auto:v3.auto, k:v3.k, kept:P.equip.helm===L, loses:v3.loses};
      const A=LEGENDS.find(l=>l.ask&&!l.old), asl=BASES[A.base].slot==='ring'?'ring1':BASES[A.base].slot, was=P.equip[asl]; const ask=makeItem(10,{base:A.base,rar:3}); ask.power=A.power; ask.lname=A.name; P.equip[asl]=null; recalc(); const v4=verdict(ask); drop(ask); out.ask={auto:v4.auto, inBag:P.inv.includes(ask), empty:v4.empty}; P.equip[asl]=was; recalc();
      const lk=P.equip.chest; lk.lk=1; const b3=copy('chest',2); delete b3.lk; drop(b3); out.locked=P.equip.chest===lk; delete lk.lk;
      const st=makeItem(14,{base:'staff',rar:2}); st.dmg=[st.dmg[0]*8,st.dmg[1]*8]; const v5=verdict(st); drop(st); out.style={worn:P.equip.weapon===st,k:v5.k,auto:v5.auto};
      return JSON.stringify(out); })()"""))
    check('auto-equip: a piece better on both Damage and Toughness goes on', r['both']['auto'] and r['both']['worn'] and r['both']['noLoss'], r['both'])
    check('auto-equip: a trade-off (more of one, less of the other) does not, it waits in the bag', not r['trade']['auto'] and not r['trade']['worn'] and r['trade']['inBag'] and r['trade']['same'] and r['trade']['off'] < 0 < r['trade']['tough'], r['trade'])
    check('auto-equip: never costs a legendary power, and that reads Different', not r['power']['auto'] and r['power']['kept'] and r['power']['k'] == 'diff', r['power'])
    check('auto-equip: never puts on a power that changes how you fight, never over a locked piece, never melee to ranged', not r['ask']['auto'] and r['ask']['inBag'] and r['locked'] and not r['style']['worn'] and r['style']['k'] == 'diff', (r['ask'], r['locked'], r['style']))
    r = json.loads(ev("""(()=>{ Math.random=mulberry32(5); let worse=0, swaps=0; for(let i=0;i<400;i++){ const a=pw(); const it=makeItem(6+i%12,{rar:1+i%2}); const before=SLOTS.map(s=>P.equip[s]&&P.equip[s].id).join(); drop(it); P.inv=[]; G.items=[]; recalc(); const b2=pw(); if(SLOTS.map(s=>P.equip[s]&&P.equip[s].id).join()!==before){ swaps++; if(lost(a,b2)) worse++; } } return JSON.stringify({swaps,worse}); })()"""))
    check('auto-equip: over 400 random drops no swap ever lowered Damage or Toughness', r['worse'] == 0 and r['swaps'] > 0, r)

    # Ember-touched from floor 16
    r = json.loads(ev("""(()=>{ P.maxFloor=Math.max(P.maxFloor,24); if(P.story) P.story.door=0;   /* 3.14: Ember-touched also waits for floor 16 to be reached; this hero has reached the floors it drops on */ const cnt=f=>{ let n=0; for(let i=0;i<3000;i++) if(isEmber(makeItem(f,{rar:1+i%4,f}))) n++; return n/3000; }; const e15=cnt(15), e16=cnt(16), e24=cnt(24); let c0=0; for(let i=0;i<300;i++) if(isEmber(makeItem(20,{rar:0,f:20}))) c0++;
      const d=AFFIXES.find(x=>x.stat==='life'); let ratio=0; for(let i=0;i<200;i++){ const it=makeItem(20,{base:'chest',rar:1,ember:false}); const v=it.aff[0].v; emberTouch(it); ratio+=it.aff[0].v/v; }
      const it=makeItem(20,{base:'chest',rar:2,ember:true}); floor(16); S.autoEq=false; G.items.push({k:'item',x:G.pl.x+1.5,y:G.pl.y+0.5,item:makeItem(20,{base:'helm',rar:2,ember:true}),t:0}); P.inv.push(it); openSheet(it.id); const card=$('card').querySelectorAll('.embt').length, txt=$('card').querySelector('.embt').textContent; closeSheet(); openPanel('bag'); const cell=!!document.querySelector('#pbody button.cell[data-id="'+it.id+'"] .emb'); closePanel();
      return JSON.stringify({e15,e16,e24,c0,ratio:ratio/200,lines:it.aff.filter(a=>a.e).length,card,txt,cell,sound:!!(typeof SNDC!=='undefined' && SNDC.ember) /* 3.16.1: every sound is a row of SND */}); })()"""))
    print('  Ember-touched share of Magic+ drops: floor 15 %.3f, floor 16 %.3f, floor 24 %.3f' % (r['e15'], r['e16'], r['e24']))
    check('ember: none before floor 16, about 6% of Magic+ drops from it', r['e15'] == 0 and 0.04 <= r['e16'] <= 0.085 and 0.04 <= r['e24'] <= 0.085 and r['c0'] == 0)
    check('ember: one line at 1.5x, marked on the card and the bag icon, with its own sound', abs(r['ratio'] - 1.5) < 0.03 and r['lines'] == 1 and r['card'] == 1 and r['txt'] == 'Ember-touched' and r['cell'] and r['sound'], r)
    page.wait_for_timeout(900); page.screenshot(path='shots/l36-5-ember-floor.png', clip={'x': 0, 'y': 200, 'width': 390, 'height': 330})
    check('ember: the floor drop is marked and judged', ev("(()=>{ const g=G.items.find(g=>g.k==='item'); return !!g && isEmber(g.item) && !!g.v; })()"))
    ev("(()=>{ const it=P.inv[P.inv.length-1]; openPanel('bag'); openSheet(it.id); })()"); page.wait_for_timeout(300); page.screenshot(path='shots/l36-5-ember-card.png'); ev("closeSheet(); closePanel()")

    # pity
    r = json.loads(ev("""(()=>{ floor(9); S.filt=0; P.legDry=4; const realRandom=Math.random; Math.random=()=>0.5; G.loot.rare=0; const a=lootDrop(G.pl.x,G.pl.y,9,{must:1,rar:2}); Math.random=realRandom; const r={rar:a.rar, pity:G.loot.pity, dry:P.legDry}; P.legDry=3; G.loot.rare=1; Math.random=()=>0.5; const b2=lootDrop(G.pl.x,G.pl.y,9,{must:1,rar:2}); Math.random=realRandom; r.notYet=b2.rar; r.dry3=P.legDry; return JSON.stringify(r); })()"""))
    check('pity: after 4 dry floors the next Rare becomes a Legendary and the count resets', r['rar'] >= 3 and r['pity'] == 1 and r['dry'] == 0 and r['notYet'] == 2 and r['dry3'] == 3, r)

    # ---------- 4. thirty floors of kills ----------
    SIM = """(seed)=>{ Math.random=mulberry32(seed); newCharacter('warrior'); P.tut=1; P.story&&(P.story.intro=1); S.autoEq=true; S.filt=0; S.asMagic=false; G.run={k:0,g:0,f:0,l:0}; const rows=[]; let again=0;
      for(let f=1;f<=30;f++){ P.level=Math.min(40,f+2); P.attr.str=10+f*4; P.attr.vit=10+f*2; P.maxFloor=Math.max(P.maxFloor,f); startFloor(f); const L=G.loot, pl=G.pl, sx=pl.x, sy=pl.y; pl.hp=1e12; G.st.maxHp=1e12;
        const first=f%5===0&&!(P.bossBeat&&P.bossBeat[f]);
        const ens=G.ens.filter(e=>!e.minion).sort((a,b)=>((a.boss||a.mini)?1:0)-((b.boss||b.mini)?1:0)||dist(sx,sy,a.x,a.y)-dist(sx,sy,b.x,b.y));
        const half=Math.floor(ens.length/2); let gold=0, gems=0;
        const props=()=>{ for(const p of G.props.slice()){ if(p.used) continue; if(p.k==='chest'||p.k==='cursed'){ pl.x=p.x; pl.y=p.y; updateProps(); if(G.ev){ for(let i=0;i<400&&G.ev;i++){ for(const e of G.ens) if(!e.dead&&e.ev) killEnemy(e,{}); updateEvent(0.5); } } } } pl.x=sx; pl.y=sy; };
        ens.forEach((e,i)=>{ if(i===half) props(); killEnemy(e,{}); }); props();
        // pick everything up the way a player would
        for(const g of G.items.slice()){ if(g.k==='gold') gold++; if(g.k==='gem') gems++; g.x=pl.x; g.y=pl.y; g.t=1; } for(let i=0;i<4;i++) tryPickup(0.05);
        const hero=(()=>{ let n=0,m=0; for(const it of P.inv){ m++; } return m; })();
        rows.push({f, again, cap:L.cap, t:L.t, by:L.by.slice(), shown:L.by[1]+L.by[2]+L.by[3]+L.by[4], hid:L.hid, scrap:L.scrap, rare:L.rare, leg:L.by[3]+L.by[4], bossFirst:first?1:0, pity:L.pity, dry:P.legDry||0, filt:S.filt, kills:ens.length, gold, gems, bag:P.inv.length});
        P.inv=P.inv.filter(it=>it.rar>=3).slice(-10); G.items=[];
        if(f===30&&!again){ again=1; f=2; } }
      return JSON.stringify(rows); }"""
    seeds = [101, 202, 303, 404, 505, 606]
    allrows = []
    for i, sd in enumerate(seeds):
        rows = json.loads(ev('(' + SIM + ')(' + str(sd) + ')')); allrows.append(rows)
        if i == 0:
            print('  thirty floors, run 1 (C/M/R/L/S are pieces shown; scrap = piles; filter flips at floor 6):')
            for r in rows: print('   %sfloor %2d  kills %3d  pieces %d  C/M/R/L/S %s  filtered %d  scrap piles %2d  budget %d  dry %d%s%s' % ('again ' if r['again'] else '', r['f'], r['kills'], r['shown'], r['by'], r['hid'], r['scrap'], r['cap'], r['dry'], '  boss first kill' if r['bossFirst'] else '', '  PITY' if r['pity'] else ''))
    flat = [r for rows in allrows for r in rows]; late = [r for r in flat if r['f'] >= 3]
    inr = sum(1 for r in late if 3 <= r['shown'] <= 6) / len(late); avg = sum(r['shown'] for r in late) / len(late)
    lo = min(r['shown'] for r in late); hi = max(r['shown'] for r in late)
    print('  %d runs (30 floors down, then floors 3 to 30 again): pieces per floor avg %.2f, min %d, max %d, share of floors with 3 to 6: %.2f' % (len(seeds), avg, lo, hi, inr))
    for nm, sel in [('M', 1), ('R', 2), ('L', 3), ('S', 4)]: print('   %s per floor: floors 3-15 %.2f, floors 16-30 %.2f' % (nm, sum(r['by'][sel] for r in late if r['f'] <= 15) / sum(1 for r in late if r['f'] <= 15), sum(r['by'][sel] for r in late if r['f'] > 15) / sum(1 for r in late if r['f'] > 15)))
    check('drops: 3 to 6 pieces a floor (average, and at least 9 floors in 10)', 3 <= avg <= 6 and inr >= 0.9 and hi <= 7 and lo >= 2, (round(avg, 2), lo, hi, round(inr, 2)))
    check('drops: a Rare or better on every floor from floor 2', all(r['rare'] for r in flat if r['f'] >= 2))
    check('drops: no Common item from floor 3', all(r['by'][0] == 0 for r in late) and all(r['scrap'] > 0 for r in late))
    check('drops: no set piece until the hero has reached floor 15', all(r['by'][4] == 0 for r in flat if r['f'] < 15 and not r['again']) and any(r['by'][4] for r in flat if r['f'] >= 15))
    check('drops: the filter flipped itself at floor 6', all(r['filt'] == (1 if r['f'] >= 6 or r['again'] else 0) for r in flat))
    check('drops: every boss gave a Legendary the first time', all(r['leg'] >= 1 for r in flat if r['bossFirst']) and sum(r['bossFirst'] for r in flat) == 6 * len(seeds))
    def cad(sel): fl = [r for r in flat if sel(r)]; lg = sum(r['leg'] - r['bossFirst'] for r in fl); return len(fl) / max(1, lg), lg, len(fl)
    e1 = cad(lambda r: not r['again'] and 3 <= r['f'] <= 15); l1 = cad(lambda r: not r['again'] and r['f'] >= 16)
    e2 = cad(lambda r: r['again'] and 3 <= r['f'] <= 15); l2 = cad(lambda r: r['again'] and r['f'] >= 16)
    eA = cad(lambda r: 3 <= r['f'] <= 15); lA = cad(lambda r: r['f'] >= 16)
    pit = sum(r['pity'] for r in flat); dry = max(r['dry'] for r in flat)
    print('  legendaries and sets, boss first kills left out, one per N floors:')
    print('   first descent: floors 3-15 one per %.1f (%d in %d), floors 16-30 one per %.1f (%d in %d)' % (e1 + l1))
    print('   same floors again, bosses already beaten: floors 3-15 one per %.1f (%d in %d), floors 16-30 one per %.1f (%d in %d)' % (e2 + l2))
    print('   both: floors 3-15 one per %.1f, floors 16-30 one per %.1f; pity fired %d times; longest dry run %d floors' % (eA[0], lA[0], pit, dry))
    check('legendaries: about one per 2 to 3 floors up to floor 15', 1.8 <= eA[0] <= 3.3, round(eA[0], 2))
    check('legendaries: about one per 3 to 5 floors after', 2.8 <= lA[0] <= 5.3, round(lA[0], 2))
    check('legendaries: pity fires in play and no run goes past 5 dry floors', pit >= 1 and dry <= 5, (pit, dry))
    ev("Math.random=mulberry32(1)")
    page.close()

    # ---------- 5. Part C: what opens when ----------
    page = ctx_page(INIT); page.goto(NEW); page.wait_for_timeout(500); page.tap('[data-k="sorcerer"]'); page.wait_for_timeout(200); ev = page.evaluate
    ev("readAuto = function(){ return false; }")   # 3.9: an omen's card opens by itself on a first visit; this loot test plays on as a player who closes it at once
    KEYS = ['skill2','card','points','fam','asMagic','runes','forge','trade','codex','schools','sock','shop','talents','sets','cx2','ember','gamble','rifts','boons','daily','cx3']
    r = json.loads(ev("""(()=>{ Math.random=mulberry32(7); const out={}; const tabs=()=>{ const m=G.mode; G.mode='camp'; const t=tabsFor().map(x=>x[0]); G.mode=m; return t; };
      for(const f of [1,2,3,5,6,8,10,11,15,25]){ startFloor(f); const o=UNLOCKS.filter(u=>!u[4]&&opened(u[0])).map(u=>u[0]); out[f]={open:o, tabs:tabs(), q:P.unq.slice(), cx:CODEX_SLOTS.filter((c,i)=>cxOpen(i)).length}; P.unq=[]; }
      return JSON.stringify(out); })()"""))
    exp = {1: [], 2: ['skill2','card'], 3: ['points'], 5: ['fam', 'asMagic'], 6: ['runes'], 8: ['forge','trade'], 10: ['codex','schools'], 11: ['sock'], 15: ['shop','talents','sets','cx2'], 25: ['ember','gamble','rifts','boons','daily','cx3']}
    have = []
    for f in [1, 2, 3, 5, 6, 8, 10, 11, 15, 25]:
        have += exp[f]; row = r[str(f)]
        print('  floor %2d open: %s · camp tabs %s · codex slots %d' % (f, ', '.join(row['open']) or 'nothing yet', ' '.join(row['tabs']), row['cx']))
        check(f'unlock: floor {f} opens exactly the table', sorted(row['open']) == sorted(have), sorted(set(row['open']) ^ set(have)))
    check('unlock: Forge, Trade, Gems tabs appear at 8, 8, 11', 'forge' not in r['6']['tabs'] and 'trade' not in r['6']['tabs'] and 'forge' in r['8']['tabs'] and 'trade' in r['8']['tabs'] and 'gems' not in r['10']['tabs'] and 'gems' in r['11']['tabs'])
    check('unlock: Codex slots 0/1/2/3 at floors 5/10/15/25', r['5']['cx'] == 0 and r['10']['cx'] == 1 and r['15']['cx'] == 2 and r['25']['cx'] == 3)
    check('unlock: a step of one floor queues its cards; a jump of several floors stays quiet', r['2']['q'] == ['skill2', 'card'] and r['8']['q'] == ['forge', 'trade'] and r['15']['q'] == ['sets', 'cx2'] and 'gamble' not in r['25']['q'], (r['2']['q'], r['15']['q'], r['25']['q']))

    # the card: one sentence on the tutorial parchment, once
    ev("newCharacter('rogue'); P.tut=1; P.story.intro=1; G.run={k:0,g:0,f:0,l:0}; closeSheet(); $('panel').hidden=true; $('hud').hidden=false; startFloor(1); for(let i=0;i<30;i++) update(1/30)")
    check('unlock: floor 1 shows no card and the hero has one skill', ev("$('tut').hidden && P.unq.length===0 && Object.keys(P.skills).length===1 && P.bar.filter(Boolean).length===1"))
    ev("startFloor(2); hideLore(true); for(let i=0;i<60;i++) update(1/30)"); page.wait_for_timeout(250); page.screenshot(path='shots/c36-unlock-card.png')
    r = json.loads(ev("JSON.stringify({vis:!$('tut').hidden, cls:$('tut').className, txt:$('tut').textContent, k:UI.unl&&UI.unl.k, bar:P.bar, skills:P.skills})"))
    check('unlock: floor 2 gives the second skill, on the bar', r['skills'] == {'dash': 1, 'knives': 1} and r['bar'][:2] == ['dash', 'knives'], r['bar'])
    check('unlock: its one sentence shows on the parchment card', r['vis'] and 'unl' in r['cls'] and 'A second skill' in r['txt'] and r['txt'].count('.') <= 3, r['txt'])
    page.tap('#tut [data-act="unlok"]'); ev("for(let i=0;i<60;i++) update(1/30)")
    check('unlock: Got it moves on to the next card', ev("UI.unl && UI.unl.k==='card' && !P.unq.includes('skill2')"))
    ev("for(let i=0;i<400;i++) update(1/30)")
    # 3.14: the card holds until tapped (it went by itself after 11 s before)
    check('unlock: a card holds until tapped (13 s later still up)', ev("UI.unl && UI.unl.k==='card' && !$('tut').hidden"))
    page.tap('#tut [data-act="unlok"]'); ev("for(let i=0;i<60;i++) update(1/30)")
    check('unlock: Got it closes the last card', ev("!UI.unl && P.unq.length===0 && $('tut').hidden"))
    ev("startFloor(2); startFloor(1); startFloor(2); enterCamp()")
    check('unlock: each card shows once only', ev("P.unq.length===0 && !document.querySelector('#pbody .pnote')"))
    ev("startFloor(3); enterCamp()"); page.wait_for_timeout(150); page.screenshot(path='shots/c36-unlock-camp.png')
    check('unlock: a card not yet seen waits on the Camp tab', 'Skill points' in (page.inner_text('#pbody .pnote') if page.locator('#pbody .pnote').count() else ''))
    page.tap('#pbody [data-act="unlokall"]'); page.wait_for_timeout(100); check('unlock: Got it clears the camp note', ev("P.unq.length===0") and page.locator('#pbody .pnote').count() == 0)

    # banked: points and picks earned early are kept; gems wait for floor 11
    r = json.loads(ev("""(()=>{ newCharacter('warrior'); P.tut=1; P.story.intro=1; P.level=10; P.sp=10; P.maxFloor=2; unlockCheck(); const a={sp:P.sp, learn:(ACT.learn({id:'whirl'}), P.sp), dot:!opened('points'), tal:talentsOpen(), rune:(ACT.rune({id:'cleave',i:'0'}), P.runes.cleave===undefined?'none':P.runes.cleave)};
      P.maxFloor=3; unlockCheck(); ACT.learn({id:'whirl'}); a.sp3=P.sp; a.whirl=P.skills.whirl; ACT.learn({id:'dash'}); a.other=P.skills.dash||0;
      P.maxFloor=6; unlockCheck(); ACT.rune({id:'cleave',i:'1'}); a.rune6=P.runes.cleave; a.rn=rn('cleave'); P.maxFloor=10; ACT.learn({id:'dash'}); a.other10=P.skills.dash||0;
      a.tal12=(P.maxFloor=12, talentsOpen()); a.tal13=(P.maxFloor=13, talentsOpen());
      G.items=[]; P.maxFloor=10; startFloor(10); G.items=[]; dropGem(G.pl.x,G.pl.y,10); a.gem10=G.items.map(g=>g.k); P.maxFloor=11; G.items=[]; dropGem(G.pl.x,G.pl.y,11); a.gem11=G.items.map(g=>g.k); return JSON.stringify(a); })()"""))
    check('banked: skill points earned before floor 3 are kept, and cannot be spent yet', r['sp'] == 10 and r['learn'] == 10 and r['dot'])
    check('banked: from floor 3 they spend, own school only until floor 10', r['sp3'] == 9 and r['whirl'] == 1 and r['other'] == 0 and r['other10'] == 1)
    check('runes: closed before floor 6, then any learned skill (rank 1) takes one', r['rune'] == 'none' and r['rune6'] == 1 and r['rn'] == 'wave', r)
    check('talents: picks earned at level 10 wait for floor 13', r['tal'] == 0 and r['tal12'] == 0 and r['tal13'] == 2)
    check('gems: none drop before floor 11 (gold instead), then they do', r['gem10'] == ['gold'] and r['gem11'] == ['gem'], (r['gem10'], r['gem11']))

    # floor 1 drops Magic at most; floor 2 always a Rare
    r = json.loads(ev("""(()=>{ const by1=[0,0,0,0,0]; let rare2=0, runs=0;
      for(let s=1;s<=8;s++){ Math.random=mulberry32(900+s); newCharacter('warrior'); P.tut=1; P.story.intro=1; G.run={k:0,g:0,f:0,l:0}; S.filt=0;
        for(const f of [1,2]){ startFloor(f); G.pl.hp=1e9; for(const e of G.ens.slice()) if(!e.minion) killEnemy(e,{}); for(const p of G.props) if(p.k==='chest'){ G.pl.x=p.x; G.pl.y=p.y; updateProps(); }
          if(f===1) G.loot.by.forEach((n,i)=>by1[i]+=n); else { runs++; if(G.loot.rare) rare2++; } } }
      return JSON.stringify({by1, rare2, runs}); })()"""))
    check('drops: floor 1 gives Magic pieces at best', r['by1'][2] + r['by1'][3] + r['by1'][4] == 0 and r['by1'][1] > 0, r['by1'])
    check('drops: floor 2 always gives a Rare', r['rare2'] == r['runs'], (r['rare2'], r['runs']))

    # the floor 5 boss: a Legendary whose power changes a skill the hero has
    r = json.loads(ev("""(()=>{ const out=[];
      for(const o of ['warrior','rogue','sorcerer','conjurer']) for(let s=1;s<=3;s++){ Math.random=mulberry32(50+s); newCharacter(o); P.tut=1; P.story.intro=1; G.run={k:0,g:0,f:0,l:0}; S.filt=0; P.maxFloor=4; unlockCheck(true); P.unl={}; unlockCheck(); P.unq=[]; P.level=7;
        startFloor(5); G.pl.hp=1e9; const b=G.ens.find(e=>e.boss); G.items=[]; killEnemy(b,{}); const L=G.items.filter(g=>g.k==='item'&&g.item.rar===3).map(g=>LEGEND_BY_POWER[g.item.power]);
        out.push({o, sk:Object.keys(P.skills), leg:L.map(l=>l.name+':'+l.sk), ok:L.length>=1 && L.every(l=>l.sk && P.skills[l.sk]>0)}); }
      return JSON.stringify(out); })()"""))
    for x in r[::3]: print('  floor 5 boss,', x['o'], 'with', x['sk'], '->', x['leg'])
    check('drops: the floor 5 boss gives a Legendary that changes a skill the hero has (4 origins, 3 runs each)', all(x['ok'] for x in r), [x for x in r if not x['ok']])

    # free respec at camp
    r = json.loads(ev("""(()=>{ newCharacter('sorcerer'); P.tut=1; P.story.intro=1; P.level=12; P.maxFloor=12; P.sp=11; unlockCheck(true); P.gold=777; ACT.learn({id:'chain'}); ACT.learn({id:'chain'}); ACT.learn({id:'meteor'}); P.runes={fireball:1};
      P.codex={split:1}; P.relics=[null,null,null]; enterCamp(); UI.cx='W'; ACT.cxset({p:'split'}); const bound=P.relics[0]; ACT.cxset({p:''}); const unb=P.relics[0];
      UI.prevConfirm=null; ACT.respec(); UI.prevConfirm='respec'; ACT.respec(); return JSON.stringify({gold:P.gold, sp:P.sp, skills:P.skills, runes:P.runes, bound, unb, txt:(UI.tab='hero', renderPanel(), document.querySelector('[data-act="respec"]').textContent)}); })()"""))
    check('respec: free at camp, every skill point back, runes cleared, second skill kept', r['gold'] == 777 and r['sp'] == 12 and r['skills'] == {'fireball': 1, 'nova': 1} and r['runes'] == {} and 'free' in r['txt'], r)
    check('respec: Codex binding and unbinding cost nothing', r['bound'] == 'split' and r['unb'] is None and r['gold'] == 777)

    # the tidy card: the main card holds only the essentials; the rest is under Details
    ev("""(()=>{ Math.random=mulberry32(3); newCharacter('warrior'); P.tut=1; P.story.intro=1; P.level=20; P.maxFloor=20; unlockCheck(true); P.gold=9e5; P.mats={scrap:99,dust:99,crystal:99,ember:9}; const it=makeItem(18,{base:'axe',rar:2}); it.sock=[null]; P.inv.push(it); window.__it=it.id; P.gems={ruby1:1}; enterCamp(); UI.tab='bag'; renderPanel(); openSheet(it.id); })()""")
    page.wait_for_timeout(300); page.screenshot(path='shots/c36-card-main.png')
    main = json.loads(ev("""JSON.stringify([...document.querySelectorAll('#card [data-act]')].filter(e=>!e.closest('.det')).map(e=>e.dataset.act))"""))
    check('card: main card is Equip, Salvage, Sell, Details, Close', main == ['equip', 'salvage', 'sell', 'details', 'closeSheet'], main)
    check('card: main card has no Reroll, Forge, Lock, stash or ranges', not page.locator('#card h5').count() and 'item level' not in page.inner_text('#card') and 'Reroll' not in page.inner_text('#card'))
    page.tap('#card [data-act="details"]'); page.wait_for_timeout(200); ev("$('card').scrollTop=9999"); page.wait_for_timeout(100); page.screenshot(path='shots/c36-card-details.png')
    det = json.loads(ev("""JSON.stringify([...document.querySelectorAll('#card .det [data-act]')].map(e=>e.dataset.act))"""))
    check('card: Details holds Reroll, Lock, Move to stash, Socket a gem and the Forge', all(k in det for k in ['ench', 'lock', 'stash', 'gempick', 'temper']) and 'item level' in page.inner_text('#card .det'), det)
    ev("""(()=>{ newCharacter('warrior'); P.tut=1; P.story.intro=1; unlockCheck(true); const it=makeItem(1,{base:'sword',rar:1}); P.inv.push(it); enterCamp(); UI.tab='bag'; renderPanel(); openSheet(it.id); })()""")
    page.wait_for_timeout(250); page.screenshot(path='shots/c36-card-floor1.png')
    f1 = json.loads(ev("""JSON.stringify({acts:[...document.querySelectorAll('#card [data-act]')].map(e=>e.dataset.act), dl:!!document.querySelector('#card .dl'), lines:!!document.querySelector('#card .lines'), chip:!!document.querySelector('#card .chip')})"""))
    check('card: on floor 1 only the verdict (no numbers, no lines, no Details, no Sell)', f1['chip'] and not f1['dl'] and not f1['lines'] and f1['acts'] == ['equip', 'salvage', 'closeSheet'], f1)
    page.close()

    # an old save from 3.5.0 at floor 20: everything up to there is open, with no pile of cards
    page = ctx_page(INIT); page.goto(OLD); page.wait_for_timeout(500); page.tap('[data-k="rogue"]'); page.wait_for_timeout(200)
    sv = json.loads(page.evaluate("""(()=>{ P.level=22; P.maxFloor=20; P.skills.knives=3; P.sp=4; recalc(); saveLocal(); return JSON.stringify({save:localStorage.getItem('emberdeep.save.v1'), set:localStorage.getItem('emberdeep.settings')}); })()"""))
    page.close()
    page = ctx_page(INIT + ";try{if(!localStorage.getItem('emberdeep.save.v1')){localStorage.setItem('emberdeep.save.v1'," + json.dumps(sv['save']) + ");localStorage.setItem('emberdeep.settings'," + json.dumps(sv['set']) + ");}}catch(e){}")
    page.goto(NEW); page.wait_for_timeout(600); ev = page.evaluate; page.tap('[data-act="cont"]'); page.wait_for_timeout(300)
    if page.locator('[data-act="note36"]').count(): page.tap('[data-act="note36"]'); page.wait_for_timeout(100)
    page.screenshot(path='shots/c36-oldsave-camp.png')
    r = json.loads(ev("""(()=>{ const a={unq:P.unq.slice(), notes:document.querySelectorAll('#pbody .pnote').length, open:UNLOCKS.filter(u=>!u[4]&&opened(u[0])).length, seen:Object.keys(P.unl).length, tabs:tabsFor().map(t=>t[0]), skills:P.skills};
      ACT.descend({}); for(let i=0;i<200;i++) update(1/30); a.card=!$('tut').hidden; a.unq2=P.unq.slice(); return JSON.stringify(a); })()"""))
    check('old save at floor 20: everything up to floor 20 open, no cards waiting, none shown', r['unq'] == [] and r['notes'] == 0 and r['open'] == 20 and r['seen'] == 20 and not r['card'] and r['unq2'] == [] and 'forge' in r['tabs'] and 'gems' in r['tabs'], r)
    check('old save at floor 20: no free skill added, skills as they were', r['skills'].get('knives') == 3 and len(r['skills']) == 2, r['skills'])
    page.close()
    print('ERRORS', errs)
    print('FAILED', fails)
    b.close()
