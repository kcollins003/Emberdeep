# 3.13 B1/B2 "The walk, smoother": measures the walk (camera, hero against the floor, walk frames, facing), then checks the eight-way facing.
# usage: python3 test/walk13.py            -> measure (one table) + checks; one line per check ending True/False, then FAILED [...] and ERRORS [...]
#        python3 test/walk13.py measure    -> only the measuring table (WALK_URL=file:///.../web/index.html to measure another build, e.g. the one before)
# Everything here drives update()/render() by hand at fixed frame times on a flattened floor (no monsters, no walls), so the numbers are the code's, not the machine's.
import json, os, sys, time, traceback
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
URL = os.environ.get('WALK_URL', 'file:///home/claude/game/web/index.html'); errs = []; fails = []; T0 = time.time()
def chk(name, ok, extra=''):
    print(name, str(extra).replace('False', 'no').replace('True', 'yes')[:600], bool(ok))
    if not ok: fails.append(name)
W = r'''
// a flat open floor around the hero: walls inside the border become floor, nothing else on it
window.__flat = function(){
  const m=G.map; for(let y=1;y<m.h-1;y++) for(let x=1;x<m.w-1;x++){ const i=y*m.w+x; if(!m.t[i]){ m.t[i]=1; m.vr[i]=0; } m.seen[i]=1; }
  G.ens=[]; G.props=[]; G.haz=[]; G.lurk=[]; G.items=[]; G.zones=[]; G.projs=[]; G.allies=[]; G.fx=[]; G.shake=0; G.stair=null;
  const pl=G.pl; pl.x=Math.floor(m.w/2)+0.5; pl.y=Math.floor(m.h/2)+0.5; pl.inv=0; pl.flash=0; pl.swing=null; pl.roll=null; updateVis(true);
};
// the frame the hero shows, as heroPick worked it out (wrapped, so it works on any build)
window.__an = null;
if(!window.__hp0){ window.__hp0 = heroPick; heroPick = function(pl, A, moving){ const r = window.__hp0(pl, A, moving); window.__an = { i:r.i, j:r.j, k:r.k, act:r.act, bl:r.bl||0, hold:r.hold||0, row:r.row||'', fi:r.fi }; return r; }; }
if(!window.__pp0){ window.__pp0 = posePlayer; posePlayer = function(pl, moving){ const q = window.__pp0(pl, moving); window.__q = { r:q.r, sx:q.sx, sy:q.sy, lift:q.lift }; return q; }; }
// one run: input fn(t) -> [mx,my] for secs, then still for rest secs; dts: the frame times to cycle through
window.__walk = function(fn, secs, rest, dts, opt){
  opt=opt||{}; __flat(); const pl=G.pl; camX=pl.x; camY=pl.y; input.attack=false; pl.chillT=opt.chill?99:0; G.buffs=G.buffs||{};
  const out=[]; let t=0, n=0;
  const A=heroAnim(); const cell=A?A.f[0].width:136, art=A?A.f[0].art:2.244;
  let pre=15;   // standing first, so the start is measured too
  while(t<secs+rest){ const lead=pre>0; const dt=lead?1/60:dts[n%dts.length]; if(lead) pre--; else n++; const mv=!lead && t<secs; const v=mv?fn(t):[0,0]; input.mx=v[0]; input.my=v[1];
    update(dt); if(!lead) t+=dt; window.__an=null; window.__q=null; render();
    const ox=(typeof camO!=='undefined')?camO[0]:Math.round(VW/2 - camX*TS), oy=(typeof camO!=='undefined')?camO[1]:Math.round(camCY() - camY*TS);
    const hx = (window.HERO_AN && HERO_AN.dx!==undefined) ? HERO_AN.dx : Math.round(ox + pl.x*TS), hy = (window.HERO_AN && HERO_AN.dy!==undefined) ? HERO_AN.dy : Math.round(oy + (pl.y+0.22)*TS + TS*0.17);
    const a=window.__an||{}, q=window.__q||{};
    const hq=(HERO_AN.q||null);
    out.push({ t:+t.toFixed(4), dt, mv, pre:lead, x:pl.x, y:pl.y, cx:camX, cy:camY, ox, oy, hx, hy, TS, i:a.i, j:a.j, k:a.k, act:a.act, hold:a.hold||0, row:a.row||'', face:(pl.fs!==undefined?pl.fs:pl.face), f8:pl.f8, step:pl.step, sy:(hq?hq[1]:q.sy), sx:(hq?hq[0]:q.sx), r:(hq?hq[2]:q.r), lift:q.lift, hl:(HERO_AN.lift!==undefined?HERO_AN.lift:null), bl:(window.__an&&window.__an.bl)||0, hq:!!hq, hop:pl.hop||0, wl:(HERO_AN.wl!==undefined?HERO_AN.wl:null) });
  }
  input.mx=input.my=0; return { rec: out, cell, art, cyc: (typeof WALK_CYCLE!=='undefined'?WALK_CYCLE:2.3), fade: (typeof WALK_FADE!=='undefined'?WALK_FADE:0.45), sq: (typeof WALK_SQUASH!=='undefined'?WALK_SQUASH:1) };
};
0;
'''
def boot(b, w=390, h=844, dpr=3):
    ctx = b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=dpr, has_touch=True, is_mobile=True); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
    # 3.14: with breakable dressing the hero swings at a standing piece in reach when nothing else is there (as at a barrel), which breaks the walk rows under test: off here
    page.add_init_script("window.__noBreak=true; try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1');localStorage.setItem('emberdeep.read1','1')}catch(e){}")
    page.goto(URL); page.wait_for_timeout(1000); page.evaluate(BOT); page.evaluate(H)
    return ctx, page
