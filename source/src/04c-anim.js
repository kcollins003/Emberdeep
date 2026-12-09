/* ============ ANIMATION: painted frames, loaded when a floor needs them ============ */
// A creature with an entry in ANIM_SRC has a sheet of painted frames in its own file (anim/<name>.webp), cut into acts: idle, walk, attack, cast, hit, death.
// The four-pose strip that ships inside the page stays as the fallback: it is what you see until the sheet has loaded, when it cannot load (offline, first visit),
// and when "Four-pose monsters" is on. Nothing here changes damage, timing or what the player can do; it reads the same state the old poses read.
const ANIMS = {}, ANIM_FADE = 0.38;
let animFloor = 0;
function animOn() { return !S.pixel && !S.still && typeof ANIM_SRC !== 'undefined'; }
// 3.10.1 "Sight": the new drawing (hit frames, breath, fog edge, ice, icons...). Off in pixel mode; window.__noSight turns it off for the frame-time comparison.
function sightOn() { return !S.pixel && !window.__noSight; }
// start loading one creature's frames (once); the picture is cut into one canvas per frame
function animLoad(key) {
  if (ANIMS[key] || !ANIM_SRC[key]) return;
  const M = ANIM_SRC[key], A = ANIMS[key] = { ok: false, f: [], t: {}, M, used: animFloor }, im = new Image();
  im.onload = () => {
    const C = M.cell;
    for (let i = 0; i < M.n; i++) { const c = document.createElement('canvas'); c.width = c.height = C; c.art = (M.hero ? 1.98 : 1.7) * C / M.ref; c.fk = (C - 6) / C; c.cre = M.hero ? 0 : 1; c.getContext('2d').drawImage(im, (i % M.cols) * C, Math.floor(i / M.cols) * C, C, C, 0, 0, C, C); A.f.push(c); }
    A.ok = true;
  };
  im.onerror = () => { A.bad = true; };
  im.src = M.src;
}
// the frames for a creature, or null while the four-pose strip should be used
function animFor(d) {
  if (!animOn() || !d) return null;
  if (d._ak === undefined) artFor(d, 0);
  // a monster that used to be a recolour of another body may have a sheet of its own now (the manifest lists it under "own")
  if (d._an === undefined) { d._an = null; for (const q in ANIM_SRC) if (ANIM_SRC[q].own && ANIM_SRC[q].own === d.name) d._an = q; }
  const k = d._an || d._ak; if (!k || !ANIM_SRC[k]) return null;
  const A = ANIMS[k]; if (!A) { animLoad(k); return null; }
  A.used = animFloor; return A.ok ? A : null;
}
// a new floor: ask for what stands on it, and let go of whatever the last two floors did not use
function animZone() {
  animFloor++;
  if (G.map) for (const k in tileCache) if (k.split('|')[0] !== G.map.theme.name) delete tileCache[k];   // 3.7: another zone's tiles and wall caps are let go with its animation
  if (!animOn()) { for (const k in ANIMS) delete ANIMS[k]; return; }
  if (typeof sightBodies === 'function') sightBodies();
  for (const e of G.ens) animFor(e.d);
  // 3.10.1: a hero sheet that is not the hero's own class (the Company's, a class played earlier) goes like a monster's once two floors pass without it
  const own = 'hero_' + (P && P.origin || 'warrior');
  for (const k in ANIMS) if (ANIMS[k].used < animFloor - 1 && (!ANIMS[k].M.hero || (sightOn() && k !== own && k !== own + '_l' && k !== own + '_h'))) delete ANIMS[k];
}
function animMem() { let b = 0; for (const k in ANIMS) { const A = ANIMS[k]; if (!A.ok) continue; let n = A.f.length; for (const t in A.t) n += A.t[t].filter(Boolean).length; for (const c of A.f) if (c.w) n++; b += n * A.M.cell * A.M.cell * 4; } return b; }
// one frame, recoloured or whitened on first use
function animFrame(A, i, tint, white) {
  let c = A.f[i]; if (!c) return null;
  if (tint) {
    const T = A.t[tint] || (A.t[tint] = []);
    if (!T[i]) { const L = artLum(tint), o = document.createElement('canvas'); o.width = o.height = c.width; o.art = c.art; o.fk = c.fk; o.cre = 1; const x = o.getContext('2d');
      x.drawImage(c, 0, 0); x.globalCompositeOperation = 'color'; x.globalAlpha = 0.82; x.fillStyle = tint; x.fillRect(0, 0, o.width, o.height);
      if (L > 0.7) { x.globalCompositeOperation = 'soft-light'; x.globalAlpha = 0.75; x.fillStyle = '#ffffff'; x.fillRect(0, 0, o.width, o.height); }
      else if (L < 0.25) { x.globalCompositeOperation = 'multiply'; x.globalAlpha = 0.35; x.fillStyle = tint; x.fillRect(0, 0, o.width, o.height); }
      x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.drawImage(c, 0, 0); T[i] = o; }
    c = T[i];
  }
  if (white) { if (!c.w) { const w = document.createElement('canvas'); w.width = w.height = c.width; w.art = c.art; w.fk = c.fk; const x = w.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, w.width, w.height); c.w = w; } return c.w; }
  return c;
}
// which frame a creature shows now. Returns AN: i (frame), j (next frame fading in, or -1), k (how far the fade is), act.
const AN = { i: 0, j: -1, k: 0, act: 'idle' };
function animPick(e, A, still) {
  const M = A.M.acts, t = G.time, a = e._a || (e._a = { st: -9, ht: -9, ag: t - 9, ph: 0, mv: -9, px: e.x, py: e.y, id: Math.random() * 9, w: 0, m: 0, f: 0, g: e.aggro ? 1 : 0 });
  // moments: the blow lands, the arrow leaves, a hit is taken, the creature first notices the hero
  if (a.w && !(e.windT > 0)) a.st = t; a.w = e.windT > 0 ? 1 : 0;
  if (a.m && !(e.aimT > 0) && e.lunge > 0) a.st = t; a.m = e.aimT > 0 ? 1 : 0;
  if (e.flash > 0 && !a.f) a.ht = t; a.f = e.flash > 0 ? 1 : 0;
  if (e.aggro && !a.g) a.ag = t; a.g = e.aggro ? 1 : 0;
  // walking is measured in ground covered, so the feet keep pace with the body
  const dd = Math.hypot(e.x - a.px, e.y - a.py); a.px = e.x; a.py = e.y;
  if (dd > 0.0005 && dd < 1) { a.ph += dd / ((A.M.stride || 1) * (e.scale || e.sc || 1)); if (dd > 0.004) a.mv = t; }
  // 3.10.1: a hero sheet (Hollows, the Company) has no "attack": it strikes with the hero's own slash, chop or thrust
  const sty = e.d ? e.d._sty : e.kind && typeof ALLY !== 'undefined' && ALLY[e.kind] ? ALLY[e.kind]._sty : null, atk = M.attack || (M.slash && sightOn() ? M[sty] || M.slash : null), n = atk ? atk[0].length : 0, half = Math.max(1, n >> 1); AN.j = -1; AN.k = 0;
  // a run of frames where the first is held longer and each melts into the next: w is how much longer the first one lasts
  const held = (act, fr, p, w) => { const m = fr.length, tot = m - 1 + w; let q = clamp(p, 0, 0.999) * tot, fi = 0, len = w; while (q >= len && fi < m - 1) { q -= len; fi++; len = 1; } const fk = q / len; AN.act = act; AN.i = fr[fi]; if (fi < m - 1 && fk > 0.62) { AN.j = fr[fi + 1]; const u = (fk - 0.62) / 0.38; AN.k = u * u * (3 - 2 * u); } };
  // the wind-up: the last frame of it (the swing starting) only shows in the final stretch, so the tell reads as a held pose and then a snap
  const wind = (fr, p) => { const m = fr.length; AN.act = 'attack'; if (m < 2 || p >= 0.72) { AN.i = fr[m - 1]; return; } const q = p / 0.72 * (m - 1), fi = Math.min(m - 2, Math.floor(q)), fk = q - fi; AN.i = fr[fi]; if (m > 2 && fi < m - 2 && fk > 0.6) { AN.j = fr[fi + 1]; AN.k = (fk - 0.6) / 0.4; } };
  if (e.atkAt > a.st) a.st = e.atkAt;
  const seq = (act, fr, p) => { AN.act = act; AN.i = fr[Math.min(fr.length - 1, Math.floor(clamp(p, 0, 0.999) * fr.length))]; };
  const loop = (act, fr, ph) => { const m = fr.length, q = ((ph % 1) + 1) % 1 * m, fi = Math.floor(q), fk = q - fi; AN.act = act; AN.i = fr[fi]; if (m > 1 && fk > 1 - ANIM_FADE) { AN.j = fr[(fi + 1) % m]; const u = (fk - (1 - ANIM_FADE)) / ANIM_FADE; AN.k = u * u * (3 - 2 * u); } };
  if (e.freezeT > 0 || e.ice) { AN.act = 'idle'; AN.i = M.idle[0][0]; }
  else if (atk && e.windT > 0) wind(atk[0].slice(0, half), 1 - e.windT / 0.42);                                            // the wind-up is the tell
  else if (atk && e.aimT > 0) seq('attack', atk[0].slice(0, n - 1), 1 - e.aimT / 0.4);
  else if (atk && e.chargeT > 0) { AN.act = 'attack'; AN.i = atk[0][0]; }
  else if (atk && e.dashT > 0) { AN.act = 'attack'; AN.i = atk[0][Math.min(half, n - 1)]; }                                // mid-charge: the lunge
  else if (M.cast && e.fuse > 0) loop('cast', M.cast[0], t * 7);                                                            // about to burst
  else if (atk && e.ai === 'lobber' && e.lunge > 0) seq('attack', atk[0], 1 - e.lunge / 0.2);
  else if (atk && e.kind && e.lunge > 0) seq('attack', atk[0], 1 - e.lunge / 0.2);                                         // a minion's quick strike
  else if (M.cast && e.castAt && t - e.castAt < M.cast[0].length * M.cast[1] / 1000) seq('cast', M.cast[0], (t - e.castAt) / (M.cast[0].length * M.cast[1] / 1000));
  else if (atk && t - a.st < 0.44) { if (e.ai === 'ranged') seq('attack', atk[0].slice(n - 1), 0); else held('attack', atk[0].slice(half), (t - a.st) / 0.44, 1.5); }   // the blow lands and hangs a moment, then the recovery
  else if (M.hit && sightOn() && e.hitAt !== undefined && t - e.hitAt < (e.boss ? 0.14 : 0.09) && t >= e.hitAt) seq('hit', M.hit[0], (t - e.hitAt) / (e.boss ? 0.14 : 0.09));   // 3.10.1: a blow shows (DoT ticks do not)
  else if (M.hit && !sightOn() && t - a.ht < M.hit[1] / 1000 * M.hit[0].length && !e.boss) seq('hit', M.hit[0], (t - a.ht) / (M.hit[1] / 1000 * M.hit[0].length));
  else if (M.hit && e.boss && t - a.ht < 0.16 && e.stunT > 0) seq('hit', M.hit[0], (t - a.ht) / 0.16);
  else if (M.walk && !still && t - a.mv < 0.14) loop('walk', M.walk[0], a.ph);
  else if (M.cast && !e.boss && !e.kind && t - a.ag < 0.46) loop('cast', M.cast[0], (t - a.ag) / 0.46);                    // it has seen you
  else loop('idle', M.idle[0], (t + a.id) / (M.idle[1] / 1000 * M.idle[0].length));
  return AN;
}
// draw a creature from its painted frames. Q is the pose the code worked out for the old strips; most of it is dialled down, because the paint now carries the motion.
function animDraw(e, A, still, Q, white, drawSprX, x, y, sc, tint) {
  const F = animPick(e, A, still), fly = A.M.fly;
  Q.r *= 0.3; Q.sx = 1 + (Q.sx - 1) * 0.45; Q.sy = 1 + (Q.sy - 1) * 0.45; if (!fly) Q.lift *= 0.4;
  if (F.act === 'idle' && !(e.freezeT > 0) && !e.ice && !white && sightOn() && e._a) Q.sy *= 1 + 0.01 * (1 + Math.sin(G.time * 2.1 + e._a.id * 2.7));   // 3.10.1: breath, 2% at most, scaled from the feet
  if (e.kbAt !== undefined && sightOn()) { const p = (G.time - e.kbAt) / 0.12; if (p >= 0 && p < 1) { const k = 1 - p, o = 0.1 * k * k * (3 - 2 * k); x += e.kbx * o; y += e.kby * o; } }   // 3.10.1: a crit pushes the picture back a tenth of a tile for 120 ms (drawn only)
  const flip = e.face < 0, ga = ctx.globalAlpha, c0 = animFrame(A, F.i, tint, white);
  if (F.j >= 0 && !white) { ctx.globalAlpha = ga * (1 - F.k * 0.55); drawSprX(c0, x, y, sc, flip, 0, Q); ctx.globalAlpha = ga * F.k; drawSprX(animFrame(A, F.j, tint, false), x, y, sc, flip, 0, Q); ctx.globalAlpha = ga; }
  else drawSprX(c0, x, y, sc, flip, 0, Q);
  if (tint === ICE_T && !white) { const r = iceRim(c0); if (r) { ctx.globalAlpha = ga * (e.thawT > 0 ? 0.4 : 0.85); drawSprX(r, x, y, sc, flip, 0, Q); ctx.globalAlpha = ga; } }   // 3.10.1: the pale rim of the ice
}
/* ---- the dead stay where they fall ---- */
function animBody(e) {
  const A = animFor(e.d); if (!A || !A.M.acts.death || e.egg || e.fixed || e.ai === 'exploder' || e.d.split) return false;   // what bursts or splits leaves nothing to lie there
  const pl = G.pl, d = Math.hypot(e.x - pl.x, e.y - pl.y) || 1, g = GAIT[e.d.spr];
  FL.bodies.push({ k: e.d._an || e.d._ak, tint: e.d._an ? null : e.d._at, x: e.x, y: e.y, sc: e.scale, face: e.face, t: G.time, kx: (e.x - pl.x) / d, ky: (e.y - pl.y) / d, lift: g === 'fly' ? 0.22 : g === 'float' ? 0.12 : 0, keep: !!e.boss });
  if (FL.bodies.length > 26) { const i = FL.bodies.findIndex(b => !b.keep); FL.bodies.splice(i < 0 ? 0 : i, 1); }
  return true;
}
function flairBodies(sx, sy, drawSprX, seenAt) {
  if (!FL.bodies.length) return;
  const t = G.time;
  for (let bi = FL.bodies.length - 1; bi >= 0; bi--) {
    const b = FL.bodies[bi], A = ANIMS[b.k], age = t - b.t;
    if (!b.keep && age > 22) { FL.bodies.splice(bi, 1); continue; }
    if (!A || !A.ok || !seenAt(b.x, b.y)) continue;
    A.used = animFloor;
    const D = A.M.acts.death, fr = D[0], ms = D[1], op = D[2] || {}; let i = fr.length - 1, k = 1, acc = 0;
    for (let q = 0; q < fr.length - 1; q++) { const d = ms[q] / 1000; if (age < acc + d) { i = q; k = (age - acc) / d; break; } acc += d; }
    const tot = ms.reduce((s, v) => s + v, 0) / 1000, p = Math.min(1, age / tot), ease = p * p * (3 - 2 * p), Q = poseReset(), last = i === fr.length - 1;
    // knocked away from the blow, a short drop, then it settles
    const slide = ease * 0.24 * Math.min(1.6, b.sc), bx = b.x + b.kx * slide, by = b.y + b.ky * slide * 0.6; Q.lift = b.lift * (1 - ease) + (i === fr.length - 2 ? Math.sin(k * 3.14) * 0.05 : 0);
    if (last) { const s = age - tot; if (s < 0.22) { const w = Math.sin(s / 0.22 * 3.14); Q.sy = 1 - 0.1 * w; Q.sx = 1 + 0.06 * w; } }
    const mir = f => !!(op.flip && op.flip.includes(f)), flip = b.face < 0, fade = b.keep ? 1 : age > 17 ? Math.max(0, 1 - (age - 17) / 5) : 1, ga = ctx.globalAlpha;
    ctx.globalAlpha = ga * fade * (last ? 0.94 : 1);
    const c0 = animFrame(A, fr[i], b.tint, age < 0.07); if (!c0) continue;
    if (!last && k > 0.5) { const u = (k - 0.5) / 0.5, s2 = u * u * (3 - 2 * u); ctx.globalAlpha = ga * fade * (1 - s2 * 0.55); drawSprX(c0, bx, by + 0.22 * b.sc, b.sc, flip !== mir(fr[i]), 0, Q); ctx.globalAlpha = ga * fade * s2; drawSprX(animFrame(A, fr[i + 1], b.tint, false), bx, by + 0.22 * b.sc, b.sc, flip !== mir(fr[i + 1]), 0, Q); }
    else drawSprX(c0, bx, by + 0.22 * b.sc, b.sc, flip !== mir(fr[i]), 0, Q);
    ctx.globalAlpha = ga;
  }
}

