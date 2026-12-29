// Demo: an app promo in French. Three glass boards side by side; the camera glides from the messages, to the order list, to the sales.
(function () {
  const T = makeTimeline(TIMING, [{ id: 'hook', from: 0, to: 1 }, { id: 'board', from: 2, to: 3 }, { id: 'sales', from: 4 }, { id: 'end', from: 5 }]);
  const b = T.beat('board').start, s = T.beat('sales').start, e = T.beat('end').start, C = KIT.C, STEP = 880, X = (n) => 360 + STEP * n;
  const MSG = [['S', 'Salam, prix svp ?', C.blue], ['N', 'Vous avez du L ?', C.coral], ['K', 'Livraison Oran ?', C.teal], ['R', 'Toujours dispo ??', C.amber], ['K', 'Allô ?', C.teal]], when = (i) => i * 0.55 - 0.3;
  const ROWS = [['Amina', 'Robe lin, taille M', 'Livrée', '#12a87c'], ['Yacine', 'Baskets, 42', 'En route', C.blue], ['Lina', 'Sac cuir', 'Payée', '#e08a12'], ['Sofiane', 'Veste, taille L', 'Nouvelle', C.coral]];
  const WEEK = [18, 24, 22, 37, 49, 61, 84];

  function draw(ctx, W, HH, t) {
    const g = KIT.stage(ctx, W, HH, t, { cam: [[b - 0.5, X(0), 640, 1.015], [b + 0.35, X(1), 640, 1], [s - 0.5, X(1), 640, 1.015], [s + 0.35, X(2), 640, 1]] });
    g.world(() => {
      // 1. the messages pile up
      g.title(['Tu réponds', 'encore à la main ?'], X(0), 240, 72, (t + 0.4) / 0.6, { mark: 'à la main' });
      g.panel(50, 420, 620, 600, 1, () => {
        const n = MSG.reduce((a, m, i) => a + U.ease.out(U.clamp((t - when(i)) / 0.3)), 0), up = Math.max(0, n - 5) * 108;
        MSG.forEach(([who, m, col], i) => { const k = U.clamp((t - when(i)) / 0.3); if (k <= 0) return; const y = 452 + i * 110 - up; ctx.save(); ctx.globalAlpha = k; ctx.translate(90, y + 44); const z = U.ease.back(k); ctx.scale(z, z); g.disc(34, 0, 34, col, who); ctx.font = '600 35px "Inter"'; g.tile(84, -40, ctx.measureText(m).width + 56, 80, 28, 'rgba(255,255,255,0.24)'); g.text(m, 112, 12, 35); ctx.restore(); });
      });
      const c = Math.round(U.lerp(5, 47, U.ease.inOut(T.p(t, T.at(0, 0.6), 2.6)))), k = T.p(t, T.at(0, 0.1), 0.35); if (k > 0) g.pill(String(c), 640, 422, 56, C.red, k);
      g.beam([690, 720], [X(0) + 440, 600], [STEP + 44, 720], T.p(t, b - 0.35, 0.6), C.coral, C.amber);
      // 2. one board
      g.title('Un seul tableau', X(1), 220, 78, T.p(t, b, 0.6), { mark: 'seul' });
      g.panel(STEP + 50, 300, 620, 720, T.p(t, b - 0.1, 0.6), () => {
        g.text('Commandes', STEP + 90, 378, 46, { weight: 800 }); g.text("Aujourd'hui", STEP + 630, 376, 28, { align: 'right', col: 'rgba(255,255,255,0.8)' });
        ROWS.forEach(([n, d, st, col], i) => { const q = U.ease.out(T.p(t, b + 0.3 + i * 0.15, 0.45)); if (q <= 0) return; const y = 414 + i * 146, x = STEP + 76; ctx.save(); ctx.globalAlpha *= q; ctx.translate(0, (1 - q) * 50); g.tile(x, y, 568, 128, 28); g.disc(x + 62, y + 64, 36, col, n[0]); g.text(n, x + 118, y + 58, 37, { weight: 800 }); g.text(d, x + 118, y + 98, 28, { weight: 400 }); g.pill(st, x + 468, y + 64, 28, col, T.p(t, T.word(3, 'statut') - 0.75 + i * 0.22, 0.35)); ctx.restore(); });
      });
      g.beam([STEP + 690, 720], [X(1) + 440, 600], [STEP * 2 + 44, 720], T.p(t, s - 0.35, 0.6), C.sky, C.mint);
      // 3. the sales climb
      g.title(['Tes ventes', 'grimpent'], X(2), 190, 82, T.p(t, s, 0.6), { mark: 'grimpent', accent: C.mint });
      g.panel(STEP * 2 + 50, 370, 620, 560, T.p(t, s - 0.1, 0.6), () => {
        const x = STEP * 2 + 92, u = T.p(t, s + 0.3, 2), v = Math.round(U.lerp(18, 84, U.ease.inOut(u))); g.text(String(v), x, 512, 128, { weight: 800, col: C.mint }); ctx.font = '800 128px "Inter"'; const vw = ctx.measureText(String(v)).width; g.text('ventes', x + vw + 22, 470, 34); g.text('vendredi', x + vw + 22, 510, 30, { weight: 400 });
        g.bars(x - 12, 556, 560, 296, WEEK.map((a) => a / 84), ['S', 'D', 'L', 'M', 'M', 'J', 'V'], u);
      });
    });
    g.top(50, 965, 620, 150, T.p(t, e, 0.6), () => g.title('Ton app ici', 360, 1068, 84, 1, { mark: 'Ton app' }));
  }

  function sound(k) {
    k.pad(0, PLAYER.length, { bpm: 88, vol: 1.1, chords: [['D3', 'A3', 'F4'], ['Bb2', 'F3', 'D4'], ['F3', 'C4', 'A4'], ['C3', 'G3', 'E4']] });
    MSG.forEach((m, i) => k.hit('pop', Math.max(0, when(i)), { vol: 0.7, pan: -0.25, pitch: 1 + i * 0.09 })); for (let i = 0; i < 14; i++) k.hit('tick', T.at(0, 0.6) + 0.35 + i * 0.14, { vol: 0.35, pan: 0.4, small: true });
    k.hit('wrong', T.word(1, 'toujours'), { vol: 0.5 }); for (const x of [b, s]) k.hit('whoosh', x - 0.45, { len: 0.8, vol: 0.55 });
    ROWS.forEach((r, i) => { k.hit('tap', b + 0.4 + i * 0.15, { vol: 0.5, small: true }); k.hit('bell', T.word(3, 'statut') - 0.7 + i * 0.22, { vol: 0.35, pitch: [1, 1.125, 1.25, 1.5][i] }); });
    WEEK.forEach((a, i) => k.hit('tap', s + 0.36 + i * 0.27, { vol: 0.7, pitch: 0.6 + a / 100 })); k.hit('right', s + 2.25, { vol: 0.9 }); k.hit('boom', e + 0.05, { vol: 0.6 }); k.hit('sparkle', e + 0.25, { vol: 0.9 });
  }
  window.VIDEO = { width: 720, height: 1280, hires: KIT.hires, readsPixels: KIT.readsPixels, fonts: KIT.fonts, draw, sound };
})();
