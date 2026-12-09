/* ============ 3.10.1 "Sight": bodies for the Company and the Hollows, the hero at the camp fire, a boss's trophy rising, old remains ============ */
// Everything here is drawing only. Nothing reads or changes positions, damage, timing or the random stream. Off in pixel mode (sightOn()).

// Floor 7: Tam, Wren and Odo walk in their own bodies (a warrior, a rogue, a conjurer), ghost-tinted as before; the summoned Keeper wears heavy plate.
// Floor 24: the Hollows wear the hero's own class and swing as the hero swings. _ak/_at are what artFor and animFor read; _sty is the strike animPick uses
// on a hero sheet (which has slash, chop and thrust but no "attack").
let sightSX = null, sightSY = null;   // this frame's tile-to-screen (render)
const SIGHT_BODY = { tam: ['hero_warrior', 'slash'], wren: ['hero_rogue', 'thrust'], odo: ['hero_conjurer', 'thrust'], keeper: ['hero_warrior_h', 'slash'] };
function sightBodies() {
  const on = sightOn();
  for (const k in SIGHT_BODY) {
    const d = typeof ALLY !== 'undefined' && ALLY[k]; if (!d) continue;
    if (on && d._sty !== SIGHT_BODY[k][1]) { d._ak = SIGHT_BODY[k][0]; d._at = d.pal ? d.pal.b || '#6fc0b4' : '#6fc0b4'; d._aw = 1; d._an = null; d._sty = SIGHT_BODY[k][1]; }
    else if (!on && d._sty) { d._ak = d._at = d._an = d._sty = undefined; }
  }
  const H = typeof MON !== 'undefined' && MON.hollow; if (!H || !P) return;
  const k = 'hero_' + (P.origin || 'warrior');
  if (on && (H._ak !== k || H._sty !== heroStyle())) { H._ak = k; H._at = H.pal ? H.pal.b : '#2a2040'; H._aw = 1; H._an = null; H._sty = heroStyle(); }
  else if (!on && H._sty) { H._ak = H._at = H._an = H._sty = undefined; }
}
// a Hollow drawn from the hero's own painted frames mixed by the gear he wears now, in ash-violet, holding his weapon. False when the hero's three paintings
// are not all in (then animFor draws it from the plain class sheet, tinted, which still has his class and swing).
const HOLLOW_T = '#4a3a6a';
function hollowTint(c) {
  if (!c) return null; if (c.hol) return c.hol;
  const o = document.createElement('canvas'); o.width = o.height = c.width; o.art = c.art; o.fk = c.fk; o.cre = 1; const x = o.getContext('2d');
  x.drawImage(c, 0, 0); x.globalCompositeOperation = 'color'; x.globalAlpha = 0.85; x.fillStyle = HOLLOW_T; x.fillRect(0, 0, o.width, o.height);
  x.globalCompositeOperation = 'multiply'; x.globalAlpha = 0.45; x.fillStyle = '#2a2040'; x.fillRect(0, 0, o.width, o.height);
  x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.drawImage(c, 0, 0);
  return c.hol = o;   // kept on the mixed frame, so it goes when the mix cache lets that frame go
}
function hollowDraw(e, Q, still, white, drawSprX, sx, sy, x, y, sc) {
  if (!sightOn() || !e.hollow) return false;
  const A = heroAnim(); if (!A || A.M.hero !== 2) return false;
  const F = animPick(e, A, still), flip = e.face < 0, ga = ctx.globalAlpha;
  Q.r *= 0.3; Q.sx = 1 + (Q.sx - 1) * 0.45; Q.sy = 1 + (Q.sy - 1) * 0.45; Q.lift *= 0.4;
  const fr = i => white ? heroFrame(A, i, true) : hollowTint(heroFrame(A, i, false)), c0 = fr(F.i); if (!c0) return false;
  const GR = A.M.grip, w = P.equip.weapon; let g = GR && GR[F.i] ? GR[F.i].slice() : null;
  if (g && F.j >= 0 && GR[F.j]) { const b = GR[F.j]; g[0] += (b[0] - g[0]) * F.k; g[1] += (b[1] - g[1]) * F.k; let d = b[2] - g[2]; d = ((d + 540) % 360) - 180; g[2] += d * F.k; }
  const s = c0.art * sc, fk = c0.fk, X0 = sx(x), Y0 = sy(y) + TS * sc * 0.17 - TS * (Q.lift || 0), PX = u => X0 + (flip ? -1 : 1) * Q.sx * (u - 0.5) * s * TS, PY = v => Y0 + Q.sy * (v - fk) * s * TS;
  const weapon = () => {
    if (!w || !g || F.act === 'death') return; const b = BASES[w.base], W = WPN[b.icon] || WPN.sword, pa = pic(itemKey(w), HOLLOW_T); if (!pa) return;
    const size = Math.round(TS * W[3] * sc), pole = b.icon === 'spear' || b.icon === 'staff'; let ang = g[2]; if (pole && (F.act === 'idle' || F.act === 'walk' || F.act === 'hit')) ang = -78;
    ctx.imageSmoothingEnabled = true; ctx.save(); ctx.translate(PX(g[0]), PY(g[1])); if (flip) ctx.scale(-1, 1); if (g[4]) { ctx.rotate(ang * 0.017453); ctx.scale(g[4], 1); ctx.rotate(0.7854); } else ctx.rotate(ang * 0.017453 + 0.7854); ctx.drawImage(pa, -size * W[1], -size * W[2], size, size); ctx.restore(); ctx.imageSmoothingEnabled = false;
  };
  if (g && g[3]) weapon();
  if (F.j >= 0 && !white) { const c1 = fr(F.j); ctx.globalAlpha = ga * (1 - F.k * 0.55); drawSprX(c0, x, y, sc, flip, 0, Q); if (c1) { ctx.globalAlpha = ga * F.k; drawSprX(c1, x, y, sc, flip, 0, Q); } ctx.globalAlpha = ga; }
  else drawSprX(c0, x, y, sc, flip, 0, Q);
  if (g && !g[3]) weapon();
  return true;
}