/* ---- the hero: the same painted frames, three times over (unarmoured, standard, heavy), mixed per frame by what is worn ---- */
// Each frame has a map of which part of the picture is head, chest, arms and legs (made at build time from the paint, art/hero_masks.py). The helm picks which painting the head
// comes from, the chest the body, the gloves the arms, the boots the legs. Until a class has all three paintings and its map, it keeps the four poses.
const HERO_AN = { st: -9, cs: -9, c0: 0, ht: -9, h0: 0, dead: 0, hx: 0, hy: 0, act: 'idle', on: false };
function heroAnim() {
  if (!animOn() || !P) return null;
  const key = 'hero_' + (P.origin || 'warrior'), M = ANIM_SRC[key]; if (!M) return null;
  if (!(M.mask && ANIM_SRC[key + '_l'] && ANIM_SRC[key + '_h'])) return null;      // a class keeps its four poses until all three paintings exist, so worn gear always shows
  animLoad(key); const A = ANIMS[key]; if (!A.ok) return null;
  {
    animLoad(key + '_l'); animLoad(key + '_h');
    if (!A.mk) { const mk = A.mk = { ok: false, f: [] }, im = new Image(); im.onload = () => { mk.im = im; mk.ok = true; }; im.src = M.mask; }
    A.L = ANIMS[key + '_l']; A.H = ANIMS[key + '_h']; if (!(A.L.ok && A.H.ok && A.mk.ok)) return null;     // all or nothing, so the hero never pops between looks
    A.mix = true;
  }
  A.key = key; return A;
}
// the four region pictures for one frame, cut from the map on first use
function heroRegions(A, i) {
  const mk = A.mk; if (mk.f[i]) return mk.f[i];
  const C = A.M.cell, rows = Math.ceil(A.M.n / A.M.cols), out = [];
  for (let k = 0; k < 4; k++) { const c = document.createElement('canvas'); c.width = c.height = C; c.getContext('2d').drawImage(mk.im, (i % A.M.cols) * C, (k * rows + Math.floor(i / A.M.cols)) * C, C, C, 0, 0, C, C); out.push(c); }
  return mk.f[i] = out;
}
function heroFrame(A, i, white) {
  let c = A.f[i]; if (!c) return null;
  if (A.mix) {
    const E = P.equip, look = heroLook(), tint = [E.helm, E.chest, E.gloves, E.boots].map(it => it && it.rar >= 3 ? RAR[it.rar].col : ''), T = [A.L, A, A.H];
    const brace = E.offhand && E.offhand.base === 'bracer' ? ['#8d6a45', '#aeb6c0', '#e2c46a'][itemTier(E.offhand)] : '';      // vambraces show as leather, steel or gilt along the arms
    const same = look[0] === look[1] && look[1] === look[2] && look[2] === look[3] && !tint.some(v => v) && !brace;
    if (same) c = T[look[0]].f[i] || c;
    else {
      const id = look.join('') + tint.join(',') + brace, HC = A.hc || (A.hc = {}); let fr = HC[id];
      if (!fr) { const ks = Object.keys(HC); if (ks.length > 5) delete HC[ks[0]]; fr = HC[id] = []; }
      if (!fr[i]) {
        const C = c.width, o = document.createElement('canvas'), t = document.createElement('canvas'), R = heroRegions(A, i); o.width = o.height = t.width = t.height = C; o.art = c.art; o.fk = c.fk;
        const x = o.getContext('2d'), tx = t.getContext('2d'); x.globalCompositeOperation = 'lighter';
        for (let r = 0; r < 4; r++) {
          tx.globalCompositeOperation = 'source-over'; tx.globalAlpha = 1; tx.clearRect(0, 0, C, C); tx.drawImage(T[look[r]].f[i] || c, 0, 0);
          if (tint[r]) { tx.globalCompositeOperation = 'source-atop'; tx.globalAlpha = 0.22; tx.fillStyle = tint[r]; tx.fillRect(0, 0, C, C); tx.globalAlpha = 1; }
          if (r === 2 && brace) { tx.globalCompositeOperation = 'source-atop'; tx.globalAlpha = 0.62; tx.fillStyle = brace; tx.fillRect(0, 0, C, C); tx.globalAlpha = 0.35; const sh = tx.createLinearGradient(0, 0, C, C); sh.addColorStop(0.35, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, '#fff'); sh.addColorStop(0.65, 'rgba(255,255,255,0)'); tx.fillStyle = sh; tx.fillRect(0, 0, C, C); tx.globalAlpha = 1; }
          tx.globalCompositeOperation = 'destination-in'; tx.drawImage(R[r], 0, 0); x.drawImage(t, 0, 0);
        }
        fr[i] = o;
      }
      c = fr[i];
    }
  }
  if (white) { if (!c.w) { const w = document.createElement('canvas'); w.width = w.height = c.width; w.art = c.art; w.fk = c.fk; const x = w.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, w.width, w.height); c.w = w; } return c.w; }
  return c;
}
// which frame the hero shows now: reads the same state the old four poses read
function heroPick(pl, A, moving) {
  const M = A.M.acts, t = G.time, H = HERO_AN, now = performance.now() / 1000; AN.j = -1; AN.k = 0; AN.bl = 0; AN.fi = AN.fj = undefined; AN.row = ''; AN.hold = 0; AN.mv = ''; AN.ag = -1; AN.agk = 0;
  const seq = (act, fr, p) => { AN.act = act; AN.i = fr[Math.min(fr.length - 1, Math.floor(clamp(p, 0, 0.999) * fr.length))]; };
  const loop = (act, fr, ph, fade) => { const m = fr.length, q = ((ph % 1) + 1) % 1 * m, fi = Math.floor(q), fk = q - fi; AN.act = act; AN.i = fr[fi]; if (m > 1 && fk > 1 - fade) { AN.j = fr[(fi + 1) % m]; const u = (fk - (1 - fade)) / fade; AN.k = u * u * (3 - 2 * u); } };
  if (pl.castT > H.c0 + 0.01) H.cs = t; H.c0 = pl.castT || 0;
  if (pl.hitT > H.h0 + 0.01) H.ht = t; H.h0 = pl.hitT || 0;
  if (pl.dead) { if (!H.dead) H.dead = now; const D = M.death; if (!D) { AN.act = 'idle'; AN.i = M.idle[0][0]; return AN; } const fr = D[0], ms = D[1]; let age = now - H.dead, i = fr.length - 1, acc = 0, k = 0;
    for (let q = 0; q < fr.length - 1; q++) { const d = ms[q] / 1000; if (age < acc + d) { i = q; k = (age - acc) / d; break; } acc += d; }
    AN.act = 'death'; AN.i = fr[i]; if (i < fr.length - 1 && k > 0.55) { AN.j = fr[i + 1]; const u = (k - 0.55) / 0.45; AN.k = u * u * (3 - 2 * u); } return AN; }
  H.dead = 0;
  if (A.M.hero === 2) {
    // the full set: a painted roll, and a strike that suits the weapon in hand (a sword slashes, an axe or mace chops overhead, a dagger, spear or staff thrusts)
    const st = heroStyle(), sw = M[st][0];
    if (pl.roll) seq('roll', M.roll[0], pl.roll.t / pl.roll.dur);
    else if (pl.leap) { const k = Math.min(1, pl.leap.t / pl.leap.dur); AN.act = 'leap'; AN.i = M.chop[0][k < 0.62 ? 0 : 2]; }
    else if (pl.whirl > 0) { AN.act = 'whirl'; if (sightOn()) { const W = [M.slash[0][1], M.flourish ? M.flourish[0][1] : M.slash[0][2], M.chop[0][2], M.thrust[0][2]]; AN.i = W[Math.floor((pl.spin || 0) / 1.5708) % 4]; } else AN.i = M.slash[0][2]; }   // 3.10.1: whirlwind runs through the strikes as it turns (3.15: with sheet E, its back-view turn for the second quarter)
    else if (pl.swing) {
      // 3.15 B: the move is the next one in the weapon's sequence (strikeMove, below); each move has its own frame timing, with the blow on screen before the hit lands at 0.38
      const mv = strikeMove(pl, M, st), fr = M[mv][0], cut = STRIKE_CUT[mv] || STRIKE_CUT.slash, k = Math.min(1, pl.swing.t / pl.swing.dur); let fi = 0; for (let q = 0; q < 4; q++) if (k >= cut[q]) fi = q;
      AN.act = 'attack'; AN.mv = mv; AN.i = fr[fi]; const nx = fi < 3 ? cut[fi + 1] : 1, u = (k - cut[fi]) / (nx - cut[fi]); if (fi < 3 && fi !== 0 && u > 0.55 && mv !== 'sweep') { AN.j = fr[fi + 1]; AN.k = (u - 0.55) / 0.45; }   // 3.16.1: the sweep's frames turn the body (back, front, side): cut, not cross-faded (a front view half over a side view read as a double figure)
      if (mv === 'flourish' && fi >= 1 && fi <= 2 && sightOn()) { AN.ag = fr[fi - 1]; AN.agk = 1 - u; }   // the flourish's after-image: the pose just left, fading
    }
    else if (t - H.cs < 0.5) { const fr = M.cast[0], p = (t - H.cs) / 0.5, q = clamp(p, 0, 0.999) * fr.length, fi = Math.floor(q), fk = q - fi; AN.act = 'cast'; AN.i = fr[fi]; if (fi < fr.length - 1 && fk > 0.5) { AN.j = fr[fi + 1]; AN.k = (fk - 0.5) / 0.5; } }
    else if (t - H.ht < 0.26) seq('hit', M.hit[0], (t - H.ht) / 0.26);
    else { heroWalkPick(pl, M, moving, loop); return AN; }   // 3.13: the walk eases in and out and settles its feet (below)
    H.hold = null; H.wl = 0;   // 3.13 B2: any other act turns him side-on; the walk (row or side) comes back, blended in, on the next step
    return AN;
  }
  const atk = M.attack ? M.attack[0] : null, n = atk ? atk.length : 0;
  if (pl.roll) { AN.act = 'roll'; AN.i = M.walk ? M.walk[0][2 % M.walk[0].length] : M.idle[0][0]; }
  else if (atk && pl.leap) { const k = Math.min(1, pl.leap.t / pl.leap.dur); AN.act = 'attack'; AN.i = atk[k < 0.6 ? Math.min(1, n - 1) : Math.min(3, n - 1)]; }
  else if (atk && pl.whirl > 0) { AN.act = 'whirl'; AN.i = atk[Math.min(3, n - 1)]; }
  else if (atk && pl.swing) {
    // wind-up, the blow, and a recovery that lingers: the blow frames sit where the damage lands
    const k = Math.min(1, pl.swing.t / pl.swing.dur), cut = n >= 6 ? [0, 0.13, 0.26, 0.38, 0.56, 0.8] : [0, 0.26, 0.38, 0.62]; let fi = 0; for (let q = 0; q < Math.min(n, cut.length); q++) if (k >= cut[q]) fi = q;
    AN.act = 'attack'; AN.i = atk[fi]; const nx = cut[fi + 1] === undefined ? 1 : cut[fi + 1], u = (k - cut[fi]) / (nx - cut[fi]); if (fi < Math.min(n, cut.length) - 1 && u > 0.6 && fi !== 1) { AN.j = atk[fi + 1]; AN.k = (u - 0.6) / 0.4; }
  }
  else if (M.cast && t - H.cs < 0.5) { const fr = M.cast[0], p = (t - H.cs) / 0.5, q = clamp(p, 0, 0.999) * fr.length, fi = Math.floor(q), fk = q - fi; AN.act = 'cast'; AN.i = fr[fi]; if (fi < fr.length - 1 && fk > 0.5) { AN.j = fr[fi + 1]; AN.k = (fk - 0.5) / 0.5; } }
  else if (M.hit && t - H.ht < 0.26) seq('hit', M.hit[0], (t - H.ht) / 0.26);
  else if (M.walk && moving) loop('walk', M.walk[0], pl.step / 2.3, 0.45);
  else loop('idle', M.idle[0], t / (M.idle[1] / 1000 * M.idle[0].length), ANIM_FADE);
  return AN;
}
// how the weapon in hand is used, where its grip is on its picture (fractions; the picture lies grip bottom-left, tip top-right) and how long it is drawn, in tiles
const WPN = { sword: ['slash', 0.2, 0.8, 1.0], axe: ['chop', 0.2, 0.8, 1.02], mace: ['chop', 0.2, 0.8, 0.95], dagger: ['thrust', 0.24, 0.76, 0.48], spear: ['thrust', 0.4, 0.6, 1.5], staff: ['thrust', 0.38, 0.62, 1.35] };
// 3.14: a held weapon's length against a sword's, the same everywhere a figure holds one (dungeon, pixel and four-pose paths, the doll, the camp strip, the death screen); item icons stay full size
function wpnLen(it) { const W = it && BASES[it.base] && WPN[BASES[it.base].icon]; return (W ? W[3] : 1) / WPN.sword[3]; }
function heroStyle() { const w = P.equip.weapon; return w && WPN[BASES[w.base].icon] ? WPN[BASES[w.base].icon][0] : 'slash'; }
/* ---- 3.15 B: per-weapon strikes (painted heroes with sheet E only; drawing only: damage, reach, swing length and the moment the hit lands are the game's, untouched) ----
   Each swing plays the next move of the weapon's sequence; the count starts again after STRIKE_RESET seconds without a swing. A class whose sheet E is not packed (no
   backhand/flourish/sweep/smash acts) keeps the 3.14 strike for its weapon. The first move of every sequence is the 3.14 strike, so a single swing looks as before. */
