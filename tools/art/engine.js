// A tiny procedural painting kit for the app's raster art. Everything is drawn with canvas 2D: gradients,
// value noise, silhouettes, mirrored water, bloom, grain. Nothing is traced from the game or from photos.
/* eslint-disable */
(function () {
  const A = {};

  A.rng = (seed) => { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

  A.noise = (seed) => {
    const rnd = A.rng(seed), P = new Uint16Array(512), V = new Float32Array(256);
    for (let i = 0; i < 256; i++) { P[i] = i; V[i] = rnd(); }
    for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = P[i]; P[i] = P[j]; P[j] = t; }
    for (let i = 0; i < 256; i++) P[i + 256] = P[i];
    const sm = (t) => t * t * (3 - 2 * t);
    const n2 = (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X = xi & 255, Y = yi & 255;
      const a = V[P[P[X] + Y]], b = V[P[P[X + 1] + Y]], c = V[P[P[X] + Y + 1]], d = V[P[P[X + 1] + Y + 1]];
      const u = sm(xf), v = sm(yf);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
    const fbm = (x, y, o = 5) => { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < o; i++) { s += a * n2(x * f + i * 17.3, y * f + i * 9.1); n += a; a *= 0.5; f *= 2.03; } return s / n; };
    return { n2, fbm };
  };

  // ---- color
  A.hex = (h) => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  A.mix = (a, b, t) => { const x = A.hex(a), y = A.hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  A.rgba = (h, a) => { const [r, g, b] = A.hex(h); return `rgba(${r},${g},${b},${a})`; };
  A.clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  A.smooth = (e0, e1, x) => { const t = A.clamp((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

  A.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  A.layer = (W, H, draw) => { const c = A.canvas(W, H); draw(c.getContext('2d'), c); return c; };

  A.vgrad = (ctx, y0, y1, stops) => { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach((c, i) => (Array.isArray(c) ? g.addColorStop(c[0], c[1]) : g.addColorStop(i / (stops.length - 1), c))); return g; };
  A.rect = (ctx, x, y, w, h, fill) => { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); };

  /** Soft additive light. */
  A.glow = (ctx, x, y, r, color, alpha = 1, op = 'lighter') => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, A.rgba(color, alpha)); g.addColorStop(0.25, A.rgba(color, alpha * 0.45)); g.addColorStop(1, A.rgba(color, 0));
    ctx.save(); ctx.globalCompositeOperation = op; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
  };

  A.blurred = (ctx, W, H, px, draw, alpha = 1, op = 'source-over') => {
    const c = A.layer(W, H, draw);
    ctx.save(); ctx.filter = `blur(${px}px)`; ctx.globalAlpha = alpha; ctx.globalCompositeOperation = op; ctx.drawImage(c, 0, 0); ctx.restore();
  };

  /** Clouds or fog from noise, drawn low-res and scaled up so they stay soft. */
  A.clouds = (ctx, W, H, o) => {
    const { seed = 1, y0 = 0, y1 = H * 0.5, scaleX = 3, scaleY = 9, cover = 0.5, soft = 0.22, lit = '#FFC48A', dark = '#5B3A6E', sunX = W / 2, sunY = H * 0.5, alpha = 0.9, res = 4, warp = 0, fade = true } = o;
    const N = A.noise(seed);
    const w = Math.ceil(W / res), h = Math.ceil((y1 - y0) / res);
    const c = A.canvas(w, h), x = c.getContext('2d'), img = x.createImageData(w, h);
    const L = A.hex(lit), D = A.hex(dark);
    for (let j = 0; j < h; j++) {
      const v = j / h;
      for (let i = 0; i < w; i++) {
        const u = i / w;
        const wx = warp ? N.fbm(u * 2 + 5, v * 2, 3) * warp : 0;
        const n = N.fbm(u * scaleX + wx, v * scaleY, 5);
        let d = A.smooth(cover, cover + soft, n);
        if (fade) d *= A.smooth(0, 0.25, v) * (1 - A.smooth(0.75, 1, v)) * 0.6 + 0.4 * A.smooth(0, 0.12, v) * (1 - A.smooth(0.85, 1, v));
        const px = i * res, py = y0 + j * res;
        const dist = Math.hypot((px - sunX) / W, (py - sunY) / H);
        const t = A.clamp(1 - dist * 1.6) * 0.85 + (1 - n) * 0.15;
        const k = (j * w + i) * 4;
        img.data[k] = D[0] + (L[0] - D[0]) * t; img.data[k + 1] = D[1] + (L[1] - D[1]) * t; img.data[k + 2] = D[2] + (L[2] - D[2]) * t;
        img.data[k + 3] = d * 255 * alpha;
      }
    }
    x.putImageData(img, 0, 0);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, 0, y0, W, y1 - y0); ctx.restore();
  };

  /** A ridge line from noise, filled down to the bottom. */
  A.ridge = (ctx, W, H, o) => {
    const { seed = 1, base, amp, freq = 2, oct = 5, fill, sharp = 0, x0 = 0, x1 = W, peakX = null, peakAmp = 0, peakW = 0.25 } = o;
    const N = A.noise(seed);
    ctx.beginPath(); ctx.moveTo(x0, H + 2);
    for (let x = x0; x <= x1; x += 3) {
      const u = x / W;
      let n = N.fbm(u * freq, seed * 0.1, oct);
      if (sharp) n = 1 - Math.abs(n * 2 - 1) * sharp - (1 - sharp) * (1 - n);
      let y = base - n * amp;
      if (peakX !== null) y -= peakAmp * Math.exp(-((u - peakX) ** 2) / (2 * peakW * peakW));
      ctx.lineTo(x, y);
    }
    ctx.lineTo(x1, H + 2); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  };

  /** Mirror everything above the horizon into the water, with ripples. */
  A.reflect = (ctx, W, H, hy, o = {}) => {
    const { amp = 6, freq = 0.09, seed = 3, tint = '#0E1B2C', tintA = 0.35, fadeTo = 0.75, squash = 1, ripple = 1 } = o;
    const src = A.canvas(W, hy); src.getContext('2d').drawImage(ctx.canvas, 0, 0, W, hy, 0, 0, W, hy);
    const N = A.noise(seed);
    for (let y = 0; y < H - hy; y++) {
      const t = y / (H - hy);
      const sy = hy - 1 - Math.min(hy - 1, Math.floor(y / squash));
      const dx = (Math.sin(y * freq + N.n2(y * 0.05, 1) * 6) * amp * (0.3 + t * 1.6) + (N.n2(y * 0.6, 3) - 0.5) * amp * 1.5 * t) * ripple;
      ctx.drawImage(src, 0, sy, W, 1, dx, hy + y, W, 1);
    }
    ctx.save(); ctx.fillStyle = A.vgrad(ctx, hy, H, [[0, A.rgba(tint, tintA * 0.4)], [1, A.rgba(tint, Math.min(1, tintA + fadeTo * 0.5))]]); ctx.fillRect(0, hy, W, H - hy); ctx.restore();
  };

  /** Sparkles on the water under a light. */
  A.glints = (ctx, W, H, hy, o) => {
    const { x, spread = 40, grow = 6, color = '#FFD9A0', n = 900, seed = 9, alpha = 0.8, maxLen = 40 } = o;
    const rnd = A.rng(seed);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) {
      const t = Math.pow(rnd(), 1.4);
      const y = hy + 2 + t * (H - hy);
      const s = spread + t * spread * grow;
      const gx = x + (rnd() + rnd() + rnd() - 1.5) * s;
      const len = (2 + rnd() * maxLen * (0.2 + t)) * (1 - Math.abs(gx - x) / (s * 1.6));
      if (len <= 0) continue;
      ctx.fillStyle = A.rgba(color, alpha * (0.25 + rnd() * 0.75) * (1 - t * 0.5));
      ctx.fillRect(gx - len / 2, y, len, 0.8 + t * 2.2);
    }
    ctx.restore();
  };

  /** Water texture lines (wave crests) for calm seas. */
  A.waves = (ctx, W, H, hy, o) => {
    const { color = '#FFFFFF', alpha = 0.08, n = 400, seed = 4 } = o;
    const rnd = A.rng(seed);
    ctx.save();
    for (let i = 0; i < n; i++) {
      const t = Math.pow(rnd(), 1.7);
      const y = hy + t * (H - hy);
      const len = 6 + rnd() * 80 * (0.2 + t);
      const x = rnd() * W;
      ctx.strokeStyle = A.rgba(color, alpha * (0.3 + rnd()));
      ctx.lineWidth = 0.6 + t * 1.6;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + len / 2, y - 1 - t * 2, x + len, y); ctx.stroke();
    }
    ctx.restore();
  };

  /** A palm tree silhouette: tapered curved trunk, arching fronds with hanging leaflets. */
  A.palm = (ctx, x, y, h, o = {}) => {
    const { lean = 0.12, color = '#120B18', seed = 1, fronds = 15, droop = 1, width = 1, coconuts = true, rim = null } = o;
    const rnd = A.rng(seed);
    const tx = x + lean * h, ty = y - h;
    const c1 = [x + lean * h * 0.05, y - h * 0.45], c2 = [x + lean * h * 0.75, y - h * 0.8];
    const bez = (t) => { const m = 1 - t; return [m * m * m * x + 3 * m * m * t * c1[0] + 3 * m * t * t * c2[0] + t * t * t * tx, m * m * m * y + 3 * m * m * t * c1[1] + 3 * m * t * t * c2[1] + t * t * t * ty]; };
    const L = [], Rr = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40, p = bez(t), q = bez(Math.min(1, t + 0.01));
      const ang = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2;
      const w = (h * 0.03 * (1 - t) + h * 0.017 * t + (t < 0.06 ? h * 0.02 * (1 - t / 0.06) : 0)) * width;
      L.push([p[0] + Math.cos(ang) * w, p[1] + Math.sin(ang) * w]); Rr.push([p[0] - Math.cos(ang) * w, p[1] - Math.sin(ang) * w]);
    }
    ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(...L[0]); L.forEach((p) => ctx.lineTo(...p)); [...Rr].reverse().forEach((p) => ctx.lineTo(...p)); ctx.closePath(); ctx.fill();
    if (rim) { ctx.save(); ctx.strokeStyle = rim; ctx.lineWidth = Math.max(1, h * 0.004); ctx.beginPath(); ctx.moveTo(...Rr[0]); Rr.forEach((p) => ctx.lineTo(...p)); ctx.stroke(); ctx.restore(); }
    ctx.beginPath(); ctx.ellipse(tx, ty + h * 0.01, h * 0.035 * width, h * 0.025, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineCap = 'round';
    const order = Array.from({ length: fronds }, (_, f) => f).sort(() => rnd() - 0.5);
    for (const f of order) {
      const ang = -Math.PI / 2 + (((f + 0.5) / fronds) * 2 - 1) * Math.PI * 0.92 + (rnd() - 0.5) * 0.25;
      const dir = [Math.cos(ang), Math.sin(ang)];
      const horiz = Math.abs(dir[0]);
      const len = h * (0.36 + rnd() * 0.14);
      const end = [tx + dir[0] * len * 0.9, ty + dir[1] * len * 0.55 + len * (0.12 + horiz * 0.5) * droop];
      const ctrl = [tx + dir[0] * len * 0.5, ty + dir[1] * len * 0.6 - len * 0.1];
      const qb = (t) => { const m = 1 - t; return [m * m * tx + 2 * m * t * ctrl[0] + t * t * end[0], m * m * ty + 2 * m * t * ctrl[1] + t * t * end[1]]; };
      ctx.lineWidth = h * 0.009; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(ctrl[0], ctrl[1], end[0], end[1]); ctx.stroke();
      const leaves = 34;
      for (let k = 3; k <= leaves; k++) {
        const t = k / leaves, p = qb(t), q = qb(Math.min(1, t + 0.01));
        const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
        const ll = len * 0.3 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.95)), 0.7) * (0.75 + rnd() * 0.5);
        ctx.lineWidth = Math.max(0.8, h * 0.0055 * (1 - t * 0.5));
        for (const sd of [-1, 1]) {
          const px = Math.cos(a + sd * Math.PI / 2), py = Math.sin(a + sd * Math.PI / 2);
          let dx = px * 0.6 + Math.cos(a) * 0.35, dy = py * 0.6 + Math.sin(a) * 0.35 + 0.75 * droop;
          const n = Math.hypot(dx, dy); dx /= n; dy /= n;
          const ex = p[0] + dx * ll, ey = p[1] + dy * ll;
          ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.quadraticCurveTo(p[0] + dx * ll * 0.5 + Math.cos(a) * ll * 0.15, p[1] + dy * ll * 0.4, ex, ey); ctx.stroke();
        }
      }
    }
    if (coconuts) for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(tx + (rnd() - 0.5) * h * 0.06, ty + h * 0.025 + rnd() * h * 0.02, h * 0.014, 0, Math.PI * 2); ctx.fill(); }
  };

  /** A bald cypress: buttressed trunk, ragged flat crown, Spanish moss hanging from the branches. */
  A.cypress = (ctx, x, base, h, o = {}) => {
    const { color = '#1E1C16', moss = null, seed = 1, spread = 1 } = o;
    const rnd = A.rng(seed), N = A.noise(seed);
    ctx.fillStyle = color; ctx.strokeStyle = color;
    ctx.beginPath(); ctx.moveTo(x - h * 0.09, base); ctx.bezierCurveTo(x - h * 0.03, base - h * 0.08, x - h * 0.018, base - h * 0.3, x - h * 0.01, base - h * 0.95);
    ctx.lineTo(x + h * 0.01, base - h * 0.95); ctx.bezierCurveTo(x + h * 0.02, base - h * 0.3, x + h * 0.035, base - h * 0.08, x + h * 0.1, base); ctx.fill();
    const branches = 7 + Math.floor(rnd() * 4);
    for (let i = 0; i < branches; i++) {
      const by = base - h * (0.38 + rnd() * 0.6), side = rnd() < 0.5 ? -1 : 1, bl = h * (0.08 + rnd() * 0.2) * spread;
      const ex = x + side * bl, ey = by - bl * (0.15 + rnd() * 0.3);
      ctx.lineWidth = Math.max(1, h * 0.007); ctx.beginPath(); ctx.moveTo(x, by + bl * 0.1); ctx.quadraticCurveTo(x + side * bl * 0.5, by, ex, ey); ctx.stroke();
      // ragged foliage clump built from a few noisy blobs
      const cw = bl * (0.55 + rnd() * 0.4), ch = h * (0.045 + rnd() * 0.04);
      for (let bb = 0; bb < 4; bb++) {
        const ox = ex + (rnd() - 0.5) * cw * 0.9, oy = ey - ch * (0.2 + rnd() * 0.5), sw = cw * (0.4 + rnd() * 0.45), shh = ch * (0.6 + rnd() * 0.6);
        ctx.beginPath();
        for (let k = 0; k <= 28; k++) { const a = (k / 28) * Math.PI * 2, r = 0.55 + N.fbm(Math.cos(a) * 2.2 + i * 3 + bb, Math.sin(a) * 2.2 + bb, 4) * 0.9; ctx.lineTo(ox + Math.cos(a) * sw * r, oy + Math.sin(a) * shh * r); }
        ctx.closePath(); ctx.fill();
      }
      if (moss) { ctx.save(); ctx.strokeStyle = moss; for (let m = 0; m < 10; m++) { const mx = ex + (rnd() - 0.5) * cw * 1.6, ml = h * (0.03 + rnd() * 0.12); ctx.lineWidth = Math.max(0.7, h * 0.003); ctx.beginPath(); ctx.moveTo(mx, ey); ctx.quadraticCurveTo(mx + (rnd() - 0.5) * 6, ey + ml * 0.5, mx + (rnd() - 0.5) * 4, ey + ml); ctx.stroke(); } ctx.restore(); }
    }
    // the crown on top
    const cw = h * 0.13 * spread;
    for (let bb = 0; bb < 3; bb++) { ctx.beginPath(); const ox = x + (rnd() - 0.5) * cw, oy = base - h * (0.93 + rnd() * 0.05);
      for (let k = 0; k <= 32; k++) { const a = (k / 32) * Math.PI * 2, r = 0.55 + N.fbm(Math.cos(a) * 2.4 + 9 + bb, Math.sin(a) * 2.4, 4) * 0.9; ctx.lineTo(ox + Math.cos(a) * cw * r, oy + Math.sin(a) * h * 0.06 * r); }
      ctx.closePath(); ctx.fill(); }
  };

  /** A rising plume of smoke or steam: soft puffs that widen and drift. */
  A.plume = (ctx, x, y, w, h, color, o = {}) => {
    const { seed = 1, drift = 0.6, alpha = 0.5, n = 60, lit = null, litY = null } = o;
    const rnd = A.rng(seed), N = A.noise(seed);
    for (let i = 0; i < n; i++) {
      const t = i / n, py = y - t * h, px = x + (N.n2(t * 3, 1) - 0.5) * w * 0.8 + t * t * drift * h, r = w * (0.25 + t * 1.3) * (0.7 + rnd() * 0.6);
      const c = lit && litY !== null ? A.mix(color, lit, A.clamp(1 - (litY - py) / (h * 0.5)) * 0.7) : color;
      const g = ctx.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, A.rgba(c, alpha * (1 - t * 0.7) * 0.5)); g.addColorStop(1, A.rgba(c, 0));
      ctx.fillStyle = g; ctx.fillRect(px - r, py - r, r * 2, r * 2);
    }
  };

  /** A soft fog band. */
  A.mist = (ctx, W, H, y0, y1, color, alpha = 0.6, seed = 5, cover = 0.35) => {
    A.clouds(ctx, W, H, { seed, y0, y1, scaleX: 2.5, scaleY: 3, cover, soft: 0.45, lit: color, dark: color, alpha, fade: true });
  };

  /** A strip of buildings with lit windows. */
  A.skyline = (ctx, o) => {
    const { seed = 1, x0, x1, base, minH, maxH, minW = 16, maxW = 60, color = '#1B1225', win = ['#FFD08A', '#FFE7B8', '#9EE8FF'], lit = 0.35, winW = 2, winH = 3, gap = 3, towers = 0.15, tint = null, edge = null } = o;
    const rnd = A.rng(seed);
    let x = x0;
    const tops = [];
    while (x < x1) {
      const w = minW + rnd() * (maxW - minW);
      let h = minH + Math.pow(rnd(), 1.6) * (maxH - minH);
      if (rnd() < towers) h *= 1.5;
      const top = base - h;
      ctx.fillStyle = color; ctx.fillRect(x, top, w, h + 2);
      // setback crown
      if (rnd() < 0.45) { const cw = w * (0.5 + rnd() * 0.3); ctx.fillRect(x + (w - cw) / 2, top - h * 0.08, cw, h * 0.08 + 1); }
      if (rnd() < 0.25) { ctx.fillRect(x + w / 2 - 1, top - h * 0.22, 2, h * 0.22); }
      if (edge) { ctx.fillStyle = edge; ctx.fillRect(x, top, 1.2, h); ctx.fillStyle = color; }
      // windows
      for (let wy = top + gap * 2; wy < base - winH; wy += winH + gap) {
        for (let wx = x + gap; wx < x + w - winW - gap / 2; wx += winW + gap) {
          if (rnd() < lit) { ctx.fillStyle = A.rgba(win[Math.floor(rnd() * win.length)], 0.55 + rnd() * 0.45); ctx.fillRect(wx, wy, winW, winH); }
        }
      }
      if (tint) { ctx.fillStyle = tint; ctx.fillRect(x, top, w, h); }
      tops.push([x, top, w]);
      x += w + (rnd() < 0.3 ? rnd() * 6 : 0);
    }
    return tops;
  };

  /** Neon text with a wide glow. */
  A.neon = (ctx, text, x, y, size, color, o = {}) => {
    const { font = '900 italic', align = 'center', vertical = false, flicker = 1, family = 'Inter Tight, Arial, sans-serif' } = o;
    ctx.save(); ctx.translate(x, y); if (vertical) ctx.rotate(-Math.PI / 2);
    ctx.font = `${font} ${size}px ${family}`; ctx.textAlign = align; ctx.textBaseline = 'middle';
    ctx.globalCompositeOperation = 'lighter';
    for (const [b, a] of [[size * 1.6, 0.35], [size * 0.7, 0.55], [size * 0.25, 0.8]]) { ctx.shadowColor = A.rgba(color, a * flicker); ctx.shadowBlur = b; ctx.fillStyle = A.rgba(color, 0.5 * flicker); ctx.fillText(text, 0, 0); }
    ctx.shadowBlur = 0; ctx.fillStyle = A.rgba(A.mix(color, '#FFFFFF', 0.7), flicker); ctx.fillText(text, 0, 0);
    ctx.restore();
  };

  /** Neon line (a tube) with glow. */
  A.tube = (ctx, pts, color, width = 2, alpha = 1) => {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [w, a, b] of [[width * 6, 0.18, 22], [width * 2.5, 0.4, 8], [width, 1, 0]]) {
      ctx.strokeStyle = A.rgba(w === width ? A.mix(color, '#FFFFFF', 0.6) : color, a * alpha); ctx.lineWidth = w; ctx.shadowColor = A.rgba(color, 0.8 * alpha); ctx.shadowBlur = b;
      ctx.beginPath(); ctx.moveTo(...pts[0]); pts.slice(1).forEach((p) => ctx.lineTo(...p)); ctx.stroke();
    }
    ctx.restore();
  };

  A.stars = (ctx, W, y1, n, seed = 2, alpha = 0.8) => {
    const rnd = A.rng(seed); ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n; i++) { const x = rnd() * W, y = Math.pow(rnd(), 1.5) * y1, r = rnd() < 0.05 ? 1.6 : 0.4 + rnd() * 0.8; ctx.fillStyle = `rgba(255,255,255,${alpha * (0.2 + rnd() * 0.8) * (1 - y / y1 * 0.8)})`; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  };

  A.birds = (ctx, n, box, color, seed = 5, size = 6) => {
    const rnd = A.rng(seed); ctx.save(); ctx.strokeStyle = color; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) { const x = box[0] + rnd() * box[2], y = box[1] + rnd() * box[3], s = size * (0.5 + rnd()); ctx.lineWidth = Math.max(1, s * 0.18); ctx.beginPath(); ctx.moveTo(x - s, y - s * 0.2); ctx.quadraticCurveTo(x - s * 0.4, y - s * 0.6, x, y); ctx.quadraticCurveTo(x + s * 0.4, y - s * 0.6, x + s, y - s * 0.2); ctx.stroke(); }
    ctx.restore();
  };

  /** Pine tree silhouettes along a line. */
  A.pines = (ctx, o) => {
    const { seed = 1, x0, x1, base, minH, maxH, color, density = 0.8, jitter = 6 } = o;
    const rnd = A.rng(seed); ctx.fillStyle = color;
    for (let x = x0; x < x1; x += (minH * 0.28) / density) {
      const h = minH + rnd() * (maxH - minH), w = h * (0.22 + rnd() * 0.08), by = base + (rnd() - 0.5) * jitter;
      ctx.beginPath(); ctx.moveTo(x, by - h);
      const tiers = 7;
      for (let i = 1; i <= tiers; i++) { const t = i / tiers; ctx.lineTo(x + w * t * (0.9 + rnd() * 0.25), by - h + h * t * 0.92); ctx.lineTo(x + w * t * 0.45, by - h + h * t * 0.92 - h * 0.03); }
      ctx.lineTo(x + w * 0.08, by); ctx.lineTo(x - w * 0.08, by);
      for (let i = tiers; i >= 1; i--) { const t = i / tiers; ctx.lineTo(x - w * t * 0.45, by - h + h * t * 0.92 - h * 0.03); ctx.lineTo(x - w * t * (0.9 + rnd() * 0.25), by - h + h * t * 0.92); }
      ctx.closePath(); ctx.fill();
    }
  };

  // ---- post-processing
  A.bloom = (ctx, W, H, r = 18, a = 0.5, bright = 1.3) => {
    const c = A.canvas(W, H), o = c.getContext('2d');
    o.filter = `brightness(${bright}) contrast(1.6) blur(${r}px)`; o.drawImage(ctx.canvas, 0, 0);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a; ctx.drawImage(c, 0, 0); ctx.restore();
  };
  A.grade = (ctx, W, H, top, bottom, a = 0.18, op = 'soft-light') => {
    ctx.save(); ctx.globalCompositeOperation = op; ctx.globalAlpha = a; ctx.fillStyle = A.vgrad(ctx, 0, H, [top, bottom]); ctx.fillRect(0, 0, W, H); ctx.restore();
  };
  A.vignette = (ctx, W, H, a = 0.45) => {
    const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.62);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(8,4,14,${a})`);
    ctx.save(); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
  };
  A.grain = (ctx, W, H, a = 0.06, seed = 77) => {
    const rnd = A.rng(seed), t = A.canvas(256, 256), x = t.getContext('2d'), img = x.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) { const v = rnd() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    x.putImageData(img, 0, 0);
    ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = a; ctx.fillStyle = ctx.createPattern(t, 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore();
  };
  /** Ghosts of a lens flare along the line from the light through the center. */
  A.flare = (ctx, W, H, x, y, color = '#FFB07A', a = 0.25) => {
    const cx = W / 2, cy = H / 2;
    [[0.4, 18], [0.7, 30], [1.15, 12], [1.5, 46], [1.9, 22]].forEach(([k, r], i) => {
      const fx = x + (cx - x) * k * 1.1, fy = y + (cy - y) * k * 1.1;
      A.glow(ctx, fx, fy, r * (W / 800), i % 2 ? '#9EE8FF' : color, a * (i % 2 ? 0.6 : 1));
    });
  };

  window.ART = A;
})();
