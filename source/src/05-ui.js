/* ============ UI ============ */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const UI = { tab: 'camp', floor: 1, sheet: null, confirm: null, gemPick: false };
let _hudDirty = true;
function hudDirty() { _hudDirty = true; }
// 3.9: a toast with onTap is a hook: tappable (the rest of the toasts let touches through), kept while plainer toasts make room, and says so
function toast(txt, col, ms, pic, onTap) {
  const d = document.createElement('div'); d.textContent = txt; if (pic) { d.insertAdjacentHTML('afterbegin', pic); d.classList.add('haspic'); } d.style.color = col || '#e8dcc0';
  if (ms) { d.classList.add('long'); if (ms !== 6500) d.style.animationDuration = ms + 'ms'; }
  if (onTap) { const tx = d.lastChild; const w = document.createElement('span'); w.className = 'tt'; d.insertBefore(w, tx); w.appendChild(tx); w.insertAdjacentHTML('beforeend', '<small>Tap to read</small>'); d.classList.add('tap'); d.setAttribute('role', 'button'); d.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); d.remove(); onTap(); }); }
  const t = $('toasts'); t.appendChild(d);
  while (t.children.length > 4) { const old = Array.prototype.find.call(t.children, c => !c.classList.contains('tap')) || t.firstChild; t.removeChild(old); }
  setTimeout(() => d.remove(), ms || 2800);
}
let bannerT = 0;
// 3.10.1: never over a boss entrance (a banner asked for during one waits for it to end); on the painted plaque when the art is on
let bannerQ = null;
// 3.14: every banner is a slim strip in the top band under the HUD (at most 52 px tall), never over the middle of the screen or the hero; same words.
// It sits where the guide card sits, below a lore or unlock card when one is up, and below the boss's bar in a boss fight; toasts under it step down while it shows.
const BAN_H = 52;
function bannerTop() {
  let y = 74; const lo = $('lore'), tu = $('tut');
  if (lo && !lo.hidden) y = Math.max(y, Math.round(lo.getBoundingClientRect().bottom) + 4);
  if (tu && !tu.hidden) y = Math.max(y, Math.round(tu.getBoundingClientRect().bottom) + 4);
  const bb = G.mode === 'dungeon' && (G.boss && G.boss.aggro && !G.boss.dead || G.mini && !G.mini.dead && G.mini.aggro);
  if (bb) y = Math.max(y, Math.max(92, (UI.loreB || 0) + 26) + 18);   // the boss bar (drawn at 92 px, or under the lore card) and its name above it
  return Math.min(y, Math.round(innerHeight * 0.3));
}
function bannerReflow() { const el = $('banner'); if (el && el.classList.contains('show')) el.style.setProperty('--bant', bannerTop() + 'px'); }   // a card that comes up under a showing strip pushes it down
function bannerFit(el) {   // shrink the type until the words fit the strip: the words are never cut
  const b = el.children[0], i = el.children[1]; b.style.fontSize = i.style.fontSize = '';
  for (let n = 0; n < 6 && el.scrollHeight > BAN_H + 0.5; n++) { b.style.fontSize = (20 - n) + 'px'; i.style.fontSize = (12.5 - n * 0.5) + 'px'; }
}
function banner(a, b) { if (typeof FL !== 'undefined' && FL.intro) { bannerQ = [a, b]; return; } snd('u.banner'); const el = $('banner'); el.classList.remove('plq'); el.children[0].textContent = a; el.children[1].textContent = b || ''; el.classList.toggle('one', !b);
  const y = bannerTop(); el.style.setProperty('--bant', y + 'px'); el.classList.remove('show'); bannerFit(el); void el.offsetWidth; el.classList.add('show');
  const tt = parseFloat(getComputedStyle($('toasts')).top) || 132; document.body.style.setProperty('--bano', Math.max(0, y + BAN_H + 4 - tt) + 'px'); document.body.classList.add('banon');
  clearTimeout(bannerT); bannerT = setTimeout(() => { el.classList.remove('show'); document.body.classList.remove('banon'); }, 2600); }

/* ---- audio ---- */
let actx = null, nbuf = null; const lastSfx = {};
function audioInit() { if (actx || (!S.sfx && S.music === false)) return; try { actx = new (window.AudioContext || window.webkitAudioContext)(); nbuf = actx.createBuffer(1, actx.sampleRate * 0.5, actx.sampleRate); const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; actx.onstatechange = audioGreet; audioGreet(); } catch (e) { actx = null; } }
// Browsers only let sound start after the page is allowed to play it. audioKick asks on every chance: at launch, on any touch or key, and on return from the background.
let greeted = false;
function audioGreet() { if (greeted || !actx || actx.state !== 'running') return; greeted = true; if (S.sfx && G.mode === 'title') { try { tone(220, 0.7, 'triangle', 0.07); tone(329.63, 0.7, 'triangle', 0.06, 0, 0.14); tone(440, 1.1, 'sine', 0.06, 0, 0.28); } catch (e) { /* optional */ } } }
function audioKick() { audioInit(); if (actx && actx.state !== 'running') { try { const p = actx.resume(); if (p && p.catch) p.catch(() => { }); } catch (e) { /* blocked until a gesture */ } } }
function audioBlocked() { return (S.sfx || S.music !== false) && (!actx || actx.state !== 'running'); }
function tone(f, d, type, v, f2, dl) { const t = actx.currentTime + (dl || 0), o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + d + 0.03); }
function noise(d, v, freq, dl) { const t = actx.currentTime + (dl || 0), s = actx.createBufferSource(), g = actx.createGain(), f = actx.createBiquadFilter(); s.buffer = nbuf; f.type = 'lowpass'; f.frequency.value = freq; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); s.connect(f); f.connect(g); g.connect(actx.destination); s.start(t); s.stop(t + d + 0.03); }
/* ---- music: a small generative loop per zone ---- */
const music = { gain: null, next: 0, step: 0 };
const PROG = [[0, 3, 7], [-4, 0, 3], [-7, -4, 0], [-5, -1, 2]];
function mnote(f, t, d, type, v) { const o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.025); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(music.gain); o.start(t); o.stop(t + d + 0.05); }
function musicTick() {
  if (!actx || actx.state !== 'running') return;
  try {
    if (!music.gain) { music.gain = actx.createGain(); music.gain.gain.value = 0; const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1700; music.gain.connect(lp); lp.connect(actx.destination); music.next = actx.currentTime + 0.1; }
    const want = S.music !== false && !document.hidden ? 1 : 0, now = actx.currentTime;
    music.gain.gain.setTargetAtTime(want * 0.55 * fireDuck() * sndDuck(), now, 0.6);   // 3.16.1: a little under boss entrances and explosions
    if (!want || music.next < now - 0.5) { music.next = now + 0.08; if (!want) return; }
    const dun = G.mode === 'dungeon' || G.mode === 'dead';
    const mode = dun ? ((G.boss && G.boss.aggro) || (G.mini && G.mini.aggro && !G.mini.dead) || (G.rift && !G.rift.done) || G.ev ? 'fight' : 'delve') : 'camp';
    const ti = dun && G.map ? Math.max(0, THEMES.indexOf(G.map.theme)) : 0, root = [110, 98, 123.47, 87.31, 77.78][ti];
    const spb = mode === 'fight' ? 0.2 : mode === 'delve' ? 0.31 : 0.44, st = x => root * Math.pow(2, x / 12);
    while (music.next < now + 0.25) {
      const k = music.step++, q = k % 8, chord = PROG[Math.floor(k / 8) % 4], t = music.next;
      if (q === 0) { mnote(st(chord[0]) / 2, t, spb * 8.2, 'triangle', 0.11); mnote(st(chord[0] + 7) / 2, t, spb * 8.2, 'sine', 0.05); }
      const tones = [chord[0], chord[1], chord[2], chord[0] + 12], pat = mode === 'camp' ? [0, -1, 2, -1, 1, -1, 3, -1] : [0, 1, 2, 1, 3, 2, 1, 2], pi = pat[q];
      if (pi >= 0 && (mode !== 'delve' || q % 2 === 0 || Math.random() < 0.45)) mnote(st(tones[pi]) * 2, t, spb * 1.9, 'triangle', mode === 'fight' ? 0.06 : 0.045);
      if (mode === 'fight') {
        if (q % 4 === 0) { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.13); g.gain.setValueAtTime(0.26, t); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.16); o.connect(g); g.connect(music.gain); o.start(t); o.stop(t + 0.2); }
        if (q % 4 === 2 && nbuf) { const sN = actx.createBufferSource(), g = actx.createGain(), hp = actx.createBiquadFilter(); sN.buffer = nbuf; hp.type = 'highpass'; hp.frequency.value = 5200; g.gain.setValueAtTime(0.035, t); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.05); sN.connect(hp); hp.connect(g); g.connect(music.gain); sN.start(t); sN.stop(t + 0.07); }
      } else if (q === 4 && Math.random() < 0.35) mnote(st(chord[2] + 12) * 2, t, spb * 5, 'sine', 0.028);
      music.next += spb;
    }
  } catch (e) { /* audio is optional */ }
}

/* ---- gamepad ---- */
const pad = { on: false, prev: [], fi: -1, navT: 0, moving: false, atk: false };
function padPoll() {
  let gp = null;
  try { const l = navigator.getGamepads ? navigator.getGamepads() : []; for (let i = 0; i < l.length; i++) if (l[i] && l[i].connected && l[i].buttons.length >= 10) { gp = l[i]; break; } } catch (e) { return; }
  if (!gp) { if (pad.on) { pad.on = false; document.body.classList.remove('pad'); if (pad.moving && !joy.on) input.mx = input.my = 0; if (pad.atk) input.attack = false; pad.moving = pad.atk = false; } return; }
  if (!pad.on) { pad.on = true; document.body.classList.add('pad'); toast('Gamepad connected', '#8fdc4a'); audioInit(); }
  const b = i => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.5)), hit = i => b(i) && !pad.prev[i];
  const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
  if (G.mode === 'dungeon' && !G.paused) {
    if (!joy.on) { if (Math.hypot(ax, ay) > 0.25) { input.mx = ax; input.my = ay; pad.moving = true; } else if (pad.moving) { pad.moving = false; input.mx = input.my = 0; } }
    const atk = b(0); if (atk !== pad.atk) { input.attack = atk; pad.atk = atk; }
    if (hit(7)) evade();
    [2, 3, 1, 5].forEach((bi, i) => { if (hit(bi) && P.bar[i]) castSkill(P.bar[i]); });
    if (hit(4) || hit(6)) useFlask();
    if (hit(12) && onStairs()) $('bDescend').click();
    if (hit(8)) G.bigMap = !G.bigMap;
    if (hit(9)) openPanel('system');
  } else {
    const root = UI.modal ? $('mcard') : !$('sheet').hidden ? $('card') : !$('panel').hidden ? $('panel') : !$('title').hidden ? $('title') : !$('death').hidden ? $('death') : null;
    if (root) {
      const els = Array.prototype.filter.call(root.querySelectorAll('button:not([disabled])'), e => e.offsetParent !== null);
      let i = els.indexOf(document.activeElement), mv = (hit(13) || hit(15)) ? 1 : (hit(12) || hit(14)) ? -1 : 0;
      if (!mv && Math.abs(ay) > 0.6 && performance.now() > pad.navT) { mv = ay > 0 ? 1 : -1; pad.navT = performance.now() + 190; }
      if (i < 0 && pad.fi >= 0 && els.length && !mv) { i = Math.min(pad.fi, els.length - 1); els[i].focus({ preventScroll: true }); }
      if (mv && els.length) { i = clamp(i < 0 ? Math.max(0, Math.min(pad.fi, els.length - 1)) : i + mv, 0, els.length - 1); els[i].focus(); els[i].scrollIntoView({ block: 'nearest' }); pad.fi = i; }
      if (hit(0) && i >= 0) { pad.fi = i; els[i].click(); }
      if (hit(1) || hit(9)) { if (UI.modal) ACT.mclose(); else if (!$('sheet').hidden) closeSheet(); else if (!$('panel').hidden) closePanel(); }
      if ((hit(4) || hit(5)) && !$('panel').hidden && $('sheet').hidden) { const tabs = tabsFor().map(t => t[0]); UI.tab = tabs[clamp(tabs.indexOf(UI.tab) + (hit(5) ? 1 : -1), 0, tabs.length - 1)]; pad.fi = -1; renderPanel(); }
    }
  }
  pad.prev = gp.buttons.map(x => x.pressed || x.value > 0.5);
}

// 3.16.1 1C: every name the game calls is a row of SND (src/02c-sound.js); x, y: a world point for distance and left/right
function sfx(n, x, y) { snd(n, x, y); }

/* ---- item lookup ---- */
function findItem(id) {
  for (const s of SLOTS) if (P.equip[s] && P.equip[s].id === id) return { it: P.equip[s], where: 'equip', slot: s };
  let i = P.inv.findIndex(x => x.id === id); if (i >= 0) return { it: P.inv[i], where: 'inv', i };
  i = P.shop.findIndex(x => x.id === id); if (i >= 0) return { it: P.shop[i], where: 'shop', i };
  i = P.stash.findIndex(x => x.id === id); if (i >= 0) return { it: P.stash[i], where: 'stash', i };
  return null;
}
// a skill's painted icon as markup, or nothing when there is none (pixel mode, art still loading)
function skillPic(id, cls) { const u = artURL('s_' + id); return u ? `<img class="sic ${cls || ''}" src="${u}" alt="">` : ''; }
function iconOf(it) { const ic = BASES[it.base].icon === 'chest' ? 'chest_i' : BASES[it.base].icon; return artURL(itemKey(it)) || iconURL(ic, { g: RAR[it.rar].col }); }
function cellHTML(it, o) {
  o = o || {};
  if (!it) return `<div class="cell"><span class="gh">${o.ghost || ''}</span></div>`;
  let x = '';
  if (it.plus) x += `<i class="pl">+${it.plus}</i>`;
  const v = o.v, vk = v ? v.k : '';
  if (vk === 'up') x += `<span class="up">▲<small>${v.empty ? '' : Math.min(99, Math.max(1, Math.round((v.off + v.tough) * 100)))}</small></span>`;
  else if (vk === 'diff') x += `<span class="sw">◆</span>`;
  else if (vk === 'down') x += `<span class="dn">▼</span>`;
  else if (o.up) x += `<span class="up">▲</span>`;
  if (it.lk) x += `<span class="lock"></span>`;
  if (isEmber(it)) x += `<span class="emb" title="Ember-touched"></span>`;
  if (it.nw) x += `<span class="nw"></span>`;
  if (it.sock.length) x += `<span class="sk2">${it.sock.map(g => `<i${g ? ` style="background:${g.L ? LGEMS[g.L].col : GEMS[g.k].col}"` : ''}></i>`).join('')}</span>`;
  if (o.lbl) x += `<span class="lbl">${o.lbl}</span>`;
  return `<button type="button" class="cell r${it.rar}${vk ? ' v-' + vk : ''}${it.lk ? ' lk' : ''}" data-act="item" data-id="${it.id}" aria-label="${esc(itemName(it))}${vk ? ', ' + VD_WORD[vk] : ''}${isEmber(it) ? ', Ember-touched' : ''}${it.lk ? ', locked' : ''}"><img src="${iconOf(it)}" alt="">${x}</button>`;
}
const FILT_NAMES = ['Show all', 'Upgrades and rares', 'Legendaries and sets'];
// the three loot switches, shown in the Bag and in Options
function lootOptRows() {
  const tg = (k, nm, d) => `<div class="tog"><div>${nm}<small>${d}</small></div><button type="button" class="mini" data-act="toggle" data-k="${k}">${S[k] ? 'On' : 'Off'}</button></div>`;
  return tg('autoEq', 'Auto-equip sure upgrades', 'Puts a piece on by itself only when it is no worse on Damage and on Toughness, and better on one. It never costs you a power, a set piece or a locked piece.') +
    (lootGate('asMagic') ? tg('asMagic', 'Auto-salvage magic', 'Magic pieces that are not an Upgrade turn into materials as you pick them up.') : '') +
    (P && P.maxFloor < FILTER_FLOOR ? '' : `<div class="tog"><div>Loot filter<small>${['Every piece drops.', 'Magic pieces drop only when they are an Upgrade. The rest fall as scrap.', 'Only Legendary and Set pieces drop. The rest fall as scrap.'][S.filt | 0]}</small></div><button type="button" class="mini" data-act="filt">${FILT_NAMES[S.filt | 0]}</button></div>`);
}
function buyPrice(it) { return itemValue(it) * 4; }
function enchCost(it) { const c = { gold: Math.round(60 * (1 + it.ilvl * 0.2) * (1 + (it.enchN || 0) * 0.4)), dust: 2 }; if (it.rar >= 2) c.crystal = 1; return c; }

function sockCost(it) { return { gold: 100 + it.ilvl * 20, crystal: 2 * (it.sock.length + 1) }; }
function upCost(it) { return it.rar === 0 ? { gold: 20 + it.ilvl * 5, dust: 2 } : { gold: 80 + it.ilvl * 15, dust: 6, crystal: 4 }; }
// The gambler takes Arcane Dust for a piece of the slot you name. Mostly Magic and Rare; a Legendary is 1 in 100, well below drops, and it never touches the dry-floor count.
const GAMBLE = [['weapon', 'Weapon'], ['offhand', 'Off-hand'], ['helm', 'Helm'], ['chest', 'Chest'], ['gloves', 'Gloves'], ['boots', 'Boots'], ['amulet', 'Amulet'], ['ring', 'Ring']];
function gambleCost(kind) { return { dust: Math.round((4 + Math.floor(P.maxFloor / 6)) * (kind === 'amulet' || kind === 'ring' ? 1.5 : 1)) }; }
function gambleRoll(kind) {
  const wa = heroBias().wa, base = kind === 'weapon' ? pick(Object.keys(BASES).filter(k => BASES[k].slot === 'weapon' && BASES[k].attr === wa)) : kind === 'offhand' ? pick(Object.keys(BASES).filter(k => BASES[k].slot === 'offhand' && k !== 'pal')) : kind;
  const r = Math.random(), rar = r < 0.01 && LEGENDS.some(l => l.base === base && !l.old) ? 3 : r < 0.3 ? 2 : 1;
  return makeItem(lootCap(), { base, rar, smart: true });
}
function restock() { P.shop = []; for (let i = 0; i < 10; i++) P.shop.push(makeItem(Math.max(1, lootCap() - rint(0, 2)), { rar: chance(0.3) ? 2 : 1 })); }
function returnGems(it) { it.sock.forEach((g, i) => { if (g) { if (g.L) { if (P.lgems[g.L]) P.lgems[g.L].in = false; } else addGem(g.k, g.t); it.sock[i] = null; } }); }
function gemCount() { let n = 0; for (const k in P.gems) n += P.gems[k]; for (const k in P.lgems) if (!P.lgems[k].in) n++; return n; }

