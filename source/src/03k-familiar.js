/* ============ 3.15 Familiars: the logic. Words and tables in 01h-familiar.js; screens in 05b-famui.js. ============ */
// A familiar walks with the hero as an ally (summonAlly / updateAllies, pet: 1) with real numbers. It falls and comes back; it is never lost.
// Saved state P.fam (famDefaults, in the storyDefaults chain; P.v stays 5):
//   own [{id, kind, rar, coat, temper, traits, name, bond, xp, acc: [a|null, a|null], h: {since, floors, deep, boss, saved}, t3?}], out id|null,
//   n strays fed, dry floors since a stray, bag [accessories], seed (own streams), rc (accessory rolls made), fedF (floor a stray was fed on, until left),
//   cat (the Bone Cat's rescue spent this descent), msg [lines to show once at camp], shop (the trader's accessory), shopF
// Own random streams only (mulberry32): the stray of a floor from (seed, floor, n, dry), so a reload shows the same stray and nothing on the floor moves;
// accessory rolls from (seed, rc); the familiar's own fights (its bites, spits, breath) run with Math.random swapped for its stream (famCall), so the world's
// draws are where they would be without it. window.__noFam turns every placement and the walking familiar off (the fixed-seed comparison).

// ---- numbers (tuned by test/sim15: see BUILD316.md) ----
const FAM_TUNE = {
  hpM: 0.7, back: 20, xpAt: [0, 0, 2, 4, 6, 9, 12, 15, 21, 28, 35],   // bond level n is reached after xpAt[n] floors walked together
  rarK: [1, 1.06, 1.12, 1.18],     // what the familiar's grade adds to everything it does (bond 10 adds 54%: bond beats rarity)
  K: {
    hound:  { bite: 0.03, aps: 1.3, spd: 5.9, sc: 0.72, r: 0.26, spr: 'hound', cd: 13 },
    rat:    { bite: 0.03, aps: 1.7, spd: 6.6, sc: 0.5, r: 0.2, spr: 'rat', gold: 1 },
    crow:   { bite: 0.03, aps: 1.2, spd: 6.4, sc: 0.56, r: 0.2, spr: 'bat', v: 10, cd: 4 },
    toad:   { bite: 0.02, aps: 0.9, spd: 4.2, sc: 0.55, r: 0.24, spr: 'slime', cd: 8, spit: 0.13 },
    fox:    { bite: 0.025, aps: 1.4, spd: 6.0, sc: 0.62, r: 0.22, spr: 'hound', ign: 0.035 },
    owl:    { bite: 0.03, aps: 1.1, spd: 6.0, sc: 0.6, r: 0.22, spr: 'bat', cd: 11, v: 25 },
    wolf:   { bite: 0.04, aps: 1.3, spd: 6.0, sc: 0.66, r: 0.24, spr: 'hound', frz: 0.6 },
    cat:    { bite: 0.035, aps: 1.5, spd: 6.2, sc: 0.58, r: 0.22, spr: 'rat', v: 25 },
    beetle: { bite: 0.03, aps: 0.9, spd: 4.4, sc: 0.62, r: 0.26, spr: 'spider', cd: 16, v: 3.5 },
    drake:  { bite: 0.03, aps: 1.0, spd: 5.0, sc: 0.7, r: 0.26, spr: 'imp', cd: 11, br: 0.13 },
  },
  // accessory line values at item level 1 (they grow with item level like gear: +2.5% of this per level, Fabled 20% more)
  line: { bite: 20, haste: 12, sig: 12, tough: 5, back: 20, gold: 10, find: 8, flask: 10, xp: 5 },
  trait: { hardy: 35 },
};
const FAM_COAT_TINT = {
  hound: [null, '#3a3330', '#a0502c', '#ddd4c4'], rat: [null, '#6a5038', '#b8a898', '#f2ece4'], crow: [null, '#5a5a66', '#8a8a92', '#f2f2f2'],
  toad: [null, '#6a5a3a', '#7a8a4a', '#e8b830'], fox: [null, '#5a4a46', '#a85a30', '#c8ccd4'], owl: [null, '#a07040', '#4a4440', '#f6f6f6'],
  wolf: [null, '#7a6a50', '#7a90b8', '#eef4ff'], cat: [null, '#2a2428', '#c08050', '#f4f0e8'], beetle: [null, '#4a9a80', '#6a6a72', '#ffd040'],
  drake: [null, '#5a6a7a', '#5a7a40', '#ff7a20'],
};
const FAM_PIX_PAL = { hound: c => ({ h: c }), rat: c => ({ b: c, t: '#c98a8a' }), bat: c => ({ b: c }), slime: c => ({ s: c }), spider: c => ({ b: c }), imp: c => ({ r: c, w: '#5a1f1a' }) };
const FAM_PIX_BASE = { hound: '#8a6a4a', rat: '#8a8a8a', crow: '#2a2a32', toad: '#6a7a3a', fox: '#c85a28', owl: '#d8b080', wolf: '#a8b4c0', cat: '#d8d0c8', beetle: '#c8962a', drake: '#a83a24' };
// left out of the pools (no mechanism in the game today would make them do anything): see BUILD316.md
const FAM_SYN_OUT = { quarter: 1, conjure: 1 };
const FAM_FAB_OUT = { 5: 1 };   // Star-on-a-String: its third trick is not built (cut, as the plan allows): it does not drop
const KINDS_FAM = Object.keys(FAM_KINDS);
for (const k of KINDS_FAM) { const T = FAM_TUNE.K[k]; ALLY['fam_' + k] = { spr: T.spr, pal: FAM_PIX_PAL[T.spr](FAM_PIX_BASE[k]), r: T.r, spd: T.spd, aps: T.aps, scale: T.sc, _an: 'fam_' + k, pet: 1, fam: 1 }; }

// ---- state ----
function famOff() { return typeof window !== 'undefined' && !!window.__noFam; }
function famDefaults() {
  if (!P) return; const F = P.fam = Object.assign({ own: [], out: null, n: 0, dry: 0, bag: [], seed: 0, rc: 0, fedF: 0, cat: 0, msg: [], shop: null, shopF: 0 }, P.fam && typeof P.fam === 'object' ? P.fam : {});
  if (!Array.isArray(F.own)) F.own = []; if (!Array.isArray(F.bag)) F.bag = []; if (!Array.isArray(F.msg)) F.msg = [];
  if (!F.seed) F.seed = ((P.story && P.story.lg && P.story.lg.seed) || (Date.now() % 2147483647)) ^ 0xFA3 | 1;
  for (const f of F.own) famFix(f);
  if (F.out && !F.own.some(f => f.id === F.out)) F.out = F.own.length ? F.own[0].id : null;
  famMigrate();
}
function famFix(f) {
  if (!FAM_KINDS[f.kind]) f.kind = 'hound';
  f.rar = clamp(f.rar | 0, 0, 3); f.coat = clamp(f.coat | 0, 0, 3); if (!FAM_TEMPER[f.temper]) f.temper = 'loyal';
  f.traits = (Array.isArray(f.traits) ? f.traits : []).filter(t => FAM_TRAITS[t]); f.bond = clamp(f.bond | 0 || 1, 1, FAM_BOND.max); f.xp = +f.xp || 0;
  if (!Array.isArray(f.acc)) f.acc = [null, null]; while (f.acc.length < 2) f.acc.push(null);
  f.h = Object.assign({ since: 1, floors: 0, deep: 0, boss: 0, saved: 0 }, f.h); if (!f.name) f.name = 'Burr';
}
// A1: every companion off-hand the hero owns becomes a Hound. The best one walks; the off-hand is left empty; each item's scrap comes back.
function famMigrate() {
  const F = P.fam, found = [];
  if (P.equip && P.equip.offhand && P.equip.offhand.base === 'pal') { found.push(P.equip.offhand); P.equip.offhand = null; }
  if (Array.isArray(P.inv)) P.inv = P.inv.filter(it => it && it.base === 'pal' ? (found.push(it), false) : true);
  if (Array.isArray(P.stash)) P.stash = P.stash.filter(it => it && it.base === 'pal' ? (found.push(it), false) : true);
  if (Array.isArray(P.shop)) P.shop = P.shop.filter(it => !(it && it.base === 'pal'));   // on sale in an old shop: simply gone (it no longer drops)
  if (!found.length) return 0;
  found.sort((a, b) => (b.rar - a.rar) || (b.ilvl - a.ilvl));
  const R = mulberry32((F.seed ^ 0x9A1 ^ found.length * 7919) >>> 0); let first = null;
  for (const it of found) {
    try { addMats(salvageYield(it)); } catch (e) { /* the scrap is a courtesy */ }
    if (F.own.length >= FAM_MAX) continue;
    const f = famMake('hound', R, { rar: it.rar >= 2 ? 1 : 0, bond: it.ilvl >= 20 ? 3 : it.ilvl >= 10 ? 2 : 1, since: Math.max(1, Math.min(it.ilvl | 0, P.maxFloor | 0)) });
    F.own.push(f); if (!first) first = f;
    F.msg.push(FAM_TXT.moved.replace('{item}', it.name || BASES.pal.names[0]).replace('{name}', f.name));
  }
  if (first && !F.out) F.out = first.id;
  return found.length;
}
const FAM_MAX = 12, FAM_BAG = 20;
function famById(id) { return P && P.fam ? P.fam.own.find(f => f.id === id) || null : null; }
function famOut() { return P && P.fam && !famOff() ? famById(P.fam.out) : null; }
// a new familiar from a stream R (a stray's, or the migration's)
function famMake(kind, R, o) {
  o = o || {}; const ri = n => Math.floor(R() * n), K = FAM_KINDS[kind], rar = o.rar !== undefined ? o.rar : K.rar;
  const coat = o.coat !== undefined ? o.coat : (R() < 1 / 12 ? 3 : ri(3)), temper = Object.keys(FAM_TEMPER)[ri(6)];
  const own = Object.keys(FAM_TRAITS).filter(t => FAM_TRAITS[t][2] === kind), shared = Object.keys(FAM_TRAITS).filter(t => !FAM_TRAITS[t][2]), traits = [];
  const nT = [1, 2, 3, 3][rar];
  while (traits.length < nT) { const fromKind = own.length && R() < 0.5, L = fromKind ? own : shared; const t = L.splice(ri(L.length), 1)[0]; if (t) traits.push(t); else if (!own.length && !shared.length) break; }
  const used = P && P.fam ? P.fam.own.map(f => f.name) : [], names = FAM_NAMES.filter(n => !used.includes(n));
  const name = (names.length ? names : FAM_NAMES)[ri((names.length ? names : FAM_NAMES).length)];
  const bond = o.bond || 1;
  return { id: 'f' + uid(), kind, rar, coat, temper, traits, name, bond, xp: FAM_TUNE.xpAt[bond], acc: [null, null], h: { since: o.since || G.floor || 1, floors: 0, deep: 0, boss: 0, saved: 0 } };
}

