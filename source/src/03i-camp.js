/* ============ 3.13 The camp, warmer: the Descend bar, the receipt at the fire, the fire burning low, its sound, and one size rule for everyone on the painting ============ */
// Words are in 01g-camp.js. Nothing here draws on the world's random streams (Math.random during a floor): what needs chance at camp uses its own stream below.

/* ---- A5. One scale rule for everybody on the painting. The lead tunes these numbers from the screenshots. ----
   Standing height as a share of the scene's height: H(feetY) = a + b * feetY (feetY a fraction of the scene, 0 top .. 1 bottom), so nearer figures (lower) are a little larger.
   Fitted to the painting (720 x 680 px), measured by hand:
     - the stall's front post, ground to awning: about 150 px with its foot at y 300 (44%)
     - the anvil on its stump: 110 px with its foot at y 327 (48%); a person should stand about a head above it, so about 132 px there
     - b from the floor slabs: a slab is about 55 px wide at y 345 and 70 px at y 465, so size grows as (y + 95 px)
     That gives a = 0.048, b = 0.343: 140 px (20.6%) at 46%, 165 px (24.3%) at 57%.
     - the stash chest does NOT agree: it is 130 px tall at y 505 (74%), where the rule gives 205 px, so it comes to a standing person's waist, not mid-thigh.
       Fitting to the chest would make everyone about half as tall again; the chest is simply painted large. Left as is; say so to the lead.
   FIG: how tall the painted figure is inside its cell, and where its feet are (fractions of the cell), measured once from the sheets (art/scene/people*.webp, art/anim/hero_*.webp idle frames).
   PLACE: feet x %, feet y % of the scene; seat: a seated figure's height as a share of standing height at its depth.
   3.13 B (coder B): the people are now sheet 136, redrawn in the hero's build (about three heads tall), so hero, Dagna and Merrow are the same kind of person and the
   rule alone sizes them. The lead asked for the hero at about 22-23% of the scene where he stands (he was 25.7%): a and b both scaled down by about 0.87 (b exactly, a a touch more), so the size (nearer is
   larger) keeps the painting's floor slope: a 0.040, b 0.300 give 22.9% at 63% (the hero), 19.6% at 52% (Dagna), 17.2% at 44% (Merrow).
   The 3.13 A values were a 0.048, b 0.343, hero [62, 61], merrow [72, 45]. */
const CAMP_SCALE = { a: 0.040, b: 0.300, seat: 0.62 };
const CAMP_PLACE = { hero: [64, 63], dagna: [7, 52], merrow: [71, 44], lucky: [47, 62] };   // hero a step nearer and right (clear of Merrow and the fire's tap area); Dagna and Lucky off the Forge and Pack plates' edges
/* FIG for the people measured on sheet 136 by art/people13.py (painted height and feet as fractions of the cell; was 166/192 etc. on sheet 130). */
const CAMP_FIG = {
  dagna: { h: 0.828, foot: 0.936 }, merrow: { h: 0.826, foot: 0.934 }, lucky: { h: 0.781, foot: 0.932, seated: 1 },
  hero: { h: 93 / 136, foot: 130 / 136 }, hero_conjurer: { h: 93 / 144, foot: 138 / 144 },
};
// the head of each figure, for the speech mark: x offset (% of scene) from the feet, and how far below the top of the figure (share of its height)
const CAMP_HEAD = { dagna: [1, 0.06], merrow: [-1, 0.06], lucky: [-6, 0.02] };   // Lucky's mark sits up and to his left, clear of the fire's tap area
function campStand(fy) { return CAMP_SCALE.a + CAMP_SCALE.b * fy / 100; }   // standing height, fraction of scene height, feet at fy %
// where a figure goes: { x, top, h } in % of the scene (h is the cell's height, top its top edge), and fig: its painted height in %
function campFig(k) {
  const pl = CAMP_PLACE[k]; if (!pl) return null;
  const F = k === 'hero' ? (P && CAMP_FIG['hero_' + P.origin]) || CAMP_FIG.hero : CAMP_FIG[k]; if (!F) return null;
  const fig = campStand(pl[1]) * 100 * (F.seated ? CAMP_SCALE.seat : 1), h = fig / F.h;
  return { x: pl[0], y: pl[1], h, top: pl[1] - h * F.foot, fig };
}
// the speech mark sits just above the head of whoever is talking
function campSpeechAt(who) { const f = campFig(who), d = CAMP_HEAD[who] || [0, 0.06]; if (!f) return null; return [f.x + d[0], Math.max(6, f.y - f.fig * (1 + d[1]) - 3)]; }

