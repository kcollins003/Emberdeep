/* ============ STORY LOGIC: echoes, sparks, omen floors, the finale ============ */

/* ---- saved state ---- */
// e: echoes found by floor · o: omens (1 seen, 2 goal met) · s: sparks held · b: boss answers · c: chapter cards shown
// nw: Chronicle entries not yet read · fin: the Last Lantern has been beaten · end: the ending chosen · dl: floors of recent deaths
function storyDefaults() {
  const d = P.story = Object.assign({ e: {}, o: {}, s: {}, b: {}, c: {}, nw: {}, fin: 0, won: 0, end: null, intro: 0, dl: [], ur: {}, hw: {}, lastHw: null, since: {}, bet: null, betDay: '', betN: 0 }, P.story);
  // 3.9 Voices: unread notes, the Hollow's lines heard, camp visits (a save from before has none of these; P.v stays 5)
  for (const k of ['ur', 'hw', 'since']) if (!d[k] || typeof d[k] !== 'object') d[k] = {};
  d.cv = Object.assign({ n: 0, seen: {}, last: null, cur: null, ctx: null, away: 0, res: null }, d.cv && typeof d.cv === 'object' ? d.cv : {});
  if (!d.cv.seen || typeof d.cv.seen !== 'object') d.cv.seen = {};
  if (d.bet && (typeof d.bet !== 'object' || !d.bet.t)) d.bet = null;
  // a hero who is already past a zone boss must have slain it: the spark and the answer are theirs
  for (const f of [5, 10, 15, 20]) if (P.maxFloor > f && !d.b[f]) { d.b[f] = 1; d.s['b' + f] = 1; d.nw['b' + f] = 1; }
  presenceDefaults();   // 3.10
  companyDefaults();   // 3.11
  meantDefaults();   // 3.12
  campDefaults();   // 3.13
  famDefaults();   // 3.15: P.fam, and the companion off-hands become familiars
  urClean();   // 3.13.2: marks that cannot be opened (an old save's stuck "1 unread") are dropped
}
function sparkCount() { return P && P.story ? Object.keys(P.story.s).length : 0; }
function storyNew() { return !!(P && P.story && P.story.nw && Object.keys(P.story.nw).some(nwLive)); }   // 3.13.2: only a dot the Chronicle can clear
// permanent bonuses from sparks and from the ending chosen
function storyMult() {
  const s = P && P.story; if (!s) return { d: 1, l: 1, r: 0 };
  const n = 1 + sparkCount() / 100 + (rollDone() ? 0.02 : 0);   // 3.11: the Ninth Lantern, the size of two sparks
  return { d: n * (s.end === 'carry' || s.end === 'kindle' ? 1.1 : 1), l: n * (s.end === 'keep' || s.end === 'kindle' ? 1.1 : 1), r: s.end === 'keep' ? 5 : 0 };
}
function sparkGain(id, x, y) {
  const s = P.story; if (s.s[id]) return false;
  s.s[id] = 1; s.nw.sparks = 1;
  if (G.pl && G.mode === 'dungeon') { const px = x === undefined ? G.pl.x : x, py = y === undefined ? G.pl.y : y; ring(px, py, 2.6, '#ffb060', 0.7); parts(px, py, 26, '#ffd27a', 6); }
  sfx('spark'); toast('A spark of the First Flame · ' + sparkCount() + ' of ' + SPARK_MAX, '#ffb060', 6500);
  recalc(); hudDirty(); saveLocal();
  return true;
}
function storyDeath() { const s = P.story; if (!s || G.rift) return; s.dl.unshift(G.floor); s.dl = s.dl.slice(0, 9); }

/* ---- the lore card: a few lines shown over the dungeon without stopping it ---- */
let loreT = 0, loreNext = null;
function showLore(kick, title, text, ms, next, face) {
  const el = $('lore'); if (!el) return; const fp = face ? facePic(face, 64) : '';
  el.classList.toggle('hasface', !!fp);
  el.innerHTML = `${fp}<small>${esc(kick)}</small><b>${esc(title)}</b><p>${esc(text)}</p>${next ? '<i>Tap for the rule of this floor</i>' : ''}`;
  el.hidden = false; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  const b = Math.round(el.getBoundingClientRect().bottom); UI.loreB = b;
  document.body.classList.add('loreon'); document.body.style.setProperty('--loreb', (b + (G.boss || G.mini ? 76 : 36)) + 'px');
  if (typeof bannerReflow === 'function') bannerReflow(); loreNext = next || null; clearTimeout(loreT); loreT = setTimeout(() => hideLore(), ms || 11000);
}
// drop = true also forgets any card queued behind this one (leaving the floor, dying)
function hideLore(drop) {
  clearTimeout(loreT); const el = $('lore'), nx = loreNext; loreNext = null;
  if (el) el.hidden = true; UI.loreB = 0; document.body.classList.remove('loreon');
  if (nx && !drop) nx();
}
// The charge is told once per hero, and not at all to a new hero on a device that has already heard it.
function chargeDue() {
  const s = P.story; if (!s || s.intro) return false;
  let heard = false; try { heard = localStorage.getItem('emberdeep.charge') === '1'; } catch (e) { heard = false; }
  if (heard) { s.intro = 1; return false; }
  return true;
}

