/* ============ RENDER ============ */
let cv, ctx, VW = 0, VH = 0, DPR = 1, TS = 32, TSB = 32, TSC = 32, camZ = 0, camT = 0, safeTop = 0;
// 2.9: the view sits about 30% closer than it used to and pulls back to the old distance for a boss
const CAM_NEAR = 1.3, FB = '"PT Sans", "Trebuchet MS", sans-serif';
const sprCache = {}, tileCache = {};
function sprite(name, pal, white) {
  const key = name + '|' + (pal ? Object.keys(pal).map(k => k + pal[k]).join('') : '') + (white ? 'W' : '');
  if (sprCache[key]) return sprCache[key];
  const c = document.createElement('canvas'); c.width = c.height = 8;
  const x = c.getContext('2d'), rows = SPR[name].split('/');
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
    const ch = rows[j][i]; if (!ch || ch === '.') continue;
    x.fillStyle = white ? '#ffffff' : (pal && pal[ch]) || BASEPAL[ch] || '#ff00ff'; x.fillRect(i, j, 1, 1);
  }
  return sprCache[key] = c;
}
const hdCache = {};
function shadeHex(hex, f) { const n = parseInt(hex.slice(1, 7), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255; if (f > 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; } else { r *= 1 + f; g *= 1 + f; b *= 1 + f; } return `rgb(${r | 0},${g | 0},${b | 0})`; }
// 8x8 art smoothed to 16x16 (EPX), shaded and outlined, with an optional second frame
function hd(name, pal, white, frame) {
  const fr = frame && SPR2[name] ? 1 : 0;
  const key = name + '|' + (pal ? Object.keys(pal).map(k => k + pal[k]).join('') : '') + (white ? 'W' : '') + fr;
  if (hdCache[key]) return hdCache[key];
  let rows = SPR[name].split('/'); if (fr) { rows = rows.slice(); const alt = SPR2[name]; for (const k in alt) rows[+k] = alt[k]; }
  const g = (i, j) => (i < 0 || j < 0 || i > 7 || j > 7) ? '.' : rows[j][i];
  const big = []; for (let j = 0; j < 18; j++) big.push(new Array(18).fill('.'));
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
    const p0 = g(i, j), A = g(i, j - 1), B = g(i + 1, j), C = g(i - 1, j), D = g(i, j + 1);
    let p1 = p0, p2 = p0, p3 = p0, p4 = p0;
    if (C === A && C !== D && A !== B) p1 = A; if (A === B && A !== C && B !== D) p2 = B; if (D === C && D !== B && C !== A) p3 = C; if (B === D && B !== A && D !== C) p4 = D;
    big[2 * j + 1][2 * i + 1] = p1; big[2 * j + 1][2 * i + 2] = p2; big[2 * j + 2][2 * i + 1] = p3; big[2 * j + 2][2 * i + 2] = p4;
  }
  const c = document.createElement('canvas'); c.width = c.height = 18; const x = c.getContext('2d');
  for (let j = 0; j < 18; j++) for (let i = 0; i < 18; i++) {
    const ch = big[j][i];
    if (ch === '.') { if (!white && ((j > 0 && big[j - 1][i] !== '.') || (j < 17 && big[j + 1][i] !== '.') || (i > 0 && big[j][i - 1] !== '.') || (i < 17 && big[j][i + 1] !== '.'))) { x.fillStyle = '#120c0a'; x.fillRect(i, j, 1, 1); } continue; }
    if (white) x.fillStyle = '#ffffff';
    else { const base = (pal && pal[ch]) || BASEPAL[ch] || '#ff00ff'; x.fillStyle = big[j - 1][i] === '.' ? shadeHex(base, 0.18) : big[j + 1][i] === '.' ? shadeHex(base, -0.26) : base; }
    x.fillRect(i, j, 1, 1);
  }
  return hdCache[key] = c;
}
const urlCache = {};
function iconURL(name, pal) {
  const key = name + '|' + (pal ? JSON.stringify(pal) : '');
  if (urlCache[key]) return urlCache[key];
  const s = hd(name, pal), c = document.createElement('canvas'); c.width = c.height = 36;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(s, 0, 0, 36, 36);
  return urlCache[key] = c.toDataURL();
}
function gearCol(it) { if (!it) return null; if (it.rar === 4) return ['#3fae62', '#256b3c']; if (it.rar === 3) return ['#e0822e', '#8f4a16']; for (const m of GEAR_MAT) if (it.ilvl < m[0]) return [m[1], m[2]]; return null; }
// The hero wears what is equipped: helm colors the head, chest the body, boots the legs. The origin's color stays on the shoulders.
function heroPal() {
  const o = ORIGINS[(P && P.origin) || 'warrior']; if (!P || !P.equip) return o.pal;
  const he = gearCol(P.equip.helm), ch = gearCol(P.equip.chest), bo = gearCol(P.equip.boots), pal = { h: he ? he[0] : o.pal.h, b: ch ? ch[0] : o.pal.b, c: o.pal.c };
  if (bo) pal.l = bo[1];
  return pal;
}
let heroSX = 0, heroSY = 0;
function tilesFor(theme) {
  const ti = Math.max(0, THEMES.indexOf(theme)), ok = k => ART[k] && ART[k].ok, art = !S.pixel && ok('t' + ti + '_f0') && ok('t' + ti + '_w0'), calm = art && ok('t' + ti + '_c0'), caps = art && ok('t' + ti + '_k0') && ok('t' + ti + '_ke');
  const ck = theme.name + (art ? '|art' + TSC + (calm ? 'c' : '') + (caps ? 'k' : '') : '');
  if (tileCache[ck]) return tileCache[ck];
  if (art) {
    // painted tiles, drawn once at the size they are shown; floors are turned and flipped for variety
    const mkA = (key, rot, flip, dark) => { const c = document.createElement('canvas'); c.width = c.height = TSC; const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.translate(TSC / 2, TSC / 2); x.rotate(rot * Math.PI / 2); if (flip) x.scale(-1, 1); x.drawImage(ART[key].f[0], -TSC / 2 - 0.5, -TSC / 2 - 0.5, TSC + 1, TSC + 1); if (dark) { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = 'rgba(0,0,0,' + dark + ')'; x.fillRect(0, 0, TSC, TSC); } return c; };
    const T = { floor: [], face: [], top: null, art: 1, calm: calm ? 1 : 0, cap: null }, f = n => ok('t' + ti + '_f' + n) ? 't' + ti + '_f' + n : 't' + ti + '_f0', c = n => ok('t' + ti + '_c' + n) ? 't' + ti + '_c' + n : 't' + ti + '_c0';
    // 3.7: calm floors are the everyday floor; the old busy tiles stay as accents (index 8 the zone's accent, 9 the old floor, about one tile in thirty)
    for (let v = 0; v < 8; v++) T.floor.push(mkA(calm ? c([0, 1, 0, 2, 1, 0, 1, 0][v]) : f([0, 1, 0, 2, 1, 0, 2, 1][v]), v & 3, v >= 4, 0));
    T.floor.push(mkA(f(3), 0, false, 0));   // the zone's accent tile, used sparingly
    if (calm) T.floor.push(mkA(f(0), 0, false, 0));
    T.face.push(mkA('t' + ti + '_w0', 0, false, 0), mkA(ok('t' + ti + '_w1') ? 't' + ti + '_w1' : 't' + ti + '_w0', 0, !ok('t' + ti + '_w1'), 0));
    T.top = mkA('t' + ti + '_w0', 0, false, 0.74);
    if (caps) { // 3.7 wall caps: a painted wall top, with the lit front lip of t{z}_ke laid along every side that looks onto open floor. Built per open-sides mask on first use.
      const lip = CAP_LIP[ti] || 0.22, ke = ART['t' + ti + '_ke'].f[0], ks = ke.width, kh = Math.round(ks * lip), sh = Math.max(2, Math.round(TSC * lip));
      T.cap = []; T.capAt = (v, mask) => { const k = v * 16 + mask; if (T.cap[k]) return T.cap[k];
        const C = mkA('t' + ti + (v & 1 ? '_k1' : '_k0'), (v >> 1) * 2, false, 0), x = C.getContext('2d'); x.imageSmoothingEnabled = true;
        for (let b = 0; b < 4; b++) if (mask & (1 << b)) { x.setTransform(1, 0, 0, 1, TSC / 2, TSC / 2); x.rotate(b * Math.PI / 2); x.drawImage(ke, 0, ks - kh, ks, kh, -TSC / 2 - 0.5, TSC / 2 - sh, TSC + 1, sh + 0.5); x.globalCompositeOperation = 'lighter'; x.globalAlpha = 0.4; x.drawImage(ke, 0, ks - kh, ks, kh, -TSC / 2 - 0.5, TSC / 2 - sh, TSC + 1, sh + 0.5); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; }   // the lip catches the light: 40% brighter than painted
        return T.cap[k] = C; };
      // the wall's shadow on the floor at its foot, with a hard dark line where the face meets the floor
      const sd = T.shade = document.createElement('canvas'); sd.width = sd.height = TSC; const x = sd.getContext('2d'), g = x.createLinearGradient(0, 0, 0, TSC * 0.35); g.addColorStop(0, 'rgba(6,4,3,0.55)'); g.addColorStop(1, 'rgba(6,4,3,0)'); x.fillStyle = g; x.fillRect(0, 0, TSC, TSC * 0.35); x.fillStyle = 'rgba(4,3,2,0.7)'; x.fillRect(0, 0, TSC, Math.max(2, Math.round(TSC / 40)));
    }
    return tileCache[ck] = T;
  }
  const mk = fn => { const c = document.createElement('canvas'); c.width = c.height = 8; fn(c.getContext('2d')); return c; };
  const px = (x, col, i, j) => { x.fillStyle = col; x.fillRect(i, j, 1, 1); };
  const T = { floor: [], face: [], top: null };
  for (let v = 0; v < 8; v++) T.floor.push(mk(x => {
    x.fillStyle = theme.floor[0]; x.fillRect(0, 0, 8, 8);
    for (let i = 0; i < 7; i++) px(x, theme.floor[1], rint(0, 7), rint(0, 7));
    for (let i = 0; i < 3; i++) px(x, theme.floor[2], rint(0, 7), rint(0, 7));
    if (v === 6) { for (let i = 1; i < 6; i++) px(x, theme.floor[1], i, 2 + (i >> 1)); }
    if (v === 7) { x.fillStyle = theme.floor[1]; x.fillRect(2, 2, 4, 1); x.fillRect(2, 5, 3, 1); }
  }));
  for (let v = 0; v < 2; v++) T.face.push(mk(x => {
    x.fillStyle = theme.wall[0]; x.fillRect(0, 0, 8, 8);
    x.fillStyle = theme.wall[2]; x.fillRect(0, 0, 8, 1);
    x.fillStyle = theme.wall[1]; x.fillRect(0, 3, 8, 1); x.fillRect(0, 7, 8, 1);
    x.fillRect(v ? 2 : 5, 1, 1, 2); x.fillRect(v ? 6 : 1, 4, 1, 3);
  }));
  T.top = mk(x => { x.fillStyle = theme.wall[1]; x.fillRect(0, 0, 8, 8); x.fillStyle = '#00000055'; for (let i = 0; i < 6; i++) x.fillRect(rint(0, 7), rint(0, 7), 1, 1); x.fillStyle = theme.wall[0]; x.fillRect(0, 7, 8, 1); });
  return tileCache[ck] = T;
}
// where the hero stands on screen: on a phone held upright, the middle of the space between the orbs and the buttons
function camCY() { const h = VH / DPR, w = VW / DPR; return h > w * 1.2 && !S.far ? (safeTop + 64 + h - 200) / 2 * DPR : VH * 0.46; }
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  const w = window.innerWidth, h = window.innerHeight;
  VW = Math.round(w * DPR); VH = Math.round(h * DPR);
  cv.width = VW; cv.height = VH;
  const s = clamp(Math.floor(Math.min(w, h * 0.8) / 88), 3, 6);
  TSB = Math.round(8 * s * DPR); TSC = Math.round(TSB * CAM_NEAR); camZ = 0;
  ctx.imageSmoothingEnabled = false;
  miniDirty = true;
}
let camX = 0, camY = 0, miniDirty = true, miniCv = null, miniKey = '';
// 3.13 B1: the camera follows by time. 3.12.1 eased 25% a frame, so it lagged twice as far at 30 fps as at 60 and the hero jumped on screen when frame times varied.
// This is the exact answer of "move toward the target at rate 1/CAM_TAU" for a target moving steadily through the frame: the lag is speed * CAM_TAU at any frame rate.
const CAM_TAU = 0.05;   // seconds: the same lag as 3.12.1's at 60 fps (0.25 a frame settles 3 frames of travel behind: 0.215 tiles at base speed)
let camFX = null, camFY = null, camLT = 0; const camO = [0, 0];
function camFollow(fx, fy) {
  const dt = G.time - camLT; camLT = G.time;
  if (camFX !== null && dt > 0) {
    const e = Math.exp(-dt / CAM_TAU);
    if (dt < 0.25 && Math.abs(fx - camFX) < 3 && Math.abs(fy - camFY) < 3) { const vx = (fx - camFX) / dt, vy = (fy - camFY) / dt; camX = fx - vx * CAM_TAU + (camX - camFX + vx * CAM_TAU) * e; camY = fy - vy * CAM_TAU + (camY - camFY + vy * CAM_TAU) * e; }
    else { camX = fx + (camX - fx) * e; camY = fy + (camY - fy) * e; }
  }
  camFX = fx; camFY = fy;
}
/* 3.10.1: the edge of sight. A small map FOG_K pixels per tile: clear where the hero sees, a wash where he has seen, solid where he has not; the outer quarter of a
   seen tile beside an unseen one counts as unseen, then a 3x3 blur. It is enlarged once (smoothed) into fogHi, FOG_H pixels per tile, and each frame only the tiles
   that need it are copied from fogHi without smoothing (a plain seen-but-unlit tile is the old flat wash), so the cost stays about that of the old per-tile wash.
   Drawn under every prop and creature, as the wash was: it changes how the boundary looks, never what can be seen. Rebuilt only round the hero when the seen or
   visible tiles change (updateVis bumps m.visV), never per frame. */
