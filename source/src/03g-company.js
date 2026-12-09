/* ============ 3.11 THE COMPANY: the roll, the shards, the Ledger, Invoke, Pell ============ */
// The words live in 01e-company.js (the writer's file); this is the logic. Every table there may be short, missing a key or empty: each use falls back
// to the 3.10.1 behaviour (no token, no shard, no board, no line), never an error. window.__noCompany turns every placement off (the fixed-seed comparison).
// Saved state (storyDefaults -> companyDefaults, P.v stays 5): co roll id -> floor found (1 for Pell); lg { t truths named, try wrong tries, inv invoked,
// miss owed accusations, fix lies answered, gl a glove line shown, n13 a "not thirteen" bet shown, sp shard id -> times placed, seen board id -> looked at,
// seed the hero's own answer order, boon the Ninth Lantern announced }; pc { pg Pell's pages written }.

/* ---- A. the tables, each safe to read ---- */
function coObj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
function coStr(t) { return typeof t === 'string' && t.trim() ? t : ''; }
function coRoll() { return typeof ROLL !== 'undefined' && Array.isArray(ROLL) ? ROLL.filter(r => r && r.id) : []; }
function coRollOf(id) { return coRoll().find(r => r.id === id) || null; }
function coRT(id) { return coObj(coObj(typeof ROLL_TEXT !== 'undefined' ? ROLL_TEXT : null)[id]); }
function coShards() { return coObj(typeof SHARDS !== 'undefined' ? SHARDS : null); }
function coShard(id) { const S2 = coObj(coShards()[id]); return coStr(S2.t) ? S2 : null; }
function coShardAt() { return coObj(typeof SHARD_AT !== 'undefined' ? SHARD_AT : null); }
function coClueFrom() { return Object.assign({}, typeof mtClueFrom === 'function' ? mtClueFrom() : {}, coObj(typeof CLUE_FROM !== 'undefined' ? CLUE_FROM : null)); }   // 3.12: CLUE_FROM2 under it (01e wins)
function coClueLabel(id) { return coStr(coObj(typeof CLUE_LABEL !== 'undefined' ? CLUE_LABEL : null)[id]) || coStr(coObj(typeof CLUE_LABEL2 !== 'undefined' ? CLUE_LABEL2 : null)[id]); }
function coAnswer(id) { return coStr(coObj(typeof ANSWERS !== 'undefined' ? ANSWERS : null)[id]) || coStr(coObj(typeof ANSWERS2 !== 'undefined' ? ANSWERS2 : null)[id]); }
function coTruth(id) { const a = coObj(coObj(typeof TRUTHS !== 'undefined' ? TRUTHS : null)[id]); return coStr(a.t) ? a : coObj(coObj(typeof TRUTHS2 !== 'undefined' ? TRUTHS2 : null)[id]); }
function coFactText(id) { return coStr(coObj(typeof FACTS !== 'undefined' ? FACTS : null)[id]); }
function coFactFrom() { return coObj(typeof FACT_FROM !== 'undefined' ? FACT_FROM : null); }
function coLieBy(lie) { const a = coObj(typeof LIE_BY !== 'undefined' ? LIE_BY : null)[lie], b = coObj(typeof LIE_BY2 !== 'undefined' ? LIE_BY2 : null)[lie]; return (Array.isArray(a) ? a : []).concat(Array.isArray(b) ? b.filter(x => !(Array.isArray(a) && a.includes(x))) : []); }
function coFix(lie) { return coStr(coObj(typeof HOLLOW_FIX !== 'undefined' ? HOLLOW_FIX : null)[lie]); }
function coAccuse(k) { return coStr(coObj(typeof HOLLOW_ACCUSE !== 'undefined' ? HOLLOW_ACCUSE : null)[k]) || coStr(coObj(typeof HOLLOW_ACCUSE2 !== 'undefined' ? HOLLOW_ACCUSE2 : null)[k]); }
function coFixed(k) { return coStr(coObj(typeof LEDGER_FIXED !== 'undefined' ? LEDGER_FIXED : null)[k]) || { wrong: 'These traces do not establish that.', nothing: 'Nothing answers.', stale: 'Nothing new to set beside this yet.' }[k] || ''; }
function coCamp() { return typeof COMPANY_CAMP !== 'undefined' && Array.isArray(COMPANY_CAMP) ? COMPANY_CAMP : []; }
function coRetire() { return typeof PELL_RETIRE !== 'undefined' && Array.isArray(PELL_RETIRE) ? PELL_RETIRE : []; }
function coPages() { return typeof PELL_PAGES !== 'undefined' && Array.isArray(PELL_PAGES) ? PELL_PAGES.filter(p => p && p.id && coStr(p.t)) : []; }
function coNamedLines() { return typeof BOSS_NAMED !== 'undefined' && Array.isArray(BOSS_NAMED) ? BOSS_NAMED.filter(L => L && L.id && coStr(L.t) && L.b === 5 && L.at === 'named') : []; }
// a board is in play only with its question, its truth and a label for every answer
function coBoards() {
  const seen = {};   // 3.12: BOARDS2 after BOARDS; an id in both: the first wins
  return (typeof BOARDS !== 'undefined' && Array.isArray(BOARDS) ? BOARDS : []).concat(typeof mtBoards === 'function' ? mtBoards() : []).filter(B => B && B.id && !seen[B.id] && (seen[B.id] = 1)).filter(B => B && B.id && coStr(B.q) && Array.isArray(B.clues) && Array.isArray(B.answers) && B.answers.length >= 2 && B.answers.every(a => coAnswer(a)) && coStr(coTruth(B.id).t) && Array.isArray(B.proof));
}
function coBoard(id) { return coBoards().find(B => B.id === id) || null; }
function coOff() { return typeof window !== 'undefined' && !!window.__noCompany; }

