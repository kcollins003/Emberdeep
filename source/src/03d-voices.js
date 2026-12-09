/* ============ 3.9 VOICES: the Quiet Read, the Hollow at death, the people at the fire, Lucky's bets ============ */
// The words live in 01c-voices.js (the writer's file); this is the logic. Every table there may be short, missing a key, or empty: each use falls back.
// Saved state (storyDefaults): ur unread notes (key -> order), hw Hollow lines heard (id -> death number), lastHw, cv camp visits
// { n, seen: id -> visit, last, cur: { who, id, x: extra lines }, ctx, away, res }, since (what happened since the last camp visit), bet { t, taken, state, live }, betDay, betN.

const VOICE_HOOK_MS = 9000;
function vLines(k) { if (typeof pellOut === 'function' && pellOut() && typeof BETS_PELL !== 'undefined' && BETS_PELL && Array.isArray(BETS_PELL[k]) && BETS_PELL[k].some(t => typeof t === 'string' && t)) return BETS_PELL[k].filter(t => typeof t === 'string' && t);   // 3.11: Pell's words, the same rules
  const B = typeof BETS !== 'undefined' ? BETS : null; return B && Array.isArray(B[k]) ? B[k].filter(t => typeof t === 'string' && t) : []; }
function vText(t, o) { return String(t || '').replace(/\{(\w+)\}/g, (m, k) => (o && o[k] !== undefined ? o[k] : m)); }
function vOne(a, seed) { return a.length ? a[Math.abs(seed | 0) % a.length] : ''; }
function vHas(L, k) { return !!(L && L.if && typeof L.if === 'object' && k in L.if); }
function vKeys(L) { return L && L.if && typeof L.if === 'object' ? Object.keys(L.if).length : 0; }

