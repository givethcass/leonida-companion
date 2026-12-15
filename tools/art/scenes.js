// The app's scenes and community photos, painted with tools/art/engine.js. Each entry is
// [width, height, draw(ctx, W, H)]. Postcards are 3:2 (region cards, heroes); photos are 4:5.
/* eslint-disable */
(function () {
  const A = window.ART;
  const S = {};

  const finish = (ctx, W, H, o = {}) => {
    A.bloom(ctx, W, H, o.bloomR ?? W * 0.02, o.bloom ?? 0.45, o.bright ?? 1.25);
    if (o.grade) A.grade(ctx, W, H, o.grade[0], o.grade[1], o.gradeA ?? 0.25);
    A.vignette(ctx, W, H, o.vig ?? 0.45);
    A.grain(ctx, W, H, o.grain ?? 0.07);
  };

  // A low sun with layered glow and a soft disc.
  const sun = (ctx, W, x, y, r, core = '#FFF1C9', halo = '#FF9A55') => {
    A.glow(ctx, x, y, r * 14, halo, 0.35);
    A.glow(ctx, x, y, r * 5, halo, 0.6);
    A.glow(ctx, x, y, r * 2.2, A.mix(halo, core, 0.5), 0.9);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, core); g.addColorStop(0.85, A.mix(core, halo, 0.25)); g.addColorStop(1, A.rgba(halo, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  };

  // Thin horizontal haze streaks across the sun.
  const streaks = (ctx, W, y0, y1, color, n = 14, seed = 3, a = 0.5) => {
    const rnd = A.rng(seed); ctx.save();
    for (let i = 0; i < n; i++) { const y = y0 + rnd() * (y1 - y0), x = rnd() * W * 0.8 - W * 0.1, w = W * (0.2 + rnd() * 0.5), h = 1.5 + rnd() * 5; const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, A.rgba(color, 0)); g.addColorStop(0.5, A.rgba(color, a * (0.4 + rnd() * 0.6))); g.addColorStop(1, A.rgba(color, 0)); ctx.fillStyle = g; ctx.fillRect(x, y, w, h); }
    ctx.restore();
  };

  // A deco hotel at night: stepped crown with neon tubes, ledges, lit windows, a blade sign and a marquee.
  const decoHotel = (ctx, street, x, w, top, accent, sign, seed, tiers = 3) => {
    const rnd = A.rng(seed);
    const g = ctx.createLinearGradient(0, top, 0, street); g.addColorStop(0, '#15102A'); g.addColorStop(0.6, A.mix('#1A1030', accent, 0.12)); g.addColorStop(1, A.mix('#1A1030', accent, 0.35));
    ctx.fillStyle = g; ctx.fillRect(x, top, w, street - top);
    const steps = [];
    for (let i = 1; i <= tiers; i++) { const tw = w * (1 - i * 0.2), th = 16 + i * 2, tx = x + (w - tw) / 2, ty = top - i * 18; ctx.fillStyle = '#140E26'; ctx.fillRect(tx, ty, tw, th + 2); steps.push([tx, ty, tw]); }
    // speed lines and ledges
    for (let y = top + 34; y < street - 70; y += 52) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x - 6, y, w + 12, 7);
      ctx.fillStyle = A.rgba(accent, 0.22); ctx.fillRect(x - 6, y, w + 12, 1.5);
      const cols = 4;
      for (let k = 0; k < cols; k++) { const ww = (w - 30) / cols - 12, wx = x + 15 + k * ((w - 30) / cols) + 6, on = rnd(); ctx.fillStyle = on < 0.3 ? 'rgba(255,205,140,0.85)' : on < 0.42 ? 'rgba(150,230,255,0.7)' : 'rgba(10,6,22,0.9)'; ctx.fillRect(wx, y + 14, ww, 24); if (on < 0.42) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; for (let b = 0; b < 4; b++) ctx.fillRect(wx, y + 16 + b * 6, ww, 1.2); } }
    }
    // light thrown up the facade by the sign and the street
    A.glow(ctx, x + w / 2, street - 30, w * 0.9, accent, 0.28);
    A.tube(ctx, [[x - 6, top], [x + w + 6, top]], accent, 2.2);
    steps.forEach(([tx, ty, tw], i) => A.tube(ctx, [[tx, ty], [tx + tw, ty]], i % 2 ? '#FFFFFF' : accent, 1.4, 0.75));
    // vertical blade sign with stacked letters
    const bx = x + w * 0.5, bw = 46, bh = sign.length * 34 + 24, by = top + 30;
    ctx.fillStyle = '#0C0818'; ctx.fillRect(bx - bw / 2, by, bw, bh);
    A.tube(ctx, [[bx - bw / 2, by], [bx + bw / 2, by], [bx + bw / 2, by + bh], [bx - bw / 2, by + bh], [bx - bw / 2, by]], accent, 1.5, 0.9);
    [...sign].forEach((ch, i) => A.neon(ctx, ch, bx, by + 30 + i * 34, 28, accent, { font: '900', align: 'center' }));
    // marquee over the door
    const my = street - 64; ctx.fillStyle = '#0C0818'; ctx.fillRect(x + w * 0.2, my, w * 0.6, 24);
    A.neon(ctx, 'HOTEL', x + w / 2, my + 12, 18, '#FFFFFF', { font: '800' });
    for (let k = 0; k < 14; k++) A.glow(ctx, x + w * 0.2 + (k / 13) * w * 0.6, my + 27, 5, '#FFD08A', 0.8);
  };

  // ---------- Postcard: the home hero. Vice City across the bay at sunset.
  S.sunset = [1200, 800, (ctx, W, H) => {
    const hy = H * 0.64, sx = W * 0.6, sy = hy - H * 0.17;
    ctx.fillStyle = A.vgrad(ctx, 0, hy, [[0, '#24143F'], [0.35, '#5E2768'], [0.68, '#D9507A'], [0.88, '#FF8A56'], [1, '#FFC06A']]); ctx.fillRect(0, 0, W, hy);
    A.clouds(ctx, W, H, { seed: 11, y0: H * 0.04, y1: hy - 10, scaleX: 2.2, scaleY: 11, cover: 0.52, soft: 0.2, lit: '#FFC08A', dark: '#6A2E6E', sunX: sx, sunY: sy, alpha: 0.85 });
    sun(ctx, W, sx, sy, H * 0.05);
    streaks(ctx, W, sy - 30, hy - 8, '#FFB07A', 16, 5, 0.55);
    // far and near skyline, faded by the haze
    A.skyline(ctx, { seed: 4, x0: -10, x1: W + 10, base: hy + 2, minH: 18, maxH: 90, minW: 14, maxW: 46, color: '#7B3A63', lit: 0.12, win: ['#FFD9A0'], winW: 1.5, winH: 2, gap: 4, towers: 0.2 });
    A.skyline(ctx, { seed: 9, x0: W * 0.08, x1: W * 0.98, base: hy + 2, minH: 30, maxH: 210, minW: 22, maxW: 70, color: '#3A1B44', lit: 0.3, win: ['#FFD08A', '#FFE7B8', '#FF9EC6'], winW: 2, winH: 3, gap: 4, towers: 0.25, edge: 'rgba(255,170,120,0.35)' });
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = A.vgrad(ctx, hy - H * 0.3, hy, [[0, 'rgba(255,140,90,0)'], [1, 'rgba(255,140,90,0.28)']]); ctx.fillRect(0, hy - H * 0.3, W, H * 0.3); ctx.restore();
    A.glow(ctx, sx, hy - H * 0.05, W * 0.3, '#FF9A60', 0.25);
    A.reflect(ctx, W, H, hy, { amp: 7, tint: '#1A1030', tintA: 0.35, fadeTo: 0.9 });
    A.glints(ctx, W, H, hy, { x: sx, spread: 26, grow: 7, color: '#FFD6A0', n: 1400, alpha: 0.9, maxLen: 50 });
    A.waves(ctx, W, H, hy, { color: '#FFC9A0', alpha: 0.07, n: 500 });
    // promenade in front: wall, rail, lamp posts and palms
    ctx.fillStyle = '#0F0915'; ctx.fillRect(0, H * 0.9, W, H * 0.1);
    ctx.fillRect(0, H * 0.875, W, 4);
    for (let x = 10; x < W; x += 22) ctx.fillRect(x, H * 0.875, 2.5, H * 0.03);
    for (const lx of [W * 0.3, W * 0.72]) { ctx.fillRect(lx, H * 0.7, 4, H * 0.2); ctx.fillRect(lx - 10, H * 0.7, 24, 5); A.glow(ctx, lx + 2, H * 0.705, 40, '#FFD08A', 0.9); }
    A.palm(ctx, W * 0.06, H * 1.02, H * 0.78, { lean: 0.1, seed: 3, color: '#0B0610' });
    A.palm(ctx, W * 0.17, H * 1.02, H * 0.6, { lean: -0.12, seed: 8, color: '#0D0812' });
    A.palm(ctx, W * 0.93, H * 1.02, H * 0.7, { lean: -0.16, seed: 5, color: '#0B0610' });
    A.birds(ctx, 6, [W * 0.3, H * 0.18, W * 0.25, H * 0.12], 'rgba(30,12,40,0.7)', 2, 7);
    finish(ctx, W, H, { grade: ['#FF6FA0', '#2A1C60'], gradeA: 0.22 });
  }];

  // ---------- Photo: Key Lento, sunset from the dock.
  S['photo-keys'] = [800, 1000, (ctx, W, H) => {
    const hy = H * 0.5, sx = W * 0.58, sy = hy - H * 0.012;
    ctx.fillStyle = A.vgrad(ctx, 0, hy, [[0, '#1C2A5A'], [0.4, '#6A3D84'], [0.75, '#F06A6E'], [0.92, '#FFA35C'], [1, '#FFD27A']]); ctx.fillRect(0, 0, W, hy);
    A.clouds(ctx, W, H, { seed: 23, y0: H * 0.05, y1: hy - 6, scaleX: 3, scaleY: 7, cover: 0.55, soft: 0.18, lit: '#FFB98A', dark: '#4A2D6E', sunX: sx, sunY: sy, alpha: 0.9 });
    sun(ctx, W, sx, sy, W * 0.05, '#FFF4D0', '#FF9050');
    streaks(ctx, W, hy - 40, hy - 4, '#FFB070', 8, 7, 0.5);
    // distant key with palms and a long low bridge
    ctx.fillStyle = '#5B2A55';
    ctx.beginPath(); ctx.moveTo(-10, hy + 1); ctx.quadraticCurveTo(W * 0.12, hy - 12, W * 0.3, hy - 4); ctx.lineTo(W * 0.32, hy + 1); ctx.fill();
    for (let i = 0; i < 6; i++) A.palm(ctx, W * (0.03 + i * 0.045), hy - 2, 26 + (i % 3) * 7, { seed: 30 + i, color: '#5B2A55', fronds: 9, coconuts: false });
    ctx.fillStyle = '#6E3460'; ctx.fillRect(W * 0.62, hy - 9, W * 0.45, 3);
    for (let x = W * 0.62; x < W; x += 13) ctx.fillRect(x, hy - 9, 2, 9);
    A.reflect(ctx, W, H, hy, { amp: 4, tint: '#122042', tintA: 0.25, fadeTo: 0.6 });
    A.glints(ctx, W, H, hy, { x: sx, spread: 14, grow: 9, color: '#FFD9A0', n: 1500, alpha: 0.95, maxLen: 36 });
    A.waves(ctx, W, H, hy, { color: '#FFD0A8', alpha: 0.09, n: 600 });
    // the dock in perspective, from the bottom toward the sun
    const vx = W * 0.5, vy = hy - 10;
    const L0 = W * 0.08, R0 = W * 0.86, far = hy + H * 0.12;
    const at = (x, y) => { const t = (y - vy) / (H - vy); return vx + (x - vx) * t; };
    ctx.fillStyle = '#2A1820';
    ctx.beginPath(); ctx.moveTo(L0, H); ctx.lineTo(at(L0, far), far); ctx.lineTo(at(R0, far), far); ctx.lineTo(R0, H); ctx.fill();
    // planks: lit edges catch the sunset
    for (let i = 0; i < 26; i++) {
      const t = i / 26, y = far + (H - far) * Math.pow(t, 1.8);
      ctx.strokeStyle = A.rgba('#FFB27A', 0.18 + t * 0.25); ctx.lineWidth = 0.6 + t * 2.4;
      ctx.beginPath(); ctx.moveTo(at(L0, y), y); ctx.lineTo(at(R0, y), y); ctx.stroke();
    }
    const glowDock = ctx.createLinearGradient(0, far, 0, H); glowDock.addColorStop(0, 'rgba(255,170,110,0.35)'); glowDock.addColorStop(1, 'rgba(255,170,110,0)');
    ctx.fillStyle = glowDock; ctx.beginPath(); ctx.moveTo(L0, H); ctx.lineTo(at(L0, far), far); ctx.lineTo(at(R0, far), far); ctx.lineTo(R0, H); ctx.fill();
    // posts
    ctx.fillStyle = '#140B12';
    for (let i = 0; i < 6; i++) { const t = i / 5, y = far + (H - far) * Math.pow(t, 1.6), s = 0.2 + t; for (const side of [L0, R0]) { const x = at(side, y); ctx.fillRect(x - 5 * s, y - 70 * s, 10 * s, 70 * s); } }
    // a moored sailboat
    const bx = W * 0.2, by = hy + H * 0.075;
    ctx.fillStyle = '#1A0F1A'; ctx.beginPath(); ctx.moveTo(bx - 50, by); ctx.lineTo(bx + 60, by); ctx.lineTo(bx + 45, by + 14); ctx.lineTo(bx - 40, by + 14); ctx.fill();
    ctx.fillRect(bx, by - 150, 3, 150); ctx.strokeStyle = 'rgba(26,15,26,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx + 1, by - 150); ctx.lineTo(bx + 55, by); ctx.moveTo(bx + 1, by - 150); ctx.lineTo(bx - 48, by); ctx.stroke();
    A.glow(ctx, bx + 2, by - 150, 6, '#FF5050', 0.9);
    A.palm(ctx, W * 1.04, H * 1.02, H * 0.92, { lean: -0.28, seed: 12, color: '#0A0610', droop: 1.1 });
    finish(ctx, W, H, { grade: ['#FF7A90', '#1E3A70'], gradeA: 0.22, bloom: 0.5 });
  }];

  // ---------- Photo: a gator three meters away, Grassrivers.
  S['photo-gator'] = [800, 1000, (ctx, W, H) => {
    const hy = H * 0.47, sx = W * 0.66, sy = hy - H * 0.1;
    ctx.fillStyle = A.vgrad(ctx, 0, hy, [[0, '#33505A'], [0.45, '#9A9266'], [0.8, '#F0C068'], [1, '#FFE2A0']]); ctx.fillRect(0, 0, W, hy);
    sun(ctx, W, sx, sy, W * 0.05, '#FFF6D8', '#FFB84E');
    A.ridge(ctx, W, H, { seed: 3, base: hy + 1, amp: H * 0.05, freq: 6, fill: '#A79A6C' });
    A.blurred(ctx, W, H, 1.5, (c) => { for (let i = 0; i < 12; i++) A.cypress(c, W * (i / 11) + (i % 2) * 18 - 9, hy + 2, H * (0.09 + (i % 4) * 0.025), { color: '#8F8560', seed: 40 + i, spread: 0.8 }); });
    A.mist(ctx, W, H, hy - H * 0.08, hy + H * 0.02, '#FFE6B0', 0.7, 6, 0.3);
    for (const [x, h, sd] of [[W * 0.3, 0.2, 51], [W * 0.58, 0.16, 52], [W * 0.8, 0.23, 53]]) A.cypress(ctx, x, hy + 3, H * h, { color: '#5A5238', moss: '#7A7050', seed: sd });
    // god rays through the trees
    A.blurred(ctx, W, H, 10, (c) => { const rnd = A.rng(8); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.55 + rnd() * 0.5), w = 0.02 + rnd() * 0.04; c.fillStyle = `rgba(255,214,140,${0.05 + rnd() * 0.08})`; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a - w) * H, sy + Math.sin(a - w) * H); c.lineTo(sx + Math.cos(a + w) * H, sy + Math.sin(a + w) * H); c.fill(); } }, 1);
    const grass = (c, y, n, color, hmax, seed) => { const rnd = A.rng(seed); c.strokeStyle = color; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = rnd() * W, h = hmax * (0.3 + rnd() * 0.7); c.lineWidth = 1 + rnd() * 1.5; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (rnd() - 0.5) * 10, y - h * 0.6, x + (rnd() - 0.5) * 30, y - h); c.stroke(); } };
    for (let k = 0; k < 14; k++) { const r = A.rng(70 + k), cx = r() * W; const g2 = (c) => { c.strokeStyle = 'rgba(66,60,38,0.92)'; c.lineCap = 'round'; for (let i = 0; i < 40; i++) { const x = cx + (r() - 0.5) * 90, h = 10 + r() * 46 * (1 - Math.abs(x - cx) / 60); if (h < 4) continue; c.lineWidth = 1 + r(); c.beginPath(); c.moveTo(x, hy + 4); c.quadraticCurveTo(x + (r() - 0.5) * 8, hy + 4 - h * 0.6, x + (r() - 0.5) * 26, hy + 4 - h); c.stroke(); } }; g2(ctx); }
    A.cypress(ctx, W * 0.06, hy + 6, H * 0.5, { color: '#1E1B14', moss: '#3E3926', seed: 61, spread: 1.2 });
    A.cypress(ctx, W * 0.97, hy + 6, H * 0.46, { color: '#1A1812', moss: '#3A3524', seed: 62, spread: 1.1 });
    A.reflect(ctx, W, H, hy, { amp: 1.6, freq: 0.04, tint: '#141A12', tintA: 0.3, fadeTo: 0.85 });
    A.blurred(ctx, W, H, 3, (c) => c.drawImage(ctx.canvas, 0, hy, W, H - hy, 0, hy, W, H - hy), 0.6);
    A.glints(ctx, W, H, hy, { x: sx, spread: 20, grow: 5, color: '#FFDC98', n: 800, alpha: 0.75, maxLen: 30 });
    // the gator, low in the water, facing left
    const gx = W * 0.56, gy = H * 0.76, s = W * 0.5;
    const P = (u, v) => [gx + u * s, gy + v * s];
    const outline = [[-1, 0.012], [-0.985, -0.03], [-0.95, -0.055], [-0.9, -0.05], [-0.86, -0.035], [-0.7, -0.045], [-0.5, -0.06], [-0.34, -0.075], [-0.27, -0.1], [-0.21, -0.142], [-0.15, -0.15], [-0.1, -0.115], [-0.05, -0.095], [0.0, -0.13], [0.05, -0.135], [0.1, -0.1], [0.22, -0.085], [0.34, -0.065], [0.5, -0.05], [0.75, -0.04], [1.0, -0.03], [1.2, 0.0]];
    // ripples and the wake
    for (let i = 1; i <= 5; i++) { ctx.strokeStyle = A.rgba('#FFE0A0', 0.16 - i * 0.025); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(gx - s * 0.2, gy + 4, s * (0.9 + i * 0.22), s * (0.03 + i * 0.025), 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = '#0D0F0A'; ctx.beginPath(); ctx.moveTo(...P(-1, 0.02));
    outline.forEach(([u, v]) => ctx.lineTo(...P(u, v))); ctx.lineTo(...P(1.2, 0.02)); ctx.closePath(); ctx.fill();
    // scutes along the back
    for (let i = 0; i < 12; i++) { const u = 0.3 + i * 0.07, [bx, by] = P(u, -0.045 + i * 0.0012); ctx.beginPath(); ctx.moveTo(bx - 6, by + 4); ctx.lineTo(bx, by - 9 + (i % 2) * 3); ctx.lineTo(bx + 6, by + 4); ctx.fill(); }
    // rim light along the top edge
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,205,130,0.75)'; ctx.lineWidth = 2.2; ctx.beginPath();
    outline.slice(1, 17).forEach(([u, v], i) => (i ? ctx.lineTo(...P(u, v - 0.002)) : ctx.moveTo(...P(u, v - 0.002)))); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,205,130,0.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(...P(-0.98, 0.0)); ctx.lineTo(...P(0.2, 0.0)); ctx.stroke(); ctx.restore();
    // texture bumps on the snout
    const rnd = A.rng(6); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 60; i++) { const u = -0.95 + rnd() * 1.1, [bx, by] = P(u, -0.03 - rnd() * 0.03); ctx.fillStyle = `rgba(255,210,140,${0.05 + rnd() * 0.12})`; ctx.beginPath(); ctx.arc(bx, by, 1 + rnd() * 2, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
    // eyes
    for (const [u, v] of [[-0.175, -0.128], [0.03, -0.118]]) { const [ex, ey] = P(u, v); A.glow(ctx, ex, ey, 34, '#FFB040', 0.85); ctx.fillStyle = '#FFD86A'; ctx.beginPath(); ctx.ellipse(ex, ey, 9, 5.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#140A00'; ctx.beginPath(); ctx.ellipse(ex, ey, 1.6, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(ex - 3, ey - 2, 1.4, 0, Math.PI * 2); ctx.fill(); }
    // its reflection, broken by ripples
    A.blurred(ctx, W, H, 3, (c) => { c.fillStyle = 'rgba(4,6,3,0.55)'; c.beginPath(); c.moveTo(...P(-1, 0.02)); outline.forEach(([u, v]) => c.lineTo(gx + u * s, gy - v * s * 0.7 + 6)); c.closePath(); c.fill(); }, 1);
    A.blurred(ctx, W, H, 4, (c) => grass(c, H + 6, 140, 'rgba(12,14,9,0.96)', H * 0.17, 9), 1);
    const m = A.rng(4); ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 110; i++) { ctx.fillStyle = `rgba(255,224,160,${0.15 + m() * 0.6})`; ctx.beginPath(); ctx.arc(sx + (m() - 0.5) * W * 0.8, sy + (m() - 0.2) * H * 0.4, 0.6 + m() * 1.5, 0, Math.PI * 2); ctx.fill(); } ctx.restore();
    finish(ctx, W, H, { grade: ['#FFC070', '#16301E'], gradeA: 0.3, bloom: 0.55 });
  }];

  // ---------- Photo: neon on Ocean Beach at night, after the rain.
  S['photo-neon'] = [800, 1000, (ctx, W, H) => {
    const street = H * 0.68;
    ctx.fillStyle = A.vgrad(ctx, 0, street, [[0, '#070818'], [0.5, '#1C0F3E'], [1, '#5A1F66']]); ctx.fillRect(0, 0, W, street);
    A.stars(ctx, W, H * 0.25, 90, 3, 0.5);
    A.glow(ctx, W * 0.82, H * 0.08, 30, '#E8E2FF', 0.5); ctx.fillStyle = '#F2EEFF'; ctx.beginPath(); ctx.arc(W * 0.82, H * 0.08, 12, 0, Math.PI * 2); ctx.fill();
    decoHotel(ctx, street, -40, 300, H * 0.3, '#FF3F9A', 'PALMA', 1);
    decoHotel(ctx, street, 262, 252, H * 0.37, '#30E6FF', 'CORAL', 2, 2);
    decoHotel(ctx, street, 518, 320, H * 0.26, '#FFA530', 'LIDO', 3);
    // palms on the sidewalk, lit from below
    for (const [x, h, sd, l] of [[W * 0.325, H * 0.44, 21, 0.06], [W * 0.645, H * 0.4, 22, -0.05], [W * 0.98, H * 0.5, 23, -0.1], [W * 0.02, H * 0.47, 24, 0.12]]) { A.glow(ctx, x, street, 70, '#FFC890', 0.5); A.palm(ctx, x, street + 6, h, { seed: sd, lean: l, color: '#07040D', rim: 'rgba(255,190,150,0.35)' }); }
    // wet street: blurred mirror, streaks under every light, trails
    ctx.fillStyle = '#08060E'; ctx.fillRect(0, street, W, H - street);
    A.reflect(ctx, W, H, street, { amp: 2, freq: 0.25, tint: '#06040B', tintA: 0.45, fadeTo: 0.6, squash: 0.75 });
    const smear = A.canvas(W, H); const sc = smear.getContext('2d'); sc.drawImage(ctx.canvas, 0, 0);
    ctx.save(); ctx.globalAlpha = 0.12; for (let i = 1; i <= 10; i++) ctx.drawImage(smear, 0, street, W, H - street, 0, street + i * 6, W, H - street); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) { const y = street + 40 + i * 8; const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(255,40,70,0)'); g.addColorStop(0.35, 'rgba(255,40,70,0.85)'); g.addColorStop(1, 'rgba(255,90,90,0.1)'); ctx.fillStyle = g; ctx.fillRect(0, y, W, 2); }
    for (let i = 0; i < 3; i++) { const y = street + 92 + i * 10; const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(255,240,210,0.1)'); g.addColorStop(0.65, 'rgba(255,240,210,0.9)'); g.addColorStop(1, 'rgba(255,240,210,0)'); ctx.fillStyle = g; ctx.fillRect(0, y, W, 2.4); }
    ctx.restore();
    ctx.fillStyle = 'rgba(255,140,210,0.3)'; ctx.fillRect(0, street + 1, W, 2);
    // a drizzle
    const r = A.rng(12); ctx.save(); ctx.strokeStyle = 'rgba(200,210,255,0.12)'; ctx.lineWidth = 1; for (let i = 0; i < 260; i++) { const x = r() * W, y = r() * H, l = 10 + r() * 22; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - l * 0.2, y + l); ctx.stroke(); } ctx.restore();
    finish(ctx, W, H, { grade: ['#FF4FA0', '#1E2A80'], gradeA: 0.2, bloom: 0.65, bloomR: 14, vig: 0.55 });
  }];

  // ---------- shared pieces for the regions
  const refinery = (ctx, W, H, base, k, o = {}) => {
    const { color = '#120C14', light = '#FFB347', seed = 4, x0 = W * 0.18 } = o;
    const rnd = A.rng(seed); ctx.fillStyle = color; ctx.strokeStyle = color;
    const lights = [];
    // mill hall with a sawtooth roof
    const hx = x0, hw = 300 * k, hh = 70 * k;
    ctx.fillRect(hx, base - hh, hw, hh);
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(hx + i * hw / 8, base - hh); ctx.lineTo(hx + (i + 0.75) * hw / 8, base - hh - 22 * k); ctx.lineTo(hx + (i + 1) * hw / 8, base - hh); ctx.fill(); }
    for (let i = 0; i < 18; i++) lights.push([hx + 8 * k + rnd() * (hw - 16 * k), base - hh * (0.2 + rnd() * 0.7), 0.6]);
    // storage tanks
    let tx = hx + hw + 20 * k;
    for (let i = 0; i < 4; i++) { const tw = (50 + rnd() * 40) * k, th = (40 + rnd() * 40) * k; ctx.fillRect(tx, base - th, tw, th); ctx.beginPath(); ctx.ellipse(tx + tw / 2, base - th, tw / 2, 6 * k, 0, 0, Math.PI * 2); ctx.fill(); lights.push([tx + tw / 2, base - th - 6 * k, 1]); tx += tw + 10 * k; }
    // distillation towers with platforms
    const cols = [[hx + hw * 0.62, 26, 210], [hx + hw * 0.78, 18, 170], [hx + hw * 0.9, 22, 245]];
    for (const [cx, cw, ch] of cols) {
      ctx.fillRect(cx, base - ch * k, cw * k, ch * k);
      for (let y = base - ch * k + 20 * k; y < base - 20 * k; y += 28 * k) { ctx.fillRect(cx - 8 * k, y, (cw + 16) * k, 2.5 * k); lights.push([cx - 6 * k + rnd() * (cw + 12) * k, y - 3 * k, 0.9]); }
      ctx.fillRect(cx + cw * k / 2 - 1, base - ch * k - 26 * k, 2, 26 * k); lights.push([cx + cw * k / 2, base - ch * k - 26 * k, 2]);
    }
    // chimneys
    const stacks = [[hx + hw * 0.18, 260], [hx + hw * 0.3, 300], [hx + hw * 0.42, 240]];
    for (const [sx, sh] of stacks) { ctx.beginPath(); ctx.moveTo(sx - 9 * k, base - hh); ctx.lineTo(sx - 6 * k, base - sh * k); ctx.lineTo(sx + 6 * k, base - sh * k); ctx.lineTo(sx + 9 * k, base - hh); ctx.fill(); }
    // pipe racks
    ctx.lineWidth = 3 * k; for (let i = 0; i < 3; i++) { const y = base - (30 + i * 12) * k; ctx.beginPath(); ctx.moveTo(hx + hw, y); ctx.lineTo(tx, y); ctx.stroke(); }
    // flare stack
    const fx = tx + 30 * k, fh = 280 * k; ctx.fillRect(fx - 2 * k, base - fh, 4 * k, fh);
    return { lights, stacks: stacks.map(([sx, sh]) => [sx, base - sh * k]), flare: [fx, base - fh], light };
  };
  const refineryLights = (ctx, r, k) => {
    for (const [x, y, s] of r.lights) { A.glow(ctx, x, y, 16 * k * s, r.light, 0.8); ctx.fillStyle = '#FFE7B0'; ctx.fillRect(x - 1, y - 1, 2, 2); }
    for (const [x, y] of r.stacks) A.glow(ctx, x, y - 4, 10 * k, '#FF2A2A', 0.9);
    const [fx, fy] = r.flare;
    A.glow(ctx, fx, fy - 20 * k, 140 * k, '#FF8A30', 0.55); A.glow(ctx, fx, fy - 18 * k, 40 * k, '#FFD070', 0.9);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, fy - 50 * k, 0, fy); g.addColorStop(0, 'rgba(255,200,90,0)'); g.addColorStop(1, 'rgba(255,230,160,0.95)'); ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(fx - 7 * k, fy); ctx.quadraticCurveTo(fx - 9 * k, fy - 28 * k, fx + 3 * k, fy - 52 * k); ctx.quadraticCurveTo(fx + 8 * k, fy - 24 * k, fx + 7 * k, fy); ctx.fill(); ctx.restore();
  };

  const wheel = (ctx, cx, cy, r, color, o = {}) => {
    const { lights = null, seed = 1, spokes = 24, cars = 14, lit = 1 } = o;
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(1.5, r * 0.018);
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, r * 0.93, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = Math.max(1, r * 0.007);
    for (let i = 0; i < spokes; i++) { const a = (i / spokes) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); ctx.stroke(); }
    ctx.lineWidth = Math.max(2, r * 0.03); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - r * 0.55, cy + r * 1.25); ctx.moveTo(cx, cy); ctx.lineTo(cx + r * 0.55, cy + r * 1.25); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.08, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < cars; i++) { const a = (i / cars) * Math.PI * 2 + 0.1, gx = cx + Math.cos(a) * r, gy = cy + Math.sin(a) * r; ctx.fillRect(gx - r * 0.004, gy, r * 0.008, r * 0.06); ctx.beginPath(); ctx.roundRect(gx - r * 0.05, gy + r * 0.055, r * 0.1, r * 0.075, r * 0.02); ctx.fill(); }
    ctx.restore();
    if (lights) for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2; A.glow(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r, r * 0.05, lights[i % lights.length], 0.9 * lit); }
  };

  // ---------- Postcard: Vice City, Ocean Beach deco strip at blue hour.
  S['vice-city'] = [1200, 800, (ctx, W, H) => {
    const street = H * 0.76;
    ctx.fillStyle = A.vgrad(ctx, 0, street, [[0, '#0C1236'], [0.5, '#3A2068'], [0.85, '#B0407E'], [1, '#FF7A7A']]); ctx.fillRect(0, 0, W, street);
    A.clouds(ctx, W, H, { seed: 31, y0: 0, y1: H * 0.45, scaleX: 2.5, scaleY: 8, cover: 0.58, soft: 0.2, lit: '#FF9EB8', dark: '#2A1A52', sunX: W * 0.5, sunY: H * 0.6, alpha: 0.7 });
    A.stars(ctx, W, H * 0.2, 50, 8, 0.4);
    A.skyline(ctx, { seed: 21, x0: 0, x1: W, base: H * 0.42, minH: 30, maxH: 160, minW: 20, maxW: 60, color: '#2A1A4A', lit: 0.25, win: ['#FFD08A', '#9EE8FF'], towers: 0.3 });
    const hs = [[-30, 300, H * 0.38, '#FF3F9A', 'PALMA', 1, 3], [270, 240, H * 0.44, '#30E6FF', 'CORAL', 2, 2], [510, 300, H * 0.34, '#FFA530', 'LIDO', 3, 3], [810, 220, H * 0.46, '#B57CFF', 'NOVA', 5, 2], [1030, 220, H * 0.4, '#5CFFB0', 'MAR', 6, 3]];
    for (const h of hs) decoHotel(ctx, street, h[0], h[1], h[2], h[3], h[4], h[5], h[6]);
    for (const [x, hh, sd, l] of [[W * 0.22, H * 0.5, 41, 0.05], [W * 0.43, H * 0.44, 42, -0.06], [W * 0.68, H * 0.52, 43, 0.08], [W * 0.86, H * 0.46, 44, -0.04], [W * 0.99, H * 0.55, 45, -0.12]]) { A.glow(ctx, x, street, 80, '#FFC890', 0.45); A.palm(ctx, x, street + 6, hh, { seed: sd, lean: l, color: '#07040D', rim: 'rgba(255,190,150,0.35)' }); }
    ctx.fillStyle = '#08060E'; ctx.fillRect(0, street, W, H - street);
    A.reflect(ctx, W, H, street, { amp: 2, freq: 0.25, tint: '#06040B', tintA: 0.45, fadeTo: 0.6, squash: 0.75 });
    const sm = A.canvas(W, H); sm.getContext('2d').drawImage(ctx.canvas, 0, 0);
    ctx.save(); ctx.globalAlpha = 0.12; for (let i = 1; i <= 8; i++) ctx.drawImage(sm, 0, street, W, H - street, 0, street + i * 5, W, H - street); ctx.restore();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const y = street + 50 + i * 9; const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(255,40,70,0)'); g.addColorStop(0.4, 'rgba(255,40,70,0.8)'); g.addColorStop(1, 'rgba(255,90,90,0.1)'); ctx.fillStyle = g; ctx.fillRect(0, y, W, 2); } ctx.restore();
    finish(ctx, W, H, { grade: ['#FF4FA0', '#1E2A80'], gradeA: 0.18, bloom: 0.6, bloomR: 16, vig: 0.5 });
  }];

  // ---------- Postcard: Leonida Keys, the long bridge over the shallows at golden hour.
  S['leonida-keys'] = [1200, 800, (ctx, W, H) => {
    const hy = H * 0.52, sx = W * 0.3, sy = hy - H * 0.1;
    ctx.fillStyle = A.vgrad(ctx, 0, hy, [[0, '#2B6CA8'], [0.45, '#7FB8D8'], [0.8, '#FFC48A'], [1, '#FFE0A8']]); ctx.fillRect(0, 0, W, hy);
    A.clouds(ctx, W, H, { seed: 41, y0: H * 0.05, y1: hy - 20, scaleX: 3, scaleY: 6, cover: 0.55, soft: 0.2, lit: '#FFF0D8', dark: '#8AA8C8', sunX: sx, sunY: sy, alpha: 0.85 });
    sun(ctx, W, sx, sy, H * 0.045, '#FFF8E0', '#FFC070');
    // islands with palms on the horizon
    ctx.fillStyle = '#3E6A5A';
    for (const [x0, x1] of [[W * 0.52, W * 0.7], [W * 0.78, W * 0.92]]) { ctx.beginPath(); ctx.moveTo(x0, hy + 1); ctx.quadraticCurveTo((x0 + x1) / 2, hy - 14, x1, hy + 1); ctx.fill(); for (let i = 0; i < 7; i++) A.palm(ctx, x0 + (i + 0.5) * (x1 - x0) / 7, hy - 4, 24 + (i % 3) * 8, { seed: 60 + i + x0, color: '#3E6A5A', fronds: 9, coconuts: false }); }
    // water: turquoise shallows fading to deep blue, sky mirrored on top
    A.reflect(ctx, W, H, hy, { amp: 4, tint: '#0E6E7A', tintA: 0.45, fadeTo: 0.3 });
    ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = A.vgrad(ctx, hy, H, [[0, 'rgba(60,220,220,0.2)'], [1, 'rgba(80,255,230,0.75)']]); ctx.fillRect(0, hy, W, H - hy); ctx.restore();
    A.glints(ctx, W, H, hy, { x: sx, spread: 30, grow: 5, color: '#FFE8B0', n: 1100, alpha: 0.85, maxLen: 40 });
    A.waves(ctx, W, H, hy, { color: '#FFFFFF', alpha: 0.12, n: 700 });
    // the bridge, receding to the left
    const near = [W * 1.05, H * 0.8], far = [W * 0.02, hy + 4];
    const at = (t) => [near[0] + (far[0] - near[0]) * t, near[1] + (far[1] - near[1]) * Math.pow(t, 0.7)];
    const thick = (t) => 34 * (1 - t) + 2;
    ctx.fillStyle = '#1F2A34';
    ctx.beginPath(); for (let i = 0; i <= 60; i++) { const [x, y] = at(i / 60); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } for (let i = 60; i >= 0; i--) { const [x, y] = at(i / 60); ctx.lineTo(x, y + thick(i / 60)); } ctx.fill();
    for (let i = 0; i < 40; i++) { const t = Math.pow(i / 40, 1.3), [x, y] = at(t), th = thick(t), pw = th * 0.35; ctx.fillRect(x - pw / 2, y + th, pw, (H * 0.08) * (1 - t) + 2); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,210,150,0.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const [x, y] = at(i / 60); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore();
    // sailboat and a pelican pair
    const bx = W * 0.62, by = hy + H * 0.06; ctx.fillStyle = '#2A2F3A'; ctx.beginPath(); ctx.moveTo(bx - 30, by); ctx.lineTo(bx + 34, by); ctx.lineTo(bx + 26, by + 8); ctx.lineTo(bx - 24, by + 8); ctx.fill();
    ctx.fillStyle = '#F2EDE4'; ctx.beginPath(); ctx.moveTo(bx + 2, by - 2); ctx.lineTo(bx + 2, by - 80); ctx.lineTo(bx + 30, by - 4); ctx.fill(); ctx.fillStyle = '#E8D9C8'; ctx.beginPath(); ctx.moveTo(bx - 2, by - 2); ctx.lineTo(bx - 2, by - 66); ctx.lineTo(bx - 24, by - 4); ctx.fill();
    A.birds(ctx, 5, [W * 0.4, H * 0.12, W * 0.3, H * 0.12], 'rgba(40,50,70,0.75)', 9, 9);
    A.palm(ctx, W * 0.96, H * 1.02, H * 0.8, { lean: -0.22, seed: 14, color: '#0E1418' });
    finish(ctx, W, H, { grade: ['#FFC48A', '#0E6E7A'], gradeA: 0.2, bloom: 0.35, vig: 0.38 });
  }];

  // ---------- Postcard: Grassrivers, the river of grass at sunset.
  S.grassrivers = [1200, 800, (ctx, W, H) => {
    const hy = H * 0.56, sx = W * 0.68, sy = hy - H * 0.06;
    ctx.fillStyle = A.vgrad(ctx, 0, hy, [[0, '#2A3E5E'], [0.45, '#8E6E88'], [0.8, '#F49A5E'], [1, '#FFD08A']]); ctx.fillRect(0, 0, W, hy);
    A.clouds(ctx, W, H, { seed: 51, y0: H * 0.04, y1: hy - 10, scaleX: 2.2, scaleY: 9, cover: 0.5, soft: 0.22, lit: '#FFC090', dark: '#4A3E66', sunX: sx, sunY: sy, alpha: 0.85 });
    sun(ctx, W, sx, sy, H * 0.04, '#FFF2C8', '#FF9A50');
    // hammocks of trees on the horizon
    A.ridge(ctx, W, H, { seed: 54, base: hy + 1, amp: H * 0.035, freq: 9, fill: '#5A4658' });
    A.ridge(ctx, W, H, { seed: 55, base: hy + 1, amp: H * 0.025, freq: 14, fill: '#3E3246' });
    for (let i = 0; i < 6; i++) A.cypress(ctx, W * (0.06 + i * 0.17) + (i % 2) * 25, hy + 1, H * (0.08 + (i % 3) * 0.03), { color: '#352E3E', seed: 90 + i, spread: 0.8 });
    // water first, then the sawgrass with channels left open
    A.reflect(ctx, W, H, hy, { amp: 2, tint: '#1E2230', tintA: 0.3, fadeTo: 0.5 });
    A.glints(ctx, W, H, hy, { x: sx, spread: 18, grow: 6, color: '#FFD6A0', n: 600, alpha: 0.85 });
    const N = A.noise(52), rnd = A.rng(53);
    for (let i = 0; i < 5200; i++) {
      const t = Math.pow(rnd(), 1.5), y = hy + 2 + t * (H - hy), x = rnd() * W;
      const ch = N.fbm(x / W * 3, t * 4, 4); if (ch < 0.42) continue;
      const h = (3 + t * 40) * (0.5 + rnd()), lit = A.clamp(1 - Math.abs(x - sx) / W * 1.5);
      ctx.strokeStyle = A.rgba(A.mix('#3E3A2C', '#D8A060', lit * (1 - t) * 0.8), 0.9); ctx.lineWidth = 0.6 + t * 1.6;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + (rnd() - 0.5) * 4, y - h * 0.6, x + (rnd() - 0.5) * 10, y - h); ctx.stroke();
    }
    // an airboat leaving a wake down a channel
    const ax = W * 0.36, ay = H * 0.72;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,220,170,0.35)'; ctx.lineWidth = 2; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(ax + 40, ay + 4 + i * 3); ctx.quadraticCurveTo(ax + 200, ay + 10 + i * 8, W * 0.75, ay + 60 + i * 14); ctx.stroke(); } ctx.restore();
    ctx.fillStyle = '#14121A'; ctx.beginPath(); ctx.moveTo(ax - 50, ay); ctx.lineTo(ax + 46, ay); ctx.lineTo(ax + 40, ay + 9); ctx.lineTo(ax - 44, ay + 9); ctx.fill();
    ctx.fillRect(ax + 12, ay - 26, 4, 26); ctx.beginPath(); ctx.arc(ax + 30, ay - 20, 16, 0, Math.PI * 2); ctx.lineWidth = 3; ctx.strokeStyle = '#14121A'; ctx.stroke(); ctx.fillRect(ax - 14, ay - 16, 10, 16);
    A.birds(ctx, 9, [W * 0.15, H * 0.15, W * 0.45, H * 0.18], 'rgba(30,24,40,0.7)', 12, 10);
    finish(ctx, W, H, { grade: ['#FFB070', '#20304A'], gradeA: 0.22, bloom: 0.45 });
  }];

  // ---------- mountains, shared by Mount Kalaga's postcard and photo
  const kalaga = (ctx, W, H, o) => {
    const { hy, sky, sx, sy, layers, fog, sunCore, sunHalo, lake = true, seed = 70 } = o;
    ctx.fillStyle = A.vgrad(ctx, 0, hy, sky); ctx.fillRect(0, 0, W, hy);
    A.clouds(ctx, W, H, { seed: seed + 1, y0: H * 0.03, y1: hy * 0.75, scaleX: 2.5, scaleY: 7, cover: 0.56, soft: 0.2, lit: sunHalo, dark: layers[0], sunX: sx, sunY: sy, alpha: 0.6 });
    sun(ctx, W, sx, sy, H * 0.035, sunCore, sunHalo);
    layers.forEach((c, i) => {
      const n = layers.length, t = i / (n - 1);
      A.ridge(ctx, W, H, { seed: seed + 10 + i, base: hy - H * (0.2 - t * 0.17), amp: H * (0.24 - t * 0.12), freq: 2.2 + i * 0.8, fill: c, sharp: 0.6, peakX: i === 0 ? 0.42 : null, peakAmp: i === 0 ? H * 0.16 : 0, peakW: 0.09 });
      if (i < n - 1) A.mist(ctx, W, H, hy - H * (0.2 - t * 0.17) - H * 0.06, hy - H * (0.2 - t * 0.17) + H * 0.05, fog, 0.55, seed + 30 + i, 0.3);
      if (i >= n - 2) A.pines(ctx, { seed: seed + 50 + i, x0: -10, x1: W + 10, base: hy - H * (0.2 - t * 0.17) + H * 0.02, minH: H * (0.03 + t * 0.03), maxH: H * (0.06 + t * 0.06), color: c, density: 0.9, jitter: H * 0.03 });
    });
    if (lake) { A.reflect(ctx, W, H, hy, { amp: 2, tint: layers[layers.length - 1], tintA: 0.35, fadeTo: 0.5 }); A.glints(ctx, W, H, hy, { x: sx, spread: 16, grow: 4, color: sunHalo, n: 500, alpha: 0.6 }); }
  };

  S['mount-kalaga'] = [1200, 800, (ctx, W, H) => {
    kalaga(ctx, W, H, { hy: H * 0.74, sx: W * 0.72, sy: H * 0.34, sky: [[0, '#1E1A44'], [0.5, '#5A3A78'], [0.85, '#E07A7E'], [1, '#FFB27A']], layers: ['#6A4C84', '#4E3A6C', '#352A52', '#221A38', '#140F24'], fog: '#E7A6B6', sunCore: '#FFF0D0', sunHalo: '#FF9A70' });
    A.palm; A.stars(ctx, W, H * 0.25, 40, 71, 0.5);
    A.birds(ctx, 4, [W * 0.55, H * 0.2, W * 0.2, H * 0.1], 'rgba(30,20,50,0.7)', 3, 8);
    finish(ctx, W, H, { grade: ['#FF9A9A', '#1A1A4A'], gradeA: 0.2, bloom: 0.4 });
  }];

  S['photo-kalaga'] = [800, 1000, (ctx, W, H) => {
    kalaga(ctx, W, H, { hy: H * 0.82, sx: W * 0.35, sy: H * 0.3, sky: [[0, '#5E7FA8'], [0.5, '#B8B8C8'], [0.85, '#F6D2A8'], [1, '#FFE6C0']], layers: ['#A8A8BC', '#8C8CA6', '#6E7090', '#4E5274', '#2E3250', '#181B30'], fog: '#F4E8E0', sunCore: '#FFFFF0', sunHalo: '#FFD8A0', lake: false, seed: 80 });
    A.blurred(ctx, W, H, 12, (c) => { const rnd = A.rng(81); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 8; i++) { const a = Math.PI * (0.15 + rnd() * 0.5), w = 0.015 + rnd() * 0.03; c.fillStyle = `rgba(255,236,200,${0.06 + rnd() * 0.08})`; c.beginPath(); c.moveTo(W * 0.35, H * 0.3); c.lineTo(W * 0.35 + Math.cos(a - w) * H * 1.2, H * 0.3 + Math.sin(a - w) * H * 1.2); c.lineTo(W * 0.35 + Math.cos(a + w) * H * 1.2, H * 0.3 + Math.sin(a + w) * H * 1.2); c.fill(); } }, 1);
    A.pines(ctx, { seed: 88, x0: -20, x1: W * 0.32, base: H * 1.02, minH: H * 0.3, maxH: H * 0.48, color: '#0C0E1A', density: 1.6, jitter: 30 });
    A.pines(ctx, { seed: 89, x0: W * 0.82, x1: W + 30, base: H * 1.02, minH: H * 0.34, maxH: H * 0.5, color: '#0C0E1A', density: 1.6, jitter: 30 });
    A.birds(ctx, 3, [W * 0.5, H * 0.16, W * 0.2, H * 0.08], 'rgba(40,40,60,0.6)', 4, 9);
    finish(ctx, W, H, { grade: ['#FFE0B0', '#1A2A50'], gradeA: 0.2, bloom: 0.45, vig: 0.4 });
  }];

  // ---------- Postcard: Ambrosia, cane fields and the sugar refinery at sunset.
  S.ambrosia = [1200, 800, (ctx, W, H) => {
    const hy = H * 0.68, sx = W * 0.8, sy = hy - H * 0.13;
    ctx.fillStyle = A.vgrad(ctx, 0, hy, [[0, '#2A1A3E'], [0.4, '#7A2E52'], [0.75, '#E8603E'], [1, '#FFB25A']]); ctx.fillRect(0, 0, W, hy);
    A.clouds(ctx, W, H, { seed: 61, y0: H * 0.02, y1: hy - 20, scaleX: 2, scaleY: 8, cover: 0.55, soft: 0.2, lit: '#FFA070', dark: '#4A2040', sunX: sx, sunY: sy, alpha: 0.8 });
    sun(ctx, W, sx, sy, H * 0.05, '#FFE8B0', '#FF7A3A');
    const k = 1.25, r = refinery(ctx, W, H, hy + 2, k, { color: '#1A0F18', x0: W * 0.1 });
    for (const [x, y] of r.stacks) A.plume(ctx, x, y, 30, H * 0.5, '#C89090', { seed: Math.round(x), drift: 0.5, alpha: 0.55, lit: '#FFB070', litY: hy });
    refineryLights(ctx, r, k);
    // power lines
    ctx.strokeStyle = 'rgba(20,10,20,0.9)'; ctx.lineWidth = 1.2;
    for (const px of [W * 0.06, W * 0.62, W * 1.1]) { ctx.fillStyle = '#140A12'; ctx.fillRect(px - 3, hy - 160, 6, 170); ctx.fillRect(px - 26, hy - 150, 52, 4); }
    for (const dy of [-150, -140]) { ctx.beginPath(); ctx.moveTo(W * 0.06 - 24, hy + dy); ctx.quadraticCurveTo(W * 0.34, hy + dy + 40, W * 0.62 - 24, hy + dy); ctx.quadraticCurveTo(W * 0.86, hy + dy + 40, W * 1.1, hy + dy); ctx.stroke(); }
    // cane field rows converging toward the mill
    ctx.fillStyle = '#1A1210'; ctx.fillRect(0, hy, W, H - hy);
    const rnd = A.rng(62);
    for (let i = 0; i < 6000; i++) { const t = Math.pow(rnd(), 1.4), y = hy + t * (H - hy), x = rnd() * W, h = (2 + t * 46) * (0.6 + rnd() * 0.6); const lit = A.clamp(1 - Math.abs(x - sx) / W) * (1 - t); ctx.strokeStyle = A.rgba(A.mix('#2A1E18', '#E88A4A', lit * 0.7), 0.9); ctx.lineWidth = 0.6 + t * 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + (rnd() - 0.5) * 6, y - h * 0.5, x + (rnd() - 0.2) * 14, y - h); ctx.stroke(); }
    // dirt road
    ctx.fillStyle = 'rgba(40,24,20,0.9)'; ctx.beginPath(); ctx.moveTo(W * 0.42, H); ctx.lineTo(W * 0.5, hy + 4); ctx.lineTo(W * 0.52, hy + 4); ctx.lineTo(W * 0.66, H); ctx.fill();
    finish(ctx, W, H, { grade: ['#FF9A50', '#2A1030'], gradeA: 0.22, bloom: 0.5 });
  }];

  S['photo-ambrosia'] = [800, 1000, (ctx, W, H) => {
    const hy = H * 0.6;
    ctx.fillStyle = A.vgrad(ctx, 0, hy, [[0, '#06060E'], [0.6, '#1A1026'], [1, '#4A2230']]); ctx.fillRect(0, 0, W, hy);
    A.stars(ctx, W, H * 0.35, 140, 63, 0.6);
    const k = 1.15, r = refinery(ctx, W, H, hy + 2, k, { color: '#0E0910', x0: -W * 0.05, seed: 6 });
    A.glow(ctx, W * 0.45, hy, W * 0.7, '#FF8A30', 0.25);
    for (const [x, y] of r.stacks) A.plume(ctx, x, y, 34, H * 0.55, '#8A6A70', { seed: Math.round(x) + 3, drift: 0.35, alpha: 0.6, lit: '#FFA050', litY: hy - H * 0.1 });
    refineryLights(ctx, r, k);
    A.reflect(ctx, W, H, hy, { amp: 3, tint: '#08060C', tintA: 0.35, fadeTo: 0.5 });
    for (const [x, y] of r.lights.slice(0, 30)) { const ry = hy + (hy - y) * 0.9; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createLinearGradient(0, ry - 30, 0, ry + 30); g.addColorStop(0, 'rgba(255,170,70,0)'); g.addColorStop(0.5, 'rgba(255,170,70,0.35)'); g.addColorStop(1, 'rgba(255,170,70,0)'); ctx.fillStyle = g; ctx.fillRect(x - 1.5, ry - 30, 3, 60); ctx.restore(); }
    // canal bank and cane in the foreground
    const rnd = A.rng(64);
    for (let i = 0; i < 900; i++) { const x = rnd() * W, y = H + 4, h = H * (0.05 + rnd() * 0.14); ctx.strokeStyle = 'rgba(10,6,8,0.95)'; ctx.lineWidth = 1.5 + rnd() * 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + (rnd() - 0.5) * 20, y - h * 0.6, x + (rnd() - 0.5) * 40, y - h); ctx.stroke(); }
    finish(ctx, W, H, { grade: ['#FF9A50', '#101030'], gradeA: 0.22, bloom: 0.6, vig: 0.55 });
  }];

  // ---------- Port Gellhorn: the boardwalk, its pier and the ferris wheel.
  const boardwalk = (ctx, W, H, o) => {
    const { hy, sky, sx, sy, cloudLit, cloudDark, cover, sunOn, lights, mood, k = 1, seed = 90 } = o;
    ctx.fillStyle = A.vgrad(ctx, 0, hy, sky); ctx.fillRect(0, 0, W, hy);
    A.clouds(ctx, W, H, { seed: seed + 1, y0: 0, y1: hy - 6, scaleX: 2.2, scaleY: 6, cover, soft: 0.25, lit: cloudLit, dark: cloudDark, sunX: sx, sunY: sy, alpha: 0.9 });
    if (sunOn) sun(ctx, W, sx, sy, H * 0.04, '#FFEFD0', '#FF8A60');
    // the pier out over the water
    const py = hy - 26 * k, x0 = W * 0.38, x1 = W * 1.02;
    ctx.fillStyle = mood; ctx.fillRect(x0, py, x1 - x0, 6 * k);
    for (let x = x0; x < x1; x += 22 * k) ctx.fillRect(x, py, 3 * k, hy - py + 4);
    for (const px of [x0 + 40 * k, x0 + 200 * k, x0 + 360 * k]) { ctx.fillRect(px, py - 34 * k, 50 * k, 34 * k); ctx.beginPath(); ctx.moveTo(px - 6 * k, py - 34 * k); ctx.lineTo(px + 25 * k, py - 52 * k); ctx.lineTo(px + 56 * k, py - 34 * k); ctx.fill(); }
    wheel(ctx, W * 0.24, hy - 150 * k, 120 * k, mood, { lights, lit: lights ? 1 : 0 });
    A.reflect(ctx, W, H, hy, { amp: 4, tint: '#1A1A30', tintA: 0.35, fadeTo: 0.6 });
    if (sunOn) A.glints(ctx, W, H, hy, { x: sx, spread: 22, grow: 6, color: '#FFD0A0', n: 700, alpha: 0.75 });
    A.waves(ctx, W, H, hy, { color: '#FFFFFF', alpha: 0.1, n: 500 });
    // beach in front
    const by = hy + (H - hy) * 0.45;
    ctx.fillStyle = A.vgrad(ctx, by, H, [o.sand[0], o.sand[1]]); ctx.beginPath(); ctx.moveTo(0, by + 20); ctx.quadraticCurveTo(W * 0.5, by - 12, W, by + 6); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, by + 22); ctx.quadraticCurveTo(W * 0.5, by - 10, W, by + 8); ctx.stroke();
    return by;
  };
  const lifeguard = (ctx, x, y, s, color, stripe) => {
    ctx.fillStyle = color; for (const dx of [-30, 30]) ctx.fillRect(x + dx * s - 3 * s, y - 70 * s, 6 * s, 70 * s);
    ctx.fillRect(x - 46 * s, y - 76 * s, 92 * s, 8 * s); ctx.fillRect(x - 38 * s, y - 128 * s, 76 * s, 52 * s);
    ctx.beginPath(); ctx.moveTo(x - 48 * s, y - 128 * s); ctx.lineTo(x, y - 150 * s); ctx.lineTo(x + 48 * s, y - 128 * s); ctx.fill();
    ctx.fillStyle = stripe; ctx.fillRect(x - 38 * s, y - 110 * s, 76 * s, 8 * s);
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x + 46 * s, y - 72 * s); ctx.lineTo(x + 110 * s, y); ctx.lineTo(x + 98 * s, y); ctx.lineTo(x + 40 * s, y - 68 * s); ctx.fill();
  };

  S['port-gellhorn'] = [1200, 800, (ctx, W, H) => {
    const hy = H * 0.6;
    const by = boardwalk(ctx, W, H, { hy, sx: W * 0.7, sy: hy - H * 0.08, sky: [[0, '#2A2550'], [0.45, '#7A4A80'], [0.8, '#F08070'], [1, '#FFC080']], cloudLit: '#FFB090', cloudDark: '#4A3266', cover: 0.5, sunOn: true, lights: ['#FFD08A', '#FF6FA8', '#7FE6FF'], mood: '#1E1426', sand: ['#C0806A', '#5A3A40'], k: 1.1 });
    lifeguard(ctx, W * 0.78, H * 0.93, 1.1, '#1E1426', '#FF6F7A');
    A.palm(ctx, W * 0.04, H * 1.02, H * 0.7, { lean: 0.15, seed: 15, color: '#120B18' });
    A.birds(ctx, 6, [W * 0.4, H * 0.15, W * 0.3, H * 0.15], 'rgba(30,20,40,0.7)', 6, 9);
    finish(ctx, W, H, { grade: ['#FF9A8A', '#202A60'], gradeA: 0.2, bloom: 0.5 });
  }];

  S['photo-gellhorn'] = [800, 1000, (ctx, W, H) => {
    const hy = H * 0.52;
    boardwalk(ctx, W, H, { hy, sx: W * 0.6, sy: hy - H * 0.2, sky: [[0, '#5A5C78'], [0.6, '#A89AA8'], [1, '#E8C8B8']], cloudLit: '#E8D0C8', cloudDark: '#6A6880', cover: 0.38, sunOn: false, lights: null, mood: '#2E2A3A', sand: ['#B8A098', '#6A5A60'], k: 0.9, seed: 95 });
    lifeguard(ctx, W * 0.55, H * 0.9, 1.25, '#2A2634', '#E86A70');
    // a closed sign on the tower and a lone gull
    ctx.fillStyle = '#E8E0D8'; ctx.fillRect(W * 0.55 - 30, H * 0.9 - 96, 60, 16); ctx.fillStyle = '#2A2634'; ctx.font = '800 11px "Inter Tight", Arial'; ctx.textAlign = 'center'; ctx.fillText('CLOSED', W * 0.55, H * 0.9 - 84);
    A.birds(ctx, 4, [W * 0.15, H * 0.12, W * 0.5, H * 0.18], 'rgba(40,40,56,0.75)', 7, 12);
    // footprints in the sand
    const rnd = A.rng(96); ctx.fillStyle = 'rgba(60,46,50,0.35)'; for (let i = 0; i < 22; i++) { const t = i / 22, x = W * (0.15 + t * 0.35) + (i % 2) * 10, y = H * (0.98 - t * 0.2); ctx.beginPath(); ctx.ellipse(x, y, 5 * (1 - t * 0.5), 2.4 * (1 - t * 0.5), 0.3, 0, Math.PI * 2); ctx.fill(); }
    finish(ctx, W, H, { grade: ['#F0C8C0', '#304060'], gradeA: 0.22, bloom: 0.3, vig: 0.42, grain: 0.09 });
  }];

  // ---------- Postcard: Online, a synthwave night that has not opened yet.
  S.online = [1200, 800, (ctx, W, H) => {
    const hy = H * 0.6;
    ctx.fillStyle = A.vgrad(ctx, 0, hy, [[0, '#07051A'], [0.55, '#2A0E4A'], [1, '#8A1E78']]); ctx.fillRect(0, 0, W, hy);
    A.stars(ctx, W, hy * 0.8, 220, 5, 0.8);
    // striped sun
    const cx = W / 2, cy = hy - H * 0.16, r = H * 0.22;
    A.glow(ctx, cx, cy, r * 2.4, '#FF4FA0', 0.45);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = A.vgrad(ctx, cy - r, cy + r, ['#FFE36A', '#FF8A4A', '#FF3F9A']); ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 7; i++) { const y = cy + r * 0.05 + i * r * 0.14 + i * i * 2; ctx.fillRect(cx - r, y, r * 2, 2 + i * 2.2); }
    ctx.restore();
    // neon mountains
    for (const [sd, base, amp, col, edge] of [[3, hy, H * 0.16, '#1A0A30', '#B57CFF'], [4, hy, H * 0.1, '#10061E', '#30E6FF']]) {
      A.ridge(ctx, W, H, { seed: sd, base, amp, freq: 3, fill: col, sharp: 0.8 });
    }
    ctx.fillStyle = A.vgrad(ctx, hy - 40, hy, [[0, 'rgba(255,80,170,0)'], [1, 'rgba(255,80,170,0.45)']]); ctx.fillRect(0, hy - 40, W, 40);
    // grid floor
    ctx.fillStyle = A.vgrad(ctx, hy, H, ['#1A0630', '#06020E']); ctx.fillRect(0, hy, W, H - hy);
    const pts = (x, y) => [x, y];
    for (let i = -24; i <= 24; i++) A.tube(ctx, [[cx + i * 12, hy], [cx + i * 150, H + 40]], '#FF3FB0', 1, 0.55);
    for (let j = 1; j < 18; j++) { const y = hy + Math.pow(j / 18, 2.2) * (H - hy + 40); A.tube(ctx, [[0, y], [W, y]], '#FF3FB0', 1, 0.3 + j * 0.03); }
    A.glow(ctx, cx, hy, W * 0.5, '#FF3FB0', 0.3);
    finish(ctx, W, H, { bloom: 0.6, bloomR: 20, vig: 0.5, grain: 0.06 });
  }];

  // ---------- Photo: Catalan Key lighthouse at blue hour, the beam just switched on.
  S['photo-lighthouse'] = [800, 1000, (ctx, W, H) => {
    const hy = H * 0.64;
    ctx.fillStyle = A.vgrad(ctx, 0, hy, [[0, '#0A1030'], [0.45, '#2A2A66'], [0.75, '#8A4A86'], [0.92, '#F2867A'], [1, '#FFC07A']]); ctx.fillRect(0, 0, W, hy);
    A.stars(ctx, W, H * 0.4, 140, 11, 0.7);
    A.clouds(ctx, W, H, { seed: 41, y0: H * 0.3, y1: hy - 10, scaleX: 3, scaleY: 9, cover: 0.6, soft: 0.2, lit: '#FF9E8A', dark: '#3A2A5E', sunX: W * 0.8, sunY: hy, alpha: 0.85 });
    streaks(ctx, W, hy - 30, hy - 3, '#FFB48A', 6, 4, 0.4);
    // the far key: a low line of palms
    ctx.fillStyle = '#2A1A3A'; ctx.fillRect(W * 0.55, hy - 4, W * 0.5, 5);
    for (let i = 0; i < 7; i++) A.palm(ctx, W * (0.6 + i * 0.06), hy - 2, 18 + (i % 3) * 6, { seed: 80 + i, color: '#2A1A3A', fronds: 8, coconuts: false });
    // water: mirror, then the rocks and the tower in front
    A.reflect(ctx, W, H, hy, { amp: 3, tint: '#0A1030', tintA: 0.3, fadeTo: 0.55 });
    A.glints(ctx, W, H, hy, { x: W * 0.8, spread: 20, grow: 6, color: '#FFC6A0', n: 700, alpha: 0.6, maxLen: 26 });
    A.waves(ctx, W, H, hy, { color: '#C8D0FF', alpha: 0.07, n: 500, seed: 6 });
    // beam first, so the tower sits on top of it
    const lx = W * 0.32, ly = H * 0.2;
    A.blurred(ctx, W, H, 6, (c) => {
      c.globalCompositeOperation = 'lighter';
      for (const [a, len, w, al] of [[-0.16, W * 1.1, 0.07, 0.5], [Math.PI + 0.22, W * 0.5, 0.05, 0.22]]) {
        const g = c.createLinearGradient(lx, ly, lx + Math.cos(a) * len, ly + Math.sin(a) * len); g.addColorStop(0, `rgba(255,244,210,${al})`); g.addColorStop(1, 'rgba(255,244,210,0)');
        c.fillStyle = g; c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx + Math.cos(a - w) * len, ly + Math.sin(a - w) * len); c.lineTo(lx + Math.cos(a + w) * len, ly + Math.sin(a + w) * len); c.fill();
      }
    });
    // rocky key
    ctx.fillStyle = '#0E0A16'; ctx.beginPath(); ctx.moveTo(-10, H); ctx.lineTo(-10, hy + 30);
    const rnd = A.rng(5); for (let x = 0; x <= W * 0.62; x += 18) ctx.lineTo(x, hy + 34 - Math.sin((x / (W * 0.62)) * Math.PI) * 60 - rnd() * 16);
    ctx.lineTo(W * 0.68, hy + 70); ctx.lineTo(W * 0.62, H); ctx.fill();
    // the tower: tapered, banded, lit on its right side
    const base = hy + 6, top = ly + 34, bw = 46, tw = 30;
    const side = (t, s) => lx + s * (bw + (tw - bw) * t);
    for (let i = 0; i < 8; i++) {
      const t0 = i / 8, t1 = (i + 1) / 8, y0 = base - (base - top) * t0, y1 = base - (base - top) * t1;
      ctx.fillStyle = i % 2 ? '#3A1A2A' : '#C9B8C8';
      ctx.beginPath(); ctx.moveTo(side(t0, -1), y0); ctx.lineTo(side(t1, -1), y1); ctx.lineTo(side(t1, 1), y1); ctx.lineTo(side(t0, 1), y0); ctx.fill();
    }
    const shade = ctx.createLinearGradient(lx - bw, 0, lx + bw, 0); shade.addColorStop(0, 'rgba(8,6,20,0.75)'); shade.addColorStop(0.55, 'rgba(8,6,20,0.25)'); shade.addColorStop(1, 'rgba(255,150,120,0.15)');
    ctx.fillStyle = shade; ctx.beginPath(); ctx.moveTo(side(0, -1), base); ctx.lineTo(side(1, -1), top); ctx.lineTo(side(1, 1), top); ctx.lineTo(side(0, 1), base); ctx.fill();
    // gallery, lantern and cap
    ctx.fillStyle = '#120C18'; ctx.fillRect(lx - tw - 10, top - 6, (tw + 10) * 2, 7);
    ctx.fillStyle = '#FFF1C8'; ctx.fillRect(lx - 18, top - 34, 36, 28);
    ctx.fillStyle = '#120C18'; for (let x = -18; x <= 18; x += 12) ctx.fillRect(lx + x - 1.5, top - 34, 3, 28);
    ctx.beginPath(); ctx.moveTo(lx - 24, top - 34); ctx.lineTo(lx, top - 58); ctx.lineTo(lx + 24, top - 34); ctx.fill(); ctx.fillRect(lx - 1.5, top - 70, 3, 14);
    A.glow(ctx, lx, ly + 14, 140, '#FFE0A0', 0.55); A.glow(ctx, lx, ly + 14, 40, '#FFFFFF', 0.9);
    // keeper's house and palms at the foot
    ctx.fillStyle = '#0E0A16'; ctx.fillRect(lx + 40, base - 40, 90, 40); ctx.beginPath(); ctx.moveTo(lx + 32, base - 40); ctx.lineTo(lx + 85, base - 68); ctx.lineTo(lx + 138, base - 40); ctx.fill();
    ctx.fillStyle = '#FFC878'; ctx.fillRect(lx + 60, base - 30, 12, 12); ctx.fillRect(lx + 98, base - 30, 12, 12); A.glow(ctx, lx + 85, base - 24, 50, '#FFB060', 0.4);
    A.palm(ctx, lx - 80, base + 20, H * 0.26, { seed: 91, lean: -0.15, color: '#08060E' });
    A.palm(ctx, lx + 170, base + 26, H * 0.3, { seed: 92, lean: 0.2, color: '#08060E' });
    A.palm(ctx, W * 1.02, H * 1.01, H * 0.62, { seed: 93, lean: -0.3, color: '#05040A', droop: 1.1 });
    finish(ctx, W, H, { grade: ['#7A6CFF', '#1A2050'], gradeA: 0.2, bloom: 0.55, vig: 0.5 });
  }];

  // ---------- Photo: the Ferris wheel over the bay at night.
  S['photo-ferris'] = [800, 1000, (ctx, W, H) => {
    const hy = H * 0.66;
    ctx.fillStyle = A.vgrad(ctx, 0, hy, [[0, '#060718'], [0.55, '#20124A'], [0.85, '#5A1F6A'], [1, '#B0407A']]); ctx.fillRect(0, 0, W, hy);
    A.stars(ctx, W, H * 0.35, 80, 21, 0.45);
    A.clouds(ctx, W, H, { seed: 52, y0: H * 0.18, y1: H * 0.5, scaleX: 2.5, scaleY: 7, cover: 0.62, soft: 0.2, lit: '#FF6AB0', dark: '#1A1040', sunX: W * 0.6, sunY: hy, alpha: 0.6 });
    // downtown behind the pier
    A.skyline(ctx, { seed: 31, x0: -10, x1: W * 0.34, base: hy - 8, minH: 40, maxH: 220, minW: 20, maxW: 46, color: '#120A26', lit: 0.4, towers: 0.3, win: ['#FFD08A', '#9EE8FF', '#FF9AD0'] });
    A.skyline(ctx, { seed: 32, x0: W * 0.78, x1: W + 10, base: hy - 8, minH: 50, maxH: 260, minW: 22, maxW: 50, color: '#120A26', lit: 0.4, towers: 0.3, win: ['#FFD08A', '#9EE8FF', '#FF9AD0'] });
    // the pier deck
    ctx.fillStyle = '#0B0716'; ctx.fillRect(0, hy - 10, W, 12);
    for (let x = 6; x < W; x += 26) ctx.fillRect(x, hy - 10, 4, 14);
    const cx = W * 0.56, r = W * 0.3, cy = hy - 12 - r * 1.25;
    A.glow(ctx, cx, cy, r * 1.5, '#FF3FB0', 0.25);
    wheel(ctx, cx, cy, r, '#1A0E2E', { lights: ['#FF3FB0', '#30E6FF', '#FFD070', '#B57CFF'], spokes: 28, cars: 16 });
    // spoke lights: a ring of colored tubes
    for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; A.tube(ctx, [[cx + Math.cos(a) * r * 0.1, cy + Math.sin(a) * r * 0.1], [cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92]], i % 2 ? '#30E6FF' : '#FF3FB0', 0.8, 0.35); }
    A.tube(ctx, Array.from({ length: 61 }, (_, i) => [cx + Math.cos((i / 60) * Math.PI * 2) * r, cy + Math.sin((i / 60) * Math.PI * 2) * r]), '#FF6AD0', 1.4, 0.8);
    A.neon(ctx, 'PIER 7', W * 0.2, hy - 40, 30, '#30E6FF');
    // the bay: mirror, smeared down like wet glass
    A.reflect(ctx, W, H, hy, { amp: 3, freq: 0.15, tint: '#05040E', tintA: 0.35, fadeTo: 0.55 });
    const smear = A.canvas(W, H); smear.getContext('2d').drawImage(ctx.canvas, 0, 0);
    ctx.save(); ctx.globalAlpha = 0.1; for (let i = 1; i <= 8; i++) ctx.drawImage(smear, 0, hy, W, H - hy, 0, hy + i * 7, W, H - hy); ctx.restore();
    A.glints(ctx, W, H, hy, { x: cx, spread: 60, grow: 3, color: '#FF7AD0', n: 900, alpha: 0.55, maxLen: 30, seed: 14 });
    A.glints(ctx, W, H, hy, { x: cx + 40, spread: 50, grow: 3, color: '#7AF0FF', n: 500, alpha: 0.45, maxLen: 24, seed: 15 });
    // railing in the foreground
    ctx.fillStyle = '#05030A'; ctx.fillRect(0, H * 0.9, W, 8); ctx.fillRect(0, H * 0.96, W, 6);
    for (let x = 20; x < W; x += 90) ctx.fillRect(x, H * 0.9, 8, H * 0.1);
    ctx.fillStyle = 'rgba(255,120,210,0.35)'; ctx.fillRect(0, H * 0.9, W, 1.5);
    finish(ctx, W, H, { grade: ['#FF4FA0', '#1E2A80'], gradeA: 0.18, bloom: 0.7, bloomR: 16, vig: 0.55 });
  }];

  // ---------- Photo: an airboat across Grassrivers at sunrise.
  S['photo-airboat'] = [800, 1000, (ctx, W, H) => {
    const hy = H * 0.5, sx = W * 0.3, sy = hy - H * 0.05;
    ctx.fillStyle = A.vgrad(ctx, 0, hy, [[0, '#3E6A78'], [0.5, '#A9B494'], [0.85, '#F4D08A'], [1, '#FFE8B4']]); ctx.fillRect(0, 0, W, hy);
    sun(ctx, W, sx, sy, W * 0.045, '#FFF8E0', '#FFC060');
    A.clouds(ctx, W, H, { seed: 63, y0: H * 0.05, y1: hy * 0.7, scaleX: 3, scaleY: 8, cover: 0.62, soft: 0.25, lit: '#FFE0A8', dark: '#6A8088', sunX: sx, sunY: sy, alpha: 0.6 });
    A.birds(ctx, 7, [W * 0.45, H * 0.12, W * 0.4, H * 0.14], 'rgba(40,46,40,0.8)', 17, 9);
    // tree islands on the horizon
    A.blurred(ctx, W, H, 1.2, (c) => { for (let i = 0; i < 16; i++) A.cypress(c, W * (i / 15) + (i % 3) * 14 - 14, hy + 2, H * (0.05 + (i % 5) * 0.018), { color: '#7E8A70', seed: 140 + i, spread: 0.7 }); });
    A.mist(ctx, W, H, hy - H * 0.06, hy + H * 0.03, '#FFF0C8', 0.75, 8, 0.3);
    A.reflect(ctx, W, H, hy, { amp: 1.4, freq: 0.05, tint: '#2A3A38', tintA: 0.2, fadeTo: 0.5 });
    A.glints(ctx, W, H, hy, { x: sx, spread: 16, grow: 7, color: '#FFE2A8', n: 900, alpha: 0.75, maxLen: 34 });
    // sawgrass bands
    for (let k = 0; k < 3; k++) { const y = hy + H * (0.03 + k * 0.025), r = A.rng(200 + k); ctx.strokeStyle = A.rgba(k === 2 ? '#3A3A22' : '#6E6A44', 0.85); ctx.lineCap = 'round'; for (let i = 0; i < 160; i++) { const x = r() * W, h = 6 + r() * 22 * (1 + k * 0.4); ctx.lineWidth = 1 + r() * 0.8; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + (r() - 0.5) * 6, y - h * 0.6, x + (r() - 0.5) * 16, y - h); ctx.stroke(); } }
    // the airboat, heading left, a long wake behind it
    const bx = W * 0.5, by = H * 0.73, k = 1.7;
    for (let i = 0; i < 4; i++) { ctx.strokeStyle = A.rgba('#FFF0D0', 0.4 - i * 0.08); ctx.lineWidth = 3 - i * 0.5; ctx.beginPath(); ctx.moveTo(bx + 80 * k, by + 6 + i * 4); ctx.quadraticCurveTo(bx + 260 * k, by + 20 + i * 14, W + 40, by + 40 + i * 30); ctx.stroke(); ctx.beginPath(); ctx.moveTo(bx + 80 * k, by + 2 - i * 2); ctx.quadraticCurveTo(bx + 240 * k, by - 6 - i * 6, W + 40, by - 10 - i * 10); ctx.stroke(); }
    A.plume(ctx, bx + 120 * k, by - 4, 30, 50, '#FFF4DC', { seed: 4, drift: 1.4, alpha: 0.6, n: 40 });
    ctx.fillStyle = '#121410';
    ctx.beginPath(); ctx.moveTo(bx - 90 * k, by - 6); ctx.lineTo(bx + 90 * k, by - 10); ctx.lineTo(bx + 84 * k, by + 8); ctx.lineTo(bx - 70 * k, by + 8); ctx.quadraticCurveTo(bx - 92 * k, by + 4, bx - 90 * k, by - 6); ctx.fill();
    ctx.fillRect(bx + 10 * k, by - 46 * k, 6 * k, 38 * k); ctx.fillRect(bx - 4 * k, by - 48 * k, 34 * k, 5 * k);
    // the driver, high on the seat
    ctx.beginPath(); ctx.arc(bx + 14 * k, by - 66 * k, 7 * k, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(bx + 7 * k, by - 60 * k, 14 * k, 14 * k);
    // the fan cage and propeller
    const fx = bx + 64 * k, fy = by - 42 * k, fr = 36 * k;
    ctx.strokeStyle = '#121410'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(fx, fy, fr, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 1; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI; ctx.beginPath(); ctx.moveTo(fx + Math.cos(a) * fr, fy + Math.sin(a) * fr); ctx.lineTo(fx - Math.cos(a) * fr, fy - Math.sin(a) * fr); ctx.stroke(); }
    ctx.fillStyle = 'rgba(18,20,16,0.35)'; ctx.beginPath(); ctx.arc(fx, fy, fr * 0.92, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#121410'; ctx.fillRect(fx - 3, fy, 6, by - fy - 6);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,214,150,0.7)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(fx, fy, fr, -Math.PI * 0.95, -Math.PI * 0.4); ctx.stroke(); ctx.beginPath(); ctx.moveTo(bx - 88 * k, by - 7); ctx.lineTo(bx + 20 * k, by - 9); ctx.stroke(); ctx.restore();
    // sawgrass close to the lens, bottom left
    { const r = A.rng(230); ctx.strokeStyle = '#141610'; ctx.lineCap = 'round'; for (let i = 0; i < 120; i++) { const x = r() * W * 0.42 - 20, h = H * (0.08 + r() * 0.22) * (1 - x / (W * 0.5)), y = H + 4; ctx.lineWidth = 2 + r() * 2.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + (r() - 0.3) * 30, y - h * 0.6, x + (r() - 0.2) * 70, y - h); ctx.stroke(); } }
    finish(ctx, W, H, { grade: ['#FFC870', '#2A4A50'], gradeA: 0.2, bloom: 0.5 });
  }];

  // ---------- Photo: a storm over Lake Leonida, lightning on the far shore.
  S['photo-storm'] = [800, 1000, (ctx, W, H) => {
    const hy = H * 0.6;
    ctx.fillStyle = A.vgrad(ctx, 0, hy, [[0, '#14161E'], [0.55, '#2E3240'], [0.85, '#6A5450'], [1, '#E08A50']]); ctx.fillRect(0, 0, W, hy);
    A.clouds(ctx, W, H, { seed: 74, y0: 0, y1: hy * 0.82, scaleX: 2.2, scaleY: 4, cover: 0.38, soft: 0.3, lit: '#8A8698', dark: '#16161E', sunX: W * 0.7, sunY: hy, alpha: 0.95, warp: 0.6, fade: false });
    // the lightning bolt, branching down to the far shore
    const bolt = [[W * 0.58, H * 0.16]]; const r = A.rng(9); while (bolt[bolt.length - 1][1] < hy - 6) { const [x, y] = bolt[bolt.length - 1]; bolt.push([x + (r() - 0.5) * 46, y + 18 + r() * 26]); }
    A.glow(ctx, W * 0.6, hy - 60, W * 0.6, '#9A8CFF', 0.35);
    A.tube(ctx, bolt, '#C8C0FF', 2.4, 1);
    for (let b = 0; b < 3; b++) { const s = bolt[3 + b * 3]; if (!s) continue; const br = [s]; for (let i = 0; i < 5; i++) { const [x, y] = br[br.length - 1]; br.push([x + (b % 2 ? 1 : -1) * (8 + r() * 20), y + 10 + r() * 18]); } A.tube(ctx, br, '#B8B0FF', 1.1, 0.7); }
    // rain curtain under the cloud
    ctx.save(); ctx.strokeStyle = 'rgba(170,176,200,0.13)'; ctx.lineWidth = 1; for (let i = 0; i < 500; i++) { const x = r() * W * 1.2 - W * 0.1, y = H * 0.2 + r() * (hy - H * 0.2), l = 18 + r() * 40; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - l * 0.25, y + l); ctx.stroke(); } ctx.restore();
    // far shore with pines and a few house lights
    A.pines(ctx, { seed: 75, x0: -10, x1: W + 10, base: hy + 1, minH: 18, maxH: 46, color: '#1A1A20', density: 0.9 });
    for (let i = 0; i < 9; i++) { const x = W * (0.08 + i * 0.1) + r() * 20; A.glow(ctx, x, hy - 4, 10, '#FFC070', 0.8); }
    A.reflect(ctx, W, H, hy, { amp: 5, freq: 0.2, tint: '#0E1016', tintA: 0.35, fadeTo: 0.6 });
    A.glints(ctx, W, H, hy, { x: W * 0.6, spread: 30, grow: 4, color: '#C8C0FF', n: 500, alpha: 0.5, maxLen: 30 });
    A.waves(ctx, W, H, hy, { color: '#D0D4E8', alpha: 0.12, n: 900, seed: 8 });
    // the pier and its lamp, close
    ctx.fillStyle = '#08080C'; const py = H * 0.8; ctx.beginPath(); ctx.moveTo(-10, H); ctx.lineTo(-10, py); ctx.lineTo(W * 0.42, py + 12); ctx.lineTo(W * 0.46, py + 24); ctx.lineTo(W * 0.1, H); ctx.fill();
    for (let i = 0; i < 6; i++) { const x = W * 0.04 + i * W * 0.07, y = py + i * 2; ctx.fillRect(x, y, 6, H - y); }
    ctx.fillRect(W * 0.36, py - 150, 5, 162); ctx.fillRect(W * 0.34, py - 154, 26, 6);
    A.glow(ctx, W * 0.36 + 18, py - 146, 90, '#FFC070', 0.6); A.glow(ctx, W * 0.36 + 18, py - 146, 16, '#FFF0C8', 1);
    finish(ctx, W, H, { grade: ['#8A80FF', '#101830'], gradeA: 0.18, bloom: 0.45, vig: 0.55 });
  }];

  window.SCENES = S;
})();
