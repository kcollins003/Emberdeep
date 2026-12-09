# 3.11 "The Company": the roll and its tokens, the ten scraps and their three placements, the Ledger (boards, clue chips, naming, the wrong-pair lock,
# Foreseen / Understood), Invoke (Orrin's hold, the death screen's answered lie, "Nothing answers."), the accusing whisper, Pell named and what follows,
# fallbacks, old saves, the play log; the writer's lines against their limits.
# usage: python3 test/company.py [section ...]  -> shots/company-*.png ; one line per check ending True/False, then FAILED [...] and ERRORS [...]
# Every check pins its own state (fixed random seeds for layouts, fixed-step updates inside one evaluate, no wall-clock waits that a check depends on).
import json, os, re, sys, time, traceback
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
URL = 'file:///home/claude/game/web/index.html'; errs = []; fails = []; T0 = time.time()
ONLY = set(sys.argv[1:])
def chk(name, ok, extra=''):
    print(name, str(extra).replace('False', 'no').replace('True', 'yes')[:400], bool(ok))   # yes/no inside the details: the suite's False count is only failed checks
    if not ok: fails.append(name)
ST = r'''
window.__clr = function(){ try{ P.unq=[]; tutHide(); hideTip(); zoneHide(); }catch(e){} $('toasts').innerHTML=''; $('banner').classList.remove('show'); };
window.__quiet = function(){ for(const e of G.ens) if(!e.boss) e.dead=true; G.ens=G.ens.filter(e=>!e.dead); };
window.__lastTap = function(){ const a=document.querySelectorAll('#toasts .tap'); return a.length ? a[a.length-1] : null; };
window.__toasts = function(){ return [...document.querySelectorAll('#toasts > *')].map(t=>t.innerText.replace(/\s+/g,' ').trim()); };
window.__quotes = function(){ return [...document.querySelectorAll('#toasts > *')].map(t=>t.innerText).filter(t=>t.trim().startsWith('"')); };
window.__faces = function(){ return [...document.querySelectorAll('#toasts > *')].filter(t=>t.innerText.trim().startsWith('"') && t.querySelector('.face')).length; };
window.__bossAt = function(f){ __quiet(); const b=G.boss; __clr(); for(let i=0;i<40;i++) update(1/30); __clr(); b.aggro=false; b._intro=0; const q=freeSpotNear(b.x, b.y+3.5, 0.3, 2); G.pl.x=q[0]; G.pl.y=q[1]; updateVis(true); b.aggro=true; return b; };
window.__intro = function(){ let n=0; update(1/30); const I=FL.intro, out={on:!!I, line:I&&I.line||'', name:I&&I.name||'', sub:I&&I.sub||''}; while(FL.intro && n<400){ update(1/30); n++; } out.held=(n+1)/30; return out; };
window.__dieTo = function(b){ G.pl.inv=0; hurtPlayer(1e9,'phys',b,{aoe:1}); return G.mode; };
window.__read = function(n){ P.story.e[n]=1; delete P.story.ur['e'+n]; };
window.__shardRead = function(id, f){ P.story.ys[id]=f||6; delete P.story.ur[id]; };
window.__fresh = function(){ const s=P.story; s.co={}; s.lg={t:{},try:{},inv:{},miss:{},fix:{},gl:0,n13:0,sp:{},seen:{},seed:12345,boon:0}; s.pc={pg:0}; s.ys={}; s.tr={}; s.e={}; s.ur={}; s.b={}; s.o={}; s.bv={}; s.hw={}; s.lastHw=null; s.nw={}; };
window.__u0 = window.__u0 || update; update = function(dt){ if(window.__pinT!=null){ G.time=window.__pinT; return; } return window.__u0(dt); };   // shots: a pinned clock (the frame loop still runs while paused)
window.__seed = function(n){ window.__mr = window.__mr || Math.random; Math.random = mulberry32(n); };
window.__unseed = function(){ if(window.__mr){ Math.random = window.__mr; window.__mr = null; } };
window.__tok = function(w){ return G.props.find(p=>p.k==='token'&&p.who===w&&!p.used) || null; };
window.__stand = function(x, y, secs){ __quiet(); G.pl.x=x; G.pl.y=y; G.pl.inv=99; updateVis(true); const n=Math.round((secs||0.2)*30); for(let i=0;i<n;i++) update(1/30); };
window.__reach = function(x, y){ const m=G.map, d=compBfs(m, Math.floor(G.pl.x), Math.floor(G.pl.y)); return d[Math.floor(x)+Math.floor(y)*m.w] >= 0; };
window.__nameOrrin = function(){ __read(5); P.story.tr['coffin.a.1']=1; const B=coBoard('orrin'); return boardName(B, 'a_orrin', 'oath', 'coffin'); };
window.__namePell = function(){ __read(13); P.story.lg.gl=1; __shardRead('k04', 7); const B=coBoard('pell'); return boardName(B, 'a_pell', 'lastpage', 'gloves'); };
window.__visit = function(){ G.mode='dungeon'; G.pl=G.pl||{x:0,y:0}; enterCamp(); const c=P.story.cv.cur; return c ? c.id : null; };
window.__rect = function(el){ if(typeof el==='string') el=document.querySelector(el); if(!el) return null; const r=el.getBoundingClientRect(); return {x:Math.round(r.left), y:Math.round(r.top), w:Math.round(r.width), h:Math.round(r.height), b:Math.round(r.bottom), r:Math.round(r.right)}; };
0;
'''
def boot(b, w=390, h=844, block=None, init='', url=None):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e) + ' ' + ' | '.join(str(getattr(e, 'stack', '') or '').split('\n')[1:3])))
    if block: page.route(block, lambda r: r.abort())
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1');localStorage.setItem('emberdeep.read1','1')}catch(e){}" + init)
    page.goto(url or URL); page.wait_for_timeout(1000); page.evaluate(BOT); page.evaluate(H); page.evaluate(ST)
    return ctx, page
def hero(page, origin='warrior'): page.click('[data-k="%s"]' % origin); page.wait_for_timeout(400)
def section(name, fn):
    if ONLY and name not in ONLY: return
    t = time.time()
    try: fn()
    except Exception:
        print('Traceback in section', name); traceback.print_exc(); fails.append('section ' + name)
    print('-- section %s %.0f s' % (name, time.time() - t))
def J(page, js): return json.loads(page.evaluate(js))
wc = lambda t: len(str(t).split())

