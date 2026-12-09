/* ============ 3.12 WHAT IT MEANT: four more boards and answers, the world after the ending, Pell's last work, the slates below, the bestiary, keepsakes ============ */
// The words live in 01f-meant.js (the writer's file); this is the logic. Every table there may be short, missing a key or empty: each use falls back to the
// 3.11 behaviour (no board, no answer, no world line, no slate, no bestiary, no keepsake), never an error.
// window.__noMeant turns off every 3.12 placement and world change (slates, still ones, the darker deep floors, the scene preference): the fixed-seed comparison.
// Saved state (storyDefaults -> meantDefaults, P.v stays 5): ends ending -> times chosen; wd { rd descents since the choice, cn arrivals since the choice,
// hwc / hwN / dk the dark at the fire (visit last heard, times, index -> times), deep the darker-floor line shown, stl the still line shown, kl the last whisper said,
// pp ending -> closing page written, ws watches held, ys her named lines heard, sk keepsake -> drawn once, bs bestiary seeded }; bk kind -> kills; dn slate -> floor;
// ks keepsake -> earned; lg.kn roll id -> name known from the dead camp. The world itself is never saved: it is worked out from s.end every time it is read.

/* ---- the numbers the lead fixed (STAGE312 "Not settled": each stands as the brief's guess) ---- */
const STILL_SHARE = 0.35;     // Kindle: the share of ordinary monsters on floors 21 and below that stand aside
const CARRY_SIGHT = 6.4;      // Carry: how far the hero sees on floors 21 and below (8 elsewhere)
const CAMP_DARK_P = 0.25;     // Carry: the chance the dark speaks at the fire on an arrival that may hear it
const CAMP_DARK_GAP = 4;      // Carry: arrivals between two lines of the dark at the fire
const HOLD_SECS = { 5: 4, 20: 4, 25: 5.5 };   // a named boss holds this long; neither side takes harm while it does (the lead's ruling: Orrin, the Smith-King, Ysolde)

/* ---- A. the tables, each safe to read ---- */
const mtObj = v => coObj(v), mtStr = t => coStr(t), mtArr = v => Array.isArray(v) ? v : [];
function meantOff() { return typeof window !== 'undefined' && !!window.__noMeant; }
function mtClueFrom() { return mtObj(typeof CLUE_FROM2 !== 'undefined' ? CLUE_FROM2 : null); }
function mtBoards() { return mtArr(typeof BOARDS2 !== 'undefined' ? BOARDS2 : null); }
function mtInvokeAt() { return mtObj(typeof INVOKE_AT !== 'undefined' ? INVOKE_AT : null); }
function mtAlive(f) { return mtArr(mtObj(typeof CAMP_ALIVE !== 'undefined' ? CAMP_ALIVE : null)[f]); }
function mtRetire(e) { return e ? mtArr(mtObj(typeof END_RETIRE !== 'undefined' ? END_RETIRE : null)[e]) : []; }
function mtDeepAt() { return mtObj(typeof DEEP_AT !== 'undefined' ? DEEP_AT : null); }
function mtDeepMark(id) { return mtArr(typeof DEEP_MARK !== 'undefined' ? DEEP_MARK : null).includes(id); }
function mtZones() { return mtArr(typeof BEST_ZONE !== 'undefined' ? BEST_ZONE : null).map(mtArr); }
function mtBestAt(k) { const v = mtObj(typeof BEST_AT !== 'undefined' ? BEST_AT : null)[k]; return v > 0 ? v : 50; }
function mtKeeps() { return mtArr(typeof KEEPSAKES !== 'undefined' ? KEEPSAKES : null).filter(K => K && K.id && K.name); }
function mtSay(k) { return mtStr(mtObj(typeof INVOKE_SAY !== 'undefined' ? INVOKE_SAY : null)[k]); }
function mtCampSay(n) { return mtStr(mtObj(mtObj(typeof INVOKE_SAY !== 'undefined' ? INVOKE_SAY : null).company)['n' + n]); }
function mtNamed(T, k) { return mtArr(mtObj(T)[k]).map(mtStr); }
function mtSmith(k) { return mtNamed(typeof SMITH_NAMED !== 'undefined' ? SMITH_NAMED : null, k); }
function mtYsolde(k) { return mtNamed(typeof YSOLDE_NAMED !== 'undefined' ? YSOLDE_NAMED : null, k); }
function mtWorld(e, k) { return mtStr(mtObj(mtObj(typeof WORLD !== 'undefined' ? WORLD : null)[e])[k]); }
function mtDark() { return mtArr(typeof CAMP_DARK !== 'undefined' ? CAMP_DARK : null).map(mtStr); }
function mtClose(e) { const C = mtObj(mtObj(typeof PELL_CLOSE !== 'undefined' ? PELL_CLOSE : null)[e]); return mtStr(C.t) ? C : null; }
function mtFix(n) { return mtObj(mtObj(typeof ECHO_FIX !== 'undefined' ? ECHO_FIX : null)[n]); }
function mtNote(id) { const N = mtObj(mtObj(typeof DEEP_NOTES !== 'undefined' ? DEEP_NOTES : null)[id]); return mtStr(N.t) ? N : null; }
function mtBest(k) { const B = mtObj(mtObj(typeof BESTIARY !== 'undefined' ? BESTIARY : null)[k]); return mtStr(B.a) && MON[k] ? B : null; }
function mtKeepSay(id) { const v = mtObj(typeof KEEPSAKE_SAY !== 'undefined' ? KEEPSAKE_SAY : null)[id]; if (id === 'lantern' && v && typeof v === 'object') return mtStr(v[worldIs('keep') ? 'keep' : 'other']); return mtStr(v); }
function mtCampLines() { return mtArr(typeof MEANT_CAMP !== 'undefined' ? MEANT_CAMP : null).filter(L => L && L.id && mtStr(L.t)); }
// the ending the world now follows (null: none, or switched off)
function worldEnd() { const s = P && P.story; return s && !meantOff() && ['carry', 'keep', 'kindle'].includes(s.end) ? s.end : null; }
function worldIs(k) { return worldEnd() === k; }
function mtS() { return typeof P !== 'undefined' && P && P.story && P.story.wd ? P.story : null; }