/* ---- B. state and what the hero holds ---- */
function companyDefaults() {
  const s = P.story;
  s.co = coObj(s.co);
  s.lg = Object.assign({ t: {}, try: {}, inv: {}, miss: {}, fix: {}, gl: 0, n13: 0, sp: {}, seen: {}, seed: 0, boon: 0 }, coObj(s.lg));
  for (const k of ['t', 'try', 'inv', 'miss', 'fix', 'sp', 'seen']) s.lg[k] = coObj(s.lg[k]);
  if (!s.lg.seed) s.lg.seed = (Date.now() % 2147483647) | 1;
  s.pc = Object.assign({ pg: 0 }, coObj(s.pc));
  // old saves: what they have already done counts
  if (s.o && s.o[7] === 2) for (const w of ['tam', 'wren', 'odo']) if (!s.co[w]) s.co[w] = 7;
  if (!s.co.ysolde && ((s.bv && s.bv[25] && s.bv[25].met) || s.fin)) s.co.ysolde = 25;
  const seen = (s.cv && s.cv.seen) || {};
  if (['d_idle4', 'm_idle5', 'l_first', 'm_first'].some(k => k in seen)) s.lg.gl = 1;
}
function coS() { return typeof P !== 'undefined' && P && P.story && P.story.lg ? P.story : null; }
function echoRead(n) { const s = P.story; return !!(s.e && s.e[n] && !(s.ur && s.ur['e' + n])); }
function rollFound(id) { const s = coS(); return !!(s && s.co[id]); }
function rollCount() { return coRoll().filter(r => rollFound(r.id)).length; }
function rollDone() { const R = coRoll(); return R.length >= 9 && R.every(r => rollFound(r.id)); }
function truthNamed(id) { const s = coS(); return !!(s && s.lg.t[id]); }
function luckyNamed() { return truthNamed('pell'); }
function factOwned(id) { const n = coFactFrom()[id]; return !!(n && coFactText(id) && coS() && echoRead(n)); }
function ledgerOwned() { const s = coS(); if (!s) return []; return Object.keys(s.lg.t).filter(id => coStr(coTruth(id).t)).concat(Object.keys(coFactFrom()).filter(factOwned)); }
function owns(id) { return coStr(coTruth(id).t) ? truthNamed(id) : factOwned(id); }
function clueHeld(id) {
  const C = coObj(coClueFrom()[id]), F = coObj(C.from), s = coS(); if (!s) return false;
  for (const k in F) {
    const v = F[k], arr = Array.isArray(v) ? v : [v];
    switch (k) {
      case 'echo': if (arr.some(n => echoRead(n))) return true; break;
      case 'trace': if (arr.some(t => t in (s.tr || {}))) return true; break;
      case 'shard': if (arr.some(x => x in (s.ys || {}) && !(s.ur && s.ur[x]))) return true; break;
      case 'boss': if (arr.some(f => s.b[f] && !(s.ur && s.ur['b' + f]))) return true; break;
      case 'roll': if (arr.some(r => rollFound(r))) return true; break;
      case 'camp': if (arr.some(c => c in ((s.cv && s.cv.seen) || {}))) return true; break;
      case 'flag': if (arr.some(f => s.lg[f])) return true; break;
      default: break;   // an unknown source never holds
    }
  }
  return false;
}
function boardHeld(B) { return B.clues.filter(clueHeld); }
function gloveShardRead() { const s = P.story, A = coShardAt(); return Object.keys(A).some(k => A[k] && A[k].glove && k in (s.ys || {}) && !(s.ur && s.ur[k])); }
function boardOpen(B) {
  if (!B || !coS() || truthNamed(B.id)) return false;
  if (B.open === 2) return boardHeld(B).length >= 2;
  if (B.open === 'gloves') return echoRead(13) && !!P.story.lg.gl && gloveShardRead();
  return false;
}
function boardsOpen() { return coBoards().filter(boardOpen); }
function ledgerHas() { return !!(P && coS() && (ledgerOwned().length || boardsOpen().length)); }
function ledgerDot() { return !!(P && coS() && boardsOpen().some(B => !P.story.lg.seen[B.id])); }
function boardLocked(B, a) { const t = P.story.lg.try[B.id + ':' + a]; if (!Array.isArray(t)) return false; return boardHeld(B).every(c => t.includes(c)); }
function ledgerPay(how) {
  if (how === 'named') return '';
  const em = how === 'foreseen' ? 2 : 1, gold = how === 'foreseen' ? 150 : 60;
  if (opened('forge')) { addMats({ ember: em }); return em + ' Soul Ember' + (em > 1 ? 's' : ''); }
  P.gold += gold; return gold + ' gold';
}
// one answer and two traces: 'right', 'wrong', 'locked' (nothing new since the wrong try) or '' (not a full choice)
function boardName(B, a, c1, c2) {
  if (!B || !boardOpen(B) || !a || !c1 || !c2 || c1 === c2 || !B.answers.includes(a)) return '';
  const held = boardHeld(B); if (!held.includes(c1) || !held.includes(c2)) return '';
  if (boardLocked(B, a)) return 'locked';
  const s = P.story, ok = a === B.right && B.proof.some(p => Array.isArray(p) && ((p[0] === c1 && p[1] === c2) || (p[0] === c2 && p[1] === c1)));
  if (!ok) { s.lg.try[B.id + ':' + a] = held.slice(); logEv('truthWrong'); saveLocal(); return 'wrong'; }
  const how = B.boss ? (!(B.boss === LAST_FLOOR ? s.fin : s.b[B.boss]) ? 'foreseen' : 'understood') : 'named';   // 3.12: chapter V is foreseen before she first kneels
  s.lg.t[B.id] = { how, f: G.mode === 'dungeon' ? G.floor : 0, d: P.deaths | 0 };
  const pay = ledgerPay(how); s.lg.t[B.id].pay = pay;
  if (B.id === 'pell') { s.co.pell = 1; rollCheck(); }
  logEv('truthRight'); hudDirty(); saveLocal();
  return 'right';
}

/* ---- C. the roll ---- */
function rollRest(who) { const s = coS(); if (!s || !coRollOf(who) || s.co[who]) return; s.co[who] = 7; rollCheck(); }
function rollMet() { const s = coS(); if (!s || !coRollOf('ysolde') || s.co.ysolde) return; s.co.ysolde = 25; rollCheck(); saveLocal(); }
function rollBoonText() { const B = coObj(typeof ROLL_BOON !== 'undefined' ? ROLL_BOON : null); return { name: coStr(B.name) || 'The Ninth Lantern', t: coStr(B.t) }; }
function rollCheck() {
  const s = coS(); if (!s || s.lg.boon || !rollDone()) return;
  s.lg.boon = 1; s.nw.roll = 1; const b = rollBoonText();
  toast(b.name + (b.t ? ' · ' + b.t : '') + ' · +2% damage and life', '#ffe9a0', 9000); recalc(); hudDirty(); saveLocal();
}
function rollMult() { return rollDone() ? 1.02 : 1; }
// the token's picture (the floor, the roll, the reader): its own painted cell, else its fallback
function rollSym(r) { return (r.sym && pic(r.sym)) ? r.sym : (r.alt && pic(r.alt)) ? r.alt : null; }
function candleHTML(lit, cls) {
  const u = !S.pixel && (lit ? artURL('k_candle') : (artURL('k_candle_out') || artURL('k_candle')));
  if (u) return `<img class="rcandle${lit ? '' : ' out'}${cls ? ' ' + cls : ''}${!lit && artURL('k_candle_out') ? ' own' : ''}" src="${u}" alt="">`;
  return `<i class="rcandle css${lit ? '' : ' out'}${cls ? ' ' + cls : ''}" aria-hidden="true"><b></b></i>`;
}
function rollPicHTML(r, px) {
  const fp = r.face ? facePic(r.face, px, 'rface') : ''; if (fp) return fp;
  const k = rollSym(r), u = k && artURL(k); return u ? `<img class="rsym" src="${u}" alt="" style="width:${px}px;height:${px}px">` : `<i class="rsym none" style="width:${px}px;height:${px}px"></i>`;
}
function pellBeats() { const seen = P.story.cv.seen; return coCamp().filter(L => /^c[1-8]$/.test(L.id) && L.id in seen && coStr(L.t)); }
function rollHTML() {
  const s = coS(), R = coRoll(); if (!s || !R.length) return '';
  const n = rollCount(); if (!(s.e[6] || n > 0 || Object.keys(s.lg.kn || {}).length)) return '';   // 3.12: or names given at the dead camp
  const open = UI.rollOpen !== undefined ? UI.rollOpen : !!s.nw.roll, fresh = !!s.nw.roll && !open;
  let h = `<div class="slab chap roll"><button type="button" class="chead" data-act="rollopen"><b>The Lantern Company${fresh ? '<span class="ndot"></span>' : ''}</b><small>${n} of ${R.length} accounted for</small></button>`;
  if (open) {
    h += '<div class="notip rolls">';
    for (const r of R) {
      const T = coRT(r.id), got = rollFound(r.id), known = ['ysolde', 'pell', 'tam', 'wren', 'odo'].includes(r.id) || !!(s.lg.kn && s.lg.kn[r.id]);   // 3.12: or named over a bed at the dead camp
      if (got) {
        const fl = r.id === 'pell' ? '' : 'floor ' + s.co[r.id];
        h += `<button type="button" class="rollrow got" data-act="rollread" data-id="${esc(r.id)}">${candleHTML(true)}${rollPicHTML(r, 36)}<span class="rt"><b>${esc(r.name)}</b> <i>${esc(r.role || '')}</i>${coStr(T.fate) ? `<span class="rf">${esc(T.fate)}</span>` : ''}${fl ? `<small>${fl}</small>` : ''}</span></button>`;
        if (r.id === 'pell') {
          const beats = pellBeats(), pages = coPages().slice(0, s.pc.pg | 0);
          if (beats.length) h += `<div class="pellsaid"><small class="kick">What he said</small>${beats.map(L => `<p>${esc(L.t)}</p>`).join('')}</div>`;
          const cp = typeof closePagesHTML === 'function' ? closePagesHTML() : '';   // 3.12: his closing pages, last
          if (pages.length || cp) h += `<div class="pellsaid"><small class="kick">What he wrote</small>${pages.map((p, i) => `<button type="button" class="btn pgbtn" data-act="rollread" data-id="p${i + 1}">${esc(coStr(p.title) || 'A clerk\'s page')}</button>`).join('')}${cp}</div>`;
        }
      } else if (known) {
        const gone = r.id === 'pell' && echoRead(16) && coStr(T.gone) ? `<span class="rf">${esc(T.gone)}</span>` : '';
        h += `<div class="rollrow dim">${candleHTML(false)}${rollPicHTML(r, 36)}<span class="rt"><b>${esc(r.name)}</b> <i>${esc(r.role || '')}</i>${gone}</span></div>`;
      } else h += `<div class="rollrow blank">${candleHTML(false)}<i class="rsym none" style="width:36px;height:36px"></i><span class="rt"><span class="ruled"></span></span></div>`;
    }
    const b = rollBoonText();
    h += rollDone() ? `<p class="rollfoot boon"><b>${esc(b.name)}.</b> ${esc(b.t)} +2% damage and +2% life.</p>` : `<p class="rollfoot">Nine went down. ${n === 0 ? 'None' : n === 1 ? 'One is' : (['', '', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'][n] || n) + ' are'} accounted for.</p>`;
    h += '</div>'; delete s.nw.roll;
  }
  return h + '</div>';
}
// the camp painting: one candle per found name, at its own place in the row (in roll order), flickering out of step
const CANDLE_SPOTS = [[30, 82], [34.5, 83], [39, 82], [43.5, 83], [48, 82], [52.5, 83], [57, 82], [61.5, 83], [66, 82]];
function campCandlesHTML() {
  if (!sightOn() || !P || !coS()) return ''; const u = artURL('k_candle'); let h = '';
  coRoll().forEach((r, i) => { const q = CANDLE_SPOTS[i]; if (!q || !rollFound(r.id)) return;
    h += `<i class="ccandle${u ? '' : ' css'}" data-who="${esc(r.id)}" aria-hidden="true" style="left:${q[0]}%;top:${q[1]}%;--cf:${(-(i * 0.37) % 2.4).toFixed(2)}s">${u ? `<img src="${u}" alt="">` : '<b></b>'}</i>`; });
  return h;
}

