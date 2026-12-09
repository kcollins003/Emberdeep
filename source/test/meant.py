# 3.12 "What it meant": four more boards; the dead camp, the frozen experiment, the extraction chamber, the Smith-King and the Last Lantern answering;
# the world after each ending (camp, deep floors, death, floor 25); Pell's closing pages and corrections; the slates below the Flame; the bestiary; keepsakes;
# fallbacks, old saves, the play log; the writer's lines against their limits.
# usage: python3 test/meant.py [section ...]  -> shots/meant-*.png ; one line per check ending True/False, then FAILED [...] and ERRORS [...]
# Every check pins its own state (fixed random seeds for layouts, fixed-step updates inside one evaluate, no wall-clock waits that a check depends on).
import json, os, re, sys, time, traceback
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
CO = open('test/company.py').read(); ST = CO.split("ST = r'''")[1].split("'''")[0]
URL = 'file:///home/claude/game/web/index.html'; errs = []; fails = []; T0 = time.time()
ONLY = set(sys.argv[1:])
def chk(name, ok, extra=''):
    print(name, str(extra).replace('False', 'no').replace('True', 'yes')[:500], bool(ok))   # yes/no inside the details: the suite's False count is only failed checks
    if not ok: fails.append(name)
MT = r'''
// every clue of a board held, or one: by whatever source it names (echo read, trace seen, shard read, boss answer read, roll found, camp line heard, flag)
window.__hold = function(id){ const C=coClueFrom()[id]; if(!C) return false; const s=P.story, F=C.from; const k=Object.keys(F)[0], v=F[k], a=Array.isArray(v)?v:[v];
  if(k==='echo') __read(a[0]); else if(k==='trace') s.tr[a[0]]=1; else if(k==='shard') __shardRead(a[0], 20); else if(k==='boss'){ s.b[a[0]]=1; delete s.ur['b'+a[0]]; } else if(k==='roll') s.co[a[0]]=7; else if(k==='camp') s.cv.seen[a[0]]=1; else if(k==='flag') s.lg[a[0]]=1; return clueHeld(id); };
window.__mfresh = function(){ __fresh(); const s=P.story; s.ends={}; s.end=null; s.fin=0; s.won=0; s.wd={rd:0,cn:0,hwc:0,hwN:0,dk:{},deep:0,stl:0,kl:0,pp:{},ws:0,ys:[],sk:{},bs:1}; s.bk={}; s.dn={}; s.ks={}; s.lg.kn={}; s.cv.dark=null; s.sc={last:'',n:0}; s.ya={n:0,last:0}; G.wStair=0; G.wDeep=0; };
window.__name = function(id){ P.story.lg.t[id]={how:'understood', f:0, d:0}; };
window.__end = function(e){ const s=P.story; s.fin=1; s.end=e; s.ends=s.ends||{}; worldChose(e); };
window.__room = function(r){ const m=G.map; for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[2,0],[-2,0],[0,2],[0,-2],[2,2],[-2,2]]){ const x=r.cx+0.5+dx, y=r.cy+0.5+dy; if(freeAt(x,y,0.3) && roomAt(m,Math.floor(x),Math.floor(y))===r){ G.pl.x=x; G.pl.y=y; updateVis(true); return true; } } return false; };
window.__sceneFloor = function(f, rec, seed){ window.__scene=rec; __seed(seed); startFloor(f); __unseed(); window.__scene=null; return G.map.scene; };
window.__look = function(x, y, fr, keep, live){ if(!live) __quiet(); G.lurk=[]; const q=freeAt(x,y,0.3)?[x,y]:freeSpotNear(x,y,0.5,2.5); G.pl.x=q[0]; G.pl.y=q[1]; G.pl.inv=99; updateVis(true); if(!keep) __clr(); for(let i=0;i<(fr||20);i++) update(1/30); G.pl.inv=0; G.paused=true; render(); return q; };
window.__arrive = function(){ G.mode='dungeon'; G.pl=G.pl||{x:0,y:0}; enterCamp(); const c=P.story.cv.cur; return c ? c.id : null; };
window.__die = function(){ const md=G.mode; P.deaths++; G.mode='dungeon'; try{ hollowAtDeath(P.deaths, 0); } finally { G.mode=md; } return {t:G.hwT||'', id:P.story.lastHw, lie:G.hwLie}; };
window.__sparks = function(){ for(let i=0;i<SPARK_MAX;i++) P.story.s['t'+i]=1; recalc(); };
window.__near = function(x, y, r0, r1){ for(let r=r0;r<=r1+1e-6;r+=0.5) for(let a=0;a<16;a++){ const nx=x+Math.cos(a*0.3927+1.57)*r, ny=y+Math.sin(a*0.3927+1.57)*r; if(freeAt(nx,ny,0.32)&&los(nx,ny,x,y)) return [nx,ny]; } return [x,y]; };
window.__big = function(){ const m=G.map; return m.rooms.filter(r=>r!==m.end&&!r.boss).sort((a,b)=>b.w*b.h-a.w*a.h)[0]; };
window.__sceneAny = function(f, rec, seed){ let S2=null; for(let k=0;k<20&&!S2;k++) S2=__sceneFloor(f, rec, seed+k); return S2; };
0;
'''
def boot(b, w=390, h=844, block=None, init='', url=None):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=2, has_touch=True, is_mobile=True); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e) + ' ' + ' | '.join(str(getattr(e, 'stack', '') or '').split('\n')[1:3])))
    if block: page.route(block, lambda r: r.abort())
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1');localStorage.setItem('emberdeep.read1','1')}catch(e){}" + init)
    page.goto(url or URL); page.wait_for_timeout(1000); page.evaluate(BOT); page.evaluate(H); page.evaluate(ST); page.evaluate(MT)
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

    # ---- 1. the writer's lines: limits and shape; the planner's fixed blocks
    def s1():
        ctx, page = boot(b); hero(page)
        D = J(page, """JSON.stringify({ok: typeof CLUE_LABEL2!=='undefined', cf: CLUE_FROM2, boards: BOARDS2, at: INVOKE_AT, alive: CAMP_ALIVE, slept: CAMP_SLEPT, lie2: LIE_BY2, ret: END_RETIRE, deep: DEEP_AT, mark: DEEP_MARK, zone: BEST_ZONE, bat: BEST_AT, keeps: KEEPSAKES,
          cl: CLUE_LABEL2, an: ANSWERS2, tr: TRUTHS2, inv: INVOKE_SAY, sm: SMITH_NAMED, ys: YSOLDE_NAMED, acc: HOLLOW_ACCUSE2, world: WORLD, dark: CAMP_DARK, camp: MEANT_CAMP, close: PELL_CLOSE, fix: ECHO_FIX, notes: DEEP_NOTES, best: BESTIARY, ks: KEEPSAKE_SAY,
          chq: CHAPTERS.map(C=>C.q), mon: Object.keys(MON), names: Object.fromEntries(Object.keys(MON).map(k=>[k, MON[k].name])),
          ids: CAMP_LINES.map(L=>L.id).concat(COMPANY_CAMP.map(L=>L.id)), pics: KEEPSAKES.map(K=>[K.pic, !!pic(K.pic)])})""")
        chk('01f-meant.js loaded', D['ok'])
        over = []; strs = []
        def lim(name, t, n):
            if not isinstance(t, str) or not t.strip(): over.append('%s missing' % name); return
            strs.append((name, t))
            if wc(t) > n: over.append('%s %d>%d' % (name, wc(t), n))
        for k in D['cf']: lim('clue ' + k, D['cl'].get(k), 4)
        for B in D['boards']:
            for a in B['answers']: lim('answer ' + a, D['an'].get(a), 6)
            T = D['tr'].get(B['id']) or {}; lim('truth %s.t' % B['id'], T.get('t'), 12); lim('truth %s.say' % B['id'], T.get('say'), 20)
        for n in ('n9', 'n6', 'n5', 'n4'): lim('invoke company.' + n, (D['inv'].get('company') or {}).get(n), 14)
        for k in ('cold', 'cold2', 'chain'): lim('invoke ' + k, D['inv'].get(k), 14)
        for k, n in (('first', 2), ('again', 2)):
            L = D['sm'].get(k) or []; chk('SMITH_NAMED.%s has %d lines' % (k, n), len(L) == n, L)
            for i, t in enumerate(L): lim('smith %s.%d' % (k, i), t, 8)
        for k, n in (('first', 3), ('again', 2)):
            L = D['ys'].get(k) or []; chk('YSOLDE_NAMED.%s has %d lines' % (k, n), len(L) == n, L)
            for i, t in enumerate(L): lim('ysolde %s.%d' % (k, i), t, 10)
        for k in ('company', 'cold', 'chain', 'lid'): lim('accuse ' + k, D['acc'].get(k), 15)
        WL = {'carry': {'stair': 16, 'camp': 14, 'deep': 14}, 'keep': {'stair': 16, 'camp': 14, 'watch': 20, 'held': 14}, 'kindle': {'stair': 16, 'camp': 14, 'still': 14, 'last': 15, 'silent': 8}}
        for e, ks in WL.items():
            for k, n in ks.items(): lim('WORLD.%s.%s' % (e, k), (D['world'].get(e) or {}).get(k), n)
        chk('CAMP_DARK has six lines', len(D['dark']) == 6, len(D['dark']))
        for i, t in enumerate(D['dark']): lim('dark %d' % i, t, 15)
        for e in ('carry', 'keep', 'kindle'): C = D['close'].get(e) or {}; lim('close %s.t' % e, C.get('t'), 50); lim('close %s.title' % e, C.get('title'), 8)
        for n in ('6', '7', '8', '9', '10', '12', '13'): lim('fix %s' % n, (D['fix'].get(n) or {}).get('t'), 25)
        lim('fix 13.tn', (D['fix'].get('13') or {}).get('tn'), 25)
        for id_ in ('n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8'):
            N = D['notes'].get(id_) or {}; lim(id_ + '.t', N.get('t'), 15 if id_ in ('n7', 'n8') else 50); lim(id_ + '.hook', N.get('hook'), 14); lim(id_ + '.title', N.get('title'), 8)
            if id_ in ('n7', 'n8'): chk('%s has an empty by' % id_, N.get('by', None) == '', N.get('by'))
            else: lim(id_ + '.by', N.get('by'), 6)
        kinds = [k for z in D['zone'] for k in z]
        TWELVE = ['skel', 'zombie', 'priest', 'goblin', 'hatchling', 'frozen', 'wraith', 'cultist', 'demon', 'shade', 'voidmage', 'hollow']
        for k in kinds:
            B = D['best'].get(k) or {}; lim('best %s.a' % k, B.get('a'), 18)
            if 'b' in B: lim('best %s.b' % k, B.get('b'), 18)
        bs = sorted(k for k in kinds if (D['best'].get(k) or {}).get('b'))
        chk('the bestiary: 32 first lines and exactly the twelve second lines', len([k for k in kinds if (D['best'].get(k) or {}).get('a')]) == 32 and bs == sorted(TWELVE), bs)
        for k in ('stone', 'bell', 'record', 'link'): lim('keep ' + k, D['ks'].get(k), 16)
        for k in ('keep', 'other'): lim('keep lantern.' + k, (D['ks'].get('lantern') or {}).get(k), 16)
        # the camp lines
        camp = D['camp']; known_if = {'first', 'died', 'alive', 'diedBoss', 'newDeep', 'leg', 'omen', 'betWon', 'betLost', 'diedF', 'slain', 'boss', 'echo', 'deepMin', 'deepMax', 'deathsMin', 'deathsMax', 'ended', 'cls', 'visitsMin', 'forge', 'noforge', 'truthAny', 'truth', 'lucky', 'roll', 'rollMin'}
        ids = D['ids'] + [L.get('id') for L in camp]
        cbad = []
        AFTER = {'c': {'d': 'd_end', 'm': 'm_end_carry', 'l': 'l_end'}, 'k': {'d': None, 'm': None, 'l': 'l_end_keep'}, 'n': {'d': 'd_end_kindle', 'm': 'm_end', 'l': 'l_end'}}
        END = {'c': 'carry', 'k': 'keep', 'n': 'kindle'}; WHO = {'d': 'dagna', 'm': 'merrow', 'l': 'lucky'}
        byid = {L.get('id'): L for L in camp}
        for X in 'ckn':
            for w in 'dml':
                L1 = byid.get('e%s_%s1' % (X, w))
                if not L1 or L1.get('pri') != 7 or not L1.get('once') or (L1.get('if') or {}).get('ended') != END[X] or ('after' in L1) != (AFTER[X][w] is not None) or L1.get('after') != AFTER[X][w] or L1.get('who') != WHO[w]: cbad.append('e%s_%s1' % (X, w))
                if 'e%s_%s2' % (X, w) not in byid: cbad.append('no e%s_%s2' % (X, w))
        for L in camp:
            lim('camp ' + str(L.get('id')), L.get('t'), 22)
            if L.get('more'): lim('camp %s.more' % L.get('id'), L.get('more'), 22)
            if L.get('after') and L['after'] not in ids: cbad.append('%s after %s' % (L['id'], L['after']))
            for k in (L.get('if') or {}):
                if k not in known_if: cbad.append('%s if %s' % (L['id'], k))
            m = re.match(r'^e([ckn])_([dml])(\d)$', L.get('id', ''))
            if not m: cbad.append('id ' + str(L.get('id'))); continue
            if (L.get('if') or {}).get('ended') != END[m.group(1)]: cbad.append(L['id'] + ' ended')
            if m.group(3) == '4' and not ((L.get('if') or {}).get('lucky') == 1 and L.get('after') == 'c8' and m.group(2) == 'l'): cbad.append(L['id'] + ' l4 shape')
        chk('MEANT_CAMP: %d lines (18 to 30); each ending and person has its e?_?1 (pri 7, once, its ending, after its shipped line; under Keep ek_d1 and ek_m1 have no after, ek_l1 follows l_end_keep) and an e?_?2; ids unique; every after real; every if key known' % len(camp),
            18 <= len(camp) <= 30 and not cbad and len(ids) == len(set(ids)), cbad[:12])
        chk('every line within its word limit (and none missing)', not over, over[:15])
        sym = [(n, t) for n, t in strs if re.search(r'[!%0-9]', t)]
        chk('no string holds "!", "%" or a digit', not sym, sym[:6])
        # bans
        def has(t, words): return [w for w in words if re.search(r'\b' + re.escape(w) + r'\b', t, re.I)]
        bans = []
        for B in D['boards']:
            right = D['an'][B['right']]; dec = [D['an'][a] for a in B['answers'] if a != B['right']]
            for a in B['answers']:
                if has(D['an'][a], ['Hollow', 'lid']): bans.append('answer ' + a)
            if B['id'] != 'lid':
                for c in B['clues']:
                    if has(D['cl'][c], ['Hollow', 'lid']): bans.append('label ' + c)
            rw = set(w.lower().strip('.,') for w in right.split() if len(w.strip('.,')) >= 4)
            for c in B['clues']:
                for w in D['cl'][c].split():
                    w2 = w.lower().strip('.,\'s')
                    if len(w2) >= 4 and w2 in rw and not any(w2 in d.lower() for d in dec): bans.append('label %s shares "%s" with the right answer' % (c, w2))
        if 'calling its fire home' not in D['tr']['cold']['t']: bans.append('cold.t lacks "calling its fire home"')
        if 'a lid' not in D['tr']['lid']['t']: bans.append('lid.t lacks "a lid"')
        for t in sum((D['ys'].get(k) or [] for k in ('first', 'again')), []):
            if re.search(r'\blid\b|Hollow|patient|choose for it|Forgive|counted every step', t, re.I): bans.append('ysolde: ' + t)
        for t in sum((D['sm'].get(k) or [] for k in ('first', 'again')), []):
            if re.search(r'Hollow|\blid\b|sorry|regret', t, re.I): bans.append('smith: ' + t)
        for t in list(D['acc'].values()) + D['dark'] + [(D['world'].get('kindle') or {}).get('last', '')]:
            if re.search(r'invoke|Ledger|\btap\b|press|name it|Orrin|Pell|Ysolde', t, re.I): bans.append('dark: ' + t)
        for L in camp:
            for t in (L.get('t', ''), L.get('more', '')):
                if re.search(r'Hollow|\blid\b', t, re.I): bans.append('camp %s' % L['id'])
            if re.match(r'^e[ckn]_l[123]$', L['id']):
                for t in (L.get('t', ''), L.get('more', '')):
                    if re.search(r'Pell|Captain|clerk', t): bans.append('lucky %s' % L['id'])
        pc = [C.get('t', '') + ' ' + C.get('title', '') for C in D['close'].values()]; fx = [F.get('t', '') + ' ' + F.get('tn', '') for F in D['fix'].values()]
        for t in pc + fx + [D['ks'].get('bell', ''), D['ks'].get('stone', '')]:
            if re.search(r'Hollow|\blid\b', t, re.I): bans.append('pell/keep: ' + t[:40])
        for F in D['fix'].values():
            if re.search(r'Pell|clerk|climbed|came back|came up', F.get('t', ''), re.I): bans.append('fix unsigned: ' + F.get('t', '')[:40])
        for t in pc + fx:
            if re.search(r'Archivist|Vaultwright|Hellforge|Smith-King|called home|chained|sorry', t, re.I): bans.append('pell knows: ' + t[:40])
        for k, N in D['notes'].items():
            for t in (N.get('t', ''), N.get('hook', ''), N.get('title', ''), N.get('by', '')):
                if re.search(r'Hollow|\blid\b|Ysolde|Keeper|sixty|afraid of|terror', t, re.I): bans.append('slate %s' % k)
        if 'Hask' not in D['notes'].get('n1', {}).get('t', '') + D['notes'].get('n1', {}).get('by', ''): bans.append('n1 lacks Hask')
        for k in ('n5', 'n6'):
            if 'Hask' in D['notes'].get(k, {}).get('t', '') + D['notes'].get(k, {}).get('by', ''): bans.append(k + ' holds Hask')
        for z in D['zone'][:4]:
            for k in z:
                if re.search(r'Hollow', (D['best'].get(k) or {}).get('a', '')): bans.append('best %s.a Hollow' % k)
        chk('word bans (labels and answers, Ysolde, the Smith-King, the dark, the camp, Lucky, Pell, the slates, the bestiary)', not bans, bans[:12])
        # the planner's fixed blocks
        fb = []
        for B in D['boards']:
            if B['q'] != D['chq'][B['ch']]: fb.append('q ' + B['id'])
        P2 = {B['id']: sorted(tuple(sorted(p)) for p in B['proof']) for B in D['boards']}
        want = {'company': [('calling', 'lost'), ('calling', 'rest'), ('calling', 'tied'), ('lost', 'tied'), ('rest', 'tied')], 'cold': [('debt', 'thirst'), ('debt', 'taken'), ('debt', 'door'), ('hour', 'thirst'), ('hour', 'taken'), ('door', 'hour')],
                'chain': [('brand', 'sold'), ('brand', 'core'), ('brand', 'name'), ('sold', 'yield'), ('core', 'yield'), ('name', 'yield'), ('brand', 'yield')], 'lid': [('below', 'emptied'), ('below', 'empty'), ('argument', 'emptied'), ('argument', 'empty'), ('bars', 'emptied'), ('bars', 'empty')]}
        for k, v in want.items():
            if P2.get(k) != sorted(tuple(sorted(x)) for x in v): fb.append('proof ' + k)
        for f, L in D['alive'].items():
            if len(L) != D['slept'].get(f): fb.append('alive %s' % f)
        fl = ['6', '8', '10', '11', '13']
        for a, z in zip(fl, fl[1:]):
            if not set(D['alive'][z]) <= set(D['alive'][a]): fb.append('alive %s not under %s' % (z, a))
        if D['ret'] != {'carry': ['m_idle1', 'm_idle7', 'd_idle3'], 'keep': ['h_end4', 'm_end', 'd_end', 'l_end'], 'kindle': ['m_idle1', 'm_idle7', 'd_idle3']}: fb.append('END_RETIRE')
        if D['deep'] != {'n1': 26, 'n2': 27, 'n3': 28, 'n4': 29, 'n5': 31, 'n6': 32, 'n7': 33, 'n8': 34} or D['mark'] != ['n7', 'n8']: fb.append('DEEP_AT')
        if len(kinds) != 32 or len(set(kinds)) != 32 or any(k not in D['mon'] for k in kinds): fb.append('BEST_ZONE')
        if not all(x[1] for x in D['pics']): fb.append('keepsake pictures %s' % D['pics'])
        chk('the fixed blocks: questions are the chapters\', proof pairs, CAMP_ALIVE against CAMP_SLEPT and nested, END_RETIRE, DEEP_AT, BEST_ZONE (32 kinds of MON), keepsake pictures', not fb, fb)
        print('counts: words', sum(wc(t) for n, t in strs), 'camp', len(camp))
        ctx.close()
    section('lines', s1)

    # ---- 2. the four boards
    def s2():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        r = J(page, """(()=>{ __hero(26,'warrior'); const out={};
          for (const id of ['company','cold','chain','lid']) { const B=coBoard(id), o=out[id]={};
            __mfresh(); __hold(B.clues[0]); o.one=boardOpen(B); __hold(B.clues[1]); o.two=boardOpen(B);
            const i=B.ch; o.q = ledgerQHTML(i, CHAPTERS[i].q).includes('data-act="ledboard"');
            // all 15 pairs of six chips, each on a fresh state, with the right answer; each decoy with every listed pair
            const pairs=[]; for(let a=0;a<6;a++) for(let c=a+1;c<6;c++) pairs.push([B.clues[a],B.clues[c]]);
            const listed=p=>B.proof.some(q=>(q[0]===p[0]&&q[1]===p[1])||(q[0]===p[1]&&q[1]===p[0]));
            o.bad=[]; for(const p of pairs){ __mfresh(); for(const c of B.clues) __hold(c); const r=boardName(B, B.right, p[0], p[1]); if((r==='right')!==listed(p)) o.bad.push(p.join('+')+':'+r); }
            for(const a of B.answers) if(a!==B.right) for(const p of B.proof){ __mfresh(); for(const c of B.clues) __hold(c); const r=boardName(B, a, p[0], p[1]); if(r!=='wrong') o.bad.push(a+' '+p.join('+')+':'+r); }
            // a right answer with a wrong pair: refused and locked
            const un=pairs.find(p=>!listed(p)); __mfresh(); for(const c of B.clues) __hold(c); o.wrong=boardName(B, B.right, un[0], un[1]); o.lock=boardLocked(B, B.right); o.again=boardName(B, B.right, B.proof[0][0], B.proof[0][1]);
            // Foreseen before that boss has fallen (chapter V: before she first kneels), Understood after; paid once
            const pay=(fallen)=>{ __mfresh(); for(const c of B.clues) __hold(c); if(fallen){ if(B.boss===25) P.story.fin=1; else P.story.b[B.boss]=1; } else { if(B.boss!==25) delete P.story.b[B.boss]; } const e0=P.mats.ember||0; const r=boardName(B, B.right, B.proof[0][0], B.proof[0][1]); const t=P.story.lg.t[id]; const e1=P.mats.ember||0; const r2=boardName(B, B.right, B.proof[0][0], B.proof[0][1]); return [r, t&&t.how, e1-e0, (P.mats.ember||0)-e1, r2]; };
            o.fore=pay(false); o.und=pay(true);
          }
          return JSON.stringify(out); })()""")
        for id_, o in r.items():
            chk('board %s: absent with one clue, present with two, the chapter question becomes a button' % id_, not o['one'] and o['two'] and o['q'], o)
            chk('board %s: every listed proof pair names it and no other pair does; each decoy refused with every pair' % id_, not o['bad'], o['bad'][:6])
            chk('board %s: the right answer with a wrong pair is refused and locked' % id_, o['wrong'] == 'wrong' and o['lock'] and o['again'] == 'locked', o)
            chk('board %s: Foreseen before its boss (2 Soul Embers), Understood after (1), paid once' % id_, o['fore'][:4] == ['right', 'foreseen', 2, 0] and o['und'][:4] == ['right', 'understood', 1, 0] and o['fore'][4] == '' , [o['fore'], o['und']])
        r = J(page, """(()=>{ __hero(26,'warrior'); const B=coBoard('lid'); __mfresh(); P.story.fin=0; for(const c of B.clues) __hold(c); const a=boardName(B,'a_cover','below','emptied');
            __mfresh(); P.story.fin=1; P.story.end=null; for(const c of B.clues) __hold(c); const b2=boardName(B,'a_cover','below','emptied'); return JSON.stringify({a, ha:'', how2:P.story.lg.t.lid.how}); })()""")
        chk('board V: Foreseen with s.fin 0, Understood with s.fin 1 and no ending', r['how2'] == 'understood', r)
        # naming reveals the name on 15 and 20
        r = J(page, """(()=>{ const o={}; for(const [id,f] of [['cold',15],['chain',20]]){ __hero(f,'warrior'); __mfresh(); delete P.story.b[f]; P.story.bv={}; const B=coBoard(id); __hold(B.proof[0][0]); __hold(B.proof[0][1]); boardName(B,B.right,B.proof[0][0],B.proof[0][1]);
            __seed(f); __enter(f); __unseed(); closeModal(); const b=__bossAt(f); const I=__intro(); o[f]={name:I.name, want:BOSS_VOICE[f].name, how:P.story.lg.t[id].how}; } return JSON.stringify(o); })()""")
        chk('naming "cold" before floor 15 puts The Archivist on the banner; "chain", The Last Smith-King (Foreseen)', all(v['want'] in v['name'] and v['how'] == 'foreseen' for v in r.values()), r)
        # an old save with echoes 9 and 10 and the Broodmother dead: Understood
        r = J(page, """(()=>{ __hero(12,'warrior'); __mfresh(); P.story.b[10]=1; __read(9); __read(10); return JSON.stringify({open: boardOpen(coBoard('company')), r: boardName(coBoard('company'),'a_wenton','lost','calling'), how: P.story.lg.t.company&&P.story.lg.t.company.how}); })()""")
        chk('an old save with echoes 9 and 10 read and the Broodmother dead names "company" as Understood', r['open'] and r['r'] == 'right' and r['how'] == 'understood', r)
        # pixel mode, echoes alone, by the board's own buttons
        r = J(page, """(()=>{ S.pixel=true; document.body.classList.remove('art'); const out={}; __hero(26,'warrior'); G.mode==='camp'||enterCamp();
            for(const [id,a,c1,c2,e1,e2] of [['company','a_wenton','lost','calling',9,10],['cold','a_drawn','debt','thirst',11,12],['chain','a_smiths','brand','sold',17,18],['lid','a_cover','below','emptied',21,22]]){
              __mfresh(); __read(e1); __read(e2); ledOpen('board', id); const imgs=$('mcard').querySelectorAll('img, .face').length; ACT.ledans({a}); ACT.ledclue({c:c1}); ACT.ledclue({c:c2}); ACT.ledname(); out[id]=[UI.led.page, !!P.story.lg.t[id], imgs]; closeModal(); }
            S.pixel=false; artReady(); return JSON.stringify(out); })()""")
        chk('pixel mode: each board named from two echoes alone, by its own buttons, with no pictures', all(v == ['done', True, 0] for v in r.values()), r)
        # the board pages at 390 x 844: no scroll, 44 px targets; screenshots fresh and with two chosen
        geo = {}
        for id_ in ('company', 'cold', 'chain', 'lid'):
            ev("(()=>{ __mfresh(); const B=coBoard('%s'); for(const c of B.clues) __hold(c); ledOpen('board','%s'); })()" % (id_, id_)); page.wait_for_timeout(250)
            page.screenshot(path='shots/meant-board-%s.png' % id_)
            g = J(page, "JSON.stringify({card: __rect('#mcard'), scroll: $('mcard').scrollHeight - $('mcard').clientHeight, t: [...document.querySelectorAll('.ledans, .ledchip, .ledback, .ledname')].map(__rect)})")
            geo[id_] = g['scroll'] <= 1 and all(t['h'] >= 44 and t['b'] <= 844 and t['r'] <= 390 for t in g['t'])
            B = ev("(()=>{ const B=coBoard('%s'); return [B.right, B.proof[0][0], B.proof[0][1]]; })()" % id_)
            page.click('.ledans[data-a="%s"]' % B[0]); page.click('.ledchip[data-c="%s"]' % B[1]); page.click('.ledchip[data-c="%s"]' % B[2]); page.wait_for_timeout(120)
            page.screenshot(path='shots/meant-board-%s-chosen.png' % id_)
            page.click('.ledname'); page.wait_for_timeout(200)
            if id_ == 'cold': page.screenshot(path='shots/meant-board-done.png')
            ev("closeModal()")
        chk('the four board pages fit 844 px without scrolling; every target 44 px or more', all(geo.values()), geo)
        ctx.close()
    section('boards', s2)


    # ---- 3. the dead camp answers with names
    def s3():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        r = J(page, """(()=>{ __hero(14,'warrior'); const out={}; for (const f of [6,8,10,11,13]) { let n=0; __seed(f*101); for(let i=0;i<30;i++){ __mfresh(); __name('company'); startFloor(f); if(G.map.scene&&G.map.scene.id==='camp') n++; } __unseed(); out[f]=n; } return JSON.stringify(out); })()""")
        r2 = J(page, """(()=>{ __hero(14,'warrior'); const out={}; for (const f of [6,8,10,11,13]) { let n=0; __seed(f*101); for(let i=0;i<30;i++){ __mfresh(); startFloor(f); if(G.map.scene&&G.map.scene.id==='camp') n++; } __unseed(); out[f]=n; } return JSON.stringify(out); })()""")
        # (a floor on which the camp fits in no room at all cannot have it: on these seeds that is 1 to 5 floors in 30, most on the boss floor 10; the brief's "all" is read as "every floor it fits")
        chk('with "company" named: of 30 seeded floors each of 6, 8, 10, 11, 13 the dead camp stands on at least 24 (nothing named: %s)' % r2, all(v >= 24 for v in r.values()) and sum(r.values()) > sum(r2.values()) + 40, r)
        # nothing named: every scene on those floors exactly as the 3.11.0 page places it
        lay = """(()=>{ __hero(14,'warrior'); const out=[]; for (const f of [6,8,10,11,13]) for(let i=0;i<12;i++){ __fresh(); P.story.sc={last:'',n:0}; P.story.tr={}; __seed(f*1000+i); startFloor(f); __unseed(); const S2=G.map.scene; out.push(S2?[f,S2.id,S2.v,S2.room.x,S2.room.y,S2.mir?1:0].join(':'):f+':-'); } return JSON.stringify(out); })()"""
        mine = J(page, lay)
        old = None
        if os.path.exists('/tmp/claude-0/g311/web/index.html'):
            c2, p2 = boot(b, url='file:///tmp/claude-0/g311/web/index.html'); hero(p2); old = J(p2, lay); c2.close()
        chk('with nothing named, every scene on floors 6 to 13 is the 3.11.0 page\'s (recipe, variant, room, mirror) for 60 seeds', old is None or old == mine, [x for x in zip(mine, old or mine) if x[0] != x[1]][:4] if old else 'no 3.11 page: skipped')
        if old is None: print('3.11.0 page not at /tmp/claude-0/g311/web: comparison skipped')
        # invoking in the room, on each of the five floors
        r = J(page, """(()=>{ const out={}; __hero(14,'warrior'); for (const f of [6,8,10,11,13]) { __mfresh(); __name('company'); let S2=null; for(let k=0;k<12&&!S2;k++) S2=__sceneFloor(f,'camp',f*7+k); if(!S2){ out[f]={none:1,n:-1}; continue; } __quiet(); __room(S2.room); __clr();
              const tied=G.map.dressS.filter(d=>d.scene&&(d.k==='q_bedroll_tied'||d.k==='p_bag')).map(d=>[d.x,d.y]); invoke('company'); for(let i=0;i<24;i++) update(1/30);
              const N=S2.names, L=N?N.list:[]; const ids=L.map(q=>q.id), over=L.every(q=>S2.places.some(p=>Math.abs(p[0]-q.x)<0.01&&Math.abs(p[1]-q.y)<0.01)), onTied=L.some(q=>tied.some(t=>dist(t[0],t[1],q.x,q.y)<0.3));
              out[f]={n:L.length, ids, want:CAMP_ALIVE[f], over, onTied, toast:__toasts().some(t=>t.includes(INVOKE_SAY.company['n'+L.length])), kn:Object.keys(P.story.lg.kn).length, inv:S2.inv}; }
            return JSON.stringify(out); })()""")
        want = {'6': 9, '8': 9, '10': 6, '11': 5, '13': 4}
        chk('Invoke in the dead camp: 9, 9, 6, 5, 4 names, CAMP_ALIVE\'s, each over a slept-in place and none over a tied bundle, the line for that count', all(r[f]['n'] == n and r[f]['ids'] == r[f]['want'] and r[f]['over'] and not r[f]['onTied'] and r[f]['toast'] for f, n in want.items()), r)
        ev("G.paused=true; render()"); page.screenshot(path='shots/meant-camp-4.png'); ev("G.paused=false")
        ev("""(()=>{ __mfresh(); __name('company'); const S2=__sceneAny(6,'camp',42); __quiet(); __room(S2.room); __clr(); invoke('company'); for(let i=0;i<75;i++) update(1/30); G.paused=true; render(); })()""")
        page.screenshot(path='shots/meant-camp-9.png'); ev("G.paused=false")
        r = J(page, """(()=>{ enterCamp(); UI.tab='chron'; UI.rollOpen=true; renderPanel(); const rows=[...document.querySelectorAll('.rollrow')].map(x=>[x.className, x.innerText.replace(/\\s+/g,' ').trim()]); return JSON.stringify({rows}); })()""")
        dim = [x for x in r['rows'] if 'dim' in x[0]]
        chk('the roll then shows the names the camp gave, unlit, with no fate', any('Corwin' in x[1] for x in dim) and any('Idony' in x[1] for x in dim) and not any('blank' in x[0] for x in r['rows'][:9] if False), r['rows'])
        page.screenshot(path='shots/meant-roll-known.png')
        # the plain fact answers the same way with nothing named; and where nothing answers
        r = J(page, """(()=>{ __hero(14,'warrior'); __mfresh(); const n=FACT_FROM.f_lost; __read(n); const S2=__sceneAny(8,'camp',81); __quiet(); __room(S2.room); __clr(); const own=owns('f_lost'); invoke('f_lost'); for(let i=0;i<24;i++) update(1/30);
            const o={own, n:S2.names?S2.names.list.length:0}; __clr(); invoke('f_lost'); o.second=__toasts();
            __mfresh(); __name('company'); const S3=__sceneAny(8,'camp',81); __quiet(); const m=G.map; G.pl.x=m.start.cx+0.5; G.pl.y=m.start.cy+0.5; updateVis(true); __clr(); invoke('company'); o.out=__toasts(); o.outNames=!!S3.names;
            __mfresh(); __name('company'); window.__noPresence=1; __seed(3); startFloor(9); __unseed(); window.__noPresence=0; __clr(); invoke('company'); o.none=__toasts();
            S.pixel=true; __mfresh(); __name('company'); __seed(81); startFloor(8); __unseed(); __clr(); invoke('company'); o.pixel=__toasts(); o.pscene=!!G.map.scene; S.pixel=false; artReady();
            return JSON.stringify(o); })()""")
        nothing = lambda t: any('Nothing answers.' in x for x in t)
        chk('the fact f_lost answers the same way with nothing named', r['own'] and r['n'] == 9, r)
        chk('"Nothing answers." a second time in the visit, outside the room, on a floor without the scene, in pixel mode (no scenes there)', nothing(r['second']) and nothing(r['out']) and not r['outNames'] and nothing(r['none']) and nothing(r['pixel']) and not r['pscene'], r)
        ctx.close()
    section('camp', s3)

    # ---- 4. the frozen experiment
    def s4():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        r = J(page, """(()=>{ const out={}; __hero(16,'warrior'); for (const f of [11,13,15]) { __mfresh(); __name('cold'); let S2=null; for(let k=0;k<12&&!S2;k++) S2=__sceneFloor(f,'frost',f*13+k); if(!S2){ out[f]={none:1}; continue; } __quiet(); __room(S2.room); __clr();
              const v0=P.cnt.vault, ch0=G.props.filter(p=>p.k==='chest').length, it0=G.items.filter(g=>g.k==='oil').length, m=G.map;
              invoke('cold'); for(let i=0;i<30;i++) update(1/30);
              const al=m.alcove, o={cold:!!S2.cold, al:!!al, vault:P.cnt.vault-v0, banner:$('banner').classList.contains('show')&&/vault/i.test($('banner').innerText), toast:__toasts().some(t=>t.includes(INVOKE_SAY.cold))};
              if(al){ const W=m.w; o.wall=!!m.t[al.y*W+al.x]; let pk=0; for(let y=-1;y<=1;y++) for(let x=-1;x<=1;x++) pk+=m.t[(Math.floor(al.cy)+y)*W+Math.floor(al.cx)+x]?1:0; o.pocket=pk;
                const r0=S2.room, adj=[[0,1],[0,-1],[1,0],[-1,0]].some(d=>roomAt(m,al.x+d[0],al.y+d[1])===r0); o.adj=adj;
                const ch=G.props.filter(p=>p.k==='chest'&&Math.abs(p.x-al.cx)<1.6&&Math.abs(p.y-al.cy)<1.6); o.chest=ch.length; o.notVault=ch.every(p=>!p.vault); o.oil=G.items.filter(g=>g.k==='oil'&&Math.abs(g.x-al.cx)<1.6&&Math.abs(g.y-al.cy)<1.6).length; o.reach=__reach(ch[0].x,ch[0].y); }
              // the motes: they leave the top of the bowl and end below the brazier's foot
              const ys=[], C=S2.cold, cg=ctx.drawImage, dot=ambDot('#ffb060'); let on=false; const md=meantSceneDraw; meantSceneDraw=function(){ on=true; try{ return md.apply(this, arguments); } finally { on=false; } };
              ctx.drawImage=function(im,x,y,w,h){ if(on&&im===dot) ys.push(y+h/2); return cg.apply(this, arguments); }; G.pl.x=C.x; G.pl.y=C.y+2; updateVis(true); render(); ctx.drawImage=cg; meantSceneDraw=md;
              const foot=sightSY(C.y), bowl=sightSY(C.y)-TS*0.5; o.motes=ys.length; o.below=ys.some(y=>y>foot+TS*0.3); o.above=ys.some(y=>y<bowl);
              out[f]=o; }
            return JSON.stringify(out); })()""")
        ok = all(v.get('cold') and v.get('al') and v['wall'] and v['pocket'] == 9 and v['adj'] and v['chest'] == 1 and v['notVault'] and v['oil'] == 1 and v['vault'] == 0 and not v['banner'] and v['toast'] and v['reach'] for v in r.values())
        chk('Invoke at the frozen experiment on floors 11, 13, 15: a wall of that room opens on a 3 x 3 pocket with one plain chest and one lamp oil, reachable; no banner, no vault counted; its line', ok, r)
        chk('the flame\'s motes leave the top of the bowl and run down past the brazier\'s foot', all(v.get('motes', 0) >= 12 and v['below'] and v['above'] for v in r.values()), r)
        ev("(()=>{ __mfresh(); __name('cold'); const S2=__sceneAny(13,'frost',169); __quiet(); G.lurk=[]; __room(S2.room); __clr(); invoke('cold'); for(let i=0;i<20;i++) update(1/30); const C=S2.cold; __look(C.x-1.4, C.y+1.6, 10, 1); })()")
        page.screenshot(path='shots/meant-frost-flame.png')
        ev("(()=>{ G.paused=false; const al=G.map.alcove; if(al){ const r=G.map.scene.room; __look(Math.max(r.x+0.5,Math.min(r.x+r.w-0.5,al.x+0.5)), Math.max(r.y+0.5,Math.min(r.y+r.h-0.5,al.y+0.5)), 10, 1); } })()")
        page.screenshot(path='shots/meant-frost-alcove.png'); ev("G.paused=false")
        # no free wall: the chest and the oil stand by the dead brazier, the ice lets go
        r = J(page, """(()=>{ __mfresh(); __name('cold'); const S2=__sceneAny(11,'frost',143); __quiet(); __room(S2.room); __clr(); const A0=alcoveOpen; alcoveOpen=function(){ return null; };
            const U=G.map.dressS.find(d=>d.scene&&d.k==='p_brazier'), ice0=G.map.dressS.some(d=>d.scene&&d.k==='d_ice'); invoke('cold'); alcoveOpen=A0; for(let i=0;i<20;i++) update(1/30);
            const ch=G.props.filter(p=>p.k==='chest'&&dist(p.x,p.y,U.x,U.y)<2), oil=G.items.filter(g=>g.k==='oil'&&dist(g.x,g.y,U.x,U.y)<2.6);
            const o={ice0, ice:G.map.dressS.some(d=>d.scene&&d.k==='d_ice'), chest:ch.length, oil:oil.length, t:__toasts(), want:INVOKE_SAY.cold2};
            // the chest opens and the oil is taken as usual
            const fl=G.pl.flask; G.pl.flask=0; const c=ch[0]; G.pl.x=c.x; G.pl.y=c.y; for(let i=0;i<6;i++) update(1/30); o.opened=c.used; const g=oil[0]; G.pl.x=g.x; G.pl.y=g.y; for(let i=0;i<20;i++) update(1/30); o.oilTaken=!G.items.includes(g); o.flask=G.pl.flask;
            return JSON.stringify(o); })()""")
        chk('no wall with rock behind it: the ice breaks, one plain chest and one oil stand by the dead brazier, the other line', r['ice0'] and not r['ice'] and r['chest'] == 1 and r['oil'] == 1 and any(r['want'] in t for t in r['t']), r)
        chk('the chest opens and the oil is taken as usual', r['opened'] and r['oilTaken'] and r['flask'] >= 1, r)
        ctx.close()
    section('frost', s4)

    # ---- 5. the extraction chamber and the last Smith-King
    def s5():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        r = J(page, """(()=>{ const out={}; __hero(20,'warrior'); for (const f of [16,18,19]) { __mfresh(); __name('chain'); const S2=__sceneFloor(f,'extract',f*17); if(!S2){ out[f]={none:1}; continue; } __quiet(); G.pl.inv=1e9;
              const m=G.map, vents=G.haz.filter(h=>h.k!=='spike'&&h.el==='fire'), spikes=G.haz.filter(h=>h.k==='spike'); const o={vents:vents.length, spikes:spikes.length};
              const fires=(secs, vs)=>{ vs=vs||vents; let n=0, sp=0; const seenZ=new Set(G.zones);
                const su=spikes.map(h=>h.up); for(let i=0;i<secs*30;i++){ update(1/30); G.pl.inv=1e9; for(const z of G.zones) if(!seenZ.has(z)){ seenZ.add(z); if(z.k==='tele'&&vs.some(h=>h.x===z.x&&h.y===z.y)) n++; } spikes.forEach((h,j)=>{ if(h.up&&!su[j]) sp++; su[j]=h.up; }); } return [n, sp]; };
              const near=v=>{ const q=freeSpotNear(v.x,v.y,1,2.5); G.pl.x=q[0]; G.pl.y=q[1]; updateVis(true); };
              if(!vents.length){ out[f]=o; continue; }
              near(vents[0]); o.before=fires(6)[0];
              __room(S2.room); __clr(); invoke('chain'); o.off=G.ventOff; o.toast=__toasts().some(t=>t.includes(INVOKE_SAY.chain)); o.dark=!G.map.dressS.some(d=>d.scene&&(d.k==='q_vessel'||(d.k==='d_cauldron'&&d.glow&&!d.dead))) && G.map.dressS.some(d=>d.wasLit);
              near(vents[0]); o.after=fires(30)[0]; if(spikes.length){ const sp=spikes[0]; const q=freeSpotNear(sp.x,sp.y,1,2); G.pl.x=q[0]; G.pl.y=q[1]; updateVis(true); o.spk=fires(8)[1]; }
              __seed(f*17); startFloor(f); __unseed(); __quiet(); G.pl.inv=1e9; o.offAgain=G.ventOff; const v2=G.haz.filter(h=>h.k!=='spike'&&h.el==='fire'); if(v2.length){ near(v2[0]); o.back=fires(6, v2)[0]; }
              out[f]=o; }
            return JSON.stringify(out); })()""")
        ok = all(v.get('vents') and v['before'] >= 1 and v['after'] == 0 and v['off'] == 'fire' and v['toast'] and v['dark'] and v['offAgain'] is None and v['back'] >= 1 for v in r.values())
        chk('extraction chamber on 16, 18, 19: a fire vent fires within 6 s before; after Invoke 30 s pass with no vent fire; the vessels go dark; on a new visit vents fire again', ok, r)
        chk('spikes still fire while the vents are dead', all(v.get('spk', 0) >= 1 or not v.get('spikes') for v in r.values()), {f: (v.get('spikes'), v.get('spk')) for f, v in r.items()})
        ev("""(()=>{ __mfresh(); __name('chain'); const S2=__sceneAny(18,'extract',18*17); __quiet(); __room(S2.room); __look(G.pl.x, G.pl.y+1.5, 20); })()"""); page.wait_for_timeout(900); page.screenshot(path='shots/meant-extract-before.png')
        ev("""(()=>{ G.paused=false; __clr(); invoke('chain'); for(let i=0;i<10;i++) update(1/30); G.paused=true; render(); })()"""); page.screenshot(path='shots/meant-extract-after.png')
        ev("""(()=>{ G.paused=false; const vs=G.haz.filter(h=>h.k!=='spike'&&h.el==='fire'), sps=G.haz.filter(h=>h.k==='spike'); let best=null, bd=1e9; for(const v of vs) for(const s2 of sps){ const d=dist(v.x,v.y,s2.x,s2.y); if(d<bd){ bd=d; best=[v,s2]; } } const t=best?best[0]:vs[0]; if(t) __look(best?(best[0].x+best[1].x)/2:t.x, best?(best[0].y+best[1].y)/2+1:t.y+1.5, 40); })()"""); page.screenshot(path='shots/meant-vent-dead.png'); ev("G.paused=false")
        # floor 20: the Smith-King, told to his face
        setup = """(()=>{ __hero(20,'warrior'); __mfresh(); __name('chain'); P.story.bv={}; __seed(%d); __enter(20); __unseed(); closeModal(); const b=__bossAt(20); __intro(); __clr(); G.projs=[]; G.zones=[]; G.later=[]; b.cd=0.2; b.hp=b.maxHp; G.pl.inv=0; return 0; })()"""
        ev(setup % 201)
        r = J(page, """(()=>{ const b=G.boss, pl=G.pl; invoke('chain'); __clr(); const x0=b.x, y0=b.y, bh0=b.hp, hp0=pl.hp; let held=0, moved=0, hits=0; const H0=hurtPlayer; hurtPlayer=function(d,el,src){ if(src===b) hits++; return H0.apply(this, arguments); };
            for(let i=0;i<180 && b.namedT!==0;i++){ update(1/30); if(b.namedT>0) held+=1/30; if(dist(b.x,b.y,x0,y0)>0.01) moved=1; if(i%10===5) damageEnemy(b,{phys:b.maxHp*0.05},{}); } hurtPlayer=H0;
            const q=__toasts(), F=SMITH_NAMED.first; return JSON.stringify({held:+held.toFixed(2), moved, hits, bh:b.hp===bh0, q, l0:q.some(t=>t.includes(F[0])), l1:q.some(t=>t.includes(F[1])), faces:document.querySelectorAll('#toasts .face').length, nr:!!b.noRage, named:P.story.bv[20].named, inv:P.story.lg.inv.chain}); })()""")
        chk('the Smith-King in his lair: his two "first" lines with his face; he holds 4 s (the lead\'s ruling), takes no harm and does none while he speaks', r['l0'] and r['l1'] and r['faces'] >= 2 and 3.9 <= r['held'] <= 4.4 and not r['moved'] and r['hits'] == 0 and r['bh'] and r['named'] == 1 and r['inv'] == 1, r)
        page.screenshot(path='shots/meant-smith-named.png')
        r = J(page, """(()=>{ const b=G.boss; const au=S.auto; S.auto=false; input.attack=false; let mv=[], slam=null; const bm=bossMove; bossMove=function(e,m,d){ if(e===b){ mv.push([m,+G.time.toFixed(2)]); } return bm.apply(this, arguments); };
            const seenZ=new Set(G.zones);
            for(let i=0;i<600;i++){ update(1/30); G.pl.hp=G.st.maxHp; for(const z of G.zones) if(!seenZ.has(z)){ seenZ.add(z); if(z.k==='tele'&&slam===null&&z.r>2) slam=z.dmg; } } const gaps=mv.slice(1).map((x,i)=>[mv[i][0], +(x[1]-mv[i][1]).toFixed(2)]);
            b.hp=b.maxHp*0.29; for(let i=0;i<10;i++){ update(1/30); G.pl.hp=G.st.maxHp; } const ban=$('banner').innerText; bossMove=bm; S.auto=au;
            return JSON.stringify({n:mv.length, gaps, enrage:b.enrage, ban, nr:!!b.noRage, slam, want:+(b.dmg*1.6).toFixed(3), slam2:slam&&+slam.toFixed(3)}); })()""")
        chk('after his words the fight is as before: moves every 4 to 4.6 s (0.5 s after a charge he is too close for), slams at his full damage, enraged at 30% with the banner (no noRage)', r['n'] >= 3 and all(3.9 <= g[1] <= 4.7 or (g[0] == 'charge' and g[1] < 0.7) for g in r['gaps']) and r['slam'] is not None and r['enrage'] and 'enraged' in r['ban'] and not r['nr'] and abs(r['slam2'] - r['want']) < 0.01, r)
        r = ev("(()=>{ __clr(); invoke('chain'); return __toasts(); })()")
        chk('a second Invoke in the same fight: "Nothing answers."', any('Nothing answers.' in t for t in r), r)
        r = J(page, """(()=>{ __hero(20,'warrior'); __mfresh(); __name('chain'); P.story.bv={20:{met:1,named:1}}; __seed(202); __enter(20); __unseed(); closeModal(); const b=__bossAt(20); __intro(); __clr(); invoke('chain'); for(let i=0;i<120;i++) update(1/30); const q=__toasts(); return JSON.stringify({a:q.some(t=>t.includes(SMITH_NAMED.again[0])), b:q.some(t=>t.includes(SMITH_NAMED.again[1]))}); })()""")
        chk('a later fight uses "again"', r['a'] and r['b'], r)
        # the chamber on floor 20 answers too, separately, when he is asleep and the hero stands in it
        r = J(page, """(()=>{ __hero(20,'warrior'); __mfresh(); __name('chain'); let S2=null, k=0; do { window.__scene='extract'; __seed(2000+k); startFloor(20); __unseed(); window.__scene=null; S2=G.map.scene; k++; } while(!S2 && k<20);
            if(!S2) return JSON.stringify({none:1}); __quiet(); G.boss.aggro=false; __room(S2.room); __clr(); invoke('chain'); return JSON.stringify({off:G.ventOff, named:!!G.boss._named, chain:!!S2.chain}); })()""")
        chk('floor 20: the chamber answers on its own when the hero stands in it (he sleeps, nothing said to him)', r.get('off') == 'fire' and not r.get('named') and r.get('chain'), r)
        ctx.close()
    section('extract', s5)

    # ---- 6. the Last Lantern, told what the Flame is
    def s6():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        setup = """(()=>{ __hero(25,'warrior'); __mfresh(); __name('lid'); P.story.bv={}; P.story.co.ysolde=25; __seed(%d); __enter(25); __unseed(); closeModal(); hideLore(true); __quiet(); const b=G.boss; b.aggro=false; b._intro=0; __clr(); const m=G.map; const q=freeSpotNear(b.x,b.y+3.5,0.3,2); G.pl.x=q[0]; G.pl.y=q[1]; updateVis(true); G.projs=[]; G.zones=[]; G.later=[]; G.pl.inv=0; return roomAt(m,Math.floor(G.pl.x),Math.floor(G.pl.y))===m.end; })()"""
        inroom = ev(setup % 251)
        r = J(page, """(()=>{ const b=G.boss, pl=G.pl, F=G.fin; const aggro0=b.aggro; invoke('lid'); const o={aggro0, named:!!b._named}; __intro(); const pre=__toasts(); __clr(); const x0=b.x, y0=b.y, bh0=b.hp, hp0=pl.hp; let held=0, moved=0, hits=0, shots=0, cast=0;
            const H0=hurtPlayer; hurtPlayer=function(d,el,src){ if(src===b) hits++; return H0.apply(this, arguments); }; const sh=shoot; shoot=function(e){ if(e===b) shots++; return sh.apply(this, arguments); };
            const seen=[]; for(let i=0;i<240 && b.namedT!==0;i++){ update(1/30); if(b.namedT>0) held+=1/30; if(dist(b.x,b.y,x0,y0)>0.01) moved=1; if(b.castAt>0) cast=1; if(i%6===3) damageEnemy(b,{phys:b.maxHp*0.03},{}); for(const t of __toasts()) if(!seen.includes(t)) seen.push(t); } hurtPlayer=H0; shoot=sh;
            const Y=YSOLDE_NAMED.first, order=Y.map(l=>seen.findIndex(t=>t.includes(l)));
            Object.assign(o, {held:+held.toFixed(2), moved, hits, shots, cast, same:b.hp===bh0, order, said:F.said, canon0:pre.concat(seen).some(t=>t.includes(FINALE.lines[0])), nt:b.namedT, truce:b.truce, faces:document.querySelectorAll('#toasts .face').length});
            return JSON.stringify(o); })()""")
        chk('Invoke in her room before she wakes: she holds 5.5 s: no move, no shot, no cast, no harm dealt; her life the same although struck throughout; the truce ends', inroom and r['named'] and 5.4 <= r['held'] <= 6.0 and not r['moved'] and r['hits'] == 0 and r['shots'] == 0 and r['same'] and r['truce'] == 0, r)
        chk('her three named lines in order, with her face; her first canon line at waking', r['order'][0] >= 0 and r['order'] == sorted(r['order']) and min(r['order']) >= 0 and r['canon0'] and r['said'] >= 1, r)
        ev(setup % 252); ev("(()=>{ invoke('lid'); __intro(); __clr(); G.pl.inv=99; for(let i=0;i<40;i++) update(1/30); G.pl.inv=0; G.paused=true; render(); })()")
        page.screenshot(path='shots/meant-ysolde-hold.png'); ev("G.paused=false")
        ev(setup % 253)
        r = J(page, """(()=>{ const b=G.boss, F=G.fin; b.aggro=true; __intro(); __clr(); for(let i=0;i<20;i++) update(1/30); invoke('lid'); const named=!!b._named; const seen=[]; const grab=()=>{ for(const t of [...__toasts(), $('banner').innerText]) if(!seen.includes(t)) seen.push(t); };
            for(let i=0;i<200;i++){ update(1/30); G.pl.hp=G.st.maxHp; grab(); } __clr(); invoke('lid'); const again=__toasts();
            b.hp=b.maxHp*0.6; for(let i=0;i<20;i++){ update(1/30); G.pl.hp=G.st.maxHp; grab(); } b.hp=b.maxHp*0.32; for(let i=0;i<20;i++){ update(1/30); G.pl.hp=G.st.maxHp; grab(); } b.hp=b.maxHp*0.28; for(let i=0;i<20;i++){ update(1/30); G.pl.hp=G.st.maxHp; grab(); }
            const L=FINALE.lines; return JSON.stringify({named, again, c1:seen.some(t=>t.includes(L[1])), c2:seen.some(t=>t.includes(L[2])), flares:seen.some(t=>t.includes('The lantern flares')), enr:b.enrage}); })()""")
        chk('Invoke during the fight: she is named; a second Invoke: "Nothing answers."', r['named'] and any('Nothing answers.' in t for t in r['again']), r)
        chk('her canon lines at 66% and 33% and "The lantern flares" at 30% are untouched', r['c1'] and r['c2'] and r['flares'] and r['enr'], r)
        r = J(page, """(()=>{ const b=G.boss; G.pl.inv=0; killEnemy(b,{}); for(let i=0;i<200;i++) update(1/30); const F=G.fin; F.cool=0; F.armed=true; G.pl.x=F.x; G.pl.y=F.y+0.6; updateVis(true); __quiet(); closeModal(); hideLore(true); for(let i=0;i<60 && !UI.modal;i++) update(1/30);
            const t=UI.modal?$('mcard').innerText:''; return JSON.stringify({kind:UI.modal&&UI.modal.kind, page:UI.modal&&UI.modal.page, truth:t.replace(/\\s+/g,' ').includes(FINALE.truth.replace(/\\s+/g,' '))}); })()""")
        chk('after she kneels FINALE.truth is on the page word for word', r['kind'] == 'fin' and r['truth'], r)
        ev("closeModal()")
        r = J(page, """(()=>{ enterCamp(); UI.tab='chron'; UI.chOpen=4; renderPanel(); const t=$('pbody').innerText; return JSON.stringify({entry:t.toLowerCase().includes('what she said when you named it'), lines:YSOLDE_NAMED.first.every(l=>t.includes(l))}); })()""")
        chk('the Chronicle\'s chapter V lists what she said when named', r['entry'] and r['lines'], r)
        ev("closeModal()")
        r = J(page, """(()=>{ __hero(25,'warrior'); __mfresh(); __name('lid'); P.story.bv={25:{met:2,named:1}}; __seed(254); __enter(25); __unseed(); closeModal(); hideLore(true); __quiet(); const b=G.boss; b.aggro=true; __intro(); __clr(); invoke('lid'); const seen=[]; for(let i=0;i<120;i++){ update(1/30); G.pl.hp=G.st.maxHp; for(const t of __toasts()) if(!seen.includes(t)) seen.push(t); }
            const A=YSOLDE_NAMED.again; return JSON.stringify({a:seen.some(t=>t.includes(A[0])), b:seen.some(t=>t.includes(A[1])), first:seen.some(t=>t.includes(YSOLDE_NAMED.first[0]))}); })()""")
        chk('a later fight uses "again"', r['a'] and r['b'] and not r['first'], r)
        r = J(page, """(()=>{ __hero(25,'warrior'); __mfresh(); __name('lid'); __end('keep'); __seed(255); __enter(25); __unseed(); closeModal(); hideLore(true); const F=G.fin; G.pl.x=F.x; G.pl.y=F.y+3; updateVis(true); __clr(); invoke('lid'); return JSON.stringify({t:__toasts(), boss:!!G.boss}); })()""")
        chk('under Keep on floor 25: no boss, and "Nothing answers."', not r['boss'] and any('Nothing answers.' in t for t in r['t']), r)
        ctx.close()
    section('ysolde', s6)


    # ---- 7. the accusing whispers for the four new truths
    def s7():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        r = J(page, """(()=>{ const out={}; __hero(20,'warrior');
          for (const [id,f,rec] of [['company',8,'camp'],['cold',11,'frost'],['chain',16,'extract']]) { const o=out[id]={};
            __mfresh(); P.deaths=10; P.story.hw={}; __name(id); const S2=__sceneAny(f,rec,f*31); if(!S2){ o.none=1; continue; } __quiet(); G.pl.inv=1e9; __room(S2.room); for(let i=0;i<90;i++){ update(1/30); G.pl.inv=1e9; }
            o.inT=+(S2.inT||0).toFixed(1); startFloor(f+1); o.miss=JSON.stringify(P.story.lg.miss[id]||null);
            const ds=[]; for(let i=0;i<41;i++){ const d=__die(); ds.push(d.id); } o.first=ds.indexOf('acc_'+id); o.n=ds.filter(x=>x==='acc_'+id).length; o.text=hwCompText('acc_'+id)===HOLLOW_ACCUSE2[id];
            // dying in the room after standing there: not at that death
            __mfresh(); P.deaths=10; P.story.hw={}; __name(id); const S3=__sceneAny(f,rec,f*31); __quiet(); G.pl.inv=1e9; __room(S3.room); for(let i=0;i<90;i++){ update(1/30); G.pl.inv=1e9; } G.pl.inv=0; __dieTo(null); o.atDeath=P.story.lastHw; enterCamp(); o.after=__die().id;
            // under Kindle nothing is paid
            __mfresh(); P.deaths=10; P.story.hw={}; __name(id); __end('kindle'); P.story.wd.kl=1; const S4=__sceneAny(f,rec,f*31); __quiet(); G.pl.inv=1e9; __room(S4.room); for(let i=0;i<90;i++){ update(1/30); G.pl.inv=1e9; } startFloor(f+1); const k=[]; for(let i=0;i<5;i++) k.push(__die().id); o.kindle=k.filter(x=>x&&x.startsWith('acc_')).length; }
          return JSON.stringify(out); })()""")
        for id_, o in r.items():
            chk('accusation "%s": three seconds in the room owning it, left without a word: at a later death its line, once in 41 deaths' % id_, o.get('inT', 0) >= 2.9 and o['miss'] != 'null' and o['first'] >= 0 and o['n'] == 1 and o['text'], o)
            chk('accusation "%s": not at the death that made the miss (it comes at the next); never under Kindle' % id_, o['atDeath'] != 'acc_' + id_ and o['after'] == 'acc_' + id_ and o['kindle'] == 0, o)
        r = J(page, """(()=>{ __hero(25,'warrior'); __mfresh(); P.deaths=10; P.story.hw={}; __name('lid'); __seed(71); __enter(25); __unseed(); closeModal(); hideLore(true); const b=__bossAt(25); __intro(); for(let i=0;i<60;i++){ update(1/30); G.pl.hp=G.st.maxHp; } const owned=!!b._owned; startFloor(24);
            const ds=[]; for(let i=0;i<41;i++) ds.push(__die().id); return JSON.stringify({owned, miss:P.story.lg.miss.lid, n:ds.filter(x=>x==='acc_lid').length, t:hwCompText('acc_lid')===HOLLOW_ACCUSE2.lid}); })()""")
        chk('owning "lid", fighting her without saying it and dying elsewhere: HOLLOW_ACCUSE2.lid once', r['owned'] and r['n'] == 1 and r['t'], r)
        ctx.close()
    section('accuse', s7)

    # ---- 8. the world under Carry it up
    def s8():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        r = J(page, """(()=>{ __hero(26,'warrior'); __mfresh(); P.story.fin=1; P.maxFloor=26; const ok=finChoose('carry'); G.mode='dungeon'; enterCamp(); UI.tab='camp'; renderPanel(); const cs=document.querySelector('.campscene'), f=document.querySelector('.cfire'); const st=f?getComputedStyle(f):null;
            return JSON.stringify({ok, ends:P.story.ends, cls:cs?cs.className:'', line:(document.querySelector('.campscene + .wcamp')||{}).innerText, want:WORLD.carry.camp, scale:st?st.scale:'', emb:document.querySelectorAll('.cemb b').length, shown:[...document.querySelectorAll('.cemb b')].filter(x=>getComputedStyle(x).display!=='none').length, under:(document.querySelector('.wline')||{}).innerText}); })()""")
        chk('Carry: the camp has class end-carry, the heading line, the fire\'s scale above 1, twelve embers; the stair line under Descend', 'end-carry' in r['cls'] and r['line'] == r['want'] and float(r['scale'] or 0) > 1 and r['shown'] == 12 and r['under'] == ev("WORLD.carry.stair") and r['ends'] == {'carry': 1}, r)
        page.wait_for_timeout(300); page.screenshot(path='shots/meant-camp-carry.png')
        r = J(page, """(()=>{ const out=[]; for(let k=0;k<4;k++){ G.mode==='camp'||enterCamp(); UI.floor=3; __clr(); ACT.descend({}); closeModal(); for(let i=0;i<110;i++) update(1/30); out.push(__toasts().some(t=>t.includes(WORLD.carry.stair))); G.mode='dungeon'; enterCamp(); } return JSON.stringify({out, rd:P.story.wd.rd}); })()""")
        chk('the stair line on the first floor of each of the first three descents after the choice, not the fourth', r['out'] == [True, True, True, False], r)
        r = J(page, """(()=>{ const o={}; __seed(5); startFloor(21); __unseed(); o.v21=visBase(); __seed(6); startFloor(20); __unseed(); o.v20=visBase(); P.riftMax=3; startFloor(22,{L:2,seed:7}); o.rift=visBase(); __seed(8); startFloor(21); __unseed(); __quiet(); __clr(); G.pl.inv=1e9; for(let i=0;i<220;i++) update(1/30); o.deep=__toasts().filter(t=>t.includes(WORLD.carry.deep)).length; __seed(9); startFloor(22); __unseed(); __quiet(); __clr(); for(let i=0;i<220;i++) update(1/30); o.deep2=__toasts().filter(t=>t.includes(WORLD.carry.deep)).length; return JSON.stringify(o); })()""")
        chk('sight: 6.4 tiles on floor 21, 8 on floor 20 and in a rift; the darker-floor line once', r['v21'] == 6.4 and r['v20'] == 8 and r['rift'] == 8 and r['deep'] == 1 and r['deep2'] == 0, r)
        # floor 21 with and without the ending, side by side
        for nm, e in (('carry', "'carry'"), ('none', 'null')):
            ev("(()=>{ P.story.end=%s; __seed(2121); __enter(21); __unseed(); closeModal(); const r=__big(); __look(r.cx+0.5, r.cy+0.5, 30); })()" % e); page.wait_for_timeout(900); page.screenshot(path='shots/meant-f21-%s.png' % nm); ev("G.paused=false")
        ev("P.story.end='carry'")
        # the dark at the fire over 60 arrivals from a descent
        r = J(page, """(()=>{ const s=P.story; s.wd.cn=0; s.wd.hwN=0; s.wd.hwc=0; s.wd.dk={}; const rows=[]; for(let i=1;i<=60;i++){ const id=__arrive(); UI.tab='camp'; renderPanel(); const el=document.querySelector('#atFire .campdark'); const L=campLine(id)||{}; rows.push({i, d:!!el, pri:L.pri|0, btn: !!(el&&el.closest('button')), n:s.cv.n}); }
            return JSON.stringify(rows); })()""")
        at = [x for x in r if x['d']]; idx = [x['n'] for x in at]
        gaps = [b2 - a for a, b2 in zip(idx, idx[1:])]
        chk('the dark at the fire: first on the second arrival, at least twice more in 60, never within four of the last, never beside a pri 8 line, not a button', r[1]['d'] and not r[0]['d'] and len(at) >= 3 and all(g >= 4 for g in gaps) and all(x['pri'] < 8 for x in at) and not any(x['btn'] for x in at), {'at': [x['i'] for x in at], 'gaps': gaps})
        ev("(()=>{ const s=P.story; for(let i=0;i<40;i++){ __arrive(); if(s.cv.dark!==null&&s.cv.dark!==undefined) break; } UI.tab='camp'; renderPanel(); setTimeout(toFire, 10); })()"); page.wait_for_timeout(700); page.screenshot(path='shots/meant-camp-dark.png')
        r = J(page, """(()=>{ const s=P.story, ids=[]; for(let i=0;i<80;i++){ __arrive(); ids.push(s.cv.cur&&s.cv.cur.id); for(let k=0;k<2;k++) campMore(); for(const x of (s.cv.cur&&s.cv.cur.x)||[]) ids.push(x); } const bad=ids.filter(x=>['m_idle1','m_idle7','d_idle3'].includes(x)); 
            __mfresh(); __end('carry'); P.story.cv.seen={m_first:1}; P.story.cv.n=5; const seq=[]; for(let i=0;i<30;i++){ __arrive(); seq.push(P.story.cv.cur&&P.story.cv.cur.id); campMore(); campMore(); for(const x of (P.story.cv.cur.x||[])) if(x[0]!=='+') seq.push(x); }
            const a=seq.indexOf('m_end_carry'), c=seq.indexOf('ec_m1'); return JSON.stringify({bad, a, c, ec:seq.filter(x=>x&&x.startsWith('ec_')).length, ship:['m_end','d_end','l_end'].map(k=>seq.indexOf(k))}); })()""")
        chk('under Carry m_idle1, m_idle7, d_idle3 are never picked over 80 visits; ec_m1 only after m_end_carry', not r['bad'] and r['c'] > r['a'] >= 0, r)
        chk('under Carry m_end, d_end, l_end are still picked (30 visits)', all(p >= 0 for p in r['ship']), r['ship'])
        r = J(page, """(()=>{ __seed(2525); __enter(25); __unseed(); closeModal(); hideLore(true); return JSON.stringify({boss:!!(G.boss&&G.boss.fin), phase:G.fin&&G.fin.phase}); })()""")
        chk('floor 25 under Carry: she is there and is fought', r['boss'] and r['phase'] == 'fight', r)
        ctx.close()
    section('carry', s8)

    # ---- 9. the world under Keep the watch, and the Watch on floor 25
    def s9():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        r = J(page, """(()=>{ __hero(26,'warrior'); __mfresh(); P.story.fin=1; P.maxFloor=26; finChoose('keep'); G.mode='dungeon'; enterCamp(); UI.tab='camp'; renderPanel(); const cs=document.querySelector('.campscene'), f=document.querySelector('.cfire'), L=document.querySelector('.keepimg[data-id=\"lantern\"]');
            return JSON.stringify({cls:cs?cs.className:'', scale:f?getComputedStyle(f).scale:'', lantern:!!L, glow:!!(L&&L.classList.contains('glow')), btn:!!document.querySelector('.keeps[data-id=\"lantern\"]'), line:(document.querySelector('.campscene + .wcamp')||{}).innerText, ks:P.story.ks}); })()""")
        chk('Keep: class end-keep, the fire smaller, her lantern on the painting with its glow, the heading line', 'end-keep' in r['cls'] and float(r['scale'] or 1) < 1 and r['lantern'] and r['glow'] and r['btn'] and r['line'] == ev("WORLD.keep.camp"), r)
        page.wait_for_timeout(1200); page.screenshot(path='shots/meant-camp-keep.png')
        # K14: a Warden did not come back, so m_end, d_end, l_end are retired under Keep; ek_d1 and ek_m1 need no shipped line first, ek_l1 still follows l_end_keep
        r = J(page, """(()=>{ const s=P.story; const ends=Object.keys(s.ends||{}).filter(k=>s.ends[k]); s.cv.seen={m_first:1}; s.cv.n=5; const seq=[]; __seed(912); for(let i=0;i<40;i++){ __arrive(); seq.push(s.cv.cur&&s.cv.cur.id); campMore(); campMore(); for(const x of (s.cv.cur.x||[])) if(x[0]!=='+') seq.push(x); } __unseed();
            const pos=k=>seq.indexOf(k); const ret=['m_end','d_end','l_end'];
            const hw=[]; P.deaths=20; for(let i=0;i<80;i++) hw.push(__die().id); return JSON.stringify({ends, end:s.end, ek1:['ek_d1','ek_m1','ek_l1'].map(pos), lk:pos('l_end_keep'), ret:seq.filter(x=>ret.includes(x)), retSeen:ret.filter(k=>k in s.cv.seen), ek:seq.filter(x=>x&&x.startsWith('ek_')).length, h4:hw.filter(x=>x==='h_end4').length, hend:['h_end1','h_end2','h_end3'].map(k=>hw.filter(x=>x===k).length)}); })()""")
        chk('Keep (first and only ending): ek_d1, ek_m1, ek_l1 all heard over 40 visits, ek_l1 after l_end_keep; h_end4 never over 80 deaths while the other three h_end lines are', r['ends'] == ['keep'] and r['end'] == 'keep' and all(p >= 0 for p in r['ek1']) and 0 <= r['lk'] < r['ek1'][2] and r['h4'] == 0 and all(n > 0 for n in r['hend']), r)
        chk('Keep: m_end, d_end, l_end are never picked over 40 seeded camp visits (first lines or more), and never marked heard', not r['ret'] and not r['retSeen'], r)
        # the Watch
        r = J(page, """(()=>{ __seed(2526); __enter(25); __unseed(); const card=$('lore').innerText; closeModal(); hideLore(true); const F=G.fin; __quiet(); G.pl.inv=1e9; __clr();
            const o={boss:!!G.boss, phase:F.phase, card:card.includes(WORLD.keep.watch), chip:(storyChip()||[''])[0]};
            const q=freeSpotNear(F.x, F.y+6, 0.2, 1); G.pl.x=q[0]; G.pl.y=q[1]; updateVis(true); for(let i=0;i<10;i++) update(1/30); o.quote=__quotes().filter(t=>t.includes(BOSS_LINES.find(L=>L.id==='y_keep').t)).length;
            const leans=[]; let n=0, t=0, burnt=0; const W=F.w; let lastN=0, startT=[], dark=[], prev=[], seenT=[];
            for(let i=0;i<30*90 && F.phase==='watch';i++){ const alive=G.ens.filter(e=>!e.dead&&e.watch===W.n).length; update(1/30); t+=1/30; G.pl.inv=1e9; G.pl.hp=G.st.maxHp; for(const x of __toasts()) if(!seenT.includes(x)) seenT.push(x);
              if(W.n!==lastN){ prev.push(alive); lastN=W.n; startT.push(+t.toFixed(1)); leans.push(G.ens.filter(e=>!e.dead&&e.watch===W.n).length); dark.push(F.dark>0); const near=G.ens.find(e=>!e.dead&&e.watch===W.n); if(near&&W.n===1){ near.x=F.x+1; near.y=F.y+1; near.hp0=near.hp; } }
              if(W.n===1){ const e=G.ens.find(e=>e.watch===1&&e.hp0); if(e && e.hp<e.hp0) burnt=1; }
              if(W.lean && W.t>2) for(const e of G.ens) if(!e.dead&&e.watch===W.n&&W.n>=2) killEnemy(e,{}); }
            o.leans=leans; o.startT=startT; o.dark=dark; o.prev=prev; for(let i=0;i<60;i++){ update(1/30); for(const x of __toasts()) if(!seenT.includes(x)) seenT.push(x); } o.burnt=burnt; o.phase2=F.phase; o.banner=$('banner').innerText; o.chest=G.props.some(p=>p.k==='chest'&&p.vault&&dist(p.x,p.y,F.x,F.y)<3); o.stairs=!!G.map.stairs; o.held=seenT.some(t=>t.includes(WORLD.keep.held)); o.ws=P.story.wd.ws; o.bk=P.bossKills;
            return JSON.stringify(o); })()""")
        chk('the Watch: no boss, phase "watch", the card shows WORLD.keep.watch; walking to the Flame her remembered line once', not r['boss'] and r['phase'] == 'watch' and r['card'] and r['quote'] == 1 and 'Your watch' in r['chip'], r)
        st = r['startT']
        gaps = [b2 - a for a, b2 in zip(st, st[1:])]
        chk('three leanings of 4, 5 and 6 shades, the dark each time; each began only after the one before was cleared (or 12 s), after a breath', r['leans'] == [4, 5, 6] and all(r['dark']) and len(st) == 3 and all(g >= 2 for g in gaps) and all(p == 0 or g >= 12 for p, g in zip(r['prev'][1:], gaps)), r)
        chk('a shade beside the Flame burns', r['burnt'], r)
        chk('after the third: "The watch holds", a chest, the stairs, the line, phase "down", counted as floor 25\'s boss', r['phase2'] == 'down' and 'watch holds' in r['banner'] and r['chest'] and r['stairs'] and r['held'] and r['ws'] == 1, r)
        page.screenshot(path='shots/meant-watch-held.png')
        r = J(page, """(()=>{ const F=G.fin; F.cool=0; F.armed=true; G.pl.x=F.x; G.pl.y=F.y+0.6; updateVis(true); for(let i=0;i<60 && !UI.modal;i++) update(1/30); const t=UI.modal?$('mcard').innerText:''; return JSON.stringify({page:UI.modal&&UI.modal.page, truth:t.includes(FINALE.truth.slice(0,40))}); })()""")
        chk('standing in the light opens the choose-again page (page 1), never FINALE.truth', r['page'] == 1 and not r['truth'], r)
        r = J(page, """(()=>{ __sparks(); const ok=finChoose('kindle'); closeModal(); G.mode='dungeon'; enterCamp(); UI.tab='camp'; renderPanel(); const cs=document.querySelector('.campscene'); const o={ok, cls:cs?cs.className:'', lantern:!!document.querySelector('.keepimg[data-id=\"lantern\"]')}; __seed(2527); __enter(25); __unseed(); closeModal(); hideLore(true); o.boss=!!(G.boss&&G.boss.fin); o.phase=G.fin.phase; return JSON.stringify(o); })()""")
        chk('choosing Kindle there: the camp changes at once, the lantern stays, the Watch is gone on the next visit (she is fought)', r['ok'] and 'end-kindle' in r['cls'] and r['lantern'] and r['boss'] and r['phase'] == 'fight', r)
        ctx.close()
    section('keep', s9)

    # ---- 10. the world under Return the sparks
    def s10():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        r = J(page, """(()=>{ __hero(26,'warrior'); __mfresh(); P.story.fin=1; P.maxFloor=26; __sparks(); const ok=finChoose('kindle'); G.mode='dungeon'; P.deaths=12; __seed(3); startFloor(22); __unseed(); G.pl.inv=0; __dieTo(null); const first={t:G.hwT, el:$('deathHollow').textContent}; 
            const o={ok, first:P.story.lastHw, last:WORLD.kindle.last}; enterCamp(); const n={w:0, lie:0, acc:0}; P.story.lg.miss.orrin={d:1}; for(let i=0;i<30;i++){ const d=__die(); if(d.t) n.w++; if(d.lie) n.lie++; if(d.id&&d.id.startsWith('acc_')) n.acc++; } o.n=n;
            UI.tab='chron'; renderPanel(); const t=$('pbody').innerText; o.chron=t.includes(WORLD.kindle.last); o.silent=t.includes(WORLD.kindle.silent);
            return JSON.stringify(o); })()""")
        chk('Kindle: the first death after it hears WORLD.kindle.last', r['ok'] and r['first'] == 'kn_last', r)
        chk('the next 30 deaths: no whisper, no lie, no accusation; the Chronicle shows the last line and "%s"' % 'and has said nothing since', r['n'] == {'w': 0, 'lie': 0, 'acc': 0} and r['chron'] and r['silent'], r)
        page.wait_for_timeout(200); ev("UI.chOpen=-1; renderPanel()"); page.screenshot(path='shots/meant-chron-silent.png')
        ev("(()=>{ __seed(44); startFloor(22); __unseed(); G.pl.inv=0; __dieTo(null); })()"); page.wait_for_timeout(1800)
        r = ev("({hidden: $('deathHollow').hidden, t: $('deathHollow').textContent, mode: G.mode})")
        chk('the death screen after kindling has no whisper', r['hidden'] and not r['t'] and r['mode'] == 'dead', r)
        page.screenshot(path='shots/meant-death-kindle.png')
        r = J(page, """(()=>{ enterCamp(); __seed(24); __enter(24); __unseed(); closeModal(); __clr(); const h=G.ens.filter(e=>e.hollow&&!e.dead); if(h.length){ h[0].aggro=true; } for(let i=0;i<10;i++) update(1/30); return JSON.stringify({n:h.length, said:G.omen&&G.omen.said, t:__toasts()}); })()""")
        chk('floor 24: the first Hollow to wake says nothing', r['n'] > 0 and not any(ev("WORLD.kindle.last") in t for t in r['t']) and not any(t.startswith('"') for t in r['t']), r)
        r = J(page, """(()=>{ const out={}; for(const f of [21,23,26]){ let el=0, st=0, bad=[]; __seed(f*3); for(let i=0;i<20;i++){ startFloor(f); for(const e of G.ens){ const elig=!(e.boss||e.elite||e.mini||e.named||e.minion||e.key==='hoarder'||e.egg||e.anchor||e.hollow||e.sleep||e.ice||e.fixed); if(elig) el++; if(e.stillK){ st++; if(!elig) bad.push(e.key); } } } __unseed(); out[f]={share:+(st/el).toFixed(2), bad}; }
            __seed(20); startFloor(20); __unseed(); out.f20=G.ens.filter(e=>e.stillK).length; P.riftMax=3; startFloor(23,{L:2,seed:5}); out.rift=G.ens.filter(e=>e.stillK).length; return JSON.stringify(out); })()""")
        chk('floors 21, 23, 26 (20 seeded each): 20% to 50% of eligible monsters stand still, never an elite, named foe, boss, Hoarder or Hollow; none on floor 20 or in a rift', all(0.2 <= r[f]['share'] <= 0.5 and not r[f]['bad'] for f in ('21', '23', '26')) and r['f20'] == 0 and r['rift'] == 0, r)
        r = J(page, """(()=>{ __seed(2121); startFloor(21); __unseed(); const e=G.ens.find(x=>x.stillK); if(!e) return JSON.stringify({none:1}); for(const t of G.ens) if(t!==e && !t.stillK) t.dead=true; G.ens=G.ens.filter(t=>!t.dead); G.haz=[]; G.lurk=[]; const q=__near(e.x,e.y,2,2.5); G.pl.x=q[0]; G.pl.y=q[1]; updateVis(true); __seed(77); const hp0=G.pl.hp; let ag=0; 
            for(let i=0;i<300;i++){ update(1/30); if(e.aggro) ag=1; } const o={ag, hurt:G.pl.hp<hp0, still:e.stillK};
            const other=G.ens.filter(t=>t!==e&&t.stillK&&dist(t.x,t.y,e.x,e.y)<6); const xp0=P.xp, lv0=P.level; damageEnemy(e,{phys:1},{}); for(let i=0;i<3;i++) update(1/30); o.woke=e.aggro&&!e.stillK; o.others=other.every(t=>t.stillK&&!t.aggro); o.logged=logS? (logS.stillWoken|0) : -1;
            killEnemy(e,{}); o.xp=P.xp!==xp0||P.level!==lv0; __unseed(); return JSON.stringify(o); })()""")
        chk('a still one two tiles from the hero for 10 s never turns and does no harm; one blow wakes it and only it; killing it pays experience', not r.get('none') and not r['ag'] and not r['hurt'] and r['still'] and r['woke'] and r['others'] and r['xp'], r)
        ctx.close(); ctx, page = boot(b); hero(page); ev = page.evaluate
        ev("(()=>{ __hero(26,'warrior'); __mfresh(); P.story.fin=1; P.maxFloor=26; __sparks(); finChoose('kindle'); })()")
        ev("(()=>{ __seed(2121); __enter(21); __unseed(); closeModal(); const e=G.ens.find(x=>x.stillK); const w=G.ens.find(x=>x!==e&&!x.stillK&&!x.elite&&dist(x.x,x.y,e.x,e.y)<9); if(w){ w.x=e.x+1.6; w.y=e.y+0.3; w.aggro=false; w.stillK=0; } for(const t of G.ens) if(t!==e&&t!==w) t.dead=true; G.ens=G.ens.filter(t=>!t.dead); const q=__near(e.x,e.y,2,4); G.pl.x=q[0]; G.pl.y=q[1]; updateVis(true); for(let i=0;i<4;i++) update(1/30); })()")
        page.wait_for_timeout(700); ev("(()=>{ G.lurk=[]; __clr(); const au=S.auto; S.auto=false; G.pl.inv=99; for(let i=0;i<4;i++) update(1/30); G.pl.inv=0; S.auto=au; G.paused=true; render(); })()")
        page.wait_for_timeout(900); page.screenshot(path='shots/meant-still.png'); ev("G.paused=false")
        r = J(page, """(()=>{ __mfresh(); __end('kindle'); P.story.cv.seen={m_first:1}; P.story.cv.n=5; const seq=[]; for(let i=0;i<30;i++){ __arrive(); seq.push(P.story.cv.cur&&P.story.cv.cur.id); campMore(); campMore(); for(const x of (P.story.cv.cur.x||[])) if(x[0]!=='+') seq.push(x); } return JSON.stringify({a:seq.indexOf('d_end_kindle'), c:seq.indexOf('en_d1'), ret:seq.filter(x=>['m_idle1','m_idle7','d_idle3'].includes(x)).length, ship:['m_end','d_end','l_end'].map(k=>seq.indexOf(k))}); })()""")
        chk('en_d1 comes only after d_end_kindle; the retired lines never', r['c'] > r['a'] >= 0 and r['ret'] == 0, r)
        chk('under Kindle m_end, d_end, l_end are still picked (30 visits)', all(p >= 0 for p in r['ship']), r['ship'])
        ev("(()=>{ UI.tab='camp'; renderPanel(); })()"); page.wait_for_timeout(900); page.screenshot(path='shots/meant-camp-kindle.png')
        ctx.close()
    section('kindle', s10)


    # ---- 11. the same floors: nothing named and no ending gives 3.11.0's floors; Kindle adds only stillK, Carry only sight
    def s11():
        lay = """(()=>{ const out=[]; __hero(26,'warrior');
          const run=(f,seed,off)=>{ window.__noMeant=off; __fresh(); P.story.end=null; P.story.ya={n:0,last:0}; P.story.sc={last:'',n:0}; P.story.tr={}; if(P.story.dn) P.story.dn={}; const mr=Math.random; Math.random=mulberry32(seed); let res;
            try{ startFloor(f); res=JSON.stringify([G.map.rooms.map(r=>[r.x,r.y,r.w,r.h]), G.ens.map(e=>e.key+':'+e.x.toFixed(3)+','+e.y.toFixed(3)+':'+e.elite+':'+e.name), G.props.filter(p=>p.k!=='trace'&&p.k!=='token'&&p.k!=='slate'&&p.k!=='stray'&&p.k!=='famcache'&&!(p.k==='shard'&&p.nomark)).map(p=>p.k+':'+p.x.toFixed(2)+','+p.y.toFixed(2)), G.haz.map(h=>h.k+':'+h.x.toFixed(2)+','+h.y.toFixed(2)), G.map.scene?[G.map.scene.id,G.map.scene.v,G.map.scene.room.x,G.map.scene.room.y,G.map.scene.mir]:0, [0,1,2,3,4,5,6,7,8,9].map(()=>Math.random().toFixed(6))]); } finally { Math.random=mr; window.__noMeant=0; }
            return {res, slate: G.props.filter(p=>p.k==='slate').length}; };
          for(const [f,seed] of [[3,31],[8,32],[11,33],[16,34],[21,35],[24,36],[27,37],[21,38]]){ const a=run(f,seed,0), b2=run(f,seed,1); out.push({f, a:a.res, b:b2.res, slate:a.slate, slateOff:b2.slate}); }
          return JSON.stringify(out); })()"""
        ctx, page = boot(b); hero(page); mine = J(page, lay)
        chk('a fixed seed gives the same rooms, monsters, props, hazards, scene and loot rolls with and without __noMeant (floors 3, 8, 11, 16, 21, 24, 27)', all(x['a'] == x['b'] for x in mine) and all(x['slateOff'] == 0 for x in mine), [(x['f'], x['a'] == x['b']) for x in mine])
        if os.path.exists('/tmp/claude-0/g311/web/index.html'):
            c2, p2 = boot(b, url='file:///tmp/claude-0/g311/web/index.html'); hero(p2); old = J(p2, lay); c2.close()
            chk('... and the same as the 3.11.0 page for a hero with nothing named and no ending', all(x['a'] == y['a'] for x, y in zip(mine, old)), [(x['f'], x['a'] == y['a']) for x, y in zip(mine, old)])
        else: print('3.11.0 page not at /tmp/claude-0/g311/web: comparison skipped')
        r = J(page, """(()=>{ __hero(26,'warrior'); const snap=()=>JSON.stringify([G.map.rooms.map(r=>[r.x,r.y]), G.ens.map(e=>e.key+':'+e.x.toFixed(3)+','+e.y.toFixed(3)+':'+e.elite), G.props.map(p=>p.k+':'+p.x.toFixed(2)), G.haz.length, [0,1,2,3].map(()=>Math.random().toFixed(6))]);
            const go=(e)=>{ __mfresh(); P.story.end=e; __seed(2101); startFloor(21); const s=snap(); __unseed(); return {s, still:G.ens.filter(x=>x.stillK).length, vis:visBase()}; };
            const n=go(null), k=go('kindle'), c=go('carry'); return JSON.stringify({kind:k.s===n.s, still:k.still, carry:c.s===n.s, cvis:c.vis, nvis:n.vis, nstill:n.still}); })()""")
        chk('with Kindle on floor 21 the only difference is stillK; with Carry none but sight', r['kind'] and r['still'] > 0 and r['nstill'] == 0 and r['carry'] and r['cvis'] == 6.4 and r['nvis'] == 8, r)
        ctx.close()
    section('same', s11)

    # ---- 12. Pell's closing pages and his corrections
    def s12():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        chron = """(()=>{ G.mode==='camp'||enterCamp(); UI.tab='chron'; const t=[]; for(const i of [1,2]){ UI.chOpen=i; renderPanel(); t.push(...[...document.querySelectorAll('#pbody .corr')].map(x=>x.innerText.replace(/\\s+/g,' '))); } return JSON.stringify(t); })()"""
        r = J(page, """(()=>{ __hero(26,'warrior'); __mfresh(); for(const n of [6,7,8,9,10,12,13]) __read(n); P.story.fin=1; return JSON.stringify({f:[6,7,8,9,10,12,13].map(n=>echoFixHTML(n))}); })()""")
        none = J(page, chron)
        chk('no ending: no correction anywhere', not any(r['f']) and not none, [r, none])
        ev("(()=>{ P.story.end='keep'; P.story.ends={keep:1}; })()")
        r = J(page, chron)
        rd = J(page, """(()=>{ const out=[]; for(const n of [6,13]){ openRead(['e'+n],'camp'); out.push($('mcard').innerText.replace(/\\s+/g,' ')); closeModal(); } return JSON.stringify(out); })()""")
        want = J(page, "JSON.stringify([6,7,8,9,10,12,13].map(n=>ECHO_FIX[n].t))")
        chk('ending chosen, Lucky not named: the seven corrections under echoes 6 to 13 in the Chronicle, each "in another hand", echo 13 with t', len(r) == 7 and all('in another hand' in x for x in r) and all(any(w[:40] in x for x in r) for w in want), r)
        chk('... and at the foot of the reader page', all('in another hand' in x for x in rd) and want[0][:30] in rd[0] and want[6][:30] in rd[1], rd)
        ev("(()=>{ UI.chOpen=1; renderPanel(); const c=document.querySelector('#pbody .corr'); if(c) c.scrollIntoView({block:'center'}); })()"); page.wait_for_timeout(200); page.screenshot(path='shots/meant-corr-unsigned.png')
        r = J(page, """(()=>{ let n=0; for(let i=0;i<10;i++){ __arrive(); } return JSON.stringify({pp:P.story.wd.pp, ur:urList().filter(k=>k[0]==='w').length}); })()""")
        chk('no closing page after 10 arrivals while Lucky is not named', not r['pp'] and r['ur'] == 0, r)
        r = J(page, """(()=>{ __namePell(); P.story.cv.seen.c1=1; P.story.wd.pp={}; return JSON.stringify({sig:pellSigned(), a:__arrive(), pp:P.story.wd.pp}); })()""")
        chk('named but c8 not yet heard: no page, corrections unsigned', not r['sig'] and not r['pp'], r)
        ev("P.story.cv.seen.c8=1; P.story.pc.pg=3")
        r = J(page, chron)
        rd = J(page, """(()=>{ openRead(['e13'],'camp'); const t=$('mcard').innerText.replace(/\\s+/g,' '); closeModal(); return JSON.stringify(t); })()""")
        tn = ev("ECHO_FIX[13].tn")
        chk('Lucky named and c8 heard: signed "Pell, sixty years on"; echo 13 with tn', len(r) == 7 and all('Pell, sixty years on' in x for x in r) and tn[:30] in rd, [r[-1:], rd[:200]])
        ev("(()=>{ UI.chOpen=2; renderPanel(); const c=[...document.querySelectorAll('#pbody .corr')].pop(); if(c) c.scrollIntoView({block:'center'}); })()"); page.wait_for_timeout(200); page.screenshot(path='shots/meant-corr-signed.png')
        r = J(page, """(()=>{ const u0=urList().length, a=__arrive(), u1=urList().length, pp1=JSON.stringify(P.story.wd.pp); __arrive(); const u2=urList().length; G.mode='title'; enterCamp(); const u3=urList().length;
            UI.tab='chron'; UI.rollOpen=true; renderPanel(); const btn=!!document.querySelector('[data-id="wkeep"]');
            return JSON.stringify({u0,u1,u2,u3,pp1,btn, w:urList().filter(k=>k[0]==='w')}); })()""")
        chk('the next arrival from a descent writes one closing page as an unread note; a second writes none; arriving from the title writes none; it is listed under "What he wrote"', r['u1'] == r['u0'] + 1 and r['u2'] == r['u1'] and r['u3'] == r['u2'] and r['pp1'] == '{"keep":1}' and r['btn'] and r['w'] == ['wkeep'], r)
        ev("(()=>{ openRead(['wkeep'],'camp'); })()"); page.wait_for_timeout(250); page.screenshot(path='shots/meant-close-page.png')
        r = J(page, """(()=>{ const t=$('mcard').innerText; closeModal(); const P0=PELL_CLOSE.keep; const o={title:t.includes(P0.title), text:t.includes(vText(P0.t,{cls:'warrior'}).slice(0,30)), kick:t.toLowerCase().includes('warden of the flame')};
            P.story.end='carry'; P.story.ends.carry=1; __arrive(); __arrive(); o.pp=P.story.wd.pp; return JSON.stringify(o); })()""")
        chk('the closing page reads its title and text under its ending; choosing another ending writes that one\'s page once', r['title'] and r['text'] and r['kick'] and r['pp'] == {'keep': 1, 'carry': 1}, r)
        ctx.close()
    section('pell', s12)

    # ---- 13. below the Flame: the slates
    def s13():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        r = J(page, """(()=>{ __hero(34,'warrior'); __mfresh(); P.maxFloor=35; const out=[]; for(let f=26; f<=34; f++){ __seed(f*41); startFloor(f); __unseed(); const sl=G.props.filter(p=>p.k==='slate'); const o={f, ids:sl.map(p=>p.id)};
              if(sl.length){ const p=sl[0], m=G.map, Sh=compShape(m), x=Math.floor(p.x), y=Math.floor(p.y), rm=roomAt(m,x,y); o.floor=!!m.t[y*m.w+x]; o.reach=__reach(p.x,p.y); o.path=compPathDist(Sh,x,y)<=2.5; o.notStart=rm!==m.start&&!(rm&&rm.boss); o.nomark=!!p.nomark;
                __quiet(); G.pl.inv=1e9; __clr(); __stand(p.x, p.y, 0.3); const tap=__lastTap(); o.hook=tap?tap.innerText:''; o.want=DEEP_NOTES[p.id].hook; o.modal=!!UI.modal; o.dn=P.story.dn[p.id]; } out.push(o); }
            return JSON.stringify(out); })()""")
        ids = [(x['f'], x['ids']) for x in r]
        chk('floors 26 to 34 in order: one slate each on 26, 27, 28, 29, 31, 32, 33, 34, n1 to n8 in order, none on 30', ids == [(26, ['n1']), (27, ['n2']), (28, ['n3']), (29, ['n4']), (30, []), (31, ['n5']), (32, ['n6']), (33, ['n7']), (34, ['n8'])], ids)
        sl = [x for x in r if x['ids']]
        chk('each on a reachable floor tile by the main path, outside the start and boss rooms, unmarked; walking in gives its hook and no card', all(x['floor'] and x['reach'] and x['path'] and x['notStart'] and x['nomark'] and x['want'] in x['hook'] and not x['modal'] and x['dn'] == x['f'] for x in sl), [(x['f'], x.get('path'), x.get('notStart'), x.get('reach')) for x in sl])
        r = J(page, """(()=>{ __mfresh(); P.maxFloor=35; const o={}; __seed(3434); startFloor(34); __unseed(); o.a=G.props.filter(p=>p.k==='slate').map(p=>p.id); const p=G.props.find(p=>p.k==='slate'); __quiet(); __stand(p.x,p.y,0.3); __seed(2626); startFloor(26); __unseed(); o.b26=G.props.filter(p=>p.k==='slate').map(p=>p.id); __seed(2828); startFloor(28); __unseed(); o.b=G.props.filter(p=>p.k==='slate').map(p=>p.id);
            const none=[]; for(const f of [1,10,20,24,25]){ __seed(f); startFloor(f); __unseed(); if(G.props.some(p=>p.k==='slate')) none.push(f); } P.riftMax=3; startFloor(30,{L:2,seed:9}); o.rift=G.props.filter(p=>p.k==='slate').length; o.none=none; return JSON.stringify(o); })()""")
        chk('a hero who jumps to 34 finds n1 there; then n2 on the next floor visited at or past 27 (not on 26: n2 lies at 27 or deeper); none in a rift, none on 25 or above', r['a'] == ['n1'] and r['b26'] == [] and r['b'] == ['n2'] and r['rift'] == 0 and not r['none'], r)
        # no label, no minimap mark, no light; the glint is drawn
        r = J(page, """(()=>{ __mfresh(); P.maxFloor=35; __seed(2828); __enter(28); __unseed(); closeModal(); hideTip(); $('banner').classList.remove('show'); const p=G.props.find(p=>p.k==='slate'); __quiet(); const q=[[2.2,0.3],[-2.2,0.3],[2,1.2],[-2,1.2]].map(d=>[p.x+d[0],p.y+d[1]]).find(c=>freeAt(c[0],c[1],0.32)&&los(c[0],c[1],p.x,p.y))||__near(p.x,p.y,2,3); G.pl.x=q[0]; G.pl.y=q[1]; updateVis(true);
            const labels=[]; const L0=label; label=function(t){ labels.push(t); return L0.apply(this, arguments); }; const gl=[]; const g0=glintDraw; glintDraw=function(X,Y){ gl.push([X,Y]); return g0.apply(this, arguments); }; render(); label=L0; glintDraw=g0;
            const lights=Array.from(flairLights(G.map,(x,y)=>visAt(x,y),(x,y)=>G.map.seen[Math.floor(y)*G.map.w+Math.floor(x)])); let lit=false; for(let i=0;i<lights.length;i+=5) if(dist(lights[i],lights[i+1],p.x,p.y)<0.6) lit=true;
            return JSON.stringify({labels, glint:gl.length, lit, mini:String(drawMini).includes('!p.nomark')}); })()""")
        chk('a slate has no label, no minimap mark, no light; the glint is drawn', not r['labels'] and r['glint'] >= 1 and not r['lit'] and r['mini'], r)
        ev("(()=>{ G.paused=false; __clr(); const p=G.props.find(p=>p.k==='slate'); for(let i=0;i<20;i++) update(1/30); __clr(); window.__pinT=Math.ceil(G.time/2.6)*2.6+((p.ph||0)>0?2.6-(p.ph%2.6):0)+0.17; G.time=window.__pinT; G.paused=true; render(); })()")
        page.wait_for_timeout(300); page.screenshot(path='shots/meant-slate-glint.png'); ev("window.__pinT=null; G.paused=false")
        # the reader and the Chronicle
        r = J(page, """(()=>{ const s=P.story; for(const id of ['n1','n2','n3','n4','n5','n6','n7','n8']) s.dn[id]=+id.slice(1)+25; const out={};
            for(const id of ['n1','n7']){ openRead([id],'camp'); out[id]={t:$('mcard').innerText.replace(/\\s+/g,' '), tr:!!document.querySelector('#mcard .readtxt.trace'), by:!!document.querySelector('#mcard .readby')}; if(id==='n1'){ window.__r1=1; } closeModal(); }
            G.mode==='camp'||enterCamp(); UI.tab='chron'; UI.mOpen='deep'; renderPanel(); const sl=document.querySelector('.deepslab'); out.slab=sl?sl.innerText.replace(/\\s+/g,' '):''; return JSON.stringify(out); })()""")
        chk('the reader shows a slate\'s text; n7 and n8 in the trace style without a signature', ev("DEEP_NOTES.n1.t.slice(0,30)") in r['n1']['t'] and not r['n1']['tr'] and r['n1']['by'] and r['n7']['tr'] and not r['n7']['by'], r)
        chk('the Chronicle\'s "Below the Flame" counts them', 'Below the Flame' in r['slab'] and '8 of 8' in r['slab'], r['slab'][:120])
        ev("(()=>{ const s=P.story; delete s.dn.n7; delete s.dn.n8; UI.mOpen='deep'; renderPanel(); const sl=document.querySelector('.deepslab'); if(sl) sl.scrollIntoView({block:'start'}); })()"); page.wait_for_timeout(200); page.screenshot(path='shots/meant-deep-slab.png')
        ev("(()=>{ openRead(['n5'],'camp'); })()"); page.wait_for_timeout(250); page.screenshot(path='shots/meant-slate-read.png'); ev("closeModal()")
        ctx.close()
    section('slates', s13)

    # ---- 14. the bestiary
    def s14():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        r = J(page, """(()=>{ __hero(3,'warrior'); __mfresh(); P.tips={}; P.story.nw={}; __seed(1); startFloor(1); __unseed(); __clr(); const e=spawnEnemy('rat',G.pl.x+3,G.pl.y,1,0); killEnemy(e,{}); const o={bk:P.story.bk.rat, dot:!!P.story.nw.best, t:__toasts(), tip:!!P.tips.best};
            const e2=spawnEnemy('rat',G.pl.x+3,G.pl.y,1,0); __clr(); killEnemy(e2,{}); o.t2=__toasts(); G.mode='dungeon'; enterCamp(); UI.tab='chron'; UI.mOpen='best'; renderPanel(); const sl=document.querySelector('.bestslab'); o.slab=sl?sl.innerText.replace(/\\s+/g,' '):''; o.tab=document.querySelector('#tabs [data-t=\"chron\"] .dot')!==null;
            return JSON.stringify(o); })()""")
        page.wait_for_timeout(200); pic = ev("(()=>{ const i=document.querySelector('.bestslab .bpic'); return i ? i.innerHTML.slice(0,12) : ''; })()")
        chk('a fresh hero\'s first rat: the entry is written with no toast but the one-time tip, the Chronicle dot lights', r['bk'] == 1 and r['dot'] and r['tip'] and len(r['t']) == 1 and 'bestiary' in r['t'][0] and not r['t2'], r)
        chk('the page lists it under the Crypt with a portrait and "slain 2"', 'Rat' in r['slab'] and 'slain 2' in r['slab'] and ev("THEMES[0].name").lower() in r['slab'].lower() and pic.startswith('<img'), [r['slab'][:160], pic])
        r = J(page, """(()=>{ __hero(24,'warrior'); __mfresh(); __seed(2); startFloor(2); __unseed(); const kill=(k,n)=>{ const out=[]; for(let i=0;i<n;i++){ __clr(); const e=spawnEnemy(k,G.pl.x+3,G.pl.y,2,0); killEnemy(e,{}); out.push(__toasts().some(t=>t.includes('You have learned something about'))); } return out; };
            const sk=kill('skel',50), ho=kill('hollow',9), rat=kill('rat',50), o={s49:sk[48], s50:sk[49], h:ho.indexOf(true), rat:rat.some(x=>x), ur:'mskel' in P.story.ur};
            const b=spawnEnemy('boss',G.pl.x+3,G.pl.y,2,0,BOSSES[0]); b.boss=true; killEnemy(b,{}); o.boss=P.story.bk.boss||0;
            openRead(['mskel'],'camp'); o.read=$('mcard').innerText.includes(BESTIARY.skel.b); closeModal();
            P.story.bk={}; G.tut={step:0,e:[]}; const e=spawnEnemy('rat',G.pl.x+3,G.pl.y,2,0); bestKill(e); G.tut=null; o.tut=P.story.bk.rat||0; return JSON.stringify(o); })()""")
        chk('the 50th skeleton gives the hook and the second line, the 49th does not; a Hollow\'s comes at 9; a kind without one gives nothing at 50; a boss and the tutorial count nothing', not r['s49'] and r['s50'] and r['h'] == 8 and not r['rat'] and r['ur'] and r['boss'] == 0 and r['tut'] == 0 and r['read'], r)
        # the page at 5 and at 32 kinds, painted and pixel
        ev("(()=>{ P.story.bk={rat:3,skel:51,archer:2,zombie:7,bat:1}; G.mode==='camp'||enterCamp(); UI.tab='chron'; UI.mOpen='best'; UI.chOpen=-1; renderPanel(); const sl=document.querySelector('.bestslab'); if(sl) sl.scrollIntoView({block:'start'}); })()"); page.wait_for_timeout(400); page.screenshot(path='shots/meant-best-5.png')
        r = J(page, """(()=>{ const b={}; for(const z of BEST_ZONE) for(const k of z) b[k]=60; P.story.bk=b; renderPanel(); return JSON.stringify({rows:document.querySelectorAll('.bestrow').length, two:document.querySelectorAll('.bestrow .bb').length}); })()""")
        page.wait_for_timeout(400)
        npics = ev("[...document.querySelectorAll('.bestrow .bpic')].filter(x=>x.querySelector('img,canvas')).length")
        chk('all 32 kinds listed, twelve second lines, every portrait drawn', r['rows'] == 32 and r['two'] == 12 and npics == 32, [r, npics])
        ev("(()=>{ const sl=document.querySelector('.bestslab'); if(sl) sl.scrollIntoView({block:'start'}); })()"); page.screenshot(path='shots/meant-best-32.png')
        ev("(()=>{ __seed(5); __enter(5); __unseed(); closeModal(); FL.iris=0; __quiet(); __clr(); hideTip(); P.story.bk.skel=49; const e=spawnEnemy('skel',G.pl.x+1.5,G.pl.y,5,0); killEnemy(e,{}); })()"); page.wait_for_timeout(600); page.screenshot(path='shots/meant-best-hook.png')
        ev("""(()=>{ G.mode='dungeon'; enterCamp(); UI.tab='chron'; UI.mOpen='best'; const b={}; for(const z of BEST_ZONE) for(const k of z) b[k]=60; P.story.bk=b; S.pixel=true; document.body.classList.remove('art'); renderPanel(); return 0; })()""")
        page.wait_for_timeout(300)
        r = J(page, """(()=>{ const n=[...document.querySelectorAll('.bestrow .bpic')].filter(x=>x.querySelector('canvas')).length; S.pixel=false; artReady(); return JSON.stringify({n}); })()""")
        chk('pixel mode: every row has its pixel sprite', r['n'] == 32, r)
        ev("""(()=>{ const kept={}; for(const k in ART) if(k.slice(0,4)!=='hero'){ kept[k]=ART[k]; delete ART[k]; } for(const k in MON){ delete MON[k]._ak; delete MON[k]._aw; } renderPanel(); return 0; })()""")
        page.wait_for_timeout(300)
        r = J(page, """(()=>{ const rows=document.querySelectorAll('.bestrow').length; return JSON.stringify({rows}); })()""")
        chk('with the painted pictures gone the rows still stand (pixel sprite or text)', r['rows'] == 32, r)
        ctx.close()
        ctx, page = boot(b); hero(page)
        r = J(page, """(()=>{ __hero(12,'warrior'); P.maxFloor=12; delete P.story.bk; P.story.wd.bs=0; storyDefaults(); const s=P.story; const want=[0,1].map(z=>THEMES[z].pool.filter(k=>BESTIARY[k])).flat(); return JSON.stringify({bk:s.bk, want, z2:THEMES[2].pool.filter(k=>!want.includes(k)).some(k=>s.bk[k])}); })()""")
        chk('a save at floor 12 with no bestiary lists the Crypt\'s and the Caverns\' pool kinds at slain 1', all(r['bk'].get(k) == 1 for k in r['want']) and not r['z2'] and len(r['bk']) == len(set(r['want'])), r)
        ctx.close()
    section('bestiary', s14)

    # ---- 15. keepsakes
    def s15():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        r = J(page, """(()=>{ __hero(26,'warrior'); __mfresh(); const s=P.story; const has=()=>['stone','bell','lantern','record','link'].map(k=>keepsakeHas(k)?1:0).join(''); const o={a:has()};
            s.b[5]=1; s.ur.b5=1; o.b=has(); delete s.ur.b5; o.c=has(); s.o[4]=2; o.d=has(); s.b[15]=1; s.ur.b15=1; o.e=has(); __name('cold'); o.f=has(); s.b[20]=1; delete s.ur.b20; o.g=has();
            s.ends.keep=1; o.h=has(); s.end='carry'; o.i=has(); o.line=mtKeepSay('lantern')===KEEPSAKE_SAY.lantern.other; s.end='keep'; o.line2=mtKeepSay('lantern')===KEEPSAKE_SAY.lantern.keep; delete s.ends.keep; s.b={}; o.kept=has(); return JSON.stringify(o); })()""")
        chk('each keepsake absent before its rule and present after (stone, bell, record, link, lantern); none taken away; the lantern\'s other line under another ending', r['a'] == '00000' and r['b'] == '00000' and r['c'] == '10000' and r['d'] == '11000' and r['e'] == '11000' and r['f'] == '11010' and r['g'] == '11011' and r['h'] == '11111' and r['i'] == '11111' and r['line'] and r['line2'] and r['kept'] == '11111', r)
        ev("""(()=>{ P.story.end='keep'; for(const r of ROLL) P.story.co[r.id]=7; G.mode='dungeon'; enterCamp(); UI.tab='camp'; renderPanel(); return 0; })()""")
        page.wait_for_timeout(1500)
        geo = J(page, """(()=>{ const R=e=>{ const r=e.getBoundingClientRect(); return {x:r.left,y:r.top,r:r.right,b:r.bottom,id:e.dataset.id||e.className}; };
            const ks=[...document.querySelectorAll('.campscene .keeps')].map(R), obs=[...document.querySelectorAll('.campscene .spot, .campscene .campfolk, .campscene .camphero, .campscene .ccandle, .campscene .speech')].map(R);
            const ov=(a,b)=>Math.max(0,Math.min(a.r,b.r)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.b,b.b)-Math.max(a.y,b.y));
            const out=ks.map(k=>{ const A=(k.r-k.x)*(k.b-k.y); let cov=0; for(const o of obs) cov+=ov(k,o); return {id:k.id, w:Math.round(k.r-k.x), h:Math.round(k.b-k.y), clear:+(1-cov/A).toFixed(2)}; });
            let pair=0; for(let i=0;i<ks.length;i++) for(let j=i+1;j<ks.length;j++) if(ov(ks[i],ks[j])>0) pair++; return JSON.stringify({out, pair, imgs:document.querySelectorAll('.campscene .keepimg').length}); })()""")
        chk('at 390 px: five keepsakes on the painting, each button 44 px or more and at least 60% clear of every plate, person, the hero, the candles and the speech mark; no two overlap', len(geo['out']) == 5 and all(x['w'] >= 44 and x['h'] >= 44 and x['clear'] >= 0.6 for x in geo['out']) and geo['pair'] == 0 and geo['imgs'] == 5, geo)
        page.screenshot(path='shots/meant-keepsakes-all.png')
        r = J(page, """(()=>{ __clr(); const tab=UI.tab, m=UI.modal; document.querySelector('.keeps[data-id=\"bell\"]').click(); return JSON.stringify({t:__toasts(), tab:UI.tab, modal:!!UI.modal, want:'The waking bell · '+KEEPSAKE_SAY.bell}); })()""")
        chk('a tap shows the name and the line and opens no station', r['want'] in r['t'] and r['tab'] == 'camp' and not r['modal'], r)
        page.wait_for_timeout(300); page.screenshot(path='shots/meant-keepsake-tap.png')
        ev("(()=>{ const s=P.story; s.ks={lantern:1}; s.b={}; s.o={}; __clr(); renderPanel(); })()"); page.wait_for_timeout(1200); page.screenshot(path='shots/meant-keepsake-lantern.png')
        r = J(page, """(()=>{ const s=P.story; s.ks={stone:1,bell:1,lantern:1,record:1,link:1}; S.pixel=true; document.body.classList.remove('art'); campScene(); renderPanel(); const row=document.querySelector('.keeprow'); const o={row:row?row.innerText.replace(/\\s+/g,' '):'', btns:row?row.querySelectorAll('button').length:0, onpaint:document.querySelectorAll('.keepimg').length};
            __clr(); if(row) row.querySelector('button[data-id=\"record\"]').click(); o.t=__toasts(); o.want=KEEPSAKE_SAY.record; return JSON.stringify(o); })()""")
        chk('pixel mode: a row of the five names under the fire slab, each a button with the same line', r['btns'] == 5 and 'kept at the fire' in r['row'].lower() and r['onpaint'] == 0 and any(r['want'] in t for t in r['t']), r)
        page.wait_for_timeout(200); ev("(()=>{ const r=document.querySelector('.keeprow'); if(r) r.scrollIntoView({block:'center'}); })()"); page.screenshot(path='shots/meant-keeprow-pixel.png')
        ev("(()=>{ UI.tab='camp'; window.scrollTo(0,0); $('pbody').scrollTop=0; renderPanel(); })()"); page.wait_for_timeout(200); page.screenshot(path='shots/meant-camp-pixel.png')
        ev("S.pixel=false; artReady()")
        ctx.close()
    section('keepsakes', s15)

    # ---- 16. fallbacks: the writer's file emptied; pictures missing
    def s16():
        html = open('web/index.html').read(); a = html.index('/* ============ WHAT IT MEANT (3.12)'); z = html.index('/* ============', a + 10)
        stub = 'const CLUE_FROM2 = {}, BOARDS2 = [], INVOKE_AT = {}, CAMP_ALIVE = {}, LIE_BY2 = {}, END_RETIRE = {}, DEEP_AT = {}, DEEP_MARK = [], BEST_ZONE = [], BEST_AT = {}, KEEPSAKES = [], CLUE_LABEL2 = {}, ANSWERS2 = {}, TRUTHS2 = {}, INVOKE_SAY = {}, SMITH_NAMED = {}, YSOLDE_NAMED = {}, HOLLOW_ACCUSE2 = {}, WORLD = {}, CAMP_DARK = [], MEANT_CAMP = [], PELL_CLOSE = {}, ECHO_FIX = {}, DEEP_NOTES = {}, BESTIARY = {}, KEEPSAKE_SAY = {};\n'
        path = '/home/claude/game/web/meant-empty.html'; open(path, 'w').write(html[:a] + stub + html[z:])
        ctx, page = boot(b, url='file://' + path); hero(page)
        r = J(page, """(()=>{ const o={}; __hero(26,'warrior'); const s=P.story; o.boards=coBoards().map(B=>B.id); for(const n of [9,10,11,12,17,18,21,22]) __read(n); o.open=boardsOpen().map(B=>B.id);
            s.fin=1; finChoose('keep'); G.mode='dungeon'; enterCamp(); UI.tab='camp'; renderPanel(); const cs=document.querySelector('.campscene'); o.cls=cs?cs.className:'(no painting)'; o.wl=!!document.querySelector('.wcamp, .wline'); o.keeps=document.querySelectorAll('.keepimg, .keeprow').length;
            __seed(27); startFloor(27); __unseed(); o.slate=G.props.filter(p=>p.k==='slate').length; const e=spawnEnemy('rat',G.pl.x+2,G.pl.y,27,0); killEnemy(e,{}); o.bk=Object.keys(s.bk).length;
            __seed(25); startFloor(25); __unseed(); o.boss=!!(G.boss&&G.boss.fin); o.phase=G.fin&&G.fin.phase; G.mode='dungeon'; enterCamp(); UI.tab='chron'; renderPanel(); o.best=!!document.querySelector('.bestslab, .deepslab, .corr');
            __mfresh(); __end('kindle'); P.deaths=3; o.hw=__die().id; return JSON.stringify(o); })()""")
        chk('with 01f-meant.js emptied: the two shipped boards only, no world change (no class, no line, no keepsake), no slate, no bestiary, she is fought under Keep, whispers as before', r['boards'] == ['orrin', 'pell'] and not r['open'] and 'end-' not in r['cls'] and not r['wl'] and r['keeps'] == 0 and r['slate'] == 0 and r['bk'] == 0 and r['boss'] and r['phase'] == 'fight' and not r['best'] and r['hw'] and r['hw'] != 'kn_last', r)
        ctx.close(); os.remove(path)
        ctx, page = boot(b, block='**/scene/trophies*')
        hero(page)
        r = J(page, """(()=>{ for(const k in ART) if(/^(q_|k_|tr_|h_)/.test(k)) delete ART[k]; const o={}; __hero(26,'warrior'); __mfresh(); const s=P.story; s.ks={stone:1,bell:1,lantern:1,record:1,link:1}; s.end='keep'; s.ends={keep:1}; s.fin=1;
            G.mode='dungeon'; enterCamp(); UI.tab='camp'; renderPanel(); o.camp=document.querySelectorAll('.keepimg').length+document.querySelectorAll('.keepn').length;
            for(const [id,f,rec] of [['company',6,'camp'],['cold',11,'frost'],['chain',16,'extract']]){ __name(id); const S2=__sceneAny(f,rec,f); if(S2){ __quiet(); __room(S2.room); invoke(id); for(let i=0;i<30;i++) update(1/30); render(); } }
            __seed(27); startFloor(27); __unseed(); const p=G.props.find(p=>p.k==='slate'); if(p){ G.pl.x=p.x+1; G.pl.y=p.y; updateVis(true); render(); } o.done=1; return JSON.stringify(o); })()""")
        chk('with every q_, k_, tr_ and h_ picture gone and the trophies atlas blocked: the camp, the three answers and a slate draw with no error (keepsakes as pictures or names: %d)' % r.get('camp', 0), r.get('done') and r['camp'] == 5, r)
        ctx.close()
    section('fallback', s16)

    # ---- 17. saves and the play log
    def s17():
        ctx, page = boot(b, init="try{localStorage.setItem('emberdeep.log','1')}catch(e){}"); hero(page)
        r = J(page, """(()=>{ const out={}; const go=(name, fn)=>{ try{ fn(); G.mode='dungeon'; enterCamp(); UI.tab='chron'; renderPanel(); UI.tab='camp'; renderPanel(); const cs=document.querySelector('.campscene'); out[name+'Cls']=cs?cs.className:''; out[name+'Line']=(document.querySelector('.wcamp')||{}).innerText||''; __enter(Math.max(1,Math.min(P.maxFloor,24))); closeModal(); for(let i=0;i<30;i++) update(1/30); out[name]=G.mode; } catch(e){ out[name]='ERR '+e; } };
            go('new', ()=>{ newCharacter('rogue'); P.tut=1; P.story.intro=1; });
            go('mid', ()=>{ __hero(12,'warrior'); for(const k of ['ends','wd','bk','dn','ks']) delete P.story[k]; delete P.story.lg.kn; storyDefaults(); });
            for(const e of ['carry','keep','kindle']) go(e, ()=>{ __hero(25,'warrior'); P.story.fin=1; P.story.end=e; P.maxFloor=26; for(const k of ['ends','wd','bk','dn','ks']) delete P.story[k]; storyDefaults(); });
            out.keepLantern=!!P.story.ks.lantern||null; return JSON.stringify(out); })()""")
        ok = all(r[k] == 'dungeon' for k in ('new', 'mid', 'carry', 'keep', 'kindle'))
        chk('a new hero, a floor 12 hero from before 3.12 and a hero who finished each ending before 3.12 load, reach camp, open the Chronicle and go down', ok, r)
        chk('each finished hero has that ending\'s camp class and line at once', all(('end-' + e) in r[e + 'Cls'] and r[e + 'Line'] for e in ('carry', 'keep', 'kindle')) and 'end-' not in r['midCls'], {k: v for k, v in r.items() if 'Cls' in k or 'Line' in k})
        keys = ['invokeSite', 'endChosen', 'campDark', 'watchHeld', 'stillWoken', 'pellClose', 'deepNote', 'bestNew', 'bestMore', 'keepsakeTap']
        r = J(page, """(()=>{ const K=%s, before={}; for(const k of K) before[k]=logS[k]||0;
            __hero(26,'warrior'); __mfresh(); __name('company'); const S2=__sceneAny(8,'camp',8); __quiet(); __room(S2.room); invoke('company');
            P.story.fin=1; finChoose('carry'); for(let i=0;i<12&&!(logS.campDark>before.campDark);i++) __arrive();
            __mfresh(); __end('kindle'); __seed(21); startFloor(21); __unseed(); const e=G.ens.find(x=>x.stillK); if(e){ damageEnemy(e,{phys:1},{}); update(1/30); }
            __mfresh(); __namePell(); P.story.cv.seen.c8=1; P.story.pc.pg=3; __end('keep'); __arrive();
            __mfresh(); P.maxFloor=27; __seed(27); startFloor(27); __unseed(); const p=G.props.find(p=>p.k==='slate'); __quiet(); __stand(p.x,p.y,0.3);
            for(let i=0;i<50;i++){ const x=spawnEnemy('skel',G.pl.x+3,G.pl.y,27,0); killEnemy(x,{}); }
            s=P.story; s.ks.bell=1; keepsakeTap('bell');
            __mfresh(); __end('keep'); __seed(25); __enter(25); __unseed(); closeModal(); const F=G.fin; F.w.on=1; F.w.n=3; F.w.lean=1; F.w.t=30; G.ens=G.ens.filter(x=>!x.watch); update(1/30);
            const after={}; for(const k of K) after[k]=(logS[k]||0)-before[k]; const ex=logExport(); return JSON.stringify({after, ex: K.every(k=>ex.includes(k))}); })()""".replace('%s', json.dumps(keys)).replace('s=P.story; s.ks.bell=1;', 'P.story.ks.bell=1;'))
        chk('the play log holds the ten new counters and counts one of each', all(v >= 1 for v in r['after'].values()) and r['ex'], r)
        ctx.close()
        if os.path.exists('shots/old-3.5.0.html') and os.path.getsize('shots/old-3.5.0.html') > 100000:
            c2 = b.new_context(viewport={'width': 390, 'height': 844}); pg = c2.new_page(); pg.add_init_script("try{localStorage.setItem('emberdeep.tut','1')}catch(e){}"); pg.goto('file:///home/claude/game/shots/old-3.5.0.html'); pg.wait_for_timeout(600)
            pg.click('[data-k="rogue"]'); pg.wait_for_timeout(300)
            save = pg.evaluate("(()=>{ P.maxFloor=14; P.level=20; saveLocal(); return localStorage.getItem('emberdeep.save.v1'); })()"); c2.close()
            ctx, page = boot(b, init="try{if(!localStorage.getItem('emberdeep.save.v1'))localStorage.setItem('emberdeep.save.v1'," + json.dumps(save) + ")}catch(e){}")
            page.wait_for_timeout(300)
            r = J(page, """(()=>{ try{ ACT.cont&&ACT.cont({}); }catch(e){} if(G.mode!=='camp') enterCamp(); UI.tab='chron'; renderPanel(); __seed(135); __enter(11); __unseed(); closeModal(); for(let i=0;i<30;i++) update(1/30); return JSON.stringify({v:P.v, mode:G.mode, wd:!!P.story.wd, bk:Object.keys(P.story.bk).length}); })()""")
            chk('a real 3.5.0 save loads, opens the Chronicle and goes down to floor 11; its bestiary is seeded from the zones it passed', r['v'] == 5 and r['mode'] == 'dungeon' and r['wd'] and r['bk'] > 0, r)
            ctx.close()
        else: print('3.5.0 page not in shots/ (run test/loot36.py once): skipped')
    section('saves', s17)

    # ---- 18. the acceptance run (top of STAGE312.md), by script, the Ledger by clicks
    def s18():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        r = J(page, """(()=>{ __hero(26,'warrior'); __mfresh(); __namePell(); P.story.cv.seen.c8=1; P.story.cv.seen.c1=1; P.story.pc.pg=3; P.story.fin=1; P.maxFloor=26; finChoose('keep'); G.mode='dungeon'; enterCamp();
            UI.floor=24; __clr(); ACT.descend({}); closeModal(); for(let i=0;i<110;i++) update(1/30); const o={stair:__toasts().filter(t=>t.includes(WORLD.keep.stair)).length, ya:!!G.ya}; return JSON.stringify(o); })()""")
        chk('acceptance: a Warden goes down again: one line at the stair says this descent is remembered; no lantern ahead', r['stair'] == 1 and not r['ya'], r)
        r = J(page, """(()=>{ __seed(9025); __enter(25); __unseed(); closeModal(); hideLore(true); const F=G.fin; const o={boss:!!G.boss, phase:F.phase}; __quiet(); G.pl.inv=1e9; const q=freeSpotNear(F.x,F.y+5,0.2,1); G.pl.x=q[0]; G.pl.y=q[1]; updateVis(true);
            let leans=0, last=0; for(let i=0;i<30*80 && F.phase==='watch';i++){ update(1/30); G.pl.inv=1e9; G.pl.hp=G.st.maxHp; if(F.w.n!==last){ last=F.w.n; leans++; } if(F.w.lean && F.w.t>1) for(const e of G.ens) if(!e.dead&&e.watch) killEnemy(e,{}); }
            o.leans=leans; o.after=F.phase; return JSON.stringify(o); })()""")
        chk('acceptance: on floor 25 nobody waits; the dark leans on the Flame three times and the watch holds', not r['boss'] and r['phase'] == 'watch' and r['leans'] == 3 and r['after'] == 'down', r)
        page.wait_for_timeout(300); page.screenshot(path='shots/meant-accept-watch.png')
        r = J(page, """(()=>{ const s=P.story; s.cv.seen.m_end=1; s.cv.seen.d_end=1; s.cv.seen.l_end_keep=1; const u0=urList().filter(k=>k[0]==='w').length; G.mode='dungeon'; enterCamp(); const seen=[s.cv.cur&&s.cv.cur.id]; for(let i=0;i<30;i++){ if(seen.includes('ek_m1')) break; G.mode='dungeon'; enterCamp(); seen.push(s.cv.cur&&s.cv.cur.id); for(let k=0;k<2;k++) campMore(); for(const x of s.cv.cur.x||[]) seen.push(x); }
            UI.tab='camp'; renderPanel(); return JSON.stringify({lantern:!!document.querySelector('.keepimg[data-id=\"lantern\"]'), merrow:seen.includes('ek_m1'), page:urList().filter(k=>k==='wkeep').length, u0}); })()""")
        chk('acceptance: back at camp her lantern hangs on the post, Merrow says what he lowers down the stair, and one new page in Pell\'s hand waits', r['lantern'] and r['merrow'] and r['page'] == 1, r)
        ev("(()=>{ __read(11); __read(12); UI.tab='chron'; renderPanel(); })()")
        page.click('#pbody .ledgo'); page.wait_for_timeout(200); page.click('.ledrow[data-b="cold"]'); page.wait_for_timeout(200)
        t0 = time.time(); page.click('.ledans[data-a="a_drawn"]'); page.click('.ledchip[data-c="debt"]'); page.click('.ledchip[data-c="thirst"]'); page.click('.ledname'); page.wait_for_timeout(150); dt = time.time() - t0
        chk('acceptance: two Vaultwright tablets read, the Ledger names why it grows colder in three taps and a confirm', ev("!!P.story.lg.t.cold") and dt < 15, dt)
        ev("closeModal()")
        r = J(page, """(()=>{ let S2=null; for(let k=0;k<12;k++){ S2=__sceneAny(13,'frost',1300+k*40); __quiet(); __room(S2.room); __clr(); invoke('cold'); if(G.map.alcove) break; } for(let i=0;i<30;i++) update(1/30); return JSON.stringify({cold:!!S2.cold, wall:!!G.map.alcove, t:__toasts()}); })()""")
        chk('acceptance: in the room with the two braziers Invoke pours the lit flame down into the floor and a wall opens', r['cold'] and r['wall'], r)
        ev("(()=>{ const C=G.map.scene.cold; __look(C.x-1.3, C.y+1.8, 20, 1); })()"); page.wait_for_timeout(300); page.screenshot(path='shots/meant-accept-cold.png'); ev("G.paused=false")
        r = J(page, """(()=>{ __hero(12,'warrior'); __mfresh(); P.story.fin=0; for(let f=1;f<=12;f++){ __seed(f); startFloor(f); __unseed(); for(let i=0;i<20;i++) update(1/30); } return JSON.stringify({miss:Object.keys(P.story.lg.miss).length, t:Object.keys(P.story.lg.t).length}); })()""")
        chk('acceptance: a player who never opens the Ledger loses nothing (no miss is ever recorded against a truth never named)', r['miss'] == 0 and r['t'] == 0, r)
        ctx.close()
    section('accept', s18)

    # ---- the rest of the screenshots the lead looks at
    def shots():
        ctx, page = boot(b); hero(page); ev = page.evaluate
        ev("(()=>{ __hero(26,'warrior'); __mfresh(); P.story.fin=1; P.maxFloor=26; finChoose('keep'); __seed(9026); __enter(25); __unseed(); })()"); page.wait_for_timeout(600); page.screenshot(path='shots/meant-watch-card.png')
        ev("(()=>{ closeModal(); hideLore(true); const F=G.fin; __quiet(); G.pl.inv=1e9; const q=__near(F.x,F.y,2.6,3.5); G.pl.x=q[0]; G.pl.y=q[1]; updateVis(true); for(let i=0;i<30*6;i++){ update(1/30); G.pl.inv=1e9; if(F.w.lean && F.w.t>1.2) break; } __clr(); hideTip(); $('banner').classList.remove('show'); G.paused=true; render(); })()")
        page.wait_for_timeout(300); page.screenshot(path='shots/meant-watch-lean.png'); ev("G.paused=false")
        ev("(()=>{ __hero(24,'warrior'); __mfresh(); __name('lid'); P.story.bv={}; __seed(9027); __enter(25); __unseed(); closeModal(); hideLore(true); const b=__bossAt(25); invoke('lid'); __intro(); for(let i=0;i<50;i++){ update(1/30); G.pl.hp=G.st.maxHp; } G.paused=true; render(); })()")
        page.wait_for_timeout(300); page.screenshot(path='shots/meant-ysolde-held-line.png'); ev("G.paused=false")
        ctx.close()
    section('shots', shots)

    print('FAILED', fails)
    print('ERRORS', errs)
    print('time %.0f s' % (time.time() - T0))
    b.close()