/* ---- its own chance, so nothing here moves the world's ---- */
let campRnd = null;
function campR() { if (!campRnd) campRnd = mulberry32((Date.now() ^ 0x13a5c7) >>> 0); return campRnd(); }

/* ---- state, kept with the hero (P.v stays 5; an old save gets defaults) ---- */
function fireNow() { return typeof window.__fireNow === 'number' ? window.__fireNow : Date.now(); }
function campDefaults() {
  const s = P.story;
  if (!s.fr || typeof s.fr !== 'object' || typeof s.fr.t !== 'number' || !isFinite(s.fr.t)) s.fr = { t: fireNow(), h: (s.fr && s.fr.h) | 0, n: 0 };   // a new hero's fire, or an old save's: just fed
  if (s.rc && typeof s.rc !== 'object') s.rc = null;
  if (s.rcp && (typeof s.rcp !== 'object' || typeof s.rcp.t !== 'string')) s.rcp = null;
}

/* ---- A2. The receipt: what this run brought up ---- */
// counted from the moment a descent starts, saved with the hero so a reload mid-run keeps it
function rcStart() {
  const s = P && P.story; if (!s) return;
  s.rc = { lv: P.level, g: P.gold, mf: P.maxFloor, k: P.keys || 0, sh: P.shards || 0, leg: 0, ech: 0, boss: '', dead: 0, lost: 0 };
  s.rcp = null; if (s.fr) s.fr.l = null;   // the last receipt, and a line said over the fire, are dropped once the next descent starts
}
function rcAdd(k, n) { const r = P && P.story && P.story.rc; if (r) r[k] = (r[k] | 0) + (n || 1); }
function rcBoss(e) { const r = P && P.story && P.story.rc; if (r && e) { try { r.boss = bossName(e); } catch (x) { r.boss = e.name || ''; } } }
function rcDeath(lost) { const r = P && P.story && P.story.rc; if (r) { r.dead = 1; r.lost = (r.lost | 0) + (lost | 0); } }
function rcPl(n, one, many) { return vText(n === 1 ? one : many, { n }); }
// the items in order of importance, four at most; nothing to list: bare (lived) or bareDead
function rcText(r) {
  if (typeof RECEIPT === 'undefined') return '';
  const R = RECEIPT, out = [], dl = P.level - r.lv, earned = P.gold - r.g + (r.lost | 0);
  if (P.maxFloor > r.mf) out.push(vText(R.floorNew, { n: P.maxFloor }));
  if (r.boss) out.push(vText(R.boss, { name: r.boss }));
  if (dl > 0) out.push(vText(R.level, { n: P.level, d: dl }));
  if (r.leg > 0) out.push(rcPl(r.leg, R.legend, R.legends));
  if (r.ech > 0) out.push(rcPl(r.ech, R.echo, R.echoes));
  const sh = (P.shards || 0) - r.sh; if (sh > 0) out.push(rcPl(sh, R.shard, R.shards));
  const ky = (P.keys || 0) - r.k; if (ky > 0) out.push(rcPl(ky, R.key, R.keys));
  if (r.dead && r.lost > 0 && earned >= 0) out.push(vText(R.goldLost, { n: fmt(earned), l: fmt(r.lost) }));
  else if (earned > 0) out.push(vText(R.gold, { n: fmt(earned) }));
  if (!out.length) return r.dead ? R.bareDead : R.bare;
  return R.lead + ' ' + out.slice(0, 4).join(', ') + '.';
}
// arriving at camp: from a run (live or dead), or from the title after a reload mid-run, the receipt is built; from the title with no run since, the last one is shown dimmer
function rcArrive(came, dead) {
  const s = P && P.story; if (!s) return;
  if (s.rc) { if (dead) s.rc.dead = 1; s.rcp = { t: rcText(s.rc), d: s.rc.dead ? 1 : 0, dim: 0 }; s.rc = null; }
  else if (s.rcp) s.rcp.dim = came ? 0 : 1;
}
function receiptHTML() {
  const r = P && P.story && P.story.rcp; if (!r || !r.t || typeof r.t !== 'string') return '';
  return `<p class="rcpt${r.dim ? ' dim' : ''}${r.d ? ' dead' : ''}">${esc(r.t)}</p>`;
}

