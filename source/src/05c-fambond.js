/* ============ 3.17 Familiars at camp: the drawing of the routine, the action row, the lines, the Familiar screen's mood and (pixel mode) its five buttons ============ */
// Words from 01i-fambond.js; the routine and the rules in 03l-fambond.js.
// Low-power care: one small element (.famwalk) moved by transform; its frame is a background position on one picture (the kind's animation sheet, already in the
// browser's cache from the dungeon). No layout is read or written per frame: the scene's size is measured when the panel is drawn and on resize. While it moves the
// loop runs on requestAnimationFrame; while it stays, sleeps or holds a pose, a timer wakes it a few times a second at most; nothing runs while the Camp tab or the
// page is hidden. Taps: its picture takes none (pointer-events none). A tap that lands on the painting itself (not on a button: plate, keepsake, candle, the fire,
// a person's speech mark or Lucky) near the familiar opens the row, awake or asleep (3.17.1: there is no bed and no resting button; it sleeps in this same picture).

const FCD = { el: null, pic: null, sc: null, nm: null, W: 0, H: 0, cell: 0, raf: 0, to: 0, last: 0, run: false, z: -1, fi: -1, tr: '', off: null, rowOpen: false, row: null, say: null, fx: null, moving: false };
function famCampOn() { return !!(P && P.fam && G.mode === 'camp' && UI.tab === 'camp' && !S.pixel && sightOn() && !famOff() && document.body.classList.contains('camped') && $('panel') && !$('panel').hidden && famOut()); }
// the size of its cell at the hero's depth (60%) in px: the dungeon's size beside the hero (a creature's painted cell is sc x 1.7 x 128/120 of a tile, the hero's
// painted figure 1.98 x 136/120 x 93/136 of a tile: so a familiar's cell is sc x 1.181 of a standing person's height), times FAM_CAMP_K
function famCampCellPct(kind) { const T = FAM_TUNE.K[kind] || FAM_TUNE.K.hound; return FAM_CAMP_K * 1.181 * T.sc * famCampStand(60) * 100; }
const FAM_FK = 122 / 128;   // the feet line in the cell
function famCampMeasure() { if (!FCD.sc) return; FCD.W = FCD.sc.clientWidth; FCD.H = FCD.sc.clientHeight; FCD.cell = famCampCellPct(FC.kind) / 100 * FCD.H; if (FCD.el) { FCD.el.style.width = FCD.el.style.height = FCD.cell.toFixed(1) + 'px'; } FCD.tr = ''; }
function famCampMount() {
  const sc = document.querySelector('.campscene'), f = famOut();
  if (!sc || !famCampOn()) { famCampStop(); FCD.el = null; FCD.sc = null; FCD.rowOpen = false; FCD.row = null; FC.hold = 0; return; }
  const M = typeof ANIM_SRC !== 'undefined' && ANIM_SRC['fam_' + f.kind]; if (!M) return;
  if (FC.id !== f.id || FC.kind !== f.kind) famCampInit(f);
  const el = document.createElement('i'); el.className = 'famwalk'; el.setAttribute('aria-hidden', 'true');
  const rows = Math.ceil(M.n / M.cols);
  el.innerHTML = `<b class="fwpic" style="background-image:url(${M.src});background-size:${M.cols * 100}% ${rows * 100}%"></b>`;
  sc.insertBefore(el, sc.querySelector('.wwash'));
  Object.assign(FCD, { el, pic: el.firstChild, sc, rows, cols: M.cols, z: -1, fi: -1, off: null, tr: '', nm: null });
  famCampMeasure(); famCampDraw();
  if (FCD.rowOpen) famRowRender();
  if (FCD.say && performance.now() < FCD.say.until) famSayRender();
  if (FCD.fx) { const x = FCD.fx; FCD.fx = null; famFxRender(x); }
  famCampStart();
}
// where its body is on the scene, in px of the scene: feet, top, half width (from the frame's painted share of the cell; lying down it is long and low)
function famCampLying() { if (FC.ph !== 'sleep') return false; const M = typeof ANIM_SRC !== 'undefined' && ANIM_SRC['fam_' + FC.kind]; return !!M && (famSleepPainted(M) || famSleepPick(M, FC.kind).lie); }
function famCampBody() {
  const s = famCampStand(FC.y) / famCampStand(60), c = FCD.cell * s, fx = FC.x / 100 * FCD.W, fy = (FC.y - FC.lift - (FC.hopY || 0)) / 100 * FCD.H, lie = famCampLying();
  // 3.17.2: on its painted sleep frames the box follows those frames' painted size (curled: about 0.29-0.38 of a cell tall, 0.27-0.31 half wide; the crow and owl
  // stand asleep, 0.43-0.47 tall); on the interim frames as before (lying long and low, or sitting)
  const zb = lie && FC.zz ? (FAM_SLEEP_STAND[FC.kind] ? [0.5, 0.32] : [0.38, 0.36]) : null;
  return { fx, fy, top: fy - c * (zb ? zb[0] : lie ? 0.32 : 0.55), hw: c * (zb ? zb[1] : lie ? 0.42 : 0.36), c, s };
}
function famCampDraw() {
  const el = FCD.el; if (!el) return;
  const B = famCampBody(), F = famCampFrame(), zz = !!F.zz;
  if (zz !== FCD.off) { FCD.off = zz; el.classList.toggle('zz', zz); }   // asleep on the interim frame: the slow breath (CSS)
  const X = B.fx - FCD.cell / 2, Y = B.fy - FCD.cell * FAM_FK;
  const tr = `translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) scale(${(F.flip ? -B.s : B.s).toFixed(3)},${B.s.toFixed(3)})`;
  if (tr !== FCD.tr) { FCD.tr = tr; el.style.transform = tr; }
  if (F.i !== FCD.fi) { FCD.fi = F.i; const c = F.i % FCD.cols, r = Math.floor(F.i / FCD.cols); FCD.pic.style.backgroundPosition = `${(c / (FCD.cols - 1) * 100).toFixed(3)}% ${(r / (FCD.rows - 1) * 100).toFixed(3)}%`; }
  const z = famCampZ(); if (z !== FCD.z) { FCD.z = z; el.style.zIndex = z; }
}
// drawing order with the people: behind anyone whose figure it overlaps and who stands nearer (lower on the painting); in front otherwise
function famCampZ() {
  const B = famCampBody(), l = (B.fx - B.hw) / FCD.W * 100, r = (B.fx + B.hw) / FCD.W * 100, t = B.top / FCD.H * 100, b = B.fy / FCD.H * 100;
  for (const k of ['hero', 'dagna', 'merrow', 'lucky']) {
    if (k === 'hero' && !document.querySelector('.camphero')) continue;
    const g = typeof campFig === 'function' ? campFig(k) : null; if (!g) continue;
    const w = g.fig * 0.3 / SCENE_AR;
    if (r > g.x - w && l < g.x + w && b > g.y - g.fig && t < g.y && FC.y < g.y) return 1;
  }
  return 2;
}
function famCampStart() {
  if (FCD.run || !FCD.el || !famCampOn() || document.hidden) return;
  FCD.run = true; FCD.last = performance.now(); FCD.raf = requestAnimationFrame(famCampLoop);
}
function famCampStop() { FCD.run = false; cancelAnimationFrame(FCD.raf); clearTimeout(FCD.to); }
function famCampLoop(ts) {
  if (!FCD.run) return;
  if (!FCD.el || !FCD.el.isConnected || !famCampOn() || document.hidden) { famCampStop(); return; }
  const dt = Math.min(FCD.moving ? 0.25 : 1.5, Math.max(0, (ts - FCD.last) / 1000)); FCD.last = ts;
  const moving = famCampStep(dt); FCD.moving = moving; famCampDraw();
  if (famCampLineNew) { famCampLineNew = 0; famCampLineShow(); }
  if (moving) { FCD.raf = requestAnimationFrame(famCampLoop); return; }
  const wait = FC.act ? 200 : FC.ph === 'sleep' ? 1000 : 350;
  FCD.to = setTimeout(() => { if (FCD.run) FCD.raf = requestAnimationFrame(famCampLoop); }, wait);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) famCampStop(); else famCampStart(); });