/* ---- panel ---- */
function tabsFor() {
  const T = G.mode === 'camp'
    ? [['camp', 'Camp'], ['bag', 'Bag'], ['hero', 'Hero'], ['skills', 'Skills'], ['forge', 'Forge'], ['trade', 'Trade'], ['stash', 'Stash'], ['gems', 'Gems'], ['chron', 'Chronicle'], ['system', 'System']]
    : [['bag', 'Bag'], ['hero', 'Hero'], ['skills', 'Skills'], ['gems', 'Gems'], ['bounties', 'Bounties'], ['chron', 'Chronicle'], ['system', 'System']];
  return T.filter(t => t[0] === 'forge' ? opened('forge') : t[0] === 'trade' ? opened('trade') : t[0] === 'gems' ? opened('sock') : true);   // a tab appears when its system opens
}
function openPanel(tab) { UI.undo = []; UI.undoSk = [];
  if (G.mode === 'dungeon') G.paused = true;
  if (G.tut) { G.tut.opened = true; $('tut').hidden = true; } else if (UI.unl) { tutHide(); document.body.classList.remove('unlon'); }   // an open card comes back after the menu closes
  input.mx = input.my = 0; input.attack = false; joy.on = false;
  if (tab) UI.tab = tab;
  if (!tabsFor().some(t => t[0] === UI.tab)) UI.tab = tabsFor()[0][0];
  $('panel').hidden = false; $('closeP').hidden = G.mode === 'camp';
  UI.confirm = null; renderPanel();
}
function closePanel() { UI.lvlHead = ''; if (G.mode === 'camp') return; for (const it of P.inv) delete it.nw; $('panel').hidden = true; closeSheet(); G.paused = !!UI.modal; recalc(); bagScan(); for (const g of G.items) if (g.k === 'item') g.v = undefined; hudDirty(); saveLocal(); if (G.tut) tutShow(); }
function closeSheet() { UI.sheet = null; UI.gemPick = false; $('sheet').hidden = true; }
function renderPanel() {
  if ($('panel').hidden) return;
  recalc();
  const body = (G.tut ? tutPanelHint() : '') + (UI.lvlHead && (UI.tab === 'skills' || UI.tab === 'hero') ? `<p class="lvlhead">${esc(UI.lvlHead)}</p>` : '') + TABS[UI.tab]();   // 3.13.2: the page first, the tab dots after it (a page clears its own dots as it draws: the Chronicle's were one draw behind)
  $('tabs').innerHTML = tabsFor().map(t => `<button type="button" data-act="tab" data-t="${t[0]}" class="${t[0] === UI.tab ? 'on' : ''}">${t[1]}${(t[0] === 'hero' && (P.pts || P.pg.pts)) || (t[0] === 'skills' && ((P.sp && opened('points')) || talentsOpen())) || ((t[0] === 'camp' || t[0] === 'bounties') && P.bounties.some(b => b.done)) || (t[0] === 'chron' && (storyNew() || ledgerDot())) ? '<span class="dot"></span>' : ''}</button>`).join('');
  const keep = $('pbody').scrollTop, same = $('pbody').dataset.tab === UI.tab;
  $('pbody').innerHTML = body;
  $('pbody').dataset.tab = UI.tab; $('pbody').scrollTop = same ? keep : 0;
  $('pfoot').innerHTML = `<span style="color:var(--gold)">${curName('c_gold', 'Gold')} <b>${fmt(P.gold)}</b></span>` + Object.keys(MATS).map(k => `<span style="color:${MATS[k].col}">${curName(CUR_PIC[k], MATS[k].name)} <b>${P.mats[k] || 0}</b></span>`).join('');
  const on = $('tabs').querySelector('.on'); if (on && !same) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  if (UI.sheet) renderSheet();
  campBarSync();   // 3.13
}
/* ---- the Codex ---- */
function codexSlab() {
  if (!opened('codex') && !CODEX_SLOTS.some((c, i) => cxOpen(i))) return '';
  const n = codexCount(), set = P.relics.filter((k, i) => k && P.codex[k] && cxOpen(i)).length, slots = CODEX_SLOTS.filter((c, i) => cxOpen(i)).length, open = Math.min(slots, n) - set;
  return `<button type="button" class="btn${open > 0 ? ' go' : ''}" data-act="modal" data-k="codex" style="margin-top:8px">Codex of Embers<small>${n ? n + ' powers known · ' + set + ' of ' + slots + ' bound' + (open > 0 ? ' · a slot is empty' : '') : 'salvage a legendary to keep its power'}</small></button>`;
}
function codexHTML() {
  const camp = G.mode === 'camp', cls = UI.cx || 'W', n = codexCount(), N = { might: 'Might', finesse: 'Finesse', sorcery: 'Sorcery', conjure: 'Conjuring' }, tag = L => L.sk ? SKILLS[L.sk].name : L.sch ? N[L.sch] + (L.sch2 ? ' and ' + N[L.sch2] : '') : 'Any hero';
  let h = `<h4>Codex of Embers</h4><p class="hint">Salvage a legendary and its power is written here for good. Bind one power of each kind and it works whatever you wear. ${n} known.${camp ? ' Binding is free.' : ' Powers can be changed at camp.'}</p>`;
  h += '<div class="cxslots">' + CODEX_SLOTS.map((c, i) => { const k = P.relics[i], L = k && P.codex[k] ? LEGEND_BY_POWER[k] : null, op = cxOpen(i); return `<button type="button" class="cxs${cls === c[0] ? ' on' : ''}${L && op ? ' full' : ''}" data-act="cxclass" data-k="${c[0]}">${(L && op ? relicPic(k, 40) : '') || atlasPic('icons', 'cx_' + c[0], 40, 'dim')}<small>${c[1]}</small><b>${!op ? 'Floor ' + c[3] : L ? L.name : 'Empty'}</b></button>`; }).join('') + '</div>';
  const i = CODEX_SLOTS.findIndex(c => c[0] === cls), cur = P.relics[i], all = LEGENDS.filter(L => relicClass(L.power) === cls), known = all.filter(L => P.codex[L.power]), unk = all.filter(L => !P.codex[L.power] && !L.old), op = cxOpen(i);
  h += `<p class="hint">${CODEX_SLOTS[i][1]} powers come ${CODEX_SLOTS[i][2]}.${op ? '' : ' <b style="color:var(--gold)">This slot opens when you reach floor ' + CODEX_SLOTS[i][3] + '.</b>'}</p>`;
  for (const L of known) { const on = cur === L.power, worn = SLOTS.some(sl => P.equip[sl] && P.equip[sl].power === L.power); h += `<div class="cxp${on ? ' on' : ''}"><div>${relicPic(L.power, 48, 'cxe')}<b>${L.name}</b> <small>${tag(L)}${L.old ? ' · no longer found' : ''}</small><p>${L.desc}</p>${provHTML(provText(L.power))}${worn && !on ? '<p class="sub">You are wearing this one, so binding it adds nothing.</p>' : ''}</div>${camp && op ? `<button type="button" class="mini" data-act="cxset" data-p="${on ? '' : L.power}">${on ? 'Unbind' : 'Bind'}</button>` : on && op ? '<span class="sub">Bound</span>' : ''}</div>`; }
  if (!known.length) h += '<p class="hint">None of these found yet.</p>';
  if (unk.length) h += `<p class="sub" style="margin-top:10px">Still out there: ${unk.map(L => { const k = BASES[L.base].kind.toLowerCase(), a = /^[aeiou]/.test(k) ? 'an ' : 'a '; return a + k + (L.sk ? ' that bends ' + SKILLS[L.sk].name : L.sch ? ' for ' + tag(L) : ''); }).join(' · ')}</p>`;
  return h + '<button type="button" class="btn" data-act="mclose">Close</button>';
}
function powerHTML(st) { return `<div class="kv two"><span>Attack damage/s</span><b>${fmt(st.dps)}</b><span>Skill power</span><b>${fmt(st.skillPow)}</b><span>Toughness</span><b>${fmt(st.tough)}</b><span>Life</span><b>${st.maxHp}</b></div>`; }
const TABS = {
  camp() {
    const f = UI.floor = clamp(UI.floor, 1, P.maxFloor), th = themeFor(f), boss = f % 5 === 0;
    // 3.7: with the painting in, the tab opens on the camp itself, and Descend comes straight after it; without it the tab is exactly as before
    const sc = document.body.classList.contains('camped') && !S.pixel, zf = Math.min(4, Math.floor((f - 1) / 5)), zs = sc && (P.zc & (1 << zf)) ? SCENES['zone' + zf] : null;
    if (sc && (P.zc & (1 << zf)) && !zs) sceneLoad('zone' + zf, z => { if (z && UI.tab === 'camp' && G.mode === 'camp') renderPanel(); });
    const head = `<h3>The Last Fire <small>${P.story.end ? ENDINGS[P.story.end].title + ' · ' : ''}Level ${P.level} ${ORIGINS[P.origin].name}</small></h3>`;
    const msgs = `${UI.runMsg ? `<p class="hint" style="color:#f3c98a">${UI.runMsg}</p>` : ''}
    ${P.note36 ? `<div class="pnote"><small>What is new</small><b>Your gear has been reforged</b><p>Loot follows simpler rules now. Every piece you own has fewer, bigger stat lines, and your gems are now Rubies, Sapphires and Emeralds.${P.note36 === 2 ? ' Plain magic drops now fall as scrap. You can change that in the Bag.' : ''}</p><button type="button" data-act="note36">Got it</button></div>` : ''}
    ${unlockNotes()}`;
    const why = (P.story && P.story.cv && (P.story.cv.n | 0) > 3) ? '' : `<p class="hint campwhy"><b>The camp is safe ground.</b> Nothing attacks here. ${opened('forge') ? 'Sell and forge what you found' : 'Sort what you found'}, spend your points, collect bounties, then go back down. Leaving a floor for camp ends that floor: when you descend again it is laid out fresh, and you may pick any floor you have already reached.</p>`;
    const slab = `<div class="slab${zs && zs.ok ? ' zcbg' : ''}"${zs && zs.ok ? ` style="--zc:url(${zs.url})"` : ''}>
      <div class="floorsel">
        <button type="button" class="mini" data-act="floor" data-d="-5" ${f <= 1 ? 'disabled' : ''}>−5</button>
        <button type="button" class="mini" data-act="floor" data-d="-1" ${f <= 1 ? 'disabled' : ''}>−</button>
        <div><b>Floor ${f}</b><small>${th.name}${boss && f !== LAST_FLOOR ? ' · boss lair' : ''}${floorNote(f)}</small></div>
        <button type="button" class="mini" data-act="floor" data-d="1" ${f >= P.maxFloor ? 'disabled' : ''}>+</button>
        <button type="button" class="mini" data-act="floor" data-d="5" ${f >= P.maxFloor ? 'disabled' : ''}>+5</button>
      </div>
      ${worldDescendHTML()}${codexSlab()}
    </div>`;   // 3.13: Descend is the bar pinned above the currency bar (03i-camp.js); the deepest-floor line is gone
    const fire = atFireHTML() + keepRowHTML(), nu = urList().length, wl = worldCampHTML();   // 3.12: the world's line under the heading; keepsakes without a picture as a row of names
    return (sc ? `<div class="campscene notip${sightOn() ? ' sight' : ''}${worldCampClass()}${fireClass()}">${head}${CAMP_SPOTS.filter(c => (!c[6] || opened(c[6])) && (c[7] ? hallReady() && trophyCount() > 0 : tabsFor().some(t => t[0] === c[0]))).map(c => `<button type="button" class="spot${c[7] ? ' sphall' : ''}" ${c[7] ? `data-act="modal" data-k="${c[7]}"` : `data-act="tab" data-t="${c[0]}"`} aria-label="${c[1]}${c[0] === 'chron' && nu ? ', ' + nu + ' unread' : ''}" style="left:${c[2] - c[4] / 2}%;top:${c[3] - c[5] / 2}%;width:${c[4]}%;height:${c[5]}%"><span>${c[1]}${c[0] === 'chron' && nu ? `<i class="ucount">${nu}</i>` : ''}</span></button>`).join('')}${campSceneExtra()}${keepsakesHTML()}${famRestHTML()}${typeof campHeroHTML === 'function' ? campFolkHTML() + campHeroHTML() + campCandlesHTML() : ''}<i class="wwash"></i><i class="cfire"></i><i class="cemb"><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b></i>${fireHTML()}</div>` + wl + fire + slab + endgameHTML() + msgs + descentHTML() + why : head + wl + fire + msgs + why + descentHTML() + slab + endgameHTML()) + `
    <div class="slab"><div class="row sp"><b style="font:400 22px var(--display);color:#f3c98a">Bounty board</b><span class="hint">claim rewards here</span></div>${bountyHTML()}</div>
    ${P.pts || (P.sp && opened('points')) ? `<p class="hint">${P.pts ? `<b style="color:var(--gold)">${P.pts} attribute points</b> to spend in Hero. ` : ''}${P.sp && opened('points') ? `<b style="color:var(--gold)">${P.sp} skill points</b> to spend in Skills.` : ''}</p>` : ''}`;   // 3.13: the power numbers, the kills row and the Forge/Trade hint are gone (the Hero tab has them)
  },
  bag() {
    const vs = bagVerdicts(); sortInv(vs);
    const n = { up: 0, diff: 0, down: 0 }, grp = it => { const sl = BASES[it.base].slot; return sl === 'weapon' || sl === 'offhand' ? 'wep' : sl === 'amulet' || sl === 'ring' ? 'jew' : 'arm'; };
    for (const it of P.inv) n[vs.get(it.id).k]++;
    G.bagUp = n.up;
    const F = UI.bagF || 'all', hit = it => { const v = vs.get(it.id); return F === 'all' || (F === 'up' ? v.k === 'up' : F === 'diff' ? v.k === 'diff' : grp(it) === F); };
    const shown = P.inv.filter(hit), cells = shown.map(it => cellHTML(it, { v: vs.get(it.id) }));
    if (F === 'all') for (let i = P.inv.length; i < Math.max(20, Math.ceil(P.inv.length / 5) * 5); i++) cells.push('<div class="cell"></div>');
    const chip = (k, nm, c) => `<button type="button" data-act="bagf" data-k="${k}" class="${F === k ? 'on' : ''}">${nm}${c ? ' <b>' + c + '</b>' : ''}</button>`;
    // Salvage all of one grade: one confirm, with a warning when a piece in it is an Upgrade. Locked, Legendary and Set pieces are never touched.
    const sa = r => { const Ls = P.inv.filter(it => it.rar === r && !it.lk), ups = Ls.filter(it => vs.get(it.id).k === 'up').length, cf = UI.confirm === 'salvall' + r; return r === 0 && !Ls.length ? '' : `<button type="button" class="btn${cf && ups ? ' warn' : ''}" data-act="salvall" data-r="${r}" ${Ls.length ? '' : 'disabled'}>${cf ? 'Tap again: salvage ' + Ls.length + `<small>${ups ? 'Careful: ' + ups + (ups > 1 ? ' are Upgrades' : ' is an Upgrade') : 'none is an Upgrade'}</small>` : 'Salvage all ' + RAR[r].name + ' (' + Ls.length + ')'}</button>`; };
    return heroDollHTML(true) + `<h3>Worn</h3><div class="grid">${SLOTS.map(s => cellHTML(P.equip[s], { ghost: SLOTNAME[s] })).join('')}</div>
    ${powerHTML(G.st)}
    <div class="row sp"><h3>Bag <small>${P.inv.length}/${INV_MAX}</small></h3><button type="button" class="btn" data-act="sort">Sort: ${(SORTS.find(x => x[0] === (S.sort || 'best')) || SORTS[0])[1]}</button></div>
    <p class="bagsum"><span class="${n.up ? 'u' : ''}">▲ ${n.up} Upgrade${n.up === 1 ? '' : 's'}</span><span class="${n.diff ? 's' : ''}">◆ ${n.diff} Different</span><span class="${n.down ? 'd' : ''}">▼ ${n.down} Downgrade${n.down === 1 ? '' : 's'}</span></p>
    <div class="chips">${chip('all', 'All')}${chip('up', 'Upgrades', n.up)}${chip('diff', 'Different', n.diff)}${chip('wep', 'Weapons')}${chip('arm', 'Armor')}${chip('jew', 'Jewelry')}</div>
    <div class="grid">${cells.join('') || '<p class="hint" style="grid-column:1/-1">Nothing here.</p>'}</div>
    ${n.up ? `<button type="button" class="btn up" data-act="equipups">Equip ${n.up === 1 ? 'the Upgrade' : 'all ' + n.up + ' Upgrades'}</button>` : ''}
    <div class="row">${sa(0)}${sa(1)}${sa(2)}</div>
    <p class="legend"><i><span style="color:var(--good)">▲</span> Upgrade</i><i><span style="color:var(--gold)">◆</span> Different: your call</i><i><span style="color:var(--bad)">▼</span> Downgrade</i><i><span style="color:var(--gold)">◤</span> locked</i></p>
    <div class="slab"><b>Loot</b>${lootOptRows()}
    <p class="hint">Each piece is weighed on Damage and Toughness against what you wear.${P.mix && P.mix.n >= 300 ? ' Lately ' + Math.round(offWeight() * 100) + '% of your damage has come from skills and minions, so Damage is weighed to match.' : ''} Legendary, Set and locked pieces are never salvaged for you. Lock a piece from its card to keep it.</p></div>`;
  },
  hero() {
    const st = G.st, a = (k, nm, d) => `<div>${nm}<small>${d}</small></div><b>${st[k]}</b><button type="button" class="mini" data-act="attr" data-k="${k}" data-n="1" ${P.pts < 1 ? 'disabled' : ''}>+1</button><button type="button" class="mini" data-act="attr" data-k="${k}" data-n="5" ${P.pts < 5 ? 'disabled' : ''}>+5</button>`;
    const kv = rows => `<div class="kv two">${rows.map(r => `<span>${r[0]}</span><b>${r[1]}</b>`).join('')}</div>`;
    const pc = v => Math.round(v) + '%';
    return heroDollHTML(false) + boonListHTML() + `<h3>${ORIGINS[P.origin].name} <small>Level ${P.level}${P.level >= LVL_CAP ? ' · Paragon ' + P.pg.lvl + ' · ' + fmt(P.pg.xp) + '/' + fmt(pgNeed(P.pg.lvl)) : ' · ' + fmt(P.xp) + '/' + fmt(xpNeed(P.level))} xp${P.hc ? ' · Hardcore' : ''}</small></h3>
    <div class="slab"><div class="row sp"><b>Attributes</b><span style="color:${P.pts ? 'var(--gold)' : 'var(--dim)'}">${P.pts} points${UI.undo && UI.undo.length ? ` <button type="button" class="mini undo" data-act="attrundo">Undo +${UI.undo[UI.undo.length - 1].n}</button>` : ''}</span></div>
    <div class="row sp"><span class="hint" style="margin:0">${P.autoAttr ? 'Points are spent for you as you level, on ' + { str: 'Strength', dex: 'Dexterity', int: 'Intellect', vit: 'Vitality' }[autoMain()] + ' and ' + (autoMain() === 'vit' ? 'Intellect' : 'Vitality') + '.' : 'You spend points yourself.'}</span><button type="button" class="mini${P.autoAttr ? ' on' : ''}" data-act="autoattr">Auto ${P.autoAttr ? 'on' : 'off'}</button></div>
    <div class="attr">${a('str', 'Strength', 'Sword, axe, mace and Might damage. Armor.')}${a('dex', 'Dexterity', 'Dagger, spear and Finesse damage. Crit, speed, dodge.')}${a('int', 'Intellect', 'Staff and Sorcery damage. Mana.')}${a('vit', 'Vitality', 'Life and life regen. Conjuring and minion damage.')}</div></div>
    ${P.level >= LVL_CAP || P.pg.lvl ? `<div class="slab"><div class="row sp"><b style="color:#6fd0ff">Paragon ${P.pg.lvl}</b><span style="color:${P.pg.pts ? 'var(--gold)' : 'var(--dim)'}">${P.pg.pts} points</span></div>
    <div class="attr">${Object.keys(PARAGON).map(k => `<div>${PARAGON[k][0]}<small>${PARAGON[k][1]}</small></div><b>${P.pg[k]}</b><button type="button" class="mini" data-act="pg" data-k="${k}" data-n="1" ${P.pg.pts < 1 ? 'disabled' : ''}>+1</button><button type="button" class="mini" data-act="pg" data-k="${k}" data-n="5" ${P.pg.pts < 5 ? 'disabled' : ''}>+5</button>`).join('')}</div>
    <button type="button" class="btn" data-act="pgreset" ${P.pg.might + P.pg.vigor + P.pg.guard + P.pg.fortune ? '' : 'disabled'}>Reset paragon points<small>free</small></button></div>` : `<p class="hint">Level ${LVL_CAP} is the cap. After it, experience earns paragon points with no limit.</p>`}
    <div class="slab"><b>Offense</b>${kv([['Weapon damage', Math.round(st.wmin) + '–' + Math.round(st.wmax)], ['Attacks/s', st.aps.toFixed(2)], ['Attack damage/s', fmt(st.dps)], ['Skill power', fmt(st.skillPow)], ['Critical chance', st.crit.toFixed(1) + '%'], ['Critical damage', pc(st.critMult * 100)], ['Life steal', st.leech.toFixed(1) + '%'], ['Life per hit', st.loh], ['Cooldown cut', pc(st.cdr)], ['Stun chance', pc(st.stun)]])}</div>
    <div class="slab"><b>Defense</b>${kv([['Toughness', fmt(st.tough)], ['Life', st.maxHp], ['Mana', st.maxMp], ['Armor', st.armor + ' (' + pc(armorDR(st.armor, Math.max(G.floor, 1)) * 100) + ')'], ['Dodge', pc(st.dodge)], ['Close quarters', st.melee ? '-15% damage' : 'ranged: none'], ['Block', pc(st.block)], ['Thorns', st.thorns], ['Fire resist', pc(st.res.fire)], ['Cold resist', pc(st.res.cold)], ['Lightning resist', pc(st.res.light)], ['Poison resist', pc(st.res.pois)], ['Life regen/s', st.hpRegen.toFixed(1)], ['Mana regen/s', st.mpRegen.toFixed(1)]])}</div>
    <p class="hint">Tap any stat, here or on an item, for what it means.</p>
    <div class="slab"><b>Fortune</b>${kv([['Magic find', pc(st.mf)], ['Gold find', pc(st.gf)], ['Move speed', '+' + pc(st.move)], ['Experience', '+' + pc(st.xp)], ['Sparks', sparkCount() + ' of ' + SPARK_MAX]])}</div>
    ${G.mode === 'camp' ? `<button type="button" class="btn warn" data-act="respec">${UI.confirm === 'respec' ? 'Tap again to respec' : 'Respec attributes and skills'}<small>free at camp: every point comes back</small></button>` : ''}`;
  },
  skills() {
    const pts = opened('points');
    let s = talentHTML() + `<div class="row sp"><h3>Skills</h3>${!pts ? `<span class="hint" style="margin:0">Skill points open on floor ${unlockFloor('points')}${P.sp ? ' · ' + P.sp + ' kept for you' : ''}</span>` : `<span style="color:${P.sp ? 'var(--gold)' : 'var(--dim)'}">${P.sp} points${UI.undoSk && UI.undoSk.length ? ` <button type="button" class="mini undo" data-act="learnundo">Undo ${SKILLS[UI.undoSk[UI.undoSk.length - 1]].name}</button>` : ''}</span>`}</div>
    <div class="bar">${P.bar.map((id, i) => `<div>${id ? `${skillPic(id, 'bar') || `<b style="color:${SCHOOLS[SKILLS[id].school].col}">${SKILLS[id].ab}</b>`}${SKILLS[id].name}` : `<b style="color:var(--dim)">${i + 1}</b>empty`}</div>`).join('')}</div>`;
    const mine = SKILLS[ORIGINS[P.origin].skill] ? SKILLS[ORIGINS[P.origin].skill].school : null;   // your own school first
    for (const sc of Object.keys(SCHOOLS).sort((a, b) => (b === mine) - (a === mine))) {
      const S_ = SCHOOLS[sc];
      if (sc !== mine && !opened('schools')) { s += `<div class="slab"><div class="row sp"><b style="color:${S_.col};font:400 22px var(--display);opacity:.6">${S_.name}</b><span class="hint">${lockText('schools')}</span></div></div>`; continue; }
      s += `<div class="slab"><div class="row sp"><b style="color:${S_.col};font:400 22px var(--display)">${S_.name}${sc === mine ? ' <small style="font:13px var(--body, inherit);color:var(--gold)">your class</small>' : ''}</b><span class="hint">${S_.blurb}</span></div>`;
      for (const id in SKILLS) {
        const k = SKILLS[id]; if (k.school !== sc) continue;
        const r = baseRank(id), er = rank(id), show = Math.max(1, er);   // r = points spent, er = with +ranks from gear
        s += `<div class="skill"><div class="rune" style="color:${S_.col};border-color:${r ? S_.col : '#33281f'};${k.active ? '' : 'border-radius:50%'}">${skillPic(id, r ? '' : 'off') || k.ab}</div>
        <div><b>${k.name}</b> <span class="pips">${'●'.repeat(r)}${'○'.repeat(MAX_RANK - r)}</span>${er > r ? ` <span style="color:var(--good)">+${er - r} from gear</span>` : ''}
        <p>${k.desc(show)}${k.active ? ` <span style="color:#7a9ad8">${k.cost} mana · ${k.cd}s</span>` : ''}</p>
        ${r && r < MAX_RANK && pts ? `<p style="color:#6a8a5a">Next: ${k.desc(er + 1)}</p>` : ''}
        ${k.active && r ? `<div class="slots">Slot ${[0, 1, 2, 3].map(i => `<button type="button" data-act="assign" data-id="${id}" data-i="${i}" class="${P.bar[i] === id ? 'on' : ''}">${i + 1}</button>`).join('')}</div>` : ''}${k.active ? runeHTML(id, er) : ''}</div>
        ${pts ? `<button type="button" class="mini" data-act="learn" data-id="${id}" ${P.sp < 1 || r >= MAX_RANK ? 'disabled' : ''}>${r ? '+1' : 'Learn'}</button>` : '<span></span>'}</div>`;
      }
      s += '</div>';
    }
    return s + `<p class="hint">Squares are active skills for your bar. Circles are passives, always on. Every skill uses your weapon's damage. ${opened('runes') ? 'Every active skill you know takes one of three runes that change its shape; swap freely out of a fight.' : 'Runes open on floor ' + unlockFloor('runes') + '.'}${opened('talents') ? '' : ' Talents open on floor ' + unlockFloor('talents') + '.'}</p>`;
  },
  forge() {
    const all = SLOTS.map(s => P.equip[s]).filter(Boolean);
    return `<h3>${facePic('smith', 56)}${campName('dagna') ? esc(campName('dagna')) + ' · ' : ''}The Forge</h3><p class="hint">Tap a piece to work it. Temper raises its damage or armor 8% a level, up to +10. Reroll one stat line if it does not suit you. Sockets take gems.</p>
    <b>Worn</b><div class="grid">${all.map(it => cellHTML(it)).join('') || '<p class="hint">Nothing equipped.</p>'}</div>
    <b>Bag</b><div class="grid">${P.inv.map(it => cellHTML(it)).join('') || ''}</div>${P.inv.length ? '' : '<p class="hint">Your bag is empty.</p>'}`;
  },
  trade() {
    const gb = (k, nm) => `<button type="button" class="btn" data-act="gamble" data-k="${k}" ${!canPay(gambleCost(k)) || P.inv.length >= INV_MAX ? 'disabled' : ''}>${nm}<small>${costText(gambleCost(k))}</small></button>`;
    const fc = 250 * Math.pow(P.flask.max - 2, 2), pc = 200 * Math.pow(P.flask.pot + 1, 2);
    const shop = opened('shop');
    const mw = campName('merrow') ? esc(campName('merrow')) + ' · ' : '';
    return (shop ? `<h3>${facePic('trader', 56)}${mw}Merchant <small>new stock after each descent</small></h3>
    <div class="grid">${P.shop.map(it => { const v = verdict(it); return cellHTML(it, { lbl: fmt(buyPrice(it)), v }); }).join('') || '<p class="hint">Sold out.</p>'}</div>` : `<h3>${facePic('trader', 56)}${mw}Trader</h3><p class="hint">For now the trader only buys. He sells gear and flask upgrades from floor ${unlockFloor('shop')}.</p>`) + `
    ${lootGate('gamble') ? `<h3>${facePic('gambler', 44)}${campName('lucky') ? esc(campName('lucky')) + ' · ' : ''}Gambler <small>${P.mats.dust || 0} Arcane Dust</small></h3><p class="hint">Name a slot and pay in Arcane Dust for a mystery piece. Mostly Magic and Rare. Monsters drop Legendaries far more often than he does.</p>
    <div class="row gmb">${GAMBLE.map(g => gb(g[0], g[1])).join('')}</div>` : ''}

    ${shop ? `<h3>Flask</h3>
    <div class="row"><button type="button" class="btn" data-act="flask" data-k="max" ${P.flask.max >= 6 || P.gold < fc ? 'disabled' : ''}>${P.flask.max >= 6 ? 'Charges maxed' : 'Add a charge'}<small>${P.flask.max} charges${P.flask.max < 6 ? ' · ' + fmt(fc) + ' gold' : ''}</small></button>
    <button type="button" class="btn" data-act="flask" data-k="pot" ${P.flask.pot >= 5 || P.gold < pc ? 'disabled' : ''}>${P.flask.pot >= 5 ? 'Potency maxed' : 'Stronger brew'}<small>heals ${45 + P.flask.pot * 5}%${P.flask.pot < 5 ? ' · ' + fmt(pc) + ' gold' : ''}</small></button></div>` : ''}
    <div class="row sp"><h3>Sell</h3><div class="row"><button type="button" class="btn" data-act="sellall" data-r="0">${UI.confirm === 'sellall0' ? 'Tap again' : 'Sell commons'}</button><button type="button" class="btn" data-act="sellall" data-r="1">${UI.confirm === 'sellall1' ? 'Tap again' : 'Sell magic'}</button></div></div>
    <div class="grid">${P.inv.map(it => cellHTML(it, { lbl: fmt(itemValue(it)) })).join('')}</div>${P.inv.length ? '' : '<p class="hint">Nothing to sell.</p>'}`;
  },
  stash() {
    const cur = computeStats();
    const pad = n => { let x = ''; for (let i = n; i < Math.max(10, Math.ceil(n / 5) * 5); i++) x += '<div class="cell"></div>'; return x; };
    return `<h3>Stash <small>${P.stash.length}/${STASH_MAX}</small></h3><p class="hint">Gear kept here is safe and out of your bag. Tap a piece to move it either way.</p>
    <div class="grid">${P.stash.map(it => { const v = verdict(it, cur); return cellHTML(it, { v }); }).join('')}${pad(P.stash.length)}</div>
    <h3>Bag <small>${P.inv.length}/${INV_MAX}</small></h3><div class="grid">${P.inv.map(it => cellHTML(it, { v: verdict(it, cur) })).join('')}${pad(P.inv.length)}</div>`;
  },
  bounties() { return `<h3>Bounties</h3><p class="hint">Progress counts on any floor. Claim rewards at camp.</p>${bountyHTML()}`; },
  gems() {
    const keys = Object.keys(P.gems).sort();
    let s = `<h3>Gem pouch</h3><p class="hint">Socket a gem from any item with an open socket. A Ruby adds damage, a Sapphire adds life and an Emerald adds recovery, whatever it sits in. Three of a kind join into the next grade on their own.</p>`;
    if (!keys.length) s += '<p class="hint">No gems yet. Elites, chests and bosses drop them.</p>';
    for (const key of keys) {
      const k = key.slice(0, -1), t = +key.slice(-1), g = GEMS[k], n = P.gems[key];
      s += `<div class="gemrow"><img src="${artURL('i_gem', g.col) || iconURL('gem', { g: g.col })}" alt=""><div><b style="color:${g.col}">${GEM_TIERS[t]} ${g.name}</b> × ${n}<small>${STAT_FMT[g.s[0]](g.s[1][t])}</small></div></div>`;
    }
    s += `<h3>Legendary gems <small>${P.shards} rift shards</small></h3><p class="hint">Bought and ranked up with rift shards. Each fits any socket, and you hold one of each.</p>`;
    for (const id in LGEMS) {
      const g = LGEMS[id], lg = P.lgems[id], c = lg ? lgUpCost(lg.r) : 3;
      s += `<div class="gemrow"><img src="${artURL('i_gem', g.col) || iconURL('gem', { g: g.col })}" alt=""><div><b style="color:${g.col}">${g.name}</b>${lg ? ' · rank ' + lg.r + (lg.in ? ' · socketed' : '') : ''}<small>${g.desc(lg ? lg.r : 1)}</small></div>
      <button type="button" class="mini" data-act="${lg ? 'lup' : 'lbuy'}" data-id="${id}" ${(lg && lg.r >= LGEM_MAX) || P.shards < c ? 'disabled' : ''}>${lg ? (lg.r >= LGEM_MAX ? 'Max' : 'Rank up') : 'Buy'}${lg && lg.r >= LGEM_MAX ? '' : `<small>${c} shard${c > 1 ? 's' : ''}</small>`}</button></div>`;
    }
    return s;
  },
  chron() { return chronHTML(); },
  system() {
    const nf = FEATS.filter(f => P.feats[f[0]]).length;
    return `<h3>System${G.mode === 'dungeon' ? ' <small>Paused</small>' : ''}</h3><div class="slab">${optRows(true)}</div>
    <div class="slab"><b>Help</b><p class="hint">Controls, combat, loot, the forge and the endgame, all in one place.</p><div class="row"><button type="button" class="btn" data-act="modal" data-k="guide">Open the Guide</button>${G.mode === 'camp' ? '<button type="button" class="btn" data-act="replaytut">Replay the tutorial</button>' : ''}</div></div>
    <div class="slab"><b>Records</b><div class="kv two"><span>Monsters slain</span><b>${fmt(P.kills)}</b><span>Bosses slain</span><b>${P.bossKills}</b><span>Deepest floor</span><b>${P.maxFloor}</b><span>Deaths</span><b>${P.deaths}</b><span>Highest rift</span><b>${P.riftMax || 0}</b><span>Dread unlocked</span><b>${P.dreadMax || 0}</b><span>Hoarders caught</span><b>${P.cnt.hoard}</b><span>Vaults opened</span><b>${P.cnt.vault}</b><span>Time in the dungeon</span><b>${playTime()}</b><span>Feats</span><b>${nf} of ${FEATS.length}</b></div><button type="button" class="btn" data-act="modal" data-k="feats">${hallReady() ? 'Trophy hall' : 'View feats'}</button></div>
    <div class="slab"><b>Play log</b><p class="hint">Records how each sitting went (time, floors, skills used, what killed you) so the game can be tuned on evidence. Gameplay only. ${cloud.logDoc ? 'Kept on this device and with your save in your Claude account.' : 'Kept on this device and never sent anywhere.'}</p>${optLog()}<div class="row"><button type="button" class="btn" data-act="modal" data-k="playlog">View and copy the log</button><button type="button" class="btn warn" data-act="clearlog">${UI.confirm === 'clearlog' ? 'Tap again to erase' : 'Erase the log'}</button></div></div>
    <div class="slab"><b>Save</b><p class="hint">${cloud.state === 'cloud' ? 'Saved to your Claude account and on this device.' : 'Saved on this device only.'} The game saves on its own.</p>
    <div class="row"><button type="button" class="btn" data-act="modal" data-k="savecode">Save code</button><button type="button" class="btn" data-act="modal" data-k="loadcode">Load a save</button></div><p class="hint">A save code moves this hero to another device or browser.</p>
    <button type="button" class="btn warn" data-act="abandon">${UI.confirm === 'abandon' ? 'Tap again to delete this hero' : 'Abandon hero and start over'}</button></div>
    <p class="ver" style="text-align:center">Emberdeep ${VERSION} · <button type="button" data-act="modal" data-k="credits" style="color:inherit;text-decoration:underline;font-size:inherit;padding:8px 2px">Credits</button></p>`;
  },
};