/* ---- helpers ---- */
// a free tile in a room, off the centre lines that corridors run along
function storySpot(r, clear) {
  const m = G.map, c = clear || 1.2;
  for (let i = 0; i < 60; i++) {
    const x = r.x + rint(1, r.w - 2), y = r.y + rint(1, r.h - 2);
    if (i < 45 && (x === r.cx || x === r.cx + 1 || y === r.cy || y === r.cy + 1)) continue;
    const px = x + 0.5, py = y + 0.5;
    if (G.props.some(p => dist(p.x, p.y, px, py) < c) || G.haz.some(h => dist(h.x, h.y, px, py) < Math.max(1.2, c - 0.6)) || (m.stairs && dist(m.stairs.x, m.stairs.y, px, py) < Math.max(1.6, c - 0.4))) continue;
    return { x: px, y: py };
  }
  return { x: r.x + 1.5, y: r.y + 1.5 };
}
function storyReveal(x, y, r) {
  const m = G.map;
  for (let yy = Math.floor(y - r); yy <= y + r; yy++) for (let xx = Math.floor(x - r); xx <= x + r; xx++) {
    if (xx < 1 || yy < 1 || xx >= m.w - 1 || yy >= m.h - 1 || dist(xx + 0.5, yy + 0.5, x, y) > r) continue;
    const i = yy * m.w + xx; if (!m.t[i] || !los(x, y, xx + 0.5, yy + 0.5)) continue;
    m.seen[i] = 1; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const j = i + dx + dy * m.w; if (!m.t[j]) m.seen[j] = 1; }
  }
  miniDirty = true; fogDirty = true;
}
// standing beside something for a moment is a deliberate act; walking past it is not
function holdNear(p, dt, r, need) {
  if (dist(G.pl.x, G.pl.y, p.x, p.y) < r) p.hold = (p.hold || 0) + dt; else p.hold = Math.max(0, (p.hold || 0) - dt * 2);
  p.need = need; return p.hold >= need;
}
function shuffled(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rint(0, i), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function omenIs(id) { return !!G.omen && G.omen.id === id; }
function onPlate(x, y) { for (const p of G.props) if (p.k === 'plate' && dist(x, y, p.x, p.y) < p.r) return true; return false; }

/* ---- arriving on a floor ---- */
function storyFloor(f) {
  const m = G.map, s = P.story, others = m.rooms.filter(r => r !== m.start && !r.boss);
  G.urF = f; G.floorSecs = 0; if (f > P.maxFloor) sinceGet().newDeep = 1; betFloor(f);
  if (ECHOES[f] && !s.e[f] && others.length) { const pool = others.filter(r => r !== m.end), q = storySpot(pick(pool.length ? pool : others), 1.4); G.props.push({ k: 'echo', x: q.x, y: q.y, f }); }
  const ch = Math.min(4, Math.floor((f - 1) / 5));
  if (f <= LAST_FLOOR && (f - 1) % 5 === 0 && !s.c[ch]) { s.c[ch] = 1; const C = CHAPTERS[ch]; toast('Chapter ' + C.n + ' · ' + C.q, '#f3c98a', 8000); }   // 3.9: the chapter's question as a long line, never a card
  // below the Flame the old omens come round again, one every third floor; only the first ten hold sparks
  const again = !OMENS[f] && f > LAST_FLOOR && f % 3 === 0 && f % 5 !== 0, of = again ? OMEN_FLOORS[(Math.floor(f / 3) - Math.floor(f / 15)) % OMEN_FLOORS.length] : f, D = OMENS[of];
  if (D) {
    const o = G.omen = { id: D.id, f, def: D, n: 0, need: 1, again, key: 'o' + of }, first = !again && !s.o[f];
    if (first) { s.o[f] = 1; s.nw['o' + f] = 1; urMark('o' + f); }
    OM[D.id].setup(o, m, others);
    // 3.9: the rule in one line, tappable for the whole card; the first time a hero meets this omen the card opens by itself, paused
    later(first ? 0.4 : 2.6, () => { if (G.mode === 'dungeon' && G.omen === o) hookToast((typeof OMEN_SHORT !== 'undefined' && OMEN_SHORT[of]) || D.rule, null, 'o' + of, '#ffd9a0'); });   // after the floor's banner, not under it
    if (first) readAuto(['o' + f]);
  }
  if (f === LAST_FLOOR) finaleSetup(m);
  yaSetup(f);   // 3.10: her light ahead, on some floors from 16 to 24
  companyFloor(f);   // 3.11: the Company's tokens and one scrap, on their own random stream
  worldFloor(f);   // 3.12: the still ones, a slate below the Flame, the darker floor's line
}
function storyLeave() { if (G.coOrrin) companyBossEnd(G.coOrrin); G.coOrrin = null; meantLeave(); urLeave(); G.ya = null; G.read1 = null; G.omen = null; G.fin = null; G.visR = 0; G.tflow = 1; G.flowCap = 22; hideLore(true); }

/* ---- every frame ---- */
function storyUpdate(dt) {
  const pl = G.pl; if (!pl || pl.dead) return;
  G.floorSecs = (G.floorSecs || 0) + dt;
  for (const p of G.props) if (p.k === 'echo' && !p.used && dist(pl.x, pl.y, p.x, p.y) < 0.8) echoFind(p);
  presUpdate(dt);   // 3.10: the light ahead, its note, the marks on the floor
  // the first echo ever opens itself, once, to teach the reader: but only when nothing is coming at the hero
  if (G.read1 && !UI.modal && !G.ens.some(e => !e.dead && e.aggro && !e.sleep && !e.ice && dist(e.x, e.y, pl.x, pl.y) < 9)) { const k = G.read1; G.read1 = null; try { localStorage.setItem('emberdeep.read1', '1'); } catch (e) { /* optional */ } readAuto([k]); }
  const o = G.omen; if (o) { OM[o.id].update(o, dt); hollowFell(); }
  if (G.fin) finaleUpdate(dt);
}
function echoFind(p) {
  const f = p.f, E = ECHOES[f], s = P.story; p.used = true; if (!E) return;
  if (!s.e[f]) { s.e[f] = 1; s.nw['e' + f] = 1; urMark('e' + f); sinceGet().echoes.push(f); rcAdd('ech'); }
  ring(p.x, p.y, 1.6, '#9fd8ff', 0.6); parts(p.x, p.y, 14, '#eaf6ff', 4); sfx('lore');
  // 3.9 the Quiet Read: no card, a line in the corner; tap it to read
  hookToast((typeof ECHO_HOOKS !== 'undefined' && ECHO_HOOKS[f]) || E[0], ECHO_FACE[f], 'e' + f);
  let r1 = false; try { r1 = localStorage.getItem('emberdeep.read1') === '1'; } catch (e) { r1 = true; }
  if (!r1) G.read1 = 'e' + f;
  if (Object.keys(s.e).length >= ECHO_COUNT) sparkGain('tale', p.x, p.y);
  hudDirty(); saveLocal();
}
// an omen's goal is met: the spark (once), a line of lore, and a chest for the trouble
function omenDone(o, x, y) {
  o.done = true; if (!o.again) { P.story.o[o.f] = 2; sinceGet().omen = 1; }
  const got = !o.again && sparkGain('o' + o.f, x, y);
  banner(o.def.name, got ? 'The spark here is yours' : 'Done again, and still worth doing');
  if (got) later(1.2, () => { if (G.mode === 'dungeon' && G.omen === o) hookToast(o.def.done, null, 'o' + o.f, '#ffd27a'); });
  const q = freeSpotNear(x, y, 1, 1.9); G.props.push({ k: 'chest', x: q[0], y: q[1], vault: 1 });
  saveLocal();
}
function omenWake(e, chain) {
  if (!e.sleep) return; e.sleep = false; e.aggro = true; num(e.x, e.y - e.r - 0.3, '!', '#ffd27a');
  if (chain) { const x = e.x, y = e.y; later(0.3, () => { for (const t of G.ens) if (t.sleep && !t.dead && dist(t.x, t.y, x, y) < 2.4) omenWake(t, false); }); }
}
function omenEgg(e, dt, d) {
  const pl = G.pl;
  if (d < 2.1 && los(e.x, e.y, pl.x, pl.y)) {
    e.hatchT = (e.hatchT || 0) + dt / 1.5; if (Math.sin(e.hatchT * 40) > 0) e.flash = 0.03;   // a second and a half from first footstep to hatching
    if (e.hatchT >= 1) {
      e.dead = true; parts(e.x, e.y, 12, '#b8c070', 4); sfx('growl'); num(e.x, e.y - 0.4, 'Hatched', '#ff5a4a');
      for (let i = 0; i < 3; i++) { const q = freeSpotNear(e.x, e.y, 0.7, 1.7), c = spawnEnemy('hatchling', q[0], q[1], e.f, 0); c.aggro = true; c.mcd = 0.5 + i * 0.25; }
      for (const n of G.ens) if (n.egg && !n.dead && n !== e && dist(n.x, n.y, e.x, e.y) < 3.2) n.hatchT = Math.max(n.hatchT || 0, 0.45);   // the clutches beside it start to stir
    }
  } else if (e.hatchT > 0) e.hatchT = Math.max(0, e.hatchT - dt * 0.5);
}
function omenBreath(o) {
  const pl = G.pl, st = G.st; o.flash = 0.5; G.shake = Math.max(G.shake, 0.5); sfx('boom'); ring(pl.x, pl.y, 9, '#ff8a3a', 0.6);
  for (const e of G.ens.slice()) {
    if (e.dead || e.boss || e.fixed || dist(e.x, e.y, pl.x, pl.y) > 11 || onPlate(e.x, e.y)) continue;
    // the forge does not care what it feeds on: a monster's own resistance to fire is no help
    const dmg = e.maxHp * (e.elite ? 0.2 : 0.4); e.hp -= dmg; e.flash = 0.15; num(e.x, e.y - e.r, Math.round(dmg), ELCOL.fire);
    if (e.hp <= 0) { killEnemy(e, {}); o.n++; }
  }
  for (const a of G.allies) if (!a.dead && !a.inv && !onPlate(a.x, a.y)) hurtAlly(a, a.maxHp * 0.3);
  // part of the breath is plain heat that gear cannot turn, so the plates matter to every hero
  if (!pl.dead && !pl.leap && !onPlate(pl.x, pl.y)) hurtPlayer(st.maxHp * 0.2, 'fire', null, { aoe: 1, raw: st.maxHp * 0.15, by: 'the breath of the forge' });
  if (o.n >= o.need && !o.done && !pl.dead) omenDone(o, pl.x, pl.y);
}

/* ---- 3.14: the bell floor asks first. Ringing by hand and ringing from the card are the same act ---- */
function bellRing(o) {
  const b = o.bell; if (o.rung) return;
  o.rung = true; b.used = true; b.hold = 0; b.rungAt = G.time; G.flowCap = 999; o.mf = 100; let n = 0;
  for (const e of G.ens) { if (e.dead) continue; e.sleep = false; e.aggro = true; e.hunt = true; e.woke = true; e.spd *= 1.1; n++; }
  o.left = n; updateVis(true); sfx('bell'); G.shake = 0.5; ring(b.x, b.y, 7, '#e0b23c', 0.9);
  banner('The bell tolls', 'Every sleeper on this floor is coming');
}
// On arrival, after the zone card (and the omen's own rule, the first time), the choice card; the world is held from arrival until it is answered.
function bellAsk() {
  const o = G.omen; if (!o || o.id !== 'bell' || !o.ask) return false;
  if (o.ask === 1 && !UI.modal && $('panel').hidden && !FL.card && !G.zcPend) { o.ask = 2; openModal('bell'); }
  return true;
}
function bellModalHTML() {
  const o = G.omen, spark = o && !o.again && !(P.story.s && P.story.s['o' + o.f]);
  return `<h4>The Waking Bell</h4><p class="notip">Everything on this floor sleeps. The bell rope hangs within reach.</p><div class="bellask">`
    + `<button type="button" class="btn go" data-act="bellring">Ring the bell<small>Wake them all. They come to you. Loot is richer while it tolls, and when the last of them falls there is a chest${spark ? ' and the spark of this floor' : ''}.</small></button>`
    + `<button type="button" class="btn" data-act="bellleave">Leave it<small>Go quietly. It can still be rung.</small></button></div>`;
}
function bellAnswer(ring) { const o = G.omen; if (o && o.id === 'bell' && o.ask) { o.ask = 0; if (ring) bellRing(o); } }

/* ---- the ten omens ---- */
const OM = {
  // floor 2: the floor is dark until its braziers are lit
  vigil: {
    setup(o, m, others) { const rooms = shuffled(others).slice(0, 6); o.need = rooms.length || 1; for (const r of rooms) { const q = storySpot(r, 1.4); G.props.push({ k: 'brazier', x: q.x, y: q.y }); } G.visR = 4.2; },
    update(o) {
      const pl = G.pl;
      for (const p of G.props) {
        if (p.k !== 'brazier' || p.lit || dist(pl.x, pl.y, p.x, p.y) > 0.95) continue;
        p.lit = p.used = true; o.n++; G.visR = o.n >= o.need ? 0 : 4.2 + 3.8 * o.n / o.need; storyReveal(p.x, p.y, 5.5); updateVis(true);
        ring(p.x, p.y, 3, '#ffb060', 0.6); parts(p.x, p.y, 16, '#ffd27a', 5); sfx('spark'); toast('A brazier catches · ' + o.n + ' of ' + o.need, '#ffb060');
        if (o.n >= o.need && !o.done) {
          for (const e of G.ens.slice()) { if (e.dead || e.boss) continue; e.stunT = Math.max(e.stunT, 3); e.hp -= e.maxHp * 0.3; e.flash = 0.2; if (e.hp <= 0) killEnemy(e, {}); }
          omenDone(o, p.x, p.y);
        }
      }
    },
    chip(o) { return [o.done ? 'The Vigil is kept' : 'The Vigil · ' + o.n + ' of ' + o.need + ' braziers lit', o.n / o.need, '#ffb060']; },
  },
  // floor 4: everything sleeps; the bell wakes the whole floor at once
  bell: {
    setup(o, m, others) {
      for (const e of G.ens) e.sleep = true;
      const mid = others.filter(r => r !== m.end), cx = m.w / 2, cy = m.h / 2, r = (mid.length ? mid : others).slice().sort((a, b) => dist(a.cx, a.cy, cx, cy) - dist(b.cx, b.cy, cx, cy))[0] || m.end;
      const q = storySpot(r, 1.8); o.bell = { k: 'bell', x: q.x, y: q.y }; G.props.push(o.bell); o.left = 0;
      o.ask = 1;   // 3.14: the choice card on arrival (bellAsk), once per visit
    },
    update(o, dt) {
      const b = o.bell;
      if (!o.rung) {
        if (!holdNear(b, dt, 1.1, 1.2)) return;
        bellRing(o);
      } else if (!o.done) {
        o.left = 0; for (const e of G.ens) if (e.woke && !e.dead) o.left++;
        if (!o.left) { G.flowCap = 22; o.mf = 0; omenDone(o, b.x, b.y); }
      }
    },
    chip(o) { return o.done ? ['The dead lie down again', 1, '#b9b3a5'] : o.rung ? ['The bell tolls · ' + o.left + ' still coming', 1, '#d8352f'] : ['All sleep. Tread softly, or ring the bell', 0, '#b9b3a5']; },
  },
  // floor 7: three dead companions walk with you until you lay them to rest
  camp: {
    setup(o, m, others) {
      const pl = G.pl, defs = { tam: { coeff: 0.45, taunt: 1 }, wren: { coeff: 0.5, ranged: 1 }, odo: { coeff: 0.7 } };
      const rooms = shuffled(others.filter(r => r !== m.end)); o.need = 3; let i = 0;
      for (const who in defs) {
        const q = freeSpotNear(pl.x, pl.y, 0.9, 1.9); summonAlly(who, q[0], q[1], Object.assign({ omen: 1, inv: 1, who }, defs[who]));
        const s = storySpot(rooms.length ? rooms[i++ % rooms.length] : m.end, 1.8); G.props.push({ k: 'remains', x: s.x, y: s.y, who });
      }
      G.props.push({ k: 'campfire', x: pl.x + 1.2, y: pl.y - 0.9, used: true });
    },
    update(o, dt) {
      for (const p of G.props) {
        if (p.k !== 'remains' || p.used) continue;
        if (!holdNear(p, dt, 1.05, 1)) continue;
        p.used = true; o.n++; const g = G.allies.find(a => a.who === p.who && !a.dead);
        if (g) { g.dead = true; parts(g.x, g.y, 16, '#9fe0d0', 4); ring(g.x, g.y, 1.2, '#9fe0d0', 0.6); }
        sfx('lore'); urMark('c' + p.who); rollRest(p.who); hookToast(COMPANY[p.who][0], p.who, 'c' + p.who, '#9fe0d0');
        if (o.n >= o.need && !o.done) omenDone(o, p.x, p.y);
      }
    },
    chip(o) { return [o.done ? 'The Company is at rest' : 'The Last Camp · ' + o.n + ' of 3 laid to rest', o.n / 3, '#9fe0d0']; },
  },
  // floor 9: egg clutches hatch at a footstep unless they are broken first
  hatch: {
    setup(o, m, others) {
      o.need = 10; const pl = G.pl;
      G.ens = G.ens.filter(e => e.elite || e.key === 'hoarder' || chance(0.6));
      let n = 0;
      for (let k = 0; k < 300 && n < 18; k++) {
        const r = pick(others.length ? others : m.rooms), x = r.x + rnd(0.8, r.w - 0.8), y = r.y + rnd(0.8, r.h - 0.8);
        if (dist(x, y, pl.x, pl.y) < 4 || (m.stairs && dist(x, y, m.stairs.x, m.stairs.y) < 1.5) || G.ens.some(e => e.egg && dist(e.x, e.y, x, y) < 1.7)) continue;
        const e = spawnEnemy('egg', x, y, o.f, 0); e.egg = e.fixed = e.minion = true; e.aggro = true; n++;
      }
      o.need = Math.min(6, Math.max(1, n - 6));
    },
    update() { },
    chip(o) { return [o.done ? 'The nest is broken' : 'The Hatchery · ' + Math.min(o.n, o.need) + ' of ' + o.need + ' clutches broken', o.n / o.need, '#8fdc4a']; },
  },
  // floor 12: a frozen army; your warmth wakes friend and foe alike
  host: {
    setup(o, m, others) {
      for (const e of G.ens) { e.ice = true; e.aggro = false; }
      const pl = G.pl, spots = [];
      for (let i = 0; i < 2; i++) { const q = freeSpotNear(pl.x, pl.y, 2.6, 3.4); spots.push({ x: q[0], y: q[1] }); }
      const rooms = shuffled(others); for (let i = 0; i < 5 && rooms.length; i++) spots.push(storySpot(rooms[i % rooms.length], 1.5));
      o.need = spots.length; for (const q of spots) G.props.push({ k: 'statue', x: q.x, y: q.y });
    },
    update(o, dt) {
      const pl = G.pl;
      for (const e of G.ens) {
        if (!e.ice || e.dead || dist(e.x, e.y, pl.x, pl.y) > 2.7 || !los(e.x, e.y, pl.x, pl.y)) continue;
        e.thawT = (e.thawT || 0) + dt; if (e.thawT < 0.6) continue;
        e.ice = false; e.aggro = true; e.stunT = Math.max(e.stunT, 0.45); parts(e.x, e.y, 10, '#bfe8ff', 4); sfx('ice');
      }
      for (const p of G.props) {
        if (p.k !== 'statue' || p.used || dist(pl.x, pl.y, p.x, p.y) > 2.2 || !los(pl.x, pl.y, p.x, p.y)) continue;
        p.used = true; o.n++; summonAlly('keeper', p.x, p.y, { omen: 1, coeff: 0.5, hpM: 0.8 }); num(p.x, p.y - 0.7, 'A Keeper wakes', '#bfe8ff'); sfx('ice');
        if (o.n >= o.need && !o.done) omenDone(o, p.x, p.y);
      }
    },
    chip(o) { return [o.done ? 'The whole host marches' : 'The Stilled Host · ' + o.n + ' of ' + o.need + ' Keepers woken', o.n / o.need, '#bfe8ff']; },
  },
  // floor 14: time moves only when you do
  hour: {
    setup(o, m, others) {
      G.haz = G.haz.filter(h => h.k !== 'spike');
      const far = others.filter(r => r !== m.end).sort((a, b) => dist(b.cx, b.cy, m.start.cx, m.start.cy) - dist(a.cx, a.cy, m.start.cx, m.start.cy))[0] || m.end;
      const q = storySpot(far, 1.5); G.props.push({ k: 'hourglass', x: q.x, y: q.y });
    },
    update(o, dt) {
      const pl = G.pl; if (pl.actT > 0) pl.actT -= dt;
      if (o.done) { G.tflow = 1; return; }
      const acting = Math.hypot(input.mx, input.my) > 0.15 || !!pl.swing || !!pl.roll || !!pl.leap || pl.whirl > 0 || pl.actT > 0;
      G.tflow += ((acting ? 1 : 0.04) - G.tflow) * Math.min(1, dt * 12);
      const p = G.props.find(q => q.k === 'hourglass' && !q.used);
      if (p && dist(pl.x, pl.y, p.x, p.y) < 0.9) { p.used = true; o.n = 1; G.tflow = 1; setBuff('haste', 90); ring(p.x, p.y, 4, '#7fd4ff', 0.7); parts(p.x, p.y, 30, '#fff3b0', 6); sfx('ice'); omenDone(o, p.x, p.y); }
    },
    chip(o) { return o.done ? ['The hour is yours · time runs again', 1, '#7fd4ff'] : [G.tflow < 0.5 ? 'The Stilled Hour · everything waits for you' : 'The Stilled Hour · time moves when you do', G.tflow, '#7fd4ff']; },
  },
  // floor 17: the forge breathes fire through every hall; cold iron plates are safe
  bellows: {
    setup(o, m) {
      o.need = 12; o.t = 22; o.period = 13;   // the first breath waits for the floor's rule to be read
      const add = r => { const q = storySpot(r, 2.3); G.props.push({ k: 'plate', x: q.x, y: q.y, r: 1.35, used: true }); };
      for (const r of m.rooms) { add(r); if (r.w * r.h >= 70) add(r); }
    },
    update(o, dt) {
      o.t -= dt; if (o.flash > 0) o.flash -= dt;
      if (o.t <= 3 && !o.warned) { o.warned = true; sfx('rumble'); toast('The forge draws breath. Get onto cold iron.', '#ff8a3a'); }
      if (o.t <= 0) { o.t = o.period; o.warned = false; omenBreath(o); }
    },
    chip(o) { const w = o.t <= 3; return [(w ? 'Get onto cold iron! ' + Math.max(1, Math.ceil(o.t)) + 's' : 'Next breath in ' + Math.ceil(o.t) + 's') + ' · forge kills ' + Math.min(o.n, o.need) + '/' + o.need, 1 - o.t / o.period, w ? '#ff5a3a' : '#ff8a3a']; },
  },
  // floor 19: four guarded anchors; each one broken makes you stronger here
  chain: {
    setup(o, m, others) {
      const pl = G.pl; o.cap = { k: 'captive', x: pl.x - 1.4, y: pl.y - 0.8, used: true }; G.props.push(o.cap);
      const pool = others.slice(), chosen = [];
      while (chosen.length < 4 && pool.length) {
        let bi = 0, bv = -1;
        pool.forEach((r, i) => { let v = dist(r.cx, r.cy, m.start.cx, m.start.cy); for (const c of chosen) v = Math.min(v, dist(r.cx, r.cy, c.cx, c.cy)); if (v > bv) { bv = v; bi = i; } });
        chosen.push(pool.splice(bi, 1)[0]);
      }
      o.need = chosen.length || 1;
      const guards = m.theme.pool.filter(k => !MON[k].lurk && MON[k].ai !== 'exploder');
      for (const r of chosen) {
        const q = storySpot(r, 1.8), e = spawnEnemy('anchor', q.x, q.y, o.f, 0); e.anchor = e.fixed = e.minion = true; e.aggro = true;
        const gq = freeSpotNear(q.x, q.y, 1, 2); spawnEnemy(pick(guards), gq[0], gq[1], o.f, 1);
      }
    },
    update() { },
    chip(o) { return [o.done ? 'The Spark is free' : 'Anchors broken ' + o.n + ' of ' + o.need + (o.n ? ' · +' + o.n * 12 + '% damage' : ' · follow the chains'), o.n / o.need, '#ff9a3a']; },
  },
  // floor 22: your light is a fuel, fed by kills
  unlit: {
    setup(o, m, others) {
      o.light = 100; const rooms = shuffled(others); o.need = Math.min(4, rooms.length) || 1;
      for (let i = 0; i < o.need && i < rooms.length; i++) { const q = storySpot(rooms[i], 1.5); G.props.push({ k: 'lamp', x: q.x, y: q.y }); }
    },
    update(o, dt) {
      const pl = G.pl, st = G.st; let safe = false;
      for (const p of G.props) {
        if (p.k !== 'lamp') continue; const d = dist(pl.x, pl.y, p.x, p.y);
        if (p.lit) { if (d < 4) safe = true; continue; }
        if (d > 0.95) continue;
        p.lit = true; p.used = true; o.n++; o.light = 100; safe = true; storyReveal(p.x, p.y, 5.5); ring(p.x, p.y, 3, '#ffe9a0', 0.6); sfx('spark'); toast('A lamp catches · ' + o.n + ' of ' + o.need, '#ffe9a0');
        if (o.n >= o.need && !o.done) omenDone(o, p.x, p.y);
      }
      o.light = o.done ? 100 : clamp(o.light + (safe ? 10 : -2) * dt, 0, 100);   // with every lamp lit, the dark is beaten on this floor
      const want = 2.6 + 5.4 * o.light / 100; if (Math.abs(want - (G.visR || 8)) > 0.22) { G.visR = want; updateVis(true); }
      // with the light out, the dark wears the hero down to a sliver but leaves the killing to what lives in it
      if (o.light <= 0 && !pl.dead && pl.hp > st.maxHp * 0.15) {
        pl.hp = Math.max(st.maxHp * 0.15, pl.hp - st.maxHp * 0.03 * dt); o.dk = (o.dk || 0) - dt;
        if (o.dk <= 0) { o.dk = 1.2; num(pl.x, pl.y - 0.4, 'The dark', '#b46cff'); pl.flash = 0.1; }
      }
    },
    chip(o) { return o.done ? ['The Unlit · every lamp burns', 1, '#ffe9a0'] : [(o.light <= 0 ? 'Your light is out' : 'Your light ' + Math.ceil(o.light) + '%') + ' · lamps lit ' + o.n + '/' + o.need, o.light / 100, o.light < 25 ? '#d8352f' : '#ffe9a0']; },
  },
  // floor 24: no beasts, only a Hollow for each death you have died
  fell: {
    setup(o, m, others) {
      const s = P.story, deaths = P.deaths || 0, n = clamp(deaths, 3, 9), ORD = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth'];
      G.ens = []; G.lurk = []; G.mini = null; G.props = G.props.filter(p => p.k !== 'cursed');
      o.clean = deaths === 0; o.need = n; if (o.clean) o.note = 'You have not died. Nothing here wears your face.';
      const rooms = shuffled(others.length ? others : m.rooms);
      for (let i = 0; i < n; i++) {
        const r = rooms[i % rooms.length], e = spawnEnemy('hollow', r.x + rnd(1.2, r.w - 1.2), r.y + rnd(1.2, r.h - 1.2), o.f, i === n - 1 ? 2 : 1);
        e.hollow = e.named = true; if (G.st.proj) e.ai = 'ranged';
        e.name = o.clean ? 'A Nameless Hollow' : s.dl[i] ? 'Your Hollow of Floor ' + s.dl[i] : 'Your ' + ORD[i] + ' Hollow';
      }
      for (let i = 0; i < 12; i++) { const q = storySpot(pick(m.rooms), 1); G.props.push({ k: 'grave', x: q.x, y: q.y, used: true }); }
    },
    update() { },
    chip(o) { let left = 0; for (const e of G.ens) if (e.hollow && !e.dead) left++; return [left ? 'Those Who Fell · ' + left + ' of ' + o.need + ' Hollows still walk' : 'Those Who Fell · the stair is quiet', 1 - left / o.need, '#c58cff']; },
  },
};

/* ---- kills that matter to the story ---- */
function storyKill(e) {
  bestKill(e);   // 3.12: the bestiary counts every kill
  if (e.shard) shardDrop(e);   // 3.11: a scrap where its carrier fell
  const o = G.omen; if (!o) return;
  if (o.id === 'unlit' && !e.minion) o.light = Math.min(100, o.light + (e.elite ? 25 : 9));
  else if (o.id === 'hatch' && e.egg) { o.n++; num(e.x, e.y - 0.4, 'Broken', '#8fdc4a'); if (o.n >= o.need && !o.done) omenDone(o, e.x, e.y); }
  else if (o.id === 'fell' && e.hollow) { if (!o.done && !G.ens.some(t => t.hollow && !t.dead)) omenDone(o, e.x, e.y); }
  else if (o.id === 'chain' && e.anchor) {
    o.n++; const x = e.x, y = e.y; ring(x, y, 6, '#ff9a3a', 0.6); sfx('boom'); G.shake = Math.max(G.shake, 0.35);
    for (const t of G.ens.slice()) { if (t.dead || t.boss || t.anchor || dist(t.x, t.y, x, y) > 6) continue; const dmg = t.maxHp * 0.5; t.hp -= dmg; t.flash = 0.15; t.aggro = true; num(t.x, t.y - t.r, Math.round(dmg), ELCOL.fire); if (t.hp <= 0) killEnemy(t, {}); }
    toast('A chain breaks · ' + o.n + ' of ' + o.need, '#ff9a3a');
    if (o.n >= o.need && !o.done) { const q = freeSpotNear(G.pl.x, G.pl.y, 0.8, 1.6); summonAlly('spark', q[0], q[1], { omen: 1, inv: 1, ranged: 1, coeff: 1.1, conv: 'fire' }); o.cap.gone = true; omenDone(o, x, y); }
  }
}
// a zone boss falls: its spark, and the answer to its chapter
function storyBoss(e, f) {
  const s = P.story; rcBoss(e); companyBossEnd(e); bossFell(e, f);   // 3.13: the receipt names the boss as the player saw it   // 3.10: his last word, and the kill counted
  trophyStart(e, f);   // 3.10.1: the first time, the trophy rises from where it fell
  if (e.fin) {
    const F = G.fin; s.fin = 1; sinceGet().bosses.push(LAST_FLOOR); if (F) { F.phase = 'down'; F.cool = 4; F.dark = 0; G.visR = 0; updateVis(true); }   // a few seconds for the kill to land before the Flame answers
    for (const t of G.ens) if (!t.dead && !t.boss) { t.dead = true; parts(t.x, t.y, 6, '#b46cff'); }
    later(1.8, () => { if (G.mode === 'dungeon' && G.fin) showLore('Floor 25', 'She kneels', 'Take what she dropped. Then stand in the light of the First Flame.', 13000, null, 'ysolde'); });
    return;
  }
  const ch = f / 5 - 1, C = CHAPTERS[ch]; if (f > 20 || f % 5 !== 0 || !C) return;
  const first = !s.b[f]; if (first) { s.b[f] = 1; s.nw['b' + f] = 1; urMark('b' + f); }
  sinceGet().bosses.push(f);
  sparkGain('b' + f, e.x, e.y);
  if (first) later(2.4, () => { if (G.mode === 'dungeon') hookToast((typeof ANSWER_HOOKS !== 'undefined' && ANSWER_HOOKS[f]) || 'Chapter ' + C.n + ' is answered.', BOSS_FACE[ch], 'b' + f, '#f3c98a'); });
}

/* ---- floor 25: the Last Lantern and the First Flame ---- */
function finaleSetup(m) {
  const s = P.story, end = m.end, F = G.fin = { phase: 'fight', x: end.cx + 0.5, y: end.cy - 3.5, dark: 0, said: 0, cool: 0 };
  F.prop = { k: 'flame', x: F.x, y: F.y, used: true }; G.props.push(F.prop);
  if (s.fin && !s.end) {
    for (const e of G.ens) if (e.boss) e.dead = true; G.ens = G.ens.filter(e => !e.dead); G.boss = null; F.phase = 'down';
    showLore('Floor 25', 'The First Flame', 'She is still kneeling where you left her. The Flame waits.', 10000, null, 'ysolde');
  } else if (meantWatch(F)) { /* 3.12: a Warden keeps the watch; nobody waits */ }
  else showLore('Floor 25', 'The First Flame', FINALE.intro, 11000, null, 'ysolde');
  sceneLoad('end');
}
function finaleGutter(e) {
  const F = G.fin; if (!F) return;
  F.dark = 7; summonNear(e, 'shade', 3); sfx('rumble'); parts(e.x, e.y, 20, '#140f0d', 5);
  toast('The lantern gutters. Get to the Flame.', '#ffd27a', 5000);
  const [x, y] = freeSpotNear(G.pl.x, G.pl.y, 4, 6); e.x = x; e.y = y;
}
function finaleUpdate(dt) {
  const F = G.fin, pl = G.pl, b = G.boss;
  if (F.cool > 0) F.cool -= dt;
  if (b && !b.dead && b.fin) {
    const fr = b.hp / b.maxHp, say = i => toast('"' + FINALE.lines[i] + '"', '#ffd27a', 6500, facePic('ysolde', 32));
    if (b.aggro && F.said === 0) { F.said = 1; say(0); } else if (fr < 0.66 && F.said === 1) { F.said = 2; say(1); } else if (fr < 0.33 && F.said === 2) { F.said = 3; say(2); }
  }
  if (F.dark > 0) {
    F.dark -= dt; const want = dist(pl.x, pl.y, F.x, F.y) < 3.3 ? 8 : 3;
    if (F.dark <= 0) { G.visR = 0; updateVis(true); }
    else {
      if (want !== G.visR) { G.visR = want; updateVis(true); }
      F.bt = (F.bt || 0) - dt;   // the Flame burns whatever the dark sends near it
      if (F.bt <= 0) { F.bt = 0.5; for (const e of G.ens.slice()) if (!e.dead && !e.boss && dist(e.x, e.y, F.x, F.y) < 3.3) { e.hp -= e.maxHp * 0.12; e.flash = 0.12; if (e.hp <= 0) killEnemy(e, {}); } }
    }
  }
  const fd = dist(pl.x, pl.y, F.x, F.y); if (fd > 2.6) F.armed = true;
  if (F.phase === 'down' && F.armed !== false && !(F.cool > 0) && !UI.modal) { if (holdNear(F.prop, dt, 1.5, 0.7)) { F.prop.hold = 0; F.armed = false; openModal('fin', P.story.end ? 1 : 0); } } else F.prop.hold = 0;
}
function finChoose(id) {
  const s = P.story, E = ENDINGS[id]; if (!E || (id === 'kindle' && sparkCount() < SPARK_MAX)) return false;
  s.end = id; s.won = (s.won || 0) + 1; s.nw.end = 1; worldChose(id); P.maxFloor = Math.max(P.maxFloor, LAST_FLOOR + 1);
  const F = G.fin; if (F) { F.phase = 'done'; if (G.map && !G.map.stairs) G.map.stairs = { x: F.x, y: F.y + 2.5 }; }
  recalc(); checkFeats(); saveLocal(); sfx('legend'); if (SCENE_SRC['end_' + id]) sceneLoad('end_' + id);
  return true;
}

// Leaving from the Flame takes whatever still lies on the floor: nobody should lose her lantern's last gift to a button.
function sweepLoot() {
  let n = 0;
  for (const g of G.items) {
    if (g.k === 'gold') P.gold += g.amt; else if (g.k === 'gem') addGem(g.gem.k, g.gem.t); else if (g.k === 'scrap') addMats(g.mat);
    else if (P.inv.length < INV_MAX) { g.item.nw = 1; P.inv.push(g.item); n++; } else continue;
    g.gone = true;
  }
  G.items = G.items.filter(g => !g.gone);
  if (n) UI.runMsg2 = n + ' piece' + (n > 1 ? 's' : '') + ' of loot came up the stair with you.';
}

/* ---- what the HUD chip says about this floor ---- */
function storyChip() {
  const F = G.fin;
  if (F) { if (F.phase === 'watch') return watchChip(F); if (F.dark > 0) return ['The lantern gutters · stand by the Flame', F.dark / 7, '#ffd27a']; if (F.phase === 'down') return ['The First Flame waits · stand in its light', 1, '#ffb060']; return null; }
  const o = G.omen; return o ? OM[o.id].chip(o) : null;
}

/* ---- drawing ---- */
const STORY_PROP = { echo: 1, brazier: 1, bell: 1, remains: 1, campfire: 1, statue: 1, hourglass: 1, lamp: 1, plate: 1, captive: 1, flame: 1, grave: 1 };
// [label, colour, shown even once used, height above the prop]
const PROP_LABEL = { echo: ['Echo', '#9fd8ff'], brazier: ['Unlit brazier', '#ffb060'], bell: ['The Waking Bell', '#e0b23c'], remains: ['', '#9fe0d0'], statue: ['Frozen Keeper', '#bfe8ff'], hourglass: ['The stolen hour', '#7fd4ff'], lamp: ['Dead lamp', '#ffe9a0'], captive: ['The Chained Spark', '#ff9a3a', 1], flame: ['The First Flame', '#ffb060', 1, 2.6] };
const MINI_COL = { cursed: '#b46cff', shrine: '#6fd0ff', echo: '#9fd8ff', brazier: '#ffb060', lamp: '#ffe9a0', bell: '#e0b23c', remains: '#9fe0d0', statue: '#bfe8ff', hourglass: '#7fd4ff' };
function storyLabels(sx, sy, lit) {
  for (const p of G.props) {
    const L = PROP_LABEL[p.k]; if (!L || p.gone || p.nomark || (p.used && !L[2]) || !lit(p.x, p.y)) continue;
    label(p.k === 'remains' ? COMPANY[p.who][0].split(',')[0] + ' lies here' : L[0], sx(p.x), sy(p.y) - TS * (L[3] || 1.15), L[1], 10);
  }
}
// cold iron plates lie under everything else on the floor
function storyDrawFloor(sx, sy, seenAt) {
  // 3.10.1: painted decals under story props (runes under an echo, scorch under a lit brazier, a stain under the Company's remains, ice under the frozen Keeper, cracks under the graves)
  if (sightOn()) for (const p of G.props) { const k = p.used && p.k !== 'brazier' ? null : STORY_DECAL[p.k]; if (!k || (p.k === 'brazier' && !p.lit) || !seenAt(p.x, p.y)) continue; storyDecal(k[0], p.x, p.y + k[2], k[1], sx, sy); }
  if (!omenIs('bellows')) return; for (const p of G.props) if (p.k === 'plate' && seenAt(p.x, p.y)) storyDrawProp(p, null, sx, sy);
}
const STORY_DECAL = { echo: ['g_runes', 1.3, 0.15], brazier: ['g_scorch', 1.4, 0.25], remains: ['g_stain', 1.2, 0.2], statue: ['g_ice', 1.7, 0.25], grave: ['g_cracks', 1.2, 0.2], captive: ['g_scorch', 1.3, 0.2] };
function storyDecal(k, x, y, size, sx, sy, a) { const im = pic(k); if (!im) return false; const W = TS * size; ctx.globalAlpha = a || 0.85; ctx.imageSmoothingEnabled = true; ctx.drawImage(im, Math.round(sx(x) - W / 2), Math.round(sy(y) - W / 2), W, W); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1; return true; }
// 3.10.1: floor 19's chains as painted links (x_chain from sheet 129) laid end to end; false when the picture is missing (the dashed line stays)
function chainLinks(X0, Y0, X1, Y1) {
  const im = pic('x_chain'); if (!im || !sightOn()) return false;
  const d = Math.hypot(X1 - X0, Y1 - Y0), step = TS * 0.3, n = Math.max(1, Math.floor(d / step)), a = Math.atan2(Y1 - Y0, X1 - X0), W = TS * 0.42;
  ctx.imageSmoothingEnabled = true;
  for (let i = 0; i <= n; i++) { const k = i / n; ctx.save(); ctx.translate(X0 + (X1 - X0) * k, Y0 + (Y1 - Y0) * k); ctx.rotate(a + (i & 1 ? 1.571 : 0)); ctx.scale(1, i & 1 ? 0.55 : 1); ctx.drawImage(im, -W / 2, -W / 2, W, W); ctx.restore(); }
  ctx.imageSmoothingEnabled = false; return true;
}
function drawStoryChip(top, bb) {
  const c = G.rift ? null : storyChip(); UI.chipBox = null; if (!c) return;
  const maxW = VW - 124 * DPR, cx = (10 * DPR + VW - 104 * DPR) / 2; let size = 16, w;
  ctx.textAlign = 'center';
  do { size--; ctx.font = `${Math.round(size * DPR)}px ${FB}`; w = ctx.measureText(c[0]).width + 16 * DPR; } while (w > maxW && size > 10);
  w = Math.min(w, maxW); const y = Math.max(top + (bb ? 112 : 102) * DPR, ((UI.loreB || 0) + (bb ? 46 : 6)) * DPR);
  ctx.fillStyle = 'rgba(10,7,6,0.8)'; ctx.fillRect(cx - w / 2, y, w, 22 * DPR);
  if (G.omen && G.omen.key) UI.chipBox = [(cx - w / 2) / DPR, y / DPR, w / DPR, 22];   // 3.9: the omen chip opens the rule when tapped
  ctx.fillStyle = c[2]; ctx.fillRect(cx - w / 2, y + 20 * DPR, w * clamp(c[1], 0, 1), 2 * DPR); ctx.fillText(c[0], cx, y + 15 * DPR);
}
function holdArc(p, X, Y, col) {
  if (!(p.hold > 0) || !p.need) return;
  ctx.strokeStyle = 'rgba(10,7,6,0.7)'; ctx.lineWidth = DPR * 6; ctx.beginPath(); ctx.arc(X, Y, TS * 0.8, 0, 6.283); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineWidth = DPR * 4; ctx.beginPath(); ctx.arc(X, Y, TS * 0.8, -1.571, -1.571 + 6.283 * Math.min(1, p.hold / p.need)); ctx.stroke();
}
function drawFlame(X, Y, s, t) {
  const fl = 0.86 + Math.sin(t * 9) * 0.08 + Math.sin(t * 23) * 0.05;
  ctx.fillStyle = '#2a211c'; ctx.beginPath(); ctx.ellipse(X, Y, s * 0.62, s * 0.26, 0, 0, 6.283); ctx.fill();
  for (const [col, k] of [['rgba(255,90,30,0.92)', 1], ['rgba(255,170,50,0.96)', 0.68], ['rgba(255,244,200,1)', 0.36]]) {
    const w = s * 0.44 * k, h = s * 1.55 * k * fl, tip = Math.sin(t * 5 + k * 3) * s * 0.09;
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(X - w, Y); ctx.quadraticCurveTo(X - w * 1.25, Y - h * 0.45, X + tip, Y - h); ctx.quadraticCurveTo(X + w * 1.25, Y - h * 0.45, X + w, Y); ctx.closePath(); ctx.fill();
  }
}
function storyDrawProp(p, drawSpr, sx, sy) {
  const X = sx(p.x), Y = sy(p.y), t = G.time;
  if (p.k === 'token' || (p.k === 'shard' && p.nomark)) return companyDrawProp(p, drawSpr, sx, sy);   // 3.11
  if (p.k === 'slate') return meantDrawProp(p, drawSpr, sx, sy);   // 3.12
  if (p.k === 'trace' || p.k === 'shard') return presDrawProp(p, drawSpr, sx, sy);
  switch (p.k) {
    case 'echo': {
      if (p.used) return;
      const g = ctx.createLinearGradient(0, Y - TS * 2.6, 0, Y); g.addColorStop(0, 'rgba(159,216,255,0)'); g.addColorStop(1, 'rgba(159,216,255,0.42)'); ctx.fillStyle = g; ctx.fillRect(X - TS * 0.13, Y - TS * 2.6, TS * 0.26, TS * 2.6);
      { const a = pic('p_echo'); drawSpr(a || hd('echo', { w: '#eaf6ff', k: '#6f8aa8' }), p.x, p.y + 0.2, a ? 0.8 : 0.62, false, 0.14 + Math.sin(t * 3 + p.x) * 0.05); } break;
    }
    case 'brazier': drawSpr(pic(p.lit ? 'p_brazier_lit' : 'p_brazier') || hd('brazier', p.lit ? (Math.sin(t * 12 + p.x * 5) > 0 ? { r: '#ff5a2a', y: '#ffd23a' } : { r: '#ff7a2f', y: '#ffe95c' }) : { r: '#1c1815', y: '#2e2823' }), p.x, p.y + 0.3, 1); break;
    case 'bell': {
      const sw = p.rungAt ? Math.sin((t - p.rungAt) * 7) * 0.12 * Math.max(0, 1 - (t - p.rungAt) / 6) : 0;
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(X, Y + TS * 0.1, TS * 0.5, TS * 0.2, 0, 0, 6.283); ctx.fill();
      { const a = pic('p_bell'); drawSpr(a || hd('bell', p.rungAt ? { y: '#b08a2c' } : null), p.x + sw, p.y + 0.3, a ? 1.25 : 1.5, false, a ? 0 : 0.28); } holdArc(p, X, Y - TS * 0.6, '#e0b23c'); break;
    }
    case 'remains': ctx.globalAlpha = p.used ? 0.3 : 1; drawSpr(pic('p_bag', '#7fc8b8') || hd('bag', { b: '#6a6a64', y: '#9fe0d0' }), p.x, p.y + 0.25, 0.72); ctx.globalAlpha = 1; if (!p.used) holdArc(p, X, Y - TS * 0.2, '#9fe0d0'); break;
    case 'campfire': {
      { const a = sightOn() && pic('d_fire', '#9fe0d0'); if (a) { drawSpr(a, p.x, p.y + 0.3, 1); break; } }   // 3.10.1: the Company's fire is the painted campfire, gone ghost-teal
      ctx.fillStyle = '#2e2823'; ctx.beginPath(); ctx.ellipse(X, Y, TS * 0.4, TS * 0.2, 0, 0, 6.283); ctx.fill();
      const h = TS * (0.42 + Math.sin(t * 8) * 0.06); ctx.fillStyle = 'rgba(159,224,208,0.75)'; ctx.beginPath(); ctx.moveTo(X - TS * 0.16, Y); ctx.quadraticCurveTo(X - TS * 0.2, Y - h * 0.5, X + Math.sin(t * 5) * TS * 0.05, Y - h); ctx.quadraticCurveTo(X + TS * 0.2, Y - h * 0.5, X + TS * 0.16, Y); ctx.fill(); break;
    }
    case 'statue': if (p.used) return; { const a = pic('p_statue'); if (a) { drawSpr(a, p.x, p.y + 0.3, 1.25); break; } } drawSpr(hd('hero', ICE_PAL), p.x, p.y + 0.22, 1); ctx.fillStyle = 'rgba(127,212,255,0.32)'; ctx.fillRect(X - TS * 0.4, Y - TS * 0.7, TS * 0.8, TS * 0.9); break;
    case 'hourglass': if (p.used) return; drawSpr(pic('p_hourglass') || hd('hourglass'), p.x, p.y + 0.25, 1.1, false, 0.12 + Math.sin(t * 2.5) * 0.05); break;
    case 'lamp': drawSpr(pic(p.lit ? 'p_lamp_lit' : 'p_lamp') || hd('lamp', p.lit ? { y: '#ffe9a0', m: '#8a8494' } : { y: '#221d2c', m: '#5a5468' }), p.x, p.y + 0.3, 1.05); break;
    case 'plate': {
      const o = G.omen, warn = o && o.id === 'bellows' && o.t <= 3, R = p.r * TS, pa = sightOn() && (pic('x_plate') || pic('g_grate'));
      if (pa) { const W = R * 2.25; ctx.imageSmoothingEnabled = true; ctx.drawImage(pa, Math.round(X - W / 2), Math.round(Y - W / 2), W, W); ctx.imageSmoothingEnabled = false; ctx.beginPath(); ctx.arc(X, Y, R, 0, 6.283); }   // 3.10.1: cold iron, painted; the warning ring stays on top
      else { ctx.fillStyle = 'rgba(34,40,50,0.9)'; ctx.beginPath(); ctx.arc(X, Y, R, 0, 6.283); ctx.fill(); }
      ctx.strokeStyle = warn ? 'rgba(160,230,255,' + (0.65 + Math.sin(t * 12) * 0.3).toFixed(2) + ')' : 'rgba(140,160,180,0.55)'; ctx.lineWidth = DPR * (warn ? 3.5 : 2); ctx.stroke();
      if (pa) break;
      ctx.strokeStyle = 'rgba(140,160,180,0.3)'; ctx.lineWidth = DPR; ctx.beginPath(); ctx.arc(X, Y, R * 0.62, 0, 6.283); ctx.stroke();
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; ctx.fillStyle = 'rgba(160,180,200,0.6)'; ctx.fillRect(X + Math.cos(a) * R * 0.8 - DPR * 1.5, Y + Math.sin(a) * R * 0.8 - DPR * 1.5, DPR * 3, DPR * 3); }
      break;
    }
    case 'captive': {
      if (p.gone) return;
      ctx.strokeStyle = 'rgba(150,140,150,0.8)'; ctx.lineWidth = DPR * 2.5; ctx.setLineDash([TS * 0.14, TS * 0.1]);
      for (const e of G.ens) if (e.anchor && !e.dead) { const d = dist(p.x, p.y, e.x, e.y) || 1, L = Math.min(d, 2.6), X1 = sx(p.x + (e.x - p.x) / d * L), Y1 = sy(p.y + (e.y - p.y) / d * L); ctx.setLineDash([]); if (!chainLinks(X, Y - TS * 0.3, X1, Y1)) { ctx.setLineDash([TS * 0.14, TS * 0.1]); ctx.beginPath(); ctx.moveTo(X, Y - TS * 0.3); ctx.lineTo(X1, Y1); ctx.stroke(); } }
      ctx.setLineDash([]);
      { const a = artImg('wisp', Math.floor(t * 6) & 1); drawSpr(a || hd('wisp', { y: '#ff9a3a', w: '#fff3b0' }, false, Math.floor(t * 6) & 1), p.x, p.y + 0.2, a ? 0.6 : 0.75, false, 0.22 + Math.sin(t * 7) * 0.05); }
      { const c = sightOn() && pic('d_cage'); if (c) { ctx.globalAlpha = 0.9; drawSpr(c, p.x, p.y + 0.3, 1.2); ctx.globalAlpha = 1; } }   // 3.10.1: the spark sits in a cage
      break;
    }
    case 'flame': { const big = P.story.end === 'kindle' ? 1.35 : P.story.end === 'carry' ? 0.55 : 1; drawFlame(X, Y, TS * 1.5 * big, t); holdArc(p, X, Y - TS * 0.8, '#ffd27a'); break; }
    case 'grave': drawSpr(pic('p_grave') || hd('grave', { s: '#4a4658', k: '#2a2636' }), p.x, p.y + 0.25, 0.8); break;
  }
}
// warm light that cuts through the dark: lit braziers and lamps, the Flame, an unread echo
function storyGlow(sx, sy) {
  const glow = (x, y, r, col, a) => { const X = sx(x), Y = sy(y), R = TS * r; if (X < -R || Y < -R || X > VW + R || Y > VH + R) return; const g = ctx.createRadialGradient(X, Y, 0, X, Y, R); g.addColorStop(0, hexA(col, a)); g.addColorStop(1, hexA(col, 0)); ctx.fillStyle = g; ctx.fillRect(X - R, Y - R, R * 2, R * 2); };
  const m = G.map;
  for (const p of G.props) {
    if (!STORY_PROP[p.k] || !m.seen[Math.floor(p.y) * m.w + Math.floor(p.x)]) continue;
    if (p.k === 'brazier' && p.lit) glow(p.x, p.y, 3.4 + Math.sin(G.time * 7 + p.x) * 0.12, '#ff963c', 0.36);
    else if (p.k === 'lamp' && p.lit) glow(p.x, p.y, 4.2, '#ffe9a0', 0.32);
    else if (p.k === 'flame') glow(p.x, p.y - 0.5, 5.5 + Math.sin(G.time * 6) * 0.2, '#ff963c', 0.45);
    else if (p.k === 'echo' && !p.used) glow(p.x, p.y, 1.4, '#9fd8ff', 0.26);
    else if (p.k === 'campfire') glow(p.x, p.y, 2.2, '#9fe0d0', 0.22);
    else if (p.k === 'hourglass' && !p.used) glow(p.x, p.y, 1.6, '#7fd4ff', 0.28);
    else if (p.k === 'captive' && !p.gone) glow(p.x, p.y, 1.8, '#ff9a3a', 0.34);
  }
  if (G.mode === 'dungeon') presGlow(glow);
  if (G.pl && P.story.end === 'kindle') glow(G.pl.x, G.pl.y - 0.3, 1.5 + Math.sin(G.time * 8) * 0.08, '#ff963c', 0.3);
}
function storyEnemyMark(e, sx, sy, sc, top) {
  const X = sx(e.x);
  if (e.ice && sightOn()) { /* 3.10.1: drawn in its own shape as ice (render); no box */ }
  else if (e.ice) { ctx.fillStyle = 'rgba(127,212,255,' + (e.thawT > 0 ? 0.22 : 0.42) + ')'; ctx.fillRect(X - TS * sc * 0.42, sy(e.y) - TS * sc * 0.72, TS * sc * 0.84, TS * sc * 0.94); }
  else if (e.sleep && sightOn() && pic('x_sleep')) { const k = (G.time * 0.45 + e.x * 0.37) % 1, W = TS * (0.32 + k * 0.18); ctx.globalAlpha = Math.min(1, k * 5) * (1 - k) * 0.85; ctx.imageSmoothingEnabled = true; ctx.drawImage(pic('x_sleep'), X + TS * (0.12 + k * 0.14) - W / 2, top - DPR * 4 - k * TS * 0.35 - W, W, W); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1; }   // 3.10.1: a pale wisp of breath (sheet 129)
  else if (e.sleep) { const k = (G.time * 0.6 + e.x * 0.37) % 1; ctx.font = Math.round(TS * 0.42) + 'px ' + FB; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(210,210,230,' + (0.9 - k * 0.6).toFixed(2) + ')'; ctx.fillText('z', X + TS * (0.18 + k * 0.12), top - DPR * 4 - k * TS * 0.3); }
  else if (e.anchor) label('Chain anchor', X, top - DPR * 12, '#ff9a3a', 10);
  else if (e.egg && e.hatchT > 0) { const w = TS * 0.8; ctx.fillStyle = '#000000aa'; ctx.fillRect(X - w / 2 - 1, top - DPR * 11, w + 2, DPR * 4); ctx.fillStyle = '#ff5a4a'; ctx.fillRect(X - w / 2, top - DPR * 10, w * Math.min(1, e.hatchT), DPR * 2); }
}
// screen-wide effects, and the pale arrow that points at an unread echo nearby
function storyOverlay() {
  const o = G.omen, pl = G.pl;
  if (o && o.id === 'hour' && !o.done) { const a = (1 - G.tflow) * 0.2; if (a > 0.01) { ctx.fillStyle = 'rgba(120,170,220,' + a.toFixed(3) + ')'; ctx.fillRect(0, 0, VW, VH); } }
  if (o && o.id === 'bellows') {
    if (o.t <= 3) { const k = 1 - o.t / 3, a = (0.14 + k * 0.32) * (0.7 + Math.sin(G.time * (8 + k * 14)) * 0.3), g = ctx.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * 0.25, VW / 2, VH / 2, Math.max(VW, VH) * 0.72); g.addColorStop(0, 'rgba(255,120,40,0)'); g.addColorStop(1, 'rgba(255,120,40,' + a.toFixed(3) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH); }
    if (o.flash > 0) { ctx.fillStyle = 'rgba(255,170,80,' + (o.flash / 0.5 * 0.55).toFixed(3) + ')'; ctx.fillRect(0, 0, VW, VH); }
  }
  if (G.paused) return;
  for (const p of G.props) {
    if (p.k !== 'echo' || p.used) continue;
    const dx = p.x - pl.x, dy = p.y - pl.y, d = Math.hypot(dx, dy); if (d < 2.5 || d > 14) continue;
    const an = Math.atan2(dy, dx), R = Math.min(VW, VH) * 0.15 + Math.sin(G.time * 4) * DPR * 2, q = DPR * 7;
    ctx.save(); ctx.translate(heroSX + Math.cos(an) * R, heroSY - TS * 0.3 + Math.sin(an) * R); ctx.rotate(an); ctx.globalAlpha = 0.5 + 0.35 * (1 - d / 14);
    ctx.fillStyle = '#9fd8ff'; ctx.strokeStyle = '#0c1a26'; ctx.lineWidth = DPR * 1.5; ctx.beginPath(); ctx.moveTo(q, 0); ctx.lineTo(-q * 0.7, -q * 0.75); ctx.lineTo(-q * 0.3, 0); ctx.lineTo(-q * 0.7, q * 0.75); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
  }
}