/* ---- A. the Quiet Read: notes wait to be read; nothing opens over a fight ---- */
// keys: e5 (echo of floor 5), b5 (the answer held by the boss of floor 5), o9 (omen of floor 9), ctam / cwren / codo (the Company laid to rest on floor 7)
function urFloor(k) { return 'nmw'.includes(k[0]) ? meantFloor(k) : 'rkp'.includes(k[0]) ? compFloor(k) : k[0] === 'c' ? 7 : k[0] === 'y' ? (P && P.story && P.story.ys && P.story.ys[k]) | 0 : +k.slice(1) || 0; }
function urMark(k) { const s = P.story; if (!s.ur) s.ur = {}; if (!s.ur[k]) s.ur[k] = Date.now() * 100 + (Object.keys(s.ur).length % 100); }
function urList(f) { const u = (P && P.story && P.story.ur) || {}; return Object.keys(u).filter(k => urOk(k) && (f === undefined || urFloor(k) === f)).sort((a, b) => u[a] - u[b]); }
// 3.13.2: a mark is only ever counted or drawn when the reader can open it (urList), and an old save's marks that cannot be opened are dropped on load
// nw (the Chronicle's dots): the flags sparks/end/roll/best stand for a section; any other key is a document, live while the Chronicle or the reader can still clear it
function nwLive(k) {
  const s = P && P.story; if (!s || !s.nw || !s.nw[k]) return false;
  if (k === 'sparks') return true;
  if (k === 'end') return !!(s.end && ENDINGS[s.end]);
  if (k === 'roll') return !!(typeof coS === 'function' && coS() && coRoll().length && (s.e[6] || rollCount() > 0 || Object.keys((s.lg && s.lg.kn) || {}).length));
  if (k === 'best') return !!(typeof mtS === 'function' && mtS() && bestKinds().some(x => s.bk[x] > 0));
  if (!urOk(k)) return false;
  const t = k[0], f = +k.slice(1);
  if (t === 'e' || t === 'o' || t === 'b') return !!(s.ur && s.ur[k]) || !!(t === 'e' ? s.e[f] : t === 'o' ? s.o[f] : s.b[f]);   // the chapter draws it only once found
  if (t === 'y' || t === 'k') { const yf = urFloor(k); return !!(s.ur && s.ur[k]) || (yf >= 1 && yf <= LAST_FLOOR); }
  return !!(s.ur && s.ur[k]);
}
// a mark the reader can open (and so clear)
function urOk(k) {
  if (!P || !P.story || typeof k !== 'string' || !k) return false;
  try { return !!readDoc(k); } catch (e) { return false; }
}
function urClean() {
  const s = P && P.story; if (!s) return;
  if (s.ur && typeof s.ur === 'object') for (const k of Object.keys(s.ur)) if (!urOk(k)) delete s.ur[k];
  if (s.nw && typeof s.nw === 'object') for (const k of Object.keys(s.nw)) if (!nwLive(k)) delete s.nw[k];
}
function readDoc(k) {
  if (!k || !P || !P.story) return null;
  const t = k[0], id = k.slice(1), f = +id, s = P.story;
  if (t === 'e' && ECHOES[f]) return { kick: 'A note found on floor ' + f, face: ECHO_FACE[f], title: ECHOES[f][0], text: ECHOES[f][1], foot: echoFixHTML(f) };   // 3.12: a correction under it, once an ending is chosen
  if (t === 'b') { const ch = f / 5 - 1, C = CHAPTERS[ch]; if (C && f % 5 === 0 && f <= 20) return { kick: 'Chapter ' + C.n + ' · ' + (prVoice(f) && prVoice(f).kick || 'answered'), face: BOSS_FACE[ch], title: C.q, text: C.a }; }
  if (t === 'o' && OMENS[f]) {
    const D = OMENS[f], o = G.mode === 'dungeon' && G.omen && G.omen.def === D ? G.omen : null;
    return { kick: (o && o.again ? 'An omen returns' : 'Omen') + ' · floor ' + (o ? o.f : f), title: D.name, text: D.lore, rule: D.rule + (o && o.note ? ' ' + o.note : ''),
      goal: s.o[f] === 2 && !(o && o.again) ? 'Spark kindled. ' + D.done : (o && o.again ? '' : 'A spark sleeps here. ') + D.goal };
  }
  if (t === 'y') return yaDoc(k);   // 3.10: Ysolde's notes
  if (t === 'r' || t === 'k' || t === 'p') return compDoc(k);   // 3.11: the roll, the scraps, Pell's pages
  if (t === 'n' || t === 'm' || t === 'w') return meantDoc(k);   // 3.12: a slate, the bestiary, Pell's closing page
  if (t === 'c' && COMPANY[id]) return { kick: 'The Lantern Company', face: id, title: COMPANY[id][0], text: COMPANY[id][1] };
  return null;
}
// src: 'hook' (a tapped toast), 'stairs', 'camp', 'auto' (opened by the game itself)
function openRead(keys, src) {
  keys = (keys || []).filter((k, i, a) => readDoc(k) && a.indexOf(k) === i); if (!keys.length || !P) return false;
  if (UI.modal && UI.modal.kind !== 'read') return false;   // never over another card
  UI.read = { list: keys, i: 0, src: src || 'tap', t0: performance.now() };
  if (G.mode === 'dungeon') { input.mx = input.my = 0; input.attack = false; joy.on = false; }
  openModal('read'); return true;
}
// the game opening a note by itself: an omen's rule on the first visit, the first echo ever (the test bot replaces this with a reader who closes it at once)
function readAuto(keys) { return openRead(keys, 'auto'); }
function readHTML() {
  const R = UI.read, s = P.story; if (!R) return '<button type="button" class="btn" data-act="mclose">Close</button>';
  const k = R.list[R.i], d = readDoc(k); if (!d) return '<button type="button" class="btn" data-act="mclose">Close</button>';
  if (s.ur && s.ur[k]) { delete s.ur[k]; logEv('noteRead'); if (k[0] === 'y' || k[0] === 'k') logEv('shardRead'); }
  delete s.nw[k];
  if (k[0] === 'm') delete s.nw.best;   // 3.13.2: the bestiary's line read here clears the bestiary's dot
  if ('rpw'.includes(k[0])) delete s.nw.roll;   // the roll's entry, Pell's page: the Company's dot
  const rest = R.list.slice(R.i + 1).filter(x => s.ur && s.ur[x]).length, fp = facePic(d.face, 64, 'rface') || (d.pic ? `<img class="face rface rpic" src="${d.pic}" alt="" style="width:64px;height:64px">` : '') || (d.bpic ? `<i class="bpic rface" data-k="${esc(d.bpic)}"></i>` : '');
  if (d.bpic) setTimeout(() => bestPicFill($('mcard')), 0);
  return `<div class="readhead${fp ? ' hasface' : ''}">${fp}<small class="kick">${esc(d.kick)}</small><h4>${esc(d.title)}</h4></div><p class="notip readtxt${d.tcls ? ' ' + d.tcls : ''}">${esc(d.text)}</p>${d.foot || ''}`
    + (d.rule ? `<p class="notip readrule"><b>The rule.</b> ${esc(d.rule)}</p>` : '') + (d.goal ? `<p class="notip readgoal">${esc(d.goal)}</p>` : '')
    + `<div class="mrow"><button type="button" class="btn" data-act="mclose">Close</button>${rest ? `<button type="button" class="btn go" data-act="readnext">Next (${rest})</button>` : ''}</div>`;
}
function readClosed() {
  const R = UI.read; UI.read = null; if (!R) return;
  famRead();   // 3.15: the reader synergy
  if (R.src === 'hook' && performance.now() - R.t0 < 1500) logEv('noteLater');
}
// a short line in the corner that opens the note when tapped
function hookToast(txt, face, key, col) {
  toast(txt, col || '#cfe6ff', VOICE_HOOK_MS, face ? facePic(face, 36) : '', () => {
    const here = G.mode === 'dungeon' && !G.tut ? urList(G.floor).filter(x => x !== key) : [];
    openRead([key].concat(here), 'hook');
  });
}
const urLogged = {};
// leaving a floor with notes never opened: counted once per note for the play log
function urLeave() {
  const f = G.urF; G.urF = 0; if (!f || !P || !P.story) return;
  for (const k of urList(f)) if (!urLogged[k]) { urLogged[k] = 1; logEv('noteLater'); }
}
function readFirstFloor() { return G.mode === 'dungeon' && !G.tut && !G.rift && P && P.story ? urList(G.floor).length : 0; }