const STRIKE_SEQ = { dagger: ['thrust', 'backhand', 'flourish'], sword: ['slash', 'backhand'], axe: ['chop', 'sweep'], mace: ['chop', 'smash'], spear: ['thrust', 'sweep'], staff: ['thrust', 'smash', 'sweep'] };
const STRIKE_RESET = 1.2;
// where each frame of a move starts, as a share of the swing (the hit lands at 0.38 whatever the move): 3.14's slash/chop/thrust, and sheet E's rows
const STRIKE_CUT = { slash: [0, 0.17, 0.33, 0.68], chop: [0, 0.17, 0.33, 0.68], thrust: [0, 0.17, 0.33, 0.68],
  backhand: [0, 0.2, 0.36, 0.62],    // cocked over the far shoulder, out, the full reach (on screen as the hit lands), guard
  flourish: [0, 0.13, 0.33, 0.7],    // raised, the turn (seen from the back) quickly, the low stab as the hit lands, guard
  sweep: [0, 0.22, 0.35, 0.66],      // behind the hip, round, level and out as the hit lands, guard
  smash: [0, 0.24, 0.36, 0.74] };    // overhead, down past the belt, the head on the ground as the hit lands, a long recovery
function wpnIcon() { const w = P.equip.weapon; return w && BASES[w.base] ? BASES[w.base].icon : ''; }
function strikeSeq(M) { const q = STRIKE_SEQ[wpnIcon()]; return q && sightOn() && q.every(m => M[m]) ? q : null; }
function strikeMove(pl, M, st) {
  const H = HERO_AN, t = G.time, sw = pl.swing, seq = strikeSeq(M);
  if (sw !== H.sw) { H.sw = sw; const gap = t - (H.swT === undefined ? -99 : H.swT), wi = wpnIcon(); H.sq = gap >= 0 && gap <= STRIKE_RESET && H.swW === wi ? (H.sq || 0) + 1 : 0; H.swW = wi; H.kk = 0; }   // a new weapon starts its own sequence
  H.swT = t;
  return seq ? seq[H.sq % seq.length] : st;
}
// draw the hero from painted frames. With the full set (hero 2) this also draws what he holds: the off-hand on the leading arm, the weapon in the fist at the angle that frame
// calls for, and then the fist again over the handle, so the weapon is gripped rather than floating beside him. HERO_AN.hx, hy: the fist, in tiles from his ground point.
function heroDraw(pl, A, moving, Q, drawSprX, x, y, lift, sx, sy) {
  const F = heroPick(pl, A, moving), H = HERO_AN, white = pl.flash > 0 && !pl.dead, full = A.M.hero === 2, free = full ? pl.whirl > 0 : pl.roll || pl.leap || pl.whirl > 0;
  if (!free) { Q.r *= 0.25; Q.sx = 1 + (Q.sx - 1) * 0.4; Q.sy = 1 + (Q.sy - 1) * 0.4; }
  if (F.act === 'death' || F.act === 'roll') { Q.r = 0; Q.sx = Q.sy = 1; if (F.act === 'death') { Q.lift = 0; lift = 0; } }
  if (full && (F.act === 'walk' || F.bl) && !WALK_SQUASH) { Q.r = 0; Q.sx = Q.sy = 1; }   // 3.13: the paint carries the walk; the old squash and lean only fought it
  if (F.hold) { const b = Math.sin(G.time * 2.3); Q.sy = 1 + 0.012 * b; Q.sx = 1 - 0.004 * b; }   // 3.13 B2: standing on a walk row's passing frame, breathing
  const fs0 = heroFace(pl), flip = F.fi !== undefined ? !!F.fi : fs0 < 0, flipJ = F.fj !== undefined ? !!F.fj : fs0 < 0, fc = flip ? -1 : 1, ga = ctx.globalAlpha, c0 = heroFrame(A, F.i, white), c1 = F.j >= 0 && !white ? heroFrame(A, F.j, false) : null, s = c0.art, fk = c0.fk;
  H.face = fc; H.q = [Q.sx, Q.sy, Q.r]; H.lift = lift;
  const body = () => { if (c1) { ctx.globalAlpha = ga * (1 - F.k * 0.55); drawSprX(c0, x, y, 1, flip, lift, Q); ctx.globalAlpha = ga * F.k; drawSprX(c1, x, y, 1, flipJ, lift, Q); ctx.globalAlpha = ga; } else drawSprX(c0, x, y, 1, flip, lift, Q); };
  H.act = F.act; H.on = true; H.full = full; H.mv = F.mv || '';
  H.gw = F.act === 'roll' ? heroFrame(A, F.i, true) : null;      // the roll's ghost trail uses the frame being shown
  if (!full) {
    body(); const hs = A.M.hands;
    if (hs) { let a = hs[F.i], u = a[0], v = a[1]; if (F.j >= 0) { const b = hs[F.j]; u += (b[0] - u) * F.k; v += (b[1] - v) * F.k; } H.hx = (flip ? -1 : 1) * Q.sx * (u - 0.5) * s; H.hy = 0.17 - (lift + Q.lift) + Q.sy * (v - fk) * s; } else { H.hx = fc * 0.2; H.hy = -0.44 - lift; }
    return;
  }
  // a point of the frame (u, v as fractions of its cell) on screen
  const X0 = sx(x), Y0 = sy(y) + TS * (0.17 - lift - (Q.lift || 0)), PX = u => X0 + (flip ? -1 : 1) * Q.sx * (u - 0.5) * s * TS, PY = v => Y0 + Q.sy * (v - fk) * s * TS;
  const GR = A.M.grip, HD = A.M.heads; let g = GR && GR[F.i] ? GR[F.i].slice() : null;
  if (g && F.j >= 0 && GR[F.j] && flipJ === flip) { const b = GR[F.j]; g[0] += (b[0] - g[0]) * F.k; g[1] += (b[1] - g[1]) * F.k; let d = b[2] - g[2]; d = ((d + 540) % 360) - 180; g[2] += d * F.k; }
  const w = P.equip.weapon, oh = P.equip.offhand, dead = F.act === 'death', tumble = F.act === 'roll' && !g;
  const weapon = () => {
    if (!w || !g || dead) return; const b = BASES[w.base], W = WPN[b.icon] || WPN.sword, pa = pic(itemKey(w)), img = pa || hd(b.icon, { g: RAR[w.rar].col }), size = Math.round(TS * W[3] * (pa ? 1 : 0.8)), pole = b.icon === 'spear' || b.icon === 'staff';
    let ang = g[2]; if (pole && (F.act === 'idle' || F.act === 'walk' || F.act === 'hit')) ang = -78; if (F.act === 'whirl') ang = (pl.spin || 0) * 57.3 * (flip ? -1 : 1);
    if (F.act === 'idle') ang += Math.sin(G.time * 2.2) * 1.5;
    ctx.imageSmoothingEnabled = !!pa; ctx.save(); ctx.translate(PX(g[0]), PY(g[1])); if (flip) ctx.scale(-1, 1); if (g[4]) { ctx.rotate(ang * 0.017453); ctx.scale(g[4], 1); ctx.rotate(0.7854); } else ctx.rotate(ang * 0.017453 + 0.7854); ctx.drawImage(img, -size * W[1], -size * W[2], size, size); ctx.restore(); ctx.imageSmoothingEnabled = false;   // 3.16.1: g[4] foreshortens the weapon along its length (the sweep's front view)
  };
  function offhand() { if (oh && (ohk === 'shield' || ohk === 'tome') && HD && !dead && !tumble && F.act !== 'roll' && !pl.whirl) { const hd0 = HD[F.i], pa = pic(itemKey(oh)), os = Math.round(TS * (pa ? 0.56 : 0.44)), img = pa || hd(BASES[oh.base].icon, { g: RAR[oh.rar].col }), two = F.act === 'attack' && (F.mv ? F.mv === 'chop' || F.mv === 'sweep' || F.mv === 'smash' : heroStyle() === 'chop'); if (!two) { ctx.imageSmoothingEnabled = !!pa; ctx.drawImage(img, Math.round(PX(hd0[0] + ohx) - os / 2), Math.round(PY(hd0[1] + 0.3) - os / 2), os, os); ctx.imageSmoothingEnabled = false; } } }
  const ohk = oh ? oh.base : '';
  if (g && g[3]) weapon();
  // 3.13 B2: walking away (north, north-east) the off-hand is on the far side: drawn before the body
  const back = F.row === 'n' || F.row === 'ne' || (F.mv === 'flourish' && g && g[3]), ohx = F.row === 'n' ? -0.13 : F.row === 'ne' ? -0.14 : 0.13;   // 3.15: the flourish's back-view turn too
  if (back) offhand();
  if (F.mv) strikeUnder(pl, A, F, g, PX, PY, flip, lift, Q, x, y, drawSprX, sx, sy);
  if (F.mv === 'sweep') sweepFar(sx, sy);   // 3.16.1: the far half of the sweep's level ring passes behind him   // 3.15 B: the smash's crack and dust, the flourish's after-image (under the body)
  body();
  // the off-hand rides on the leading arm, a little ahead of the chest (offhand(), above)
  if (ohk === 'ward' && HD && !dead) {
    // the ward: an orb circling the hero, and while its barrier holds, a shell of light around him
    const hd0 = HD[F.i], cxw = PX(hd0[0]), cyw = PY(hd0[1] + 0.22), t = G.time, full2 = pl.ward > 0, R = s * TS * 0.3, col = RAR[oh.rar].col;
    if (full2) { const k = Math.min(1, pl.ward / (G.st.maxHp * 0.2)), hit = Math.max(0, 1 - (t - (pl.wardHit || -9)) * 3); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g2 = ctx.createRadialGradient(cxw, cyw, R * 0.55, cxw, cyw, R * 1.25); g2.addColorStop(0, 'rgba(120,200,255,0)'); g2.addColorStop(0.8, 'rgba(120,200,255,' + (0.1 + 0.14 * k + hit * 0.4).toFixed(2) + ')'); g2.addColorStop(1, 'rgba(120,200,255,0)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.ellipse(cxw, cyw, R * 1.25, R * 1.45, 0, 0, 6.283); ctx.fill(); ctx.strokeStyle = 'rgba(190,230,255,' + (0.25 + 0.3 * k + hit * 0.4).toFixed(2) + ')'; ctx.lineWidth = DPR * 1.2; ctx.setLineDash([R * 0.5, R * 0.22]); ctx.lineDashOffset = -t * R * 0.9; ctx.beginPath(); ctx.ellipse(cxw, cyw, R * 1.12, R * 1.3, 0, 0, 6.283); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
    const oa = t * 2.1, ox = cxw + Math.cos(oa) * R * 1.25, oy = cyw - R * 0.2 + Math.sin(oa) * R * 0.5, pa = pic(itemKey(oh)), os = Math.round(TS * 0.34);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const og = ctx.createRadialGradient(ox, oy, 0, ox, oy, os); og.addColorStop(0, hexA(col, full2 ? 0.55 : 0.2)); og.addColorStop(1, hexA(col, 0)); ctx.fillStyle = og; ctx.fillRect(ox - os, oy - os, os * 2, os * 2); ctx.restore();
    if (pa) { ctx.imageSmoothingEnabled = true; ctx.drawImage(pa, Math.round(ox - os / 2), Math.round(oy - os / 2), os, os); ctx.imageSmoothingEnabled = false; } else { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(ox, oy, os * 0.22, 0, 6.283); ctx.fill(); }
  }
  if (!back) offhand();
  if (g && !g[3]) {
    weapon();
    // the fist again, over the handle
    if (w && !dead) { ctx.save(); ctx.beginPath(); ctx.arc(PX(g[0]), PY(g[1]), s * TS * 0.036, 0, 6.283); ctx.clip(); body(); ctx.restore(); }
  }
  if (g) { H.hx = (PX(g[0]) - sx(x)) / TS; H.hy = (PY(g[1]) - sy(y)) / TS; } else { H.hx = 0; H.hy = -0.3; }
}

/* ---- 3.15 B: each weapon's swing feel, drawn only (no random draws: the shapes come from a hash of where the blow fell) ---- */
const STRIKE_FX = [];
function skHash(a, b) { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }
// under the body: the flourish's after-image; on the smash's hit, a small camera kick, then a crack in the floor and dust where the weapon's head came down
function strikeUnder(pl, A, F, g, PX, PY, flip, lift, Q, x, y, drawSprX, sx, sy) {
  const H = HERO_AN, t = G.time, ga = ctx.globalAlpha, fc = flip ? -1 : 1;
  if (F.ag >= 0 && F.agk > 0) { const c = heroFrame(A, F.ag, false); if (c) { ctx.globalAlpha = ga * 0.38 * F.agk; drawSprX(c, x - fc * 0.1, y, 1, flip, lift, Q); ctx.globalAlpha = ga; } }
  const sw = pl.swing;
  if (F.mv === 'smash' && sw && sw.hit && H.kk !== sw && g && !(G.st && G.st.proj)) {   // a staff that shoots its blow keeps the pose only: no crack under a bolt
    H.kk = sw; const w = P.equip.weapon, W = (w && WPN[BASES[w.base].icon]) || WPN.sword, s = A.f[F.i].art, ox = (g[0] - 0.5) * s * Q.sx + W[3] * 0.62;
    STRIKE_FX.push({ k: 'crack', x: x + fc * ox, y: y + 0.17, t0: t, r: 0.32 + W[3] * 0.22, fc }); if (STRIKE_FX.length > 6) STRIKE_FX.shift();
    kick(pl.dir, 0.09);
  }
  for (let i = STRIKE_FX.length - 1; i >= 0; i--) {
    const f = STRIKE_FX[i], age = t - f.t0; if (age < 0 || age > 0.6) { STRIKE_FX.splice(i, 1); continue; }
    const k = age / 0.6, X = sx(f.x), Y = sy(f.y), R = f.r * TS, grow = Math.min(1, age / 0.07), hs = f.x * 3.1 + f.y * 1.7;
    // the crack: five jagged lines out from the point of impact, flattened onto the floor, dark with a lit edge, fading over 0.6 s
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const pass of [[Math.max(DPR * 2.5, TS * 0.06), 'rgba(14,8,5,', 0.9], [Math.max(DPR, TS * 0.02), 'rgba(240,205,150,', 0.75]]) {
      ctx.strokeStyle = pass[1] + (pass[2] * (1 - k * k)).toFixed(3) + ')'; ctx.lineWidth = pass[0]; ctx.beginPath();
      for (let b = 0; b < 5; b++) { let a = b * 1.2566 + skHash(hs, b) * 0.9, px = X, py = Y; ctx.moveTo(px, py); const L = R * (0.55 + skHash(hs, b + 9) * 0.6) * grow;
        for (let j = 1; j <= 3; j++) { a += (skHash(hs + j, b) - 0.5) * 0.9; px = X + Math.cos(a) * L * j / 3; py = Y + Math.sin(a) * L * j / 3 * 0.42; ctx.lineTo(px, py); } }
      ctx.stroke();
    }
    // the dust: soft puffs thrown out low and wide, rising a little
    for (let d = 0; d < 8; d++) { const a = (d / 8) * 6.283 + skHash(hs, d + 20), sp = 0.55 + skHash(hs, d + 30) * 0.6, e = 1 - (1 - k) * (1 - k), px = X + Math.cos(a) * R * sp * (0.4 + e * 1.1), py = Y + Math.sin(a) * R * sp * 0.4 * (0.4 + e * 1.1) - e * TS * 0.12, rr = TS * (0.06 + 0.1 * e) * (0.7 + skHash(hs, d + 40) * 0.6);
      ctx.fillStyle = 'rgba(170,150,124,' + (0.55 * (1 - k)).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(px, py, rr, 0, 6.283); ctx.fill(); }
  }
}
// the trail of a basic swing (the 'arc' fx that basicHit leaves), per weapon and move, while the painted hero swings; false = draw the 3.14 crescent
const STRIKE_W = { sword: 1, axe: 1.85, mace: 1.45, spear: 1.25, staff: 1.4, dagger: 0.5 };
function skCres(X, Y, R, a0, sp, k, th, col, al, spd, edge) {
  const hk = Math.min(1, k * 2.3 * spd), tk = Math.max(0, (k - 0.22 / spd) * 1.6 * spd), ah = a0 + sp * (hk * (2 - hk)), at = a0 + sp * Math.min(1, tk); if (Math.abs(ah - at) < 0.02 || k >= 1) return;
  const n = 16; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = hexA(col, al * (1 - k)); ctx.beginPath();
  for (let i = 0; i <= n; i++) { const a = at + (ah - at) * i / n; ctx.lineTo(X + Math.cos(a) * R, Y + Math.sin(a) * R); }
  for (let i = n; i >= 0; i--) { const a = at + (ah - at) * i / n, r = R - th * (1 - k * 0.6) * Math.sin(Math.PI * (0.15 + 0.85 * i / n)); ctx.lineTo(X + Math.cos(a) * r, Y + Math.sin(a) * r); }
  ctx.closePath(); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
  if (edge) { ctx.strokeStyle = hexA('#ffffff', 0.9 * (1 - k)); ctx.lineWidth = edge; ctx.lineCap = 'round'; ctx.beginPath(); const e0 = sp > 0 ? Math.max(at, ah - 1.1) : Math.min(at, ah + 1.1); for (let i = 0; i <= 8; i++) { const a = e0 + (ah - e0) * i / 8; ctx.lineTo(X + Math.cos(a) * R, Y + Math.sin(a) * R); } ctx.stroke(); }
}
function strikeTrail(f, k, X, Y, R) {
  if (f.mv === undefined) { f.mv = HERO_AN.on && HERO_AN.full && sightOn() ? HERO_AN.mv || '' : ''; f.wb = wpnIcon(); }
  if (!f.mv || !STRIKE_W[f.wb]) return false;
  const mv = f.mv, wb = f.wb, w = STRIKE_W[wb], th0 = R * 0.26;
  if (mv === 'smash') return true;   // the crack, the dust and the kick carry it (strikeUnder): no crescent
  if (mv === 'thrust' && (wb === 'spear' || wb === 'staff')) {
    Y -= TS * 0.26;   // at the height of the weapon, not the waist where the crescents sit
    // a line along the thrust: long and thin for the spear, shorter and fatter for the staff (whose blow is a bolt: drawn only if it is a melee staff)
    const L = (wb === 'spear' ? 1.25 : 1.0) * R, r0 = R * 0.25, hd = r0 + (L - r0) * Math.min(1, k * 3.2), tl = r0 + (L - r0) * Math.max(0, (k - 0.2) * 1.4), c = Math.cos(f.dir), s = Math.sin(f.dir), wd = TS * (wb === 'spear' ? 0.07 : 0.11);
    if (hd - tl > 1) { ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.strokeStyle = hexA(f.col, 0.45 * (1 - k)); ctx.lineWidth = wd * 2.2; ctx.beginPath(); ctx.moveTo(X + c * tl, Y + s * tl); ctx.lineTo(X + c * hd, Y + s * hd); ctx.stroke();
      ctx.strokeStyle = hexA('#ffffff', 0.85 * (1 - k)); ctx.lineWidth = Math.max(DPR, wd * 0.5); ctx.beginPath(); ctx.moveTo(X + c * (tl + (hd - tl) * 0.4), Y + s * (tl + (hd - tl) * 0.4)); ctx.lineTo(X + c * hd, Y + s * hd); ctx.stroke(); ctx.globalCompositeOperation = 'source-over'; }
    return true;
  }
  if (mv === 'sweep' && wb !== 'dagger') { sweepRing(f, k, X, Y, R, 1); return true; }   // 3.16.1: the true side arc: a level ring round the body (near half here, over him)
  const back = mv === 'backhand', wide = mv === 'sweep' ? 1.3 : 1, arc = Math.min(5.4, f.arc * wide), a0 = back ? f.dir + arc / 2 : f.dir - arc / 2, sp = back ? -arc : arc;
  if (wb === 'dagger') {
    // two thin quick crescents, the second a beat behind and a little inside; the flourish adds a third, wider, the other way
    skCres(X, Y, R, a0, sp, k, th0 * 0.45, f.col, 0.6, 1.5, Math.max(DPR, TS * 0.03));
    skCres(X, Y, R * 0.82, a0 + sp * 0.12, sp * 0.9, Math.max(0, k - 0.14), th0 * 0.4, f.col, 0.5, 1.5, Math.max(DPR, TS * 0.025));
    if (mv === 'flourish') skCres(X, Y, R * 1.08, f.dir + arc * 0.6, -arc * 1.2, Math.max(0, k - 0.06), th0 * 0.35, f.col, 0.35, 1.3, 0);
    return true;
  }
  skCres(X, Y, R, a0, sp, k, th0 * w * wide, f.col, 0.55, 1, Math.max(DPR, TS * 0.05 * Math.min(1.4, w)));
  if (f.arc < 5.5) { const ww = R * 1.15, hgt = Math.min(2.3, Math.max(0.9, arc)) * R * 0.95 * Math.min(1.5, w); fxDraw('fx_slash', k, X + Math.cos(f.dir) * R * 0.5, Y + Math.sin(f.dir) * R * 0.5, ww, f.dir, 0.95, [1, (back ? -1 : 1) * hgt / ww]); }
  return true;
}

/* ---- 3.16.1 1A: the sweep's wake, a wide flat ellipse at waist height round the hero. The blade comes from behind the back hip (the far side, behind him),
   round through the near side (in front of him, toward the camera) to level and forward, a little past. The near half is drawn over the hero (flairFx, through
   strikeTrail), the far half under him (heroDraw, through sweepFar). Drawing only; the shape is fixed (no random). ---- */
const SWEEP_RING = { ry: 0.3, in: 0.5, a0: Math.PI + 0.4, a1: -0.55, up: 0.42 };   // flatness, inner radius share, start and end angle (screen, y down), lift above the swing's y in tiles
function sweepRing(f, k, X, Y, R, half) {
  if (k >= 1) return;
  if (f.fc === undefined) f.fc = HERO_AN.face || (Math.cos(f.dir) < 0 ? -1 : 1);
  const S = SWEEP_RING, fc = f.fc, Yc = Y - TS * S.up, w = STRIKE_W[f.wb] || 1, rx = Math.min(R * 1.05, TS * 1.9), ry = rx * S.ry, th = Math.min(0.75, 0.38 + 0.12 * w),
    hk = Math.min(1, k * 2.6), ah0 = hk * (2 - hk), tk = Math.max(0, (k - 0.2) * 1.5), span = S.a1 - S.a0, ah = S.a0 + span * ah0, at = S.a0 + span * Math.min(ah0, tk);
  if (Math.abs(ah - at) < 0.02) return;
  const n = 28, P = [];
  for (let i = 0; i <= n; i++) { const a = at + (ah - at) * i / n, u = i / n, t2 = th * (0.25 + 0.75 * u) * (1 - k * 0.5), c = Math.cos(a) * fc, s = Math.sin(a);
    P.push([X + c * rx, Yc + s * ry, X + c * rx * (1 - t2), Yc + s * ry * (1 - t2), s >= 0 ? 1 : -1]); }
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = hexA(f.col, 0.5 * (1 - k));
  // runs of the same half, each filled as one band (no seams)
  const segH = i => Math.sin(at + (ah - at) * (i + 0.5) / n) >= 0 ? 1 : -1;
  for (let i0 = 0; i0 < n;) {
    const h = segH(i0); let i1 = i0 + 1; while (i1 < n && segH(i1) === h) i1++;
    if (h === half) { ctx.beginPath(); for (let i = i0; i <= i1; i++) ctx.lineTo(P[i][0], P[i][1]); for (let i = i1; i >= i0; i--) ctx.lineTo(P[i][2], P[i][3]); ctx.closePath(); ctx.fill(); }
    i0 = i1;
  }
  ctx.globalCompositeOperation = 'source-over';
  // the leading edge: a bright line along the outer rim near the blade
  ctx.strokeStyle = hexA('#ffffff', 0.85 * (1 - k)); ctx.lineWidth = Math.max(DPR, TS * 0.045); ctx.lineCap = 'round'; ctx.beginPath(); let on = false;
  for (let i = Math.floor(n * 0.6); i <= n; i++) { if (P[i][4] !== half) { on = false; continue; } if (!on) { ctx.moveTo(P[i][0], P[i][1]); on = true; } else ctx.lineTo(P[i][0], P[i][1]); }
  ctx.stroke();
}
function sweepFar(sx, sy) {
  if (!G.fx) return;
  for (const f of G.fx) if (f.k === 'arc' && f.bas) {
    if (f.mv === undefined) { f.mv = HERO_AN.on && HERO_AN.full && sightOn() ? HERO_AN.mv || '' : ''; f.wb = wpnIcon(); }
    if (f.mv === 'sweep' && f.wb !== 'dagger' && STRIKE_W[f.wb]) sweepRing(f, f.t / f.dur, sx(f.x), sy(f.y) - TS * 0.2, f.r * TS * 0.88, -1);
  }
}

/* ---- 3.13 B1: the walk, smoother (painted heroes only; pixel mode and the four poses are as before) ----
   Measured with test/walk13.py: the walk loop cross-faded neighbouring frames over 45% of each frame (two painted poses both over 35% visible in about 27% of
   walking frames), started and stopped as a pop, ran one loop per 2.3 tiles where the painted stride is about 1.3, and the old squash and bob ran on top of the paint. */
let WALK_CYCLE = 1.45;   // tiles of ground per walk loop (8 frames). The sheets' stride measures about 1.28; 2.3 slid the feet ~45%, 1.45 leaves ~12% and keeps the legs from whirring
let WALK_FADE = 0;         // cross-fade between walk frames (share of a frame). 0: crisp frames, no double legs (see shots/walk13-fade-*.png for 0.45, 0.18, 0)
const WALK_BLEND = 0.1;    // seconds to blend idle into walk and walk into idle
const WALK_SQUASH = 0;     // the four-pose squash, lean and bob on top of painted walk frames: off
// 3.13 B2: walking toward the camera, away, and on the diagonals uses sheet D's four-frame rows (acts walk_s, walk_n, walk_se, walk_ne); west-side diagonals are
// the east ones mirrored; east and west keep the eight-frame side walk. A class without those acts walks side-on as before.
let WALK_CYCLE4 = 1.3;   // tiles of ground per loop of a four-frame row. Diagonal contact poses spread the feet about 0.41 tiles a step (0.82 a loop across, 1.17 along
                         // a 45-degree path); 1.3 keeps the cadence within 11% of the side walk's so a turn does not change the step rate visibly
const WALK_ROWS = [null, ['se', 0], ['s', 0], ['se', 1], null, ['ne', 1], ['n', 0], ['ne', 0]];   // by pl.f8: row and mirrored
function heroRow(pl, M) {
  if (!sightOn() || pl.f8 === undefined || !M) return null;
  const r = WALK_ROWS[pl.f8]; return r && M['walk_' + r[0]] ? { k: r[0], fr: M['walk_' + r[0]][0], fl: r[1] } : null;
}
function heroWalkPick(pl, M, moving, loop) {
  const H = HERO_AN, t = G.time, dt = clamp(t - (H.wt === undefined ? t : H.wt), 0, 0.1), R = heroRow(pl, M), fr = R ? R.fr : M.walk[0], n = fr.length, cyc = R ? WALK_CYCLE4 : WALK_CYCLE; H.wt = t;
  if (H.po === undefined) H.po = 0;
  // a turn onto a row with another loop length keeps the phase where it was (contact and passing poses sit at the same phases in both)
  if (H.cy !== cyc) { if (H.cy !== undefined && H.ph !== undefined) H.po = H.ph - pl.step / cyc; H.cy = cyc; }
  if (moving) { H.wl = Math.min(1, (H.wl || 0) + dt / WALK_BLEND); H.ph = pl.step / cyc + H.po; H.set = null; H.hold = R ? R.k : null; }
  else if (H.wl > 0) {
    // stopping: the legs carry on to the next passing pose (feet together: frames 2 and 6 of 8, 1 and 3 of 4), then the walk blends into idle;
    // on a row, he stays on that row's passing frame and breathes, still looking where he went
    if (H.set === null || H.set === undefined) H.set = Math.ceil((H.ph - 0.25) / 0.5 - 1e-6) * 0.5 + 0.25;
    if (H.ph < H.set) { H.ph = Math.min(H.set, H.ph + dt * 4.3 / cyc); H.po = H.ph - pl.step / cyc; }
    else if (!(R && H.hold === R.k)) H.wl = Math.max(0, H.wl - dt / WALK_BLEND);
  } else H.wl = 0;
  const idle = () => loop('idle', M.idle[0], t / (M.idle[1] / 1000 * M.idle[0].length), ANIM_FADE);
  if (!moving && R && H.hold === R.k && H.wl > 0 && H.set !== null && H.ph >= H.set) { AN.act = 'idle'; AN.i = fr[1]; AN.fi = R.fl; AN.row = R.k; AN.hold = 1; return; }
  if (!H.wl) { idle(); return; }
  if (H.wl >= 1) { loop('walk', fr, H.ph, R ? 0 : WALK_FADE); if (R) { AN.fi = AN.fj = R.fl; AN.row = R.k; } return; }
  // between the two: the walk frame of the moment with idle laid over it; AN.bl marks a blend across acts (not two walk frames)
  idle(); const ii = AN.i; AN.act = H.wl > 0.5 ? 'walk' : 'idle'; AN.i = fr[Math.floor((((H.ph % 1) + 1) % 1) * n) % n]; AN.j = ii; AN.k = 1 - H.wl; AN.bl = 1;
  if (R) { AN.fi = R.fl; AN.row = R.k; }
}
/* ---- 3.13 B2: the eight-way facing. Drawing state only: pl.f8 (0 east, 1 south-east, 2 south ... 6 north, 7 north-east), pl.fs the side the painted hero faces.
   The game's pl.face and pl.dir are untouched (the pet's spawn side and every strike read those). ---- */
const FACE_HYST = 12 * Math.PI / 180, FACE_HOLD = 0.09, FACE_TAU = 0.06;   // degrees past a sector edge before it changes; no change within 90 ms; input smoothing (s)
function faceUpdate(dt) {
  const pl = G.pl; if (!pl || pl.dead) return;
  let mx = input.mx, my = input.my; const ml = Math.hypot(mx, my), moving = ml > 0.15 && !pl.roll && !pl.leap;
  if (pl.f8t === undefined) pl.f8t = -9;
  if (moving) {
    // the direction used for drawing is smoothed a little (a stepped or noisy stick); movement itself reads the raw input
    const a = Math.atan2(my, mx);
    if (pl.fa === undefined || pl.f8 === undefined) pl.fa = a; else { let d = a - pl.fa; d = Math.atan2(Math.sin(d), Math.cos(d)); pl.fa += d * (1 - Math.exp(-dt / FACE_TAU)); pl.fa = Math.atan2(Math.sin(pl.fa), Math.cos(pl.fa)); }
    const s = ((Math.round(pl.fa / (Math.PI / 4)) % 8) + 8) % 8;
    if (pl.f8 === undefined) { pl.f8 = s; pl.f8t = G.time; }
    else if (s !== pl.f8) { let off = pl.fa - pl.f8 * Math.PI / 4; off = Math.abs(Math.atan2(Math.sin(off), Math.cos(off))); if (off > Math.PI / 8 + FACE_HYST && G.time - pl.f8t >= FACE_HOLD) { pl.f8 = s; pl.f8t = G.time; } }
  }
  // the side the painted hero shows: from the eight-way facing while walking freely (north and south keep the side he had); otherwise the game's own face
  // (a strike, a cast, a roll or a leap turns him as the game turns him; standing still he keeps looking where he went)
  const act = pl.swing || pl.whirl > 0 || pl.castT > 0 || pl.roll || pl.leap;
  if (act || pl.fs === undefined) pl.fs = pl.face;
  if (!act && moving && pl.f8 !== undefined) { const c = Math.cos(pl.f8 * Math.PI / 4); if (c > 0.1) pl.fs = 1; else if (c < -0.1) pl.fs = -1; }
}
function heroFace(pl) { return sightOn() && pl.fs !== undefined ? pl.fs : pl.face; }