// ---- strength ----
function famK(f) { return (1 + FAM_BOND.per * (f.bond - 1)) * FAM_TUNE.rarK[f.rar]; }
function famHasT(f, t, a) { const i = f.traits.indexOf(t); if (i < 0) return 0; return (i === 0 && f.bond >= FAM_BOND.trick ? 2 : 1) * (a && a.half ? 0.5 : 1); }   // bond 4 wakes the second trick: the first trait at double strength
function famAccs(f) { return f.acc.filter((a, i) => a && (i === 0 || f.bond >= FAM_BOND.slot2)); }
function accFits(a, f) { return ACC_TYPES[a.acc].fits.includes(f.kind); }
// the sum of one plain line over what it wears (fits well: 125%)
function famLine(f, key) { let v = 0; for (const a of famAccs(f)) for (const L of a.lines) if (L[0] === key) v += L[1] * (accFits(a, f) ? 1.25 : 1); return v; }
function famSyn(f, s) { return famAccs(f).some(a => a.syn === s); }
function famFab(f, i) { return famAccs(f).some(a => a.fab === i); }
const FAB = { whistle: 0, collar: 1, banner: 2, glass: 3, satchel: 4, star: 5, bell: 6, hood: 7 };
function famCd(f, base, a) { return base / famK(f) * (f.temper === 'wary' ? 0.85 : 1) * (1 - Math.min(50, famLine(f, 'sig')) / 100) * (typeof famMoodCd === 'function' ? famMoodCd(f) : 1); }   // 3.17: Happy, 5% sooner on the next descent's first floor
function famV(f, base, a) { return base * famK(f) * (a && a.half ? 0.5 : 1); }
// the familiar's walking body(ies): the main one, and with the Kennelmaster's Whistle a second at half strength
function famAllies() { return G.allies.filter(a => a.fam && !a.dead); }
function famUnit(kind) { return G.allies.find(a => a.fam && !a.dead && a.rec && a.rec.kind === kind) || null; }

// ---- stat hooks (computeStats: famStats; flaskMax; visBase; hurtPlayer) ----
function famStats(s) {
  const f = famOut(); if (!f || G.mode === 'title') return;
  if (f.temper === 'greedy') s.gf += 10;
  s.gf += famLine(f, 'gold'); s.mf += famLine(f, 'find'); s.xp += famLine(f, 'xp') + (famHasT(f, 'o_wise') ? 6 * famHasT(f, 'o_wise') : 0);
}
function famFlask() { const f = famOut(); if (!f) return 0; return (famHasT(f, 'hoarder') ? 1 : 0) + (famSyn(f, 'porter') ? 1 : 0); }
function famSight() { const f = famOut(); return f && G.mode === 'dungeon' && famHasT(f, 'nightEye') ? famHasT(f, 'nightEye') : 0; }
function famTake() {
  let k = 1; for (const a of famAllies()) { const f = a.rec, h = a.half ? 0.5 : 1; if (f.temper === 'loyal') k *= 1 - 0.04 * h; k *= 1 - Math.min(30, famLine(f, 'tough')) / 100 * h; }
  return k;
}
// Pack-minded: your other summons deal 8% more damage (allyAttack; the familiar's own bites go through famAttack)
function famPack() { const f = famOut(); return f && famAllies().length ? 1 + 0.08 * famHasT(f, 'packmate') : 1; }
function famFlaskK() { const f = famOut(); return f ? 1 + famLine(f, 'flask') / 100 : 1; }

// what the familiar did on this floor, for the balance sims (test/sim15): dealt (its own hits), saved (hero damage it stopped, before the hero's own mitigation where marked raw)
function famSt(k, v) { const S2 = G.famStat || (G.famStat = { dealt: 0, saved: 0, raw: 0, soak: 0 }); S2[k] += v || 0; }
// ---- own streams ----
let famRng = mulberry32(12345);
function famCall(fn) { const mr = Math.random; Math.random = famRng; try { return fn(); } finally { Math.random = mr; } }
function famR() { return famRng(); }
// accessory rolls: one draw per roll from (seed, rc); nothing else reads it
function accR() { const F = P.fam; F.rc = (F.rc | 0) + 1; return mulberry32(((F.seed | 0) ^ Math.imul(F.rc, 0x9E3779B1)) >>> 0); }

