/* ============ 3.17 Familiars at camp and in the field: the logic. Words in 01i-fambond.js; the camp drawing, the action row and the screens in 05c-fambond.js. ============ */
// Field: a kind whose animation sheet has 48 frames (art/fam17.py: sheet W = frames 16-31, sheet F = frames 32-47; the manifest entry has ext: 1) walks in eight
// directions, alternates its second attack with the first, and plays its defend row when its guard, shell, rescue or dodge fires and for a moment when struck.
// A kind without them (the beetle and the drake until sheets 201-204 are cut) keeps the side walk and the first attack, and shows its hit frame as its defend.
// All of it is drawing only: it reads the state the fight already keeps and sets a few drawing marks (a.defAt, a._b); no damage, timing or random draw changes.
// Camp: P.fam.bd = { v: visits counted (arrivals from a descent), did: {pet, play, treat, praise} this visit, xp: bond xp given this visit, mood: {id: 'happy'|'sulking'},
//   hap: id whose Happy mood speeds its signature on this descent's first floor (hn floors seen), sv: {id: times saved when the descent began}, ln: {line key: visit shown},
//   lv: visit of the last camp line, cur: {v, t} the camp line shown this visit }. Old saves get defaults. Own random stream (famBondR); nothing here draws on the world's.

/* ---- field ---- */
function famExt(A) { const M = A && A.M; return !!(M && M.ext && M.acts.w_s && A.f.length >= 48); }
const FAM_ROWS = [null, ['w_se', 0], ['w_s', 0], ['w_se', 1], null, ['w_ne', 1], ['w_n', 0], ['w_ne', 0]];   // by eight-way sector (0 east, 2 south, 6 north): row and mirrored
// drawing state of a familiar's body: its eight-way facing (with the hero's hysteresis), which attack is drawn, when it was last struck
function famFace8(a) {
  const t = G.time, b = a._b || (a._b = { px: a.x, py: a.y, t, f8: undefined, f8t: -9, fa: 0, mv: -9, n: 0, l0: 0, hit: -9, fl: 0 });
  const dt = Math.max(0, Math.min(0.1, t - b.t)); b.t = t;
  const dx = a.x - b.px, dy = a.y - b.py, dd = Math.hypot(dx, dy); b.px = a.x; b.py = a.y;
  if (dd > 0.004 && dd < 1) {
    b.mv = t; const ang = Math.atan2(dy, dx);
    if (b.f8 === undefined) b.fa = ang; else { let d = ang - b.fa; d = Math.atan2(Math.sin(d), Math.cos(d)); b.fa += d * (1 - Math.exp(-Math.max(dt, 1 / 120) / FACE_TAU)); b.fa = Math.atan2(Math.sin(b.fa), Math.cos(b.fa)); }
    const s = ((Math.round(b.fa / (Math.PI / 4)) % 8) + 8) % 8;
    if (b.f8 === undefined) { b.f8 = s; b.f8t = t; }
    else if (s !== b.f8) { let off = b.fa - b.f8 * Math.PI / 4; off = Math.abs(Math.atan2(Math.sin(off), Math.cos(off))); if (off > Math.PI / 8 + FACE_HYST && t - b.f8t >= FACE_HOLD) { b.f8 = s; b.f8t = t; } }
  }
  if ((a.lunge || 0) > b.l0 + 0.1) b.n++; b.l0 = a.lunge || 0;   // each new strike flips which attack is drawn
  if (a.flash > 0 && !b.fl) b.hit = t; b.fl = a.flash > 0 ? 1 : 0;
  return b;
}
// the defend row: its guard, the shell, the rescue, a dodge (the hero's roll, a foe's pecked miss) — a drawing mark only
function famDefend(a) { if (a) a.defAt = G.time; }
function famDefendAll() { if (G.allies) for (const a of G.allies) if (a.fam && !a.dead) a.defAt = G.time; }
const FAM_DEF_T = 0.5, FAM_HIT_T = 0.22;
// as animDraw (04c-anim.js), with the familiar's rows laid over the frame animPick chose
function famAnimDraw(e, A, still, Q, white, drawSprX, x, y, sc, tint) {
  const F = animPick(e, A, still), M = A.M.acts, b = famFace8(e), t = G.time, ext = famExt(A);
  let flip = e.face < 0, row = null;
  const def = t - (e.defAt === undefined ? -9 : e.defAt), hit = t - b.hit;
  if (F.act === 'attack') {
    if (ext && (b.n & 1) && M.attack) { const fr = M.attack[0], k = fr.indexOf(F.i); if (k >= 0) { F.i = M.atk2[0][Math.min(k, M.atk2[0].length - 1)]; const kj = F.j >= 0 ? fr.indexOf(F.j) : -1; F.j = kj >= 0 ? M.atk2[0][Math.min(kj, 3)] : -1; row = 'atk2'; } }
  } else if (def >= 0 && def < FAM_DEF_T && !(e.freezeT > 0) && !e.ice) {
    const fr = ext ? M.def[0] : M.hit[0]; F.i = fr[Math.min(fr.length - 1, Math.floor(def / FAM_DEF_T * fr.length))]; F.j = -1; F.act = 'def'; row = ext ? 'def' : 'hit';
  } else if (hit >= 0 && hit < FAM_HIT_T && !(e.freezeT > 0) && !e.ice) {
    F.i = ext ? M.def[0][2] : M.hit[0][0]; F.j = -1; F.act = 'def'; row = ext ? 'def' : 'hit';
  } else if (ext && F.act === 'walk' && b.f8 !== undefined) {
    const R = FAM_ROWS[b.f8];
    if (R && M[R[0]]) { const fr = M[R[0]][0], ph = e._a ? e._a.ph : 0; F.i = fr[Math.floor((((ph % 1) + 1) % 1) * fr.length) % fr.length]; F.j = -1; flip = !!R[1]; row = R[0]; }
  }
  e._fr = row; e._ffl = flip;
  Q.r *= 0.3; Q.sx = 1 + (Q.sx - 1) * 0.45; Q.sy = 1 + (Q.sy - 1) * 0.45; if (!A.M.fly) Q.lift *= 0.4;
  if (F.act === 'idle' && !(e.freezeT > 0) && !e.ice && !white && sightOn() && e._a) Q.sy *= 1 + 0.01 * (1 + Math.sin(G.time * 2.1 + e._a.id * 2.7));
  if (e.kbAt !== undefined && sightOn()) { const p = (G.time - e.kbAt) / 0.12; if (p >= 0 && p < 1) { const k = 1 - p, o = 0.1 * k * k * (3 - 2 * k); x += e.kbx * o; y += e.kby * o; } }
  const ga = ctx.globalAlpha, c0 = animFrame(A, F.i, tint, white);
  if (F.j >= 0 && !white) { ctx.globalAlpha = ga * (1 - F.k * 0.55); drawSprX(c0, x, y, sc, flip, 0, Q); ctx.globalAlpha = ga * F.k; drawSprX(animFrame(A, F.j, tint, false), x, y, sc, flip, 0, Q); ctx.globalAlpha = ga; }
  else drawSprX(c0, x, y, sc, flip, 0, Q);
  if (tint === ICE_T && !white) { const r = iceRim(c0); if (r) { ctx.globalAlpha = ga * (e.thawT > 0 ? 0.4 : 0.85); drawSprX(r, x, y, sc, flip, 0, Q); ctx.globalAlpha = ga; } }
}
// the accessory on the new rows: [height k, forward k, shown]; the side point (FAM_ACC_KIND) scaled; null = hidden on that row (it cannot sit right)
const FAM_ACC_ROW = {
  w_s: { neck: [1.05, 0], head: [1.1, 0], back: null },      // toward: on the chest and the face; the back is behind it
  w_n: { neck: null, head: null, back: [1.0, 0] },           // away: only the back shows
  w_se: { neck: [1, 0.55], head: [1.05, 0.6], back: [1, 0.4] },
  w_ne: { neck: [1, 0.45], head: null, back: [1, 0.25] },
  atk2: null, def: null, hit: null,
};
function famAccRow(a, acc) {
  const R = a._fr; if (!R) return { k: [1, 1], flip: a.face < 0 };
  const T = FAM_ACC_ROW[R]; if (!T) return null; const p = T[FAM_ACC_PART[acc]]; if (!p) return null;
  return { k: p, flip: !!a._ffl };
}