def ready(page, origin='warrior', f=2):
    page.click('[data-k="%s"]' % origin); page.wait_for_timeout(300)
    page.evaluate("__hero(%d,'%s'); __enter(%d); zoneHide(); hideLore&&hideLore(true); tutHide&&tutHide(); $('toasts').innerHTML=''" % (f, origin, f))
    page.wait_for_function("!!heroAnim()", timeout=20000); page.evaluate(W)

# painted stride: from the walk frames, how far the foot on the ground travels back during one cycle (cell px), measured on the sheet itself
def painted_stride(origin='warrior'):
    try:
        from PIL import Image
        man = json.load(open('art/anim/manifest.json'))['hero_' + origin]
        im = Image.open('art/anim/' + man['src'].split('/')[-1]).convert('RGBA'); C = man['cell']; fr = man['acts']['walk'][0]
        seps = []
        for i in fr:
            c = im.crop(((i % 8) * C, (i // 8) * C, (i % 8) * C + C, (i // 8) * C + C)); a = c.split()[3]; px = a.load()
            bot = a.point(lambda v: 255 if v > 60 else 0).getbbox()[3]
            cols = [x for x in range(C) if any(px[x, y] > 60 for y in range(bot - 5, bot))]; cl = []
            for x in cols:
                if cl and x - cl[-1][1] <= 3: cl[-1][1] = x
                else: cl.append([x, x])
            if len(cl) >= 2: seps.append((cl[-1][0] + cl[-1][1]) / 2 - (cl[0][0] + cl[0][1]) / 2)
        # two steps a cycle; a step covers about the feet's spread at contact
        return 2 * (sum(seps) / len(seps)) if seps else None, C
    except Exception as e:
        print('stride measure failed', e); return None, 136

import math
def stats(R, cyc_px_per_tile=None):
    rec = R['rec']; mv = [r for r in rec if r['mv']]; st = [r for r in rec if not r['mv'] and not r.get('pre')]
    warm = [r for r in mv if r['t'] > 0.6]
    # hero against the floor: frame-to-frame movement of the drawn hero in the tile grid, minus the true movement (device px)
    dj = []
    for a, b in zip(rec, rec[1:]):
        if not b['mv'] or a.get('pre'): continue
        dx = (b['hx'] - b['ox']) - (a['hx'] - a['ox']) - (b['x'] - a['x']) * b['TS']; dy = (b['hy'] - b['oy']) - (a['hy'] - a['oy']) - (b['y'] - a['y']) * b['TS']; dj.append(math.hypot(dx, dy))
    # the hero on the screen while walking steadily: where he stands frame to frame (he should not move)
    sj = [math.hypot(b['hx'] - a['hx'], b['hy'] - a['hy']) for a, b in zip(warm, warm[1:])]
    lag = [math.hypot(r['x'] - r['cx'], r['y'] - r['cy']) * r['TS'] for r in warm]
    # overshoot after stopping: the camera going past the hero, along the last direction of travel
    if mv and st:
        last = mv[-1]; prev = mv[-3] if len(mv) > 3 else mv[0]; vx, vy = last['x'] - prev['x'], last['y'] - prev['y']; L = math.hypot(vx, vy) or 1
        ov = max([((r['cx'] - r['x']) * vx + (r['cy'] - r['y']) * vy) / L * r['TS'] for r in st] + [0])
    else: ov = 0
    flips = sum(1 for a, b in zip(mv, mv[1:]) if a['face'] != b['face'])
    f8 = sum(1 for a, b in zip(mv, mv[1:]) if a.get('f8') is not None and a.get('f8') != b.get('f8'))
    ghost = sum(1 for r in mv if r['j'] is not None and r['j'] >= 0 and r['act'] == 'walk' and not r.get('bl') and r['k'] is not None and r['k'] > 0.35 and (1 - r['k'] * 0.55) > 0.35)
    walkn = sum(1 for r in mv if r['act'] == 'walk')
    # start and stop: frames in the first and last 0.15 s that blend walk with idle
    pop_start = next((r for r in mv if r['act'] == 'walk'), None)
    pops = 0
    for a, b in zip(rec, rec[1:]):
        if a['act'] in ('idle', 'walk') and b['act'] in ('idle', 'walk') and a['act'] != b['act'] and not a.get('bl') and not b.get('bl') and not b.get('hold') and not a.get('hold'): pops += 1
    # squash: how far the top of the hero moves from the pose code while walking (device px), and the lift bob
    hpx = R['art'] * (warm[0]['TS'] if warm else 1) * 0.68 if warm else 0
    sq = [abs((r['sy'] or 1) - 1) * hpx * (1 if r.get('hq') else 0.4) for r in warm if r['sy'] is not None]
    lift = [(r['hl'] - r['hop']) * r['TS'] if r.get('hl') is not None else abs(math.sin(r['step'] * 2.2)) * 0.05 * r['TS'] for r in warm]
    lift = [abs(v) for v in lift]
    # ground per walk cycle against the step counter (tiles): the same at any speed, because the phase is pl.step, the distance walked
    dist = sum(math.hypot(b['x'] - a['x'], b['y'] - a['y']) for a, b in zip(mv, mv[1:])); steps = (mv[-1]['step'] - mv[0]['step']) if mv else 0
    rms = lambda a: math.sqrt(sum(v * v for v in a) / len(a)) if a else 0
    return { 'tile_max': round(max(dj or [0]), 2), 'tile_rms': round(rms(dj), 2), 'scr_max': round(max(sj or [0]), 2), 'scr_rms': round(rms(sj), 2), 'scr_range': round((max(r['hx'] for r in warm) - min(r['hx'] for r in warm)) if warm else 0, 1),
             'lag_px': round(sum(lag) / len(lag), 1) if lag else 0, 'lag_spread': round((max(lag) - min(lag)) if lag else 0, 1), 'overshoot': round(ov, 2), 'flips': flips, 'f8flips': f8,
             'ghost%': round(100 * ghost / max(1, walkn), 1), 'pops': pops, 'squash_px': round(max(sq or [0]), 2), 'lift_px': round(max(lift or [0]), 2), 'ground/step': round(dist / steps, 3) if steps else None, 'cycle': R['cyc'] }

DTS = { '60': [1 / 60], '120': [1 / 120], 'mixed': [0.016, 0.033, 0.016, 0.016, 0.033, 0.016, 0.033, 0.033, 0.016, 0.016, 0.016, 0.033] }
MOVES = {
    'right': "t=>[1,0]", 'up': "t=>[0,-1]", 'diag': "t=>[0.7071,-0.7071]", 'circle': "t=>[Math.cos(t*1.2),Math.sin(t*1.2)]",
    # a thumb held near straight up, its x wobbling across the old 0.2 line (a fixed pattern, not chance)
    'nearup': "t=>{ const w=[0.24,-0.22,0.26,-0.25,0.21,-0.23,0.25,-0.21][Math.floor(t*20)%8]; return [w,-0.97]; }",
    # a stepped stick: the direction snaps between neighbouring values, as cheap pads and touch rounding do
    'stepped': "t=>{ const a=-0.79+[0,0.14,-0.14,0.07,-0.07][Math.floor(t*25)%5]; return [Math.cos(a),Math.sin(a)]; }",
}
def measure(b, label=''):
    ctx, page = boot(b); ready(page)
    stride, C = painted_stride('warrior')
    rows = {}
    for mk, fn in MOVES.items():
        for dk, d in DTS.items():
            if mk in ('nearup', 'stepped') and dk != '60': continue
            R = page.evaluate("(()=>{ const r=__walk(%s, 3.0, 0.8, %s); return r; })()" % (fn, json.dumps(d)))
            rows[mk + '@' + dk] = stats(R)
            art, cyc = R['art'], R['cyc']
    tiles_per_cellpx = art / C
    st = round(stride * tiles_per_cellpx, 2) if stride else None
    print('== walk measure %s (%s)' % (label, URL))
    keys = ['tile_max', 'tile_rms', 'scr_max', 'scr_rms', 'scr_range', 'lag_px', 'lag_spread', 'overshoot', 'flips', 'f8flips', 'ghost%', 'pops', 'squash_px', 'lift_px', 'ground/step']
    print('%-14s' % 'run' + ''.join('%11s' % k for k in keys))
    for k, v in rows.items(): print('%-14s' % k + ''.join('%11s' % v[x] for x in keys))
    print('walk cycle (tiles of ground per loop):', cyc, '| painted stride (tiles per loop, from the sheet):', st, '| foot slide per loop:', round(cyc - st, 2) if st else None, 'tiles (%.0f%% of the cycle)' % (100 * (cyc - st) / cyc) if st else '')
    # the same under haste, chill and the swing slow: the phase follows distance walked, so ground per cycle does not change; shown by ground/step
    for nm, js in [('haste', "G.buffs=G.buffs||{}; (typeof addBuff==='function')&&addBuff('haste',99,1);"), ('chill', '')]:
        R = page.evaluate("(()=>{ %s return __walk(t=>[1,0], 2.0, 0.3, [1/60], {chill:%s}); })()" % (js, 'true' if nm == 'chill' else 'false'))
        s = stats(R); print('  %-6s ground per step %s (1.0 = the loop follows ground walked exactly)' % (nm, s['ground/step']))
    ctx.close(); return rows

def checks(b):
    ctx, page = boot(b); ready(page); ev = page.evaluate
    # B2: the eight-way facing, drawing state only
    chk('facing state exists (pl.f8)', ev("typeof faceUpdate==='function'"))
    # 16 input angles held steady: the sector is the nearest of the eight (0 = east, counting clockwise on screen: 2 = south)
    r = ev("""(()=>{ const out=[]; for(let k=0;k<16;k++){ const a=k*Math.PI/8; __flat(); const pl=G.pl; pl.f8=undefined; pl.f8t=-9; for(let i=0;i<30;i++){ input.mx=Math.cos(a); input.my=Math.sin(a); update(1/60); } out.push(pl.f8); } input.mx=input.my=0; return out; })()""")
    want = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7]
    # exactly on an edge (odd k) the sector may be either neighbour; the even ones are exact
    ok = all(r[k] == want[k] for k in range(0, 16, 2)) and all(r[k] in (want[k], (want[k] + 1) % 8) for k in range(1, 16, 2))
    chk('16 input angles: the nearest of eight sectors', ok, r)
    # hysteresis: from east, an angle 10 degrees past the E/SE edge (22.5) keeps east; 15 degrees past changes
    r = ev("""(()=>{ const run=(deg)=>{ __flat(); const pl=G.pl; pl.f8=undefined; for(let i=0;i<30;i++){ input.mx=1; input.my=0; update(1/60); } const a=deg*Math.PI/180; for(let i=0;i<30;i++){ input.mx=Math.cos(a); input.my=Math.sin(a); update(1/60); } return pl.f8; }; const o={a32:run(32.5), a36:run(36), a40:run(40)}; input.mx=input.my=0; return o; })()""")
    chk('hysteresis: 10 deg past the edge keeps the sector, 13.5+ deg past changes it', r['a32'] == 0 and r['a36'] == 1 and r['a40'] == 1, r)
    # no change within 90 ms of the last change
    r = ev("""(()=>{ __flat(); const pl=G.pl; pl.f8=undefined; for(let i=0;i<30;i++){ input.mx=1; input.my=0; update(1/60); } const ch=[]; let last=pl.f8; const seq=[[0,1],[1,0],[0,1],[-1,0],[0,-1]]; for(const v of seq){ for(let i=0;i<4;i++){ input.mx=v[0]; input.my=v[1]; update(1/60); if(pl.f8!==last){ ch.push(+G.time.toFixed(3)); last=pl.f8; } } } let mind=9; for(let i=1;i<ch.length;i++) mind=Math.min(mind, ch[i]-ch[i-1]); input.mx=input.my=0; return {ch, mind}; })()""")
    chk('no facing change within 90 ms of the last', r['mind'] >= 0.089, r)
    # a noisy stick near straight up: no flicker
    r = ev("""(()=>{ __flat(); const pl=G.pl; pl.f8=undefined; let n=0, fl=0, last=null, lastF=null; for(let i=0;i<240;i++){ const w=[0.24,-0.22,0.26,-0.25,0.21,-0.23,0.25,-0.21][i%8]; input.mx=w; input.my=-0.97; update(1/60); if(last!==null && pl.f8!==last) n++; if(lastF!==null && pl.fs!==lastF) fl++; last=pl.f8; lastF=pl.fs; } input.mx=input.my=0; return {f8:pl.f8, changes:n, sideFlips:fl, face:pl.face}; })()""")
    chk('noisy near-vertical stick: north held, no flicker (8-way and side)', r['f8'] == 6 and r['changes'] == 0 and r['sideFlips'] == 0, r)
    # drawing state only: movement, pl.dir and pl.face (what the game reads) are exactly as without it
    r = ev("""(()=>{ const run=(on)=>{ __flat(); const pl=G.pl; pl.x=40.5; pl.y=40.5; pl.f8=undefined; pl.face=1; const saved=window.faceUpdate; if(!on) window.faceUpdate=function(){}; const o=[]; try{ for(let i=0;i<300;i++){ const a=i*0.05; input.mx=Math.cos(a)*(i%7?1:0.3); input.my=Math.sin(a); update(1/60); o.push([+pl.x.toFixed(6), +pl.y.toFixed(6), +pl.dir.toFixed(6), pl.face]); } } finally { window.faceUpdate=saved; } input.mx=input.my=0; return o; }; const a=run(true), b=run(false); return {same: JSON.stringify(a)===JSON.stringify(b), n:a.length}; })()""")
    chk('the facing is drawing state only: position, pl.dir, pl.face unchanged by it', r['same'], r)
    # old save / a player object without it: no error, fills in
    r = ev("""(()=>{ __flat(); const pl=G.pl; delete pl.f8; delete pl.f8t; delete pl.fs; input.mx=0; input.my=1; update(1/60); input.mx=input.my=0; return {f8:pl.f8, fs:pl.fs}; })()""")
    chk('a player without the state gets it on the first step (south)', r['f8'] == 2 and r['fs'] in (1, -1), r)
    # standing still keeps the last facing
    r = ev("""(()=>{ __flat(); const pl=G.pl; for(let i=0;i<30;i++){ input.mx=-0.7; input.my=-0.7; update(1/60); } const a=pl.f8; input.mx=input.my=0; for(let i=0;i<60;i++) update(1/60); return {a, b:pl.f8, fs:pl.fs}; })()""")
    chk('standing still keeps the last direction (north-west = 5)', r['a'] == 5 and r['b'] == 5 and r['fs'] == -1, r)
    # pixel mode: the side face is plain pl.face, as 3.12.1
    r = ev("""(()=>{ S.pixel=true; __flat(); const pl=G.pl; let fl=0, last=null; for(let i=0;i<120;i++){ const w=[0.24,-0.22,0.26,-0.25][i%4]; input.mx=w; input.my=-0.97; update(1/60); render(); if(last!==null && pl.face!==last) fl++; last=pl.face; } S.pixel=false; input.mx=input.my=0; return {fl}; })()""")
    chk('pixel mode untouched: pl.face still flips with the stick as in 3.12.1', r['fl'] > 10, r)
    # B1 numbers after the change, the ones the fix is for
    rows = {}
    for mk in ('right', 'diag', 'nearup'):
        for dk in ('60', 'mixed'):
            if mk == 'nearup' and dk != '60': continue
            R = ev("(()=>__walk(%s, 2.5, 0.6, %s))()" % (MOVES[mk], json.dumps(DTS[dk]))); rows[mk + '@' + dk] = stats(R)
    m = rows['right@mixed']
    chk('mixed frame times: the hero holds still on screen while walking (frame-to-frame screen move under 1.5 device px)', m['scr_max'] < 1.5, m)
    chk('camera lag does not depend on the frame time (spread under 3 device px)', m['lag_spread'] < 3, m)
    chk('no ghosting: never two walk frames both over 35% visible', all(v['ghost%'] == 0 for v in rows.values()), {k: v['ghost%'] for k, v in rows.items()})
    chk('no start/stop pops between idle and walk', all(v['pops'] == 0 for v in rows.values()), {k: v['pops'] for k, v in rows.items()})
    chk('the noisy stick does not flip the drawn side', rows['nearup@60']['flips'] == 0, rows['nearup@60'])
    chk('no camera overshoot on stopping', all(v['overshoot'] < 0.5 for v in rows.values()), {k: v['overshoot'] for k, v in rows.items()})
    # standing after a walk: the walk blends out over about 0.1 s and the feet settle on a passing frame (no freeze mid-stride)
    r = ev("""(()=>{ const R=__walk(t=>[1,0], 1.37, 0.5, [1/60]); const st=R.rec.filter(r=>!r.mv && !r.pre); const firstIdle=st.findIndex(r=>r.act==='idle' && (r.j===undefined||r.j<0||r.j===null)); return {n:firstIdle, t:firstIdle>=0?+(st[firstIdle].t-R.rec.filter(r=>r.mv).slice(-1)[0].t).toFixed(3):null, acts:st.slice(0,14).map(r=>r.act+':'+r.i+(r.j>=0?'>'+r.j+'@'+(+r.k).toFixed(2):'')).join(' ')}; })()""")
    chk('stopping settles and blends to idle within 0.35 s', r['t'] is not None and 0.05 <= r['t'] <= 0.35, r)
    # movement itself: speed under the same input is unchanged by any of this (4.3 tiles/s at move 0)
    r = ev("""(()=>{ __flat(); const pl=G.pl, x0=pl.x; for(let i=0;i<60;i++){ input.mx=1; input.my=0; update(1/60); } input.mx=input.my=0; return +((pl.x-x0)).toFixed(4); })()""")
    sp = ev("4.3*(1+G.st.move/100)")
    chk('movement speed unchanged (one second at 60 fps covers the game speed)', abs(r - sp) < 0.01, [r, sp])
    ctx.close()

# frame captures of the walk at three cross-fades, for the lead to judge: 12 frames in a row at 60 fps, the hero cropped (shots/walk13-fade-*.png)
def captures(b):
    from PIL import Image
    ctx, page = boot(b, dpr=2); ready(page); ev = page.evaluate
    ev("window.frame=function(){}; zoneHide(); hideLore&&hideLore(true); $('banner').classList.remove('show'); $('banner').style.display='none'; $('toasts').style.display='none'; FL.card=null; const z=$('zcard'); if(z) z.hidden=true")   # stop the game's own loop: every frame below is drawn by hand; nothing over the hero
    page.wait_for_timeout(100)
    for fade, tag in [(0.45, '045'), (0.18, '018'), (0, '000')]:
        ev("WALK_FADE=%s; __flat(); camX=G.pl.x; camY=G.pl.y; for(let i=0;i<60;i++){ input.mx=1; input.my=0; update(1/60); render(); }" % fade)
        tiles = []
        for k in range(12):
            box = ev("(()=>{ input.mx=1; input.my=0; update(1/60); render(); const x=(camO[0]+G.pl.x*TS)/DPR, y=(camO[1]+G.pl.y*TS)/DPR; return [x,y,TS/DPR, HERO_AN.wl, (window.__an||{}).i, (window.__an||{}).j, +((window.__an||{}).k||0).toFixed(2)]; })()")
            x, y, ts = box[0], box[1], box[2]
            fn = '/tmp/_w13_%d.png' % k
            page.screenshot(path=fn, clip={'x': x - ts * 1.2, 'y': y - ts * 1.9, 'width': ts * 2.4, 'height': ts * 2.5})
            tiles.append((Image.open(fn), box))
        wdt, hgt = tiles[0][0].size; out = Image.new('RGB', (wdt * 12, hgt + 14), (20, 16, 14))
        from PIL import ImageDraw
        d = ImageDraw.Draw(out)
        for k, (im, box) in enumerate(tiles):
            out.paste(im, (k * wdt, 14)); d.text((k * wdt + 2, 1), '%s%s' % (box[4], ('>%s %.2f' % (box[5], box[6])) if box[5] is not None and box[5] >= 0 else ''), fill=(255, 220, 120))
        out.save('shots/walk13-fade-%s.png' % tag); print('saved shots/walk13-fade-%s.png' % tag)
    ev("WALK_FADE=0")
    ctx.close()


# ---- 3.13 B2 (coder B): sheet D wired to the facing ----
GEAR = {
    'std': "P.equip.helm=makeItem(10,{base:'helm',rar:1}); P.equip.chest=makeItem(10,{base:'chest',rar:1}); P.equip.gloves=makeItem(10,{base:'gloves',rar:1}); P.equip.boots=makeItem(10,{base:'boots',rar:1}); P.equip.weapon=makeItem(10,{base:'sword',rar:1}); P.equip.offhand=null;",
    'light': "P.equip.helm=null; P.equip.chest=null; P.equip.gloves=null; P.equip.boots=null; P.equip.weapon=makeItem(10,{base:'spear',rar:1}); P.equip.offhand=makeItem(10,{base:'shield',rar:1});",
    'mixed': "P.equip.helm=makeItem(22,{base:'helm',rar:2}); P.equip.chest=null; P.equip.gloves=makeItem(10,{base:'gloves',rar:1}); P.equip.boots=makeItem(22,{base:'boots',rar:2}); P.equip.weapon=makeItem(22,{base:'axe',rar:3}); P.equip.offhand=makeItem(22,{base:'tome',rar:2});",
}
DIRS = [(0, 'E', '1,0'), (1, 'SE', '0.7071,0.7071'), (2, 'S', '0,1'), (3, 'SW', '-0.7071,0.7071'), (4, 'W', '-1,0'), (5, 'NW', '-0.7071,-0.7071'), (6, 'N', '0,-1'), (7, 'NE', '0.7071,-0.7071')]
STEP = "window.__st8=function(v,n){ for(let i=0;i<n;i++){ input.mx=v[0]; input.my=v[1]; update(1/60); render(); } return window.__an||{}; };"
def b2checks(b):
    ctx, page = boot(b); ready(page); ev = page.evaluate; ev(STEP)
    M = ev("ANIM_SRC['hero_warrior'].acts")
    chk('B2 manifest: walk_s, walk_n, walk_se, walk_ne after the 42 (n 58)', all(('walk_' + r) in M for r in ('s', 'n', 'se', 'ne')) and ev("ANIM_SRC['hero_warrior'].n") >= 58 and M['walk_s'][0] == [42, 43, 44, 45], {k: M[k][0] for k in M if k.startswith('walk_')})
    ok = ev("['warrior','rogue','sorcerer','conjurer'].every(c=>['','_l','_h'].every(s=>{ const m=ANIM_SRC['hero_'+c+s]; return m.n>=58 && m.n===ANIM_SRC['hero_'+c].n && JSON.stringify(m.acts.walk_se)===JSON.stringify(ANIM_SRC['hero_'+c].acts.walk_se) && m.cell===ANIM_SRC['hero_'+c].cell; }))")
    chk('B2 every class and tier: 58 frames or more (3.15: 74), the same count, acts and cell', ok)
    chk('B2 rows whose fourth cell is a stride replay cell 2 (sorcerer, conjurer south-east)', ev("JSON.stringify([ANIM_SRC.hero_sorcerer.acts.walk_se[0], ANIM_SRC.hero_conjurer.acts.walk_se[0], ANIM_SRC.hero_warrior.acts.walk_se[0]])") == '[[50,51,52,51],[50,51,52,51],[50,51,52,53]]')
    chk('B2 every new frame has a grip (weapon held)', ev("['warrior','rogue','sorcerer','conjurer'].every(c=>{ const g=ANIM_SRC['hero_'+c].grip; for(let i=42;i<58;i++) if(!g[i]) return false; return true; })"))
    chk('B2 north rows draw the weapon behind the body, south rows in front', ev("['warrior','rogue','sorcerer','conjurer'].every(c=>{ const g=ANIM_SRC['hero_'+c].grip; return [46,47,48,49].every(i=>g[i][3]===1) && [42,43,44,45,50,51,52,53].every(i=>!g[i][3]); })"))
    want = {0: ('', None), 1: ('se', 0), 2: ('s', 0), 3: ('se', 1), 4: ('', None), 5: ('ne', 1), 6: ('n', 0), 7: ('ne', 0)}
    res = {}
    for k, nm, v in DIRS:
        r = ev("(()=>{ __flat(); HERO_AN.hold=null; const seen=new Set(); let a; for(let q=0;q<90;q++){ a=__st8([%s],1); if(q>20) seen.add(a.i); } return {row:a.row, fi:a.fi===undefined?null:a.fi, f8:G.pl.f8, act:a.act, frames:[...seen].sort((x,y)=>x-y)}; })()" % v)
        res[nm] = r
    ok = True
    for k, nm, v in DIRS:
        r = res[nm]; row, fl = want[k]
        frames = M['walk_' + row][0] if row else M['walk'][0]
        good = r['f8'] == k and r['row'] == row and (r['fi'] == fl if row else r['fi'] is None) and set(r['frames']) <= set(frames) and len(r['frames']) >= 3 and r['act'] == 'walk'
        ok = ok and good
    chk('B2 each of eight directions walks its row (west-side diagonals mirrored; east and west the side walk)', ok, res)
    # standing still after a walk: the row's passing frame (its second cell), breathing
    r = ev("(()=>{ __flat(); __st8([0,1],40); const o=[]; for(let q=0;q<50;q++){ const a=__st8([0,0],1); o.push([a.i,a.hold,a.act,a.row, HERO_AN.q?+HERO_AN.q[1].toFixed(4):null]); } return o; })()")
    tail = r[-20:]; sys_ = set(x[4] for x in tail)
    chk('B2 standing still after walking south holds frame 43 (row cell 2) and breathes', all(x[0] == 43 and x[1] == 1 and x[2] == 'idle' and x[3] == 's' for x in tail) and len(sys_) > 3 and max(sys_) < 1.02 and min(sys_) > 0.98, tail[-3:])
    r = ev("(()=>{ __flat(); __st8([-0.7071,-0.7071],40); let a; for(let q=0;q<50;q++) a=__st8([0,0],1); return {i:a.i, fi:a.fi, hold:a.hold}; })()")
    chk('B2 standing after north-west: north-east passing frame mirrored', r['i'] == M['walk_ne'][0][1] and r['fi'] == 1 and r['hold'] == 1, r)
    r = ev("(()=>{ __flat(); __st8([1,0],40); let a; for(let q=0;q<50;q++) a=__st8([0,0],1); return {i:a.i, hold:a.hold, act:a.act}; })()")
    chk('B2 standing after walking east: the side idle as before', r['hold'] == 0 and r['act'] == 'idle' and r['i'] in M['idle'][0], r)
    # after a strike he is side-on; the row comes back on the next step
    r = ev("(()=>{ __flat(); __st8([0,1],40); let a; for(let q=0;q<30;q++) a=__st8([0,0],1); const pl=G.pl; pl.swing={t:0,dur:0.3}; a=__st8([0,0],1); const sw={act:a.act,row:a.row}; pl.swing=null; for(let q=0;q<30;q++) a=__st8([0,0],1); const after={act:a.act,row:a.row,hold:a.hold,i:a.i}; for(let q=0;q<30;q++) a=__st8([0,1],1); return {sw, after, again:{row:a.row,act:a.act}}; })()")
    chk('B2 a strike uses the side art; standing after it is the side idle; the next step is the row again', r['sw']['act'] == 'attack' and r['sw']['row'] == '' and r['after']['row'] == '' and r['after']['act'] == 'idle' and r['again']['row'] == 's', r)
    # the roll ghost and anything keyed to 'walk'
    r = ev("(()=>{ __flat(); __st8([0,1],30); const pl=G.pl; pl.roll={t:0.05,dur:0.4,dx:0,dy:1}; let a=__st8([0,1],1); const o={act:a.act, gw:!!HERO_AN.gw}; pl.roll=null; return o; })()")
    chk('B2 a roll while walking south: the side roll and its ghost frame, no error', r['act'] == 'roll' and r['gw'], r)
    chk('B2 the walk rows keep act "walk" (what HERO_AN.act === "walk" readers expect)', res['S']['act'] == 'walk' and res['N']['act'] == 'walk')
    # a class without sheet D: exactly the side walk
    r = ev("(()=>{ const M=ANIM_SRC.hero_warrior.acts, keep={}; for(const k of ['walk_s','walk_n','walk_se','walk_ne']){ keep[k]=M[k]; delete M[k]; } __flat(); const seen=new Set(); let a; for(let q=0;q<90;q++){ a=__st8([0,1],1); if(q>20) seen.add(a.i); } for(let q=0;q<50;q++) a=__st8([0,0],1); const o={frames:[...seen], row:a.row, hold:a.hold, act:a.act}; Object.assign(M,keep); return o; })()")
    chk('B2 a class without sheet D walks south on the side walk and stands in the side idle', set(r['frames']) <= set(M['walk'][0]) and r['row'] == '' and r['hold'] == 0 and r['act'] == 'idle', r)
    # no double legs and no pops on the rows
    rows = {}
    for mk in ('up', 'diag'):
        for dk in ('60', 'mixed'):
            R = ev("(()=>__walk(%s, 2.5, 0.6, %s))()" % (MOVES[mk], json.dumps(DTS[dk]))); rows[mk + '@' + dk] = stats(R)
    chk('B2 rows: no ghosting, no pops (north and north-east at 60 fps and mixed)', all(v['ghost%'] == 0 and v['pops'] == 0 for v in rows.values()), {k: (v['ghost%'], v['pops']) for k, v in rows.items()})
    # a turn from the side walk onto a row keeps the phase (no jump of more than one frame)
    r = ev("(()=>{ __flat(); __st8([1,0],50); const p0=HERO_AN.ph, s0=G.pl.step; __st8([0,1],12); const p1=HERO_AN.ph; return {p0,p1,d:p1-p0, want:(G.pl.step-s0)/WALK_CYCLE4}; })()")
    chk('B2 turning onto a row keeps the walk phase (it moves on by the ground walked, no jump)', abs(r['d'] - r['want']) < 0.1, r)
    # pixel mode and the four-pose fallback: no painted hero at all (as before)
    chk('B2 pixel mode and four-pose monsters: no painted hero, rows unused', ev("(()=>{ S.pixel=true; const a=heroAnim(); S.pixel=false; S.still=true; const b=heroAnim(); S.still=false; return a===null && b===null; })()"))
    ctx.close()

def dirs(b, classes=('warrior', 'rogue', 'sorcerer', 'conjurer')):
    """shots/walk13-dirs-<class>-<gear>.png: eight rows (E, SE, S, SW, W, NW, N, NE), each four walk frames and the stand-still frame, drawn large"""
    from PIL import Image, ImageDraw
    for cls in classes:
        ctx, page = boot(b, dpr=3); ready(page, cls); ev = page.evaluate; ev(STEP)
        ev("window.frame=function(){}; zoneHide(); hideLore&&hideLore(true); $('banner').style.display='none'; $('toasts').style.display='none'; FL.card=null; const z=$('zcard'); if(z) z.hidden=true; G.fog=0;")
        page.wait_for_timeout(100)
        for gk, gjs in GEAR.items():
            ev(gjs + " recalc(); const A=heroAnim(); if(A) A.hc={};")
            page.wait_for_timeout(400)
            tiles = []
            for k, nm, v in DIRS:
                ev("__flat(); camX=G.pl.x; camY=G.pl.y; HERO_AN.hold=null; __st8([%s],40)" % v)
                got = []; seen = set()
                for q in range(80):
                    a = ev("(()=>{ const a=__st8([%s],1); return {i:a.i,fi:a.fi,x:(camO[0]+G.pl.x*TS)/DPR, y:(camO[1]+G.pl.y*TS)/DPR, ts:TS/DPR}; })()" % v)
                    if a['i'] in seen: continue
                    seen.add(a['i']); fn = '/tmp/_w13d.png'
                    page.screenshot(path=fn, clip={'x': a['x'] - a['ts'] * 1.3, 'y': a['y'] - a['ts'] * 2.0, 'width': a['ts'] * 2.6, 'height': a['ts'] * 2.5}); got.append((Image.open(fn).copy(), str(a['i']) + ('m' if a.get('fi') else '')))
                    if len(got) >= (4 if k not in (0, 4) else 8): break
                ev("__st8([0,0],50)")
                a = ev("(()=>{ const a=__st8([0,0],1); return {i:a.i,x:(camO[0]+G.pl.x*TS)/DPR, y:(camO[1]+G.pl.y*TS)/DPR, ts:TS/DPR}; })()")
                page.screenshot(path='/tmp/_w13d.png', clip={'x': a['x'] - a['ts'] * 1.3, 'y': a['y'] - a['ts'] * 2.0, 'width': a['ts'] * 2.6, 'height': a['ts'] * 2.5}); got.append((Image.open('/tmp/_w13d.png').copy(), 'stand %s' % a['i']))
                tiles.append((nm, got))
            w, h = tiles[0][1][0][0].size; cols = 9; out = Image.new('RGB', (60 + w * cols, (h + 16) * 8), (20, 16, 14)); d = ImageDraw.Draw(out)
            for r, (nm, got) in enumerate(tiles):
                d.text((6, r * (h + 16) + h // 2), nm, fill=(255, 220, 120))
                for c, (im, lab) in enumerate(got[:cols]):
                    out.paste(im, (60 + c * w, r * (h + 16) + 14)); d.text((60 + c * w + 3, r * (h + 16) + 1), lab, fill=(200, 200, 200))
            out.save('shots/walk13-dirs-%s-%s.png' % (cls, gk)); print('saved shots/walk13-dirs-%s-%s.png' % (cls, gk), out.size)
        ctx.close()

def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else 'all'
    with sync_playwright() as p:
        b = p.chromium.launch()
        try:
            if mode in ('all', 'measure'): measure(b, os.environ.get('WALK_TAG', ''))
            if mode in ('all', 'check'): checks(b)
            if mode in ('all', 'shots'): captures(b)
            if mode in ('all', 'check', 'b2'): b2checks(b)
            if mode in ('dirs',): dirs(b, tuple(sys.argv[2:]) or ('warrior', 'rogue', 'sorcerer', 'conjurer'))
        except Exception:
            traceback.print_exc(); fails.append('exception')
        b.close()
    print('FAILED', fails); print('ERRORS', errs[:8]); print('time %.0f s' % (time.time() - T0))
main()
