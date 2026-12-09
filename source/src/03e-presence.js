/* ============ 3.10 PRESENCE: boss voices, Ysolde ahead, scenes that show what happened, provenance ============ */
// The words live in 01d-presence.js (the writer's file); this is the logic. Every table there may be short, missing a key, or empty: each use falls back
// to the 3.9 behaviour (no line, no trace, no provenance), never an error.
// Saved state (storyDefaults -> presenceDefaults, P.v stays 5): bv boss voice by floor { met, died, won, lvl, said: id -> meeting, last: slot -> id },
// ya { n: floors her light was seen, last: the last such floor }, ys shard id -> floor found, tr trace id -> times read, sc { last: recipe, n }.

const BOSS_AT = ['intro', 'mid', 'low', 'fall', 'named'];   // 'named' is kept for Invoke (3.11): a legal slot with no caller yet
function prVoice(f) { return (typeof BOSS_VOICE !== 'undefined' && BOSS_VOICE && BOSS_VOICE[f]) || null; }
function prLines() { return (typeof BOSS_LINES !== 'undefined' && Array.isArray(BOSS_LINES) ? BOSS_LINES : []).concat(typeof coNamedLines === 'function' ? coNamedLines() : []).filter(L => L && L.id && typeof L.t === 'string' && L.t && [5, 15, 20, 25].includes(L.b) && BOSS_AT.includes(L.at)); }   // 3.11: Orrin's named lines live in 01e
function prYA() { return typeof YSOLDE_AHEAD !== 'undefined' && YSOLDE_AHEAD && typeof YSOLDE_AHEAD === 'object' ? YSOLDE_AHEAD : {}; }
function prStr(t) { return typeof t === 'string' && t.trim() ? t : ''; }
function presenceDefaults() {
  const s = P.story;
  for (const k of ['bv', 'ys', 'tr']) if (!s[k] || typeof s[k] !== 'object') s[k] = {};
  s.ya = Object.assign({ n: 0, last: 0 }, s.ya && typeof s.ya === 'object' ? s.ya : {});
  s.sc = Object.assign({ last: '', n: 0 }, s.sc && typeof s.sc === 'object' ? s.sc : {});
  // a hero who has already beaten a boss has met him and won: his first-meeting line is not for them
  for (const f of [5, 15, 20]) if (s.b[f] && !s.bv[f]) s.bv[f] = { met: 1, died: 0, won: 1 };
  if (s.fin && !s.bv[25]) s.bv[25] = { met: 1, died: 0, won: 1 };
}