/* ---- state ---- */
function famBondDefaults() {
  if (!P || !P.fam) return;
  const B = P.fam.bd = Object.assign({ v: 0, did: {}, xp: 0, mood: {}, hap: null, hn: 0, sv: {}, ln: {}, lv: -9, cur: null }, P.fam.bd && typeof P.fam.bd === 'object' ? P.fam.bd : {});
  for (const k of ['did', 'mood', 'sv', 'ln']) if (!B[k] || typeof B[k] !== 'object' || Array.isArray(B[k])) B[k] = {};
  B.v = B.v | 0; B.xp = +B.xp || 0; if (B.cur && (typeof B.cur !== 'object' || typeof B.cur.t !== 'string')) B.cur = null;
  for (const id in B.mood) if (!FAM_MOOD[B.mood[id]]) delete B.mood[id];
}
function famBd() { if (!P || !P.fam) return null; if (!P.fam.bd) famBondDefaults(); return P.fam.bd; }
function famMood(f) { const B = famBd(); return (f && B && B.mood[f.id]) || 'content'; }
// Happy: the signature 5% sooner on the next descent's first floor (famCd)
function famMoodCd(f) { const B = P && P.fam && P.fam.bd; return B && B.hap && f && B.hap === f.id && G.mode === 'dungeon' && !G.tut ? 0.95 : 1; }
let famBondRng = null;
function famBondR() { if (!famBondRng) famBondRng = mulberry32((((P && P.fam && P.fam.seed) | 0) ^ 0xB0D17 ^ (Date.now() & 0xfffff)) >>> 0); return famBondRng(); }
// a descent begins: Happy carries onto its first floor; the times each familiar has saved you are noted (praise after a save)
function famBondDescend() {
  const B = famBd(); if (!B) return; const f = famOut();
  B.hap = f && B.mood[f.id] === 'happy' ? f.id : null; B.hn = 0; B.sv = {};
  for (const g of P.fam.own) B.sv[g.id] = g.h.saved | 0;
}
// each floor of the descent: the second one ends the Happy mood (it is Content after the first floor)
function famBondFloor() {
  const B = P && P.fam && P.fam.bd; if (!B || !B.hap) return;
  B.hn = (B.hn | 0) + 1; if (B.hn > 1) famBondHappyEnd();
}
function famBondHappyEnd() { const B = famBd(); if (!B || !B.hap) return; if (B.mood[B.hap] === 'happy') delete B.mood[B.hap]; B.hap = null; B.hn = 0; }
// arriving at camp: a new visit only when coming up from a descent (a reload at camp is the same visit)
let famBondCame = false;
function famBondArrive() {
  const B = famBd(); if (!B) return;
  if (B.hap) famBondHappyEnd();
  if (famBondCame) { B.v++; B.did = {}; B.xp = 0; if (B.cur && B.cur.v !== B.v) B.cur = null; }
  famBondRng = null; famCampReset();
}