/* ---- D. the reader: r<id> a roll entry, k<nn> a shard, p<n> one of Pell's pages ---- */
function compDoc(k) {
  const s = coS(); if (!s) return null;
  const t = k[0], id = k.slice(1);
  if (t === 'r') {
    const r = coRollOf(id), T = coRT(id); if (!r || !rollFound(id) || !(coStr(T.fate) || coStr(T.detail))) return null;
    const sym = rollSym(r);
    return { kick: 'The Lantern Company' + (id === 'pell' ? '' : ' · floor ' + s.co[id]), face: r.face || null, pic: !r.face && sym ? artURL(sym) : null, title: r.name + ', ' + (r.role || ''), text: [coStr(T.detail), coStr(T.fate)].filter(x => x).join(' ') };
  }
  if (t === 'k') { const S2 = coShard(k), f = s.ys && s.ys[k]; if (!S2 || !f) return null; return { kick: 'A scrap found on floor ' + f, face: coShardAt()[k] && coShardAt()[k].face || null, title: coStr(S2.title) || 'A scrap', text: S2.t }; }
  if (t === 'p') { const n = +id, p = coPages()[n - 1]; if (!p || (s.pc.pg | 0) < n) return null; return { kick: 'The Lantern Company', face: 'pell', title: coStr(p.title) || 'A clerk\'s page', text: vText(p.t, { cls: (ORIGINS[P.origin] ? ORIGINS[P.origin].name : 'hero').toLowerCase() }) }; }
  return null;
}
function compFloor(k) { const s = coS(); if (!s) return 0; return k[0] === 'r' ? (s.co[k.slice(1)] | 0) === 1 ? 0 : s.co[k.slice(1)] | 0 : k[0] === 'k' ? (s.ys && s.ys[k]) | 0 : 0; }