/* ---- B. saved state, and what an old save already has ---- */
function meantDefaults() {
  const s = P.story;
  s.ends = mtObj(s.ends); if (['carry', 'keep', 'kindle'].includes(s.end) && !s.ends[s.end]) s.ends[s.end] = 1;
  s.wd = Object.assign({ rd: 0, cn: 0, hwc: 0, hwN: 0, dk: {}, deep: 0, stl: 0, kl: 0, pp: {}, ws: 0, ys: [], sk: {}, bs: 0 }, mtObj(s.wd));
  for (const k of ['dk', 'pp', 'sk']) s.wd[k] = mtObj(s.wd[k]); if (!Array.isArray(s.wd.ys)) s.wd.ys = [];
  s.bk = mtObj(s.bk); s.dn = mtObj(s.dn); s.ks = mtObj(s.ks);
  if (s.ends.keep) s.ks.lantern = 1;
  s.lg.kn = mtObj(s.lg.kn);
  // the bestiary of an old save: every pool kind of each zone already passed has been killed; the count starts here (once, so a later page never invents a kill)
  if (!s.wd.bs) { s.wd.bs = 1; for (let z = 0; z < 5; z++) if ((P.maxFloor | 0) > 5 * (z + 1) && THEMES[z]) for (const k of THEMES[z].pool || []) if (mtBest(k) && !s.bk[k]) s.bk[k] = 1; }
}

