/* ============ PLAY LOG: what happened in each sitting, kept on this device so the game can be tuned on evidence ============ */
// Gameplay only: times, counts and causes. No names, no location, nothing typed. Off switch in System.
const LOG_KEY = 'emberdeep.log';
let LOG = null, logS = null, logDirty = false, logSaveT = 0, logHidAt = 0, logFloorT = 0;
function logOn() { return S.log !== false; }
function logLoad() { try { LOG = JSON.parse(localStorage.getItem(LOG_KEY) || 'null'); } catch (e) { LOG = null; } if (!LOG || LOG.v !== 1 || !Array.isArray(LOG.s)) LOG = { v: 1, s: [] }; }
function logStart() {
  if (!LOG) logLoad();
  LOG.s = LOG.s.filter(s => s.play + s.camp + s.bag > 20);   // a glance at the title screen is not a sitting
  logS = { at: Date.now(), ver: VERSION, web: window.EMBER_WEB ? 1 : 0, o: '', lvl: 0, play: 0, bag: 0, menu: 0, camp: 0, runs: 0, rifts: 0, floors: 0, deep: 0, deaths: 0, dc: {}, hurt: {}, casts: {}, hits: 0, rolls: 0, flasks: 0, ch: {}, first: -1, firstK: '', kills: 0, leg: 0, eq: 0, scrap: 0, fl: [], end: 'title', noteRead: 0, noteLater: 0, campTap: 0, betTaken: 0, betWon: 0, traceSeen: 0, shardFound: 0, shardRead: 0, oil: 0, yaSeen: 0, bossLine: 0, tokenFound: 0, truthRight: 0, truthWrong: 0, invokeUsed: 0, invokeNothing: 0, ledgerOpen: 0, invokeSite: 0, endChosen: 0, campDark: 0, watchHeld: 0, stillWoken: 0, pellClose: 0, deepNote: 0, bestNew: 0, bestMore: 0, keepsakeTap: 0 };
  LOG.s.push(logS); if (LOG.s.length > 40) LOG.s.splice(0, LOG.s.length - 40);
}
function logSave() { if (!LOG || !logDirty) return; logDirty = false; try { localStorage.setItem(LOG_KEY, JSON.stringify(LOG)); } catch (e) { /* optional */ } cloud.logDirty = true; }
function logActive() { return logS.play + logS.bag + logS.menu + logS.camp; }
function logTick(dt) {
  if (!logOn() || !logS || !P) return;
  const S_ = logS;
  if (G.mode === 'dungeon') {
    if (!G.paused) { S_.play += dt; logFloorT += dt; } else if (!$('panel').hidden) S_.bag += dt; else S_.menu += dt;
    S_.deep = Math.max(S_.deep, G.rift || G.tut ? 0 : G.floor);
    S_.end = (G.tut ? 'tutorial' : G.rift ? (G.rift.daily ? 'daily trial' : 'rift') : 'floor ' + G.floor) + (G.paused ? ' (in a menu)' : onStairs() ? ' (on the stairs)' : ' (mid-floor)');
  } else if (G.mode === 'camp') { S_.camp += dt; S_.end = 'camp'; }
  else if (G.mode === 'dead') S_.end = 'death screen';
  else return;
  S_.o = P.origin; S_.lvl = P.level; if (S_.k0 === undefined) S_.k0 = P.kills; S_.kills = P.kills - S_.k0;
  logDirty = true; logSaveT += dt; if (logSaveT > 12) { logSaveT = 0; logSave(); }
}
function logN(o, k, v) { if (!logOn() || !logS) return; o[k] = Math.round(((o[k] || 0) + (v === undefined ? 1 : v)) * 100) / 100; logDirty = true; }
function logEv(k) { if (!logOn() || !logS) return; if (k === 'run') { logS.runs++; logFloorT = 0; } else if (k === 'rift') { logS.rifts++; logFloorT = 0; } else if (k === 'floor') { logS.floors++; logS.fl.push(Math.round(logFloorT)); if (logS.fl.length > 30) logS.fl.shift(); logFloorT = 0; } else if (logS[k] !== undefined) logS[k]++; logDirty = true; }
function logCast(id) { if (logOn() && logS) logN(logS.casts, id); }
// a moment the player had to decide something: the faster the first one arrives, the better the sitting starts
function logChoice(k) { if (!logOn() || !logS) return; logN(logS.ch, k); if (logS.first < 0) { logS.first = Math.round(logActive()); logS.firstK = k; } }
function logCause() { return String(G.slain || 'unknown').replace(/^(an?|the) /i, ''); }
function logHurt(frac, src, o) { if (!logOn() || !logS || !(frac > 0)) return; const k = src ? String(src.d && src.d.name || src.name || 'unknown') : (o && o.by ? String(o.by).replace(/^(an?|the) /i, '') : 'hazard or blast'); logN(logS.hurt, k, Math.min(1, frac)); }
function logDeath() { if (!logOn() || !logS) return; logS.deaths++; logN(logS.dc, logCause() + ' @' + (G.rift ? 'rift' : 'f' + G.floor)); logSave(); }
function logVisible(hidden) {
  if (!logS) return;
  if (hidden) { logHidAt = Date.now(); logDirty = true; logSave(); logFlushCloud(); }
  else if (logHidAt && Date.now() - logHidAt > 10 * 60 * 1000 && logOn()) { logS.gone = 1; logStart(); }   // back after a long break: a new sitting
}
async function logFlushCloud() { if (!cloud.logDoc || !cloud.logDirty || cloud.logBusy || !logOn()) return; cloud.logBusy = true; cloud.logDirty = false; try { await cloud.logDoc.set({ t: Date.now(), json: logExport() }); } catch (e) { cloud.logDoc = null; } cloud.logBusy = false; }
function logMed(a) { if (!a.length) return 0; const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; }
function logSummary() {
  if (!LOG) logLoad();
  const ss = LOG.s.filter(s => s.play + s.camp + s.bag > 20), sum = k => ss.reduce((n, s) => n + (s[k] || 0), 0), merge = k => { const o = {}; for (const s of ss) for (const n in (s[k] || {})) o[n] = (o[n] || 0) + s[k][n]; return Object.entries(o).sort((a, b) => b[1] - a[1]); };
  const play = sum('play'), bag = sum('bag'), casts = merge('casts'), ct = casts.reduce((n, c) => n + c[1], 0), ends = {}; for (const s of ss.slice(0, -1)) { const e = String(s.end).replace(/floor \d+/, 'a floor'); ends[e] = (ends[e] || 0) + 1; }
  return { sittings: ss.length, medianMin: +(logMed(ss.map(s => s.play + s.camp + s.bag + s.menu)) / 60).toFixed(1), playMin: Math.round(play / 60), bagShare: play + bag > 0 ? Math.round(bag / (play + bag) * 100) : 0, runsPer: ss.length ? +((sum('runs') + sum('rifts')) / ss.length).toFixed(1) : 0, floorSecs: logMed([].concat(...ss.map(s => s.fl || []))), firstChoice: logMed(ss.filter(s => s.first >= 0).map(s => s.first)), noChoice: ss.filter(s => s.first < 0).length, deaths: sum('deaths'), causes: merge('dc').slice(0, 6), hurt: merge('hurt').slice(0, 6).map(h => [h[0], Math.round(h[1] * 100)]), skills: casts.map(c => [c[0], ct ? Math.round(c[1] / ct * 100) : 0]), strikes: sum('hits'), rolls: sum('rolls'), flasks: sum('flasks'), choices: merge('ch'), ends: Object.entries(ends).sort((a, b) => b[1] - a[1]) };
}
function logExport() { if (!LOG) logLoad(); return JSON.stringify({ emberdeepLog: 1, ver: VERSION, made: new Date().toISOString(), summary: logSummary(), s: LOG.s }); }
function logHTML() {
  const m = logSummary(), sk = id => (SKILLS[id] ? SKILLS[id].name : id), row = (a, b) => `<span>${a}</span><b>${b}</b>`;
  if (!m.sittings) return '<p class="hint">Nothing recorded yet. Play a little and look again.</p>';
  return `<div class="kv two">${row('Sittings recorded', m.sittings)}${row('Typical sitting', m.medianMin + ' min')}${row('Descents per sitting', m.runsPer)}${row('Typical floor', clock(m.floorSecs))}${row('First real choice after', m.firstChoice ? clock(m.firstChoice) : 'n/a')}${row('Time in menus while below', m.bagShare + '%')}${row('Deaths', m.deaths)}${row('Strikes / rolls / flasks', m.strikes + ' / ' + m.rolls + ' / ' + m.flasks)}</div>`
    + (m.skills.length ? `<p class="hint"><b>Skills used:</b> ${m.skills.map(s => sk(s[0]) + ' ' + s[1] + '%').join(' · ')}</p>` : '')
    + (m.causes.length ? `<p class="hint"><b>Killed by:</b> ${m.causes.map(c => c[0] + ' ×' + c[1]).join(' · ')}</p>` : '')
    + (m.hurt.length ? `<p class="hint"><b>Most damage from:</b> ${m.hurt.map(c => c[0]).join(' · ')}</p>` : '')
    + (m.ends.length ? `<p class="hint"><b>Where you stopped:</b> ${m.ends.map(c => c[0] + ' ×' + c[1]).join(' · ')}</p>` : '');
}