/* ---- A. boss voices and the name reveal ---- */
// the floor whose own boss this is (5, 10, 15, 20, 25), or 0 for rift guardians, Abyssal bosses and anything else
function bossF(e) {
  if (!e || !e.boss || G.rift || G.tut || G.floor > LAST_FLOOR || G.floor % 5) return 0;
  const f = G.floor, d = f === LAST_FLOOR ? FINAL_BOSS : BOSSES[(f / 5 - 1) % BOSSES.length];
  return d && e.name === d.name ? f : 0;
}
// the hero has read the chapter's answer (a kill alone is not enough; a save from before 3.9 with the boss slain counts as read)
function bossKnown(f) { const V = prVoice(f), s = P && P.story; return !!(V && V.name && s && s.b && ((s.b[f] && !(s.ur && s.ur['b' + f])) || (typeof coBoards === 'function' && coBoards().some(B => B.boss === f && truthNamed(B.id))))); }   // 3.11: or the chapter's truth is named
// what the hero sees: e.name itself never changes (logic, art and the camp's lines read it)
function bossShown(e) {
  const f = bossF(e), V = f && bossKnown(f) ? prVoice(f) : null, T = typeof BOSS_TITLE !== 'undefined' ? BOSS_TITLE : {};
  if (V) return { name: V.name, title: V.title || T[e.name] || '', face: V.face || BOSS_FACE[f / 5 - 1] };
  return { name: e ? e.name : '', title: e ? T[e.name] || '' : '', face: f ? BOSS_FACE[f / 5 - 1] : null };
}
function bossName(e) { return e && e.boss ? bossShown(e).name : e ? e.name : ''; }
function bvCol(f) { const V = prVoice(f); return (V && V.col) || '#e6dfc8'; }
function bvGet(f) {
  const s = P.story; if (!s.bv) s.bv = {};
  const v = s.bv[f] = Object.assign({ met: 0, died: 0, won: 0, lvl: 0 }, s.bv[f] && typeof s.bv[f] === 'object' ? s.bv[f] : {});
  if (!v.said || typeof v.said !== 'object') v.said = {}; if (!v.last || typeof v.last !== 'object') v.last = {};
  return v;
}
function bossCtx(f, e) {
  const v = bvGet(f), s = P.story;
  return { first: e && e._vfirst !== undefined ? !!e._vfirst : v.met === 0, died: v.died | 0, won: v.won | 0, stronger: (v.died | 0) > 0 && P.level >= (v.lvl | 0) + 2, known: f === LAST_FLOOR ? !!s.fin : bossKnown(f), ended: s.end || null, cls: P.origin };
}
function bossOk(L, c) {
  const w = L.if; if (!w || typeof w !== 'object') return true;
  for (const k in w) {
    const v = w[k];
    switch (k) {
      case 'first': case 'stronger': case 'known': if (!!c[k] !== !!v) return false; break;
      case 'diedMin': if (!(c.died >= v)) return false; break;
      case 'diedMax': if (!(c.died <= v)) return false; break;
      case 'wonMin': if (!(c.won >= v)) return false; break;
      case 'wonMax': if (!(c.won <= v)) return false; break;
      case 'ended': if (v === 1 || v === true ? !c.ended : !v ? !!c.ended : c.ended !== v) return false; break;
      case 'cls': if (c.cls !== v) return false; break;
      default: return false;   // a condition this build does not know never holds
    }
  }
  return true;
}
// the unheard eligible line with the most conditions; else the least recently said; never the same line twice running in a slot while another will do
function bossPick(f, at, e) {
  if (!P || !P.story) return null;
  const v = bvGet(f), c = bossCtx(f, e), el = prLines().filter(L => L.b === f && L.at === at && bossOk(L, c)); if (!el.length) return null;
  const said = v.said, pool = el.length > 1 ? el.filter(L => L.id !== v.last[at]) : el, un = pool.filter(L => !(L.id in said));
  let L;
  if (un.length) { const mx = Math.max(...un.map(vKeys)); L = un.find(x => vKeys(x) === mx); }
  else L = pool.slice().sort((a, b) => (said[a.id] | 0) - (said[b.id] | 0))[0];
  said[L.id] = v.met | 0; v.last[at] = L.id;
  return L;
}
// once per fight, where the entrance would start (whether or not it plays): the meeting is counted and the line under the banner chosen
function bossMeet(e, I) {
  const f = bossF(e); if (!f || f === 10 || !P || !P.story) return null;
  const v = bvGet(f); e._vfirst = v.met === 0 ? 1 : 0; v.met = (v.met | 0) + 1; companyMeet(e, f); meantMeet(e, f);
  const L = bossPick(f, 'intro', e); if (!L) return null;
  logEv('bossLine');
  if (I) { I.line = L.t; I.lineCol = bvCol(f); I.dur = 2.9; }
  else if (f !== LAST_FLOOR) later(0.6, () => { if (G.mode === 'dungeon' && !e.dead) toast('"' + L.t + '"', bvCol(f), 5500, facePic(bossShown(e).face, 32)); });
  return L;
}
// the one way a boss speaks in a fight: a toast with his face. Floors 5, 15 and 20 only (the Broodmother never speaks; Ysolde keeps her three canon lines)
function bossSay(e, at) {
  const f = bossF(e); if (!f || f === 10 || f === LAST_FLOOR || !P || !P.story) return false;
  const L = bossPick(f, at, e); if (!L) return false;
  toast('"' + L.t + '"', bvCol(f), 5500, facePic(bossShown(e).face, 32)); logEv('bossLine');
  return true;
}
// from bossAI every frame: one word at 60% life (not when the same blow enrages him: the low line takes that moment)
function bossVoiceTick(e) { if (!e._vmid && e.hp < e.maxHp * 0.6) { e._vmid = 1; if (e.hp >= e.maxHp * 0.3) bossSay(e, 'mid'); } }
// from storyBoss: his last word (chosen before this kill counts), then the kill is counted
function bossFell(e, f) {
  const bf = bossF(e); if (!bf || !P || !P.story) return;
  const L = bf !== LAST_FLOOR && bf !== 10 ? bossPick(bf, 'fall', e) : null, v = bvGet(bf); v.won = (v.won | 0) + 1;
  if (L) { const face = facePic(bossShown(e).face, 32); later(0.5, () => { if (G.mode === 'dungeon') { toast('"' + L.t + '"', bvCol(bf), 5500, face); logEv('bossLine'); } }); }
}
// from hollowAtDeath when a boss was awake
function bossDied(e) { const f = bossF(e); if (!f || !P || !P.story) return; const v = bvGet(f); v.died = (v.died | 0) + 1; v.lvl = P.level; }
// the entrance's third line: the spoken words in quotes under the plate
function bossLineDraw(I, W, H, pb, o) {
  if (!I.line || I.t < 0.9) return;
  const a = Math.min(1, (I.t - 0.9) / 0.3) * o, txt = '“' + I.line + '”', y = pb ? H * 0.62 : H * 0.42; let fs = Math.round(H * 0.13);   // the brief says 0.1 of the plate: 11 px on a phone; 0.13 is 14
  ctx.font = `italic 400 ${fs}px ${FB}`; const tw = ctx.measureText(txt).width; if (tw > W * 0.9) { fs = Math.max(8, Math.floor(fs * W * 0.9 / tw)); ctx.font = `italic 400 ${fs}px ${FB}`; }
  ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,0,0.9)'; ctx.fillText(txt, DPR * 1.5, y + DPR * 1.5); ctx.fillText(txt, -DPR, y + DPR);
  ctx.fillStyle = I.lineCol || '#e6dfc8'; ctx.fillText(txt, 0, y);
}
// the death screen and the camp read G.slain ("the Bone King"); the screen shows the name the hero knows him by
function bossSlainShown(src) { G.slainShown = src && src.boss && bossF(src) ? { k: G.slain, t: bossShown(src).name } : null; }
function slainText() { const S2 = G.slainShown; return S2 && S2.k === G.slain && S2.t ? S2.t : G.slain; }