/* ---- the five things to do with it ---- */
const FAM_ACT_XP = { pet: 0.05, play: 0.12, treat: 0.15, praise: 0.18 }, FAM_VISIT_XP = 0.5;   // bond xp; one floor walked together is 1, so a whole visit is at most half a floor
const FAM_ACT_POSE = { pet: ['mood', 0], play: ['rest', 2], praise: ['mood', 1], scold: ['mood', 2], treat: ['rest', 3] };   // delighted, play bow, proud, ashamed, eating
const FAM_ACT_FALL = { pet: ['idle', 0], play: ['attack', 1], praise: ['idle', 0], scold: ['idle', 0], treat: ['idle', 0] };   // a kind without sheet F
// a tenth of what a floor at the hero's deepest pays (kills, chests and the odd elite: about 150 + 100 x floor gold, read off dropGold's numbers), in fives
function famTreatCost() { const f = Math.max(1, (P && P.maxFloor) | 0); return Math.max(10, Math.round((15 + 10 * f) / 5) * 5); }
function famSaved(f) { const B = famBd(); return !!(f && B && B.sv[f.id] !== undefined && (f.h.saved | 0) > B.sv[f.id]); }
function famXpGive(f, xp) {
  if (!(xp > 0)) return 0; f.xp = (f.xp || 0) + xp;
  while (f.bond < FAM_BOND.max && f.xp >= FAM_TUNE.xpAt[f.bond + 1]) { f.bond++; if (typeof toast === 'function') toast(f.name + ': ' + FAM_BOND.names[f.bond] + ' (bond ' + f.bond + ')', '#f3c98a'); snd('f.bond'); }
  return xp;
}
// one action: what it says, what it gives. Returns { act, line, pose, pleased, xp, cost, once, noGold, saved } or null
function famDo(act) {
  const f = famOut(), B = famBd(); if (!f || !B || G.mode !== 'camp' || !FAM_ACT_NAMES[act]) return null;
  const nm = s => String(s).split('{name}').join(f.name);
  const r = { act, line: nm(FAM_ACT[f.kind][act]), pose: act, pleased: act !== 'scold', xp: 0, cost: 0 };
  let xp = 0;
  if (act === 'pet') { if (!B.did.pet) { B.did.pet = 1; xp = FAM_ACT_XP.pet; } if (B.mood[f.id] === 'sulking') delete B.mood[f.id]; }
  else if (act === 'play') { if (B.did.play) return Object.assign(r, { once: 1, line: nm(FAM_BOND_TXT.once), pose: null, pleased: false }); B.did.play = 1; xp = FAM_ACT_XP.play; B.mood[f.id] = 'happy'; r.puff = 1; }
  else if (act === 'treat') {
    if (B.did.treat) return Object.assign(r, { once: 1, line: nm(FAM_BOND_TXT.once), pose: null, pleased: false });
    const c = famTreatCost(); if (P.gold < c) return Object.assign(r, { noGold: 1, line: nm(FAM_BOND_TXT.noGold), pose: null, pleased: false });
    P.gold -= c; r.cost = c; B.did.treat = 1; xp = FAM_ACT_XP.treat; B.mood[f.id] = 'happy';
  }
  else if (act === 'praise') { if (famSaved(f) && !B.did.praise) { B.did.praise = 1; xp = FAM_ACT_XP.praise; r.saved = nm(FAM_BOND_TXT.saved); B.sv[f.id] = f.h.saved | 0; } }
  else if (act === 'scold') { B.mood[f.id] = 'sulking'; r.pleased = false; }
  xp = Math.max(0, Math.min(xp, FAM_VISIT_XP - B.xp)); B.xp += xp; r.xp = famXpGive(f, xp);
  if (typeof logEv === 'function') try { logEv('fam_' + act); } catch (e) { /* the play log is optional */ }
  return r;
}

