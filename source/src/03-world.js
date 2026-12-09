/* ============ WORLD: dungeon, combat, AI ============ */
const G = { mode: 'title', floor: 1, map: null, pl: null, ens: [], projs: [], items: [], props: [], zones: [], fx: [], nums: [], time: 0, shake: 0, st: null, paused: false, boss: null, later: [] };
const input = { mx: 0, my: 0, attack: false };
G.allies = []; G.haz = []; G.lurk = []; G.mini = null; G.stop = 0; G.omen = null; G.fin = null; G.visR = 0; G.tflow = 1; G.flowCap = 22;
function hitStop(t) { if (S.juice !== false) G.stop = Math.max(G.stop || 0, t); }

// The ramp eases in over floors 2 to 8 so the first floors stay gentle, then holds, so there is no step later on.
function mobBase(f) { const d = G.dread || 0, k = Math.min(1, Math.max(0, f - 1) / 7); return { hp: 14 * (1 + 0.55 * (f - 1)) * Math.pow(1.075, f - 1) * Math.pow(1.45, d) * (1 + 0.30 * k), dmg: 6.5 * (1 + 0.34 * (f - 1)) * Math.pow(1.055, f - 1) * Math.pow(1.22, d) * (1 + 0.35 * k) }; }
function themeFor(f) { return THEMES[Math.min(4, Math.floor((f - 1) / 5))]; }
function recalc() { G.st = computeStats(); if (G.pl) { G.pl.hp = Math.min(G.pl.hp, G.st.maxHp); G.pl.mp = Math.min(G.pl.mp, G.st.maxMp); } }

/* ---- generation ---- */
function genFloor(f, demo, rift) {
  const boss = f % 5 === 0 && !demo && !rift;
  const W = Math.min(60, 40 + Math.floor(f / 2)), H = W;
  const t = new Uint8Array(W * H), rooms = [];
  const want = Math.min(13, 8 + Math.floor(f / 3));
  if (boss) rooms.push({ x: rint(3, W - 17), y: rint(3, H - 17), w: 13, h: 13, boss: true });
  for (let i = 0; i < 400 && rooms.length < want; i++) {
    const w = rint(6, 11), h = rint(5, 9), x = rint(2, W - w - 3), y = rint(2, H - h - 3);
    if (rooms.some(r => x < r.x + r.w + 2 && x + w + 2 > r.x && y < r.y + r.h + 2 && y + h + 2 > r.y)) continue;
    rooms.push({ x, y, w, h });
  }
  const set = (x, y) => { if (x > 0 && y > 0 && x < W - 1 && y < H - 1) t[y * W + x] = 1; };
  rooms.forEach(r => { for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) set(x, y); r.cx = r.x + (r.w >> 1); r.cy = r.y + (r.h >> 1); });
  const corridor = (a, b) => {
    let x = a.cx, y = a.cy; const hx = chance(0.5);
    const hor = () => { while (x !== b.cx) { set(x, y); set(x, y + 1); x += Math.sign(b.cx - x); } };
    const ver = () => { while (y !== b.cy) { set(x, y); set(x + 1, y); y += Math.sign(b.cy - y); } };
    if (hx) { hor(); ver(); } else { ver(); hor(); }
    set(x, y); set(x + 1, y); set(x, y + 1); set(x + 1, y + 1);
  };
  const conn = [rooms[0]], rest = rooms.slice(1);
  while (rest.length) {
    let bd = 1e9, bi = 0, bc = null;
    rest.forEach((r, i) => conn.forEach(c => { const d = dist(r.cx, r.cy, c.cx, c.cy); if (d < bd) { bd = d; bi = i; bc = c; } }));
    corridor(bc, rest[bi]); conn.push(rest[bi]); rest.splice(bi, 1);
  }
  for (let i = 0; i < 2; i++) { const a = pick(rooms), b = pick(rooms); if (a !== b) corridor(a, b); }
  const m = { w: W, h: H, t, seen: new Uint8Array(W * H), vis: new Uint8Array(W * H), vr: new Uint8Array(W * H), flow: new Int16Array(W * H), rooms, theme: rift ? pick(THEMES) : themeFor(f), f, stairs: null, px: -1, py: -1 };
  for (let i = 0; i < W * H; i++) m.vr[i] = rint(0, 7);
  // start / end by walking distance
  const bfs = (sx, sy) => { const d = new Int16Array(W * H).fill(-1), q = [sx + sy * W]; d[q[0]] = 0; for (let i = 0; i < q.length; i++) { const c = q[i], cx = c % W, cy = (c / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = cx + dx + (cy + dy) * W; if (t[n] && d[n] < 0) { d[n] = d[c] + 1; q.push(n); } } } return d; };
  const far = from => { const d = bfs(from.cx, from.cy); let best = from, bv = -1; rooms.forEach(r => { const v = d[r.cx + r.cy * W]; if (v > bv) { bv = v; best = r; } }); return best; };
  let end, start;
  if (boss) { end = rooms[0]; start = far(end); } else { start = pick(rooms); end = far(start); }
  m.start = start; m.end = end;
  G.map = m; G.ens = []; G.projs = []; G.items = []; G.props = []; G.zones = []; G.fx = []; G.nums = []; G.later = []; G.boss = null; G.ev = null; G.haz = []; G.lurk = []; G.mini = null;
  if (boss) spawnBoss(f, end.cx + 0.5, end.cy + 0.5);
  else if (!rift) { m.stairs = { x: end.cx + 0.5, y: end.cy + 0.5 }; }
  // monsters
  let elites = 0;
  rooms.forEach(r => {
    if (r === start || r.boss) return;
    const n = clamp(Math.round(r.w * r.h / 11 * rnd(0.7, 1.3) * (1 + Math.min(0.5, f * 0.02)) * (rift ? 1.3 : 1)), 2, 12);
    let lead = 0;
    if (f >= 2 && chance(Math.min(0.4, 0.14 + f * 0.012))) lead = (f >= 4 && chance(0.35)) ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const key = chance(0.1) ? pick(m.theme.rare) : pick(m.theme.pool);
      const x = r.x + rnd(0.8, r.w - 0.8), y = r.y + rnd(0.8, r.h - 0.8);
      if (MON[key].lurk && !demo && !(i === 0 && lead)) { G.lurk.push({ key, x, y, f }); continue; }
      const e = spawnEnemy(key, x, y, f, i === 0 ? lead : 0);
      if (i === 0 && lead) elites++;
    }
  });
  if (f >= 2 && !elites && !boss) { const pool = G.ens.filter(e => !e.elite); if (pool.length) makeElite(pick(pool), 1, f); }
  // props
  const others = rooms.filter(r => r !== start && !r.boss);
  const spot = r => ({ x: r.x + rint(1, r.w - 2) + 0.5, y: r.y + rint(1, r.h - 2) + 0.5 });
  const nCh = 1 + (chance(0.5) ? 1 : 0);
  for (let i = 0; i < nCh && others.length; i++) G.props.push(Object.assign({ k: 'chest' }, spot(pick(others))));
  if (chance(0.6) && others.length) G.props.push(Object.assign({ k: 'shrine', kind: pick(Object.keys(SHRINES)) }, spot(pick(others))));
  for (let i = 0; i < rint(4, 8); i++) { const r = pick(rooms), cx = r.x + (chance(0.5) ? 1 : r.w - 2), cy = r.y + (chance(0.5) ? 1 : r.h - 2); for (let j = 0; j < rint(1, 3); j++) G.props.push({ k: !demo && f >= 2 && chance(0.22) ? 'tnt' : 'barrel', x: cx + rint(0, 1) * (cx < r.cx ? 1 : -1) + 0.5, y: cy + rint(0, 1) * (cy < r.cy ? 1 : -1) + 0.5 }); }
  if (!demo && !boss && !rift && f >= 2 && others.length) {
    if (chance(0.35)) { const sp = spot(pick(others)); spawnEnemy('hoarder', sp.x, sp.y, f, 0); }
    if (f >= 3 && chance(0.3)) G.props.push(Object.assign({ k: 'cursed' }, spot(pick(others))));
  }
  if (!demo && f >= 2) {
    if (f >= 3) {
      const n = rint(4, 7) + Math.min(6, f >> 2), el = m.theme.haz;
      for (let i = 0; i < n && others.length; i++) {
        const q = spot(pick(others));
        if (G.props.some(p => dist(p.x, p.y, q.x, q.y) < 1) || G.haz.some(h => dist(h.x, h.y, q.x, q.y) < 1.5) || (m.stairs && dist(m.stairs.x, m.stairs.y, q.x, q.y) < 1.5)) continue;
        G.haz.push(el && chance(0.45) ? { k: 'vent', x: q.x, y: q.y, el, cd: rnd(1, 4) } : { k: 'spike', x: q.x, y: q.y, t: rnd(3.6) });
      }
    }
    if (!rift && chance(0.4)) addVault(m);
    if (!boss && !rift && f >= 4 && chance(0.28)) { const key = pick(m.theme.pool.filter(k => !MON[k].lurk && MON[k].ai !== 'exploder')); makeMini(spawnEnemy(key, end.cx + 0.5 + rnd(-1.2, 1.2), end.cy + 0.5 + rnd(-1.2, 1.2), f, 2)); }
  }
  m.torches = [];
  for (const r of rooms) for (let x = r.x + 1 + rint(0, 2); x < r.x + r.w - 1; x += rint(4, 6)) { const k = (r.y - 1) * W + x; if (r.y > 1 && !t[k] && t[k + W] && !(m.crack && m.crack.x === x && m.crack.y === r.y - 1)) m.torches.push({ x: x + 0.5, y: r.y - 0.5, ph: rnd(6.28) }); }
  return m;
}
function addVault(m) {
  const W = m.w;
  for (let k = 0; k < 40; k++) {
    const r = pick(m.rooms), dir = pick([[0, -1], [0, 1], [-1, 0], [1, 0]]);
    let dx, dy;
    if (dir[1]) { dx = r.x + rint(1, r.w - 2); dy = dir[1] < 0 ? r.y - 1 : r.y + r.h; } else { dy = r.y + rint(1, r.h - 2); dx = dir[0] < 0 ? r.x - 1 : r.x + r.w; }
    const cx = dx + dir[0] * 2, cy = dy + dir[1] * 2; let ok = true;
    for (let y = cy - 2; y <= cy + 2 && ok; y++) for (let x = cx - 2; x <= cx + 2; x++) if (x < 1 || y < 1 || x > W - 2 || y > m.h - 2 || m.t[y * W + x]) { ok = false; break; }
    if (!ok || !m.t[(dy - dir[1]) * W + dx - dir[0]]) continue;
    for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) m.t[y * W + x] = 1;
    m.crack = { x: dx, y: dy, cx: cx + 0.5, cy: cy + 0.5, open: false };
    G.props.push({ k: 'chest', x: cx + 0.5, y: cy + 0.5, vault: 1 });
    return true;
  }
  return false;
}
function openVault() {
  const m = G.map, c = m.crack; if (!c || c.open) return;
  c.open = true; m.t[c.y * m.w + c.x] = 1; m.cap = null;
  parts(c.x + 0.5, c.y + 0.5, 22, '#8a8a94', 5); sfx('boom'); G.shake = Math.max(G.shake, 0.3); banner('A hidden vault', 'The wall gives way'); P.cnt.vault++;
  for (let i = 0; i < 5; i++) dropGold(c.cx, c.cy, (10 + 6 * G.floor) * rnd(0.8, 1.5));
  updateVis(true); miniDirty = true;
}
/* ---- 3.7 Place: dress the rooms. Painted pieces only: nothing blocks, nothing holds loot. Its own random stream, so the layout, monsters and loot of every floor (and seeded rifts, the daily trial, the balance bot) are exactly as before. ---- */
function dressFloor(m) {
  m.dressG = []; m.dressS = []; m.kinds = []; const K = ROOMS[Math.max(0, THEMES.indexOf(m.theme))]; if (!K || !m.rooms.length) return;
  const ti = Math.max(0, THEMES.indexOf(m.theme)), R = mulberry32((m.f * 7919 + m.w * 31 + m.rooms.length * 131 + m.rooms[0].x * 17 + m.rooms[0].y) >>> 0), ri = n => Math.floor(R() * n), W = m.w, t = m.t;
  const busy = [];   // [x, y, how far to keep]
  for (const p of G.props) busy.push([p.x, p.y, 1.1]); for (const h of G.haz) busy.push([h.x, h.y, 1.1]); for (const tc of (m.torches || [])) busy.push([tc.x, tc.y + 1, 0.9]);
  if (m.stairs) busy.push([m.stairs.x, m.stairs.y, 1.4]); busy.push([m.start.cx + 0.5, m.start.cy + 0.5, 1.5]); if (m.crack) busy.push([m.crack.x + 0.5, m.crack.y + 0.5, 1.6]);
  if (G.ya) for (const q of G.ya.st) busy.push([q.x, q.y, 2]);   // 3.10: where her light waits
  companyBusy(busy);   // 3.11: the tokens, the scraps, the niche
  scenePlace(m, busy);   // 3.10: one room where something is plainly wrong (its own random stream)
  const clear = (x, y, r) => busy.every(b => dist(x, y, b[0], b[1]) >= b[2] + (r || 0)), S = m.dressS, Gd = m.dressG;
  const R2 = mulberry32(((m.f * 7919 + m.w * 31 + m.rooms.length * 131 + m.rooms[0].x * 17 + m.rooms[0].y) ^ 0x0B0D1E5) >>> 0);   // 3.10.1: old remains' own stream
  let prev = -1; const s0 = S.length;   // 3.14: the room pieces start here (a scene's are before)
  for (const r of m.rooms) {
    if (m.scene && r === m.scene.room) { m.kinds.push('scene'); continue; }
    if (r.boss) { // the lair: four tall pieces two tiles in from the corners, and the zone's mark under the boss
      for (const [x, y] of [[r.x + 2, r.y + 2], [r.x + r.w - 3, r.y + 2], [r.x + 2, r.y + r.h - 3], [r.x + r.w - 3, r.y + r.h - 3]]) if (clear(x + 0.5, y + 0.5)) S.push({ k: DRESS_TALL[ti], x: x + 0.5, y: y + 0.5, fl: x > r.cx });
      if (DRESS_LAIR[ti]) Gd.push({ k: DRESS_LAIR[ti], x: r.cx + 0.5, y: r.cy + 0.5, rot: 0 });
      continue;
    }
    let ki = ri(K.length); if (ki === prev && K.length > 1) ki = (ki + 1 + ri(K.length - 1)) % K.length; prev = ki; const kd = K[ki]; m.kinds.push(kd.k);
    // the ring of tiles inside the room along its walls, less doorways and the tiles beside them
    const ring = [], door = new Set(), edge = (x, y) => x === r.x || y === r.y || x === r.x + r.w - 1 || y === r.y + r.h - 1;
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (edge(x, y)) {
      const out = []; if (y === r.y) out.push((y - 1) * W + x); if (y === r.y + r.h - 1) out.push((y + 1) * W + x); if (x === r.x) out.push(y * W + x - 1); if (x === r.x + r.w - 1) out.push(y * W + x + 1);
      if (out.some(i => t[i])) door.add(y * W + x); ring.push([x, y, y === r.y, (x === r.x || x === r.x + r.w - 1) && (y === r.y || y === r.y + r.h - 1)]);
    }
    const nearDoor = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (door.has((y + dy) * W + x + dx)) return true; return false; };
    const cand = ring.filter(q => !nearDoor(q[0], q[1]) && clear(q[0] + 0.5, q[1] + 0.5));
    let n = clamp(Math.round(ring.length / 10 * 2.2), 2, 7); if (r === m.start) n = Math.ceil(n / 2);
    const mine = [];
    for (let i = 0; i < n; i++) {
      const k = kd.wall[ri(kd.wall.length)], D = DRESS[k] || {}, ok = cand.filter(q => mine.every(o => dist(o[0], o[1], q[0], q[1]) >= 2) && !(D.tall && q[1] === r.y + r.h - 1)); if (!ok.length) continue;   // a pillar never stands on the front row, where it would hide the room
      const pref = ok.filter(q => D.top ? q[2] && !q[3] : D.corner ? q[3] : true), q = (pref.length ? pref : ok)[ri((pref.length ? pref : ok).length)];
      const nx = q[0] === r.x ? -0.12 : q[0] === r.x + r.w - 1 ? 0.12 : 0, ny = q[2] ? -0.1 : q[1] === r.y + r.h - 1 ? 0.12 : 0;
      mine.push(q); S.push({ k, x: q[0] + 0.5 + nx, y: q[1] + 0.5 + ny, fl: q[0] === r.x + r.w - 1 ? true : q[0] === r.x ? false : R() < 0.5 });
    }
    for (const q of mine) busy.push([q[0] + 0.5, q[1] + 0.5, 0.8]);
    // the centre piece, only with room around it
    if (kd.mid && r.w >= 6 && r.h >= 5 && clear(r.cx + 0.5, r.cy + 0.5, 1)) { const c = { k: kd.mid, x: r.cx + 0.5, y: r.cy + 0.5, rot: kd.mid === 'g_runner' && r.h > r.w ? 1 : 0 }; if (kd.mid[0] === 'd') S.push(c); else Gd.push(c); busy.push([c.x, c.y, 1.2]); }
    // things on the floor: two to four, a tile apart; a web only in a corner, turned to fit it
    const nd = 2 + ri(3), mineG = [];
    for (let i = 0; i < nd; i++) {
      const k = kd.floor[ri(kd.floor.length)];
      if (k === 'g_web') { const cx = R() < 0.5, cy = R() < 0.5, x = cx ? r.x : r.x + r.w - 1, y = cy ? r.y : r.y + r.h - 1; if (nearDoor(x, y) || mineG.some(o => o.k === 'g_web' && o.x === x && o.y === y)) continue; const g = { k, x, y, web: 1, fx: !cx, fy: !cy }; mineG.push(g); Gd.push(g); continue; }
      for (let tries = 0; tries < 6; tries++) { const x = r.x + 1 + ri(Math.max(1, r.w - 2)) + 0.5, y = r.y + 1 + ri(Math.max(1, r.h - 2)) + 0.5; if (!clear(x, y, -0.3) || mineG.some(o => !o.web && dist(o.x, o.y, x, y) < 1.6)) continue; const g = { k, x, y, rot: ri(4), fx: R() < 0.5 }; mineG.push(g); Gd.push(g); break; }
    }
    oldRemains(m, r, kd.k, R2, clear, busy, mineG);
  }
  const s1 = S.length;
  companyDress(m);   // 3.11: a token's few pieces
  breakSetup(m, s0, s1, busy);   // 3.14: which pieces stand in the way (03j-break.js)   // 3.11: a token's few pieces
}
// 3.10.1: old remains, rare room dressing: one long-dead body of the zone's own monsters (its last death frame, darkened) in an ossuary, a den, a prison or a tomb.
// Its own random stream (R2), so the rest of the dressing is exactly as before; painted only, and only with animated monsters on.
const REMAINS_IN = { ossuary: 1, den: 1, prison: 1, tomb: 1, ruin: 1 };
function oldRemains(m, r, kind, R2, clear, busy, mineG) {
  if (!REMAINS_IN[kind] || !sightOn() || !animOn() || typeof ANIM_SRC === 'undefined' || R2() >= 0.45) return;
  const pool = m.theme.pool.filter(k => MON[k] && MON[k].ai !== 'exploder' && !MON[k].split && !MON[k].lurk); if (!pool.length) return;
  const mon = pool[Math.floor(R2() * pool.length)], d = MON[mon]; animFor(d); const A = d._an || d._ak; if (!A || !ANIM_SRC[A] || !ANIM_SRC[A].acts.death) return;
  for (let tries = 0; tries < 6; tries++) {
    const x = r.x + 1 + Math.floor(R2() * Math.max(1, r.w - 2)) + 0.5, y = r.y + 1 + Math.floor(R2() * Math.max(1, r.h - 2)) + 0.5, fc = R2() < 0.5 ? -1 : 1;
    if (!clear(x, y, 0.2) || mineG.some(o => dist(o.x, o.y, x, y) < 1.2)) continue;
    m.dressS.push({ k: 'd_bones', x, y, fl: fc < 0, body: mon, face: fc, old: 1 }); return;   // not added to busy: the rooms after it dress exactly as before
  }
}
function makeMini(e) {
  e.mini = true; e.maxHp *= 2.6; e.hp = e.maxHp; e.dmg *= 1.15; e.scale *= 1.25; e.r *= 1.15;
  const keys = Object.keys(ELITE_MODS).filter(k => !e.mods.includes(k)); const k = pick(keys); e.mods.push(k); if (k === 'swift') e.spd *= 1.3; if (k === 'mighty') e.dmg *= 1.3;
  e.name = pick(MINI_A) + ' the ' + pick(MINI_B); G.mini = e;
}
/* ---- tutorial: The Threshold ---- */
function genTutorial() {
  const W = 58, H = 16, t = new Uint8Array(W * H), rooms = [];
  const room = (x, y, w, h) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) t[yy * W + xx] = 1; rooms.push({ x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1) }); };
  const hall = (x0, x1) => { for (let x = x0; x <= x1; x++) { t[7 * W + x] = 1; t[8 * W + x] = 1; } };
  room(2, 5, 7, 6); hall(9, 11); room(12, 4, 7, 8); hall(19, 21); room(22, 4, 8, 8); hall(30, 35); room(36, 4, 7, 8); hall(43, 45); room(46, 3, 9, 10);
  const m = { w: W, h: H, t, seen: new Uint8Array(W * H), vis: new Uint8Array(W * H), vr: new Uint8Array(W * H), flow: new Int16Array(W * H), rooms, theme: Object.assign({}, THEMES[0], { name: 'The Threshold' }), f: 1, stairs: null, px: -1, py: -1, start: rooms[0], end: rooms[4], torches: [] };
  for (let i = 0; i < W * H; i++) m.vr[i] = rint(0, 7);
  for (const r of rooms) for (let x = r.x + 1; x < r.x + r.w - 1; x += 3) m.torches.push({ x: x + 0.5, y: r.y - 0.5, ph: rnd(6.28) });
  G.map = m; G.ens = []; G.projs = []; G.items = []; G.props = []; G.zones = []; G.fx = []; G.nums = []; G.later = []; G.boss = null; G.ev = null; G.haz = []; G.lurk = []; G.mini = null;
}
function tutSpawn(key, x, y, hpM, elite) { const e = spawnEnemy(key, x, y, 1, elite || 0); e.maxHp *= hpM || 1; e.hp = e.maxHp; return e; }
const tutNear = T => !!T.at && dist(G.pl.x, G.pl.y, T.at[0], T.at[1]) < 1.3;
const tutDead = T => T.e.every(e => e.dead);
const TUT = [
  { h: 'Move', b: () => 'Drag anywhere on the screen to walk, or use WASD or a stick. Follow the gold marker.', at: [15.5, 8], done: tutNear },
  { h: 'Strike', b: () => 'A skeleton. Step into reach and your hero strikes without being asked. Hold Strike to swing at will.', hl: 'bAtk', on: T => { T.e = [tutSpawn('skel', 16.5, 7.5, 0.8)]; }, done: tutDead },
  { h: 'Use your skill', b: () => 'Rats. Skills hit harder than strikes but spend mana, the blue orb. Tap the ' + (P.bar[0] ? SKILLS[P.bar[0]].name : 'skill') + ' rune when they close in.', hl: 'sk0', at: [25.5, 8], on: T => { T.cast = false; T.e = [[27, 6], [28, 8], [27, 10], [28.5, 6.5]].map(q => tutSpawn('rat', q[0], q[1], 1)); }, done: T => T.cast && tutDead(T) },
  { h: 'Roll', b: () => 'Spike traps. They flash red, then strike. Tap Roll to dash through them: nothing can touch you mid-roll.', hl: 'bRoll', at: [38.5, 8], on: T => { T.rolled = false; for (let x = 31; x <= 34; x++) for (const y of [7.5, 8.5]) G.haz.push({ k: 'spike', x: x + 0.5, y, t: (x % 2) * 1.8 }); }, done: T => T.rolled && tutNear(T) },
  { h: 'Loot', b: () => 'Walk into the chest to open it and pick up what falls out. Then open the Bag, tap the new weapon and equip it. A green arrow marks an upgrade.', hl: 'bBag', at: [39.5, 6.5], on: T => { T.item = 0; G.props.push({ k: 'chest', x: 39.5, y: 6.5, tut: 1 }); }, done: T => !!T.item && (SLOTS.some(s => P.equip[s] && P.equip[s].id === T.item) || (!P.inv.some(i => i.id === T.item) && !G.items.some(g => g.item && g.item.id === T.item))) },
  { h: 'Drink', b: () => 'You are hurt: the red orb is your life. Tap the flask. It regains charges as you kill and refills on every new floor.', hl: 'bFlask', on: T => { T.drank = false; G.pl.hp = Math.min(G.pl.hp, G.st.maxHp * 0.35); G.pl.flask = Math.max(1, G.pl.flask); hudDirty(); }, done: T => T.drank },
  { h: 'Elites', b: () => 'An elite. It is tougher, its name tells you its power, and it drops better loot. A red arc warns you before any monster swings: roll away from it.', at: [50.5, 8], on: T => { T.e = [tutSpawn('skel', 51.5, 8, 0.7, 1), tutSpawn('skel', 52.5, 6, 0.8), tutSpawn('skel', 52.5, 10, 0.8)]; }, done: tutDead },
  { h: 'Grow stronger', b: () => (P.autoAttr ? 'You gained a level. Your attribute points are spent for you; Hero lets you do it yourself.' : 'You gained a level. Open Hero and spend an attribute point.') + ' Skill points are kept for you until floor ' + unlockFloor('points') + '. Open the menu to see your hero.', hl: 'bMenu', on: T => { if (P.level < 2) gainXp(Math.max(1, xpNeed(1) - P.xp + 1) / ((1 + G.st.xp / 100) * (buffOn('wisdom') ? 1.5 : 1))); T.p0 = P.pts + (opened('points') ? P.sp : 0); T.opened = false; hudDirty(); }, done: T => P.pts + (opened('points') ? P.sp : 0) < T.p0 || (T.p0 === 0 && !!T.opened && !G.paused) },
  { h: 'Descend', b: () => 'Stairs lead deeper, and a boss guards every fifth floor. Step onto them and go down to your camp.', at: [50.5, 5.5], on: T => { G.map.stairs = { x: 50.5, y: 5.5 }; ring(50.5, 5.5, 1.5, '#e2622b', 0.6); }, done: () => false },
];
function tutNext() { const T = G.tut; if (!T) return; T.step++; const s0 = TUT[T.step]; if (!s0) return; T.at = s0.at || null; if (s0.on) s0.on(T); if (T.step > 0) sfx('rare'); tutShow(); }
function tutUpdate() { const T = G.tut, s0 = T && TUT[T.step]; if (s0 && s0.done(T)) tutNext(); }
function finishTutorial(skipped) {
  P.tut = 1; try { localStorage.setItem('emberdeep.tut', '1'); } catch (e) { /* optional */ }
  if (!skipped && !P.tutPaid) { P.tutPaid = 1; P.gold += 100; addGem(pick(GEM_KEYS), 0, 1); }
  G.tut = null; tutHide(); enterCamp();
  UI.runMsg = skipped ? '' : 'The Threshold is behind you. 100 gold and a gem are yours.'; renderPanel();
  if (!P.tour) { P.tour = 1; openModal('tour', 0); }
}
function startFloor(f, rift, tut) {
  famLeave(rift || tut ? -1 : f);   // 3.15: the floor left by the stair counts for the familiar's bond and the stray's dry count
  G.rift = rift || null; G.dread = rift || tut ? 0 : (P.dread || 0);
  G.floor = f; G.tut = null;
  const mr = Math.random; if (rift && rift.seed) Math.random = mulberry32(rift.seed);
  try { if (tut) genTutorial(); else { genFloor(f, false, !!rift); if (rift && rift.daily) dailySetup(rift); } } finally { Math.random = mr; }
  if (rift && !rift.daily) { let w = 0; for (const e of G.ens) w += e.elite === 2 ? 6 : e.elite ? 3 : 1; rift.need = Math.max(10, Math.round(w * 0.55)); }
  const m = G.map, old = G.pl;
  recalc(); lootStart(!!rift, !!tut);
  G.pl = {
    x: m.start.cx + 0.5, y: m.start.cy + 0.5, r: 0.3, hp: old && !old.dead ? old.hp : G.st.maxHp, mp: old && !old.dead ? old.mp : G.st.maxMp,
    dir: 0, face: 1, swing: null, cds: {}, buffs: old && !old.dead ? old.buffs : {}, burnT: 0, burnD: 0, poisT: 0, poisD: 0, chillT: 0,
    inv: 0, whirl: 0, whirlT: 0, flask: flaskMax(), flaskK: 0, flaskCd: 0, healT: 0, healR: 0, hits: 0, thirstN: 0, thirstT: 0, secondCd: old ? old.secondCd || 0 : 0, frostCd: 0, leap: null, flash: 0, dead: false, step: 0,
  };
  m.tntSafe = tntSafe(G.pl.x, G.pl.y);   // 3.13.2: no exploding barrel at the hero's feet on arrival
  G.mode = 'dungeon'; G.paused = false; G.stop = 0; if (!tut) rewardPreload(true);
  if (rift && rift.mut === 'drought') G.pl.flask = 0;
  G.allies = old && !old.dead ? G.allies.filter(a => !a.dead && a.life === undefined && !a.omen) : [];
  for (const a of G.allies) { const q = freeSpotNear(G.pl.x, G.pl.y, 0.8, 1.8); a.x = q[0]; a.y = q[1]; a.tgt = null; }
  storyLeave(); if (!rift && !tut) storyFloor(f);
  if (!tut) dressFloor(m); else m.dressG = m.dressS = [];
  m.px = -1; updateVis(true);
  if (!rift) { P.maxFloor = Math.max(P.maxFloor, f); if (P.story && P.story.door && f >= P.story.door) P.story.door = 0; }   // 3.14: arrived: what opens on this floor opens now
  if (!tut) famFloor(f);   // 3.15: the stray, the rat's cache (own streams), the familiar's floor state
  if (tut) { G.allies = []; G.tut = { step: -1, at: null, e: [] }; tutNext(); } else { tutHide(); unlockCheck(); }
  bagScan();
  saveLocal();
}