/* ---- the Chronicle and the camp's view of the descent ---- */
function chapterIdx(f) { return Math.min(4, Math.floor((Math.min(f, LAST_FLOOR) - 1) / 5)); }
function descentHTML() {
  const s = P.story, f = Math.min(P.maxFloor, LAST_FLOOR), C = CHAPTERS[chapterIdx(f)];
  const line = s.end ? `<b style="color:#ffb060">${ENDINGS[s.end].title}.</b> You reached the First Flame and chose. ${s.end === 'kindle' ? 'The Flame burns whole.' : sparkCount() < SPARK_MAX ? 'The Flame is patient: you may choose again, and with every spark in hand a third choice opens.' : 'Every spark is in your hands. A third choice waits at the Flame.'}`
    : s.fin ? `<b style="color:#ffb060">The First Flame waits on floor 25.</b> She is still kneeling where you left her.`
      : `<b style="color:#f3c98a">Chapter ${C.n} · ${C.name}.</b> ${C.q}`;
  return `<div class="slab descent"><div class="row sp"><b style="font:400 22px var(--display);color:#f3c98a">The Descent</b><span class="hint">floor ${f} of ${LAST_FLOOR}</span></div>
    <div class="dbar"><i style="width:${Math.round(f / LAST_FLOOR * 100)}%"></i></div>
    <p class="hint">${line}</p>
    ${urList().length ? `<button type="button" class="btn readall" data-act="readall">Read · ${urList().length} unread<small>oldest first</small></button>` : ''}<div class="row"><button type="button" class="btn" data-act="tab" data-t="chron">Chronicle${storyNew() ? '<span class="ndot"></span>' : ''}<small>Sparks ${sparkCount()}/${SPARK_MAX} · Echoes ${Object.keys(s.e).length}/${ECHO_COUNT}</small></button>${hallReady() ? `<button type="button" class="btn" data-act="modal" data-k="feats">Trophy hall${trophyCount() > (P.th | 0) ? '<span class="ndot"></span>' : ''}<small>${trophyCount()} of ${TROPHIES.length} trophies</small></button>` : `<button type="button" class="btn" data-act="modal" data-k="feats">Feats<small>${FEATS.filter(f => P.feats[f[0]]).length} of ${FEATS.length}</small></button>`}</div></div>`;
}
function floorNote(f) {
  const s = P.story, D = OMENS[f]; let t = '';
  if (f === LAST_FLOOR) t += ' · the First Flame';
  if (D) t += s.o[f] === 2 ? ' · ' + D.name + ', spark claimed' : s.o[f] ? ' · ' + D.name + ', spark unclaimed' : ' · an omen';
  if (ECHOES[f] && !s.e[f]) t += ' · echo not found';
  return t;
}
function chronHTML() {
  const s = P.story, reach = Math.min(P.maxFloor, LAST_FLOOR), cur = chapterIdx(reach), open = UI.chOpen === undefined ? cur : UI.chOpen;
  const nOm = Object.keys(s.o).length, nE = Object.keys(s.e).length;
  const nu = urList().length, hw = s.lastHw ? hwLastText() : '';
  let h = `<p class="hint campwhy"><b>This is the story so far, and it is optional.</b> Nothing here changes how you fight. As you go down you find <b>echoes</b>: notes left by people who went down before you. A line comes up when you find one: tap it to read the note then, or read it here later. Each zone asks one question; its boss holds the answer.</p>${nu ? `<div class="unread"><span>${nu} unread</span><button type="button" class="btn" data-act="readall">Read</button></div>` : ''}${ledgerChronHTML()}${hw ? `<p class="darksaid"><small>The dark said</small><i>${esc(hw)}</i>${s.lastHw && s.lg && s.lg.fix[s.lastHw] ? '<small class="took">and, answered, took it back</small>' : ''}${kindleSilent() && mtWorld('kindle', 'silent') ? `<small class="took">${esc(mtWorld('kindle', 'silent'))}</small>` : ''}</p>` : ''}<h3>The Descent <small>floor ${reach} of ${LAST_FLOOR}</small></h3>
    <div class="slab descent"><div class="dbar"><i style="width:${Math.round(reach / LAST_FLOOR * 100)}%"></i></div>
    <div class="kv two"><span>Sparks</span><b style="color:#ffb060">${sparkCount()} of ${SPARK_MAX}</b><span>Echoes found</span><b>${nE} of ${ECHO_COUNT}</b><span>Omens seen</span><b>${nOm} of ${OMEN_FLOORS.length}</b><span>Ending chosen</span><b>${s.end ? ENDINGS[s.end].title : 'not yet'}</b></div>
    <p class="hint">${s.end ? 'You reached the First Flame. ' + FINALE.after : 'Your charge: reach the First Flame on floor ' + LAST_FLOOR + '.'} Each spark gives +1% damage and life. Bosses hold four, omens hide ten, and the last comes from finding every echo.</p></div>` + rollHTML() + bestHTML();
  if (s.end) h += `<div class="slab chap notip"><div class="entry answer${s.nw.end ? ' new' : ''}" style="border-top:0">${finPic(SCENE_SRC['end_' + s.end] ? 'end_' + s.end : 'end', 'chron')}<small>Ending · ${ENDINGS[s.end].title}</small><p>${ENDINGS[s.end].text}</p><p class="spk">Boon: ${ENDINGS[s.end].boon}.</p></div></div>`;
  CHAPTERS.forEach((C, i) => {
    const reached = reach >= C.from; let have = 0, all = 0, fresh = false, body = '', miss = 0;
    for (let f = C.from; f <= C.to; f++) {
      if (ECHOES[f]) { all++; const got = !!s.e[f]; if (got) have++; if (s.nw['e' + f]) fresh = true; if (got) body += `<div class="entry${s.nw['e' + f] ? ' new' : ''}"><small>A note found on floor ${f}</small><p>${esc(ECHOES[f][1])}</p>${echoFixHTML(f)}<p class="sig">${facePic(ECHO_FACE[f], 36)}— ${esc(ECHOES[f][0])}</p></div>`; else miss++; }
      const D = OMENS[f];
      if (D) { all++; const st = s.o[f] || 0; if (st) have++; if (s.nw['o' + f]) fresh = true; body += st ? `<div class="entry omen${s.nw['o' + f] ? ' new' : ''}"><small>Omen · floor ${f}</small><b>${D.name}</b><p>${D.lore}</p><p class="rule">${D.rule}</p><p class="spk">${st === 2 ? 'Spark kindled. ' + D.done : 'A spark sleeps here. ' + D.goal}</p></div>` : `<div class="entry miss"><small>Omen · floor ${f}</small><p>${reach >= f ? 'You passed this floor before it showed itself. Go back and see.' : 'Something waits on this floor.'}</p></div>`; }
    }
    { const y = shardChron(C, reached && open === i); body += y.h; if (y.fresh) fresh = true; }   // 3.10: her notes; 3.11: the scraps   // 3.10: her notes, after the echoes of the chapter they were found in
    body += ysoldeSaidHTML(i);   // 3.12: what she said when the hero named it
    if (miss) body += `<div class="entry miss"><small>${miss} more ${miss === 1 ? 'note' : 'notes'} to find on these floors</small></div>`;
    all++; const ans = i < 4 ? !!s.b[C.to] : !!s.fin; if (ans) have++; if (s.nw['b' + C.to]) fresh = true;
    const bf = ans ? facePic(BOSS_FACE[i], 56, 'fl') : '';
    body += ans ? `<div class="entry answer${bf ? ' hasface' : ''}${s.nw['b' + C.to] ? ' new' : ''}">${bf}<small>${i < 4 ? 'Answered · spark kindled' : 'Answered at the First Flame'}</small><p>${C.a}</p></div>` : `<div class="entry miss"><small>The answer</small><p>${i < 4 ? 'Held by whatever guards floor ' + C.to + '.' : 'At the bottom of the stair.'}</p></div>`;
    h += `<div class="slab chap${reached ? '' : ' locked'}"><button type="button" class="chead" data-act="chap" data-i="${i}" ${reached ? '' : 'disabled'}><b>${C.n} · ${reached ? C.name : 'Not yet reached'}${fresh && open !== i ? '<span class="ndot"></span>' : ''}</b><small>floors ${C.from} to ${C.to}${reached ? ' · ' + have + ' of ' + all + ' found' : ''}</small></button>`;
    if (reached && open === i) { h += `${ledgerQHTML(i, C.q)}<div class="notip">${body}</div>`; for (let f = C.from; f <= C.to; f++) { delete s.nw['e' + f]; delete s.nw['o' + f]; delete s.nw['b' + f]; } }
    h += `</div>`;
  });
  h += deepChron();   // 3.12: below the Flame
  delete s.nw.sparks; delete s.nw.end;
  return h + `<p class="hint">A pale arrow points to an echo you have not found when you are near one. An omen's rule comes up as a line when you arrive; tap it for the whole card.</p>`;
}
// 3.8: the finale's painting as a band at the head of the card, when it is in (asked for, and the card redrawn, when it is not)
function finPic(name, cls) {
  if (S.pixel || typeof SCENE_SRC === 'undefined' || !SCENE_SRC[name]) return '';
  const sc = SCENES[name];
  if (!sc || !sc.ok) { sceneLoad(name, v => { if (!v) return; if (UI.modal && UI.modal.kind === 'fin') renderModal(); else if (cls === 'chron' && UI.tab === 'chron') renderPanel(); }); return ''; }
  return `<div class="finpic${cls ? ' ' + cls : ''}" style="background-image:url(${sc.url})"></div>`;
}
function finModalHTML(M) {
  const s = P.story, n = sparkCount();
  if (M.page === 0) return `${facePic('ysolde', 96, 'fin0')}<small class="kick">The Last Lantern</small><h4>Ysolde Varn</h4><p class="notip">${FINALE.truth}</p><div class="mrow"><button type="button" class="btn" data-act="mclose">Not yet</button><button type="button" class="btn go" data-act="mnext">Choose</button></div>`;
  if (M.page === 1) {
    const opt = k => { const E = ENDINGS[k], lock = k === 'kindle' && n < SPARK_MAX; return `<button type="button" class="choice${s.end === k ? ' on' : ''}" data-act="finchoose" data-k="${k}" ${lock ? 'disabled' : ''}><b>${E.label}</b><span>${lock ? 'You carry ' + n + ' of ' + SPARK_MAX + ' sparks. The Flame needs every one.' : E.sub}</span><small>${E.title} · ${E.boon}</small></button>`; };
    const fp = finPic('end');
    return `${fp}<small class="kick${fp ? ' onpic' : ''}">The First Flame</small><h4${fp ? ' class="onpic"' : ''}>What will you do with it?</h4>${s.end ? `<p class="notip">You chose before: ${ENDINGS[s.end].title}. The Flame is patient. Choose again, or leave it as it is.</p>` : ''}${opt('carry')}${opt('keep')}${opt('kindle')}<button type="button" class="btn" data-act="mclose">${s.end ? 'Leave it as it is' : 'Not yet'}</button>`;
  }
  const E = ENDINGS[s.end], fp = finPic(SCENE_SRC['end_' + s.end] ? 'end_' + s.end : 'end');
  return `${fp}<small class="kick${fp ? ' onpic' : ''}">The descent is complete</small><h4${fp ? ' class="onpic"' : ''}>${E.title}</h4><p class="notip">${E.text}</p>
    <div class="kv two"><span>Time in the dungeon</span><b>${playTime()}</b><span>Deaths</span><b>${P.deaths}</b><span>Monsters slain</span><b>${fmt(P.kills)}</b><span>Sparks</span><b>${n} of ${SPARK_MAX}</b><span>Echoes found</span><b>${Object.keys(s.e).length} of ${ECHO_COUNT}</b><span>Level</span><b>${P.level}${P.pg.lvl ? ' · P' + P.pg.lvl : ''}</b></div>
    <p class="hint">Your boon: ${E.boon}. ${FINALE.after}${n < SPARK_MAX ? ' You may return to floor 25 and choose again; with every spark in hand, a third choice opens.' : ''}</p>
    <div class="mrow"><button type="button" class="btn" data-act="mclose">Stay a while</button><button type="button" class="btn go" data-act="finhome">Return to the Last Fire</button></div>`;
}
function chargeModalHTML(M) {
  const pages = CHARGE.slice(), s = P.story, n = sparkCount();
  if (P.maxFloor > 1) pages.push(['You have already begun', 'What you have done still counts. ' + (n ? 'The bosses you have slain gave up ' + n + ' spark' + (n > 1 ? 's' : '') + ', and their answers are in your Chronicle. ' : '') + 'The echoes and omens of the floors you passed are still down there, unread. Pick any floor from camp to go back for them.']);
  const pg = Math.min(M.page, pages.length - 1), t = pages[pg], last = pg >= pages.length - 1;
  return `<small class="kick">The Last Fire</small><h4>${t[0]}</h4><p class="notip">${t[1]}</p><div class="pips">${pages.map((x, i) => `<i class="${i === pg ? 'on' : ''}"></i>`).join('')}</div><div class="mrow">${last ? '' : '<button type="button" class="btn" data-act="mclose">Skip</button>'}<button type="button" class="btn go" data-act="${last ? 'mclose' : 'mnext'}">${last ? (UI.afterCharge ? 'Begin the descent' : 'To the fire') : 'Next'}</button></div>`;
}