/* ---- C. Invoke: the dead camp, the frozen experiment, the extraction chamber, the last Smith-King, the Last Lantern ---- */
// the truth whose answer a plain fact borrows (f_lost answers at the dead camp)
function mtTruthFor(id) { const A = mtInvokeAt(); if (A[id]) return id; for (const k in A) if (mtArr(mtObj(A[k]).also).includes(id)) return k; return null; }
function mtHeroRoom() { const m = G.map, pl = G.pl; return m && pl ? roomAt(m, Math.floor(pl.x), Math.floor(pl.y)) : null; }
function mtBossHere(f) {
  if (G.mode !== 'dungeon' || G.rift || G.tut) return null;
  const b = G.boss, m = G.map; if (!b || b.dead || b._named || bossF(b) !== f) return null;
  if (f === LAST_FLOOR && !(G.fin && b.fin)) return null;
  return b.aggro || mtHeroRoom() === m.end ? b : null;
}
function smithHere() { return mtBossHere(20); }
function ysoldeHere() { return worldIs('keep') ? null : mtBossHere(LAST_FLOOR); }
function siteHere(id) {
  if (G.mode !== 'dungeon' || G.rift || G.tut || !sceneOn()) return null;
  const m = G.map, S2 = m.scene, k = mtTruthFor(id), A = k && mtObj(mtInvokeAt()[k]);
  if (!S2 || !A || !A.scene || S2.id !== A.scene || S2.inv || mtHeroRoom() !== S2.room) return null;
  return { m, S2, key: k };
}
function mtUsed(key) { const s = P.story; s.lg.inv[key] = (s.lg.inv[key] | 0) + 1; logEv('invokeUsed'); logEv('invokeSite'); saveLocal(); }
// invoke (03g) calls this after Orrin and before the death screen: true when something answered
function meantInvoke(id) {
  if (!mtS() || G.mode !== 'dungeon' || G.rift || G.tut) return false;
  const A = mtObj(mtInvokeAt()[mtTruthFor(id) || '']), shut = () => { if (!$('panel').hidden) closePanel(); };
  if (id === 'chain' && A.boss === 20) { const b = smithHere(); if (b) { shut(); bossNamedStart(b, 20); mtUsed(id); return true; } }
  if (id === 'lid' && A.boss === LAST_FLOOR) { const b = ysoldeHere(); if (b) { shut(); bossNamedStart(b, LAST_FLOOR); mtUsed(id); return true; } }
  const st = siteHere(id); if (!st) return false;
  const sc = st.S2.id; let ok = false;
  if (sc === 'camp') ok = campAnswer(st.m, st.S2);
  else if (sc === 'frost') ok = coldAnswer(st.m, st.S2);
  else if (sc === 'extract') ok = chainAnswer(st.m, st.S2);
  if (!ok) return false;
  st.S2.inv = id; shut(); mtUsed(st.key === id ? id : id);
  return true;
}
// A. the dead camp: a name over each place that was slept in, in pale light; the names enter the roll as known
function mtFirst(id) { const r = coRollOf(id); return r && r.name ? String(r.name).split(' ')[0] : ''; }
function campAnswer(m, S2) {
  const ids = mtAlive(G.floor), pl = S2.places || [], n = Math.min(ids.length, pl.length); if (!n) return false;
  const list = []; for (let i = 0; i < n; i++) { const nm = mtFirst(ids[i]); if (nm) list.push({ id: ids[i], n: nm, x: pl[i][0], y: pl[i][1] }); }
  S2.names = { t: 0, list };
  const fire = m.dressS.find(d => d.scene && (d.k === 'q_fire_dead' || d.k === 'd_fire')) || { x: S2.room.cx + 0.5, y: S2.room.cy + 0.5 };
  sfx('lore'); ring(fire.x, fire.y, 3.2, '#9fe0d0', 1.4);
  const s = P.story; for (const x of list) s.lg.kn[x.id] = 1;
  const line = mtCampSay(n); later(0.6, () => { if (G.mode === 'dungeon' && line) toast(line, '#9fe0d0', 8000); });
  return true;
}
// B. the frozen experiment: the lit flame runs down into the floor and a wall opens on a plain chest and a flask of oil
function mtSeed(m) { return ((m.f * 7919 + m.w * 31 + m.rooms.length * 131 + m.rooms[0].x * 17 + m.rooms[0].y) ^ 0xC0FFEE) >>> 0; }
function coldAnswer(m, S2) {
  const P2 = m.dressS.filter(d => d.scene), L = P2.find(d => d.k === 'p_brazier_lit'), U = P2.find(d => d.k === 'p_brazier'); if (!L) return false;
  S2.cold = { t: 0, x: L.x, y: L.y };
  L.glow = [1.6, '#ff963c'];   // its light drawn down to under half
  m.dressG.push({ k: 'g_cracks', x: L.x + 0.45, y: L.y + 0.65, rot: 0, scene: 1 });
  const al = alcoveOpen(m, S2.room, U || L);
  sfx('ice'); G.shake = Math.max(G.shake, 0.18);
  if (al) { later(0.8, () => sfx('boom')); toast(mtSay('cold'), '#ffd9a0', 8000); }
  else {
    const I = P2.find(d => d.k === 'd_ice'), at = U || L;
    if (I) { m.dressS.splice(m.dressS.indexOf(I), 1); parts(I.x, I.y, 16, '#bfe8ff', 4); }
    const q = mtNear(at.x, at.y + 1, 1.2); G.props.push({ k: 'chest', x: q[0], y: q[1] });
    const o = mtNear(q[0] + 0.8, q[1], 1); G.items.push({ k: 'oil', x: o[0], y: o[1], t: 0 });
    toast(mtSay('cold2') || mtSay('cold'), '#ffd9a0', 8000);
  }
  return true;
}
function mtNear(x, y, r) { if (freeAt(x, y, 0.3)) return [x, y]; for (let k = 1; k <= 6; k++) for (let a = 0; a < 8; a++) { const nx = x + Math.cos(a * 0.785) * r * k / 3, ny = y + Math.sin(a * 0.785) * r * k / 3; if (freeAt(nx, ny, 0.3)) return [nx, ny]; } return [x, y]; }
// the 3.11 niche test over this room's own walls, nearest the dead brazier first (its own stream); carved open at once
function alcoveOpen(m, r, near) {
  const W = m.w, R = mulberry32((mtSeed(m) ^ 0xA1C0) >>> 0), c = [];
  for (let x = r.x + 1; x < r.x + r.w - 1; x++) { c.push([x, r.y - 1, 0, -1]); c.push([x, r.y + r.h, 0, 1]); }
  for (let y = r.y + 1; y < r.y + r.h - 1; y++) { c.push([r.x - 1, y, -1, 0]); c.push([r.x + r.w, y, 1, 0]); }
  const nx = near ? near.x : r.cx + 0.5, ny = near ? near.y : r.cy + 0.5;
  const order = c.map(q => [q, dist(q[0] + 0.5, q[1] + 0.5, nx, ny) + R() * 0.01]).sort((a, b) => a[1] - b[1]).map(a => a[0]);
  for (const [dx, dy, ox, oy] of order) {
    const cx = dx + ox * 2, cy = dy + oy * 2; let ok = true;
    for (let y = cy - 2; y <= cy + 2 && ok; y++) for (let x = cx - 2; x <= cx + 2; x++) if (x < 1 || y < 1 || x > W - 2 || y > m.h - 2 || m.t[y * W + x]) { ok = false; break; }
    if (!ok || m.t[dy * W + dx] || !m.t[(dy - oy) * W + dx - ox]) continue;
    if ((m.torches || []).some(t => Math.floor(t.x) === dx && Math.floor(t.y) === dy)) continue;
    if (cracksOf(m).some(k => Math.abs(k.cx - (cx + 0.5)) < 5 && Math.abs(k.cy - (cy + 0.5)) < 5)) continue;
    for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) m.t[y * W + x] = 1;
    m.t[dy * W + dx] = 1; m.cap = null; m._co = null;
    m.alcove = { x: dx, y: dy, cx: cx + 0.5, cy: cy + 0.5, open: true };
    parts(dx + 0.5, dy + 0.5, 18, '#8a8a94', 4); m.dressG.push({ k: 'g_cracks', x: dx + 0.5, y: dy + 0.5, rot: 1, scene: 1 });
    G.props.push({ k: 'chest', x: cx + 0.5, y: cy + 0.3 });
    G.items.push({ k: 'oil', x: cx + 0.5 + (ox ? 0 : 0.7), y: cy + 0.8, t: 0 });
    updateVis(true); miniDirty = true;
    return m.alcove;
  }
  return null;
}
// C. the extraction chamber: the bellows turn over, the vessels go dark, the core flares, and the floor's fire vents go dead until the hero leaves
function chainAnswer(m, S2) {
  const P2 = m.dressS.filter(d => d.scene), C = P2.find(d => d.k === 'q_core' || d.k === 'p_anchor');
  sfx('rumble'); G.shake = Math.max(G.shake, 0.3);
  for (const d of P2) {   // the vessels go out: the painted gone-out vessel where there is one (at 50% darkened it still read as lit), else the dark copy
    if (d.k === 'q_vessel' && pic('q_vessel_dark')) { d.k = 'q_vessel_dark'; d.wasLit = 1; }
    else if (d.k === 'q_vessel' || (d.k === 'd_cauldron' && d.glow && !d.dead)) { d.dead = 1; d.wasLit = 1; }
  }
  if (C) { const D = DRESS[C.k] || {}, base = C.glow || D.glow || [2.4, '#ff9a3a']; C._g0 = C.glow; C.glow = [base[0] * 1.4, base[1]]; }
  S2.chain = { t: 0, C, x: C ? C.x : S2.room.cx + 0.5, y: C ? C.y : S2.room.cy + 0.5 };
  G.ventOff = 'fire';
  toast(mtSay('chain'), '#ff9a3a', 8000);
  return true;
}
// D and E. a boss told the truth to his face: he holds (neither side takes harm), says it, and the fight goes on as it was
function bossNamedStart(b, f) {
  const v = bvGet(f); b._nf = (v.named | 0) ? 'again' : 'first'; v.named = (v.named | 0) + 1;
  b._named = 1; b.aggro = true; b.namedT = -1;
}
// from bossNamedTick (03g): the words of the hold, by boss
function namedWords(e, f) {
  const t = e._nt;
  if (f === 5) { if (e._ns < 1 && t >= 0.3) { e._ns = 1; bossSay(e, 'named'); } if (e._ns < 2 && t >= 2.3) { e._ns = 2; bossSay(e, 'named'); } return; }
  const L = f === 20 ? mtSmith(e._nf) : mtYsolde(e._nf), at = f === 20 ? [0.3, 2.5] : e._nf === 'first' ? [0.4, 2.2, 4.0] : [0.4, 2.4];
  while (e._ns < at.length && t >= at[e._ns]) {
    const i = e._ns++, line = L[i]; if (!line) continue;
    toast(line, bvCol(f), f === LAST_FLOOR ? 5500 : 5000, facePic(f === LAST_FLOOR ? 'ysolde' : bossShown(e).face, 32)); logEv('bossLine');
    if (f === LAST_FLOOR) { const s = P.story, key = e._nf[0] + i; if (!s.wd.ys.includes(key)) s.wd.ys.push(key); }
  }
}
function holdStart(e, f) {
  e.truce = 1;
  for (const p of G.projs) if (p.src === e) p.dead = true;   // what the boss had thrown does not land while it holds
  for (const z of G.zones) { if (z.k === 'tele' && !z.follow) z.safe = true; else if (z.k === 'pool') z.dead = true; }
  ring(e.x, e.y, 2.2, f === LAST_FLOOR ? '#ffd27a' : f === 20 ? '#ff9a3a' : '#e6dfc8', 0.8); sfx('lore');
}
// fights that end: a named truth owned when she was met and never said
function meantMeet(e, f) { if (f === LAST_FLOOR && e && e.fin) { e._owned = truthNamed('lid'); G.meantBoss = e; } }
function meantBossEnd(e) {
  const s = mtS(); if (!s || !e || !e.fin) return;
  if (e._owned && !e._named && !s.lg.miss.lid) s.lg.miss.lid = { d: P.deaths | 0 };
  if (G.meantBoss === e) G.meantBoss = null;
}
// a scene site's miss: the hero stood two seconds in its room owning its truth and left (or died) without saying it
function meantLeave() {
  G.ventOff = null;
  if (G.meantBoss) meantBossEnd(G.meantBoss); G.meantBoss = null;
  const S2 = G.mtScene; G.mtScene = null; const s = mtS(); if (!S2 || !s) return;
  if (S2.inT >= 2 && !S2.inv && S2.own && !s.lg.miss[S2.own]) s.lg.miss[S2.own] = { d: P.deaths | 0 };
}
function siteOwned(S2) { const A = mtInvokeAt(); for (const k in A) if (mtObj(A[k]).scene === S2.id && truthNamed(k)) return k; return null; }
// a scene this hero should meet while a named truth waits on it (scenePlace, 03e): the first such recipe whose floors hold f
function meantSceneDue(f) {
  if (meantOff() || !mtS()) return null; const A = mtInvokeAt(), s = P.story;
  for (const k in A) { const sc = mtObj(A[k]).scene; if (sc && truthNamed(k) && !s.lg.inv[k] && SCENE_RECIPES[sc] && SCENE_RECIPES[sc].floors.includes(f)) return sc; }
  return null;
}