// A beaten boss's trophy rises out of the body for 2 s, the first time that boss falls for this hero (the Trophy Hall's own picture). Asked for when the boss is met.
const TROPHY_OF = { 5: 'tr_crown', 10: 'tr_fang', 15: 'tr_phylactery', 20: 'tr_horn', 25: 'tr_lantern' };
function trophyAsk(e) { const f = bossF(e); if (f && sightOn() && TROPHY_OF[f] && !(f === LAST_FLOOR ? P.story.fin : P.story.b[f])) sceneLoad('trophies'); }
function trophyStart(e, f) {
  if (!sightOn() || !e.boss) return; const bf = bossF(e), k = TROPHY_OF[bf]; if (!k) return;
  if (bf === LAST_FLOOR ? P.story.fin : P.story.b[bf]) return;   // only the first time (storyBoss marks it just after)
  fxPush({ k: 'trophy', key: k, x: e.x, y: e.y, dur: 2 });
}
function trophyRise(f, sx, sy) {
  const p = Math.min(1, f.t / f.dur), up = 1 - (1 - p) * (1 - p), a = Math.min(1, f.t / 0.25) * Math.min(1, (f.dur - f.t) / 0.45), S = TS * 1.15;
  const X = sx(f.x) - S / 2, Y = sy(f.y) - TS * (0.4 + up * 1.4) - S / 2; if (a <= 0) return;
  ctx.globalAlpha = a; const ok = atlasDraw('trophies', f.key, X, Y + Math.sin(f.t * 3) * DPR * 2, S); ctx.globalAlpha = 1; f.shown = f.shown || ok;
}