/* ---- E. placement: tokens and shards, on the placement's own random stream ---- */
function compR(m) { return mulberry32(((m.f * 7919 + m.w * 31 + m.rooms.length * 131 + m.rooms[0].x * 17 + m.rooms[0].y) ^ 0xC0FFEE) >>> 0); }
function compBfs(m, x, y) { const W = m.w, d = new Int16Array(W * m.h).fill(-1), q = [x + y * W]; if (!m.t[q[0]]) return d; d[q[0]] = 0; for (let i = 0; i < q.length; i++) { const c = q[i], cx = c % W, cy = (c / W) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = cx + dx + (cy + dy) * W; if (m.t[n] && d[n] < 0) { d[n] = d[c] + 1; q.push(n); } } } return d; }
function compPath(m) { const e = m.stairs ? [Math.floor(m.stairs.x), Math.floor(m.stairs.y)] : [m.end.cx, m.end.cy]; return tilePath(m, m.start.cx, m.start.cy, e[0], e[1]); }
// a tile centre with a tile clear of props, hazards, her stands, the stairs and what this file has placed already
function compClear(m, x, y, extra) {
  const px = x + 0.5, py = y + 0.5;
  if (x < 1 || y < 1 || x >= m.w - 1 || y >= m.h - 1 || !m.t[y * m.w + x]) return false;
  if (G.props.some(p => dist(p.x, p.y, px, py) < (p.k === 'token' ? 1.6 : 1.2)) || G.haz.some(h => dist(h.x, h.y, px, py) < 1.2)) return false;
  if (G.ya && G.ya.st.some(q => dist(q.x, q.y, px, py) < 1.5)) return false;
  if (m.stairs && dist(m.stairs.x, m.stairs.y, px, py) < 1.5) return false;
  return !extra || extra(x, y);
}
function compNudge(m, x, y, ok) {
  if (compClear(m, x, y, ok)) return [x, y];
  let best = null, bd = 9;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const d = Math.hypot(dx, dy); if (d > 2.3 || d >= bd || !compClear(m, x + dx, y + dy, ok)) continue; best = [x + dx, y + dy]; bd = d; }
  return best;
}
// the floor's shape as this file needs it: the main path, its rooms, walking distances from the start
function compShape(m) {
  if (m._co) return m._co;
  const path = compPath(m) || [], W = m.w, on = new Set(path.map(q => q[0] + q[1] * W)), rooms = new Set();
  for (const q of path) { const r = roomAt(m, q[0], q[1]); if (r) rooms.add(r); }
  return m._co = { path, on, rooms, d: compBfs(m, m.start.cx, m.start.cy) };
}
function compPathDist(Sh, x, y) { let b = 1e9; for (const q of Sh.path) { const d = (q[0] - x) * (q[0] - x) + (q[1] - y) * (q[1] - y); if (d < b) b = d; } return Math.sqrt(b); }
// the dead end: the room off the main path farthest from the start by walking; else the path room whose far corner is farthest from the path
function compDeadEnd(m, extra) {
  const Sh = compShape(m), W = m.w; if (!Sh.path.length) return null;
  const not = r => r === m.start || r === m.end || r.boss;
  let rooms = [], inPath = false;
  const off = m.rooms.filter(r => !not(r) && !Sh.rooms.has(r) && Sh.d[r.cx + r.cy * W] > 0);
  if (off.length) rooms = off.slice().sort((a, b) => Sh.d[b.cx + b.cy * W] - Sh.d[a.cx + a.cy * W]);
  else {
    const pr = m.rooms.filter(r => !not(r) && Sh.rooms.has(r)); if (!pr.length) return null; inPath = true;
    const far = r => Math.max(...[[r.x, r.y], [r.x + r.w - 1, r.y], [r.x, r.y + r.h - 1], [r.x + r.w - 1, r.y + r.h - 1]].map(c => compPathDist(Sh, c[0], c[1])));
    rooms = pr.slice().sort((a, b) => far(b) - far(a));
  }
  for (const room of rooms) {   // the farthest room with a free spot (a crowded one gives way to the next)
    let best = null, bv = -1;
    for (let y = room.y + 1; y < room.y + room.h - 1; y++) for (let x = room.x + 1; x < room.x + room.w - 1; x++) {
      if (Sh.on.has(x + y * W) || !compClear(m, x, y, extra)) continue;
      const v = compPathDist(Sh, x, y); if (v > bv) { bv = v; best = [x, y]; }
    }
    if (best) return { room, x: best[0], y: best[1], inPath };
  }
  return null;
}
function compTokenAt(m, r, R, placed) {
  const Sh = compShape(m), W = m.w, path = Sh.path; if (!path.length) return null;
  const far = (x, y) => placed.every(q => { const d = compBfs(m, x, y); return d[Math.floor(q.x) + Math.floor(q.y) * W] < 0 || d[Math.floor(q.x) + Math.floor(q.y) * W] >= 8; });
  if (r.place === 'path') {
    // at 55% of the way in a room on the path; at 70% if that lands too near Brant; then earlier on the path; last, the corridor past halfway
    for (const [k, inRoom] of [[0.55, 1], [0.7, 1], [0.4, 1], [0.25, 1], [0.55, 0]]) {
      for (let i = Math.floor(path.length * k); i < path.length; i++) {
        const q = path[i], rm = roomAt(m, q[0], q[1]); if (inRoom ? (!rm || rm === m.start || rm === m.end || rm.boss) : !!rm) continue;
        const p = compNudge(m, q[0], q[1], (x, y) => roomAt(m, x, y) === rm); if (!p || !far(p[0], p[1])) continue;
        const nx = path[Math.min(path.length - 1, i + 1)];
        return { x: p[0] + 0.5, y: p[1] + 0.5, dir: [Math.sign(nx[0] - q[0]), Math.sign(nx[1] - q[1])] };
      }
    }
    return null;
  }
  if (r.place === 'start') {
    const rm = m.start; let ex = null;
    for (const q of path) if (roomAt(m, q[0], q[1]) !== rm) { ex = q; break; }
    if (!ex) return null;
    // 3.12.1: neither the boots nor the dead fire on a doorway (a room tile opening onto a corridor), a corridor, the stairs or the tile the hero arrives on
    const door = (a, b) => (a === rm.x || a === rm.x + rm.w - 1 || b === rm.y || b === rm.y + rm.h - 1) && [[0, -1], [0, 1], [-1, 0], [1, 0]].some(([dx, dy]) => { const X = a + dx, Y = b + dy; return (X < rm.x || X >= rm.x + rm.w || Y < rm.y || Y >= rm.y + rm.h) && m.t[Y * m.w + X]; });
    let best = null, bv = -1;
    for (const [need, minD, edge] of [[1, 2, 1], [0, 2, 1], [0, 2, 0], [0, 1.5, 0]]) {   // with room for his dead fire beside him; else without it; else nearer the walls or the centre
      for (let y = rm.y + edge; y < rm.y + rm.h - edge; y++) for (let x = rm.x + edge; x < rm.x + rm.w - edge; x++) {
        if (dist(x + 0.5, y + 0.5, rm.cx + 0.5, rm.cy + 0.5) < minD || door(x, y) || !compClear(m, x, y) || !placed.every(q => dist(q.x, q.y, x + 0.5, y + 0.5) >= 1.6)) continue;
        const side = [[1, 0], [-1, 0]].find(o => compClear(m, x + o[0], y, (a, b) => roomAt(m, a, b) === rm && !(a === rm.cx && b === rm.cy) && !door(a, b))) || null;
        if (need && !side) continue;
        const v = dist(x, y, ex[0], ex[1]); if (v > bv) { bv = v; best = { x: x + 0.5, y: y + 0.5, side }; }
      }
      if (best) break;
    }
    if (!best) return null;
    best.rot = Math.atan2(rm.cy + 0.5 - best.y, rm.cx + 0.5 - best.x);   // the toes point at where the hero arrived
    return best;
  }
  if (r.place === 'deadend') {
    const de = compDeadEnd(m, (x, y) => !G.props.some(p => p.k === 'statue' && dist(p.x, p.y, x + 0.5, y + 0.5) < 2)); if (!de) return null;
    const Sh2 = compShape(m), nb = [[0, -1], [1, 0], [-1, 0], [0, 1]].filter(o => compClear(m, de.x + o[0], de.y + o[1], (a, b) => roomAt(m, a, b) === de.room && !G.props.some(p => p.k === 'statue' && dist(p.x, p.y, a + 0.5, b + 0.5) < 2)));
    const st = nb.sort((a, b) => (compPathDist(Sh2, de.x + b[0], de.y + b[1]) - (b[1] > 0 ? 3 : 0)) - (compPathDist(Sh2, de.x + a[0], de.y + a[1]) - (a[1] > 0 ? 3 : 0)))[0] || null;   // away from the door; never in front of the token
    return { x: de.x + 0.5, y: de.y + 0.5, statue: st, room: de.room };
  }
  if (r.place === 'door') {
    const bossR = m.rooms.find(q => q.boss) || m.end; let ie = -1;
    for (let i = 0; i < path.length; i++) if (roomAt(m, path[i][0], path[i][1]) === bossR) { ie = i; break; }
    if (ie < 2) return null;
    const bx = bossR.cx + 0.5, by = bossR.cy + 0.5;
    for (let i = ie - 2; i >= 0; i--) {
      const q = path[i]; if (roomAt(m, q[0], q[1]) === bossR || dist(q[0] + 0.5, q[1] + 0.5, bx, by) < 8) continue;
      const p = compNudge(m, q[0], q[1], (x, y) => roomAt(m, x, y) !== bossR && dist(x + 0.5, y + 0.5, bx, by) >= 8); if (!p) continue;
      const nx = path[i + 1]; return { x: p[0] + 0.5, y: p[1] + 0.5, rot: Math.atan2(nx[1] - q[1], nx[0] - q[0]) + Math.PI / 2 };   // across the way in
    }
    return null;
  }
  return null;
}
// a pocket of rock behind a room wall, broken open like the vault's crack (the same search, on this file's stream; never behind a torch)
function nicheAdd(m, R) {
  const W = m.w, ri = n => Math.floor(R() * n);
  for (let k = 0; k < 40; k++) {
    const r = m.rooms[ri(m.rooms.length)], dir = [[0, -1], [0, 1], [-1, 0], [1, 0]][ri(4)];
    let dx, dy;
    if (dir[1]) { dx = r.x + 1 + ri(Math.max(1, r.w - 2)); dy = dir[1] < 0 ? r.y - 1 : r.y + r.h; } else { dy = r.y + 1 + ri(Math.max(1, r.h - 2)); dx = dir[0] < 0 ? r.x - 1 : r.x + r.w; }
    const cx = dx + dir[0] * 2, cy = dy + dir[1] * 2; let ok = true;
    for (let y = cy - 2; y <= cy + 2 && ok; y++) for (let x = cx - 2; x <= cx + 2; x++) if (x < 1 || y < 1 || x > W - 2 || y > m.h - 2 || m.t[y * W + x]) { ok = false; break; }
    if (!ok || m.t[dy * W + dx] || !m.t[(dy - dir[1]) * W + dx - dir[0]]) continue;
    if ((m.torches || []).some(t => Math.floor(t.x) === dx && Math.floor(t.y) === dy)) continue;
    if (m.crack && Math.abs(m.crack.cx - (cx + 0.5)) < 5 && Math.abs(m.crack.cy - (cy + 0.5)) < 5) continue;
    for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) m.t[y * W + x] = 1;
    m.niche = { x: dx, y: dy, cx: cx + 0.5, cy: cy + 0.5, open: false, niche: 1 };
    return true;
  }
  return false;
}
function cracksOf(m) { return m ? [m.crack, m.niche].filter(c => c) : []; }
function crackOpen(c) { if (!c || c.open) return; if (c.niche) nicheOpen(); else openVault(); }
function nicheOpen() {
  const m = G.map, c = m.niche; if (!c || c.open) return;
  c.open = true; m.t[c.y * m.w + c.x] = 1; m.cap = null;
  parts(c.x + 0.5, c.y + 0.5, 18, '#8a8a94', 4); sfx('boom'); G.shake = Math.max(G.shake, 0.18);
  updateVis(true); miniDirty = true;
}
function compCarrier(m) {
  if (m.end && m.end.boss) return null;
  if (G.mini && !G.mini.dead && !/^Ysolde/.test(G.mini.name || '')) return G.mini;
  const el = G.ens.filter(e => !e.dead && e.elite && !e.boss && !e.minion && !e.egg && !e.anchor && !e.hollow && !/^Ysolde/.test(e.name || ''));
  if (!el.length) return null;
  const sx = m.start.cx + 0.5, sy = m.start.cy + 0.5;
  return el.slice().sort((a, b) => (b.elite - a.elite) || (dist(b.x, b.y, sx, sy) - dist(a.x, a.y, sx, sy)))[0];
}
const SHARD_NEVER = [7, 12, 22, 25];
// at the end of storyFloor (after her light is set): the tokens due on this floor, then at most one shard
function companyFloor(f) {
  const m = G.map; m.niche = null; m._co = null; m.coDress = null;
  if (coOff() || !P || !coS() || G.rift || G.tut || f > LAST_FLOOR || !m.start || !m.rooms.length) return;
  const s = P.story, R = compR(m), placed = [];
  try {
    // tokens: every visit until found
    const due = coRoll().filter(r => r.how === 'token' && r.f === f && !s.co[r.id] && coStr(coRT(r.id).fate));
    const order = due.slice().sort((a, b) => (a.place === 'path') - (b.place === 'path'));   // Corwin last: he moves if he lands too near Brant
    for (const r of order) {
      const q = compTokenAt(m, r, R, placed); if (!q) continue;
      const p = { k: 'token', who: r.id, x: q.x, y: q.y, nomark: 1, rot: q.rot || 0, ph: R() * 2.6 }; G.props.push(p); placed.push(p);
      m.coDress = m.coDress || []; m.coDress.push({ who: r.id, q });
    }
    // one shard: the least often placed of those that may lie here (a glove shard first while the gloves are not yet noticed)
    if (SHARD_NEVER.includes(f)) return;
    const A = coShardAt(), force = typeof window !== 'undefined' && window.__shard ? String(window.__shard) : null;
    let cands = Object.keys(A).filter(id => (!force || id === force) && A[id] && Array.isArray(A[id].band) && f >= A[id].band[0] && f <= A[id].band[1] && coShard(id) && !(id in (s.ys || {})));
    if (!cands.length) return;
    const lb = coBoard('pell'), glove = !(lb && boardOpen(lb)) && !gloveShardRead();
    cands.sort((a, b) => (glove ? (A[b].glove ? 1 : 0) - (A[a].glove ? 1 : 0) : 0) || ((s.lg.sp[a] | 0) - (s.lg.sp[b] | 0)) || (a < b ? -1 : 1));
    for (const id of cands) { if (shardPlace(m, f, id, A[id].at, R)) { s.lg.sp[id] = (s.lg.sp[id] | 0) + 1; return; } }
  } catch (e) { /* placement is a gift, never a reason to break a floor */ }
}
function shardPlace(m, f, id, at, R) {
  if (at === 'monster') {
    if (f < 2 || (m.end && m.end.boss)) return false;
    const e = compCarrier(m); if (!e) return false; e.shard = id; e.shPh = R() * 2.6; return true;
  }
  if (at === 'deadend') {
    const de = compDeadEnd(m); if (!de) return false;
    G.props.push({ k: 'shard', id, x: de.x + 0.5, y: de.y + 0.5, nomark: 1, ph: R() * 2.6 }); return true;
  }
  if (at === 'wall') {
    const c = m.crack;
    if (c && !c.open) { G.props.push({ k: 'shard', id, x: c.cx - 1, y: c.cy, nomark: 1, ph: R() * 2.6, inv: 1 }); return true; }
    if (!nicheAdd(m, R)) return false;
    G.props.push({ k: 'shard', id, x: m.niche.cx, y: m.niche.cy, nomark: 1, ph: R() * 2.6, inv: 1 }); return true;
  }
  return false;
}
// dressFloor: what this file placed keeps the dressing away (busy), and the tokens' few pieces
function companyBusy(busy) {
  for (const p of G.props) if (p.k === 'token') busy.push([p.x, p.y, 1.6]); else if (p.k === 'shard' && p.nomark) busy.push([p.x, p.y, 1.1]);
  const n = G.map && G.map.niche; if (n) busy.push([n.x + 0.5, n.y + 0.5, 1.6]);
}
function companyDress(m) {
  const L = m.coDress; if (!L || S.pixel) return;
  const S2 = m.dressS, Gd = m.dressG;
  for (const { who, q } of L) {
    if (who === 'corwin') { Gd.push({ k: 'g_snow', x: q.x, y: q.y, rot: 0, co: 1 }); if (q.dir) Gd.push({ k: 'g_snow', x: q.x + q.dir[0], y: q.y + q.dir[1], rot: 1, co: 1 }); }
    else if (who === 'brant') {
      Gd.push({ k: 'g_snow', x: q.x, y: q.y, rot: 0, co: 1 });
      Gd.push(pic('q_bedroll_b') ? { k: 'q_bedroll_b', x: q.x, y: q.y, rot: 0, co: 1, sc: 1.1 } : { k: 'g_straw', x: q.x, y: q.y, rot: 1, co: 1 });
      if (q.side) { Gd.push({ k: 'g_snow', x: q.x + q.side[0], y: q.y, rot: 2, co: 1 }); S2.push(pic('q_fire_dead') ? { k: 'q_fire_dead', x: q.x + q.side[0], y: q.y, sc: 0.7, co: 1 } : { k: 'd_fire', x: q.x + q.side[0], y: q.y, sc: 0.7, dead: 1, co: 1 }); }
    }
    else if (who === 'sefa') { Gd.push({ k: 'g_ice', x: q.x, y: q.y, rot: 0, co: 1 }); if (q.statue) { const x = q.x + q.statue[0], y = q.y + q.statue[1]; Gd.push({ k: 'g_ice', x, y, rot: 1, co: 1 }); S2.push({ k: 'p_statue', x, y, sc: 1.2, co: 1 }); } }
    else if (who === 'idony') Gd.push({ k: 'g_cracks', x: q.x, y: q.y, rot: 0, co: 1 });
  }
}