/* ---- D. every frame, and drawing ---- */
let mtTick = 0;
function meantUpdate(dt) {
  const pl = G.pl, s = mtS(); if (!pl || !s || G.mode !== 'dungeon') return;
  const m = G.map, S2 = m && m.scene;
  if (S2) {
    G.mtScene = S2;
    if (S2.own === undefined) S2.own = siteOwned(S2);
    if (S2.own && sceneOn() && !S2.inv && mtHeroRoom() === S2.room) S2.inT = (S2.inT || 0) + dt;
    if (S2.names) { S2.names.t += dt; if (S2.names.t > 10.8) S2.names = null; }
    if (S2.cold) S2.cold.t += dt;
    if (S2.chain) { S2.chain.t += dt; const C = S2.chain.C; if (C && S2.chain.t > 3 && !S2.chain.back) { S2.chain.back = 1; if (C._g0) C.glow = C._g0; else delete C.glow; } }
  }
  for (const p of G.props) if (p.k === 'slate' && !p.used && dist(pl.x, pl.y, p.x, p.y) < 0.8) deepTake(p);
  const fs = G.floorSecs || 0;
  if (G.wStair && fs >= 3) { G.wStair = 0; const e = worldEnd(), t = e && mtWorld(e, 'stair'); if (t && !G.rift) toast(t, '#f3c98a', 8000); }
  if (G.wDeep && fs >= (G.wStair ? 99 : 6)) { G.wDeep = 0; const t = mtWorld('carry', 'deep'); if (t && worldIs('carry')) { s.wd.deep = 1; toast(t, '#cfc6e8', 6500); } }
  mtTick -= dt; if (mtTick <= 0) { mtTick = 0.5; if (worldIs('kindle') && !s.wd.stl && G.floor >= 21) { const t = mtWorld('kindle', 'still'); if (t && G.ens.some(e => e.stillK && !e.dead && !e.aggro && dist(e.x, e.y, pl.x, pl.y) < 7 && visAt(e.x, e.y))) { s.wd.stl = 1; toast(t, '#cfc6e8', 6000); saveLocal(); } } }
  if (G.fin && G.fin.phase === 'watch') watchUpdate(dt);
}
// after the light, where the hero can see: the names over the beds, the flame running down, the chamber's closing ring
function meantSceneDraw(sx, sy, lit) {
  const m = G.map, S2 = m && m.scene; if (!S2 || !sceneOn()) return;
  const N = S2.names;
  if (N) {
    const t = N.t, fs = Math.round(TS * 0.3), out = t > 10 ? Math.max(0, 1 - (t - 10) / 0.6) : 1;
    ctx.save(); ctx.font = `600 ${fs}px ${FB}`; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    N.list.forEach((q, i) => {
      const a = Math.min(1, Math.max(0, (t - i * 0.25) / 0.4)) * out; if (a <= 0) return;
      const X = sx(q.x), Y = sy(q.y) - TS * 0.55;
      ctx.globalAlpha = a; ctx.lineWidth = DPR * 3; ctx.strokeStyle = 'rgba(6,14,12,0.85)'; ctx.strokeText(q.n, X, Y);
      ctx.shadowColor = 'rgba(159,224,208,0.9)'; ctx.shadowBlur = DPR * 6; ctx.fillStyle = '#9fe0d0'; ctx.fillText(q.n, X, Y); ctx.shadowBlur = 0;
    });
    ctx.restore();
  }
  const C = S2.cold;
  if (C && lit(C.x, C.y)) {
    const X = sx(C.x), Y0 = sy(C.y) - TS * 0.62, Y1 = sy(C.y) + TS * 0.65, n = C.t < 2.5 ? 36 : 12, per = 1.2;
    const dot = ambDot('#ffb060'); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingEnabled = true;
    for (let i = 0; i < n; i++) {
      const k = ((C.t + i / n * per) % per) / per, side = (i % 2 ? 1 : -1) * TS * 0.12;
      // up out of the bowl and over (the first 30% of the loop), then straight down past the foot into the cracks
      const x = k < 0.3 ? X + side * (k / 0.3) * 1.2 + TS * 0.45 * Math.sin(k / 0.3 * 1.57) : X + side * 1.2 * (1 - (k - 0.3) / 0.7 * 0.6) + TS * 0.45;
      const y = k < 0.3 ? Y0 - TS * 0.25 * Math.sin(k / 0.3 * 3.14) : Y0 + (Y1 - Y0) * ((k - 0.3) / 0.7);
      const a = (k > 0.9 ? (1 - k) / 0.1 : 1) * 0.85, R = TS * 0.12;
      ctx.globalAlpha = a; ctx.drawImage(dot, x - R, y - R, R * 2, R * 2);   // one cached soft dot (ambDot), never a gradient per mote per frame
    }
    ctx.restore();
  }
  const Ch = S2.chain;
  if (Ch && Ch.t < 0.7) { const r = 5 * (1 - Ch.t / 0.7); ctx.save(); ctx.strokeStyle = hexA('#ff9a3a', 0.8 * (1 - Ch.t / 0.7) + 0.2); ctx.lineWidth = DPR * 3; ctx.beginPath(); ctx.ellipse(sx(Ch.x), sy(Ch.y), r * TS, r * TS * 0.5, 0, 0, 6.283); ctx.stroke(); ctx.restore(); }
}
// a vent of the element the extraction chamber killed: dark, no ember
function ventDead(h) { return !!G.ventOff && h.el === G.ventOff; }