function runeHTML(id, r) {
  const rs = RUNES[id];
  if (!rs || r < 1 || !opened('runes')) return '';
  return `<div class="runes">${rs.map((x, i) => `<button type="button" data-act="rune" data-id="${id}" data-i="${i}" class="${P.runes[id] === i ? 'on' : ''}"><b>${x[1]}</b>${x[2]}</button>`).join('')}</div>`;
}
function endgameHTML() {
  const dr = P.dread || 0, R = UI.rift = clamp(UI.rift || (P.riftMax || 0) + 1, 1, (P.riftMax || 0) + 1), mx = (P.riftMax || 0) + 1;
  const dread = P.dreadMax > 0 ? `<div class="slab"><div class="floorsel" style="grid-template-columns:auto 1fr auto">
      <button type="button" class="mini" data-act="dread" data-d="-1" ${dr <= 0 ? 'disabled' : ''}>−</button>
      <div><b style="color:#ff7a5a">${dr ? 'Dread ' + ROMAN[dr] : 'No Dread'}</b><small>${dr ? `Monsters have ${Math.round(Math.pow(1.45, dr) * 100)}% life and ${Math.round(Math.pow(1.22, dr) * 100)}% damage. You gain +${25 * dr}% experience, +${30 * dr}% gold, +${20 * dr}% magic find, and loot is ${3 * dr} levels higher.` : 'Raise the Dread for harder monsters and richer loot.'}</small></div>
      <button type="button" class="mini" data-act="dread" data-d="1" ${dr >= P.dreadMax ? 'disabled' : ''}>+</button></div>
      <p class="hint">${P.dreadMax < 10 ? 'Slay a boss on floor 20 or deeper at your highest Dread to unlock the next.' : 'Every Dread tier is unlocked.'}</p></div>`
    : P.maxFloor >= 15 ? `<p class="hint">Slay the boss of floor 20 to unlock Dread: the same dungeon, far crueler, with richer loot.</p>` : '';
  const di = dailyInfo(), D = P.daily, today = D.day === di.day && D.done, live = D.last === di.day || D.last === dayKey(-1);
  let df = Math.max(4, P.maxFloor); if (df % 5 === 0) df++;
  const daily = `<div class="slab"><div class="row sp"><b style="font:400 22px var(--display);color:#8fdc4a">Daily trial</b><span class="hint">${today ? 'Cleared today in ' + clock(D.best) : 'Not cleared today'}${live && D.streak ? ' · streak ' + D.streak : ''}</span></div>
    <p class="hint"><b style="color:#8fdc4a">${MUTS[di.mut][0]}.</b> ${MUTS[di.mut][1]} Purge every elite on a floor laid out the same for everyone today. The first clear each day pays a keystone, a rift shard and rare gear; after that you race your own best time.</p>
    <button type="button" class="btn go" data-act="daily">Enter the trial<small>monsters of floor ${df}</small></button></div>`;
  if (!opened('rifts')) return dread + (opened('daily') ? daily : '');
  return `${dread}${opened('daily') ? daily : ''}<div class="slab"><div class="row sp"><b style="font:400 22px var(--display);color:#6fd0ff">Rifts</b><span class="hint">${curName('c_key', 'Keystones')} <b style="color:#6fd0ff">${P.keys}</b> · ${curName('c_shard', 'Shards')} <b style="color:#6fd0ff">${P.shards}</b></span></div>
    <div class="floorsel">
      <button type="button" class="mini" data-act="riftsel" data-d="-5" ${R <= 1 ? 'disabled' : ''}>−5</button><button type="button" class="mini" data-act="riftsel" data-d="-1" ${R <= 1 ? 'disabled' : ''}>−</button>
      <div><b style="color:#6fd0ff">Rank ${R}</b><small>monsters of floor ${6 + 2 * R} · 4 minutes</small></div>
      <button type="button" class="mini" data-act="riftsel" data-d="1" ${R >= mx ? 'disabled' : ''}>+</button><button type="button" class="mini" data-act="riftsel" data-d="5" ${R >= mx ? 'disabled' : ''}>+5</button>
    </div>
    <button type="button" class="btn go" data-act="rift" ${P.keys < 1 ? 'disabled' : ''}>Open a rift<small>${P.keys < 1 ? 'needs a keystone' : 'uses 1 keystone'}</small></button>
    <p class="hint">Kill enough to draw out the Guardian, then slay it before the clock runs out. A sealed rift pays rift shards for legendary gems and unlocks the next rank. Keystones drop from bosses on floor 10 and deeper, mini-bosses, elites and cursed chests.</p></div>`;
}
function swapCost() { return 20 + 15 * P.maxFloor; }
function bountyHTML() {
  ensureBounties(); const camp = G.mode === 'camp';
  return P.bounties.map(b => `<div class="bounty${b.done ? ' done' : ''}"><div><b>${esc(b.txt)}</b><small>${b.done ? 'Complete' : Math.min(b.have, b.need) + ' / ' + b.need} · ${bountyReward(b)}</small></div>${b.done
    ? `<button type="button" class="mini" data-act="claim" data-id="${b.id}" ${camp ? '' : 'disabled'}>${camp ? 'Claim' : 'At camp'}</button>`
    : camp ? `<button type="button" class="mini" data-act="swap" data-id="${b.id}" ${P.gold >= swapCost() ? '' : 'disabled'}>Swap<small>${fmt(swapCost())}g</small></button>` : ''}</div>`).join('');
}
function wornPiece(set, base) { return SLOTS.some(sl => P.equip[sl] && P.equip[sl].set === set && P.equip[sl].base === base); }