/* ---- B. Ysolde ahead: her light on the way to the stairs, lamp oil where it stood, three notes in a hero's life ---- */
const YA_FLOORS = [16, 17, 18, 19, 21, 23, 24];
function yaRoll(f) { return mulberry32((f * 7919 + (P.story.ya.n | 0) * 104729 + Math.floor(P.time || 0) * 31 + (P.kills | 0)) >>> 0)() < 0.5; }   // its own stream: the floor's loot rolls are untouched
function yaOk(f) {
  const s = P && P.story; if (!s || presOff() || !YA_FLOORS.includes(f) || G.rift || G.tut || s.fin) return false;
  return !(s.ya.n | 0) || (s.ya.last !== f - 1 && yaRoll(f));
}
// breadth-first over floor tiles; [[x, y], ...] from a to b, or null
function tilePath(m, ax, ay, bx, by) {
  const W = m.w, a = ax + ay * W, b = bx + by * W; if (!m.t[a] || !m.t[b]) return null;
  const prev = new Int32Array(W * m.h).fill(-1), q = [a]; prev[a] = a;
  for (let i = 0; i < q.length && prev[b] < 0; i++) { const c = q[i], cx = c % W, cy = (c / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= m.h) continue; const n = nx + ny * W; if (m.t[n] && prev[n] < 0) { prev[n] = c; q.push(n); } } }
  if (prev[b] < 0) return null;
  const out = []; for (let c = b; ; c = prev[c]) { out.push([c % W, (c / W) | 0]); if (c === a) break; }
  return out.reverse();
}
function roomAt(m, x, y) { return m.rooms.find(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) || null; }
function yaShardFor(f) { const A = prYA(); return (Array.isArray(A.shards) ? A.shards : []).find(S2 => S2 && S2.id && Array.isArray(S2.band) && f >= S2.band[0] && f <= S2.band[1] && prStr(S2.t)) || null; }
// a stand, nudged up to two tiles so it keeps a tile clear of props and hazards
function yaNudge(m, x, y) {
  const room = roomAt(m, x, y), clear = (tx, ty) => m.t[ty * m.w + tx] && roomAt(m, tx, ty) === room && !G.props.some(p => dist(p.x, p.y, tx + 0.5, ty + 0.5) < 1.2) && !G.haz.some(h => dist(h.x, h.y, tx + 0.5, ty + 0.5) < 1.2);
  if (clear(x, y)) return [x, y];
  let best = null, bd = 9;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const tx = x + dx, ty = y + dy, d = Math.hypot(dx, dy); if (tx < 1 || ty < 1 || tx >= m.w - 1 || ty >= m.h - 1 || d > 2.3 || d >= bd || !clear(tx, ty)) continue; best = [tx, ty]; bd = d; }
  return best || [x, y];
}
// at the end of storyFloor: where her light waits, on the way from the start to the stairs
function yaSetup(f) {
  G.ya = null; if (!P || !P.story || !yaOk(f)) return;
  const m = G.map; if (!m.stairs || !m.start || !m.end) return;
  const path = tilePath(m, m.start.cx, m.start.cy, m.end.cx, m.end.cy); if (!path || path.length < 30) return;
  const ok = (i, not) => { const r = roomAt(m, path[i][0], path[i][1]); return r && r !== m.start && !r.boss && r !== not ? r : null; };
  let i1 = -1, i2 = -1, r1 = null;
  for (let i = Math.max(14, Math.floor(path.length * 0.4)); i < path.length; i++) if ((r1 = ok(i))) { i1 = i; break; }
  if (i1 < 0) return;
  for (let i = Math.max(i1 + 1, Math.floor(path.length * 0.75)); i < path.length; i++) if (ok(i, r1) && dist(path[i][0] + 0.5, path[i][1] + 0.5, m.stairs.x, m.stairs.y) >= 2) { i2 = i; break; }
  const st = [i1].concat(i2 >= 0 ? [i2] : []).map(i => { const q = yaNudge(m, path[i][0], path[i][1]); return { x: q[0] + 0.5, y: q[1] + 0.5, tx: q[0], ty: q[1] }; });
  const sh = yaShardFor(f);
  G.ya = { st, i: 0, x: st[0].x, y: st[0].y, phase: 'wait', path: null, pi: 0, a: 0, vis: false, f, shard: sh && !(sh.id in P.story.ys) ? sh.id : null, seen: false, say: false, t: 0 };
}
function yaAwake(r) { const pl = G.pl; return G.ens.some(e => !e.dead && e.aggro && !e.sleep && !e.ice && !e.egg && dist(e.x, e.y, pl.x, pl.y) < r); }
function yaUpdate(dt) {
  const Y = G.ya, pl = G.pl; if (!pl) return;
  for (const p of G.props) if (p.k === 'shard' && !p.used && dist(pl.x, pl.y, p.x, p.y) < 0.8) shardTake(p);   // 3.11: Ysolde's and the scraps
  if (!Y || Y.phase === 'gone') return;
  const s = P.story, d = dist(pl.x, pl.y, Y.x, Y.y);
  if (Y.phase === 'wait') Y.vis = d < 10 && los(pl.x, pl.y, Y.x, Y.y);   // while she moves or goes out, the light stays in view
  Y.a = clamp(Y.a + (Y.vis ? dt : -dt) / 0.6, 0, 1);
  if (Y.vis && !Y.seen) { Y.seen = true; if (!(s.ya.n | 0)) Y.say = true; s.ya.n = (s.ya.n | 0) + 1; s.ya.last = Y.f; logEv('yaSeen'); saveLocal(); }
  if (Y.say && !yaAwake(9)) { Y.say = false; const t = prStr(prYA().seen); if (t) toast(t, '#ffd27a', 6000); }
  if (Y.phase === 'wait' && Y.vis && d < 4.5) {
    const last = Y.i >= Y.st.length - 1;
    if (Y.i === 0) G.items.push({ k: 'oil', x: Y.x, y: Y.y, t: 0 });
    if (last) { Y.phase = 'out'; Y.t = 0.5; }
    else { const a = Y.st[Y.i], b = Y.st[Y.i + 1]; Y.path = tilePath(G.map, a.tx, a.ty, b.tx, b.ty) || [[b.tx, b.ty]]; Y.pi = 0; Y.phase = 'go'; }
  } else if (Y.phase === 'go') {
    let step = 7 * dt;
    while (step > 0 && Y.path && Y.pi < Y.path.length) { const q = Y.path[Y.pi], tx = q[0] + 0.5, ty = q[1] + 0.5, dd = dist(Y.x, Y.y, tx, ty); if (dd <= step) { Y.x = tx; Y.y = ty; step -= dd; Y.pi++; } else { Y.x += (tx - Y.x) / dd * step; Y.y += (ty - Y.y) / dd * step; step = 0; } }
    if (!Y.path || Y.pi >= Y.path.length) { Y.i++; const b = Y.st[Y.i]; Y.x = b.x; Y.y = b.y; Y.phase = 'wait'; Y.path = null; }
  } else if (Y.phase === 'out') {
    Y.t -= dt; Y.a = Math.min(Y.a, Math.max(0, Y.t / 0.5));
    if (Y.t <= 0) { Y.phase = 'gone'; Y.vis = false; Y.a = 0; if (Y.shard && !(Y.shard in s.ys)) G.props.push({ k: 'shard', x: Y.x, y: Y.y, id: Y.shard }); }
  }
}
function yaOilTake(g) {
  const pl = G.pl, A = prYA();
  if (pl.flask < flaskMax()) pl.flask++; else heal(G.st.maxHp * 0.15);
  num(pl.x, pl.y - 0.5, prStr(A.oil) || 'Lamp oil', '#ffd27a'); sfx('pick'); logEv('oil'); hudDirty();
}
function yaShardTake(p) {
  const s = P.story, sh = (prYA().shards || []).find(x => x && x.id === p.id); p.used = true; p.gone = true;
  if (!sh || p.id in s.ys) return;
  s.ys[p.id] = G.floor; s.nw[p.id] = 1; urMark(p.id); logEv('shardFound');
  ring(p.x, p.y, 1.6, '#ffd27a', 0.6); parts(p.x, p.y, 14, '#fff3b0', 4); sfx('lore');
  hookToast(prStr(sh.hook) || prStr(sh.title) || 'A fresh note', 'ysolde', p.id, '#ffd27a');
  hudDirty(); saveLocal();
}
function yaDoc(k) {
  const s = P.story, f = s.ys && s.ys[k], sh = f ? (prYA().shards || []).find(x => x && x.id === k) : null;
  return sh && prStr(sh.t) ? { kick: 'A fresh note · floor ' + f, face: 'ysolde', title: prStr(sh.title) || 'A fresh note', text: sh.t } : null;
}
// the Chronicle: found notes after the echoes of the chapter they were found in
function yaChron(C, open) {
  const s = P.story; let h = '', fresh = false;
  for (const sh of (prYA().shards || [])) { if (!sh || !s.ys || !(sh.id in s.ys)) continue; const f = s.ys[sh.id]; if (f < C.from || f > C.to || !prStr(sh.t)) continue; if (s.nw[sh.id]) fresh = true; h += `<div class="entry${s.nw[sh.id] ? ' new' : ''}"><small>A fresh note found on floor ${f}</small><p>${esc(sh.t)}</p><p class="sig">${facePic('ysolde', 36)}— Ysolde Varn, lately</p></div>`; if (open) delete s.nw[sh.id]; }
  return { h, fresh };
}