function makeElite(e, tier, f) {
  e.elite = tier;
  const keys = Object.keys(ELITE_MODS); e.mods = [];
  while (e.mods.length < tier) { const k = pick(keys); if (!e.mods.includes(k)) e.mods.push(k); }
  e.maxHp *= tier === 2 ? 5 : 2.5; e.hp = e.maxHp; e.dmg *= tier === 2 ? 1.4 : 1.2;
  if (e.mods.includes('swift')) e.spd *= 1.4;
  if (e.mods.includes('mighty')) e.dmg *= 1.5;
  e.name = e.mods.map(k => ELITE_MODS[k].name).join(' ') + ' ' + e.d.name;
  e.scale = (e.d.scale || 1) * (tier === 2 ? 1.3 : 1.15); e.r *= 1.1;
}
function spawnEnemy(key, x, y, f, elite, bossDef) {
  const d = bossDef || MON[key], b = mobBase(f);
  const e = {
    key, d, x, y, r: d.r, maxHp: b.hp * d.hp, dmg: b.dmg * d.dmg, spd: d.spd, el: d.el || 'phys', ai: bossDef ? 'boss' : d.ai, elite: 0, mods: [], f,
    burnT: 0, burnD: 0, poisT: 0, poisD: 0, bleedT: 0, bleedD: 0, chillT: 0, freezeT: 0, shockT: 0, stunT: 0,
    cd: rnd(0.4, 1.2), mcd: rnd(0, 0.5), windT: 0, dashT: 0, flash: 0, aggro: false, face: 1, name: d.name, res: d.res || {}, bob: rnd(6.28), dotAcc: 0, dotT: 0, scale: d.scale || 1, tm: {}, dead: false,
  };
  e.hp = e.maxHp;
  if (elite) makeElite(e, elite, f);
  G.ens.push(e);
  return e;
}
// 3.14: a floor boss met by a hero above the usual level for its floor has more life and hits harder: +12.5% life and +5% damage a level over, up to x3 and x1.6.
// The usual level is the level bot runs arrive with (3.14 build log: 7, 12, 18, 23, 28 on floors 5 to 25); deeper bosses go by f * 1.1 + 1.5, up to the cap. No random calls.
// The steps are gentle because the measured time to kill hardly falls with level (gear decides it); the plan's suggested x3 / x1.6 at +6 doubled and tripled fights that
// already ran 60-200 s (BUILD314.md, item 4). The lead can tune the four numbers here.
const BOSS_USUAL = { 5: 7, 10: 12, 15: 18, 20: 23, 25: 28 }, BOSS_HP_STEP = 0.125, BOSS_DMG_STEP = 0.05, BOSS_HP_CAP = 3, BOSS_DMG_CAP = 1.6;
function bossUsual(f) { return BOSS_USUAL[f] || Math.min(LVL_CAP, Math.floor(f * 1.1 + 1.5)); }
function bossScale(f) { const over = Math.max(0, (P ? P.level : 0) - bossUsual(f)); return { hp: Math.min(BOSS_HP_CAP, 1 + over * BOSS_HP_STEP), dmg: Math.min(BOSS_DMG_CAP, 1 + over * BOSS_DMG_STEP) }; }
function spawnBoss(f, x, y) {
  const fin = f === LAST_FLOOR, idx = (f / 5 - 1) % BOSSES.length, d = fin ? FINAL_BOSS : BOSSES[idx], tier = fin ? 0 : Math.floor((f / 5 - 1) / BOSSES.length);
  const e = spawnEnemy('boss', x, y, f, 0, d);
  e.boss = true; e.moveI = 0; e.cd = 3; if (fin) e.fin = true;
  { const k = bossScale(f); e.hpMul = k.hp; e.dmgMul = k.dmg; e.maxHp *= k.hp; e.hp = e.maxHp; e.dmg *= k.dmg; }   // 3.14: set once, here; a level gained mid-fight changes nothing
  if (tier > 0) { e.name = 'Abyssal ' + d.name.replace('The ', ''); e.mods = [pick(['swift', 'mighty', 'regen', 'frost'])]; if (e.mods[0] === 'swift') e.spd *= 1.3; if (e.mods[0] === 'mighty') e.dmg *= 1.3; }
  G.boss = e;
}

/* ---- map queries ---- */
function solid(x, y) { const m = G.map; x = Math.floor(x); y = Math.floor(y); return x < 0 || y < 0 || x >= m.w || y >= m.h || m.t[y * m.w + x] === 0; }
function freeAt(x, y, r) { return !solid(x - r, y - r) && !solid(x + r, y - r) && !solid(x - r, y + r) && !solid(x + r, y + r); }
function moveEnt(e, dx, dy) { const bk = G.map && G.map.blkN && breakOn(), x0 = e.x, y0 = e.y; if (bk) { const k = rubbleSlow(e); dx *= k; dy *= k; }   // 3.14: rubble slows, standing pieces are walked round
  const r = e.r * 0.8; let moved = false; if (dx && freeAt(e.x + dx, e.y, r)) { e.x += dx; moved = true; } if (dy && freeAt(e.x, e.y + dy, r)) { e.y += dy; moved = true; } if (moved && bk) brkPush(e, x0, y0, dx, dy); return moved; }
function los(x0, y0, x1, y1) {
  // exact grid walk: true when no wall tile lies strictly between the two points' tiles
  const m = G.map; let x = Math.floor(x0), y = Math.floor(y0); const ex = Math.floor(x1), ey = Math.floor(y1);
  if (x === ex && y === ey) return true;
  const dx = x1 - x0, dy = y1 - y0, sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
  const tdx = dx ? Math.abs(1 / dx) : Infinity, tdy = dy ? Math.abs(1 / dy) : Infinity;
  let tx = dx ? (dx > 0 ? x + 1 - x0 : x0 - x) * tdx : Infinity, ty = dy ? (dy > 0 ? y + 1 - y0 : y0 - y) * tdy : Infinity;
  for (let i = 0; i < 80; i++) {
    if (tx < ty) { tx += tdx; x += sx; } else { ty += tdy; y += sy; }
    if (x === ex && y === ey) return true;
    if (x < 0 || y < 0 || x >= m.w || y >= m.h || m.t[y * m.w + x] === 0) return false;
  }
  return false;
}
function updateVis(force) {
  const m = G.map, pl = G.pl, px = Math.floor(pl.x), py = Math.floor(pl.y);
  if (!force && px === m.px && py === m.py) return;
  m.px = px; m.py = py; m.vis.fill(0);
  const Rv = visBase(), R = Math.ceil(Rv);   // omens can shrink how far the hero sees (3.12: and a Fire-Bringer's deep floors)
  for (let y = py - R; y <= py + R; y++) for (let x = px - R; x <= px + R; x++) {
    if (x < 0 || y < 0 || x >= m.w || y >= m.h || !m.t[y * m.w + x]) continue;
    if (dist(x, y, px, py) > Rv + 0.5) continue;
    if (los(pl.x, pl.y, x + 0.5, y + 0.5) || los(pl.x, pl.y, x + 0.2, y + 0.2) || los(pl.x, pl.y, x + 0.8, y + 0.8) || los(pl.x, pl.y, x + 0.8, y + 0.2) || los(pl.x, pl.y, x + 0.2, y + 0.8)) m.vis[y * m.w + x] = 1;
  }
  for (let y = Math.max(1, py - R); y <= Math.min(m.h - 2, py + R); y++) for (let x = Math.max(1, px - R); x <= Math.min(m.w - 2, px + R); x++) {
    const i = y * m.w + x;
    if (m.t[i] && m.vis[i] === 1) { m.seen[i] = 1; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const j = i + dx + dy * m.w; if (!m.t[j]) { m.vis[j] = 2; m.seen[j] = 1; } } }
  }
  m.visV = (m.visV | 0) + 1;   // 3.10.1: the fog edge is redrawn round the hero
  // flow field
  const fl = m.flow; fl.fill(-1);
  const q = [px + py * m.w]; fl[q[0]] = 0;
  for (let i = 0; i < q.length; i++) {
    const c = q[i], d = fl[c]; if (d >= (G.flowCap || 22)) continue;
    const cx = c % m.w, cy = (c / m.w) | 0;
    for (let k = 0; k < 4; k++) { const nx = cx + (k === 0 ? 1 : k === 1 ? -1 : 0), ny = cy + (k === 2 ? 1 : k === 3 ? -1 : 0), n = nx + ny * m.w; if (m.t[n] && fl[n] < 0) { fl[n] = d + 1; q.push(n); } }
  }
}
function visAt(x, y) { const m = G.map; return m.vis[Math.floor(y) * m.w + Math.floor(x)] === 1; }

/* ---- fx helpers ---- */
function num(x, y, txt, col, big) { if (!S.nums && typeof txt === 'number') return;
  if (typeof txt === 'number') { const v = Math.max(1, txt); for (let i = G.nums.length - 1; i >= 0 && i >= G.nums.length - 12; i--) { const n = G.nums[i]; if (n.v && n.t < 0.22 && n.col === col && !n.big === !big && Math.abs(n.ox - x) < 0.35 && Math.abs(n.oy - y) < 0.35) { n.v += v; n.txt = fmt(n.v); n.t = Math.min(n.t, 0.05); return; } }
    G.numSide = -(G.numSide || 1); G.nums.push({ x: x + rnd(-0.12, 0.12), y: y - 0.4, ox: x, oy: y, v, txt: fmt(v), col, t: 0, big, dx: G.numSide * rnd(0.25, 0.6) }); }
  else G.nums.push({ x: x + rnd(-0.2, 0.2), y: y - 0.4, txt, col, t: 0, big }); if (G.nums.length > 60) G.nums.shift(); }
function ring(x, y, r, col, dur) { G.fx.push({ k: 'ring', x, y, r, col, t: 0, dur: dur || 0.35 }); }
function parts(x, y, n, col, sp) { for (let i = 0; i < n; i++) { const a = rnd(6.28), v = rnd(1, sp || 4); G.fx.push({ k: 'part', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, col, t: 0, dur: rnd(0.25, 0.55) }); } if (G.fx.length > 400) G.fx.splice(0, G.fx.length - 400); }
function later(t, fn) { G.later.push({ t, fn }); }