/* ---- E. the world after the ending ---- */
function worldChose(id) {
  const s = mtS(); if (!s) return;
  s.ends[id] = (s.ends[id] | 0) + 1; s.wd.rd = s.wd.cn = s.wd.deep = s.wd.stl = 0;
  if (id === 'keep') s.ks.lantern = 1;
  logEv('endChosen');
}
// ACT.descend: a remembered descent; the line at the stair on the first floor of each of the first three
function meantDescend() { G.wStair = 0; const s = mtS(); if (!s || !worldEnd()) return; s.wd.rd = (s.wd.rd | 0) + 1; if (s.wd.rd <= 3 && mtWorld(worldEnd(), 'stair')) G.wStair = 1; }
function visBase() { return (G.visR || (worldIs('carry') && G.mode === 'dungeon' && !G.rift && !G.tut && G.floor >= 21 ? CARRY_SIGHT : 8)) + (typeof famSight === 'function' ? famSight() : 0); }
function visDeep() { return !G.visR && visBase() < 8; }
// the last call of storyFloor: the still ones, the slate, the darker floor's line
function worldFloor(f) {
  G.wDeep = 0;
  if (!mtS() || meantOff() || G.rift || G.tut) return;
  const m = G.map, s = P.story;
  if (worldIs('kindle') && f >= 21) {
    const R = mulberry32((mtSeed(m) ^ 0x57111) >>> 0);
    for (const e of G.ens) {
      const r = R();
      if (e.dead || e.boss || e.elite || e.mini || e.named || e.minion || e.key === 'hoarder' || e.egg || e.anchor || e.hollow || e.sleep || e.ice || e.fixed || e.aggro) continue;
      if (r < STILL_SHARE) e.stillK = 1;
    }
  }
  if (worldIs('carry') && f >= 21 && !s.wd.deep && mtWorld('carry', 'deep')) G.wDeep = 1;
  try { deepFloor(f); } catch (e) { /* a slate is a gift, never a reason to break a floor */ }
}
// a still one is drawn on one idle frame, darkened, no bob (render)
function meantStillDraw(e, drawSprX, sc) {
  const im = artFor(e.d, 0);
  if (im && !S.pixel) { drawSprX(im, e.x, e.y + 0.22 * sc, sc, e.face < 0, 0, poseReset()); ctx.globalAlpha = 0.45; drawSprX(sceneDark(im), e.x, e.y + 0.22 * sc, sc, e.face < 0, 0, poseReset()); ctx.globalAlpha = 1; return true; }
  ctx.globalAlpha = 0.6; drawSprX(hd(e.d.spr, e.d.pal, false, 0), e.x, e.y + 0.22 * sc, sc, e.face < 0, 0, poseReset()); ctx.globalAlpha = 1; return true;
}
// the dark at death under Kindle: one last line, then nothing ever again (null: as before)
function hollowWorld(c) {
  if (!worldIs('kindle')) return null; const s = P.story, t = mtWorld('kindle', 'last'); if (!t) return null;
  if (!s.wd.kl) { s.wd.kl = 1; s.hw.kn_last = c.D; s.lastHw = 'kn_last'; return { id: 'kn_last', t }; }
  return { t: '' };
}
function kindleSilent() { const s = mtS(); return !!(s && worldIs('kindle') && s.wd.kl); }
function meantRetired(id) { return mtRetire(worldEnd()).includes(id); }

// the camp
function worldCampClass() { const e = worldEnd(); return e && mtWorld(e, 'camp') ? ' end-' + e : ''; }   // with no words for this world, the camp is 3.11's
function worldCampHTML() { const e = worldEnd(), t = e && mtWorld(e, 'camp'); return t ? `<p class="wcamp">${esc(t)}</p>` : ''; }
function worldDescendHTML() { const e = worldEnd(), t = e && mtWorld(e, 'stair'); return t ? `<p class="wline">${esc(t)}</p>` : ''; }
function worldCamp(came) {
  const s = mtS(); if (!s) return; const cv = s.cv; G.wStair = 0;
  cv.dark = null;   // a new visit: what the dark said last time is gone
  if (!came) return;
  if (!worldIs('carry')) return;
  s.wd.cn = (s.wd.cn | 0) + 1;
  const lines = mtDark(), L = cv.cur && campLine(cv.cur.id); if (!lines.some(t => t) || (L && (L.pri | 0) >= 8)) return;
  const due = s.wd.cn >= 2 && ((s.wd.hwN | 0) === 0 || ((cv.n | 0) - (s.wd.hwc | 0) >= CAMP_DARK_GAP && mulberry32((((cv.n | 0) * 7919) + (s.lg.seed | 0)) >>> 0)() < CAMP_DARK_P));
  if (!due) return;
  let bi = -1, bv = 1e9; lines.forEach((t, i) => { if (t && (s.wd.dk[i] | 0) < bv) { bv = s.wd.dk[i] | 0; bi = i; } });
  cv.dark = bi; s.wd.dk[bi] = (s.wd.dk[bi] | 0) + 1; s.wd.hwc = cv.n | 0; s.wd.hwN = (s.wd.hwN | 0) + 1; logEv('campDark');
}
function campDarkHTML() { const s = mtS(), cv = s && s.cv; if (!cv || cv.dark === null || cv.dark === undefined || !worldIs('carry')) return ''; const t = mtDark()[cv.dark]; return t ? `<p class="campdark">${esc(t)}</p>` : ''; }
// Pell's closing page: at the first arrival from a descent after an ending, once he is named and has told it all
function pellClose(came, wrote) {
  const s = mtS(), e = worldEnd(); if (!s || !came || wrote || !e || !luckyNamed() || !('c8' in s.cv.seen) || !mtClose(e) || s.wd.pp[e]) return;
  s.wd.pp[e] = 1; urMark('w' + e); s.nw.roll = 1; logEv('pellClose');
}
function pellSigned() { const s = mtS(); return !!(s && luckyNamed() && 'c8' in s.cv.seen); }
function closePagesHTML() {
  const s = mtS(); if (!s) return '';
  return ['carry', 'keep', 'kindle'].filter(e => s.wd.pp[e] && mtClose(e)).map(e => `<button type="button" class="btn pgbtn" data-act="rollread" data-id="w${e}">${esc(mtStr(mtClose(e).title) || 'A clerk\'s page')}</button>`).join('');
}
// a correction in his hand (or another's) under an echo, once any ending is chosen
function echoFixHTML(n) {
  const s = mtS(); if (!s || !worldEnd()) return ''; const F = mtFix(n); if (!mtStr(F.t)) return '';
  const signed = pellSigned(), t = signed && mtStr(F.tn) ? F.tn : F.t;
  return `<p class="corr">${esc(t)}<small>${signed ? 'Pell, sixty years on' : 'in another hand'}</small></p>`;
}
// the camp's people under the ending: MEANT_CAMP after the shipped lines
function meantCampLines() { const L = mtCampLines(); if (typeof coCampSet !== 'undefined') for (const x of L) coCampSet.add(x); return L; }