// ---- the walking familiar ----
// keep the familiar that walks on the floor (and the Whistle's second); bring it back after it falls
function famSync() {
  if (!G.pl || G.pl.dead || G.mode !== 'dungeon' || G.tut) return;
  const f = famOut(), want = [];
  if (f) { want.push([f, false]); if (famFab(f, FAB.whistle)) { const g = famSecond(f); if (g) want.push([g, true]); } }
  for (const a of G.allies) if (a.fam && !a.dead && !want.some(([r, h]) => r === a.rec && !!a.half === h)) { a.dead = true; parts(a.x, a.y, 6, '#b98a5a'); }
  for (const [r, half] of want) {
    if (G.allies.some(a => a.fam && !a.dead && a.rec === r && !!a.half === half)) continue;
    const dn = G.famDown && G.famDown[r.id + (half ? 'h' : '')]; if (dn && dn > G.time) continue;
    famSpawn(r, half);
  }
}
function famSecond(f) { return P.fam.own.filter(g => g.id !== f.id).sort((a, b) => b.bond - a.bond || b.xp - a.xp)[0] || null; }
function famSpawn(f, half) {
  const T = FAM_TUNE.K[f.kind], pl = G.pl, q = freeSpotNear(pl.x, pl.y, 0.7, 1.4);
  const a = summonAlly('fam_' + f.kind, q[0], q[1], { hpM: FAM_TUNE.hpM * famK(f) * (half ? 0.5 : 1), coeff: 0, pet: 1, fam: 1, rec: f, half: half ? 1 : 0 });
  a.spd = T.spd * (famHasT(f, 'quick') ? 1.15 : 1); a.aps = T.aps * (famHasT(f, 'quick') ? 1.15 : 1) * (1 + famLine(f, 'haste') / 100);
  a.coeff = T.bite * famK(f) * (half ? 0.5 : 1); a.sigT = 1.5; a.tint = FAM_COAT_TINT[f.kind][f.coat] || null;
  a.pal = f.coat ? FAM_PIX_PAL[T.spr](FAM_COAT_TINT[f.kind][f.coat]) : null; a.ranged = f.kind === 'toad' ? 1 : 0;
  if (f.kind === 'crow' || f.kind === 'owl') a.fly = 1;
  sndFam(f.kind, 'ret', a.x, a.y);   // 3.16.1: it arrives or comes back
  return a;
}
// it fell: back after 20 s (sooner with Hardy and the line); the Banner heals the hero
function famAllyDown(a) {
  const f = a.rec; if (!f) return;
  sndFam(f.kind, 'fall', a.x, a.y);
  const s = FAM_TUNE.back * (1 - FAM_TUNE.trait.hardy / 100 * Math.min(1.5, famHasT(f, 'hardy', a)) * 0.6) * (1 - Math.min(60, famLine(f, 'back')) / 100);
  (G.famDown = G.famDown || {})[f.id + (a.half ? 'h' : '')] = G.time + s;
  if (!a.half) G.famDownMsg = { name: f.name, at: G.time + s };
  if (famFab(f, FAB.banner) && G.pl && !G.pl.dead) { const h = G.st.maxHp * 0.2; heal(h); num(G.pl.x, G.pl.y - 0.6, '+' + Math.round(h), '#8fdc4a', true); }
}
function famBackIn(f) { const d = G.famDown && G.famDown[f.id]; return d && d > G.time ? Math.ceil(d - G.time) : 0; }
// how its body moves; returns true when it handled the movement (updateAllies skips its own)
function famMove(a, dt) {
  const pl = G.pl, f = a.rec, K = f.kind, dp = dist(a.x, a.y, pl.x, pl.y), sp = a.spd * (a.enr > G.time ? 1.1 : 1);
  const go = (x, y, s) => { const d = dist(a.x, a.y, x, y); if (d < 0.05) return true; if (!moveEnt(a, (x - a.x) / d * Math.min(d, s * dt), (y - a.y) / d * Math.min(d, s * dt))) a.stuck += dt; else a.stuck = 0; if (Math.abs(x - a.x) > 0.05) a.face = x < a.x ? -1 : 1; return false; };
  if (dp > 10 || a.stuck > 2) { const q = freeSpotNear(pl.x, pl.y, 0.8, 1.6); a.x = q[0]; a.y = q[1]; a.stuck = 0; a.tgt = null; parts(a.x, a.y, 5, '#b98a5a'); return true; }
  // target: by temperament
  a.tt -= dt;
  const hurt = pl.hp < G.st.maxHp * 0.5;
  if (a.tt <= 0 || (a.tgt && a.tgt.dead)) {
    a.tt = 0.4; let best = null, bd = 1e9;
    const reachHero = f.temper === 'bold' ? 11 : f.temper === 'wary' ? 3.2 : (f.temper === 'loyal' && hurt) ? 2.2 : 9;
    for (const e of G.ens) {
      if (e.dead || e.ice || e.sleep || e.truce || !(e.aggro || visAt(e.x, e.y)) || dist(e.x, e.y, pl.x, pl.y) > reachHero) continue;
      let d = dist(a.x, a.y, e.x, e.y); if (d > (f.temper === 'bold' ? 9 : 7.5) || !los(a.x, a.y, e.x, e.y)) continue;
      if (f.temper === 'feral') d = e.hp / e.maxHp * 10 + d * 0.1;   // the weakest
      if (f.temper === 'keen' && pl.famLast === e) d -= 100;          // what you watch
      if (d < bd) { bd = d; best = e; }
    }
    if (f.temper === 'feral' && a.tgt && !a.tgt.dead && dist(a.x, a.y, a.tgt.x, a.tgt.y) < 8) best = a.tgt;   // does not let go
    a.tgt = best;
  }
  const T = a.tgt;
  if (a.back > 0) { a.back -= dt; go(pl.x - pl.face * 0.6, pl.y + 0.3, sp * 1.2); return true; }   // the rat darts back to you
  if (a.goal && !T) { go(a.goal.x, a.goal.y, sp); return true; }   // the rat on an errand (fetching, digging)
  if (T) {
    const d = dist(a.x, a.y, T.x, T.y) || 1, reach = a.ranged ? 5 : a.r + T.r + 0.4; a.face = T.x < a.x ? -1 : 1;
    if (d > reach) {
      if (K === 'toad') { a.hop = (a.hop || 0) + dt; if (a.hop % 0.8 < 0.35) go(T.x, T.y, sp * 1.8); }   // it hops in bursts
      else if (K === 'crow' || K === 'owl') { const w = G.time * 3 + a.bob; go(T.x + Math.cos(w) * 0.6, T.y + Math.sin(w) * 0.4, sp); }   // swoops in a curve
      else go(T.x, T.y, sp * (f.temper === 'bold' ? 1.15 : 1));
    } else {
      a.stuck = 0;
      if (a.cd <= 0) {
        a.cd = 1 / (a.aps * (buffOn('pact') ? 1.4 : 1) * (1 + Math.min(100, G.st.aspd) / 100) * (a.enr > G.time ? 1.2 : 1));
        a.lunge = 0.2; a.lx = T.x; a.ly = T.y; allyAttack(a, T);
        if (K === 'rat') a.back = 0.45;
      }
    }
    return true;
  }
  // no foe: where it waits, by kind and temperament
  if (f.temper === 'greedy') { let g = null, gd = 5; for (const it of G.items) { if (it.k !== 'gold' && it.k !== 'item') continue; const d = dist(a.x, a.y, it.x, it.y); if (d < gd && dist(pl.x, pl.y, it.x, it.y) < 6) { gd = d; g = it; } } if (g && gd > 0.4) { go(g.x, g.y, sp * 0.8); return true; } }
  if (K === 'crow' || K === 'owl') { const w = G.time * (K === 'crow' ? 1.6 : 1.1) + a.bob * 0.1, r = K === 'crow' ? 1.4 : 1.0; go(pl.x + Math.cos(w) * r, pl.y + Math.sin(w) * r * 0.6 - 0.2, sp * 0.8); return true; }   // the crow circles overhead
  if (K === 'beetle') { const fx = pl.x + pl.face * 1.0, fy = pl.y + 0.15; if (dist(a.x, a.y, fx, fy) > 0.3 && freeAt(fx, fy, 0.25)) go(fx, fy, sp * 0.7); return true; }   // it trundles in front
  if (K === 'toad') { if (dp > 3.2) { a.hop = (a.hop || 0) + dt; if (a.hop % 0.8 < 0.35) go(pl.x, pl.y, sp * 1.8); } return true; }   // it sits
  const heel = f.temper === 'wary' || (f.temper === 'loyal' && hurt) ? 1.1 : f.temper === 'bold' ? 3.2 : 2.3;
  if (dp > heel) go(pl.x - pl.face * 0.7, pl.y + 0.3, sp);
  return true;
}
// its bite: what each kind does with it (allyAttack hands familiars here)
function famAttack(a, T) {
  famCall(() => {
    const f = a.rec, K = f.kind, pl = G.pl;
    let c = a.coeff * allyM() * (f.temper === 'bold' ? 1.15 : 1) * (1 + famLine(f, 'bite') / 100) * (a.enr > G.time ? 1.4 : 1);
    if (famSyn(f, 'cover') && famCovered()) c *= 1.3;
    if (f.temper === 'feral' && T.hp < T.maxHp * 0.5) c *= 1.25;
    const o = { school: 'conjure', noProc: 1, minion: 1, by: a, fam: 1 };
    if (K === 'fox') o.conv = 'fire'; if (K === 'wolf') o.conv = 'cold';
    if (famSyn(f, 'element') && !o.conv) { const st = G.st, E = [['fire', st.addFire], ['cold', st.addCold], ['light', st.addLight], ['pois', st.addPois]].sort((x, y) => y[1] - x[1])[0]; if (E[1] > 0) o.conv = E[0]; }
    if (K === 'wolf' && T.chillT > 0) o.freeze = FAM_TUNE.K.wolf.frz * Math.min(1.6, famK(f)) * (famSyn(f, 'echo') ? 1.5 : 1);
    if (a.crit || (famFab(f, FAB.hood) && !T.famBit) || (a.shadowCrit)) { o.fcrit = 1; a.crit = 0; a.shadowCrit = 0; }
    if (a.conduit) { const C = a.conduit; a.conduit = null; o.school = C.school || o.school; if (C.conv) o.conv = C.conv; c = Math.max(c, C.c); num(a.x, a.y - 0.6, f.name, '#a878e8'); }
    if (a.ranged) { const d = dist(a.x, a.y, T.x, T.y) || 1; G.projs.push({ x: a.x, y: a.y, vx: (T.x - a.x) / d * 9, vy: (T.y - a.y) / d * 9, r: 0.12, life: 0.8, own: 'p', col: '#b8d860', hit: e => famCall(() => famHit(a, e, c, o)) }); }
    else { famHit(a, T, c, o); sndFam(K, 'bite', a.x, a.y); }
  });
}
function famHit(a, e, c, o) {
  const f = a.rec; if (e.dead) return;
  const dot = o.conv === 'fire' ? (e.burnT > 0 ? 1 : 1.9) : o.conv === 'pois' ? 2 : 1;   // its burn or poison counted with the hit (a fresh burn about 0.9 of it again)
  famSt('dealt', playerHit(e, c, o) * dot); e.famBit = 1;
  if (e.dead) return;
  if (famHasT(f, 'r_teeth', a)) e.famCut = G.time + 4;
  if (famHasT(f, 'k_claw', a)) { const bd = G.st.wmax * c * 0.25 * famHasT(f, 'k_claw', a); e.bleedD = Math.max(e.bleedD || 0, bd); e.bleedT = 4; }
  if (f.kind === 'toad' && o.spit) { e.chillT = Math.max(e.chillT, 3); e.famPois = 1; }
  if (buffOn('feast')) heal(G.st.maxHp * 0.01);
}
// a bite copied from something (the Collar's extra, finish, finesse, pounce, conduit): it never triggers further synergies, procs or copies
function famQuickBite(a, T, k) {
  if (!a || a.dead || !T || T.dead) return;
  famCall(() => { const f = a.rec, c = a.coeff * allyM() * (k || 1) * (1 + famLine(f, 'bite') / 100); T.famBit = 1; a.lunge = 0.2; a.lx = T.x; a.ly = T.y; a.face = T.x < a.x ? -1 : 1; famSt('dealt', playerHit(T, c, { school: 'conjure', noProc: 1, minion: 1, by: a, fam: 1, copy: 1 })); });
}
function famNear(a, r) { let best = null, bd = r; for (const e of G.ens) { if (e.dead || e.ice || e.truce || e.sleep) continue; const d = dist(a.x, a.y, e.x, e.y); if (d < bd && los(a.x, a.y, e.x, e.y)) { bd = d; best = e; } } return best; }
// the signature fired: its name shows, the Collar bites, rally, echo
function famSigFired(a, fire) {
  const f = a.rec; num(a.x, a.y - 0.7, f.name, '#f3c98a');
  if (famFab(f, FAB.collar)) { const t = famNear(a, 3); if (t) famQuickBite(a, t, 1); }
  if (famSyn(f, 'rally')) G.famRally = G.time + 4;
  if (fire && famSyn(f, 'echo') && !a.echoing) later(0.45, () => { if (a.dead || G.mode !== 'dungeon') return; a.echoing = 1; try { fire(0.5); } finally { a.echoing = 0; } });
}