/* ---- player damage dealing ---- */
function buffOn(k) { const b = G.pl.buffs[k]; return b && b.t > 0 ? b : null; }
function setBuff(k, t, v) { G.pl.buffs[k] = { t, max: t, v }; }
function playerHit(e, coeff, o) {
  o = o || {}; const st = G.st, pl = G.pl;
  pl.ooc = 0; if (o.basic && !pl.dead) pl.mp = Math.min(st.maxMp, pl.mp + 1 + st.maxMp * 0.025);     // every basic hit gives a little mana back, so an empty pool is never a wait
  const rp = rnd(st.wmin, st.wmax) + st.addPhys * rnd(0.6, 1.4);
  const re = { fire: st.addFire * rnd(0.6, 1.4), cold: st.addCold * rnd(0.6, 1.4), light: st.addLight * rnd(0.6, 1.4), pois: st.addPois * rnd(0.6, 1.4) };
  let d = { phys: 0, fire: 0, cold: 0, light: 0, pois: 0 };
  if (o.conv) { const tot = rp + re.fire + re.cold + re.light + re.pois; d[o.conv] = tot * (o.conv === 'phys' ? st.physM : st.elemM); }
  else { d.phys = rp * st.physM; for (const k in re) d[k] = re[k] * st.elemM; }
  if (o.addPois || (o.basic && st.pw.widow)) d.pois += (rp + re.pois) * ((o.addPois || 0) + (o.basic && st.pw.widow ? 0.3 : 0));
  let m = coeff * (o.school ? st.schoolM[o.school] : st.atkM) * (o.cm || 1);
  if (buffOn('emberpact') && o.school && !o.minion) m *= 1.5;
  const wc = buffOn('warcry'); if (wc) m *= 1 + wc.v.dmg;
  if (buffOn('power')) m *= 1.5;
  if (pl.thirstT > 0) m *= 1 + pl.thirstN * 0.05;
  const tl = st.tal;
  if (tl.execute) m *= e.hp < e.maxHp * 0.3 ? 1.5 : e.hp > e.maxHp * 0.7 ? 0.85 : 1;
  if (tl.slayer) m *= e.elite || e.boss || e.mini ? 1.3 : 0.9;
  if (tl.crowd) m *= pl.crowdN >= 3 ? 1.25 : 0.85;
  if (tl.momentum) m *= pl.momT > 0 ? 1.4 : 0.9;
  if (tl.retaliate && pl.retT > 0) m *= 1.3;
  if (tl.warlord && !o.minion) m *= 0.85;
  if (st.pw.lg_hunt && (e.elite || e.boss)) m *= 1 + (15 + st.pw.lg_hunt * 1.5) / 100;
  if (e.sleep) m *= 2;
  if (st.pw.bloodprice && o.school && !o.minion) m *= 1.25;
  if (st.pw.overseer && !o.minion) m *= 0.5;
  const sb = buffOn('souls'); if (sb) m *= 1 + sb.v;
  const first = st.pw.assassin && !o.minion && !o.noProc && !o.dot && e.hp >= e.maxHp; if (first) m *= 2;
  if (G.omen && G.omen.id === 'chain') m *= 1 + 0.12 * G.omen.n;
  const bs = !!(o.basic && buffOn('backstab')); if (bs) m *= 2;
  m *= famHitM(e, o);   // 3.15
  const crit = bs || first || !!o.fcrit || chance((st.crit + famCritAdd(e, o)) / 100); if (crit) m *= st.critMult;
  for (const k in d) d[k] *= m;
  o.crit = crit;
  const dealt = damageEnemy(e, d, o); famAfterHit(e, o); return dealt;
}
function damageEnemy(e, d, o) {
  o = o || {};
  if (e.dead) return 0;
  if (e.ice) { if (!(e.iceN > G.time)) { e.iceN = G.time + 0.7; num(e.x, e.y, 'Frozen', '#bfe8ff'); } return 0; }
  if (e.truce) { if (!(e.iceN > G.time)) { e.iceN = G.time + 0.7; num(e.x, e.y, e.fin ? 'She waits' : 'He waits', '#e6dfc8'); } return 0; }   // 3.12: a named boss holds; neither side takes harm
  if (e.shieldT > 0) { num(e.x, e.y, 'Immune', '#b9b3a5'); return 0; }
  const st = G.st, pl = G.pl;
  let tot = 0, top = 'phys', tv = -1;
  for (const k of ELEMS) { const v = (d[k] || 0) * (1 - (e.res[k] || 0)); if (v > tv) { tv = v; top = k; } tot += v; }
  if (e.shockT > 0) tot *= 1.25;
  if (e.freezeT > 0) tot *= 1.1;
  if (st.pw.shatterfang && o.crit && e.freezeT > 0 && !o.dot && !o.thorn && !o.shat) { const x = e.x, y = e.y; num(x, y - e.r - 0.7, 'Shatter', '#bfe8ff', true); ring(x, y, 2.2, ELCOL.cold, 0.3); burst('shard', x, y, 12, ['#bfe8ff', '#ffffff'], 5); sfx('ice'); later(0.02, () => aoe(x, y, 2.2, t => { if (t === e) return; playerHit(t, 0.8, { conv: 'cold', noProc: 1, shat: 1, freeze: 1.5 }); })); }
  if (st.pw.icebound && e.freezeT > 0 && !o.dot && !o.thorn && ((d.fire || 0) + (d.light || 0)) > 0) { tot *= 2.5; e.freezeT = 0; num(e.x, e.y - e.r - 0.4, 'Shatter', '#bfe8ff', true); ring(e.x, e.y, 1.2, ELCOL.cold, 0.3); burst('shard', e.x, e.y, 10, ['#bfe8ff', '#ffffff'], 5); sfx('ice'); }
  if (st.pw.deathmark && !o.minion && !o.thorn && !o.dot) { if (pl.markArmed) { pl.markArmed = false; e.markT = G.time + 6; num(e.x, e.y - e.r - 0.4, 'Marked', '#ff5a4a'); } }
  if (e.markT > G.time) tot *= 1.5;
  { const fk = famTaken(e); if (fk !== 1) famSt('dealt', tot * (fk - 1)); tot *= fk; }   // 3.15: the crow's mark, the rat's cut
  tot = Math.max(1, tot);
  e.hp -= tot; e.flash = 0.12; e.aggro = true; if (e.sleep) omenWake(e, true);
  sndHitE(e, top, o);   // 3.16.1: its hurt voice, the blow's element, a critical
  if (!o.dot && !o.tick && !(G.time - e.hitAt < 0.25)) e.hitAt = G.time;   // 3.10.1: the hit frame (drawn only; animPick)
  if (o.crit) { const sx0 = o.from ? o.from.x : pl.x, sy0 = o.from ? o.from.y : pl.y, kd = dist(sx0, sy0, e.x, e.y) || 1; e.kbAt = G.time; e.kbx = (e.x - sx0) / kd; e.kby = (e.y - sy0) / kd; }
  if (!o.thorn) { const M = P.mix || (P.mix = { a: 0, s: 0, n: 0 }); M.a *= 0.9995; M.s *= 0.9995; if (o.basic) M.a += tot; else M.s += tot; M.n++; }
  num(e.x, e.y - e.r, Math.round(tot), o.crit ? '#fff3b0' : ELCOL[top], o.crit); flairHit(e, o, tot, top);
  if (o.crit && !o.minion && !o.thorn) { hitStop(0.045); if (S.juice !== false) G.shake = Math.max(G.shake, 0.05); }
  if (((o.basic && !st.proj) || o.kb) && !e.boss && !e.fixed) { const kd = dist(pl.x, pl.y, e.x, e.y) || 1, kk = (o.kb || 0.13) * (e.elite ? 0.5 : 1); moveEnt(e, (e.x - pl.x) / kd * kk, (e.y - pl.y) / kd * kk); }
  const cc = e.boss ? 0.3 : e.elite ? 0.7 : 1;
  if (d.fire > 0) { e.burnD = Math.max(e.burnD, d.fire * 0.3); e.burnT = 3; }
  if (d.pois > 0) { const p = d.pois * 0.25; e.poisD = Math.min(e.poisD + p, p * 5); e.poisT = 4; }
  if (d.cold > 0) e.chillT = Math.max(e.chillT, 2.5 * cc);
  if (d.light > 0) e.shockT = 3;
  if (o.freeze) e.freezeT = Math.max(e.freezeT, o.freeze * cc);
  if (o.stun) e.stunT = Math.max(e.stunT, o.stun * cc);
  if (o.basic) {
    if (st.stun && chance(st.stun / 100)) e.stunT = Math.max(e.stunT, 0.8 * cc);
    if (st.loh) heal(st.loh);
    if (buffOn('tempest') && !o.noProc) { let nb = null, bd = 4.5; for (const t of G.ens) { if (t.dead || t === e) continue; const d2 = dist(e.x, e.y, t.x, t.y); if (d2 < bd) { bd = d2; nb = t; } } if (nb) { G.fx.push({ k: 'bolt', pts: [[e.x, e.y], [nb.x, nb.y]], t: 0, dur: 0.2, col: ELCOL.light }); playerHit(nb, 0.5, { school: 'finesse', conv: 'light', noProc: 1 }); } }
    pl.hits++;
    if (st.pw.spellblade) for (const id in pl.cds) if (pl.cds[id] > 0) pl.cds[id] = Math.max(0, pl.cds[id] - 0.5);
    if (st.pw.ember && pl.hits % 4 === 0) { ring(e.x, e.y, 1.9, ELCOL.fire); sfx('boom'); aoe(e.x, e.y, 1.9, t => playerHit(t, 1.5, { conv: 'fire', noProc: 1 })); }
  }
  if (o.crit && st.pw.skull) { e.stunT = Math.max(e.stunT, 1.5 * cc); if (!e.boss && !e.fixed) { const kd = dist(pl.x, pl.y, e.x, e.y) || 1; for (let i = 0; i < 3; i++) moveEnt(e, (e.x - pl.x) / kd * 0.2, (e.y - pl.y) / kd * 0.2); } }
  const lee = st.leech + (buffOn('rush') ? 4 : 0);
  if (!o.thorn && !o.minion && lee) heal(Math.min(tot * lee / 100, st.maxHp * 0.08));
  if (!o.thorn && !o.noProc && e.mods.includes('shock') && !(e.tm.spark > 0)) {
    e.tm.spark = 1.2;
    for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + rnd(0.5); G.projs.push({ x: e.x, y: e.y, vx: Math.cos(a) * 5, vy: Math.sin(a) * 5, r: 0.14, life: 1.1, own: 'e', dmg: e.dmg * 0.6, el: 'light', col: ELCOL.light }); }
  }
  if (st.pw.lg_storm && !o.noProc && !o.thorn && !(pl.stormT > G.time) && chance(0.15)) {
    pl.stormT = G.time + 0.4; const x = e.x, y = e.y, lr = st.pw.lg_storm;
    later(0.05, () => { G.fx.push({ k: 'bolt', pts: [[x + 0.5, y - 3.5], [x, y]], t: 0, dur: 0.25, col: ELCOL.light }); ring(x, y, 1.3, ELCOL.light, 0.25); sfx('zap'); aoe(x, y, 1.3, t => playerHit(t, 1 + lr * 0.1, { conv: 'light', noProc: 1 })); });
  }
  if (e.hp <= 0) killEnemy(e, o);
  return tot;
}
function aoe(x, y, r, fn) { for (const e of G.ens.slice()) if (!e.dead && dist(x, y, e.x, e.y) < r + e.r) fn(e); breakProps(x, y, r); }
function heal(v) { const pl = G.pl; if (pl.dead) return; pl.hp = Math.min(G.st.maxHp, pl.hp + v); }
function explodeTnt(x, y) {
  const pl = G.pl, f = G.floor;
  ring(x, y, 2.2, ELCOL.fire, 0.4); parts(x, y, 26, ELCOL.fire, 7); sfx('boom', x, y); G.shake = Math.max(G.shake, 0.3);
  for (const e of G.ens.slice()) if (!e.dead && dist(x, y, e.x, e.y) < 2.2 + e.r) damageEnemy(e, { fire: mobBase(f).hp * 1.5 }, { noProc: 1, thorn: 1 });
  if (pl && !pl.dead && dist(x, y, pl.x, pl.y) < 2) hurtPlayer(mobBase(f).dmg * 1.2, 'fire', null, { aoe: 1, by: 'an exploding barrel' });
  breakProps(x, y, 2.2);
}
// 3.13.2: an exploding barrel within TNT_SAFE of where the hero arrives becomes a plain one. No random call: a fixed-seed floor is otherwise the same.
// Past 4 tiles none can reach the spot (a blast hurts within 2 and sets off another barrel within 2.5, and every barrel left is itself past 4).
const TNT_SAFE = 4;
function tntSafe(x, y) { let n = 0; for (const p of G.props) if (p.k === 'tnt' && dist(x, y, p.x, p.y) <= TNT_SAFE) { p.k = 'barrel'; n++; } return n; }
function breakProps(x, y, r, hit) {   // 3.14 hit: an ordinary blow (a standing piece takes two); otherwise a blast (one)
  pieceHit(x, y, r, hit ? 1 : 99);
  for (const c of cracksOf(G.map)) if (!c.open && dist(x, y, c.x + 0.5, c.y + 0.5) < r + 0.7) crackOpen(c);   // the vault's crack and the niche's
  for (const p of G.props) {
    if ((p.k !== 'barrel' && p.k !== 'tnt') || p.gone || dist(x, y, p.x, p.y) >= r + 0.3) continue;
    // an explosive barrel hisses for a moment first, with its reach drawn on the floor: time to step back. One set off by another blast goes at once.
    if (p.k === 'tnt') { if (p.fuse) continue; p.fuse = 1; const bx = p.x, by = p.y, chain = r > 1.5, wait = chain ? 0.12 : 0.8; if (!chain) { G.zones.push({ k: 'tele', x: bx, y: by, r: 2, t: 0, delay: wait, dur: wait, col: ELCOL.fire, safe: 1 }); snd('w.fuse', bx, by); } later(wait, () => { p.gone = true; explodeTnt(bx, by); }); continue; }
    p.gone = true;
    parts(p.x, p.y, 8, '#7a5a3a', 3); snd('w.barrel', p.x, p.y);
    if (chance(0.4)) dropGold(p.x, p.y, (2 + G.floor) * rnd(0.5, 1.5));
    if (chance(0.05)) { if (!lootDrop(p.x, p.y, G.floor)) lootJunk(p.x, p.y, G.floor); }
  }
  G.props = G.props.filter(p => !p.gone);
}
// 3.14: a level that brings points to spend does not stop the fight. When the fight is over (no boss or champion fighting, nothing awake within 8 tiles for 1.5 s,
// nothing else open, not the tutorial) the pause panel opens once on the tab with the points. One opening per batch of levels; spent or not, the same points never open it twice.
function lvlPts() { return { sk: (P.sp > 0 && opened('points')) || talentsOpen() > 0, hero: P.pts > 0 }; }
function lvlPend() { const p = lvlPts(); if (G.tut || G.mode !== 'dungeon' || !(p.sk || p.hero)) return; G.lvlOpen = G.lvlOpen || { q: 0 }; }
function lvlAfterFight(dt) {
  const w = G.lvlOpen; if (!w) return;
  const p = lvlPts(); if (S.ptsOpen === false || G.tut || !(p.sk || p.hero)) { G.lvlOpen = null; return; }
  const pl = G.pl; if (!pl || pl.dead) return;
  const fight = (G.boss && !G.boss.dead && G.boss.aggro) || (G.mini && !G.mini.dead && G.mini.aggro) || G.ens.some(e => !e.dead && e.aggro && !e.sleep && dist(e.x, e.y, pl.x, pl.y) < 8);
  const busy = UI.modal || UI.sheet || !$('panel').hidden || FL.card || FL.intro;
  if (fight || busy) { w.q = 0; return; }
  w.q += dt; if (w.q < 1.5) return;
  G.lvlOpen = null; UI.lvlHead = 'Level ' + P.level + '. Points to spend.'; $('banner').classList.remove('show'); openPanel(p.sk ? 'skills' : 'hero');
}
function gainXp(v) {
  v *= (1 + G.st.xp / 100) * (buffOn('wisdom') ? 1.5 : 1) * (1 + 0.25 * (G.dread || 0));
  let up = false;
  if (P.level < LVL_CAP) {
    P.xp += v; v = 0;
    while (P.level < LVL_CAP && P.xp >= xpNeed(P.level)) { P.xp -= xpNeed(P.level); P.level++; P.pts += 5; P.sp += 1; up = true; }
    if (P.level >= LVL_CAP) { v = P.xp; P.xp = 0; }
  }
  if (up) { if (P.autoAttr) autoAttr(); unlockCheck(); recalc(); G.pl.hp = G.st.maxHp; G.pl.mp = G.st.maxMp; ring(G.pl.x, G.pl.y, 3, '#f4d24a', 0.7); parts(G.pl.x, G.pl.y, 30, '#f4d24a', 6); sfx('level'); lvlPend(); banner('Level ' + P.level, TALENTS.some(t => t.lvl === P.level) && opened('talents') ? 'A talent to choose, in Skills' : P.level >= LVL_CAP ? 'The cap. Experience now earns paragon points' : !opened('points') ? (P.autoAttr ? 'You grow stronger' : 'Attribute points to spend') : P.autoAttr ? 'A skill point to spend' : 'Attribute and skill points to spend'); hudDirty(); saveLocal(); }
  if (P.level >= LVL_CAP && v > 0) {
    const pg = P.pg; pg.xp += v; let pu = false;
    while (pg.xp >= pgNeed(pg.lvl)) { pg.xp -= pgNeed(pg.lvl); pg.lvl++; pg.pts++; pu = true; }
    if (pu) { ring(G.pl.x, G.pl.y, 3, '#6fd0ff', 0.7); parts(G.pl.x, G.pl.y, 30, '#6fd0ff', 6); sfx('level'); banner('Paragon ' + pg.lvl, 'A paragon point to spend in Hero'); hudDirty(); saveLocal(); }
  }
}
function dailySetup(R) {
  const f = G.floor, pool = G.ens.filter(e => !e.elite && e.key !== 'hoarder');
  let have = G.ens.filter(e => e.elite).length; const want = R.mut === 'horde' ? 8 : 4;
  while (have < want && pool.length) { const e = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]; makeElite(e, 1, f); have++; }
  for (const e of G.ens) {
    if (R.mut === 'swift') e.spd *= 1.25;
    else if (R.mut === 'brittle') { e.maxHp *= 0.7; e.hp = e.maxHp; e.dmg *= 1.4; }
    else if (R.mut === 'volatile') { if (!e.mods.includes('molten')) e.mods.push('molten'); }
    else if (R.mut === 'giants') { e.maxHp *= 1.5; e.hp = e.maxHp; e.scale *= 1.3; e.r *= 1.2; e.spd *= 0.85; }
  }
  R.need = have; R.prog = 0;
}
function dailyComplete() {
  const R = G.rift, pl = G.pl, D = P.daily, f = G.floor, t = R.t; R.done = true; G.map.stairs = { x: pl.x, y: pl.y };
  const first = !(D.day === R.seed && D.done);
  if (first) {
    D.streak = D.last === dayKey(-1) ? D.streak + 1 : 1; D.last = R.seed; D.day = R.seed; D.done = true; D.best = t;
    gainKey(1 + (D.streak % 3 === 0 ? 1 : 0)); P.shards = (P.shards || 0) + 1;
    for (let i = 0; i < 2; i++) lootDrop(pl.x, pl.y, f + 2, { must: 1, rar: 2, bonus: 3 });
    dropGold(pl.x, pl.y, 100 + 60 * f); dropGem(pl.x, pl.y, f + 4);
    banner('Trial complete', clock(t) + ' · streak ' + D.streak + ' · keystone and shard earned');
  } else { const nb = t < D.best; if (nb) D.best = t; banner('Trial complete', clock(t) + (nb ? ' · a new best' : ' · best ' + clock(D.best))); }
  sfx('legend'); hitStop(0.2); saveLocal();
}
function gainKey(n) { P.keys = (P.keys || 0) + n; toast('Keystone found', '#6fd0ff'); snd('p.key'); tip('key', opened('rifts') ? 'Keystones open rifts from the Camp tab.' : 'Keystones are kept for the rifts, which open on floor ' + unlockFloor('rifts') + '.'); }
function riftProg(n) {
  const R = G.rift; if (!R || R.guard) return;
  R.prog += n; if (R.prog < R.need) return;
  R.guard = true; const pl = G.pl; let q = [pl.x, pl.y];
  for (let k = 0; k < 40; k++) { const c = freeSpotNear(pl.x, pl.y, 3, 5); if (los(pl.x, pl.y, c[0], c[1]) && freeAt(c[0], c[1], 0.75)) { q = c; break; } }
  ring(q[0], q[1], 2.5, '#6fd0ff', 0.6); sfx('cast');
  later(0.7, () => {
    if (G.rift !== R || G.mode !== 'dungeon') return;
    const d = pick(BOSSES), e = spawnEnemy('boss', q[0], q[1], G.floor, 0, d);
    e.boss = true; e.moveI = 0; e.cd = 2.5; e.aggro = true; e.maxHp *= 0.7; e.hp = e.maxHp; e.name = 'Guardian ' + d.name.replace('The ', ''); G.boss = e;
    ring(q[0], q[1], 3, '#6fd0ff', 0.6); G.shake = 0.4; sfx('growl'); banner('The Rift Guardian', e.name + ' steps through');
  });
}
function riftComplete(e) {
  const R = G.rift, win = R.t > 0, L = R.L, f = G.floor; R.done = true;
  G.map.stairs = { x: e.x, y: e.y };
  const n = Math.round(Math.min(8, 2 + Math.floor(L / 3)) * (win ? 1 : 0.5));
  // a rift pays a few sure pieces; the rest of what it used to drop comes as gold and scrap
  const sure = Math.min(n, win ? 3 : 1); for (let i = 0; i < sure; i++) lootDrop(e.x, e.y, f + 2, { must: 1, bonus: 3, rar: i === 0 ? 2 : 0 });
  for (let i = sure; i < n; i++) { if (i % 2) dropScrap(e.x, e.y, { scrap: 2, dust: 1 + Math.floor(f / 12) }); else dropGold(e.x, e.y, 20 + 10 * f); }
  dropGold(e.x, e.y, (60 + 30 * f) * (win ? 2 : 1)); dropGem(e.x, e.y, f + 4);
  const sh = win ? 2 + Math.floor(L / 3) : 1; P.shards = (P.shards || 0) + sh;
  if (win && L > (P.riftMax || 0)) P.riftMax = L;
  if (win) bountyTick('rift');
  banner(win ? 'Rift ' + L + ' sealed' : 'Rift closed late', '+' + sh + ' rift shard' + (sh > 1 ? 's' : '') + (win ? '' : ' · no rank gained'));
}
function scatter(x, y, r) { const nx = x + rnd(-r, r), ny = y + rnd(-r, r); return freeAt(nx, ny, 0.2) ? [nx, ny] : [x, y]; }
function dropGold(x, y, amt) { amt = Math.max(1, Math.round(amt * (1 + G.st.gf / 100) * (buffOn('fortune') ? 2 : 1) * (1 + 0.3 * (G.dread || 0)))); const [nx, ny] = scatter(x, y, 0.35); G.items.push({ k: 'gold', x: nx, y: ny, amt, t: 0 }); }
function dropItem(x, y, it) { const [nx, ny] = scatter(x, y, 0.6); G.items.push({ k: 'item', x: nx, y: ny, item: it, t: 0 }); flairDrop(it, nx, ny); if (isEmber(it)) { sfx('ember'); flairEmber(nx, ny); } if (it.rar >= 2) sfx(it.rar === 3 ? 'legend' : 'rare'); }
// a small pile of forge materials, picked up like gold
function dropScrap(x, y, mat) { const [nx, ny] = scatter(x, y, 0.45); G.items.push({ k: 'scrap', x: nx, y: ny, mat, t: 0 }); if (G.loot) G.loot.scrap++; }
/* ---- loot: each floor has a budget of gear ---- */
// t = pieces rolled, n = pieces counted against the budget, cap = the budget, rare = a Rare or better has dropped, hid = Magic pieces the filter turned to scrap without using up the budget (six at most, so a filtered floor still shows its share), redo = retries owed for them, by = shown pieces by grade.
function lootStart(rift, tut) {
  // P.lf: what the last floor did for the dry count. 2 = it gave at least three pieces and no Legendary (a dry floor), 1 = it gave a Legendary, 0 = too little dropped to count.
  if (!tut) { if (P.lf === 2 && G.floor > SCRAP_FLOOR) P.legDry = (P.legDry || 0) + 1; P.lf = 0; }
  G.loot = { t: 0, redo: 0, n: 0, cap: rift ? 3 : rint(4, 5), rare: 0, leg: 0, hid: 0, pity: 0, scrap: 0, by: [0, 0, 0, 0, 0] };
  // the filter quiets down once, the first time a hero reaches floor 6 (Part C puts its one-line card here)
  if (!rift && !tut && G.floor >= FILTER_FLOOR && !P.filt6) { P.filt6 = 1; if (!S.filt) { S.filt = 1; saveSettings(); lootNote('filter'); } }
}
function lootNote(k) { unlockQueue(k); }
// pieces kept back for the sources that always pay: a boss, a mini-boss, a cursed chest
function lootHeld() { let n = 0; if (G.boss && !G.boss.dead && !G.rift) n++; if (G.mini && !G.mini.dead) n++; for (const p of G.props) if (p.k === 'cursed' && !p.used) n++; if (G.ev) n++; return n; }
// a boss not yet beaten on this floor will pay its first-kill Legendary, so the dry-floor rule waits for it
function bossOwes() { const bk = G.dread ? G.floor + 'd' + G.dread : G.floor; return !!G.boss && !G.boss.dead && !G.rift && !(P.bossBeat && P.bossBeat[bk]); }
function lootLeft() { const L = G.loot; return L ? L.cap - L.n - lootHeld() : 0; }
// Legendaries keep a schedule: about one in 2 to 3 floors down to floor 15, one in 3 to 5 after. What is left of magic find nudges it a little.
function lootRarity(bonus) {
  const f = G.floor, b = bonus || 0, m = 1 + Math.min(300, mfNow()) / 600, r = Math.random();
  const pl = f < 3 ? 0 : (f <= 15 ? 0.075 : 0.035) * m * (1 + 0.2 * b), pr = 0.28 + 0.06 * b;
  return r < pl ? 3 : r < pl + pr ? 2 : 1;
}
function lootHidden(it) { const f = G.tut ? 0 : S.filt | 0; if (!f || it.rar >= 3) return false; return f === 2 || (it.rar < 2 && verdict(it).k !== 'up'); }
// One chance at a piece of gear. o.must: this source always pays, budget or not. o.rar: the least grade. o.bonus: better odds. Returns the item, or null when nothing was shown.
function lootDrop(x, y, ilvl, o) {
  o = o || {}; const L = G.loot;
  if (!o.must && lootLeft() <= 0) return null;
  // a retry after the filter hid a Magic piece gets no fresh roll for grade, so the filter never changes how often Legendaries fall: it is Magic once more, then a Rare
  let rar; if (L.redo > 0) { L.redo--; rar = Math.max(o.rar || 0, L.hid % 2 ? 1 : 2); } else rar = Math.max(o.rar || 0, lootRarity(o.bonus));
  if (G.floor < 2 && !G.rift) rar = Math.min(rar, 1);   // floor 1 drops Magic pieces only
  if (!L.rare && G.floor >= 2 && (L.n >= 1 || o.must)) rar = Math.max(rar, 2);   // one Rare or better on every floor from floor 2
  if (rar === 2 && (P.legDry || 0) >= 4 && G.floor >= 3 && !bossOwes()) { rar = 3; L.pity++; }   // four floors dry: the next Rare is a Legendary
  if (rar === 3 && !(o.rar >= 3) && lootGate('set') && chance(0.3)) rar = 4;
  rar = famLucky(rar);   // 3.15: the Lucky trait, on the familiar's own stream
  if (rar >= 2) L.rare = 1;
  const it = makeItem(ilvl, { rar, f: G.floor, own: o.own });
  if (++L.t >= 3 && !P.lf) P.lf = 2;
  if (lootHidden(it) || famSatchelHides(it)) { if (it.rar === 1 && L.hid < 6) { L.hid++; L.redo++; } else L.n++; dropScrap(x, y, salvageYield(it)); return null; }   // 3.15: the Bottomless Satchel salvages what the filter would hide, filter on or off
  L.n++; L.by[it.rar]++; if (it.rar >= 3) { L.leg++; P.legDry = 0; P.lf = 1; }
  dropItem(x, y, it); return it;
}
// what a Common has become: plain gear on the first two floors, a pile of scrap after
function lootJunk(x, y, ilvl) {
  if (G.floor < SCRAP_FLOOR || G.tut) { const it = makeItem(ilvl, { rar: 0 }); if (lootHidden(it)) dropScrap(x, y, salvageYield(it)); else { G.loot.by[0]++; dropItem(x, y, it); } }
  else dropScrap(x, y, { scrap: rint(1, 2) + Math.floor(ilvl / 12) });
}
function dropGem(x, y, f) { if (!opened('sock')) { dropGold(x, y, 4 + 3 * f); return; }   // gems drop once sockets open, on floor 11
  const t = clamp(Math.floor(f / 7) + (chance(0.15) ? 1 : 0) - (chance(0.4) ? 1 : 0), 0, 4); const [nx, ny] = scatter(x, y, 0.45); G.items.push({ k: 'gem', x: nx, y: ny, gem: { k: pick(GEM_KEYS), t }, t: 0 }); }