/* ---- F. the Watch: floor 25 for a Warden ---- */
function meantWatch(F) {
  if (!worldIs('keep') || !P.story.fin || !mtWorld('keep', 'watch')) return false;
  for (const e of G.ens) if (e.boss) e.dead = true; G.ens = G.ens.filter(e => !e.dead); G.boss = null;
  F.phase = 'watch'; F.w = { n: 0, on: 0, t: 0, lean: 0 };
  showLore('Floor 25', 'Your watch', mtWorld('keep', 'watch'), 11000, null, null);
  return true;
}
function watchUpdate(dt) {
  const F = G.fin, W = F.w, pl = G.pl; if (!W || pl.dead) return;
  if (!W.on) {
    if (dist(pl.x, pl.y, F.x, F.y) < 7 && los(pl.x, pl.y, F.x, F.y)) {
      W.on = 1; W.t = 0;
      const L = (typeof BOSS_LINES !== 'undefined' && Array.isArray(BOSS_LINES) ? BOSS_LINES : []).find(x => x && x.id === 'y_keep');
      if (L && mtStr(L.t)) toast('"' + L.t + '"', '#ffd27a', 6500, facePic('ysolde', 32));
    }
    return;
  }
  W.t += dt;
  if (!W.lean) { if (W.n < 3 && W.t >= (W.n ? 2 : 2.5)) watchLean(F, W); return; }
  const left = G.ens.some(e => !e.dead && e.watch === W.n);
  if (W.n < 3 ? (!left || W.t >= 12) : (!left || W.t >= 25)) { W.lean = 0; W.t = 0; if (W.n >= 3) watchHeld(F); }
}
function watchLean(F, W) {
  W.n++; W.lean = 1; W.t = 0; F.dark = 9; sfx('rumble'); G.shake = Math.max(G.shake, 0.2);
  for (let i = 0; i < 3 + W.n; i++) {
    let x = F.x, y = F.y;
    for (let k = 0; k < 30; k++) { const a = rnd(6.28), r = rnd(5, 7), nx = F.x + Math.cos(a) * r, ny = F.y + Math.sin(a) * r; if (freeAt(nx, ny, 0.35)) { x = nx; y = ny; break; } }
    const e = spawnEnemy('shade', x, y, LAST_FLOOR, 0); e.aggro = true; e.watch = W.n; parts(x, y, 10, '#140f0d', 4);
  }
}
function watchHeld(F) {
  const s = P.story; F.phase = 'down'; F.cool = 1.5; F.dark = 0; G.visR = 0; updateVis(true);
  banner('The watch holds', ''); const t = mtWorld('keep', 'held'); if (t) later(1.2, () => { if (G.mode === 'dungeon') toast(t, '#ffd27a', 7000); });   // after the feat and bounty toasts the credit below may raise
  const q = mtNear(F.x + 1.4, F.y + 1.2, 1); G.props.push({ k: 'chest', x: q[0], y: q[1], vault: 1 });
  if (G.map && !G.map.stairs) G.map.stairs = { x: F.x, y: F.y + 2.5 };
  // the lead's ruling: the Watch counts as floor 25's boss kill for bounties, keys and Dread
  P.bossKills++; bountyTick('boss'); gainKey(1);
  if ((P.dread || 0) >= P.dreadMax && P.dreadMax < 10) { P.dreadMax++; toast('Dread ' + ROMAN[P.dreadMax] + ' unlocked at camp', '#ff7a5a'); }
  s.wd.ws = (s.wd.ws | 0) + 1; logEv('watchHeld'); sfx('legend'); checkFeats(); saveLocal();
}
function watchChip(F) { const W = F.w || { n: 0 }; return ['Your watch · the dark leans in · ' + W.n + ' of 3', W.n / 3, '#ffd27a']; }