// The hero at the camp fire: the idle frames of their own painted sheet, mixed by the gear worn now, made once into a strip canvas (per look) and played by CSS
// (the strip canvas itself is put into the page: an animation sheet cannot be read back into a picture from file:// or a sandbox). Until the sheets are in, nobody stands there.
const CAMP_HERO = [63, 57, 21];   // feet x %, feet y %, height % of the scene (on the open floor right of the fire, facing it)
let campStrip = { sig: '', cv: null, n: 0, ms: 0 }, campHeroT = 0;
function campHeroStrip() {
  const A = heroAnim(); if (!A || A.M.hero !== 2) return null;
  const E = P.equip, sig = P.origin + '|' + SLOTS.map(sl => E[sl] ? E[sl].base + E[sl].rar + ':' + gearTier(E[sl]) + (sl === 'weapon' ? itemTier(E[sl]) : '') : '-').join(',');
  if (campStrip.sig === sig && campStrip.cv) return campStrip;
  const fr = A.M.acts.idle[0], C = A.M.cell, c = document.createElement('canvas'); c.width = C * fr.length; c.height = C; const x = c.getContext('2d'), w = E.weapon, GR = A.M.grip;
  fr.forEach((i, n) => {
    const f = heroFrame(A, i, false); if (!f) return; const g = GR && GR[i], X = n * C;
    const weapon = () => { if (!w || !g) return; const b = BASES[w.base], W = WPN[b.icon] || WPN.sword, pa = pic(itemKey(w)); if (!pa) return; const size = C * W[3] / f.art, pole = b.icon === 'spear' || b.icon === 'staff', ang = pole ? -78 : g[2];
      x.save(); x.translate(X + g[0] * C, g[1] * C); x.rotate(ang * 0.017453 + 0.7854); x.imageSmoothingEnabled = true; x.drawImage(pa, -size * W[1], -size * W[2], size, size); x.restore(); };
    if (g && g[3]) weapon(); x.drawImage(f, X, 0); if (g && !g[3]) weapon();
  });
  c.className = 'chstrip'; campStrip = { sig, cv: c, n: fr.length, ms: A.M.acts.idle[1] || 260, fk: (C - 6) / C };
  return campStrip;
}
function campHeroHTML() {
  if (!sightOn() || !P) return '';
  const S2 = campHeroStrip();
  if (!S2) { clearTimeout(campHeroT); campHeroT = setTimeout(() => { if (G.mode === 'camp' && UI.tab === 'camp' && heroAnim()) renderPanel(); }, 700); return ''; }
  const F = campFig('hero');   // 3.13: placed and sized by the one rule for everybody on the painting (03i-camp.js)
  setTimeout(() => { const el = document.querySelector('.camphero'); if (el && S2.cv.parentNode !== el) el.appendChild(S2.cv); }, 0);
  return `<i class="camphero" aria-hidden="true" style="left:${F.x}%;top:${F.top.toFixed(2)}%;height:${F.h.toFixed(2)}%;--cn:${S2.n};--cd:${S2.ms * S2.n}ms"></i>`;
}

// Sheet 129: a currency as its painted icon at the height of the words (the name stays in the page, hidden, so a tap still explains it); the word alone without it
const CUR_PIC = { scrap: 'i_scrap', dust: 'c_dust', crystal: 'c_crystal', ember: 'c_ember' };
function curName(k, name) { const u = sightOn() && k && artURL(k); return u ? `<img class="cico" src="${u}" alt=""><i class="vh">${name}</i>` : name; }

// Sheet 130: Dagna at her anvil, Merrow by his stall, Lucky on his crate, small on the camp painting, breathing in two frames (out of step with each other);
// the one whose line is showing "At the fire" glows faintly. From the lazy atlas "people"; without it (or in pixel mode) nobody is drawn, as before.
const CAMP_FOLK = { dagna: [8, 51, 22], merrow: [67, 46, 22], lucky: [44, 61, 22] };   // feet x %, feet y %, cell height % of the scene
function campFolkHTML() {
  if (!sightOn() || !atlasHas('people', 'pe_dagna')) return '';
  const cv = P.story && P.story.cv, who = cv && cv.cur ? cv.cur.who : '';
  let h = '', d = 0;
  for (const k in CAMP_FOLK) {
    const a = atlasPic('people', 'pe_' + k, 0, 'folk'), b = atlasPic('people', 'pe_' + k + '_b', 0, 'folk'); if (!a) return '';   // not in yet: asked for, drawn once it lands
    const F = campFig(k);   // 3.13: the one size rule (03i-camp.js); CAMP_FOLK above is what 3.12 used
    h += `<i class="campfolk${who === k ? ' talk' : ''}" data-who="${k}" aria-hidden="true" style="left:${F.x}%;top:${F.top.toFixed(2)}%;height:${F.h.toFixed(2)}%;--fd:${(-d * 1.3).toFixed(1)}s">${a}${b || ''}</i>`; d++;
  }
  return h;
}