function mfNow() { return G.st.mf + (buffOn('fortune') ? 100 : 0) + 20 * (G.dread || 0) + ((G.omen && G.omen.mf) || 0); }
function killEnemy(e, o) {
  if (e.dead) return; e.dead = true;
  sndMon(e, 'die'); if (e.boss) snd('b.fanfare');   // 3.16.1
  o = o || {}; const pl = G.pl, st = G.st, f = e.f;
  storyKill(e);
  P.kills++; if (st.tal.bloodlust && !pl.dead) pl.hp = Math.min(st.maxHp, pl.hp + st.maxHp * 0.04);
  parts(e.x, e.y, e.boss ? 60 : 10, e.elite ? RAR[e.elite].col : '#8a1f1a', e.boss ? 8 : 4);
  G.fx.push({ k: 'die', x: e.x, y: e.y, d: e.d, spr: e.d.spr, pal: e.d.pal, sc: e.scale, face: e.face, t: 0, dur: e.boss ? 1.1 : 0.5 }); flairDeath(e);
  if (e.boss) hitStop(0.3); else if (e.mini) hitStop(0.2); else if (e.elite) hitStop(0.09);
  sfx('kill');
  const LL = f + 3 * (G.dread || 0);
  if (!e.minion) {
    if (G.rift && !e.boss) riftProg(e.elite === 2 ? 6 : e.elite ? 3 : 1);
    if (G.rift && G.rift.daily && e.elite && !G.rift.done) { G.rift.prog++; if (G.rift.prog >= G.rift.need) later(0.3, () => { if (G.rift && G.rift.daily && !G.rift.done && G.mode === 'dungeon') dailyComplete(); }); }
    if (e.elite && !e.mini && chance(0.04)) gainKey(1);
    bountyTick('kill'); bountyTick('type', e.key); if (e.elite) bountyTick('elite'); if (e.boss) bountyTick('boss');
    gainXp((6 + 4 * f) * (e.d.xp || 1) * [1, 3, 6][e.elite] * (e.boss ? 25 : 1) * (e.mini ? 3 : 1));
    if (e.boss || e.elite || chance(0.45)) dropGold(e.x, e.y, (3 + 2 * f) * rnd(0.6, 1.6) * [1, 4, 8][e.elite] * (e.boss ? 30 : 1));
    {
      const il = LL + (e.boss ? 2 : e.elite ? 1 : 0), at = () => il + rint(-1, 0);
      if (G.tut) { if (e.elite) dropItem(e.x, e.y, makeItem(at(), { rar: 1, smart: true, ember: false })); }
      else if (e.boss) {
        const bk = G.dread ? f + 'd' + G.dread : f; P.bossBeat = P.bossBeat || {};
        const first = !G.rift && !P.bossBeat[bk]; if (first) P.bossBeat[bk] = 1;
        lootDrop(e.x, e.y, at(), { must: 1, rar: first ? 3 : 2, bonus: 3, own: first && f === 5 && !G.dread });   // the first boss pays a Legendary for a skill the hero has
        for (let i = 0; i < 2; i++) if (!lootDrop(e.x, e.y, at(), { bonus: 3 })) dropScrap(e.x, e.y, { scrap: 2, dust: 2 + Math.floor(f / 10), crystal: 1 });
      } else if (e.mini) {
        lootDrop(e.x, e.y, at(), { must: 1, rar: 2, bonus: 3 });
        if (!lootDrop(e.x, e.y, at(), { bonus: 3 })) dropScrap(e.x, e.y, { scrap: 2, dust: 1 + Math.floor(f / 10) });
      } else if (e.key === 'hoarder') { for (let i = 0; i < 2; i++) if (!lootDrop(e.x, e.y, at(), { bonus: 2 })) dropScrap(e.x, e.y, { scrap: 2, dust: 1 }); }
      else if (e.elite) {
        let got = 0; for (let i = 0; i < e.elite; i++) if (chance(i ? 0.5 : 0.75) && lootDrop(e.x, e.y, at(), { bonus: e.elite })) got++;
        if (!got) { if (chance(0.5)) dropScrap(e.x, e.y, { scrap: rint(1, 2), dust: 1 }); else dropGold(e.x, e.y, (3 + 2 * f) * rnd(2, 4)); }
      } else {
        // common monsters share out what is left of the floor's budget, so it lasts about as long as the floor does
        let alive = 0; for (const x of G.ens) if (!x.dead && !x.minion) alive++;
        if (chance(clamp(1.5 * lootLeft() / (alive + 3), 0, 0.5))) lootDrop(e.x, e.y, at());
        else if (chance(0.07)) lootJunk(e.x, e.y, at());
      }
    }
    if (e.boss) { dropGem(e.x, e.y, f + 5); dropGem(e.x, e.y, f + 5); } else if (chance(e.elite ? 0.3 : 0.03)) dropGem(e.x, e.y, f);
    pl.flaskK++; if (pl.flaskK >= 14) { pl.flaskK = 0; if (pl.flask < flaskMax() && !(G.rift && G.rift.mut === 'drought')) { pl.flask++; hudDirty(); } }
  }
  if (e.key === 'hoarder' && !e.minion) { for (let i = 0; i < 6; i++) dropGold(e.x, e.y, (8 + 5 * f) * rnd(0.8, 1.6)); dropGem(e.x, e.y, f + 3); dropGem(e.x, e.y, f + 3); banner('Hoarder slain', 'Its sack bursts open'); bountyTick('hoard'); P.cnt.hoard++; sfx('legend'); }
  if (e.mini) { G.mini = null; P.cnt.mini++; if (chance(0.4)) gainKey(1); dropGem(e.x, e.y, f + 3); dropGem(e.x, e.y, f + 3); banner(e.name + ' is slain', 'A name the deep will not miss'); sfx('legend'); G.shake = 0.4; }
  if (e.d.split && !e.minion) for (let i = 0; i < 2; i++) { const q = freeSpotNear(e.x, e.y, 0.3, 0.9), c = spawnEnemy(e.d.split, q[0], q[1], f, 0); c.aggro = true; c.maxHp *= 0.6; c.hp = c.maxHp; }
  if (o.minion && rank('reap')) { pl.mp = Math.min(st.maxMp, pl.mp + rank('reap') * 2); heal(st.maxHp * rank('reap') * 0.005); }
  if (st.pw.reaper && o.sk === 'cleave' && !pl.dead) pl.reap = 1;
  if (st.pw.gravecleaver && o.sk === 'cleave' && !e.boss && !e.fixed && !pl.dead && G.allies.filter(a => !a.dead && a.risen).length < 4) { const x = e.x, y = e.y; later(0.3, () => { if (G.mode === 'dungeon' && !G.pl.dead && G.allies.filter(a => !a.dead && a.risen).length < 4) { const q = freeAt(x, y, 0.3) ? [x, y] : freeSpotNear(x, y, 0.3, 1); summonAlly('skel', q[0], q[1], { coeff: 0.45 + Math.max(1, rank('raise')) * 0.07, hpM: 0.5, life: 15, risen: 1 }); } }); }
  if (o.minion && st.pw.set_night) pl.cds.dash = 0;
  if (st.pw.frenzy) for (const b of ['flurry', 'rush', 'tempest']) { const B = buffOn(b); if (B) { B.t = Math.min(15, B.t + 1); B.max = Math.max(B.max, B.t); } }
  if (e.markT > G.time && st.pw.deathmark) { let nb = null, bd = 6; for (const t of G.ens) { if (t.dead || t === e) continue; const d2 = dist(e.x, e.y, t.x, t.y); if (d2 < bd) { bd = d2; nb = t; } } if (nb) { nb.markT = G.time + 6; G.fx.push({ k: 'bolt', pts: [[e.x, e.y], [nb.x, nb.y]], t: 0, dur: 0.2, col: '#ff5a4a' }); } }
  if (st.pw.legion && !e.minion && !e.boss && !e.fixed && chance(0.25) && dist(pl.x, pl.y, e.x, e.y) < 9 && G.allies.filter(a => !a.dead && a.risen).length < 4) { const x = e.x, y = e.y; later(0.35, () => { if (G.mode === 'dungeon' && !G.pl.dead && freeAt(x, y, 0.3) && G.allies.filter(a => !a.dead && a.risen).length < 4) summonAlly('skel', x, y, { coeff: 0.45 + Math.max(1, rank('raise')) * 0.07, hpM: 0.5, life: 15, risen: 1 }); }); }
  if (st.pw.souls && o.minion && !pl.dead) { pl.souls = Math.min(10, (pl.souls || 0) + 1); fp('zip', e.x, e.y, { col: '#a878e8', dur: 0.3, s: 1.2 }); }
  if (e.freezeT > 0 && rn('nova') === 'shatter') { const x = e.x, y = e.y; later(0.08, () => { ring(x, y, 1.9, ELCOL.cold); sfx('ice'); aoe(x, y, 1.9, t => playerHit(t, 1, { school: 'sorcery', conv: 'cold', noProc: 1 })); }); }
  if (!o.minion ? rank('blood') : st.pw.collar) { const bl = Math.max(1, rank('blood')); heal(st.maxHp * bl / 100); if (o.minion && o.by && !o.by.dead) { o.by.hp = Math.min(o.by.maxHp, o.by.hp + o.by.maxHp * bl * 0.03); fp('zip', e.x, e.y, { col: '#d8352f', dur: 0.3, s: 1.2 }); } }
  if (st.pw.leechking) heal(st.maxHp * 0.02);
  if (st.pw.crown) pl.mp = Math.min(st.maxMp, pl.mp + st.maxMp * 0.04);
  if (st.pw.thirst) { pl.thirstN = Math.min(10, pl.thirstN + 1); pl.thirstT = 6; }
  if (st.pw.grave && !o.grave && chance(0.35)) { const dmg = e.maxHp * 0.25, x = e.x, y = e.y; later(0.15, () => { ring(x, y, 1.8, '#c9c2b2'); sfx('boom'); aoe(x, y, 1.8, t => damageEnemy(t, { phys: dmg }, { grave: 1, noProc: 1 })); }); }
  if (st.pw.widow && e.poisT > 0) { const pd = e.poisD; for (const t of G.ens) if (!t.dead && dist(t.x, t.y, e.x, e.y) < 2.5) { t.poisD = Math.max(t.poisD, pd); t.poisT = 4; t.aggro = true; } ring(e.x, e.y, 2.5, ELCOL.pois); }
  if (e.mods.includes('molten')) G.zones.push({ k: 'tele', x: e.x, y: e.y, r: 2, t: 0, delay: 1, dmg: e.dmg * 1.6, el: 'fire', col: ELCOL.fire });
  famKill(e, o);   // 3.15
  if (e.boss) {
    G.boss = null; P.bossKills++; G.shake = 0.6; sfx('legend');
    for (const t of G.ens) if (!t.dead && t.minion) { t.dead = true; parts(t.x, t.y, 6, '#8a1f1a'); }
    if (G.rift) riftComplete(e);
    else {
      const hold = e.fin && !P.story.end;   // the first time, the stair below stays shut until a choice is made at the Flame
      if (!hold) { G.map.stairs = { x: e.x, y: e.y }; if (f + 1 > P.maxFloor) P.story.door = f + 1; P.maxFloor = Math.max(P.maxFloor, f + 1); }   // 3.14: the floor below is open, not yet reached
      if (f >= 10) gainKey(1);
      if (f >= 20 && (P.dread || 0) >= P.dreadMax && P.dreadMax < 10) { P.dreadMax++; toast('Dread ' + ROMAN[P.dreadMax] + ' unlocked at camp', '#ff7a5a'); }
      banner(e.fin ? 'The Last Lantern kneels' : bossName(e) + ' falls', hold ? 'The First Flame is yours to answer for' : 'The way down is open');
      storyBoss(e, f);
    }
    saveLocal();
  }
}
// Auto-equip: only when the piece is no worse on Damage or on Toughness and better on one, costs no power or set piece, never over a locked piece, and only if the old piece has somewhere to go.
function autoEquip(it) {
  const v = verdict(it), old = P.equip[v.slot];
  if (!v.auto || (old && (old.lk || P.inv.length >= INV_MAX))) return false;
  const moved = equipFromBag(it, v.slot); if (old) old.nw = 1;
  recalc(); for (const g of G.items) if (g.k === 'item') { g.v = undefined; g.vd = null; }
  // With auto-salvage on, a plain magic piece just replaced goes the way of any magic drop that is no upgrade, if nothing was invested in it.
  let scr = false;
  if (old && S.asMagic && lootGate('asMagic') && old.rar === 1 && !old.plus && !old.lk && old.ench === undefined && verdict(old).k !== 'up') { returnGems(old); addMats(salvageYield(old)); P.inv.splice(P.inv.indexOf(old), 1); scr = true; if (G.run) G.run.s = (G.run.s || 0) + 1; }
  toast('▲ Equipped: ' + itemName(it) + (v.empty ? '' : ' · ' + pct(v.off, 'Damage') + ' ' + pct(v.tough, 'Toughness')) + (moved ? ' · gems moved across' : '') + (scr ? ' · old piece salvaged' : ''), '#8fdc4a', 6500);
  sfx('rare'); ring(G.pl.x, G.pl.y, 1, '#8fdc4a', 0.4); if (G.run) G.run.e = (G.run.e || 0) + 1; bagScan(); hudDirty();
  return true;
}
function pct(v, nm) { const n = Math.round(v * 100); return nm + ' ' + (n > 0 ? '+' : '') + (Math.abs(v) > 9.99 ? '999+' : n) + '%'; }
function tryPickup(dt) {
  const pl = G.pl, st = G.st, mag = st.pw.avarice ? 7 : 1.8;
  for (const g of G.items) {
    g.t += dt;
    const d = dist(pl.x, pl.y, g.x, g.y);
    if (g.k === 'item' && g.v === undefined && d < 7) { g.vd = verdict(g.item); g.v = g.vd.k; }
    if (g.k !== 'item') {
      if (d < mag && g.t > 0.3) { const sp = 9 * dt / Math.max(d, 0.01); g.x += (pl.x - g.x) * Math.min(1, sp); g.y += (pl.y - g.y) * Math.min(1, sp); }
      if (d < 0.5) {
        g.gone = true;
        if (g.k === 'gold') { P.gold += g.amt; num(pl.x, pl.y - 0.5, '+' + g.amt, '#e0b23c'); snd('p.gold'); if (st.pw.avarice) heal(st.maxHp * 0.01); }
        else if (g.k === 'oil') yaOilTake(g);   // 3.10: what her light left
        else if (g.k === 'acc') famAccTake(g);   // 3.15: an accessory goes to the familiar bag
        else if (g.k === 'scrap') { addMats(g.mat); const n = Object.keys(g.mat).reduce((a, k) => a + g.mat[k], 0); num(pl.x, pl.y - 0.5, '+' + n + (g.mat.scrap === n ? ' Scrap' : ' materials'), '#b9b3a5'); snd('p.scrap'); tip('scrap', 'Scrap. Plain gear falls as forge materials now, so your bag only holds pieces worth a look.'); }
        else { toast(gemName(g.gem), GEMS[g.gem.k].col); addGem(g.gem.k, g.gem.t); sfx('gem'); tip('gem', 'A gem. Socket it from any item with an open socket. Three of a kind join into a better one on their own.'); }
      }
    } else if (d < 0.75 && g.t > 0.4) {
      const it = g.item, v = g.vd || verdict(it);
      if (S.asMagic && lootGate('asMagic') && !G.tut && it.rar === 1 && v.k !== 'up' && !v.auto) { logEv('scrap'); addMats(salvageYield(it)); g.gone = true; num(pl.x, pl.y - 0.5, 'Salvaged', '#b9b3a5'); sfx('coin'); if (G.run) G.run.s = (G.run.s || 0) + 1; }
      else if (S.autoEq && !G.tut && v.auto && autoEquip(it)) { g.gone = true; logEv('eq'); if (it.rar >= 3) logEv('leg'); if (G.run && it.rar >= 3) G.run.l++; if (it.rar === 3) rcAdd('leg'); }
      else if (P.inv.length < INV_MAX) { it.nw = 1; P.inv.push(it); g.gone = true; if (v.k === 'up' || v.gains) logChoice('gear worth a look'); if (it.rar >= 3) logEv('leg');
        if (v.k === 'up') { toast('▲ Upgrade: ' + itemName(it), VD_COL.up, 6500); G.bagUp = (G.bagUp || 0) + 1; }
        else if (v.gains) toast('◆ Different: ' + itemName(it), VD_COL.diff, 6500);
        else toast(itemName(it), RAR[it.rar].col);
        sndItem(g.item.rar); hudDirty(); if (G.run && g.item.rar >= 3) G.run.l++; if (g.item.rar === 3) rcAdd('leg'); tip('gear', 'New gear. Every piece says Upgrade, Downgrade or Different against what you wear. Tap it in the Bag to see why.'); if (g.item.set) tip('set', 'A set piece. Wear two or three of one set for its bonuses.'); }
      else if (!(pl.fullT > 0)) { pl.fullT = 2.5; toast('Bag is full', '#d8352f'); }
    }
  }
  if (pl.fullT > 0) pl.fullT -= dt;
  G.items = G.items.filter(g => !g.gone);
}

/* ---- damage to player ---- */
/* ---- off-hands: each kind does its own job (OFFH in the data) and wears with use ---- */
function offWear(mult) { const oh = G.st.oh; if (!oh) return; const it = oh.it, was = it.care >= 40; it.care = Math.max(0, it.care - OFFH[oh.k].wear * (mult || 1)); if (was && it.care < 40) { oh.kept = false; toast(OFFH[oh.k].low, '#f3c98a'); sfx('hit'); } }
function hurtPlayer(amount, el, src, o) {
  o = o || {}; const pl = G.pl, st = G.st;
  if (pl.dead || pl.inv > 0 || (src && src.truce)) return;   // 3.12: a holding boss does no harm
  pl.ooc = 0;
  if (!o.dot) bossSlainShown(src, G.slain = src ? (src.named ? src.name.charAt(0).toLowerCase() + src.name.slice(1) : src.boss || src.mini ? src.name : (/^[aeiou]/i.test(src.name) ? 'an ' : 'a ') + src.name.toLowerCase()) : (o.by || 'a blast'));
  if (!o.dot && !o.aoe) {
    if (chance(st.dodge / 100)) { num(pl.x, pl.y, 'Dodge', '#8fdc4a'); snd('h.dodge'); return; }
    if (st.block && chance(st.block / 100)) {
      num(pl.x, pl.y, 'Block', '#aab0b8'); sfx('block');
      if (st.oh && st.oh.k === 'shield') { if (st.oh.kept && src && !src.dead && !src.boss) { src.stun = Math.max(src.stun || 0, 0.7); light(pl.x, pl.y, 2.2, '#fff3d0', 0.25); } offWear(); }
      if (st.pw.briar) { ring(pl.x, pl.y, 2.2, '#8fdc4a'); aoe(pl.x, pl.y, 2.2, t => playerHit(t, 1.2, { noProc: 1 })); }
      return;
    }
  }
  if (!o.dot && famMiss(src)) { num(pl.x, pl.y, 'Miss', '#cfc8e8'); return; }   // 3.15: the crow's Eye-pecker
  if (!o.dot && famGuard(amount, el, src, o)) return;   // 3.15: the Hound familiar takes the blow (was the companion off-hand)
  let dmg = amount;
  // vambraces turn a blow: half damage, and a strike back
  if (!o.dot && !o.aoe && st.oh && st.oh.k === 'bracer' && chance(1 / 7)) { dmg *= 0.5; num(pl.x, pl.y, 'Turned', '#c9d2dc'); sfx('block'); if (src && !src.dead && dist(pl.x, pl.y, src.x, src.y) < 2.6) { G.fx.push({ k: 'impact', x: src.x, y: src.y, r: 0.4, n: 5, col: '#fff', t: 0, dur: 0.2 }); playerHit(src, st.oh.kept ? 1.6 : 0.8, { noProc: 1 }); } offWear(); }
  if (el === 'phys') { const wc = buffOn('warcry'); dmg *= 1 - armorDR(st.armor * (wc ? 1 + wc.v.armor : 1), G.floor); }
  else dmg *= (1 - st.res[el] / 100) * (1 - 0.35 * armorDR(st.armor, G.floor));
  if (st.tal.thick) dmg *= 0.85; if (st.tal.quickstep) dmg *= 1.1; if (st.tal.retaliate) dmg *= 1.1; if (st.tal.conqueror) dmg *= 1.15;
  if (buffOn('guard')) dmg *= 0.5;
  if (st.melee) dmg *= 0.85;
  if (buffOn('rime')) dmg *= 0.6;
  const isk = buffOn('ironskin'); if (isk) { dmg *= 0.7; if (st.pw.thornhide && src && !src.dead && !o.dot && !o.aoe && !(src.thornT > G.time)) { src.thornT = G.time + 0.3; const T = src; later(0.01, () => { if (!T.dead) { G.fx.push({ k: 'impact', x: T.x, y: T.y, r: 0.4, n: 5, col: '#c9d2dc', t: 0, dur: 0.2 }); playerHit(T, 1, { noProc: 1, thorn: 1 }); } }); } }
  if (G.allies.length) { if (rank('soulbind') && G.allies.some(a => !a.dead)) dmg *= 1 - rank('soulbind') * 0.04; if (G.allies.some(a => !a.dead && a.bulwark)) dmg *= 0.8; }
  dmg = Math.max(1, dmg * boonTake()) + (o.raw || 0);
  dmg = famBlow(dmg, src, o); if (dmg <= 0) return;   // 3.15: the familiar's share (tough, loyal, the beetle's shell, the fox's fire)
  if (st.pw.soulbond && !o.raw) { const g = G.allies.find(a => !a.dead && a.kind === 'golem'); if (g) { hurtAlly(g, dmg * 0.4 / (g.bulwark ? 0.5 : 1) * (st.pw.overseer ? 2 : 1)); dmg *= 0.6; } }
  if (st.pw.manashield && pl.mp > 1 && !o.raw) { const take = dmg * 0.4, cost = take * st.maxMp / st.maxHp * 1.5, k = Math.min(1, pl.mp / cost); pl.mp -= cost * k; dmg -= take * k; if (!o.dot) fxPush({ k: 'ring', x: pl.x, y: pl.y, r: 0.9, col: '#6f9bff', dur: 0.25 }); }
  if (st.oh && st.oh.k === 'ward' && pl.ward > 0 && !o.raw) { const take = Math.min(pl.ward, dmg); pl.ward -= take; dmg -= take; pl.wardHit = G.time; if (pl.ward <= 0.5) { pl.ward = 0; sfx('boom'); ring(pl.x, pl.y, 2.6, ELCOL.cold, 0.35); if (st.oh.kept) aoe(pl.x, pl.y, 2.6, t => { playerHit(t, 1.5, { noProc: 1, school: 'sorcery' }); t.chillT = Math.max(t.chillT || 0, 2.5); }); offWear(); } if (dmg <= 0) { num(pl.x, pl.y, 'Warded', '#9fd8ff'); return; } }
  pl.hp -= dmg; logHurt(dmg / st.maxHp, src, o); if (st.tal.retaliate && !o.dot) pl.retT = 3;
  if (pl.hp <= 0 && !G.tut && famRescue()) { if (!o.dot) { pl.flash = 0.15; sfx('hurt'); } return; }   // 3.15: the Bone Cat, the Bell That Rang Once
  if (pl.hp <= 0 && st.tal.undying && !pl.undyingUsed && !G.tut) { pl.undyingUsed = true; pl.hp = st.maxHp * 0.3; pl.inv = 1.5; ring(pl.x, pl.y, 3, '#fff3b0', 0.7); parts(pl.x, pl.y, 30, '#fff3b0', 6); banner('Undying', 'You refuse the blow'); sfx('level'); }
  if (!o.dot) {
    pl.flash = 0.15; G.shake = Math.max(G.shake, 0.12); sfx('hurt'); flairHurt(dmg / st.maxHp, el, src);
    num(pl.x, pl.y, Math.round(dmg), '#ff5a4a');
    if (el === 'cold') pl.chillT = 2;
    if (el === 'fire') { pl.burnD = dmg * 0.12; pl.burnT = 2; }
    if (el === 'pois') { pl.poisD = Math.max(pl.poisD, dmg * 0.15); pl.poisT = 3; }
    if (src && !src.dead) {
      if (src.mods.includes('vamp')) src.hp = Math.min(src.maxHp, src.hp + src.maxHp * 0.08);
      if (st.thorns && !o.ranged) damageEnemy(src, { phys: st.thorns }, { thorn: 1 });
      if (st.pw.frostheart && pl.frostCd <= 0 && !src.dead) { src.freezeT = Math.max(src.freezeT, src.boss ? 0.5 : 1.5); pl.frostCd = 4; ring(pl.x, pl.y, 1.2, ELCOL.cold); }
    }
  }
  if (pl.hp <= 0 && G.tut) { pl.hp = st.maxHp; pl.inv = 1.5; pl.poisT = pl.burnT = 0; ring(pl.x, pl.y, 2.5, '#fff3b0', 0.6); toast('The fire holds you. Stand and try again.', '#f3c98a', 6500); return; }
  if (pl.hp <= 0) {
    if (st.pw.second && pl.secondCd <= 0) { pl.hp = st.maxHp * 0.4; pl.secondCd = 90; pl.inv = 1.5; ring(pl.x, pl.y, 3, '#fff3b0', 0.6); banner('Second Wind', ''); sfx('level'); }
    else die();
  }
}
function die() {
  const pl = G.pl; pl.dead = true; pl.hp = 0; G.mode = 'dead'; G.allies = []; logDeath();
  if (P.hc) {
    sfx('die');
    try { const g = JSON.parse(localStorage.getItem('emberdeep.graves') || '[]'); g.unshift({ o: P.origin, l: P.level, p: P.pg.lvl, f: G.rift ? (G.rift.daily ? 'the daily trial' : 'rift ' + G.rift.L) : 'floor ' + G.floor }); localStorage.setItem('emberdeep.graves', JSON.stringify(g.slice(0, 5))); localStorage.removeItem(SAVE_KEY); } catch (e) { /* storage optional */ }
    if (cloud.doc) cloud.doc.delete().catch(() => { });
    hollowAtDeath((P.deaths | 0) + 1, 0);   // 3.9: the Hollow speaks before the hero is gone; nothing is saved
    P.dead = true; showDeath(0, true); return;
  }
  const lost = Math.floor(P.gold * 0.1); P.gold -= lost; P.deaths++; rcDeath(lost); storyDeath(); hollowAtDeath(P.deaths, lost);
  sfx('die'); saveLocal(); showDeath(lost);
}