/* ---- B. the Hollow at death: one whispered line, picked at the moment of death ---- */
function hwOk(L, c) {
  const w = L.if; if (!w || typeof w !== 'object') return true;
  for (const k in w) {
    const v = w[k];
    switch (k) {
      case 'first': if ((c.D === 1) !== !!v) return false; break;
      case 'dMin': if (!(c.D >= v)) return false; break;
      case 'dMax': if (!(c.D <= v)) return false; break;
      case 'fMin': if (!(c.f >= v)) return false; break;
      case 'fMax': if (!(c.f <= v)) return false; break;
      case 'again': if (!(c.again >= v)) return false; break;
      case 'cls': if (c.cls !== v) return false; break;
      case 'boss': case 'omen': case 'deeper': case 'rift': case 'hc': case 'ended': case 'quick': case 'gold': if (!!c[k] !== !!v) return false; break;
      default: return false;   // a condition this build does not know never holds
    }
  }
  return true;
}
function hwLines() { return typeof HOLLOW !== 'undefined' && Array.isArray(HOLLOW) ? HOLLOW.filter(L => L && L.id && typeof L.t === 'string' && L.t && !hwFixedOut(L) && !meantRetired(L.id)) : []; }   // 3.12: and never a line the ending made false   // 3.11: a lie answered leaves the pool
function hollowPick(c) {
  const s = P.story; if (!s.hw) s.hw = {}; const hw = s.hw, last = s.lastHw;
  const el = hwLines().filter(L => hwOk(L, c) && (!c.rift || !vKeys(L) || vHas(L, 'rift')));
  if (!el.length) return null;
  const notLast = a => (a.length > 1 ? a.filter(L => L.id !== last) : a), unheard = a => a.filter(L => !(L.id in hw)), any = a => (a.length ? pick(notLast(a)) : null);
  const ms = el.filter(L => vHas(L, 'dMin') && L.if.dMin === L.if.dMax);   // an exact-count milestone always speaks
  let L = any(unheard(ms)) || any(ms) || any(unheard(el.filter(L => vHas(L, 'first')))) || (c.hc ? any(unheard(el.filter(L => vHas(L, 'hc')))) || any(el.filter(L => vHas(L, 'hc'))) : null);
  if (!L) { const u = unheard(el.filter(L => vKeys(L) > 0)); if (u.length) { const mx = Math.max(...u.map(vKeys)); L = pick(u.filter(x => vKeys(x) === mx)); } }
  if (!L) L = any(unheard(el.filter(L => !vKeys(L))));
  if (!L) L = notLast(el).slice().sort((a, b) => (hw[a.id] || 0) - (hw[b.id] || 0) || Math.random() - 0.5)[0];
  hw[L.id] = c.D; s.lastHw = L.id;
  return { id: L.id, t: vText(L.t, { n: c.D, f: c.f, cls: (ORIGINS[c.cls] ? ORIGINS[c.cls].name : c.cls || 'hero').toLowerCase() }) };
}
// called from die() before anything is saved or deleted; D counts this death
function hollowAtDeath(D, lost) {
  const s = P && P.story; G.hwT = ''; if (!s) return;
  const f = G.floor, again = G.rift ? 0 : (s.dl || []).filter(x => x === f).length + (P.hc ? 1 : 0);   // a normal death is already in s.dl; a hardcore one is not
  const c = { D, f, cls: P.origin, boss: !!(G.boss && !G.boss.dead && G.boss.aggro), omen: !!G.omen, again, deeper: !G.rift && f >= P.maxFloor, rift: !!G.rift, hc: !!P.hc, ended: !!s.end, quick: (G.floorSecs || 0) < 60, gold: (lost | 0) >= 50 };
  if (c.boss) bossDied(G.boss);   // 3.10: what the boss remembers of you
  let r = null, w = null; try { w = hollowWorld(c); r = w ? (w.t ? w : null) : hollowAccuse(c) || hollowPick(c); } catch (e) { r = null; }   // 3.11: an accusation owed is paid before an ordinary line; 3.12: under Kindle the last word, then nothing
  G.hwT = r ? r.t : ''; G.hwLie = !P.hc && r && !w ? hwLieOf(r.id) : null;
  if (c.boss) companyBossEnd(G.boss);
  if (!P.hc) {   // what camp hears of it
    const n = sinceGet(); n.died = 1; n.slain = String(G.slain || '').toLowerCase(); n.diedF = G.rift ? 0 : f; n.diedBoss = c.boss ? 1 : 0;
    const b = s.bet; if (b && b.live && b.state === 'open') { b.state = 'lost'; n.betLost = 1; snd('u.betlost'); }
  }
}
function hollowShow() {
  const el = $('deathHollow'); if (!el) return;
  const t = G.hwT || ''; G.hwT = ''; el.textContent = t; el.hidden = !t; el.classList.remove('on'); void el.offsetWidth; if (t) el.classList.add('on');
}
function hwLastText() {
  const s = P.story, hw = s.hw || {}; let id = s.lastHw, best = -1;
  for (const k in hw) if (hw[k] > best || (hw[k] === best && k === s.lastHw)) { best = hw[k]; id = k; }
  { const ct = hwCompText(id); if (ct !== null) return ct; }   // 3.11: an answered lie says what it conceded; an accusation stays as said
  const L = hwLines().find(x => x.id === id); if (!L) return '';
  return vText(L.t, { n: P.deaths, f: (s.dl && s.dl[0]) || G.floor, cls: (ORIGINS[P.origin] ? ORIGINS[P.origin].name : 'hero').toLowerCase() });
}
// floor 24: the first Hollow to see you says what the dark last said to you
function hollowFell() {
  const o = G.omen; if (!o || o.id !== 'fell' || o.said) return;
  if (!G.ens.some(e => e.hollow && !e.dead && e.aggro)) return;
  o.said = 1; if (kindleSilent()) return;   // 3.12: the last word is said; the first Hollow says nothing
  const t = hwLastText(); if (t) toast(t, '#cfc6e8', 7000);
}