// ---- every frame (updatePlayer) ----
function famTick(dt) {
  if (famOff() || G.tut || !G.pl) return;
  G.famSyncT = (G.famSyncT || 0) - dt; if (G.famSyncT <= 0) { G.famSyncT = 0.5; famSync(); }
  const pl = G.pl;
  for (const a of famAllies()) {
    const f = a.rec, K = f.kind;
    a.sigT = (a.sigT || 0) - dt;
    if (a.hid > G.time) a.taunt = false;
    else a.taunt = (K === 'beetle' && pl.famShell > 0) || (a.tauntT > G.time);
    if (K === 'toad' && a.sigT <= 0) { const t = famNear(a, 6); if (t) { a.sigT = famCd(f, FAM_TUNE.K.toad.cd, a); const fire = k => { const T = t.dead ? famNear(a, 6) : t; if (T) famSpit(a, T, k); }; fire(1); famSigFired(a, fire); } }
    if (K === 'owl' && a.sigT <= 0 && !(pl.famHoot && pl.famHoot.n > 0)) { a.sigT = famCd(f, FAM_TUNE.K.owl.cd, a); const v = famV(f, FAM_TUNE.K.owl.v, a); pl.famHoot = { v, n: 1, k: [1] }; if (famSyn(f, 'echo')) { pl.famHoot.n = 2; pl.famHoot.k.push(0.5); } sfx('cast'); ring(a.x, a.y, 1.2, '#e8d8b0', 0.4); famSigFired(a, null); }
    if (K === 'beetle' && a.sigT <= 0 && !(pl.famShell > 0)) { a.sigT = famCd(f, FAM_TUNE.K.beetle.cd, a); pl.famShell = G.st.maxHp * famV(f, FAM_TUNE.K.beetle.v, a) / 100 * (famSyn(f, 'echo') ? 1.5 : 1); pl.famShellMax = pl.famShell; ring(pl.x, pl.y, 1, '#e0b23c', 0.4); sfx('block'); a.defAt = G.time; famSigFired(a, null); }   // 3.17: defAt, the defend row (drawing only)
    if (K === 'drake' && a.sigT <= 0) { const t = famNear(a, FAM_TUNE.K.drake.reach || (famHasT(f, 'd_wing', a) ? 5 : 3)); if (t) { a.sigT = famCd(f, FAM_TUNE.K.drake.cd, a); const fire = k => famBreath(a, t, k); fire(1); famSigFired(a, fire); } }
    if (K === 'crow') famCrow(a, dt);
    if (K === 'rat' || famSyn(f, 'fence')) famRat(a, dt);   // the fence synergy: any kind wearing it fetches scrap
    if (famHasT(f, 't_tongue', a) && !(a.tongueT > G.time)) { let far = null; for (const e of G.ens) { if (e.dead || e.boss || e.fixed || e.truce || !e.aggro) continue; const d = dist(e.x, e.y, pl.x, pl.y); if (d > 4 && d < 8 && los(pl.x, pl.y, e.x, e.y)) { far = e; break; } } if (far) { a.tongueT = G.time + 12; const q = freeSpotNear(pl.x, pl.y, 1, 1.6); G.fx.push({ k: 'bolt', pts: [[a.x, a.y], [far.x, far.y]], t: 0, dur: 0.2, col: '#d87a8a' }); far.x = q[0]; far.y = q[1]; far.stunT = Math.max(far.stunT, 0.4); } }
    if (famHasT(f, 'f_trail', a) && Math.hypot(a.x - (a.tx || 0), a.y - (a.ty || 0)) > 0.9) { a.tx = a.x; a.ty = a.y; G.zones.push({ k: 'cloud', x: a.x, y: a.y, r: 0.55, t: 0, dur: 2.5, tick: 0.5, coeff: 0.04 * famK(f) * famHasT(f, 'f_trail', a), school: 'conjure', conv: 'fire', col: ELCOL.fire, fam: 1 }); }
    if (famHasT(f, 'healer', a) && (pl.ooc || 0) > 3 && dist(a.x, a.y, pl.x, pl.y) < 3 && pl.hp < G.st.maxHp) heal(G.st.maxHp * 0.01 * famHasT(f, 'healer', a) * dt);
    if (famFab(f, FAB.satchel)) for (const g of G.items) { if (g.gone || g.k === 'item' && P.inv.length >= INV_MAX) continue; if (dist(a.x, a.y, g.x, g.y) < 0.7 && g.t > 0.3) { g.x = pl.x; g.y = pl.y; g.t = 1; } }
    if (famSyn(f, 'porter') && !G.famPorter && pl.hp < G.st.maxHp / 3 && !pl.dead) { G.famPorter = 1; pl.healT = 1.2; pl.healR = G.st.maxHp * (0.45 + 0.05 * P.flask.pot) * famFlaskK() / 1.2; num(pl.x, pl.y - 0.6, f.name, '#8fdc4a'); parts(pl.x, pl.y, 12, '#e2463c', 3); sfx('drink'); }
  }
  // strays and the dropped accessories
  for (const p of G.props) if (p.k === 'stray' && !p.used) famStrayTick(p, dt);
}
function famSpit(a, T, k) {
  const c = a.coeff * allyM() * FAM_TUNE.K.toad.spit / FAM_TUNE.K.toad.bite * (k || 1), d = dist(a.x, a.y, T.x, T.y) || 1; a.lunge = 0.2; a.lx = T.x; a.ly = T.y; a.atkAt = G.time;
  G.projs.push({ x: a.x, y: a.y, vx: (T.x - a.x) / d * 10, vy: (T.y - a.y) / d * 10, r: 0.16, life: 0.9, own: 'p', col: ELCOL.pois, big: 1, hit: e => famCall(() => famHit(a, e, c, { school: 'conjure', noProc: 1, minion: 1, by: a, fam: 1, conv: 'pois', spit: 1 })) });
  sndFam('toad', 'spit', a.x, a.y);
}
function famBreath(a, t, k) {
  const f = a.rec, R = famHasT(f, 'd_wing', a) ? 5 : 3, dir = Math.atan2(t.y - a.y, t.x - a.x), hoard = famHasT(f, 'd_hoard', a) ? 1 + Math.min(0.5, Math.log10(1 + P.gold) * 0.08) * famHasT(f, 'd_hoard', a) : 1;
  const c = a.coeff * allyM() * FAM_TUNE.K.drake.br / FAM_TUNE.K.drake.bite * hoard * (k || 1);
  a.lunge = 0.2; a.lx = t.x; a.ly = t.y; a.face = t.x < a.x ? -1 : 1;
  G.fx.push({ k: 'arc', x: a.x, y: a.y, dir, arc: 1.1, r: R, t: 0, dur: 0.3, col: ELCOL.fire }); for (let i = 0; i < 10; i++) { const q = dir + (i / 9 - 0.5) * 1.1, v = 3 + (i % 3); G.fx.push({ k: 'part', x: a.x, y: a.y, vx: Math.cos(q) * v * R / 3, vy: Math.sin(q) * v * R / 3, col: i % 2 ? '#ffb040' : ELCOL.fire, t: 0, dur: 0.4 }); }
  snd('k.fireball', a.x, a.y, { p: 1.35, v: 0.8 });   // 3.16.1: the drake's breath (its call is the signature)
  famCall(() => { for (const e of G.ens.slice()) { if (e.dead) continue; const d = dist(a.x, a.y, e.x, e.y); if (d > R + e.r) continue; let da = Math.atan2(e.y - a.y, e.x - a.x) - dir; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > 0.6 && d > 0.8) continue; famHit(a, e, c, { school: 'conjure', noProc: 1, minion: 1, by: a, fam: 1, conv: 'fire' }); } });
}
// the crow flies ahead: on entering a room, the nearest room not yet seen is drawn and its elites marked
function famRoomAt(x, y) { const m = G.map; return m.rooms.findIndex(r => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h); }
function famCrow(a, dt) {
  const pl = G.pl, f = a.rec, m = G.map, ri = famRoomAt(pl.x, pl.y);
  if (ri < 0 || ri === a.room || a.sigT > 0) return;
  a.room = ri; a.sigT = famCd(f, FAM_TUNE.K.crow.cd, a);
  const fire = k => {
    const seen = r => { const cx = Math.floor(r.x + r.w / 2), cy = Math.floor(r.y + r.h / 2); return m.seen[cy * m.w + cx]; };
    const L = m.rooms.map((r, i) => [r, i]).filter(([r, i]) => i !== ri && !seen(r)).sort((p, q) => dist(pl.x, pl.y, p[0].x + p[0].w / 2, p[0].y + p[0].h / 2) - dist(pl.x, pl.y, q[0].x + q[0].w / 2, q[0].y + q[0].h / 2));
    if (!L.length) return false;
    const r = L[0][0];
    for (let y = r.y - 1; y <= r.y + r.h; y++) for (let x = r.x - 1; x <= r.x + r.w; x++) if (x >= 0 && y >= 0 && x < m.w && y < m.h) m.seen[y * m.w + x] = 1;
    miniDirty = true; fogDirty = true;
    const mark = famV(f, FAM_TUNE.K.crow.v, a) * (k || 1);
    for (const e of G.ens) if (!e.dead && (e.elite || e.mini) && e.x >= r.x && e.x < r.x + r.w && e.y >= r.y && e.y < r.y + r.h) { e.famMark = Math.max(e.famMark || 0, mark); e.famPeck = famHasT(f, 'c_peck', a) ? 0.2 : (e.famPeck || 0); }
    return true;
  };
  if (fire(1)) { G.fx.push({ k: 'ring', x: a.x, y: a.y, r: 0.9, col: '#cfc8e8', t: 0, dur: 0.4 }); famSigFired(a, fire); }
}
// the rat fetches gold and scrap from across the room, and sniffs out the floor's cache
function famRat(a, dt) {
  const pl = G.pl, f = a.rec;
  a.goal = null;
  if (a.carry) { const g = a.carry; if (g.gone) { a.carry = null; return; } g.x = a.x; g.y = a.y - 0.1; g.t = 0; if (dist(a.x, a.y, pl.x, pl.y) < 1.2) { g.x = pl.x; g.y = pl.y; g.t = 1; if (g.k === 'scrap' && famSyn(f, 'fence') && !g.fenced) { g.fenced = 1; for (const k in g.mat) g.mat[k] *= 2; } a.carry = null; } else a.goal = pl; return; }
  if (a.tgt) return;
  if (a.fetchG && !a.fetchG.gone && !a.carry) { const g = a.fetchG; if (dist(a.x, a.y, g.x, g.y) < 0.5) { a.carry = g; a.fetchG = null; } else { a.goal = g; return; } }
  a.fetchT = (a.fetchT || 0) - dt; if (a.fetchT > 0) return; a.fetchT = 0.6;
  let best = null, bd = 9;
  for (const g of G.items) { if (g.gone || (g.k !== 'gold' && g.k !== 'scrap') || (g.k === 'gold' && f.kind !== 'rat') || g.t < 0.5) continue; const dh = dist(pl.x, pl.y, g.x, g.y); if (dh < 2 || dh > 9 || !G.map.seen[Math.floor(g.y) * G.map.w + Math.floor(g.x)]) continue; const d = dist(a.x, a.y, g.x, g.y); if (d < bd) { bd = d; best = g; } }
  const cache = G.props.find(p => p.k === 'famcache' && !p.used && dist(p.x, p.y, a.x, a.y) < 7);
  if (cache) { if (dist(a.x, a.y, cache.x, cache.y) < 0.6) { a.dig = (a.dig || 0) + 0.6; if (a.dig >= 1.2) { a.dig = 0; famCacheOpen(a, cache); } else a.goal = cache; } else a.goal = cache; return; }
  if (best) { a.fetchG = best; a.goal = best; }
}
function famGo(a, x, y) { const d = dist(a.x, a.y, x, y) || 1, s = Math.min(d, a.spd * 0.6); moveEnt(a, (x - a.x) / d * s, (y - a.y) / d * s); a.face = x < a.x ? -1 : 1; }
function famCacheOpen(a, p) {
  const f = a.rec, f0 = G.floor, k = p.half ? 0.5 : 1; p.used = true; sfx('coin'); parts(p.x, p.y, 12, '#e0b23c', 3);
  famCall(() => { dropGold(p.x, p.y, (12 + 7 * f0) * famK(f) * k); dropScrap(p.x, p.y, { scrap: Math.max(1, Math.round((1 + f0 / 8) * k)) }); });
  num(a.x, a.y - 0.7, f.name, '#f3c98a'); P.fam.cache = (P.fam.cache | 0) + 1;
  if (famSyn(f, 'echo') && !p.half) { const q = famCacheSpot(); if (q) G.props.push({ k: 'famcache', x: q[0], y: q[1], nomark: 1, half: 1 }); }
}
function famCacheSpot() { const m = G.map, R = mulberry32(((P.fam.seed | 0) ^ G.floor * 31337 ^ 0xCAC4E) >>> 0); for (let i = 0; i < 80; i++) { const r = m.rooms[Math.floor(R() * m.rooms.length)], x = r.x + 1 + Math.floor(R() * Math.max(1, r.w - 2)) + 0.5, y = r.y + 1 + Math.floor(R() * Math.max(1, r.h - 2)) + 0.5; if (freeAt(x, y, 0.3) && dist(x, y, m.start.cx + 0.5, m.start.cy + 0.5) > 6 && !G.props.some(p => dist(p.x, p.y, x, y) < 1.2)) return [x, y]; } return null; }