/* ---- skills ---- */
function nearestEnemy(maxD, needVis, skipStill) {
  const pl = G.pl; let best = null, bd = maxD;
  for (const e of G.ens) { if (e.dead || e.ice || (skipStill && e.stillK && !e.aggro)) continue;   /* 3.12: the auto-strike leaves the still ones be; a held Strike does not */ const d = dist(pl.x, pl.y, e.x, e.y) - e.r; if (d < bd && (!needVis || visAt(e.x, e.y) || los(pl.x, pl.y, e.x, e.y))) { bd = d; best = e; } }
  return best;
}
function aimDir(maxD) { const pl = G.pl, e = nearestEnemy(maxD || 8, true); if (e) { pl.dir = Math.atan2(e.y - pl.y, e.x - pl.x); pl.face = e.x < pl.x ? -1 : 1; } return e; }
function rn(id) { const r = P.runes ? P.runes[id] : null; return r !== undefined && r !== null && RUNES[id] && RUNES[id][r] && rank(id) >= 1 && opened('runes') ? RUNES[id][r][0] : null; }
function skillCost(id) { if (id === 'leap' && rn('leap') === 'bound') return 0; if (G.pl && typeof famFree === 'function' && famFree(id)) return 0; const t = G.st.tal; return Math.round(SKILLS[id].cost * (G.st.pw.crown ? 0.7 : 1) * (t.flow ? 0.6 : 1) * (t.brute ? 1.2 : 1) * (t.relentless ? 1.25 : 1) * (t.soulfire ? 1.25 : 1) * (G.pl && typeof famHalfCost === 'function' ? 1 - famHalfCost(id) : 1)); }
function skillCd(id) { return SKILLS[id].cd * (1 - G.st.cdr / 100) * (G.st.tal.flow ? 1.15 : 1) * (id === 'leap' && rn('leap') === 'bound' ? 0.6 : 1); }
function dropTrap(x, y, r, R, cm) { G.zones.push({ k: 'trap', x, y, r: 1.3, t: 0, delay: 0.3, r2: 2.1, coeff: (0.5 + r * 0.12) * (cm || 1), lure: R === 'lure', conv: R === 'frost' ? 'cold' : 'pois', freeze: R === 'frost' ? 2 : 0, col: R === 'frost' ? ELCOL.cold : ELCOL.pois }); }
function pzone(x, y, r, dur, coeff, school, conv, col) { G.zones.push({ k: 'cloud', x, y, r, t: 0, dur, tick: 0.25, coeff, school, conv, col }); }
/* ---- skill shapes shared by skills, runes, powers and sets ---- */
function ghostPuff(a) { parts(a.x, a.y, 6, '#a878e8', 3); G.fx.push({ k: 'ghost', x: a.x, y: a.y, t: 0, dur: 0.25 }); }
function cleaveSwing(r, R, cm) {
  const pl = G.pl, st = G.st, rg = Math.max(st.proj ? 1.6 : st.range, 1.6) + 0.5, arc = R === 'round' ? 6.5 : 3.6;
  G.fx.push({ k: 'arc', x: pl.x, y: pl.y, dir: pl.dir, arc, r: rg, t: 0, dur: 0.22, col: '#ffd9a0' });
  meleeArc(rg, arc, e => { const d = playerHit(e, 1.8 + r * 0.25, { school: 'might', kb: 0.35, sk: 'cleave', cm }); if (R === 'rend' && !e.dead) { e.bleedD = Math.max(e.bleedD, d * 0.25); e.bleedT = 4; } });
  if (R === 'wave') G.projs.push({ x: pl.x, y: pl.y, vx: Math.cos(pl.dir) * 9, vy: Math.sin(pl.dir) * 9, r: 0.45, life: 0.6, own: 'p', col: '#ffd9a0', big: 1, pierce: 1, hit: e => playerHit(e, 1.2, { school: 'might', cm }) });
  sfx('swing');
}
function knivesOut(r, R, cm) {
  const pl = G.pl;
  for (let i = 0; i < 12; i++) { const a = R === 'cone' ? pl.dir + (i - 5.5) * 0.07 : i / 12 * 6.283, v = R === 'cone' ? 10 + (i % 3) : 10; G.projs.push({ x: pl.x, y: pl.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 0.16, life: R === 'cone' ? 0.8 : R === 'return' ? 1 : 0.65, back: R === 'return' ? 0.5 : 0, own: 'p', col: '#cfe8c0', pierce: R === 'pierce' || R === 'return' ? 1 : 0, hit: e => playerHit(e, 0.6 + r * 0.12, { school: 'finesse', addPois: 0.3, cm }) }); }
  sfx('swing');
}
// a fireball from (x, y) at angle a that bursts for coeff c. o: R (the rune), split (Cinderwake), small, nos (a split piece: does not split again)
function fireBolt(x, y, a, c, o) {
  o = o || {}; const st = G.st, rad = o.small ? 1.2 : 1.7; let done = false;
  const boom = (bx, by, hitE) => {
    if (done) return; done = true; ring(bx, by, rad, ELCOL.fire); parts(bx, by, o.small ? 6 : 12, ELCOL.fire, 5); sfx('boom'); let kill = null; const struck = new Set();
    aoe(bx, by, rad, e => { struck.add(e); playerHit(e, c, { school: 'sorcery', conv: 'fire' }); if (e.dead && !kill) kill = e; });
    if (o.R === 'napalm') pzone(bx, by, 1.5, 4, 0.35, 'sorcery', 'fire', ELCOL.fire);
    if (o.split) { const a0 = rnd(6.28); for (let i = 0; i < 3; i++) { const qx = bx + Math.cos(a0 + i * 2.094) * 1.7, qy = by + Math.sin(a0 + i * 2.094) * 1.7; later(0.12 + i * 0.07, () => { if (G.mode !== 'dungeon') return; ring(qx, qy, 1.3, ELCOL.fire, 0.25); burst('ember', qx, qy, 8, ['#ff7a2f', '#ffd23a'], 4); aoe(qx, qy, 1.3, e => playerHit(e, c * 0.5, { school: 'sorcery', conv: 'fire', noProc: 1 })); }); } }
    if (st.pw.splitfire && kill && !o.nos) { const a0 = rnd(6.28); num(bx, by - 0.6, 'Split', '#ff7a2f'); for (let i = 0; i < 3; i++) fireBolt(bx, by, a0 + i * 2.094, c * 0.5, { small: 1, nos: 1 }); }
    if (o.R === 'bounce' && !o.nos) { let nb = null, bd = 5; for (const t of G.ens) { if (t.dead || struck.has(t)) continue; const d = dist(bx, by, t.x, t.y); if (d < bd && los(bx, by, t.x, t.y)) { bd = d; nb = t; } } if (nb) fireBolt(bx, by, Math.atan2(nb.y - by, nb.x - bx), c * 0.7, { nos: 1 }); }
  };
  G.projs.push({ x, y, vx: Math.cos(a) * 11, vy: Math.sin(a) * 11, r: o.small ? 0.17 : 0.24, life: o.small ? 0.5 : 1.1, own: 'p', col: ELCOL.fire, big: o.small ? 0 : 1, hit: e => boom(e.x, e.y, e), wall: boom, end: boom });
}
function novaAt(x, y, r, cm) {
  ring(x, y, 3.3, ELCOL.cold, 0.45); parts(x, y, 24, ELCOL.cold, 7); sfx('ice');
  aoe(x, y, 3.3, e => playerHit(e, 1.3 + r * 0.25, { school: 'sorcery', conv: 'cold', freeze: 1.5 + r * 0.2, cm }));
}
// Chain Lightning from a point. Conductor's Ring lets it pass through minions (they are charged for 5s) without using up a jump.
function chainFrom(x0, y0, r, R, cm, first) {
  const pl = G.pl, st = G.st; let e = first || null;
  if (!e) { let bd = 7; for (const t of G.ens) { if (t.dead || t.ice) continue; const d = dist(x0, y0, t.x, t.y) - t.r; if (d < bd && los(x0, y0, t.x, t.y)) { bd = d; e = t; } } }
  if (!e) return false;
  const c = (1.2 + r * 0.22) * (cm || 1);
  if (R === 'web') { const pts = []; for (const t of G.ens.slice()) if (!t.dead && dist(x0, y0, t.x, t.y) < 4.5 + t.r && los(x0, y0, t.x, t.y)) { G.fx.push({ k: 'bolt', pts: [[x0, y0], [t.x, t.y]], t: 0, dur: 0.25, col: ELCOL.light }); playerHit(t, c * 0.7, { school: 'sorcery', conv: 'light' }); pts.push(t); if (R === 'conduit') pl.mp = Math.min(st.maxMp, pl.mp + 4); } sfx('zap'); return true; }
  const hit = new Set(), pts = [[x0, y0]], seenA = new Set(); let n = 3 + r, j = 0, cx = x0, cy = y0;
  const viaMinion = () => { if (!st.pw.conductor) return; let a = null, bd = 4.5; for (const m of G.allies) { if (m.dead || seenA.has(m)) continue; const d = dist(cx, cy, m.x, m.y); if (d < bd) { bd = d; a = m; } } if (a) { seenA.add(a); a.charge = G.time + 5; pts.push([a.x, a.y]); ring(a.x, a.y, 0.7, ELCOL.light, 0.3); cx = a.x; cy = a.y; } };
  while (e && n-- > 0) {
    const again = hit.has(e); hit.add(e); pts.push([e.x + (again ? rnd(-0.3, 0.3) : 0), e.y + (again ? rnd(-0.3, 0.3) : 0)]); cx = e.x; cy = e.y; const cur = e;
    playerHit(e, c * (R === 'overload' ? Math.pow(1.15, j) : 1) * (again ? 0.6 : 1), { school: 'sorcery', conv: 'light', noProc: again ? 1 : 0 }); j++;
    if (R === 'conduit') pl.mp = Math.min(st.maxMp, pl.mp + 4);
    viaMinion();
    let nb = null, bd = 4.5; for (const t of G.ens) { if (t.dead || hit.has(t)) continue; const d = dist(cx, cy, t.x, t.y); if (d < bd && los(cx, cy, t.x, t.y)) { bd = d; nb = t; } }
    if (!nb && st.pw.arcloop) { let b2 = 4.5; for (const t of hit) { if (t.dead || t === cur) continue; const d = dist(cx, cy, t.x, t.y); if (d < b2) { b2 = d; nb = t; } } if (!nb && !cur.dead) nb = cur; }
    e = nb;
  }
  G.fx.push({ k: 'bolt', pts, t: 0, dur: 0.25, col: ELCOL.light }); sfx('zap'); return true;
}
// what powers and sets add after any skill is cast
function castAfter(id, R, cm) {
  const pl = G.pl, st = G.st, pw = st.pw;
  const el = id === 'fireball' ? 'fire' : id === 'meteor' ? (R === 'comet' ? 'cold' : 'fire') : id === 'nova' ? 'cold' : id === 'chain' ? 'light' : null;
  if (el) pl.lastEl = el;
  if (pw.set2_pyre && (el === 'fire' || (id === 'whirl' && R === 'pyre') || (id === 'dash' && R === 'trail'))) { setBuff('ironskin', 4); ring(pl.x, pl.y, 1, '#c9d2dc', 0.3); }
  if (pw.set_pyre && id === 'whirl') fireRing(cm);
  if (pw.set_archon && el) for (const a of G.allies) { if (a.dead || a.pet) continue; const x = a.x, y = a.y; ring(x, y, 1.6, ELCOL[el], 0.3); aoe(x, y, 1.6, e => playerHit(e, 0.8 * allyM(), { school: 'conjure', conv: el, freeze: el === 'cold' ? 1 : 0, noProc: 1, minion: 1 })); }
}
function fireRing(cm) { const pl = G.pl, c = (2 + Math.max(1, rank('fireball')) * 0.35) * 0.5 * (cm || 1); for (let i = 0; i < 8; i++) fireBolt(pl.x, pl.y, i / 8 * 6.283, c, { small: 1, nos: 1 }); }
// the hero rolled: what powers and sets do with it
function rollAfter() {
  const pl = G.pl, st = G.st, pw = st.pw;
  if (pw.set2_fool) setBuff('storm', 3, 0.3);
  if (pw.set_fool && !(pl.sdT > G.time)) { pl.sdT = G.time + 0.5; chainFrom(pl.x, pl.y, Math.max(1, rank('chain')), null, 1); }
  if (pw.echoroll && pl.lastSk && !(pl.echoT > G.time) && rank(pl.lastSk)) { pl.echoT = G.time + 2; const id = pl.lastSk; later(0.15, () => { if (G.mode === 'dungeon' && !G.pl.dead && castSkill(id, 0.5)) num(G.pl.x, G.pl.y - 0.6, 'Echo', '#b46cff'); }); }
}
function castSkill(id, free) {
  const pl = G.pl, st = G.st, sk = SKILLS[id], r = rank(id) ? rank(id) + boonRank(id) : 0;
  if (!sk || !r || pl.dead || pl.leap) return false;
  if (id === 'whirl' && st.pw.cyclone && pl.whirl > 0 && !free) { if (pl.whirlOn > G.time - 0.4) return false; pl.whirl = 0; return true; }
  const lifeCost = st.pw.bloodprice || buffOn('emberpact') ? Math.ceil(skillCost(id) * 0.004 * st.maxHp) : 0, cm = free > 0 && free < 1 ? free : 1;
  if (!free) {
    if ((pl.cds[id] || 0) > 0) return false;
    if (lifeCost) { if (pl.hp <= lifeCost + 1) { if (!(pl.oomT > G.time)) { pl.oomT = G.time + 0.8; num(pl.x, pl.y, 'Too weak', '#ff5a4a'); } return false; } }
    else if (pl.mp < skillCost(id)) { if (!(pl.oomT > G.time)) { pl.oomT = G.time + 0.8; num(pl.x, pl.y, 'No mana', '#6f9bff'); } return false; }
  }
  const S_ = sk.school, R = rn(id), moving = Math.hypot(input.mx, input.my) > 0.3;
  let ok = true; pl.reap = 0;
  SNDS.mute = 1;   // 3.16.1: the skill's own row plays instead of the older shared calls (sndSkill, below)
  try {
  switch (id) {
    case 'cleave': {
      aimDir(3); cleaveSwing(r, R, cm); break;
    }
    case 'leap': {
      const e = aimDir(6); let tx, ty;
      if (e && !moving) { tx = e.x; ty = e.y; } else { const a = moving ? Math.atan2(input.my, input.mx) : pl.dir; tx = pl.x + Math.cos(a) * 4.5; ty = pl.y + Math.sin(a) * 4.5; }
      let lx = pl.x, ly = pl.y; const n = Math.ceil(dist(pl.x, pl.y, tx, ty) * 4);
      for (let i = 1; i <= n; i++) { const x = pl.x + (tx - pl.x) * i / n, y = pl.y + (ty - pl.y) * i / n; if (freeAt(x, y, pl.r)) { lx = x; ly = y; } else if (solid(x, y)) break; }
      pl.leap = { sx: pl.x, sy: pl.y, tx: lx, ty: ly, t: 0, dur: 0.32, r, R, cm }; pl.inv = Math.max(pl.inv, 0.4); sfx('swing'); break;
    }
    case 'warcry': {
      if (R === 'pull') for (const e of G.ens) if (!e.dead && dist(pl.x, pl.y, e.x, e.y) < 5.5 + e.r && dist(pl.x, pl.y, e.x, e.y) > 3.2 + e.r && !e.boss && !e.fixed) { e.aggro = true; const a = Math.atan2(e.y - pl.y, e.x - pl.x); for (let i = 0; i < 12 && dist(pl.x, pl.y, e.x, e.y) > 1.2; i++) moveEnt(e, -Math.cos(a) * 0.25, -Math.sin(a) * 0.25); }
      setBuff('warcry', 8, { dmg: 0.25 + r * 0.05, armor: 0.3 + r * 0.1 }); ring(pl.x, pl.y, 3.2, '#ff8b2b', 0.4); sfx('cry');
      if (R === 'rally') { heal(st.maxHp * 0.3); parts(pl.x, pl.y, 14, '#8fdc4a', 4); }
      if (st.pw.set2_grave) for (const a of G.allies) if (!a.dead) { a.hp = a.maxHp; ring(a.x, a.y, 0.9, '#ff8b2b'); }
      if (st.pw.warhorn && !G.allies.some(a => !a.dead && !a.pet)) for (let i = 0; i < 2; i++) { const q = freeSpotNear(pl.x, pl.y, 0.8, 1.6); summonAlly('wolf', q[0], q[1], { coeff: 0.4 + Math.max(1, rank('wolf')) * 0.07, life: 12, inv: true }); }
      for (const e of G.ens) if (!e.dead && dist(pl.x, pl.y, e.x, e.y) < 3.2 + e.r) {
        e.aggro = true;
        if (R === 'dread') { e.shockT = 6; e.chillT = Math.max(e.chillT, e.boss ? 3 : 6); }
        if (e.boss) continue;
        const a = Math.atan2(e.y - pl.y, e.x - pl.x), dd = dist(pl.x, pl.y, e.x, e.y); if (R === 'pull') { for (let i = 0; i < 6 && dist(pl.x, pl.y, e.x, e.y) > 0.9; i++) moveEnt(e, -Math.cos(a) * 0.25, -Math.sin(a) * 0.25); } else for (let i = 0; i < 6; i++) moveEnt(e, Math.cos(a) * 0.25, Math.sin(a) * 0.25); e.stunT = Math.max(e.stunT, 0.5);
      }
      break;
    }
    case 'whirl': pl.whirl = 3; pl.whirlT = 0; pl.whirlR = r; pl.whirlOn = G.time; pl.whirlM = cm; pl.cwT = 0.25; pl.pyreT = 0; if (st.pw.thornhide) setBuff('ironskin', 4); break;
    case 'dash': {
      const a = moving ? Math.atan2(input.my, input.mx) : (aimDir(5), pl.dir), sx = pl.x, sy = pl.y;
      const go = (a, n) => { const hit = new Set(), x0 = pl.x, y0 = pl.y; for (let i = 0; i < n; i++) {
        const nx = pl.x + Math.cos(a) * 0.25, ny = pl.y + Math.sin(a) * 0.25; if (!freeAt(nx, ny, pl.r * 0.8)) break; pl.x = nx; pl.y = ny;
        for (const e of G.ens) if (!e.dead && !hit.has(e) && dist(pl.x, pl.y, e.x, e.y) < 0.9 + e.r) hit.add(e);
        if (i % 3 === 0) { G.fx.push({ k: 'ghost', x: pl.x, y: pl.y, t: 0, dur: 0.3 }); if (R === 'trail') pzone(pl.x, pl.y, 0.85, 3, 0.4 * cm, S_, 'fire', ELCOL.fire); }
      } hit.forEach(e => playerHit(e, 1.2 + r * 0.25, { school: S_, cm })); breakProps((x0 + pl.x) / 2, (y0 + pl.y) / 2, 2); return hit; };
      const h1 = go(a, 18);
      if (R === 'double') { const t = nearestEnemy(5, true); if (t) { const a2 = Math.atan2(t.y - pl.y, t.x - pl.x), n2 = Math.min(18, Math.ceil((dist(pl.x, pl.y, t.x, t.y) + 1.2) / 0.25)); go(a2, n2); } }
      if (st.pw.set2_blood) { const t = nearestEnemy(3, true); if (t) pl.dir = Math.atan2(t.y - pl.y, t.x - pl.x); cleaveSwing(Math.max(1, rank('cleave')), rn('cleave'), cm); }
      if (st.pw.set2_night) for (const m of G.allies) { if (m.dead || m.pet) continue; const q = freeSpotNear(pl.x, pl.y, 0.6, 1.4); m.x = q[0]; m.y = q[1]; ghostPuff(m); const t = nearestEnemy(3.5, true); if (t) { m.lunge = 0.2; m.lx = t.x; m.ly = t.y; allyAttack(m, t); } }
      if (R === 'backstab') setBuff('backstab', 3);
      if (st.pw.recall && !free) { const ex = pl.x, ey = pl.y, cf = 1.2 + r * 0.25, mp = G.map; later(0.9, () => { const q = G.pl; if (!q || q.dead || G.mode !== 'dungeon' || G.map !== mp || q.leap || !freeAt(sx, sy, q.r * 0.8)) return; const fx0 = q.x, fy0 = q.y, L = dist(fx0, fy0, sx, sy), n = Math.max(1, Math.ceil(L / 0.3)), seen = new Set(); for (let i = 0; i <= n; i++) { const x = fx0 + (sx - fx0) * i / n, y = fy0 + (sy - fy0) * i / n; if (i % 3 === 0) G.fx.push({ k: 'ghost', x, y, t: 0, dur: 0.3 }); for (const e of G.ens) if (!e.dead && !seen.has(e) && dist(x, y, e.x, e.y) < 0.9 + e.r) seen.add(e); } q.x = sx; q.y = sy; q.inv = Math.max(q.inv, 0.3); seen.forEach(e => playerHit(e, cf, { school: 'finesse' })); ring(sx, sy, 1, '#cfe8c0', 0.25); sfx('dash'); updateVis(); }); }
      pl.inv = Math.max(pl.inv, 0.35); pl.dir = a; if (Math.cos(a)) pl.face = Math.cos(a) < 0 ? -1 : 1; sfx('dash'); updateVis(); break;
    }
    case 'knives': {
      if (st.pw.orbit) { setBuff('orbit', 5, 0.6 + r * 0.12); ring(pl.x, pl.y, 1.9, '#cfe8c0', 0.3); sfx('swing'); break; }
      if (R === 'cone') aimDir(8);
      knivesOut(r, R, cm); break;
    }
    case 'flurry': setBuff('flurry', 5, 0.5 + r * 0.1); if (R === 'rush') setBuff('rush', 5); if (R === 'tempest') setBuff('tempest', 5); if (R === 'round') setBuff('round', 5); ring(pl.x, pl.y, 1.5, '#8fdc4a'); sfx('cry'); break;
    case 'trap': {
      const mk = (x, y) => dropTrap(x, y, r, R, cm);
      mk(pl.x, pl.y);
      if (R === 'cluster') for (let i = 0; i < 2; i++) { const q = freeSpotNear(pl.x, pl.y, 1.6, 2.6); mk(q[0], q[1]); }
      sfx('pick'); break;
    }
    case 'fireball': {
      aimDir(6.5); const k = R === 'volley' ? 0.6 : 1;
      for (const off of (R === 'volley' ? [-0.22, 0, 0.22] : [0])) fireBolt(pl.x, pl.y, pl.dir + off, (2 + r * 0.35) * k * cm, { R, split: st.pw.split });
      sfx('cast'); break;
    }
    case 'nova':
      { const t = R === 'aim' ? aimDir(7) : null; novaAt(t ? t.x : pl.x, t ? t.y : pl.y, r, cm); }
      if (R === 'rime') setBuff('rime', 4);
      break;
    case 'chain': {
      if (!chainFrom(pl.x, pl.y, r, R, cm)) ok = false; break;
    }
    case 'meteor': {
      const e = aimDir(8); const x = e ? e.x : pl.x + Math.cos(pl.dir) * 3, y = e ? e.y : pl.y + Math.sin(pl.dir) * 3, c = (4.5 + r * 0.8) * cm;
      if (R === 'shower') for (let i = 0; i < 3; i++) G.zones.push({ k: 'meteor', x: x + (i ? rnd(-1.6, 1.6) : 0), y: y + (i ? rnd(-1.6, 1.6) : 0), r: 1.8, t: 0, delay: 0.8 + i * 0.3, coeff: c * 0.45, col: ELCOL.fire });
      else G.zones.push({ k: 'meteor', x, y, r: 2.5, t: 0, delay: 1, coeff: c, conv: R === 'comet' ? 'cold' : 'fire', freeze: R === 'comet' ? 2 : 0, col: R === 'comet' ? ELCOL.cold : ELCOL.fire, follow: R === 'follow' && e ? e : null });
      sfx('cast'); break;
    }
    case 'raise': {
      const kind = R === 'brute' ? 'brute' : 'skel', max = R === 'brute' ? 1 + Math.floor(r / 5) : 2 + Math.floor(r / 2), mine = G.allies.filter(a => !a.dead && a.kind === kind && !a.risen);
      if (mine.length >= max) { mine.sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp); mine[0].dead = true; parts(mine[0].x, mine[0].y, 6, '#9fe0d0'); }
      const q = freeSpotNear(pl.x, pl.y, 0.8, 1.6), bm = R === 'brute' ? 2.2 : 1; summonAlly(kind, q[0], q[1], { coeff: (0.45 + r * 0.07) * bm * cm, hpM: 0.5 * bm, ranged: R === 'archer', burst: R === 'burst' }); sfx('cast'); break;
    }
    case 'wolf': if (st.pw.alpha) for (const a of G.allies) if (a.kind === 'wolf' && !a.dead) { a.dead = true; parts(a.x, a.y, 6, '#8fd8f0'); }
      for (let i = 0; i < (R === 'pack' ? 3 : 2); i++) { const q = freeSpotNear(pl.x, pl.y, 0.8, 1.6); summonAlly('wolf', q[0], q[1], st.pw.alpha ? { coeff: (0.4 + r * 0.07) * cm, hpM: 0.7, conv: R === 'frost' ? 'cold' : null, maul: R === 'maul' } : { coeff: (0.4 + r * 0.07) * cm, life: 12, inv: true, conv: R === 'frost' ? 'cold' : null, maul: R === 'maul' }); } sfx('growl'); break;
    case 'golem': {
      for (const a of G.allies) if (a.kind === 'golem') a.dead = true;
      const t = R === 'drop' ? aimDir(7) : null, q = t ? freeSpotNear(t.x, t.y, 0.2, 1.2) : freeSpotNear(pl.x, pl.y, 0.9, 1.6), g = summonAlly('golem', q[0], q[1], { coeff: (1.1 + r * 0.2) * cm, hpM: 1.3 + r * 0.2, taunt: true, slam: true, magma: R === 'magma', bulwark: R === 'bulwark' }); G.shake = 0.15; sfx('boom');
      if (t) { fxPush({ k: 'pillar', x: q[0], y: q[1], col: '#cfc8b0', dur: 0.5, w: 0.9 }); G.shake = 0.3; allyAttack(g, t); } break;
    }
    case 'pact': {
      const live = G.allies.filter(a => !a.dead); if (!live.length) { if (!(pl.oomT > G.time)) { pl.oomT = G.time + 0.8; num(pl.x, pl.y, 'No minions', '#a878e8'); } ok = false; break; }
      const pd = st.pw.sacrifice ? 12 : 6;
      setBuff('pact', pd, 0.4 + r * 0.1); if (R === 'feast') setBuff('feast', pd); sfx('cry'); if (st.pw.emberpact) { setBuff('emberpact', 6); ring(pl.x, pl.y, 1.6, ELCOL.fire, 0.4); }
      if (R === 'charge') { const t = nearestEnemy(8, true); if (t) for (const a of live) { if (a.pet) continue; const q = freeSpotNear(t.x, t.y, t.r + 0.4, t.r + 1.2); a.x = q[0]; a.y = q[1]; a.tgt = t; a.cd = 0; ghostPuff(a); } }
      if (st.pw.sacrifice) { const v = live.slice().sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0], x = v.x, y = v.y; v.burst = false; killAlly(v); ring(x, y, 2.6, '#a878e8', 0.4); fxPush({ k: 'pillar', x, y, col: '#a878e8', dur: 0.6, w: 0.8 }); sfx('boom'); G.shake = Math.max(G.shake, 0.2); aoe(x, y, 2.6, e => playerHit(e, 5 * allyM() * cm, { school: S_, noProc: 1, minion: 1 })); }
      for (const a of live) { if (a.dead) continue; a.hp = Math.min(a.maxHp, a.hp + a.maxHp * 0.5); ring(a.x, a.y, 0.9, '#a878e8'); if (R === 'nova') { ring(a.x, a.y, 1.8, '#a878e8'); aoe(a.x, a.y, 1.8, e => playerHit(e, allyM() * cm, { school: S_, noProc: 1, minion: 1 })); } }
      break;
    }
    default: ok = false;
  }
  } finally { SNDS.mute = 0; }
  if (!ok) return false;
  sndSkill(id);
  if (!free) famHootUse();
  castAfter(id, R, cm);
  if (!free) {
    pl.lastSk = id;
    { if (lifeCost) { pl.hp -= lifeCost; num(pl.x, pl.y - 0.2, '-' + lifeCost, '#c8352f'); } else { const c0 = skillCost(id); pl.mp -= c0; if (st.oh && st.oh.k === 'tome') { if (st.oh.kept) pl.mp = Math.min(st.maxMp, pl.mp + c0 / 6); offWear(); } } }
    if (pl.souls > 0) { setBuff('souls', 5, pl.souls * 0.12); num(pl.x, pl.y - 0.7, pl.souls + ' souls', '#a878e8', true); ring(pl.x, pl.y, 1.6, '#a878e8', 0.4); pl.souls = 0; }
    pl.castN = (pl.castN || 0) + 1;
    if (st.pw.starfall && pl.castN % 5 === 0) { const t = nearestEnemy(8, true); if (t) { G.zones.push({ k: 'meteor', x: t.x, y: t.y, r: 2.5, t: 0, delay: 1, coeff: 4.5 + Math.max(1, rank('meteor')) * 0.8, conv: 'fire', col: ELCOL.fire }); num(pl.x, pl.y - 0.7, 'Starfall', '#ff7a2f', true); } else pl.castN--; }
    pl.cds[id] = skillCd(id); famCast(id, R);   // 3.15: the owl's hoot spent, conduit, might
    if (id === 'cleave' && pl.reap) { pl.cds.cleave = 0.15; if (lifeCost) pl.hp = Math.min(st.maxHp, pl.hp + lifeCost); else pl.mp = Math.min(st.maxMp, pl.mp + skillCost(id)); num(pl.x, pl.y - 0.6, 'Reap', '#ffd9a0'); }
    if (st.pw.echo && chance(0.25)) later(0.4, () => { if (!G.pl.dead) { num(G.pl.x, G.pl.y - 0.3, 'Echo', '#b46cff'); castSkill(id, true); } });
  }
  pl.actT = 0.5; if (G.tut) G.tut.cast = true; flairCast(id); logCast(id);
  return true;
}
function meleeArc(range, arc, fn) {
  const pl = G.pl; let n = 0;
  for (const e of G.ens.slice()) {
    if (e.dead) continue;
    const d = dist(pl.x, pl.y, e.x, e.y) - e.r; if (d > range) continue;
    let da = Math.atan2(e.y - pl.y, e.x - pl.x) - pl.dir; da = Math.atan2(Math.sin(da), Math.cos(da));
    if (d < 0.5 || Math.abs(da) < arc / 2) { fn(e); n++; }
  }
  breakProps(pl.x + Math.cos(pl.dir) * range * 0.6, pl.y + Math.sin(pl.dir) * range * 0.6, range * 0.6, true);
  return n;
}
function evade() {
  const pl = G.pl; if (!pl || pl.dead || pl.leap || pl.roll || pl.rollCd > 0) return;
  let dx = input.mx, dy = input.my; const ml = Math.hypot(dx, dy);
  if (ml > 0.2) { dx /= ml; dy /= ml; }
  else { const e = nearestEnemy(4, true); if (e) { const d = dist(pl.x, pl.y, e.x, e.y) || 1; dx = (pl.x - e.x) / d; dy = (pl.y - e.y) / d; } else { dx = Math.cos(pl.dir); dy = Math.sin(pl.dir); } }
  if (G.tut) G.tut.rolled = true;
  logEv('rolls'); pl.roll = { dx, dy, t: 0, dur: 0.22 }; pl.rollCd = 1.1 * (G.st.tal.quickstep ? 0.5 : 1) * (G.st.tal.juggernaut ? 1.5 : 1); if (G.st.pw.wind) { if (!(pl.wind2 > G.time)) { pl.wind2 = G.time + 1.5; pl.rollCd = 0.3; } else pl.wind2 = 0; }
  if (G.st.pw.deathmark) pl.markArmed = true;
  rollAfter(); famRoll();
  if (G.st.pw.caltrops && !(pl.calCd > G.time)) { pl.calCd = G.time + 3; dropTrap(pl.x, pl.y, Math.max(1, rank('trap')), rn('trap')); } if (G.st.tal.momentum) pl.momT = 2; pl.inv = Math.max(pl.inv, 0.3); pl.swing = null; if (Math.abs(dx) > 0.2) pl.face = dx < 0 ? -1 : 1;
  snd('h.roll'); hudDirty();
}
function tip(key, txt) { if (G.tut) return; if (!P.tips) P.tips = {}; if (P.tips[key]) return; P.tips[key] = 1; toast(txt, '#f3c98a', 6500); }
// Cinder Flask: the flask is thrown as a fire bomb at the nearest enemy, and heals for each enemy it hits
function flaskBomb() {
  const pl = G.pl, st = G.st, t = nearestEnemy(7, true), x = t ? t.x : pl.x + Math.cos(pl.dir) * 2.5, y = t ? t.y : pl.y + Math.sin(pl.dir) * 2.5, d = dist(pl.x, pl.y, x, y) || 1;
  pl.flask--; pl.flaskCd = 1; pl.poisT = 0; pl.burnT = 0; sfx('drink'); hudDirty();
  const end = (bx, by) => {
    ring(bx, by, 2.2, ELCOL.fire, 0.4); parts(bx, by, 20, ELCOL.fire, 6); sfx('boom'); G.shake = Math.max(G.shake, 0.15); let n = 0;
    aoe(bx, by, 2.2, e => { n++; playerHit(e, 2.5, { conv: 'fire', noProc: 1 }); });
    const h = st.maxHp * (0.12 + 0.02 * P.flask.pot) * Math.min(5, Math.max(1, n)); heal(h); num(G.pl.x, G.pl.y - 0.6, '+' + Math.round(h), '#8fdc4a', true); parts(G.pl.x, G.pl.y, 12, '#e2463c', 3);
  };
  G.projs.push({ x: pl.x, y: pl.y, vx: (x - pl.x) / d * 12, vy: (y - pl.y) / d * 12, r: 0.2, life: d / 12, own: 'n', col: '#e2463c', big: 1, end, wall: end });
}
function useFlask() {
  const pl = G.pl, st = G.st;
  if (pl.dead || pl.flask <= 0 || pl.flaskCd > 0 || (pl.hp >= st.maxHp && !st.pw.cinderflask)) return;
  if (G.tut) G.tut.drank = true;
  logEv('flasks'); if (st.pw.cinderflask) { flaskBomb(); return; } pl.flask--; pl.flaskCd = 1; pl.healT = 1.2; pl.healR = st.maxHp * (0.45 + 0.05 * P.flask.pot) * (st.tal.secondwind ? 0.75 : 1) * (st.tal.avatar ? 0.7 : 1) * famFlaskK() / 1.2; famFlaskDrunk();
  pl.poisT = 0; pl.burnT = 0; parts(pl.x, pl.y, 12, '#e2463c', 3); sfx('drink'); hudDirty();
}

