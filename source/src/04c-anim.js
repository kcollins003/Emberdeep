/* ============ ANIMATION: painted frames, loaded when a floor needs them ============ */
// A creature with an entry in ANIM_SRC has a sheet of painted frames in its own file (anim/<name>.webp), cut into acts: idle, walk, attack, cast, hit, death.
// The four-pose strip that ships inside the page stays as the fallback: it is what you see until the sheet has loaded, when it cannot load (offline, first visit),
// and when "Four-pose monsters" is on. Nothing here changes damage, timing or what the player can do; it reads the same state the old poses read.
const ANIMS = {}, ANIM_FADE = 0.38;
let animFloor = 0;
function animOn() { return !S.pixel && !S.still && typeof ANIM_SRC !== 'undefined'; }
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
  if (!animOn()) { for (const k in ANIMS) delete ANIMS[k]; return; }
  for (const e of G.ens) animFor(e.d);
  for (const k in ANIMS) if (ANIMS[k].used < animFloor - 1 && !ANIMS[k].M.hero) delete ANIMS[k];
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
  const atk = M.attack, n = atk ? atk[0].length : 0, half = Math.max(1, n >> 1); AN.j = -1; AN.k = 0;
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
  else if (M.hit && t - a.ht < M.hit[1] / 1000 * M.hit[0].length && !e.boss) seq('hit', M.hit[0], (t - a.ht) / (M.hit[1] / 1000 * M.hit[0].length));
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
  const flip = e.face < 0, ga = ctx.globalAlpha, c0 = animFrame(A, F.i, tint, white);
  if (F.j >= 0 && !white) { ctx.globalAlpha = ga * (1 - F.k * 0.55); drawSprX(c0, x, y, sc, flip, 0, Q); ctx.globalAlpha = ga * F.k; drawSprX(animFrame(A, F.j, tint, false), x, y, sc, flip, 0, Q); ctx.globalAlpha = ga; }
  else drawSprX(c0, x, y, sc, flip, 0, Q);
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
    const same = look[0] === look[1] && look[1] === look[2] && look[2] === look[3] && !tint.some(v => v);
    if (same) c = T[look[0]].f[i] || c;
    else {
      const id = look.join('') + tint.join(','), HC = A.hc || (A.hc = {}); let fr = HC[id];
      if (!fr) { const ks = Object.keys(HC); if (ks.length > 5) delete HC[ks[0]]; fr = HC[id] = []; }
      if (!fr[i]) {
        const C = c.width, o = document.createElement('canvas'), t = document.createElement('canvas'), R = heroRegions(A, i); o.width = o.height = t.width = t.height = C; o.art = c.art; o.fk = c.fk;
        const x = o.getContext('2d'), tx = t.getContext('2d'); x.globalCompositeOperation = 'lighter';
        for (let r = 0; r < 4; r++) {
          tx.globalCompositeOperation = 'source-over'; tx.globalAlpha = 1; tx.clearRect(0, 0, C, C); tx.drawImage(T[look[r]].f[i] || c, 0, 0);
          if (tint[r]) { tx.globalCompositeOperation = 'source-atop'; tx.globalAlpha = 0.22; tx.fillStyle = tint[r]; tx.fillRect(0, 0, C, C); tx.globalAlpha = 1; }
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
  const M = A.M.acts, t = G.time, H = HERO_AN, now = performance.now() / 1000; AN.j = -1; AN.k = 0;
  const seq = (act, fr, p) => { AN.act = act; AN.i = fr[Math.min(fr.length - 1, Math.floor(clamp(p, 0, 0.999) * fr.length))]; };
  const loop = (act, fr, ph, fade) => { const m = fr.length, q = ((ph % 1) + 1) % 1 * m, fi = Math.floor(q), fk = q - fi; AN.act = act; AN.i = fr[fi]; if (m > 1 && fk > 1 - fade) { AN.j = fr[(fi + 1) % m]; const u = (fk - (1 - fade)) / fade; AN.k = u * u * (3 - 2 * u); } };
  if (pl.castT > H.c0 + 0.01) H.cs = t; H.c0 = pl.castT || 0;
  if (pl.hitT > H.h0 + 0.01) H.ht = t; H.h0 = pl.hitT || 0;
  if (pl.dead) { if (!H.dead) H.dead = now; const D = M.death; if (!D) { AN.act = 'idle'; AN.i = M.idle[0][0]; return AN; } const fr = D[0], ms = D[1]; let age = now - H.dead, i = fr.length - 1, acc = 0, k = 0;
    for (let q = 0; q < fr.length - 1; q++) { const d = ms[q] / 1000; if (age < acc + d) { i = q; k = (age - acc) / d; break; } acc += d; }
    AN.act = 'death'; AN.i = fr[i]; if (i < fr.length - 1 && k > 0.55) { AN.j = fr[i + 1]; const u = (k - 0.55) / 0.45; AN.k = u * u * (3 - 2 * u); } return AN; }
  H.dead = 0;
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
// draw the hero from painted frames and note where the weapon hand is on screen (HERO_AN.hx, hy: offsets from the hero's ground point, in tiles)
function heroDraw(pl, A, moving, Q, drawSprX, x, y, lift) {
  const F = heroPick(pl, A, moving), H = HERO_AN, white = pl.flash > 0 && !pl.dead, free = pl.roll || pl.leap || pl.whirl > 0;
  if (!free) { Q.r *= 0.25; Q.sx = 1 + (Q.sx - 1) * 0.4; Q.sy = 1 + (Q.sy - 1) * 0.4; }
  if (F.act === 'death') { Q.r = 0; Q.sx = Q.sy = 1; Q.lift = 0; lift = 0; }
  const flip = pl.face < 0, ga = ctx.globalAlpha, c0 = heroFrame(A, F.i, white);
  if (F.j >= 0 && !white) { ctx.globalAlpha = ga * (1 - F.k * 0.55); drawSprX(c0, x, y, 1, flip, lift, Q); ctx.globalAlpha = ga * F.k; drawSprX(heroFrame(A, F.j, false), x, y, 1, flip, lift, Q); ctx.globalAlpha = ga; }
  else drawSprX(c0, x, y, 1, flip, lift, Q);
  // the hand, blended across the fade so the weapon glides with it
  const hs = A.M.hands, s = c0.art, fk = c0.fk; H.act = F.act; H.on = true;
  if (hs) { let a = hs[F.i], u = a[0], v = a[1]; if (F.j >= 0) { const b = hs[F.j]; u += (b[0] - u) * F.k; v += (b[1] - v) * F.k; } H.hx = (flip ? -1 : 1) * Q.sx * (u - 0.5) * s; H.hy = 0.17 - (lift + Q.lift) + Q.sy * (v - fk) * s; }
  else { H.hx = pl.face * 0.2; H.hy = -0.44 - lift; }
}