/* ---- G. below the Flame: the slates ---- */
STORY_PROP.slate = 1;
function deepNext(f) {
  const s = P.story, A = mtDeepAt(), ids = Object.keys(A).filter(id => A[id] > 0 && mtNote(id)).sort((a, b) => A[a] - A[b]);
  for (const id of ids) { if (id in s.dn) continue; return A[id] <= f ? id : null; }
  return null;
}
function deepFloor(f) {
  const m = G.map; if (f <= LAST_FLOOR || G.rift || !m.start) return;
  const id = deepNext(f); if (!id) return;
  const Sh = compShape(m), path = Sh.path, R = mulberry32((mtSeed(m) ^ 0xDEE9) >>> 0); if (!path.length) return;
  // the first path tile at or past 60% in a room other than the start and the boss room; else the corridor past 60%; else a room earlier on the path
  for (const [k, inRoom] of [[0.6, 1], [0.6, 0], [0.3, 1], [0.15, 0]]) for (let i = Math.floor(path.length * k); i < path.length; i++) {
    const q = path[i], rm = roomAt(m, q[0], q[1]); if (inRoom ? (!rm || rm === m.start || rm === m.end || rm.boss) : !!rm) continue;
    const p = compNudge(m, q[0], q[1], (x, y) => roomAt(m, x, y) === rm); if (!p) continue;
    G.props.push({ k: 'slate', id, x: p[0] + 0.5, y: p[1] + 0.5, nomark: 1, ph: R() * 2.6 }); return;
  }
}
function deepTake(p) {
  const s = P.story, N = mtNote(p.id); p.used = p.gone = true; if (!N || p.id in s.dn) return;
  s.dn[p.id] = G.floor; urMark(p.id); logEv('deepNote');
  ring(p.x, p.y, 1.4, '#b9b3a5', 0.6); parts(p.x, p.y, 12, '#b9b3a5', 4); sfx('lore');
  hookToast(mtStr(N.hook) || mtStr(N.title) || 'A slate', null, p.id, '#b9b3a5');
  hudDirty(); saveLocal();
}
function meantDrawProp(p, drawSpr, sx, sy) {
  if (p.used || p.gone) return;
  const k = p.id === 'n8' && pic('h_slate_b') ? 'h_slate_b' : pic('h_slate') ? 'h_slate' : null;
  const im = !S.pixel && (k ? pic(k) : (pic('k_page', '#8a8a94') || pic('k_scroll', '#8a8a94')));
  if (!im) { const X = sx(p.x), Y = sy(p.y), u = Math.max(2, Math.round(5 * DPR * TS / 64)); ctx.fillStyle = 'rgba(138,138,148,0.9)'; ctx.fillRect(Math.round(X - u / 2), Math.round(Y - u / 2), u, u); return; }
  drawSpr(im, p.x, p.y + 0.2, 0.5, false, 0);
}
function deepChron() {
  const s = mtS(); if (!s) return ''; const A = mtDeepAt(), all = Object.keys(A).filter(id => mtNote(id)), got = all.filter(id => id in s.dn).sort((a, b) => A[a] - A[b]); if (!got.length) return '';
  const open = UI.mOpen === 'deep', fresh = got.some(id => s.nw[id] || (s.ur && s.ur[id] && urOk(id)));
  let h = `<div class="slab chap deepslab"><button type="button" class="chead" data-act="mchap" data-i="deep"><b>Below the Flame${fresh && !open ? '<span class="ndot"></span>' : ''}</b><small>${got.length} of ${all.length}</small></button>`;
  if (open) {
    h += '<div class="notip">';
    for (const id of got) { const N = mtNote(id), mark = mtDeepMark(id); h += `<div class="entry"><small>A slate found on floor ${s.dn[id]}</small><p${mark ? ' class="trace"' : ''}>${esc(N.t)}</p>${!mark && mtStr(N.by) ? `<p class="sig">— ${esc(N.by)}</p>` : ''}</div>`; delete s.nw[id]; }
    if (got.length < all.length) h += `<div class="entry miss"><small>The stair goes on.</small></div>`;
    h += '</div>';
  }
  return h + '</div>';
}

