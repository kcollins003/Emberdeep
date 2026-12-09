/* ============ CORE: util, items, stats, save ============ */
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const rint = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const chance = p => Math.random() < p;
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(1) + 'm' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'k' : String(Math.round(n));
function wpick(obj) { let t = 0; for (const k in obj) t += obj[k]; let r = Math.random() * t; for (const k in obj) { r -= obj[k]; if (r <= 0) return k; } return Object.keys(obj)[0]; }

const wscale = l => (1 + 0.16 * (l - 1)) * Math.pow(1.03, l - 1);
const ascale = l => 1 + 0.18 * (l - 1);
const xpNeed = l => 60 * l + 17 * l * l;
const INV_MAX = 40, STASH_MAX = 60;

let P = null;                    // persistent character
let S = { auto: true, sfx: true, nums: true, music: true, juice: true, aflask: false, lefty: false, sort: 'best', autoEq: true, filt: 0, asMagic: false, ptsOpen: true };  // settings (3.14 ptsOpen: the pause panel opens after a fight when a level brought points)
let _uid = 1;
const uid = () => (Date.now() % 1e9) * 1000 + (_uid++ % 1000);

/* ---- items ---- */
function affixPool(baseKey, ilvl) {
  const b = BASES[baseKey];
  return AFFIXES.filter(a => (a.where.includes(baseKey) || a.where.includes(b.g)) && (ilvl === undefined || ilvl >= a.minIl));
}
// fix: a set quality from 0 to 1 (old gear converted to the new rules is given 0.85)
function rollAffix(def, ilvl, hi, fix) {
  const q = fix !== undefined ? fix : hi ? rnd(0.8, 1) : rnd(0, 1), ql = fix !== undefined ? fix : hi ? rnd(0.9, 1) : rnd(0.7, 1);
  let v = def.min + (def.max - def.min) * q + def.per * (ilvl - 1) * ql;
  if (def.cap) v = Math.min(v, def.cap);
  return DECIMAL_STATS[def.stat] ? Math.round(v * 10) / 10 : Math.max(1, Math.round(v));
}
const affSchool = d => d.stat.replace(/^(sch|rk)/, '').toLowerCase();
// Smart loot: what this hero makes use of. wa = the weapon attribute, top = the highest attribute, sch = schools by skill points spent.
function heroBias() {
  if (!P) return null;
  const a = P.attr, w = P.equip && P.equip.weapon ? BASES[P.equip.weapon.base].attr : 'str';
  const wa = ['str', 'dex', 'int'].reduce((m, k) => a[k] > a[m] ? k : m, w), top = ['str', 'dex', 'int', 'vit'].reduce((m, k) => a[k] > a[m] ? k : m, wa), sch = {};
  for (const id in P.skills) if (SKILLS[id] && P.skills[id] > 0) sch[SKILLS[id].school] = (sch[SKILLS[id].school] || 0) + P.skills[id];
  if (!Object.keys(sch).length) sch[SKILLS[ORIGINS[P.origin].skill].school] = 1;
  return { wa, top, sch };
}
// Each family has one share of the draw (its weight), split among its variants. With a bias the split follows the hero.
function affWeights(pool, used, bias) {
  const fam = {}, w = {};
  for (const d of pool) { if (used[d.fam]) continue; const v = !bias ? 1 : d.fam === 'attr' ? (d.stat === bias.top ? 1 : 0) : d.fam === 'sch' || d.fam === 'rk' ? (bias.sch[affSchool(d)] || 0) : 1; if (v > 0) (fam[d.fam] = fam[d.fam] || []).push([d, v]); }
  for (const f in fam) { let t = 0; fam[f].forEach(x => t += x[1]); fam[f].forEach(x => w[x[0].id] = x[0].w * x[1] / t); }
  return w;
}
function rollAffixes(it, n, hi, bias) {
  const pool = affixPool(it.base, it.ilvl), used = {};
  it.aff.forEach(a => { if (AFFIXES[a.a]) used[AFFIXES[a.a].fam] = 1; });
  for (; n > 0; n--) {
    const w = affWeights(pool, used, bias); if (!Object.keys(w).length) break;
    const d = AFFIXES[+wpick(w)]; used[d.fam] = 1;
    it.aff.push({ a: d.id, v: rollAffix(d, it.ilvl, hi) });
  }
}
// Ember-touched: one line (never a +1 rank line) at one and a half times its roll
function emberLine(a) { a.v = DECIMAL_STATS[AFFIXES[a.a].stat] ? Math.round(a.v * 15) / 10 : Math.round(a.v * 1.5); a.e = 1; }
function emberTouch(it) { const c = it.aff.filter(a => !a.e && AFFIXES[a.a].fam !== 'rk'); if (!c.length) return false; emberLine(pick(c)); return true; }
function isEmber(it) { return !!it && it.aff.some(a => a.e); }
// Hooks for the pacing table (Part C): what the hero has opened. k: 'set' (set drops), 'sock' (sockets on drops), 'gamble', 'ember' (Ember-touched), 'asMagic' (the auto-salvage switch).
const EMBER_FLOOR = 16, SET_FLOOR = 15, FILTER_FLOOR = 6, ASMAGIC_FLOOR = 5, SCRAP_FLOOR = 3;
// 'card' = the item card shows its numbers, stat lines and Details (Part C: verdict only on floor 1).
function lootGate(k) {   // 3.14: Ember-touched also waits for its floor to be reached (a camp piece of item level 16 no longer burns before the card says so)
  return opened({ set: 'sets', asMagic: 'asMagic', card: 'card', sock: 'sock', gamble: 'gamble', ember: 'ember' }[k] || k); }