// ---- hooks in the fight ----
// hurtPlayer, before mitigation: the Hound's guard. True: the blow is taken by the hound.
function famGuard(amount, el, src, o) {
  if (o.dot || o.aoe) return false; const pl = G.pl;
  for (const a of famAllies()) {
    const f = a.rec; if (f.kind !== 'hound') continue;
    if (a.guard2 > G.time) { a.guard2 = 0; G.famHalf = 1; num(pl.x, pl.y, 'Guarded', '#e0b070'); return false; }   // echo: the second guard halves the next blow
    if (a.sigT > 0) continue;
    a.sigT = famCd(f, FAM_TUNE.K.hound.cd, a);
    if (amount >= pl.hp) f.h.saved++; famSt('raw', amount);
    a.x = pl.x + (src ? Math.sign(src.x - pl.x) * 0.5 : 0.4); a.y = pl.y + (src ? Math.sign(src.y - pl.y) * 0.3 : 0); a.flash = 0.2;
    num(pl.x, pl.y, 'Guarded', '#e0b070'); sfx('block'); parts(a.x, a.y, 6, '#e0b070', 3);
    hurtAlly(a, amount * 0.25, src);
    if (src && !src.dead && famHasT(f, 'h_block', a)) src.stunT = Math.max(src.stunT, (src.boss ? 0.3 : 1.2) * Math.min(2, famHasT(f, 'h_block', a)));
    if (famHasT(f, 'h_howl', a)) { ring(a.x, a.y, 2.5, '#cfd8e0', 0.4); for (const e of G.ens) if (!e.dead && dist(e.x, e.y, a.x, a.y) < 2.5) e.chillT = Math.max(e.chillT, 2 * famHasT(f, 'h_howl', a)); }
    famSigFired(a, () => { a.guard2 = G.time + 3; });
    return true;
  }
  return false;
}
// hurtPlayer, after mitigation: the halved blow, the beetle's shell, fox's fire, the avenge synergy; returns the damage left
function famBlow(dmg, src, o) {
  const pl = G.pl, st = G.st;
  if (G.famHalf) { G.famHalf = 0; famSt('saved', dmg * 0.5); dmg *= 0.5; }
  { const k = famTake(); famSt('saved', dmg * (1 - k)); dmg *= k; }
  if (pl.famShell > 0 && !o.raw) {
    const take = Math.min(pl.famShell, dmg); pl.famShell -= take; dmg -= take; famSt('saved', take);
    const b = famUnit('beetle'); if (b && src && !src.dead && !o.dot && famHasT(b.rec, 'b_spike', b)) { const S2 = src; famCall(() => playerHit(S2, 0.4 * famK(b.rec) * famHasT(b.rec, 'b_spike', b), { school: 'conjure', noProc: 1, minion: 1, fam: 1, by: b })); }
    if (pl.famShell <= 0.5) { pl.famShell = 0; ring(pl.x, pl.y, 1.4, '#e0b23c', 0.3); }
    if (dmg <= 0) { if (!o.dot) num(pl.x, pl.y, 'Shell', '#e0b23c'); return 0; }
  }
  if (!o.dot) for (const a of famAllies()) {
    const f = a.rec;
    if (f.kind === 'fox' && src && !src.dead && !o.aoe) { const S2 = src, ig = k => famCall(() => { if (!S2.dead) famSt('dealt', (S2.burnT > 0 ? 1 : 1.9) * playerHit(S2, FAM_TUNE.K.fox.ign * famK(f) * (a.half ? 0.5 : 1) * (k || 1), { school: 'conjure', noProc: 1, minion: 1, fam: 1, by: a, conv: 'fire' })); }); ig(1); if (!(a.igT > G.time)) { a.igT = G.time + 3; famSigFired(a, ig); } }
    if (famSyn(f, 'avenge') && dmg > st.maxHp * 0.1) a.sigT = 0;
  }
  return dmg;
}
// hurtPlayer, a blow that would kill: the Bone Cat, then the Bell That Rang Once. True: the hero lives.
function famRescue() {
  const pl = G.pl, st = G.st, F = P.fam;
  for (const a of famAllies()) {
    const f = a.rec;
    if (f.kind === 'cat' && ((F.cat | 0) < (famSyn(f, 'echo') ? 2 : 1))) {
      const k = (F.cat | 0) ? 0.5 : 1; F.cat = (F.cat | 0) + 1; f.h.saved++;
      pl.hp = st.maxHp * Math.min(60, famV(f, FAM_TUNE.K.cat.v, a)) / 100 * k; famSt('saved', pl.hp); pl.inv = Math.max(pl.inv, famHasT(f, 'k_nine', a) ? 2 * Math.min(1.5, famHasT(f, 'k_nine', a)) : 0.5);
      ring(pl.x, pl.y, 2.5, '#e8e0d0', 0.6); parts(pl.x, pl.y, 20, '#e8e0d0', 5); sfx('level'); num(a.x, a.y - 0.7, f.name, '#f3c98a');
      if (famFab(f, FAB.collar)) { const t = famNear(a, 3); if (t) famQuickBite(a, t, 1); }
      return true;
    }
  }
  const f = famOut();
  if (f && famFab(f, FAB.bell) && G.famBell !== G.floor && famAllies().length) {
    G.famBell = G.floor; f.h.saved++; pl.hp = 1; pl.inv = Math.max(pl.inv, 1);
    for (const e of G.ens) if (!e.dead && dist(e.x, e.y, pl.x, pl.y) < 9) e.stunT = Math.max(e.stunT, e.boss ? 1.5 : 3);
    sfx('bell'); ring(pl.x, pl.y, 7, '#e0b23c', 0.8); G.shake = 0.4; num(pl.x, pl.y - 0.8, f.name, '#f3c98a');
    return true;
  }
  return false;
}
// playerHit: the damage multiplier from the familiar (kindler, sorcery, reader) and the forced critical (spotter, shadow, the Hood)
function famHitM(e, o) {
  let m = 1; if (famOff() || !G.allies.length) return m; const f = famOut(); if (!f) return m;
  if (!o.minion && o.school && famHasT(f, 'f_kindle') && e.burnT > 0) m *= 1 + 0.1 * famHasT(f, 'f_kindle');
  if (!o.minion && o.school === 'sorcery' && e.famBit && famSyn(f, 'sorcery')) m *= 1.12;
  if (G.pl.famBless > G.time && !o.minion) m *= 1.1;
  if (!o.minion && !o.dot && !o.thorn && famSyn(f, 'spotter') && !e.famHero && famAllies().length) o.fcrit = 1;
  return m;
}
function famCritAdd(e, o) { if (o.minion || famOff()) return 0; const f = famOut(); if (!f || f.temper !== 'keen') return 0; const a = famAllies()[0]; return a && a.tgt === e ? 6 : 0; }
// after a blow of the hero's lands: the record for "keen", finish, finesse
function famAfterHit(e, o) {
  if (famOff() || o.minion || o.thorn || o.dot) return; const pl = G.pl; e.famHero = 1; pl.famLast = e;
  for (const a of famAllies()) {
    const f = a.rec;
    if (famSyn(f, 'finish') && !e.dead && e.hp < e.maxHp * 0.2 && !(a.finT > G.time) && dist(a.x, a.y, e.x, e.y) < 6) { a.finT = G.time + 1; const q = freeSpotNear(e.x, e.y, e.r + 0.3, e.r + 0.7); a.x = q[0]; a.y = q[1]; famQuickBite(a, e, 1.5); }
    if (o.crit && famSyn(f, 'finesse') && !(a.fnT > G.time)) { a.fnT = G.time + 0.5; const t = a.tgt && !a.tgt.dead ? a.tgt : e; if (dist(a.x, a.y, t.x, t.y) < 3) famQuickBite(a, t, 1); else a.cd = 0; }
  }
}
// damageEnemy: marked by the crow, armour cut by the rat
function famTaken(e) { let k = 1; if (e.famMark) k *= 1 + e.famMark / 100; if (e.famCut > G.time) k *= 1.1; return k; }
// hurtPlayer: the crow's Eye-pecker (marked foes miss one blow in five)
function famMiss(src) { return !!(src && src.famPeck && famR() < src.famPeck); }
function famAllyHurt(a, dmg, src) {
  const f = a.rec; if (!f) return dmg; if (src && !src.dead) famSt('soak', Math.min(dmg, a.hp));
  if (famSyn(f, 'cover') && famCovered()) return 0;
  if (src && !src.dead && famHasT(f, 'w_rime', a)) src.chillT = Math.max(src.chillT, 2.5);
  return dmg;
}
function famCovered() { const pl = G.pl; return (pl.ward > 0) || (pl.famShell > 0); }
// killEnemy: bloated poison, drake's bursting dead, the wolf's howl, the bell's toll, bosses in the history, accessory drops
function famKill(e, o) {
  if (famOff()) return; const pl = G.pl;
  for (const a of famAllies()) {
    const f = a.rec;
    if (e.famPois && famHasT(f, 't_bloat', a) && e.poisD > 0) { ring(e.x, e.y, 2, ELCOL.pois, 0.3); for (const t of G.ens) if (!t.dead && t !== e && dist(t.x, t.y, e.x, e.y) < 2) { t.poisD = Math.max(t.poisD, e.poisD); t.poisT = 4; t.famPois = 1; } }
    if (f.kind === 'drake' && e.burnT > 0 && dist(a.x, a.y, e.x, e.y) < 3.5) { const x = e.x, y = e.y, c = a.coeff * allyM() * 1.2; later(0.05, () => { ring(x, y, 1.6, ELCOL.fire, 0.3); sfx('boom'); famCall(() => aoe(x, y, 1.6, t => playerHit(t, c, { school: 'conjure', noProc: 1, minion: 1, fam: 1, conv: 'fire' }))); }); }
    if (famHasT(f, 'w_pack', a) && !o.minion) { const B = buffOn('haste'), t = 3 * Math.min(2, famHasT(f, 'w_pack', a)); if (!B || B.t < t) setBuff('haste', t); }
    if (famSyn(f, 'toll') && !a.half) { a.kills = (a.kills | 0) + 1; if (a.kills % 10 === 0) { sfx('bell'); ring(a.x, a.y, 3, '#e0b23c', 0.5); for (const t of G.ens) if (!t.dead && dist(t.x, t.y, a.x, a.y) < 3) t.stunT = Math.max(t.stunT, t.boss ? 0.5 : 1.5); } }
    if (e.boss && !G.rift && !a.half) f.h.boss++;
  }
  famAccKill(e);
}
// Roll: pounce, shadow, roller
function famRoll() {
  if (famOff()) return; const pl = G.pl;
  for (const a of famAllies()) {
    const f = a.rec;
    if (famSyn(f, 'pounce')) { const t = famNear(pl, 5); if (t) { const q = freeSpotNear(t.x, t.y, t.r + 0.3, t.r + 0.7); a.x = q[0]; a.y = q[1]; famQuickBite(a, t, 2.5); } }
    if (famSyn(f, 'shadow')) { a.hid = G.time + 3; a.shadowCrit = 1; }
    if (famHasT(f, 'b_roll', a) && pl.roll) { const dx = pl.roll.dx, dy = pl.roll.dy, x0 = a.x, y0 = a.y; for (let i = 0; i < 6; i++) moveEnt(a, dx * 0.45, dy * 0.45); const hit = new Set(); famCall(() => { for (const e of G.ens) { if (e.dead) continue; const t = ((e.x - x0) * dx + (e.y - y0) * dy); if (t < -0.3 || t > 3) continue; const px = x0 + dx * t, py = y0 + dy * t; if (dist(px, py, e.x, e.y) < e.r + 0.45 && !hit.has(e)) { hit.add(e); playerHit(e, 0.5 * famK(f) * famHasT(f, 'b_roll', a), { school: 'conjure', noProc: 1, minion: 1, fam: 1, by: a, kb: 0.4 }); } } }); }
  }
}
// lootDrop: one find in twenty is one grade better (never into a set: 3 stays the top a find is raised to)
function famLucky(rar) { if (famOff() || G.tut) return rar; const f = famOut(); if (!f || !famHasT(f, 'lucky') || rar >= 3) return rar; if (famR() < 0.05 * famHasT(f, 'lucky')) { G.famLuckyN = (G.famLuckyN | 0) + 1; return rar + 1; } return rar; }
// lootDrop: with the Bottomless Satchel worn, what the middle filter would hide (a Magic piece that is not an Upgrade) is salvaged even with the filter off
function famSatchelHides(it) { if (famOff() || G.tut || (S.filt | 0) || it.rar !== 1) return false; const f = famOut(); if (!f || !famFab(f, FAB.satchel) || !famAllies().length) return false; return verdict(it).k !== 'up'; }
// a flask drunk: the bell's taunt
function famFlaskDrunk() { for (const a of famAllies()) if (famSyn(a.rec, 'taunt')) { a.tauntT = G.time + 2; ring(a.x, a.y, 2, '#e0b23c', 0.3); sfx('bell'); } }
// a skill cast: conduit's charges, might's enrage, the owl's hoot spent
function famCast(id, R) {
  if (famOff()) return; const pl = G.pl, sk = SKILLS[id];
  if (pl.famHoot && pl.famHoot.used) { const H = pl.famHoot, k = H.k.shift(); H.n--; H.used = 0; if (pl.cds[id] > 0) pl.cds[id] *= 1 - H.v / 100 * k; if (H.n <= 0) pl.famHoot = null; }
  for (const a of famAllies()) {
    const f = a.rec;
    if (famSyn(f, 'might') && sk && sk.school === 'might') a.enr = G.time + 5;
    if (famSyn(f, 'conduit') && !a.half) { a.chg = (a.chg | 0) + 1; if (a.chg >= 5) { a.chg = 0; const el = { fireball: 'fire', meteor: 'fire', nova: 'cold', chain: 'light', knives: 'phys' }[id]; a.conduit = { school: sk ? sk.school : null, conv: el, c: (sk && sk.coeff ? sk.coeff : 2) / 3 }; a.cd = 0; } }
  }
}
// skillCost: the owl's hoot makes the next skill cost nothing (its cooldown is shortened in famCast)
function famFree(id) { const H = G.pl && G.pl.famHoot; if (!H || !(H.n > 0) || !famAllies().some(a => a.rec.kind === 'owl')) return false; return H.k[0] >= 1; }
function famHootUse() { const H = G.pl && G.pl.famHoot; if (H && H.n > 0) H.used = 1; }
function famHalfCost(id) { const H = G.pl && G.pl.famHoot; return H && H.n > 0 && H.k[0] < 1 ? H.k[0] : 0; }
// reading an echo: the reader synergy's blessing
function famRead() { const f = famOut(); if (!f || !famSyn(f, 'reader') || G.mode !== 'dungeon' || !G.pl) return; G.pl.famBless = G.time + 20; for (const a of famAllies()) a.enr = G.time + 20; toast(f.name + ': blessed for 20 seconds', '#f3c98a'); }
// the hero struck a sleeping foe? (o_hush keeps sleepers asleep until struck)
function famHush() { const f = famOut(); return !!(f && famHasT(f, 'o_hush') && famAllies().length); }

