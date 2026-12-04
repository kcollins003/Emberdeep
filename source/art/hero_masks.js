// Per-frame armour regions for a hero, read from the paint (see PLAN.md, Stage 0 notes): 0 head, 1 chest, 2 arms and hands, 3 legs. Run by art/hero_masks.py in a headless browser; the game only loads the result.
function masksPainted(std, light, heavy, O) {
  O = O || {}; const HEADS = O.heads || {}, SINGLE = O.single || [], HAIR = O.hair || 'dark';
  const s = std[0].width, px = c => c.getContext('2d').getImageData(0, 0, s, s).data, N = s * s;
  let H0 = 0; { const d = px(std[0]); let top = s, bot = 0; for (let i = 0; i < N; i++) if (d[i * 4 + 3] > 80) { const y = (i / s) | 0; if (y < top) top = y; if (y > bot) bot = y; } H0 = bot - top; }
  return std.map((fr, fi) => {
    const L = px(light[fi]), D = px(fr), Hh = heavy && heavy[fi] ? px(heavy[fi]) : D, op = new Uint8Array(N), uni = new Uint8Array(N), cls = new Uint8Array(N);   // cls: 1 skin, 2 light cloth, 3 red sash, 4 dark, 5 other
    let rx = 0, ry = 0, rn = 0;
    for (let i = 0; i < N; i++) { const r = L[i * 4], g = L[i * 4 + 1], b = L[i * 4 + 2]; op[i] = L[i * 4 + 3] > 80 ? 1 : 0; uni[i] = op[i] || D[i * 4 + 3] > 80 || Hh[i * 4 + 3] > 80 ? 1 : 0; if (!op[i]) continue;
      const lum = 0.3 * r + 0.59 * g + 0.11 * b; cls[i] = r > 105 && r > 1.55 * g && r > 1.55 * b ? 3 : r > 150 ? (g / r < 0.78 ? 1 : 2) : lum < 78 ? 4 : 5; if (cls[i] === 3) { rx += i % s; ry += (i / s) | 0; rn++; } }
    const sash = rn > 6 ? [rx / rn, ry / rn] : null;
    const hairAt = new Uint8Array(N); for (let i = 0; i < N; i++) { if (!op[i]) continue; const r = L[i * 4], g2 = L[i * 4 + 1], b = L[i * 4 + 2], mx = Math.max(r, g2, b), mn = Math.min(r, g2, b); hairAt[i] = HAIR === 'dark' ? (cls[i] === 4 ? 1 : 0) : (mx > 150 && mx - mn < 34 ? 1 : 0); }
    // the head: where the dark of hair and beard is densest, above the sash
    const R1 = Math.max(3, Math.round(H0 * 0.065)); let best = -1, hx = s / 2, hy = 0; const yMax = sash ? sash[1] - H0 * 0.12 : s * 0.5;
    for (let y = R1; y < Math.min(s - R1, yMax); y++) for (let x = R1; x < s - R1; x++) { let n = 0; for (let yy = -R1; yy <= R1; yy++) for (let xx = -R1; xx <= R1; xx++) if (xx * xx + yy * yy <= R1 * R1 && hairAt[(y + yy) * s + x + xx]) n++; if (n > best) { best = n; hx = x; hy = y; } }
    hx += H0 * 0.015; hy += H0 * 0.035; const rh = H0 * (O.rh || 0.125);
    if (HEADS[fi]) { hx = HEADS[fi][0] * s; hy = HEADS[fi][1] * s; }
    // how far each point is from the head, walking inside the figure
    const g = new Float32Array(N).fill(1e9), q = [Math.round(hy) * s + Math.round(hx)]; g[q[0]] = 0;
    for (let k = 0; k < q.length; k++) { const c = q[k], cx = c % s, cy = (c / s) | 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const x = cx + dx, y = cy + dy; if (x < 0 || y < 0 || x >= s || y >= s) continue; const n = y * s + x; if (!uni[n]) continue; const w = g[c] + (dx && dy ? 1.414 : 1); if (w < g[n] - 0.01) { g[n] = w; q.push(n); } } }
    const gS = sash ? g[Math.round(sash[1]) * s + Math.round(sash[0])] : H0 * 0.42, gSash = gS < 1e8 ? gS : H0 * 0.42;
    // label the unarmoured figure: 0 head, 1 chest, 2 arms and hands, 3 legs
    const lab = new Int8Array(N).fill(-1);
    const sx_ = sash ? sash[0] : hx, sy_ = sash ? sash[1] : hy + H0 * 0.42, tS = Math.hypot(sx_ - hx, sy_ - hy) || 1, ux = (sx_ - hx) / tS, uy = (sy_ - hy) / tS;   // the body's own line, head to waist
    for (let i = 0; i < N; i++) { if (!op[i]) continue; const x = i % s, y = (i / s) | 0, d = Math.hypot(x - hx, y - hy), tt = (x - hx) * ux + (y - hy) * uy, lat = Math.abs((x - hx) * uy - (y - hy) * ux);
      lab[i] = d < rh ? 0 : cls[i] === 1 ? (d < rh * 1.7 || g[i] < H0 * 0.34 && tt > H0 * 0.05 || tt > tS && tt < tS + H0 * 0.16 && lat < H0 * 0.13 ? 1 : g[i] > Math.min(H0 * 0.7, gSash + H0 * 0.2) || tt > tS + H0 * 0.2 ? 3 : 2) : cls[i] === 2 ? (g[i] > gSash + H0 * 0.2 ? 3 : 1) : cls[i] === 3 ? 1 : g[i] > gSash + H0 * 0.07 ? 3 : 1; }
    // bare forearms are thinner than gauntlets: let the arm label grow a little into what surrounds it
    { const grow = Math.max(1, Math.round(H0 * 0.025)); for (let k = 0; k < grow; k++) { const add = []; for (let i = 0; i < N; i++) if (lab[i] === 2) for (const n of [i - 1, i + 1, i - s, i + s]) if (n >= 0 && n < N && (lab[n] === 1 || lab[n] === -1 && uni[n])) add.push(n); for (const n of add) lab[n] = 2; } }
    // armour that sticks out past the bare figure takes the label of the nearest part of it; far out (a cape) it belongs to the chest, or to the helm if it is up by the head
    { const dist = new Int16Array(N).fill(-1), q2 = []; for (let i = 0; i < N; i++) if (lab[i] >= 0) { dist[i] = 0; q2.push(i); }
      for (let k = 0; k < q2.length; k++) { const c = q2[k]; for (const n of [c - 1, c + 1, c - s, c + s]) { if (n < 0 || n >= N || dist[n] >= 0) continue; dist[n] = dist[c] + 1; const x = n % s, y = (n / s) | 0; lab[n] = dist[n] > H0 * 0.07 ? (Math.hypot(x - hx, y - hy) < rh * 1.9 && y < hy + rh * 0.4 ? 0 : 1) : lab[c] === 3 && dist[n] > H0 * 0.04 ? 1 : lab[c]; q2.push(n); } } }
    // soften the joins
    const m = [0, 1, 2, 3].map(() => new ImageData(s, s)), w = [0, 1, 2, 3].map(r => { const a = new Float32Array(N), b2 = new Float32Array(N); for (let i = 0; i < N; i++) a[i] = lab[i] === r ? 1 : 0; for (let y = 1; y < s - 1; y++) for (let x = 1; x < s - 1; x++) { const i = y * s + x; b2[i] = (a[i] * 2 + a[i - 1] + a[i + 1] + a[i - s] + a[i + s]) / 6; } return b2; });
    for (let i = 0; i < N; i++) { const t = w[0][i] + w[1][i] + w[2][i] + w[3][i] || 1; for (let r = 0; r < 4; r++) { m[r].data[i * 4] = m[r].data[i * 4 + 1] = m[r].data[i * 4 + 2] = 255; m[r].data[i * 4 + 3] = Math.round(w[r][i] / t * 255); } }
    // the hands: on each bare arm, the point furthest from the head walking inside the figure
    const hands = []; { const seen = new Uint8Array(N); for (let i0 = 0; i0 < N; i0++) { if (seen[i0] || lab[i0] !== 2 || cls[i0] !== 1 || !op[i0]) continue; const st = [i0]; seen[i0] = 1; let bi = i0, n = 0, sx2 = 0, sy2 = 0; const mem = [];
        while (st.length) { const c = st.pop(); n++; mem.push(c); if (g[c] < 1e8 && g[c] > (g[bi] < 1e8 ? g[bi] : -1)) bi = c; for (const q3 of [c - 1, c + 1, c - s, c + s]) if (q3 >= 0 && q3 < N && !seen[q3] && lab[q3] === 2 && cls[q3] === 1 && op[q3]) { seen[q3] = 1; st.push(q3); } }
        if (n < H0 * H0 * 0.004) continue; let k = 0; const gm = g[bi]; for (const c of mem) if (g[c] > gm - H0 * 0.06 && g[c] < 1e8) { sx2 += c % s; sy2 += (c / s) | 0; k++; } hands.push([sx2 / k / s, sy2 / k / s, n]); } hands.sort((a, b) => b[0] - a[0]); }
    if (SINGLE.includes(fi)) for (let i = 0; i < N; i++) for (let r = 0; r < 4; r++) m[r].data[i * 4 + 3] = r === 1 ? 255 : 0;
    const out = m.map(im => { const c = document.createElement('canvas'); c.width = c.height = s; c.getContext('2d').putImageData(im, 0, 0); return c; }); out.head = [hx / s, hy / s, rh / s]; out.lab = lab; out.hands = hands; return out;
  });
}