/* ---- item sheet ---- */
// one short reason beside the verdict word
function vdWhy(v, it) {
  if (v.empty) return v.bend ? 'Its power changes how you fight. Read it first.' : 'Nothing worn there.';
  if (v.style) return BASES[it.base].proj ? 'It moves you to ranged.' : 'It moves you into melee.';
  if (v.loses.length) return 'It would cost you ' + v.loses[0] + (v.gains ? ' for a new one.' : '.');
  if (v.gains) return it.set ? 'A set piece.' : 'Its power changes how you play.';
  return v.k === 'up' ? 'Better than what you wear.' : v.k === 'down' ? 'Weaker than what you wear.' : Math.max(Math.abs(v.off), Math.abs(v.tough)) >= 0.03 ? 'Better one way, worse the other.' : 'About the same.';
}
function openSheet(id) { const f0 = findItem(id); if (f0) delete f0.it.nw; UI.sheet = { id }; UI.det = false; UI.cmpRing = null; UI.cmpAll = false; UI.cmpFold = 0; UI.gemPick = false; UI.confirm = null; $('sheet').hidden = false; renderSheet(); $('card').scrollTop = 0; }
function renderSheet() {
  const f = UI.sheet && findItem(UI.sheet.id);
  if (!f) { closeSheet(); return; }
  const it = f.it, b = BASES[it.base], col = RAR[it.rar].col, camp = G.mode === 'camp', own = f.where !== 'shop';
  const tm = 1 + 0.08 * it.plus;
  // Top to bottom: name, verdict, the two deltas, what it does (power, set, off-hand job), its stat lines, the buttons. Everything else waits behind Details.
  const v = f.where === 'equip' ? null : verdict(it), cur = v ? P.equip[v.slot] : null, full = lootGate('card');
  const d = (nm, x) => `<span class="${x > 0.005 ? 'upc' : x < -0.005 ? 'dnc' : 'eqc'}">${pct(x, nm)}</span>`;
  let s = `<h4 style="color:${col}">${esc(itemName(it))}</h4><p class="sub">${kindLine(it)}</p>`;
  { const u = sightOn() && artURL(itemKey(it)); if (u) s = `<div class="ihead"><div>${s}</div><span class="cpic r${it.rar}" style="--rc:${col}"><img src="${u}" alt=""></span></div>`; }   // 3.10.1: the item itself, in its look, in a rarity frame, beside its name (no taller than the name and kind lines)
  if (!v) s += `<div class="vrow"><span class="chip worn">Worn</span></div>`;
  else s += `<div class="vrow"><span class="chip ${v.k}">${VD_WORD[v.k]}</span><span class="why">${vdWhy(v, it)}</span></div>${full ? `<div class="dl">${d('Damage', v.off)}${d('Toughness', v.tough)}</div>` : ''}`;
  if (it.power) { const e = relicPic(it.power, 40); s += `<p class="pow">${e}${LEGEND_BY_POWER[it.power].desc}</p>${provHTML(provText(it.power))}`; }
  if (it.set && SETS[it.set]) { const S2 = SETS[it.set], n = (G.st.sets && G.st.sets[it.set]) || 0; s += `<div class="setbox">${setPic(it.set, 36)}<b>${S2.name}</b> <span class="sub">${S2.sch ? S2.sch.map(k => SCHOOLS[k].name).join(' and ') + ' · ' : ''}${n} of 3 worn</span>${provHTML(setProvText(it.set))}<ul>${Object.keys(S2.pieces).map(b => `<li class="${wornPiece(it.set, b) ? 'on' : 'empty'}">${S2.pieces[b]}</li>`).join('')}</ul><p class="${n >= 2 ? 'on' : 'sub'}">(2) ${S2.t2}</p><p class="${n >= 3 ? 'on' : 'sub'}">(3) ${S2.t3}</p></div>`; }
  if (OFFH[it.base]) { const O = OFFH[it.base], c = it.care === undefined ? 100 : it.care, kept = c >= 40; s += `<ul><li class="inn offh">${O.does}</li><li class="inn offh ${kept ? 'kept' : 'lost'}">${O.kept}</li><li class="care"><span>${O.state[kept ? 1 : 0]}</span><i><b style="width:${Math.round(c)}%"></b></i>${own ? (camp ? `<button type="button" data-act="care" ${c >= 100 ? 'disabled' : ''}>${O.verb}</button>` : `<small>${O.verb} at camp</small>`) : ''}</li></ul>`; }
  if (full && v) s += cmpHTML(it, v);   // 3.16.1 1B: the piece's own lines side by side with what is worn in that slot (cmpHTML, below)
  else if (it.aff.length && full) s += '<ul class="lines">' + it.aff.map(a => `<li><span>${affText(a)}${a.e ? ' <em class="embt">Ember-touched</em>' : ''}</span></li>`).join('') + '</ul>';
  // the main card: Equip, Salvage, Sell. Everything else (forge work, Lock, stash, sockets) waits behind Details.
  s += '<div class="acts">';
  if (UI.gemPick) {
    const keys = Object.keys(P.gems).sort();
    s += keys.map(key => { const g = { k: key.slice(0, -1), t: +key.slice(-1) }, gs = gemStat(g); return `<button type="button" class="btn wide" data-act="pickgem" data-k="${g.k}" data-t="${g.t}"><span style="color:${GEMS[g.k].col}">${gemName(g)}</span> × ${P.gems[key]}<small>${STAT_FMT[gs[0]](gs[1])}</small></button>`; }).join('');
    s += Object.keys(P.lgems).filter(id => !P.lgems[id].in).map(id => `<button type="button" class="btn wide" data-act="pickgem" data-l="${id}"><span style="color:${LGEMS[id].col}">${LGEMS[id].name}</span> · rank ${P.lgems[id].r}<small>${LGEMS[id].desc(P.lgems[id].r)}</small></button>`).join('');
    s += `<button type="button" class="btn wide" data-act="gemback">Back</button>`;
  } else if (f.where === 'shop') {
    s += `<button type="button" class="btn go wide" data-act="buy" ${P.gold < buyPrice(it) || P.inv.length >= INV_MAX ? 'disabled' : ''}>Buy<small>${fmt(buyPrice(it))} gold</small></button>`;
  } else if (f.where === 'stash') {
    s += `<button type="button" class="btn go wide" data-act="take" ${P.inv.length >= INV_MAX ? 'disabled' : ''}>Take to bag</button>`;
  } else if (f.where === 'inv') {
    if (it.base === 'ring' && P.equip.ring1 && P.equip.ring2) s += `<button type="button" class="btn go" data-act="equip" data-slot="ring1">Equip left</button><button type="button" class="btn go" data-act="equip" data-slot="ring2">Equip right</button>`;
    else s += `<button type="button" class="btn go wide" data-act="equip">Equip</button>`;
    s += `<button type="button" class="btn${opened('trade') ? '' : ' wide'}" data-act="salvage" ${it.lk ? 'disabled' : ''}>${UI.confirm === 'salvage' ? 'Tap again' : 'Salvage'}${it.lk ? '<small>locked</small>' : it.power && opened('codex') && !(P.codex && P.codex[it.power]) ? '<small>learn its power</small>' : ''}</button>`;
    if (opened('trade')) s += camp ? `<button type="button" class="btn" data-act="sell" ${it.lk ? 'disabled' : ''}>${UI.confirm === 'sell' ? 'Tap again' : 'Sell'}<small>${it.lk ? 'locked' : fmt(itemValue(it)) + ' gold'}</small></button>` : `<button type="button" class="btn" disabled>Sell<small>at camp</small></button>`;
  } else s += `<button type="button" class="btn wide" data-act="unequip" ${P.inv.length >= INV_MAX ? 'disabled' : ''}>Unequip</button>`;
  s += '</div>';
  // Details: the numbers behind the verdict, then the rarer jobs
  let det = '';
  if (UI.det && full && !UI.gemPick) {
    det += `<div class="det"><p class="sub">${it.rar >= 2 ? baseName(it) + ' · ' : ''}item level ${it.ilvl}</p>`;
    if (it.dmg) det += `<div class="base">${Math.round(it.dmg[0] * tm)}–${Math.round(it.dmg[1] * tm)} damage · ${b.aps.toFixed(1)} attacks/s<br><span class="sub">${{ str: 'Strength', dex: 'Dexterity', int: 'Intellect' }[b.attr]} weapon${b.proj ? ' · ranged' : ''}</span></div>`;
    if (it.armor) det += `<div class="base">${Math.round(it.armor * tm)} armor</div>`;
    det += '<ul>';
    if (b.innate) for (const k in b.innate) det += `<li class="inn">${STAT_FMT[k](b.innate[k])}</li>`;
    it.sock.forEach(g => { if (g && g.L) { const lg = P.lgems[g.L]; det += `<li class="gem"><span style="color:${LGEMS[g.L].col}">◆ ${LGEMS[g.L].name}${lg ? ' · rank ' + lg.r : ''}: ${LGEMS[g.L].desc(lg ? lg.r : 1)}</span></li>`; } else if (g) { const gs = gemStat(g); det += `<li class="gem"><span>◆ ${gemName(g)}: ${STAT_FMT[gs[0]](gs[1])}</span></li>`; } else det += `<li class="empty">◇ Empty socket</li>`; });
    det += '</ul>';
    if (it.power && opened('codex')) det += `<p class="hint">${P.codex && P.codex[it.power] ? 'This power is already in your Codex.' : 'Salvage it to keep this power in your Codex for good.'}</p>`;
    if (own) { const y = salvageYield(it); det += `<p class="sub">${opened('trade') ? 'Sells for ' + fmt(itemValue(it)) + ' gold. ' : ''}Salvages into ${it.rar >= 3 ? 'Veiled Crystals and a Soul Ember' : Object.keys(y).map(k => MATS[k].name).join(' and ')}.</p>`; }
    if (v) det += `<div class="cmp"><span class="eqc">${cur ? 'Against ' + esc(itemName(cur)) + ':' : 'Nothing worn there:'}</span>${d('Attack', v.dps)}${d('Skills', v.skill)}${d('Toughness', v.tough)}${v.gems ? '<span class="eqc">counting your gems moved across</span>' : ''}</div>`;
    const forge = camp && own && f.where !== 'stash' && opened('forge');
    // reroll one stat line, the forge's per-line job
    if (forge && it.aff.length) det += `<h5>Reroll one stat line</h5><ul class="lines">${it.aff.map((a, i) => `<li><span>${affText(a)}</span>${it.ench === undefined || it.ench === i ? `<button type="button" data-act="ench" data-i="${i}" ${canPay(enchCost(it)) ? '' : 'disabled'}>Reroll</button>` : ''}</li>`).join('')}</ul><p class="sub">${costText(enchCost(it))} a reroll.${it.ench !== undefined ? ' This piece is bound to that one line.' : ' The first line you reroll is the only one you can reroll again.'}</p>`;
    if (f.where === 'inv' || f.where === 'equip') {
      det += '<div class="acts">';
      det += `<button type="button" class="btn${f.where === 'inv' && !camp ? ' wide' : ''}" data-act="lock">${it.lk ? 'Unlock' : 'Lock'}<small>${f.where === 'equip' ? (it.lk ? 'auto-equip may replace it' : 'auto-equip never replaces it') : it.lk ? 'allow salvage and sale again' : 'never salvaged or sold'}</small></button>`;
      if (f.where === 'inv' && camp) det += `<button type="button" class="btn" data-act="stash" ${P.stash.length >= STASH_MAX ? 'disabled' : ''}>Move to stash</button>`;
      if (it.sock.some(g => !g) && opened('sock')) det += `<button type="button" class="btn wide" data-act="gempick" ${gemCount() ? '' : 'disabled'}>Socket a gem${gemCount() ? '' : '<small>no gems in pouch</small>'}</button>`;
      if (camp && it.sock.some(g => g)) det += `<button type="button" class="btn wide" data-act="pull">Pull gems<small>returns them to the pouch</small></button>`;
      det += '</div>';
    }
    if (forge) {
      const tc = temperCost(it), bt = (act, nm, c, dis, extra) => `<button type="button" class="btn" data-act="${act}" ${dis || !canPay(c) ? 'disabled' : ''}>${nm}<small>${extra || costText(c)}</small></button>`;
      let fb = '';
      if (it.dmg || it.armor) fb += bt('temper', it.plus >= 10 ? 'Fully tempered' : 'Temper to +' + (it.plus + 1), tc, it.plus >= 10, it.plus >= 10 ? 'maximum' : '');
      if (it.rar < 2) fb += bt('uprar', it.rar === 0 ? 'Imbue to Magic' : 'Raise to Rare', upCost(it));
      if (it.sock.length < b.maxSock && opened('sock')) fb += bt('addsock', 'Add a socket', sockCost(it));
      if (it.rar >= 3 && it.ilvl < lootCap()) fb += bt('reawaken', 'Reawaken to level ' + lootCap(), reawakenCost(it));
      if (it.set && f.where === 'inv') fb += bt('recast', UI.confirm === 'recast' ? 'Tap again' : 'Recast set piece', recastCost(it));
      if (fb) det += `<h5>Forge</h5><div class="acts">${fb}</div>`;
    }
    det += '</div>';
  }
  s += `${UI.gemPick || !full ? '' : `<button type="button" class="btn dtl" data-act="details" aria-expanded="${UI.det ? 'true' : 'false'}">${UI.det ? 'Hide details' : 'Details'}</button>` + det}<button type="button" class="btn" data-act="closeSheet">Close</button>`;
  $('card').innerHTML = s;
  // 3.16.1 1B: if the comparison pushes a button (the last one, Close, is measured) below the card's first screen, fold the equal lines away (a "show all" toggle brings them back)
  if (full && v && !UI.cmpAll && !UI.cmpFold) { const C = $('card'), bs = C.querySelectorAll(':scope > .btn, .acts .btn'), bt = bs[bs.length - 1], cm = C.querySelector('.cmpw'); if (bt && cm && cm.dataset.eq > 0 && bt.getBoundingClientRect().bottom - C.getBoundingClientRect().top > C.clientHeight) { UI.cmpFold = 1; renderSheet(); } }
}
/* ---- 3.16.1 1B: compare with what is worn ----
   Two columns, "This" and "Worn", one row per stat where both pieces have it (else a blank opposite). Weapon damage, attack speed, armour, block and the innate
   lines first, then the stat lines; then power, set and sockets, named on both sides. Differences are marked on the new piece's side only: a small green up-arrow
   or red down-arrow and the difference. Equal lines are dimmed. Rings compare with the ring Equip would replace, with a Ring 1 / Ring 2 switch. */