/* ---- C. the people at the fire ---- */
function sinceGet() {
  const s = P.story; if (!s.since || typeof s.since !== 'object') s.since = {};
  const n = s.since; if (!Array.isArray(n.bosses)) n.bosses = []; if (!Array.isArray(n.echoes)) n.echoes = [];
  return n;
}
function campLines() { return typeof CAMP_LINES !== 'undefined' && Array.isArray(CAMP_LINES) && typeof CAMP_PEOPLE !== 'undefined' ? CAMP_LINES.concat(compCampLines(), meantCampLines()).filter(L => L && L.id && typeof L.t === 'string' && L.t && CAMP_PEOPLE[L.who]) : []; }   // 3.11: the Company's lines follow
function campLine(id) { return campLines().find(L => L.id === id) || null; }
function campPerson(who) { const p = (typeof CAMP_PEOPLE !== 'undefined' && CAMP_PEOPLE[who]) || null; return p && who === 'lucky' && typeof pellOut === 'function' && pellOut() ? Object.assign({}, p, { name: 'Pell', role: 'the clerk' }) : p; }   // 3.11: once he has said it, he is Pell
function campName(who, alt) { const p = campPerson(who); return p && p.name ? p.name : alt || ''; }
function campSpoke(who) { const seen = P.story.cv.seen; return campLines().some(L => L.who === who && L.id in seen); }
function campOk(L, c) {
  const w = L.if; if (!w || typeof w !== 'object') return true;
  const s = P.story;
  for (const k in w) {
    const v = w[k];
    switch (k) {
      case 'first': if (!campSpoke(L.who) !== !!v) return false; break;   // the first time this person speaks to the hero (Merrow's is the first visit ever)
      case 'died': case 'alive': case 'diedBoss': case 'newDeep': case 'leg': case 'omen': case 'betWon': case 'betLost': if (!!c[k] !== !!v) return false; break;
      case 'diedF': if (!c.died || !c.diedF || !Array.isArray(v) || c.diedF < v[0] || c.diedF > (v[1] === undefined ? v[0] : v[1])) return false; break;
      case 'slain': if (!c.died || !String(c.slain || '').includes(String(v).toLowerCase())) return false; break;
      case 'boss': if (!(c.bosses || []).includes(+v)) return false; break;
      case 'echo': if (!(c.echoes || []).includes(+v)) return false; break;
      case 'deepMin': if (!(P.maxFloor >= v)) return false; break;
      case 'deepMax': if (!(P.maxFloor <= v)) return false; break;
      case 'deathsMin': if (!((P.deaths | 0) >= v)) return false; break;
      case 'deathsMax': if (!((P.deaths | 0) <= v)) return false; break;
      case 'ended': if (v === 1 || v === true ? !s.end : s.end !== v) return false; break;
      case 'cls': if (P.origin !== v) return false; break;
      case 'visitsMin': if (!((s.cv.n | 0) >= v)) return false; break;
      case 'forge': if (!!v !== opened('forge')) return false; break;
      case 'noforge': if (!!v === opened('forge')) return false; break;
      case 'truthAny': case 'truth': case 'lucky': case 'roll': case 'rollMin': if (!campOkCo(k, v)) return false; break;   // 3.11
      default: return false;
    }
  }
  return true;
}
const CAMP_EVENT_KEYS = ['died', 'slain', 'diedF', 'diedBoss', 'boss', 'newDeep', 'leg', 'echo', 'omen', 'betWon', 'betLost'];
// one line for this visit (or, with who, the next line from that person): the highest-priority eligible line not yet heard; then a reaction heard long
// ago to something that just happened; then idle talk, least recently heard. Never a line heard in the last 10 visits while another will do.
function campPick(ctx, who, excl) {
  const cv = P.story.cv, seen = cv.seen, n = cv.n | 0;
  const all = campLines().filter(L => (!who || L.who === who) && !(excl && excl.includes(L.id)) && !campBlocked(L));
  if (!all.length) return null;
  const recent = L => L.id in seen && n - seen[L.id] < 10, gone = L => L.once && L.id in seen, locked = L => L.after && !(L.after in seen);
  const el = all.filter(L => !gone(L) && !locked(L) && !recent(L) && campOk(L, ctx || {}));
  const lru = a => a.slice().sort((x, y) => (seen[x.id] || 0) - (seen[y.id] || 0) || Math.random() - 0.5)[0];
  if (!who && n === 1) { const m = el.filter(L => L.who === 'merrow' && vHas(L, 'first')); if (m.length) return pick(m); }
  const un = el.filter(L => !(L.id in seen));
  if (un.length) { const mx = Math.max(...un.map(L => L.pri | 0)); return pick(un.filter(L => (L.pri | 0) === mx)); }
  const ev = el.filter(L => (L.pri | 0) >= 3 && CAMP_EVENT_KEYS.some(k => vHas(L, k)));
  if (ev.length) { const mx = Math.max(...ev.map(L => L.pri | 0)); return lru(ev.filter(L => (L.pri | 0) === mx)); }
  const idleIf = L => !vKeys(L) || (Object.keys(L.if).every(k => k === 'lucky' || k === 'ended') && campOk(L, ctx || {}));   // 3.12: and a line whose only conditions are the ending (and the naming)   // 3.11: a line whose only condition is the naming is idle talk too (Pell's, after the telling)
  const idle = all.filter(L => idleIf(L) && (L.pri | 0) <= 2 && !gone(L) && !locked(L));
  if (who) return lru(idle.filter(L => !recent(L))) || null;   // a second line from the same person: never one heard in the last 10 visits
  return lru(idle.filter(L => !recent(L))) || lru(idle) || lru(all.filter(L => !gone(L) && !locked(L) && campOk(L, ctx || {}) && !recent(L))) || (who ? null : lru(all.filter(L => !gone(L))) || lru(all));
}
// arriving at camp: from a descent, or from the title after one. A reload at camp keeps the line it had.
function campArrive(came) {
  const s = P.story, cv = s.cv, n = sinceGet();
  const pg0 = s.pc ? s.pc.pg | 0 : 0; pellPage(came);   // 3.11: after the confession, a page each time the hero comes back up
  pellClose(came, (s.pc ? s.pc.pg | 0 : 0) !== pg0);   // 3.12: and, after an ending, his closing page
  const b = s.bet;
  if (b && b.live) { if (b.state === 'open') b.state = 'back'; cv.res = b.state === 'won' ? null : { k: b.state, t: b.t }; s.bet = null; }   // the bet is settled the moment the hero is back
  else if (came || cv.away) cv.res = null;
  const away = !!(came || cv.away); if (!(away || !cv.cur)) return;
  cv.n = (cv.n | 0) + 1; cv.away = 0;
  const ctx = { died: !!n.died, alive: !n.died && away && cv.n > 1, slain: n.slain || '', diedF: n.diedF || 0, diedBoss: !!n.diedBoss, bosses: n.bosses.slice(0, 9), newDeep: !!n.newDeep, leg: !!n.leg, echoes: n.echoes.slice(0, 30), omen: !!n.omen, betWon: !!n.betWon, betLost: !!n.betLost };
  let L = null; try { L = campPick(ctx); } catch (e) { L = null; }
  cv.cur = L ? { who: L.who, id: L.id, x: [] } : null; cv.ctx = ctx;
  if (L) { cv.seen[L.id] = cv.n; cv.last = L.id; }
  s.since = {};
  worldCamp(came);   // 3.12: the dark at the fire, under Carry
}
function campCanMore() {
  const cv = P.story.cv, c = cv.cur; if (!c || (c.x || []).length >= 2) return false;
  const tail = c.x.length ? c.x[c.x.length - 1] : c.id, T = tail[0] === '+' ? null : campLine(tail);
  if (T && T.more && !c.x.includes('+' + tail)) return true;
  try { return !!campPick(cv.ctx || {}, c.who, [c.id].concat(c.x.filter(x => x[0] !== '+'))); } catch (e) { return false; }
}
function campMore() {
  const cv = P.story.cv, c = cv.cur; if (!c || !campCanMore()) return false;
  const tail = c.x.length ? c.x[c.x.length - 1] : c.id, T = tail[0] === '+' ? null : campLine(tail);
  if (T && T.more && !c.x.includes('+' + tail)) c.x.push('+' + tail);
  else { const L = campPick(cv.ctx || {}, c.who, [c.id].concat(c.x.filter(x => x[0] !== '+'))); if (!L) return false; c.x.push(L.id); cv.seen[L.id] = cv.n; }
  logEv('campTap'); return true;
}
// Lucky's spot on the painting: his line (and the bet) in the slab
function campLucky() {
  const cv = P.story.cv; if (cv.cur && cv.cur.who === 'lucky') return;
  const L = campPick(cv.ctx || {}, 'lucky', cv.cur ? [cv.cur.id] : []); if (!L) return;
  cv.cur = { who: 'lucky', id: L.id, x: [] }; cv.seen[L.id] = cv.n;
}
function atFireHTML() {
  if (!P || !P.story || !P.story.cv) return '';
  const cv = P.story.cv, c = cv.cur, L = c && campLine(c.id), bet = betRowHTML(!!(L && L.who === 'lucky')), dk = campDarkHTML(), top = campFireTop(), fh = fireHintHTML(); compFireSeen(c);   // 3.13: the receipt and the fire's line first, the fire's hint last
  if (!L && !bet && !dk && !top && !fh) return '';
  let h = `<div class="slab atfire" id="atFire"><small class="kick">At the fire</small>` + top;
  if (L) {
    const who = campPerson(L.who) || { name: L.who, role: '' }, fp = facePic(who.face, 56, 'afface');
    const said = [L.t].concat((c.x || []).map(k => (k[0] === '+' ? (campLine(k.slice(1)) || {}).more : (campLine(k) || {}).t)).filter(t => typeof t === 'string' && t));
    const more = campCanMore();
    h += `<button type="button" class="atline${fp ? ' hasface' : ''}" data-act="campmore" aria-label="${esc(who.name)}${more ? ', tap for more' : ''}">${fp}<span class="who"><b>${esc(who.name)}</b> <i>${esc(who.role || '')}</i></span>${said.map(t => `<span class="say">${esc(t)}</span>`).join('')}${more ? '<span class="more" aria-hidden="true">…</span>' : ''}</button>`;
  }
  h += bet;
  if (L && L.who === 'lucky' && opened('gamble') && opened('trade')) h += `<button type="button" class="btn totable" data-act="tab" data-t="trade">To his table</button>`;
  return h + dk + fh + '</div>';
}
// where each person stands on the camp painting: [x%, y%] of the speech mark; Lucky's own plate [x, y, w, h] as CAMP_SPOTS
// Lucky sits on the near side of the fire: at the brief's place by the cart (67%, 46%) his plate covered the Trader's at 390 px wide
const PEOPLE_SPOT = { dagna: [18, 13], merrow: [80, 16], lucky: [55, 50] };
const LUCKY_SPOT = [55, 60, 16, 12];
function campSceneExtra() {
  const cv = P.story && P.story.cv, c = cv && cv.cur, sp = c && ((sightOn() && atlasHas('people', 'pe_' + c.who) && campSpeechAt(c.who)) || PEOPLE_SPOT[c.who]);   // 3.13: over the head of whoever is talking
  let h = `<button type="button" class="spot spluck" data-act="lucky" aria-label="${esc(campName('lucky', 'The gambler'))}" style="left:${LUCKY_SPOT[0] - LUCKY_SPOT[2] / 2}%;top:${LUCKY_SPOT[1] - LUCKY_SPOT[3] / 2}%;width:${LUCKY_SPOT[2]}%;height:${LUCKY_SPOT[3]}%"><span>${esc(campName('lucky', 'Gambler'))}</span></button>`;
  if (sp) h += `<button type="button" class="speech" data-act="tofire" aria-label="${esc(campName(c.who))} has a word" style="left:${sp[0]}%;top:${sp[1]}%"><b>…</b></button>`;
  return h;
}
function toFire() {
  const el = $('atFire'); if (!el) return;
  try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { el.scrollIntoView(); }
  el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
}

