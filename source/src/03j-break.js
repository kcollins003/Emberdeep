/* ============ 3.14 Part 2: the standing dressing blocks the way and breaks into rubble ============
   Ships off with BREAK_ON = false (or window.__noBreak in a test). Off in pixel mode, where the pieces are not drawn.
   Which: the standing pieces dressFloor puts in rooms (along the walls, a room's centre piece, a lair's four tall pieces). Not ground decals, not old remains,
   not a scene's pieces, not the Company's, not anything a story prop needs. A piece that could cut anything off, or that stands by a doorway or in a corridor,
   stays walk-through and unbreakable as in 3.13. No call on the world's random stream: the loot has its own, seeded per floor, and so do the chips. */
const BREAK_ON = true;
const BRK_R = 0.3, RUBBLE_R = 0.42, RUBBLE_SLOW = 0.7, BRK_HITS = 2, BRK_LOOT = 0.05, BRK_ITEM = 0.1, BRK_SCRAP = 0.3;
function breakOn() { return BREAK_ON && !window.__noBreak && !S.pixel; }

// After the room loop of dressFloor: S[s0..s1) are the room pieces. busy: the points dressFloor kept clear (props, stairs, start, the vault crack, her light, the Company).
function breakSetup(m, s0, s1, busy) {
  m.blkN = 0; m.blkKept = 0; m.blkI = null; if (!BREAK_ON || !m.rooms || !m.rooms.length) return;
  const W = m.w, H = m.h, t = m.t, N = W * H, inRoom = new Uint8Array(N), door = new Uint8Array(N);
  for (const r of m.rooms) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) inRoom[y * W + x] = 1;
  // doorways: a room tile with an open tile outside the room beside it (as dressFloor reads them), and the corridor tile itself
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (!t[i]) continue; for (const d of [1, -1, W, -W]) if (t[i + d] && inRoom[i] !== inRoom[i + d]) { door[i] = 1; door[i + d] = 1; } }
  const nearDoor = (x, y) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && door[yy * W + xx]) return true; } return false; };
  const B = new Uint8Array(N), seen = new Uint8Array(N), q = new Int32Array(N);
  const flood = () => { seen.fill(0); const s = m.start.cy * W + m.start.cx; if (!t[s] || B[s]) return; let a = 0, b = 0; q[b++] = s; seen[s] = 1; while (a < b) { const c = q[a++]; for (const d of [1, -1, W, -W]) { const n = c + d; if (t[n] && !B[n] && !seen[n]) { seen[n] = 1; q[b++] = n; } } } };
  // what must stay reachable: every room, every doorway, the stairs, the boss's spot, every prop and every busy point (only those reachable with no piece at all)
  const tl = (x, y) => Math.floor(y) * W + Math.floor(x), T = [];
  for (let i = 0; i < N; i++) if (door[i]) T.push(i);
  if (m.stairs) T.push(tl(m.stairs.x, m.stairs.y)); for (const r of m.rooms) if (r.boss) T.push(r.cy * W + r.cx);
  for (const p of G.props) T.push(tl(p.x, p.y)); for (const b of busy) T.push(tl(b[0], b[1])); if (G.boss) T.push(tl(G.boss.x, G.boss.y));
  const own = new Set(); for (let k = s0; k < s1; k++) { const d = m.dressS[k]; if (d) own.add(tl(d.x, d.y)); }   // dressFloor's busy list holds the pieces themselves
  flood(); const need = T.filter(i => seen[i] && !own.has(i)), roomOk = m.rooms.map(r => { for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (seen[y * W + x]) return true; return false; });
  const ok = () => { flood(); if (need.some(i => !seen[i])) return false; return m.rooms.every((r, k) => { if (!roomOk[k]) return true; for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (seen[y * W + x]) return true; return false; }); };
  const I = m.blkI = new Int32Array(N).fill(-1), L = m.blkL = [];
  for (let k = s0; k < s1; k++) {
    const d = m.dressS[k]; if (!d || d.old || d.body || d.stand) continue;
    const x = Math.floor(d.x), y = Math.floor(d.y), i = y * W + x;
    if (!t[i] || !inRoom[i] || nearDoor(x, y) || I[i] >= 0 || B[i]) { m.blkKept++; (m.blkWhy = m.blkWhy || {})[!t[i] ? 'wall' : !inRoom[i] ? 'corr' : nearDoor(x, y) ? 'door' : 'dup'] = ((m.blkWhy || {})[!t[i] ? 'wall' : !inRoom[i] ? 'corr' : nearDoor(x, y) ? 'door' : 'dup'] | 0) + 1; continue; }
    B[i] = 1; if (!ok()) { B[i] = 0; m.blkKept++; (m.blkWhy = m.blkWhy || {}).cut = (m.blkWhy.cut | 0) + 1; continue; }
    d.solid = 1; d.hp = BRK_HITS; I[i] = L.length; L.push(d);
  }
  m.blkN = L.length;
  m.brkR = mulberry32(((m.f * 7919 + m.w * 31 + m.rooms.length * 131 + m.rooms[0].x * 17 + m.rooms[0].y) ^ 0x0B4EA4) >>> 0);   // the loot and the chips' own stream
}
// the standing (solid) or broken pieces whose tile is within one tile of (x, y)
function brkNear(x, y, fn) {
  const m = G.map; if (!m || !m.blkI) return; const W = m.w, cx = Math.floor(x), cy = Math.floor(y);
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = cx + dx, yy = cy + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= m.h) continue; const k = m.blkI[yy * W + xx]; if (k >= 0 && fn(m.blkL[k]) === true) return; }
}
function brkFlyer(e) { const g = e && e.d && typeof GAIT !== 'undefined' ? GAIT[e.d.spr] : null; return g === 'fly' || g === 'float'; }
function brkSolidAt(x, y, r, not) { let hit = false; brkNear(x, y, d => { if (d !== not && d.solid && !d.broke && dist(x, y, d.x, d.y) < BRK_R + r) { hit = true; return true; } }); return hit; }
// on rubble the hero and walkers move at 70%; flyers and floaters do not care
function rubbleSlow(e) { if (!breakOn() || brkFlyer(e)) return 1; let k = 1; brkNear(e.x, e.y, d => { if (d.broke && dist(e.x, e.y, d.x, d.y) < RUBBLE_R) { k = RUBBLE_SLOW; return true; } }); return k; }
// after a step: out of any standing piece, sliding round it (so a thumb, or a monster heading for the hero, goes round rather than stopping)
function brkPush(e, x0, y0, dx, dy) {
  if (!breakOn()) return; const r = e.r * 0.8;
  brkNear(e.x, e.y, d => {
    if (!d.solid || d.broke) return; const mn = BRK_R + r; let ex = e.x - d.x, ey = e.y - d.y, dd = Math.hypot(ex, ey); if (dd >= mn) return;
    if (dd < 1e-4) { ex = -dx; ey = -dy; dd = Math.hypot(ex, ey) || 1; if (dd < 1e-4) { ex = 1; ey = 0; dd = 1; } }
    if (window.__brkN !== undefined) window.__brkN++;   // tests count the steps a piece turned aside
    const nx = ex / dd, ny = ey / dd, v = Math.hypot(dx, dy), vn = dx * nx + dy * ny; let tx = dx - vn * nx, ty = dy - vn * ny;
    if (Math.hypot(tx, ty) < v * 0.35) {   // head-on: turn along the edge, to the side that is open (a wall or the next piece on one side: the other), else the side already leant to
      let s = (nx * dy - ny * dx) >= 0 ? 1 : -1; const open = k => freeAt(d.x + nx * mn - ny * k * 0.6, d.y + ny * mn + nx * k * 0.6, r) && !brkSolidAt(d.x + nx * mn - ny * k * 0.6, d.y + ny * mn + nx * k * 0.6, r, d);
      if (e._bs && e._bs.d === d && G.time - e._bs.t < 0.5) s = e._bs.s; else if (!open(s) && open(-s)) s = -s;   // once round one way, keep going that way (no dithering at the piece)
      e._bs = { d, s, t: G.time }; tx = -ny * s * v * 0.7; ty = nx * s * v * 0.7; }
    let px = d.x + nx * mn + tx * 0.6, py = d.y + ny * mn + ty * 0.6;
    if (!freeAt(px, py, r)) { px = d.x + nx * mn; py = d.y + ny * mn; }
    if (freeAt(px, py, r)) { e.x = px; e.y = py; } else { e.x = x0; e.y = y0; }
  });
}
// a hit (n = 1) or a blast (n = 99) at (x, y) reaching r
function pieceHit(x, y, r, n) {
  if (!breakOn()) return 0; let k = 0;
  const one = d => { if (!d.solid || d.broke || dist(x, y, d.x, d.y) >= r + BRK_R) return; d.hp -= n; k++; if (d.hp <= 0) pieceBreak(d); };
  if (r + BRK_R <= 1) brkNear(x, y, one); else for (const d of G.map.blkL || []) one(d);   // a wide blast reaches past the next tile
  return k;
}
const BRK_COL = { d_crate: ['#8a6a44', '#5e452b'], d_crates: ['#8a6a44', '#5e452b'], d_shelf: ['#7a5a3a', '#4e3824'], d_rack: ['#7a5a3a', '#9a9a9a'], d_table: ['#7a5a3a', '#4e3824'], d_tent: ['#8a7a5a', '#5a4a34'],
  d_ice: ['#bfe6ff', '#7fb4d8'], d_icepillar: ['#bfe6ff', '#7fb4d8'], d_drift: ['#e8f2ff', '#a8c4dc'], d_crystal: ['#a88cff', '#5a3cb0'], d_obelisk: ['#5a4a7a', '#8a6cff'], d_spire: ['#6a5a8a', '#3a2c50'],
  d_furnace: ['#5a4a44', '#ff7a2f'], d_anvil: ['#4a4a50', '#2a2a2e'], d_chains: ['#5a5a60', '#3a3a3e'], d_cage: ['#5a5a60', '#3a3a3e'], d_shroom: ['#8fdc4a', '#5a7a3a'], d_candles: ['#e8d8b0', '#7a6a50'] };