/* ---- F. finding things: walking into a token or a shard; a carrier's death ---- */
STORY_PROP.token = 1;
function companyUpdate(dt) {
  const pl = G.pl; if (!pl || !coS()) return;
  for (const p of G.props) if (p.k === 'token' && !p.used && dist(pl.x, pl.y, p.x, p.y) < 0.8) tokenFind(p);
}
function tokenFind(p) {
  const s = P.story, r = coRollOf(p.who), T = coRT(p.who); p.used = p.gone = true; if (!r || s.co[p.who]) return;
  s.co[p.who] = G.floor; urMark('r' + p.who); logEv('tokenFound');
  ring(p.x, p.y, 1.6, '#ffe9a0', 0.6); parts(p.x, p.y, 14, '#ffe9a0', 4); sfx('lore');
  hookToast(coStr(T.fate) || r.name, null, 'r' + p.who, '#ffe9a0');
  rollCheck(); hudDirty(); saveLocal();
}
function shardTake(p) {
  if (p.id && p.id[0] === 'y') return yaShardTake(p);
  const s = P.story, S2 = coShard(p.id); p.used = true; p.gone = true;
  if (!S2 || p.id in s.ys) return;
  s.ys[p.id] = G.floor; s.nw[p.id] = 1; urMark(p.id); logEv('shardFound');
  ring(p.x, p.y, 1.4, '#ffe9a0', 0.6); parts(p.x, p.y, 12, '#fff3b0', 4); sfx('lore');
  hookToast(coStr(S2.hook) || coStr(S2.title) || 'A scrap', (coShardAt()[p.id] || {}).face || null, p.id, '#ffe9a0');
  hudDirty(); saveLocal();
}
function shardDrop(e) {
  const id = e.shard; e.shard = null; if (!id || !P || !P.story || id in (P.story.ys || {})) return;
  G.props.push({ k: 'shard', id, x: e.x, y: e.y, nomark: 1, ph: (e.shPh || 0) });
}
// the Chronicle: Ysolde's notes as before, then the scraps found on this chapter's floors
function shardChron(C, open) {
  const y = yaChron(C, open), s = P.story; let h = y.h, fresh = y.fresh;
  const ids = Object.keys(coShards()).filter(id => id in (s.ys || {}) && coShard(id)).sort((a, b) => s.ys[a] - s.ys[b] || (a < b ? -1 : 1));
  for (const id of ids) {
    const f = s.ys[id], S2 = coShard(id); if (f < C.from || f > C.to) continue; if (s.nw[id]) fresh = true;
    const fc = (coShardAt()[id] || {}).face;
    h += `<div class="entry${s.nw[id] ? ' new' : ''}"><small>A scrap found on floor ${f}</small><p>${esc(S2.t)}</p><p class="sig">${fc ? facePic(fc, 36) : ''}— ${esc(coStr(S2.by) || coStr(S2.title) || 'unsigned')}</p></div>`;
    if (open) delete s.nw[id];
  }
  return { h, fresh };
}