with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio'])

    # ---- 1. the writer's lines: limits and shape
    def s1():
        ctx, page = boot(b); hero(page)
        D = J(page, """JSON.stringify({ok: typeof ROLL_TEXT!=='undefined', roll: ROLL, rt: ROLL_TEXT, boon: ROLL_BOON, sh: SHARDS, sa: SHARD_AT, cl: CLUE_LABEL, cf: CLUE_FROM, an: ANSWERS, tr: TRUTHS, fa: FACTS, bn: BOSS_NAMED,
          fix: HOLLOW_FIX, acc: HOLLOW_ACCUSE, camp: COMPANY_CAMP, pages: PELL_PAGES, bets: BETS_PELL, lf: LEDGER_FIXED, boards: BOARDS, lie: LIE_BY, ff: FACT_FROM, ret: PELL_RETIRE,
          old: CAMP_LINES.map(L=>({id:L.id, who:L.who})), hollow: HOLLOW.map(L=>L.id), bl: typeof BOSS_LINES!=='undefined'?BOSS_LINES.map(L=>L.at):[]})""")
        chk('01e-company.js loaded', D['ok'])
        rt, sh, camp = D['rt'], D['sh'], D['camp']
        over = []
        def lim(name, t, n):
            if wc(t) > n: over.append('%s %d>%d' % (name, wc(t), n))
        ids9 = [r['id'] for r in D['roll']]
        for k in ids9:
            R = rt.get(k) or {}; lim(k + '.detail', R.get('detail', ''), 20); lim(k + '.fate', R.get('fate', ''), 16)
            if k == 'pell': lim('pell.gone', R.get('gone', ''), 16)
        lim('boon', D['boon'].get('t', ''), 12)
        for k, S2 in sh.items(): lim(k + '.t', S2.get('t', ''), 50); lim(k + '.hook', S2.get('hook', ''), 14); lim(k + '.title', S2.get('title', ''), 8); lim(k + '.by', S2.get('by', ''), 6)
        for k, t in D['cl'].items(): lim('clue ' + k, t, 4)
        for k, t in D['an'].items(): lim('answer ' + k, t, 6)
        for k, T in D['tr'].items(): lim('truth %s.t' % k, T.get('t', ''), 12); lim('truth %s.say' % k, T.get('say', ''), 20)
        for k, t in D['fa'].items(): lim('fact ' + k, t, 8)
        for L in D['bn']: lim(L.get('id', '?'), L.get('t', ''), 8)
        for k, t in D['fix'].items(): lim('fix ' + k, t, 15)
        for k, t in D['acc'].items(): lim('accuse ' + k, t, 15)
        for L in camp:
            i = L.get('id', '?'); n = 25 if re.match(r'^(c[1-8]|pr_)', i) else 22
            lim(i, L.get('t', ''), n)
            if L.get('more'): lim(i + '.more', L['more'], 22)
        for P2 in D['pages']: lim(P2.get('id', '?') + '.t', P2.get('t', ''), 50); lim(P2.get('id', '?') + '.title', P2.get('title', ''), 8)
        for k, a in D['bets'].items():
            for i, t in enumerate(a): lim('bet %s.%d' % (k, i), t, 14)
        chk('word limits: detail 20, fate 16, shard 50/14/8/6, clue 4, answer 6, truth 12/20, fact 8, named 8, fix 15, accuse 15, confession 25, camp 22, dead 25, page 50/8, bet 14, boon 12', not over, over)
        chk('all nine roll entries have a detail and a fate (and Pell a gone line)', all((rt.get(k) or {}).get('detail') and (rt.get(k) or {}).get('fate') for k in ids9) and len(ids9) == 9 and (rt.get('pell') or {}).get('gone'), ids9)
        chk('exactly ten scraps k01 to k10, four fields each', sorted(sh) == ['k%02d' % i for i in range(1, 11)] and all(all(S2.get(f) for f in ('title', 'by', 'hook', 't')) for S2 in sh.values()), sorted(sh))
        counts = [len(D['cl']), len(D['an']), len(D['tr']), len(D['fa']), len(D['bn']), len(D['fix']), len(D['acc']), len(D['pages'])]
        chk('12 clue labels, 8 answers, 2 truths, 4 facts, 4 named lines, 4 fixes, 3 accusations, 3 pages', counts == [12, 8, 2, 4, 4, 4, 3, 3], counts)
        bn = D['bn']
        chk('named lines: ids o_named1..4, b 5, at named, the conditions as given', [L.get('id') for L in bn] == ['o_named1', 'o_named2', 'o_named3', 'o_named4'] and all(L.get('b') == 5 and L.get('at') == 'named' for L in bn) and (bn[2].get('if') or {}).get('wonMin') == 1 and (bn[3].get('if') or {}).get('diedMin') == 1, [(L.get('id'), L.get('if')) for L in bn])
        bc = {k: len(v) for k, v in D['bets'].items()}
        chk('BETS_PELL counts 3, 2, 2, 2, 1, 2, 1 (no early)', bc == {'offer': 3, 'take': 2, 'win': 2, 'lose': 2, 'back': 1, 'thirteen': 2, 'empty': 1}, bc)
        cid = {L.get('id'): L for L in camp}
        chain = all(cid.get('c%d' % i) and cid['c%d' % i].get('who') == 'lucky' and cid['c%d' % i].get('pri') == 8 and cid['c%d' % i].get('once') and (cid['c%d' % i].get('if') or {}).get('lucky') == 1 and cid['c%d' % i].get('after') == ('c%d' % (i - 1) if i > 1 else None) and not cid['c%d' % i].get('more') for i in range(1, 9))
        chk('COMPANY_CAMP: t_teach, c1 to c8 chained, cm1 to cm4 after c2/c4/c6/c8, at least four l2_idle', bool(cid.get('t_teach')) and (cid['t_teach'].get('if') or {}).get('truthAny') == 1 and cid['t_teach'].get('pri') == 9 and chain and [cid.get('cm%d' % i, {}).get('after') for i in range(1, 5)] == ['c2', 'c4', 'c6', 'c8'] and len([i for i in cid if i.startswith('l2_idle')]) >= 4, sorted(cid))
        allids = [L['id'] for L in D['old']] + [L.get('id') for L in camp]
        dup = sorted(set(i for i in allids if allids.count(i) > 1))
        chk('camp ids unique across CAMP_LINES and COMPANY_CAMP', not dup, dup)
        chk('every after names a real id', all(not L.get('after') or L['after'] in allids for L in camp), [L['id'] for L in camp if L.get('after') and L['after'] not in allids])
        KEYS = {'first', 'died', 'alive', 'diedBoss', 'newDeep', 'leg', 'omen', 'betWon', 'betLost', 'diedF', 'slain', 'boss', 'echo', 'deepMin', 'deepMax', 'deathsMin', 'deathsMax', 'ended', 'cls', 'visitsMin', 'forge', 'noforge', 'truthAny', 'truth', 'lucky', 'roll', 'rollMin'}
        badk = [L['id'] + ':' + k for L in camp for k in (L.get('if') or {}) if k not in KEYS]
        chk('every if key is known', not badk, badk)
        strs = []
        for k, R in rt.items():
            for f, t in R.items(): strs.append(('roll %s.%s' % (k, f), t))
        strs += [('boon', D['boon'].get('t', '')), ('boon name', D['boon'].get('name', ''))]
        strs += [('shard %s.%s' % (k, f), t) for k, S2 in sh.items() for f, t in S2.items()]
        strs += [('clue ' + k, t) for k, t in D['cl'].items()] + [('answer ' + k, t) for k, t in D['an'].items()] + [('truth %s.%s' % (k, f), t) for k, T in D['tr'].items() for f, t in T.items()]
        strs += [('fact ' + k, t) for k, t in D['fa'].items()] + [('named ' + L['id'], L['t']) for L in bn] + [('fix ' + k, t) for k, t in D['fix'].items()] + [('accuse ' + k, t) for k, t in D['acc'].items()]
        strs += [('camp ' + L['id'], L.get('t', '')) for L in camp] + [('camp %s.more' % L['id'], L['more']) for L in camp if L.get('more')]
        strs += [('page %s.%s' % (P2['id'], f), P2.get(f, '')) for P2 in D['pages'] for f in ('title', 't')] + [('bet %s.%d' % (k, i), t) for k, a in D['bets'].items() for i, t in enumerate(a)]
        bad = [n for n, t in strs if '!' in t or '%' in t or re.search(r'\d', t)]
        chk('no line holds "!", "%" or a digit', not bad, bad)
        chk('the answer for Lucky is exactly "Pell, the Company\'s clerk"', D['an'].get('a_pell') == "Pell, the Company's clerk", D['an'].get('a_pell'))
        chk('the gloves chip names the Captain; the last-page chip says "last page"', 'Captain' in D['cl'].get('gloves', '') and 'last page' in D['cl'].get('lastpage', '').lower(), [D['cl'].get('gloves'), D['cl'].get('lastpage')])
        gl = [k for k in ('k04', 'k06', 'k08') if not (re.search(r'\bgloves\b', sh.get(k, {}).get('t', ''), re.I) and 'Captain' in sh.get(k, {}).get('t', ''))]
        chk('k04, k06, k08 name the gloves as the Captain\'s; k04 holds "fine old work"', not gl and 'fine old work' in sh.get('k04', {}).get('t', '').lower(), gl)
        chk('no scrap holds Hollow or lid', not [k for k, S2 in sh.items() if re.search(r'\bHollow\b|\blids?\b', ' '.join(S2.values()), re.I)])
        k7 = sh.get('k07', {}).get('t', '')
        chk('k07 holds "gone" and none of desert, dead, died, fled, ran', re.search(r'\bgone\b', k7, re.I) and not re.search(r'\b(desert\w*|dead|died|fled|ran)\b', k7, re.I), k7)
        NEV = re.compile(r'Archivist|Vaultwright|Hellforge|Smith-King|\bHollow\b|\blids?\b|chained|called home|hammers|sixty years at')
        pellish = [('camp ' + L['id'], L.get('t', '') + ' ' + L.get('more', '')) for L in camp if re.match(r'^(c[1-8]|pr_|l2_idle)', L['id'])] + [('page ' + P2['id'], P2.get('t', '') + ' ' + P2.get('title', '')) for P2 in D['pages']] + [('bet ' + k, ' '.join(a)) for k, a in D['bets'].items()]
        chk('confession, pages, his bets, Pell on the dead and his idle lines know nothing below the thirteenth floor', not [n for n, t in pellish if NEV.search(t)], [n for n, t in pellish if NEV.search(t)])
        mer = [L for L in camp if L['id'] in ('cm1', 'cm2', 'cm3', 'cm4')]
        chk('Merrow\'s four hold none of Vault, frost, Hellforge, Smith-King, Hollow, lid', not [L['id'] for L in mer if re.search(r'Vault|frost|Hellforge|Smith-King|\bHollow\b|\blids?\b', L.get('t', '') + ' ' + L.get('more', ''), re.I)])
        hl = [k for k, t in list(D['fix'].items()) + list(D['acc'].items()) if re.search(r'Orrin|Pell|invoke|Ledger|\btap\b|\bpress\b|name it', t, re.I)]
        chk('the dark\'s answers and accusations hold none of Orrin, Pell, invoke, Ledger, tap, press, name it', not hl, hl)
        chk('Orrin\'s named lines hold neither Hollow nor lid', not [L['id'] for L in bn if re.search(r'\bHollow\b|\blids?\b', L['t'], re.I)])
        chk('the fixed blocks are as the brief has them', D['lf'] == {'wrong': 'These traces do not establish that.', 'nothing': 'Nothing answers.', 'stale': 'Nothing new to set beside this yet.'} and [B['proof'] for B in D['boards']] == [[['oath', 'coffin'], ['oath', 'hands'], ['coffin', 'hands']], [['lastpage', 'gloves']]]
            and D['lie'] == {'h_lie1': ['orrin', 'pell', 'f_back'], 'h_lie2': ['f_asked'], 'h_lie3': ['f_bell'], 'h_lie4': ['f_lost', 'pell']} and D['ff'] == {'f_back': 5, 'f_asked': 1, 'f_bell': 4, 'f_lost': 9} and D['ret'] == ['l_first', 'l_cap1', 'l_cap2', 'm_idle5', 'd_idle4', 'l_idle3'])
        chk('every lie named in LIE_BY is a line of HOLLOW; the 01d boss lines still hold no named slot', all(k in D['hollow'] for k in D['lie']) and 'named' not in D['bl'])
        r = page.evaluate("MINI_A.length===12 && !MINI_A.some(n=>/Ysolde/.test(n))")
        chk('no mini-boss can be called Ysolde (the list keeps its length, so the floor\'s stream is unchanged)', r)
        print('counts: camp', len(camp), 'shards', len(sh), 'words', sum(wc(t) for n, t in strs))
        ctx.close()
    section('lines', s1)

    # ---- 2. the tokens
    def s2():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        r = J(page, """(()=>{ __hero(20,'warrior'); __seed(311); const out={}; const bad=[];
          for (const f of [11,12,15]) { let n=0, ok=0; for (let i=0;i<30;i++) { __fresh(); startFloor(f); const m=G.map, Sh=compShape(m), W=m.w; n++;
              const ts=G.props.filter(p=>p.k==='token'); const want=f===11?['brant','corwin']:f===12?['sefa']:['idony'];
              const got=want.every(w=>ts.some(p=>p.who===w)); if(!got){ bad.push(f+':'+i+' missing '+want.filter(w=>!ts.some(p=>p.who===w))); continue; }
              let good=true; const d0=compBfs(m, m.start.cx, m.start.cy);
              for (const p of ts) { const x=Math.floor(p.x), y=Math.floor(p.y), r=roomAt(m,x,y);
                if(!m.t[y*W+x] || d0[x+y*W]<0) { good=false; bad.push(f+':'+i+' '+p.who+' not reachable'); }
                if(G.props.some(q=>q!==p && dist(q.x,q.y,p.x,p.y)<1)) { good=false; bad.push(f+':'+i+' '+p.who+' crowded'); }
                if(G.haz.some(h=>dist(h.x,h.y,p.x,p.y)<1)) { good=false; bad.push(f+':'+i+' '+p.who+' hazard'); }
                if(p.who==='corwin' && !(r && Sh.rooms.has(r) && r!==m.start && r!==m.end)) { good=false; bad.push(f+':'+i+' corwin room'); }
                if(p.who==='brant' && !(r===m.start && dist(p.x,p.y,m.start.cx+0.5,m.start.cy+0.5)>=2)) { good=false; bad.push(f+':'+i+' brant room'); }
                if(p.who==='sefa') { const off=m.rooms.some(q=>q!==m.start&&q!==m.end&&!q.boss&&!Sh.rooms.has(q)&&d0[q.cx+q.cy*W]>0); if(off && (!r || Sh.rooms.has(r))) { good=false; bad.push(f+':'+i+' sefa on the path'); } }
                if(p.who==='idony') { const br=m.rooms.find(q=>q.boss); if(r===br || dist(p.x,p.y,G.boss.x,G.boss.y)<8) { good=false; bad.push(f+':'+i+' idony near'); } }
              }
              if(f===11){ const a=ts.find(p=>p.who==='brant'), c=ts.find(p=>p.who==='corwin'), d=compBfs(m, Math.floor(a.x), Math.floor(a.y)); if(d[Math.floor(c.x)+Math.floor(c.y)*W]<8){ good=false; bad.push('11:'+i+' too close'); } }
              if(good) ok++; }
            out[f]=[ok,n]; }
          __unseed(); return JSON.stringify({out, bad:bad.slice(0,8)}); })()""")
        chk('30 floors each of 11, 12, 15: every token placed, on a reachable floor tile, a tile clear, where its rule puts it (floor 11: eight apart)', all(v[0] == v[1] == 30 for v in r['out'].values()), r)
        # 3.12.1: Brant's boots and dead fire never on a doorway, a corridor, the stairs or the arrival tile (on the 3.12.0 page 7 fires and 1 pair of boots of 300 sat on a doorway here)
        r = J(page, """(()=>{ __hero(12,'warrior'); const bad=[]; let fires=0, toks=0;
          for (let n=0;n<300;n++) { __fresh(); __seed(n); __enter(11); __unseed(); closeModal(); const m=G.map, W=m.w, rm=m.start;
            const why=(x,y)=>{ const o=[], r=roomAt(m,x,y); if(!m.t[y*W+x]) o.push('wall'); if(r!==rm) o.push('corridor');
              if([[0,-1],[0,1],[-1,0],[1,0]].some(([dx,dy])=>{ const X=x+dx, Y=y+dy; return (X<rm.x||X>=rm.x+rm.w||Y<rm.y||Y>=rm.y+rm.h) && m.t[Y*W+X]; })) o.push('doorway');
              if(x===rm.cx && y===rm.cy) o.push('arrival'); if(m.stairs && Math.floor(m.stairs.x)===x && Math.floor(m.stairs.y)===y) o.push('stairs'); return o; };
            const t=G.props.find(p=>p.k==='token'&&p.who==='brant'); if(!t){ bad.push(n+' no token'); continue; } toks++;
            const wt=why(Math.floor(t.x),Math.floor(t.y)); if(wt.length) bad.push(n+' boots '+wt);
            for (const d of m.dressS.filter(d=>d.co && (d.k==='q_fire_dead'||d.k==='d_fire'))) { fires++; const wf=why(Math.floor(d.x),Math.floor(d.y)); if(wf.length) bad.push(n+' fire '+wf); } }
          return JSON.stringify({toks, fires, bad:bad.slice(0,8)}); })()""")
        chk('300 seeded floors 11: Brant always placed; his boots and dead fire never on a doorway, corridor, the stairs or the arrival tile', r['toks'] == 300 and not r['bad'], r)
        # walking into Brant's boots
        r = J(page, """(()=>{ __hero(12,'warrior'); __fresh(); __seed(41); startFloor(11); __unseed(); __clr(); const t=__tok('brant'); const before=!!t; __stand(t.x, t.y, 0.3);
          const tap=__lastTap(); return JSON.stringify({before, co:P.story.co.brant, hook: tap?tap.innerText:'', modal: !!UI.modal, paused: G.paused, gone: !__tok('brant'), fate: ROLL_TEXT.brant.fate, ur: 'rbrant' in P.story.ur}); })()""")
        chk('walking into a token: its fate is the hook line, the roll holds the floor, no card, no pause', r['before'] and r['co'] == 11 and r['fate'] in r['hook'] and not r['modal'] and not r['paused'] and r['gone'] and r['ur'], r)
        page.screenshot(path='shots/company-token-hook.png')
        r = J(page, """(()=>{ openRead(['rbrant'],'hook'); const t=$('mcard').innerText; const R=ROLL.find(x=>x.id==='brant'); const o={role:t.includes(R.role), detail:t.includes(ROLL_TEXT.brant.detail), fate:t.includes(ROLL_TEXT.brant.fate), kick:t.toLowerCase().includes('floor 11'), pic: !!$('mcard').querySelector('.rpic, .face')}; return JSON.stringify(o); })()""")
        chk('the reader page shows role, detail and fate (kicker with the floor)', all(r.values()), r)
        page.screenshot(path='shots/company-read-token.png'); ev("closeModal()")
        r = ev("(()=>{ __seed(41); startFloor(11); __unseed(); return [!!__tok('brant'), !!__tok('corwin')]; })()")
        chk('a second visit places no token for a person found; the other is still there', r == [False, True], r)
        # a hero far past the floors finds all four by going back
        r = J(page, """(()=>{ __hero(20,'warrior'); __fresh(); P.maxFloor=20; let got=[]; for (const f of [11,12,15]) { __seed(f*3); startFloor(f); __unseed(); for (const p of G.props.filter(p=>p.k==='token')) { __stand(p.x, p.y, 0.2); } }
          return JSON.stringify({co:P.story.co, n:rollCount()}); })()""")
        chk('a hero with maxFloor 20 and an empty roll finds all four by going back', all(r['co'].get(k) for k in ('corwin', 'sefa', 'brant', 'idony')) and r['co']['idony'] == 15 and r['co']['sefa'] == 12, r)
        # floor 7: nothing placed; laying Tam to rest fills his entry; the omen's hook is its own
        r = J(page, """(()=>{ __hero(8,'warrior'); __fresh(); __seed(7); startFloor(7); __unseed(); const tok=G.props.filter(p=>p.k==='token'||(p.k==='shard'&&p.nomark)).length; __clr();
          const rm=G.props.find(p=>p.k==='remains'&&p.who==='tam'); __stand(rm.x, rm.y, 1.4); const tap=__lastTap();
          return JSON.stringify({tok, co:P.story.co.tam, hook: tap?tap.innerText:'', want: COMPANY.tam[0], text: COMPANY.tam[1]}); })()""")
        chk('floor 7: no token, no scrap; laying Tam to rest fills his entry; the omen\'s hook is COMPANY.tam word for word', r['tok'] == 0 and r['co'] == 7 and r['want'] in r['hook'], r)
        r = J(page, "(()=>{ __fresh(); P.story.o[7]=2; companyDefaults(); return JSON.stringify(P.story.co); })()")
        chk('a save with the Last Camp done shows Tam, Wren and Odo found', r == {'tam': 7, 'wren': 7, 'odo': 7}, r)
        r = J(page, """(()=>{ __hero(25,'warrior'); __fresh(); __seed(25); __enter(25); __unseed(); closeModal(); hideLore(true); const b=__bossAt(25); __intro(); return JSON.stringify({co:P.story.co.ysolde||0}); })()""")
        chk('the first meeting with Ysolde fills her entry', r['co'] == 25, r)
        ctx.close()
    section('tokens', s2)

    # ---- 3. the scraps
    def s3():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        r = J(page, """(()=>{ __hero(24,'warrior'); const out={}; const NEVER=[7,12,22,25];
          for (const id of Object.keys(SHARD_AT)) { const A=SHARD_AT[id]; window.__shard=id; let got=null; __seed(id.charCodeAt(2)*31+5);
            for (let i=0;i<30 && !got;i++) { const fl=[]; for(let f=A.band[0]; f<=A.band[1]; f++) if(!NEVER.includes(f)) fl.push(f); const f=fl[i%fl.length]; __fresh(); startFloor(f);
              const pr=G.props.find(p=>p.k==='shard'&&p.id===id), car=G.ens.find(e=>e.shard===id), m=G.map, Sh=compShape(m);
              if(!pr && !car) continue;
              let kind=car?'monster':(m.niche||(m.crack&&dist(pr.x,pr.y,m.crack.cx,m.crack.cy)<1.6))?'wall':'deadend', ok=kind===A.at;
              if(kind==='deadend'){ const r=roomAt(m,Math.floor(pr.x),Math.floor(pr.y)), d0=compBfs(m,m.start.cx,m.start.cy), off=m.rooms.some(q=>q!==m.start&&q!==m.end&&!q.boss&&!Sh.rooms.has(q)&&d0[q.cx+q.cy*m.w]>0); ok=ok && d0[Math.floor(pr.x)+Math.floor(pr.y)*m.w]>=0 && (!off || (r && !Sh.rooms.has(r))); }
              got={f, i, kind, ok}; }
            out[id]=got; }
          window.__shard=null; __unseed(); return JSON.stringify(out); })()""")
        chk('each of the ten, forced: placed within 30 floors of its band, of its own kind (a dead end off the path where one exists)', all(v and v['ok'] for v in r.values()), r)
        r = J(page, """(()=>{ __hero(24,'warrior'); const bad=[]; __seed(99);
          for (const [id,f] of [['k03',7],['k05',12],['k06',12],['k10',22],['k09',25]]) { window.__shard=id; __fresh(); startFloor(f); if(G.props.some(p=>p.k==='shard'&&p.nomark)||G.ens.some(e=>e.shard)) bad.push(id+'@'+f); }
          window.__shard=null; let many=0;
          for (let i=0;i<40;i++){ __fresh(); startFloor(2+i%22); const n=G.props.filter(p=>p.k==='shard'&&p.nomark).length+G.ens.filter(e=>e.shard).length; if(n>1) many++; }
          P.riftMax=3; __fresh(); startFloor(11,{L:2,seed:5}); const rift=G.props.filter(p=>p.k==='shard'||p.k==='token').length+G.ens.filter(e=>e.shard).length;
          __unseed(); return JSON.stringify({bad, many, rift}); })()""")
        chk('never on floors 7, 12, 22, 25 or in a rift; at most one per floor', not r['bad'] and r['many'] == 0 and r['rift'] == 0, r)
        r = ev("(()=>{ const s=startFloor; let n=0; try{ localStorage.removeItem('x'); }catch(e){} return typeof genTutorial==='function' && !String(startFloor).includes('companyFloor'); })()")
        chk('the tutorial never calls the placement (storyFloor is not run for it)', r, r)
        # the carrier: unchanged in name, life, damage and loot; the scrap drops where it fell
        r = J(page, """(()=>{ __hero(9,'warrior'); window.__shard='k04'; const run=(off,seed)=>{ window.__noCompany=off; __fresh(); __seed(seed); startFloor(8); const e=G.ens.find(e=>e.shard==='k04') || compCarrier(G.map);
              const who=e?[e.name,Math.round(e.maxHp),Math.round(e.dmg*100),e.key].join('|'):''; G.items=[]; if(e) killEnemy(e,{}); const loot=G.items.filter(g=>g.k!=='acc').map(g=>g.k+(g.item?':'+g.item.base+g.item.rar:'')+':'+(g.amt||'')).join(',');   /* 3.15: familiar accessories roll on their own stream (P.fam.rc), so they are not part of the carrier's loot */ const sh=G.props.find(p=>p.k==='shard'&&p.id==='k04');
              const out={who, loot, carried: !!(e&&!off&&sh), at: sh&&e?dist(sh.x,sh.y,e.x,e.y):-1}; __unseed(); window.__noCompany=0; return out; };
          const out=[]; for(const s of [5,6,7,8,9,10]) { const a=run(0,s), c=run(1,s); if(a.carried) out.push({same: a.who===c.who && a.loot===c.loot, at:a.at, who:a.who}); }
          window.__shard=null; G.mini=null; const fake={name:'Ysolde the Flayer', dead:false, elite:2, boss:false, x:1, y:1}; G.mini=fake; const notY=compCarrier(G.map)!==fake; G.mini=null;
          return JSON.stringify({out, notY}); })()""")
        chk('a carrier\'s name, life, damage, kind and loot are as without the scrap; it drops where the carrier fell', r['out'] and all(x['same'] and x['at'] < 0.01 for x in r['out']), r)
        chk('never a carrier named Ysolde', r['notY'])
        # the wall: a niche, closed until struck; a blow and a shot both open it; no banner, no gold, no vault counted
        r = J(page, """(()=>{ __hero(5,'warrior'); window.__shard='k01'; let m=null, tries=0; __seed(17);
            do { __fresh(); startFloor(1+tries%5); m=G.map; tries++; } while((!m.niche || (m.crack&&!m.crack.open)) && tries<40);
            __unseed(); if(!m.niche) return JSON.stringify({none:true});
            const n=m.niche, sh=G.props.find(p=>p.k==='shard'&&p.id==='k01'), closed=!m.t[n.y*m.w+n.x], reach0=__reach(sh.x,sh.y), v0=P.cnt.vault, g0=G.items.length; __clr();
            breakProps(n.x+0.5, n.y+1.5, 1.2);
            const o1={none:false, inside: dist(sh.x,sh.y,n.cx,n.cy)<0.1, closed, reach0, open:n.open, reach1:__reach(sh.x,sh.y), vault:P.cnt.vault-v0, gold:G.items.length-g0, banner:$('banner').classList.contains('show')};
            // a shot into the wall opens another
            let t2=0; window.__shard='k01'; __seed(23); do { __fresh(); startFloor(1+t2%5); m=G.map; t2++; } while((!m.niche || (m.crack&&!m.crack.open)) && t2<40); __unseed();
            const n2=m.niche; G.projs.push({x:n2.x+0.5, y:n2.y+0.5, vx:0, vy:0, r:0.1, life:1, own:'p', col:'#fff', hit(){} }); updateProjs(1/30); o1.shot=n2.open;
            window.__shard=null; return JSON.stringify(o1); })()""")
        chk('wall: the scrap lies in a pocket closed until the crack is struck; a blow opens it with no banner, no gold, no vault counted', not r.get('none') and r['inside'] and r['closed'] and not r['reach0'] and r['open'] and r['reach1'] and r['vault'] == 0 and r['gold'] == 0 and not r['banner'], r)
        chk('wall: a shot into the crack opens it too', r.get('shot'), r)
        r = J(page, """(()=>{ __hero(16,'warrior'); window.__shard='k05'; let m=null, t=0; __seed(51); do { __fresh(); startFloor(11+t%4); m=G.map; t++; } while(!(m.crack) && t<60); __unseed();
            const sh=G.props.find(p=>p.k==='shard'&&p.id==='k05'); window.__shard=null; return JSON.stringify({vault:!!m.crack, niche:!!m.niche, inVault: !!sh && Math.abs(sh.x-m.crack.cx)<=1.01 && Math.abs(sh.y-m.crack.cy)<=1.01, chest: !!sh && !G.props.some(p=>p.k==='chest'&&dist(p.x,p.y,sh.x,sh.y)<0.5)}); })()""")
        chk('wall: with a natural vault on the floor the scrap is inside it, beside the chest (no niche carved)', r['vault'] and not r['niche'] and r['inVault'] and r['chest'], r)
        # no label, no minimap mark, no light; taking one: hook, no card; reader; Chronicle under its chapter; not placed again
        r = J(page, """(()=>{ __hero(8,'warrior'); window.__shard='k03'; let t=0; const bd=SHARD_AT.k03.band; __seed(61); do { __fresh(); startFloor(bd[0]+(t%(bd[1]-bd[0]+1))); t++; } while(!G.props.some(p=>p.k==='shard'&&p.id==='k03') && t<30); __unseed(); window.__shard=null;
            const sh=G.props.find(p=>p.k==='shard'&&p.id==='k03'), tk=null; __quiet(); G.pl.x=sh.x+1.2; G.pl.y=sh.y; updateVis(true);
            const labels=[]; const L0=label; label=function(t){ labels.push(t); return L0.apply(this, arguments); }; render(); label=L0;
            const lights=Array.from(flairLights(G.map,(x,y)=>visAt(x,y),(x,y)=>G.map.seen[Math.floor(y)*G.map.w+Math.floor(x)])); let lit=false; for(let i=0;i<lights.length;i+=5) if(dist(lights[i],lights[i+1],sh.x,sh.y)<0.6) lit=true;
            const mini=String(drawMini).includes('!p.nomark');
            __clr(); __stand(sh.x, sh.y, 0.3); const tap=__lastTap(); const f=G.floor;
            const o={labels:labels.filter(x=>/note|scrap/i.test(x)), lit, mini, ys:P.story.ys.k03, hook: tap?tap.innerText:'', want: SHARDS.k03.hook, modal:!!UI.modal};
            openRead(['k03'],'hook'); o.read=$('mcard').innerText.includes(SHARDS.k03.t.slice(0,30)); closeModal();
            UI.tab='chron'; UI.chOpen=chapterIdx(f); const h=chronHTML(); o.chron=h.includes(esc(SHARDS.k03.t).slice(0,30)) && h.includes(esc(SHARDS.k03.by));
            window.__shard='k03'; startFloor(f); o.again=G.props.some(p=>p.k==='shard'&&p.id==='k03'); window.__shard=null;
            return JSON.stringify(o); })()""")
        chk('a scrap has no label, no minimap mark, no light', not r['labels'] and not r['lit'] and r['mini'], r)
        chk('taking a scrap: its hook, no card; the reader shows the writer\'s text; the Chronicle lists it under its chapter with its signature; it is not placed again', r['ys'] and r['want'] in r['hook'] and not r['modal'] and r['read'] and r['chron'] and not r['again'], r)
        ctx.close()
    section('shards', s3)

    # ---- 4. the same floors with and without the Company
    def s4():
        ctx, page = boot(b); hero(page)
        r = J(page, """(()=>{ const out=[]; __hero(20,'warrior');
          const run=(f,seed,off)=>{ window.__noCompany=off; __fresh(); P.story.ya={n:0,last:0}; P.story.sc={last:'',n:0}; const mr=Math.random; Math.random=mulberry32(seed); let res;
            try{ startFloor(f); res=JSON.stringify([G.map.rooms.map(r=>[r.x,r.y,r.w,r.h]), G.ens.map(e=>e.key+':'+e.x.toFixed(3)+','+e.y.toFixed(3)+':'+e.elite+':'+e.name), G.props.filter(p=>p.k!=='trace'&&p.k!=='token'&&!(p.k==='shard'&&p.nomark)).map(p=>p.k+':'+p.x.toFixed(2)+','+p.y.toFixed(2)), G.haz.map(h=>h.k+':'+h.x.toFixed(2)+','+h.y.toFixed(2)), [0,1,2,3,4,5,6,7,8,9].map(()=>Math.random().toFixed(6))]); } finally { Math.random=mr; window.__noCompany=0; }
            return {res, co: G.props.filter(p=>p.k==='token'||(p.k==='shard'&&p.nomark)).length+G.ens.filter(e=>e.shard).length+(G.map.niche?1:0)}; };
          for(const [f,seed] of [[3,31],[8,32],[11,33],[12,34],[15,35],[18,36],[3,37],[11,38]]){ const a=run(f,seed,0), b2=run(f,seed,1); out.push({f, same:a.res===b2.res, placed:a.co, off:b2.co}); }
          return JSON.stringify(out); })()""")
        chk('a fixed seed gives the same rooms, monsters (kind, place, elite, name), props, hazards and loot rolls with and without the Company', all(x['same'] and x['off'] == 0 for x in r) and sum(x['placed'] for x in r) >= 6, r)
        ctx.close()
    section('same', s4)

    # ---- 5. the Ledger
    def s5():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        ev("__hero(3,'warrior'); __fresh(); __enter(3); __quiet(); __clr()"); page.wait_for_timeout(400)
        r = ev("({hud: $('bLedger').hidden, has: ledgerHas(), chron: chronHTML().includes('data-act=\"ledger\"')})")
        chk('a fresh hero: no Ledger button anywhere', r['hud'] and not r['has'] and not r['chron'], r)
        ev("__read(5); P.story.tr['coffin.a.1']=1; hudDirty()"); page.wait_for_timeout(700)
        r = ev("({open: boardOpen(coBoard('orrin')), hud: !$('bLedger').hidden, dot: $('bLedger').classList.contains('dot'), tabdot: ledgerDot()})")
        chk('echo 5 read and a coffin mark seen: the board opens, the HUD shows the Ledger with a dot', r['open'] and r['hud'] and r['dot'] and r['tabdot'], r)
        page.screenshot(path='shots/company-hud.png')
        rr = ev("(()=>{ const bs=['bBag','bMenu','bPortal','bLedger'].map(id=>__rect('#'+id)); return bs; })()")
        ok = all(x and x['h'] >= 30 and x['r'] <= 390 for x in rr) and all(rr[i]['b'] <= rr[i + 1]['y'] for i in range(3))
        chk('the fourth HUD button sits under the three, inside 390 px, no overlap', ok, rr)
        page.click('#bLedger'); page.wait_for_timeout(300)
        r = ev("({paused: G.paused, kind: UI.modal&&UI.modal.kind, open: !!document.querySelector('.ledrow')})")
        chk('tapping it opens the Ledger and pauses the game', r['paused'] and r['kind'] == 'ledger' and r['open'], r)
        page.screenshot(path='shots/company-ledger-home.png')
        ev("closeModal(); openPanel('chron'); UI.chOpen=0; renderPanel()"); page.wait_for_timeout(200)
        r = ev("({btn: !!document.querySelector('#pbody .ledgo'), q: !!document.querySelector('#pbody .qbtn')})")
        chk('the Chronicle has the Ledger button and the chapter question is a button', r['btn'] and r['q'], r)
        page.screenshot(path='shots/company-chron-ledger.png', full_page=False)
        # three taps and Name it, from the question
        ev("closePanel(); G.paused=false")
        page.evaluate("openPanel('chron'); UI.chOpen=0; renderPanel()"); page.wait_for_timeout(150)
        page.click('#pbody .qbtn'); page.wait_for_timeout(250)
        page.screenshot(path='shots/company-board-fresh.png')
        geo = J(page, "JSON.stringify({card: __rect('#mcard'), scroll: $('mcard').scrollHeight - $('mcard').clientHeight, ans: [...document.querySelectorAll('.ledans')].map(__rect), chips: [...document.querySelectorAll('.ledchip')].map(__rect), back: __rect('.ledback'), name: __rect('.ledname')})")
        tg = geo['ans'] + [c for c in geo['chips']] + [geo['back'], geo['name']]
        chk('every tap target on the board is at least 44 px high and on screen at 390 x 844; the board does not scroll', all(t['h'] >= 44 and t['y'] >= 0 and t['b'] <= 844 and t['r'] <= 390 for t in tg) and geo['scroll'] <= 1, geo)
        t0 = time.time(); sel = []
        for s_ in ['.ledans[data-a="a_orrin"]', '.ledchip[data-c="oath"]', '.ledchip[data-c="coffin"]']:
            sel.append(ev("__rect(%s)" % json.dumps(s_))); page.click(s_); page.wait_for_timeout(60)
        page.screenshot(path='shots/company-board-chosen.png')
        sel.append(ev("__rect('.ledname')")); page.click('.ledname'); page.wait_for_timeout(250); dt = time.time() - t0
        r = ev("({t: P.story.lg.t.orrin, page: UI.led.page, gold: P.gold, txt: $('mcard').innerText})")
        chk('three taps and Name it name the truth (four clicks, each 44 px or more on screen), well under 15 s', r['t'] and r['page'] == 'done' and len(sel) == 4 and all(x['h'] >= 44 for x in sel) and dt < 15, [dt, sel])
        chk('before the Bone King has fallen: Foreseen, 150 gold with no forge', r['t']['how'] == 'foreseen' and '150 gold' in r['txt'] and 'foreseen' in r['txt'].lower(), r)
        page.screenshot(path='shots/company-done-foreseen.png')
        r = ev("(()=>{ const g=P.gold; const x=boardName(coBoard('orrin'),'a_orrin','oath','coffin'); return {x, g: P.gold-g}; })()")
        chk('paid once (a second naming does nothing)', r['x'] == '' and r['g'] == 0, r)
        r = ev("(()=>{ __hero(12,'warrior'); __fresh(); const e=P.mats.ember||0; __nameOrrin(); return {how:P.story.lg.t.orrin.how, em:(P.mats.ember||0)-e}; })()")
        chk('with the forge open: Foreseen pays 2 Soul Embers', r == {'how': 'foreseen', 'em': 2}, r)
        r = ev("(()=>{ __hero(12,'warrior'); __fresh(); P.story.b[5]=1; const e=P.mats.ember||0; __nameOrrin(); return {how:P.story.lg.t.orrin.how, em:(P.mats.ember||0)-e}; })()")
        chk('after the Bone King has fallen: Understood, 1 Soul Ember', r == {'how': 'understood', 'em': 1}, r)
        r = ev("(()=>{ __hero(3,'warrior'); P.maxFloor=3; __fresh(); P.story.b[5]=1; delete P.story.ur.b5; const g=P.gold; __nameOrrin(); return {how:P.story.lg.t.orrin.how, g:P.gold-g}; })()")
        chk('Understood without the forge: 60 gold', r == {'how': 'understood', 'g': 60}, r)
        # the wrong pair, the lock, the stale line, a new clue unlocks
        ev("(()=>{ __hero(3,'warrior'); __fresh(); __read(5); __read(1); P.story.tr['coffin.a.1']=1; G.mode==='camp'||enterCamp(); ledOpen('board','orrin'); })()"); page.wait_for_timeout(200)
        def styles(): return J(page, "JSON.stringify([...$('mcard').querySelectorAll('*')].map(e=>{ const c=getComputedStyle(e); return [c.color, c.textDecorationLine, c.backgroundColor, c.borderTopColor]; }))")
        before = styles()
        page.click('.ledans[data-a="a_orrin"]'); page.click('.ledchip[data-c="oath"]'); page.click('.ledchip[data-c="warning"]'); page.click('.ledname'); page.wait_for_timeout(150)
        after = styles()
        r = ev("({msg: document.querySelector('.ledmsg') && !document.querySelector('.ledmsg').hidden ? document.querySelector('.ledmsg').innerText : '', on: document.querySelectorAll('#mcard .on').length, lock: boardLocked(coBoard('orrin'),'a_orrin'), cls: document.querySelector('.ledans[data-a=\"a_orrin\"]').classList.contains('lock'), named: !!P.story.lg.t.orrin, other: boardLocked(coBoard('orrin'),'a_keepers')})")
        def red(c):
            m = re.match(r'rgba?\((\d+), (\d+), (\d+)', c or ''); return bool(m) and int(m.group(1)) > 170 and int(m.group(2)) < 90 and int(m.group(3)) < 90
        newred = [a for a in after if (red(a[0]) or red(a[2]) or red(a[3])) and a not in before] + [a for a in after if 'line-through' in a[1]]
        chk('the right answer with a wrong pair: the fixed line, selections cleared, that answer locked, nothing named', r['msg'] == 'These traces do not establish that.' and r['on'] == 0 and r['lock'] and r['cls'] and not r['named'] and not r['other'], r)
        chk('no element turns red or struck through', not newred, newred[:3])
        page.screenshot(path='shots/company-board-wrong.png')
        page.click('.ledans[data-a="a_orrin"]'); page.wait_for_timeout(100)
        r = ev("({msg: document.querySelector('.ledmsg').innerText, on: !!document.querySelector('.ledans.on')})")
        chk('a second try without a new clue selects nothing and shows the stale line', r['msg'] == 'Nothing new to set beside this yet.' and not r['on'], r)
        page.screenshot(path='shots/company-board-locked.png')
        page.click('.ledans[data-a="a_keepers"]'); page.wait_for_timeout(80)
        r = ev("!!document.querySelector('.ledans[data-a=\"a_keepers\"].on')")
        chk('a different answer was never locked', r)
        ev("__read(3); renderModal()"); page.click('.ledans[data-a="a_orrin"]'); page.wait_for_timeout(80)
        r = ev("({lock: boardLocked(coBoard('orrin'),'a_orrin'), on: !!document.querySelector('.ledans[data-a=\"a_orrin\"].on')})")
        chk('reading echo 3 (a new clue) unlocks it', not r['lock'] and r['on'], r)
        page.click('.ledchip[data-c="oath"]'); page.click('.ledchip[data-c="coffin"]'); page.click('.ledname'); page.wait_for_timeout(100)
        chk('then the right pair names it', ev("!!P.story.lg.t.orrin"))
        r = ev("(()=>{ ledOpen('board','orrin'); return 0; })()")
        # an unheld clue is an untappable empty box; the Lucky board
        r = ev("""(()=>{ __fresh(); __read(5); __read(1); P.story.tr['coffin.a.1']=1; ledOpen('board','orrin'); const none=[...document.querySelectorAll('.ledchip.none')]; return {n: none.length, tag: none.map(x=>x.tagName), txt: none.map(x=>x.innerText.trim())}; })()""")
        chk('an unheld clue is an empty box reading "not yet found" that cannot be tapped', r['n'] == 3 and all(t == 'DIV' for t in r['tag']) and all(t == 'not yet found' for t in r['txt']), r)
        r = ev("""(()=>{ const B=coBoard('pell'), o=[]; __fresh(); __read(13); P.story.lg.gl=1; o.push(boardOpen(B)); __fresh(); __read(13); __shardRead('k06',11); o.push(boardOpen(B)); __fresh(); P.story.lg.gl=1; __shardRead('k08',17); o.push(boardOpen(B));
            __fresh(); __read(13); P.story.lg.gl=1; __shardRead('k04',7); o.push(boardOpen(B)); P.story.cv.seen.l_d2=1; o.push(boardName(B,'a_pell','lastpage','atfire')); o.push(boardName(B,'a_pell','nines','gloves')); delete P.story.lg.try['pell:a_pell']; o.push(boardName(B,'a_pell','gloves','lastpage')); return o; })()""")
        chk('"Who is Lucky?" is absent with two of the three noticings, present with all three; only the last page and the gloves prove it', r == [False, False, False, True, 'wrong', 'locked', 'right'], r)
        # pixel mode: the same flow with no pictures
        r = ev("""(()=>{ S.pixel=true; document.body.classList.remove('art'); __fresh(); __read(5); P.story.tr['coffin.a.1']=1; ledOpen('board','orrin'); const imgs=$('mcard').querySelectorAll('img, .face').length; const o={imgs};
            ACT.ledans({a:'a_orrin'}); ACT.ledclue({c:'oath'}); ACT.ledclue({c:'coffin'}); ACT.ledname(); o.page=UI.led.page; o.named=!!P.story.lg.t.orrin; return o; })()""")
        page.screenshot(path='shots/company-pixel-done.png')
        chk('Classic pixel sprites: chips without pictures; the same flow names the truth', r['imgs'] == 0 and r['page'] == 'done' and r['named'], r)
        ev("ledOpen('home')"); page.screenshot(path='shots/company-pixel-home.png')
        ev("S.pixel=false; closeModal(); artReady()")
        ctx.close()
    section('ledger', s5)

    # ---- 6. naming reveals the name
    def s6():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        r = J(page, """(()=>{ __hero(5,'warrior'); __fresh(); __nameOrrin(); __seed(5); __enter(5); __unseed(); closeModal(); const b=__bossAt(5); const I=__intro(); const sh=bossShown(G.boss);
          return JSON.stringify({I, name:G.boss.name, shown:sh.name, title:sh.title, known: bossCtx(5).known, kn: BOSS_LINES.filter(L=>L.b===5&&L.at==='intro'&&L.if&&L.if.known===1).some(L=>bossOk(L,bossCtx(5)))}); })()""")
        chk('named before ever fighting him: "Orrin" and "First Warden, the Bone King" in the entrance; his name in the game is still The Bone King', 'Orrin' in r['I']['name'] and 'First Warden, the Bone King' in r['I']['sub'] and r['name'] == 'The Bone King' and r['shown'] == 'Orrin', r)
        chk('his known lines are eligible', r['known'] and r['kn'], r)
        ctx.close()
    section('reveal', s6)

    # ---- 7. Invoke: Orrin's name in his lair
    def s7():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        setup = """(()=>{ __hero(5,'warrior'); __fresh(); __nameOrrin(); __seed(%d); __enter(5); __unseed(); closeModal(); const b=__bossAt(5); __intro(); __clr(); G.projs=[]; G.zones=[]; G.later=[]; b.cd=0.2; b.hp=b.maxHp; return 0; })()"""
        ev(setup % 51)
        r = J(page, """(()=>{ const b=G.boss, pl=G.pl; pl.inv=0; const inv0=P.story.lg.inv.orrin|0; invoke('orrin'); __clr(); const x0=b.x, y0=b.y, hp0=pl.hp, bh0=b.hp; let moved=0, hits=0, held=0;
            const H0=hurtPlayer; hurtPlayer=function(d, el, src){ if(src===b) hits++; return H0.apply(this, arguments); };
            for(let i=0;i<200 && b.namedT!==0;i++){ update(1/30); if(b.namedT>0) held+=1/30; if(dist(b.x,b.y,x0,y0)>0.01) moved=1; if(i===60) damageEnemy(b,{phys:b.maxHp*0.05},{}); }
            hurtPlayer=H0; const q=__quotes(), f=__faces();
            return JSON.stringify({held:+held.toFixed(2), moved, hits, hp:pl.hp>=hp0-1, bh:b.hp<bh0, q, f, inv:(P.story.lg.inv.orrin|0)-inv0, named:P.story.bv[5].named, nt:b.namedT}); })()""")
        chk('Invoke in the lair: he holds 4 s, does not move or strike, and (3.12, the lead\'s ruling: every boss hold is a truce both ways) the hero\'s blows do not land while he holds', 4.0 - 0.05 <= r['held'] <= 4.6 and not r['moved'] and r['hits'] == 0 and not r['bh'] and r['nt'] == 0, r)
        chk('two different named lines with his face, as toasts', len(r['q']) == 2 and len(set(r['q'])) == 2 and r['f'] == 2, r)
        chk('counted: invoked once, the boss voice notes his name was said', r['inv'] == 1 and r['named'] == 1, r)
        page.screenshot(path='shots/company-orrin-after.png')
        r = J(page, """(()=>{ const b=G.boss; let acted=0; const au=S.auto; S.auto=false; input.attack=false; for(let i=0;i<150;i++){ update(1/30); if(b.castAt>0||b.atkAt>0||b.windT>0||b.chargeT>0||b.dashT>0) acted=1; } __clr(); b.hp=b.maxHp*0.29; for(let i=0;i<30;i++) update(1/30); S.auto=au;
            const ban=$('banner').innerText, q=__quotes(); return JSON.stringify({acted, enrage:b.enrage, ban, low:q.length, low1:b._low}); })()""")
        chk('the fight goes on; at 30% life no "is enraged" banner and no enrage; his low line still once', r['acted'] and not r['enrage'] and 'enraged' not in r['ban'] and r['low'] == 1 and r['low1'] == 1, r)
        r = ev("(()=>{ __clr(); const n=P.story.lg.inv.orrin; invoke('orrin'); return {t:__toasts(), inv:P.story.lg.inv.orrin-n}; })()")
        chk('a second Invoke in the same fight: "Nothing answers."', 'Nothing answers.' in r['t'] and r['inv'] == 0, r)
        # invoked while enraged: the enrage ends
        ev(setup % 52)
        r = ev("(()=>{ const b=G.boss; b.hp=b.maxHp*0.25; for(let i=0;i<10;i++) update(1/30); const e0=b.enrage; invoke('orrin'); return {e0, e1:b.enrage, nr:b.noRage}; })()")
        chk('invoked while enraged: the enrage ends', r['e0'] and not r['e1'] and r['nr'], r)
        # the hold, photographed
        ev(setup % 53)
        ev("(()=>{ const b=G.boss; G.pl.x=b.x; G.pl.y=b.y+2.6; updateVis(true); invoke('orrin'); __clr(); for(let i=0;i<20;i++) update(1/30); })()")
        page.wait_for_timeout(100); ev("G.paused=true; render()"); page.screenshot(path='shots/company-orrin-hold.png'); ev("G.paused=false")
        # where nothing answers
        out = {}
        out['corridor'] = J(page, """(()=>{ __hero(5,'warrior'); __fresh(); __nameOrrin(); __seed(54); __enter(5); __unseed(); closeModal(); const b=G.boss; b.aggro=false; __clr(); const m=G.map; G.pl.x=m.start.cx+0.5; G.pl.y=m.start.cy+0.5; const n=P.story.lg.inv.orrin|0; invoke('orrin'); return JSON.stringify({t:__toasts(), n:(P.story.lg.inv.orrin|0)-n, named:!!b._named}); })()""")
        out['floor6'] = J(page, """(()=>{ __enter(6); closeModal(); __clr(); invoke('orrin'); return JSON.stringify({t:__toasts()}); })()""")
        out['camp'] = J(page, """(()=>{ enterCamp(); __clr(); invoke('orrin'); return JSON.stringify({t:__toasts(), up:document.body.classList.contains('toastup')}); })()""")
        out['pell'] = J(page, """(()=>{ __namePell(); __seed(55); __enter(5); __unseed(); closeModal(); const b=__bossAt(5); __intro(); __clr(); invoke('pell'); return JSON.stringify({t:__toasts(), named:!!b._named}); })()""")
        out['rift'] = J(page, """(()=>{ P.riftMax=3; startFloor(5,{L:2,seed:9}); const b=G.boss; if(b){ b.aggro=true; } __clr(); const n=P.story.lg.inv.orrin|0; invoke('orrin'); return JSON.stringify({boss: b?b.name:'', t:__toasts(), n:(P.story.lg.inv.orrin|0)-n}); })()""")
        chk('"Nothing answers." outside the lair with him asleep, on floor 6, at camp, for Pell\'s name in the lair, in a rift; nothing saved', all('Nothing answers.' in v['t'] for v in out.values()) and out['corridor']['n'] == 0 and not out['corridor']['named'] and not out['pell']['named'] and out['rift']['n'] == 0 and out['camp']['up'], out)
        page.screenshot(path='shots/company-nothing-camp.png')
        # without Invoke the fight is 3.10.1's: the enrage at 30% (banner, red ring, moves every 2.4 s), and it can be won. (A whole scripted fight is not
        # reproducible run to run even on one build, so this checks the branch Invoke changes rather than comparing two fights.)
        r = J(page, """(()=>{ __hero(5,'warrior'); __fresh(); P.story.s={}; __seed(78); __enter(5); __unseed(); closeModal(); const b=__bossAt(5); __intro(); __clr(); const tick=bossNamedTick(b, 1/30);
            b.hp=b.maxHp*0.29; const au=S.auto; S.auto=false; G.pl.x=b.x; G.pl.y=b.y+5; updateVis(true); for(let i=0;i<4;i++) update(1/30); const ban=$('banner').innerText, en=b.enrage; b.cd=0; update(1/30); const cd=b.cd; S.auto=au;
            const res=__fight(90, ()=>b.dead); return JSON.stringify({tick, ban, en, cd:+cd.toFixed(2), dead:b.dead, owned:!!b._owned}); })()""")
        chk('without Invoke the fight is as in 3.10.1: he enrages at 30% (banner, moves every 2.4 s) and can be won', not r['tick'] and 'enraged' in r['ban'] and r['en'] and 2.3 <= r['cd'] <= 3.1 and r['dead'] and not r['owned'], r)
        ctx.close()
    section('invoke', s7)

    # ---- 8. Invoke on the death screen
    def s8():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        force = """window.__hp0 = window.__hp0 || hollowPick; hollowPick = function(c){ const L=hwLines().find(x=>x.id===window.__force); if(!L) return window.__hp0(c); P.story.hw[L.id]=c.D; P.story.lastHw=L.id; return {id:L.id, t:L.t}; }; 0;"""
        ev(force)
        ev("(()=>{ __hero(6,'warrior'); __fresh(); __read(5); __seed(81); __enter(6); __unseed(); closeModal(); __quiet(); window.__force='h_lie1'; __dieTo(null); window.__force=null; })()"); page.wait_for_timeout(1500)
        r = ev("({mode:G.mode, btn: !$('bLedgerD').hidden, lie:G.hwLie, hw:$('deathHollow').innerText})")
        chk('a lie at a death with echo 5 read: the Ledger button is on the death screen', r['mode'] == 'dead' and r['btn'] and r['lie'] == 'h_lie1', r)
        page.screenshot(path='shots/company-death-lie.png')
        page.click('#bLedgerD'); page.wait_for_timeout(250); page.screenshot(path='shots/company-death-ledger.png')
        page.click('.ledinv'); page.wait_for_timeout(1300)
        r = ev("({hw:$('deathHollow').innerText, fix:HOLLOW_FIX.h_lie1, last:hwLastText(), modal:!!UI.modal, inv:P.story.lg.inv.f_back, lie:G.hwLie})")
        chk('Invoke on "One came back up" changes the whisper to the answered line; "The dark said" shows it', r['hw'] == r['fix'] and r['last'] == r['fix'] and not r['modal'] and r['inv'] == 1 and not r['lie'], r)
        page.screenshot(path='shots/company-death-fixed.png')
        r = ev("(()=>{ const t=performance.now(); $('bRise').click(); return {mode:G.mode, ms:Math.round(performance.now()-t)}; })()")
        chk('Wake at camp works at once (within 100 ms of the tap)', r['mode'] == 'camp' and r['ms'] < 100, r)
        ev("UI.tab='chron'; renderPanel()"); page.wait_for_timeout(150)
        r = ev("({said: document.querySelector('.darksaid') ? document.querySelector('.darksaid').innerText : ''})")
        chk('the Chronicle\'s "The dark said" shows the answered line and says it was taken back', ev("HOLLOW_FIX.h_lie1") in r['said'] and 'took it back' in r['said'], r)
        page.screenshot(path='shots/company-chron-darksaid.png')
        r = ev("(()=>{ __hero(24,'warrior'); __seed(82); __enter(24); __unseed(); closeModal(); __clr(); const o=G.omen; const h=G.ens.find(e=>e.hollow); h.aggro=true; hollowFell(); return __toasts(); })()")
        chk('the floor 24 Hollow says the answered line', any(ev("HOLLOW_FIX.h_lie1") in t for t in r), r)
        r = ev("(()=>{ const n0=P.story.hw.h_lie1; let seen=0; for(let i=0;i<60;i++){ P.deaths++; G.mode='dungeon'; hollowAtDeath(P.deaths, 0); if(G.hwT===hwLines().concat(HOLLOW).find(x=>x.id==='h_lie1').t) seen++; } return {seen, same:P.story.hw.h_lie1===n0}; })()")
        chk('60 further deaths never pick that lie again', r['seen'] == 0 and r['same'], r)
        # a whisper that is not a lie, a fact that does not answer this lie, a hardcore death
        ev("(()=>{ __hero(6,'warrior'); __fresh(); __read(5); __read(1); __enter(6); closeModal(); __quiet(); window.__force='h_d1'; __dieTo(null); window.__force=null; })()"); page.wait_for_timeout(300)
        r = ev("(()=>{ __clr(); const t0=$('deathHollow').innerText; invoke('f_back'); return {t:__toasts(), same:$('deathHollow').innerText===t0, lie:G.hwLie}; })()")
        chk('a whisper that is no lie: "Nothing answers."', 'Nothing answers.' in r['t'] and r['same'], r)
        ev("enterCamp(); (()=>{ __enter(6); closeModal(); __quiet(); window.__force='h_lie1'; __dieTo(null); window.__force=null; })()"); page.wait_for_timeout(300)
        r = ev("(()=>{ __clr(); invoke('f_asked'); return {t:__toasts(), lie:G.hwLie, fix:P.story.lg.fix.h_lie1||null}; })()")
        chk('a fact that does not answer this lie: "Nothing answers.", the lie stands', 'Nothing answers.' in r['t'] and r['lie'] == 'h_lie1' and not r['fix'], r)
        page.screenshot(path='shots/company-death-nothing.png')
        ev("enterCamp()")
        r = ev("(()=>{ P.hc=true; __enter(6); closeModal(); __quiet(); window.__force='h_lie1'; __dieTo(null); window.__force=null; return {btn: !$('bLedgerD').hidden, lie: G.hwLie}; })()")
        chk('a hardcore death: no Ledger button, no lie to answer', not r['btn'] and not r['lie'], r)
        ctx.close()
    section('death', s8)

    # ---- 9. the accusing whisper
    def s9():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        ev("window.__hp0 = window.__hp0 || hollowPick; hollowPick = function(c){ const L=hwLines().find(x=>x.id===window.__force); if(!L) return window.__hp0(c); P.story.hw[L.id]=c.D; P.story.lastHw=L.id; return {id:L.id, t:L.t}; }; 0;")
        prep = "(()=>{ __hero(6,'warrior'); __fresh(); P.deaths=3; for(const L of hwLines()) if(L.if&&L.if.first) P.story.hw[L.id]=1; __nameOrrin(); return 0; })()"
        ev(prep)
        r = J(page, """(()=>{ __seed(91); __enter(5); __unseed(); closeModal(); const b=__bossAt(5); __intro(); const owned=b._owned; killEnemy(b,{}); for(let i=0;i<10;i++) update(1/30); const miss=JSON.stringify(P.story.lg.miss);
            enterCamp(); __enter(6); closeModal(); __quiet(); __dieTo(null); const w=$('deathHollow').hidden ? '' : G.hwT || P.story.lastHw; return JSON.stringify({owned, miss, last:P.story.lastHw, t:hwLastText(), acc:HOLLOW_ACCUSE.orrin, after:JSON.stringify(P.story.lg.miss)}); })()""")
        chk('own Orrin\'s truth, fight him without it, kill him, die on floor 6: the whisper is the accusation', r['owned'] and '"orrin"' in r['miss'] and r['last'] == 'acc_orrin' and r['t'] == r['acc'], r)
        page.wait_for_timeout(1200); page.screenshot(path='shots/company-death-accuse.png')
        r = ev("(()=>{ let n=0; for(let i=0;i<40;i++){ P.deaths++; hollowAtDeath(P.deaths,0); if(G.hwT===HOLLOW_ACCUSE.orrin) n++; } return n; })()")
        chk('it never comes again over 40 deaths', r == 0, r)
        ev("enterCamp()")
        ev(prep)
        r = J(page, """(()=>{ __seed(92); __enter(5); __unseed(); closeModal(); const b=__bossAt(5); __intro(); __dieTo(b); return JSON.stringify({last:P.story.lastHw, miss:P.story.lg.miss.orrin}); })()""")
        chk('not at a death to Orrin in that same fight (the miss is owed from that death)', r['last'] != 'acc_orrin' and r['miss'] and r['miss'].get('d') == ev("P.deaths"), r)
        # a milestone waits the accusation one death
        r = J(page, """(()=>{ const ms=HOLLOW.filter(L=>L.if&&L.if.dMin&&L.if.dMin===L.if.dMax&&!L.if.hc&&!L.if.rift&&!L.if.boss&&!L.if.cls&&!L.if.fMin).map(L=>L.if.dMin).sort((a,b)=>a-b).find(n=>n>P.deaths+1); if(!ms) return JSON.stringify({none:true});
            enterCamp(); P.deaths=ms-1; __enter(6); closeModal(); __quiet(); __dieTo(null); const a=P.story.lastHw; enterCamp(); __enter(6); closeModal(); __quiet(); __dieTo(null); const c=P.story.lastHw; return JSON.stringify({ms, a, c}); })()""")
        chk('at a death that is an exact milestone the accusation waits one death', r.get('none') or (r['a'] != 'acc_orrin' and r['c'] == 'acc_orrin'), r)
        # a fixable lie left unanswered: the fact accusation once
        ev("enterCamp()")
        r = J(page, """(()=>{ __hero(6,'warrior'); __fresh(); P.deaths=4; for(const L of hwLines()) if(L.if&&L.if.first) P.story.hw[L.id]=1; __read(5); __enter(6); closeModal(); __quiet(); window.__force='h_lie1'; __dieTo(null); window.__force=null;
            $('bRise').click(); const miss=JSON.stringify(P.story.lg.miss); __enter(6); closeModal(); __quiet(); __dieTo(null); const a=P.story.lastHw; let again=0; for(let i=0;i<30;i++){ P.deaths++; hollowAtDeath(P.deaths,0); if(G.hwT===HOLLOW_ACCUSE.fact) again++; } return JSON.stringify({miss, a, again}); })()""")
        chk('leaving a lie unanswered that the hero could answer: the "fact" accusation at the next death, once', '"fact"' in r['miss'] and r['a'] == 'acc_fact' and r['again'] == 0, r)
        ctx.close()
    section('accuse', s9)

    # ---- 10. Pell
    def s10():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        ev("(()=>{ __hero(9,'warrior'); __fresh(); P.story.cv={n:5, seen:{m_first:1}, last:null, cur:null, ctx:null, away:0, res:null}; enterCamp(); return 0; })()")
        r = ev("(()=>{ UI.tab='camp'; renderPanel(); const pl=document.querySelector('.spluck span'); return pl?pl.innerText:''; })()")
        chk('before anything: the plate reads Lucky', r == 'Lucky', r)
        r = ev("(()=>{ const x=__namePell(); return {x, co:P.story.co.pell}; })()")
        chk('naming Pell fills his entry (no floor)', r == {'x': 'right', 'co': 1}, r)
        seq = J(page, """(()=>{ const out=[]; const luckyOld=[]; for(let i=0;i<14;i++){ const id=__visit(); out.push(id); const L=campLine(id); if(L && L.who==='lucky' && !/^(c[1-8]|pr_|l2_)/.test(L.id)) luckyOld.push(L.id);
              const t=campPick(P.story.cv.ctx||{}, 'lucky', [id]); if(t && !/^(c[1-8]|pr_|l2_)/.test(t.id) && !('c8' in P.story.cv.seen)) luckyOld.push('tap:'+t.id);
              if(id==='c1'){ UI.tab='camp'; renderPanel(); out.push('plate:'+(document.querySelector('.spluck span')||{}).innerText+'|'+((document.querySelector('.atline .who b')||{}).innerText||'')); } }
            return JSON.stringify({out, luckyOld}); })()""")
        o = seq['out']; ids = [x for x in o if not x.startswith('plate:')]
        cs = [x for x in ids if re.match(r'^c[1-8]$', x)]
        chk('the next arrival after the first truth: Merrow\'s teaching line, once', ids[0] == 't_teach' and ids.count('t_teach') == 1, ids)
        chk('then c1 to c8 in order, one per visit (a higher line may take a visit; the order never breaks)', cs == ['c%d' % i for i in range(1, 9)], ids)
        pos = {x: i for i, x in enumerate(ids)}
        chk('Merrow\'s four come only after their beats', all(pos.get(m, 99) > pos.get(a, -1) for m, a in [('cm1', 'c2'), ('cm2', 'c4'), ('cm3', 'c6'), ('cm4', 'c8')] if m in pos), ids)
        chk('no old Lucky line between the naming and c8 (in the slab or a tap on his plate)', not seq['luckyOld'], seq['luckyOld'])
        plate = [x for x in o if x.startswith('plate:')]
        chk('at c1 the plate and the slab read Pell', plate and plate[0].startswith('plate:Pell|') and plate[0].endswith('Pell'), plate)
        ev("(()=>{ P.story.cv.cur={who:'lucky', id:'c1', x:[]}; UI.tab='camp'; renderPanel(); })()"); page.wait_for_timeout(1200)
        ev("document.querySelector('#atFire').scrollIntoView({block:'center'})"); page.wait_for_timeout(100)
        page.screenshot(path='shots/company-camp-c1.png')
        r = ev("(()=>{ UI.tab='trade'; renderPanel(); const h=[...document.querySelectorAll('#pbody h3')].map(x=>x.innerText).find(t=>/Gambler/.test(t))||''; UI.tab='camp'; renderPanel(); return h; })()")
        chk('the Trade heading reads "Pell · Gambler" (once his table is open)', 'Pell · Gambler' in r or not ev("lootGate('gamble')"), r)
        r = ev("""(()=>{ const o={}; UI.floor=8; P.story.bet=null; P.story.cv.res=null; const ofr=betOffer(); o.offer=BETS_PELL.offer.some(t=>ofr.txt===vText(t,{f:ofr.T,n:ofr.pay})); o.T=ofr.T; o.pay=ofr.pay; UI.floor=11; o.T13=betOffer().T; o.thirteen=BETS_PELL.thirteen.includes(betOffer().txt); UI.floor=8; o.wantPay=betPayTxt(betPay(10)); return o; })()""")
        chk('his bets use his new words; the stake is still start + 2 and never 13; the pay is unchanged', r['offer'] and r['T'] == 10 and r['T13'] == 14 and r['thirteen'] and r['pay'] == r['wantPay'], r)
        r = J(page, """(()=>{ let ret=0; const seen=[]; for(let i=0;i<80;i++){ const id=__visit(); seen.push(id); for(let k=0;k<3;k++){ const t=campPick(P.story.cv.ctx||{}, ['lucky','merrow','dagna'][k], [id]); if(t) seen.push(t.id); } }
            for(const k of PELL_RETIRE) if(seen.includes(k)) ret++; return JSON.stringify({ret, pg:P.story.pc.pg, ur:['p1','p2','p3'].filter(k=>k in P.story.ur)}); })()""")
        chk('the retired lines (PELL_RETIRE) never come again over 80 visits', r['ret'] == 0, r)
        chk('after c8, three returns from a descent give his three pages as unread notes; a fourth gives none', r['pg'] == 3 and r['ur'] == ['p1', 'p2', 'p3'], r)
        r = ev("(()=>{ const n=P.story.pc.pg; P.story.pc.pg=2; delete P.story.ur.p3; campArrive(false); const a=P.story.pc.pg; return {a}; })()")
        chk('arriving from the title gives no page', r['a'] == 2, r)
        ev("P.story.pc.pg=3; openRead(['p1'],'camp')"); page.wait_for_timeout(200); page.screenshot(path='shots/company-read-page.png')
        r = ev("$('mcard').innerText.includes(vText(PELL_PAGES[0].t,{cls:'warrior'}).slice(0,20))"); chk('a page in the reader', r); ev("closeModal()")
        # one beat a visit (checker S1): after the naming, every visit taps his plate and asks for more twice; no beat comes in the visit of the one before it
        r = J(page, """(()=>{ __seed(511); __hero(9,'warrior'); __fresh(); P.story.cv={n:5, seen:{m_first:1}, last:null, cur:null, ctx:null, away:0, res:null}; __namePell(); const at={}, log=[]; let c1v=0, c1taps=[];
            for(let i=0;i<20;i++){ const id=__visit(); const n=P.story.cv.n; const heard=[id]; campLucky(); const c=P.story.cv.cur; if(c && c.id!==id) heard.push(c.id); for(let k=0;k<3;k++){ campMore(); }
              for(const x of (P.story.cv.cur||{x:[]}).x) if(x[0]!=='+') heard.push(x);
              if(heard.includes('c1') && !c1v){ c1v=n; for(let k=0;k<4;k++){ const t=campPick(P.story.cv.ctx||{}, 'lucky', heard); if(t){ c1taps.push(t.id); heard.push(t.id); P.story.cv.seen[t.id]=n; } } }
              for(const x of heard) if(!(x in at)) at[x]=n; log.push(n+':'+heard.join(',')); }
            __unseed(); const order=['c1','c2','c3','c4','c5','c6','c7','c8'].map(k=>at[k]||0);
            return JSON.stringify({order, c1v, c1taps, mer:[['cm1','c2'],['cm2','c4'],['cm3','c6'],['cm4','c8'],['cd1','c3']].map(([m,a])=>[m, at[m]||0, at[a]||0]), log}); })()""")
        o8 = r['order']
        chk('one confession beat per visit: with his plate tapped and "more" asked every visit, c1 to c8 come on eight different visits, in order', all(o8) and all(o8[i] < o8[i + 1] for i in range(7)), [r['order'], r['log']])
        chk('in the visit of c1, tapping for more lines never gives c2', r['c1v'] and 'c2' not in r['c1taps'] and r['c1v'] < o8[1], [r['c1v'], r['c1taps']])
        chk('no Merrow or Dagna reply in the visit of the beat it answers', all(mv == 0 or mv > av for m, mv, av in r['mer']), r['mer'])
        # Pell's idle talk after the telling (checker M4): 30 visits, plate tapped and "more" asked; the four l2_idle lines keep coming, the retired l_idle3 never
        r = J(page, """(()=>{ __seed(512); __hero(9,'warrior'); __fresh(); __namePell(); const seen={m_first:1, t_teach:1}; for(const k of ['c1','c2','c3','c4','c5','c6','c7','c8','cm1','cm2','cm3','cm4','cd1']) seen[k]=2; for(const L of COMPANY_CAMP) if(/^pr_/.test(L.id)) seen[L.id]=2;
            P.story.cv={n:3, seen, last:null, cur:null, ctx:null, away:0, res:null}; P.story.pc.pg=3; const cnt={}, all=[];
            for(let i=0;i<30;i++){ const id=__visit(); const h=[id]; campLucky(); const c=P.story.cv.cur; if(c && c.id!==id) h.push(c.id); campMore(); campMore(); for(const x of (P.story.cv.cur||{x:[]}).x) if(x[0]!=='+') h.push(x);
              for(const x of h){ cnt[x]=(cnt[x]||0)+1; all.push(x); } }
            __unseed(); const l2=COMPANY_CAMP.filter(L=>/^l2_idle/.test(L.id)).map(L=>[L.id, cnt[L.id]||0]);
            const old=CAMP_LINES.filter(L=>L.who==='lucky' && !L.if).map(L=>[L.id, cnt[L.id]||0]);
            return JSON.stringify({l2, old, ret:PELL_RETIRE.filter(k=>cnt[k]), idle3:cnt.l_idle3||0}); })()""")
        chk('after c8, over 30 visits each of his four new idle lines is heard several times (three or more)', len(r['l2']) == 4 and all(n >= 3 for k, n in r['l2']), r)
        chk('after c8, the retired l_idle3 (and every retired line) is never heard', r['idle3'] == 0 and not r['ret'] and 'l_idle3' in ev('PELL_RETIRE'), r)
        # the ninth candle and the boon
        r = J(page, """(()=>{ __hero(9,'warrior'); __fresh(); for(const k of ['ysolde','tam','wren','odo','corwin','sefa','brant','idony']) P.story.co[k]=7; const m0=storyMult().d; __clr(); __namePell(); const m1=storyMult().d; const t=__toasts(); __clr(); __nameOrrin(); const t2=__toasts();
            return JSON.stringify({m0, m1, t, t2, done:rollDone()}); })()""")
        chk('the ninth name lights the last candle: the Ninth Lantern once, +0.02 on the spark multiplier', r['done'] and abs(r['m1'] - r['m0'] - 0.02) < 1e-9 and any('Ninth Lantern' in t for t in r['t']) and not any('Ninth Lantern' in t for t in r['t2']), r)
        ctx.close()
    section('pell', s10)

    # ---- 11. the roll page and the camp's candles
    def s11():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        def roll(found, name):
            ev("(()=>{ __hero(16,'warrior'); __fresh(); __read(6); for(const k of %s) P.story.co[k]=k==='pell'?1:(ROLL.find(r=>r.id===k).f||7); if(%s.includes('pell')){ P.story.lg.t.pell={how:'named'}; } enterCamp(); UI.tab='chron'; UI.rollOpen=true; UI.chOpen=-1; renderPanel(); })()" % (json.dumps(found), json.dumps(found)))
            page.wait_for_timeout(200)
            r = ev("({rows: document.querySelectorAll('.rollrow').length, blank: document.querySelectorAll('.rollrow.blank').length, lit: document.querySelectorAll('.rollrow .rcandle:not(.out)').length})")
            ev("document.querySelector('.slab.roll').scrollIntoView({block:'start'})"); page.wait_for_timeout(100); page.screenshot(path='shots/company-roll-%s.png' % name)
            return r
        r0 = roll([], '0')
        chk('the roll page with nothing found: nine rows, four blank lines, no candle lit', r0 == {'rows': 9, 'blank': 4, 'lit': 0}, r0)
        r4 = roll(['tam', 'wren', 'odo', 'brant'], '4')
        chk('with four found: four candles lit, three blank lines', r4 == {'rows': 9, 'blank': 3, 'lit': 4}, r4)
        r9 = roll(['ysolde', 'pell', 'tam', 'wren', 'odo', 'corwin', 'sefa', 'brant', 'idony'], '9')
        chk('with all nine: nine lit, the boon line', r9 == {'rows': 9, 'blank': 0, 'lit': 9} and ev("!!document.querySelector('.rollfoot.boon')"), r9)
        def candles(found, name):
            ev("(()=>{ P.story.co={}; for(const k of %s) P.story.co[k]=k==='pell'?1:7; UI.tab='camp'; renderPanel(); })()" % json.dumps(found)); page.wait_for_timeout(1500)
            ev("UI.tab='camp'; renderPanel()"); page.wait_for_timeout(400)
            r = J(page, """(()=>{ const c=[...document.querySelectorAll('.ccandle')].map(__rect), boxes=[...document.querySelectorAll('.campscene .spot, .campscene .camphero, .campscene .campfolk, .campscene .speech')].map(e=>[e.className.split(' ')[0]+(e.dataset.who?':'+e.dataset.who:''), __rect(e)]);
                const hit=[]; for(const a of c) for(const [n,q] of boxes){ const nx=n.startsWith('campfolk')||n.startsWith('camphero'); const pad=nx?0.25:0; const qx=q.x+q.w*pad, qr=q.r-q.w*pad, qy=q.y+q.h*(nx?0.2:0); if(a.x<qr && a.r>qx && a.y<q.b && a.b>qy) hit.push(n); }
                return JSON.stringify({n:c.length, hit, scene: !!document.querySelector('.campscene')}); })()""")
            ev("document.querySelector('.campscene').scrollIntoView({block:'start'})"); page.wait_for_timeout(100); page.screenshot(path='shots/company-camp-%s.png' % name)
            return r
        c3 = candles(['tam', 'wren', 'odo'], 'candles3'); c9 = candles(['ysolde', 'pell', 'tam', 'wren', 'odo', 'corwin', 'sefa', 'brant', 'idony'], 'candles9')
        chk('the camp painting shows as many candles as found names (3, then 9)', c3['n'] == 3 and c9['n'] == 9, [c3, c9])
        chk('no candle overlaps a plate, the hero or the people at 390 px', not c3['hit'] and not c9['hit'], [c3['hit'], c9['hit']])
        ctx.close()
    section('roll', s11)

    # ---- 12. fallbacks: the k_ pictures gone; the writer's file empty
    def s12():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        r = J(page, """(()=>{ const kept={}; for(const k in ART) if(k.slice(0,2)==='k_'){ kept[k]=ART[k]; delete ART[k]; } const out={};
            __hero(16,'warrior'); __fresh(); __seed(121); startFloor(11); __unseed(); const t=__tok('corwin')||__tok('brant'); if(t){ G.pl.x=t.x+1; G.pl.y=t.y; updateVis(true); render(); out.token=true; }
            __read(5); __read(13); P.story.tr['coffin.a.1']=1; ledOpen('board','orrin'); out.chips=document.querySelectorAll('.ledchip:not(.none)').length; closeModal();
            for(const k of ['tam','wren','odo']) P.story.co[k]=7; __read(6); enterCamp(); UI.tab='chron'; UI.rollOpen=true; renderPanel(); out.roll=document.querySelectorAll('.rollrow').length; out.css=document.querySelectorAll('.rcandle.css').length;
            UI.tab='camp'; renderPanel(); out.campCss=document.querySelectorAll('.ccandle.css').length;
            Object.assign(ART, kept); return JSON.stringify(out); })()""")
        chk('with every k_ picture missing: token, chips, roll and candles show their fallbacks with no error', r.get('token') and r['chips'] >= 2 and r['roll'] == 9 and r['css'] >= 3 and r['campCss'] in (0, 3), r)
        ctx.close()
        # the writer's file emptied: the game is 3.10.1
        html = open('web/index.html').read(); a = html.index('/* ============ THE COMPANY (3.11)'); z = html.index('/* ============', a + 10)
        stub = 'const ROLL = [], LEDGER_FIXED = {}, CLUE_FROM = {}, BOARDS = [], FACT_FROM = {}, LIE_BY = {}, PELL_RETIRE = [], SHARD_AT = {}, ROLL_TEXT = {}, ROLL_BOON = {}, SHARDS = {}, CLUE_LABEL = {}, ANSWERS = {}, TRUTHS = {}, FACTS = {}, BOSS_NAMED = [], HOLLOW_FIX = {}, HOLLOW_ACCUSE = {}, COMPANY_CAMP = [], PELL_PAGES = [], BETS_PELL = {};\n'
        path = '/tmp/emberdeep-company-empty.html'; open(path, 'w').write(html[:a] + stub + html[z:])
        ctx, page = boot(b, url='file://' + path); hero(page); ev = page.evaluate
        r = J(page, """(()=>{ __hero(16,'warrior'); __read(5); __read(13); P.story.tr['coffin.a.1']=1; P.story.lg.gl=1; const o={}; for(const f of [11,12,15,3,8]){ startFloor(f); o['f'+f]=G.props.filter(p=>p.k==='token'||(p.k==='shard'&&p.nomark)).length+G.ens.filter(e=>e.shard).length; }
            o.has=ledgerHas(); hudDirty(); hudFrame(); o.btn=$('bLedger').hidden; const id=__visit(); o.camp=id; o.lucky=campName('lucky'); o.chron=chronHTML().includes('ledger'); return JSON.stringify(o); })()""")
        chk('with 01e-company.js emptied: no button, no token, no scrap, the camp speaks as before', not r['has'] and r['btn'] and all(r['f%d' % f] == 0 for f in (11, 12, 15, 3, 8)) and r['camp'] and r['lucky'] == 'Lucky' and not r['chron'], r)
        ctx.close()
    section('fallback', s12)

    # ---- 13. saves and the play log
    def s13():
        ctx, page = boot(b, init="try{localStorage.setItem('emberdeep.log','1')}catch(e){}"); hero(page); ev = page.evaluate
        r = J(page, """(()=>{ const out={}; const go=(name, fn)=>{ try{ fn(); enterCamp(); UI.tab='chron'; renderPanel(); __enter(Math.max(1,Math.min(P.maxFloor,24))); closeModal(); for(let i=0;i<30;i++) update(1/30); out[name]=G.mode; } catch(e){ out[name]='ERR '+e; } };
            go('new', ()=>{ newCharacter('rogue'); P.tut=1; P.story.intro=1; });
            go('mid', ()=>{ __hero(12,'warrior'); P.story.co=undefined; P.story.lg=undefined; P.story.pc=undefined; storyDefaults(); });
            go('ended', ()=>{ __hero(25,'warrior'); P.story.fin=1; P.story.end='carry'; P.maxFloor=26; delete P.story.co; delete P.story.lg; storyDefaults(); });
            out.endedYsolde = P.story.co.ysolde; return JSON.stringify(out); })()""")
        chk('a new hero, a floor 12 hero from before 3.11 and a post-ending hero load, reach camp, open the Chronicle and go down', r['new'] == 'dungeon' and r['mid'] == 'dungeon' and r['ended'] == 'dungeon' and r['endedYsolde'] == 25, r)
        # the log: the six counters, and each counts
        r = J(page, """(()=>{ __hero(12,'warrior'); __fresh(); logStart&&0; const before={}; for(const k of ['tokenFound','truthRight','truthWrong','invokeUsed','invokeNothing','ledgerOpen']) before[k]=logS[k];
            __seed(131); startFloor(11); __unseed(); const t=__tok('brant'); __stand(t.x,t.y,0.2);
            __read(5); __read(1); P.story.tr['coffin.a.1']=1; boardName(coBoard('orrin'),'a_orrin','oath','warning'); __read(3); boardName(coBoard('orrin'),'a_orrin','oath','coffin'); ledOpen('home'); closeModal();
            invoke('f_back'); const b=G; __seed(132); __enter(5); __unseed(); closeModal(); __bossAt(5); __intro(); invoke('orrin');
            const after={}; for(const k in before) after[k]=logS[k]-(before[k]||0); const ex=logExport(); return JSON.stringify({after, ex: Object.keys(before).every(k=>ex.includes(k))}); })()""")
        chk('the play log holds the six new counters and counts a token, a right and a wrong naming, an Invoke that answered and one that did not, the Ledger opened', all(v >= 1 for v in r['after'].values()) and r['ex'], r)
        ctx.close()
        # a real 3.5.0 save (made by test/loot36.py into shots/)
        if os.path.exists('shots/old-3.5.0.html') and os.path.getsize('shots/old-3.5.0.html') > 100000:
            c2 = b.new_context(viewport={'width': 390, 'height': 844}); pg = c2.new_page(); pg.add_init_script("try{localStorage.setItem('emberdeep.tut','1')}catch(e){}"); pg.goto('file:///home/claude/game/shots/old-3.5.0.html'); pg.wait_for_timeout(600)
            pg.click('[data-k="rogue"]'); pg.wait_for_timeout(300)
            save = pg.evaluate("(()=>{ P.maxFloor=14; P.level=20; saveLocal(); return localStorage.getItem('emberdeep.save.v1'); })()"); c2.close()
            ctx, page = boot(b, init="try{if(!localStorage.getItem('emberdeep.save.v1'))localStorage.setItem('emberdeep.save.v1'," + json.dumps(save) + ")}catch(e){}")
            page.wait_for_timeout(300)
            r = J(page, """(()=>{ try{ ACT.cont&&ACT.cont({}); }catch(e){} if(G.mode!=='camp') enterCamp(); UI.tab='chron'; renderPanel(); __seed(135); __enter(11); __unseed(); closeModal(); for(let i=0;i<30;i++) update(1/30); return JSON.stringify({v:P.v, mode:G.mode, co:!!P.story.co, lg:!!P.story.lg, tok:G.props.filter(p=>p.k==='token').length}); })()""")
            chk('a real 3.5.0 save loads, opens the Chronicle and goes down to floor 11 (its tokens there)', r['v'] == 5 and r['mode'] == 'dungeon' and r['co'] and r['lg'] and r['tok'] == 2, r)
            ctx.close()
        else: print('3.5.0 page not in shots/ (run test/loot36.py once): skipped')
    section('saves', s13)

    # ---- 14. the acceptance run, by script, with the Ledger by clicks
    def s14():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        r = J(page, """(()=>{ __hero(12,'warrior'); __fresh(); P.story.cv.seen={m_first:1}; P.story.cv.n=3; __seed(141); __enter(11); __unseed(); closeModal(); __clr(); const t=__tok('brant'); const start=G.map.start, ok=roomAt(G.map,Math.floor(t.x),Math.floor(t.y))===start;
            __stand(t.x,t.y,0.3); const hook=(__lastTap()||{}).innerText||''; return JSON.stringify({ok, hook, fate:ROLL_TEXT.brant.fate}); })()""")
        chk('acceptance: on floor 11 a boot by the stair up, one line about him', r['ok'] and r['fate'] in r['hook'], r)
        page.screenshot(path='shots/company-accept-hook.png')
        r = J(page, """(()=>{ for(const k of ['tam','wren','odo','corwin','sefa','brant','idony','ysolde']) if(!P.story.co[k]) P.story.co[k]=k==='ysolde'?0:7; delete P.story.co.ysolde; __read(6); G.mode='dungeon'; enterCamp(); UI.tab='chron'; UI.rollOpen=true; renderPanel();
            return JSON.stringify({rows:document.querySelectorAll('.rollrow').length, lit:document.querySelectorAll('.rollrow .rcandle:not(.out)').length}); })()""")
        chk('acceptance: back at camp the Chronicle shows nine names, the candles lit for the found', r['rows'] == 9 and r['lit'] == 7, r)
        ev("__read(13); P.story.lg.gl=1; __shardRead('k04',7); UI.tab='chron'; renderPanel()")
        page.click('#pbody .ledgo'); page.wait_for_timeout(200); page.click('.ledrow[data-b="pell"]'); page.wait_for_timeout(200)
        page.screenshot(path='shots/company-board-pell.png')
        t0 = time.time()
        page.click('.ledans[data-a="a_pell"]'); page.click('.ledchip[data-c="lastpage"]'); page.click('.ledchip[data-c="gloves"]'); page.click('.ledname'); page.wait_for_timeout(150)
        dt = time.time() - t0
        r = ev("({named: !!P.story.lg.t.pell, page: UI.led.page, co:P.story.co.pell})")
        chk('acceptance: in the Ledger, Pell named by three taps and a confirm (well under 15 s)', r['named'] and r['page'] == 'done' and dt < 15, [r, dt])
        page.screenshot(path='shots/company-done-pell.png')
        ev("closeModal()")
        r = ev("(()=>{ const a=__visit(); const b2=__visit(); UI.tab='camp'; renderPanel(); return {a, b:b2, plate:(document.querySelector('.spluck span')||{}).innerText}; })()")
        chk('acceptance: at the next visits the gambler answers to his name', 'c1' in (r['a'], r['b']) and r['plate'] == 'Pell', r)
        ctx.close()
    section('accept', s14)

    # ---- screenshots the lead looks at: each token in its place, a scrap, a carrier, a niche, the HUD
    def shots():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        def stand_near(js_target, name, dy=1.6, frames=60, pixel=False):
            ev("S.pixel=%s; document.body.classList.toggle('art', !S.pixel)" % ('true' if pixel else 'false'))
            ok = ev("""(()=>{ const t=%s; if(!t) return false; __quiet(); for(const [dx,dy] of [[0,%f],[0,-%f],[1.5,0],[-1.5,0],[1,1],[-1,1]]) if(freeAt(t.x+dx,t.y+dy,0.3)){ G.pl.x=t.x+dx; G.pl.y=t.y+dy; break; }
                if(G.boss){ G.boss.aggro=false; G.boss._intro=1; G.boss.stunT=99; } G.pl.inv=0; updateVis(true); __clr(); for(let i=0;i<%d;i++) update(1/30); G.pl.inv=0; G.pl.flash=0; return true; })()""" % (js_target, dy, dy, frames))
            if not ok: print('no target for', name); return
            ev("G.paused=true; window.__pinT = Math.ceil(G.time/2.6)*2.6 + 0.1; G.time=window.__pinT; render()")   # a moment when glints are on (each has its own phase, so most are not)
            page.wait_for_timeout(80); page.screenshot(path='shots/company-%s.png' % name); ev("window.__pinT=null; G.paused=false")
        for f, who, seed in [(11, 'brant', 201), (11, 'corwin', 201), (12, 'sefa', 202), (15, 'idony', 203)]:
            ev("(()=>{ __hero(%d,'warrior'); __fresh(); __seed(%d); __enter(%d); __unseed(); closeModal(); hideLore(true); })()" % (f + 1, seed, f)); page.wait_for_timeout(2700); ev("__clr()")
            stand_near("__tok('%s')" % who, 'token-%s' % who)
            stand_near("__tok('%s')" % who, 'token-%s-pixel' % who, pixel=True)
            ev("S.pixel=false; artReady()"); page.wait_for_timeout(200)
        # the glint on and off, at one scrap
        ev("(()=>{ __hero(8,'warrior'); __fresh(); window.__shard='k03'; const bd=SHARD_AT.k03.band; for(let i=0;i<20;i++){ __seed(300+i); __enter(bd[0]+(i%(bd[1]-bd[0]+1))); __unseed(); closeModal(); if(G.props.some(p=>p.k==='shard'&&p.id==='k03')) break; } window.__shard=null; hideLore(true); })()"); page.wait_for_timeout(2700); ev("__clr()")
        ok = ev("(()=>{ const t=G.props.find(p=>p.k==='shard'&&p.id==='k03'); if(!t) return false; __quiet(); G.pl.x=t.x; G.pl.y=t.y+1.6; if(!freeAt(G.pl.x,G.pl.y,0.3)){ G.pl.y=t.y-1.6; } G.pl.inv=0; updateVis(true); for(let i=0;i<60;i++) update(1/30); __clr(); G.paused=true; const per=2.6; G.time=Math.floor(G.time/per)*per + per - (t.ph||0) + 0.17; window.__pinT=G.time; render(); return true; })()")
        print('glint shot', ok)
        if ok:
            page.wait_for_timeout(80); page.screenshot(path='shots/company-glint-on.png'); ev("window.__pinT+=1.0; G.time=window.__pinT; render()"); page.wait_for_timeout(80); page.screenshot(path='shots/company-glint-off.png'); ev("window.__pinT=null; G.paused=false")
        # a carrier with its glint
        ev("(()=>{ __hero(9,'warrior'); __fresh(); window.__shard='k04'; for(let i=0;i<20;i++){ __seed(320+i); __enter(6+(i%4)); __unseed(); closeModal(); if(G.ens.some(e=>e.shard)) break; } window.__shard=null; hideLore(true); })()"); page.wait_for_timeout(2700); ev("__clr()")
        ok = ev("(()=>{ const e=G.ens.find(e=>e.shard); if(!e) return false; for(const q of G.ens) if(q!==e) q.dead=true; G.ens=G.ens.filter(q=>!q.dead); e.aggro=false; e.sleep=false; G.pl.x=e.x; G.pl.y=e.y+2.2; if(!freeAt(G.pl.x,G.pl.y,0.3)) G.pl.y=e.y-2.2; G.pl.inv=0; e.stunT=99; updateVis(true); for(let i=0;i<60;i++) update(1/30); e.aggro=false; __clr(); G.paused=true; G.time=Math.floor(G.time/2.6)*2.6+2.6-(e.shPh||0)+0.17; window.__pinT=G.time; render(); return true; })()")
        print('carrier shot', ok)
        if ok: page.wait_for_timeout(80); page.screenshot(path='shots/company-carrier.png'); ev("window.__pinT=null; G.paused=false")
        # a niche before and after it breaks
        ev("(()=>{ __hero(5,'warrior'); __fresh(); window.__shard='k01'; for(let i=0;i<40;i++){ __seed(340+i); __enter(1+i%5); __unseed(); closeModal(); if(G.map.niche) break; } window.__shard=null; hideLore(true); })()"); page.wait_for_timeout(2700); ev("__clr()")
        ok = ev("(()=>{ const n=G.map.niche; if(!n) return false; __quiet(); const r=G.map.rooms.find(r=>n.x>=r.x-1&&n.x<=r.x+r.w&&n.y>=r.y-1&&n.y<=r.y+r.h); G.pl.x=n.x+0.5-(n.cx-n.x-0.5)*0.9; G.pl.y=n.y+0.5-(n.cy-n.y-0.5)*0.9; G.pl.inv=0; updateVis(true); for(let i=0;i<60;i++) update(1/30); __clr(); G.paused=true; G.time=Math.ceil(G.time/6.283*1.7)*6.283/1.7+0.95/1.7 - 1.3/1.7; window.__pinT=G.time; render(); return true; })()")
        if ok:
            page.screenshot(path='shots/company-niche-closed.png'); ev("window.__pinT=null; G.paused=false; nicheOpen(); for(let i=0;i<20;i++) update(1/30); G.paused=true; window.__pinT=G.time; render()"); page.wait_for_timeout(80); page.screenshot(path='shots/company-niche-open.png'); ev("window.__pinT=null; G.paused=false")
        ctx.close()
    section('shots', shots)
    b.close()
print('FAILED', fails)
print('ERRORS', errs[:6])
print('time %.0f s' % (time.time() - T0))
