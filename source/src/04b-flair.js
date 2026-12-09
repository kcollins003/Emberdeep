/* ============ FLAIR: particles, weapon and spell effects, poses, living scenery ============ */
// Everything here is decoration. Nothing in this file changes damage, timing or what the player can do.
const FL = { p: [], dec: [], kx: 0, ky: 0, slowT: 0, iris: 0, map: null, lvl: 0, q: 1, flash: 0, flashCol: '#ffffff', fps: 60, pr: [], it: [], bar: [], floorT: 0, st: 0, amb: 0, slowAcc: 0, bodies: [], lights: [], lq: [], dark: null, intro: null };
const SCHOOL_COL = { might: '#ffb060', finesse: '#8fdc4a', sorcery: '#7fb8ff', conjure: '#a878e8' };
const BLOOD = { skel: '#d9d2bd', boneking: '#d9d2bd', ghost: '#bfe8ff', slime: '#8fdc4a', bloat: '#b8c070', spider: '#8fdc4a', wisp: '#ffd27a', egg: '#b8c070', anchor: '#8a8a94', lantern: '#ffd27a' };
// how a creature carries itself when it moves
const GAIT = { bat: 'fly', imp: 'fly', ghost: 'float', wisp: 'float', lantern: 'float', slime: 'ooze', bloat: 'ooze', spider: 'skitter', rat: 'skitter', hound: 'gallop', ogre: 'stomp', demon: 'stomp', boneking: 'stomp' };
function juicy() { return S.juice !== false; }

/* ---- painted art, when there is some: a strip of four poses per creature (ready, stride, wind-up, strike) ---- */
const ART = {}; let UI_RING = null; const UI_IMG = {};   // 3.10.1: ui_mini, ui_chip (sheet 129)
// the colour each painted creature was painted in: another monster on the same body is tinted from this
const ART_BASE = { rat: '#7a6a58', skel: '#d9d2bd', zombie: '#6f8a58', bat: '#5a4a6a', spider: '#4a3d34', goblin: '#7fa04a', ogre: '#a88a5a', slime: '#5fae6a', ghost: '#a8dcf0', hound: '#8a2a1f', imp: '#d8452f', demon: '#9a2a22', mage: '#6a1f2a', bloat: '#8a9a4a', boneking: '#e6dfc8', lantern: '#a89c94' };
const ART_OWN = { 'The Bone King': 'boneking', 'Broodmother': 'broodmother', 'The Frost Lich': 'lich', 'The Pit Lord': 'pitlord', 'Bone Archer': 'archer', 'Yeti': 'yeti', 'Ysolde, the Last Lantern': 'ysolde', 'Goblin Shaman': 'shaman', 'Horror': 'horror', 'Egg Clutch': 'p_eggs', 'Chain Anchor': 'p_anchor' };
function artLoad(src) {
  if (src.bg_title) { const t = $('title'); if (t) { t.style.setProperty('--bg', 'url(' + src.bg_title + ')'); t.classList.add('painted'); } }
  for (const key in src) {
    if (key.slice(0, 3) === 'bg_') continue;
    // painted interface pieces go to the stylesheet as variables; the orb ring is also kept as an image for the canvas
    if (key.slice(0, 3) === 'ui_') { document.documentElement.style.setProperty('--' + key.replace('_', '-'), 'url(' + src[key] + ')'); if (key === 'ui_ring' || key === 'ui_banner' || key === 'ui_mini' || key === 'ui_chip') { const im = new Image(); im.onload = () => { if (key === 'ui_ring') UI_RING = im; else if (key === 'ui_banner') UI_BANNER = im; else UI_IMG[key] = im; }; im.src = src[key]; } continue; }
    const im = new Image(), A = ART[key] = { ok: false, f: [], t: {} };
    im.onload = () => {
      const n = Math.max(1, Math.round(im.width / im.height)), s = im.height;
      for (let i = 0; i < n; i++) {
        const c = document.createElement('canvas'), big = key[1] === '_' ? (key[0] === 'i' ? 1.15 : 1.35) : key.slice(0, 5) === 'hero_' ? 1.98 : 1.7; c.width = c.height = s; c.art = big; c.cre = big === 1.7 ? 1 : 0; c.getContext('2d').drawImage(im, i * s, 0, s, s, 0, 0, s, s);
        if (!/^(t\d|g_|d_|q_|c_|x_)/.test(key)) { const w = document.createElement('canvas'); w.width = w.height = s; w.art = big; const x = w.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, s, s); c.w = w; }   // 3.7: tiles, decals and room dressing never flash white, so they keep no white copy
        A.f.push(c);
      }
      try { const d = A.f[0].getContext('2d').getImageData(0, 0, s, s).data; let top = 0; scan: for (let y = 0; y < s; y++) for (let x = 0; x < s; x += 2) if (d[(y * s + x) * 4 + 3] > 60) { top = y; break scan; } A.top = top / s; } catch (e) { A.top = 0.1; }
      A.ok = true; artReady();
    };
    im.src = src[key];
  }
}
// the rim for one painted frame, made once: the part of the outline that a shifted copy of the figure does not cover
function artRim(c) {
  if (c.rim !== undefined) return c.rim;
  c.rim = null; if (!c.cre) return null;
  try {
    const s = c.width, d = c.getContext('2d').getImageData(0, 0, s, s).data; let L = 0, n = 0;
    for (let i = 0; i < d.length; i += 16) if (d[i + 3] > 128) { L += 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]; n++; }
    if (!n || L / n > 78) return null;                       // only the dark ones need it
    const o = document.createElement('canvas'); o.width = o.height = s; const x = o.getContext('2d'), sh = Math.max(2, Math.round(s / 48));
    x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#b9d2ff'; x.fillRect(0, 0, s, s);
    x.globalCompositeOperation = 'destination-out'; x.drawImage(c, sh * 0.6, sh); x.drawImage(c, sh * 0.6, sh);
    c.rim = o;
  } catch (e) { c.rim = null; }
  return c.rim;
}
// 3.10.1: a frozen creature is its own shape in ice (ICE_T through the tint path, cached per frame like any tint) with a pale rim made once per frame and kept on it
const ICE_T = '#bfe8ff';
function iceRim(c) {
  if (!c || c.ice !== undefined) return c && c.ice;
  try {
    const s = c.width, o = document.createElement('canvas'); o.width = o.height = s; o.art = c.art; o.fk = c.fk; const x = o.getContext('2d'), sh = Math.max(2, Math.round(s / 64));
    for (const [dx, dy] of [[-sh, 0], [sh, 0], [0, -sh], [0, sh]]) x.drawImage(c, dx, dy);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = '#f4fbff'; x.fillRect(0, 0, s, s);
    x.globalCompositeOperation = 'destination-out'; x.drawImage(c, sh * 0.5, sh * 0.9);     // the rim is brightest on the upper side, where the light falls
    c.ice = o;
  } catch (e) { c.ice = null; }
  return c.ice;
}
function artLum(hex) { const n = parseInt(hex.slice(1), 16); return (0.3 * (n >> 16 & 255) + 0.59 * (n >> 8 & 255) + 0.11 * (n & 255)) / 255; }
// a recoloured copy of a strip: hue and saturation from the tint, light and shade from the painting
function artTinted(A, tint) {
  if (A.t[tint]) return A.t[tint];
  const L = artLum(tint);
  return A.t[tint] = A.f.map(c => {
    const o = document.createElement('canvas'); o.width = o.height = c.width; o.art = c.art; const x = o.getContext('2d');
    x.drawImage(c, 0, 0); x.globalCompositeOperation = 'color'; x.globalAlpha = 0.82; x.fillStyle = tint; x.fillRect(0, 0, o.width, o.height);
    if (L > 0.7) { x.globalCompositeOperation = 'soft-light'; x.globalAlpha = 0.75; x.fillStyle = '#ffffff'; x.fillRect(0, 0, o.width, o.height); }
    else if (L < 0.25) { x.globalCompositeOperation = 'multiply'; x.globalAlpha = 0.35; x.fillStyle = tint; x.fillRect(0, 0, o.width, o.height); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.drawImage(c, 0, 0); o.w = c.w; o.cre = c.cre; return o;
  });
}
function artImg(key, pose, white, tint) {
  const A = ART[key]; if (!A || !A.ok || S.pixel) return null;
  const fr = tint ? artTinted(A, tint) : A.f, f = fr[pose] || fr[0]; return white ? (f.w || f) : f;
}
// which painting a creature uses, and whether it needs recolouring
function artFor(d, pose, white) {
  if (!d) return null;
  if (d._ak === undefined || (d._ak === null && !d._aw && ART[d.art || ART_OWN[d.name] || d.spr] && ART[d.art || ART_OWN[d.name] || d.spr].ok)) { d._aw = 1;
    const own = d.art || ART_OWN[d.name]; let k = own && ART[own] ? own : d.spr, tint = null;
    if (k === 'hero') { k = 'hero_warrior'; tint = d.pal ? d.pal.b || '#5f7fa0' : '#6f6a78'; }
    else if (k === d.spr && d.pal) { const c = Object.values(d.pal)[0]; if (ART_BASE[k] && c !== ART_BASE[k]) tint = c; }
    d._ak = ART[k] ? k : null; d._at = tint;
  }
  return d._ak ? artImg(d._ak, pose, white, d._at) : null;
}
function artURL(key, tint) { const A = ART[key]; if (!A || !A.ok || S.pixel) return null; A.url = A.url || {}; const k = tint || '-'; if (!A.url[k]) { try { A.url[k] = (tint ? artTinted(A, tint) : A.f)[0].toDataURL(); } catch (e) { return null; } } return A.url[k]; }
// a painted object (item icon or dungeon prop), or null when there is none
function pic(key, tint) { return artImg(key, 0, false, tint); }
let artPending = 0;
function artReady() { clearTimeout(artPending); artPending = setTimeout(() => { document.body.classList.toggle('art', !S.pixel); campScene(); const f = $('flaskImg'); if (f) f.src = artURL('i_potion') || iconURL('potion'); try { if (!$('title').hidden && G.mode === 'title' && !UI.modal) showTitle(); } catch (e) { /* cosmetic */ } }, 60); }
// how far above its feet a painted creature's head is, in tiles at scale 1 (null when it is drawn in pixels)
function artHead(d) { if (!artFor(d, 0)) return null; return (0.95 - ART[d._ak].top) * 1.7 - 0.39; }
// The hero wears what is equipped. Each hero is painted three times in the same poses (unarmoured, standard, heavy);
// the helm picks which painting the head comes from, the chest the body, the gloves the arms and hands, the boots the legs.
const HERO_SUF = ['_l', '', '_h'], heroArtCache = {}, heroMaskCache = {};
function gearTier(it) { if (!it) return 0; return it.rar >= 3 || Math.floor((it.ilvl - 1) / 6) >= 3 ? 2 : 1; }
// a weapon or off-hand has three looks too: crude for common low finds, ornate for rare-and-better or deep ones. itemKey is the picture name for any item.
function itemTier(it) { return it.rar >= 3 || it.ilvl >= 19 ? 2 : it.rar === 0 && it.ilvl <= 8 ? 0 : 1; }
function itemKey(it) { const ic = BASES[it.base].icon === 'chest' ? 'chest_i' : BASES[it.base].icon, t = itemTier(it), k = 'i_' + ic + (t === 2 ? '_h' : t === 0 ? '_l' : ''); return ART[k] && ART[k].ok ? k : 'i_' + ic; }
function heroLook() { const E = P.equip; return [gearTier(E.helm), gearTier(E.chest), gearTier(E.gloves), gearTier(E.boots)]; }
function heroMasks(key) {
  const LT = ART[key + '_l'] && ART[key + '_l'].ok ? ART[key + '_l'] : null, ck = key + (LT ? 1 : 0);
  if (heroMaskCache[ck]) return heroMaskCache[ck];
  const A = ART[key], out = [], sm = v => v <= -3 ? 0 : v >= 3 ? 1 : (v + 3) / 6;
  for (let fi = 0; fi < A.f.length; fi++) {
    const fr = A.f[fi], s = fr.width, d = fr.getContext('2d').getImageData(0, 0, s, s).data; let top = s, bot = 0;
    // the body's own outline (unarmoured and standard together, grown a little): anything a heavy painting adds outside it, a cape say, belongs to the chest piece
    const d2 = LT && LT.f[fi] ? LT.f[fi].getContext('2d').getImageData(0, 0, s, s).data : d, raw = new Uint8Array(s * s), sil = new Uint8Array(s * s), R = 3;
    for (let i = 0; i < s * s; i++) raw[i] = d[i * 4 + 3] > 80 || d2[i * 4 + 3] > 80 ? 1 : 0;
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { if (!raw[y * s + x]) continue; for (let yy = Math.max(0, y - R); yy <= Math.min(s - 1, y + R); yy++) for (let xx = Math.max(0, x - R); xx <= Math.min(s - 1, x + R); xx++) sil[yy * s + xx] = 1; }
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) if (d[(y * s + x) * 4 + 3] > 80) { if (y < top) top = y; if (y > bot) bot = y; }
    const H = Math.max(1, bot - top), yHead = top + H * 0.3, yLegs = top + H * 0.66, yHand = top + H * 0.43; let sx_ = 0, n = 0;
    for (let y = Math.round(top + H * 0.5); y < yLegs; y++) for (let x = 0; x < s; x++) if (d[(y * s + x) * 4 + 3] > 80) { sx_ += x; n++; }
    const cx = n ? sx_ / n : s / 2, dC = s * 0.085, dFar = s * 0.17, m = [0, 1, 2, 3].map(() => new ImageData(s, s));
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
      const wH = sm(yHead - y), wL = sm(y - yLegs), wT = Math.max(0, 1 - wH - wL), ax = Math.abs(x - cx);
      const wG = wT * Math.max(sm(ax - dC) * sm(y - yHand), x > cx ? sm(ax - dFar) : 0), i = (y * s + x) * 4, w = !sil[y * s + x] && y > yHead - 2 ? [0, sm(yLegs + 4 - y), 0, 0] : [wH, wT - wG, wG, wL];
      for (let r = 0; r < 4; r++) { m[r].data[i] = m[r].data[i + 1] = m[r].data[i + 2] = 255; m[r].data[i + 3] = Math.round(w[r] * 255); }
    }
    out.push(m.map(im => { const c = document.createElement('canvas'); c.width = c.height = s; c.getContext('2d').putImageData(im, 0, 0); return c; }));
  }
  return heroMaskCache[ck] = out;
}
function heroArt(pose, white) {
  const key = 'hero_' + ((P && P.origin) || 'warrior'), A = ART[key]; if (!A || !A.ok || S.pixel) return null;
  const E = P.equip, look = heroLook().map(t => ART[key + HERO_SUF[t]] && ART[key + HERO_SUF[t]].ok ? t : 1), tint = [E.helm, E.chest, E.gloves, E.boots].map(it => it && it.rar >= 3 ? RAR[it.rar].col : '');
  const id = key + look.join('') + tint.join(',') + (ART[key + '_l'] && ART[key + '_l'].ok ? 1 : 0);
  let fr = heroArtCache[id];
  if (!fr) {
    const M = heroMasks(key), keys = Object.keys(heroArtCache); if (keys.length > 24) delete heroArtCache[keys[0]];
    const same = look[0] === look[1] && look[1] === look[2] && look[2] === look[3] && !tint.some(t => t);
    fr = heroArtCache[id] = same ? ART[key + HERO_SUF[look[0]]].f : A.f.map((base, p) => {
      const s = base.width, o = document.createElement('canvas'), t = document.createElement('canvas'); o.width = o.height = t.width = t.height = s; o.art = base.art;
      const x = o.getContext('2d'), tx = t.getContext('2d'); x.globalCompositeOperation = 'lighter';
      for (let r = 0; r < 4; r++) {
        const src = ART[key + HERO_SUF[look[r]]].f[p] || base;
        tx.globalCompositeOperation = 'source-over'; tx.globalAlpha = 1; tx.clearRect(0, 0, s, s); tx.drawImage(src, 0, 0);
        if (tint[r]) { tx.globalCompositeOperation = 'source-atop'; tx.globalAlpha = 0.22; tx.fillStyle = tint[r]; tx.fillRect(0, 0, s, s); tx.globalAlpha = 1; }
        tx.globalCompositeOperation = 'destination-in'; tx.drawImage(M[p][r], 0, 0);
        x.drawImage(t, 0, 0);
      }
      const w = document.createElement('canvas'); w.width = w.height = s; w.art = base.art; const wx = w.getContext('2d'); wx.drawImage(o, 0, 0); wx.globalCompositeOperation = 'source-in'; wx.fillStyle = '#fff'; wx.fillRect(0, 0, s, s); o.w = w;
      return o;
    });
  }
  const f = fr[pose] || fr[0]; return white ? f.w : f;
}

