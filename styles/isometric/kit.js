// Little World: a sunny miniature seen from above. const w = KIT.world(ctx, W, H, t, { cam, size }); add things with w.put(), then w.show(), then words.
window.KIT = (function () {
  const C = { ink: '#1d3140', clay: '#ef6a45', sun: '#ffc24a', teal: '#23a094', sea: '#5cc3c9', leaf: '#7fbf6a', sand: '#f3e3c3', wall: '#fffaf0', stone: '#d9cdb6', sky: '#a9dbe6', night: '#34506b', wood: '#c98b57', box: '#e0ab6c' };
  const F = (w, px) => `${w} ${px}px "Inter"`, CX = Math.sqrt(3) / 2;
  // light comes from the upper left: tops catch it, right sides fall into cool shade
  const tone = { top: (c) => U.css(U.mix(c, '#fff6dd', 0.34)), left: (c) => U.css(c), right: (c) => U.css(U.mix(c, '#2b4a78', 0.27)) };

  function world(ctx, W, HH, t, o = {}) {
    const [cx, cy, cz, S] = U.keys(o.cam, t), [LX, LY] = o.size || [12, 10], things = [], w = { ctx, W, H: HH, t, S, C };
    // floor units -> screen. x runs down to the right, y down to the left, z up
    const P = (w.at = (x, y, z = 0) => [W / 2 + (x - cx - y + cy) * CX * S, HH * 0.55 + ((x - cx + y - cy) / 2 - z + cz) * S]);
    const face = (w.face = (pts, fill) => { ctx.beginPath(); for (const q of pts) ctx.lineTo(...P(...q)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); });

    // ----- solids
    w.block = (x, y, z, a, b, h, col) => {
      const X = x + a, Y = y + b, Z = z + h; face([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], tone.left(col)); face([[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]], tone.right(col));
      const px = h * S; if (px > 14) { const y1 = P(X, Y, z)[1], g = ctx.createLinearGradient(0, y1 - Math.min(px, S * 1.1), 0, y1); g.addColorStop(0, 'rgba(38,62,96,0)'); g.addColorStop(1, 'rgba(38,62,96,0.17)'); face([[x, Y, z], [X, Y, z], [X, y, z], [X, y, Z], [X, Y, Z], [x, Y, Z]], g); } // bounce-less floor corner
      face([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], tone.top(col));
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = Math.max(1, S * 0.018); ctx.lineJoin = 'round'; ctx.beginPath(); for (const q of [[x, Y, Z], [X, Y, Z], [X, y, Z]]) ctx.lineTo(...P(...q)); ctx.stroke();
    };
    w.can = (x, y, z, r, h, col, r2 = r) => { // cylinder, or a cone with r2 smaller
      const [bx, by] = P(x, y, z), [tx, ty] = P(x, y, z + h), k = S * Math.SQRT2 * CX, g = ctx.createLinearGradient(bx - r * k, 0, bx + r * k, 0); g.addColorStop(0, U.css(U.mix(col, '#fff6dd', 0.25))); g.addColorStop(0.45, U.css(col)); g.addColorStop(1, tone.right(col)); ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(bx, by, r * k, r * k / Math.sqrt(3), 0, 0, Math.PI); ctx.ellipse(tx, ty, Math.max(0.1, r2 * k), Math.max(0.1, r2 * k / Math.sqrt(3)), 0, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = tone.top(col); ctx.beginPath(); ctx.ellipse(tx, ty, Math.max(0.1, r2 * k), Math.max(0.1, r2 * k / Math.sqrt(3)), 0, 0, 7); ctx.fill();
    };
    w.ball = (x, y, z, r, col) => { const [a, b] = P(x, y, z), g = ctx.createRadialGradient(a - r * S * 0.4, b - r * S * 0.45, 0, a, b, r * S * 1.1); g.addColorStop(0, U.css(U.mix(col, '#fff6dd', 0.5))); g.addColorStop(0.55, U.css(col)); g.addColorStop(1, tone.right(col)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(a, b, r * S, 0, 7); ctx.fill(); };
    // panels on a wall. side 'left': the wall at depth y, u runs along x. side 'right': the wall at x, u runs along y (from back to front)
    w.sheet = (side, d, u, z, a, h, fill) => face(side === 'left' ? [[u, d, z], [u + a, d, z], [u + a, d, z + h], [u, d, z + h]] : [[d, u, z], [d, u + a, z], [d, u + a, z + h], [d, u, z + h]], fill);
    // draw flat things (text, wheels, pictures) on a wall: fn(c) works in floor units, origin at (u, z), y pointing down
    w.on = (side, d, u, z, fn) => { ctx.save(); const [a, b] = side === 'left' ? P(u, d, z) : P(d, u, z); ctx.transform(CX * S * (side === 'left' ? 1 : -1), S / 2, 0, S, a, b); fn(ctx); ctx.restore(); };
    // text on a wall, centred on u. size in floor units. Drawn at 100 px and scaled, so small letters stay clean
    w.write = (side, d, u, z, s, size, col = C.ink) => w.on(side, d, u, z, (c) => { c.scale((side === 'left' ? 1 : -1) * size / 100, size / 100); U.text(c, s, 0, 0, F(800, 100), col, 'center', 'middle'); });
    w.picture = (side, d, u, z, a, h, img, o2 = {}) => { if (img) w.on(side, d, u, z + h, (c) => { c.beginPath(); c.rect(0, 0, a, h); c.clip(); (o2.contain ? MEDIA.contain : MEDIA.cover)(c, img, 0, 0, a, h, o2); }); };
    w.window = (side, d, u, z, a = 0.9, h = 0.9) => { w.sheet(side, d, u - 0.08, z - 0.08, a + 0.16, h + 0.16, 'rgba(255,255,255,0.9)'); w.sheet(side, d, u, z, a, h, side === 'left' ? '#7cc7d6' : '#5fa6bd'); w.sheet(side, d, u, z + h * 0.55, a * 0.45, h * 0.45, 'rgba(255,255,255,0.5)'); };
    w.awning = (x, y, z, a, deep, cols = [C.clay, '#fffaf0'], n = 7) => { for (let i = 0; i < n; i++) { const u = x + a * i / n, v = x + a * (i + 1) / n; face([[u, y, z], [v, y, z], [v, y + deep, z - deep * 0.5], [u, y + deep, z - deep * 0.5]], tone.top(cols[i % 2])); face([[u, y + deep, z - deep * 0.5], [v, y + deep, z - deep * 0.5], [v, y + deep, z - deep * 0.5 - 0.16], [u, y + deep, z - deep * 0.5 - 0.16]], tone.left(cols[i % 2])); } };
    // ----- little props
    w.tree = (x, y, k = 1, kind = 'round') => { const sw = Math.sin(t * 1.4 + x) * 0.03 * k; if (kind === 'palm') { const [a, b] = P(x, y), [c, d] = P(x + 0.15 * k, y, 2.3 * k); ctx.strokeStyle = U.css(C.wood); ctx.lineWidth = 0.17 * k * S; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a, b); ctx.quadraticCurveTo(a, d, c, d); ctx.stroke(); for (let i = 0; i < 7; i++) { const q = i / 7 * 6.283 + sw * 6, ex = c + Math.cos(q) * k * S, ey = d + (Math.sin(q) * 0.5 + 0.38) * k * S; ctx.strokeStyle = U.css(U.mix(C.leaf, i % 2 ? '#2e6b4f' : '#ffffff', 0.18)); ctx.lineWidth = 0.15 * k * S; ctx.beginPath(); ctx.moveTo(c, d); ctx.quadraticCurveTo((c + ex) / 2, d - 0.42 * k * S, ex, ey); ctx.stroke(); } } else { w.can(x, y, 0, 0.09 * k, 0.75 * k, C.wood); if (kind === 'cypress') w.can(x, y, 0.4 * k, 0.36 * k, 1.9 * k, '#4f9a68', 0.02); else { w.ball(x + sw, y, 1.2 * k, 0.6 * k, C.leaf); w.ball(x + sw - 0.05, y + 0.28 * k, 1.62 * k, 0.4 * k, '#97cf7c'); } } };
    // a peg person, 1.5 units tall. step = any growing number while walking; hold(ctx) is not needed for boxes: put() them in front
    w.person = (x, y, col = C.clay, step = 0, hair = '#3b2a22') => { const b = Math.abs(Math.sin(step)) * 0.06; w.can(x - 0.08, y + 0.08, 0, 0.09, 0.45, C.ink); w.can(x + 0.1, y - 0.06, 0, 0.09, 0.45, C.ink); w.can(x, y, 0.4 + b, 0.27, 0.62, col, 0.19); w.ball(x, y, 1.27 + b, 0.23, '#e9b78f'); const [a, c] = P(x, y, 1.33 + b); ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(a, c, 0.235 * S, Math.PI * 0.98, Math.PI * 2.06); ctx.fill(); };
    w.parcel = (x, y, z, k = 1, label) => { const h = 0.72 * k; w.block(x - k / 2, y - k / 2, z, k, k, h, C.box); face([[x - k * 0.1, y - k / 2, z + h], [x + k * 0.1, y - k / 2, z + h], [x + k * 0.1, y + k / 2, z + h], [x - k * 0.1, y + k / 2, z + h]], C.clay); w.sheet('left', y + k / 2, x - k * 0.1, z + h * 0.68, k * 0.2, h * 0.32, U.css(U.mix(C.clay, '#000000', 0.08))); if (label) { w.sheet('left', y + k / 2, x - k * 0.4, z + h * 0.12, k * 0.8, h * 0.46, '#fff'); w.write('left', y + k / 2, x, z + h * 0.35, label, k * 0.3); } };
    // ----- the scene
    // put a thing: footprint [x, y, width, depth], its height, and how to draw it. grow 0..1 makes it rise out of the floor
    w.put = (foot, h, fn, grow = 1) => { if (grow > 0) things.push({ x: foot[0], y: foot[1], X: foot[0] + foot[2], Y: foot[1] + foot[3], h, fn, grow }); };
    w.show = () => {
      const g = ctx.createLinearGradient(0, 0, 0, HH), sk = o.sky || ['#bfe6ea', '#f6f1dd', '#ffe3bd']; sk.forEach((c, i) => g.addColorStop(i / (sk.length - 1), c)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, HH);
      for (let i = 0; i < 5; i++) { const x = ((i * 371 + t * (9 + i * 3)) % (W + 420)) - 210, y = HH * [0.07, 0.86, 0.3, 0.95, 0.72][i], k = 0.8 + (i % 3) * 0.35; ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.roundRect(x - 95 * k, y - 15 * k, 190 * k, 30 * k, 15 * k); ctx.roundRect(x - 45 * k, y - 38 * k, 105 * k, 46 * k, 23 * k); ctx.fill(); }
      const sh = U.canvas(W / 4, HH / 4), sc = sh.getContext('2d'); sc.scale(0.25, 0.25); sc.fillStyle = '#2b4a78'; sc.beginPath(); for (const q of [[0.4, 0.4], [LX, 0], [LX, LY], [0, LY]]) { const [a, b] = P(q[0], q[1], -4.6); sc.lineTo(a, b); } sc.fill(); ctx.save(); ctx.globalAlpha = 0.13; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(sh, 0, 0, W, HH); ctx.restore();
      w.block(0.5, 0.5, -1.7, LX - 1, LY - 1, 0.7, '#b98a5e'); w.block(0, 0, -1, LX, LY, 1, o.edge || C.teal); face([[0, 0, 0], [LX, 0, 0], [LX, LY, 0], [0, LY, 0]], o.floor || '#f9edd2');
      ctx.fillStyle = 'rgba(190,150,95,0.2)'; for (let i = 1; i < LX; i++) for (let j = 1; j < LY; j++) { const [a, b] = P(i, j); if (a > -9 && a < W + 9 && b > -9 && b < HH + 9) { ctx.beginPath(); ctx.ellipse(a, b, S * 0.035, S * 0.02, 0, 0, 7); ctx.fill(); } }
      for (const [x, y, a, b, c] of o.zones || []) face([[x, y, 0], [x + a, y, 0], [x + a, y + b, 0], [x, y + b, 0]], c); if (o.ground) o.ground(w);
      // one shadow layer: each footprint swept along the light
      const lay = U.canvas(W, HH), lc = lay.getContext('2d'); lc.fillStyle = '#2b4a78'; for (const q of things) { const h = q.h * U.clamp(q.grow); if (h <= 0) continue; const a = h * 0.85, b = h * -0.22, { x, y, X, Y } = q; lc.beginPath(); for (const v of [[x, y], [x + a, y + b], [X + a, y + b], [X + a, Y + b], [X, Y], [x, Y]]) lc.lineTo(...P(...v)); lc.fill(); }
      lc.globalCompositeOperation = 'destination-in'; lc.beginPath(); for (const v of [[0, 0], [LX, 0], [LX, LY], [0, LY]]) lc.lineTo(...P(...v)); lc.fill(); ctx.save(); ctx.globalAlpha = 0.17; ctx.drawImage(lay, 0, 0); ctx.restore();
      // who hides whom: a thing entirely behind another along x or y is drawn first (works for long roads and belts too)
      const n = things.length, seen = new Uint8Array(n), order = [], behind = (p, q) => p !== q && ((p.X <= q.x + 0.02 && p.y < q.Y) || (p.Y <= q.y + 0.02 && p.x < q.X)), visit = (i) => { if (seen[i]) return; seen[i] = 1; for (let j = 0; j < n; j++) if (behind(things[j], things[i])) visit(j); order.push(things[i]); }; things.map((q, i) => [q.X + q.Y, i]).sort((a, b) => a[0] - b[0]).forEach(([, i]) => visit(i));
      for (const q of order) { ctx.save(); if (q.grow < 1) { const k = U.ease.back(q.grow), [a, b] = P((q.x + q.X) / 2, (q.y + q.Y) / 2); ctx.translate(a, b); ctx.scale(0.6 + 0.4 * k, k); ctx.translate(-a, -b); } q.fn(); ctx.restore(); }
    };
    // ----- words, drawn after show()
    // sky-coloured veil behind a headline, so it stays readable over the scene
    w.veil = (h = 420) => { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(205,234,234,0.97)'); g.addColorStop(0.65, 'rgba(222,238,230,0.85)'); g.addColorStop(1, 'rgba(230,240,226,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, h); };
    w.title = (lines, y, px, p, o2 = {}) => { if (p <= 0) return; [].concat(lines).forEach((s, i) => { const u = U.ease.out(U.clamp(p * 1.3 - i * 0.3)); ctx.save(); ctx.globalAlpha *= u; U.text(ctx, s, W / 2, y + i * px * 1.25 + (1 - u) * 40, F(800, px), o2.col || C.ink, 'center'); ctx.restore(); }); };
    w.label = (s, x, y, px, p, o2 = {}) => { if (p <= 0) return; const k = U.ease.back(U.clamp(p)); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.font = F(800, px); const a = ctx.measureText(s).width + px * 1.2, h = px * 1.75; ctx.shadowColor = 'rgba(29,49,64,0.25)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 7; ctx.fillStyle = o2.bg || '#fff'; ctx.beginPath(); ctx.roundRect(-a / 2, -h / 2, a, h, px * 0.42); if (o2.pin) { ctx.moveTo(-px * 0.4, h / 2 - 1); ctx.lineTo(0, h / 2 + px * 0.5); ctx.lineTo(px * 0.4, h / 2 - 1); } ctx.fill(); ctx.shadowColor = 'transparent'; U.text(ctx, s, 0, 2, F(800, px), o2.col || (o2.bg ? '#fff' : C.ink), 'center', 'middle'); ctx.restore(); };
    // progress dots: n of total
    w.steps = (n, total, y, p = 1) => { if (p <= 0) return; const gap = 62; for (let i = 0; i < total; i++) { const x = W / 2 + (TXT.dir === 'rtl' ? 1 : -1) * ((total - 1) / 2 - i) * gap, on = i < n, k = i === n - 1 ? U.ease.back(U.clamp(p)) : 1; ctx.fillStyle = on ? C.clay : 'rgba(29,49,64,0.18)'; ctx.beginPath(); ctx.arc(x, y, (i === n - 1 ? 24 : 11) * k, 0, 7); ctx.fill(); if (i === n - 1) U.text(ctx, String(n), x, y + 1, F(800, 28), '#fff', 'center', 'middle'); } };
    w.path = (a, m, b, p, col = C.clay) => { if (p <= 0) return; const at = (u) => U.bend(a, m, b, u), e = U.ease.inOut(U.clamp(p)); ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.setLineDash([1, 17]); U.trace(ctx, at, e); ctx.stroke(); ctx.setLineDash([]); const q = at(e), r = at(Math.max(0, e - 0.05)); ctx.translate(...q); ctx.rotate(Math.atan2(q[1] - r[1], q[0] - r[0])); ctx.beginPath(); ctx.moveTo(-15, -13); ctx.lineTo(3, 0); ctx.lineTo(-15, 13); ctx.stroke(); ctx.restore(); };
    return w;
  }
  return { id: 'isometric', hires: true, readsPixels: false, fonts: [F(800, 60)], world, C };
})();