/* ---- the camp routine: a small walk round the camp floor, as data, stepped by famCampStep(dt) (the drawing is in 05c-fambond.js) ----
   All places are % of the painting: x of 100 across, y of 100 down. Feet on the floor; a perch is a floor point (its depth: size and drawing order) and a lift above it. */
// the lit floor the familiar may stand on (outer edge) and what it may not (the fire pit, where the people stand): the test walks every kind for an hour against this
const FAM_FLOOR = [[20, 35.5], [30.5, 35.5], [33, 40.5], [58.5, 40.5], [60, 38.4], [64.6, 38.4], [65, 43], [72, 43], [72.5, 53], [71.5, 70], [72.5, 78], [60, 78], [30, 77.5], [22, 78], [21.5, 64], [24, 55.5], [12, 55.5], [11, 47], [20, 46]];
const FAM_FLOOR_NOT = [[50.8, 47.5, 10, 5], [64, 63, 2.8, 1.4], [47, 61, 3.5, 1.8], [7, 52, 3, 1.5], [71, 44, 2.5, 1.2]];   // ellipses: centre x, y, half width, half height
function famOnFloor(x, y) {
  let ins = false; const Pg = FAM_FLOOR;
  for (let i = 0, j = Pg.length - 1; i < Pg.length; j = i++) { const [xi, yi] = Pg[i], [xj, yj] = Pg[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins; }
  if (!ins) return false;
  for (const [cx, cy, rx, ry] of FAM_FLOOR_NOT) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1) return false;
  return true;
}
// the paths: waypoints on the floor and the straight walks between them (each one stays on the floor: tested)
const FAM_NODE = { b1: [64.8, 68.5], h1: [57, 61.8], l1: [51, 64], l2: [41.5, 63.4], s1: [33, 62.4], s2: [25.5, 60.5], c1: [25.5, 53], c2: [27.5, 47.5], r1: [70.3, 61], r2: [69.3, 51.5] };
const FAM_EDGE = [['bed', 'b1'], ['b1', 'h1'], ['b1', 'r1'], ['h1', 'l1'], ['l1', 'l2'], ['l2', 's1'], ['s1', 's2'], ['s2', 'c1'], ['c1', 'c2'], ['r1', 'r2']];
// the places (FAM_CAMP's "where"): [x, y, lift, approach node]; lift > 0 is a perch (the sitting pose at that height: a shoulder, a post, a crate)
const FAM_PLACE = {
  fire: [53.8, 57.2, 0, 'h1'], hero: [58.5, 65.5, 0, 'h1'], lucky: [40.8, 62.6, 0, 'l2'], stash: [23.5, 60.2, 0, 's2'], stair: [23.7, 76.4, 0, 's2'],
  dagna: [15.8, 53.2, 0, 'c1'], pack: [36.2, 46.6, 0, 'c2'], forge: [27.6, 39.6, 0, 'c2'], stall: [61.8, 39.8, 0, 'r2'], merrow: [62.6, 40.2, 0, 'r2'], lectern: [70.6, 66.5, 0, 'r1'],
};
// by kind: where a place is for it when it differs (a perch, a nest), and the pose it takes there: sit, sniff, play, eat (sheet F row 3)
const FAM_PLACE_K = {
  hound: { stall: ['sit'], stash: ['sniff'], fire: ['sit'] },
  rat: { stall: ['sniff', [88.6, 46.2, 9.8, 'r2']], lucky: ['sit', [50.6, 62.4, 3.6, 'l1']], pack: ['sniff'] },
  crow: { merrow: ['sit', [73.6, 44.2, 13.6, 'r2']], lectern: ['sniff', [80, 66.5, 7.2, 'r1']], lucky: ['play', [50.8, 62.4, 3.4, 'l1']] },
  toad: { fire: ['sit'], stair: ['sit'], dagna: ['eat', [14.6, 53.4, 0, 'c1']] },
  fox: { forge: ['sit', [23.2, 36, 2.4, 'c2']], fire: ['sit'], pack: ['play'] },
  owl: { lectern: ['sit', [79.5, 66.5, 7, 'r1']], dagna: ['sit', [10.2, 46.4, 11.8, 'c1']], merrow: ['sit', [64.7, 36.5, 11.2, 'r2']] },
  wolf: { pack: ['play'], stair: ['sit'], dagna: ['eat'] },
  cat: { lucky: ['sit', [52.4, 62.6, 0, 'l1']], stash: ['sit', [14.5, 62, 8.6, 's2']], fire: ['sit', [55.6, 56.4, 0, 'h1']] },
  beetle: { forge: ['sit'], stall: ['play'], stair: ['sniff'] },
  drake: { forge: ['sit', [23.2, 36, 2.4, 'c2']], fire: ['sit'], merrow: ['sniff'] },
};
// how the kind gets about: speed (% of the scene's width a second at the hero's depth), stride (% a walk cycle), how (walk, hop, fly)
const FAM_GAIT = { hound: [8, 9, 'walk'], rat: [9, 5, 'walk'], crow: [11, 6, 'fly'], toad: [6, 5, 'hop'], fox: [8, 8, 'walk'], owl: [9, 7, 'fly'], wolf: [7.5, 8, 'walk'], cat: [6.5, 7, 'walk'], beetle: [3.6, 4, 'walk'], drake: [6, 7, 'walk'] };
const FAM_CAMP_K = 0.85;   // its size at camp: the dungeon's size beside the hero (sc x 1.181 of a standing person's height, see 05c), a little smaller so it fits the crowded floor
const FAM_SLEEP = [9, 14], FAM_NAP = [26, 50], FAM_STAY = [7, 13];   // first sleep on arrival, later naps, a stay at a place (seconds, own stream)
function famCampPlaces(kind) {
  const out = [], seen = {};
  for (const L of (FAM_CAMP[kind] || [])) { const w = L[0]; if (seen[w] || !FAM_PLACE[w]) continue; seen[w] = 1; const K = (FAM_PLACE_K[kind] || {})[w] || ['sit']; const p = K[1] || FAM_PLACE[w]; out.push({ w, x: p[0], y: p[1], lift: p[2] || 0, via: p[3], pose: K[0], line: L[1] }); }
  return out;
}
function famBedAt(kind) { const A = typeof FAM_REST_AT !== 'undefined' && FAM_REST_AT[kind]; return A ? [A[0], A[1]] : [66.8, 75.5]; }
function famNodeAt(kind, n) { return n === 'bed' ? famBedAt(kind) : FAM_NODE[n]; }
// the shortest walk between two nodes (a handful of nodes: plain Dijkstra)
function famRoute(kind, a, b) {
  const dist = { [a]: 0 }, prev = {}, todo = new Set(['bed', ...Object.keys(FAM_NODE)]);
  const len = (p, q) => { const P1 = famNodeAt(kind, p), P2 = famNodeAt(kind, q); return Math.hypot(P1[0] - P2[0], (P1[1] - P2[1]) * 0.944); };
  while (todo.size) {
    let u = null; for (const n of todo) if (dist[n] !== undefined && (u === null || dist[n] < dist[u])) u = n;
    if (u === null) break; todo.delete(u); if (u === b) break;
    for (const [p, q] of FAM_EDGE) { const v = p === u ? q : q === u ? p : null; if (!v || !todo.has(v)) continue; const d = dist[u] + len(u, v); if (dist[v] === undefined || d < dist[v]) { dist[v] = d; prev[v] = u; } }
  }
  const path = [b]; let c = b; while (c !== a && prev[c]) { c = prev[c]; path.unshift(c); }
  return path[0] === a ? path : [a, b];
}
// the routine's state (not saved: a camp visit starts asleep on its bed)
const FC = { kind: null, id: null, ph: 'sleep', t: 0, dur: 10, x: 0, y: 0, lift: 0, pts: [], pi: 0, plan: [], at: null, node: 'bed', face: 1, sec: 0, ph8: 0, pose: null, act: null, actT: 0, hold: 0, ext: false, n: 0, hopT: 0, t0: 0 };
function famCampReset() { FC.kind = null; FC.id = null; }
function famCampStill() { return (typeof fireStill === 'function' && fireStill()) || (typeof fireShown === 'function' && fireShown() && fireState() === 'coals'); }
function famCampInit(f) {
  const b = famBedAt(f.kind);
  Object.assign(FC, { kind: f.kind, id: f.id, ph: 'sleep', t: 0, dur: FAM_SLEEP[0] + famBondR() * (FAM_SLEEP[1] - FAM_SLEEP[0]), x: b[0], y: b[1], lift: 0, pts: [], pi: 0, plan: [], at: null, node: 'bed', face: -1, sec: 4, ph8: 0, pose: null, act: null, hold: 0, n: 0, hopT: 0 });
  const A = typeof ANIM_SRC !== 'undefined' && ANIM_SRC['fam_' + f.kind]; FC.ext = !!(A && A.ext && A.acts.w_s);
}
// plan a round: two of its places in a random order, then home
function famCampRound() {
  const L = famCampPlaces(FC.kind); const pick = L.slice();
  for (let i = pick.length - 1; i > 0; i--) { const j = Math.floor(famBondR() * (i + 1)); [pick[i], pick[j]] = [pick[j], pick[i]]; }
  FC.plan = pick.slice(0, Math.min(2, pick.length)).concat([{ w: 'bed' }]);
}
// walk from where it is to a place: back to its approach node, along the graph, out to the place
function famCampGo(to) {
  const k = FC.kind, from = FC.at, pts = [];
  const node0 = from && from.w !== 'bed' ? from.via : 'bed', node1 = to.w === 'bed' ? 'bed' : to.via;
  if (from && from.w !== 'bed') pts.push([...famNodeAt(k, node0), 0]);
  for (const n of famRoute(k, node0, node1).slice(1)) pts.push([...famNodeAt(k, n), 0]);
  if (to.w !== 'bed') pts.push([to.x, to.y, to.lift || 0]);
  FC.pts = pts.length ? pts : [[FC.x, FC.y, 0]]; FC.pi = 0; FC.ph = 'walk'; FC.t = 0; FC.to = to; FC.liftFrom = FC.lift; FC.wd = 0; FC.hopT = 0;
}
// a moment of standing still between things (the waking yawn, the settling)
function famCampPose(ph, dur, pose) { FC.ph = ph; FC.t = 0; FC.dur = dur; FC.pose = pose; }
function famCampLineAt(to) {
  const B = famBd(); if (!B || !to || !to.line || B.lv === B.v || (B.cur && B.cur.v === B.v)) return false;
  const key = FC.kind + ':' + to.w; if (B.ln[key] !== undefined && B.v - B.ln[key] <= 6) return false;   // not again for 6 visits
  if (famBondR() > 0.4) return false;   // now and then
  const f = famById(FC.id); B.cur = { v: B.v, id: FC.id, t: to.line.split('{name}').join(f ? f.name : '') }; B.ln[key] = B.v; B.lv = B.v; return true;
}
let famCampLineNew = 0;
// one step of the routine; dt in seconds. Returns true while it moves (the drawing then wants every frame)
function famCampStep(dt) {
  const f = famOut(); if (!f) return false;
  if (FC.id !== f.id || FC.kind !== f.kind) famCampInit(f);
  if (famCampStill() && FC.ph !== 'sleep') { const b = famBedAt(f.kind); Object.assign(FC, { ph: 'sleep', t: 0, dur: 1e9, x: b[0], y: b[1], lift: 0, at: null, act: null, hold: 0 }); }
  if (FC.act) { FC.actT -= dt; if (FC.actT <= 0) FC.act = null; return false; }
  if (FC.hold) return false;
  FC.t += dt;
  if (FC.ph === 'sleep') { if (famCampStill()) { FC.t = 0; return false; } if (FC.t >= FC.dur) { famCampRound(); famCampPose('wake', 1.3, ['mood', 3]); } return false; }
  if (FC.ph === 'wake') { if (FC.t >= FC.dur) famCampGo(FC.plan.shift()); return false; }
  if (FC.ph === 'settle') { if (FC.t >= FC.dur) { FC.ph = 'sleep'; FC.t = 0; FC.dur = FAM_NAP[0] + famBondR() * (FAM_NAP[1] - FAM_NAP[0]); FC.lift = 0; } return false; }
  if (FC.ph === 'stay') {
    // a stay: its pose, and now and then the sitting pose for a breath (a sniff and a look round)
    if (FC.t >= FC.dur) { if (!FC.plan.length) famCampRound(); famCampGo(FC.plan.shift()); }
    return false;
  }
  if (FC.ph === 'walk') {
    const G0 = FAM_GAIT[FC.kind] || FAM_GAIT.hound, k = FC.kind, scale = famCampStand(FC.y) / famCampStand(60);
    let left = G0[0] * scale * dt, moved = 0;
    if (G0[2] === 'hop') { FC.hopT += dt; if (FC.hopT % 0.8 > 0.36) left = 0; else left *= 2.2; }
    while (left > 1e-6 && FC.pi < FC.pts.length) {
      const q = FC.pts[FC.pi], dx = q[0] - FC.x, dy = (q[1] - FC.y) * 0.944, d = Math.hypot(dx, dy);
      if (d < 1e-4) { FC.pi++; continue; }
      const s = Math.min(d, left); FC.x += dx / d * s; FC.y += dy / 0.944 / d * s; left -= s; moved += s;
      if (Math.abs(dx) > 0.05) FC.face = dx < 0 ? -1 : 1;
      FC.sec = ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) % 8) + 8) % 8;
      if (s >= d) FC.pi++;
    }
    FC.ph8 += moved / (G0[1] * scale);
    // a perch: it rises onto it over the last stretch (a hop or a flight) and comes down off one over the first; a flier cruises a little above the floor
    FC.wd += moved;
    const last = FC.pts[FC.pts.length - 1], dl = Math.hypot(last[0] - FC.x, (last[1] - FC.y) * 0.944), tl = last[2] || 0, ease = u => u * u * (3 - 2 * u);
    let L = (FC.liftFrom || 0) * (1 - ease(Math.min(1, FC.wd / 5))) + tl * (1 - ease(Math.min(1, dl / 5)));
    if (G0[2] === 'fly') L = Math.max(L, 6 * Math.min(ease(Math.min(1, FC.wd / 3)), ease(Math.min(1, dl / 3))));
    FC.lift = L;
    FC.hopY = G0[2] === 'hop' && left === 0 ? 0 : G0[2] === 'hop' ? Math.sin(Math.min(1, (FC.hopT % 0.8) / 0.36) * Math.PI) * 1.6 : 0;
    if (FC.pi >= FC.pts.length) {
      const to = FC.to; FC.at = to; FC.lift = to.lift || 0; FC.hopY = 0;
      if (to.w === 'bed') { FC.face = -1; famCampPose('settle', 1.4, ['mood', 3]); }
      else { famCampPose('stay', FAM_STAY[0] + famBondR() * (FAM_STAY[1] - FAM_STAY[0]), ['rest', { sit: 0, sniff: 1, play: 2, eat: 3 }[to.pose] || 0]); if (famCampLineAt(to)) famCampLineNew = 1; }
      return false;
    }
    return true;
  }
  return false;
}
function famCampStand(y) { return typeof campStand === 'function' ? campStand(y) : 0.04 + 0.3 * y / 100; }
// which frame it shows now (0-47), and whether it is mirrored: from its phase, the rows it has, and what it does
function famCampFrame() {
  const M = typeof ANIM_SRC !== 'undefined' && ANIM_SRC['fam_' + FC.kind]; if (!M) return { i: 0, flip: false };
  const A = M.acts, ext = FC.ext, pick = p => { if (!p) return null; if (ext && A[p[0]]) return A[p[0]][0][p[1]]; return null; };
  if (FC.act) { const p = ext ? FAM_ACT_POSE[FC.act] : FAM_ACT_FALL[FC.act]; const i = FC.act === 'none' ? A.idle[0][0] : ext ? A[p[0]][0][p[1]] : A[p[0]][0][Math.min(p[1], A[p[0]][0].length - 1)]; return { i, flip: FC.face < 0 }; }
  if (FC.ph === 'walk' && !FC.hold) {
    const R = ext ? FAM_ROWS[FC.sec] : null, fr = R ? A[R[0]][0] : A.walk[0], fly = (FAM_GAIT[FC.kind] || [])[2] === 'fly';
    const ph = fly ? FC.t * 2 : FC.ph8; const i = fr[Math.floor((((ph % 1) + 1) % 1) * fr.length) % fr.length];
    return { i, flip: R ? !!R[1] : FC.face < 0 };
  }
  if (FC.ph === 'stay' || FC.ph === 'wake' || FC.ph === 'settle') {
    const p = FC.pose, i = pick(p);
    if (i !== null) { if (FC.ph === 'stay' && p[1] !== 0 && (FC.t % 5) > 3.6) return { i: A.rest[0][0], flip: FC.face < 0 }; return { i, flip: FC.face < 0 }; }
    return { i: A.idle[0][Math.floor(FC.t / 0.42) % A.idle[0].length], flip: FC.face < 0 };
  }
  return { i: A.idle[0][0], flip: FC.face < 0 };
}
// an action chosen: it turns to you and holds the pose about 2 s
function famCampAct(act, ok) { FC.act = ok ? act : 'none'; FC.actT = 2; FC.hold = 0; if (FC.ph === 'sleep') { FC.ph = 'stay'; FC.t = 0; FC.dur = 4; FC.pose = ['rest', 0]; FC.at = { w: 'bed' }; } }