const FOG_K = 4, FOG_H = 12, FOG_A = 158;
let fogCv = null, fogHi = null, fogM = null, fogV = -1, fogDirty = true, fogBuf = null, fogTy = null;
function fogTile(m, x, y) { if (x < 0 || y < 0 || x >= m.w || y >= m.h) return 255; const i = y * m.w + x; return m.vis[i] ? 0 : m.seen[i] ? FOG_A : 255; }
function fogUpdate(m) {
  const full = fogM !== m || fogDirty || !fogCv;
  if (!full && fogV === m.visV) return;
  const W = m.w * FOG_K, Hh = m.h * FOG_K;
  if (fogM !== m || !fogCv) { fogCv = fogCv || document.createElement('canvas'); fogCv.width = W; fogCv.height = Hh; fogHi = fogHi || document.createElement('canvas'); fogHi.width = m.w * FOG_H; fogHi.height = m.h * FOG_H; fogBuf = new Uint8Array(W * Hh); fogTy = new Uint8Array(m.w * m.h); fogM = m; }
  fogV = m.visV; fogDirty = false;
  // the tiles to redo: everything on a new map, otherwise the hero's sight and a margin (vis can only change within it)
  const R = Math.ceil(visBase()) + 3, px = m.px | 0, py = m.py | 0;
  const tx0 = full ? 0 : Math.max(0, px - R), tx1 = full ? m.w - 1 : Math.min(m.w - 1, px + R), ty0 = full ? 0 : Math.max(0, py - R), ty1 = full ? m.h - 1 : Math.min(m.h - 1, py + R);
  const ax0 = Math.max(0, tx0 - 1) * FOG_K, ay0 = Math.max(0, ty0 - 1) * FOG_K, ax1 = (Math.min(m.w - 1, tx1 + 1) + 1) * FOG_K, ay1 = (Math.min(m.h - 1, ty1 + 1) + 1) * FOG_K, aw = ax1 - ax0, ah = ay1 - ay0, raw = new Uint8Array(aw * ah);
  for (let y = ay0; y < ay1; y++) { const ty = (y / FOG_K) | 0, fy = y - ty * FOG_K; for (let x = ax0; x < ax1; x++) {
    const tx = (x / FOG_K) | 0, fx = x - tx * FOG_K; let v = fogTile(m, tx, ty);
    if (v < 255) { const ex = fx === 0 ? -1 : fx === FOG_K - 1 ? 1 : 0, ey = fy === 0 ? -1 : fy === FOG_K - 1 ? 1 : 0; if ((ex && fogTile(m, tx + ex, ty) === 255) || (ey && fogTile(m, tx, ty + ey) === 255) || (ex && ey && fogTile(m, tx + ex, ty + ey) === 255)) v = 255; }
    raw[(y - ay0) * aw + (x - ax0)] = v; } }
  const bx0 = tx0 * FOG_K, by0 = ty0 * FOG_K, bx1 = (tx1 + 1) * FOG_K, by1 = (ty1 + 1) * FOG_K, rv = (x, y) => raw[(Math.min(ay1 - 1, Math.max(ay0, y)) - ay0) * aw + (Math.min(ax1 - 1, Math.max(ax0, x)) - ax0)];
  for (let y = by0; y < by1; y++) for (let x = bx0; x < bx1; x++) { let s = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += rv(x + dx, y + dy); fogBuf[y * W + x] = (s / 9 + 0.5) | 0; }
  // what each tile needs: 0 nothing (clear, or never drawn), 1 the flat wash, 2 the soft edge from fogHi
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const i = ty * m.w + tx; if (!m.seen[i]) { fogTy[i] = 0; continue; }
    let lo = 255, hi = 0; for (let y = ty * FOG_K; y < (ty + 1) * FOG_K; y++) for (let x = tx * FOG_K; x < (tx + 1) * FOG_K; x++) { const v = fogBuf[y * W + x]; if (v < lo) lo = v; if (v > hi) hi = v; }
    fogTy[i] = hi === 0 ? 0 : lo === FOG_A && hi === FOG_A ? 1 : 2;
  }
  const bw = bx1 - bx0, bh = by1 - by0, id = new ImageData(bw, bh), d = id.data;
  for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { const o = (y * bw + x) * 4; d[o] = 8; d[o + 1] = 6; d[o + 2] = 6; d[o + 3] = fogBuf[(y + by0) * W + x + bx0]; }
  fogCv.getContext('2d').putImageData(id, bx0, by0);
  // enlarge the redone part into fogHi, smoothed; the source takes a pixel of margin so the seam with what was there before stays smooth
  const k = FOG_H / FOG_K, hx = fogHi.getContext('2d'), sx0 = Math.max(0, bx0 - 1), sy0 = Math.max(0, by0 - 1), sx1 = Math.min(W, bx1 + 1), sy1 = Math.min(Hh, by1 + 1);
  hx.save(); hx.beginPath(); hx.rect(bx0 * k, by0 * k, bw * k, bh * k); hx.clip(); hx.clearRect(bx0 * k, by0 * k, bw * k, bh * k); hx.imageSmoothingEnabled = true; hx.imageSmoothingQuality = 'high';
  hx.drawImage(fogCv, sx0, sy0, sx1 - sx0, sy1 - sy0, sx0 * k, sy0 * k, (sx1 - sx0) * k, (sy1 - sy0) * k); hx.restore();
}
function fogDraw(m, ox, oy, x0, x1, y0, y1) {
  fogUpdate(m); const H = FOG_H;
  ctx.imageSmoothingEnabled = false; ctx.fillStyle = 'rgba(8,6,6,0.62)';
  for (let y = y0; y <= y1; y++) {
    let run = 0, rx = 0;
    const flush = x => { if (!run) return; const X = ox + rx * TS, Y = oy + y * TS, Wd = (x - rx) * TS; if (run === 1) ctx.fillRect(X, Y, Wd, TS); else ctx.drawImage(fogHi, rx * H, y * H, (x - rx) * H, H, X, Y, Wd, TS); run = 0; };
    for (let x = x0; x <= x1; x++) { const t = fogTy[y * m.w + x]; if (t !== run) { flush(x); if (t) { run = t; rx = x; } } }
    flush(x1 + 1);
  }
}
const joy = { on: false, ax: 0, ay: 0, x: 0, y: 0, id: -1 };