/* ---- A1. The Descend bar: pinned above the currency bar on the Camp tab, the same button as before (data-act="descend") ---- */
function campBarSync() {
  const panel = $('panel'); if (!panel) return;
  let bar = $('campbar');
  if (!bar) { bar = document.createElement('div'); bar.id = 'campbar'; bar.hidden = true; const f = $('pfoot'); if (f && f.parentNode === panel) panel.insertBefore(bar, f); else panel.appendChild(bar); }
  const on = !!P && G.mode === 'camp' && UI.tab === 'camp' && !panel.hidden;
  bar.hidden = !on; panel.classList.toggle('cbar', on);
  if (on) { const t = vText(typeof DESCEND_BAR === 'string' ? DESCEND_BAR : 'Descend · Floor {n}', { n: UI.floor }); if (bar.dataset.t !== t) { bar.innerHTML = `<button type="button" class="btn go" id="campDescend" data-act="descend">${esc(t)}</button>`; bar.dataset.t = t; } }
  fireSndSync();
}

/* ---- A4. The fire burns low until tapped ---- */
const FIRE_LOW = 20 * 60 * 1000, FIRE_COALS = 8 * 3600 * 1000;   // lit under 20 minutes since fed; low to 8 hours; coals after
// 3.13 B (lead's call): in the Carry and Kindle worlds the fire takes no wood (their world lines say so): always lit there, nothing to tap, no hint; fr still keeps time.
function fireExempt() { const e = typeof worldEnd === 'function' ? worldEnd() : null; return e === 'carry' || e === 'kindle'; }
function fireAge() { const f = P && P.story && P.story.fr; return f ? fireNow() - f.t : 0; }
function fireState() { const f = P && P.story && P.story.fr; if (!f || fireExempt()) return 'lit'; const d = fireNow() - f.t; return d < FIRE_LOW ? 'lit' : d < FIRE_COALS ? 'low' : 'coals'; }
function fireShown() { return sightOn() && G.mode === 'camp' && document.body.classList.contains('camped'); }
let fireFlare = 0, fireFrom = '';   // when the last feeding flared (performance.now), and what it flared from
function fireClass() {
  if (!fireShown()) return '';
  const st = fireState(), fl = performance.now() - fireFlare < 900 && !fireStill();
  return (st !== 'lit' ? ' fire-' + st : '') + (fl ? ' fire-flare from-' + fireFrom : '') + (st !== 'lit' && P.story.fr.h ? ' fire-pulse' : '');
}
function fireStill() { try { return window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
// the scene's extra pieces: a dim wash, the cover over the painted flame with its coals, a thread of smoke, the flare, and the tap target over the pit (only when it wants wood)
const FIRE_SPOT = [52, 41, 15, 15];   // tap target centre x %, y %, width %, height % of the scene (kept clear of Pack, Lucky and Trophies)
// Two ways to show a low fire, for the lead to choose from screenshots: FIRE_ART false = CSS (a dark patch over the painted flame, red coals under it);
// true = the painter's fire pit (sheet 146, atlas "fire", keys fi_coals, fi_low, fi_tall_a, fi_tall_b) laid over the pit, when that atlas exists. Without it, CSS.
// 3.13 B: sheet 146 cut by art/fire13.py (stones darkened for coals, the smoke cut away and drawn in CSS). FIRE_PIT fitted over the painted ring (scene x 297-430 px,
// bottom 353 px of 720 x 680): the cut cell's ring spans 4.3-95.7% of its width with its bottom at 93.8%. FIRE_FLICKER: when lit, lay the two tall cells over the painted
// flame, alternating; judged against the painted flame plus the CSS glow from shots/camp13-b-fire-*.png (see BUILD313B.md for the call).
let FIRE_ART = true, FIRE_FLICKER = false; const FIRE_PIT = [50.6, 53.4, 21];   // the pit picture: centre x %, bottom y %, width % of the scene
function fireArt() { return FIRE_ART && atlasHas('fire', 'fi_coals'); }
function fireHTML() {
  if (!fireShown()) return '';
  const st = fireState(), fl = performance.now() - fireFlare, d = fl < 900 ? (-fl / 1000).toFixed(2) + 's' : '0s';
  const on = fireArt(), art = !on ? '' : st !== 'lit' ? atlasPic('fire', st === 'coals' ? 'fi_coals' : 'fi_low', 0, '') : FIRE_FLICKER ? atlasPic('fire', 'fi_tall_a', 0, '') + atlasPic('fire', 'fi_tall_b', 0, 'flick') : '';
  // with the art, the cover still hides the painted flame above the pit (opaque), and the pit picture lies over the painted stones
  let h = `<i class="fdim" style="--fa:${d}"></i><i class="fcover${on ? ' wart' : ''}"></i>` + (art ? `<i class="fart${st === 'lit' ? ' tall' : ''}" style="left:${FIRE_PIT[0]}%;top:${FIRE_PIT[1]}%;width:${FIRE_PIT[2]}%">${art}</i>` : '') + `<i class="fsmoke"></i>`;
  if (fl < 900 && !fireStill()) h += `<i class="fflare" style="--fa:${d}"><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b></i>`;
  if (st !== 'lit') h += `<button type="button" class="ffeed" data-act="feedfire" aria-label="The fire. Put wood on" style="left:${FIRE_SPOT[0]}%;top:${FIRE_SPOT[1]}%;width:${FIRE_SPOT[2]}%;height:${FIRE_SPOT[3]}%"></button>`;
  return h;
}
// who can speak over the fire now: those at it, not removed by the ending or silenced by the Company (Lucky, once he is named, is not one of the three here any more)
function fireSpeakers() {
  return ['merrow', 'dagna', 'lucky'].filter(w => {
    if (typeof CAMP_PEOPLE === 'undefined' || !CAMP_PEOPLE[w]) return false;
    if (w === 'lucky' && ((typeof luckyNamed === 'function' && luckyNamed()) || (typeof pellOut === 'function' && pellOut()))) return false;
    try { return campLines().some(L => L.who === w && !campBlocked(L)); } catch (e) { return true; }
  });
}
function fireBucket(ms) { const h = ms / 3600000; return h < 24 ? 'hours' : h < 48 ? 'day' : h < 24 * 7 ? 'days' : 'long'; }
// one tap on the fire: it flares, the scene comes back, the whoosh, and a line (narration from low; from coals, one of those at the fire, by how long you were away)
function fireFeed() {
  if (!P || !P.story || !fireShown()) return false;
  const f = P.story.fr, st = fireState(); if (st === 'lit' || typeof FIRE_FED === 'undefined') return false;
  const away = fireNow() - f.t, n = f.n | 0; f.n = n + 1;
  let line = null;
  if (st === 'coals') {
    const B = FIRE_FED[fireBucket(away)] || [], who = fireSpeakers().filter(w => B.some(L => L.who === w));
    if (who.length) { const w = who[n % who.length], L = B.find(x => x.who === w); line = { w, t: vText(L.t, { d: Math.floor(away / 86400000) }) }; }
  }
  if (!line) { const A = FIRE_FED.low; line = { w: '', t: A[n % A.length] }; }
  f.l = line; f.t = fireNow(); f.h = 1; UI.fireHint = 0;
  fireFrom = st; fireFlare = performance.now(); fireSnd.fed = performance.now();
  fireSndFeed(); logEv && logEv('fireFed'); saveLocal();
  return true;
}
// "At the fire": the receipt first, then what was said over the fire, then (once per hero) the hint
function fireLineHTML() {
  const f = P && P.story && P.story.fr, L = f && f.l; if (!L || !L.t) return '';
  // 3.13 B: a line said over the fire belongs to the fire just fed: never shown while it is unfed, and dropped once it has burned low again
  if (fireAge() >= FIRE_LOW) { f.l = null; return ''; }
  if (!L.w) return `<p class="ffed">${esc(L.t)}</p>`;
  const who = campPerson(L.w) || { name: L.w, role: '' };
  return `<div class="ffed atline said"><span class="who"><b>${esc(who.name)}</b> <i>${esc(who.role || '')}</i></span><span class="say">${esc(L.t)}</span></div>`;
}
function fireHintHTML() {
  if (!fireShown() || fireState() === 'lit') return '';
  const f = P.story.fr; if (!f.h) { f.h = 1; UI.fireHint = 1; }
  return UI.fireHint && typeof FIRE_HINT === 'string' ? `<p class="hint fhint">${esc(FIRE_HINT)}</p>` : '';
}
function campFireTop() { return receiptHTML() + fireLineHTML(); }

/* ---- A3. A fire you can hear: one voice, under the sound switch, only while the Camp tab is open at camp ---- */
const fireSnd = { arrive: 1, on: false, live: 0, level: 0, state: '', src: null, bp: null, sw: null, out: null, iv: 0, popT: 0, fed: 0, made: 0 };
const FIRE_VOL = { lit: 1, low: 0.5, coals: 0.18 };   // how loud the bed is by the fire's state
function fireSndWant() { return !!(P && S.sfx && actx && actx.state === 'running' && nbuf && G.mode === 'camp' && UI.tab === 'camp' && $('panel') && !$('panel').hidden && !document.hidden); }
function fireNode(n) { fireSnd.live++; fireSnd.made++; return n; }
function fireDrop(n) { try { n.disconnect(); } catch (e) { /* gone */ } fireSnd.live = Math.max(0, fireSnd.live - 1); }
function fireSndSync() {
  const want = fireSndWant();
  if (want && !fireSnd.on) fireSndStart();
  else if (!want && fireSnd.on) fireSndStop();
}
function fireSndStart() {
  try {
    const t = actx.currentTime, s = fireNode(actx.createBufferSource()), bp = fireNode(actx.createBiquadFilter()), sw = fireNode(actx.createGain()), out = fireNode(actx.createGain());
    s.buffer = nbuf; s.loop = true; bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.8; sw.gain.value = 0.5; out.gain.setValueAtTime(0.0001, t);
    s.connect(bp); bp.connect(sw); sw.connect(out); out.connect(actx.destination); s.start(t);
    Object.assign(fireSnd, { on: true, src: s, bp, sw, out, popT: t + 0.4 + campR() * 0.6, state: '' });
    fireSndLevel(true);
    // a soft low thump on arrival at camp (not on every return to the tab)
    if (fireSnd.arrive) { fireSnd.arrive = 0; const o = fireNode(actx.createOscillator()), g = fireNode(actx.createGain()); o.type = 'sine'; o.frequency.setValueAtTime(78, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.32); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.36);
    o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.4); o.onended = () => { fireDrop(o); fireDrop(g); }; }
    fireSnd.iv = setInterval(fireSndTick, 120);
  } catch (e) { fireSndStop(); }
}
function fireSndStop() {
  clearInterval(fireSnd.iv); fireSnd.iv = 0;
  const { src, bp, sw, out } = fireSnd; fireSnd.on = false; fireSnd.src = fireSnd.bp = fireSnd.sw = fireSnd.out = null; fireSnd.level = 0;
  if (!out) return;
  try { const t = actx.currentTime; out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(0.0001, t + 0.25); src.stop(t + 0.3); } catch (e) { /* already stopped */ }
  let gone = false; const drop = () => { if (gone) return; gone = true; src.onended = null; [src, bp, sw, out].forEach(fireDrop); };
  src.onended = drop; setTimeout(drop, 1200);   // if the context is suspended, 'ended' never comes
}
// the bed's loudness follows the fire's state: lit (and just fed) full, low about half, coals a faint hiss
function fireSndLevel(now) {
  if (!fireSnd.on) return;
  const st = fireShown() ? fireState() : 'lit', v = FIRE_VOL[st] * 0.022;
  if (st === fireSnd.state && !now) return;
  fireSnd.state = st; fireSnd.level = v;
  try { const t = actx.currentTime; fireSnd.out.gain.cancelScheduledValues(t); fireSnd.out.gain.setValueAtTime(Math.max(0.0001, fireSnd.out.gain.value), t); fireSnd.out.gain.linearRampToValueAtTime(Math.max(0.0001, v), t + (now ? 0.6 : 0.9)); fireSnd.bp.frequency.setTargetAtTime(st === 'coals' ? 2600 : 900, t, 0.4); } catch (e) { /* optional */ }
}
function fireSndTick() {
  if (!fireSnd.on) return; if (!fireSndWant()) { fireSndStop(); return; }
  try {
    fireSndLevel(false);
    const t = actx.currentTime;
    fireSnd.sw.gain.setTargetAtTime(0.35 + campR() * 0.65, t, 0.35);   // a slow random swell
    if (t >= fireSnd.popT) {
      const st = fireSnd.state, gap = st === 'coals' ? 3 + campR() * 6 : 0.6 + campR() * 2.4;   // a pop at 0.6 to 3 s; on coals, a rare tick
      firePop(t, st === 'coals' ? 0.35 : st === 'low' ? 0.6 : 1); fireSnd.popT = t + gap;
    }
  } catch (e) { /* optional */ }
}
function firePop(t, k, dl) {
  const s = fireNode(actx.createBufferSource()), hp = fireNode(actx.createBiquadFilter()), g = fireNode(actx.createGain()), at = t + (dl || 0), v = 0.035 * k * (0.6 + campR() * 0.4);
  s.buffer = nbuf; hp.type = 'highpass'; hp.frequency.value = 1800 + campR() * 2400; g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(0.0004, at + 0.035 + campR() * 0.03);
  s.connect(hp); hp.connect(g); g.connect(actx.destination); s.start(at, campR() * 0.4); s.stop(at + 0.08); s.onended = () => { fireDrop(s); fireDrop(hp); fireDrop(g); };
}
// feeding: a rising whoosh and two or three quick pops
function fireSndFeed() {
  if (!fireSnd.on) return;
  try {
    const t = actx.currentTime, s = fireNode(actx.createBufferSource()), bp = fireNode(actx.createBiquadFilter()), g = fireNode(actx.createGain());
    s.buffer = nbuf; s.loop = true; bp.type = 'bandpass'; bp.Q.value = 1.1; bp.frequency.setValueAtTime(320, t); bp.frequency.exponentialRampToValueAtTime(2200, t + 0.6);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.045, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.85);
    s.connect(bp); bp.connect(g); g.connect(actx.destination); s.start(t); s.stop(t + 0.9); s.onended = () => { fireDrop(s); fireDrop(bp); fireDrop(g); };
    const n = 2 + (campR() < 0.5 ? 1 : 0); for (let i = 0; i < n; i++) firePop(t, 1, 0.3 + i * 0.11 + campR() * 0.05);
    fireSndLevel(true);
  } catch (e) { /* optional */ }
}
// the music comes down to about 70% under the fire
function fireDuck() { return fireSnd.on ? 0.7 : 1; }
try { Object.defineProperty(window, '__fireSnd', { get: () => ({ on: fireSnd.on, level: fireSnd.level, live: fireSnd.live, made: fireSnd.made, state: fireSnd.state, voices: fireSnd.src ? 1 : 0 }), configurable: true }); } catch (e) { /* tests only */ }
document.addEventListener('visibilitychange', () => { try { fireSndSync(); } catch (e) { /* optional */ } });