// ---- floors: arrival, leaving, the stray ----
// called at the top of startFloor: the floor being left by the stair counts for the bond and the dry count
function famLeave(nextF) {
  if (famOff() || !P || !P.fam || G.mode !== 'dungeon' || !G.map || G.rift || G.tut || !G.pl || G.pl.dead || nextF !== G.floor + 1) return;
  const F = P.fam, f = famOut();
  if (opened('fam')) { if (G.famStray) F.dry = 0; else F.dry = (F.dry | 0) + 1; }
  F.fedF = 0;
  if (f) {
    f.h.floors++; f.h.deep = Math.max(f.h.deep, G.floor); f.xp = (f.xp || 0) + 1;
    while (f.bond < FAM_BOND.max && f.xp >= FAM_TUNE.xpAt[f.bond + 1]) { f.bond++; toast(f.name + ': ' + FAM_BOND.names[f.bond] + ' (bond ' + f.bond + ')', '#f3c98a'); snd('f.bond'); }
    if (famHasT(f, 'r_key') && mulberry32(((F.seed | 0) ^ G.floor * 7349 ^ f.h.floors * 31) >>> 0)() < 0.08 * famHasT(f, 'r_key')) gainKey(1);
  }
}
// called in startFloor once the hero stands on the floor (after maxFloor is set and the floor is dressed)
function famFloor(f) {
  G.famStray = null; G.famDown = {}; G.famDownMsg = null; G.famPorter = 0; G.famRally = 0; G.famHalf = 0; G.famSyncT = 0;
  famRng = mulberry32(((P.fam ? P.fam.seed : 1) ^ f * 0x2F1 ^ (Date.now() & 0xffff)) >>> 0);
  if (famOff() || !P || !P.fam) return;
  const F = P.fam, fr = famOut(), m = G.map;
  if (fr && G.pl) { G.pl.famShell = 0; G.pl.famHoot = null; }
  if (G.rift || G.tut) return;
  // the rat's cache: one a floor while a rat walks
  if (fr && fr.kind === 'rat') { const q = famCacheSpot(); if (q) G.props.push({ k: 'famcache', x: q[0], y: q[1], nomark: 1 }); }
  if (famHasT(fr || { traits: [] }, 'nose') || (fr && famFab(fr, FAB.glass))) G.famNose = 1; else G.famNose = 0;
  if (fr && famFab(fr, FAB.glass)) { for (let i = 0; i < m.seen.length; i++) if (m.t[i]) m.seen[i] = 1; miniDirty = true; fogDirty = true; }
  famStrayPlace(f);
}
function famStrayRoll(f) {
  const F = P.fam, m = G.map;
  if (!opened('fam') || G.boss || f % 5 === 0 || F.fedF === f || !m || !m.start || !m.rooms.length) return null;
  const R = mulberry32(((F.seed | 0) ^ Math.imul(f, 0x9E3779B1) ^ Math.imul((F.n | 0) + 1, 0x85EBCA6B) ^ Math.imul((F.dry | 0) + 7, 0xC2B2AE35)) >>> 0);
  const first = (F.n | 0) === 0, sure = first || (F.dry | 0) >= 8;
  if (!(R() < 1 / 6) && !sure) return null;
  // kind by weight, Rare kinds doubled from floor 10, Fabled only from floor 12; never one the hero keeps in the same coat unless nothing else can be
  const pickKind = () => {
    if (first) { const c = KINDS_FAM.filter(k => FAM_KINDS[k].rar === 0); return c[Math.floor(R() * c.length)]; }
    const W = KINDS_FAM.map(k => { const r = FAM_KINDS[k].rar; if (r === 3 && f < 12) return 0; const n = KINDS_FAM.filter(q => FAM_KINDS[q].rar === r).length; return FAM_RARITY[r][1] / n * (r === 2 && f >= 10 ? 2 : 1); });
    let s = W.reduce((x, y) => x + y, 0), u = R() * s; for (let i = 0; i < W.length; i++) { u -= W[i]; if (u < 0) return KINDS_FAM[i]; } return KINDS_FAM[0];
  };
  // a kind with a coat the hero does not keep (up to 24 tries), then a coat among the ones not kept (the fourth 1 in 12 as always); nothing free: any
  const free = k => [0, 1, 2, 3].filter(c => !F.own.some(o => o.kind === k && o.coat === c));
  let kind = null; for (let i = 0; i < 24; i++) { const k = pickKind(); if (free(k).length) { kind = k; break; } } if (!kind) kind = pickKind();
  const fc = free(kind).length ? free(kind) : [0, 1, 2, 3], wt = fc.map(c => c === 3 ? 1 / 12 : 11 / 36), u = R() * wt.reduce((x, y) => x + y, 0);
  let coat = fc[fc.length - 1], acc0 = 0; for (let i = 0; i < fc.length; i++) { acc0 += wt[i]; if (u < acc0) { coat = fc[i]; break; } }
  const rec = famMake(kind, R, { since: f, coat });
  // where: a corner of a room, at least 6 tiles from the arrival point
  // the room corners far enough from the arrival point, from the tiles alone (so a reload, whose story props may differ, finds the same list); the one drawn,
  // or the next free one in order if something now stands there
  const sx = m.start.cx + 0.5, sy = m.start.cy + 0.5, rooms = m.rooms.filter(r => !r.boss), spots = [], open = (x, y) => m.t[Math.floor(y) * m.w + Math.floor(x)];
  for (const r of rooms) for (const [cx, cy] of [[r.x + 1, r.y + 1], [r.x + r.w - 2, r.y + 1], [r.x + 1, r.y + r.h - 2], [r.x + r.w - 2, r.y + r.h - 2]]) { const x = cx + 0.5, y = cy + 0.5; if (dist(x, y, sx, sy) >= 6.5 && open(x, y) && open(x - 0.6, y) && open(x + 0.6, y) && open(x, y - 0.6) && open(x, y + 0.6)) spots.push([x, y]); }
  if (!spots.length) return null;
  const i0 = Math.floor(R() * spots.length); let q = null;
  for (let j = 0; j < spots.length; j++) { const c = spots[(i0 + j) % spots.length]; if (freeAt(c[0], c[1], 0.3) && !G.props.some(p => dist(p.x, p.y, c[0], c[1]) < 1.3) && !(m.stairs && dist(m.stairs.x, m.stairs.y, c[0], c[1]) < 2)) { q = c; break; } }
  if (!q) return null;
  const acc = R() < 0.25 ? accMake(f + 1, R) : null;
  return { rec, x: q[0], y: q[1], acc };
}
function famStrayPlace(f) {
  const s = famStrayRoll(f); if (!s) return;
  const p = { k: 'stray', x: s.x, y: s.y, fam: s.rec, nomark: 1 }; G.props.push(p); G.famStray = p;
  if (s.acc) { const d = s.x < G.map.w / 2 ? 0.7 : -0.7; G.items.push({ k: 'acc', x: s.x + d, y: s.y, acc: s.acc, t: 1 }); }
}
function famStrayTick(p, dt) {
  const m = G.map; if (!p.seen && m.seen[Math.floor(p.y) * m.w + Math.floor(p.x)] && visAt(p.x, p.y)) { p.seen = 1; if (p.fam) sndFam(p.fam.kind, 'stray', p.x, p.y); }
  if (p.ask === 2 && dist(G.pl.x, G.pl.y, p.x, p.y) > 2) p.ask = 0;   // the full-camp card was closed: it asks again once the hero has stepped away
  if (UI.modal || p.ask) { p.hold = 0; return; }
  if (holdNear(p, dt, 1.25, 1.2)) { p.hold = 0; famFeed(p); }
}
function famFeed(p) {
  const F = P.fam;
  if (F.own.length >= FAM_MAX) { p.ask = 1; openModal('famfull', 0); return; }
  famJoin(p);
}
function famJoin(p) {
  const F = P.fam, f = p.fam; p.used = true; p.ask = 0;
  f.h.since = G.floor; F.own.push(f); F.n = (F.n | 0) + 1; F.dry = 0; F.fedF = G.floor;
  const walk = !famOut(); if (walk) F.out = f.id;
  toast(FAM_TXT.joined.replace('{name}', f.name), '#f3c98a', 5000); sndFam(f.kind, 'join'); parts(p.x, p.y, 14, '#f3c98a', 3);
  if (walk) { famSync(); const a = famAllies().find(a => a.rec === f); if (a) { a.x = p.x; a.y = p.y; } }
  saveLocal();
}

