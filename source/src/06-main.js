/* ============ MAIN ============ */
let lastT = 0, saveT = 0, cloudT = 0, hintT = 0;
function frame(t) {
  const dt = Math.min(0.05, (t - lastT) / 1000 || 0); lastT = t;
  padPoll();
  update(dt);
  logTick(dt);
  render();
  musicTick();
  if (G.mode === 'title' && (hintT = (hintT + 1) % 20) === 0) { const h = $('sndHint'); if (h) h.hidden = !audioBlocked(); }
  if (G.mode === 'dungeon') {
    hudFrame();
    saveT += dt; if (saveT > 20) { saveT = 0; saveLocal(); }
  }
  cloudT += dt; if (cloudT > 30) { cloudT = 0; cloudFlush(); logFlushCloud(); }
  requestAnimationFrame(frame);
}
function boot(hot) {
  cv = $('cv'); ctx = cv.getContext('2d');
  resize(); window.addEventListener('resize', resize);
  loadSettings();
  try { artLoad(ART_SRC); } catch (e) { /* the pixel sprites remain */ }
  if (logOn()) logStart();
  let d = loadLocal();
  if (hot && hot.save) { try { const h = JSON.parse(hot.save); if (!d || (h.t || 0) > (d.t || 0)) d = h; } catch (e) { /* ignore */ } }
  if (d) applySave(d);
  document.body.classList.toggle('lefty', !!S.lefty);
  $('flaskImg').src = iconURL('potion');
  bindInput();
  showTitle();
  // 3.16.1: the audio context is created or resumed only inside a user gesture (iOS Safari): no call at launch, none on return from the background
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(n => window.addEventListener(n, audioKick, { capture: true, passive: true }));
  cloudInit(nd => {
    if (G.mode === 'dungeon' || G.mode === 'dead') return;
    if (applySave(nd)) { if (G.mode === 'camp') { recalc(); renderPanel(); } else showTitle(); toast('Loaded your saved hero', '#e0b23c'); }
  });
  window.addEventListener('pagehide', () => logVisible(true));
  document.addEventListener('visibilitychange', () => { logVisible(document.hidden); if (document.hidden && P) { saveLocal(); cloudFlush(); if (G.mode === 'dungeon' && $('panel').hidden) openPanel('bag'); } });
  requestAnimationFrame(frame);
}
try { if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => (P ? { save: serialize() } : {})); } catch (e) { /* not in viewer */ }
if (window.claude && window.claude.hot && window.claude.hot.ready) window.claude.hot.ready(boot); else boot((window.claude && window.claude.hot && window.claude.hot.data) || {});

if (window.EMBER_WEB && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => { /* offline support is optional */ }); });