function brkCols(d) { return BRK_COL[d.k] || ['#8a7e6e', '#554b40']; }
function pieceBreak(d) {
  const m = G.map, mr = Math.random; d.broke = 1; d.solid = 0; d.brokeAt = G.time; Math.random = m.brkR || mr;
  try {
    const c = brkCols(d); parts(d.x, d.y - 0.2, 7, c[0], 3.2); parts(d.x, d.y - 0.2, 5, c[1], 2.4); snd(sndMat(d.k), d.x, d.y);   // 3.16.1: by material
    if (window.__brkRoll) window.__brkRoll();   // tests count breaks
    if (Math.random() < BRK_LOOT) {   // a toast-free drop on the ground, as a barrel's: mostly the floor's gold, sometimes scrap, one in ten an item from the floor's table
      const r = Math.random(); G.brkLoot = (G.brkLoot | 0) + 1;
      if (r < BRK_ITEM) { if (!lootDrop(d.x, d.y, G.floor)) lootJunk(d.x, d.y, G.floor); }
      else if (r < BRK_ITEM + BRK_SCRAP && G.floor >= SCRAP_FLOOR) dropScrap(d.x, d.y, { scrap: 1 + Math.floor(G.floor / 12) });
      else dropGold(d.x, d.y, (2 + G.floor) * (0.5 + Math.random()));
    }
  } finally { Math.random = mr; }
}
// auto-strike: a standing piece in reach when there is nothing to fight, as a plain barrel (projectile classes: close, or with Strike held)
function pieceAim(pl, br, proj, held) {
  if (!breakOn() || !held) return null; let best = null, bd = 1e9;   // lead: only while Strike is held, as with explosive barrels; walking through a room must not smash it
  for (const d of G.map.blkL || []) { if (!d.solid || d.broke) continue; const dd = dist(pl.x, pl.y, d.x, d.y); if (dd < br + BRK_R && dd < bd && (!proj || (los(pl.x, pl.y, d.x, d.y) && (held || dd < 3.2)))) { bd = dd; best = d; } }
  return best;
}
// rubble: the painted rubble piece, low and dark, or a heap drawn in the piece's own colours
function rubbleDraw(d, drawSpr, shadow) {
  const img = pic('d_rubble');
  if (img) { ctx.globalAlpha = 0.92; drawSpr(img, d.x, d.y + 0.25, 0.62, d.fl); ctx.globalAlpha = 1; return; }
  if (typeof presSX !== 'function') return; const c = brkCols(d), X = presSX(d.x), Y = presSY(d.y);
  for (const [ox, oy, rr, k] of [[-0.16, 0.06, 0.15, 1], [0.12, 0.08, 0.13, 0], [0, -0.02, 0.17, 0], [0.2, -0.04, 0.08, 1], [-0.24, -0.03, 0.07, 0]]) { ctx.fillStyle = c[k]; ctx.beginPath(); ctx.ellipse(X + ox * TS, Y + oy * TS, rr * TS, rr * TS * 0.62, 0, 0, 6.283); ctx.fill(); }
}
