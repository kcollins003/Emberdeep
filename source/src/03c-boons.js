/* ============ EMBER BOONS: one choice of three before every floor, kept until the descent ends ============ */
const BOONS = {
  fury: { name: 'Ember of Fury', desc: '+15% damage.', max: 3, st: { dmgPct: 15 } },
  vigor: { name: 'Ember of Vigor', desc: '+15% maximum life.', max: 3, hp: 0.15 },
  haste: { name: 'Ember of Haste', desc: '+12% attack speed and +8% movement speed.', max: 2, st: { aspd: 12, move: 8 } },
  focus: { name: 'Ember of Focus', desc: 'Skills recover 12% faster and hit 12% harder.', max: 2, st: { cdr: 12, skillDmg: 12 } },
  edge: { name: 'Ember of the Edge', desc: '+8% critical chance and +30% critical damage.', max: 2, st: { crit: 8, critDmg: 30 } },
  ward: { name: 'Ember of Warding', desc: '+20% armor and +15 to all resistances.', max: 2, st: { armorPct: 20, resAll: 15 } },
  thirst: { name: 'Ember of Thirst', desc: '3% of the damage you deal returns as life.', max: 1, st: { leech: 3 } },
  fortune: { name: 'Ember of Fortune', desc: '+60% magic find and gold find.', max: 2, st: { mf: 60, gf: 60 } },
  well: { name: 'Ember of the Well', desc: 'Your flask holds one more charge.', max: 1 },
  // pacts: more power, at a price
  glass: { name: 'Pact of Glass', desc: '+45% damage. You lose 25% of your maximum life.', max: 1, pact: 1, st: { dmgPct: 45 }, hp: -0.25 },
  reckless: { name: 'Pact of the Reckless', desc: '+25% attack and movement speed. You take 20% more damage.', max: 1, pact: 1, st: { aspd: 25, move: 25 }, take: 1.2 },
  hunger: { name: 'Pact of Hunger', desc: '+150% magic find and gold find. Your flask holds one charge fewer.', max: 1, pact: 1, st: { mf: 150, gf: 150 } },
};
function boonsOn() { return G.run && G.run.boons ? G.run.boons : null; }
// stats and powers from the boons carried, folded into the hero's sheet
function boonStats(s, pw) { const B = boonsOn(); if (!B) return; for (const id in B.st) { const D = BOONS[id]; if (D && D.st) for (const k in D.st) s[k] += D.st[k] * B.st[id]; } for (const p in B.pw) if (LEGEND_BY_POWER[p]) pw[p] = 1; }
function boonLife() { const B = boonsOn(); let m = 1; if (B) for (const id in B.st) if (BOONS[id] && BOONS[id].hp) m += BOONS[id].hp * B.st[id]; return Math.max(0.4, m); }
function boonTake() { const B = boonsOn(); let m = 1; if (B) for (const id in B.st) if (BOONS[id] && BOONS[id].take) m *= BOONS[id].take; return m; }
function boonRank(id) { const B = boonsOn(); return B && B.sk[id] ? B.sk[id] : 0; }
function boonFlask() { const B = boonsOn(); return B ? (B.st.well ? 1 : 0) - (B.st.hunger ? 1 : 0) : 0; }
function boonCount() { const B = boonsOn(); if (!B) return 0; let n = Object.keys(B.pw).length; for (const k in B.st) n += B.st[k]; for (const k in B.sk) n += B.sk[k] / 2; return n; }
function boonDraft() {
  const B = boonsOn(); if (!B) return [];
  const mine = SKILLS[ORIGINS[P.origin].skill] ? SKILLS[ORIGINS[P.origin].skill].school : null, st = G.st || computeStats(), out = [];
  const sk = P.bar.filter(id => id && rank(id) > 0 && SKILLS[id] && SKILLS[id].active && (B.sk[id] || 0) < 4);
  if (sk.length) out.push({ t: 'skill', id: pick(sk) });
  if (Object.keys(B.pw).length < 4) { const ps = LEGENDS.filter(l => !l.old && (!l.sch || l.sch === mine || l.sch2 === mine) && !st.pw[l.power] && !B.pw[l.power] && (!l.sk || rank(l.sk) > 0)); if (ps.length) out.push({ t: 'power', id: pick(ps).power }); }
  const pool = Object.keys(BOONS).filter(id => (B.st[id] || 0) < BOONS[id].max), plain = pool.filter(id => !BOONS[id].pact), pacts = pool.filter(id => BOONS[id].pact);
  const usePact = pacts.length && chance(0.3);
  if (usePact) out.push({ t: 'stat', id: pick(pacts) }); else if (plain.length) out.push({ t: 'stat', id: pick(plain) });
  while (out.length < 3 && plain.length > out.filter(o => o.t === 'stat').length) { const left = plain.filter(id => !out.some(o => o.t === 'stat' && o.id === id)); if (!left.length) break; out.push({ t: 'stat', id: pick(left) }); }
  return out;
}
function boonInfo(o) {
  if (o.t === 'skill') return { kind: 'Skill', name: SKILLS[o.id].name + ' +2', desc: 'Two more ranks of ' + SKILLS[o.id].name + ' for this descent.', col: SCHOOL_COL[SKILLS[o.id].school] || '#e0b23c' };
  if (o.t === 'power') { const L = LEGEND_BY_POWER[o.id]; return { kind: L.ask ? 'Relic echo · changes how you fight' : 'Relic echo', name: 'Echo of ' + L.name, desc: L.desc, col: '#ff8b2b' }; }
  const D = BOONS[o.id]; return { kind: D.pact ? 'Pact' : 'Ember', name: D.name, desc: D.desc, col: D.pact ? '#b46cff' : '#e2622b' };
}
// stop at the stairhead and choose, then carry on with whatever was about to happen
function boonGate(next) {
  if (!boonsOn() || G.tut || !opened('boons') || (navigator.webdriver && !window.__boons)) return next();
  const opts = boonDraft(); if (opts.length < 2) return next();
  UI.boon = { opts, next }; for (const o of opts) if (logS && logOn()) logN(logS.bo = logS.bo || {}, o.t + ':' + o.id);
  openModal('boon'); sfx('rare');
}
function boonTake1(i) {
  const U = UI.boon, B = boonsOn(); if (!U || !B || !U.opts[i]) return;
  const o = U.opts[i]; if (o.t === 'skill') B.sk[o.id] = (B.sk[o.id] || 0) + 2; else if (o.t === 'power') B.pw[o.id] = 1; else B.st[o.id] = (B.st[o.id] || 0) + 1;
  U.took = 1; logChoice('boon'); if (logS && logOn()) logN(logS.bt = logS.bt || {}, o.t + ':' + o.id);
  const I = boonInfo(o); toast(I.name, I.col, 3500); sfx('legend'); closeModal();
}
function boonAfter() { const U = UI.boon; if (!U) return; UI.boon = null; U.next(); recalc(); if (G.pl) { G.pl.hp = Math.min(G.st.maxHp, Math.max(G.pl.hp, G.st.maxHp)); G.pl.flask = Math.max(0, Math.min(flaskMax(), G.pl.flask + (U.took ? 0 : 0))); fxPush({ k: 'pillar', x: G.pl.x, y: G.pl.y, col: '#e2622b', dur: 0.8, w: 0.7, follow: 1 }); } hudDirty(); }
function boonListHTML() {
  const B = boonsOn(); if (!B || !boonCount()) return '';
  const rows = [];
  for (const id in B.st) { const D = BOONS[id]; rows.push(boonPic({ t: 'stat', id }, 28) + `<b style="color:${D.pact ? '#b46cff' : '#e2622b'}">${D.name}${B.st[id] > 1 ? ' ×' + B.st[id] : ''}</b> ${D.desc}`); }
  for (const id in B.sk) rows.push(boonPic({ t: 'skill', id }, 28) + `<b style="color:${SCHOOL_COL[SKILLS[id].school] || '#e0b23c'}">${SKILLS[id].name} +${B.sk[id]}</b>`);
  for (const p in B.pw) { const L = LEGEND_BY_POWER[p]; rows.push(boonPic({ t: 'power', id: p }, 28) + `<b style="color:#ff8b2b">Echo of ${L.name}</b> ${L.desc}`); }
  return `<div class="slab"><b>Embers this descent</b><p class="hint">Kept until you return to camp or fall.</p>${rows.map(r => `<p class="boonrow">${r}</p>`).join('')}</div>`;
}
function boonModalHTML() {
  const U = UI.boon; if (!U) return '';
  return `<h4>Choose an ember</h4><p class="hint">One of these goes down with you. It lasts until this descent ends.</p>` + U.opts.map((o, i) => { const I = boonInfo(o), p = boonPic(o, 56); return `<button type="button" class="boon${p ? ' haspic' : ''}" data-act="boon" data-i="${i}" style="border-color:${I.col}">${p}<small style="color:${I.col}">${I.kind}</small><b>${I.name}</b><span>${I.desc}</span></button>`; }).join('') + (boonCount() ? `<p class="sub" style="margin-top:10px">Carrying ${Math.round(boonCount())} already. See them on the Hero tab.</p>` : '') + `<button type="button" class="btn" data-act="mclose" style="margin-top:8px">Take none</button>`;
}