/* ---- D. Lucky's bets: you will not reach floor T on your next descent ---- */
function betToday() { return String(dayKey()); }
function betT(f) { if (f >= LAST_FLOOR) return 0; let T = Math.min(LAST_FLOOR, f + 2); if (T === 13) T = 14; return T; }   // he will not bet on 13
function betPay(T) { return opened('forge') ? { dust: 1 + Math.floor(T / 8) } : { gold: 20 + 6 * T }; }
function betPayTxt(p) { return p.dust ? p.dust + ' Arcane Dust' : p.gold + ' gold'; }
function betPaidOut() { const s = P.story; return s.betDay === betToday() && (s.betN | 0) >= 3; }
function betOffer() {
  const s = P.story, seed = s.cv.n | 0;
  if (P.maxFloor < 3) return { txt: vOne(vLines('early'), seed) };
  if (betPaidOut()) return { txt: vOne(vLines('empty'), seed) };
  const T = betT(UI.floor); if (!T) return null;
  const raw = UI.floor + 2 === 13 ? vLines('thirteen') : vLines('offer'), p = betPayTxt(betPay(T));
  return { T, can: true, txt: vText(vOne(raw.length ? raw : vLines('offer'), seed), { f: T, n: p }), pay: p };
}
function betRowHTML(same) {   // same: Lucky is the one talking above, so his row carries no second name and face
  if (!P || !P.story || G.mode !== 'camp' || P.tut === 0) return '';
  const s = P.story, cv = s.cv, b = s.bet, fp = same ? '' : facePic('gambler', 36, 'bface'), seed = cv.n | 0; let t = [], btn = '', sub = '';
  if (cv.res && (cv.res.k === 'lost' || cv.res.k === 'back')) { const x = vOne(vLines(cv.res.k === 'lost' ? 'lose' : 'back'), seed); if (x) t.push(vText(x, { f: cv.res.t })); }
  if (b && b.state === 'open') {
    const T = betT(UI.floor);
    const x = vOne(vLines('take'), seed); if (x) t.push(vText(x, { f: T }));
    sub = T ? 'Your bet: you reach floor ' + T + ' on your next descent. He pays ' + betPayTxt(betPay(T)) + '.' : 'No bet from floor ' + LAST_FLOOR + '.';
  } else {
    const o = betOffer();
    if (o && o.txt) t.push(o.txt);
    if (o && o.txt && UI.floor + 2 === 13 && P.story.lg) P.story.lg.n13 = 1;   // 3.11: he would not bet on it, and the hero saw
    if (o && o.can) { btn = `<button type="button" class="btn betgo" data-act="bettake">Take the bet<small>${o.pay}</small></button>`; }
  }
  if (!t.length && !btn && !sub) return '';
  return `<div class="betrow${fp ? ' hasface' : ''}">${fp}<div>${same ? '' : `<b>${esc(campName('lucky', 'The gambler'))}</b>`}${t.map(x => `<p>${esc(x)}</p>`).join('')}${sub ? `<small>${esc(sub)}</small>` : ''}</div>${btn}</div>`;
}
function betTake() {
  const o = betOffer(); if (!o || !o.can || G.mode !== 'camp') return false;
  P.story.bet = { t: o.T, taken: 1, state: 'open' }; logEv('betTaken'); sfx('coin'); return true;
}
// Descend: an open bet goes live; T follows the floor the descent starts on
function betDescend() {
  const s = P.story, b = s.bet; if (!b || b.state !== 'open' || b.live) return;
  const T = betT(UI.floor); if (!T) { s.bet = null; return; }
  b.t = T; b.live = 1;
}
// a floor reached by the stairs
function betFloor(f) {
  const s = P.story, b = s.bet; if (!b || !b.live || b.state !== 'open' || G.rift || f < b.t) return;
  b.state = 'won'; const n = sinceGet(); n.betWon = 1; logEv('betWon'); snd('u.betwon');
  if (s.betDay !== betToday()) { s.betDay = betToday(); s.betN = 0; }
  const face = facePic('gambler', 32);
  if ((s.betN | 0) >= 3) { const x = vOne(vLines('empty'), s.cv.n | 0); if (x) toast(x, '#e0b23c', 6500, face); return; }
  s.betN = (s.betN | 0) + 1; const p = betPay(b.t);
  if (p.dust) addMats({ dust: p.dust }); else P.gold += p.gold;
  const x = vText(vOne(vLines('win'), s.cv.n | 0), { f: b.t, n: betPayTxt(p) });
  toast((x ? x + ' · ' : '') + '+' + betPayTxt(p), '#e0b23c', 6500, face); sfx('coin');
}