/* ---- hooks ---- */
{ const _d = famDefaults; famDefaults = function () { const r = _d.apply(this, arguments); famBondDefaults(); return r; }; }
{ const _r = rcStart; rcStart = function () { const r = _r.apply(this, arguments); try { famBondDescend(); } catch (e) { /* optional */ } return r; }; }
{ const _f = famFloor; famFloor = function () { const r = _f.apply(this, arguments); try { if (!G.tut && !G.rift) famBondFloor(); } catch (e) { /* optional */ } return r; }; }
{ const _c = famCamp; famCamp = function () { const r = _c.apply(this, arguments); try { famBondArrive(); } catch (e) { /* optional */ } famBondCame = false; return r; }; }
{ const _e = enterCamp; enterCamp = function () { famBondCame = G.mode === 'dungeon' || G.mode === 'dead'; return _e.apply(this, arguments); }; }
// the defend row's moments (drawing marks only; the wrapped hooks keep running on the familiar's own stream)
{ const _g = famGuard; famGuard = function (amount, el, src, o) { const r = _g.apply(this, arguments); if (r) famDefend(famUnit('hound')); return r; }; }
{ const _r = famRescue; famRescue = function () { const r = _r.apply(this, arguments); if (r) famDefendAll(); return r; }; }
{ const _o = famRoll; famRoll = function () { const r = _o.apply(this, arguments); famDefendAll(); return r; }; }
{ const _m = famMiss; famMiss = function (src) { const r = _m.apply(this, arguments); if (r) famDefend(famUnit('crow')); return r; }; }
try { Object.defineProperty(window, '__famCamp', { get: () => FC, configurable: true }); } catch (e) { /* tests only */ }