window.addEventListener('resize', () => { if (FCD.el && FCD.el.isConnected) { famCampMeasure(); famCampDraw(); if (FCD.rowOpen) famRowRender(); } });
{ const _rp = renderPanel; renderPanel = function () { const r = _rp.apply(this, arguments); try { famCampMount(); } catch (e) { /* the camp works without it */ } return r; }; }

/* ---- the tap and the row ---- */
// is a tap at (cx, cy) (client px) on the familiar? A 44 px target at least, following it
function famCampHit(cx, cy) {
  if (!FCD.el || !FCD.sc) return false;
  const S2 = FCD.sc.getBoundingClientRect(), B = famCampBody(), mx = S2.left + B.fx, my = S2.top + (B.top + B.fy) / 2;
  const rx = Math.max(22, B.hw), ry = Math.max(22, (B.fy - B.top) / 2);
  if (!(Math.abs(cx - mx) <= rx && Math.abs(cy - my) <= ry)) return false;
  // a candle, the fire, or a person it stands behind keep a tap that lands on them (none of them is a button)
  const inR = q => cx >= q.left && cx <= q.right && cy >= q.top && cy <= q.bottom;
  for (const c of FCD.sc.querySelectorAll('.ccandle')) if (inR(c.getBoundingClientRect())) return false;
  const fs = { left: S2.left + S2.width * (FIRE_SPOT[0] - FIRE_SPOT[2] / 2) / 100, right: S2.left + S2.width * (FIRE_SPOT[0] + FIRE_SPOT[2] / 2) / 100, top: S2.top + S2.height * (FIRE_SPOT[1] - FIRE_SPOT[3] / 2) / 100, bottom: S2.top + S2.height * (FIRE_SPOT[1] + FIRE_SPOT[3] / 2) / 100 };
  if (inR(fs)) return false;
  if (FCD.z === 1) for (const k of ['hero', 'dagna', 'merrow', 'lucky']) { const g = campFig(k); if (!g) continue; const w = g.fig * 0.3 / SCENE_AR; if (inR({ left: S2.left + S2.width * (g.x - w) / 100, right: S2.left + S2.width * (g.x + w) / 100, top: S2.top + S2.height * (g.y - g.fig) / 100, bottom: S2.top + S2.height * g.y / 100 })) return false; }
  return true;
}
document.addEventListener('click', e => {
  if (!FCD.el || !FCD.el.isConnected) return;
  const t = e.target; if (!t || !t.closest) return;
  if (t.closest('.famrow5')) return;
  if (t.closest('button,[data-act],a,input,textarea,select,label')) { if (FCD.rowOpen && !t.closest('[data-act="famtap"]')) famRowClose(); return; }
  if (FCD.sc.contains(t) && famCampHit(e.clientX, e.clientY)) { famRowOpen(); return; }
  if (FCD.rowOpen) famRowClose();
});
// a plate's button reaches well past its label (the whole painted forge, stall or chest): where the familiar is drawn over that part, outside the label, the tap is
// the familiar's. The label, Lucky's plate, keepsakes, the fire, the speech mark and everything else keep theirs.
window.addEventListener('click', e => {
  if (!FCD.el || !FCD.el.isConnected || FCD.rowOpen) return;
  const t = e.target, sp = t && t.closest && t.closest('.spot'); if (!sp || sp.classList.contains('spluck')) return;
  for (const lab of FCD.sc.querySelectorAll('.spot > span')) { const q = lab.getBoundingClientRect(); if (e.clientX >= q.left && e.clientX <= q.right && e.clientY >= q.top && e.clientY <= q.bottom) return; }
  if (!famCampHit(e.clientX, e.clientY)) return;
  e.stopPropagation(); e.preventDefault(); famRowOpen();
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && FCD.rowOpen) famRowClose(); });
function famRowOpen() { if (!famCampOn()) return; FCD.rowOpen = true; FC.hold = 1; famRowRender(); }
function famRowClose() { FCD.rowOpen = false; FC.hold = 0; if (FCD.row) { FCD.row.remove(); FCD.row = null; } if (FCD.nm) { FCD.nm.remove(); FCD.nm = null; } }
// the familiar's box on the scene (px), awake or asleep
function famCampBox() { const B = famCampBody(); return { l: B.fx - B.hw, r: B.fx + B.hw, t: B.top, b: B.fy }; }
function famRowRender() {
  if (FCD.row) { FCD.row.remove(); FCD.row = null; } if (FCD.nm) { FCD.nm.remove(); FCD.nm = null; }
  if (!FCD.rowOpen || !FCD.sc) return; const f = famOut(); if (!f) return;
  // its name, small, just under its feet (only while the row is open)
  const bx = famCampBox(), cx = (bx.l + bx.r) / 2, nm = document.createElement('p'); nm.className = 'famname'; nm.setAttribute('aria-hidden', 'true'); nm.textContent = f.name;
  FCD.sc.appendChild(nm); FCD.nm = nm; const nh = nm.offsetHeight, nw = nm.offsetWidth;
  nm.style.left = Math.max(4 + nw / 2, Math.min(FCD.W - 4 - nw / 2, cx)).toFixed(0) + 'px'; nm.style.top = (bx.b + 2).toFixed(0) + 'px';
  const d = document.createElement('div'); d.className = 'famrow5'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', f.name);
  const cost = famTreatCost();
  d.innerHTML = `<div class="frb">${['pet', 'play', 'praise', 'scold', 'treat'].map(a => `<button type="button" class="famb" data-act="famdo" data-a="${a}"${a === 'treat' ? ` aria-label="${esc(FAM_ACT_NAMES[a] + '. ' + FAM_BOND_TXT.treatCost.replace('{n}', cost))}"` : ''}>${FAM_ACT_NAMES[a]}${a === 'treat' ? `<small>${cost}</small>` : ''}</button>`).join('')}<button type="button" class="famb fopen" data-act="tab" data-t="fam">${FAM_BOND_TXT.open}</button></div><small class="famcap">${esc(FAM_BOND_TXT.treatCost.replace('{n}', cost))}</small>`;
  FCD.sc.appendChild(d); FCD.row = d;
  // above it, clear of it; below its feet (and its name) when there is no room above
  const w = d.offsetWidth, h = d.offsetHeight;
  let top = bx.t - h - 6; if (top < 34) top = bx.b + 6 + nh;
  d.style.left = Math.max(4, Math.min(FCD.W - w - 4, cx - w / 2)).toFixed(0) + 'px'; d.style.top = Math.max(0, top).toFixed(0) + 'px';
}
// a small line by it (the kind's line; the saved line after it), a few seconds
function famSayRender() {
  const old = FCD.sc && FCD.sc.querySelector('.famsay'); if (old) old.remove();
  const S2 = FCD.say; if (!S2 || !FCD.sc || performance.now() > S2.until) return;
  const d = document.createElement('p'); d.className = 'famsay'; d.innerHTML = S2.t.map(esc).join('<br>');
  d.style.animationDelay = (-(performance.now() - S2.at) / 1000).toFixed(2) + 's';
  FCD.sc.appendChild(d);
  const bx = famCampBox(), w = d.offsetWidth, h = d.offsetHeight, cx = (bx.l + bx.r) / 2;
  let top = bx.t - h - 8; if (top < 34) top = bx.b + 8;
  d.style.left = Math.max(4, Math.min(FCD.W - w - 4, cx - w / 2)).toFixed(0) + 'px'; d.style.top = top.toFixed(0) + 'px';
  clearTimeout(FCD.sayT); FCD.sayT = setTimeout(() => { if (d.isConnected) d.remove(); }, Math.max(0, S2.until - performance.now()));
}
// warm motes when it is pleased, a puff of dust at play, nothing at a scolding
function famFxRender(x) {
  if (!FCD.sc || !x || famCampStillFx()) return;
  const bx = famCampBox(), d = document.createElement('i'); d.className = 'famfx ' + x; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = '<b></b><b></b><b></b><b></b><b></b>';
  d.style.left = ((bx.l + bx.r) / 2).toFixed(0) + 'px'; d.style.top = (x === 'puff' ? bx.b : bx.t + (bx.b - bx.t) * 0.3).toFixed(0) + 'px';
  FCD.sc.appendChild(d); setTimeout(() => d.remove(), 1400);
}
function famCampStillFx() { return typeof fireStill === 'function' && fireStill(); }