/* ---- H. the bestiary ---- */
function bestKinds() { return mtZones().reduce((a, z) => a.concat(z), []).filter(k => mtBest(k)); }
function bestKill(e) {
  const s = mtS(); if (!s || G.tut || !e || e.boss) return;
  const k = e.key, B = mtBest(k); if (!B) return;
  const n = s.bk[k] = Math.min(9999, (s.bk[k] | 0) + 1);
  if (n === 1) { s.nw.best = 1; logEv('bestNew'); tip('best', 'The Chronicle now keeps a bestiary.'); }
  if (n === mtBestAt(k) && mtStr(B.b)) { s.nw.best = 1; urMark('m' + k); hookToast('You have learned something about the ' + MON[k].name + '.', null, 'm' + k, '#e6dfc8'); logEv('bestMore'); }
}
function bestPicFill(root) {
  const els = (root || document).querySelectorAll('i.bpic[data-k]:not([data-on])');
  for (const el of els) {
    const k = el.dataset.k, D = MON[k]; el.dataset.on = 1; if (!D) continue;
    let u = null;
    if (!S.pixel) {
      if (k === 'hollow' && P) u = artURL('hero_' + P.origin, HOLLOW_T);
      if (!u) { artFor(D, 0); if (D._ak) u = artURL(D._ak, D._at); }
    }
    if (u) { el.innerHTML = `<img src="${u}" alt="">`; continue; }
    try { const c = hd(D.spr, D.pal, false, 0); if (c && c.width) { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d').drawImage(c, 0, 0); el.appendChild(o); } } catch (e) { /* a row without a portrait is text */ }
  }
}
function bestHTML() {
  const s = mtS(); if (!s) return ''; const kinds = bestKinds(), got = kinds.filter(k => s.bk[k] > 0); if (!got.length) return '';
  const open = UI.mOpen === 'best', fresh = !!s.nw.best;
  let h = `<div class="slab chap bestslab"><button type="button" class="chead" data-act="mchap" data-i="best"><b>The Bestiary${fresh && !open ? '<span class="ndot"></span>' : ''}</b><small>${got.length} of ${kinds.length} kinds</small></button>`;
  if (open) {
    h += '<div class="notip">';
    mtZones().forEach((z, i) => {
      const ks = z.filter(k => mtBest(k) && s.bk[k] > 0); if (!ks.length) return;
      h += `<small class="kick bzone">${esc(THEMES[i] ? THEMES[i].name : '')}</small>`;
      for (const k of ks) { const B = mtBest(k), n = s.bk[k], more = mtStr(B.b) && n >= mtBestAt(k); h += `<div class="bestrow"><i class="bpic" data-k="${esc(k)}"></i><div class="bt"><b>${esc(MON[k].name)}</b> <small>slain ${fmt(n)}</small><p>${esc(B.a)}</p>${more ? `<p class="bb">${esc(B.b)}</p>` : ''}</div></div>`; }
    });
    h += '</div>'; delete s.nw.best; setTimeout(() => bestPicFill($('pbody')), 0);
  }
  return h + '</div>';
}

/* ---- I. the reader: n<k> a slate, m<kind> the bestiary, w<ending> Pell's closing page ---- */
function meantDoc(k) {
  const s = mtS(); if (!s) return null; const t = k[0], id = k.slice(1);
  if (t === 'n') { const N = mtNote(k); if (!N || !(k in s.dn)) return null; const mark = mtDeepMark(k); return { kick: 'A slate found on floor ' + s.dn[k], face: null, title: mtStr(N.title) || 'A slate', text: N.t, tcls: mark ? 'trace' : '', foot: !mark && mtStr(N.by) ? `<p class="notip readby">— ${esc(N.by)}</p>` : '' }; }
  if (t === 'm') { const B = mtBest(id); if (!B || !(s.bk[id] > 0)) return null; const more = mtStr(B.b) && s.bk[id] >= mtBestAt(id); return { kick: 'The Bestiary', face: null, bpic: id, title: MON[id].name, text: B.a, foot: more ? `<p class="notip readtxt bb">${esc(B.b)}</p>` : '' }; }
  if (t === 'w') { const C = mtClose(id); if (!C || !s.wd.pp[id] || !ENDINGS[id]) return null; return { kick: 'The Lantern Company · ' + ENDINGS[id].title, face: 'pell', title: mtStr(C.title) || 'A clerk\'s page', text: vText(C.t, { cls: (ORIGINS[P.origin] ? ORIGINS[P.origin].name : 'hero').toLowerCase() }) }; }
  return null;
}
function meantFloor(k) { const s = mtS(); return s && k[0] === 'n' ? s.dn[k] | 0 : 0; }

/* ---- J. keepsakes on the camp painting ---- */
function keepsakeRule(id) {
  const s = P.story, ur = s.ur || {};
  switch (id) {
    case 'stone': return !!s.b[5] && (truthNamed('orrin') || !ur.b5);
    case 'bell': return s.o[4] === 2;
    case 'lantern': return !!(s.ends && s.ends.keep);
    case 'record': return !!s.b[15] && (truthNamed('cold') || !ur.b15);
    case 'link': return !!s.b[20] && (truthNamed('chain') || !ur.b20);
  }
  return false;
}
function keepsakeHas(id) { const s = mtS(); if (!s) return false; if (s.ks[id]) return true; if (!keepsakeRule(id) || !mtKeepSay(id)) return false; s.ks[id] = 1; return true; }
function keepsHeld() { return mtKeeps().filter(K => keepsakeHas(K.id) && mtKeepSay(K.id)); }
function keepURL(K) { return artURL('h_' + K.id) || (K.pic ? artURL(K.pic) : null); }
function keepPicHTML(K, cls) {
  if (S.pixel) return '';
  if (!artURL('h_' + K.id) && K.atlas && atlasHas('trophies', K.atlas)) { const a = atlasPic('trophies', K.atlas, 0, cls); if (a) return a; }
  const u = keepURL(K); return u ? `<img class="${cls}" src="${u}" alt="">` : '';
}
// the painting: each keepsake's picture with its foot at its spot (the lantern hangs from its top), and a 44 px button centred on it, under the plates and the people
const SCENE_AR = 720 / 680;
// the coder's check at 390 px (brief section 11): the opened link at the planner's spot (22, 49) lay 60% under the Pack plate; it lies on the open floor left of Lucky instead
const KEEP_SPOT = { link: [43, 73, 6] };
function keepsakesHTML() {
  if (!sightOn() || !P || !mtS()) return ''; const s = P.story; let h = '';
  for (const K of keepsHeld()) {
    const p = keepPicHTML(K, 'kpic'); if (!p) continue;
    const at = KEEP_SPOT[K.id] || mtArr(K.at), x = +at[0] || 50, y = +at[1] || 80, w = +at[2] || 7, hh = w * SCENE_AR, top = K.glow ? y : y - hh, cy = top + hh / 2, fresh = !s.wd.sk[K.id];
    s.wd.sk[K.id] = 1;
    h += `<i class="keepimg${K.glow ? ' glow' : ''}${fresh ? ' new' : ''}" data-id="${esc(K.id)}" aria-hidden="true" style="left:${x - w / 2}%;top:${top.toFixed(1)}%;width:${w}%">${p}</i>`;
    h += `<button type="button" class="keeps" data-act="keepsake" data-id="${esc(K.id)}" aria-label="${esc(K.name)}" style="left:${x}%;top:${cy.toFixed(1)}%;--kw:${w}%"></button>`;
  }
  return h;
}
// pixel mode (no painting), or a keepsake without its picture: a row of names under the fire slab, each a button
function keepRowHTML() {
  if (!P || !mtS()) return ''; const painted = sightOn() && document.body.classList.contains('camped');
  const L = keepsHeld().filter(K => !painted || !keepPicHTML(K, 'x')); if (!L.length) return '';
  return `<div class="keeprow"><small>Kept at the fire:</small> ${L.map((K, i) => `${i ? '<span aria-hidden="true">·</span> ' : ''}<button type="button" class="keepn" data-act="keepsake" data-id="${esc(K.id)}">${esc(K.name)}</button>`).join(' ')}</div>`;
}
let keepT = 0;
function keepsakeTap(id) {
  const K = mtKeeps().find(x => x.id === id); if (!K || !keepsakeHas(id)) return;
  const u = !S.pixel && keepURL(K), pic = u ? `<img class="face" src="${u}" alt="" style="width:32px;height:32px;object-fit:contain">` : '';
  toast(K.name + ' · ' + mtKeepSay(id), '#f3c98a', 7000, pic);
  document.body.classList.add('toastup'); clearTimeout(keepT); keepT = setTimeout(() => document.body.classList.remove('toastup'), 7100);
  logEv('keepsakeTap');
}

/* ---- K. the Chronicle: chapter V's named words; the ACT handlers ---- */
function ysoldeSaidHTML(i) {
  const s = mtS(); if (!s || i !== 4 || !(bvGet(LAST_FLOOR).named | 0)) return '';
  const lines = s.wd.ys.map(k => (k[0] === 'f' ? mtYsolde('first') : mtYsolde('again'))[+k.slice(1)]).filter(t => t);
  if (!lines.length) return '';
  return `<div class="entry"><small>What she said when you named it</small>${lines.map(t => `<p>${esc(t)}</p>`).join('')}<p class="sig">${facePic('ysolde', 36)}— Ysolde Varn</p></div>`;
}
function meantActs() { Object.assign(ACT, {
  mchap(d) { UI.mOpen = UI.mOpen === d.i ? null : d.i; },
  keepsake(d) { keepsakeTap(d.id); return 'none'; },
}); }

/* ---- L. the Guide ---- */
{ const g = GUIDE.find(x => x[0] === 'The descent'); if (g && !/bestiary/.test(g[1])) g[1] += '<p>The Chronicle keeps a bestiary: a line for each kind of thing you kill, and now and then a second. What you choose at the First Flame changes the camp and the stair, and every descent after it is a remembered one.</p>'; }
