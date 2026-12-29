// Riso Print: three real inks (sun yellow, red, teal) on cream paper. You draw each thing once and say how much of each ink it takes:
// the press separates the plates, screens them into dots, and prints them slightly out of line.
window.KIT = (function () {
  const INKS = { sun: [255, 184, 28], red: [238, 72, 58], teal: [0, 112, 128] }, ORDER = ['sun', 'red', 'teal'], PAPER = [246, 240, 226];
  const HEAD = (px) => `400 ${px}px "Archivo Black"`, SMALL = (px) => `700 ${px}px "Space Mono"`;
  // how each plate sits on the paper: shift in x and y, a hair of rotation, and the angle and size of its dots
  const SET = { sun: [4, -5, 0.0016, 0.12, 6.4], red: [-5, 3, -0.0022, 0.72, 5.6], teal: [0, 0, 0, 1.31, 5.2] };
  let made = null;
  function plates(W, HH) { // everything that stays the same from frame to frame
    if (made && made.W === W && made.HH === HH) return made; made = { W, HH, screen: {}, body: {}, paper: new Uint8Array(W * HH), work: {} }; const r = U.rng('sheet'), n = U.noise('pulp');
    for (let y = 0, i = 0; y < HH; y++) for (let x = 0; x < W; x++, i++) made.paper[i] = 243 + n.layers(x * 0.02, y * 0.02, 3) * 9 + n(x * 0.5, y * 0.11) * 4 + r() * 5;
    ORDER.forEach((k, q) => {
      const [, , , a, cell] = SET[k], co = Math.cos(a) / cell, si = Math.sin(a) / cell, S = (made.screen[k] = new Uint8Array(W * HH)), B = (made.body[k] = new Uint8Array(W * HH)), m = U.noise(k);
      for (let y = 0, i = 0; y < HH; y++) for (let x = 0; x < W; x++, i++) {
        const u = x * co + y * si, v = y * co - x * si, dx = u - Math.round(u), dy = v - Math.round(v); S[i] = U.clamp((dx * dx + dy * dy) * Math.PI * 0.94 + (r() - 0.5) * 0.16) * 255; // round dots: a tint of 30% fills 30% of each cell
        const cloud = m.layers(x * 0.011, y * 0.011 + q * 9, 3), band = m(x * 0.004, y * 0.06) * 0.05, hole = r() < 0.01 + Math.max(0, -cloud) * 0.05 ? 0.45 : 1; B[i] = 255 * U.clamp((0.93 + cloud * 0.13 + band + (r() - 0.5) * 0.17) * hole);
      }
      made.work[k] = U.canvas(W, HH);
    });
    return made;
  }

  // sheets = [{ from: second, draw(p, t) }, ...]. Each new sheet is fed from below, one ink a moment after the other.
  // o.top(p, t) stays in place over all sheets. o.inks swaps an ink for a brand colour: { red: [r, g, b] }
  function press(ctx, W, HH, t, sheets, o = {}) {
    const M = plates(W, HH), now = Math.floor(t * 9), jit = U.rng('j' + now), inks = { ...INKS, ...o.inks }, alpha = {}, now2 = sheets.findLastIndex((s) => t >= s.from - 0.3), here = Math.max(0, now2);
    ORDER.forEach((k, q) => {
      const cv = M.work[k], c = cv.getContext('2d', { willReadFrequently: true }), [sx, sy, rot] = SET[k]; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, W, HH);
      c.translate(W / 2 + sx + jit.range(-0.8, 0.8), HH / 2 + sy + jit.range(-0.8, 0.8)); c.rotate(rot); c.translate(-W / 2, -HH / 2);
      const p = painter(c, k, W, HH), u = here ? U.ease.inOut(U.clamp((t - sheets[here].from + 0.3 - q * 0.08) / 0.55)) : 1, gap = HH * 1.05;
      const run = (s, dy) => { c.save(); c.translate(0, dy); s.draw(p, t); c.restore(); }; if (here && u < 1) run(sheets[here - 1], -u * gap); if (u > 0) run(sheets[here], (1 - u) * gap); if (o.top) o.top(p, t); alpha[k] = c.getImageData(0, 0, W, HH).data;
    });
    // first moments of the video: the dots of each ink grow until the picture is complete
    const grow = ORDER.map((k, q) => (o.intro === false ? 1 : U.clamp(0.42 + (t + 0.12 - q * 0.1) * 1.9)));
    const im = ctx.createImageData(W, HH), d = im.data, N = W * HH, slip = jit.int(0, 5000), K = ORDER.map((k) => ({ a: alpha[k], s: M.screen[k], b: M.body[k], r: 1 - inks[k][0] / 255, g: 1 - inks[k][1] / 255, l: 1 - inks[k][2] / 255 }));
    for (let i = 0, j = 0; i < N; i++, j += 4) {
      const w = M.paper[i] / 250; let r = PAPER[0] * w, g = PAPER[1] * w, b = PAPER[2] * w;
      for (let q = 0; q < 3; q++) { const e = K[q]; let v = e.a[j + 3]; if (!v) continue; v *= grow[q]; let ink = v > 246 ? 1 : (v * 1.02 - e.s[i]) * 0.035 + 0.5; if (ink <= 0) continue; if (ink > 1) ink = 1; ink *= e.b[(i + slip * q) % N] / 255; r *= 1 - ink * e.r; g *= 1 - ink * e.g; b *= 1 - ink * e.l; }
      d[j] = r; d[j + 1] = g; d[j + 2] = b; d[j + 3] = 255;
    }
    ctx.putImageData(im, 0, 0);
  }

  function painter(c, ink, W, HH) {
    const p = { W, H: HH };
    const fill = (v) => (typeof v === 'function' ? v(c) : `rgba(0,0,0,${v})`);
    // p.shape(path, { sun: 1, red: 0.3, line: 8 }): path(c) builds the outline. Amounts are 0..1, or p.fade(...).
    // It covers what is under it. over: true lets the inks mix with what is under. line = teal outline width (lineInk to change it)
    p.shape = (path, o = {}) => { c.beginPath(); path(c); if (!o.over) { c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(); c.restore(); } if (o[ink]) { c.fillStyle = fill(o[ink]); c.fill(); } if (o.line) { const mine = ink === (o.lineInk || 'teal'); c.save(); if (!mine && !o.over) c.globalCompositeOperation = 'destination-out'; if (mine || !o.over) { c.lineWidth = mine ? o.line : o.line * 0.4; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#000'; c.stroke(); } c.restore(); } };
    p.rect = (x, y, w, h, o, r = 0) => p.shape((q) => q.roundRect(x, y, w, h, r), o);
    p.disc = (x, y, r, o) => p.shape((q) => q.arc(x, y, r, 0, 7), o);
    p.line = (path, w, o = { teal: 1 }) => { if (!o[ink]) return; c.save(); c.beginPath(); path(c); c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = fill(o[ink]); if (o.dash) c.setLineDash(o.dash); c.stroke(); c.restore(); };
    // a tint that changes from a to b between two points
    p.fade = (x0, y0, x1, y1, a, b) => (q) => { const g = q.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, `rgba(0,0,0,${b})`); return g; };
    p.at = (x, y, turn, k, fn) => { c.save(); c.translate(x, y); c.rotate(turn); c.scale(k, k); fn(); c.restore(); };
    p.clip = (path, fn) => { c.save(); c.beginPath(); path(c); c.clip(); fn(); c.restore(); };
    // words. o: ink ('teal'), echo ('red' prints a shifted copy under it), clear (true: wipes the other inks behind the letters), align, small
    p.text = (s, x, y, px, o = {}) => { const me = o.ink || 'teal', font = o.small ? SMALL(px) : HEAD(px), e = Math.max(5, px * 0.055); if (o.echo && ink === o.echo) U.text(c, s, x + e, y + e, font, '#000', o.align || 'center'); if (ink === me) U.text(c, s, x, y, font, '#000', o.align || 'center'); else if (o.clear) { c.save(); c.globalCompositeOperation = 'destination-out'; U.text(c, s, x, y, font, '#000', o.align || 'center'); c.restore(); } };
    p.rays = (x, y, r0, r1, n, turn, o) => p.shape((q) => { for (let i = 0; i < n; i++) { const a = turn + (i / n) * Math.PI * 2, b = a + Math.PI / n; q.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); q.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); q.lineTo(x + Math.cos(b) * r1, y + Math.sin(b) * r1); q.lineTo(x + Math.cos(b) * r0, y + Math.sin(b) * r0); q.closePath(); } }, { over: true, ...o });
    p.star = (x, y, r, o, n = 8, inner = 0.55, turn = 0) => p.shape((q) => { for (let i = 0; i < n * 2; i++) { const a = turn + (i * Math.PI) / n, k = i % 2 ? r * inner : r; q.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } q.closePath(); }, o);
    // hand-drawn loop around something, and an arrow. u = 0..1
    p.loop = (x, y, rx, ry, u, w = 9, o = { red: 1 }) => { if (u > 0) p.line((q) => { for (let i = 0; i <= 50 * u; i++) { const a = -1.9 + i / 50 * 7, k = 1 + i * 0.0022 + Math.sin(i * 0.9) * 0.012; q.lineTo(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k); } }, w, o); };
    p.arrow = (a, m, b, u, w = 10, o = { teal: 1 }) => { if (u <= 0) return; const at = (v) => U.bend(a, m, b, v), e = at(u), f = at(Math.max(0, u - 0.08)), g = Math.atan2(e[1] - f[1], e[0] - f[0]), L = w * 3; p.line((q) => { for (let i = 0; i <= 24; i++) q.lineTo(...at(u * i / 24)); }, w, o); p.line((q) => { q.moveTo(e[0] + Math.cos(g + 2.5) * L, e[1] + Math.sin(g + 2.5) * L); q.lineTo(...e); q.lineTo(e[0] + Math.cos(g - 2.5) * L, e[1] + Math.sin(g - 2.5) * L); }, w, o); };
    // the user's photo or footage, or a transparent PNG with o.contain, printed in the three inks
    p.photo = (img, x, y, w, h, o = {}) => { if (!o.contain) p.rect(x, y, w, h, {}); if (img) c.drawImage(separate(img, w, h, o)[ink], x, y); if (!o.contain && o.line !== 0) p.line((q) => q.rect(x, y, w, h), o.line || 7); };
    return p;
  }
  const kept = new Map();
  function separate(img, w, h, o) {
    const key = [img.src, w, h, o.fx, o.fy, o.zoom, o.contain].join(); if (kept.has(key)) return kept.get(key); const s = U.canvas(w, h), x = s.getContext('2d', { willReadFrequently: true }); (o.contain ? MEDIA.contain : MEDIA.cover)(x, img, 0, 0, s.width, s.height, o);
    const d = x.getImageData(0, 0, s.width, s.height), out = {}, part = { sun: (r, g, b, k) => (Math.min(r, g) - b) * 1.25 + k * 0.1, red: (r, g, b, k) => (r - g) * 1.3 + k * 0.22, teal: (r, g, b, k) => k * 1.12 + Math.max(0, b - r) * 0.5 };
    for (const k of ORDER) { const im = new ImageData(s.width, s.height); for (let i = 0; i < im.data.length; i += 4) { const [r, g, b] = [d.data[i] / 255, d.data[i + 1] / 255, d.data[i + 2] / 255], dark = 1 - (r * 0.32 + g * 0.55 + b * 0.13); im.data[i + 3] = U.clamp(part[k](r, g, b, dark)) * d.data[i + 3]; } out[k] = U.canvas(s.width, s.height); out[k].getContext('2d').putImageData(im, 0, 0); }
    kept.set(key, out); if (kept.size > 20) kept.delete(kept.keys().next().value); return out;
  }
  return { id: 'riso', hires: false, readsPixels: true, fonts: [HEAD(120), SMALL(30)], press, INKS };
})();