/* ---- the camp line at the top of "At the fire" ---- */
function famCampLineHTML() {
  const B = P && P.fam && P.fam.bd; if (!B || !B.cur || B.cur.v !== B.v || !famOut() || (B.cur.id && B.cur.id !== famOut().id)) return '';
  return `<p class="famline">${esc(B.cur.t)}</p>`;
}
function famCampLineShow() {
  const el = $('atFire');
  if (el) { if (el.querySelector('.famline')) return; const k = el.querySelector('.kick'); const p = document.createElement('div'); p.innerHTML = famCampLineHTML(); if (p.firstChild && k) k.after(p.firstChild); }
  else renderPanel();
}
{ const _t = campFireTop; campFireTop = function () { return famCampLineHTML() + _t.apply(this, arguments); }; }


/* ---- the Familiar screen: mood; and where there is no painting (pixel mode), the five things as buttons with their lines ---- */
function famMoodHTML(f) { const m = FAM_MOOD[famMood(f)]; return `<p class="fammood"><b>${m[0]}</b>${m[1] ? ' ' + m[1] : ''}</p>`; }
{ const _c = famCardHTML; famCardHTML = function (f, walking) { const h = _c.apply(this, arguments); return walking ? h.replace('<p class="famtemp">', famMoodHTML(f) + '<p class="famtemp">') : h; }; }
function famActsHTML() {
  const f = famOut(); if (!f || G.mode !== 'camp' || (!S.pixel && document.body.classList.contains('camped') && sightOn())) return '';
  const cost = famTreatCost();
  return `<div class="slab famacts"><div class="frb">${['pet', 'play', 'praise', 'scold', 'treat'].map(a => `<button type="button" class="famb" data-act="famdo" data-a="${a}">${FAM_ACT_NAMES[a]}${a === 'treat' ? `<small>${cost}</small>` : ''}</button>`).join('')}</div><small class="famcap">${esc(FAM_BOND_TXT.treatCost.replace('{n}', cost))}</small>${UI.famSay ? `<p class="famsaid">${UI.famSay.map(esc).join('<br>')}</p>` : ''}</div>`;
}
{ const _f = TABS.fam; TABS.fam = function () { const h = _f.apply(this, arguments), a = famActsHTML(); if (!a) return h; return h.includes('</h3>') ? h.replace('</h3>', '</h3>' + a) : a + h; }; }

Object.assign(ACT, {
  famtap() { if (FCD.rowOpen) famRowClose(); else famRowOpen(); return 'none'; },
  famdo(d) {
    const r = famDo(d.a); if (!r) return 'none';
    const f = famOut(), lines = [r.line].concat(r.saved ? [r.saved] : []);
    UI.famSay = lines;
    if (FCD.el && FCD.el.isConnected) {
      famRowClose(); famCampAct(r.act, !!r.pose);
      FCD.say = { t: lines, at: performance.now(), until: performance.now() + 4800 };
      FCD.fx = r.puff ? 'puff' : r.pleased ? 'motes' : null;
    }
    if (f) sndFam(f.kind, 'call');
  },
});
// the panel is drawn again after an action: the line, the pose and the effect are laid back on the new scene by famCampMount
