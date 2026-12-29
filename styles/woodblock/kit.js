// Woodblock: flat colours pressed from carved wood, dark carved outlines, grain everywhere. A long print unrolls right to left,
// its scenes parted by carved star posts. KIT.print(ctx, W, H, t, { keys, panels }) and panels = [(b, x) => {...}, ...]
window.KIT = (function () {
  const C = { line: '#22303f', deep: '#1f3f5c', blue: '#3c7291', foam: '#a9c9c4', paper: '#f4e8cf', dawn: '#f0cf9d', gold: '#dba43f', clay: '#b9482f', brown: '#6d3a26', leaf: '#66895a', sand: '#e6b36a' };
  const F = (px) => `700 ${px}px "Noto Serif JP"`, path = (f) => { const p = new Path2D(); f(p); return p; };
  let tex = null;
  function grain(W, HH) { // one plank for the whole picture: long wavering growth lines, pores, uneven pressure
    if (tex && tex.width === W && tex.height === HH) return tex; tex = U.canvas(W, HH); const c = tex.getContext('2d'), im = c.createImageData(W, HH), n = U.noise('oak'), r = U.rng('pores');
    for (let y = 0, i = 0; y < HH; y++) for (let x = 0; x < W; x++, i += 4) { const knot = 70 / (1 + ((x - W * 0.7) ** 2 * 0.25 + (y - HH * 0.36) ** 2) / 9000), ring = (y + knot + n.layers(x * 0.0035, y * 0.006, 3) * 75) * 0.42, a = Math.abs(Math.sin(ring * 0.5)) ** 7, pore = n(x * 0.03, y * 0.8), press = n(x * 0.008 + 9, y * 0.008), v = 251 - a * 19 - Math.max(0, pore) * 14 + press * 8 - r() * 7; im.data[i] = v; im.data[i + 1] = v - 1; im.data[i + 2] = v - 5; im.data[i + 3] = 255; }
    c.putImageData(im, 0, 0); return tex;
  }

  function tools(c, W, HH, t) {
    const b = { c, W, H: HH, t, C, path };
    // colour that changes from top to bottom, as a printer wipes the block
    b.grade = (y0, y1, ...cols) => { const g = c.createLinearGradient(0, y0, 0, y1); cols.forEach((q, i) => g.addColorStop(i / (cols.length - 1), q)); return g; };
    // carve a shape: its colour sits a little beside its outline. Accepts a Path2D or a function that builds one
    b.cut = (s, fill, w = 3) => { const p = typeof s === 'function' ? path(s) : s; if (fill) { c.save(); c.translate(-2, 1.6); c.fillStyle = fill; c.fill(p); c.restore(); } if (w) b.line(p, w); };
    b.line = (s, w = 3, col = C.line) => { const p = typeof s === 'function' ? path(s) : s; c.save(); c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; c.lineWidth = w; c.stroke(p); c.translate(-0.6, 0.9); c.lineWidth = w * 0.7; c.stroke(p); c.restore(); };
    // name plate with scooped corners. It opens from the middle. p = 0..1
    b.plaque = (s, x, y, px, p = 1, o = {}) => {
      if (p <= 0) return; c.save(); c.font = F(px); const w = c.measureText(s).width + px * 1.5, h = px * 1.72, r = px * 0.3, u = U.ease.out(U.clamp(p)), plate = (i) => path((q) => { const a = x - w / 2 + i, d = x + w / 2 - i, e = y - h / 2 + i, f = y + h / 2 - i; q.moveTo(a + r, e); q.lineTo(d - r, e); q.arc(d, e, r, Math.PI, Math.PI / 2, true); q.lineTo(d, f - r); q.arc(d, f, r, -Math.PI / 2, Math.PI, true); q.lineTo(a + r, f); q.arc(a, f, r, 0, -Math.PI / 2, true); q.lineTo(a, e + r); q.arc(a, e, r, Math.PI / 2, 0, true); });
      c.beginPath(); c.rect(x - (w / 2 + 8) * u, y - h, (w + 16) * u, h * 2); c.clip(); b.cut(plate(0), o.bg || b.grade(y - h / 2, y + h / 2, '#fbf3df', C.paper), 3.4); b.line(plate(8), 1.4, o.col || C.line); U.text(c, s, x, y + px * 0.03, F(px), o.col || C.line, 'center', 'middle'); c.restore();
    };
    // eight-pointed star pressed in red. s = a number, a letter, or 'ok' / 'no'
    b.stamp = (s, x, y, size, p = 1, col = C.clay) => {
      if (p <= 0) return; const k = 1 + (1 - U.ease.out(U.clamp(p))) * 1.1; c.save(); c.translate(x, y); c.rotate(-0.09); c.scale(k * size / 100, k * size / 100); c.globalAlpha *= Math.min(1, p * 3); const star = (r) => path((q) => { for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, d = i % 2 ? r * 0.77 : r; q.lineTo(Math.sin(a) * d, Math.cos(a) * d); } q.closePath(); });
      c.fillStyle = col; c.fill(star(62)); c.strokeStyle = C.paper; c.lineWidth = 3.4; c.stroke(star(50)); c.lineCap = c.lineJoin = 'round'; c.lineWidth = 11; c.beginPath(); if (s === 'ok') { c.moveTo(-22, 2); c.lineTo(-6, 18); c.lineTo(23, -17); c.stroke(); } else if (s === 'no') { c.moveTo(-17, -17); c.lineTo(17, 17); c.moveTo(17, -17); c.lineTo(-17, 17); c.stroke(); } else U.text(c, s, 0, 3, `900 56px "Noto Serif JP"`, C.paper, 'center', 'middle'); c.restore();
    };
    b.sun = (x, y, r, col = C.clay) => { c.fillStyle = b.grade(y - r, y + r, col, U.css(U.mix(col, C.gold, 0.45))); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
    // rolling water: rows of overlapping scales from y down, between x0 and x1
    b.sea = (y, x0, x1, bottom = HH) => { c.fillStyle = b.grade(y, bottom, C.blue, C.deep); c.fillRect(x0, y, x1 - x0, bottom - y); const s = 62; for (let j = 0; y + j * 22 < bottom + s; j++) for (let x = Math.floor(x0 / s - 1) * s; x < x1 + s; x += s) { const a = x + (j % 2) * s / 2 + Math.sin(t * 1.3 + j) * 7, d = y + 26 + j * 22 + Math.sin(t * 1.7 + x * 0.02) * 4; [[31, C.line], [28, U.css(U.mix(C.foam, C.blue, 0.25 + Math.min(0.6, j * 0.09)))], [21, U.css(U.mix(C.blue, C.deep, Math.min(1, j * 0.12)))], [12, C.foam]].forEach(([r, col]) => { c.fillStyle = col; c.beginPath(); c.arc(a, d, r, Math.PI, 0); c.fill(); }); } };
    // one breaking wave with a curled lip, about w wide and h tall, foot at (x, y)
    b.wave = (x, y, w, h) => {
      c.save(); c.translate(x, y); c.scale(w / 400, h / 400); const s = Math.sin(t * 1.1) * 10, body = path((q) => { q.moveTo(-200, 0); q.bezierCurveTo(-150, -190, -60, -370 + s, 70, -392 + s); q.bezierCurveTo(190, -404 + s, 236, -282 + s, 168, -226 + s); q.bezierCurveTo(180, -290 + s, 120, -318, 66, -286); q.bezierCurveTo(-10, -236, 20, -90, 200, 0); q.closePath(); });
      b.cut(body, b.grade(-400, 0, C.blue, C.deep), 4.5); c.save(); c.clip(body); for (let i = 0; i < 9; i++) b.line((q) => { q.moveTo(-170 + i * 27, 10); q.bezierCurveTo(-120 + i * 22, -170, -40 + i * 13, -320 + i * 10 + s, 80 + i * 6, -372 + i * 13 + s); }, 4 - i * 0.25, C.foam); c.restore();
      for (let i = 0; i < 13; i++) { const u = i / 12, a = -2.5 + u * 3.7, px = 92 + Math.cos(a) * 112, py = -296 + Math.sin(a) * 96 + s, r = 17 + 9 * Math.sin(i * 2.1 + t * 1.5); b.cut((q) => { q.moveTo(px + r, py); q.arc(px, py, r, 0, 7); }, C.paper, 2.4); } for (let i = 0; i < 12; i++) { const r = U.rng('d' + i), q = (t * 0.4 + r()) % 1; c.fillStyle = C.paper; c.beginPath(); c.arc(130 + r() * 150 + q * 30, -400 + r() * 110 + q * q * 260, 5 * (1 - q), 0, 7); c.fill(); } c.restore();
    };
    b.cloud = (x, y, w, col = C.paper) => { const h = w * 0.11; b.cut((q) => { q.roundRect(x - w / 2, y, w, h, h / 2); q.roundRect(x - w * 0.28, y - h * 0.8, w * 0.62, h, h / 2); q.roundRect(x - w * 0.12, y + h * 0.8, w * 0.52, h, h / 2); }, null, 2.6); c.fillStyle = col; for (const [a, d, e] of [[-0.5, 0, 1], [-0.28, -0.8, 0.62], [-0.12, 0.8, 0.52]]) { c.beginPath(); c.roundRect(x + a * w, y + d * h, e * w, h, h / 2); c.fill(); } };
    b.hills = (x, w, y, peaks, top, foot = top) => b.cut((q) => { q.moveTo(x, y); peaks.forEach(([u, h], i) => { const [a, d] = peaks[i - 1] || [0, 0]; q.bezierCurveTo(x + w * (a + (u - a) * 0.55), y - d - (h - d) * 0.15, x + w * (u - (u - a) * 0.2), y - h + (h - d) * 0.06, x + w * u, y - h); }); q.lineTo(x + w, y); q.lineTo(x + w, y + 900); q.lineTo(x, y + 900); q.closePath(); }, b.grade(y - Math.max(...peaks.map((v) => v[1])), y + 120, top, foot), 3);
    // a red thread and a brushed ring to point at things. p = 0..1
    b.thread = (a, m, z, p, col = C.clay, w = 5) => { if (p > 0) b.line((q) => { for (let i = 0; i <= 30; i++) q.lineTo(...U.bend(a, m, z, p * i / 30)); }, w, col); };
    b.ring = (x, y, rx, ry, p, col = C.clay) => { if (p <= 0) return; c.save(); c.strokeStyle = col; c.lineCap = 'round'; for (let i = 0; i < 40 * p; i++) { const a = -1.2 + i * 0.158; c.lineWidth = 9 - i * 0.14; c.beginPath(); c.ellipse(x, y, rx + i * 0.2, ry + i * 0.15, 0, a, a + 0.17); c.stroke(); } c.restore(); };
    // the user's photo or footage, cut into a few flat tones. strength 0 = as it is, 1 = fully woodblock
    b.photo = (img, x, y, w, h, o = {}) => {
      b.cut((q) => q.rect(x - 14, y - 14, w + 28, h + 28), C.paper, 3.4); if (img) { const s = U.canvas(w, h), q = s.getContext('2d', { willReadFrequently: true }); MEDIA.cover(q, img, 0, 0, s.width, s.height, o); const k = o.strength ?? 0.5, im = q.getImageData(0, 0, s.width, s.height), d = im.data, P = [C.line, C.deep, C.blue, C.gold, C.dawn, C.paper].map(U.rgb); for (let i = 0; i < d.length; i += 4) { const l = d[i] * 0.3 + d[i + 1] * 0.58 + d[i + 2] * 0.12, z = P[Math.min(5, (l / 43) | 0)]; for (let j = 0; j < 3; j++) d[i + j] += (z[j] - d[i + j]) * k; } q.putImageData(im, 0, 0); c.drawImage(s, x, y, w, h); } b.line((q) => q.rect(x, y, w, h), 2.4);
    };
    b.post = (x) => { b.cut((q) => q.rect(x - 58, -20, 116, HH + 40), C.deep, 4); b.line((q) => { q.rect(x - 44, -20, 88, HH + 40); }, 2, C.gold); for (let y = 40; y < HH; y += 92) { c.fillStyle = (y / 92) & 1 ? C.gold : C.clay; for (const a of [0, Math.PI / 4]) { c.save(); c.translate(x, y); c.rotate(a); c.fillRect(-21, -21, 42, 42); c.restore(); } c.fillStyle = C.deep; c.beginPath(); c.arc(x, y, 11, 0, 7); c.fill(); } };
    return b;
  }

  // keys = [[second, panel number], ...]: which panel is in view. o.sky: colours from top to bottom. o.ltr: travel left to right
  function print(ctx, W, HH, t, o) {
    const at = U.keys(o.keys, t)[0], step = W + 116, dir = o.ltr ? 1 : -1, cam = dir * at * step, b = tools(ctx, W, HH, t), sky = o.sky || ['#8fb2ad', '#f0dcb0', C.dawn];
    ctx.fillStyle = b.grade(0, HH * 0.86, ...sky); ctx.fillRect(0, 0, W, HH); ctx.save(); ctx.translate(-cam, 0);
    o.panels.forEach((fn, i) => { if (Math.abs(i - at) >= 1.1) return; const x = dir * i * step; ctx.save(); ctx.beginPath(); ctx.rect(x, 0, W, HH); ctx.clip(); fn(b, x); ctx.restore(); }); for (let i = 0; i < o.panels.length - 1; i++) { const x = dir * i * step + (dir < 0 ? -58 : W + 58); if (Math.abs(x - cam - W / 2) < W) b.post(x); } ctx.restore();
    // the frame of bare paper around a print, and the grain of the plank over everything
    ctx.fillStyle = C.paper; ctx.beginPath(); ctx.rect(0, 0, W, HH); ctx.roundRect(15, 15, W - 30, HH - 30, 5); ctx.fill('evenodd'); b.line((q) => q.roundRect(15, 15, W - 30, HH - 30, 5), 3); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(grain(W, HH), 0, 0); ctx.restore();
  }
  return { id: 'woodblock', hires: true, readsPixels: false, fonts: [F(60), '900 56px "Noto Serif JP"'], print, C };
})();
