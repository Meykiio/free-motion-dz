// Frosted Glass: thick clear panels over a slow river of colour. const g = KIT.stage(ctx, W, H, t, { cam, palette }); then g.* draws.
window.KIT = (function () {
  const C = { ink: '#071320', teal: '#12b5a6', blue: '#2f6bff', coral: '#ff6256', amber: '#ffb23e', mint: '#5df2b8', sky: '#8fd6ff', red: '#ff4055', white: '#ffffff' };
  const F = (w, px) => `${w} ${px}px "Inter"`;
  let speck = null;
  const specks = () => { if (speck) return speck; speck = U.canvas(200, 200); const c = speck.getContext('2d'), im = c.createImageData(200, 200), r = U.rng('frost'); for (let i = 0; i < 40000; i++) { im.data.fill(r() > 0.5 ? 255 : 0, i * 4, i * 4 + 3); im.data[i * 4 + 3] = r() * 34; } c.putImageData(im, 0, 0); return speck; };

  // The river: every pixel of a tiny picture is a blend of drifting colour springs, pulled around by noise, then enlarged.
  let small = null; const bend = U.noise('river');
  function river(ctx, W, HH, t, cam, pal, base) {
    const w = Math.round(W / 10), h = Math.round(HH / 10); if (!small || small.width !== w || small.height !== h) small = U.canvas(w, h);
    const c = small.getContext('2d'), im = c.createImageData(w, h), d = im.data, px = (cam[0] - W / 2) / W * 0.45, py = (cam[1] - HH / 2) / HH * 0.3, asp = HH / W;
    const springs = pal.concat([base, base]).map((col, i, all) => { const a = i * 2.4 + 0.6, ring = i < pal.length ? 0.52 : 0.2; return { col: U.rgb(col), x: 0.5 + Math.cos(a - px * 2.2 + t * 0.09) * ring + Math.sin(t * 0.31 + i) * 0.07, y: asp * (0.5 + Math.sin(a * 1.7 + px * 1.6 - t * 0.07) * 0.46 + Math.cos(t * 0.27 + i * 2) * 0.05 - py), k: i < pal.length ? 1 : 1.5 }; });
    for (let j = 0, p = 0; j < h; j++) for (let i = 0; i < w; i++, p += 4) {
      const u = i / w, v = j / h * asp, x = u + bend(u * 2.6 + t * 0.08 + px * 3, v * 2.6) * 0.13, y = v + bend(u * 2.6 + 40, v * 2.6 - t * 0.07) * 0.13; let r = 0, g = 0, b = 0, s = 0;
      for (const q of springs) { const e = (x - q.x) ** 2 + (y - q.y) ** 2 + 0.012, k = q.k / (e * e); r += q.col[0] ** 2 * k; g += q.col[1] ** 2 * k; b += q.col[2] ** 2 * k; s += k; }
      const edge = 1 - 0.42 * ((u - 0.5) ** 2 + (j / h - 0.5) ** 2) * 2; d[p] = Math.sqrt(r / s) * edge; d[p + 1] = Math.sqrt(g / s) * edge; d[p + 2] = Math.sqrt(b / s) * edge; d[p + 3] = 255;
    }
    c.putImageData(im, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(small, 0, 0, W, HH);
  }
  // two sheaves of fine light lines: something crisp for the glass to soften
  function strings(ctx, W, HH, t, cam) {
    ctx.save(); ctx.lineWidth = 1.4; const sh = -(cam[0] - W / 2) * 0.55;
    [[0.24, 0.10, 0], [0.8, 0.13, 2.4]].forEach(([y0, amp, ph], s) => { for (let i = 0; i < 16; i++) { ctx.strokeStyle = `rgba(255,255,255,${0.05 + 0.3 * Math.sin((i / 15) * Math.PI) ** 2})`; ctx.beginPath(); for (let x = -20; x <= W + 20; x += 16) { const q = (x - sh) / W; ctx.lineTo(x, HH * (y0 + amp * Math.sin(q * 3.1 + ph + t * 0.35 + i * 0.055) * Math.cos(q * 1.3 - t * 0.2 + s) + i * 0.0042 * Math.sin(q * 2 + ph))); } ctx.stroke(); } }); ctx.restore();
  }
  // soft copy of what is on screen now: shrunk twice and grown back. Works in every browser, no filters
  const soften = (from) => { const a = U.canvas(from.width / 7, from.height / 7), b = U.canvas(from.width / 22, from.height / 22); for (const [c, s] of [[a, from], [b, a]]) { const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(s, 0, 0, c.width, c.height); } const x = a.getContext('2d'); x.imageSmoothingQuality = 'high'; x.globalAlpha = 0.72; x.drawImage(b, 0, 0, a.width, a.height); return a; };

  function stage(ctx, W, HH, t, o = {}) {
    const cam = U.keys(o.cam || [[0, W / 2, HH / 2, 1]], t); river(ctx, W, HH, t, cam, o.palette || [C.teal, C.blue, C.coral, C.amber], o.base || C.ink); if (o.lines !== false) strings(ctx, W, HH, t, cam);
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = ctx.createPattern(specks(), 'repeat'); ctx.fillRect(0, 0, W, HH); ctx.restore();
    let back = soften(ctx.canvas); const g = { ctx, W, H: HH, t, cam, C };
    const box = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };

    // draw with the camera on: world coordinates, screen n sits further along x
    g.world = (fn) => { ctx.save(); ctx.translate(W / 2, HH / 2); ctx.scale(cam[2], cam[2]); ctx.translate(-cam[0], -cam[1]); fn(); ctx.restore(); };
    // a slab of glass
    g.glass = (x, y, w, h, r = 34, tint = 0.1) => {
      ctx.save(); ctx.shadowColor = 'rgba(2,10,24,0.5)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 26; ctx.fillStyle = '#10202e'; box(x, y, w, h, r); ctx.fill(); ctx.restore();
      ctx.save(); box(x, y, w, h, r); ctx.clip();
      const m = ctx.getTransform(), mid = m.transformPoint(new DOMPoint(x + w / 2, y + h / 2)), look = (k) => { ctx.save(); ctx.setTransform(k, 0, 0, k, mid.x * (1 - k), mid.y * (1 - k)); ctx.drawImage(back, 0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); };
      look(1.32); ctx.save(); box(x + 13, y + 13, w - 26, h - 26, Math.max(4, r - 13)); ctx.clip(); look(1.07); ctx.restore(); // the edge bends light more than the middle
      const v = ctx.createLinearGradient(0, y, 0, y + h); v.addColorStop(0, `rgba(255,255,255,${tint * 2})`); v.addColorStop(0.3, `rgba(255,255,255,${tint})`); v.addColorStop(1, `rgba(6,16,34,${0.1 + tint})`); ctx.fillStyle = v; ctx.fillRect(x, y, w, h);
      ctx.globalAlpha *= 0.55; ctx.fillStyle = ctx.createPattern(specks(), 'repeat'); ctx.fillRect(x, y, w, h); ctx.restore();
      const rim = ctx.createConicGradient(-2.5, x + w / 2, y + h / 2); [[0, 0.95], [0.13, 0.18], [0.4, 0.1], [0.52, 0.6], [0.64, 0.1], [0.88, 0.2], [1, 0.95]].forEach(([u, a]) => rim.addColorStop(u, `rgba(255,255,255,${a})`)); ctx.strokeStyle = rim; ctx.lineWidth = 2; box(x + 1, y + 1, w - 2, h - 2, r - 1); ctx.stroke();
    };
    // glass that swings up into place. p = 0..1. inside() draws its contents
    g.panel = (x, y, w, h, p, inside, o2 = {}) => { if (p <= 0) return; const e = U.ease.out(U.clamp(p)), k = 0.94 + 0.06 * e; ctx.save(); ctx.globalAlpha *= Math.min(1, p * 2.5); ctx.translate(x + w / 2, y + h + (1 - e) * 60); ctx.scale(k, k); ctx.translate(-x - w / 2, -y - h); g.glass(x, y, w, h, o2.r, o2.tint); if (inside) inside(); ctx.restore(); };
    // glass laid over everything drawn so far (screen coordinates)
    g.top = (x, y, w, h, p, inside, o2) => { if (p <= 0) return; back = soften(ctx.canvas); g.panel(x, y, w, h, p, inside, o2); };
    // an inner row or tile on a panel
    g.tile = (x, y, w, h, r = 24, col = 'rgba(255,255,255,0.14)') => { box(x, y, w, h, r); ctx.fillStyle = col; ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x + r, y, w - r * 2, 1.2); };
    g.text = (s, x, y, px, o2 = {}) => U.text(ctx, s, x, y, F(o2.weight || 600, px), o2.col || C.white, o2.align || 'left', o2.base);
    // headline: lines rise one after the other. The word in o.mark takes the accent colour. p = 0..1
    g.title = (lines, x, y, px, p = 1, o2 = {}) => [].concat(lines).forEach((s, i, all) => {
      const u = U.ease.out(U.clamp(p * (1 + all.length * 0.25) - i * 0.25)); if (u <= 0) return; const yy = y + i * px * (o2.lead || 1.22) + (1 - u) * px * 0.6; ctx.save(); ctx.globalAlpha *= u; ctx.shadowColor = 'rgba(3,12,28,0.35)'; ctx.shadowBlur = 24; ctx.font = F(800, px);
      const mk = o2.mark && s.includes(o2.mark) ? o2.mark : null; ctx.textAlign = 'center'; ctx.fillStyle = o2.col || C.white; ctx.fillText(s, x, yy);
      if (mk) { const w = ctx.measureText(s).width, w1 = ctx.measureText(s.slice(0, s.indexOf(mk))).width, w2 = ctx.measureText(mk).width, rtl = TXT.dirOf(s) === 'rtl', x0 = rtl ? x + w / 2 - w1 - w2 : x - w / 2 + w1; ctx.beginPath(); ctx.rect(x0 - 2, yy - px * 1.2, w2 + 4, px * 1.8); ctx.clip(); ctx.shadowBlur = 0; ctx.fillStyle = o2.accent || C.amber; ctx.fillText(s, x, yy); }
      ctx.restore();
    });
    // solid label. p pops it in
    g.pill = (s, x, y, px, col, p = 1) => { if (p <= 0) return; ctx.save(); ctx.font = F(700, px); const w = ctx.measureText(s).width + px * 1.5, h = px * 1.95, k = U.ease.back(U.clamp(p)); ctx.translate(x, y); ctx.scale(k, k); ctx.shadowColor = U.css(col, 0.55); ctx.shadowBlur = 22; ctx.fillStyle = col; box(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(255,255,255,0.2)'; box(-w / 2 + h * 0.34, -h / 2 + 3, w - h * 0.68, h * 0.13, h * 0.065); ctx.fill(); U.text(ctx, s, 0, 2, F(700, px), o.dark ? C.ink : '#fff', 'center', 'middle'); ctx.restore(); };
    // person or item marker: a coloured disc with an initial or a small drawing
    g.disc = (x, y, r, col, s) => { const v = ctx.createLinearGradient(x, y - r, x, y + r); v.addColorStop(0, U.css(U.mix(col, '#ffffff', 0.45))); v.addColorStop(1, col); ctx.fillStyle = v; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); if (s) U.text(ctx, s, x, y + 1, F(800, r * 0.95), '#fff', 'center', 'middle'); };
    // light travelling along a curve from a to b, bending towards m
    g.beam = (a, m, b, p, c1 = C.sky, c2 = C.mint, w = 5) => { if (p <= 0) return; const at = (u) => U.bend(a, m, b, u), e = U.ease.inOut(U.clamp(p)), v = ctx.createLinearGradient(...a, ...b); v.addColorStop(0, U.css(c1)); v.addColorStop(1, U.css(c2)); ctx.save(); ctx.strokeStyle = v; ctx.lineCap = 'round'; for (const [k, al] of [[5, 0.1], [2.6, 0.2], [1, 1]]) { ctx.lineWidth = w * k; ctx.globalAlpha = al; U.trace(ctx, at, e); ctx.stroke(); } ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { const q = at(((t * 0.8 + i / 3) % 1) * e); ctx.beginPath(); ctx.arc(q[0], q[1], w * 0.8, 0, 7); ctx.fill(); } ctx.restore(); };
    // picture or footage frame behind a sheet of glass edge
    g.photo = (img, x, y, w, h, o2 = {}) => { const r = o2.r ?? 26; ctx.save(); box(x, y, w, h, r); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.1)'; ctx.fillRect(x, y, w, h); if (img) (o2.contain ? MEDIA.contain : MEDIA.cover)(ctx, img, x, y, w, h, o2); ctx.restore(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; box(x, y, w, h, r); ctx.stroke(); };
    // bars that grow one after the other. values 0..1, p = 0..1
    g.bars = (x, y, w, h, values, labels, p, col = C.mint) => { const n = values.length, bw = w / n * 0.62; values.forEach((a, i) => { const u = U.ease.out(U.clamp(p * n - i * 0.92)), bh = h * a * u, bx = x + (i + 0.5) * w / n - bw / 2, top = y + h - bh, end = i === n - 1; ctx.globalAlpha = 0.16; box(bx, y, bw, h, 14); ctx.fillStyle = '#fff'; ctx.fill(); ctx.globalAlpha = 1; if (bh > 6) { ctx.save(); if (end) { ctx.shadowColor = col; ctx.shadowBlur = 30 * u; } ctx.fillStyle = end ? col : 'rgba(255,255,255,0.88)'; box(bx, top, bw, bh, 14); ctx.fill(); ctx.restore(); } if (labels) U.text(ctx, labels[i], bx + bw / 2, y + h + 42, F(600, 28), 'rgba(255,255,255,0.85)', 'center'); }); };
    return g;
  }
  return { id: 'glass', hires: true, readsPixels: false, fonts: [F(800, 60), F(700, 28), F(600, 28), F(400, 28)], stage, C };
})();