/* ---- particles ---- */
// k: spark (streak), ember (rises, glows), smoke, shard (tumbling chip with weight), drop (falls and splats), mote (drifts up), star (twinkle), zip (flies to the hero)
function fp(k, x, y, o) {
  if (FL.p.length > 460) return null;
  const p = { k, x, y, z: 0, vx: 0, vy: 0, vz: 0, t: 0, dur: 0.4, col: '#fff', s: 1, rot: Math.random() * 6.28, vr: 0, g: 0 };
  if (o) for (const n in o) p[n] = o[n];
  FL.p.push(p); return p;
}
function burst(k, x, y, n, col, sp, o) {
  n = Math.max(1, Math.round(n * FL.q));
  for (let i = 0; i < n; i++) {
    const a = o && o.dir !== undefined ? o.dir + rnd(-(o.cone || 0.6), o.cone || 0.6) : rnd(6.283), v = rnd(sp * 0.35, sp);
    const p = fp(k, x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, col: Array.isArray(col) ? pick(col) : col, dur: rnd(0.25, 0.6) * ((o && o.life) || 1), s: rnd(0.7, 1.3) * ((o && o.s) || 1) });
    if (!p) return;
    if (k === 'shard' || k === 'drop') { p.z = rnd(0.2, 0.5); p.vz = rnd(1.5, 4) * ((o && o.up) || 1); p.g = 11; p.vr = rnd(-12, 12); }
    else if (k === 'ember') { p.vz = rnd(0.6, 1.8); p.z = rnd(0.1, 0.5); p.dur *= 1.5; }
    else if (k === 'mote') { p.vz = rnd(0.8, 1.6); p.z = rnd(0, 0.4); p.dur *= 2; p.vx *= 0.3; p.vy *= 0.3; }
    else if (k === 'smoke') { p.vz = rnd(0.3, 0.8); p.dur *= 1.6; p.vx *= 0.3; p.vy *= 0.3; }
    else if (k === 'spark' || k === 'star') p.z = rnd(0.2, 0.45);
  }
}
function fxPush(o) { o.t = 0; G.fx.push(o); return o; }
function kick(dir, amt) { if (!juicy()) return; FL.kx += Math.cos(dir) * amt; FL.ky += Math.sin(dir) * amt; }
function screenFlash(col, a) { if (!juicy()) return; FL.flash = Math.max(FL.flash, a); FL.flashCol = col; }
function decal(k, x, y, col, r, dur) { FL.dec.push({ k, x, y, col, r, t: 0, dur, a: rnd(6.28), seed: Math.random() * 1000 }); if (FL.dec.length > 44) FL.dec.shift(); }

/* ---- hooks called from the world ---- */
function flairHit(e, o, tot, el) {
  if (e._ft > G.time) return; e._ft = G.time + 0.05;
  const pl = G.pl, dir = Math.atan2(e.y - pl.y, e.x - pl.x), small = o.minion || o.thorn || o.dot, n = small ? 2 : o.crit ? 9 : 4, bc = BLOOD[e.d.spr] || '#a8261d';
  if (el === 'fire') { burst('ember', e.x, e.y, n + 1, ['#ff7a2f', '#ffd23a', '#ff4a1a'], 2.5); if (!small) burst('smoke', e.x, e.y, 1, '#2a211c', 1); }
  else if (el === 'cold') { burst('shard', e.x, e.y, n, ['#bfe8ff', '#7fd4ff', '#ffffff'], 3.5, { s: 0.7 }); burst('star', e.x, e.y, 1, '#eaf6ff', 1); }
  else if (el === 'light') { burst('spark', e.x, e.y, n + 2, ['#ffe95c', '#ffffff'], 7, { life: 0.5 }); }
  else if (el === 'pois') { burst('drop', e.x, e.y, n, ['#8fdc4a', '#5fae2a'], 2.5, { s: 0.8 }); }
  else { burst('spark', e.x, e.y, n, ['#fff3d0', '#ffd9a0'], 6, { dir, cone: 0.7, life: 0.5 }); if (!small) burst('drop', e.x, e.y, o.crit ? 4 : 2, bc, 3, { dir, cone: 0.9, s: 0.8 }); }
  if (o.crit && !small) { fxPush({ k: 'impact', x: e.x, y: e.y - 0.25, r: 1.05, col: '#fff3b0', dur: 0.2, n: 8 }); kick(dir, 0.1); }
  else if (o.basic && !G.st.proj) { fxPush({ k: 'impact', x: e.x, y: e.y - 0.25, r: 0.55, col: '#ffffff', dur: 0.12, n: 5 }); kick(dir, 0.035); }
}
function flairDeath(e) {
  if (animBody(e)) { const d = G.fx[G.fx.length - 1]; if (d && d.k === 'die') d.dur = 0.001; }   // the painted death takes over from the old tip-and-sink
  const pal = e.d.pal ? Object.values(e.d.pal) : [], cols = pal.length ? pal : ['#8a7f78', '#5a4d40'], bc = BLOOD[e.d.spr] || '#8a1f1a', g = GAIT[e.d.spr];
  const dir = Math.atan2(e.y - G.pl.y, e.x - G.pl.x);
  burst('shard', e.x, e.y, e.boss ? 30 : e.elite ? 14 : 8, cols, e.boss ? 6 : 4, { dir, cone: 2.2, up: 1.2, life: 1.6, s: e.scale * 1.1 });
  if (g === 'float') burst('mote', e.x, e.y, 10, cols.concat(['#ffffff']), 2);
  else { burst('drop', e.x, e.y, e.boss ? 16 : 5, bc, 4, { dir, cone: 1.6, life: 1.4 }); if (!BLOOD[e.d.spr] || bc === '#8fdc4a') decal('splat', e.x, e.y + 0.05, bc, 0.2 + e.r * 0.4, 7); }
  burst('smoke', e.x, e.y, e.boss ? 8 : 2, '#1a1412', 1.5, { s: 1.6 * e.scale });
  if (e.elite && !e.boss) { fxPush({ k: 'impact', x: e.x, y: e.y - 0.3, r: 1.5, col: RAR[e.elite].col, dur: 0.3, n: 10 }); burst('star', e.x, e.y, 6, RAR[e.elite].col, 3, { life: 1.6 }); }
  if (e.boss || e.mini) {
    screenFlash('#fff3d0', e.boss ? 0.5 : 0.25); if (juicy()) FL.slowT = e.boss ? 1.1 : 0.45;
    fxPush({ k: 'rays', x: e.x, y: e.y - 0.3, r: e.boss ? 5 : 3, col: '#ffd27a', dur: e.boss ? 1.3 : 0.7 });
    for (let i = 0; i < (e.boss ? 3 : 1); i++) later(0.12 + i * 0.16, () => { fxPush({ k: 'shock', x: e.x, y: e.y, r: 2.5 + i * 1.6, col: '#ffd9a0', dur: 0.5 }); burst('ember', e.x + rnd(-0.6, 0.6), e.y + rnd(-0.6, 0.6), 10, ['#ff7a2f', '#ffd23a'], 4, { life: 1.6 }); });
    decal('crack', e.x, e.y, '#0c0908', e.boss ? 2.2 : 1.4, 9);
  }
}
function flairHurt(frac, el, src) {
  const pl = G.pl; if (!pl) return;
  const dir = src ? Math.atan2(pl.y - src.y, pl.x - src.x) : rnd(6.28);
  if (el === 'fire') burst('ember', pl.x, pl.y, 5, ['#ff7a2f', '#ffd23a'], 2.5);
  else if (el === 'cold') burst('shard', pl.x, pl.y, 4, ['#bfe8ff', '#7fd4ff'], 3, { s: 0.7 });
  else if (el === 'light') burst('spark', pl.x, pl.y, 6, '#ffe95c', 6);
  else if (el === 'pois') burst('drop', pl.x, pl.y, 4, '#8fdc4a', 2.5);
  else burst('drop', pl.x, pl.y, 3 + Math.min(5, Math.round(frac * 20)), '#c8352f', 3.2, { dir, cone: 0.9 });
  if (frac > 0.04) { kick(dir, Math.min(0.22, 0.05 + frac * 0.6)); pl.hitT = 0.16; }
  if (frac > 0.18) screenFlash('#ff2a1a', Math.min(0.3, frac * 0.8));
}
function flairCast(id) {
  const pl = G.pl, sk = SKILLS[id]; if (!sk) return;
  const col = SCHOOL_COL[sk.school] || '#ffffff';
  pl.castT = 0.3; pl.castK = sk.school;
  fxPush({ k: 'circle', follow: 1, x: pl.x, y: pl.y, r: sk.school === 'might' || sk.school === 'finesse' ? 0.75 : 1.05, col, dur: 0.55, n: sk.school === 'conjure' ? 5 : sk.school === 'sorcery' ? 6 : 3 });
  switch (id) {
    case 'cleave': burst('spark', pl.x + Math.cos(pl.dir) * 1.2, pl.y + Math.sin(pl.dir) * 1.2, 8, ['#ffd9a0', '#ffffff'], 7, { dir: pl.dir, cone: 1.4 }); kick(pl.dir, 0.08); break;
    case 'warcry': fxPush({ k: 'shock', x: pl.x, y: pl.y, r: 3.4, col: '#ff8b2b', dur: 0.45 }); fxPush({ k: 'rays', x: pl.x, y: pl.y - 0.3, r: 2.2, col: '#ffb060', dur: 0.5 }); burst('ember', pl.x, pl.y, 14, ['#ff8b2b', '#ffd23a'], 5); screenFlash('#ff8b2b', 0.12); break;
    case 'whirl': burst('smoke', pl.x, pl.y, 4, '#6a5a4a', 3); break;
    case 'dash': burst('spark', pl.x, pl.y, 10, ['#cfe8c0', '#ffffff'], 6, { dir: pl.dir + Math.PI, cone: 0.5 }); break;
    case 'knives': fxPush({ k: 'impact', x: pl.x, y: pl.y - 0.25, r: 1.3, col: '#cfe8c0', dur: 0.18, n: 12 }); break;
    case 'flurry': burst('star', pl.x, pl.y, 8, '#8fdc4a', 3, { life: 1.5 }); break;
    case 'trap': burst('drop', pl.x, pl.y, 6, '#8fdc4a', 2); break;
    case 'fireball': burst('ember', pl.x + Math.cos(pl.dir) * 0.5, pl.y + Math.sin(pl.dir) * 0.5, 8, ['#ff7a2f', '#ffd23a'], 4, { dir: pl.dir, cone: 0.6 }); kick(pl.dir + Math.PI, 0.05); break;
    case 'nova': fxPush({ k: 'shock', x: pl.x, y: pl.y, r: 3.4, col: '#bfe8ff', dur: 0.5 }); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; fp('shard', pl.x + Math.cos(a) * 0.4, pl.y + Math.sin(a) * 0.4, { vx: Math.cos(a) * 8, vy: Math.sin(a) * 8, z: 0.3, vz: 1, g: 4, col: i % 2 ? '#bfe8ff' : '#ffffff', dur: 0.45, s: 1.5, vr: 9 }); } screenFlash('#bfe8ff', 0.14); break;
    case 'chain': screenFlash('#ffe95c', 0.1); burst('spark', pl.x, pl.y, 6, '#ffe95c', 5); break;
    case 'meteor': burst('ember', pl.x, pl.y, 8, ['#ff7a2f', '#ffd23a'], 2, { life: 1.6 }); break;
    case 'pact': burst('mote', pl.x, pl.y, 12, ['#a878e8', '#e0c8ff'], 2.5); break;
    default: burst('mote', pl.x, pl.y, 6, col, 2);
  }
}
function flairSlam(x, y, r) { fxPush({ k: 'shock', x, y, r: r + 0.4, col: '#ffd9a0', dur: 0.4 }); burst('shard', x, y, 14, ['#8a7a6a', '#5a4d40', '#b9b3a5'], 5, { up: 1.3, life: 1.5 }); burst('smoke', x, y, 6, '#4a3f36', 3, { s: 1.6 }); decal('crack', x, y, '#0c0908', r * 0.8, 6); }
function flairSummon(a) { a._bt = G.time; fxPush({ k: 'circle', x: a.x, y: a.y, r: 0.8 + a.r, col: '#a878e8', dur: 0.7, n: 5 }); fxPush({ k: 'pillar', x: a.x, y: a.y, col: '#a878e8', dur: 0.5, w: 0.5 }); burst('mote', a.x, a.y, 8, ['#a878e8', '#e0c8ff'], 2); }
function flairDrop(it, x, y) {
  if (it.rar < 3 || !G.pl || G.mode !== 'dungeon') return;
  fxPush({ k: 'pillar', x, y, col: RAR[it.rar].col, dur: 0.7, w: 0.45 }); fxPush({ k: 'shock', x, y, r: 1.6, col: RAR[it.rar].col, dur: 0.5 }); burst('star', x, y, 10, [RAR[it.rar].col, '#ffffff'], 3);
  if (juicy()) { FL.slowT = Math.max(FL.slowT, 0.4); screenFlash(RAR[it.rar].col, 0.18); }
}
// an Ember-touched piece lands with a lick of flame
function flairEmber(x, y) { if (!G.pl || G.mode !== 'dungeon') return; fxPush({ k: 'pillar', x, y, col: '#ff8b2b', dur: 0.6, w: 0.3 }); burst('ember', x, y, 12, ['#ff7a2f', '#ffd23a'], 3, { up: 1.2, life: 1.3 }); light(x, y, 2.4, '#ff8b2b', 0.6); }
function flairSlow(dt) { if (FL.slowT > 0) { FL.slowT -= dt; return 0.3; } return 1; }