/* ---- C. scenes: one room on some floors where something is plainly wrong, and a pale mark or two on the floor ---- */
// pieces: [key, [[dx, dy], ...], options]. alt: the existing art when sheet 128's piece is missing (null: leave it out); altP: the only places the alt goes;
// ad: alt drawn dead; asc: alt scale; ag: alt glow; af: alt with a drawn flame. The camp's slept-in places fall back to straw on the floor.
const SCENE_RECIPES = {
  coffin: { floors: [1, 3, 4, 5], v: {
    a: { an: 't', S: [['q_coffin', [[-3, 0], [-2, 0], [-1, 0], [1, 0], [2, 0], [3, 0]], { alt: 'd_sarc', altP: [[-3, 0], [-1, 0], [1, 0], [3, 0]] }], ['q_coffin_open', [[0, 0]], { alt: 'd_rubble' }], ['q_coffin_lid', [[-1, 1]], { alt: null }]],
      G: [['g_cracks', [[0, 1], [1, 2]]]], T: [[0, 1], [3, 1]] },
    b: { an: 'c', S: [['q_coffin', [[-2, 1], [-2, -1], [-1, -2], [1, -2], [2, -1], [2, 1]], { alt: 'd_sarc', altP: [[-2, 1], [-2, -1], [2, -1], [2, 1]] }], ['q_coffin_open', [[0, -2]], { alt: 'd_rubble' }], ['q_coffin_lid', [[0, 1]], { alt: null }]],
      G: [['g_cracks', [[0, -1], [0, 0]]]], T: [[0, -1], [1, 1, 'q_coffin_lid']] } } },   // the second mark speaks of the lid: none without its picture
  candle: { floors: [1, 3, 4, 5], v: {
    a: { an: 'c', S: [['q_candles_dead', [[-2, -2], [0, -2], [2, -2], [-2, 0], [0, 0], [-2, 2], [0, 2], [2, 2]], { alt: 'd_candles', ad: 1 }], ['d_candles', [[2, 0]]]], T: [[1, 0], [-1, -1]] },
    b: { an: 't', S: [['q_candles_dead', [[-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0]], { alt: 'd_candles', ad: 1 }], ['q_candle_one', [[0, 1]], { alt: 'd_candles', asc: 0.7 }]], T: [[0, 2], [-3, 1]] } } },
  camp: { floors: [6, 8, 10, 11, 13], camp: 1, v: {
    a: { an: 'c', S: [['q_fire_dead', [[0, 0]], { alt: 'd_fire', ad: 1 }]], places: [[-2, -1], [-1, -2], [1, -2], [2, -1], [3, 0], [2, 1], [0, 2], [-2, 1], [-3, 0]], T: [[0, 1], [-1, 1]] },
    b: { an: 'c', S: [['q_fire_dead', [[0, 0]], { alt: 'd_fire', ad: 1 }]], places: [[-2, -1], [-1, -1], [0, -1], [1, -1], [2, -1], [-2, 1], [-1, 1], [1, 1], [2, 1]], G: [['g_snow', [[-1, 0], [1, 0]]]], T: [[0, 1], [2, 0]] } } },
  heap: { floors: [6, 8, 10], v: {
    a: { an: 'c', B: [['bat', -3, 0, 1], ['bat', -2, 0, 1], ['spider', -1, 0, 1], ['spider', 0, 0, 1], ['goblin', 1, 0, 1]], G: [['g_stain', [[2, 0]]], ['g_grate', [[3, 0]], { sc: 1.6 }]], T: [[-1, 1, '@bodies'], [3, 1]] },
    b: { an: 'c', S: [['d_well', [[0, 0]]]], B: [['bat', -2, -1], ['spider', 0, -2], ['goblin', 2, -1], ['spider', 2, 1], ['goblin', -2, 1]], G: [['g_stain', [[-1, 0], [1, 0]]]], T: [[1, 1, '@bodies'], [0, 1]] } } },
  frost: { floors: [11, 13, 15], v: {
    a: { an: 'c', S: [['p_brazier', [[-3, 0]]], ['d_ice', [[-3, -1]]], ['p_brazier_lit', [[3, 0]]], ['d_table', [[0, -2]]]], G: [['g_ice', [[-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0]]], ['g_snow', [[-2, 1]]]], T: [[-3, 1], [2, 0]] },
    b: { an: 'c', S: [['p_brazier_lit', [[0, -2]]], ['p_brazier', [[0, 2]]], ['d_ice', [[-1, 2]]], ['d_table', [[2, 0]]]], G: [['g_ice', [[0, 2], [0, 1], [0, 0]]], ['g_snow', [[-1, 1]]]], T: [[1, 2], [0, -1]] } } },
  extract: { floors: [16, 18, 19, 20], v: {
    a: { an: 'c', S: [['q_core', [[0, 0]], { alt: 'p_anchor', af: 1 }], ['q_vessel', [[-3, -2], [3, -2], [-3, 2]], { alt: 'd_cauldron', ag: [1.6, '#ffb060'] }], ['q_vessel_dark', [[3, 2]], { alt: 'd_cauldron', ad: 1 }], ['q_chain_end', [[2, 1]], { alt: 'd_chains', asc: 0.7 }]],
      G: [['g_scorch', [[0, 0]]]], ch: [[0, 0, -3, -2], [0, 0, 3, -2], [0, 0, -3, 2], [3, 2, 2.3, 1.4]], T: [[0, 1], [2, 2]] },
    b: { an: 'c', S: [['q_core', [[0, 1]], { alt: 'p_anchor', af: 1 }], ['q_vessel', [[-2, -2], [0, -2]], { alt: 'd_cauldron', ag: [1.6, '#ffb060'] }], ['q_vessel_dark', [[2, -2]], { alt: 'd_cauldron', ad: 1 }], ['q_chain_end', [[1, 0]], { alt: 'd_chains', asc: 0.7 }]],
      G: [['g_scorch', [[0, 1]]]], ch: [[0, 1, -2, -2], [0, 1, 0, -2], [2, -2, 1.6, -1.2]], T: [[-1, 1], [2, -1]] } } },
  hatch: { floors: [16, 18, 19, 20], v: {
    a: { an: 'c', G: [['q_hatch', [[0, 0]], { alt: 'g_grate', asc: 2.0 }], ['g_cracks', [[-1, 1], [1, -1]]]], S: [['d_chains', [[-2, -1], [2, -1], [-2, 1], [2, 1]]], ['d_anvil', [[-1, 0], [1, 0]]]],
      ch: [[-2, -1, 0, 0], [2, -1, 0, 0], [-2, 1, 0, 0], [2, 1, 0, 0]], T: [[0, 1, 'q_hatch'], [2, 0]] },
    b: { an: 'c', G: [['q_hatch', [[0, 0]], { alt: 'g_grate', asc: 2.0 }]], S: [['d_cage', [[-2, -1]]], ['q_lectern', [[2, -1]], { alt: 'd_table' }], ['d_anvil', [[0, -1]]], ['d_chains', [[-2, 1], [2, 1]]]],
      ch: [[-2, 1, 0, 0], [2, 1, 0, 0]], T: [[0, 1, 'q_hatch'], [2, 0]] } } },
  still: { floors: [21, 23, 24], v: {
    a: { an: 'c', S: [['p_lamp', [[0, 0]]]], ST: [['hound', -3, 0], ['shade', -2, -2], ['voidmage', 2, -2], ['shade', 3, 0], ['hound', 2, 2], ['shade', -2, 2]], T: [[0, 1], [-2, 0]] },
    b: { an: 'c', S: [['p_lamp', [[0, -2]]]], lamp: [0, -2], ST: [['shade', -3, 0], ['hound', -2, 1], ['shade', -1, 2], ['voidmage', 1, 2], ['shade', 2, 1], ['hound', 3, 0]], T: [[0, -1], [0, 1]] } } },
};
// where the origin may sit when the room's own centre does not fit: the same picture, a tile or two off centre (a row along the back wall slides along it)
const SCENE_SLIDE_C = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]], SCENE_SLIDE_T = [[0, 0], [1, 0], [-1, 0], [2, 0], [-2, 0]];
const SCENE_SLIDE_DUE = [[2, 0], [-2, 0], [0, 2], [0, -2], [2, 1], [-2, 1], [2, -1], [-2, -1], [1, 2], [-1, 2], [1, -2], [-1, -2]];   // 3.12: a recipe a named truth waits on may sit two tiles off centre
const SCENE_FLOORS = [1, 3, 4, 5, 6, 8, 10, 11, 13, 15, 16, 18, 19, 20, 21, 23, 24];
const CAMP_SLEPT = { 6: 9, 8: 9, 10: 6, 11: 5, 13: 4 };
Object.assign(DRESS, { q_coffin: { s: 1.25 }, q_coffin_open: { s: 1.25 }, q_coffin_lid: {}, q_candles_dead: {}, q_candle_one: { s: 0.7, glow: [2.2, '#ff963c'] }, q_bedroll: {}, q_bedroll_b: {}, q_bedroll_tied: { s: 0.8 }, q_fire_dead: {},
  q_core: { glow: [2.4, '#ff9a3a'] }, q_vessel: { s: 1.1, glow: [1.8, '#ffb060'] }, q_vessel_dark: { s: 1.1 }, q_chain_end: { s: 0.8 }, q_lectern: {}, p_brazier: { s: 1 }, p_brazier_lit: { s: 1, glow: [3.6, '#ff963c'] }, p_lamp: { s: 1.05 } });