/* ---- G. drawing: the token, a scrap on the floor, and the glint (the only mark either has) ---- */
function glintDraw(X, Y, ph, sz) {
  const per = 2.6, on = 0.35, t = ((G.time + (ph || 0)) % per + per) % per; if (t > on) return;
  const a = Math.sin(t / on * Math.PI) * 0.55, R = TS * (sz || 0.16);
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#fff3b0'; ctx.beginPath();
  ctx.moveTo(X, Y - R); ctx.quadraticCurveTo(X, Y, X + R, Y); ctx.quadraticCurveTo(X, Y, X, Y + R); ctx.quadraticCurveTo(X, Y, X - R, Y); ctx.quadraticCurveTo(X, Y, X, Y - R); ctx.fill();
  ctx.restore();
}
function compPale(X, Y) { const u = Math.max(2, Math.round(5 * DPR * TS / 64)); ctx.fillStyle = 'rgba(255,243,200,0.85)'; ctx.fillRect(Math.round(X - u / 2), Math.round(Y - u / 2), u, u); }
function companyDrawProp(p, drawSpr, sx, sy) {
  if (p.used || p.gone) return;
  const X = sx(p.x), Y = sy(p.y);
  if (p.k === 'token') {
    const r = coRollOf(p.who), k = r && rollSym(r), im = k && pic(k);
    if (S.pixel || !im) { compPale(X, Y); return; }
    const W = TS * (p.who === 'idony' ? 0.85 : 0.62); ctx.save(); ctx.imageSmoothingEnabled = true; ctx.translate(X, Y - TS * 0.04);
    if (p.who === 'brant' && k !== 'k_boots') ctx.rotate(p.rot + Math.PI / 2);   // the icon's boots point their toes up the picture: turned to face the room's centre (sheet 131's pair stands toes to the viewer and is not turned)
    else if (p.who === 'idony') { ctx.rotate(p.rot); ctx.scale(1, 0.62); }   // the sword lies flat across the way in
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, W * 0.18, W * 0.42, W * 0.16, 0, 0, 6.283); ctx.fill();
    ctx.drawImage(im, -W / 2, -W / 2, W, W); ctx.restore(); ctx.imageSmoothingEnabled = false; return;
  }
  if (p.k === 'shard') {
    const im = !S.pixel && (pic('k_page') || pic('k_scroll') || pic('p_echo', '#ffe9a0'));
    if (!im) { compPale(X, Y); return; }
    drawSpr(im, p.x, p.y + 0.2, 0.5, false, 0);
  }
}
// after the dark, where the hero can see: the glint on a token, a scrap and a carrier's feet
function companyGlints(sx, sy, lit) {
  if (!coS()) return;
  for (const p of G.props) if ((p.k === 'token' || p.k === 'slate' || (p.k === 'shard' && p.nomark)) && !p.used && !p.gone && lit(p.x, p.y)) glintDraw(sx(p.x) + TS * 0.24, sy(p.y) - TS * 0.34, p.ph || 0);
  for (const e of G.ens) if (e.shard && !e.dead && lit(e.x, e.y)) glintDraw(sx(e.x) + TS * 0.18, sy(e.y) + TS * 0.02, e.shPh || 0);
}
function compCrackDraw(c, x, y, u) {   // the vault's crack, and the niche's with its blink in pale gold
  ctx.fillStyle = '#0c0908';
  for (const [a, b] of [[3, 1], [3, 2], [4, 3], [3, 4], [2, 5], [3, 6], [5, 4], [1, 4]]) ctx.fillRect(Math.round(x + a * u), Math.round(y + b * u), Math.ceil(u), Math.ceil(u));
  if (Math.sin(G.time * 1.7 + (c.niche ? 1.3 : 0)) > 0.86) { ctx.fillStyle = c.niche ? 'rgba(255,233,160,0.85)' : 'rgba(255,240,200,0.8)'; ctx.fillRect(Math.round(x + 5 * u), Math.round(y + 2 * u), Math.ceil(u), Math.ceil(u)); }
}