// what powers, sets and runes add when Leap Slam lands
function leapAfter(L) {
  const pl = G.pl, st = G.st, pw = st.pw;
  if (L.R === 'ring') for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; G.projs.push({ x: pl.x, y: pl.y, vx: Math.cos(a) * 8, vy: Math.sin(a) * 8, r: 0.4, life: 0.5, own: 'p', col: '#ffd9a0', big: 1, pierce: 1, hit: e => playerHit(e, 0.8, { school: 'might', cm: L.cm }) }); }
  if (pw.rimequake) novaAt(pl.x, pl.y, Math.max(1, rank('nova')), L.cm);
  if (pw.bonefall) for (let i = 0; i < 2; i++) { const old = G.allies.filter(a => !a.dead && a.bonefall); if (old.length >= 4) killAlly(old[0]); const q = freeSpotNear(pl.x, pl.y, 0.8, 1.6); summonAlly('skel', q[0], q[1], { coeff: 0.45 + Math.max(1, rank('raise')) * 0.07, hpM: 0.5, life: 15, bonefall: 1 }); }
  if (pw.set_grave) for (const a of G.allies) { if (a.dead || a.pet) continue; const q = freeSpotNear(pl.x, pl.y, 0.7, 1.5); a.x = q[0]; a.y = q[1]; ghostPuff(a); let t = null, bd = 3; for (const e of G.ens) { if (e.dead) continue; const d = dist(a.x, a.y, e.x, e.y); if (d < bd) { bd = d; t = e; } } if (t) { a.lunge = 0.2; a.lx = t.x; a.ly = t.y; allyAttack(a, t); } }
  if (pw.set_blood) knivesOut(Math.max(1, rank('knives')), null, L.cm);
}
// while Whirlwind spins
function whirlPowers(dt) {
  const pl = G.pl, st = G.st, pw = st.pw;
  if (pw.thornhide) { const b = buffOn('ironskin'); if (!b || b.t < 1.5) setBuff('ironskin', 1.5); }
  if (pw.cinderwhirl) { pl.cwT -= dt; if (pl.cwT <= 0) { pl.cwT = 0.5; const t = nearestEnemy(7, true), a = t ? Math.atan2(t.y - pl.y, t.x - pl.x) : rnd(6.28); fireBolt(pl.x, pl.y, a, (2 + Math.max(1, rank('fireball')) * 0.35) * 0.6 * (pl.whirlM || 1), { nos: 1 }); } }
  if (pw.set_pyre) { pl.pyreT = (pl.pyreT || 0) + dt; if (pl.pyreT >= 1.5) { pl.pyreT = 0; fireRing(pl.whirlM); } }
  if (rn('whirl') === 'hunt') { const t = nearestEnemy(7, true); if (t && dist(pl.x, pl.y, t.x, t.y) > 0.8) { const d = dist(pl.x, pl.y, t.x, t.y); moveEnt(pl, (t.x - pl.x) / d * 3.6 * dt, (t.y - pl.y) / d * 3.6 * dt); } }
}
/* ---- update ---- */
function updatePlayer(dt) {
  const pl = G.pl, st = G.st;
  // timers
  for (const k in pl.cds) if (pl.cds[k] > 0) pl.cds[k] -= dt;
  pl.ooc = (pl.ooc || 0) + dt;      // seconds since the hero last struck or was struck
  if (st.oh && st.oh.k === 'ward') { const mx = st.maxHp * 0.2; if (pl.ward === undefined) pl.ward = mx; if (pl.ooc > 4 && pl.ward < mx) pl.ward = Math.min(mx, pl.ward + mx * dt * 0.5); if (pl.ward > mx) pl.ward = mx; } else pl.ward = undefined;
  famTick(dt);   // 3.15: the familiar (was the companion off-hand's palSync)
  for (const k in pl.buffs) if (pl.buffs[k].t > 0 && !(SHRINES[k] && pl.ooc > 4)) pl.buffs[k].t -= dt;      // a shrine's blessing only burns down while there is fighting
  if (pl.inv > 0) pl.inv -= dt; if (pl.flash > 0) pl.flash -= dt; if (pl.flaskCd > 0) pl.flaskCd -= dt; if (pl.frostCd > 0) pl.frostCd -= dt; if (pl.secondCd > 0) pl.secondCd -= dt;
  if (pl.thirstT > 0) { pl.thirstT -= dt; if (pl.thirstT <= 0) pl.thirstN = 0; }
  if (pl.chillT > 0) pl.chillT -= dt;
  pl.hp = Math.min(st.maxHp, pl.hp + st.hpRegen * dt); pl.mp = Math.min(st.maxMp, pl.mp + st.mpRegen * dt * (pl.ooc > 2.5 && !(st.pw.cyclone && pl.whirl > 0) ? 4 : 1));      // out of a fight, mana comes back four times as fast (not while a Stormspindle spin is draining it)
  if (pl.healT > 0) { pl.healT -= dt; heal(pl.healR * dt); }
  let dot = 0; if (pl.burnT > 0) { pl.burnT -= dt; dot += pl.burnD; } if (pl.poisT > 0) { pl.poisT -= dt; dot += pl.poisD; }
  if (dot > 0) { pl.hp -= dot * dt; if (pl.hp <= 0) { G.slain = pl.poisT > 0 ? 'poison' : 'the flames'; hurtPlayer(1, 'phys', null, { dot: 1 }); if (pl.dead) return; } }
  if (pl.rollCd > 0) pl.rollCd -= dt;
  if (pl.momT > 0) pl.momT -= dt; if (pl.retT > 0) pl.retT -= dt;
  if (G.st.tal.crowd) { pl.crowdT = (pl.crowdT || 0) - dt; if (pl.crowdT <= 0) { pl.crowdT = 0.25; let n = 0; for (const e of G.ens) if (!e.dead && dist(pl.x, pl.y, e.x, e.y) < 3.2) n++; pl.crowdN = n; } }
  if (S.aflask && pl.hp < st.maxHp * 0.3 && pl.flask > 0) useFlask();
  { const ob = buffOn('orbit'); if (ob) { pl.orbT = (pl.orbT || 0) - dt; if (pl.orbT <= 0) { pl.orbT = 0.3 / (1 + Math.min(100, st.aspd) / 100); for (const e of G.ens.slice()) if (!e.dead && dist(pl.x, pl.y, e.x, e.y) < 1.9 + e.r) playerHit(e, ob.v * 0.45, { school: 'finesse', addPois: 0.3, noProc: 1 }); } } }
  if (pl.roll) {
    const R = pl.roll; R.t += dt;
    if (!moveEnt(pl, R.dx * 10.5 * dt, R.dy * 10.5 * dt)) R.t = R.dur;
    if (G.st.pw.juggernaut) { R.hit = R.hit || new Set(); for (const e of G.ens) if (!e.dead && !R.hit.has(e) && dist(pl.x, pl.y, e.x, e.y) < 0.75 + e.r) { R.hit.add(e); playerHit(e, 1, { stun: 0.7, kb: 0.45, noProc: 1 }); } }
    if (Math.floor(R.t * 30) % 2 === 0) G.fx.push({ k: 'ghost', x: pl.x, y: pl.y, t: 0, dur: 0.18 });
    if (G.st.pw.emberstep) { R.fz = (R.fz || 0) - dt; if (R.fz <= 0) { R.fz = 0.06; pzone(pl.x, pl.y, 0.75, 3, 0.4, 'finesse', 'fire', ELCOL.fire); } }
    if (R.t >= R.dur) pl.roll = null;
    pl.step += dt * 12; updateVis(); return;
  }
  // leap in flight
  if (pl.leap) {
    const L = pl.leap; L.t += dt; const k = Math.min(1, L.t / L.dur);
    pl.x = L.sx + (L.tx - L.sx) * k; pl.y = L.sy + (L.ty - L.sy) * k; pl.hop = Math.sin(k * Math.PI) * 1.2;
    if (k >= 1) { pl.leap = null; pl.hop = 0; G.shake = 0.25; snd('k.leap.land'); if (G.st.pw.gravity) { for (const e of G.ens) { if (e.dead || e.boss || e.fixed || e.ice) continue; const d = dist(pl.x, pl.y, e.x, e.y); if (d > 1.2 && d < 5 && los(pl.x, pl.y, e.x, e.y)) { e.aggro = true; const n = Math.ceil((d - 1) / 0.2); for (let i = 0; i < n; i++) moveEnt(e, (pl.x - e.x) / d * 0.2, (pl.y - e.y) / d * 0.2); } } fxPush({ k: 'shock', x: pl.x, y: pl.y, r: 5, col: '#b46cff', dur: 0.35 }); } ring(pl.x, pl.y, 2.1, '#ffd9a0'); parts(pl.x, pl.y, 14, '#b9b3a5', 5); flairSlam(pl.x, pl.y, 2.1); sfx('boom'); aoe(pl.x, pl.y, 2.1, e => playerHit(e, 1.5 + L.r * 0.3, { school: 'might', stun: 1, kb: 0.5, cm: L.cm })); if (L.R === 'quake') pzone(pl.x, pl.y, 2.1, 3, 0.6 * (L.cm || 1), 'might', null, '#c9a070'); leapAfter(L); }
    updateVis(); return;
  }
  // move
  let mx = input.mx, my = input.my; const ml = Math.hypot(mx, my);
  if (ml > 1) { mx /= ml; my /= ml; }
  let sp = 4.3 * (1 + st.move / 100);
  if (pl.chillT > 0) sp *= 0.7; if (buffOn('haste')) sp *= 1.3; if (pl.swing) sp *= 0.8; if (pl.whirl > 0 && !st.pw.cyclone) sp *= 0.85;
  if (ml > 0.15) {
    moveEnt(pl, mx * sp * dt, my * sp * dt);
    if (!pl.swing) { pl.dir = Math.atan2(my, mx); if (Math.abs(mx) > 0.2) pl.face = mx < 0 ? -1 : 1; }
    pl.step += dt * sp;
    pl.dustT = (pl.dustT || 0) - dt; if (pl.dustT <= 0) { pl.dustT = 0.2; G.fx.push({ k: 'part', x: pl.x + rnd(-0.1, 0.1), y: pl.y + 0.3, vx: rnd(-0.3, 0.3), vy: rnd(-0.3, 0), col: '#6a5a4a', t: 0, dur: 0.35 }); }
  }
  updateVis();
  // whirlwind
  if (pl.whirl > 0) {
    pl.whirl -= dt; pl.whirlT -= dt; pl.spin = (pl.spin || 0) + dt * 22;
    if (st.pw.cyclone && pl.whirl <= 0.25 && pl.whirl > 0) { const c = st.pw.bloodprice ? 0 : 4; if (pl.mp >= c && !(st.pw.bloodprice && pl.hp < st.maxHp * 0.12)) { pl.mp -= c; if (st.pw.bloodprice) pl.hp -= st.maxHp * 0.015; pl.whirl += 0.5; } }
    whirlPowers(dt);
    if (pl.whirlT <= 0) { pl.whirlT = 0.25 / (1 + Math.min(100, st.aspd) / 100) / (buffOn('storm') ? 1.3 : 1); const rg = (st.proj ? 1.6 : st.range) + 0.5; G.fx.push({ k: 'arc', x: pl.x, y: pl.y, dir: pl.spin, arc: 6.28, r: rg, t: 0, dur: 0.2, col: '#e8dcc0', follow: 1 }); const WR = rn('whirl'); if (WR === 'vortex') for (const e of G.ens) { if (e.dead || e.boss || e.fixed || e.ice) continue; const d = dist(pl.x, pl.y, e.x, e.y); if (d > rg && d < rg + 3 && los(pl.x, pl.y, e.x, e.y)) { e.aggro = true; for (let i = 0; i < 3; i++) moveEnt(e, (pl.x - e.x) / d * 0.2, (pl.y - e.y) / d * 0.2); } } aoe(pl.x, pl.y, rg, e => playerHit(e, 0.55 + pl.whirlR * 0.1, { school: 'might', conv: WR === 'pyre' ? 'fire' : undefined, cm: pl.whirlM })); sfx('swing'); }
    return;
  }
  // basic attack
  let aspd = st.aps; const fl = buffOn('flurry'); if (fl) aspd *= 1 + fl.v; if (buffOn('haste')) aspd *= 1.3; if (buffOn('wind')) aspd *= 1.4; const sd = buffOn('storm'); if (sd) aspd *= 1 + sd.v;
  if (pl.swing) {
    const sw = pl.swing; sw.t += dt;
    if (!sw.hit && sw.t >= sw.dur * 0.38) { sw.hit = true; basicHit(); if (st.pw.banner && buffOn('warcry')) G.projs.push({ x: pl.x, y: pl.y, vx: Math.cos(pl.dir) * 10, vy: Math.sin(pl.dir) * 10, r: 0.4, life: 0.55, own: 'p', col: '#ff8b2b', big: 1, pierce: 1, hit: e => playerHit(e, 0.8, { school: 'might', noProc: 1 }) }); }
    if (sw.t >= sw.dur) pl.swing = null;
  } else {
    const reach = st.proj ? st.range : (st.reachL || st.range) + 0.15;
    let tgt = null;
    if (input.attack || S.auto) tgt = nearestEnemy(reach, true, !input.attack);
    if (tgt && st.proj && !los(pl.x, pl.y, tgt.x, tgt.y)) tgt = null;
    // nothing to fight: aim at a barrel instead. Plain ones are struck on their own; the explosive kind only when the attack button is held, and from as far as the weapon reaches.
    let barrel = null;
    if (!tgt) { let bd = 1e9; const br = st.proj ? Math.min(st.range, 5.5) : st.range + 0.2; for (const p of G.props) { if (p.gone || (p.k !== 'barrel' && !(p.k === 'tnt' && input.attack))) continue; const d = dist(pl.x, pl.y, p.x, p.y); if (d < br && d < bd && (!st.proj || los(pl.x, pl.y, p.x, p.y)) && (st.proj ? (input.attack || d < 3.2) : true)) { bd = d; barrel = p; } } if (!barrel) barrel = pieceAim(pl, br, st.proj, input.attack); }   // 3.14: a standing piece, as a plain barrel
    pl.aimPiece = barrel && barrel.solid ? barrel : null;
    if (tgt || barrel || input.attack) {
      const t = tgt || barrel;
      if (t) { pl.dir = Math.atan2(t.y - pl.y, t.x - pl.x); pl.face = t.x < pl.x ? -1 : 1; }
      pl.swing = { t: 0, dur: 1 / aspd, hit: false }; logEv('hits'); sndSwing();
    }
  }
}
function basicHit() {
  const pl = G.pl, st = G.st;
  pl.swN = (pl.swN || 0) + 1;
  if (st.pw.stormlash && pl.swN % 5 === 0) { const t = nearestEnemy(Math.max(5, st.range + 1), true); if (t) { num(pl.x, pl.y - 0.6, 'Stormlash', ELCOL.light); chainFrom(pl.x, pl.y, Math.max(1, rank('chain')), null, 1, t); } }
  if (st.proj && buffOn('round')) for (const off of [-0.35, 0.35]) { const a = pl.dir + off; G.projs.push({ x: pl.x, y: pl.y, vx: Math.cos(a) * 12, vy: Math.sin(a) * 12, r: 0.18, life: 0.75, own: 'p', col: '#9fe8e0', hit: e => playerHit(e, 0.6, { basic: 1, noProc: 1 }) }); }
  if (st.proj) {
    sfx('cast');
    G.projs.push({
      x: pl.x + Math.cos(pl.dir) * 0.4, y: pl.y + Math.sin(pl.dir) * 0.4, vx: Math.cos(pl.dir) * 12, vy: Math.sin(pl.dir) * 12, r: 0.18, life: 0.75, own: 'p', col: '#9fe8e0', side: 0, piece: pl.aimPiece || null,
      hit: e => {
        playerHit(e, 1, { basic: 1 }); if (buffOn('backstab')) G.pl.buffs.backstab.t = 0;
        if (st.pw.storm) { const hit = new Set([e]), pts = [[e.x, e.y]]; let c = e; for (let i = 0; i < 2; i++) { let nb = null, bd = 4; for (const t of G.ens) { if (t.dead || hit.has(t)) continue; const d = dist(c.x, c.y, t.x, t.y); if (d < bd) { bd = d; nb = t; } } if (!nb) break; hit.add(nb); pts.push([nb.x, nb.y]); playerHit(nb, 0.7, { conv: 'light', noProc: 1 }); c = nb; } if (pts.length > 1) G.fx.push({ k: 'bolt', pts, t: 0, dur: 0.2, col: ELCOL.light }); }
      },
    });
  } else {
    const arc = buffOn('round') ? 6.5 : st.arc * Math.PI / 180;
    G.fx.push({ k: 'arc', x: pl.x, y: pl.y, dir: pl.dir, arc, r: st.range, t: 0, dur: 0.16, col: '#f1ead8', bas: 1 });   // 3.15 B: bas marks the basic swing's wake, drawn per weapon (drawing only)
    const seen = new Set(); let n = meleeArc(st.range, arc, e => { seen.add(e); playerHit(e, 1, { basic: 1 }); });
    if (st.reachL) { G.fx.push({ k: 'arc', x: pl.x, y: pl.y, dir: pl.dir, arc: 0.3, r: st.reachL, t: 0, dur: 0.16, col: '#f1ead8' }); n += meleeArc(st.reachL, 0.45, e => { if (!seen.has(e)) playerHit(e, 1, { basic: 1 }); }); }
    if (n && buffOn('backstab')) pl.buffs.backstab.t = 0;
    if (n) { hitStop(0.03); pl.mp = Math.min(st.maxMp, pl.mp + 2); }
    if (n) sndLand();   // 3.16.1: the swing's whoosh played as it started (sndSwing); this is the weapon's own impact
  }
}