/* ---- per-frame upkeep: called with real time while the dungeon runs ---- */
function flairUpdate(dt) {
  const pl = G.pl, m = G.map; if (!pl || !m) return;
  // frame-rate watch: thin the confetti on a struggling phone
  FL.fps += ((1 / Math.max(0.001, dt)) - (FL.fps || 60)) * 0.05; FL.q = FL.fps < 38 ? 0.45 : FL.fps < 50 ? 0.7 : 1;
  if (FL.map !== m) { FL.map = m; FL.iris = 0.0001; FL.floorT = G.time; FL.p.length = 0; FL.dec.length = 0; FL.pr = []; FL.it = []; FL.bar = []; FL.bodies = []; FL.lights.length = 0; animZone(); }
  if (FL.iris > 0) { FL.iris += dt / 0.7; if (FL.iris >= 1) FL.iris = 0; }
  if (FL.flash > 0) FL.flash = Math.max(0, FL.flash - dt * 1.6);
  for (let i = FL.lights.length - 1; i >= 0; i--) { FL.lights[i].t += dt; if (FL.lights[i].t >= FL.lights[i].dur) FL.lights.splice(i, 1); }
  FL.kx *= Math.pow(0.0005, dt); FL.ky *= Math.pow(0.0005, dt);
  if (pl.castT > 0) pl.castT -= dt; if (pl.hitT > 0) pl.hitT -= dt;
  // particles
  const P_ = FL.p;
  for (let i = P_.length - 1; i >= 0; i--) {
    const p = P_[i]; p.t += dt;
    if (p.t >= p.dur) { P_[i] = P_[P_.length - 1]; P_.pop(); continue; }
    if (p.k === 'zip') continue;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.vr * dt;
    if (p.g) { p.vz -= p.g * dt; if (p.z <= 0) { p.z = 0; if (p.k === 'drop') { if (Math.random() < 0.4 && (p.col === '#a8261d' || p.col === '#8a1f1a' || p.col === '#c8352f' || p.col === '#8fdc4a')) decal('splat', p.x, p.y, p.col, 0.09 * p.s, 5); p.t = p.dur; } else { p.vz *= -0.35; p.vx *= 0.5; p.vy *= 0.5; p.vr *= 0.4; if (Math.abs(p.vz) < 0.6) { p.vz = 0; p.g = 0; p.vr = 0; } } } }
    const dr = p.k === 'spark' ? 0.02 : 0.08, f = Math.pow(dr, dt); p.vx *= f; p.vy *= f;
  }
  for (let i = FL.dec.length - 1; i >= 0; i--) { const d = FL.dec[i]; d.t += dt; if (d.t >= d.dur) FL.dec.splice(i, 1); }
  // level up
  if (P.level > FL.lvl) { if (FL.lvl && G.time - FL.floorT > 0.5) { fxPush({ k: 'pillar', x: pl.x, y: pl.y, col: '#f4d24a', dur: 1.1, w: 0.9, follow: 1 }); fxPush({ k: 'circle', follow: 1, x: pl.x, y: pl.y, r: 1.4, col: '#f4d24a', dur: 1.1, n: 8 }); burst('mote', pl.x, pl.y, 26, ['#f4d24a', '#fff3b0'], 3); screenFlash('#f4d24a', 0.22); } FL.lvl = P.level; }
  // projectiles: trails while they fly, a burst where they end
  FL.st -= dt; const tick = FL.st <= 0; if (tick) FL.st = 0.035;
  for (const p of FL.pr) if (p.dead) { const el = p.col === ELCOL.fire ? 'ember' : p.col === ELCOL.cold ? 'shard' : 'spark'; burst(el, p.x, p.y, p.big ? 8 : 4, [p.col, '#ffffff'], p.big ? 5 : 3.5, { life: 0.8 }); if (p.big || p.own === 'e') fxPush({ k: 'impact', x: p.x, y: p.y - 0.25, r: p.big ? 0.9 : 0.5, col: p.col, dur: 0.15, n: 6 }); }
  FL.pr = G.projs.slice();
  if (tick) for (const p of G.projs) {
    if (!visAt(p.x, p.y)) continue;
    if (p.col === ELCOL.fire) fp('ember', p.x, p.y, { z: 0.25, vz: rnd(0.2, 0.9), vx: rnd(-0.5, 0.5), vy: rnd(-0.5, 0.5), col: Math.random() < 0.5 ? '#ff7a2f' : '#ffd23a', dur: 0.4, s: p.big ? 1.3 : 0.9 });
    else if (p.col === ELCOL.cold) fp('star', p.x, p.y, { z: 0.25, col: '#eaf6ff', dur: 0.3, s: 0.8 });
    else if (p.col === ELCOL.light) fp('spark', p.x, p.y, { z: 0.25, vx: rnd(-3, 3), vy: rnd(-3, 3), col: '#ffe95c', dur: 0.18 });
    else if (p.col === ELCOL.pois || p.col === '#cfe8c0') fp('mote', p.x, p.y, { z: 0.25, vz: 0.3, col: '#8fdc4a', dur: 0.3, s: 0.7 });
    else if (p.big || p.own === 'e') fp('mote', p.x, p.y, { z: 0.25, vz: 0.1, col: p.col, dur: 0.25, s: 0.8 });
  }
  // loot that vanished next to the hero was picked up: it streaks home
  if (FL.it.length) { const now = new Set(G.items); for (const g of FL.it) if (!now.has(g) && dist(g.x, g.y, pl.x, pl.y) < 2.2) { const col = g.k === 'gold' ? '#f4d24a' : g.k === 'gem' ? GEMS[g.gem.k].col : g.k === 'scrap' ? '#b9b3a5' : g.item ? RAR[g.item.rar].col : '#ffd27a'; for (let i = 0; i < (g.k === 'gold' ? 2 : 4); i++) fp('zip', g.x + rnd(-0.2, 0.2), g.y + rnd(-0.2, 0.2), { col, dur: rnd(0.2, 0.34), s: g.k === 'gold' ? 0.8 : 1.2 }); } }
  FL.it = G.items.slice();
  // props: chests burst open, shrines answer, barrels fly apart
  for (const b of FL.bar) if (b.gone) { burst('shard', b.x, b.y, 9, b.k === 'tnt' ? ['#a8261d', '#ffd23a', '#3a2a20'] : ['#8a5a30', '#5a3a20', '#3a2a20'], 4.5, { up: 1.2, life: 1.6 }); burst('smoke', b.x, b.y, 2, '#3a2f28', 1.5); }
  FL.bar = [];
  for (const p of G.props) {
    if (p.k === 'barrel' || p.k === 'tnt') FL.bar.push(p);
    else if (p.used && !p._u && (p.k === 'chest' || p.k === 'cursed' || p.k === 'shrine')) {
      if (p.k === 'shrine') { fxPush({ k: 'pillar', x: p.x, y: p.y, col: SHRINES[p.kind].col, dur: 0.9, w: 0.7 }); burst('mote', p.x, p.y, 14, SHRINES[p.kind].col, 2.5); }
      else if (G.time - FL.floorT > 0.3) { burst('shard', p.x, p.y, 12, ['#f4d24a', '#ffe9a0', '#e0b23c'], 4, { up: 1.7, life: 1.5, s: 0.8 }); burst('star', p.x, p.y, 6, '#fff3b0', 2.5, { life: 1.5 }); fxPush({ k: 'pillar', x: p.x, y: p.y, col: p.k === 'cursed' ? '#b46cff' : '#f4d24a', dur: 0.5, w: 0.5 }); p._openT = G.time; }
    }
    if (p.k === 'chest' || p.k === 'cursed' || p.k === 'shrine') p._u = !!p.used;
  }
  // creatures: note who is new, and let ailments show
  FL.amb -= dt; const amb = FL.amb <= 0; if (amb) FL.amb = 0.11;
  for (const e of G.ens) {
    if (e.dead) continue;
    if (e._bt === undefined) { e._bt = G.time - FL.floorT < 1 ? -9 : G.time; if (e._bt > 0 && visAt(e.x, e.y)) { burst('smoke', e.x, e.y, 3, '#2a211c', 2); fxPush({ k: 'circle', x: e.x, y: e.y, r: e.r + 0.5, col: e.boss ? '#d8352f' : '#b46cff', dur: 0.45, n: 3 }); } }
    if (!amb || !visAt(e.x, e.y)) continue;
    if (e.burnT > 0) fp('ember', e.x + rnd(-e.r, e.r), e.y, { z: rnd(0.1, 0.6), vz: rnd(0.8, 1.6), col: Math.random() < 0.5 ? '#ff7a2f' : '#ffd23a', dur: 0.5 });
    if (e.poisT > 0 && Math.random() < 0.6) fp('mote', e.x + rnd(-e.r, e.r), e.y, { z: rnd(0.2, 0.6), vz: 0.7, col: '#8fdc4a', dur: 0.6, s: 0.9 });
    if (e.shockT > 0 && Math.random() < 0.5) fp('spark', e.x, e.y, { z: 0.35, vx: rnd(-4, 4), vy: rnd(-4, 4), col: '#ffe95c', dur: 0.15 });
    if (e.chillT > 0 && Math.random() < 0.4) fp('star', e.x + rnd(-e.r, e.r), e.y + rnd(-0.2, 0.2), { z: rnd(0.2, 0.7), vz: -0.3, col: '#eaf6ff', dur: 0.5, s: 0.7 });
    if (e.bleedT > 0 && Math.random() < 0.5) fp('drop', e.x + rnd(-0.1, 0.1), e.y, { z: 0.4, g: 9, col: '#c8352f', dur: 0.6, s: 0.7 });
    if (e.stunT > 0 && Math.random() < 0.3) fp('star', e.x + rnd(-0.3, 0.3), e.y, { z: 0.8 * e.scale + 0.1, col: '#fff3b0', dur: 0.4, s: 0.9 });
    if (e.elite && !e.boss && Math.random() < 0.25) fp('mote', e.x + rnd(-e.r, e.r), e.y, { z: rnd(0, 0.3), vz: 0.9, col: RAR[e.elite].col, dur: 0.7, s: 0.7 });
    if (e.boss && e.rage && Math.random() < 0.8) fp('ember', e.x + rnd(-e.r, e.r), e.y, { z: rnd(0.2, 1), vz: 1.6, col: '#ff4a1a', dur: 0.6, s: 1.3 });
  }
  if (amb) {
    // the hero's own states
    if (pl.healT > 0) fp('mote', pl.x + rnd(-0.3, 0.3), pl.y, { z: rnd(0, 0.3), vz: 1.4, col: Math.random() < 0.5 ? '#ff6a5a' : '#ffd0c8', dur: 0.6 });
    if (pl.burnT > 0) fp('ember', pl.x + rnd(-0.25, 0.25), pl.y, { z: rnd(0.1, 0.6), vz: 1.3, col: '#ff7a2f', dur: 0.5 });
    if (pl.poisT > 0) fp('mote', pl.x + rnd(-0.25, 0.25), pl.y, { z: 0.4, vz: 0.7, col: '#8fdc4a', dur: 0.6 });
    if (buffOn('warcry')) fp('ember', pl.x + rnd(-0.4, 0.4), pl.y + rnd(-0.1, 0.1), { z: 0, vz: 1.8, col: '#ff8b2b', dur: 0.5 });
    if (buffOn('flurry') || buffOn('haste')) fp('spark', pl.x - Math.cos(pl.dir) * 0.3, pl.y - Math.sin(pl.dir) * 0.3, { z: rnd(0.1, 0.5), vx: -Math.cos(pl.dir) * 3, vy: -Math.sin(pl.dir) * 3, col: '#8fdc4a', dur: 0.2 });
    if (pl.whirl > 0) { const a = rnd(6.28); fp('spark', pl.x + Math.cos(a) * 1.2, pl.y + Math.sin(a) * 1.2, { z: 0.3, vx: -Math.sin(a) * 6, vy: Math.cos(a) * 6, col: '#e8dcc0', dur: 0.2 }); }
    const w = P.equip.weapon; if (w && w.rar >= 3 && Math.random() < 0.5) fp('star', pl.x + pl.face * 0.3 + rnd(-0.15, 0.15), pl.y, { z: rnd(0.4, 0.8), col: RAR[w.rar].col, dur: 0.45, s: 0.8 });
    // scenery: torch embers, stair motes, allies' wisps
    const tc = m.torches && m.torches.length ? m.torches[rint(0, m.torches.length - 1)] : null;
    if (tc && visAt(tc.x, tc.y + 0.6)) fp('ember', tc.x + rnd(-0.08, 0.08), tc.y, { z: 0.15, vz: rnd(0.8, 1.5), vx: rnd(-0.3, 0.3), col: '#ffb060', dur: 0.7, s: 0.7 });
    if (m.stairs && visAt(m.stairs.x, m.stairs.y)) fp('mote', m.stairs.x + rnd(-0.4, 0.4), m.stairs.y + rnd(-0.3, 0.3), { z: 0, vz: 1.1, col: '#e2622b', dur: 0.9, s: 0.8 });
    for (const a of G.allies) if (!a.dead && a.inv && Math.random() < 0.3) fp('mote', a.x + rnd(-0.2, 0.2), a.y, { z: rnd(0, 0.5), vz: 0.8, col: '#9fe0d0', dur: 0.6, s: 0.7 });
    for (const g of G.items) if (g.k === 'item' && g.item.rar >= 2 && Math.random() < (g.item.rar >= 3 ? 0.5 : 0.2) && visAt(g.x, g.y)) fp('star', g.x + rnd(-0.25, 0.25), g.y + rnd(-0.1, 0.1), { z: rnd(0.2, 1.2), vz: 0.4, col: RAR[g.item.rar].col, dur: 0.6, s: 0.9 });
  }
}