function cmpLines(it) {
  const b = BASES[it.base], tm = 1 + 0.08 * (it.plus || 0), L = [], seen = {};
  const add = (k, v, txt, g, u, dec) => { let key = k; while (seen[key]) key += '+'; seen[key] = 1; L.push({ k: key, v, txt, g, u: u || '', dec: dec || 0 }); };
  if (it.dmg) { const lo = Math.round(it.dmg[0] * tm), hi = Math.round(it.dmg[1] * tm); add('dmg', (lo + hi) / 2, lo + '–' + hi + ' damage', 0); add('aps', b.aps, b.aps.toFixed(1) + ' attacks/s', 0, '', 1); }
  if (it.armor) { const ar = Math.round(it.armor * tm); add('armor', ar, ar + ' armor', 0); }
  if (b.innate) { const ks = Object.keys(b.innate).sort((x, y) => (y === 'block') - (x === 'block')); for (const k of ks) add('i.' + k, b.innate[k], STAT_FMT[k](b.innate[k]), 0, /%/.test(STAT_FMT[k](1)) ? '%' : '', DECIMAL_STATS[k] ? 1 : 0); }
  for (const a of it.aff) { const st = AFFIXES[a.a].stat; add(st, a.v, affText(a) + (a.e ? ' <em class="embt">Ember-touched</em>' : ''), 1, /%/.test(STAT_FMT[st](1)) ? '%' : '', DECIMAL_STATS[st] ? 1 : 0); }
  return L;
}
function cmpNum(x, dec, u) { const r = dec ? Math.round(x * 10) / 10 : Math.round(x); return (r > 0 ? '+' : r < 0 ? '−' : '') + Math.abs(r) + u; }
function cmpSock(it) { if (!it.sock.length) return ''; return it.sock.length + (it.sock.length > 1 ? ' sockets' : ' socket') + (it.sock.some(g => g) ? ': ' + it.sock.filter(g => g).map(g => gemName(g)).join(', ') : ''); }
function cmpHTML(it, v) {
  const ring = BASES[it.base].slot === 'ring', sl = ring && UI.cmpRing ? UI.cmpRing : v.slot, old = P.equip[sl];
  const sw = ring ? `<span class="cmpsw">${['ring1', 'ring2'].map((r, i) => `<button type="button" data-act="cmpring" data-slot="${r}" class="${sl === r ? 'on' : ''}" aria-pressed="${sl === r}">${i ? 'Right' : 'Left'} ring</button>`).join('')}</span>` : '';
  if (!old) return (it.aff.length ? '<ul class="lines">' + it.aff.map(a => `<li><span>${affText(a)}${a.e ? ' <em class="embt">Ember-touched</em>' : ''}</span></li>`).join('') + '</ul>' : '') + `<div class="cmpw" data-eq="0"><div class="cmph"><span class="cmpl">Worn now</span>${sw}</div><p class="cmpno">Nothing worn there.</p></div>`;
  const A = cmpLines(it), B = cmpLines(old), bi = {}; B.forEach(x => bi[x.k] = x); const ai = {}; A.forEach(x => ai[x.k] = x);
  const keys = A.map(x => x.k).concat(B.filter(x => !ai[x.k]).map(x => x.k)), grp = k => (ai[k] || bi[k]).g, ord = {}; keys.forEach((k, i) => ord[k] = i); keys.sort((x, y) => grp(x) - grp(y) || ord[x] - ord[y]);
  const fold = UI.cmpFold && !UI.cmpAll; let rows = '', eq = 0;
  const up = d => `<i class="cmpd up">▲ ${d}</i>`, dn = d => `<i class="cmpd dn">▼ ${d}</i>`;
  for (const k of keys) {
    const a = ai[k], o = bi[k];
    if (a && o) { const dd = a.v - o.v, same = Math.abs(dd) < (a.dec ? 0.05 : 0.5); if (same) { eq++; if (fold) continue; }
      rows += `<div class="cmpr${same ? ' eq' : ''}"><span>${a.txt}${same ? '' : dd > 0 ? up(cmpNum(dd, a.dec, a.u)) : dn(cmpNum(dd, a.dec, a.u))}</span><span>${o.txt}</span></div>`; }
    else if (a) rows += `<div class="cmpr"><span>${a.txt}${up('new')}</span><span></span></div>`;
    else rows += `<div class="cmpr"><span>${dn('lost')}</span><span>${o.txt}</span></div>`;
  }
  // power, set and sockets: named on both sides, gained green, lost red
  const named = (x, y, lbl) => { if (!x && !y) return; if (x === y) { eq++; if (fold) return; rows += `<div class="cmpr eq"><span>${x}</span><span>${y}</span></div>`; return; } rows += `<div class="cmpr nm"><span class="${x ? 'upc' : ''}">${x || ''}</span><span class="${y ? 'dnc' : ''}">${y || ''}</span></div>`; };
  const pn = x => x.power && LEGEND_BY_POWER[x.power] ? '✦ ' + esc(LEGEND_BY_POWER[x.power].name) : '', st = x => x.set && SETS[x.set] ? '◈ ' + esc(SETS[x.set].name) : '';
  named(pn(it), pn(old)); named(st(it), st(old)); named(cmpSock(it), cmpSock(old));
  const tog = (UI.cmpFold || UI.cmpAll) && eq ? `<button type="button" class="cmpall" data-act="cmpall">${UI.cmpAll ? 'Show only what differs' : 'Show all ' + (eq === 1 ? 'one equal line' : eq + ' equal lines')}</button>` : '';
  return `<div class="cmpw" data-eq="${eq}"><div class="cmph"><span class="cmpl">This</span><span class="cmpl cmpo"><span>Worn</span><img src="${iconOf(old)}" alt=""><b style="color:${RAR[old.rar].col}">${esc(itemName(old))}</b></span></div>${sw ? `<div class="cmph"><span></span>${sw}</div>` : ''}${rows || '<p class="cmpno">No lines.</p>'}${tog}</div>`;
}
function confirmTap(key) { if (UI.prevConfirm === key) return true; UI.confirm = key; return false; }