// which sides of a wall top look onto open ground (bit 0 south, 1 west, 2 north, 3 east), worked out once per tile; openVault clears it
function capMask(m, x, y, i) {
  const c = m.cap || (m.cap = new Uint8Array(m.w * m.h)); if (c[i]) return c[i] - 1;
  const W = m.w, vs = cracksOf(m).filter(c => !c.open), t = j => m.t[j] && !vs.some(v => Math.abs(j % W + 0.5 - v.cx) < 2 && Math.abs(Math.floor(j / W) + 0.5 - v.cy) < 2);   // a hidden vault shows no lip until it is broken open
  const k = (y < m.h - 2 && !m.t[i + W] && t(i + 2 * W) ? 1 : 0) | (x > 0 && t(i - 1) ? 2 : 0) | (y > 0 && t(i - W) ? 4 : 0) | (x < W - 1 && t(i + 1) ? 8 : 0);
  c[i] = k + 1; return k;
}
function render() {
  const m = G.map;
  ctx.fillStyle = '#0a0706'; ctx.fillRect(0, 0, VW, VH);
  if (!m || (G.mode === 'camp' && document.body.classList.contains('art') && !$('panel').hidden)) return;   // the painted camp panel is opaque: nothing behind it to draw
  const demo = G.mode === 'title' || G.mode === 'camp' || !G.pl;
  let fx, fy;
  if (demo) { fx = m.start.cx + 0.5 + Math.sin(G.time * 0.13) * 2.5; fy = m.start.cy + 0.5 + Math.cos(G.time * 0.1) * 2; }
  else { fx = G.pl.x; fy = G.pl.y; if (FL.intro) { const k = introPan(); fx += (FL.intro.e.x - fx) * k; fy += (FL.intro.e.y - fy) * k; } }
  { // how close the view is: near by default, the old distance for a boss or when "Wider view" is on
    const far = S.far || (!demo && (G.boss && G.boss.aggro && !G.boss.dead || G.fin)), zt = far ? 1 : CAM_NEAR, now = performance.now(), k = camZ ? Math.min(1, (now - camT) / 1000 * 2.2) : 1; camT = now;
    camZ = camZ ? camZ + (zt - camZ) * k : zt; if (Math.abs(zt - camZ) < 0.004) camZ = zt;
    TS = S.pixel ? 8 * Math.round(TSB * camZ / 8) : Math.round(TSB * camZ);
  }
  if (S.pixel) { camX += (fx - camX) * 0.25; camY += (fy - camY) * 0.25; camFX = null; }   // pixel mode: the camera of 3.12.1
  else camFollow(fx, fy);   // 3.13: eased by time, not by frame
  if (Math.abs(fx - camX) > 6 || Math.abs(fy - camY) > 6) { camX = fx; camY = fy; }
  let shx = 0, shy = 0; if (G.shake > 0 && S.juice !== false) { shx = rnd(-1, 1) * G.shake * TS * 0.4; shy = rnd(-1, 1) * G.shake * TS * 0.4; }
  if (!demo) { shx += FL.kx * TS; shy += FL.ky * TS; }
  // 3.13: the world offset is the hero's own pixel minus a whole-pixel lag, so the hero and the floor round the same way and he holds still on the screen while walking
  const ox = S.pixel ? Math.round(VW / 2 - camX * TS + shx) : Math.round(VW / 2) + Math.round((fx - camX) * TS) - Math.round(fx * TS) + Math.round(shx), oy = S.pixel ? Math.round(camCY() - camY * TS + shy) : Math.round(camCY()) + Math.round((fy - camY) * TS) - Math.round((fy + 0.39) * TS) + Math.round(0.39 * TS) + Math.round(shy);   // 0.39: the hero's feet are drawn 0.39 tiles below his point
  camO[0] = ox; camO[1] = oy;
  const T = tilesFor(m.theme);
  const x0 = Math.max(0, Math.floor(-ox / TS)), x1 = Math.min(m.w - 1, Math.floor((VW - ox) / TS));
  const y0 = Math.max(0, Math.floor(-oy / TS)), y1 = Math.min(m.h - 1, Math.floor((VH - oy) / TS)), fogOn = !demo && sightOn();
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * m.w + x;
    if (!demo && !m.seen[i]) continue;
    if (demo && !m.t[i] && !(m.t[i + m.w] || m.t[i - m.w] || m.t[i + 1] || m.t[i - 1])) continue;
    const img = m.t[i] ? T.floor[T.art && m.vr[i] === 7 && (x * 7 + y * 13) % 3 === 0 ? 8 : T.calm && m.vr[i] === 6 && (x * 5 + y * 11) % 4 === 0 ? 9 : m.vr[i]] : (y < m.h - 1 && m.t[i + m.w]) ? T.face[m.vr[i] & 1] : T.cap ? T.capAt(m.vr[i] & 3, capMask(m, x, y, i)) : T.top;
    if (T.art && TS !== TSC) { ctx.imageSmoothingEnabled = true; ctx.drawImage(img, ox + x * TS, oy + y * TS, TS + 0.5, TS + 0.5); ctx.imageSmoothingEnabled = false; } else ctx.drawImage(img, ox + x * TS, oy + y * TS, TS, TS);
    if (T.shade && m.t[i] && y > 0 && !m.t[i - m.w] && juicy()) ctx.drawImage(T.shade, ox + x * TS, oy + y * TS, TS + 0.5, TS + 0.5);
    if (!demo && !m.vis[i] && !fogOn) { ctx.fillStyle = 'rgba(8,6,6,0.62)'; ctx.fillRect(ox + x * TS, oy + y * TS, TS, TS); }
  }
  if (fogOn) fogDraw(m, ox, oy, x0, x1, y0, y1);
  const sx = x => ox + x * TS, sy = y => oy + y * TS; sightSX = sx; sightSY = sy;
  if (!demo) flairTiles(m, Math.max(0, THEMES.indexOf(m.theme)), ox, oy, x0, x1, y0, y1);
  const seenAt = (x, y) => demo || m.seen[Math.floor(y) * m.w + Math.floor(x)];
  const lit = (x, y) => demo || visAt(x, y);
  if (!demo) flairDressG(m, sx, sy, seenAt, lit);   // 3.7: rugs, webs, stains: under everything else
  const drawSpr = (img, x, y, sc, flip, lift) => {
    if (img.art) return drawSprX(img, x, y, sc, flip, lift, POSE0);
    const s0 = TS * (sc || 1), big = img.width === 18, s = big ? Math.round(s0 * 1.125) : s0, px = Math.round(sx(x) - s / 2), py = Math.round(sy(y) - s0 * 0.78 - (big ? s0 / 16 : 0) - (lift || 0) * TS);
    if (flip) { ctx.save(); ctx.translate(px + s, py); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, s, s); ctx.restore(); }
    else ctx.drawImage(img, px, py, s, s);
  };
  // the same, but leaning, squashing and stretching about the feet
  const drawSprX = (img, x, y, sc, flip, lift, Q) => {
    lift = (lift || 0) + Q.lift;
    if (!Q.r && Q.sx === 1 && Q.sy === 1 && !img.art) return drawSpr(img, x, y, sc, flip, lift);
    const s0 = TS * (sc || 1), big = img.width === 18;
    // a painted figure stands a little taller than a pixel one and has its feet at 95% of its frame
    const s = img.art ? s0 * img.art : big ? s0 * 1.125 : s0, fk = img.fk || (img.art ? 0.95 : 0.9), foot = img.art ? sy(y) + s0 * 0.17 : sy(y) - s0 * 0.78 - (big ? s0 / 16 : 0) + s * 0.9;
    ctx.save(); ctx.translate(Math.round(sx(x)), Math.round(foot - lift * TS)); ctx.rotate(Q.r); ctx.scale((flip ? -1 : 1) * Q.sx, Q.sy);
    if (img.art) ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, -s / 2, -s * fk, s, s);
    if (img.cre) { const rim = artRim(img); if (rim) { ctx.globalCompositeOperation = 'lighter'; const ga = ctx.globalAlpha; ctx.globalAlpha = ga * 0.6; ctx.drawImage(rim, -s / 2, -s * fk, s, s); ctx.globalAlpha = ga; ctx.globalCompositeOperation = 'source-over'; } }
    ctx.restore(); if (img.art) ctx.imageSmoothingEnabled = false;
  };
  const shadow = (x, y, r) => { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(sx(x), sy(y) + TS * 0.08, r * TS, r * TS * 0.45, 0, 0, 6.283); ctx.fill(); };
  // wall torches
  for (const tc of (m.torches || [])) {
    if (!seenAt(tc.x, tc.y)) continue;
    const px = sx(tc.x), py = sy(tc.y), u = TS / 8, fl = Math.sin(G.time * 11 + tc.ph) > 0 ? 1 : 0;
    ctx.fillStyle = '#2a1c12'; ctx.fillRect(Math.round(px - u / 2), Math.round(py), Math.ceil(u), Math.ceil(u * 2.4));
    flairTorch(px, py + u * 0.3, u, G.time + tc.ph);
  }
  // hazards, vault crack, lurkers
  if (!demo) {
    for (const h of G.haz) {
      if (!seenAt(h.x, h.y)) continue;
      const px = sx(h.x), py = sy(h.y), u = TS / 8;
      if (h.k === 'spike') {
        const ph = h.ph || 0, up = ph > 3, warn = ph > 2 && !up, pa = pic(up ? 'p_spike2' : warn ? 'p_spike1' : 'p_spike0');
        if (pa) { const W = Math.round(TS * 1.12); ctx.imageSmoothingEnabled = true; ctx.drawImage(pa, Math.round(px - W / 2), Math.round(py - W * 0.628 - (up ? Math.max(0, 1 - (ph - 3) * 6) * TS * 0.06 : 0)), W, W); ctx.imageSmoothingEnabled = false; if (warn) { ctx.fillStyle = 'rgba(216,53,47,' + (0.18 + Math.sin(G.time * 18) * 0.1).toFixed(2) + ')'; ctx.beginPath(); ctx.ellipse(px, py, TS * 0.5, TS * 0.3, 0, 0, 6.283); ctx.fill(); } continue; }
        for (const [ox2, oy2] of [[-2, -2], [2, -2], [-2, 2], [2, 2], [0, 0]]) {
          ctx.fillStyle = warn ? '#d8352f' : '#0c0908'; ctx.fillRect(Math.round(px + ox2 * u - u / 2), Math.round(py + oy2 * u - u / 2), Math.ceil(u), Math.ceil(u));
          if (up) { ctx.fillStyle = '#d9d2bd'; ctx.fillRect(Math.round(px + ox2 * u - u / 2), Math.round(py + oy2 * u - u * 2.2), Math.ceil(u), Math.ceil(u * 2.2)); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(px + ox2 * u - u / 2), Math.round(py + oy2 * u - u * 2.2), Math.ceil(u), Math.ceil(u * 0.8)); }
        }
      } else {
        if (ventDead(h)) { const pd = pic('p_vent'); if (pd) { const W = Math.round(TS * 1.05); ctx.imageSmoothingEnabled = true; ctx.drawImage(pd, Math.round(px - W / 2), Math.round(py - W * 0.628), W, W); ctx.globalAlpha = 0.55; ctx.drawImage(sceneDark(pd), Math.round(px - W / 2), Math.round(py - W * 0.628), W, W); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; } else { ctx.globalAlpha = 0.5; ctx.fillStyle = '#0c0908'; ctx.beginPath(); ctx.arc(px, py, TS * 0.3, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1; } continue; }   // 3.12: gone cold
        const pv = pic('p_vent'); if (pv) { const W = Math.round(TS * 1.05); ctx.imageSmoothingEnabled = true; ctx.drawImage(pv, Math.round(px - W / 2), Math.round(py - W * 0.628), W, W); ctx.imageSmoothingEnabled = false; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = hexA(ELCOL[h.el], 0.4 + Math.sin(G.time * 3 + h.x) * 0.2); ctx.beginPath(); ctx.ellipse(px, py - TS * 0.02, TS * 0.26, TS * 0.17, 0, 0, 6.283); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; continue; }
        ctx.fillStyle = '#0c0908'; ctx.beginPath(); ctx.arc(px, py, TS * 0.3, 0, 6.283); ctx.fill();
        ctx.fillStyle = hexA(ELCOL[h.el], 0.35 + Math.sin(G.time * 3 + h.x) * 0.2); ctx.beginPath(); ctx.arc(px, py, TS * 0.17, 0, 6.283); ctx.fill();
      }
    }
    for (const ck of cracksOf(m)) if (!ck.open && m.seen[ck.y * m.w + ck.x]) compCrackDraw(ck, ox + ck.x * TS, oy + ck.y * TS, TS / 8);   // the vault's crack; 3.11 the niche's, blinking pale gold
    for (const L of G.lurk) if (lit(L.x, L.y)) { ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(sx(L.x), sy(L.y), TS * (0.3 + Math.sin(G.time * 2 + L.x) * 0.03), TS * 0.14, 0, 0, 6.283); ctx.fill(); }
  }
  // stairs
  if (m.stairs && seenAt(m.stairs.x, m.stairs.y)) { { const a = pic('p_stairs'); if (a) { ctx.imageSmoothingEnabled = true; ctx.drawImage(a, Math.round(sx(m.stairs.x) - TS * 0.7), Math.round(sy(m.stairs.y) - TS * 0.75), Math.round(TS * 1.4), Math.round(TS * 1.4)); ctx.imageSmoothingEnabled = false; } else ctx.drawImage(sprite('stairs'), Math.round(sx(m.stairs.x) - TS / 2), Math.round(sy(m.stairs.y) - TS / 2), TS, TS); } const g = 0.5 + Math.sin(G.time * 3) * 0.25; ctx.strokeStyle = `rgba(226,98,43,${g})`; ctx.lineWidth = DPR * 2; ctx.strokeRect(Math.round(sx(m.stairs.x) - TS / 2), Math.round(sy(m.stairs.y) - TS / 2), TS, TS); flairStairs(sx(m.stairs.x), sy(m.stairs.y)); }
  if (G.tut && G.tut.at) {
    const a = G.tut.at, X = sx(a[0]), Y = sy(a[1]), k = (G.time * 1.2) % 1;
    ctx.lineWidth = DPR * 2.5; ctx.strokeStyle = 'rgba(224,178,60,' + (0.95 - k * 0.8) + ')'; ctx.beginPath(); ctx.ellipse(X, Y, TS * (0.3 + k * 0.5), TS * (0.18 + k * 0.3), 0, 0, 6.283); ctx.stroke();
    ctx.fillStyle = 'rgba(224,178,60,0.28)'; ctx.beginPath(); ctx.ellipse(X, Y, TS * 0.3, TS * 0.18, 0, 0, 6.283); ctx.fill();
    const bob = Math.sin(G.time * 5) * TS * 0.08, ty = Y - TS * 0.75 + bob; ctx.fillStyle = '#e0b23c'; ctx.beginPath(); ctx.moveTo(X, ty + TS * 0.3); ctx.lineTo(X - TS * 0.2, ty); ctx.lineTo(X + TS * 0.2, ty); ctx.closePath(); ctx.fill();
  }
  // zones, then whatever has been spilled or broken on the floor
  flairZones(sx, sy, lit);
  if (!demo) flairDecals(sx, sy);
  // props
  if (!demo) storyDrawFloor(sx, sy, seenAt);
  for (const p of G.props) {
    if (!seenAt(p.x, p.y)) continue;
    if (p.k === 'chest') { const a = pic(p.used ? 'p_chest_open' : 'p_chest'); ctx.globalAlpha = p.used ? (a ? 0.7 : 0.35) : 1; drawSprX(a || hd('chest'), p.x, p.y + 0.25, 0.9, false, 0, poseProp(p)); ctx.globalAlpha = 1; }
    else if (p.k === 'barrel') drawSpr(pic('p_barrel') || hd('barrel'), p.x, p.y + 0.25, 0.8);
    else if (p.k === 'tnt') drawSprX(pic('p_barrel', '#c8352f') || hd('barrel', { b: '#a8261d', d: '#6a1410', y: '#ffd23a' }), p.x, p.y + 0.25, 0.8, false, 0, poseProp(p));
    else if (p.k === 'cursed') { const a = pic(p.used ? 'p_chest_open' : 'p_chest', '#8a4ad0'); ctx.globalAlpha = p.used ? (a ? 0.7 : 0.35) : 1; drawSprX(a || hd('chest', { y: '#b46cff', b: '#3a2a5a' }), p.x, p.y + 0.25, 0.9, false, 0, poseProp(p)); ctx.globalAlpha = 1; if (!p.used) { ctx.fillStyle = hexA('#b46cff', 0.14 + Math.sin(G.time * 5) * 0.06); ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), TS * 0.9, 0, 6.283); ctx.fill(); } }
    else if (p.k === 'shrine') { const s = SHRINES[p.kind]; { const a = pic('p_shrine'); ctx.globalAlpha = a && p.used ? 0.55 : 1; drawSprX(a || hd('shrine', { g: p.used ? '#3a3a40' : s.col }), p.x, p.y + 0.3, 1.1, false, 0, poseProp(p)); ctx.globalAlpha = 1; if (a && !p.used) { const gx = sx(p.x), gy = sy(p.y) - TS * 0.7, gg = ctx.createRadialGradient(gx, gy, 0, gx, gy, TS * 0.6); gg.addColorStop(0, hexA(s.col, 0.75)); gg.addColorStop(1, hexA(s.col, 0)); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gg; ctx.fillRect(gx - TS * 0.6, gy - TS * 0.6, TS * 1.2, TS * 1.2); ctx.globalCompositeOperation = 'source-over'; } } if (!p.used) { ctx.fillStyle = hexA(s.col, 0.12 + Math.sin(G.time * 4) * 0.05); ctx.beginPath(); ctx.arc(sx(p.x), sy(p.y), TS * 0.9, 0, 6.283); ctx.fill(); } }
    else if (STORY_PROP[p.k] && p.k !== 'plate') storyDrawProp(p, drawSpr, sx, sy);
    else if (p.k === 'stray' && !p.used) famDrawProp(p, drawSprX, sx, sy);   // 3.15
  }
  // ground loot
  for (const g of G.items) {
    if (!lit(g.x, g.y)) continue;
    const bob = Math.sin(G.time * 4 + g.x * 3) * 0.05, pop = g.t < 0.3 ? Math.sin(g.t / 0.3 * 3.14) * 0.5 : 0;
    if (g.k === 'gold') { const Q = poseReset(); Q.sx = Math.cos(G.time * 5 + g.x * 9) * 0.85 || 0.05; drawSprX(pic('p_coin') || hd('coin'), g.x, g.y + 0.2, 0.5, false, pop + Math.abs(Math.sin(G.time * 3 + g.x * 5)) * 0.04, Q); }
    else if (g.k === 'gem') drawSpr(pic('i_gem', GEMS[g.gem.k].col) || hd('gem', { g: GEMS[g.gem.k].col }), g.x, g.y + 0.2, 0.55, false, pop + bob);
    else if (g.k === 'oil') drawSpr(pic('q_oil') || pic('i_potion', '#e0b23c') || hd('lamp', { y: '#ffd27a', m: '#8a6a3a' }), g.x, g.y + 0.2, 0.55, false, pop + bob);   // 3.10
    else if (g.k === 'scrap') drawSpr(pic('i_scrap') || hd('gem', { g: '#8d877b' }), g.x, g.y + 0.2, 0.42, false, pop);
    else if (g.k === 'acc') famDrawItem(g, drawSpr, sx, sy);   // 3.15
    else {
      const col = RAR[g.item.rar].col; flairLoot(g, sx, sy);
      { const ic = BASES[g.item.base].icon === 'chest' ? 'chest_i' : BASES[g.item.base].icon; drawSpr(pic(itemKey(g.item)) || hd(ic, { g: col }), g.x, g.y + 0.2, 0.6, false, pop + bob); }
    }
  }
  flairBodies(sx, sy, drawSprX, seenAt);
  // actors
  const acts = [];
  for (const e of G.ens) if (!e.dead && (lit(e.x, e.y) || (e.aggro && dist(e.x, e.y, G.pl.x, G.pl.y) < 9 && los(G.pl.x, G.pl.y, e.x, e.y)))) acts.push(e);
  if (!demo) { acts.push(G.pl); for (const a of G.allies) if (!a.dead && lit(a.x, a.y)) acts.push(a); }
  if (!demo && m.dressS && !S.pixel) { const px = VW / TS / 2 + 2, py = VH / TS / 2 + 3; for (const d of m.dressS) if (Math.abs(d.x - camX) < px && Math.abs(d.y - camY) < py && seenAt(d.x, d.y)) acts.push({ dress: d, x: d.x, y: d.y }); }
  acts.sort((a, b) => a.y - b.y);
  for (const a of acts) {
    if (a.dress) { flairDressS(a.dress, drawSpr, shadow, lit); continue; }
    if (a === G.pl) { drawPlayer(a, drawSpr, shadow, sx, sy, drawSprX); continue; }
    if (a.kind) {
      const D = ALLY[a.kind];
      if (!a.fam) { ctx.strokeStyle = 'rgba(159,224,208,0.55)'; ctx.lineWidth = DPR * 1.5; ctx.beginPath(); ctx.ellipse(sx(a.x), sy(a.y) + TS * 0.08, (a.r + 0.1) * TS, (a.r + 0.1) * TS * 0.5, 0, 0, 6.283); ctx.stroke(); }   // 3.15: a familiar is not a summon: no ring
      shadow(a.x, a.y, a.r);
      let ax = 0, ay = 0; if (a.lunge > 0) { const d = dist(a.x, a.y, a.lx, a.ly) || 1, k = Math.sin(a.lunge / 0.2 * 3.14) * 0.22; ax = (a.lx - a.x) / d * k; ay = (a.ly - a.y) / d * k; }
      if (a.inv) ctx.globalAlpha = a.life < 2 ? 0.4 + Math.sin(G.time * 14) * 0.2 : 0.75;
      if (a.hid > G.time) ctx.globalAlpha = 0.45;   // 3.15: unseen (shadow)
      { const Q = poseAlly(a), A = animFor(D), sc = D.scale * (a.enr > G.time ? 1.15 : 1) * (a.half ? 0.85 : 1), fy = a.fly && A ? -0.25 - Math.sin(G.time * 3 + a.bob) * 0.05 : 0; if (A) (a.fam ? famAnimDraw : animDraw)(a, A, false, Q, a.flash > 0.07, drawSprX, a.x + ax * 0.6, a.y + ay * 0.6 + 0.22 * sc + fy, sc, a.fam ? a.tint : D._at); else drawSprX((a.fam && S.pixel ? null : artFor(D, Q.pose, a.flash > 0)) || hd(D.spr, a.pal || D.pal, a.flash > 0, Math.floor(a.bob * 0.6) & 1), a.x + ax, a.y + ay + 0.22 * sc, sc, a.face < 0, 0, Q); }
      if (a.fam) famDrawOver(a, sx, sy);
      ctx.globalAlpha = 1;
      if (a.magma) { ctx.strokeStyle = hexA(ELCOL.fire, 0.3 + Math.sin(G.time * 8) * 0.1); ctx.lineWidth = DPR * 2; ctx.beginPath(); ctx.arc(sx(a.x), sy(a.y), 1.7 * TS, 0, 6.283); ctx.stroke(); }
      if (!a.inv && a.hp < a.maxHp) thinBar(sx(a.x), sy(a.y) - TS * D.scale * 0.72 - DPR * 4, TS * 0.6, clamp(a.hp / a.maxHp, 0, 1), '#5fd0b8');
      continue;
    }
    const e = a, sc = e.scale;
    if (e.elite || e.boss) { ctx.strokeStyle = hexA(e.boss ? '#d8352f' : e.mini ? '#ff8b2b' : RAR[e.elite].col, 0.7); ctx.lineWidth = DPR * 2; ctx.beginPath(); ctx.ellipse(sx(e.x), sy(e.y) + TS * 0.08, (e.r + 0.15) * TS, (e.r + 0.15) * TS * 0.5, 0, 0, 6.283); ctx.stroke(); }
    shadow(e.x, e.y, e.r);
    if (e.windT > 0 && e.lt && !e.lt.dead) {
      const wa = Math.atan2(e.lt.y - e.y, e.lt.x - e.x), wk = clamp(1 - e.windT / 0.42, 0, 1), cx0 = sx(e.x), cy0 = sy(e.y) - TS * 0.15, R = (e.r + 0.8) * TS, hot = wk > 0.62;
      ctx.fillStyle = 'rgba(255,50,30,' + (0.14 + wk * 0.2).toFixed(2) + ')'; ctx.beginPath(); ctx.moveTo(cx0, cy0); ctx.arc(cx0, cy0, R, wa - 0.8, wa + 0.8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = hot ? 'rgba(255,235,200,0.55)' : 'rgba(255,70,40,0.5)'; ctx.beginPath(); ctx.moveTo(cx0, cy0); ctx.arc(cx0, cy0, R * wk, wa - 0.8, wa + 0.8); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = hot ? '#fff' : 'rgba(255,110,80,0.95)'; ctx.lineWidth = DPR * (hot ? 3 : 2); ctx.beginPath(); ctx.moveTo(cx0, cy0); ctx.arc(cx0, cy0, R, wa - 0.8, wa + 0.8); ctx.closePath(); ctx.stroke();
    }
    if (e.aimT > 0 && e.lt && !e.lt.dead) {
      const ak = clamp(1 - e.aimT / 0.4, 0, 1), x0 = sx(e.x), y0 = sy(e.y) - TS * 0.25, x1 = sx(e.lt.x), y1 = sy(e.lt.y) - TS * 0.25;
      ctx.strokeStyle = hexA(ak > 0.6 ? '#ffffff' : (e.d.pcol || '#ff5a46'), 0.35 + ak * 0.55); ctx.lineWidth = DPR * (1.5 + ak * 2); ctx.setLineDash([TS * 0.18, TS * 0.12]); ctx.lineDashOffset = -G.time * TS * 1.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
    }
    if (e.windT > 0 || e.aimT > 0 || e.chargeT > 0) { const by = sy(e.y) - TS * (0.95 * (sc || 1) + 0.1) + Math.sin(G.time * 22) * DPR; ctx.font = Math.round(TS * 0.62) + 'px ' + FB; ctx.textAlign = 'center'; ctx.lineWidth = DPR * 3; ctx.strokeStyle = '#1a0503'; ctx.strokeText('!', sx(e.x), by); ctx.fillStyle = '#ff5a3c'; ctx.fillText('!', sx(e.x), by); }
    if (e.chargeT > 0) { ctx.strokeStyle = 'rgba(255,70,50,0.85)'; ctx.lineWidth = DPR * 5; ctx.beginPath(); ctx.moveTo(sx(e.x), sy(e.y)); ctx.lineTo(sx(e.x + e.dx * 5), sy(e.y + e.dy * 5)); ctx.stroke(); }
    let lx = 0, ly = 0; if (e.lunge > 0 && G.pl) { const V = e.lt && !e.lt.dead ? e.lt : G.pl, d = dist(e.x, e.y, V.x, V.y) || 1, k = Math.sin(Math.min(1, e.lunge / 0.42) * 3.14) * 0.25; lx = (V.x - e.x) / d * k; ly = (V.y - e.y) / d * k; }
    const still = e.freezeT > 0 || e.stunT > 0 || !e.aggro || e.fixed;
    const iced = (e.freezeT > 0 || e.ice) && sightOn();   // 3.10.1: frozen = its own shape in ice, no box
    if (e.stillK && !e.aggro) meantStillDraw(e, drawSprX, sc);   // 3.12: it stands aside, darkened, on one idle frame
    else { const Q = poseEnemy(e, still), wh = !iced && (e.flash > 0 || e.fuse > 0 && Math.sin(G.time * 40) > 0), A = animFor(e.d);
      if (e.hollow && A && hollowDraw(e, Q, still, wh && e.flash > 0.07, drawSprX, sx, sy, e.x + lx * 0.6, e.y + ly * 0.6 + 0.22 * sc, sc)) { /* 3.10.1: the hero's own frames and gear */ }
      else if (A) animDraw(e, A, still, Q, wh && (e.flash > 0.07 || e.fuse > 0), drawSprX, e.x + lx * 0.6, e.y + ly * 0.6 + 0.22 * sc, sc, iced ? ICE_T : e.d._an ? null : e.d._at);
      else { let im = artFor(e.d, Q.pose, wh); if (iced && im && e.d._ak) im = artImg(e.d._ak, Q.pose, false, ICE_T) || im; drawSprX(im || hd(e.d.spr, e.d.pal, e.flash > 0 || e.fuse > 0 && Math.sin(G.time * 40) > 0, still ? 0 : Math.floor(e.bob * 0.7) & 1), e.x + lx, e.y + ly + 0.22 * sc, sc, e.face < 0, 0, Q); if (iced && im) { const r = iceRim(im); if (r) { ctx.globalAlpha = 0.85; drawSprX(r, e.x + lx, e.y + ly + 0.22 * sc, sc, e.face < 0, 0, Q); ctx.globalAlpha = 1; } } } }
    if (e.freezeT > 0 && !iced) { ctx.fillStyle = 'rgba(127,212,255,0.4)'; ctx.fillRect(sx(e.x) - TS * sc * 0.4, sy(e.y) - TS * sc * 0.7, TS * sc * 0.8, TS * sc * 0.9); }
    if (e.shieldT > 0) { ctx.strokeStyle = 'rgba(241,234,216,0.85)'; ctx.lineWidth = DPR * 2; ctx.beginPath(); ctx.arc(sx(e.x), sy(e.y) - TS * 0.2 * sc, (e.r + 0.3) * TS, 0, 6.283); ctx.stroke(); }
    // status pips + hp bar
    const ah = artHead(e.d), top = sy(e.y) - TS * sc * (ah === null ? 0.72 : ah + 0.14);
    if (!e.boss && (e.hp < e.maxHp || e.elite)) {
      const f = clamp(e.hp / e.maxHp, 0, 1); e._hb = e._hb === undefined || e._hb < f ? f : Math.max(f, e._hb - 0.012);
      thinBar(sx(e.x), top - DPR * 4, TS * (e.elite ? 0.95 : 0.7) * Math.min(1.5, Math.max(1, sc || 1)), f, e.elite ? RAR[e.elite].col : '#d8433a', e._hb);
    }
    let pi = 0; const pip = c => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(sx(e.x) - TS * 0.26 + pi * DPR * 7, top - DPR * 11, DPR * 2.4, 0, 6.283); ctx.fill(); pi++; };
    if (e.burnT > 0) pip(ELCOL.fire); if (e.poisT > 0) pip(ELCOL.pois); if (e.chillT > 0) pip(ELCOL.cold); if (e.shockT > 0) pip(ELCOL.light); if (e.bleedT > 0) pip('#c8352f'); if (e.stunT > 0) pip('#ffffff');
    if (e.elite) label(e.name, sx(e.x), top - DPR * 12, RAR[e.elite].col, 10);
    // what makes this one dangerous, as painted badges over its name
    if (e.mods && e.mods.length && !S.pixel) { const bs = Math.round(DPR * 15), n = e.mods.length, by = Math.round((e.boss ? top - DPR * 8 : top - DPR * 25) - bs); let bx = Math.round(sx(e.x) - n * (bs + DPR) / 2); for (const m of e.mods) { const im = pic('m_' + m); if (im) { ctx.imageSmoothingEnabled = true; ctx.drawImage(im, bx, by, bs, bs); bx += bs + DPR; } } ctx.imageSmoothingEnabled = false; }
    if (e.ice || e.sleep || e.anchor || e.egg) storyEnemyMark(e, sx, sy, sc, top);
  }
  // projectiles, then every effect in play
  flairProjs(sx, sy, lit);
  flairFx(sx, sy, drawSpr, drawSprX);
  // light
  const ti = Math.max(0, THEMES.indexOf(m.theme));
  if (!demo) {
    heroSX = sx(G.pl.x); heroSY = sy(G.pl.y);
    const vk = Math.min(1, visBase() / 8), dp = visDeep(), lx = sx(G.pl.x), ly = sy(G.pl.y) - TS * 0.2, R = TS * (8.6 * vk + Math.sin(G.time * 9) * 0.08 + Math.sin(G.time * 23) * 0.05);
    if (S.pixel || !juicy()) { const grd = ctx.createRadialGradient(lx, ly, TS * 1.5 * vk, lx, ly, R); grd.addColorStop(0, 'rgba(10,6,4,0)'); grd.addColorStop(0.55, dp ? 'rgba(10,6,4,0.58)' : 'rgba(10,6,4,0.45)'); grd.addColorStop(1, 'rgba(10,6,4,0.93)'); ctx.fillStyle = grd; ctx.fillRect(0, 0, VW, VH); }
    else flairDark(sx, sy, m, lit, seenAt, lx, ly, TS * 1.5 * vk, R, dp);
    ctx.globalCompositeOperation = 'lighter';
    const tg = ctx.createRadialGradient(lx, ly, 0, lx, ly, TS * 4.5); tg.addColorStop(0, hexA(TINT[ti], 0.11)); tg.addColorStop(1, hexA(TINT[ti], 0));
    ctx.fillStyle = tg; ctx.fillRect(lx - TS * 4.5, ly - TS * 4.5, TS * 9, TS * 9);
    ctx.globalCompositeOperation = 'source-over';
  } else { ctx.fillStyle = 'rgba(10,6,4,0.55)'; ctx.fillRect(0, 0, VW, VH); const grd = ctx.createRadialGradient(VW / 2, VH * 0.42, TS, VW / 2, VH * 0.42, Math.max(VW, VH) * 0.7); grd.addColorStop(0, 'rgba(226,98,43,0.10)'); grd.addColorStop(1, 'rgba(10,6,4,0.75)'); ctx.fillStyle = grd; ctx.fillRect(0, 0, VW, VH); }
  // torch glow and drifting weather sit on top of the dark
  ctx.globalCompositeOperation = 'lighter';
  for (const tc of (m.torches || [])) {
    if (!seenAt(tc.x, tc.y)) continue;
    const px = sx(tc.x), py = sy(tc.y); if (px < -TS * 3 || py < -TS * 3 || px > VW + TS * 3 || py > VH + TS * 3) continue;
    const rr = TS * (2.5 + Math.sin(G.time * 7 + tc.ph) * 0.12), tg = ctx.createRadialGradient(px, py, 0, px, py, rr);
    tg.addColorStop(0, 'rgba(255,150,60,0.30)'); tg.addColorStop(1, 'rgba(255,150,60,0)'); ctx.fillStyle = tg; ctx.fillRect(px - rr, py - rr, rr * 2, rr * 2);
  }
  if (!demo) storyGlow(sx, sy);
  if (!demo) companyGlints(sx, sy, lit);   // 3.11: the only mark a token or a scrap has
  ctx.globalCompositeOperation = 'source-over';
  if (!demo) meantSceneDraw(sx, sy, lit);   // 3.12: names over the beds, the flame running down
  drawAmbient(ti);
  if (demo) return;
  storyOverlay();
  flairOverlay();
  // loot labels
  for (const g of G.items) if (g.k === 'item' && lit(g.x, g.y)) { const mk = g.v === 'up' || g.v === 'diff', nm = g.item.rar >= 1 || mk, em = isEmber(g.item); if (nm) label(itemName(g.item), sx(g.x), sy(g.y) - TS * 0.75, RAR[g.item.rar].col, g.item.rar >= 3 ? 12 : 10); if (g.v && nm) label((g.v === 'up' ? '▲ ' : g.v === 'diff' ? '◆ ' : '▼ ') + VD_WORD[g.v], sx(g.x), sy(g.y) - TS * 0.75 - DPR * 17, VD_COL[g.v], 10); if (em) label('Ember-touched', sx(g.x), sy(g.y) - TS * 0.75 - DPR * (g.v && nm ? 34 : 17), '#ff8b2b', 10); }
  for (const p of G.props) if (!p.used && lit(p.x, p.y)) { if (p.k === 'shrine') label(SHRINES[p.kind].name, sx(p.x), sy(p.y) - TS * 1.1, SHRINES[p.kind].col, 10); else if (p.k === 'cursed') label('Cursed chest', sx(p.x), sy(p.y) - TS * 0.9, '#b46cff', 10); }
  storyLabels(sx, sy, lit);
  // numbers
  ctx.textAlign = 'center';
  for (const n of G.nums) {
    const k = n.t / 0.9, crit = n.big && n.v, pop = 1 + (n.big ? 0.9 : 0.5) * Math.max(0, 1 - k * 7), e = 1 - (1 - k) * (1 - k);
    ctx.font = crit ? `${Math.round(27 * DPR * pop)}px "Pirata One", serif` : `${n.v ? 700 : 500} ${Math.round((n.big ? 19 : n.v ? 15 : 14) * DPR * pop)}px ${FB}`;
    const x = sx(n.x + (n.dx || 0) * e) + (n.big ? Math.sin(n.t * 60) * DPR * 2 * Math.max(0, 1 - k * 5) : 0), y = sy(n.y) - TS * (0.55 + e * (crit ? 1.05 : 0.8));
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1; ctx.lineJoin = 'round'; ctx.lineWidth = DPR * (crit ? 4 : 3); ctx.strokeStyle = crit ? '#3a1206' : '#0a0706'; ctx.strokeText(n.txt, x, y);
    if (crit) { const g = ctx.createLinearGradient(0, y - 22 * DPR, 0, y); g.addColorStop(0, '#fff3b0'); g.addColorStop(1, '#ff9a3c'); ctx.fillStyle = g; } else ctx.fillStyle = n.col;
    ctx.fillText(n.txt, x, y);
  }
  ctx.globalAlpha = 1;
  drawHud();
}
let amb = [], ambTi = -1, lastRT = 0;
function drawAmbient(ti) {
  const A = AMB[ti], rdt = Math.min(0.05, Math.max(0, G.time - lastRT)) * G.tflow; lastRT = G.time;
  if (ambTi !== ti) { ambTi = ti; amb = []; for (let i = 0; i < A.n; i++) amb.push({ x: Math.random(), y: Math.random(), ph: Math.random() * 6.28, z: 0.5 + Math.random() }); }
  const u = Math.max(DPR * 2, TS / 12) * A.s, dot = sightOn() ? ambDot(A.col) : null;
  if (dot) { ctx.imageSmoothingEnabled = true; if (ti === 3) ctx.globalCompositeOperation = 'lighter'; }
  for (const p of amb) {
    p.x += (A.vx + Math.sin(G.time * 0.7 + p.ph) * 0.012) * p.z * rdt; p.y += A.vy * p.z * rdt;
    if (p.x < -0.02) p.x += 1.04; if (p.x > 1.02) p.x -= 1.04; if (p.y < -0.02) p.y += 1.04; if (p.y > 1.02) p.y -= 1.04;
    const al = A.a * (0.55 + 0.45 * Math.sin(G.time * 2.3 + p.ph)) * Math.min(1, p.z), s2 = Math.round(u * (p.z > 1.1 ? 1.5 : 1));
    if (dot) { const d = s2 * 2.4; ctx.globalAlpha = Math.min(1, al * 1.25); ctx.drawImage(dot, p.x * VW + s2 / 2 - d / 2, p.y * VH + s2 / 2 - d / 2, d, d); continue; }
    ctx.fillStyle = hexA(A.col, al); ctx.fillRect(Math.round(p.x * VW), Math.round(p.y * VH), s2, s2);
  }
  if (dot) { ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false; }
}
// 3.10.1: weather as soft round motes: one small gradient made once per zone colour, drawn instead of a square (same count, same motion)
const ambDots = {};
function ambDot(col) {
  if (ambDots[col]) return ambDots[col];
  const c = document.createElement('canvas'), R = 16; c.width = c.height = R * 2; const x = c.getContext('2d'), g = x.createRadialGradient(R, R, 0, R, R, R);
  g.addColorStop(0, hexA('#ffffff', 0.95)); g.addColorStop(0.22, hexA(col, 0.95)); g.addColorStop(0.55, hexA(col, 0.35)); g.addColorStop(1, hexA(col, 0));
  x.fillStyle = g; x.fillRect(0, 0, R * 2, R * 2); return ambDots[col] = c;
}
function label(txt, x, y, col, size) { ctx.font = `500 ${Math.round((size * DPR) * 1.16)}px ${FB}`; ctx.textAlign = 'center'; const w = ctx.measureText(txt).width; ctx.fillStyle = 'rgba(10,7,6,0.74)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - w / 2 - DPR * 5, y - size * DPR * 1.02, w + DPR * 10, size * DPR * 1.42, DPR * 4); else ctx.rect(x - w / 2 - DPR * 3, y - size * DPR, w + DPR * 6, size * DPR * 1.35); ctx.fill(); ctx.fillStyle = col; ctx.fillText(txt, x, y); }
// a thin rounded life bar centred on x; ghost is where the bar stood a moment ago, shown pale so a hit reads
function thinBar(x, y, w, f, col, ghost) {
  const h = Math.max(3, Math.round(DPR * 2.5)), x0 = Math.round(x - w / 2), y0 = Math.round(y - h), r = h / 2, rr = (a, b, c, d) => { ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(a, b, Math.max(c, d), d, d / 2); else ctx.rect(a, b, c, d); ctx.fill(); };
  ctx.fillStyle = 'rgba(8,5,4,0.78)'; rr(x0 - DPR, y0 - DPR, w + DPR * 2, h + DPR * 2);
  if (ghost > f) { ctx.fillStyle = 'rgba(255,240,220,0.75)'; rr(x0, y0, w * ghost, h); }
  if (f > 0) { ctx.fillStyle = col; rr(x0, y0, w * f, h); ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(x0 + r, y0, Math.max(0, w * f - h), Math.max(1, Math.round(h * 0.35))); }
}
function hexA(hex, a) { const n = parseInt(hex.slice(1, 7), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a)).toFixed(3)})`; }
function drawPlayer(pl, drawSpr, shadow, sx, sy, drawSprX) {
  shadow(pl.x, pl.y, 0.3);
  if (pl.inv > 0 && Math.sin(G.time * 50) > 0.3 && !pl.leap && !pl.roll) return;
  const moving = Math.hypot(input.mx, input.my) > 0.15;
  const HA = heroAnim(); HERO_AN.on = false;
  const lift = (pl.hop || 0) + (moving && !(HA && HA.M.hero === 2 && !WALK_SQUASH) ? Math.abs(Math.sin(pl.step * 2.2)) * 0.05 : 0);   // 3.13: no extra bob on the painted walk
  let lx = 0, ly = 0; if (pl.swing) { const k = Math.sin(Math.min(1, pl.swing.t / pl.swing.dur) * 3.14) * 0.14; lx = Math.cos(pl.dir) * k; ly = Math.sin(pl.dir) * k; }
  { const Q = posePlayer(pl, moving); if (HA) heroDraw(pl, HA, moving, Q, drawSprX, pl.x + lx, pl.y + ly + 0.22, lift, sx, sy); else drawSprX(heroArt(Q.pose, pl.flash > 0) || hd('hero', heroPal(), pl.flash > 0, moving ? Math.floor(pl.step * 1.4) & 1 : 0), pl.x + lx, pl.y + ly + 0.22, 1, pl.face < 0, lift, Q); }
  if (HA && pl.dead) { ctx.imageSmoothingEnabled = false; return; }
  const FULL = HA && HERO_AN.full;     // the painted set draws the weapon and off-hand itself, in the hand
  const oh = P.equip.offhand;
  if (oh && !pl.whirl && !FULL && oh.base !== 'pal' && oh.base !== 'bracer') { const pa = pic(itemKey(oh)), os = Math.round(TS * (pa ? 0.6 : 0.44)), img = pa || hd(BASES[oh.base].icon, { g: RAR[oh.rar].col }); ctx.imageSmoothingEnabled = !!pa; ctx.drawImage(img, Math.round(sx(pl.x + lx) - pl.face * TS * 0.36 - os / 2), Math.round(sy(pl.y + ly) - TS * (0.2 + lift)), os, os); }
  const sets = G.st && G.st.sets; if (sets) for (const k in sets) if (sets[k] >= 3) { ctx.strokeStyle = 'rgba(63,208,112,' + (0.35 + Math.sin(G.time * 3) * 0.15).toFixed(2) + ')'; ctx.lineWidth = DPR * 2; ctx.beginPath(); ctx.ellipse(sx(pl.x), sy(pl.y) + TS * 0.06, TS * 0.42, TS * 0.2, 0, 0, 6.283); ctx.stroke(); break; }
  const w = P.equip.weapon;
  if (w && w.rar >= 3) { const gx = HA ? sx(pl.x + lx) + (HERO_AN.hx + (HERO_AN.face || pl.face) * 0.12) * TS : sx(pl.x + lx) + pl.face * TS * 0.25, gy = FULL ? sy(pl.y + ly + 0.22) + (HERO_AN.hy - 0.05) * TS : HA ? sy(pl.y + ly) + (HERO_AN.hy - 0.05) * TS : sy(pl.y + ly) - TS * (0.45 + lift), gg = ctx.createRadialGradient(gx, gy, 0, gx, gy, TS * 0.55); gg.addColorStop(0, hexA(RAR[w.rar].col, 0.4)); gg.addColorStop(1, hexA(RAR[w.rar].col, 0)); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = gg; ctx.fillRect(gx - TS * 0.55, gy - TS * 0.55, TS * 1.1, TS * 1.1); ctx.globalCompositeOperation = 'source-over'; }
  if (w && !FULL) {
    const b = BASES[w.base], pa = pic(itemKey(w)), img = pa || hd(b.icon, { g: RAR[w.rar].col }), size = Math.round(TS * (pa ? 1.05 : 0.8) * wpnLen(w)), hx = HA ? sx(pl.x + lx) + HERO_AN.hx * TS : sx(pl.x + lx) + pl.face * TS * 0.2, hy = HA ? sy(pl.y + ly) + (0.22 + HERO_AN.hy) * TS : sy(pl.y + ly) - TS * (0.22 + lift);
    ctx.imageSmoothingEnabled = !!pa; ctx.save(); ctx.translate(Math.round(hx), Math.round(hy));
    if (pl.whirl > 0) ctx.rotate((pl.spin || 0) + 0.785);
    else if (pl.swing) { const k = Math.min(1, pl.swing.t / pl.swing.dur), half = b.proj ? 0 : G.st.arc * Math.PI / 360; flairWeaponTrail(pl, img, size, half, b); ctx.rotate(pl.dir + (b.proj ? 0 : (Math.min(1, k * 1.7) * 2 - 1) * half) + 0.785); }
    else { if (pl.face < 0) ctx.scale(-1, 1); ctx.rotate(HA ? (HERO_AN.act === 'walk' ? -0.5 + Math.sin(pl.step * 2.7) * 0.07 : HERO_AN.act === 'cast' ? 0.1 : HERO_AN.act === 'hit' ? -0.75 : -0.25 + Math.sin(G.time * 2.4) * 0.04) : -0.25 + Math.sin(G.time * 2.4) * 0.05); }
    ctx.drawImage(img, Math.round(-size * 0.16), Math.round(-size * 0.84), size, size);
    ctx.restore();
  }
  ctx.imageSmoothingEnabled = false;
  {
  }
  if (buffOn('warcry')) { const a0 = G.time * 3; ctx.strokeStyle = 'rgba(255,139,43,0.7)'; ctx.lineWidth = DPR * 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(sx(pl.x), sy(pl.y) - TS * 0.2, TS * (0.55 + Math.sin(G.time * 6) * 0.03), a0 + i * 2.094, a0 + i * 2.094 + 1.4); ctx.stroke(); } }
  if (pl.chillT > 0) { ctx.fillStyle = 'rgba(127,212,255,0.25)'; ctx.beginPath(); ctx.arc(sx(pl.x), sy(pl.y) - TS * 0.2, TS * 0.5, 0, 6.283); ctx.fill(); }
}
function orb(x, y, r, frac, c1, c2, txt) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fillStyle = '#120d0b'; ctx.fill(); ctx.clip();
  const h = r * 2 * clamp(frac, 0, 1), grd = ctx.createLinearGradient(0, y - r, 0, y + r); grd.addColorStop(0, c1); grd.addColorStop(1, c2);
  ctx.fillStyle = grd; ctx.fillRect(x - r, y + r - h, r * 2, h);
  flairOrb(x, y, r, frac, c1);
  ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.4, r * 0.3, r * 0.18, -0.6, 0, 6.283); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill();
  ctx.restore();
  if (UI_RING && !S.pixel) { const R2 = r * 1.3; ctx.imageSmoothingEnabled = true; ctx.drawImage(UI_RING, x - R2, y - R2, R2 * 2, R2 * 2); ctx.imageSmoothingEnabled = false; }
  else { ctx.strokeStyle = '#6a5744'; ctx.lineWidth = DPR * 2.5; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.stroke();
    ctx.strokeStyle = '#2a1f18'; ctx.lineWidth = DPR; ctx.beginPath(); ctx.arc(x, y, r + DPR * 2, 0, 6.283); ctx.stroke(); }
  ctx.font = `${Math.round((11 * DPR) * 1.12)}px ${FB}`; ctx.textAlign = 'center'; ctx.lineWidth = DPR * 3; ctx.strokeStyle = '#0a0706'; ctx.strokeText(txt, x, y + 4 * DPR); ctx.fillStyle = '#f1ead8'; ctx.fillText(txt, x, y + 4 * DPR);
}
function drawHud() {
  const pl = G.pl, st = G.st, top = safeTop * DPR;
  if (!pl.dead) {
    const hf = clamp(pl.hp / st.maxHp, 0, 1), mf = clamp(pl.mp / st.maxMp, 0, 1), low = hf < 0.35;
    if (low) { const a = (0.35 - hf) / 0.35 * (0.34 + Math.sin(G.time * 7) * 0.14), vg = ctx.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * 0.34, VW / 2, VH / 2, Math.max(VW, VH) * 0.72); vg.addColorStop(0, 'rgba(190,20,12,0)'); vg.addColorStop(1, 'rgba(190,20,12,' + a.toFixed(3) + ')'); ctx.fillStyle = vg; ctx.fillRect(0, 0, VW, VH); }
  }
  if (G.tut && G.tut.at && !G.paused) {
    const a = G.tut.at, dx = a[0] - pl.x, dy = a[1] - pl.y, d = Math.hypot(dx, dy);
    if (d > 3.2) { const an = Math.atan2(dy, dx), R = Math.min(VW, VH) * 0.2 + Math.sin(G.time * 5) * DPR * 3, cx = VW / 2 + Math.cos(an) * R, cy = VH / 2 + Math.sin(an) * R, q = DPR * 11; ctx.save(); ctx.translate(cx, cy); ctx.rotate(an); ctx.fillStyle = '#e0b23c'; ctx.strokeStyle = '#1a0d06'; ctx.lineWidth = DPR * 2; ctx.beginPath(); ctx.moveTo(q, 0); ctx.lineTo(-q * 0.7, -q * 0.75); ctx.lineTo(-q * 0.3, 0); ctx.lineTo(-q * 0.7, q * 0.75); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); }
  }
  // xp bar
  ctx.fillStyle = '#120d0b'; ctx.fillRect(0, top, VW, DPR * 4); const capd = P.level >= LVL_CAP; ctx.fillStyle = capd ? '#6fd0ff' : '#e0b23c'; ctx.fillRect(0, top, VW * clamp(capd ? P.pg.xp / pgNeed(P.pg.lvl) : P.xp / xpNeed(P.level), 0, 1), DPR * 3);
  const r = 25 * DPR;
  orb(34 * DPR, top + 38 * DPR, r, pl.hp / st.maxHp, '#e2463c', '#7a1410', fmt(Math.max(0, Math.ceil(pl.hp))));
  orb(90 * DPR, top + 38 * DPR, r, pl.mp / st.maxMp, '#4a7dff', '#1a2a7a', fmt(Math.floor(pl.mp)));
  ctx.textAlign = 'left'; ctx.font = `${Math.round((12 * DPR) * 1.12)}px ${FB}`;
  ctx.lineWidth = DPR * 3; ctx.strokeStyle = '#0a0706';
  const anyPts = P.pts || (P.sp && opened('points')) || P.pg.pts;
  const t1 = 'Level ' + P.level + (P.pg.lvl ? ' · P' + P.pg.lvl : '') + (P.hc ? ' · HC' : '') + (anyPts ? ' +' : ''), t2 = G.rift ? (G.rift.daily ? 'Daily trial · ' : 'Rift ' + G.rift.L + ' · ') + G.map.theme.name : G.map.theme.name + ' · ' + G.floor + (G.dread ? ' · Dread ' + ROMAN[G.dread] : '');
  ctx.strokeText(t1, 122 * DPR, top + 28 * DPR); ctx.fillStyle = anyPts ? '#f4d24a' : '#e8dcc0'; ctx.fillText(t1, 122 * DPR, top + 28 * DPR);
  ctx.strokeText(t2, 122 * DPR, top + 44 * DPR); ctx.fillStyle = '#a89a80'; ctx.fillText(t2, 122 * DPR, top + 44 * DPR);
  // buffs
  let bx = 122 * DPR; const by = top + 52 * DPR;
  const chip = (txt, col) => { ctx.font = `${Math.round((10 * DPR) * 1.12)}px ${FB}`; const w = ctx.measureText(txt).width + 8 * DPR; ctx.fillStyle = 'rgba(10,7,6,0.75)'; ctx.fillRect(bx, by, w, 14 * DPR); ctx.fillStyle = col; ctx.fillRect(bx, by + 12 * DPR, w, 2 * DPR); ctx.fillText(txt, bx + 4 * DPR, by + 10 * DPR); bx += w + 4 * DPR; };
  const BN = { ironskin: ['Iron Skin', '#c9d2dc'], emberpact: ['Ember Pact', '#ff7a2f'], storm: ['Storm', '#ffe95c'], round: ['Whirling', '#8fdc4a'], pact: ['Pact', '#a878e8'], feast: ['Feast', '#a878e8'], backstab: ['Backstab', '#fff3b0'], rime: ['Rime', '#7fd4ff'], tempest: ['Tempest', '#ffe95c'], warcry: ['Cry', '#ff8b2b'], flurry: ['Flurry', '#8fdc4a'], wind: ['Wind', '#8fdc4a'], power: ['Fury', '#ff5a3a'], guard: ['Stone', '#b9b3a5'], fortune: ['Fortune', '#f4d24a'], haste: ['Gales', '#8fdc4a'], wisdom: ['Lore', '#6f9bff'] };
  // 3.10.1: a buff with a painted icon is the icon and its seconds, in the same 14 px chip (narrower than the words); one without keeps its words
  const BP = { ironskin: 's_iron', warcry: 's_warcry', flurry: 's_flurry', round: 's_whirl', pact: 's_pact', feast: 's_soulbind', backstab: 's_lethal', guard: 's_tough', power: '@b_fury', wind: '@r_wind', storm: '@r_storm', emberpact: '@r_emberpact', rime: '@r_frostheart', tempest: '@r_stormlash' }, ih = 14 * DPR, maxX = VW - 104 * DPR;
  const ichip = (k, txt, col) => {
    const key = BP[k]; if (!key || !sightOn()) return false; const at = key[0] === '@', im = at ? null : pic(key); if (!at && !im) return false;
    if (at && !atlasHas('icons', key.slice(1))) return false;
    ctx.font = `${Math.round((10 * DPR) * 1.12)}px ${FB}`; const w = ih + ctx.measureText(txt).width + 6 * DPR;
    ctx.fillStyle = 'rgba(10,7,6,0.75)'; ctx.fillRect(bx, by, w, ih);
    if (at) { if (!atlasDraw('icons', key.slice(1), bx, by, ih)) return false; } else { ctx.imageSmoothingEnabled = true; ctx.drawImage(im, bx, by, ih, ih); ctx.imageSmoothingEnabled = false; }
    if (UI_IMG.ui_chip) { ctx.imageSmoothingEnabled = true; ctx.drawImage(UI_IMG.ui_chip, bx - 1, by - 1, ih + 2, ih + 2); ctx.imageSmoothingEnabled = false; }   // sheet 129: a bronze rim
    ctx.fillStyle = col; ctx.fillRect(bx + ih, by + 12 * DPR, w - ih, 2 * DPR); ctx.fillText(txt, bx + ih + 3 * DPR, by + 10 * DPR); bx += w + 4 * DPR; return true;
  };
  for (const k in pl.buffs) if (pl.buffs[k].t > 0 && BN[k]) { const n = Math.ceil(pl.buffs[k].t); if (!ichip(k, '' + n, BN[k][1])) chip(BN[k][0] + ' ' + n, BN[k][1]); }
  if (pl.thirstT > 0) chip('Thirst x' + pl.thirstN, '#d8352f');
  { const nm = G.allies.filter(a => !a.fam).length; if (nm) chip('Minions ' + nm, '#a878e8'); }   // 3.15: the familiar is not counted as a minion
  if (pl.poisT > 0) chip('Poisoned', ELCOL.pois); if (pl.burnT > 0) chip('Burning', ELCOL.fire); if (pl.chillT > 0) chip('Chilled', ELCOL.cold);
  // 3.10.1: the boons of this descent as small medallions in what is left of the same row, never under the minimap
  { const B = sightOn() && typeof boonsOn === 'function' && boonsOn(); if (B) { const ks = Object.keys(B.st).filter(id => B.st[id] > 0).map(id => 'b_' + id).concat(Object.keys(B.pw).map(p => 'r_' + p)); for (const k of ks) { if (bx + ih > maxX) break; if (!atlasHas('icons', k)) continue; ctx.fillStyle = 'rgba(10,7,6,0.6)'; ctx.beginPath(); ctx.arc(bx + ih / 2, by + ih / 2, ih / 2, 0, 6.283); ctx.fill(); if (atlasDraw('icons', k, bx, by, ih)) { if (UI_IMG.ui_chip) { ctx.imageSmoothingEnabled = true; ctx.drawImage(UI_IMG.ui_chip, bx - 1, by - 1, ih + 2, ih + 2); ctx.imageSmoothingEnabled = false; } bx += ih + 3 * DPR; } } } }
  // boss bar
  const bb = G.boss && G.boss.aggro ? G.boss : G.mini && !G.mini.dead && G.mini.aggro ? G.mini : null;
  if (bb) {
    const b = bb, w = Math.min(VW - 124 * DPR, 360 * DPR), x = Math.max(12 * DPR, (VW - 104 * DPR - w) / 2), y = Math.max(top + 92 * DPR, ((UI.loreB || 0) + 26) * DPR), mid = x + w / 2;
    // 3.10.1: a zone boss's painted face in the bronze ring at the left; the bar and its name move right by the ring's width, so the whole stays inside today's box
    const fid = sightOn() && b.boss && typeof bossShown === 'function' && bossF(b) ? bossShown(b).face : null, fk = fid && atlasHas('faces', 'f_' + fid) && SCENES.faces && SCENES.faces.ok ? 'f_' + fid : null, fr = 17 * DPR;
    if (fid && !fk) atlasDraw('faces', 'f_' + fid, 0, 0, 0);   // asks for the faces file once if it is not in
    let bx0 = x, bw = w; if (fk) { bx0 = x + fr * 2 + 4 * DPR; bw = w - fr * 2 - 4 * DPR; }
    const f = clamp(b.hp / b.maxHp, 0, 1), m2 = bx0 + bw / 2;
    ctx.fillStyle = 'rgba(10,7,6,0.8)'; ctx.fillRect(bx0 - 2 * DPR, y - 2 * DPR, bw + 4 * DPR, 14 * DPR);
    if (sightOn()) { b._bb = b._bb === undefined || b._bb < f ? f : Math.max(f, b._bb - 0.004); if (b._bb > f) { ctx.fillStyle = 'rgba(255,220,190,0.45)'; ctx.fillRect(bx0, y, bw * b._bb, 10 * DPR); } const g = ctx.createLinearGradient(0, y, 0, y + 10 * DPR); g.addColorStop(0, b.enrage ? '#ff7a52' : '#c8382a'); g.addColorStop(1, b.enrage ? '#c0301c' : '#6e130d'); ctx.fillStyle = g; }
    else ctx.fillStyle = b.enrage ? '#ff5a3a' : '#a8261d';
    ctx.fillRect(bx0, y, bw * f, 10 * DPR);
    ctx.strokeStyle = '#6a5744'; ctx.lineWidth = DPR; ctx.strokeRect(bx0 - 2 * DPR, y - 2 * DPR, bw + 4 * DPR, 14 * DPR);
    if (fk) { const cx = x + fr, cy = y + 12 * DPR - fr; ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, fr * 0.8, 0, 6.283); ctx.fillStyle = '#0a0706'; ctx.fill(); ctx.clip(); atlasDraw('faces', fk, cx - fr * 0.82, cy - fr * 0.82, fr * 1.64); ctx.restore(); if (UI_RING) { ctx.imageSmoothingEnabled = true; ctx.drawImage(UI_RING, cx - fr * 1.06, cy - fr * 1.06, fr * 2.12, fr * 2.12); ctx.imageSmoothingEnabled = false; } }
    ctx.font = `${Math.round(18 * DPR)}px "Pirata One", serif`; ctx.textAlign = 'center'; ctx.lineWidth = DPR * 3; ctx.strokeStyle = '#0a0706'; ctx.strokeText(bossName(b), m2, y - 7 * DPR); ctx.fillStyle = '#f1ead8'; ctx.fillText(bossName(b), m2, y - 7 * DPR);
  }
  if (G.rift) {
    const R = G.rift, tt = Math.max(0, Math.ceil(R.t)), clk = Math.floor(tt / 60) + ':' + String(tt % 60).padStart(2, '0');
    const txt = R.daily ? (R.done ? 'Trial complete · step on the portal' : 'Purge the elites · ' + R.prog + '/' + R.need + ' · ' + clock(R.t)) : R.done ? 'Rift sealed · step on the portal' : R.guard ? 'Slay the Guardian · ' + clk : 'Rift ' + R.L + ' · ' + Math.min(100, Math.floor(R.prog / R.need * 100)) + '% · ' + clk;
    ctx.font = `${Math.round(15 * DPR)}px ${FB}`; ctx.textAlign = 'center'; const w = ctx.measureText(txt).width + 16 * DPR, cx = bb ? (VW - 104 * DPR) / 2 : VW / 2, y = top + (bb ? 110 : 78) * DPR;
    ctx.fillStyle = 'rgba(10,7,6,0.8)'; ctx.fillRect(cx - w / 2, y, w, 22 * DPR); ctx.fillStyle = R.t > 0 ? '#6fd0ff' : '#a89a80'; ctx.fillRect(cx - w / 2, y + 20 * DPR, w * (R.guard || R.done ? 1 : clamp(R.prog / R.need, 0, 1)), 2 * DPR); ctx.fillText(txt, cx, y + 15 * DPR);
  }
  if (G.ev) {
    const ev = G.ev, txt = 'Cursed chest · wave ' + Math.max(1, ev.wave) + '/' + ev.waves + ' · ' + Math.max(0, Math.ceil(ev.t)) + 's';
    ctx.font = `${Math.round(15 * DPR)}px ${FB}`; ctx.textAlign = 'center'; const w = ctx.measureText(txt).width + 16 * DPR, y = top + 78 * DPR;
    ctx.fillStyle = 'rgba(10,7,6,0.8)'; ctx.fillRect(VW / 2 - w / 2, y, w, 22 * DPR); ctx.fillStyle = ev.t > 0 ? '#b46cff' : '#a89a80'; ctx.fillRect(VW / 2 - w / 2, y + 20 * DPR, w * clamp(ev.t / 36, 0, 1), 2 * DPR); ctx.fillText(txt, VW / 2, y + 15 * DPR);
  }
  drawStoryChip(top, bb);
  // low life vignette
  if (pl.hp / st.maxHp < 0.3) { const a = 0.25 + Math.sin(G.time * 6) * 0.1; const grd = ctx.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * 0.3, VW / 2, VH / 2, Math.max(VW, VH) * 0.7); grd.addColorStop(0, 'rgba(168,38,29,0)'); grd.addColorStop(1, `rgba(168,38,29,${a})`); ctx.fillStyle = grd; ctx.fillRect(0, 0, VW, VH); }
  // joystick
  if (joy.on) { ctx.strokeStyle = 'rgba(232,220,192,0.25)'; ctx.lineWidth = DPR * 2; ctx.beginPath(); ctx.arc(joy.ax * DPR, joy.ay * DPR, 44 * DPR, 0, 6.283); ctx.stroke(); ctx.fillStyle = 'rgba(232,220,192,0.3)'; ctx.beginPath(); ctx.arc((joy.ax + input.mx * 44) * DPR, (joy.ay + input.my * 44) * DPR, 20 * DPR, 0, 6.283); ctx.fill(); }
  drawMini(top); famDrawHud();
}
function drawMini(top) {
  const m = G.map;
  const key = m.px + ',' + m.py + ',' + G.floor;
  if (!miniCv) { miniCv = document.createElement('canvas'); }
  if (miniCv.width !== m.w) { miniCv.width = m.w; miniCv.height = m.h; miniDirty = true; }
  if (miniDirty || key !== miniKey) {
    miniKey = key; miniDirty = false;
    const x = miniCv.getContext('2d'), id = x.createImageData(m.w, m.h), d = id.data;
    for (let i = 0; i < m.w * m.h; i++) if (m.seen[i] && m.t[i]) { const v = m.vis[i] ? 200 : 120; d[i * 4] = v; d[i * 4 + 1] = v * 0.88; d[i * 4 + 2] = v * 0.7; d[i * 4 + 3] = 255; }
    x.putImageData(id, 0, 0);
  }
  const draw = (x0, y0, size, a, bg, framed) => {
    const fr = framed && sightOn() && UI_IMG.ui_mini;   // 3.10.1: the bronze frame (sheet 129) over the same box, a little more solid behind
    ctx.fillStyle = `rgba(10,7,6,${fr ? Math.max(bg, 0.82) : bg})`; ctx.fillRect(x0 - 2, y0 - 2, size + 4, size + 4);
    if (!fr) { ctx.strokeStyle = '#4a3c2e'; ctx.lineWidth = DPR; ctx.strokeRect(x0 - 2, y0 - 2, size + 4, size + 4); }
    ctx.globalAlpha = a; ctx.drawImage(miniCv, x0, y0, size, size); ctx.globalAlpha = 1;
    const k = size / m.w, u = Math.max(3 * DPR, k), dot = (x, y, c, s) => { ctx.fillStyle = c; ctx.fillRect(x0 + x * k - s / 2, y0 + y * k - s / 2, s, s); };
    if (m.stairs && m.seen[Math.floor(m.stairs.y) * m.w + Math.floor(m.stairs.x)]) dot(m.stairs.x, m.stairs.y, '#e2622b', u * 1.3);
    for (const p of G.props) if (!p.used && !p.nomark && p.k !== 'barrel' && p.k !== 'trace' && m.seen[Math.floor(p.y) * m.w + Math.floor(p.x)]) dot(p.x, p.y, MINI_COL[p.k] || '#e0b23c', u * 0.8);
    famMini(dot, m, u);   // 3.15
    if (G.fin && m.seen[Math.floor(G.fin.y) * m.w + Math.floor(G.fin.x)]) dot(G.fin.x, G.fin.y, '#ffb060', u * 1.3);
    for (const e of G.ens) if (!e.dead && (e.elite || e.boss || e.anchor || e.key === 'hoarder') && visAt(e.x, e.y)) dot(e.x, e.y, e.boss ? '#d8352f' : e.anchor ? '#ff9a3a' : e.key === 'hoarder' ? '#ffd23a' : e.mini ? '#ff8b2b' : RAR[e.elite].col, u);
    dot(G.pl.x, G.pl.y, Math.sin(G.time * 8) > 0 ? '#ffffff' : '#8fdc4a', u);
    if (fr) { const W = (size + 4) / 0.94, o = (W - size - 4) / 2; ctx.imageSmoothingEnabled = true; ctx.drawImage(fr, x0 - 2 - o, y0 - 2 - o, W, W); ctx.imageSmoothingEnabled = false; }
  };
  const size = Math.round(84 * DPR);
  draw(VW - size - 10 * DPR, top + 12 * DPR, size, 0.85, 0.6, true);
  if (G.bigMap) { const b = Math.round(Math.min(VW * 0.9, VH * 0.6)); draw(Math.round((VW - b) / 2), Math.round(VH * 0.46 - b / 2), b, 0.8, 0.72); }
}
