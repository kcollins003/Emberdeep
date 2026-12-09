/* ============ 3.15 Familiars: the screens (the Familiar tab, accessory cards, the full-camp card, the Guide page, the resting place at camp) ============ */
// Words from 01h-familiar.js (FAM_TXT and the tables). Logic in 03k-familiar.js.

function famCoatName(f) { return FAM_COATS[f.kind][f.coat]; }
// the walking familiar's signature with its numbers filled in
function famSigText(f) {
  const T = FAM_TUNE.K[f.kind], cd = T.cd ? famCd(f, T.cd) : 0, v = T.v ? famV(f, T.v) : 0;
  return FAM_KINDS[f.kind].sig.replace('{cd}', cd ? (Math.round(cd * 10) / 10) : '').replace('{v}', Math.round(f.kind === 'cat' ? Math.min(60, v) : v));
}
function famTraitText(f, t, i) {
  const T = FAM_TRAITS[t], d = T[1].replace('{v}', t === 'hardy' ? FAM_TUNE.trait.hardy : '');
  const trick = i === 0 ? (f.bond >= FAM_BOND.trick ? ` <small class="famtrick">${FAM_TXT.trick}</small>` : ` <small class="famlock">${FAM_TXT.trickLocked.replace('{n}', FAM_BOND.trick)}</small>`) : '';
  return `<li><b>${T[0]}</b>${trick}<br><span>${d}</span></li>`;
}
// the coat on the painted portrait: the code tints the walking frames; the portrait gets a CSS colouring near it (the painted coat is coat 0)
function famCoatCss(f) {
  const c = FAM_COAT_TINT[f.kind][f.coat]; if (!c) return '';
  const n = parseInt(c.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), L = (mx + mn) / 2;
  if (mx - mn < 0.08) return `filter:grayscale(1) brightness(${(0.35 + L * 1.3).toFixed(2)})`;
  let h = mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4; h = (h * 60 + 360) % 360;
  return `filter:grayscale(1) sepia(1) hue-rotate(${Math.round(h - 38)}deg) saturate(${(1.2 + (mx - mn) * 2).toFixed(2)}) brightness(${(0.45 + L * 1.1).toFixed(2)})`;
}
function famFace(f, px) { const a = atlasPic('famface', 'f_' + f.kind, px, 'famface'); return a ? a.replace('style="', `style="${famCoatCss(f)};`) : `<img class="famface" src="${iconURL(FAM_TUNE.K[f.kind].spr, f.coat ? FAM_PIX_PAL[FAM_TUNE.K[f.kind].spr](FAM_COAT_TINT[f.kind][f.coat]) : ALLY['fam_' + f.kind].pal)}" alt="" style="width:${px}px;height:${px}px">`; }
function accPic(a, px) { return atlasPic('famacc', 'a_' + a.acc + '_' + a.tier, px, 'accpic') || `<img class="accpic" src="${iconURL('amulet', { g: ACC_RCOL[a.rar] })}" alt="" style="width:${px}px;height:${px}px">`; }
function famBondBar(f) {
  const nx = f.bond < FAM_BOND.max ? FAM_TUNE.xpAt[f.bond + 1] : 0, pv = FAM_TUNE.xpAt[f.bond], k = nx ? clamp((f.xp - pv) / (nx - pv), 0, 1) : 1;
  return `<div class="fambond"><span>${FAM_TXT.bond} ${f.bond} · <b>${FAM_BOND.names[f.bond]}</b></span><i><b style="width:${Math.round(k * 100)}%"></b></i></div>`;
}
function famHistHTML(f) {
  const h = f.h, L = [FAM_TXT.hSince.replace('{n}', h.since), FAM_TXT.hFloors.replace('{n}', h.floors)];
  if (h.deep) L.push(FAM_TXT.hDeep.replace('{n}', h.deep)); if (h.boss) L.push(FAM_TXT.hBoss.replace('{n}', h.boss)); if (h.saved) L.push(FAM_TXT.hSaved.replace('{n}', h.saved));
  return `<p class="famhist"><small>${FAM_TXT.history}</small> ${L.join(' · ')}</p>`;
}
function accSlotHTML(f, i) {
  const a = f.acc[i], open = i === 0 || f.bond >= FAM_BOND.slot2;
  if (!open) return `<div class="accslot lock"><small>${FAM_TXT.trickLocked.replace('{n}', FAM_BOND.slot2)}</small></div>`;
  if (!a) return `<div class="accslot empty"><small>${ACC_TYPES ? '' : ''}—</small></div>`;
  return `<button type="button" class="accslot" data-act="famacc" data-id="${a.id}" data-f="${f.id}" data-s="${i}" style="--rc:${ACC_RCOL[a.rar]}">${accPic(a, 44)}<span><b style="color:${ACC_RCOL[a.rar]}">${esc(a.name)}</b>${accFits(a, f) ? `<small class="fits">${FAM_TXT.fitsWell}</small>` : ''}</span></button>`;
}
function famCardHTML(f, walking) {
  const K = FAM_KINDS[f.kind], te = FAM_TEMPER[f.temper], camp = G.mode === 'camp', ask = UI.confirm === 'famrel' + f.id;
  return `<div class="famcard${walking ? ' out' : ''}">
    <div class="famtop">${famFace(f, 76)}<div><h4>${esc(f.name)}</h4><p class="famkind">${K.name} · <span style="color:${ACC_RCOL[f.rar]}">${FAM_RARITY[f.rar][0]}</span> · ${famCoatName(f)} · ${K.role}</p>${famBondBar(f)}</div></div>
    <p class="famsig"><b>${K.name}</b> ${famSigText(f)}</p>
    <p class="famtemp"><b>${te[0]}</b> ${te[1]}</p>
    <ul class="famtraits">${f.traits.map((t, i) => famTraitText(f, t, i)).join('')}</ul>
    <div class="accslots">${accSlotHTML(f, 0)}${accSlotHTML(f, 1)}</div>
    ${famHistHTML(f)}
    <div class="row famact">
      <input id="famname" maxlength="14" value="${esc(f.name)}" aria-label="${FAM_TXT.rename}"><button type="button" class="btn" data-act="famrename" data-id="${f.id}">${FAM_TXT.rename}</button>
      ${camp ? `<button type="button" class="btn warn" data-act="famrelease" data-id="${f.id}">${ask ? FAM_TXT.releaseAsk.replace('{name}', esc(f.name)) : FAM_TXT.release}</button>` : ''}
    </div></div>`;
}
TABS.fam = function () {
  const F = P.fam, f = famById(F.out), camp = G.mode === 'camp', rest = F.own.filter(x => x !== f);
  let h = `<h3>${FAM_TXT.title}</h3>`;
  if (!F.own.length) h += `<p class="hint">${FAM_TXT.none}</p>`;
  if (f) { h += famCardHTML(f, true); const dn = famBackIn(f); if (dn && G.mode === 'dungeon') h += `<p class="hint">${FAM_TXT.down.replace('{name}', esc(f.name)).replace('{s}', dn)}</p>`; }
  if (rest.length) {
    h += `<div class="slab famlist"><b>${FAM_TXT.rest}</b>${rest.map(r => `<button type="button" class="famrow" data-act="${camp ? 'famwalk' : 'famview'}" data-id="${r.id}" ${camp ? '' : 'disabled'}>${famFace(r, 40)}<span><b>${esc(r.name)}</b><small>${FAM_KINDS[r.kind].name} · ${FAM_TXT.bond} ${r.bond} · ${FAM_RARITY[r.rar][0]}</small></span>${camp ? `<em>${FAM_TXT.walk}</em>` : ''}</button>`).join('')}</div>`;
    if (UI.famView) { const v = famById(UI.famView); if (v && v !== f) h += famCardHTML(v, false); }
  }
  if (F.bag.length || F.own.length) h += `<div class="slab fambag"><b>Bag <small>${F.bag.length} / ${FAM_BAG}</small></b><div class="accgrid">${F.bag.map(a => `<button type="button" class="accb" data-act="famacc" data-id="${a.id}" style="--rc:${ACC_RCOL[a.rar]}" aria-label="${esc(a.name)}">${accPic(a, 48)}${f && accFits(a, f) ? '<i class="fitdot"></i>' : ''}</button>`).join('') || '<small class="hint">—</small>'}</div></div>`;
  return h;
};
// the accessory card (a modal: item-card style, rarity colour, the lines, the synergy in its own box)
function accCardHTML(a, f, slot) {
  const fab = a.fab !== undefined && a.fab !== null ? ACC_FABLED[a.fab] : null, T = ACC_TYPES[a.acc], camp = G.mode === 'camp' || G.paused, worn = slot !== undefined && slot !== null;
  let h = `<div class="acccard" style="--rc:${ACC_RCOL[a.rar]}"><div class="acctop">${accPic(a, 64)}<div><h4 style="color:${ACC_RCOL[a.rar]}">${esc(a.name)}</h4><small>${ACC_RNAME[a.rar]} ${T.name} · item level ${a.ilvl}</small></div></div>`;
  h += `<ul class="acclines">${a.lines.map(L => `<li>${accLine(L, f, a)}</li>`).join('')}</ul>`;
  if (a.syn && ACC_SYN[a.syn]) h += `<p class="pow accsyn">${ACC_SYN[a.syn][0]}</p>`;
  if (fab) h += `<p class="pow accfab">${fab.extra}</p>`;
  h += `<p class="hint">${T.fits.map(k => FAM_KINDS[k].name).join(', ')}${f && accFits(a, f) ? ` · <b class="fits">${FAM_TXT.fitsWell}</b>` : ''}</p>`;
  if (f && camp) {
    if (worn) h += `<button type="button" class="btn" data-act="famoff" data-f="${f.id}" data-s="${slot}">${FAM_TXT.takeOff}</button>`;
    else h += `<div class="row">` + [0, 1].map(i => `<button type="button" class="btn go" data-act="famwear" data-id="${a.id}" data-f="${f.id}" data-s="${i}" ${i === 1 && f.bond < FAM_BOND.slot2 ? 'disabled' : ''}>${FAM_TXT.wear}${f.acc[i] ? `<small>${esc(f.acc[i].name)}</small>` : ''}</button>`).join('') + `</div>`;
  }
  if (!worn && G.mode === 'camp') h += `<button type="button" class="btn warn" data-act="famsalv" data-id="${a.id}">${UI.confirm === 'famsalv' + a.id ? 'Tap again' : 'Salvage'}<small>${accSalvage(a).scrap} Scrap</small></button>`;
  return h + `</div><button type="button" class="btn" data-act="mclose">Close</button>`;
}
function famModalHTML(M) {
  if (M.kind === 'famacc') {
    const F = P.fam, f = M.f ? famById(M.f) : famById(F.out); let a = F.bag.find(x => x.id === M.id), slot = null;
    if (!a && f) { slot = f.acc.findIndex(x => x && x.id === M.id); a = slot >= 0 ? f.acc[slot] : null; }
    if (!a && M.shop && F.shop && F.shop.id === M.id) a = F.shop;
    return a ? accCardHTML(a, f, slot >= 0 ? slot : null) : '<button type="button" class="btn" data-act="mclose">Close</button>';
  }
  if (M.kind === 'famfull') {
    const p = G.famStray, s = p && p.fam;
    return `<h4>${FAM_TXT.stray}${s ? ': ' + FAM_KINDS[s.kind].name : ''}</h4><p>${FAM_TXT.full.replace('{n}', FAM_MAX)}</p><div class="famlist">${P.fam.own.map(r => `<button type="button" class="famrow" data-act="famswapgo" data-id="${r.id}">${famFace(r, 40)}<span><b>${esc(r.name)}</b><small>${FAM_KINDS[r.kind].name} · ${FAM_TXT.bond} ${r.bond}</small></span><em>${UI.confirm === 'famswap' + r.id ? FAM_TXT.releaseAsk.replace('{name}', esc(r.name)) : FAM_TXT.release}</em></button>`).join('')}</div><button type="button" class="btn" data-act="mclose">Leave the stray</button>`;
  }
  return '';
}
function accCardInline(a) { return `<ul class="acclines">${a.lines.map(L => `<li>${accLine(L, null, a)}</li>`).join('')}</ul>${a.syn && ACC_SYN[a.syn] ? `<p class="pow accsyn">${ACC_SYN[a.syn][0]}</p>` : ''}`; }
// the trader's one accessory (when the shop is open)
function famShopHTML() {
  const a = P.fam && P.fam.shop; if (!a || !opened('shop') || !opened('fam')) return '';
  const c = accPrice(a);
  return `<div class="slab"><b>${FAM_TXT.title}</b><button type="button" class="famrow" data-act="famshop" data-id="${a.id}">${accPic(a, 44)}<span><b style="color:${ACC_RCOL[a.rar]}">${esc(a.name)}</b><small>${ACC_RNAME[a.rar]} ${ACC_TYPES[a.acc].name}</small></span><em>${UI.confirm === 'famshop' + a.id ? 'Tap again' : fmt(c) + ' gold'}</em></button>${accCardInline(a)}</div>`;
}
{ const _tr = TABS.trade; TABS.trade = function () { return _tr.call(this) + famShopHTML(); }; }
Object.assign(ACT, {
  famacc(d) { openModal('famacc'); UI.modal.id = d.id; UI.modal.f = d.f || null; renderModal(); return 'none'; },
  famshop(d) { const F = P.fam, a = F.shop; if (!a || a.id !== d.id || G.mode !== 'camp') return; const c = accPrice(a); if (P.gold < c || F.bag.length >= FAM_BAG) { toast(P.gold < c ? 'Not enough gold' : 'The familiar bag is full', '#d8352f'); return; } if (confirmTap('famshop' + a.id)) { P.gold -= c; F.bag.push(a); F.shop = null; sfx('coin'); } },
  famwear(d) { if (!(G.mode === 'camp' || G.paused)) return; if (famWear(d.f, d.id, +d.s)) { sfx('gem'); closeModal(); } },
  famoff(d) { if (!(G.mode === 'camp' || G.paused)) return; if (famTakeOff(d.f, +d.s)) { sfx('pick'); closeModal(); } },
  famsalv(d) { if (G.mode !== 'camp') return; const F = P.fam, i = F.bag.findIndex(a => a.id === d.id); if (i < 0) return; if (!confirmTap('famsalv' + d.id)) { renderModal(); return; } addMats(accSalvage(F.bag[i])); F.bag.splice(i, 1); sfx('coin'); closeModal(); },
  famwalk(d) { if (G.mode !== 'camp') return; if (famSetOut(d.id)) { UI.famView = null; sfx('pick'); } },
  famview(d) { UI.famView = UI.famView === d.id ? null : d.id; },
  famrename(d) { const f = famById(d.id), el = $('famname'); if (!f || !el) return; const v = String(el.value || '').replace(/[<>&"]/g, '').trim().slice(0, 14); if (v) f.name = v; },
  famrelease(d) { if (G.mode !== 'camp') return; if (!confirmTap('famrel' + d.id)) return; famRelease(d.id); sfx('hit'); },
  famswapgo(d) { const p = G.famStray; if (!p || p.used) { closeModal(); return; } if (!confirmTap('famswap' + d.id)) { renderModal(); return 'none'; } famRelease(d.id); closeModal(); famJoin(p); },
});
// the tab: camp and pause panel, once familiars open
{ const _tf = tabsFor; tabsFor = function () { const T = _tf(); if (P && P.fam && opened('fam') && !G.tut) { const i = T.findIndex(t => t[0] === 'gems' || t[0] === 'chron'); T.splice(i < 0 ? T.length - 1 : i, 0, ['fam', FAM_TXT.tab]); } return T; }; }
// the full-camp card closed without a choice: the stray waits until the hero steps away
{ const _cm = closeModal; closeModal = function () { const k = UI.modal && UI.modal.kind; _cm(); if (k === 'famfull' && G.famStray && !G.famStray.used) { G.famStray.ask = 2; G.famStray.hold = 0; } }; }
// the Guide: one page, from the same words
GUIDE.push([FAM_TXT.title, `<p>${FAM_TXT.unlock[1]}</p><p>${FAM_TXT.none}</p>`
  + `<p>${KINDS_FAM.map(k => `<b>${FAM_KINDS[k].name}</b> (${FAM_RARITY[FAM_KINDS[k].rar][0]}, ${FAM_KINDS[k].role}): ${famSigText({ kind: k, rar: FAM_KINDS[k].rar, bond: 1, temper: 'bold', traits: [], acc: [null, null] })}`).join('<br>')}</p>`
  + `<p><b>${FAM_TXT.bond}</b>: ${FAM_BOND.names.slice(1).join(', ')}. ${FAM_TXT.trick}: ${FAM_TXT.trickLocked.replace('{n}', FAM_BOND.trick)}.</p>`
  + `<p>${Object.keys(FAM_TEMPER).map(k => `<b>${FAM_TEMPER[k][0]}</b>: ${FAM_TEMPER[k][1]}`).join('<br>')}</p>`
  + `<p>${Object.keys(ACC_TYPES).map(k => `<b>${ACC_TYPES[k].name}</b>: ${ACC_TYPES[k].fits.map(q => FAM_KINDS[q].name).join(', ')}`).join('<br>')}<br>${FAM_TXT.fitsWell}</p>`]);

/* ---- A6. the resting place on the camp painting ---- */
// 3.16 (lead's fix): the bed lies on the lit stone floor at the hero's feet, sized by its painted width, not hung over the stair pit at the painting's bottom edge.
// FAM_REST_BOX: the painted bed inside its 160 px atlas cell (left, top, right, bottom px; both breathing frames), measured from art/scene/famrest.*.webp
const FAM_REST_BOX = { hound: [2, 32, 160, 144], rat: [5, 14, 156, 151], crow: [13, 23, 144, 153], toad: [7, 26, 150, 153], fox: [5, 23, 153, 149], owl: [13, 26, 151, 152], wolf: [2, 29, 160, 143], cat: [8, 23, 152, 152], beetle: [2, 31, 154, 136], drake: [2, 21, 151, 145] };
// FAM_REST_AT: the painted bed's centre x %, its bottom y % (the floor it stands on; a perch's post foot) and its painted width, all % of the scene
const FAM_REST_AT = { hound: [66.6, 76, 11], rat: [66.8, 75.5, 8.5], crow: [66.8, 75.5, 8.5], toad: [66.8, 75.5, 8], fox: [66.8, 76, 10.5], owl: [66.8, 75.5, 8.5], wolf: [66.9, 76, 11], cat: [66.8, 75.5, 9.5], beetle: [66.8, 75.5, 8.5], drake: [66.9, 75, 11] };
// its name: centred under the bed in a box (bottom y, left x, width; % of the scene) just above the candles' flames (painted from y 77.8) and left of the record keepsake
// (from x 71) and the Chronicle plate (from x 71.5); a longer name grows to the left, over open floor under Lucky's plate
const FAM_REST_NAME = [77.2, 62.5, 8.3];
// the tap target (48 x 60 px, under the plates and keepsakes) sits this far (% of the scene) left and down from the bed's middle, into the open floor below Lucky's plate
const FAM_REST_TAP = [-1.5, 1.5];
// where the accessory sits on the sleeping picture: % of the cell from its left and top, by kind
const FAM_REST_ACC = { hound: [33, 48], rat: [58, 50], crow: [44, 33], toad: [48, 52], fox: [70, 50], owl: [76, 40], wolf: [70, 50], cat: [76, 26], beetle: [42, 36], drake: [70, 44] };
// the bed's box on the painting (% of the scene): the cell (left edge, top, width, height) and the painted part (l, t, r, b)
function famRestGeo(kind) {
  const B = FAM_REST_BOX[kind], A = FAM_REST_AT[kind]; if (!B || !A) return null;
  const w = A[2] * 160 / (B[2] - B[0]), hh = w * SCENE_AR, cx = A[0] + w * (0.5 - (B[0] + B[2]) / 320), top = A[1] - hh * B[3] / 160;
  return { cx, top, w, hh, l: A[0] - A[2] / 2, r: A[0] + A[2] / 2, t: top + hh * B[1] / 160, b: A[1] };
}
function famRestHTML() {
  if (!P || !P.fam || S.pixel || !sightOn()) return ''; const f = famById(P.fam.out); if (!f || famOff() || !atlasHas('famrest', 'r_' + f.kind)) return '';
  const a = atlasPic('famrest', 'r_' + f.kind, 0, ''), b = atlasPic('famrest', 'r_' + f.kind + '_b', 0, ''), g = famRestGeo(f.kind); if (!a || !g) return '';
  const greet = G.famGreet ? ' greet' : ''; G.famGreet = 0;
  const A = famAccs(f)[0], at = FAM_REST_ACC[f.kind], ov = A ? atlasPic('famacc', 'a_' + A.acc + '_' + A.tier, 0, 'restacc') : '';
  return `<i class="famsleep${greet}" aria-hidden="true" style="left:${g.cx.toFixed(1)}%;top:${g.top.toFixed(1)}%;width:${g.w.toFixed(1)}%">${a}${b}${ov ? `<span class="restacc" style="left:${at[0]}%;top:${at[1]}%">${ov}</span>` : ''}</i>`
    + `<button type="button" class="restb" data-act="tab" data-t="fam" aria-label="${esc(FAM_TXT.campRest.replace('{name}', f.name).replace('{rest}', FAM_KINDS[f.kind].rest))}" style="left:${((g.l + g.r) / 2 + FAM_REST_TAP[0]).toFixed(1)}%;top:${((g.t + g.b) / 2 + FAM_REST_TAP[1]).toFixed(1)}%"></button>`
    + `<i class="restname" aria-hidden="true" style="left:${FAM_REST_NAME[1]}%;width:${FAM_REST_NAME[2]}%;top:${FAM_REST_NAME[0]}%"><span>${esc(f.name)}</span></i>`;
}