/* ---- how bodies move: lean, squash and lift for anything with legs, wings or neither ---- */
const POSE = { r: 0, sx: 1, sy: 1, lift: 0, pose: 0 }, POSE0 = { r: 0, sx: 1, sy: 1, lift: 0, pose: 0 };
function poseReset() { POSE.r = 0; POSE.sx = 1; POSE.sy = 1; POSE.lift = 0; POSE.pose = 0; return POSE; }
function posePlayer(pl, moving) {
  const P_ = poseReset(), t = G.time;
  P_.sy = 1 + Math.sin(t * 2.6) * 0.025; P_.sx = 1 - Math.sin(t * 2.6) * 0.015;
  if (moving) { P_.r = pl.face * 0.07; P_.sy = 1 + Math.sin(pl.step * 4.4) * 0.05; P_.sx = 1 - Math.sin(pl.step * 4.4) * 0.03; P_.pose = Math.floor(pl.step * 1.4) & 1; }
  if (pl.swing) { const k = Math.min(1, pl.swing.t / pl.swing.dur); P_.r = pl.face * (k < 0.3 ? -0.16 * (k / 0.3) : -0.16 + 0.42 * Math.min(1, (k - 0.3) / 0.25)) * (1 - Math.max(0, k - 0.7) / 0.3); P_.sx = 1 + Math.sin(k * 3.14) * 0.06; P_.pose = k < 0.3 ? 2 : 3; }
  if (pl.castT > 0) { const k = 1 - pl.castT / 0.3; P_.sy = 1 + Math.sin(k * 3.14) * 0.14; P_.sx = 1 - Math.sin(k * 3.14) * 0.08; P_.lift = Math.sin(k * 3.14) * 0.08; P_.r = -pl.face * 0.1 * (1 - k); P_.pose = k < 0.4 ? 2 : 3; }
  if (pl.roll) { const k = pl.roll.t / pl.roll.dur; P_.r = pl.face * k * 6.283; P_.sx = P_.sy = 0.82; P_.lift = Math.sin(k * 3.14) * 0.22; P_.pose = 1; }
  if (pl.leap) { const k = Math.min(1, pl.leap.t / pl.leap.dur); P_.r = pl.face * (k < 0.5 ? -0.5 * (k / 0.5) : -0.5 + 1.1 * ((k - 0.5) / 0.5)); P_.sy = 1.12; P_.sx = 0.92; P_.pose = k < 0.6 ? 2 : 3; }
  if (pl.whirl > 0) { P_.sx *= Math.cos(pl.spin || 0) >= 0 ? 1 : -1; P_.r = Math.sin((pl.spin || 0) * 2) * 0.12; P_.pose = 3; }
  if (pl.hitT > 0) { const k = pl.hitT / 0.16; P_.sy *= 1 - 0.14 * k; P_.sx *= 1 + 0.1 * k; P_.r -= pl.face * 0.14 * k; }
  if (pl.chillT > 0) P_.r += Math.sin(t * 30) * 0.015;
  return P_;
}
function poseEnemy(e, still) {
  const P_ = poseReset(), t = G.time, g = GAIT[e.d.spr], f = e.face < 0 ? -1 : 1;
  if (e.fixed && !e.egg) return P_;
  if (e.egg) { const k = e.hatchT || 0; P_.sy = 1 + Math.sin(t * 3 + e.x) * 0.04 + k * 0.1 * Math.sin(t * 40); P_.r = k * Math.sin(t * 34) * 0.12; return P_; }
  // at rest: breathing; sleepers breathe slower and deeper
  const br = e.sleep ? 1.4 : 2.4 + (e.x * 7 % 1); P_.sy = 1 + Math.sin(t * br + e.x * 3) * (e.sleep ? 0.05 : 0.03); P_.sx = 1 - Math.sin(t * br + e.x * 3) * 0.02;
  if (e.ice) { P_.sx = P_.sy = 1; return P_; }
  if (g === 'fly') { P_.lift = 0.22 + Math.sin(t * 9 + e.x) * 0.07; P_.sy = 1 + Math.sin(t * 18 + e.x) * 0.06; }
  else if (g === 'float') { P_.lift = 0.12 + Math.sin(t * 2.6 + e.x) * 0.07; P_.r = Math.sin(t * 1.7 + e.y) * 0.06; }
  if (!still) {
    const b = e.bob;
    if (g === 'ooze') { P_.sy = 1 + Math.sin(b * 1.6) * 0.16; P_.sx = 1 - Math.sin(b * 1.6) * 0.13; }
    else if (g === 'skitter') { P_.r = Math.sin(b * 3) * 0.07; P_.sy = 1 + Math.sin(b * 6) * 0.03; }
    else if (g === 'gallop') { P_.r = f * (0.1 + Math.sin(b * 1.8) * 0.12); P_.lift = Math.abs(Math.sin(b * 0.9)) * 0.1; P_.sx = 1 + Math.sin(b * 1.8) * 0.06; }
    else if (g === 'stomp') { P_.r = Math.sin(b * 0.9) * 0.06; P_.sy = 1 - Math.abs(Math.sin(b * 0.9)) * 0.05; P_.lift = Math.abs(Math.sin(b * 0.9)) * 0.03; }
    else if (!g) { P_.r = f * 0.06 + Math.sin(b * 1.4) * 0.04; P_.sy = 1 + Math.sin(b * 2.8) * 0.04; P_.lift = Math.abs(Math.sin(b * 1.4)) * 0.05; }
    P_.pose = Math.floor(e.bob * 0.7) & 1;
  }
  // the tell before a blow, and the blow
  if (e.windT > 0) { const k = clamp(1 - e.windT / 0.42, 0, 1); P_.r = -f * 0.3 * k; P_.sy = 1 - 0.14 * k; P_.sx = 1 + 0.12 * k; P_.pose = 2; }
  else if (e.aimT > 0) { const k = clamp(1 - e.aimT / 0.4, 0, 1); P_.r = -f * 0.16 * k; P_.sy = 1 + 0.06 * k; P_.pose = 2; }
  else if (e.chargeT > 0) { P_.r = -f * 0.25; P_.sy = 0.86; P_.sx = 1.14; P_.r += Math.sin(t * 50) * 0.03; P_.pose = 2; }
  else if (e.lunge > 0) { const k = Math.sin(Math.min(1, e.lunge / 0.42) * 3.14); P_.r = f * 0.34 * k; P_.sx = 1 + 0.14 * k; P_.sy = 1 - 0.06 * k; P_.pose = 3; }
  if (e.flash > 0) { const k = e.flash / 0.12; P_.sy *= 1 - 0.16 * k; P_.sx *= 1 + 0.12 * k; P_.r -= f * 0.16 * k; }
  if (e.stunT > 0) P_.r += Math.sin(t * 9 + e.x) * 0.12;
  if (e.fuse > 0) { const k = 1 + Math.sin(t * 40) * 0.08; P_.sx *= k; P_.sy *= k; }
  if (e.boss && e.rage) { P_.sx *= 1 + Math.sin(t * 20) * 0.015; }
  if (e._bt > 0) { const k = (t - e._bt) / 0.32; if (k < 1) { const s = 0.2 + 0.8 * (1 - (1 - k) * (1 - k)) + Math.sin(k * 3.14) * 0.15; P_.sx *= s; P_.sy *= s; } }
  return P_;
}
function poseAlly(a) {
  const P_ = poseReset(), t = G.time, D = ALLY[a.kind], g = GAIT[D.spr] || (a.kind === 'spark' ? 'float' : null), f = a.face < 0 ? -1 : 1;
  P_.sy = 1 + Math.sin(t * 2.6 + a.x) * 0.03;
  if (g === 'float') P_.lift = 0.12 + Math.sin(t * 3 + a.x) * 0.06;
  else if (g === 'gallop') { P_.r = f * (0.08 + Math.sin(a.bob * 1.8) * 0.1); P_.lift = Math.abs(Math.sin(a.bob * 0.9)) * 0.08; }
  else { P_.r = f * 0.05 + Math.sin(a.bob * 1.4) * 0.04; P_.lift = Math.abs(Math.sin(a.bob)) * 0.05; }
  if (a.lunge > 0) { const k = Math.sin(a.lunge / 0.2 * 3.14); P_.r = f * 0.32 * k; P_.sx = 1 + 0.12 * k; P_.pose = 3; }
  if (a.flash > 0) { P_.sy *= 0.88; P_.sx *= 1.1; }
  if (a._bt > 0) { const k = (t - a._bt) / 0.4; if (k < 1) { P_.sy *= 0.15 + 0.85 * k; P_.sx *= 0.6 + 0.4 * k; } }
  P_.pose = P_.pose || (Math.floor(a.bob * 0.6) & 1);
  return P_;
}
function poseProp(p) {
  const P_ = poseReset(), t = G.time;
  if (p.k === 'chest' || p.k === 'cursed') {
    if (p._openT && t - p._openT < 0.35) { const k = (t - p._openT) / 0.35; P_.sy = 1 + Math.sin(k * 3.14) * 0.3; P_.sx = 1 - Math.sin(k * 3.14) * 0.15; P_.lift = Math.sin(k * 3.14) * 0.12; }
    else if (!p.used) { const c = (t * 0.7 + p.x * 0.37) % 3; if (c < 0.3) { const k = c / 0.3; P_.sy = 1 + Math.sin(k * 6.283) * 0.07; P_.lift = Math.sin(k * 3.14) * 0.05; P_.r = Math.sin(k * 12.5) * 0.04; } }
  } else if (p.k === 'shrine' && !p.used) { P_.lift = 0.05 + Math.sin(t * 2 + p.x) * 0.04; }
  else if (p.k === 'tnt') { P_.sx = 1 + Math.sin(t * 6 + p.x) * 0.02; }
  return P_;
}