/* ---- H. the Ledger ---- */
function ledOrder(B) {   // the answers in a fixed order for this hero
  const R = mulberry32(((P.story.lg.seed | 0) ^ B.id.split('').reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7)) >>> 0), a = B.answers.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function ledOpen(page, b) {
  if (!P || !coS()) return;
  UI.led = { page: page || 'home', b: b || null, a: null, c: [], msg: '', last: '' };
  if (UI.led.page === 'board') P.story.lg.seen[b] = 1;
  logEv('ledgerOpen');
  if (G.mode === 'dungeon') { input.mx = input.my = 0; input.attack = false; joy.on = false; }
  if (UI.modal && UI.modal.kind === 'ledger') renderModal(); else openModal('ledger');
}
function clueChip(id, sel) {
  const C = coObj(coClueFrom()[id]);
  if (!clueHeld(id)) return `<div class="ledchip none" aria-label="not yet found"><span>not yet found</span></div>`;
  let p = '';
  if (!S.pixel) { if (C.face) p = facePic(C.face, 32, 'lchip'); if (!p) { const k = (id === 'gloves' && pic('k_gloves')) ? 'k_gloves' : (C.sym && pic(C.sym)) ? C.sym : (C.alt && pic(C.alt)) ? C.alt : null, u = k && artURL(k); if (u) p = `<img class="lsym" src="${u}" alt="">`; } }
  return `<button type="button" class="ledchip${sel ? ' on' : ''}${p ? '' : ' np'}" data-act="ledclue" data-c="${esc(id)}" aria-pressed="${sel ? 'true' : 'false'}">${p}<span><b>${esc(coClueLabel(id) || id)}</b><small>${esc(coStr(C.src))}</small></span></button>`;
}
function ledgerHTML() {
  const L = UI.led || (UI.led = { page: 'home', c: [] }), s = P.story, fade = L.last !== L.page ? ' fade' : ''; L.last = L.page;
  if (L.page === 'board') {
    const B = coBoard(L.b); if (!B || !boardOpen(B)) { L.page = 'home'; return ledgerHTML(); }
    s.lg.seen[B.id] = 1;
    const ch = B.ch >= 0 && CHAPTERS[B.ch] ? 'Chapter ' + (CHAPTERS[B.ch].n || ROMAN[B.ch + 1]) : 'At the fire';
    const ans = ledOrder(B).map(a => `<button type="button" class="ledans${L.a === a ? ' on' : ''}${boardLocked(B, a) ? ' lock' : ''}" data-act="ledans" data-a="${esc(a)}" aria-pressed="${L.a === a ? 'true' : 'false'}">${esc(coAnswer(a))}</button>`).join('');
    const chips = B.clues.map(c => clueChip(c, L.c.includes(c))).join('');
    const ready = !!L.a && L.c.length === 2;
    return `<div class="ledpage${fade}"><div class="ledtop"><button type="button" class="ledback" data-act="ledback" aria-label="Back to the Ledger">‹</button><small class="kick">${esc(ch)}</small></div>
      <h4 class="ledq">${esc(B.q)}</h4><small class="kick">The answer</small><div class="ledanss">${ans}</div>
      <small class="kick">The traces · choose two</small><div class="ledchips">${chips}</div>
      <p class="ledmsg"${L.msg ? '' : ' hidden'}>${esc(L.msg || '')}</p>
      <button type="button" class="btn go ledname" data-act="ledname" ${ready ? '' : 'disabled'}>Name it</button></div>`;
  }
  if (L.page === 'done') {
    const B = coBoard(L.b), T = coTruth(L.b), r = s.lg.t[L.b] || {};
    const how = r.how === 'foreseen' ? 'Foreseen' : r.how === 'understood' ? 'Understood' : 'Named';
    return `<div class="ledpage${fade}"><small class="kick">${how}</small><h4 class="ledtruth">${esc(coStr(T.t))}</h4>${coStr(T.say) ? `<p class="ledsay">${esc(T.say)}</p>` : ''}${r.pay ? `<p class="ledpay">${esc(r.pay)}</p>` : ''}
      <button type="button" class="btn ledclose" data-act="ledback">Done</button></div>`;
  }
  const open = boardsOpen(), named = coBoards().filter(B => truthNamed(B.id)), facts = Object.keys(coFactFrom()).filter(factOwned);
  let h = `<div class="ledpage${fade}"><h4 class="ledh">The Ledger</h4><p class="ledsub">What you can prove.</p>`;
  if (!open.length && !named.length && !facts.length) h += `<p class="ledsub">Nothing is written here yet.</p>`;
  if (open.length) h += `<small class="kick">Open questions</small>` + open.map(B => `<button type="button" class="ledrow" data-act="ledboard" data-b="${esc(B.id)}"><span>${esc(B.q)}${s.lg.seen[B.id] ? '' : '<span class="ndot"></span>'}</span><i>${boardHeld(B).length} of ${B.clues.length} ›</i></button>`).join('');
  const inv = id => `<button type="button" class="btn ledinv" data-act="ledinvoke" data-id="${esc(id)}">Invoke</button>`;
  if (named.length) h += `<small class="kick">Named truths</small>` + named.map(B => { const r = s.lg.t[B.id]; return `<div class="ledtr"><div class="ledt"><b>${esc(coStr(coTruth(B.id).t))}</b><small>${r.how === 'foreseen' ? 'Foreseen' : r.how === 'understood' ? 'Understood' : 'Named'}</small></div>${inv(B.id)}</div>`; }).join('');
  if (facts.length) h += `<small class="kick">Plain facts</small>` + facts.map(id => `<div class="ledtr"><div class="ledt"><b>${esc(coFactText(id))}</b></div>${inv(id)}</div>`).join('');
  return h + `<button type="button" class="btn ledclose" data-act="mclose">Close</button></div>`;
}
function companyActs() { Object.assign(ACT, {
  ledger() { ledOpen('home'); return 'none'; },
  ledboard(d) { const B = coBoard(d.b); if (!B || !boardOpen(B)) return 'none'; if (!UI.modal || UI.modal.kind !== 'ledger') { ledOpen('board', B.id); return 'none'; } UI.led = Object.assign(UI.led || {}, { page: 'board', b: B.id, a: null, c: [], msg: '' }); P.story.lg.seen[B.id] = 1; renderModal(); return 'none'; },
  ledback() { const L = UI.led || {}; UI.led = { page: 'home', a: null, c: [], msg: '', last: L.last }; renderModal(); hudDirty(); if (!$('panel').hidden) renderPanel(); return 'none'; },
  ledans(d) {
    const L = UI.led, B = L && coBoard(L.b); if (!B) return 'none';
    if (boardLocked(B, d.a)) { L.a = null; L.msg = coFixed('stale'); } else { L.a = d.a; L.msg = ''; }
    renderModal(); return 'none';
  },
  ledclue(d) {
    const L = UI.led, B = L && coBoard(L.b); if (!B || !clueHeld(d.c)) return 'none';
    const i = L.c.indexOf(d.c); if (i >= 0) L.c.splice(i, 1); else { L.c.push(d.c); if (L.c.length > 2) L.c.shift(); }
    renderModal(); return 'none';
  },
  ledname() {
    const L = UI.led, B = L && coBoard(L.b); if (!B || !L.a || L.c.length !== 2) return 'none';
    const r = boardName(B, L.a, L.c[0], L.c[1]);
    if (r === 'right') { L.page = 'done'; L.msg = ''; }
    else if (r === 'wrong') { L.a = null; L.c = []; L.msg = coFixed('wrong'); }
    else if (r === 'locked') { L.a = null; L.msg = coFixed('stale'); }
    renderModal(); hudDirty(); if (!$('panel').hidden) renderPanel(); return 'none';
  },
  ledinvoke(d) { invoke(d.id); return 'none'; },
  rollopen() { UI.rollOpen = !(UI.rollOpen !== undefined ? UI.rollOpen : !!P.story.nw.roll); },
  rollread(d) { const k = d.id && (d.id[0] === 'p' || /^w(carry|keep|kindle)$/.test(d.id)) ? d.id : 'r' + d.id; openRead([k], 'camp'); return 'none'; },
}); }
// the Chronicle: the Ledger's own button under the unread row, and a chapter's question as a button while its board is open (or named)
function ledgerChronHTML() {
  if (!ledgerHas()) return '';
  const nOpen = boardsOpen().length, nNamed = coBoards().filter(B => truthNamed(B.id)).length;
  return `<button type="button" class="btn ledgo" data-act="ledger">The Ledger${ledgerDot() ? '<span class="ndot"></span>' : ''}<small>${nOpen} open · ${nNamed} named</small></button>`;
}
function ledgerQHTML(i, q) {
  const B = coBoards().find(x => x.ch === i);
  if (B && truthNamed(B.id)) return `<button type="button" class="q qbtn named" data-act="ledger">${esc(q)} <i>· named</i><small>${esc(coStr(coTruth(B.id).t))}</small></button>`;
  if (B && boardOpen(B)) return `<button type="button" class="q qbtn" data-act="ledboard" data-b="${esc(B.id)}">${esc(q)} <i>· name it</i></button>`;
  return `<p class="q">${q}</p>`;
}
// the HUD's fourth button and the death screen's
let ledHudT = -1;
function ledgerHud() {
  const b = $('bLedger'); if (!b) return;
  if (G.time - ledHudT < 0.5 && ledHudT >= 0 && !_ledForce) return; ledHudT = G.time; _ledForce = false;
  const on = !G.tut && ledgerHas(); if (b.hidden === on) b.hidden = !on;
  const dot = on && ledgerDot(); if (b.classList.contains('dot') !== dot) b.classList.toggle('dot', dot);
}
let _ledForce = true;
function ledgerDeath(hc) { const b = $('bLedgerD'); if (b) b.hidden = !!hc || !ledgerHas(); _ledForce = true; }