// ---- accessories ----
// a new accessory at item level il, from the stream R (rar: forced grade; else Uncommon 70, Rare 26, Fabled 4, Fabled only from floor 10)
function accMake(il, R, o) {
  o = o || {}; const ri = n => Math.floor(R() * n);
  let rar = o.rar; if (!rar) { const u = R() * 100; rar = u < 70 ? 1 : u < 96 ? 2 : 3; if (rar === 3 && (o.f || G.floor || 1) < 10) rar = 2; }
  let type, fab = null;
  if (rar === 3) { const ok = ACC_FABLED.map((x, i) => i).filter(i => !FAM_FAB_OUT[i]); fab = ok[ri(ok.length)]; type = ACC_FABLED[fab].type; } else type = Object.keys(ACC_TYPES)[ri(6)];
  const pool = Object.keys(ACC_LINES).filter(k => ACC_LINES[k][1].includes(type)), lines = [];
  const n = rar === 1 ? 1 : 2;
  for (let i = 0; i < n && pool.length; i++) { const k = pool.splice(ri(pool.length), 1)[0]; lines.push([k, accVal(k, il, rar, R)]); }
  let syn = null;
  if (rar === 3) syn = ACC_FABLED[fab].syn;
  else if (rar === 2) { const S2 = Object.keys(ACC_SYN).filter(s => ACC_SYN[s][1].includes(type) && !FAM_SYN_OUT[s]); syn = S2[ri(S2.length)] || null; }
  const nm = ACC_TYPES[type].names, ni = rar === 1 ? (il >= 12 ? 1 : 0) : (il >= 20 ? 3 : 2);
  const a = { id: 'a' + uid(), acc: type, rar, ilvl: il, lines, name: fab !== null ? ACC_FABLED[fab].name : nm[ni], tier: fab !== null ? 2 : [0, 1, 1, 2][ni] };
  if (syn) a.syn = syn; if (fab !== null) a.fab = fab;
  return a;
}
function accVal(k, il, rar, R) { return Math.max(1, Math.round(FAM_TUNE.line[k] * (1 + 0.025 * (il - 1)) * (rar === 3 ? 1.2 : 1) * (0.85 + R() * 0.3))); }
function accLine(L, f, a) { const v = Math.round(L[1] * (f && a && accFits(a, f) ? 1.25 : 1)); return ACC_LINES[L[0]][0].replace('{v}', v); }
function accSalvage(a) { return { scrap: [0, 2, 5, 10][a.rar] }; }
// a drop: elite 3%, chest 8%, floor boss 35% (the floor-5 boss's first fall: certain, Uncommon). On its own stream, after ordinary loot is decided.
function famAccRoll(x, y, p, o) {
  if (famOff() || !opened('fam') || G.tut || window.__noFamAcc) return null;
  const R = accR(), u = R(); if (!(o && o.sure) && !(u < (window.__famAccAll ? 1 : p))) return null;   // __famAccAll: tests (every roll drops)
  const a = accMake(G.floor + (o && o.boss ? 2 : 0), R, o); G.items.push({ k: 'acc', x: x + (R() - 0.5) * 0.8, y: y + (R() - 0.5) * 0.8, acc: a, t: 0 }); sfx('rare');
  (G.famAccN = G.famAccN || [0, 0, 0, 0])[a.rar]++;
  return a;
}
function famAccKill(e) {
  if (e.minion) return;
  if (e.boss && !G.rift) { const first = G.floor === 5 && !(P.fam.f5); if (first) P.fam.f5 = 1; famAccRoll(e.x, e.y, 0.35, first ? { sure: 1, rar: 1, boss: 1 } : { boss: 1 }); }
  else if (e.elite) famAccRoll(e.x, e.y, 0.03);
}
function famAccChest(p) { famAccRoll(p.x, p.y, 0.08); }
function famAccTake(g) {
  const F = P.fam;
  if (F.bag.length >= FAM_BAG) { g.gone = false; if (!(G.pl.fullT > 0)) { G.pl.fullT = 2.5; toast('The familiar bag is full', '#d8352f'); } return; }
  F.bag.push(g.acc); toast(accName(g.acc), ACC_RCOL[g.acc.rar]); snd('p.acc');
}
const ACC_RCOL = ['#c9c2b2', '#6f9bff', '#e0b23c', '#ff8b2b'], ACC_RNAME = ['', 'Uncommon', 'Rare', 'Fabled'];
function accName(a) { return a.name; }
// the trader's one accessory (Uncommon or Rare), new each restock
function famShopStock() { if (!opened('fam') || famOff()) { P.fam.shop = null; return; } const R = accR(); P.fam.shop = accMake(P.maxFloor, R, { rar: R() < 0.7 ? 1 : 2 }); }
function accPrice(a) { return Math.round((60 + a.ilvl * 12) * [0, 1, 2.6, 6][a.rar]); }
// wear, take off (at camp or paused); fits-well marked on the screen
function famWear(fid, aid, slot) {
  const F = P.fam, f = famById(fid), i = F.bag.findIndex(a => a.id === aid); if (!f || i < 0) return false;
  if (slot === 1 && f.bond < FAM_BOND.slot2) return false;
  const a = F.bag.splice(i, 1)[0]; if (f.acc[slot]) F.bag.push(f.acc[slot]); f.acc[slot] = a; famRefresh(); return true;
}
function famTakeOff(fid, slot) { const F = P.fam, f = famById(fid); if (!f || !f.acc[slot] || F.bag.length >= FAM_BAG) return false; F.bag.push(f.acc[slot]); f.acc[slot] = null; famRefresh(); return true; }
// what it wears or is changed to takes effect at once: the body on the floor is made again
function famRefresh() { if (G.mode !== 'dungeon') return; for (const a of G.allies) if (a.fam && !a.dead) { const r = a.rec, h = a.half, x = a.x, y = a.y, hp = a.hp / a.maxHp; a.dead = true; const n = famSpawn(r, h); n.x = x; n.y = y; n.hp = n.maxHp * hp; } G.allies = G.allies.filter(a => !a.dead); }
function famSetOut(id) { const F = P.fam; if (!famById(id)) return false; F.out = id; return true; }
function famRelease(id) { const F = P.fam, i = F.own.findIndex(f => f.id === id); if (i < 0) return false; const f = F.own[i]; for (const a of f.acc) if (a) { if (F.bag.length < FAM_BAG) F.bag.push(a); else addMats(accSalvage(a)); } F.own.splice(i, 1); if (F.out === id) F.out = F.own.length ? F.own[0].id : null; return true; }
// at camp: the cat wakes again, the bell is rung again; the familiar greets the hero once
function famCamp() { if (!P || !P.fam) return; P.fam.cat = 0; G.famBell = 0; G.famGreet = 1; if (P.fam.msg.length && typeof toast === 'function') { for (const m of P.fam.msg) toast(m, '#f3c98a', 8000); P.fam.msg = []; } }