/* ---- drawing ---- */
function flairDecals(sx, sy) {
  for (const d of FL.dec) {
    if (!visAt(d.x, d.y)) continue;
    const k = d.t / d.dur, a = (k > 0.7 ? (1 - k) / 0.3 : 1), X = sx(d.x), Y = sy(d.y);
    if (d.k === 'splat') { ctx.fillStyle = hexA(d.col, 0.36 * a); ctx.beginPath(); ctx.ellipse(X, Y, d.r * TS * Math.min(1, 0.4 + d.t * 6), d.r * TS * 0.5 * Math.min(1, 0.4 + d.t * 6), d.a, 0, 6.283); ctx.fill(); }
    else if (d.k === 'crack') {
      ctx.strokeStyle = hexA(d.col, 0.75 * a); ctx.lineWidth = Math.max(DPR, TS * 0.05); ctx.lineCap = 'round'; ctx.beginPath();
      for (let i = 0; i < 7; i++) { const an = d.a + i / 7 * 6.283, s1 = (d.seed * (i + 1)) % 1, L = d.r * TS * (0.55 + s1 * 0.5), mx = X + Math.cos(an + 0.25) * L * 0.5, my = Y + Math.sin(an + 0.25) * L * 0.5 * 0.6; ctx.moveTo(X, Y); ctx.lineTo(mx, my); ctx.lineTo(X + Math.cos(an) * L, Y + Math.sin(an) * L * 0.6); }
      ctx.stroke();
    }
  }
}
function flairTiles(m, ti, ox, oy, x0, x1, y0, y1) {
  if (ti === 0) return; const t = G.time, u = TS / 8;
  if (ti === 2) { // frost glints wink across the ice
    const slot = Math.floor(t * 3);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * m.w + x; if (!m.t[i] || !m.vis[i] || (x * 7 + y * 13 + slot) % 23) continue; const k = (t * 3) % 1, a = Math.sin(k * 3.14) * 0.8, cx = ox + x * TS + ((x * 5 + y * 3) % 6 + 1) * u, cy = oy + y * TS + ((x * 3 + y * 7) % 6 + 1) * u; ctx.fillStyle = 'rgba(234,246,255,' + a.toFixed(2) + ')'; ctx.fillRect(cx - u * 1.2, cy - u * 0.25, u * 2.4, u * 0.5); ctx.fillRect(cx - u * 0.25, cy - u * 1.2, u * 0.5, u * 2.4); }
    return;
  }
  const col = ti === 3 ? '255,110,40' : ti === 4 ? '180,108,255' : '143,220,74', base = ti === 1 ? 0.1 : 0.22, art = tilesFor(m.theme).art;
  if (art && ti === 1) return;
  ctx.globalCompositeOperation = 'lighter';
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * m.w + x, v = m.vr[i]; if (!m.t[i] || !m.vis[i] || v < 6) continue;
    const a = base + Math.sin(t * (ti === 3 ? 2.2 : 1.3) + x * 1.7 + y * 2.3) * base * 0.8; if (a <= 0.02) continue;
    const X = ox + x * TS, Y = oy + y * TS; ctx.fillStyle = 'rgba(' + col + ',' + a.toFixed(2) + ')';
    if (art) { if (v === 7 && (x * 7 + y * 13) % 3 === 0) { ctx.fillStyle = 'rgba(' + col + ',' + (a * 0.55).toFixed(2) + ')'; ctx.fillRect(X, Y, TS, TS); } continue; }
    if (v === 6) for (let k = 1; k < 6; k++) ctx.fillRect(X + k * u, Y + (2 + (k >> 1)) * u, u, u); else { ctx.fillRect(X + 2 * u, Y + 2 * u, 4 * u, u); ctx.fillRect(X + 2 * u, Y + 5 * u, 3 * u, u); }
  }
  ctx.globalCompositeOperation = 'source-over';
}
function flairStairs(X, Y) {
  const t = G.time; ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) { const a = t * 1.6 + i * 2.094, r = TS * (0.62 + Math.sin(t * 2 + i) * 0.04); ctx.strokeStyle = 'rgba(226,98,43,' + (0.5 - i * 0.1) + ')'; ctx.lineWidth = DPR * 2; ctx.beginPath(); ctx.ellipse(X, Y, r, r * 0.55, 0, a, a + 1.2); ctx.stroke(); }
  const g = ctx.createRadialGradient(X, Y, 0, X, Y, TS * 0.9); g.addColorStop(0, 'rgba(226,98,43,' + (0.22 + Math.sin(t * 3) * 0.08).toFixed(2) + ')'); g.addColorStop(1, 'rgba(226,98,43,0)'); ctx.fillStyle = g; ctx.fillRect(X - TS, Y - TS, TS * 2, TS * 2);
  ctx.globalCompositeOperation = 'source-over';
}
function flairLoot(g, sx, sy) {
  if (g.k !== 'item' || g.item.rar < 1) return;
  const X = sx(g.x), Y = sy(g.y), rar = g.item.rar, col = RAR[rar].col, t = G.time, grow = Math.min(1, g.t / 0.35), pulse = 0.85 + Math.sin(t * 3 + g.x * 5) * 0.15;
  ctx.globalCompositeOperation = 'lighter';
  if (isEmber(g.item)) for (let i = 0; i < 3; i++) { // the flame mark: three tongues of fire licking up from the piece
    const ph = t * 5 + i * 2.1 + g.x, h = TS * (0.42 + 0.14 * Math.sin(ph)) * grow, w = TS * 0.11, fx0 = X + (i - 1) * TS * 0.16, fy = Y - TS * 0.05;
    const fg = ctx.createLinearGradient(0, fy - h, 0, fy); fg.addColorStop(0, 'rgba(255,210,58,0)'); fg.addColorStop(0.5, 'rgba(255,139,43,0.75)'); fg.addColorStop(1, 'rgba(255,90,30,0.2)');
    ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(fx0 - w, fy); ctx.quadraticCurveTo(fx0 - w * 1.2, fy - h * 0.5, fx0 + Math.sin(ph * 1.3) * w * 0.6, fy - h); ctx.quadraticCurveTo(fx0 + w * 1.2, fy - h * 0.5, fx0 + w, fy); ctx.closePath(); ctx.fill();
  }
  { // glow pooled on the floor
    const rw = TS * (0.5 + rar * 0.16) * grow, gg = ctx.createRadialGradient(0, 0, 0, 0, 0, rw); gg.addColorStop(0, hexA(col, (0.2 + rar * 0.09) * pulse)); gg.addColorStop(1, hexA(col, 0));
    ctx.save(); ctx.translate(X, Y + TS * 0.1); ctx.scale(1, 0.45); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, rw, 0, 6.283); ctx.fill(); ctx.restore();
  }
  if (rar >= 2) { // a beam: soft at the sides, fading upward, taller and brighter for better grades
    const H = TS * (rar >= 3 ? 4.2 : 2.6) * grow, w = TS * (rar >= 3 ? 0.2 : 0.13) * (1 + Math.sin(t * 7 + g.y * 3) * 0.12), a = (rar >= 3 ? 0.6 : 0.34) * pulse;
    for (const [m, al] of [[2.6, a * 0.35], [1, a]]) { const grd = ctx.createLinearGradient(0, Y - H, 0, Y); grd.addColorStop(0, hexA(col, 0)); grd.addColorStop(1, hexA(col, al)); ctx.fillStyle = grd; ctx.beginPath(); ctx.moveTo(X - w * m, Y + TS * 0.08); ctx.lineTo(X - w * m * 0.45, Y - H); ctx.lineTo(X + w * m * 0.45, Y - H); ctx.lineTo(X + w * m, Y + TS * 0.08); ctx.closePath(); ctx.fill(); }
    if (rar >= 3) { ctx.fillStyle = 'rgba(255,255,255,' + (0.32 * pulse).toFixed(3) + ')'; ctx.fillRect(X - Math.max(1, DPR), Y - H * 0.7, Math.max(2, DPR * 2), H * 0.7); }
  }
  ctx.globalCompositeOperation = 'source-over';
  if (rar < 3) return;
  if (FL.q > 0 && Math.random() < 0.12) fp('mote', g.x + rnd(-0.25, 0.25), g.y - rnd(0, 0.4), { col, dur: 0.9, vz: 1.2, s: 0.8 });
  ctx.save(); ctx.translate(X, Y); ctx.scale(1, 0.5); ctx.rotate(t * 0.8); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = hexA(col, 0.16);
  for (let i = 0; i < 6; i++) { ctx.rotate(1.047); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(TS * 1.1, -TS * 0.14); ctx.lineTo(TS * 1.1, TS * 0.14); ctx.closePath(); ctx.fill(); }
  ctx.restore(); ctx.globalCompositeOperation = 'source-over';
}
function flairZones(sx, sy, lit) {
  const t = G.time;
  for (const z of G.zones) {
    if (!lit(z.x, z.y)) continue;
    const X = sx(z.x), Y = sy(z.y), R = z.r * TS;
    if (z.k === 'tele' || z.k === 'meteor') {
      const k = Math.min(1, z.t / z.delay);
      ctx.beginPath(); ctx.arc(X, Y, R, 0, 6.283); ctx.fillStyle = hexA(z.col, 0.1 + k * 0.24); ctx.fill(); ctx.strokeStyle = hexA(z.col, 0.9); ctx.lineWidth = DPR * 2; ctx.stroke();
      ctx.beginPath(); ctx.arc(X, Y, R * k, 0, 6.283); ctx.stroke();
      // a turning sigil inside the warning ring
      ctx.save(); ctx.translate(X, Y); ctx.rotate(t * 1.5 * (z.k === 'meteor' ? 1 : -1)); ctx.strokeStyle = hexA(z.col, 0.45 + k * 0.4); ctx.lineWidth = DPR * 1.5; ctx.beginPath();
      const n = z.k === 'meteor' ? 6 : 4; for (let i = 0; i <= n; i++) { const a = i * 2 * 6.283 / n * (n % 2 ? 1 : 0.5) + (n % 2 ? 0 : 0), px = Math.cos(i / n * 6.283 * (n === 6 ? 2 : 1)) * R * 0.78, py = Math.sin(i / n * 6.283 * (n === 6 ? 2 : 1)) * R * 0.78; if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); }
      ctx.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * 0.86, Math.sin(a) * R * 0.86); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); ctx.stroke(); }
      ctx.restore();
      if (z.fx !== undefined && k < 1 && sightOn()) { const h = Math.sin(k * 3.1416) * TS * 2.2, fx = sx(z.fx + (z.x - z.fx) * k), fy = sy(z.fy + (z.y - z.fy) * k) - TS * 0.3 - h; fxDraw('fx_p_flask', 0, fx, fy, TS * 0.8, t * 9, 1, null, true); }   // 3.10.1: the Sapper's fire flask, thrown in an arc
      if (z.k === 'meteor') { // the rock itself, falling out of the dark
        const h = (1 - k) * (1 - k) * TS * 7, mx = X + h * 0.35, my = Y - TS * 0.2 - h, r = TS * (0.28 + k * 0.22);
        ctx.fillStyle = 'rgba(0,0,0,' + (0.15 + k * 0.3).toFixed(2) + ')'; ctx.beginPath(); ctx.ellipse(X, Y, R * 0.3 * (0.4 + k), R * 0.15 * (0.4 + k), 0, 0, 6.283); ctx.fill();
        ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(mx, my, mx + TS * 1.1, my - TS * 3); g.addColorStop(0, hexA(z.col, 0.75)); g.addColorStop(1, hexA(z.col, 0)); ctx.strokeStyle = g; ctx.lineWidth = r * 1.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx + TS * 1.1, my - TS * 3); ctx.stroke(); ctx.globalCompositeOperation = 'source-over';
        if (fxDraw('fx_p_meteor', 0, mx, my, r * 4.2, 1.9, 1, null, true)) { /* painted rock */ } else { ctx.fillStyle = '#3a2a20'; ctx.beginPath(); ctx.arc(mx, my, r, 0, 6.283); ctx.fill(); ctx.fillStyle = z.col; ctx.beginPath(); ctx.arc(mx - r * 0.15, my + r * 0.15, r * 0.7, 0, 6.283); ctx.fill(); ctx.fillStyle = '#fff3b0'; ctx.beginPath(); ctx.arc(mx - r * 0.25, my + r * 0.25, r * 0.35, 0, 6.283); ctx.fill(); }
      }
    } else if (z.k === 'pool') {
      const live = z.t >= z.delay; ctx.beginPath(); ctx.arc(X, Y, R, 0, 6.283); ctx.fillStyle = hexA(z.col, live ? 0.3 : 0.12); ctx.fill(); ctx.strokeStyle = hexA(z.col, live ? 0.6 : 0.3); ctx.lineWidth = DPR * 1.5; ctx.stroke();
      if (live) for (let i = 0; i < 4; i++) { const ph = (t * 0.9 + i * 0.37 + z.x) % 1, a = i * 1.9 + z.y, d = R * (0.2 + ((i * 0.31 + z.x) % 0.6)); ctx.strokeStyle = hexA(z.col, 0.8 * (1 - ph)); ctx.beginPath(); ctx.arc(X + Math.cos(a) * d, Y + Math.sin(a) * d, TS * 0.05 + ph * TS * 0.14, 0, 6.283); ctx.stroke(); }
    } else if (z.k === 'cloud') {
      const fade = Math.min(1, (z.dur - z.t) * 2) * Math.min(1, z.t * 5);
      for (let i = 0; i < 5; i++) { const a = t * (0.7 + i * 0.13) * (i % 2 ? 1 : -1) + i * 1.257, d = R * 0.42, pr = R * (0.55 + Math.sin(t * 2 + i) * 0.06); ctx.fillStyle = hexA(z.col, 0.1 * fade); ctx.beginPath(); ctx.arc(X + Math.cos(a) * d, Y + Math.sin(a) * d * 0.8, pr, 0, 6.283); ctx.fill(); }
      for (let i = 0; i < 3; i++) { const ph = (t * 0.55 + i / 3) % 1, a2 = i * 2.1 + z.x; fxDraw('fx_venom', ph, X + Math.cos(a2) * R * 0.35, Y + Math.sin(a2) * R * 0.28 - TS * 0.1, R * 1.5, 0, 0.7 * fade * Math.sin(ph * 3.14)); }
      ctx.strokeStyle = hexA(z.col, 0.35 * fade); ctx.lineWidth = DPR; ctx.setLineDash([TS * 0.2, TS * 0.16]); ctx.lineDashOffset = t * TS; ctx.beginPath(); ctx.arc(X, Y, R, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
    } else if (z.k === 'trap') {
      const r = TS * 0.3, pu = 0.6 + Math.sin(t * 6) * 0.3;
      ctx.save(); ctx.translate(X, Y); ctx.scale(1, 0.6); ctx.rotate(t * 2); ctx.strokeStyle = hexA(z.col, 0.9); ctx.lineWidth = DPR * 1.5; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.stroke(); ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = i * 2.094; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.stroke(); ctx.restore();
      ctx.fillStyle = hexA(z.col, pu); ctx.beginPath(); ctx.arc(X, Y, TS * 0.09, 0, 6.283); ctx.fill();
    }
  }
}
/* ---- living light: the dark is painted on its own small sheet and every light cuts a hole in it ---- */
// The hero's lantern is the big hole. Torches, braziers, spells in flight, explosions, burning things and great loot each open their own, so a fireball lights the corridor
// it flies down and a dead torch-lit room glows before you reach it. FL.lights holds short flashes (light(x, y, r, col, dur)); everything else is read from the world each frame.
function light(x, y, r, col, dur) { if (FL.lights.length < 40) FL.lights.push({ x, y, r, col, t: 0, dur: dur || 0.3 }); }
function flick(seed) { const t = G.time; return 1 + Math.sin(t * 7.3 + seed) * 0.05 + Math.sin(t * 17.1 + seed * 2.3) * 0.035 + (Math.sin(t * 2.1 + seed * 5.1) > 0.94 ? -0.12 : 0); }   // steady, with the odd gutter
function flairLights(m, lit, seenAt) {
  const out = FL.lq; out.length = 0; const t = G.time, add = (x, y, r, col, a) => { if (out.length < 90) out.push(x, y, r, col, a); };
  for (const tc of (m.torches || [])) if (seenAt(tc.x, tc.y)) add(tc.x, tc.y, 3.3 * flick(tc.ph), '#ff963c', 0.78);
  for (const p of G.props) { if (!seenAt(p.x, p.y)) continue;
    if (p.k === 'brazier' && p.lit) add(p.x, p.y, 4.2 * flick(p.x), '#ff963c', 0.85); else if (p.k === 'lamp' && p.lit) add(p.x, p.y, 4.6, '#ffe9a0', 0.8); else if (p.k === 'flame') add(p.x, p.y - 0.5, 6.5 * flick(1), '#ff963c', 0.95);
    else if (p.k === 'campfire') add(p.x, p.y, 3, '#9fe0d0', 0.6); else if ((p.k === 'echo' || p.k === 'hourglass') && !p.used) add(p.x, p.y, 1.8, '#9fd8ff', 0.5); else if (p.k === 'captive' && !p.gone) add(p.x, p.y, 2.2 * flick(p.y), '#ff9a3a', 0.6);
    else if (p.k === 'shrine' && !p.used) add(p.x, p.y, 2.2, SHRINES[p.kind] ? SHRINES[p.kind].col : '#ffe9a0', 0.5); }
  presLights(add);   // 3.10: her light ahead (no seen test: it is what draws the eye)
  for (const p of G.projs) if (lit(p.x, p.y)) add(p.x, p.y, (p.big ? 3 : 2) * (0.92 + Math.sin(t * 30 + p.x) * 0.08), p.col, 0.6);
  for (const z of G.zones) { if (!lit(z.x, z.y)) continue; if (z.k === 'meteor') add(z.x, z.y, z.r * (1 + Math.min(1, z.t / z.delay) * 1.2), z.col, 0.25 + Math.min(1, z.t / z.delay) * 0.5); else if (z.k === 'pool' && z.t >= z.delay) add(z.x, z.y, z.r * 1.7, z.col, 0.45); else if (z.k === 'cloud') add(z.x, z.y, z.r * 1.4, z.col, 0.25); }
  for (const f of G.fx) { const k = f.t / f.dur; if (f.k === 'ring' || f.k === 'shock') add(f.x, f.y, f.r * 2.1 + 0.6, f.col, 0.85 * (1 - k)); else if (f.k === 'pillar' || f.k === 'rays' || f.k === 'circle') { const fo = f.follow && G.pl; add(fo ? G.pl.x : f.x, fo ? G.pl.y : f.y, (f.r || 1) * 1.6 + 1, f.col, 0.6 * (1 - k)); } else if (f.k === 'bolt') for (const q of f.pts) add(q[0], q[1], 2.4, f.col, 0.8 * (1 - k)); }
  for (const e of G.ens) if (!e.dead && e.burnT > 0 && lit(e.x, e.y)) add(e.x, e.y, 1.6 * flick(e.x), ELCOL.fire, 0.5);
  for (const g of G.items) if (g.item && g.item.rar >= 3 && seenAt(g.x, g.y)) add(g.x, g.y, 1.5, RAR[g.item.rar].col, 0.5);
  if (m.dressS && !S.pixel) { let n = 0; for (const d of m.dressS) { const D = DRESS[d.k], gl = d.dead || d.broke ? null : d.glow || (D && D.glow); if (!gl || d.stand || d.body || n >= 8 || Math.abs(d.x - camX) > 8 || Math.abs(d.y - camY) > 11 || !seenAt(d.x, d.y) || !pic(d.k)) continue; n++; add(d.x, d.y - 0.3, gl[0] * flick(d.x * 3 + d.y), gl[1], 0.8); } }   // 3.7: candles, fires, furnaces, glowing crystals; at most 8 on screen
  for (const l of FL.lights) add(l.x, l.y, l.r * (0.7 + 0.3 * Math.min(1, l.t / l.dur * 4)), l.col, 0.9 * (1 - l.t / l.dur));
  return out;
}
// lay the dark over the scene. hx, hy: the hero's lantern on screen; R0, R1: where its dark begins and is full
function flairDark(sx, sy, m, lit, seenAt, hx, hy, R0, R1, deep) {
  const Q = 4, w = Math.ceil(VW / Q), h = Math.ceil(VH / Q); let c = FL.dark; if (!c || c.width !== w || c.height !== h) { c = FL.dark = document.createElement('canvas'); c.width = w; c.height = h; }
  const x = c.getContext('2d'), L = flairLights(m, lit, seenAt); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h);
  const g = x.createRadialGradient(hx / Q, hy / Q, R0 / Q, hx / Q, hy / Q, R1 / Q); g.addColorStop(0, 'rgba(10,6,4,0)'); g.addColorStop(0.55, deep ? 'rgba(10,6,4,0.58)' : 'rgba(10,6,4,0.45)'); g.addColorStop(1, 'rgba(10,6,4,0.93)'); x.fillStyle = g; x.fillRect(0, 0, w, h);   // 3.12: deep, a Fire-Bringer's darker floors
  x.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < L.length; i += 5) { const X = sx(L[i]) / Q, Y = (sy(L[i + 1]) - TS * 0.2) / Q, R = L[i + 2] * TS / Q; if (X < -R || Y < -R || X > w + R || Y > h + R) continue; const a = L[i + 4], lg = x.createRadialGradient(X, Y, 0, X, Y, R); lg.addColorStop(0, 'rgba(0,0,0,' + a.toFixed(2) + ')'); lg.addColorStop(0.5, 'rgba(0,0,0,' + (a * 0.55).toFixed(2) + ')'); lg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = lg; x.fillRect(X - R, Y - R, R * 2, R * 2); }
  ctx.imageSmoothingEnabled = true; ctx.drawImage(c, 0, 0, w * Q, h * Q); ctx.imageSmoothingEnabled = false;
  // and the colour each light throws on what it shows
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < L.length; i += 5) { const X = sx(L[i]), Y = sy(L[i + 1]) - TS * 0.2, R = L[i + 2] * TS * 0.8; if (X < -R || Y < -R || X > VW + R || Y > VH + R) continue; const lg = ctx.createRadialGradient(X, Y, 0, X, Y, R); lg.addColorStop(0, hexA(L[i + 3], L[i + 4] * 0.2)); lg.addColorStop(1, hexA(L[i + 3], 0)); ctx.fillStyle = lg; ctx.fillRect(X - R, Y - R, R * 2, R * 2); }
  ctx.globalCompositeOperation = 'source-over';
}
/* ---- painted effects: frames painted on black, laid over the scene as light ---- */
// which painted burst suits a colour: fire for reds and oranges, frost for ice blues, shock for lightning yellow, venom for greens, dark for violets
const FXK = {};
function fxKey(col) {
  if (FXK[col] !== undefined) return FXK[col];
  const n = parseInt(col.slice(1), 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0;
  if (d) { h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
  const sat = mx ? d / mx : 0;
  return FXK[col] = sat < 0.4 ? null : col === ELCOL.light ? 'fx_shock' : (h < 46 || h > 345) ? 'fx_fire' : (h > 75 && h < 150) ? 'fx_venom' : (h > 180 && h < 222) ? 'fx_frost' : (h > 250 && h < 300) ? 'fx_dark' : null;
}
// draw frame k (0..1 through the strip) of a painted effect, centred, size px across; rot turns it. Returns false if that effect is not painted (yet).
function fxDraw(key, k, X, Y, size, rot, alpha, sxy, solid) {
  const A = ART[key]; if (!A || !A.ok || S.pixel) return false;
  const n = A.f.length, q = clamp(k, 0, 0.9999) * n, i = Math.floor(q), im = A.f[i];
  ctx.save(); ctx.translate(X, Y); if (rot) ctx.rotate(rot); if (sxy) ctx.scale(sxy[0], sxy[1]); ctx.globalCompositeOperation = solid ? 'source-over' : 'lighter'; ctx.imageSmoothingEnabled = true; ctx.globalAlpha = alpha === undefined ? 1 : alpha;
  ctx.drawImage(im, -size / 2, -size / 2, size, size);
  ctx.restore(); ctx.imageSmoothingEnabled = false; return true;
}
function flairProjs(sx, sy, lit) {
  const t = G.time;
  for (const p of G.projs) {
    if (!lit(p.x, p.y)) continue;
    const X = sx(p.x), Y = sy(p.y) - TS * 0.25, r = p.r * TS * (p.big ? 1.6 : 1), an = Math.atan2(p.vy, p.vx), sp = Math.hypot(p.vx, p.vy), enemy = p.own === 'e';
    // a tail of light behind it
    const L = Math.min(TS * 1.4, sp * TS * 0.07) + r; ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(X, Y, X - Math.cos(an) * L, Y - Math.sin(an) * L); g.addColorStop(0, hexA(p.col, 0.7)); g.addColorStop(1, hexA(p.col, 0));
    ctx.strokeStyle = g; ctx.lineWidth = r * 1.6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X - Math.cos(an) * L, Y - Math.sin(an) * L); ctx.stroke();
    ctx.fillStyle = hexA(p.col, S.pixel ? 0.28 : 0.12); ctx.beginPath(); ctx.arc(X, Y, r * (1.9 + Math.sin(t * 30 + p.x) * 0.2), 0, 6.283); ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    const blade = !enemy && !p.big && (p.col === '#cfe8c0' || p.col === ELCOL.phys || p.r <= 0.17);
    // painted shots where there is a painting for this kind; the drawn shapes below are the fallback
    let pk = null, rot = an, fr = 0, solid = false, big = 4.4;
    if (!S.pixel) {
      if (blade) { pk = 'fx_p_knife'; solid = true; if (p.col === '#cfe8c0') rot = t * 26 + p.x; }
      else if (enemy && p.el === 'phys' && !fxKey(p.col)) { const nm = p.src && p.src.d ? p.src.d.name : ''; pk = /Archer/.test(nm) ? 'fx_p_arrow' : /Skel|Bone/.test(nm) ? 'fx_p_bone' : 'fx_p_rock'; solid = true; big = pk === 'fx_p_arrow' ? 6 : 4.4; if (pk !== 'fx_p_arrow') rot = t * 12 + p.x; }
      else if (p.big && p.pierce && (p.col === '#ffd9a0' || p.col === '#ff8b2b')) { pk = 'fx_slash'; fr = 0.3; big = 5; }
      else if (enemy && p.src && p.src.d && /Spider|Broodmother|Lurker/.test(p.src.d.name || '')) { pk = 'fx_p_web'; solid = true; rot = t * 6 + p.x; }
      else if (p.col === '#fff3b0' || p.col === '#ffe9a0') pk = 'fx_p_holy';
      else if (p.col === '#9fe0d0') pk = 'fx_p_spirit';
      else { pk = { fx_fire: 'fx_p_fire', fx_frost: 'fx_p_ice', fx_shock: 'fx_p_shock', fx_venom: 'fx_p_venom', fx_dark: 'fx_p_dark' }[fxKey(p.col)] || null; if (pk === 'fx_p_fire' || pk === 'fx_p_shock') fr = (Math.floor(t * 14 + p.x * 3) & 1) * 0.5; }
    }
    if (pk && fxDraw(pk, fr, X, Y, r * big * (p.big ? 0.8 : 1), rot, 1, null, solid)) { if (enemy) { ctx.strokeStyle = hexA('#ffffff', 0.45 + Math.sin(t * 20) * 0.3); ctx.lineWidth = DPR; ctx.beginPath(); ctx.arc(X, Y, r * 1.55, 0, 6.283); ctx.stroke(); } continue; }
    ctx.save(); ctx.translate(X, Y);
    if (blade) { ctx.rotate(p.col === '#cfe8c0' ? t * 26 + p.x : an); ctx.fillStyle = '#f1ead8'; ctx.beginPath(); ctx.moveTo(r * 2.4, 0); ctx.lineTo(-r * 1.2, -r * 0.6); ctx.lineTo(-r * 0.6, 0); ctx.lineTo(-r * 1.2, r * 0.6); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = DPR; ctx.stroke(); }
    else if (p.col === ELCOL.cold) { ctx.rotate(an); ctx.fillStyle = p.col; ctx.beginPath(); ctx.moveTo(r * 1.9, 0); ctx.lineTo(0, -r * 0.8); ctx.lineTo(-r * 1.3, 0); ctx.lineTo(0, r * 0.8); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(r * 1.2, 0); ctx.lineTo(0, -r * 0.3); ctx.lineTo(-r * 0.5, 0); ctx.lineTo(0, r * 0.3); ctx.closePath(); ctx.fill(); }
    else if (p.col === ELCOL.light) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, r * 0.7, 0, 6.283); ctx.fill(); ctx.strokeStyle = p.col; ctx.lineWidth = DPR * 1.5; ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = rnd(6.28); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 2, Math.sin(a) * r * 2); } ctx.stroke(); }
    else { const pu = 1 + Math.sin(t * 24 + p.y) * 0.12; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(0, 0, r * pu, 0, 6.283); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.arc(Math.cos(an) * r * 0.2, Math.sin(an) * r * 0.2, r * 0.5, 0, 6.283); ctx.fill(); }
    ctx.restore();
    // enemy shots keep their hard dark rim so they read against anything
    if (enemy) { ctx.strokeStyle = 'rgba(20,4,2,0.9)'; ctx.lineWidth = DPR * 2; ctx.beginPath(); ctx.arc(X, Y, r * 1.3, 0, 6.283); ctx.stroke(); ctx.strokeStyle = hexA('#ffffff', 0.5 + Math.sin(t * 20) * 0.3); ctx.lineWidth = DPR; ctx.beginPath(); ctx.arc(X, Y, r * 1.55, 0, 6.283); ctx.stroke(); }
  }
}
function flairFx(sx, sy, drawSpr, drawSprX) {
  const t = G.time;
  if (G.pl && G.mode === 'dungeon') {
    const pl = G.pl, ob = buffOn('orbit');
    if (ob) for (let i = 0; i < 6; i++) { const a = t * 7 + i * 1.047, X = sx(pl.x + Math.cos(a) * 1.7), Y = sy(pl.y + Math.sin(a) * 1.7 * 0.8) - TS * 0.25, r = TS * 0.1 * Math.min(1, ob.t * 2); ctx.save(); ctx.translate(X, Y); ctx.rotate(a + 1.57 + t * 20); ctx.fillStyle = '#f1ead8'; ctx.beginPath(); ctx.moveTo(r * 2.4, 0); ctx.lineTo(-r * 1.2, -r * 0.7); ctx.lineTo(-r * 0.5, 0); ctx.lineTo(-r * 1.2, r * 0.7); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#3a5a30'; ctx.lineWidth = DPR; ctx.stroke(); ctx.restore(); }
    for (const e of G.ens) if (!e.dead && e.markT > t && visAt(e.x, e.y)) { const X = sx(e.x), Y = sy(e.y) - TS * (0.95 * e.scale + 0.25) + Math.sin(t * 6) * TS * 0.04, r = TS * 0.16; ctx.strokeStyle = '#ff3a2a'; ctx.lineWidth = DPR * 2; ctx.beginPath(); ctx.moveTo(X, Y - r); ctx.lineTo(X + r, Y); ctx.lineTo(X, Y + r); ctx.lineTo(X - r, Y); ctx.closePath(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(X - r * 1.6, Y); ctx.lineTo(X + r * 1.6, Y); ctx.moveTo(X, Y - r * 1.6); ctx.lineTo(X, Y + r * 1.6); ctx.stroke(); }
    if (pl.souls > 0) for (let i = 0; i < pl.souls; i++) { const a = t * 2.2 + i * 6.283 / pl.souls; ctx.fillStyle = 'rgba(168,120,232,0.9)'; ctx.beginPath(); ctx.arc(sx(pl.x + Math.cos(a) * 0.6), sy(pl.y + Math.sin(a) * 0.3) - TS * 0.9, TS * 0.05, 0, 6.283); ctx.fill(); }
    if (pl.markArmed && G.st.pw.deathmark) { ctx.strokeStyle = 'rgba(255,58,42,0.8)'; ctx.lineWidth = DPR * 1.5; ctx.beginPath(); ctx.arc(sx(pl.x), sy(pl.y) - TS * 0.2, TS * 0.5, t * 5, t * 5 + 2); ctx.stroke(); }
  }
  for (const f of G.fx) {
    const k = f.t / f.dur, fx_ = f.follow && G.pl ? G.pl.x : f.x, fy_ = f.follow && G.pl ? G.pl.y : f.y;
    if (f.k === 'arc' && f.bas && strikeTrail(f, k, sx(fx_), sy(fy_) - TS * 0.2, f.r * TS * 0.88)) {}   // 3.15 B: a painted hero's basic swing: the weapon's own trail (04c-anim.js)
    else if (f.k === 'arc') { // a blade's wake: a crescent of light that thins as it sweeps
      const X = sx(fx_), Y = sy(fy_) - TS * 0.2, R = f.r * TS * 0.88, a0 = f.dir - f.arc / 2, hk = Math.min(1, k * 2.3), tk = Math.max(0, (k - 0.22) * 1.6), ah = a0 + f.arc * (hk * (2 - hk)), at = a0 + f.arc * Math.min(1, tk), mid = (ah + at) / 2, th = R * 0.26 * (1 - k * 0.6);
      if (ah - at > 0.02) {
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = hexA(f.col, 0.55 * (1 - k)); ctx.beginPath(); ctx.arc(X, Y, R, at, ah);
        if (f.arc > 5.5) ctx.arc(X, Y, R - th, ah, at, true); else ctx.arc(X - Math.cos(mid) * th * 0.9, Y - Math.sin(mid) * th * 0.9, R - th * 0.25, ah, at, true);
        ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = hexA('#ffffff', 0.9 * (1 - k)); ctx.lineWidth = Math.max(DPR, TS * 0.05); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(X, Y, R, Math.max(at, ah - 1.1), ah); ctx.stroke();
      }
      if (f.arc > 5.5 && f.follow && G.pl && G.pl.whirl > 0 && sightOn()) { const d = G.pl.spin || 0, w = R * 1.15; fxDraw('fx_slash', Math.min(0.6, k), X + Math.cos(d) * R * 0.5, Y + Math.sin(d) * R * 0.5, w, d, 0.85, [1, 0.9]); }   // 3.10.1: the painted crescent turns with the whirlwind
      if (f.arc < 5.5) { const w = R * 1.15, hgt = Math.min(2.3, Math.max(0.9, f.arc)) * R * 0.95; fxDraw('fx_slash', k, X + Math.cos(f.dir) * R * 0.5, Y + Math.sin(f.dir) * R * 0.5, w, f.dir, 0.95, [1, hgt / w]); }
    }
    else if (f.k === 'ring') {
      const X = sx(f.x), Y = sy(f.y), R = f.r * TS * (0.25 + 0.75 * (k * (2 - k)));
      ctx.beginPath(); ctx.arc(X, Y, R, 0, 6.283); ctx.fillStyle = hexA(f.col, 0.2 * (1 - k) * (1 - k)); ctx.fill(); ctx.strokeStyle = hexA(f.col, 0.95 * (1 - k)); ctx.lineWidth = TS * 0.2 * (1 - k) + DPR; ctx.stroke();
      ctx.strokeStyle = hexA('#ffffff', 0.5 * (1 - k)); ctx.lineWidth = DPR; ctx.beginPath(); ctx.arc(X, Y, R * 0.82, 0, 6.283); ctx.stroke();
      { const pk = fxKey(f.col); if (pk) fxDraw(pk, k, X, Y - TS * 0.15, f.r * TS * 2.5, f.x * 7, 1); }
      if (f.r > 1.4) { ctx.strokeStyle = hexA(f.col, 0.7 * (1 - k)); ctx.lineWidth = DPR * 1.5; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * 0.6283 + f.x; ctx.moveTo(X + Math.cos(a) * R * 1.02, Y + Math.sin(a) * R * 1.02); ctx.lineTo(X + Math.cos(a) * R * 1.14, Y + Math.sin(a) * R * 1.14); } ctx.stroke(); }
    }
    else if (f.k === 'part') { const s = Math.max(DPR * 2, TS * 0.1) * (1 - k * 0.5), X = sx(f.x), Y = sy(f.y) - TS * 0.2; if (S.pixel) { ctx.fillStyle = hexA(f.col, 1 - k); ctx.fillRect(X - s / 2, Y - s / 2, s, s); } else { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = hexA(f.col, 0.35 * (1 - k)); ctx.beginPath(); ctx.arc(X, Y, s * 1.3, 0, 6.283); ctx.fill(); ctx.fillStyle = hexA(f.col, 1 - k); ctx.beginPath(); ctx.arc(X, Y, s * 0.55, 0, 6.283); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; } }
    else if (f.k === 'bolt') { // lightning: a jagged core in a wider glow, re-forked many times a second
      const step = Math.floor(f.t / 0.045); if (f.js !== step) { f.js = step; f.j = []; for (let i = 0; i < f.pts.length - 1; i++) { const a = f.pts[i], b = f.pts[i + 1], seg = [[a[0], a[1]]], n = Math.max(3, Math.ceil(dist(a[0], a[1], b[0], b[1]) * 1.6)); for (let j = 1; j < n; j++) seg.push([a[0] + (b[0] - a[0]) * j / n + rnd(-0.22, 0.22), a[1] + (b[1] - a[1]) * j / n + rnd(-0.22, 0.22)]); seg.push([b[0], b[1]]); f.j.push(seg); if (n > 3) { const q = seg[rint(1, n - 1)], an = rnd(6.28); f.j.push([q, [q[0] + Math.cos(an) * 0.5, q[1] + Math.sin(an) * 0.5], [q[0] + Math.cos(an + 0.5) * 0.9, q[1] + Math.sin(an + 0.5) * 0.9]]); } } }
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalCompositeOperation = 'lighter';
      for (const pass of [[DPR * 10, 0.22, f.col], [DPR * 4, 0.8, f.col], [DPR * 1.5, 1, '#ffffff']]) { ctx.strokeStyle = hexA(pass[2], pass[1] * (1 - k)); ctx.lineWidth = pass[0]; ctx.beginPath(); for (const seg of f.j) { ctx.moveTo(sx(seg[0][0]), sy(seg[0][1]) - TS * 0.3); for (let j = 1; j < seg.length; j++) ctx.lineTo(sx(seg[j][0]), sy(seg[j][1]) - TS * 0.3); } ctx.stroke(); }
      ctx.globalCompositeOperation = 'source-over';
    }
    else if (f.k === 'die') { // the body buckles, tips over and sinks out of sight
      const img = k < 0.3 ? (artFor(f.d, 0, true) || hd(f.spr, f.pal, true)) : (artFor(f.d, 0) || hd(f.spr, f.pal)); POSE.r = (f.face < 0 ? 1 : -1) * 1.45 * Math.min(1, k * 1.5) * (GAIT[f.spr] === 'float' ? 0 : 1); POSE.sx = 1 + k * 0.25; POSE.sy = 1 - k * 0.45; POSE.lift = GAIT[f.spr] === 'float' ? k * 0.5 : 0; POSE.pose = 0;
      ctx.globalAlpha = k < 0.5 ? 1 : (1 - k) * 2; drawSprX(img, f.x, f.y + 0.22 * f.sc, f.sc, f.face < 0, 0, POSE); ctx.globalAlpha = 1;
    }
    else if (f.k === 'ghost') { ctx.globalAlpha = 0.45 * (1 - k); drawSpr((HERO_AN.on && HERO_AN.gw) || heroArt(1, true) || hd('hero', null, true), f.x, f.y + 0.22, 1, G.pl && G.pl.face < 0); ctx.globalAlpha = 1; }
    else if (f.k === 'impact' && fxDraw('fx_hit', k, sx(f.x), sy(f.y), f.r * TS * 3.4, f.x * 5 + f.y * 3, 1)) { /* painted */ }
    else if (f.k === 'impact') { const X = sx(f.x), Y = sy(f.y), R = f.r * TS; ctx.strokeStyle = hexA(f.col, 1 - k); ctx.lineWidth = Math.max(DPR, TS * 0.07 * (1 - k)); ctx.lineCap = 'round'; ctx.beginPath(); for (let i = 0; i < f.n; i++) { const a = i / f.n * 6.283 + f.x * 3; ctx.moveTo(X + Math.cos(a) * R * (0.25 + k * 0.5), Y + Math.sin(a) * R * (0.25 + k * 0.5)); ctx.lineTo(X + Math.cos(a) * R * (0.55 + k * 0.45), Y + Math.sin(a) * R * (0.55 + k * 0.45)); } ctx.stroke(); if (k < 0.5) { ctx.fillStyle = hexA('#ffffff', 0.8 * (1 - k * 2)); ctx.beginPath(); ctx.arc(X, Y, R * 0.28, 0, 6.283); ctx.fill(); } }
    else if (f.k === 'shock') { const X = sx(f.x), Y = sy(f.y), R = f.r * TS * (k * (2 - k)); ctx.strokeStyle = hexA(f.col, 0.8 * (1 - k)); ctx.lineWidth = TS * 0.3 * (1 - k) + DPR; ctx.beginPath(); ctx.ellipse(X, Y, R, R * 0.62, 0, 0, 6.283); ctx.stroke(); ctx.strokeStyle = hexA('#ffffff', 0.5 * (1 - k)); ctx.lineWidth = DPR; ctx.beginPath(); ctx.ellipse(X, Y, R * 0.7, R * 0.43, 0, 0, 6.283); ctx.stroke(); }
    else if (f.k === 'circle') { // a sigil on the floor that turns while it lasts
      const X = sx(fx_), Y = sy(fy_) + TS * 0.06, R = f.r * TS * Math.min(1, k * 5), a = (k < 0.2 ? k / 0.2 : k > 0.6 ? (1 - k) / 0.4 : 1) * 0.85;
      ctx.save(); ctx.translate(X, Y); ctx.scale(1, 0.5); ctx.rotate(t * 2.4 + f.r); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = hexA(f.col, a); ctx.lineWidth = DPR * 2;
      ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.283); ctx.stroke(); ctx.lineWidth = DPR; ctx.beginPath(); ctx.arc(0, 0, R * 0.74, 0, 6.283); ctx.stroke();
      const n = f.n || 5, stp = n > 4 && n % 2 ? 2 : 1; ctx.beginPath(); for (let i = 0; i <= n; i++) { const an = i * stp / n * 6.283; if (i) ctx.lineTo(Math.cos(an) * R * 0.74, Math.sin(an) * R * 0.74); else ctx.moveTo(R * 0.74, 0); } ctx.stroke();
      ctx.rotate(-t * 4.8); ctx.beginPath(); for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283; ctx.moveTo(Math.cos(an) * R * 0.8, Math.sin(an) * R * 0.8); ctx.lineTo(Math.cos(an) * R * 0.94, Math.sin(an) * R * 0.94); } ctx.stroke();
      ctx.fillStyle = hexA(f.col, a * 0.12); ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.283); ctx.fill(); ctx.restore(); ctx.globalCompositeOperation = 'source-over';
    }
    else if (f.k === 'pillar') { const X = sx(fx_), Y = sy(fy_), w = (f.w || 0.6) * TS * (1 - k * 0.6), h = TS * 5, a = (k < 0.15 ? k / 0.15 : 1 - k) * 0.7; ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, Y - h, 0, Y); g.addColorStop(0, hexA(f.col, 0)); g.addColorStop(1, hexA(f.col, a)); ctx.fillStyle = g; ctx.fillRect(X - w / 2, Y - h, w, h); ctx.fillStyle = hexA('#ffffff', a * 0.6); ctx.fillRect(X - w * 0.12, Y - h * 0.8, w * 0.24, h * 0.8); ctx.fillStyle = hexA(f.col, a * 0.6); ctx.beginPath(); ctx.ellipse(X, Y, w * 1.1, w * 0.45, 0, 0, 6.283); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
    else if (f.k === 'rays') { const X = sx(f.x), Y = sy(f.y), R = f.r * TS * Math.min(1, k * 3), a = (1 - k) * 0.5; ctx.save(); ctx.translate(X, Y); ctx.rotate(t * 0.9); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = hexA(f.col, a); for (let i = 0; i < 9; i++) { ctx.rotate(0.698); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(R, -R * 0.07); ctx.lineTo(R, R * 0.07); ctx.closePath(); ctx.fill(); } ctx.restore(); ctx.globalCompositeOperation = 'source-over'; }
  }
  // particles: solid bits first, then everything that glows
  const u = Math.max(DPR * 2, TS * 0.09), pl = G.pl;
  for (const p of FL.p) {
    if (p.k !== 'shard' && p.k !== 'drop' && p.k !== 'smoke') continue;
    const k = p.t / p.dur, X = sx(p.x), Y = sy(p.y) - p.z * TS;
    if (p.k === 'smoke') { ctx.fillStyle = hexA(p.col, 0.3 * (1 - k)); ctx.beginPath(); ctx.arc(X, Y, u * p.s * (1.5 + k * 3), 0, 6.283); ctx.fill(); }
    else if (p.k === 'drop') { ctx.fillStyle = hexA(p.col, k > 0.7 ? (1 - k) / 0.3 : 1); ctx.beginPath(); ctx.arc(X, Y, u * 0.55 * p.s, 0, 6.283); ctx.fill(); }
    else { const s = u * 1.1 * p.s; ctx.save(); ctx.translate(X, Y); ctx.rotate(p.rot); ctx.fillStyle = hexA(p.col, k > 0.75 ? (1 - k) / 0.25 : 1); ctx.beginPath(); ctx.moveTo(-s * 0.6, -s * 0.4); ctx.lineTo(s * 0.7, -s * 0.15); ctx.lineTo(s * 0.1, s * 0.6); ctx.closePath(); ctx.fill(); ctx.restore(); }
  }
  ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const p of FL.p) {
    if (p.k === 'shard' || p.k === 'drop' || p.k === 'smoke') continue;
    const k = p.t / p.dur, X = sx(p.x), Y = sy(p.y) - p.z * TS;
    if (p.k === 'spark') { ctx.strokeStyle = hexA(p.col, 1 - k); ctx.lineWidth = Math.max(DPR, u * 0.45 * p.s); ctx.beginPath(); ctx.moveTo(X, Y); ctx.lineTo(X - p.vx * TS * 0.035, Y - p.vy * TS * 0.035); ctx.stroke(); }
    else if (p.k === 'ember') { const s = u * p.s * (1 - k * 0.6) * (0.8 + Math.sin(p.t * 40 + p.rot) * 0.3); ctx.fillStyle = hexA(p.col, 1 - k); ctx.fillRect(X - s / 2 + Math.sin(p.t * 9 + p.rot) * u * 0.6, Y - s / 2, s, s); }
    else if (p.k === 'mote') { const s = u * 0.8 * p.s * (1 - k * 0.5); ctx.fillStyle = hexA(p.col, Math.sin(k * 3.14)); ctx.beginPath(); ctx.arc(X + Math.sin(p.t * 6 + p.rot) * u, Y, s * 0.6, 0, 6.283); ctx.fill(); }
    else if (p.k === 'star') { const s = u * 1.6 * p.s * Math.sin(k * 3.14); ctx.fillStyle = hexA(p.col, 0.95); ctx.fillRect(X - s, Y - s * 0.16, s * 2, s * 0.32); ctx.fillRect(X - s * 0.16, Y - s, s * 0.32, s * 2); }
    else if (p.k === 'zip' && pl) { const e1 = k * k, e0 = Math.max(0, k - 0.25) * Math.max(0, k - 0.25), tx = pl.x, ty = pl.y - 0.3, x1 = p.x + (tx - p.x) * e1, y1 = p.y + (ty - p.y) * e1 - Math.sin(k * 3.14) * 0.4, x0 = p.x + (tx - p.x) * e0, y0 = p.y + (ty - p.y) * e0 - Math.sin(Math.max(0, k - 0.25) * 3.14) * 0.4; ctx.strokeStyle = hexA(p.col, 0.9); ctx.lineWidth = u * 0.6 * p.s; ctx.beginPath(); ctx.moveTo(sx(x0), sy(y0)); ctx.lineTo(sx(x1), sy(y1)); ctx.stroke(); }
  }
  ctx.globalCompositeOperation = 'source-over';
}
// drawn over the lit scene: floor-arrival iris and brief colour flashes
/* ---- boss entrances: the fight holds its breath, the view swings to the boss, it roars, and its name is struck across the screen ---- */
let UI_BANNER = null;
const BOSS_TITLE = { 'The Bone King': 'Warden of the Crypt', 'Broodmother': 'Queen of the Gnawed Caverns', 'The Frost Lich': 'Master of the Frozen Vault', 'The Pit Lord': 'Tyrant of the Hellforge', 'Ysolde, the Last Lantern': 'Keeper of the First Flame' };
// called at the top of the world update. Returns true while the world should stand still.
function flairIntro(dt) {
  const b = G.boss;
  if (!FL.intro && b && b.aggro && !b.dead && !b._intro) { b._intro = 1; trophyAsk(b); const bs = bossShown(b); if (juicy() && G.pl && !G.pl.dead && dist(G.pl.x, G.pl.y, b.x, b.y) < 9) { const bn = $('banner'); if (bn) bn.classList.remove('show'); } if (juicy() && G.pl && !G.pl.dead && dist(G.pl.x, G.pl.y, b.x, b.y) < 9) FL.intro = { e: b, t: 0, dur: 2.3, roar: false, name: bs.name, sub: bs.title || (b.name.slice(0, 8) === 'Guardian' ? 'It will not let you pass' : (CHAPTERS[Math.min(4, Math.floor((G.floor - 1) / 5))] || CHAPTERS[4]).name) }; bossMeet(b, FL.intro); }   // 3.10: the meeting is counted, and a line chosen, whether or not the entrance plays
  const I = FL.intro; if (!I) return false;
  I.t += dt; if (I.t >= I.dur || I.e.dead || !G.pl || G.pl.dead) { FL.intro = null; if (bannerQ) { const q = bannerQ; bannerQ = null; banner(q[0], q[1]); } return false; }
  if (!I.roar && I.t > 0.55) { I.roar = true; I.e.castAt = G.time; I.e.face = G.pl.x < I.e.x ? -1 : 1; G.shake = 0.5; sfx('growl'); kick(Math.atan2(G.pl.y - I.e.y, G.pl.x - I.e.x), 0.25); fxPush({ k: 'shock', x: I.e.x, y: I.e.y, r: 3.2, col: ELCOL[I.e.el] || '#ffd9a0', dur: 0.6 }); light(I.e.x, I.e.y, 6, ELCOL[I.e.el] || '#ffd9a0', 0.7); }
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 1.4);
  for (const f of G.fx) f.t += dt; G.fx = G.fx.filter(f => f.t < f.dur);
  return true;
}
// how far the view has swung from the hero (0) to the boss (1)
function introPan() { const I = FL.intro; if (!I) return 0; const a = Math.min(1, I.t / 0.45), z = Math.min(1, (I.dur - I.t) / 0.4), k = Math.min(a, z); return k * k * (3 - 2 * k) * 0.72; }
function flairIntroDraw() {
  const I = FL.intro; if (!I) return;
  const a = Math.min(1, I.t / 0.3), z = Math.min(1, (I.dur - I.t) / 0.3), k = Math.min(a, z), bar = Math.round(VH * 0.09 * k);
  ctx.fillStyle = '#050303'; ctx.fillRect(0, 0, VW, bar + safeTop * k); ctx.fillRect(0, VH - bar, VW, bar);
  const s = Math.min(1, Math.max(0, (I.t - 0.5) / 0.22)), o = Math.min(1, (I.dur - I.t) / 0.3); if (s <= 0) return;
  const W = Math.min(VW * 0.94, 460 * DPR), H = W * 0.3, cx = VW / 2, cy = Math.round(VH * 0.635), sc = 1 + (1 - s) * (1 - s) * 0.5;
  ctx.save(); ctx.globalAlpha = s * o; ctx.translate(cx, cy); ctx.scale(sc, sc);
  if (UI_BANNER && !S.pixel) { ctx.imageSmoothingEnabled = true; ctx.drawImage(UI_BANNER, -W / 2, -H / 2, W, H); ctx.imageSmoothingEnabled = false; }
  else { const g = ctx.createLinearGradient(-W / 2, 0, W / 2, 0); g.addColorStop(0, 'rgba(8,5,4,0)'); g.addColorStop(0.2, 'rgba(8,5,4,0.86)'); g.addColorStop(0.8, 'rgba(8,5,4,0.86)'); g.addColorStop(1, 'rgba(8,5,4,0)'); ctx.fillStyle = g; ctx.fillRect(-W / 2, -H * 0.36, W, H * 0.72); }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const pb = UI_BANNER && !S.pixel; let fs = Math.round(H * (pb ? 0.2 : 0.3)); ctx.font = `400 ${fs}px "Pirata One", Georgia, serif`; const nm = I.name || I.e.name, mw = W * 0.6, tw = ctx.measureText(nm).width; if (tw > mw) { fs = Math.floor(fs * mw / tw); ctx.font = `400 ${fs}px "Pirata One", Georgia, serif`; }
  ctx.fillStyle = 'rgba(0,0,0,0.85)'; const ny = pb ? H * 0.01 : -H * 0.07; ctx.fillText(nm, DPR, ny + DPR * 2); ctx.fillStyle = '#f3d28a'; ctx.fillText(nm, 0, ny);
  ctx.font = `500 ${Math.round(H * (pb ? 0.085 : 0.115))}px ${FB}`; ctx.fillStyle = '#cbbfa8'; ctx.fillText(I.sub, 0, pb ? H * 0.185 : H * 0.17);
  bossLineDraw(I, W, H, pb, o);   // 3.10: what he says, under the plate
  ctx.restore(); ctx.textBaseline = 'alphabetic';
}
function flairOverlay() {
  if (sightSX) for (const f of G.fx) if (f.k === 'trophy') trophyRise(f, sightSX, sightSY);   // 3.10.1: over the light, so the kill's burst does not hide it
  flairIntroDraw();
  if (FL.flash > 0.01) { ctx.fillStyle = hexA(FL.flashCol, Math.min(0.6, FL.flash)); ctx.fillRect(0, 0, VW, VH); }
  if (FL.iris > 0) { const k = FL.iris, e = 1 - (1 - k) * (1 - k), R = Math.hypot(VW, VH) * 0.6 * e; ctx.fillStyle = '#060404'; ctx.beginPath(); ctx.rect(0, 0, VW, VH); ctx.arc(heroSX, heroSY - TS * 0.3, Math.max(1, R), 0, 6.283, true); ctx.fill('evenodd'); ctx.strokeStyle = 'rgba(226,98,43,' + (0.7 * (1 - k)).toFixed(2) + ')'; ctx.lineWidth = DPR * 3; ctx.beginPath(); ctx.arc(heroSX, heroSY - TS * 0.3, Math.max(1, R), 0, 6.283); ctx.stroke(); }
}
// a weapon's after-images through a swing, and the glint at the end of it
function flairWeaponTrail(pl, img, size, half, b) {
  const k = Math.min(1, pl.swing.t / pl.swing.dur); if (b.proj) return;
  for (let i = 2; i >= 1; i--) { const kk = Math.max(0, k - i * 0.09); ctx.save(); ctx.rotate(pl.dir + (Math.min(1, kk * 1.7) * 2 - 1) * half + 0.785); ctx.globalAlpha = 0.28 / i; ctx.drawImage(img, Math.round(-size * 0.16), Math.round(-size * 0.84), size, size); ctx.restore(); }
  ctx.globalAlpha = 1;
}
// the life and mana globes: a surface that rolls, with bubbles rising through it
function flairOrb(x, y, r, frac, c1) {
  const t = G.time, top = y + r - r * 2 * clamp(frac, 0, 1); if (frac <= 0.01) return;
  ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.beginPath(); ctx.moveTo(x - r, top);
  for (let i = 0; i <= 8; i++) { const px = x - r + i / 8 * r * 2; ctx.lineTo(px, top + Math.sin(t * 3 + i * 0.9 + x) * DPR * 1.6); }
  ctx.lineTo(x + r, top + DPR * 4); ctx.lineTo(x - r, top + DPR * 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  for (let i = 0; i < 3; i++) { const ph = (t * (0.35 + i * 0.11) + i * 0.37 + x * 0.01) % 1, by = y + r - ph * r * 2 * frac, bx = x + Math.sin(i * 2.1 + t * 1.3) * r * 0.5; if (by > top + DPR * 2) { ctx.beginPath(); ctx.arc(bx, by, DPR * (1 + i * 0.5), 0, 6.283); ctx.fill(); } }
}

// a wall torch: three tongues of flame that lean and gutter
function flairTorch(X, Y, u, t) {
  const fl = 0.85 + Math.sin(t * 11) * 0.1 + Math.sin(t * 27) * 0.06;
  for (const L of [['#e2521b', 1], ['#ff9a2a', 0.66], ['#ffe9a0', 0.34]]) {
    const w = u * 1.25 * L[1], h = u * 3.4 * L[1] * fl, tip = Math.sin(t * 6 + L[1] * 4) * u * 0.5;
    ctx.fillStyle = L[0]; ctx.beginPath(); ctx.moveTo(X - w, Y); ctx.quadraticCurveTo(X - w * 1.3, Y - h * 0.45, X + tip, Y - h); ctx.quadraticCurveTo(X + w * 1.3, Y - h * 0.45, X + w, Y); ctx.closePath(); ctx.fill();
  }
}

/* ---- the hero as they stand right now: painted body tinted by helm, chest and boots, with the real weapon, off-hand and amulet ---- */
const dollCache = {};
function heroDollURL() {
  if (!P) return null;
  const E = P.equip, sig = P.origin + '|' + SLOTS.map(sl => E[sl] ? E[sl].base + E[sl].rar + ':' + gearTier(E[sl]) + (sl === 'weapon' || sl === 'offhand' ? itemTier(E[sl]) + '.' + E[sl].ilvl : sl === 'amulet' ? E[sl].ilvl : '') : '-').join(',') + '|' + (S.pixel ? 'p' : 'a') + '|' + ['', '_l', '_h'].map(q => ART['hero_' + P.origin + q] && ART['hero_' + P.origin + q].ok ? 1 : 0).join('');
  if (dollCache[sig]) return dollCache[sig];
  const Z = 264, c = document.createElement('canvas'); c.width = c.height = Z; const x = c.getContext('2d');
  const best = Math.max(0, ...SLOTS.map(sl => E[sl] ? E[sl].rar : 0)), glow = best >= 3 ? RAR[best].col : '#e2622b';
  let g = x.createRadialGradient(Z / 2, Z * 0.62, 0, Z / 2, Z * 0.62, Z * 0.6); g.addColorStop(0, hexA(glow, best >= 3 ? 0.42 : 0.2)); g.addColorStop(1, hexA(glow, 0)); x.fillStyle = g; x.fillRect(0, 0, Z, Z);
  x.fillStyle = 'rgba(0,0,0,0.45)'; x.beginPath(); x.ellipse(Z / 2, Z * 0.93, Z * 0.26, Z * 0.045, 0, 0, 6.283); x.fill();
  const body = heroArt(0), icon = it => { if (!it) return null; const ic = BASES[it.base].icon === 'chest' ? 'chest_i' : BASES[it.base].icon; return pic(itemKey(it)) || hd(ic, { g: RAR[it.rar].col }); };
  const rim = (img, dx, dy, w, col) => { if (col) { x.shadowColor = col; x.shadowBlur = 14; } x.drawImage(img, dx, dy, w, w); x.shadowBlur = 0; };
  if (body) { x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(body, Z * 0.06, Z * 0.06, Z * 0.88, Z * 0.88); }
  else { x.imageSmoothingEnabled = false; x.drawImage(hd('hero', heroPal()), Z * 0.2, Z * 0.26, Z * 0.6, Z * 0.6); }
  x.imageSmoothingEnabled = !!body;
  const am = icon(E.amulet); if (am) rim(am, Z * 0.44, Z * 0.3, Z * 0.15, E.amulet.rar >= 2 ? RAR[E.amulet.rar].col : null);
  const oh = icon(E.offhand); if (oh) rim(oh, Z * 0.14, Z * 0.44, Z * 0.36, E.offhand.rar >= 2 ? RAR[E.offhand.rar].col : null);
  const w = icon(E.weapon); if (w) { const size = Z * 0.5 * wpnLen(E.weapon); x.save(); x.translate(Z * 0.64, Z * 0.61); x.rotate(-0.18); if (E.weapon.rar >= 2) { x.shadowColor = RAR[E.weapon.rar].col; x.shadowBlur = 16; } x.drawImage(w, -size * 0.16, -size * 0.84, size, size); x.restore(); x.shadowBlur = 0; }
  for (const [sl, px, py] of [['ring1', 0.72, 0.6], ['ring2', 0.3, 0.62]]) if (E[sl]) { x.fillStyle = RAR[E[sl].rar].col; x.shadowColor = RAR[E[sl].rar].col; x.shadowBlur = 8; x.beginPath(); x.arc(Z * px, Z * py, Z * 0.014, 0, 6.283); x.fill(); x.shadowBlur = 0; }
  const keys = Object.keys(dollCache); if (keys.length > 12) delete dollCache[keys[0]];
  try { return dollCache[sig] = c.toDataURL(); } catch (e) { return null; }
}
function heroDollHTML(big) {
  const u = heroDollURL(); if (!u) return '';
  const E = P.equip, worn = SLOTS.filter(sl => E[sl]).length;
  return `<div class="doll${big ? ' big' : ''}"><img src="${u}" alt="Your ${ORIGINS[P.origin].name} in the gear they are wearing"><div><b>${ORIGINS[P.origin].name}</b><small>Level ${P.level}</small><small>${worn} of ${SLOTS.length} slots filled</small></div></div>`;
}

/* ---- 3.7 Place: dressed rooms ---- */
// flat things on the floor, drawn under everything that stands or warns: hazards, telegraphs, loot and actors all come later
function flairDressG(m, sx, sy, seenAt, lit) {
  if (!m.dressG || S.pixel) return; const pad = TS * 2; ctx.imageSmoothingEnabled = true;
  for (const g of m.dressG) {
    const cx = g.web ? g.x + 0.5 : g.x, cy = g.web ? g.y + 0.5 : g.y; if (!seenAt(cx, cy)) continue;
    const X = sx(g.x), Y = sy(g.y); if (X < -pad || Y < -pad || X > VW + pad || Y > VH + pad) continue;
    const img = pic(g.k); if (!img) continue;
    ctx.globalAlpha = lit(cx, cy) ? 0.85 : 0.33;
    if (g.web) { const s = TS * 1.2; ctx.save(); ctx.translate(X + (g.fx ? TS : 0), Y + (g.fy ? TS : 0)); ctx.scale(g.fx ? -1 : 1, g.fy ? -1 : 1); ctx.drawImage(img, -TS * 0.03, -TS * 0.03, s, s); ctx.restore(); continue; }
    const s = TS * (DRESS_G[g.k] || 1.3) * (g.sc || 1); ctx.save(); ctx.translate(X, Y); ctx.rotate((g.rot || 0) * Math.PI / 2); if (g.fx) ctx.scale(-1, 1); ctx.drawImage(img, -s / 2, -s / 2, s, s); ctx.restore();
  }
  ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false;
  sceneChains(m, sx, sy, seenAt);   // 3.10
}
// how big each floor piece is drawn, in tiles
const DRESS_G = { g_runner: 2.6, g_runes: 2.4, g_rug: 1.9, g_grate: 0.95, g_bones: 1.2, g_cracks: 1.2, g_puddle: 1.25, g_straw: 1.2, g_ice: 1.45, g_snow: 1.45, g_lava: 1.45, g_rift: 1.45, g_scorch: 1.35, g_moss: 1.3, g_stain: 1.3, q_hatch: 2.2 };
const dressDk = {};
// one standing piece, sorted in with the actors. Anything that matters standing just above it (the hero, a monster, loot, a trap, a warning ring) shows through it.
function flairDressS(d, drawSpr, shadow, lit) {
  if (d.stand || d.body) return sceneDrawS(d, drawSpr, shadow, lit);   // 3.10: a scene's dead and standing dead
  if (d.broke && !S.pixel) return rubbleDraw(d, drawSpr, shadow);   // 3.14
  const img = pic(d.k); if (!img) return; const D = DRESS[d.k] || {}, sc = d.sc || (D.tall ? 1.55 : D.s || 0.95), hx = 0.5 * sc, top = d.y - 1.3 * sc;
  const hit = (x, y, r) => Math.abs(x - d.x) < hx + r && y < d.y - 0.05 + r && y > top - r;
  const hide = (G.pl && hit(G.pl.x, G.pl.y, 0.2)) || G.items.some(g => hit(g.x, g.y, 0.1)) || G.ens.some(e => !e.dead && hit(e.x, e.y, e.r)) || G.haz.some(h => hit(h.x, h.y, 0.3)) || G.zones.some(z => hit(z.x, z.y, z.r || 0.5)) || G.props.some(p => p.k !== 'trace' && hit(p.x, p.y, 0.2));
  shadow(d.x, d.y + 0.1, 0.3 * sc); ctx.globalAlpha = hide ? 0.4 : 1; drawSpr(img, d.x, d.y + 0.25, sc, d.fl);
  if (!lit(d.x, d.y)) { let k = dressDk[d.k]; if (!k) { k = dressDk[d.k] = document.createElement('canvas'); k.width = k.height = img.width; k.art = img.art; const x = k.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#080606'; x.fillRect(0, 0, k.width, k.height); } ctx.globalAlpha = (hide ? 0.4 : 1) * 0.62; drawSpr(k, d.x, d.y + 0.25, sc, d.fl); }
  if (d.dead) { ctx.globalAlpha = (hide ? 0.4 : 1) * (d.dka || 0.72); drawSpr(sceneDark(img), d.x, d.y + 0.25, sc, d.fl); }   // 3.10: gone out (3.12: a vessel the bellows turned over, at 50%)
  if (d.flame) { ctx.globalAlpha = hide ? 0.4 : 1; if (presSX) drawFlame(presSX(d.x), presSY(d.y) - TS * 0.55 * sc, TS * 0.5, G.time); }
  ctx.globalAlpha = 1;
}
/* ---- 3.7 Place: painted scenes (the camp, the zone cards) are files of their own beside the page, loaded when wanted, never read back as pixels ---- */
const SCENES = {};
function sceneLoad(name, cb) {
  const M = typeof SCENE_SRC !== 'undefined' && SCENE_SRC[name]; if (S.pixel || !M) { if (cb) cb(null); return; }
  let sc = SCENES[name];
  if (!sc) {
    sc = SCENES[name] = { ok: false, url: M.src, w: M.w, h: M.h, cbs: [], im: new Image() };
    const fire = v => { const q = sc.cbs; sc.cbs = []; for (const f of q) f(v); };
    sc.im.onload = () => { const go = () => { if (SCENES[name] !== sc) return; sc.ok = true; fire(S.pixel ? null : sc); }; if (sc.im.decode) sc.im.decode().then(go, go); else go(); };
    sc.im.onerror = () => { if (SCENES[name] === sc) delete SCENES[name]; fire(null); };   // gone or offline: the plain look stays, and the next call tries again
    sc.im.src = M.src;
  }
  if (sc.ok) { if (cb) cb(S.pixel ? null : sc); } else if (cb) sc.cbs.push(cb);
}
function sceneDrop(name) { const sc = SCENES[name]; if (!sc) return; sc.im.onload = sc.im.onerror = null; sc.im.src = ''; delete SCENES[name]; }
// the camp painting: once it is in, the camp tab becomes the place (body.camped); pixel mode or no file keeps the old tab
function campScene() {
  const on = () => { const c = !S.pixel && !!(SCENES.camp && SCENES.camp.ok); if (c) document.documentElement.style.setProperty('--camp', 'url(' + SCENES.camp.url + ')'); if (document.body.classList.contains('camped') !== c) { document.body.classList.toggle('camped', c); if (typeof renderPanel === 'function' && UI.tab === 'camp') renderPanel(); } };
  on(); if (!S.pixel && !(SCENES.camp && SCENES.camp.ok)) sceneLoad('camp', on);
}
// zone arrival card: a painted vista and the zone's name on its first floor or first visit. Shown only if the picture is ready within 350 ms; otherwise the plain banner, never a wait.
function zoneCard(zi, name, sub) {
  const t0 = performance.now(), mp = G.map; let done = false; G.zcPend = true;   // 3.14: a card may be on its way (the bell's choice waits for it)
  const fall = () => { if (done) return; done = true; G.zcPend = false; banner(name, sub); }, to = setTimeout(fall, 350);
  sceneLoad('zone' + zi, sc => { if (done) return; clearTimeout(to); if (!sc || performance.now() - t0 > 380 || G.map !== mp || G.mode !== 'dungeon' || G.paused || FL.card) { fall(); return; } done = true; G.zcPend = false; zoneShow(sc, zi, name, sub); });
}
function zoneShow(sc, zi, name, sub) {
  const el = $('zcard'); el.querySelector('img').src = sc.url; el.querySelector('b').textContent = name; el.querySelector('i').textContent = sub || '';
  el.hidden = false; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  FL.card = { t: 0, dur: 2.4, z: zi }; clearTimeout(FL.cardT); FL.cardT = setTimeout(zoneHide, 4000);   // the world's clock ends it; this is only a safety net
  P.zc = (P.zc | 0) | (1 << zi); saveLocal();
}
function zoneHide() { clearTimeout(FL.cardT); FL.card = null; const el = $('zcard'); if (!el || el.hidden) return; el.classList.remove('show'); setTimeout(() => { if (!FL.card) el.hidden = true; }, 280); }
// called at the top of the world update: true while a zone card holds the world still (nothing moves, nothing can hurt the hero)
function zoneHold(dt) { const c = FL.card; if (!c) return false; c.t += dt; if (c.t >= c.dur) { zoneHide(); return false; } return true; }
/* ---- 3.8 Reward: emblems, faces and trophies live in lazy atlas files under scene/ (one picture, a grid of cells, shown with a CSS background position) ---- */
// one cell of a lazy atlas as an inline picture, or '' (pixel mode, no such atlas or key, or the file is not in yet: then it is asked for and the open screen is drawn again when it lands)
function atlasHas(a, k) { const M = typeof SCENE_SRC !== 'undefined' && SCENE_SRC[a]; return !!(M && M.keys && k in M.keys); }
function atlasPic(a, k, px, cls) {
  if (S.pixel || !atlasHas(a, k)) return '';
  const sc = SCENES[a]; if (!sc || !sc.ok) { atlasAsk(a); return ''; }
  const M = SCENE_SRC[a], i = M.keys[k], cols = M.cols, rows = Math.round(M.h / M.cell), c = i % cols, r = Math.floor(i / cols);
  const sz = px ? `width:${px}px;height:${px}px;` : '';
  return `<i class="apic ${cls || ''}" style="${sz}background-image:url(${sc.url});background-size:${cols * 100}% ${rows * 100}%;background-position:${cols > 1 ? c / (cols - 1) * 100 : 0}% ${rows > 1 ? r / (rows - 1) * 100 : 0}%"></i>`;
}
// ask for an atlas at most once every 20 s (an offline phone must not start a request on every redraw); when it lands, draw the open screen once more
const atlasAskT = {};
function atlasAsk(a) {
  const now = Date.now(); if (atlasAskT[a] && now - atlasAskT[a] < 20000) return; atlasAskT[a] = now;
  sceneLoad(a, sc => { if (!sc) return; setTimeout(rewardRedraw, 30); });
}
let rewardRT = 0;
function rewardRedraw() {
  clearTimeout(rewardRT); rewardRT = setTimeout(() => { try {
    if (UI.modal && !(UI.modal.kind === 'boon' && UI.boon && UI.boon.took)) renderModal();
    renderPanel(); if (UI.sheet && $('panel').hidden) renderSheet();
  } catch (e) { /* cosmetic */ } }, 10);
}
// emblems and faces are wanted on every floor and at camp; the death painting only in the dungeon
// 3.10.1: one cell of a lazy atlas drawn on the game canvas (the same cell maths as atlasPic); false while the file is not in (it is asked for at most every 20 s)
function atlasDraw(a, k, x, y, size) {
  if (S.pixel || !atlasHas(a, k)) return false;
  const sc = SCENES[a]; if (!sc || !sc.ok) { const now = Date.now(); if (!atlasAskT[a] || now - atlasAskT[a] > 20000) { atlasAskT[a] = now; sceneLoad(a); } return false; }
  const M = SCENE_SRC[a], i = M.keys[k], C = M.cell, cols = M.cols; ctx.imageSmoothingEnabled = true; ctx.drawImage(sc.im, (i % cols) * C, Math.floor(i / cols) * C, C, C, x, y, size, size); ctx.imageSmoothingEnabled = false; return true;
}
function rewardPreload(dungeon) { if (S.pixel) return; sceneLoad('icons'); sceneLoad('faces'); if (dungeon) sceneLoad('death'); }
function rewardDropCamp() { for (const n of ['death', 'end', 'end_kindle', 'end_carry', 'end_keep']) sceneDrop(n); }
function relicPic(power, px, cls) { return atlasPic('icons', 'r_' + power, px, cls) || (typeof relicClass === 'function' && LEGEND_BY_POWER[power] ? atlasPic('icons', 'cx_' + relicClass(power), px, cls) : ''); }
function boonPic(o, px) {
  if (o.t === 'skill') { const s = skillPic(o.id, 'bpic'); return s ? s.replace('<img ', `<img style="width:${px}px;height:${px}px" `) : ''; }
  if (o.t === 'power') return relicPic(o.id, px, 'bpic');
  return atlasPic('icons', 'b_' + o.id, px, 'bpic') || atlasPic('icons', 'b_ember', px, 'bpic');
}
function setPic(id, px) { return atlasPic('icons', 'st_' + id, px, 'spic'); }
function facePic(id, px, cls) { return id ? atlasPic('faces', 'f_' + id, px, 'face ' + (cls || '')) : ''; }