function chase(e, dt, sp) {
  const pl = G.pl, m = G.map;
  if (los(e.x, e.y, pl.x, pl.y)) { const d = dist(e.x, e.y, pl.x, pl.y) || 1; if (!moveEnt(e, (pl.x - e.x) / d * sp * dt, (pl.y - e.y) / d * sp * dt)) flowStep(e, dt, sp); }
  else flowStep(e, dt, sp);
  e.face = pl.x < e.x ? -1 : 1;
}
function flowStep(e, dt, sp) {
  const m = G.map, ex = Math.floor(e.x), ey = Math.floor(e.y), cur = m.flow[ey * m.w + ex];
  let best = cur < 0 ? 999 : cur, bx = ex, by = ey;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const nx = ex + dx, ny = ey + dy, v = m.flow[ny * m.w + nx];
    if (v < 0) continue;
    if (dx && dy && (!m.t[ey * m.w + nx] || !m.t[ny * m.w + ex])) continue;
    if (v < best) { best = v; bx = nx; by = ny; }
  }
  if (bx === ex && by === ey) return;
  const tx = bx + 0.5, ty = by + 0.5, d = dist(e.x, e.y, tx, ty) || 1;
  moveEnt(e, (tx - e.x) / d * sp * dt, (ty - e.y) / d * sp * dt);
}
function fleeStep(e, dt, sp) {
  const m = G.map, ex = Math.floor(e.x), ey = Math.floor(e.y), val = v => v < 0 ? 99 : v;
  let best = val(m.flow[ey * m.w + ex]), bx = ex, by = ey;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const nx = ex + dx, ny = ey + dy; if (!m.t[ny * m.w + nx]) continue;
    if (dx && dy && (!m.t[ey * m.w + nx] || !m.t[ny * m.w + ex])) continue;
    const v = val(m.flow[ny * m.w + nx]) + Math.random() * 0.3;
    if (v > best) { best = v; bx = nx; by = ny; }
  }
  const tx = bx + 0.5, ty = by + 0.5, d = dist(e.x, e.y, tx, ty) || 1;
  if (d > 0.05) moveEnt(e, (tx - e.x) / d * sp * dt, (ty - e.y) / d * sp * dt);
  e.face = tx < e.x ? -1 : 1;
}
function shoot(e, a, sp, mult, life) { G.projs.push({ x: e.x, y: e.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 0.16, life: life || 1.8, own: 'e', dmg: e.dmg * (mult || 1), el: e.el, col: e.d.pcol || ELCOL[e.el], src: e }); }
function melee(e, dt, d, sp, T) {
  T = T || G.pl; const edge = d - e.r - T.r;
  if (e.windT > 0) {
    e.windT -= dt;
    if (e.windT <= 0) { const V = e.lt && !e.lt.dead ? e.lt : G.pl; if (dist(e.x, e.y, V.x, V.y) - e.r - V.r < 0.75) { if (V === G.pl) hurtPlayer(e.dmg, e.el, e); else hurtAlly(V, e.dmg, e); } e.mcd = rnd(0.9, 1.4); }
    return;
  }
  if (edge <= 0.3) { if (e.mcd <= 0) { e.windT = 0.42; e.lunge = 0.42; e.lt = T; sndMon(e, 'atk'); } } else chaseT(e, dt, sp, T);
}
function chaseT(e, dt, sp, T) {
  if (T === G.pl) return chase(e, dt, sp);
  if (los(e.x, e.y, T.x, T.y)) { const d = dist(e.x, e.y, T.x, T.y) || 1; if (!moveEnt(e, (T.x - e.x) / d * sp * dt, (T.y - e.y) / d * sp * dt)) flowStep(e, dt, sp); } else flowStep(e, dt, sp);
  e.face = T.x < e.x ? -1 : 1;
}
function pickTarget(e) {
  const pl = G.pl; let best = pl, bd = dist(e.x, e.y, pl.x, pl.y);
  for (const a of G.allies) { if (a.dead || a.hid > G.time) continue; const d = dist(e.x, e.y, a.x, a.y); if (d > 7) continue; const w = d * (a.taunt ? (a.tauntT > G.time ? 0.15 : 0.5) : a.fam ? 1.5 : 1); if (w < bd) { bd = w; best = a; } }
  return best;
}
/* ---- minions ---- */
function allyM() { const p = buffOn('pact'), lg = G.st.pw.lg_grave, wc = (G.st.pw.warhorn || G.st.pw.set2_grave) && buffOn('warcry'); return (wc ? 1 + wc.v.dmg : 1) * (G.st.tal.warlord ? 1.4 : 1) * (1 + rank('gravemight') * 0.1) * (p ? 1 + p.v : 1) * (lg ? 1 + (15 + lg * 2) / 100 : 1) * (G.st.pw.overseer ? 1.8 : 1); }
function summonAlly(kind, x, y, o) {
  const D = ALLY[kind];
  const a = Object.assign({ kind, x, y, r: D.r, spd: D.spd, aps: D.aps, cd: 0.4, flash: 0, bob: rnd(6.28), face: 1, dead: false, stuck: 0, tt: 0 }, o);
  a.maxHp = Math.round(G.st.maxHp * (o.hpM || 1) * (1 + rank('legion') * 0.2)); a.hp = a.maxHp;
  G.allies.push(a); ring(x, y, 0.8, '#a878e8'); parts(x, y, 8, '#a878e8', 3); flairSummon(a);
  return a;
}
function hurtAlly(a, dmg, src) {
  if (a.dead || a.inv) return;
  if (a.fam) { dmg = famAllyHurt(a, dmg, src); if (!(dmg > 0)) return; }
  dmg *= (a.bulwark ? 0.5 : 1) * (G.st.pw.overseer ? 0.5 : 1); a.hp -= dmg; a.flash = 0.12;
  if (a.hp <= 0) killAlly(a);
}
// a minion's end: Starfall Wolves and Golem's Last Breath
function allyGone(a) {
  const st = G.st, pl = G.pl; if (pl.dead || G.mode !== 'dungeon') return;
  if (a.kind === 'wolf' && st.pw.starwolf) G.zones.push({ k: 'meteor', x: a.x, y: a.y, r: 1.8, t: 0, delay: 0.6, coeff: (4.5 + Math.max(1, rank('meteor')) * 0.8) * 0.4, conv: 'fire', col: ELCOL.fire });
  if (a.kind === 'golem' && st.pw.lastbreath) { novaAt(a.x, a.y, Math.max(1, rank('nova')), 1); setBuff('ironskin', 6); ring(pl.x, pl.y, 1, '#c9d2dc', 0.4); }
}
function killAlly(a) {
  if (a.dead) return; a.dead = true; allyGone(a); if (a.fam) famAllyDown(a); parts(a.x, a.y, 10, '#9fe0d0', 4); burst('mote', a.x, a.y, 10, ['#9fe0d0', '#ffffff'], 2.5); burst('smoke', a.x, a.y, 3, '#2a3a38', 1.5); sfx('kill');
  if (a.burst) { const x = a.x, y = a.y; later(0.05, () => { ring(x, y, 2, '#9fe0d0'); sfx('boom'); aoe(x, y, 2, e => playerHit(e, 1.5 * allyM(), { school: 'conjure', noProc: 1, minion: 1 })); }); }
}
function allyAttack(a, T) {
  if (a.fam) return famAttack(a, T);   // 3.15
  const ch = a.charge > G.time, o = { school: 'conjure', noProc: 1, minion: 1, by: a, conv: ch ? 'light' : a.conv || (G.st.pw.set2_archon && G.pl.lastEl) || undefined }, c = a.coeff * allyM() * famPack() * (ch ? 1.5 : 1);
  if (a.ranged) { const d = dist(a.x, a.y, T.x, T.y) || 1; G.projs.push({ x: a.x, y: a.y, vx: (T.x - a.x) / d * 11, vy: (T.y - a.y) / d * 11, r: 0.14, life: 0.7, own: 'p', col: '#9fe0d0', hit: e => playerHit(e, c, o) }); }
  else if (a.slam) { ring(a.x, a.y, 1.7, '#cfc8b0'); G.shake = Math.max(G.shake, 0.08); sfx('hit'); aoe(a.x, a.y, 1.7, e => playerHit(e, c, o)); }
  else { playerHit(T, c, o); sfx('hit'); if (a.maul) { ring(T.x, T.y, 1.2, '#8fd8f0', 0.2); aoe(T.x, T.y, 1.2, e => { if (e !== T) playerHit(e, c * 0.6, o); }); } }
  if (ch) G.fx.push({ k: 'bolt', pts: [[a.x, a.y], [T.x, T.y]], t: 0, dur: 0.15, col: ELCOL.light });
  if (buffOn('feast')) heal(G.st.maxHp * 0.01);
}
function updateAllies(dt) {
  if (!G.allies.length) return;
  const pl = G.pl, pact = buffOn('pact'), lg = rank('legion');
  for (const a of G.allies) {
    if (a.dead) continue;
    if (a.flash > 0) a.flash -= dt; if (a.lunge > 0) a.lunge -= dt; if (a.cd > 0) a.cd -= dt; a.bob += dt * 7;
    if (a.life !== undefined) { a.life -= dt; if (a.life <= 0) { a.dead = true; parts(a.x, a.y, 6, '#8fd8f0'); allyGone(a); continue; } }
    if (lg && a.hp < a.maxHp) a.hp = Math.min(a.maxHp, a.hp + a.maxHp * lg * 0.01 * dt);
    if (a.fam) { famMove(a, dt); continue; }   // 3.15: a familiar moves by its kind and temperament
    const dp = dist(a.x, a.y, pl.x, pl.y);
    if (dp > 10 || a.stuck > 2) { const q = freeSpotNear(pl.x, pl.y, 0.8, 1.6); a.x = q[0]; a.y = q[1]; a.stuck = 0; a.tgt = null; parts(a.x, a.y, 5, '#a878e8'); continue; }
    a.tt -= dt;
    if (a.tt <= 0 || (a.tgt && a.tgt.dead)) {
      a.tt = 0.4; let best = null, bd = 7.5;
      for (const e of G.ens) { if (e.dead || e.ice || e.sleep || !(e.aggro || visAt(e.x, e.y)) || dist(e.x, e.y, pl.x, pl.y) > 9) continue; const d = dist(a.x, a.y, e.x, e.y); if (d < bd && los(a.x, a.y, e.x, e.y)) { bd = d; best = e; } }
      a.tgt = best;
    }
    const T = a.tgt, sp = a.spd * (pact ? 1.15 : 1);
    if (T) {
      const d = dist(a.x, a.y, T.x, T.y) || 1, reach = a.ranged ? 5.5 : a.r + T.r + 0.4; a.face = T.x < a.x ? -1 : 1;
      if (d > reach) { if (!moveEnt(a, (T.x - a.x) / d * sp * dt, (T.y - a.y) / d * sp * dt)) a.stuck += dt; else a.stuck = 0; }
      else { a.stuck = 0; if (a.cd <= 0) { a.cd = 1 / (a.aps * (pact ? 1.4 : 1) * (1 + Math.min(100, G.st.aspd) / 100) * (G.st.pw.set_night && buffOn('flurry') ? 1 + buffOn('flurry').v : 1) * (G.famRally > G.time ? 1.25 : 1)); a.lunge = 0.2; a.lx = T.x; a.ly = T.y; allyAttack(a, T); } }
    } else if (dp > 2.3) { if (!moveEnt(a, (pl.x - a.x) / dp * sp * dt, (pl.y - a.y) / dp * sp * dt)) a.stuck += dt; else a.stuck = 0; a.face = pl.x < a.x ? -1 : 1; }
    if (a.magma) { a.mt = (a.mt || 0) - dt; if (a.mt <= 0) { a.mt = 0.5; aoe(a.x, a.y, 1.7, e => playerHit(e, 0.4 * allyM(), { school: 'conjure', conv: 'fire', noProc: 1, minion: 1 })); } }
  }
  const L = G.allies;
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j], dx = b.x - a.x, dy = b.y - a.y, mn = a.r + b.r, d = Math.hypot(dx, dy) || 0.01; if (d >= mn) continue; const p = (mn - d) / 2; moveEnt(a, -dx / d * p, -dy / d * p); moveEnt(b, dx / d * p, dy / d * p); }
  if (L.some(a => a.dead)) G.allies = L.filter(a => !a.dead);
}
function updateHazards(dt) {
  const pl = G.pl, f = G.floor;
  for (const h of G.haz) {
    const d = dist(pl.x, pl.y, h.x, h.y); if (d > 12) continue;
    if (h.k === 'spike') {
      const ph = (G.time + h.t) % 3.6, up = ph > 3; h.ph = ph;
      if (up && !h.up) { h.hitP = false; if (d < 7) snd('w.spike', h.x, h.y); for (const e of G.ens) if (!e.dead && !e.boss && dist(e.x, e.y, h.x, h.y) < 0.5 + e.r * 0.5) damageEnemy(e, { phys: mobBase(f).hp * 0.6 }, { thorn: 1, noProc: 1 }); }
      h.up = up;
      if (up && !h.hitP && d < 0.62 && !pl.leap) { h.hitP = true; hurtPlayer(mobBase(f).dmg * 1.4, 'phys', null, { aoe: 1, by: 'a spike trap' }); }
    } else { if (ventDead(h)) continue; h.cd -= dt; if (h.cd <= 0 && d < 8) { h.cd = rnd(3.2, 4.6); G.zones.push({ k: 'tele', x: h.x, y: h.y, r: 1.35, t: 0, delay: 1.1, dmg: mobBase(f).dmg * 1.3, el: h.el, col: ELCOL[h.el] }); } }
  }
  if (G.lurk.length) {
    for (const L of G.lurk) if (dist(pl.x, pl.y, L.x, L.y) < 2.7 && los(pl.x, pl.y, L.x, L.y)) { L.out = true; const e = spawnEnemy(L.key, L.x, L.y, L.f, 0); e.aggro = true; e.mcd = 0.4; e.stunT = 0.35; parts(L.x, L.y, 14, '#6a5744', 4); num(L.x, L.y, 'Ambush', '#ff5a4a'); sfx('growl'); }
    G.lurk = G.lurk.filter(L => !L.out);
  }
}
function freeSpotNear(x, y, rmin, rmax) { for (let i = 0; i < 20; i++) { const a = rnd(6.28), r = rnd(rmin, rmax), nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r; if (freeAt(nx, ny, 0.35)) return [nx, ny]; } return [x, y]; }
function summonNear(e, key, n) {
  const mine = G.ens.filter(t => !t.dead && t.owner === e).length;
  for (let i = 0; i < n && mine + i < (e.boss ? 5 : 4); i++) { const [x, y] = freeSpotNear(e.x, e.y, 0.8, 2); const s = spawnEnemy(key, x, y, e.f, 0); s.minion = true; s.owner = e; s.aggro = true; s.maxHp *= 0.5; s.hp = s.maxHp; s.dmg *= 0.8; ring(x, y, 0.7, '#b46cff'); }
  sfx('cast');
}
function updateEnemies(dt) {
  const pl = G.pl;
  for (const e of G.ens) {
    if (e.dead) continue;
    if (e.stillK && e.aggro) { e.stillK = 0; logEv('stillWoken'); }   // 3.12: struck, it turns
    const d = dist(e.x, e.y, pl.x, pl.y);
    if ((d > 18 && !e.boss && !e.hunt) || e.ice) continue;
    if (e.sleep && e.aggro) e.sleep = false;
    if (e.flash > 0) e.flash -= dt; if (e.lunge > 0) e.lunge -= dt;
    e.bob += dt * 6;
    for (const k in e.tm) if (e.tm[k] > 0) e.tm[k] -= dt;
    // dots
    let dps = 0;
    if (e.burnT > 0) { e.burnT -= dt; dps += e.burnD; if (e.burnT <= 0) e.burnD = 0; }
    if (e.poisT > 0) { e.poisT -= dt; dps += e.poisD; if (e.poisT <= 0) e.poisD = 0; }
    if (e.bleedT > 0) { e.bleedT -= dt; dps += e.bleedD; if (e.bleedT <= 0) e.bleedD = 0; }
    dps *= G.st.dotM || 1;
    if (dps > 0 && !(e.shieldT > 0) && !e.truce) { e.hp -= dps * dt; e.dotAcc += dps * dt; e.dotT += dt; if (e.dotT > 0.5) { num(e.x, e.y - e.r, Math.round(e.dotAcc), e.poisT > 0 ? ELCOL.pois : ELCOL.fire); e.dotAcc = 0; e.dotT = 0; } if (e.hp <= 0) { killEnemy(e, {}); continue; } }
    if (e.shockT > 0) e.shockT -= dt; if (e.chillT > 0) e.chillT -= dt;
    if (e.shieldT > 0) e.shieldT -= dt;
    if (e.freezeT > 0) { e.freezeT -= dt; e.aimT = 0; continue; }
    if (e.stunT > 0) { e.stunT -= dt; e.aimT = 0; continue; }
    if (!e.aggro) { if (e.stillK) continue; if (e.sleep) { if (d < 0.95 && !famHush()) omenWake(e, true); else continue; } else if (d < 7.5 && (visAt(e.x, e.y) || los(e.x, e.y, pl.x, pl.y))) { e.aggro = true; sndMon(e, e.boss ? 'enter' : 'wake'); if (e.elite || e.boss) { if (e.elite) tip('elite', 'An elite. Its name lists its powers, and it drops better loot.'); } } else continue; }
    if (pl.dead) continue;
    if (e.cd > 0) e.cd -= dt; if (e.mcd > 0) e.mcd -= dt;
    const sp = e.spd * (e.chillT > 0 ? 0.6 : 1) * (e.enrage ? 1.2 : 1);
    // elite mods
    if (e.mods.length) {
      if (e.mods.includes('regen')) e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.02 * dt);
      if (e.mods.includes('frost') && !(e.tm.frost > 0) && d < 5) { e.tm.frost = 5; G.zones.push({ k: 'tele', x: e.x, y: e.y, r: 2.6, t: 0, delay: 0.9, dmg: e.dmg * 1.1, el: 'cold', col: ELCOL.cold, follow: e }); }
      if (e.mods.includes('shield') && !(e.tm.shield > 0)) { e.tm.shield = 8; e.shieldT = 2.5; }
      if (e.mods.includes('tele') && !(e.tm.tele > 0) && d > 3.5 && d < 10) { e.tm.tele = 5; parts(e.x, e.y, 8, '#b46cff'); const [x, y] = freeSpotNear(pl.x, pl.y, 1.2, 2); e.x = x; e.y = y; parts(x, y, 8, '#b46cff'); e.mcd = 0.6; }
    }
    let T = pl, dT = d;
    if (G.allies.length && (e.ai === 'melee' || e.ai === 'ranged' || e.ai === 'summoner' || e.ai === 'healer')) {
      if (!(e.tm.tg > 0)) { e.tm.tg = 0.4; e.tgt = pickTarget(e); }
      if (e.tgt && !e.tgt.dead && e.tgt !== pl) { T = e.tgt; dT = dist(e.x, e.y, T.x, T.y); }
    }
    const seen = d < 9 && los(e.x, e.y, pl.x, pl.y), seenT = T === pl ? seen : dT < 9 && los(e.x, e.y, T.x, T.y);
    if (e.mini && !(e.tm.mv > 0) && seen) { e.tm.mv = 5; bossMove(e, pick(['volley', 'slam', 'summon']), d); }
    switch (e.ai) {
      case 'melee': melee(e, dt, dT, sp, T); break;
      case 'ranged': case 'summoner': case 'healer': case 'lobber':
        if (e.ai === 'summoner') { e.tm.sum = e.tm.sum === undefined ? 2 : e.tm.sum; if (e.tm.sum <= 0 && d < 9) { e.tm.sum = 7; e.castAt = G.time; summonNear(e, e.d.summon, 2); sndMon(e, 'cast'); } }
        if (e.ai === 'healer' && !(e.tm.heal > 0)) {
          let w = null, wf = 0.85;
          for (const t of G.ens) { if (t.dead || t === e || t.boss) continue; const fr = t.hp / t.maxHp; if (fr < wf && dist(e.x, e.y, t.x, t.y) < 5.5) { wf = fr; w = t; } }
          if (w) { e.tm.heal = 3.5; e.castAt = G.time; sndMon(e, 'cast'); w.hp = Math.min(w.maxHp, w.hp + w.maxHp * 0.2); G.fx.push({ k: 'bolt', pts: [[e.x, e.y], [w.x, w.y]], t: 0, dur: 0.3, col: '#8fdc4a' }); num(w.x, w.y - w.r, 'Healed', '#8fdc4a'); e.cd = Math.max(e.cd, 0.8); e.lunge = 0.2; } else e.tm.heal = 0.5;
        }
        if (seenT && dT < 7) {
          if (dT < 2.6) { const a = Math.atan2(e.y - T.y, e.x - T.x); moveEnt(e, Math.cos(a) * sp * dt, Math.sin(a) * sp * dt); }
          else if (dT > 5.2) chaseT(e, dt, sp * 0.8, T);
          if (e.aimT > 0) { e.aimT -= dt; e.lt = T; if (e.aimT <= 0) { e.cd = rnd(1.5, 2.1); shoot(e, Math.atan2(T.y - e.y, T.x - e.x), 6.5); e.lunge = 0.2; sndMon(e, 'atk'); } }
          else if (e.cd <= 0) {
            if (e.ai === 'lobber') { e.cd = rnd(2.4, 3.2); G.zones.push({ k: 'tele', x: T.x, y: T.y, r: 1.3, t: 0, delay: 1, dmg: e.dmg * 1.2, el: e.el, col: ELCOL[e.el], fx: e.x, fy: e.y }); sndMon(e, 'atk'); }
            else { e.aimT = 0.4; e.cd = 0.5; }
            e.lt = T; if (e.ai === 'lobber') e.lunge = 0.2;
          }
          e.face = T.x < e.x ? -1 : 1;
        } else { e.aimT = 0; chaseT(e, dt, sp, T); }
        break;
      case 'charger':
        if (e.dashT > 0) {
          e.dashT -= dt;
          if (!moveEnt(e, e.dx * 11 * dt, e.dy * 11 * dt)) e.dashT = 0;
          if (!e.dashHit && dist(e.x, e.y, pl.x, pl.y) < e.r + pl.r + 0.2) { e.dashHit = true; hurtPlayer(e.dmg * 1.6, e.el, e); }
        } else if (e.chargeT > 0) { e.chargeT -= dt; if (e.chargeT <= 0) { e.dashT = 0.5; e.dashHit = false; } }
        else if (e.cd <= 0 && d > 2.4 && d < 6.5 && seen && !(e.windT > 0)) { e.cd = rnd(3, 4.5); e.chargeT = 0.55; snd('ma.charge', e.x, e.y, { p: (SND_MON[e.key] || [0, 1])[1] }); e.dx = (pl.x - e.x) / d; e.dy = (pl.y - e.y) / d; e.face = e.dx < 0 ? -1 : 1; }
        else melee(e, dt, d, sp);
        break;
      case 'flee':
        if (e.tm.run === undefined) { e.tm.run = 14; toast('A Hoarder! Catch it before it slips away', '#e0b23c'); sfx('rare'); }
        if (e.tm.run <= 0) { parts(e.x, e.y, 16, '#b46cff', 5); ring(e.x, e.y, 1, '#b46cff'); toast('The Hoarder escaped', '#a89a80'); e.dead = true; break; }
        fleeStep(e, dt, sp);
        if (!(e.tm.coin > 0)) { e.tm.coin = 0.8; dropGold(e.x, e.y, (1 + e.f * 0.6) * rnd(0.6, 1.4)); }
        break;
      case 'exploder':
        if (e.fuse > 0) { e.fuse -= dt; e.flash = 0.05; if (e.fuse <= 0) { ring(e.x, e.y, 2, ELCOL[e.el]); parts(e.x, e.y, 20, ELCOL[e.el], 6); sfx('boom', e.x, e.y); if (dist(e.x, e.y, pl.x, pl.y) < 2 + pl.r) hurtPlayer(e.dmg, e.el, null, { aoe: 1 }); e.dead = true; } }
        else if (d < 1.3) { e.fuse = 0.65; sndMon(e, 'fuse'); } else chase(e, dt, sp);
        break;
      case 'boss': bossAI(e, dt, d, sp, seen); break;
      case 'egg': omenEgg(e, dt, d); break;
    }
  }
  // separation
  const act = G.ens.filter(e => !e.dead && e.aggro);
  for (let i = 0; i < act.length; i++) for (let j = i + 1; j < act.length; j++) {
    const a = act[i], b = act[j], dx = b.x - a.x, dy = b.y - a.y, mn = a.r + b.r; if (Math.abs(dx) > mn || Math.abs(dy) > mn) continue;
    const d = Math.hypot(dx, dy) || 0.01; if (d >= mn) continue;
    const push = (mn - d) / 2, ux = dx / d, uy = dy / d;
    if (!a.boss && !a.fixed) moveEnt(a, -ux * push, -uy * push); if (!b.boss && !b.fixed) moveEnt(b, ux * push, uy * push);
  }
  if (G.ens.length > 0 && G.ens.some(e => e.dead)) G.ens = G.ens.filter(e => !e.dead);
}
function bossMove(e, mv, d) {
  const pl = G.pl, bd = e.d, a = Math.atan2(pl.y - e.y, pl.x - e.x);
  if (e.boss) sndBoss(e, mv); else sndMon(e, mv === 'summon' ? 'cast' : 'atk');   // 3.16.1
  e.lunge = 0.3; e.lt = pl; if (mv === 'slam') e.atkAt = G.time; else if (mv !== 'charge') e.castAt = G.time;
  if (mv === 'summon') summonNear(e, bd.summon || e.key, e.boss ? 3 : 2);
  else if (mv === 'volley') { const n = e.enrage ? 7 : e.boss ? 5 : 3; for (let w = 0; w < 2; w++) later(w * 0.35, () => { if (e.dead || e.truce) return; const a2 = Math.atan2(G.pl.y - e.y, G.pl.x - e.x); for (let i = 0; i < n; i++) shoot(e, a2 + (i - (n - 1) / 2) * 0.2, 7, 0.7); sfx('cast'); }); }
  else if (mv === 'nova') { for (let w = 0; w < (e.enrage ? 2 : 1); w++) later(w * 0.5, () => { if (e.dead || e.truce) return; for (let i = 0; i < 16; i++) shoot(e, i / 16 * 6.283 + w * 0.2, 5, 0.7, 2.2); sfx('ice'); }); }
  else if (mv === 'charge') { if (d > 2) { e.chargeT = 0.7; e.dx = Math.cos(a); e.dy = Math.sin(a); e.face = e.dx < 0 ? -1 : 1; } else e.cd = 0.5; }
  else if (mv === 'slam') { const n = e.enrage ? 3 : 1; for (let i = 0; i < n; i++) later(i * 0.5, () => { if (e.dead || e.truce) return; G.zones.push({ k: 'tele', x: G.pl.x, y: G.pl.y, r: e.boss ? 2.3 : 1.8, t: 0, delay: 0.9, dmg: e.dmg * (e.boss ? 1.6 : 1.3), el: e.el, col: ELCOL[e.el] }); }); }
  else if (mv === 'teleport') { parts(e.x, e.y, 14, '#7fd4ff'); const [x, y] = freeSpotNear(pl.x, pl.y, 4, 6); e.x = x; e.y = y; parts(x, y, 14, '#7fd4ff'); e.cd = 0.8; }
  else if (mv === 'gutter') finaleGutter(e);
  else if (mv === 'pools') { for (let i = 0; i < 4; i++) { const [x, y] = i === 0 ? [pl.x, pl.y] : freeSpotNear(pl.x, pl.y, 1.5, 4); G.zones.push({ k: 'pool', x, y, r: 1.4, t: 0, delay: 0.7, dur: 6, dmg: e.dmg * 0.5, el: 'pois', col: ELCOL.pois, tick: 0 }); } }
}
function bossAI(e, dt, d, sp, seen) {
  if (bossNamedTick(e, dt)) return;   // 3.11: named, he holds
  const pl = G.pl, bd = e.d; bossVoiceTick(e);
  if (e.noRage) { if (!e._low && e.hp < e.maxHp * 0.3) { e._low = 1; bossSay(e, 'low'); } }   // 3.11: once named, he does not enrage this fight; his low line is still said
  else if (!e.enrage && e.hp < e.maxHp * 0.3) { e.enrage = true; banner(e.fin ? 'The lantern flares' : bossName(e) + ' is enraged', e.fin ? 'She burns everything she has left' : ''); ring(e.x, e.y, 3, '#d8352f', 0.5); sndBoss(e, 'phase'); bossSay(e, 'low'); }
  if (e.dashT > 0) { e.dashT -= dt; if (!moveEnt(e, e.dx * 12 * dt, e.dy * 12 * dt)) e.dashT = 0; if (!e.dashHit && dist(e.x, e.y, pl.x, pl.y) < e.r + pl.r + 0.2) { e.dashHit = true; hurtPlayer(e.dmg * 1.5, e.el, e); } return; }
  if (e.chargeT > 0) { e.chargeT -= dt; if (e.chargeT <= 0) { e.dashT = 0.55; e.dashHit = false; } return; }
  if (e.cd <= 0 && d < 12) { const mv = bd.moves[e.moveI++ % bd.moves.length]; e.cd = (e.enrage ? 2.4 : 4) + rnd(0.6); bossMove(e, mv, d); return; }
  if (bd.ranged) {
    if (seen && d < 8) { if (d < 3) { const a = Math.atan2(e.y - pl.y, e.x - pl.x); moveEnt(e, Math.cos(a) * sp * dt, Math.sin(a) * sp * dt); } else if (d > 6) chase(e, dt, sp); if (e.mcd <= 0) { e.mcd = 1.3; shoot(e, Math.atan2(pl.y - e.y, pl.x - e.x), 7.5); } e.face = pl.x < e.x ? -1 : 1; }
    else chase(e, dt, sp);
  } else melee(e, dt, d, sp);
}
function updateProjs(dt) {
  const pl = G.pl;
  for (const p of G.projs) {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.back && p.life < p.back) { p.back = 0; p.vx = -p.vx; p.vy = -p.vy; p.seen = null; }
    if (solid(p.x, p.y)) { if (p.own === 'p') for (const ck of cracksOf(G.map)) if (!ck.open && Math.floor(p.x) === ck.x && Math.floor(p.y) === ck.y) crackOpen(ck); p.dead = true; if (p.wall) p.wall(p.x - p.vx * dt, p.y - p.vy * dt); else parts(p.x - p.vx * dt, p.y - p.vy * dt, 3, p.col, 2); continue; }
    if (p.life <= 0) { p.dead = true; if (p.end) p.end(p.x, p.y); continue; }
    if (p.own === 'n') continue;
    if (p.own === 'p') {
      for (const e of G.ens) {
        if (e.dead || dist(p.x, p.y, e.x, e.y) >= e.r + p.r) continue;
        if (p.pierce) { if (!p.seen) p.seen = new Set(); if (p.seen.has(e)) continue; p.seen.add(e); p.hit(e); }
        else { p.dead = true; p.hit(e); break; }
      }
      if (!p.dead && p.piece && p.piece.solid && dist(p.x, p.y, p.piece.x, p.piece.y) < 0.45) { p.dead = true; pieceHit(p.piece.x, p.piece.y, 0.05, 1); }   // 3.14: only a shot aimed at a piece strikes it; others fly past
      if (!p.dead) for (const b of G.props) if ((b.k === 'barrel' || b.k === 'tnt') && dist(p.x, p.y, b.x, b.y) < 0.45) { if (!p.pierce) p.dead = true; if (p.wall) p.wall(p.x, p.y); else breakProps(b.x, b.y, 0.3); break; }
    } else if (!pl.dead && dist(p.x, p.y, pl.x, pl.y) < pl.r + p.r) { p.dead = true; hurtPlayer(p.dmg, p.el, p.src, { ranged: 1 }); }
    else if (G.allies.length) { for (const a of G.allies) if (!a.dead && !a.inv && dist(p.x, p.y, a.x, a.y) < a.r + p.r) { p.dead = true; hurtAlly(a, p.dmg, p.src); break; } }
  }
  G.projs = G.projs.filter(p => !p.dead);
}
function updateZones(dt) {
  const pl = G.pl;
  for (const z of G.zones) {
    z.t += dt;
    if (z.follow && !z.follow.dead) { z.x = z.follow.x; z.y = z.follow.y; }
    if (z.k === 'tele') { if (z.t >= z.delay && z.safe) z.dead = true; else if (z.t >= z.delay) { z.dead = true; ring(z.x, z.y, z.r, z.col); parts(z.x, z.y, 14, z.col, 5); sfx('boom'); G.shake = Math.max(G.shake, 0.15); if (!pl.dead && dist(z.x, z.y, pl.x, pl.y) < z.r + pl.r * 0.5) hurtPlayer(z.dmg, z.el, null, { aoe: 1 }); } }
    else if (z.k === 'meteor') { if (z.t >= z.delay) { z.dead = true; ring(z.x, z.y, z.r, z.col, 0.5); parts(z.x, z.y, 30, z.col, 8); sfx('boom'); G.shake = 0.3; aoe(z.x, z.y, z.r, e => playerHit(e, z.coeff, { school: 'sorcery', conv: z.conv || 'fire', freeze: z.freeze || 0 })); } }
    else if (z.k === 'trap') {
      if (z.lure) for (const e of G.ens) { if (e.dead || e.boss || e.fixed || e.ice) continue; const d = dist(z.x, z.y, e.x, e.y); if (d > 0.5 && d < 5.5) { e.aggro = true; moveEnt(e, (z.x - e.x) / d * 2.2 * dt, (z.y - e.y) / d * 2.2 * dt); } }
      if (z.t > z.delay && G.ens.some(e => !e.dead && dist(e.x, e.y, z.x, z.y) < z.r + e.r)) {
        z.k = 'cloud'; z.t = 0; z.tick = 0; z.dur = 4; z.r = z.r2; z.school = 'finesse'; ring(z.x, z.y, z.r, z.col); snd('k.trap.snap', z.x, z.y);
        if (z.freeze) for (const e of G.ens) if (!e.dead && dist(e.x, e.y, z.x, z.y) < z.r + e.r) e.freezeT = Math.max(e.freezeT, z.freeze * (e.boss ? 0.3 : e.elite ? 0.7 : 1));
      } else if (z.t > 30) z.dead = true;
    }
    else if (z.k === 'cloud') { z.tick -= dt; if (z.tick <= 0) { z.tick = 0.5; aoe(z.x, z.y, z.r, e => playerHit(e, z.coeff, { school: z.school, conv: z.conv || undefined, noProc: 1, tick: 1 })); } if (z.t > z.dur) z.dead = true; }
    else if (z.k === 'pool') { if (z.t > z.delay) { z.tick -= dt; if (z.tick <= 0) { z.tick = 0.5; if (!pl.dead && dist(z.x, z.y, pl.x, pl.y) < z.r) hurtPlayer(z.dmg, z.el, null, { aoe: 1 }); } } if (z.t > z.delay + z.dur) z.dead = true; }
  }
  G.zones = G.zones.filter(z => !z.dead);
}
function updateProps() {
  const pl = G.pl;
  for (const p of G.props) {
    if (p.used) continue;
    const d = dist(pl.x, pl.y, p.x, p.y);
    if (p.k === 'chest' && d < 0.8 && p.tut) {
      p.used = true; snd('w.chest', p.x, p.y); parts(p.x, p.y, 14, '#e0b23c', 4);
      const it = makeItem(3, { base: P.equip.weapon ? P.equip.weapon.base : 'sword', rar: 1 }); if (it.dmg) it.dmg = [Math.round(it.dmg[0] * 1.15), Math.round(it.dmg[1] * 1.15)]; if (G.tut) G.tut.item = it.id; dropItem(p.x, p.y, it); dropGold(p.x, p.y, 25);
    } else if (p.k === 'chest' && d < 0.8) {
      p.used = true; snd('w.chest', p.x, p.y); parts(p.x, p.y, 14, '#e0b23c', 4); bountyTick('chest');
      let got = 0; if (p.vault) { if (lootDrop(p.x, p.y, G.floor + 1, { must: 1, rar: 2, bonus: 2 })) got++; }
      for (let i = 0; i < 2; i++) if ((i === 0 || chance(0.5)) && lootDrop(p.x, p.y, G.floor + rint(0, 1), { bonus: p.vault ? 2 : 1 })) got++;
      if (!got || p.vault) dropScrap(p.x, p.y, { scrap: rint(2, 3), dust: p.vault ? 3 : 1 });
      dropGold(p.x, p.y, (10 + 6 * G.floor) * rnd(0.8, 1.6) * (p.vault ? 3 : 1)); if (p.vault || chance(0.35)) dropGem(p.x, p.y, G.floor + (p.vault ? 4 : 0));
      famAccChest(p);   // 3.15: on its own stream, after the chest's loot
    } else if (p.k === 'shrine' && d < 0.8) {
      p.used = true; logChoice('shrine'); const s = SHRINES[p.kind]; setBuff(p.kind, 60); ring(p.x, p.y, 2.5, s.col, 0.6); snd('w.shrine', p.x, p.y); banner(s.name, s.desc + ' for 60s of fighting');
    } else if (p.k === 'cursed' && d < 0.8 && !G.ev) {
      p.used = true; logChoice('cursed chest'); G.ev = { k: 'curse', wave: 0, waves: 3, t: 36, x: p.x, y: p.y, gap: 0.8 };
      banner('Cursed chest', 'Break three waves before the timer runs out'); sfx('growl'); G.shake = 0.3; ring(p.x, p.y, 3, '#b46cff', 0.6);
    }
  }
}
function updateEvent(dt) {
  const ev = G.ev; if (!ev) return;
  ev.t -= dt;
  if (G.ens.some(e => !e.dead && e.ev)) return;
  if (ev.gap > 0) { ev.gap -= dt; return; }
  const f = G.floor;
  if (ev.wave >= ev.waves) {
    const win = ev.t > 0;
    lootDrop(ev.x, ev.y, f + 1, { must: 1, rar: win ? 2 : 0, bonus: 2 });
    for (let i = 0; i < (win ? 2 : 0); i++) if (!lootDrop(ev.x, ev.y, f + 1, { bonus: 2 })) dropScrap(ev.x, ev.y, { scrap: 2, dust: 2, crystal: 1 });
    dropGold(ev.x, ev.y, (30 + 15 * f) * (win ? 2 : 1)); dropGem(ev.x, ev.y, f + (win ? 4 : 0)); if (win) dropGem(ev.x, ev.y, f + 4);
    if (win) P.cnt.curse++;
    if (win && chance(0.3)) gainKey(1);
    banner(win ? 'Curse broken' : 'The curse fades', win ? 'The chest gives up its hoard' : 'Too slow for the full prize'); sfx(win ? 'legend' : 'rare'); bountyTick('chest');
    G.ev = null; return;
  }
  ev.wave++; ev.gap = 0.8;
  const n = Math.min(9, 3 + Math.floor(f / 5) + ev.wave);
  for (let i = 0; i < n; i++) {
    let q = [ev.x, ev.y]; for (let k = 0; k < 8; k++) { q = freeSpotNear(ev.x, ev.y, 1.5, 4.5); if (los(ev.x, ev.y, q[0], q[1])) break; }
    const e = spawnEnemy(pick(G.map.theme.pool), q[0], q[1], f, i === 0 && ev.wave === ev.waves ? 1 : 0);
    e.ev = true; e.aggro = true; e.cd = 1.2; e.mcd = 0.9; ring(q[0], q[1], 0.7, '#b46cff');
  }
  toast('Wave ' + ev.wave + ' of ' + ev.waves, '#b46cff'); sfx('cast');
}
function updateFx(dt) {
  for (const f of G.fx) { f.t += dt; if (f.k === 'part') { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.92; f.vy *= 0.92; } }
  G.fx = G.fx.filter(f => f.t < f.dur);
  for (const n of G.nums) n.t += dt;
  G.nums = G.nums.filter(n => n.t < 0.9);
  if (G.shake > 0) G.shake -= dt;
  for (const l of G.later) l.t -= dt;
  const due = G.later.filter(l => l.t <= 0); G.later = G.later.filter(l => l.t > 0); due.forEach(l => l.fn());
  flairUpdate(dt);
}
function onStairs() { const s = G.map && G.map.stairs, pl = G.pl; return !!(s && pl && dist(pl.x, pl.y, s.x, s.y) < 0.9); }
function update(dt) {
  G.time += dt;
  if (G.mode !== 'dungeon' || G.paused) return;
  if (zoneHold(dt)) return;     // a zone card is up: the world waits
  if (bellAsk()) return;     // 3.14: the bell floor's choice is up (or about to be): the world waits
  unlockTick(dt);
  sndTick();   // 3.16.1: footsteps, the low-life heartbeat, the familiar's calls
  lvlAfterFight(dt);   // 3.14
  if (G.stop > 0) { G.stop -= dt; return; }
  if (flairIntro(dt)) return;     // a boss is making its entrance: the world waits
  dt *= flairSlow(dt);
  P.time = (P.time || 0) + dt; G.featT = (G.featT || 0) - dt; if (G.featT <= 0) { G.featT = 4; checkFeats(); }
  updatePlayer(dt);
  faceUpdate(dt);   // 3.13: the eight-way facing, drawing state only
  if (G.mode !== 'dungeon') return;
  storyUpdate(dt);
  if (G.mode !== 'dungeon') return;
  const wdt = dt * G.tflow;   // the Stilled Hour slows the world, never the hero
  updateEnemies(wdt); updateAllies(wdt); updateProjs(wdt); updateZones(wdt); updateHazards(wdt); updateProps(); updateEvent(wdt); tryPickup(dt); updateFx(dt); if (G.tut) tutUpdate();
  if (G.rift && G.rift.daily) { if (!G.rift.done) G.rift.t += dt; }
  else if (G.rift && !G.rift.done) { const R = G.rift, was = R.t > 0; R.t -= dt; if (was && R.t <= 0) { banner('Time is up', 'Finish the rift for a lesser prize'); sfx('die'); } }
}