/* ---- actions ---- */
const ACT = {
  tab(d) { UI.tab = d.t; UI.confirm = null; },
  item(d) { openSheet(+d.id); return 'none'; },
  closeSheet() { closeSheet(); },
  equip(d) {
    const f = findItem(UI.sheet.id); if (!f || f.where !== 'inv') return;
    const slot = d.slot || slotFor(f.it), moved = equipFromBag(f.it, slot);
    if (moved) toast(moved + ' gem' + (moved > 1 ? 's' : '') + ' moved across', '#c9f0d0');
    sfx('pick'); closeSheet();
  },
  unequip() { const f = findItem(UI.sheet.id); if (!f || f.where !== 'equip' || P.inv.length >= INV_MAX) return; P.equip[f.slot] = null; P.inv.push(f.it); closeSheet(); },
  salvage() {
    const f = findItem(UI.sheet.id); if (!f || f.where !== 'inv') return;
    if (f.it.lk) return;
    if (f.it.rar >= 2 && !confirmTap('salvage')) return;
    returnGems(f.it); codexLearn(f.it); addMats(salvageYield(f.it)); P.inv.splice(f.i, 1); sfx('coin'); closeSheet();
  },
  sell() {
    const f = findItem(UI.sheet.id); if (!f || f.where !== 'inv' || !opened('trade') || G.mode !== 'camp') return;
    if (f.it.lk) return;
    if (f.it.rar >= 2 && !confirmTap('sell')) return;
    returnGems(f.it); P.gold += itemValue(f.it); P.inv.splice(f.i, 1); sfx('coin'); closeSheet();
  },
  buy() { const f = findItem(UI.sheet.id); if (!opened('shop') || !f || f.where !== 'shop' || P.gold < buyPrice(f.it) || P.inv.length >= INV_MAX) return; P.gold -= buyPrice(f.it); P.shop.splice(f.i, 1); P.inv.push(f.it); sfx('coin'); },
  gempick() { if (opened('sock')) UI.gemPick = true; },
  gemback() { UI.gemPick = false; },
  pickgem(d) { const f = findItem(UI.sheet.id), i = f ? f.it.sock.findIndex(g => !g) : -1; if (i < 0) return; if (d.l) { const lg = P.lgems[d.l]; if (!lg || lg.in) return; f.it.sock[i] = { L: d.l }; lg.in = true; UI.gemPick = false; sfx('gem'); return; } if (!P.gems[d.k + d.t]) return; f.it.sock[i] = { k: d.k, t: +d.t }; addGem(d.k, +d.t, -1); UI.gemPick = false; sfx('gem'); },
  temper() { const it = findItem(UI.sheet.id).it, c = temperCost(it); if (!opened('forge') || it.plus >= 10 || !canPay(c)) return; pay(c); it.plus++; snd('u.temper'); },
  details() { UI.det = !UI.det; },
  cmpring(d) { UI.cmpRing = d.slot === 'ring2' ? 'ring2' : 'ring1'; UI.cmpFold = 0; },   // 3.16.1 1B
  cmpall() { UI.cmpAll = !UI.cmpAll; },
  note36() { delete P.note36; },
  unlok() { unlockDone(); return 'none'; },
  bellring() { bellAnswer(true); closeModal(); return 'none'; },
  bellleave() { bellAnswer(false); closeModal(); return 'none'; },
  unlgo(d) { unlockDone(); if (G.mode === 'dungeon' || G.mode === 'camp') openPanel(d.t); return 'none'; },
  unlokall() { P.unq = []; },
  // Reroll one stat line: another family than the piece already carries, drawn the way a drop for this hero is.
  ench(d) {
    const it = findItem(UI.sheet.id).it, c = enchCost(it), i = +d.i; if (!opened('forge') || !canPay(c) || (it.ench !== undefined && it.ench !== i) || !it.aff[i]) return;
    const old = it.aff[i], used = {}; it.aff.forEach((a, j) => { if (j !== i) used[AFFIXES[a.a].fam] = 1; });
    const pool = affixPool(it.base, it.ilvl).filter(x => x.id !== old.a && !(old.e && x.fam === 'rk')), w = affWeights(pool, used, heroBias());
    if (!Object.keys(w).length) return;
    pay(c); const def = AFFIXES[+wpick(w)];
    it.aff[i] = { a: def.id, v: rollAffix(def, it.ilvl, it.rar >= 3) }; if (old.e) emberLine(it.aff[i]);
    it.ench = i; it.enchN = (it.enchN || 0) + 1; sfx('gem');
  },
  uprar() { const it = findItem(UI.sheet.id).it, c = upCost(it); if (!opened('forge') || it.rar >= 2 || !canPay(c)) return; pay(c); wflatAdd(it, it.rar, it.rar + 1); if (it.rar === 0) { it.rar = 1; rollAffixes(it, 1, false, heroBias()); } else { it.rar = 2; rollAffixes(it, affCount(2, it.ilvl) - it.aff.length, false, heroBias()); it.rname = pick(RARE_A) + ' ' + pick(RARE_B); } sfx('rare'); },
  addsock() { const it = findItem(UI.sheet.id).it, c = sockCost(it); if (!opened('forge') || !opened('sock') || it.sock.length >= BASES[it.base].maxSock || !canPay(c)) return; pay(c); it.sock.push(null); sfx('block'); },
  pull() { returnGems(findItem(UI.sheet.id).it); sfx('gem'); },
  reawaken() {
    const it = findItem(UI.sheet.id).it, T = lootCap(), c = reawakenCost(it); if (it.rar < 3 || it.ilvl >= T || !canPay(c)) return;
    pay(c);
    if (it.dmg) { const k = wscale(T) / wscale(it.ilvl); it.dmg = [Math.round(it.dmg[0] * k), Math.round(it.dmg[1] * k)]; }
    if (it.armor) it.armor = Math.round(it.armor * ascale(T) / ascale(it.ilvl));
    it.aff = it.aff.map(a => { const n = { a: a.a, v: rollAffix(AFFIXES[a.a], T, true) }; if (a.e) emberLine(n); n.v = Math.max(a.v, n.v); return n; }); it.ilvl = T; sfx('legend');
  },
  recast() {
    const f = findItem(UI.sheet.id); if (!f || f.where !== 'inv' || !f.it.set) return; const it = f.it, c = recastCost(it); if (!canPay(c)) return;
    if (!confirmTap('recast')) return;
    const own = ownedSets()[it.set] || {}, all = Object.keys(SETS[it.set].pieces).filter(b => b !== it.base), fresh = all.filter(b => !own[b]), nb = pick(fresh.length ? fresh : all);
    pay(c); returnGems(it); it.base = nb; it.lname = SETS[it.set].pieces[nb]; it.sock = []; it.aff = []; delete it.ench; it.enchN = 0; delete it.dmg;
    if (BASES[nb].armor) it.armor = Math.max(1, Math.round(BASES[nb].armor * ascale(it.ilvl) * 1.12)); else delete it.armor;
    rollAffixes(it, affCount(4, it.ilvl), true, heroBias()); sfx('legend');
  },
  sort() { const ix = SORTS.findIndex(x => x[0] === (S.sort || 'best')); S.sort = SORTS[(ix + 1) % SORTS.length][0]; saveSettings(); },
  bagf(d) { UI.bagF = d.k; },
  lock() { const f = findItem(UI.sheet.id); if (!f || f.where === 'shop') return; if (f.it.lk) delete f.it.lk; else f.it.lk = 1; sfx('pick'); },
  equipups() {
    let n = 0;
    for (let g = 0; g < 12; g++) {
      const cur = computeStats(); let best = null, bv = null;
      for (const it of P.inv) { if (it.skipEq) continue; const v = verdict(it, cur); if (v.k === 'up' && (!bv || v.score > bv.score)) { best = it; bv = v; } }
      if (!best) break;
      if (P.equip[bv.slot] && P.equip[bv.slot].lk) { best.skipEq = 1; continue; }
      equipFromBag(best, bv.slot); n++;
    }
    for (const it of P.inv) delete it.skipEq;
    if (n) { sfx('level'); toast(n + ' upgrade' + (n > 1 ? 's' : '') + ' equipped', '#8fdc4a'); } else toast('The pieces they would replace are locked', '#b9b3a5');
  },
  salvall(d) { const r = +d.r; if (!(r >= 0 && r <= 2)) return; const Ls = P.inv.filter(it => it.rar === r && !it.lk); if (!Ls.length || !confirmTap('salvall' + r)) return; for (const it of Ls) { returnGems(it); addMats(salvageYield(it)); } P.inv = P.inv.filter(it => !Ls.includes(it)); sfx('coin'); toast(Ls.length + ' ' + RAR[r].name + ' piece' + (Ls.length > 1 ? 's' : '') + ' salvaged', '#b9b3a5'); },

  sellall(d) { const r = +d.r; if (!opened('trade') || !P.inv.some(it => it.rar === r)) return; if (!confirmTap('sellall' + r)) return; P.inv = P.inv.filter(it => { if (it.rar !== r) return true; returnGems(it); P.gold += itemValue(it); return false; }); sfx('coin'); },
  pg(d) { const n = Math.min(+d.n, P.pg.pts); if (n <= 0 || !PARAGON[d.k]) return; P.pg[d.k] += n; P.pg.pts -= n; },
  pgreset() { for (const k in PARAGON) { P.pg.pts += P.pg[k]; P.pg[k] = 0; } },
  dread(d) { P.dread = clamp((P.dread || 0) + (+d.d), 0, P.dreadMax); },
  riftsel(d) { UI.rift = clamp((UI.rift || 1) + (+d.d), 1, (P.riftMax || 0) + 1); },
  rift() { if (P.keys < 1 || !opened('rifts')) return; P.keys--; logEv('rift'); logChoice('rift'); const L = UI.rift || 1; G.run = { k: P.kills, g: P.gold, f: 0, l: 0 }; UI.runMsg = ''; rcStart(); closeSheet(); $('panel').hidden = true; campBarSync(); $('hud').hidden = false; startFloor(6 + 2 * L, { L, t: 240, prog: 0, need: 10, guard: false, done: false }); banner('Rift ' + L, G.map.theme.name + ' · four minutes'); hudDirty(); return 'none'; },
  daily() { if (!opened('daily')) return; logEv('rift'); G.run = { k: P.kills, g: P.gold, f: 0, l: 0 }; UI.runMsg = ''; rcStart(); const di = dailyInfo(); let f = Math.max(4, P.maxFloor); if (f % 5 === 0) f++; closeSheet(); $('panel').hidden = true; $('hud').hidden = false; startFloor(f, { daily: true, L: 0, t: 0, prog: 0, need: 1, guard: true, done: false, seed: di.day, mut: di.mut }); banner('Daily trial', MUTS[di.mut][0] + ': ' + MUTS[di.mut][1]); hudDirty(); return 'none'; },
  lbuy(d) { if (P.lgems[d.id] || !LGEMS[d.id] || P.shards < 3) return; P.shards -= 3; P.lgems[d.id] = { r: 1, in: false }; sfx('legend'); },
  lup(d) { const lg = P.lgems[d.id]; if (!lg || lg.r >= LGEM_MAX) return; const c = lgUpCost(lg.r); if (P.shards < c) return; P.shards -= c; lg.r++; sfx('gem'); },
  hc() { UI.hc = !UI.hc; showTitle(); return 'none'; },
  clearlog() { if (!confirmTap('clearlog')) return; LOG = { v: 1, s: [] }; logS = null; try { localStorage.removeItem(LOG_KEY); } catch (e) { /* ignore */ } if (cloud.logDoc) cloud.logDoc.delete().catch(() => { }); if (logOn()) logStart(); toast('Play log erased', '#e0b23c'); },
  cxclass(d) { UI.cx = d.k; },
  cxset(d) { if (G.mode !== 'camp') return; const i = CODEX_SLOTS.findIndex(c => c[0] === (UI.cx || 'W')); if (i < 0 || !cxOpen(i)) return; if (d.p && (!P.codex[d.p] || relicClass(d.p) !== CODEX_SLOTS[i][0])) return; P.relics[i] = d.p || null; recalc(); sfx(d.p ? 'legend' : 'pick'); if (d.p) logChoice('codex bind'); saveLocal(); },
  copylog() {
    const t = $('logTxt'); if (!t) return 'none'; const ok = () => toast('Play log copied. Paste it to Claude.', '#8fdc4a', 5000), manual = () => { t.focus(); t.select(); let done = false; try { done = document.execCommand('copy'); } catch (e) { done = false; } if (done) ok(); else toast('Select the text and copy it by hand', '#e0b23c', 6500); };
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t.value).then(ok, manual); else manual(); } catch (e) { manual(); }
    return 'none';
  },
  copycode() {
    const t = $('codeTxt'); if (!t) return 'none'; const code = t.value, ok = () => toast('Save code copied', '#8fdc4a'), manual = () => { t.focus(); t.select(); let done = false; try { done = document.execCommand('copy'); } catch (e) { done = false; } if (done) ok(); else toast('Select the code and copy it by hand', '#e0b23c', 6500); };
    try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(ok, manual); else manual(); } catch (e) { manual(); }
    return 'none';
  },
  dlcode() { try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([saveCode()], { type: 'text/plain' })); a.download = 'emberdeep-level' + P.level + '.txt'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); } catch (e) { toast('Could not save a file here. Copy the code instead.', '#e0b23c', 6500); } return 'none'; },
  loadcode() {
    const t = $('loadTxt'); UI.loadTxt = t ? t.value : ''; const d = readSaveCode(UI.loadTxt);
    if (!d) { UI.loadErr = UI.loadTxt.trim() ? 'That is not a complete save code. Copy the whole thing, starting with EMBER1.' : 'Paste a save code first.'; renderModal(); return 'none'; }
    UI.loadErr = '';
    if (P && !confirmTap('loadcode')) { renderModal(); return 'none'; }
    d.t = Date.now(); delete d.P.dead; G.pl = null; G.tut = null; tutHide(); closeSheet(); applySave(d); if (P.tut === 0) P.tut = 1; UI.picking = false; closeModal();
    document.body.classList.toggle('lefty', !!S.lefty); saveSettings(); $('title').hidden = true; $('hud').hidden = true; G.mode = 'title'; enterCamp(); cloudFlush();
    toast('Loaded your level ' + P.level + ' ' + ORIGINS[P.origin].name, '#8fdc4a', 6500); sfx('level'); return 'none';
  },
  talent(d) { const i = +d.i, t = TALENTS[i]; if (!opened('talents') || !t || P.level < t.lvl || !t.opts.some(o => o[0] === d.k)) return; if (P.talents[i] === d.k || (P.talents[i] && G.mode !== 'camp')) return; logChoice('talent'); P.talents[i] = d.k; sfx('level'); },
  tuttoggle() { UI.noTut = !UI.noTut; showTitle(); return 'none'; },
  tutskip() { if (!confirmTap('tutskip')) { tutShow(); return 'none'; } finishTutorial(true); return 'none'; },
  replaytut() { if (G.mode !== 'camp') return; beginTutorial(); return 'none'; },
  modal(d) { openModal(d.k, +d.i || 0); return 'none'; },
  tro(d) { UI.tro = d.k; const el = $('mcard').querySelector('.troinfo'); if (el) el.innerHTML = troInfo(d.k); for (const b of $('mcard').querySelectorAll('.tro')) b.classList.toggle('sel', b.dataset.k === d.k); return 'none'; },
  mclose() {
    const k = UI.modal && UI.modal.kind; closeModal();
    if (k === 'tour') banner('The descent begins', 'Spend your points, then go down');
    if (k === 'charge') { P.story.intro = 1; try { localStorage.setItem('emberdeep.charge', '1'); } catch (e) { /* optional */ } saveLocal(); if (UI.afterCharge) { UI.afterCharge = 0; return ACT.descend(); } renderPanel(); }
    return 'none';
  },
  chap(d) { const i = +d.i; UI.chOpen = UI.chOpen === i ? -1 : i; },
  // 3.9 Voices
  readnext() { const R = UI.read, s = P.story; if (!R) return 'none'; let j = R.i + 1; while (j < R.list.length - 1 && !(s.ur && s.ur[R.list[j]])) j++; if (j >= R.list.length) return 'none'; R.i = j; renderModal(); $('mcard').scrollTop = 0; saveLocal(); return 'none'; },
  readall() { return openRead(urList(), 'camp') ? 'none' : undefined; },   // 3.13.2: nothing left to read: redraw, so a stale row goes
  campmore() { if (!campMore()) return 'none'; },
  lucky() { campLucky(); renderPanel(); setTimeout(toFire, 30); return 'none'; },
  tofire() { toFire(); return 'none'; },
  bettake() { betTake(); },
  finchoose(d) { if (UI.modal && finChoose(d.k)) { UI.modal.page = 2; $('mcard').scrollTop = 0; } },
  finhome() { closeModal(); sweepLoot(); enterCamp(); if (UI.runMsg2) { UI.runMsg = (UI.runMsg ? UI.runMsg + ' ' : '') + UI.runMsg2; UI.runMsg2 = ''; renderPanel(); } return 'none'; },
  mnext() { if (UI.modal) { UI.modal.page++; renderModal(); $('mcard').scrollTop = 0; } return 'none'; },
  gsec(d) { if (UI.modal) { UI.modal.page = +d.i; renderModal(); $('mcard').scrollTop = 0; } return 'none'; },
  attr(d) { const n = Math.min(+d.n, P.pts); if (n <= 0) return; P.attr[d.k] += n; P.pts -= n; (UI.undo = UI.undo || []).push({ k: d.k, n }); },
  care() { const f = findItem(UI.sheet.id); if (!f || !OFFH[f.it.base] || G.mode !== 'camp') return; f.it.care = 100; sfx('gem'); toast(OFFH[f.it.base].done, '#f3c98a'); recalc(); },
  autoattr() { P.autoAttr = !P.autoAttr; if (P.autoAttr && autoAttr()) { UI.undo = []; recalc(); } sfx('pick'); saveLocal(); },
  attrundo() { const u = UI.undo && UI.undo.pop(); if (!u || P.attr[u.k] - u.n < 0) return; P.attr[u.k] -= u.n; P.pts += u.n; },
  learnundo() { const id = UI.undoSk && UI.undoSk.pop(); if (!id || !P.skills[id]) return; P.skills[id]--; P.sp++; if (!P.skills[id]) { delete P.skills[id]; const i = P.bar.indexOf(id); if (i >= 0) P.bar[i] = null; } },
  learn(d) { const id = d.id; if (!opened('points') || !SKILLS[id] || (!opened('schools') && SKILLS[id].school !== SKILLS[ORIGINS[P.origin].skill].school) || P.sp < 1 || baseRank(id) >= MAX_RANK) return; P.sp--; P.skills[id] = baseRank(id) + 1; (UI.undoSk = UI.undoSk || []).push(id); if (SKILLS[id].active && !P.bar.includes(id)) { const i = P.bar.indexOf(null); if (i >= 0) P.bar[i] = id; } sfx('rare'); },
  assign(d) { const i = +d.i, id = d.id, j = P.bar.indexOf(id); if (j === i) { P.bar[i] = null; return; } if (j >= 0) P.bar[j] = P.bar[i]; P.bar[i] = id; },

  toggle(d) { if (d.k === 'pixel') { setTimeout(artReady, 0); setTimeout(() => { if (S.pixel) deathSceneOff(); if (UI.modal) renderModal(); }, 0); } if (d.k === 'pixel' || d.k === 'still') setTimeout(animZone, 0); S[d.k] = d.k === 'log' ? S[d.k] === false : !S[d.k]; if (d.k === 'log' && logOn() && !logS) logStart(); if ((d.k === 'sfx' || d.k === 'music') && S[d.k]) audioInit(); document.body.classList.toggle('lefty', !!S.lefty); saveSettings(); },
  filt() { S.filt = ((S.filt | 0) + 1) % 3; saveSettings(); },
  floor(d) { UI.floor = clamp(UI.floor + (+d.d), 1, P.maxFloor); },
  feedfire() { fireFeed(); },   // 3.13
  descend() { if (chargeDue()) { UI.afterCharge = 1; openModal('charge', 0); return 'none'; } snd('w.stairs'); P.story.cv.away = 1; betDescend(); meantDescend(); rcStart(); closeSheet(); $('panel').hidden = true; campBarSync(); $('hud').hidden = false; G.run = { k: P.kills, g: P.gold, f: 0, l: 0, boons: { st: {}, pw: {}, sk: {} } }; UI.runMsg = ''; logEv('run'); boonGate(() => { startFloor(UI.floor); announceFloor(); hudDirty(); }); return 'none'; },
  boon(d) { boonTake1(+d.i); return 'none'; },
  gamble(d) {
    const c = gambleCost(d.k); if (!lootGate('gamble') || !GAMBLE.some(g => g[0] === d.k) || !canPay(c) || P.inv.length >= INV_MAX) return;
    pay(c); const it = gambleRoll(d.k); it.nw = 1; P.inv.push(it); sfx(it.rar >= 3 ? 'legend' : it.rar === 2 ? 'rare' : 'pick'); openSheet(it.id);
  },
  flask(d) {
    if (!opened('shop')) return;
    if (d.k === 'max') { const c = 250 * Math.pow(P.flask.max - 2, 2); if (P.flask.max >= 6 || P.gold < c) return; P.gold -= c; P.flask.max++; }
    else { const c = 200 * Math.pow(P.flask.pot + 1, 2); if (P.flask.pot >= 5 || P.gold < c) return; P.gold -= c; P.flask.pot++; }
    sfx('drink');
  },
  // free at camp (3.6): attributes, skill points and runes all come back; Codex bindings are changed freely in the Codex
  respec() {
    if (G.mode !== 'camp' || !confirmTap('respec')) return;
    const o = ORIGINS[P.origin]; P.attr = Object.assign({}, o.attr); P.pts = P.level * 5; P.skills = { [o.skill]: 1 }; P.sp = P.level; P.bar = [o.skill, null, null, null]; P.runes = {}; if (opened('skill2')) grantSkill2(); UI.undo = []; UI.undoSk = []; if (P.autoAttr) autoAttr(); sfx('level');
  },
  abandon() { if (!confirmTap('abandon')) return; try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } if (cloud.doc) cloud.doc.delete().catch(() => { }); P = null; G.pl = null; $('panel').hidden = true; $('hud').hidden = true; closeSheet(); showTitle(); return 'none'; },
  rune(d) { const i = +d.i; if (!opened('runes') || !RUNES[d.id] || !RUNES[d.id][i] || rank(d.id) < 1) return; if (G.mode === 'dungeon' && G.pl && !(G.pl.ooc > 3)) { toast('Not in the middle of a fight. Step away first.', '#f3c98a'); return; } P.runes[d.id] = P.runes[d.id] === i ? null : i; sfx('gem'); },
  stash() { const f = findItem(UI.sheet.id); if (!f || f.where !== 'inv' || P.stash.length >= STASH_MAX) return; P.inv.splice(f.i, 1); P.stash.push(f.it); sfx('pick'); closeSheet(); },
  take() { const f = findItem(UI.sheet.id); if (!f || f.where !== 'stash' || P.inv.length >= INV_MAX) return; P.stash.splice(f.i, 1); P.inv.push(f.it); sfx('pick'); closeSheet(); },
  claim(d) {
    const i = P.bounties.findIndex(b => b.id === +d.id), b = P.bounties[i]; if (!b || !b.done || G.mode !== 'camp') return;
    if (b.cache) { if (P.inv.length >= INV_MAX) { toast('Make room in your bag first', '#d8352f'); return; } const it = makeItem(lootCap() + 1, { rar: Math.max(2, rollRarityX(0, 3)) }); P.inv.push(it); toast(itemName(it), RAR[it.rar].col); }
    P.gold += b.gold; addMats({ dust: b.dust, crystal: b.crystal }); P.bounties.splice(i, 1); ensureBounties(); sfx('legend');
  },
  swap(d) { const i = P.bounties.findIndex(b => b.id === +d.id), c = swapCost(); if (i < 0 || P.bounties[i].done || P.gold < c || G.mode !== 'camp') return; P.gold -= c; P.bounties.splice(i, 1); ensureBounties(); sfx('pick'); },
  // title
  cont() { $('title').hidden = true; if (P.tut === 0) beginTutorial(); else enterCamp(); return 'none'; },
  newhero() { UI.picking = true; showTitle(); return 'none'; },
  back() { UI.picking = false; showTitle(); return 'none'; },
  origin(d) { if (P && !confirmTap('origin' + d.k)) { showTitle(); return 'none'; } UI.picking = false; newCharacter(d.k); P.hc = !!UI.hc; UI.hc = false; P.tut = UI.noTut ? 1 : 0; $('title').hidden = true; if (P.tut) { enterCamp(); banner('The descent begins', 'Spend your points, then go down'); } else beginTutorial(); return 'none'; },
};
/* ---- tutorial card ---- */
function talentHTML() {
  if (!opened('talents')) return '';
  const open = talentsOpen(); let h = `<div class="slab"><div class="row sp"><b style="font:400 22px var(--display);color:#f3c98a">Talents</b><span class="hint" style="${open ? 'color:var(--gold)' : ''}">${open ? open + ' to choose' : 'one of three, every five levels'}</span></div>`;
  TALENTS.forEach((t, i) => {
    const cur = P.talents[i];
    if (P.level < t.lvl) { h += `<p class="tierlock"><small>Level ${t.lvl}</small> ${t.opts.map(o => o[1]).join(' · ')}</p>`; return; }
    h += `<div class="tier"><small>Level ${t.lvl}${cur ? '' : ' · choose one'}</small><div class="topts">${t.opts.map(o => `<button type="button" class="tal${cur === o[0] ? ' on' : ''}" data-act="talent" data-i="${i}" data-k="${o[0]}" ${cur && cur !== o[0] && G.mode !== 'camp' ? 'disabled' : ''}><b>${o[1]}</b><small>${o[2]}</small></button>`).join('')}</div></div>`;
  });
  return h + `<p class="hint">Each talent has an upside and a cost. Swap freely at camp.</p></div>`;
}
/* ---- tap to explain ---- */
function tipLookup(txt) {
  txt = String(txt || '').toLowerCase().replace(/\s+/g, ' ').trim(); if (!txt) return null;
  let best = null, bs = 0;
  for (const k in TIPS) { const i = txt.indexOf(k); if (i < 0) continue; const sc = k.length + (i === 0 ? 100 : i < 8 ? 40 : 0); if (sc > bs) { bs = sc; best = TIPS[k]; } }
  return best;
}
function showTip(t) { const el = $('tip'); el.innerHTML = `<b>${t[0]}</b><p>${t[1]}</p><small>Tap anywhere to close</small>`; el.hidden = false; UI.tipAt = performance.now(); }
function hideTip() { $('tip').hidden = true; }
function tipFor(el) {
  // a value in a two-column list is explained by its label
  if (el.parentElement && el.parentElement.classList.contains('kv') && el.tagName === 'B') el = el.previousElementSibling || el;
  if (el.parentElement && el.parentElement.classList.contains('attr') && el.tagName === 'B') el = el.previousElementSibling || el;
  if (el.tagName === 'SMALL' && el.parentElement && !el.parentElement.closest('button')) { let own = ''; for (const c of el.parentElement.childNodes) if (c.nodeType === 3) own += c.textContent; if (tipLookup(own)) el = el.parentElement; }
  for (let n = 0; el && n < 3; n++, el = el.parentElement) {
    if (el.id === 'pbody' || el.id === 'card' || el.id === 'mcard' || el.id === 'panel') break;
    let txt = ''; for (const c of el.childNodes) if (c.nodeType === 3) txt += c.textContent;      // own text first, so a row's small print does not hijack it
    let t = tipLookup(txt); if (!t && el.textContent.length <= 70) t = tipLookup(el.textContent);
    if (t) { showTip(t); return true; }
  }
  return false;
}
function tutHL() { document.querySelectorAll('.hl').forEach(e => e.classList.remove('hl')); const T = G.tut, s0 = T && TUT[T.step]; if (!s0 || !s0.hl || G.mode !== 'dungeon') return; const el = $(s0.hl); if (el) el.classList.add('hl'); }
function tutShow() {
  const T = G.tut, s0 = T && TUT[T.step], el = $('tut'); if (!s0) { tutHide(); return; }
  el.innerHTML = `<small>The Threshold · ${T.step + 1} of ${TUT.length}</small><b>${s0.h}</b><p>${esc(s0.b())}</p><button type="button" data-act="tutskip">${UI.confirm === 'tutskip' ? 'Tap again to skip' : 'Skip the tutorial'}</button>`;
  el.hidden = false; document.body.classList.add('tuton'); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); tutHL();
  document.body.style.setProperty('--tutb', Math.round(el.getBoundingClientRect().bottom + 8) + 'px');
}
function tutHide() { UI.unl = null; $('tut').classList.remove('unl'); $('tut').hidden = true; document.body.classList.remove('tuton'); document.querySelectorAll('.hl').forEach(e => e.classList.remove('hl')); }
/* ---- a system opens: its one sentence on the tutorial's parchment, at the top of the dungeon or on the Camp tab ---- */
function unlockTick(dt) {
  if (G.tut || !P || !P.unq) return;
  if (UI.unl) return;   // 3.14: held until tapped
  if (!P.unq.length || !$('lore').hidden || !$('tut').hidden) return;
  UI.unlGap = (UI.unlGap || 0) - dt; if (UI.unlGap > 0) return;
  const k = P.unq[0], I = unlockInfo(k); if (!I) { P.unq.shift(); return; }
  UI.unl = { k }; snd('u.unlock'); const el = $('tut'), go = unlockTab(k);
  el.innerHTML = `<small>New${I[2] ? ' on ' + I[2] : ''}</small><b>${esc(I[0])}</b><p>${esc(I[1])}</p><div class="unlrow">${go ? `<button type="button" class="unlgo" data-act="unlgo" data-t="${go[0]}">Open ${go[1]}</button>` : ''}<button type="button" data-act="unlok">Got it</button></div>`;
  el.classList.add('unl'); el.hidden = false; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); sfx('rare');
  document.body.classList.add('unlon'); document.body.style.setProperty('--tutb', Math.round(el.getBoundingClientRect().bottom + 8) + 'px'); bannerReflow();
}
// 3.14: the tab where a newly opened thing lives, when that tab can be opened from where the hero is (camp-only tabs from the dungeon: no button)
const UNLOCK_TAB = { skill2: 'skills', card: 'bag', points: 'skills', asMagic: 'bag', runes: 'skills', schools: 'skills', sock: 'gems', talents: 'skills', sets: 'bag', ember: 'bag', paragon: 'hero', forge: 'forge', trade: 'trade', shop: 'trade', gamble: 'trade', codex: 'camp', cx2: 'camp', cx3: 'camp', rifts: 'camp', daily: 'camp' };
function unlockTab(k) { const t = UNLOCK_TAB[k]; if (!t || !P) return null; const T = tabsFor().find(x => x[0] === t); return T || null; }
function unlockDone() { const U = UI.unl; if (U && P && P.unq) { const i = P.unq.indexOf(U.k); if (i >= 0) P.unq.splice(i, 1); } tutHide(); document.body.classList.remove('unlon'); UI.unlGap = 1.2; }
function unlockNotes() {
  if (!P.unq || !P.unq.length) return '';
  return `<div class="pnote"><small>Now open</small>${P.unq.map(k => { const I = unlockInfo(k); return I ? `<b>${esc(I[0])}</b><p>${esc(I[1])}</p>` : ''; }).join('')}<button type="button" data-act="unlokall">Got it</button></div>`;
}
function tutPanelHint() {
  const T = G.tut, s0 = T && TUT[T.step]; if (!s0) return '';
  const h = s0.h === 'Loot' ? (T.item ? 'Tap the weapon with the green arrow, then Equip. Close the bag when you are done.' : 'Close the bag and open the chest first.') : s0.h === 'Grow stronger' ? (P.autoAttr ? 'Look around, then close this to carry on.' : 'Tap + beside an attribute in Hero. Then close this.') : 'The dungeon is paused while this is open. Close it to carry on: ' + s0.h + '.';
  return `<p class="tuthint">${h}</p>`;
}
function beginTutorial() {
  closeSheet(); closeModal(); $('panel').hidden = true; $('title').hidden = true; $('death').hidden = true; $('hud').hidden = false;
  G.run = null; UI.runMsg = ''; G.pl = null; startFloor(1, null, true); hudDirty();
}
/* ---- modal: guide, camp tour, options, feats, credits ---- */
function openModal(kind, page) { UI.modal = { kind, page: page || 0 }; if (G.mode === 'dungeon') G.paused = true; $('modal').hidden = false; renderModal(); $('mcard').scrollTop = 0; }
function closeModal() { if (!UI.modal) return; const wasBoon = UI.modal.kind === 'boon', wasRead = UI.modal.kind === 'read', wasLed = UI.modal.kind === 'ledger'; if (wasRead) { readClosed(); $('mcard').classList.remove('readcard'); } if (UI.modal.kind === 'feats') { sceneDrop('hall'); sceneDrop('trophies'); UI.tro = null; $('mcard').classList.remove('hallcard'); } if (UI.modal.kind === 'bell' && G.omen && G.omen.ask === 2) G.omen.ask = 0;   /* 3.14: closed without a choice: left as it is */ UI.loadTxt = ''; UI.loadErr = ''; UI.modal = null; $('modal').hidden = true; if (G.mode === 'dungeon' && $('panel').hidden) G.paused = false; if (wasBoon) boonAfter(); if (wasRead || wasLed) { hudDirty(); if (P) saveLocal(); if (G.mode === 'camp' || !$('panel').hidden) renderPanel(); } }   // 3.13.2: the Chronicle under the reader or the Ledger is redrawn, on a paused floor too (its count and dots were left stale)
function optRows(all) {
  const tg = (k, nm, d) => `<div class="tog"><div>${nm}<small>${d}</small></div><button type="button" class="mini" data-act="toggle" data-k="${k}">${S[k] || (k === 'log' && S[k] !== false) ? 'On' : 'Off'}</button></div>`;
  return tg('sfx', 'Sound', 'Hits, loot and spell sounds.') + tg('music', 'Music', 'A quiet theme for each zone, louder when things turn ugly.') + tg('juice', 'Shake and hit-stop', 'Screen shake and the brief freeze on heavy hits.') + tg('nums', 'Damage numbers', 'Show numbers over enemies.') + tg('lefty', 'Left-handed controls', 'Put the buttons on the left. Drag on the right to move.') + tg('auto', 'Auto-strike', 'Attack on your own when an enemy is in reach.') + tg('aflask', 'Auto-flask', 'Drink on your own when life drops below 30%.') + tg('ptsOpen', 'Open Skills after a fight when you have points', '') +
    (all ? lootOptRows() : '') + (all ? tg('pixel', 'Classic pixel sprites', 'Show the original pixel heroes, monsters and plain panels in place of the painted ones.') + tg('still', 'Four-pose monsters', 'Turn off the painted animation frames and use the older four poses moved by code.') + tg('far', 'Wider view', 'Pull the view back to where it sat before 2.9. You see more of the room; everything is smaller.') : '');
}
function optLog() { return `<div class="tog"><div>Record the play log<small>Turn off to stop recording. What is already recorded stays until you erase it.</small></div><button type="button" class="mini" data-act="toggle" data-k="log">${logOn() ? 'On' : 'Off'}</button></div>`; }
function playTime() { const t = Math.floor((P.time || 0) / 60); return t >= 60 ? Math.floor(t / 60) + 'h ' + (t % 60) + 'm' : t + 'm'; }
function renderModal() {
  const M = UI.modal; if (!M) return; let h = '';
  if (M.kind === 'guide') {
    const g = GUIDE[M.page] || GUIDE[0];
    h = `<h4>Guide</h4><div class="gnav">${GUIDE.map((x, i) => `<button type="button" data-act="gsec" data-i="${i}" class="${i === M.page ? 'on' : ''}">${x[0]}</button>`).join('')}</div>${g[1]}<div class="mrow">${M.page < GUIDE.length - 1 ? `<button type="button" class="btn" data-act="gsec" data-i="${M.page + 1}">Next: ${GUIDE[M.page + 1][0]}</button>` : ''}<button type="button" class="btn" data-act="mclose">Close</button></div>`;
  } else if (M.kind === 'tour') {
    const t = TOUR[M.page], last = M.page >= TOUR.length - 1;
    h = `<h4>${t[0]}</h4><p>${t[1]}${M.page === 0 && document.body.classList.contains('camped') ? ' The picture is the camp: tap the pack, the chest or the book in it, or use the tabs.' : ''}</p><div class="pips">${TOUR.map((x, i) => `<i class="${i === M.page ? 'on' : ''}"></i>`).join('')}</div><div class="mrow">${last ? '' : '<button type="button" class="btn" data-act="mclose">Skip</button>'}<button type="button" class="btn go" data-act="${last ? 'mclose' : 'mnext'}">${last ? 'To the fire' : 'Next'}</button></div>`;
  } else if (M.kind === 'boon') {
    h = boonModalHTML();
  } else if (M.kind === 'codex') {
    h = codexHTML();
  } else if (M.kind === 'playlog') {
    logSave(); h = `<h4>Play log</h4>${logHTML()}<p class="hint">To share it, copy the text below and paste it into your chat with Claude.</p><textarea id="logTxt" readonly rows="4" style="width:100%;font:12px monospace;background:#120d0b;color:#b9b3a5;border:1px solid var(--edge);padding:6px">${logExport().replace(/&/g, '&amp;').replace(/</g, '&lt;')}</textarea><div class="row"><button type="button" class="btn go" data-act="copylog">Copy the log</button><button type="button" class="btn" data-act="mclose">Close</button></div>`;
  } else if (M.kind === 'savecode') {
    const code = saveCode();
    h = `<h4>Save code</h4><p>This code is your whole hero. Copy it, then paste it into Load a save on another device or in the other version of the game.</p><textarea id="codeTxt" readonly rows="5" aria-label="Save code">${code}</textarea><p class="sub">${fmt(code.length)} characters · level ${P.level} ${ORIGINS[P.origin].name}, floor ${P.maxFloor}</p><div class="mrow"><button type="button" class="btn go" data-act="copycode">Copy</button>${window.EMBER_WEB ? '<button type="button" class="btn" data-act="dlcode">Save as file</button>' : ''}</div><button type="button" class="btn" data-act="mclose">Close</button>`;
  } else if (M.kind === 'loadcode') {
    h = `<h4>Load a save</h4><p>Paste a save code here, or pick the file you saved.${P ? ' It replaces the hero on this device.' : ''}</p><textarea id="loadTxt" rows="5" placeholder="EMBER1..." aria-label="Paste a save code" autocapitalize="off" autocomplete="off" spellcheck="false">${esc(UI.loadTxt || '')}</textarea>${UI.loadErr ? `<p class="vd" style="border-color:var(--bad);color:#ffb3a8">${UI.loadErr}</p>` : ''}<label class="btn filebtn">Pick a save file<input type="file" id="loadFile" accept=".txt,text/plain"></label><div class="mrow"><button type="button" class="btn" data-act="mclose">Cancel</button><button type="button" class="btn go" data-act="loadcode">${UI.confirm === 'loadcode' ? 'Tap again to replace your hero' : 'Load this hero'}</button></div>`;
  } else if (M.kind === 'ledger') { h = ledgerHTML();
  } else if (M.kind === 'read') { h = readHTML();
  } else if (M.kind === 'fin') { h = finModalHTML(M);
  } else if (M.kind === 'charge') { h = chargeModalHTML(M);
  } else if (M.kind === 'bell') { h = bellModalHTML();
  } else if (M.kind === 'famfull' || M.kind === 'famacc') { h = famModalHTML(M);
  } else if (M.kind === 'options') {
    h = `<h4>Options</h4><div class="slab">${optRows(false)}</div><button type="button" class="btn" data-act="mclose">Done</button>`;
  } else if (M.kind === 'feats') {
    if (M.th === undefined) { M.th = P.th | 0; P.th = trophyCount(); saveLocal(); if (!S.pixel && SCENE_SRC.hall && SCENE_SRC.trophies) hallAsk(); }
    h = hallOn() ? hallHTML() : featsHTML();
  } else {
    h = `<h4>Emberdeep</h4><p>Version ${VERSION}. A dungeon crawler in the old style: one hero, one fire, and a very long way down.</p><p>Designed, drawn, scored and built with Claude. Every sprite is 8 by 8 pixels, upscaled in the browser. Sound and music are synthesized as you play; nothing is downloaded but two typefaces, Pirata One and PT Sans.</p><p>Plays with touch, keyboard or a gamepad. Your hero saves on this device${cloud.state === 'cloud' ? ' and to your Claude account' : ''}. A save code from System moves it anywhere else.</p><button type="button" class="btn" data-act="mclose">Close</button>`;
  }
  $('mcard').innerHTML = h; $('mcard').classList.toggle('hallcard', M.kind === 'feats' && hallOn()); $('mcard').classList.toggle('readcard', M.kind === 'read'); $('mcard').classList.toggle('ledcard', M.kind === 'ledger');
  if (M.kind === 'guide') { const on = $('mcard').querySelector('.gnav .on'); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' }); }
}
/* ---- 3.8 the trophy hall: the feats list made into a place. Painted mode with both hall files listed; until both are in (or offline, or pixel mode) the plain list. ---- */
// a hall file that would not load (offline before it was ever fetched) turns the hall back into the feats list, and the buttons back to "View feats", until one loads
let hallFail = false;
function hallReady() { return !S.pixel && !hallFail && typeof SCENE_SRC !== 'undefined' && !!SCENE_SRC.hall && !!SCENE_SRC.trophies; }
function hallOn() { return hallReady() && !!(SCENES.hall && SCENES.hall.ok && SCENES.trophies && SCENES.trophies.ok); }
function hallAsk() { const cb = v => { if (!v) { if (!S.pixel) hallFail = true; return; } hallFail = false; if (hallOn() && UI.modal && UI.modal.kind === 'feats') renderModal(); }; sceneLoad('hall', cb); sceneLoad('trophies', cb); }
function featRows(ids) { return ids.map(id => FEATS.find(f => f[0] === id)).filter(f => f).map(f => `<div class="feat ${P.feats[f[0]] ? 'got' : ''}"><b>${f[1]}</b><small>${f[2]}</small><i>${P.feats[f[0]] ? 'Earned' : 'Locked'}</i></div>`).join(''); }
function featsHTML() {
  const n = FEATS.filter(f => P.feats[f[0]]).length;
  return `<h4>Feats <small style="font:400 18px var(--body);color:var(--dim)">${n} of ${FEATS.length}</small></h4><div>${featRows(FEATS.map(f => f[0]))}</div><button type="button" class="btn" data-act="mclose">Close</button>`;
}
function troInfo(k) {
  const T = TROPHIES.find(t => t.k === k); if (!T) return '<p class="hint">Tap a trophy, or an empty place, to see what it is.</p>';
  if (!trophyKnown(T)) return `<p class="hint">${T.hc ? 'A place kept for a hardcore hero.' : 'Nothing stands here yet.'}</p>`;
  const got = trophyHas(T); let n = ''; try { n = got && T.n ? T.n() : ''; } catch (e) { n = ''; }
  const none = got ? '' : T.zone !== undefined && !T.f.length ? 'Held by whatever guards floor ' + (T.k === 'lantern' ? LAST_FLOOR : T.zone * 5 + 5) + '.' : T.k === 'sparks' ? 'Pieces of the First Flame. None yet.' : '';
  return `<b>${T.name}</b>${got && T.say ? `<p>${T.say}</p>` : ''}${n ? `<p class="sub">${n}</p>` : ''}${none ? `<p class="hint">${none}</p>` : ''}${featRows(T.f)}`;
}
function hallHTML() {
  const n = trophyCount(), rel = opened('codex') ? P.relics.filter((k, i) => k && P.codex[k] && cxOpen(i)).map(k => relicPic(k, 28)).join('') : '';
  const b = TROPHIES.map(T => {
    const sp = HALL_SPOTS[T.k] || [50, 50, 15], st = `left:${sp[0]}%;top:${sp[1]}%;width:${sp[2]}%`, sel = UI.tro === T.k ? ' sel' : '';
    if (!trophyHas(T)) return `<button type="button" class="tro none${sel}" data-act="tro" data-k="${T.k}" aria-label="${trophyKnown(T) ? T.name + ', not yet earned' : 'An empty place'}" style="${st}"></button>`;
    const lv = trophyLvl(T), pips = T.f.length > 1 ? `<i class="pips">${T.f.map((f, i) => `<b class="${i < lv ? 'on' : ''}"></b>`).join('')}</i>` : '';
    return `<button type="button" class="tro got${T.k === 'flame' && P.story.end === 'kindle' ? ' whole' : ''}${sel}" data-act="tro" data-k="${T.k}" aria-label="${T.name}" style="${st}">${atlasPic('trophies', 'tr_' + T.k, 0, 'tpic')}${pips}</button>`;
  }).join('');
  return `<h4 class="hallh">Trophy Hall <small>${n} of ${TROPHIES.length}</small><span class="hrel">${rel}</span></h4><div class="hall" style="background-image:url(${SCENES.hall.url})">${b}</div>
    <div class="troinfo">${troInfo(UI.tro)}</div><details class="featall"><summary>All ${FEATS.length} feats</summary><div>${featRows(FEATS.map(f => f[0]))}</div></details><button type="button" class="btn" data-act="mclose">Close</button>`;
}
function onAct(ev) {
  const el = ev.target.closest('[data-act]'); if (!el || el.disabled) return;
  audioInit(); if (actx && actx.state === 'suspended') actx.resume();
  const act = el.dataset.act; snd('u.tap');   // 3.16.1: barely there
  UI.prevConfirm = UI.confirm; UI.confirm = null;
  const r = ACT[act](el.dataset);
  if (r === 'none') return;
  if (P) { recalc(); saveLocal(); }
  renderPanel(); if (UI.sheet && $('panel').hidden) renderSheet();
  if (UI.modal) renderModal();
  hudDirty();
}

/* ---- screens ---- */
function showTitle() {
  G.mode = 'title'; $('title').hidden = false; $('death').hidden = true; deathSceneOff(); G.rift = null; G.dread = 0; G.allies = []; storyLeave();
  if (!G.map || G.pl) { G.pl = null; genFloor(1, true); }
  if (UI.noTut === undefined) { try { UI.noTut = localStorage.getItem('emberdeep.tut') === '1'; } catch (e) { UI.noTut = false; } }
  tutHide(); G.tut = null;
  let s = '';
  if (P && !UI.picking) {
    s = `<button type="button" class="big" data-act="cont">Continue</button><p class="note">${P.story && P.story.end ? ENDINGS[P.story.end].title + ' · ' : ''}Level ${P.level} ${ORIGINS[P.origin].name} · deepest floor ${P.maxFloor}</p><button type="button" class="ghostb" data-act="newhero">New hero</button>`;
  } else {
    s = `<p class="note">${P ? 'A new hero replaces your current one. Tap an origin twice to confirm.' : 'Choose an origin. It sets your start, not your fate: any hero can learn any skill.'}</p>` +
      Object.keys(ORIGINS).map(k => { const o = ORIGINS[k]; return `<button type="button" class="origin ${UI.confirm === 'origin' + k ? 'sel' : ''}" data-act="origin" data-k="${k}"><img src="${artURL('hero_' + k) || iconURL('hero', o.pal)}" alt=""${artURL('hero_' + k) ? ' style="image-rendering:auto"' : ''}><span><b>${o.name}</b><span>${UI.confirm === 'origin' + k ? 'Tap again to begin' : o.blurb}</span></span></button>`; }).join('') +
      `<button type="button" class="ghostb" data-act="tuttoggle">${UI.noTut ? 'Tutorial: skipped. Straight to camp' : 'Tutorial: on. A short guided first floor'}</button>` +
      `<button type="button" class="ghostb" data-act="hc" style="${UI.hc ? 'border-color:var(--blood);color:#ffb3a8' : ''}">${UI.hc ? 'Hardcore is on: death is final, +15% magic find' : 'Hardcore: off'}</button>` +
      (P ? `<button type="button" class="ghostb" data-act="back">Back</button>` : '');
  }
  try { const gr = JSON.parse(localStorage.getItem('emberdeep.graves') || '[]'); if (gr.length) s += `<p class="note">Fallen: ${gr.slice(0, 3).map(g => 'level ' + g.l + ' ' + (ORIGINS[g.o] ? ORIGINS[g.o].name : 'hero') + ', ' + esc(g.f)).join(' · ')}</p>`; } catch (e) { /* storage optional */ }
  s += `<div class="trow"><button type="button" class="ghostb" data-act="modal" data-k="guide">How to play</button><button type="button" class="ghostb" data-act="modal" data-k="options">Options</button></div>`;
  $('tmenu').innerHTML = s;
  $('ver').innerHTML = `<span id="sndHint" hidden>Tap anywhere for sound<br></span>Version ${VERSION} · <button type="button" data-act="modal" data-k="credits" style="color:inherit;text-decoration:underline;font-size:inherit;padding:8px 2px">Credits</button> · <button type="button" data-act="modal" data-k="loadcode" style="color:inherit;text-decoration:underline;font-size:inherit;padding:8px 2px">Load a save</button>`;
}
function enterCamp() {
  if (G.run && G.run.l && P.story) sinceGet().leg = 1;
  if (G.run && (G.mode === 'dungeon' || G.mode === 'dead')) { UI.runMsg = ''; G.run = null; }   // 3.13: the receipt at the fire says what the run brought up (03i-camp.js)
  const came = G.mode === 'dungeon' || G.mode === 'dead'; try { if (P.story && !G.tut) rcArrive(came, G.mode === 'dead'); } catch (e) { /* the receipt is optional */ } UI.fireHint = 0; fireSnd.arrive = 1; if (G.run) G.run.boons = null; UI.boon = null;
  if (UI.unl) { tutHide(); document.body.classList.remove('unlon'); }
  G.mode = 'camp'; G.pl = null; G.paused = false; G.lvlOpen = null; UI.lvlHead = ''; G.boss = null; G.allies = []; G.mini = null; G.rift = null; G.dread = 0; storyLeave();
  genFloor(Math.max(1, P.maxFloor), true);
  if (came || !P.shop.length) restock();
  famCamp(); if (came || !P.fam.shop) famShopStock();   // 3.15: the cat wakes again; the trader's accessory
  $('hud').hidden = true; $('death').hidden = true; deathSceneOff(); $('title').hidden = true;
  rewardDropCamp(); rewardPreload(false);
  UI.floor = P.maxFloor; unlockCheck(); recalc(); checkFeats(); try { if (P.story && P.tut !== 0) campArrive(came); } catch (e) { /* the fire is quiet rather than broken */ } saveLocal(); cloudFlush();
  { const zf = Math.min(4, Math.floor((UI.floor - 1) / 5)); zoneHide(); for (let z = 0; z < 5; z++) if (z !== zf) sceneDrop('zone' + z); campScene(); if (!S.pixel) sceneLoad('zone' + zf); }   // 3.7: keep only the card the floor picker shows (and the next descent may want)
  openPanel('camp');
  if (P.maxFloor > 1 && chargeDue()) { UI.afterCharge = 0; openModal('charge', 0); }   // a hero from before the story learns of it once
}
function announceFloor() {
  const boss = G.floor % 5 === 0, zi = Math.max(0, THEMES.indexOf(G.map.theme)); let a, b;
  if (G.omen) { a = G.omen.def.name; b = (G.omen.again ? 'An omen returns' : 'An omen') + ' · floor ' + G.floor; }
  else if (G.fin) { a = 'The First Flame'; b = 'Floor ' + G.floor + ' · the bottom of the stair'; }
  else { a = G.map.theme.name; b = P.kills === 0 ? 'Drag to move. You strike whatever comes in reach.' : 'Floor ' + G.floor + (boss ? ' · something waits below' : ''); }
  // 3.7: a zone's first floor, or the first time this hero sets foot in it, gets its painted card (the omen keeps its words under the zone's name)
  const first = G.floor <= 25 && (G.floor - 1) % 5 === 0, card = !S.pixel && juicy() && !G.tut && !G.rift && !G.fin && THEMES[zi] === G.map.theme && (first || !((P.zc | 0) & (1 << zi)));
  if (boss && zi < 4 && !S.pixel) sceneLoad('zone' + (zi + 1));   // the next zone's card is fetched while the boss is fought
  if (!card) { banner(a, b); return; }
  zoneCard(zi, G.map.theme.name, G.omen ? a + ' · ' + b.toLowerCase() : P.kills === 0 ? b : G.floor <= 25 ? 'Floors ' + (zi * 5 + 1) + ' to ' + (zi * 5 + 5) + (G.floor > zi * 5 + 1 ? ' · floor ' + G.floor : '') : 'Floor ' + G.floor);
}
function showDeath(lost, hc) { snd('u.death'); const where = G.rift ? (G.rift.daily ? 'in the daily trial' : 'in a rank ' + G.rift.L + ' rift') : 'on floor ' + G.floor + ' of ' + G.map.theme.name; $('hud').hidden = true; hideLore(true); $('banner').classList.remove('show'); const by = G.slain ? ' by ' + slainText() : ''; $('deathTxt').textContent = hc ? `Slain${by} ${where}. This was a hardcore hero: level ${P.level}, gone for good.` : `Slain${by} ${where}. You dropped ${fmt(lost)} gold. Your gear is safe.`; $('bRise').textContent = hc ? 'Return to the title' : 'Wake at camp'; $('death').hidden = false; hollowShow(); ledgerDeath(hc); deathScene(); }
/* ---- 3.8 Reward: where the hero fell. The painting has no figure; the hero's own last painted frame, in the gear worn, is laid onto its lit patch.
   The words and the button are there at once, as before; the scene fades in under them after the in-world death has played. ---- */
const DEATH_SPOT = [54, 55, 46];   // centre x%, centre y% and width% of the hero on the death painting (entered by eye from shots/scene-death.jpg)
let deathT = 0;
function deathSceneOff() { clearTimeout(deathT); const d = $('death'); if (!d) return; d.classList.remove('scene'); const s = d.querySelector('.dscene'); if (s) s.hidden = true; }
function deathScene() {
  deathSceneOff(); if (S.pixel || typeof SCENE_SRC === 'undefined' || !SCENE_SRC.death) return;
  const t0 = performance.now();
  sceneLoad('death', sc => {
    if (!sc || S.pixel || G.mode !== 'dead' || $('death').hidden) return;
    const box = $('death').querySelector('.dscene'), cv = $('deathHero'); if (!box || !cv) return;
    box.style.backgroundImage = 'url(' + sc.url + ')';
    cv.style.left = DEATH_SPOT[0] + '%'; cv.style.top = DEATH_SPOT[1] + '%'; cv.style.width = DEATH_SPOT[2] + '%';
    try { deathDraw(cv); } catch (e) { /* the place without the hero is still the place */ }
    box.hidden = false; clearTimeout(deathT);
    deathT = setTimeout(() => { if (G.mode === 'dead' && !S.pixel && !$('death').hidden) $('death').classList.add('scene'); }, Math.max(0, 700 - (performance.now() - t0)));
  });
}
// the hero lying where they fell: the last painted death frame (with helm, chest, gloves and boots), or the standing painting turned on its side; weapon and off-hand beside
function deathDraw(cv) {
  const x = cv.getContext('2d'), Z = cv.width; x.clearRect(0, 0, Z, Z); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
  const E = P.equip, icon = it => it ? pic(itemKey(it)) : null, glow = it => it && it.rar >= 3 ? RAR[it.rar].col : null;
  // an item lying flat on the stone: turned, and squashed top to bottom as seen from above at a slant
  const lay = (img, cx, cy, w, rot, flat, col) => { x.save(); x.translate(cx, cy); x.scale(1, flat); x.rotate(rot); if (col) { x.shadowColor = col; x.shadowBlur = 14; } x.drawImage(img, -w / 2, -w / 2, w, w); x.restore(); };
  const sh = (cx, cy, rx, ry, a) => { x.fillStyle = 'rgba(0,0,0,' + a + ')'; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, 6.283); x.fill(); };
  sh(Z * 0.5, Z * 0.64, Z * 0.44, Z * 0.11, 0.45);
  const oh = icon(E.offhand); if (oh) lay(oh, Z * 0.2, Z * 0.6, Z * 0.3, -0.35, 0.6, glow(E.offhand));
  const A = !S.still ? heroAnim() : null, D = A && A.M.acts && A.M.acts.death; let body = null;
  if (D && D[0] && D[0].length) body = heroFrame(A, D[0][D[0].length - 1]);
  if (body) x.drawImage(body, 0, -Z * 0.15, Z, Z);   // the last death frame lies in the bottom third of its cell: lift it onto the shadow
  else { const b = heroArt(0); if (b) { x.save(); x.translate(Z / 2, Z * 0.56); x.rotate(1.43); x.drawImage(b, -Z * 0.39, -Z * 0.39, Z * 0.78, Z * 0.78); x.restore(); } }
  const w = icon(E.weapon); if (w) lay(w, Z * 0.7, Z * 0.79, Z * 0.36 * wpnLen(E.weapon), 0.5, 0.75, glow(E.weapon));
}
function refreshHud() {
  _hudDirty = false;
  $('bagN').textContent = P.inv.length + '/' + INV_MAX; $('bagN').className = P.inv.length >= INV_MAX ? 'full' : ''; $('bagUp').hidden = !(G.bagUp > 0);
  $('ptsDot').hidden = !(P.pts || (P.sp && opened('points')) || P.pg.pts || talentsOpen());
  for (let i = 0; i < 4; i++) { const id = P.bar[i], el = $('sk' + i); el.className = 'pb sk' + (id ? '' : ' none'); el.innerHTML = id ? `${skillPic(id, 'hud') || `<span style="color:${SCHOOLS[SKILLS[id].school].col}">${SKILLS[id].ab}</span>`}<i class="key">${i + 1}</i><div class="cd" style="height:0"></div>` : `<i class="key">${i + 1}</i>`; el.setAttribute('aria-label', id ? SKILLS[id].name : 'Empty skill slot'); }
  if (G.pl) { $('flaskN').textContent = G.pl.flask; $('bFlask').classList.toggle('empty', G.pl.flask <= 0); }
  tutHL();
}
let descShown = false, descN = 0;
function hudFrame() {
  if (_hudDirty) { refreshHud(); _ledForce = true; }
  const pl = G.pl; if (!pl) return;
  ledgerHud();   // 3.11
  $('bRoll').lastElementChild.style.height = pl.rollCd > 0 ? Math.round(pl.rollCd / 1.1 * 100) + '%' : '0';
  for (let i = 0; i < 4; i++) { const id = P.bar[i]; if (!id) continue; const el = $('sk' + i), cd = pl.cds[id] || 0, mx = skillCd(id); el.lastChild.style.height = cd > 0 ? Math.round(cd / mx * 100) + '%' : '0'; if (el._cd > 0 && cd <= 0) { el.classList.remove('rdy'); void el.offsetWidth; el.classList.add('rdy'); } el._cd = cd; el.classList.toggle('oom', pl.mp < skillCost(id)); }
  const on = onStairs() && !G.paused, nu = on ? readFirstFloor() : 0;
  if (on !== descShown || nu !== descN) {
    descShown = on; descN = nu; $('bDescend').hidden = !on; $('bReadFirst').hidden = !(on && nu);
    if (on) { $('bDescend').textContent = G.tut ? 'Descend to your camp' : G.rift ? (G.rift.daily ? 'Leave the trial' : 'Leave the rift') : 'Descend to floor ' + (G.floor + 1); if (nu) $('bDescend').insertAdjacentHTML('beforeend', `<i class="ecount" aria-label="${nu} unread">${nu}</i>`); }
    if (nu) $('bReadFirst').textContent = 'Read first (' + nu + ')';
  }
}