/* ---- E. the Guide and the tips tell the new way ---- */
{
  const g = GUIDE.find(x => x[0] === 'The descent'), nm = k => campName(k, { dagna: 'the smith', merrow: 'the trader', lucky: 'the gambler' }[k]);
  if (g) g[1] = `<p>Your charge is to reach the <b>First Flame</b> on floor 25. That is how the game is won, and what you do when you get there is your choice.</p><p>Every floor holds an <b>echo</b>: a note someone left behind. Walk into it and a short line comes up in the corner: tap it to read the note, or read it later. Nothing opens over a fight. On the stairs, <b>Read first</b> shows the notes of that floor you have not read; the rest wait at camp.</p><p>Two floors in each zone are <b>omens</b>. An omen floor plays by its own rule, shown in full the first time you arrive and in one line after. Its goal earns a <b>spark</b>.</p><p><b>Sparks</b> are pieces of the Flame. Bosses hold four, omens ten, and the last comes from finding every echo. Each gives +1% damage and life. The <b>Chronicle</b> tab keeps everything you find.</p><p>Three people keep the Last Fire: ${nm('dagna')}, ${nm('merrow')} and ${nm('lucky')}. One of them has a word for you each time you come back; tap them for more. ${nm('lucky')} will bet you cannot reach a floor.</p>`;
  if (TIPS['echoes found']) TIPS['echoes found'] = ['Echoes', 'A note someone left on a floor. There is one on each of floors 1 to 24. Walk into it, then tap the line that comes up to read it, now or later. It is kept in your Chronicle.'];
}