/* ---- 3.6 pacing: each system opens at a deepest floor reached (Paragon at a level). [key, floor, title, the one sentence shown when it opens, level] ---- */
const UNLOCKS = [
  ['skill2', 2, 'A second skill', 'You learned a second skill. It is on your bar, ready to use.'],
  ['card', 2, 'Item cards', 'Item cards now show how a piece changes your Damage and Toughness, and its stat lines.'],
  ['points', 3, 'Skill points', 'Skill points are open: spend them in Skills to rank up a skill or learn a new one.'],
  ['fam', 4, FAM_TXT.unlock[0], FAM_TXT.unlock[1]],   // 3.15
  ['asMagic', ASMAGIC_FLOOR, 'Auto-salvage', 'A new switch in the Bag can turn magic pieces that are not an Upgrade into materials as you pick them up.'],
  ['runes', 6, 'Runes', 'Runes are open: every skill you know can take one of three runes that change its shape. Pick them in Skills.'],
  ['forge', 8, 'The Forge', 'The Forge is open at camp: temper a piece to make it stronger, or reroll one of its stat lines.'],
  ['trade', 8, 'The trader', 'The trader is open at camp: sell the gear you do not need for gold.'],
  ['codex', 10, 'The Codex', 'The Codex is open at camp: salvage a legendary to keep its power, then bind it so it works whatever you wear.'],
  ['schools', 10, 'Every school', 'Every school of skills is open now: learn skills from any of them in Skills.'],
  ['sock', 11, 'Gems', 'Gems now drop, and some pieces have sockets: a gem in a socket adds damage, life or recovery.'],
  ['shop', 12, 'The merchant', 'The trader now sells gear and flask upgrades too.'],
  ['talents', 13, 'Talents', 'Talents are open: in Skills, pick one of three. Each gives you something and costs you something.'],
  ['sets', SET_FLOOR, 'Set pieces', 'Set pieces drop now: wear two or three of one set to join two schools.'],
  ['cx2', 15, 'A second Codex slot', 'Your Codex has a second slot, for a power from armor.'],
  ['ember', EMBER_FLOOR, 'Ember-touched', 'Some pieces now drop Ember-touched: one stat line burns half again as strong.'],
  ['gamble', 17, 'The gambler', 'The gambler is at camp: pay Arcane Dust for a mystery piece of the slot you name.'],
  ['rifts', 18, 'Rifts', 'Rifts are open at camp: a keystone opens a timed fight that pays rift shards.'],
  ['boons', 19, 'Ember boons', 'Before each floor you now pick one of three Ember boons. They last until you go back to camp.'],
  ['daily', 20, 'The daily trial', 'The daily trial is open at camp: one floor, laid out the same for everyone today.'],
  ['cx3', 25, 'A third Codex slot', 'Your Codex has a third slot, for a power from jewelry.'],
  ['paragon', 0, 'Paragon', 'You reached the level cap. Experience now earns Paragon points: spend them in Hero.', LVL_CAP],
];
const UNLOCK_BY = {}; UNLOCKS.forEach(u => UNLOCK_BY[u[0]] = u);
// the Guide's last page lists the table
GUIDE.push(['What opens when', '<p>New heroes start simple. Each system opens the first time you reach its floor, and says so in one sentence.</p><p>' + UNLOCKS.map(u => `<b>${u[4] ? 'Level ' + u[4] : 'Floor ' + u[1]}</b>: ${u[2]}`).join('<br>') + '</p><p>Points, picks and gems you earn before a system opens are kept for you.</p>']);
// notes that are not a system opening but use the same card
const UNLOCK_NOTE = { filter: ['Loot filter', 'The loot filter is on: plain magic drops that are not an Upgrade now fall as scrap. Change it in the Bag.'] };
function unlockFloor(k) { const u = UNLOCK_BY[k]; return u ? u[1] : 0; }
// 3.14: the deepest floor the hero has stood on. A boss's fall opens the stair (maxFloor = f + 1) before the hero arrives there; P.story.door marks that floor until they do,
// so a system whose floor is beyond the boss neither shows nor works, nor is announced, until the hero arrives on its floor (the runes seen on floor 5 in 3.13)
function reachedFloor() { const d = P && P.story && P.story.door; return P ? P.maxFloor - (d && d >= P.maxFloor ? 1 : 0) : 0; }
function opened(k) { const u = UNLOCK_BY[k]; if (!u || !P) return true; return u[4] ? P.level >= u[4] : reachedFloor() >= u[1]; }
function lockText(k) { return 'Opens on floor ' + unlockFloor(k); }
// the second skill each origin is given on floor 2
const SKILL2 = { warrior: 'leap', rogue: 'knives', sorcerer: 'nova', conjurer: 'wolf' };
function grantSkill2() { const id = SKILL2[P.origin]; if (!id || P.skills[id] || Object.keys(P.skills).filter(k => SKILLS[k] && SKILLS[k].active).length > 1) return false; P.skills[id] = 1; if (!P.bar.includes(id)) { const i = P.bar.indexOf(null); if (i >= 0) P.bar[i] = id; } return true; }
// Marks what has opened. A hero from an old save (quiet) gets everything up to its floor with no cards; otherwise each system that opened on the floor just reached queues its one sentence.
function unlockCheck(quiet) {
  if (!P) return; if (!P.unl) { P.unl = {}; quiet = true; } P.unq = P.unq || [];
  for (const u of UNLOCKS) {
    if (P.unl[u[0]] || !opened(u[0])) continue; P.unl[u[0]] = 1;
    if (u[0] === 'skill2' && grantSkill2() && typeof hudDirty === 'function') hudDirty();
    if (!quiet && (u[4] || u[1] >= reachedFloor() - 1) && !P.unq.includes(u[0])) P.unq.push(u[0]);
  }
}
function unlockQueue(k) { if (!P) return; P.unq = P.unq || []; if (!P.unq.includes(k)) P.unq.push(k); }
function unlockInfo(k) { const u = UNLOCK_BY[k]; return u ? [u[2], u[3], u[4] ? 'level ' + u[4] : 'floor ' + u[1]] : UNLOCK_NOTE[k] ? UNLOCK_NOTE[k].concat(['']) : null; }
function rollRarity(mf, bonus) {
  bonus = bonus || 0;
  const m = 1 + (mf || 0) / 100, r = Math.random();
  const pl = 0.006 * m * (1 + bonus * 2.5), pr = 0.09 * m * (1 + bonus * 1.5), pm = 0.38 * Math.sqrt(m) * (1 + bonus * 0.5);
  if (r < pl) return 3; if (r < pl + pr) return 2; if (r < pl + pr + pm) return 1; return 0;
}
function ownedSets() { const own = {}; const all = SLOTS.map(sl => P.equip[sl]).concat(P.inv, P.stash || []); for (const it of all) if (it && it.set) (own[it.set] = own[it.set] || {})[it.base] = 1; return own; }
function lootCap() { return P.maxFloor + 3 * (P.dread || 0); }
function recastCost(it) { return { gold: 200 + it.ilvl * 30, crystal: 3, ember: 1 }; }
function reawakenCost(it) { const T = lootCap(); return { gold: 150 + T * 40, crystal: 2 + Math.ceil(Math.max(0, T - it.ilvl) / 4), ember: 1 }; }
function rollRarityX(mf, bonus) { const r = rollRarity(mf, bonus); return r === 3 && chance(0.3) && lootGate('set') ? 4 : r; }
// The old "adds 3 to 9 fire damage" lines are gone from gear. What they were worth now sits in the weapon's own damage: a Magic weapon hits a little harder than a plain one, a Rare or better a good deal harder.
const WADD = [0, 1.2, 3, 3.5, 3.5];
function wflat(ilvl, rar) { return WADD[rar] * (2 + 0.6 * (ilvl - 1)); }
function wflatAdd(it, from, to) { if (!it.dmg) return; const a = wflat(it.ilvl, to) - wflat(it.ilvl, from); it.dmg = [Math.max(1, Math.round(it.dmg[0] + a * 0.6)), Math.max(2, Math.round(it.dmg[1] + a * 1.4))]; }
function makeItem(ilvl, o) {
  o = o || {};
  ilvl = Math.max(1, Math.round(ilvl));
  let rar = o.rar !== undefined ? o.rar : rollRarityX(o.mf, o.bonus);
  if (rar >= 3 && ilvl < 3 && o.rar === undefined) rar = 2;
  // about four drops in five are rolled for this hero; the rest are free rolls
  const bias = o.smart === false || !P ? null : o.smart || chance(0.8) ? heroBias() : null;
  let base = o.base, leg = null, setId = null;
  if (!base) { const w = Object.assign({}, BASE_WEIGHTS); if (bias) { let t = 0; for (const k in w) if (BASES[k].slot === 'weapon') { if (BASES[k].attr !== bias.wa) delete w[k]; else t += w[k]; } for (const k in w) if (BASES[k].slot === 'weapon') w[k] *= 22 / t; } base = wpick(w); }
  if (rar === 4) {
    let opts = []; for (const k in SETS) for (const b in SETS[k].pieces) if (!o.base || b === o.base) opts.push([k, b]);
    if (P && !o.base && chance(0.6)) { const own = ownedSets(), want = opts.filter(c => own[c[0]] && !own[c[0]][c[1]]); if (want.length) opts = want; }
    if (opts.length) { const c = pick(opts); setId = c[0]; base = c[1]; } else rar = 3;
  }
  if (rar === 3) {
    const live = LEGENDS.filter(l => !l.old), own = o.own && P ? live.filter(l => l.sk && P.skills[l.sk] > 0 && (!o.base || l.base === o.base)) : [], opts = own.length ? own : live.filter(l => !o.base || l.base === o.base);   // o.own: a power for a skill the hero has learned
    // lean toward powers for the school you play, without shutting the others out
    const pool = opts.length ? opts : live, mine = P && SKILLS[ORIGINS[P.origin].skill] ? SKILLS[ORIGINS[P.origin].skill].school : null, w = {};
    pool.forEach((l, i) => { w[i] = !l.sch ? 2 : l.sch === mine || l.sch2 === mine ? 3.5 : 0.8; });
    leg = pool[+wpick(w)]; base = leg.base;
  }
  const b = BASES[base];
  const it = { id: uid(), base, ilvl, rar, plus: 0, aff: [], sock: [] };
  const q = rnd(0.92, 1.08) * (rar >= 3 ? 1.12 : 1);
  if (b.dmg) { const m = wscale(ilvl) * q, a = wflat(ilvl, rar); it.dmg = [Math.max(1, Math.round(b.dmg[0] * m + a * 0.6)), Math.max(2, Math.round(b.dmg[1] * m + a * 1.4))]; }
  if (b.armor) it.armor = Math.max(1, Math.round(b.armor * ascale(ilvl) * q));
  if (rar >= 1) rollAffixes(it, affCount(rar, ilvl), rar >= 3, bias);
  if (rar === 3) { it.power = leg.power; it.lname = leg.name; }
  else if (rar === 4) { it.set = setId; it.lname = SETS[setId].pieces[base]; }
  if (rar >= 1 && o.ember !== false && (o.ember || ((o.f || ilvl) >= EMBER_FLOOR && lootGate('ember') && chance(0.06)))) emberTouch(it);
  if (rar === 2) it.rname = pick(RARE_A) + ' ' + pick(RARE_B);
  if (b.maxSock && lootGate('sock')) { const r = Math.random(); const n = (r < 0.08 && b.maxSock >= 2) ? 2 : r < 0.3 ? 1 : 0; for (let i = 0; i < n; i++) it.sock.push(null); }
  return it;
}
function baseName(it) { const b = BASES[it.base]; return b.names[Math.min(b.names.length - 1, Math.floor((it.ilvl - 1) / 6))]; }
function itemName(it) {
  let n;
  if (it.rar >= 3) n = it.lname;
  else if (it.rar === 2) n = it.rname;
  else {
    n = baseName(it);
    if (it.rar === 1) {
      const p = it.aff.map(a => AFFIXES[a.a]).find(a => a.kind === 'p'), s = it.aff.map(a => AFFIXES[a.a]).find(a => a.kind === 's');
      if (p) n = p.name + ' ' + n; if (s) n = n + ' ' + s.name;
    }
  }
  return (it.plus ? '+' + it.plus + ' ' : '') + n;
}
function itemValue(it) { return Math.round((4 + it.ilvl * 3) * [1, 2.5, 6, 25, 25][it.rar] * (1 + it.plus * 0.2)); }
function affText(a) { return STAT_FMT[AFFIXES[a.a].stat](a.v); }
function kindLine(it) { return RAR[it.rar].name + ' ' + BASES[it.base].kind; }
function gemStat(g) { const pr = GEMS[g.k].s; return [pr[0], pr[1][g.t]]; }
function gemName(g) { return g.L ? LGEMS[g.L].name : GEM_TIERS[g.t] + ' ' + GEMS[g.k].name; }
function lgUpCost(r) { return Math.ceil((r + 1) / 2); }
function endgameDefaults() { P.codex = P.codex || {}; if (!Array.isArray(P.relics) || P.relics.length !== 3) P.relics = [null, null, null]; P.pg = Object.assign({ lvl: 0, xp: 0, pts: 0, might: 0, vigor: 0, guard: 0, fortune: 0 }, P.pg); P.keys = P.keys || 0; P.shards = P.shards || 0; P.lgems = P.lgems || {}; P.dread = P.dread || 0; P.dreadMax = P.dreadMax || 0; P.riftMax = P.riftMax || 0; P.daily = Object.assign({ day: 0, done: false, best: 0, streak: 0, last: 0 }, P.daily); P.tips = P.tips || {}; P.talents = P.talents || {}; P.feats = P.feats || {}; P.cnt = Object.assign({ hoard: 0, vault: 0, curse: 0, mini: 0 }, P.cnt); P.time = P.time || 0; storyDefaults(); }
function talentsOpen() { let n = 0; if (P && opened('talents')) TALENTS.forEach((t, i) => { if (P.level >= t.lvl && !P.talents[i]) n++; }); return n; }
function flaskMax() { const t = G.st && G.st.tal; return Math.max(1, P.flask.max + (t && t.secondwind ? 2 : 0) - (t && t.undying ? 1 : 0) + boonFlask() + (typeof famFlask === 'function' ? famFlask() : 0)); }
function checkFeats() { if (!P || P.dead) return; for (const f of FEATS) { if (P.feats[f[0]]) continue; let ok = false; try { ok = f[3](); } catch (e) { ok = false; } if (ok) { P.feats[f[0]] = 1; toast('Feat earned: ' + f[1], '#e0b23c', 6500); sfx('rare'); } } }
// 3.8 trophies: worked out live from the records (an old save with a missing field gives "not earned", never an error)
function trophyLvl(T) { try { return T.f.filter(id => P.feats[id]).length; } catch (e) { return 0; } }
function trophyHas(T) { try { return T.has ? !!T.has() : trophyLvl(T) > 0; } catch (e) { return false; } }
function trophyCount() { return TROPHIES.filter(trophyHas).length; }
function trophyKnown(T) { try { if (T.un && !opened(T.un)) return false; if (T.hc && !P.hc) return false; if (T.zone !== undefined && P.maxFloor < T.zone * 5 + 1) return false; return true; } catch (e) { return false; } }
function saveSettings() { try { localStorage.setItem('emberdeep.settings', JSON.stringify(S)); } catch (e) { /* optional */ } }
function loadSettings() { try { const d = JSON.parse(localStorage.getItem('emberdeep.settings') || 'null'); if (d) Object.assign(S, d); } catch (e) { /* optional */ } migrateSettings(); }
// 3.6: the old auto-scrap grade became two plain switches. Magic-and-below or more turns on "auto-salvage magic"; commons are scrap for everyone now.
function migrateSettings() { if (S.salv !== undefined) { if (S.salv >= 1) S.asMagic = true; delete S.salv; } delete S.keepUp; if (!(S.filt >= 0 && S.filt <= 2)) S.filt = 0; }
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function dayKey(off) { const d = new Date(); if (off) d.setDate(d.getDate() + off); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
function dailyInfo() { const day = dayKey(), r = mulberry32(day), keys = Object.keys(MUTS); r(); return { day, mut: keys[Math.floor(r() * keys.length)] }; }
function clock(t) { t = Math.max(0, Math.floor(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
function salvageYield(it) {
  const x = Math.floor(it.ilvl / 12);
  if (it.rar === 0) return { scrap: rint(1, 2) + x };
  if (it.rar === 1) return { scrap: 1, dust: rint(1, 2) + x };
  if (it.rar === 2) return { dust: 2, crystal: rint(1, 2) + x };
  return { crystal: 3 + x, ember: 1 };
}
function temperCost(it) {
  const n = it.plus, c = { gold: Math.round(40 * (n + 1) * (1 + it.ilvl * 0.15)), scrap: 2 + n * 2 };
  if (n >= 3) c.dust = n - 1; if (n >= 6) c.crystal = n - 4; if (n >= 9) c.ember = 1;
  return c;
}
function canPay(c) { for (const k in c) { if (k === 'gold' ? P.gold < c[k] : (P.mats[k] || 0) < c[k]) return false; } return true; }
function pay(c) { for (const k in c) { if (k === 'gold') P.gold -= c[k]; else P.mats[k] -= c[k]; } }
function costText(c) { return Object.keys(c).map(k => k === 'gold' ? fmt(c[k]) + ' gold' : c[k] + ' ' + MATS[k].name).join(', '); }

/* ---- stats ---- */
const STAT_KEYS = ['str', 'dex', 'int', 'vit', 'life', 'mana', 'armor', 'armorPct', 'dmgPct', 'skillDmg', 'addPhys', 'addFire', 'addCold', 'addLight', 'addPois', 'aspd', 'crit', 'critDmg', 'resFire', 'resCold', 'resLight', 'resPois', 'resAll', 'loh', 'leech', 'mf', 'gf', 'move', 'hpRegen', 'mpRegen', 'thorns', 'cdr', 'dodge', 'block', 'xp', 'stun', 'critical', 'recov', 'schMight', 'schFinesse', 'schSorcery', 'schConjure', 'rkMight', 'rkFinesse', 'rkSorcery', 'rkConjure'];
// taking a legendary apart keeps its power
function codexLearn(it) {
  if (!it || !it.power || !LEGEND_BY_POWER[it.power] || !P.codex) return false;
  if (P.codex[it.power]) return false;
  P.codex[it.power] = 1; const L = LEGEND_BY_POWER[it.power];
  if (opened('codex')) { toast('Codex: ' + L.name + ' learned', '#ff8b2b', 6500); sfx('legend'); } logChoice('codex power');   // before floor 10 the power is kept quietly for when the Codex opens
  return true;
}
// a Codex slot opens at a max floor; a slot that already held a power when 3.6 arrived stays open (P.cxKeep)
function cxOpen(i) { return !!P && (reachedFloor() >= CODEX_SLOTS[i][3] || !!(P.cxKeep && P.cxKeep[i])); }
function codexCount() { return P.codex ? Object.keys(P.codex).filter(k => LEGEND_BY_POWER[k]).length : 0; }
// +ranks to a school's skills from gear (at most 2), for the build as worn. They lift only skills the hero has learned, and may pass the usual top rank.
let RK = {};
function baseRank(id) { return P.skills[id] || 0; }
function rank(id) { const r = P.skills[id] || 0; return r && SKILLS[id] ? r + (RK[SKILLS[id].school] || 0) : r; }
// Auto-allocate: three points in five to the attribute of the school you have put the most skill points in, two to Vitality (or Intellect for a Conjuring build).
function autoMain() { const b = heroBias(); if (!b) return 'str'; const own = SKILLS[ORIGINS[P.origin].skill].school, top = Object.keys(b.sch).reduce((m, k) => b.sch[k] > (b.sch[m] || 0) ? k : m, own); return SCHOOLS[top].attr; }
function autoAttr() {
  if (!P || !(P.pts > 0)) return 0; const n = P.pts, m = autoMain(), o = m === 'vit' ? 'int' : 'vit', a = Math.round(n * 0.6);
  P.attr[m] += a; P.attr[o] += n - a; P.pts = 0; return n;
}
function computeStats(swap) {
  const s = {}; STAT_KEYS.forEach(k => s[k] = 0);
  s.str = P.attr.str; s.dex = P.attr.dex; s.int = P.attr.int; s.vit = P.attr.vit;
  const pw = {}, sc = {}; let w = null, shield = false;
  const rk0 = RK, rk = {};
  for (const slot of SLOTS) { const it = swap && slot in swap ? swap[slot] : P.equip[slot]; if (it) for (const a of it.aff) { const d = AFFIXES[a.a]; if (d && d.fam === 'rk') { const k = affSchool(d); rk[k] = Math.min(2, (rk[k] || 0) + a.v); } } }
  RK = rk;
  for (const slot of SLOTS) {
    const it = swap && slot in swap ? swap[slot] : P.equip[slot];
    if (!it) continue;
    const b = BASES[it.base];
    if (it.armor) s.armor += it.armor * (1 + 0.08 * it.plus);
    if (slot === 'weapon') w = it;
    if (it.base === 'shield') shield = true;
    if (slot === 'offhand' && OFFH[it.base]) { if (it.care === undefined) it.care = 100; s.oh = { k: it.base, it, kept: it.care >= 40 }; }
    if (b.innate) for (const k in b.innate) s[k] += b.innate[k];
    for (const a of it.aff) if (AFFIXES[a.a]) s[AFFIXES[a.a].stat] += a.v;
    for (const g of it.sock) if (g) { if (g.L) { if (P.lgems && P.lgems[g.L]) pw['lg_' + g.L] = P.lgems[g.L].r; } else { if (!GEMS[g.k]) continue; const gs = gemStat(g); s[gs[0]] += gs[1]; } }
    if (it.power) pw[it.power] = 1;
    if (it.set && SETS[it.set]) (sc[it.set] = sc[it.set] || {})[it.base] = 1;
  }
  if (P.relics) P.relics.forEach((k, i) => { if (k && P.codex && P.codex[k] && LEGEND_BY_POWER[k] && cxOpen(i)) pw[k] = 1; });
  boonStats(s, pw);
  if (typeof famStats === 'function') famStats(s);   // 3.15: a familiar's gold, finds and experience
  // Critical is one stat: chance, and four times as much critical damage. Recovery is life regen, life per hit and mana regen in one.
  s.crit += s.critical; s.critDmg += s.critical * 4; s.hpRegen += s.recov * 0.25; s.loh += s.recov * 0.5; s.mpRegen += s.recov * 0.08;
  s.sets = {};
  for (const k in sc) { const n = Object.keys(sc[k]).length; s.sets[k] = n; if (n >= 2) pw['set2_' + k] = 1; if (n >= 3) pw['set_' + k] = 1; }
  const pg = P.pg || {};
  s.armorPct += pg.guard || 0; s.resAll += (pg.guard || 0) * 0.3; s.mf += (pg.fortune || 0) * 1.5; s.gf += (pg.fortune || 0) * 2;
  if (P.hc) s.mf += 15;
  if (pw.lg_quick) { s.aspd += 5 + pw.lg_quick * 0.5; s.cdr += 3 + pw.lg_quick * 0.2; }
  s.dotM = 1 + (pw.lg_venom ? (20 + pw.lg_venom * 3) / 100 : 0);
  const wb = w ? BASES[w.base] : { aps: 1.4, range: 1.3, arc: 100, attr: 'str' };
  const tm = w ? 1 + 0.08 * w.plus : 1;
  s.pw = pw; s.shield = shield;
  s.wmin = w ? w.dmg[0] * tm : 1; s.wmax = w ? w.dmg[1] * tm : 3;
  s.range = wb.range; s.reachL = pw.reach && !wb.proj ? wb.range * 2 : 0; s.arc = wb.arc; s.proj = !!wb.proj; s.wattr = wb.attr; s.wkind = w ? w.base : 'fist';
  if (pw.leechking) s.leech += 3;
  const tal = {}; for (const k in (P.talents || {})) tal[P.talents[k]] = 1; s.tal = tal;
  if (tal.stalwart) s.move -= 8; if (tal.thick) s.move -= 10; if (tal.avatar) s.move += 8; if (tal.warded) { s.resAll += 25; s.armorPct -= 20; } if (tal.evasive) { s.dodge += 15; s.armorPct -= 20; } if (tal.precision) { s.crit += 10; s.critDmg -= 30; } if (tal.overcharge) { s.critDmg += 60; s.crit -= 3; } if (tal.relentless) s.aspd += 20; if (tal.soulfire) s.cdr += 25; if (tal.juggernaut) s.armorPct += 40;
  if (pw.avarice) s.gf += 50;
  const sm = storyMult(); s.resAll += sm.r;   // sparks of the First Flame, and the ending chosen
  s.resAll += rank('ward') * 5;
  s.crit += rank('precise') * 2; s.critDmg += rank('lethal') * 12; s.dodge += rank('evade') * 3;
  s.move += rank('swift') * 3; s.aspd += rank('swift') * 2; s.cdr += rank('quick') * 4;
  s.maxHp = Math.round((70 + 12 * P.level + s.vit * 6 + s.life) * (1 + rank('tough') * 0.06) * (1 + (pg.vigor || 0) / 100) * (pw.lg_mountain ? 1 + (10 + pw.lg_mountain) / 100 : 1) * (tal.stalwart ? 1.25 : 1) * (tal.glass ? 0.8 : 1) * (tal.avatar ? 1.15 : 1) * sm.l);
  s.maxHp = Math.max(1, Math.round(s.maxHp * boonLife() * (pw.glassember ? 0.5 : 1)));
  s.maxMp = Math.round((30 + 2 * P.level + s.int * 3 + s.mana) * (1 + rank('mind') * 0.1));
  s.hpRegen = tal.bloodlust ? 0 : s.hpRegen + 0.5 + s.vit * 0.04;
  s.mpRegen = (s.mpRegen + 1.5 + s.int * 0.02 + rank('mind') * 0.6);
  s.armor = Math.round((s.armor + s.str * 0.5) * (1 + (s.armorPct + rank('iron') * 10) / 100));
  s.aps = wb.aps * (1 + Math.min(100, s.aspd + s.dex * 0.15) / 100);
  s.crit = Math.min(60, 5 + s.crit + s.dex * 0.08);
  s.critMult = 1.5 + s.critDmg / 100;
  s.dodge = Math.min(40, s.dodge + s.dex * 0.15);
  s.melee = !wb.proj;
  s.block = shield ? Math.min(50, s.block) : 0;
  s.cdr = Math.min(40, s.cdr);
  s.move = Math.min(60, s.move);
  s.res = {
    fire: Math.min(75, s.resFire + s.resAll), cold: Math.min(75, s.resCold + s.resAll),
    light: Math.min(75, s.resLight + s.resAll), pois: Math.min(75, s.resPois + s.resAll),
  };
  s.physM = 1 + rank('brutal') * 0.06; s.elemM = 1 + rank('element') * 0.06;
  s.atkM = 1 + (s[s.wattr] + s.dmgPct) / 100;
  s.schoolM = {};
  for (const k in SCHOOLS) s.schoolM[k] = 1 + (s[SCHOOLS[k].attr] + s.skillDmg + s.dmgPct + s['sch' + SCH_STAT[k]]) / 100;
  const pgM = (1 + (pg.might || 0) / 100) * (tal.glass ? 1.3 : 1) * (tal.avatar ? 1.15 : 1) * (tal.conqueror ? 1.3 : 1) * sm.d; s.atkM *= pgM * (tal.brute ? 1.25 : 1); for (const k in s.schoolM) s.schoolM[k] *= pgM;
  if (pw.glassember) { s.atkM *= 2; for (const k in s.schoolM) s.schoolM[k] *= 2; }
  const elemAdd = s.addFire + s.addCold + s.addLight + s.addPois;
  s.avgHit = ((s.wmin + s.wmax) / 2 + s.addPhys) * s.physM + elemAdd * s.elemM;
  const critF = 1 + s.crit / 100 * (s.critMult - 1);
  s.dps = s.avgHit * s.atkM * s.aps * critF;
  s.skillPow = s.avgHit * Math.max.apply(null, Object.keys(s.schoolM).map(k => s.schoolM[k])) * critF;
  const dr = armorDR(s.armor, P.level);
  const avgRes = (s.res.fire + s.res.cold + s.res.light + s.res.pois) / 400;
  s.tough = s.maxHp / (1 - dr * 0.6 - avgRes * 0.4) / (1 - s.dodge / 100) / (1 - s.block / 100);
  // What the verdicts weigh. offS: skill damage across the schools this hero has points in, counting +ranks and cooldowns. def: toughness with recovery and move speed counted in.
  { const hb = heroBias().sch; let t = 0, m = 0; for (const k in hb) { t += hb[k]; m += hb[k] * (s.schoolM[k] || 1) * (1 + 0.1 * (rk[k] || 0)); } s.offS = s.avgHit * (m / t) * critF * (1 + s.cdr * 0.005); }
  s.def = s.tough * (1 + s.move * 0.0025) * (1 + Math.min(0.5, (s.hpRegen * 6 + s.loh * s.aps * 3) / s.maxHp));
  s.rk = rk; if (swap) RK = rk0;
  return s;
}
function armorDR(armor, lvl) { return Math.min(0.75, armor / (armor + 40 + 22 * lvl)); }
function slotFor(it) {
  const sl = BASES[it.base].slot;
  if (sl !== 'ring') return sl;
  if (!P.equip.ring1) return 'ring1'; if (!P.equip.ring2) return 'ring2';
  const a = computeStats({ ring1: it }), b = computeStats({ ring2: it });
  const w = offWeight(), sc = x => ((1 - w) * x.dps + w * x.offS * (a.dps / a.offS)) * x.def;
  return sc(a) >= sc(b) ? 'ring1' : 'ring2';
}
/* ---- verdicts: Upgrade, Downgrade or Different ---- */
// How much of the hero's recent damage came from skills and minions rather than strikes; offense is weighed to match.
const MIX_PRIOR = { warrior: 0.35, rogue: 0.35, sorcerer: 0.75, conjurer: 0.8 };
function offWeight() { const M = P.mix, pr = MIX_PRIOR[P.origin] || 0.5; if (!M || M.a + M.s <= 0) return pr; const c = Math.min(1, M.n / 300); return clamp(pr * (1 - c) + (M.s / (M.a + M.s)) * c, 0.15, 0.85); }
// k: 'up' (net +3% or better), 'down' (net -3% or worse), 'diff' (within 3%, or a legendary power or set piece is gained or lost, or the weapon changes between melee and ranged).
// off = Damage and tough = Toughness against what is worn. auto = safe to put on without asking: no worse on either, 2% better on one, no power or set piece lost.
// Empty sockets on the candidate are filled with the gems of the piece it would replace, so a bare drop is not judged against a gemmed one.
const VD_WORD = { up: 'Upgrade', down: 'Downgrade', diff: 'Different' }, VD_COL = { up: '#8fdc4a', down: '#e8584a', diff: '#e0b23c' };
function verdict(it, cur) {
  const sl = slotFor(it), old = P.equip[sl]; cur = cur || computeStats();
  let cand = it, gems = false;
  if (old && it.sock.some(g => !g) && old.sock.some(g => g)) { const pool = old.sock.filter(g => g); cand = Object.assign({}, it, { sock: it.sock.map(g => g || pool.shift() || null) }); gems = true; }
  const nw = computeStats({ [sl]: cand });
  const dps = nw.dps / cur.dps - 1, skill = nw.offS / cur.offS - 1, tough = nw.def / cur.def - 1;
  const w = offWeight(), off = (1 - w) * dps + w * skill, net = off + tough;
  const style = sl === 'weapon' && !!old && !!BASES[old.base].proj !== !!BASES[it.base].proj;
  const same = !!old && old.rar >= 3 && it.rar >= 3 && it.power === old.power && it.set === old.set, loses = [];
  if (old && old.rar >= 3 && !same) loses.push(old.set ? 'a set piece' : 'a legendary power');
  const gains = it.rar >= 3 && !same;
  // a power that changes how you fight is never put on for you: it is a choice
  const bend = !!(it.power && LEGEND_BY_POWER[it.power] && LEGEND_BY_POWER[it.power].ask);
  let k = net >= 0.03 ? 'up' : net <= -0.03 ? 'down' : 'diff';
  if (style || loses.length || gains) k = 'diff';
  if (!old && !bend) k = 'up';
  const auto = !style && !loses.length && !bend && (!old || (off > -0.001 && tough > -0.001 && Math.max(off, tough) >= 0.02));
  return { k, auto, score: net, off, dps, skill, tough, slot: sl, gems, empty: !old, style, loses, gains, bend };
}
// Put a bag item on, carrying the old piece's gems into the new one's empty sockets. Returns how many gems moved.
function equipFromBag(it, slot) {
  const prev = P.equip[slot]; let moved = 0;
  if (prev) for (let i = 0; i < it.sock.length; i++) { if (it.sock[i]) continue; const j = prev.sock.findIndex(g => g); if (j < 0) break; it.sock[i] = prev.sock[j]; prev.sock[j] = null; moved++; }
  const ix = P.inv.indexOf(it); if (ix >= 0) P.inv.splice(ix, 1);
  P.equip[slot] = it; delete it.nw; if (prev) P.inv.push(prev);
  return moved;
}
const VD_RANK = { up: 0, diff: 1, down: 2 };
const SORTS = [['best', 'Best first'], ['rar', 'Grade'], ['slot', 'Slot'], ['lvl', 'Item level'], ['new', 'Newest']];
const SLOT_ORD = ['weapon', 'offhand', 'helm', 'chest', 'gloves', 'boots', 'amulet', 'ring'];
function isLesser(it, v) { return !it.lk && it.rar <= 2 && v.k === 'down'; }
function sortInv(vs) {
  const m = S.sort || 'best', so = it => SLOT_ORD.indexOf(BASES[it.base].slot);
  if (m === 'best') P.inv.sort((a, b) => { const x = vs.get(a.id), y = vs.get(b.id); return VD_RANK[x.k] - VD_RANK[y.k] || (x.k === 'down' ? b.rar - a.rar || so(a) - so(b) : y.score - x.score) || b.id - a.id; });
  else if (m === 'rar') P.inv.sort((a, b) => b.rar - a.rar || so(a) - so(b) || b.ilvl - a.ilvl || b.id - a.id);
  else if (m === 'slot') P.inv.sort((a, b) => so(a) - so(b) || b.rar - a.rar || b.ilvl - a.ilvl || b.id - a.id);
  else if (m === 'lvl') P.inv.sort((a, b) => b.ilvl - a.ilvl || b.rar - a.rar || b.id - a.id);
  else P.inv.sort((a, b) => b.id - a.id);
}
function bagVerdicts() { const cur = computeStats(), vs = new Map(); for (const it of P.inv) vs.set(it.id, verdict(it, cur)); return vs; }
function bagScan() { let up = 0; if (P) { const cur = computeStats(); for (const it of P.inv) if (verdict(it, cur).k === 'up') up++; } G.bagUp = up; return up; }
function compareItem(it, slot) {
  slot = slot || slotFor(it);
  const cur = computeStats(), nw = computeStats({ [slot]: it });
  return { dps: nw.dps / cur.dps - 1, skill: nw.offS / cur.offS - 1, tough: nw.def / cur.def - 1 };
}
function upgradeScore(it) { const v = verdict(it); return v.k === 'up' ? Math.max(0.021, v.score) : v.score; }

/* ---- character ---- */
function newCharacter(originKey) {
  const o = ORIGINS[originKey];
  P = {
    v: 5, autoAttr: true, origin: originKey, level: 1, xp: 0, attr: Object.assign({}, o.attr), pts: 5, sp: 1,
    skills: { [o.skill]: 1 }, bar: [o.skill, null, null, null], gold: 50,
    equip: {}, inv: [], gems: {}, mats: { scrap: 0, dust: 0, crystal: 0, ember: 0 },
    flask: { max: 3, pot: 0 }, maxFloor: 1, kills: 0, deaths: 0, bossKills: 0, shop: [], shopFloor: 0, gamble: 0,
    stash: [], runes: {}, bounties: [], hc: false,
  };
  endgameDefaults();
  SLOTS.forEach(s => P.equip[s] = null);
  o.gear.forEach(g => { const it = makeItem(1, { base: g, rar: 0 }); it.sock = []; P.equip[BASES[g].slot] = it; });
  const ch = makeItem(1, { base: 'chest', rar: 0 }); ch.sock = []; P.equip.chest = ch;
  autoAttr();
  P.unl = {}; P.unq = [];
  return P;
}
function addGem(k, t, n) { const key = k + t; P.gems[key] = (P.gems[key] || 0) + (n || 1); if (P.gems[key] <= 0) delete P.gems[key]; if ((n || 1) > 0) gemMerge(); }
// Three loose gems of one colour and grade join into the next grade on their own.
function gemMerge(quiet) {
  let top = null;
  for (let t = 0; t < 4; t++) for (const k of GEM_KEYS) { const n = Math.floor((P.gems[k + t] || 0) / 3); if (!n) continue; P.gems[k + t] -= 3 * n; if (!P.gems[k + t]) delete P.gems[k + t]; P.gems[k + (t + 1)] = (P.gems[k + (t + 1)] || 0) + n; top = { k, t: t + 1 }; }
  if (top && !quiet) { toast('Three gems joined: ' + gemName(top), GEMS[top.k].col); sfx('gem'); }
  return !!top;
}
function addMats(y) { for (const k in y) P.mats[k] = (P.mats[k] || 0) + y[k]; }

/* ---- bounties ---- */
function newBounty() {
  const f = P.maxFloor, have = {}; P.bounties.forEach(b => have[b.t] = 1);
  const types = ['kill', 'type', 'elite', 'floors', 'chest', 'boss'].concat(f >= 3 ? ['hoard'] : [], (P.keys > 0 || P.riftMax > 0) && opened('rifts') ? ['rift'] : []).filter(t => !have[t]);
  const t = pick(types.length ? types : ['kill']), b = { id: uid(), t, have: 0, need: 1 };
  let w = 1;
  if (t === 'kill') { b.need = 40 + rint(0, 4) * 10; b.txt = 'Slay ' + b.need + ' monsters'; w = b.need / 50; }
  else if (t === 'type') { b.key = pick(themeFor(f).pool); b.need = rint(8, 14); b.txt = 'Hunt ' + b.need + ' × ' + MON[b.key].name; w = 1.2; }
  else if (t === 'elite') { b.need = rint(3, 6); b.txt = 'Slay ' + b.need + ' elite monsters'; w = b.need / 3; }
  else if (t === 'floors') { b.need = rint(2, 4); b.txt = 'Descend ' + b.need + ' floors'; w = b.need / 2.5; }
  else if (t === 'chest') { b.need = rint(2, 3); b.txt = 'Open ' + b.need + ' chests'; w = 1; }
  else if (t === 'hoard') { b.txt = 'Catch a Hoarder'; w = 1.5; }
  else if (t === 'rift') { b.txt = 'Seal a rift in time'; w = 2.2; b.cache = 1; }
  else { b.txt = 'Slay a floor boss'; w = 2; b.cache = 1; }
  if (t === 'elite' && b.need >= 5) b.cache = 1;
  b.gold = Math.round((80 + 45 * f) * w); b.dust = Math.round((2 + f / 5) * w); b.crystal = Math.max(1, Math.round((0.6 + f / 10) * w));
  return b;
}
function ensureBounties() { let g = 0; while (P.bounties.length < 3 && g++ < 10) P.bounties.push(newBounty()); }
function bountyTick(t, key) {
  if (!P.bounties) return;
  for (const b of P.bounties) {
    if (b.done || b.t !== t || (t === 'type' && b.key !== key)) continue;
    b.have++;
    if (b.have >= b.need) { b.done = true; toast('Bounty done: ' + b.txt, '#e0b23c'); sfx('rare'); hudDirty(); }
  }
}
function bountyReward(b) { return fmt(b.gold) + ' gold, ' + b.dust + ' Arcane Dust, ' + b.crystal + ' Veiled Crystal' + (b.cache ? ', a rare cache' : ''); }

/* ---- save ---- */
const SAVE_KEY = 'emberdeep.save.v1';
let cloud = { doc: null, busy: false, dirty: false, state: 'local' };
let saveStamp = 0;
function serialize() { return JSON.stringify({ t: Date.now(), P, S }); }
function saveLocal() {
  if (!P || P.dead) return;
  const data = serialize(); saveStamp = Date.now();
  try { localStorage.setItem(SAVE_KEY, data); } catch (e) { /* storage may be unavailable */ }
  cloud.dirty = true;
}
/* ---- save codes: carry a hero between devices and between the Claude version and the web app ---- */
function saveCode() { const b = new TextEncoder().encode(serialize()); let x = ''; for (let i = 0; i < b.length; i += 0x8000) x += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return 'EMBER1.' + btoa(x); }
function readSaveCode(txt) {
  txt = String(txt || '').replace(/\s+/g, ''); const i = txt.indexOf('EMBER1.'); if (i < 0) return null;
  try { const raw = atob(txt.slice(i + 7)), b = new Uint8Array(raw.length); for (let j = 0; j < raw.length; j++) b[j] = raw.charCodeAt(j); const d = JSON.parse(new TextDecoder().decode(b)); return d && d.P && ORIGINS[d.P.origin] && d.P.level >= 1 && d.P.equip && Array.isArray(d.P.inv) ? d : null; } catch (e) { return null; }
}
function loadLocal() { try { const d = localStorage.getItem(SAVE_KEY); return d ? JSON.parse(d) : null; } catch (e) { return null; } }
function applySave(d) {
  if (!d || !d.P) return false;
  P = d.P; if (d.S) S = Object.assign(S, d.S);
  SLOTS.forEach(s => { if (!(s in P.equip)) P.equip[s] = null; });
  P.mats = Object.assign({ scrap: 0, dust: 0, crystal: 0, ember: 0 }, P.mats);
  P.stash = P.stash || []; P.runes = P.runes || {}; P.bounties = P.bounties || []; P.shop = P.shop || []; P.gems = P.gems || {};
  if (!(P.v >= 4)) migrate36(); migrateSettings(); endgameDefaults(); if (!(P.v >= 5)) migrate36b(); P.v = 5; if (P.tut === undefined) P.tut = 1;
  if (!P.unl) unlockCheck(true);   // a hero from before the pacing table: everything up to its floor is open, with no cards
  saveStamp = d.t || 0;
  return true;
}
/* ---- 3.6: gear from older saves is converted to the new stat lines ---- */
// Each old affix becomes its family's line (first of a family wins), trimmed to the new count for its grade, at 85% quality for the item's level.
function migrateItem(it, top, sch) {
  if (!it || !BASES[it.base]) return false;
  it.aff = it.aff || []; it.plus = it.plus || 0; it.rar = clamp(it.rar | 0, 0, 4);
  it.sock = (it.sock || []).map(g => { if (!g || g.L) return g || null; const k = OLD_GEM[g.k] || g.k; return GEMS[k] ? { k, t: clamp(g.t | 0, 0, 4) } : null; });
  const pool = affixPool(it.base), out = [], used = {}, n = affCount(it.rar, it.ilvl), find = (fam, stat) => pool.find(d => d.fam === fam && (!stat || d.stat === stat));
  for (const a of it.aff) {
    const st = OLD_AFF[a.a], fam = OLD_FAM[st]; if (!fam) continue;
    let d = fam === 'attr' ? find('attr', P.attr[st] !== undefined ? st : top) : fam === 'sch' ? find('sch', 'sch' + sch) : find(fam);
    if (!d) d = [find('life'), find('res'), find('dmg'), find('attr', top)].find(x => x && !used[x.fam]);
    if (!d || used[d.fam] || out.length >= n) continue;
    used[d.fam] = 1; out.push({ a: d.id, v: rollAffix(d, it.ilvl, false, 0.85) });
  }
  it.aff = out; delete it.ench; delete it.enchN; wflatAdd(it, 0, it.rar);
  if (out.length < n) { rollAffixes(it, n - out.length, false, heroBias()); for (let i = out.length; i < it.aff.length; i++) it.aff[i].v = rollAffix(AFFIXES[it.aff[i].a], it.ilvl, false, 0.85); }
  if (it.rar === 3 && !LEGEND_BY_POWER[it.power]) { it.rar = 2; delete it.power; it.rname = it.lname || it.rname || 'Old Relic'; }
  if (it.rar === 4 && !(SETS[it.set] && SETS[it.set].pieces[it.base])) { it.rar = 2; delete it.set; it.rname = it.lname || it.rname || 'Old Relic'; }
  if (it.rar === 2 && !it.rname) it.rname = pick(RARE_A) + ' ' + pick(RARE_B);
  return true;
}
function migrate36() {
  const top = ['str', 'dex', 'int', 'vit'].reduce((m, k) => P.attr[k] > P.attr[m] ? k : m, 'str'), sch = SCH_STAT[SKILLS[ORIGINS[P.origin].skill].school];
  SLOTS.forEach(s => { if (P.equip[s] && !migrateItem(P.equip[s], top, sch)) P.equip[s] = null; });
  for (const k of ['inv', 'stash', 'shop']) P[k] = (P[k] || []).filter(it => migrateItem(it, top, sch));
  const g = {}; for (const key in P.gems) { const k = OLD_GEM[key.slice(0, -1)] || key.slice(0, -1), t = key.slice(-1); if (GEMS[k] && P.gems[key] > 0) g[k + t] = (g[k + t] || 0) + P.gems[key]; }
  P.gems = g; gemMerge(true);
  // heroes already past the floor where the loot filter changes get the quieter setting, and are told so once at camp
  P.legDry = 0; P.note36 = 1;
  if (P.maxFloor >= FILTER_FLOOR) { P.filt6 = 1; if (!(S.filt > 0)) { S.filt = 1; P.note36 = 2; saveSettings(); } }
}
// 3.6 part B: Codex slots that already hold a power stay open; set pieces take their new names; talents that were removed give way to the first of their row.
function migrate36b() {
  P.cxKeep = (P.relics || []).map(k => !!k);
  const fix = it => { if (it && it.set && SETS[it.set] && SETS[it.set].pieces[it.base]) it.lname = SETS[it.set].pieces[it.base]; };
  SLOTS.forEach(s => fix(P.equip[s])); for (const k of ['inv', 'stash', 'shop']) (P[k] || []).forEach(fix);
  for (const i in (P.talents || {})) { const t = TALENTS[i]; if (t && !t.opts.some(o => o[0] === P.talents[i])) P.talents[i] = t.opts[0][0]; }
}
async function cloudInit(onNewer) {
  try {
    if (!window.claude || !window.claude.use) return;
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id();
    if (!id) return;
    cloud.doc = db.doc('data/users/' + id + '/save'); cloud.logDoc = db.doc('data/users/' + id + '/log');
    cloud.state = 'cloud';
    const snap = await cloud.doc.get();
    if (snap.exists) {
      const body = snap.data();
      if (body && body.json && (body.t || 0) > saveStamp + 2000) { try { onNewer(JSON.parse(body.json)); } catch (e) { /* ignore bad save */ } }
    }
  } catch (e) { cloud.state = 'local'; }
}
async function cloudFlush() {
  if (!cloud.doc || cloud.busy || !cloud.dirty || !P || P.dead) return;
  cloud.busy = true; cloud.dirty = false;
  try { await cloud.doc.set({ t: Date.now(), json: serialize() }); cloud.state = 'cloud'; }
  catch (e) { cloud.state = (e && e.code === 'invalid_argument') ? 'local' : 'cloud'; if (cloud.state === 'local') cloud.doc = null; }
  cloud.busy = false;
}