/* ---- I. Invoke ---- */
function orrinHere() {
  if (G.mode !== 'dungeon' || G.rift || G.tut) return null;
  const b = G.boss, m = G.map, pl = G.pl; if (!b || b.dead || bossF(b) !== 5 || b._named || !pl) return null;
  return b.aggro || roomAt(m, Math.floor(pl.x), Math.floor(pl.y)) === m.end ? b : null;
}
function invoke(id) {
  if (UI.modal && UI.modal.kind === 'ledger') closeModal();
  if (!P || !coS() || !owns(id)) return false;
  const s = P.story;
  if (id === 'orrin' && G.mode === 'dungeon') { const b = orrinHere(); if (b) { if (!$('panel').hidden) closePanel(); orrinNamed(b); return true; } }
  if (typeof meantInvoke === 'function' && meantInvoke(id)) return true;   // 3.12: the dead camp, the frozen experiment, the extraction chamber, the Smith-King, the Last Lantern
  if (G.mode === 'dead' && !P.hc && G.hwLie && coLieBy(G.hwLie).includes(id) && coFix(G.hwLie)) {
    const lie = G.hwLie; s.lg.fix[lie] = id; s.lg.inv[id] = (s.lg.inv[id] | 0) + 1; G.hwLie = null; logEv('invokeUsed'); saveLocal(); hollowFix(lie); return true;
  }
  toast(coFixed('nothing'), '#cfc6e8', 3000); document.body.classList.add('toastup'); clearTimeout(invokeT); invokeT = setTimeout(() => document.body.classList.remove('toastup'), 3100);
  logEv('invokeNothing'); return false;
}
let invokeT = 0;
function orrinNamed(b) {
  const s = P.story; b._named = 1; b.noRage = 1; b.enrage = false; b.aggro = true; b.namedT = -1;
  const v = bvGet(5); v.named = (v.named | 0) + 1; s.lg.inv.orrin = (s.lg.inv.orrin | 0) + 1; logEv('invokeUsed'); saveLocal();
}
// the first line of bossAI: while he holds, nothing else of his runs
// 3.12: the hold's length and words by boss (Orrin 4 s, the Smith-King 4 s, Ysolde 5.5 s); neither side takes harm while it lasts (e.truce)
function bossNamedTick(e, dt) {
  const f = bossF(e);
  if (e.namedT === -1) {
    if (typeof FL !== 'undefined' && FL.intro) return true;
    e.namedT = HOLD_SECS[f] || 4; e._nt = 0; e._ns = 0; e.dashT = e.chargeT = e.windT = e.aimT = 0; e.castAt = 0; e.atkAt = 0; e.lunge = 0;
    holdStart(e, f);
  }
  if (!(e.namedT > 0)) return false;
  const pl = G.pl; if (pl) e.face = pl.x < e.x ? -1 : 1;
  e._nt += dt; e.namedT -= dt;
  namedWords(e, f);
  if (e.namedT <= 0) { e.namedT = 0; e.truce = 0; e.cd = Math.max(e.cd, 1.2); }
  return true;
}
// a fight with Orrin is over (he fell, the hero died, or the hero left): the miss, if the name was owned and never said
function companyBossEnd(e) {
  if (typeof meantBossEnd === 'function') meantBossEnd(e);   // 3.12: hers
  const s = coS(); if (!s || !e || bossF(e) !== 5) return;
  if (e._owned && !e._named && !s.lg.miss.orrin) s.lg.miss.orrin = { d: P.deaths | 0 };
  if (G.coOrrin === e) G.coOrrin = null;
}
function companyMeet(e, f) {
  if (f === LAST_FLOOR) rollMet();
  if (f === 5) { e._owned = truthNamed('orrin'); G.coOrrin = e; }
}

/* ---- J. the Hollow answered, and the accusing whisper ---- */
function hollowAccuse(c) {
  const s = coS(); if (!s || c.hc || c.rift || (typeof worldIs === 'function' && worldIs('kindle'))) return null;   // 3.12: under Kindle the dark is silent
  let key = null;
  for (const k of ['orrin', 'pell', 'company', 'cold', 'chain', 'lid', 'fact']) { const m = s.lg.miss[k]; if (m && typeof m === 'object' && (m.d | 0) < c.D && coAccuse(k)) { key = k; break; } }
  if (!key) return null;
  const hw = s.hw || {}, el = hwLines().filter(L => hwOk(L, c));
  if (el.some(L => vHas(L, 'dMin') && L.if.dMin === L.if.dMax) || el.some(L => vHas(L, 'first') && !(L.id in hw))) return null;   // a story whisper is due: the accusation waits
  s.hw['acc_' + key] = c.D; s.lastHw = 'acc_' + key; s.lg.miss[key] = 2;
  return { id: 'acc_' + key, t: coAccuse(key) };
}
function hwFixedOut(L) { const s = coS(); return !!(s && L && s.lg.fix[L.id]); }
function hwLieOf(id) { const s = coS(); if (!s || !id) return null; const L = (typeof HOLLOW !== 'undefined' && Array.isArray(HOLLOW) ? HOLLOW : []).find(x => x && x.id === id); return L && L.lie && !s.lg.fix[id] && coLieBy(id).length && coFix(id) ? id : null; }
// what "The dark said" shows for an answered lie or an accusation (null: the line as it is)
function hwCompText(id) {
  const s = coS(); if (!s || !id) return null;
  if (id.slice(0, 4) === 'acc_') return coAccuse(id.slice(4)) || '';
  if (id === 'kn_last') return typeof mtWorld === 'function' ? mtWorld('kindle', 'last') : '';   // 3.12: the dark's last word
  if (s.lg.fix[id] && coFix(id)) return coFix(id);
  return null;
}
function hollowFix(lie) {
  const el = $('deathHollow'), t = coFix(lie); if (!el || !t) return;
  el.classList.remove('on'); el.classList.add('hwout');
  setTimeout(() => { el.textContent = t; el.hidden = false; el.classList.remove('hwout'); el.classList.add('hwfix'); void el.offsetWidth; el.classList.add('hwin'); }, 300);
}
function lieMissed() {
  const s = coS(), lie = G.hwLie; G.hwLie = null; if (!s || !lie || P.hc) return;
  const own = coLieBy(lie).filter(owns); if (!own.length) return;
  const key = own[0] === 'orrin' || own[0] === 'pell' ? own[0] : 'fact';
  if (!s.lg.miss[key]) s.lg.miss[key] = { d: P.deaths | 0 };
}

/* ---- K. Pell: the camp's new lines, the name on the plate, his pages ---- */
var coCampSet = new WeakSet();
function compCampLines() { const L = coCamp().filter(x => x && x.id && coStr(x.t)); for (const x of L) coCampSet.add(x); return L; }
function pellOut() { const s = coS(); return !!(s && luckyNamed() && s.cv && 'c1' in s.cv.seen); }
// a line the picker may not use: one whose cue came this visit, the lines the reveal made false, and Lucky's old talk until the confession is over
function campBlocked(L) {
  if (typeof meantRetired === 'function' && meantRetired(L.id)) return true;   // 3.12: a line the ending made false
  if (coCampSet.has(L) && L.after && P.story.cv.seen[L.after] === (P.story.cv.n | 0)) return true;   // one beat a visit: never a line whose 'after' was first heard at this same visit
  if (!luckyNamed()) return false;
  if (coRetire().includes(L.id)) return true;
  return L.who === 'lucky' && !coCampSet.has(L) && !('c8' in P.story.cv.seen);
}
function campOkCo(k, v) {
  const s = coS(); if (!s) return false;
  switch (k) {
    case 'truthAny': return !!Object.keys(s.lg.t).length === !!v;
    case 'truth': return truthNamed(v);
    case 'lucky': return luckyNamed() === !!v;
    case 'roll': return rollFound(v);
    case 'rollMin': return rollCount() >= v;
  }
  return undefined;
}
// the fire's flags for the Ledger: a glove line was shown, a "not thirteen" bet was shown
function compFireSeen(c) {
  const s = coS(); if (!s || !c || s.lg.gl) return;
  if (['d_idle4', 'm_idle5'].includes(c.id) || (c.x || []).some(x => ['d_idle4', 'm_idle5', '+l_first', '+m_first'].includes(x))) s.lg.gl = 1;
}
function pellPage(came) {
  const s = coS(); if (!s || !came || !luckyNamed() || !('c8' in s.cv.seen)) return;
  const pg = coPages(); if ((s.pc.pg | 0) >= Math.min(3, pg.length)) return;
  s.pc.pg = (s.pc.pg | 0) + 1; urMark('p' + s.pc.pg); s.nw.roll = 1;
}

/* ---- L. the Guide ---- */
{ const g = GUIDE.find(x => x[0] === 'The descent'); if (g && !/glint/.test(g[1])) g[1] += '<p>Some things are only marked by a glint. The Chronicle keeps a <b>Ledger</b>: when you hold two traces that prove an answer, you can name it. A truth you have named can be spoken aloud, and now and then something answers.</p>'; }

/* ---- M. the Ledger's actions and the buttons that live in the page (from bindInput: ACT and $ are defined later in the build) ---- */
function companyBind() {
  companyActs(); if (typeof meantActs === 'function') meantActs();
  const b = $('bLedger'); if (b) b.addEventListener('click', () => { if (G.mode === 'dungeon' && !G.paused && P) ledOpen('home'); });
  const d = $('bLedgerD'); if (d) d.addEventListener('click', () => { if (G.mode === 'dead' && P && !P.hc) ledOpen('home'); });
}
