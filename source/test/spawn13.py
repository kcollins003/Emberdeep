# 3.13.2: no exploding barrel at the hero's feet on arrival. Over 300+ seeded floors (2 to 25, every boss floor among them), rifts and daily trials:
# no 'tnt' within 4 tiles of where the hero arrives, none whose blast reaches the spot through a chain, and the floor otherwise the same as before the
# fix (the same random streams: every prop, enemy and hazard in place; only the offending barrels changed kind). Prints how many floors changed.
# usage: python3 test/spawn13.py   -> one line per check ending True/False, then FAILED [...] and ERRORS [...]
import json
from playwright.sync_api import sync_playwright
src = open('test/story.py').read(); BOT = open('test/run.py').read().split("BOT = r'''")[1].split("'''")[0]; H = src.split("H = r'''")[1].split("'''")[0]
URL = 'file:///home/claude/game/web/index.html'; errs = []; fails = []
def chk(name, ok, extra=''):
    print(name, str(extra).replace('False', 'no').replace('True', 'yes')[:600], bool(ok))
    if not ok: fails.append(name)
SP = r'''
window.__tnt0 = window.__tnt0 || tntSafe;
window.__seed = function(n){ window.__mr = window.__mr || Math.random; Math.random = mulberry32(n); };
window.__unseed = function(){ if(window.__mr){ Math.random = window.__mr; window.__mr = null; } };
// one arrival: kind 'floor' (stairs and the floor picker both land through startFloor), 'rift' or 'daily'; off = the fix switched off (the old floor)
window.__gen = function(kind, f, seed, off){
  P = JSON.parse(window.__P0); G.pl = null; G.allies = []; G.run = null;   // the same hero, story and save each time: a floor depends on them
  tntSafe = off ? (()=>0) : window.__tnt0;
  __seed(seed);
  try {
    if(kind==='floor') startFloor(f);
    else if(kind==='rift') startFloor(6 + 2*f, { L: f, t: 240, prog: 0, need: 10, guard: false, done: false });
    else { const di = dailyInfo(); startFloor(f, { daily: true, L: 0, t: 0, prog: 0, need: 1, guard: true, done: false, seed: seed, mut: di.mut }); }
  } finally { __unseed(); tntSafe = window.__tnt0; }
  if(UI.modal) closeModal();
  const pl=G.pl, sx=pl.x, sy=pl.y, r=v=>Math.round(v*1000)/1000;
  const tnt=G.props.filter(p=>p.k==='tnt');
  // the chain: a barrel set off sets off every other within 2.5 (breakProps 2.2 + 0.3); a blast hurts the hero within 2
  const near=tnt.filter(p=>dist(p.x,p.y,sx,sy)<=4).length;
  let reach=0; const seen=new Set(); for(const t0 of tnt){ if(seen.has(t0)) continue; const comp=[t0]; seen.add(t0); for(let i=0;i<comp.length;i++) for(const q of tnt) if(!seen.has(q) && dist(comp[i].x,comp[i].y,q.x,q.y)<2.5){ seen.add(q); comp.push(q); } if(comp.some(q=>dist(q.x,q.y,sx,sy)<2.2+0.3)) reach++; }
  return JSON.stringify({ f:G.floor, sx:r(sx), sy:r(sy), near, reach, n:G.map.tntSafe|0, tnt:tnt.length,
    props:G.props.map(p=>[p.k==='tnt'?'barrel':p.k, r(p.x), r(p.y)]), kinds:G.props.map(p=>p.k), ens:G.ens.map(e=>[e.key, r(e.x), r(e.y), e.elite|0]), haz:(G.haz||[]).map(h=>[h.k, r(h.x), r(h.y)]) });
};
0;
'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--mute-audio'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=1, has_touch=True, is_mobile=True); page = ctx.new_page()
    page.on('pageerror', lambda e: errs.append('PAGEERR ' + str(e)))
    page.add_init_script("try{localStorage.setItem('emberdeep.tut','1');localStorage.setItem('emberdeep.charge','1');localStorage.setItem('emberdeep.read1','1')}catch(e){}")
    page.goto(URL); page.wait_for_timeout(1000); page.evaluate(BOT); page.evaluate(H); page.evaluate(SP)
    page.click('[data-k="warrior"]'); page.wait_for_timeout(400)
    ev = page.evaluate; ev("__hero(25); P.maxFloor=25; window.__P0=JSON.stringify(P)")
    runs = [('floor', 2 + s % 24, 1000 + s) for s in range(336)] + [('rift', 1 + s % 6, 5000 + s) for s in range(36)] + [('daily', 4 + s % 21, 20260000 + s) for s in range(12)]
    bad_near, bad_reach, diff, changed, conv, nfloor, tot = [], [], [], {}, 0, {}, {}
    for kind, f, seed in runs:
        a = json.loads(ev("__gen('%s', %d, %d, true)" % (kind, f, seed)))
        bb = json.loads(ev("__gen('%s', %d, %d, false)" % (kind, f, seed)))
        if bb['near']: bad_near.append((kind, f, seed, bb['near']))
        if bb['reach']: bad_reach.append((kind, f, seed))
        same = a['props'] == bb['props'] and a['ens'] == bb['ens'] and a['haz'] == bb['haz'] and (a['sx'], a['sy']) == (bb['sx'], bb['sy'])
        kd = sum(1 for x, y in zip(a['kinds'], bb['kinds']) if x != y)
        if not same or kd != bb['n'] or a['near'] != bb['n']: diff.append((kind, f, seed, kd, bb['n'], a['near']))
        tot[kind] = tot.get(kind, 0) + 1
        if bb['n']: changed[kind] = changed.get(kind, 0) + 1; conv += bb['n']
    print('floors generated', tot, '; floors changed by the fix', changed, '; barrels turned plain', conv)
    chk('no exploding barrel within 4 tiles of the arrival (%d arrivals: floors 2-25, rifts, daily trials)' % len(runs), not bad_near, bad_near[:8])
    chk('no chain of exploding barrels reaches the arrival', not bad_reach, bad_reach[:8])
    chk('the same random streams: every prop, enemy, hazard and the arrival in place; only the near barrels changed kind', not diff, diff[:8])
    chk('the fix had something to fix (some seeded floor had a red barrel within 4 tiles before)', sum(changed.values()) > 0, changed)
    chk('floors 2 to 25 all covered, boss floors among them', sorted(set(f for k, f, s in runs if k == 'floor')) == list(range(2, 26)))
    # the tutorial and floor 1 never had one; every arrival goes through startFloor, which turns them before the hero can act
    ev("closeModal(); enterCamp()"); t = json.loads(ev("(()=>{ beginTutorial(); const n=G.props.filter(p=>p.k==='tnt').length; return JSON.stringify({tut:!!G.tut, n}); })()"))
    chk('the tutorial floor has no exploding barrel', t['tut'] and t['n'] == 0, t)
    b.close()
print('FAILED', fails)
print('ERRORS', errs[:5])