// ---- drawing on the floor ----
const FAM_ACC_AT = {   // where an accessory sits on the body: fraction of the drawn height above the feet, and forward of the centre, by body and type
  quad: { collar: [0.55, 0.28], cape: [0.6, -0.05], lenses: [0.72, 0.36], bell: [0.48, 0.3], bags: [0.5, -0.05], charm: [0.5, 0.3] },
  bird: { collar: [0.62, 0.18], cape: [0.55, -0.12], lenses: [0.8, 0.2], bell: [0.5, 0.16], bags: [0.45, -0.1], charm: [0.55, 0.16] },
  low: { collar: [0.45, 0.32], cape: [0.55, 0], lenses: [0.62, 0.38], bell: [0.38, 0.32], bags: [0.6, 0], charm: [0.42, 0.3] },
};
// 3.16 (lead's fix): one point per body type left the item floating ahead of the face on the smaller and longer kinds (crow, wolf, drake, toad, beetle...).
// Each kind now has its own three points, set by eye on its idle frame facing both ways (test/fam15.py "dungeon" pictures): [up, forward] as fractions of the drawn
// height, from the feet and the centre. collar, bell, charm: the neck (bell and charm hang a little lower); cape, bags: the back; lenses: the eyes.
const FAM_ACC_PART = { collar: 'neck', bell: 'neck', charm: 'neck', cape: 'back', bags: 'back', lenses: 'head' }, FAM_ACC_HANG = { bell: 0.06, charm: 0.05 };
const FAM_ACC_KIND = {
  hound: { neck: [0.52, 0.2], back: [0.6, -0.05], head: [0.7, 0.28] },
  rat: { neck: [0.4, 0.16], back: [0.56, -0.02], head: [0.5, 0.24] },
  crow: { neck: [0.55, 0.02], back: [0.55, -0.12], head: [0.66, 0.06] },
  toad: { neck: [0.4, 0.04], back: [0.58, -0.08], head: [0.52, 0.06] },
  fox: { neck: [0.48, 0.08], back: [0.55, -0.1], head: [0.62, 0.12] },
  owl: { neck: [0.4, 0], back: [0.55, -0.12], head: [0.6, 0.04] },
  wolf: { neck: [0.4, -0.04], back: [0.46, -0.16], head: [0.52, 0.01] },
  cat: { neck: [0.48, 0.1], back: [0.55, -0.1], head: [0.6, 0.16] },
  beetle: { neck: [0.32, 0.1], back: [0.48, -0.08], head: [0.4, 0.16] },
  drake: { neck: [0.3, 0.12], back: [0.42, -0.05], head: [0.38, 0.22] },
};
const FAM_ACC_OFF = { };   // kind:type pairs where the overlay read wrong in the screenshots (left off)
function famAccPoint(kind, acc) {
  const K = FAM_ACC_KIND[kind], p = K && K[FAM_ACC_PART[acc]];
  return p ? [p[0] - (FAM_ACC_HANG[acc] || 0), p[1]] : (FAM_ACC_AT[FAM_KINDS[kind].body] || FAM_ACC_AT.quad)[acc];
}
function famDrawOver(a, sx, sy) {
  if (S.pixel || !a.rec) return; const f = a.rec, A = famAccs(f)[0]; if (!A || FAM_ACC_OFF[f.kind + ':' + A.acc]) return;
  const D = ALLY[a.kind], at0 = famAccPoint(f.kind, A.acc); if (!at0) return;
  const RW = typeof famAccRow === 'function' ? famAccRow(a, A.acc) : { k: [1, 1], flip: a.face < 0 }; if (!RW) return;   // 3.17: the new rows move the point or hide it
  // 3.17: art/fam17.py moved each frame to the centre of its cell (3.15's cut left every frame at its cell's left edge): the points set by eye on 3.15 move with the body
  const M = ANIM_SRC['fam_' + f.kind], sh = M && M.shx && animFor(D) ? M.shx / 128 * 1.7 * 128 / 120 / 0.95 : 0;
  const at = [at0[0] * RW.k[0], (at0[1] + sh) * RW.k[1]];
  // follow the body as the renderer draws it: the lunge, the flier's bob, the enraged and halved sizes
  const sc = D.scale * (a.enr > G.time ? 1.15 : 1) * (a.half ? 0.85 : 1), h = TS * sc * 0.95, sz = TS * sc * 0.36, fy = a.fly && animFor(D) ? -0.25 - Math.sin(G.time * 3 + a.bob) * 0.05 : 0;
  let ax = 0, ay = 0; if (a.lunge > 0) { const d = dist(a.x, a.y, a.lx, a.ly) || 1, k = Math.sin(a.lunge / 0.2 * 3.14) * 0.22; ax = (a.lx - a.x) / d * k; ay = (a.ly - a.y) / d * k; }
  const x = sx(a.x + ax * 0.6) + (RW.flip ? -1 : 1) * at[1] * h, y = sy(a.y + ay * 0.6 + 0.22 * sc + fy) - at[0] * h;
  atlasDraw('famacc', 'a_' + A.acc + '_' + A.tier, x - sz / 2, y - sz / 2, sz);
}
function famDrawHud() {
  const D = G.famDownMsg; if (!D || !(D.at > G.time) || G.mode !== 'dungeon') return;
  const s = Math.ceil(D.at - G.time), t = FAM_TXT.down.replace('{name}', D.name).replace('{s}', s);
  ctx.font = `${12 * DPR}px "PT Sans", sans-serif`; ctx.textAlign = 'center'; const w = ctx.measureText(t).width + 16 * DPR, y = VH - 172 * DPR;
  ctx.fillStyle = 'rgba(10,7,6,0.55)'; ctx.fillRect(VW / 2 - w / 2, y - 14 * DPR, w, 19 * DPR); ctx.fillStyle = '#d8c8a8'; ctx.fillText(t, VW / 2, y); ctx.textAlign = 'left';
}
function famDrawProp(p, drawSprX, sx, sy) {
  if (p.k === 'famcache') return;   // hidden: only the rat finds it
  const f = p.fam, D = ALLY['fam_' + f.kind], A = animFor(D), Q = poseReset(), tint = FAM_COAT_TINT[f.kind][f.coat] || null;
  const e = p._e || (p._e = { x: p.x, y: p.y, face: p.x < G.map.w / 2 ? -1 : 1, kind: 'fam_' + f.kind, bob: 0 });
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(sx(p.x), sy(p.y) + TS * 0.08, TS * 0.28, TS * 0.12, 0, 0, 6.283); ctx.fill();
  if (A) animDraw(e, A, true, Q, false, drawSprX, p.x, p.y + 0.22 * D.scale, D.scale, tint);
  else drawSprX(hd(D.spr, f.coat ? FAM_PIX_PAL[D.spr](tint) : D.pal, false, Math.floor(G.time * 2) & 1), p.x, p.y + 0.22 * D.scale, D.scale, e.face < 0, 0, Q);
  holdArc(p, sx(p.x), sy(p.y) - TS * 0.6, '#f3c98a');
  if (dist(G.pl.x, G.pl.y, p.x, p.y) < 2.2 && !(p.hold > 0)) { ctx.font = `${11 * DPR}px "PT Sans", sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(10,7,6,0.6)'; const t = FAM_TXT.strayHold, w = ctx.measureText(t).width + 10 * DPR; ctx.fillRect(sx(p.x) - w / 2, sy(p.y) - TS * 1.25 - 12 * DPR, w, 16 * DPR); ctx.fillStyle = '#f3c98a'; ctx.fillText(t, sx(p.x), sy(p.y) - TS * 1.25); ctx.textAlign = 'left'; }
}
function famDrawItem(g, drawSpr, sx, sy) {
  const a = g.acc, pop = g.t < 0.3 ? Math.sin(g.t / 0.3 * 3.14) * 0.5 : 0, bob = Math.sin(G.time * 4 + g.x * 3) * 0.05, X = sx(g.x), Y = sy(g.y);
  ctx.fillStyle = hexA(ACC_RCOL[a.rar], 0.25 + Math.sin(G.time * 3) * 0.08); ctx.beginPath(); ctx.ellipse(X, Y + TS * 0.12, TS * 0.32, TS * 0.13, 0, 0, 6.283); ctx.fill();
  const sz = TS * 0.62; if (!atlasDraw('famacc', 'a_' + a.acc + '_' + a.tier, X - sz / 2, Y - sz * 0.72 - (pop + bob) * TS, sz)) drawSpr(hd('amulet', { g: ACC_RCOL[a.rar] }), g.x, g.y + 0.2, 0.5, false, pop + bob);
}
// the minimap: the stray (once seen, pulsing like an unread echo), a nosed chest, crow-marked elites, omens and echoes for the Omen-reader, the best piece (appraise)
function famMini(dot, m, u) {
  if (famOff()) return; const f = famOut(), sn = (x, y) => m.seen[Math.floor(y) * m.w + Math.floor(x)];
  for (const p of G.props) {
    if (p.k === 'stray' && !p.used && p.seen) dot(p.x, p.y, Math.sin(G.time * 5) > 0 ? '#f3c98a' : '#9a7a50', u * 1.1);
    if (!f || p.used) continue;
    if (G.famNose && (p.k === 'chest' || (p.k === 'famcache' && f.kind === 'rat')) && !sn(p.x, p.y) && dist(p.x, p.y, G.pl.x, G.pl.y) < 14 * (famHasT(f, 'nose') ? 1 + 0.5 * (famHasT(f, 'nose') - 1) : 1)) dot(p.x, p.y, '#e0b23c', u * 0.8);
    if (famHasT(f, 'c_omen') && famAllies().length && !sn(p.x, p.y) && (p.k === 'echo' || (STORY_PROP && STORY_PROP[p.k] && p.k !== 'plate' && !p.nomark))) dot(p.x, p.y, MINI_COL[p.k] || '#9fd8ff', u * 0.8);
  }
  if (!f || !famAllies().length) return;
  for (const e of G.ens) if (!e.dead && e.famMark) dot(e.x, e.y, '#cfc8e8', u * 1.1);
  if (famSyn(f, 'appraise')) { let b = null; for (const g of G.items) if (g.k === 'item' && (!b || g.item.rar > b.item.rar || (g.item.rar === b.item.rar && g.item.ilvl > b.item.ilvl))) b = g; if (b) dot(b.x, b.y, Math.sin(G.time * 6) > 0 ? RAR[b.item.rar].col : '#ffffff', u * 1.2); }
}
// Everything the familiar does from the game's hooks runs on its own stream: its sparks, sounds and rolls never move the world's draws
// (so loot with and without a familiar's accessory drop is the same piece for piece; see test/fam15.py "ordinary loot identical").
for (const nm of ['famTick', 'famGuard', 'famBlow', 'famRescue', 'famKill', 'famRoll', 'famCast', 'famAccRoll', 'famAccTake', 'famAllyDown', 'famFloor', 'famJoin', 'famLeave', 'famAfterHit', 'famFlaskDrunk', 'famRead', 'famQuickBite']) {
  const f0 = globalThis[nm]; globalThis[nm] = function () { const a = arguments; return famCall(() => f0.apply(null, a)); };
}