/* ---- input ---- */
const keys = {};
function keyVec() { let x = 0, y = 0; if (keys.KeyA || keys.ArrowLeft) x--; if (keys.KeyD || keys.ArrowRight) x++; if (keys.KeyW || keys.ArrowUp) y--; if (keys.KeyS || keys.ArrowDown) y++; if (!joy.on) { input.mx = x; input.my = y; } }
function bindInput() {
  companyBind();   // 3.11
  document.addEventListener('pointerdown', () => { if (!$('tip').hidden && performance.now() - (UI.tipAt || 0) > 150) hideTip(); }, true);
  document.addEventListener('click', e => { const t = e.target; if (!t || !t.closest || t.closest('button,[data-act],a,input,textarea,label,#tip,.notip')) return; if (!t.closest('#pbody,#pfoot,#card,#mcard')) return; tipFor(t); });
  document.addEventListener('click', onAct);
  document.addEventListener('change', e => { const f = e.target && e.target.id === 'loadFile' && e.target.files && e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { UI.loadTxt = String(r.result || ''); UI.loadErr = ''; renderModal(); }; r.readAsText(f); });
  $('sheet').addEventListener('click', e => { if (e.target === $('sheet')) { closeSheet(); } });
  $('closeP').addEventListener('click', closePanel);
  $('lore').addEventListener('pointerdown', e => { e.preventDefault(); hideLore(); });
  $('zcard').addEventListener('pointerdown', e => { e.preventDefault(); zoneHide(); });   // a tap skips the zone card
  cv.addEventListener('pointerdown', e => {
    audioInit(); if (actx && actx.state === 'suspended') actx.resume();
    if (G.mode !== 'dungeon' || G.paused || joy.on) return;
    if (G.bigMap) { G.bigMap = false; return; }
    if (e.clientX > window.innerWidth - 100 && e.clientY < 100) { G.bigMap = true; return; }
    { const b = UI.chipBox; if (b && G.omen && G.omen.key && e.clientX >= b[0] - 6 && e.clientX <= b[0] + b[2] + 6 && e.clientY >= b[1] - 12 && e.clientY <= b[1] + b[3] + 12) { openRead([G.omen.key], 'tap'); return; } }
    joy.on = true; joy.id = e.pointerId; joy.ax = e.clientX; joy.ay = e.clientY; input.mx = input.my = 0;
    try { cv.setPointerCapture(e.pointerId); } catch (x) { /* older browsers */ }
  });
  cv.addEventListener('pointermove', e => { if (!joy.on || e.pointerId !== joy.id) return; let dx = (e.clientX - joy.ax) / 44, dy = (e.clientY - joy.ay) / 44; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; if (l > 1.6) { joy.ax = e.clientX - dx * 70; joy.ay = e.clientY - dy * 70; } } input.mx = dx; input.my = dy; });
  const up = e => { if (e.pointerId !== joy.id) return; joy.on = false; joy.id = -1; input.mx = input.my = 0; keyVec(); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  const hold = (el, down, upf) => { el.addEventListener('pointerdown', e => { e.preventDefault(); audioInit(); down(); }); if (upf) ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => el.addEventListener(n, upf)); el.addEventListener('contextmenu', e => e.preventDefault()); };
  hold($('bAtk'), () => { input.attack = true; }, () => { input.attack = false; });
  for (let i = 0; i < 4; i++) hold($('sk' + i), () => { if (G.mode === 'dungeon' && !G.paused && P.bar[i]) castSkill(P.bar[i]); });
  hold($('bRoll'), () => { if (G.mode === 'dungeon' && !G.paused) evade(); });
  hold($('bFlask'), () => { if (G.mode === 'dungeon' && !G.paused) useFlask(); });
  $('bBag').addEventListener('click', () => openPanel('bag'));
  $('bMenu').addEventListener('click', () => openPanel(P.sp && !P.pts && opened('points') ? 'skills' : 'hero'));
  let portalT = 0;
  $('bPortal').addEventListener('click', () => { const b = $('bPortal'); if (b.dataset.arm) { delete b.dataset.arm; b.textContent = 'Camp'; clearTimeout(portalT); if (G.tut) finishTutorial(true); else enterCamp(); } else { b.dataset.arm = 1; b.textContent = 'Go to camp?'; banner('Return to camp?', G.tut ? 'Tap Camp again to leave the Threshold.' : 'You keep all you carry. This floor starts over when you come back. Tap again to go.'); portalT = setTimeout(() => { delete b.dataset.arm; b.textContent = 'Camp'; }, 2500); } });
  $('bDescend').addEventListener('click', () => { if (onStairs()) { if (G.tut) { sfx('level'); finishTutorial(false); return; } if (G.rift) { enterCamp(); return; } if (G.run) G.run.f++; logEv('floor'); snd('w.stairs'); bountyTick('floors'); boonGate(() => { startFloor(G.floor + 1); announceFloor(); sfx('level'); hudDirty(); }); } });
  $('bReadFirst').addEventListener('click', () => { if (G.mode === 'dungeon' && !G.paused) openRead(urList(G.floor), 'stairs'); });
  $('bRise').addEventListener('click', () => { lieMissed(); if (UI.modal && UI.modal.kind === 'ledger') closeModal(); if (P && P.dead) { P = null; G.pl = null; UI.picking = false; showTitle(); } else enterCamp(); });
  window.addEventListener('keydown', e => {
    if (e.repeat) return; keys[e.code] = true; audioInit();
    if (e.code === 'Escape') { if (UI.modal) { ACT.mclose(); } else if (UI.sheet) { closeSheet(); } else if (!$('panel').hidden) closePanel(); else if (G.mode === 'dungeon') openPanel('system'); return; }
    if (e.target && /^(TEXTAREA|INPUT)$/.test(e.target.tagName)) return;
    if (G.mode !== 'dungeon') return;
    if (e.code === 'KeyB' || e.code === 'KeyI') { $('panel').hidden ? openPanel('bag') : closePanel(); return; }
    if (e.code === 'KeyC') { $('panel').hidden ? openPanel('hero') : closePanel(); return; }
    if (e.code === 'KeyK') { $('panel').hidden ? openPanel('skills') : closePanel(); return; }
    if (G.paused) return;
    if (e.code === 'Space' || e.code === 'KeyJ') { input.attack = true; e.preventDefault(); }
    if (/^Digit[1-4]$/.test(e.code)) { const id = P.bar[+e.code.slice(5) - 1]; if (id) castSkill(id); }
    if (e.code === 'KeyQ' || e.code === 'KeyF') useFlask();
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyL') evade();
    if (e.code === 'KeyE' && onStairs()) $('bDescend').click();
    keyVec();
  });
  window.addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'Space' || e.code === 'KeyJ') input.attack = false; if (G.mode === 'dungeon' && !G.paused) keyVec(); });
  window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; input.attack = false; if (!joy.on) input.mx = input.my = 0; });
}