function sceneZone(f) { return Math.min(4, Math.floor((f - 1) / 5)); }
const presOff = () => typeof window !== 'undefined' && !!window.__noPresence;   // test/presence.py: the same floor with nothing of this file placed
function sceneAllowed(f) { return !!(P && P.story && !presOff() && !S.pixel && !G.rift && !G.tut && SCENE_FLOORS.includes(f)); }
function sceneOn() { return !S.pixel && G.mode === 'dungeon' && !!(G.map && G.map.scene); }
// the line a trace says: SCENE_LINES[recipe][variant or camp state][0 or 1]
function sceneLine(id) { const q = String(id).split('.'), T = typeof SCENE_LINES !== 'undefined' && SCENE_LINES ? SCENE_LINES[q[0]] : null, a = T && T[q[1]]; return Array.isArray(a) ? prStr(a[(+q[2] || 1) - 1]) : ''; }
function sceneKey(id, v, f) { return id === 'camp' ? 'n' + (CAMP_SLEPT[f] || 9) : v; }
function sceneTraceIds(id, v, f) { return [1, 2].map(n => id + '.' + sceneKey(id, v, f) + '.' + n); }
function sceneSeenZone(f) { const s = P.story, z = sceneZone(f); return Object.keys(s.tr || {}).some(k => { const R = SCENE_RECIPES[k.split('.')[0]]; return R && R.floors.some(x => sceneZone(x) === z); }); }
// the pieces of one variant at one origin, mirrored or not: { S: [...], G: [...], T: [...], ch: [...], tiles: [[tx, ty], ...] }
function sceneLay(id, vk, r, mir, f, o) {
  const V = SCENE_RECIPES[id].v[vk], top = V.an === 't', ox = r.cx + (o ? o[0] : 0), oy = (top ? r.y : r.cy) + (o ? o[1] : 0), mx = mir ? -1 : 1, out = { S: [], G: [], T: [], ch: [], tiles: [], places: [] };
  const at = (dx, dy) => { const tx = ox + dx * mx, ty = oy + dy; out.tiles.push([tx, ty]); return [tx + 0.5, ty + 0.5 - (top && dy === 0 ? 0.1 : 0)]; };
  const has = (L, p) => L.some(q => q[0] === p[0] && q[1] === p[1]);
  const addS = (k, p, o) => {
    o = o || {}; let key = k, d = { sc: o.sc, dead: o.dead }; const [x, y] = at(p[0], p[1]);
    if (!pic(k) && k[0] === 'q') {
      if (!o.alt || (o.altP && !has(o.altP, p))) return;
      key = o.alt; d = { sc: o.asc, dead: o.ad, glow: o.ag, flame: o.af };
    }
    out.S.push(Object.assign({ k: key, x, y, fl: !!mir, scene: 1 }, d));
  };
  for (const [k, pts, o] of (V.S || [])) for (const p of pts) addS(k, p, o);
  for (const [k, pts, o] of (V.G || [])) for (const p of pts) { if (k === 'g_snow' && id === 'camp' && sceneZone(f) !== 2) continue;   // 3.12: the Vault's snow stays in the Vault (a due camp in the Caverns may take this layout)
    const [x, y] = at(p[0], p[1]); let key = k, sc = o && o.sc; if (!pic(k) && k[0] === 'q') { if (!o || !o.alt) continue; key = o.alt; sc = o.asc; } out.G.push({ k: key, x, y, rot: 0, fx: !!mir, sc, scene: 1 }); }
  if (V.places) {   // the camp: nine places, the first U slept in
    const U = CAMP_SLEPT[f] || 9;
    V.places.forEach((p, i) => {
      if (i < U) out.places.push([ox + p[0] * mx + 0.5, oy + p[1] + 0.5]);   // 3.12: where each slept-in place is, in order
      if (i < U) { const k = i % 2 ? 'q_bedroll_b' : 'q_bedroll'; if (pic(k)) addS(k, p); else { const [x, y] = at(p[0], p[1]); out.G.push({ k: 'g_straw', x, y, rot: i % 4, fx: !!(i % 2), scene: 1 }); } }
      else addS('q_bedroll_tied', p, { alt: 'p_bag', asc: 0.7 });
    });
  }
  const bodyOk = animOn() && typeof ANIM_SRC !== 'undefined';
  for (const [mon, dx, dy, face] of (V.B || [])) {   // the dead laid out: a monster's last death frame; d_bones when the sheets are off
    const [x, y] = at(dx, dy), d = MON[mon], A = bodyOk && d ? (animFor(d), d._an || d._ak) : null, fc = (face !== undefined ? face : dx > 0 ? -1 : 1) * mx;
    if (A && ANIM_SRC[A]) out.S.push({ k: 'd_bones', x, y, fl: fc < 0, body: mon, face: fc, scene: 1, flat: 1 }); else out.S.push({ k: 'd_bones', x, y, fl: !!mir, scene: 1 });
  }
  const lamp = V.lamp || [0, 0];
  for (const [mon, dx, dy] of (V.ST || [])) {   // the standing dead: a monster's first pose, darkened, facing the lamp
    const [x, y] = at(dx, dy), fc = (dx > lamp[0] ? -1 : 1) * mx;
    if (MON[mon] && artFor(MON[mon], 0)) out.S.push({ k: 'd_idol', x, y, fl: fc < 0, stand: mon, face: fc, scene: 1 }); else out.S.push({ k: 'd_idol', x, y, fl: !!mir, scene: 1 });
  }
  for (const c of (V.ch || [])) out.ch.push([ox + c[0] * mx + 0.5, oy + c[1] + 0.5, ox + c[2] * mx + 0.5, oy + c[3] + 0.5]);
  // a mark that speaks of something only the painted piece shows is placed only with that piece (3.10.1: '@bodies' = the dead drawn from their death frames, not bone piles)
  const gate = g => !g || (g === '@bodies' ? out.S.some(d => d.body) && !out.S.some(d => d.k === 'd_bones' && !d.body) : !!pic(g));
  (V.T || []).forEach((p, i) => { const [x, y] = at(p[0], p[1]); if (gate(p[2])) out.T.push({ x, y: Math.floor(y) + 0.5, n: i + 1 }); });
  return out;
}
// does a variant fit this room? every tile inside, off the doorways, and nothing of the floor's own inside its box (a wall torch over it is taken down instead)
function sceneFits(m, r, id, vk, mir, f, o) {
  if (r === m.start || r === m.end || r.boss) return false;
  const V = SCENE_RECIPES[id].v[vk], top = V.an === 't', ox = r.cx + (o ? o[0] : 0), oy = (top ? r.y : r.cy) + (o ? o[1] : 0), mx = mir ? -1 : 1, W = m.w, t = m.t, pts = [];
  for (const k of ['S', 'G']) for (const e of (V[k] || [])) for (const p of e[1]) pts.push(p);
  for (const k of ['B', 'ST']) for (const e of (V[k] || [])) pts.push([e[1], e[2]]);
  for (const p of (V.T || []).concat(V.places || [])) pts.push(p);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  const door = (x, y) => (x === r.x && t[y * W + x - 1]) || (x === r.x + r.w - 1 && t[y * W + x + 1]) || (y === r.y && t[(y - 1) * W + x]) || (y === r.y + r.h - 1 && t[(y + 1) * W + x]);
  const nearDoor = (x, y) => { for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const a = x + dx, b = y + dy; if (a >= r.x && a < r.x + r.w && b >= r.y && b < r.y + r.h && door(a, b)) return true; } return false; };
  for (const p of pts) {
    const x = ox + p[0] * mx, y = oy + p[1];
    if (x < r.x || x >= r.x + r.w || y < r.y || y >= r.y + r.h || !t[y * W + x] || nearDoor(x, y)) return false;
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
  }
  const inBox = (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
  const near = (x, y) => x >= x0 - 1 && x <= x1 + 1 && y >= y0 - 1 && y <= y1 + 1;   // and a tile of room around it, so a chest or a trap does not stand in the picture
  if (G.props.some(p => near(Math.floor(p.x), Math.floor(p.y))) || G.haz.some(h => near(Math.floor(h.x), Math.floor(h.y)))) return false;
  if (m.stairs && inBox(Math.floor(m.stairs.x), Math.floor(m.stairs.y))) return false;
  for (const ck of cracksOf(m)) if (inBox(ck.x, ck.y) || inBox(Math.floor(ck.cx), Math.floor(ck.cy))) return false;
  if (G.ya && G.ya.st.some(q => q.tx >= x0 - 2 && q.tx <= x1 + 2 && q.ty >= y0 - 2 && q.ty <= y1 + 2)) return false;
  return true;
}
// from dressFloor, after its busy list is built: at most one scene, its own random stream (a floor without one dresses exactly as in 3.9)
function scenePlace(m, busy) {
  m.scene = null; const f = m.f; if (!sceneAllowed(f) || G.floor !== f) return;
  const s = P.story, R = mulberry32(((m.f * 7919 + m.w * 31 + m.rooms.length * 131 + m.rooms[0].x * 17 + m.rooms[0].y) ^ 0x5CE7E) >>> 0), ri = n => Math.floor(R() * n);
  const force = typeof window !== 'undefined' && window.__scene ? String(window.__scene).split('.') : null;
  const due = !force && typeof meantSceneDue === 'function' ? meantSceneDue(f) : null;   // 3.12: a named truth waits on this recipe: no skip, never filtered out, tried first
  if (!force && !due && sceneSeenZone(f) && R() >= 0.6) return;
  let ids = Object.keys(SCENE_RECIPES).filter(id => SCENE_RECIPES[id].floors.includes(f) && (id !== s.sc.last || id === due));
  if (force) ids = SCENE_RECIPES[force[0]] && (SCENE_RECIPES[force[0]].floors.includes(f) || force[2] === 'any') ? [force[0]] : [];
  if (!ids.length) return;
  const unread = (id, v) => sceneTraceIds(id, v, f).some(k => sceneLine(k) && !(k in s.tr));
  const vOf = id => SCENE_RECIPES[id].camp ? (id === due ? (sceneZone(f) === 1 ? ['a', 'b'] : ['b', 'a']) : [sceneZone(f) === 1 ? 'a' : 'b']) : Object.keys(SCENE_RECIPES[id].v);   // 3.12: a due camp may take its other layout
  ids = ids.map(id => [id, ri(1000)]).sort((a, b) => a[1] - b[1]).map(a => a[0]);
  ids.sort((a, b) => (vOf(b).some(v => unread(b, v)) ? 1 : 0) - (vOf(a).some(v => unread(a, v)) ? 1 : 0));
  if (due && ids.includes(due)) ids = [due].concat(ids.filter(x => x !== due));
  for (const id of ids) {
    let vs = vOf(id); if (force && force[1] && vs.includes(force[1])) vs = [force[1]];
    if (id !== due || !SCENE_RECIPES[id].camp) { vs = vs.map(v => [v, ri(1000)]).sort((a, b) => a[1] - b[1]).map(a => a[0]); vs.sort((a, b) => (unread(id, b) ? 1 : 0) - (unread(id, a) ? 1 : 0)); }
    const mir0 = R() < 0.5;
    for (const vk of vs) for (const mir of [mir0, !mir0]) {
      const top = SCENE_RECIPES[id].v[vk].an === 't', fits = [];
      for (const r of m.rooms) { const o = (top ? SCENE_SLIDE_T : id === due ? SCENE_SLIDE_C.concat(SCENE_SLIDE_DUE) : SCENE_SLIDE_C).find(o => sceneFits(m, r, id, vk, mir, f, o)); if (o) fits.push([r, o]); }
      if (!fits.length) continue;
      const [r, o] = fits[ri(fits.length)], L = sceneLay(id, vk, r, mir, f, o);
      m.dressS.push(...L.S); m.dressG.push(...L.G);
      m.scene = { id, v: vk, state: sceneKey(id, vk, f), room: r, mir, chains: L.ch, traces: [], places: L.places };
      L.T.forEach(q => { const tid = id + '.' + sceneKey(id, vk, f) + '.' + q.n; if (!sceneLine(tid)) return; const p = { k: 'trace', x: q.x, y: q.y, id: tid, armed: true }; G.props.push(p); m.scene.traces.push(p); });
      for (const [x, y] of L.tiles) busy.push([x + 0.5, y + 0.5, 0.8]);
      // a wall torch over the scene would stand in its pieces: it is taken down (light only; nothing else reads the torches)
      { const tl = L.tiles; m.torches = (m.torches || []).filter(tc => !tl.some(q => Math.abs(q[0] + 0.5 - tc.x) < 1.2 && q[1] === Math.floor(tc.y) + 1)); }
      s.sc.last = id; s.sc.n = (s.sc.n | 0) + 1;
      return;
    }
  }
}
// standing on a trace for half a second, with nothing awake within six tiles: its line, once per standing
function traceUpdate(dt) {
  const m = G.map; if (!m || !m.scene || !m.scene.traces.length) return;
  const pl = G.pl, s = P.story, on = sceneOn();
  for (const p of m.scene.traces) {
    const d = dist(pl.x, pl.y, p.x, p.y);
    if (!p.armed) { if (d > 2) p.armed = true; p.hold = 0; continue; }
    if (!on || d > 0.9) { p.hold = Math.max(0, (p.hold || 0) - dt * 2); continue; }
    if (yaAwake(6)) { p.hold = 0; continue; }
    if (!holdNear(p, dt, 0.6, 0.5)) continue;
    p.armed = false; p.hold = 0;
    const line = sceneLine(p.id); if (!line) continue;
    const first = !(p.id in s.tr); s.tr[p.id] = (s.tr[p.id] | 0) + 1;
    toast(line, '#ffe9a0', 8000); if (first) logEv('traceSeen'); saveLocal();
  }
}
function traceDraw(p, X, Y) {
  if (!sceneOn() || p.k !== 'trace') return;
  const t = G.time, seen = P.story.tr && p.id in P.story.tr, a = seen ? 0.2 : 0.35 + (Math.sin(t * 2.6 + p.x) * 0.5 + 0.5) * 0.25;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = hexA('#ffe9a0', a); ctx.lineWidth = DPR * 1.6;
  for (const k of [0.32, 0.5]) { ctx.beginPath(); ctx.ellipse(X, Y, TS * k, TS * k * 0.5, 0, 0, 6.283); ctx.stroke(); }
  const g = ctx.createRadialGradient(X, Y, 0, X, Y, TS * 0.5); g.addColorStop(0, hexA('#ffe9a0', a * 0.6)); g.addColorStop(1, hexA('#ffe9a0', 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(X, Y, TS * 0.5, TS * 0.25, 0, 0, 6.283); ctx.fill();
  if (!seen) for (let i = 0; i < 3; i++) { const k = (t * 0.45 + i / 3) % 1; ctx.fillStyle = hexA('#ffe9a0', a * (1 - k) * 1.4); ctx.beginPath(); ctx.arc(X + Math.sin(i * 2.1 + t) * TS * 0.18, Y - k * TS * 0.9, DPR * 1.8, 0, 6.283); ctx.fill(); }
  ctx.restore(); holdArc(p, X, Y - TS * 0.4, '#ffe9a0');
}
// a scene's own standing pieces: a monster's last death frame, or one standing still in the dark
const sceneDk = new WeakMap();
function sceneDark(img) { let k = sceneDk.get(img); if (!k) { k = document.createElement('canvas'); k.width = img.width; k.height = img.height; k.art = img.art; k.fk = img.fk; const x = k.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#080606'; x.fillRect(0, 0, k.width, k.height); sceneDk.set(img, k); } return k; }
function sceneDrawS(d, drawSpr, shadow, lit) {
  const D = MON[d.body || d.stand]; let img = null, sc = (D && D.scale) || 1, flip = d.face < 0;
  if (d.body && D) {
    const k = D._an || D._ak, A = k ? ANIMS[k] : null;
    if (!A && k && animOn()) animLoad(k);
    if (A && A.ok && A.M.acts.death) { A.used = animFloor; const fr = A.M.acts.death[0], op = A.M.acts.death[2] || {}, i = fr[fr.length - 1]; img = animFrame(A, i, D._an ? null : D._at); if (op.flip && op.flip.includes(i)) flip = !flip; }
    else if (!A || A.bad || !animOn()) { img = pic('d_bones'); sc = 0.95; flip = d.fl; }
    if (!img) return;
    ctx.globalAlpha = 0.94; drawSpr(img, d.x, d.y + 0.22 * sc, sc, flip); if (!lit(d.x, d.y) || d.old) { ctx.globalAlpha = d.old ? (lit(d.x, d.y) ? 0.5 : 0.75) : 0.6; drawSpr(sceneDark(img), d.x, d.y + 0.22 * sc, sc, flip); } ctx.globalAlpha = 1; return;   // 3.10.1: old remains are long dead, darker
  }
  img = D ? artFor(D, 0) : null; if (!img) { img = pic('d_idol'); sc = 1.1; flip = d.fl; } if (!img) return;
  shadow(d.x, d.y + 0.1, 0.3 * sc); drawSpr(img, d.x, d.y + 0.22 * sc, sc, flip);
  ctx.globalAlpha = lit(d.x, d.y) ? 0.6 : 0.85; drawSpr(sceneDark(img), d.x, d.y + 0.22 * sc, sc, flip); ctx.globalAlpha = 1;
}
// the scene's chains: dashed lines from point to point, flat on the floor
let presSX = null, presSY = null;   // this frame's tile-to-screen, kept for the scene's drawn flame
function sceneChains(m, sx, sy, seenAt) {
  presSX = sx; presSY = sy; const S2 = m.scene; if (!S2 || !S2.chains.length) return;
  ctx.strokeStyle = 'rgba(120,112,118,0.85)'; ctx.lineWidth = DPR * 2.5; ctx.setLineDash([TS * 0.14, TS * 0.1]);
  for (const c of S2.chains) { if (!seenAt(c[0], c[1]) || !seenAt(c[2], c[3])) continue; ctx.beginPath(); ctx.moveTo(sx(c[0]), sy(c[1])); ctx.lineTo(sx(c[2]), sy(c[3])); ctx.stroke(); }
  ctx.setLineDash([]);
}

/* ---- the props this file adds to the story's set ---- */
STORY_PROP.trace = 1; STORY_PROP.shard = 1;
PROP_LABEL.shard = ['A fresh note', '#ffd27a'];
MINI_COL.shard = '#ffd27a';
function presDrawProp(p, drawSpr, sx, sy) {
  const X = sx(p.x), Y = sy(p.y);
  if (p.k === 'trace') return traceDraw(p, X, Y);
  if (p.k === 'shard' && !p.used) {
    const g = ctx.createLinearGradient(0, Y - TS * 2.2, 0, Y); g.addColorStop(0, 'rgba(255,210,122,0)'); g.addColorStop(1, 'rgba(255,210,122,0.4)'); ctx.fillStyle = g; ctx.fillRect(X - TS * 0.12, Y - TS * 2.2, TS * 0.24, TS * 2.2);
    const a = pic('p_echo', '#ffd27a'); drawSpr(a || hd('echo', { w: '#fff3d0', k: '#a8803a' }), p.x, p.y + 0.2, a ? 0.8 : 0.62, false, 0.14 + Math.sin(G.time * 3 + p.x) * 0.05);
  }
}
// her light, the shard's glow, a mark's faint warmth: drawn after the dark, the same in pixel mode
function presGlow(glow) {
  const Y = G.ya;
  if (Y && Y.a > 0.01) { glow(Y.x, Y.y - 0.3, 2.2 * flick(7), '#ffd27a', 0.4 * Y.a); glow(Y.x, Y.y - 0.3, 0.35, '#fff3b0', 0.95 * Y.a); }
  const m = G.map;
  for (const p of G.props) {
    if (p.k === 'shard' && !p.used && !p.nomark && m.seen[Math.floor(p.y) * m.w + Math.floor(p.x)]) glow(p.x, p.y, 1.5, '#ffd27a', 0.3);
    else if (p.k === 'trace' && sceneOn() && m.seen[Math.floor(p.y) * m.w + Math.floor(p.x)]) glow(p.x, p.y, 0.9, '#ffe9a0', P.story.tr && p.id in P.story.tr ? 0.06 : 0.14);
  }
}
function presLights(add) { const Y = G.ya; if (Y && Y.a > 0.01) add(Y.x, Y.y, 3.4 * flick(7), '#ffd27a', 0.85 * Y.a); }
function presUpdate(dt) { yaUpdate(dt); traceUpdate(dt); companyUpdate(dt); meantUpdate(dt); }

/* ---- D. provenance: one line of history under a legendary's power and a set's name ---- */
function provText(power) { return typeof PROVENANCE !== 'undefined' && PROVENANCE ? prStr(PROVENANCE[power]) : ''; }
function setProvText(id) { return typeof SET_PROVENANCE !== 'undefined' && SET_PROVENANCE ? prStr(SET_PROVENANCE[id]) : ''; }
function provHTML(t) { return t ? `<p class="prov">${esc(t)}</p>` : ''; }

/* ---- E. the Guide ---- */
{ const g = GUIDE.find(x => x[0] === 'The descent'); if (g && !/plainly wrong/.test(g[1])) g[1] += '<p>Now and then a room holds something that is plainly wrong, and a pale mark on the floor. Stand on the mark to see what happened there.</p>'; }
