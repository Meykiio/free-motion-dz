// Demo: an explainer in Darja. One long floor: shop, sorting centre, road, home. The camera follows one parcel.
(function () {
  TXT.dir = 'rtl';
  const T = makeTimeline(TIMING, [{ id: 'hook', from: 0 }, { id: 'pack', from: 1 }, { id: 'sort', from: 2 }, { id: 'road', from: 3 }, { id: 'door', from: 4 }, { id: 'end', from: 5 }]);
  const [p1, p2, p3, p4, p5] = ['pack', 'sort', 'road', 'door', 'end'].map((id) => T.beat(id).start), C = KIT.C, LX = 34, LY = 9, NAME = 'أمينة', turn = T.word(2, 'الولاية');
  const CAM = [[p1 - 0.5, 17, 4.5, 1, 25], [p1 + 0.5, 3.9, 4, 1.7, 74], [p2 - 0.35, 3.9, 4.2, 1.7, 77], [p2 + 0.55, 11.8, 4.4, 2.6, 62], [p3 - 0.35, 12.3, 4.4, 2.6, 64], [p3 + 0.5, 18.2, 5.4, 2, 66], [p4 - 0.3, 23, 5.4, 2, 66], [p4 + 0.5, 27.6, 4.6, 1.7, 68], [p5 - 0.3, 27.6, 4.6, 1.7, 70], [p5 + 0.7, 17, 4.5, 1, 25]];

  function draw(ctx, W, HH, t) {
    const w = KIT.world(ctx, W, HH, t, { cam: CAM, size: [LX, LY], zones: [[0.3, 0.4, 7.5, 5, '#fbdcbd'], [8.3, 0.4, 8.2, 5, '#cfe9e4'], [17, 0.4, 7, 5, '#cfe5b5'], [24.4, 0.4, 9.2, 5, '#dcedc4'], [0, 6, LX, 2.3, '#6d7f8c']], ground: (q) => { for (let x = 0.5; x < LX - 0.8; x += 1.7) q.face([[x, 7.08, 0], [x + 0.85, 7.08, 0], [x + 0.85, 7.24, 0], [x, 7.24, 0]], '#fff6dd'); } });
    const up = (d) => (t + 0.8 - d) / 0.6;
    // the shop, its counter and the seller
    w.put([1.2, 0.9, 5, 2.6], 3.3, () => { w.block(1.2, 0.9, 0, 5, 2.6, 3.1, '#f9c9a4'); w.block(1.05, 0.75, 3.1, 5.3, 2.9, 0.32, C.clay); w.sheet('left', 3.5, 1.6, 0, 1.1, 2, C.night); w.window('left', 3.5, 3.2, 0.75, 2.5, 1.2); w.awning(1.35, 3.5, 2.55, 4.7, 0.85); w.write('left', 3.5, 3.7, 2.84, 'الحانوت', 0.52, '#8c3216'); }, up(0.05));
    const packed = t > p1 + 0.05 && t < p2 + 0.05; w.put([3.2, 4.5, 2.5, 1.3], 0.8, () => { w.block(3.2, 4.5, 0, 2.5, 1.3, 0.75, C.wood); if (packed) w.parcel(4.45, 5.15, 0.75, 1.15 * U.ease.back(T.p(t, p1 + 0.05, 0.4)), T.p(t, T.word(1, 'اسمك') - 0.2) > 0.1 ? NAME : null); }, up(0.3));
    w.put([2.2, 4.6, 0.6, 0.6], 1.2, () => w.person(2.5, 4.9, C.teal), up(0.35));
    // the sorting centre: three doors, one belt
    w.put([8.8, 0.8, 7, 1.5], 3.6, () => { w.block(8.8, 0.8, 0, 7, 1.5, 3.4, '#58b5ab'); w.block(8.65, 0.65, 3.4, 7.3, 1.8, 0.3, '#2c8f86'); w.write('left', 2.3, 12.3, 2.95, 'المخزن', 0.62, '#fff'); ['وهران', 'الجزائر', 'قسنطينة'].forEach((n, i) => { const x = 9.2 + i * 2.2; w.sheet('left', 2.3, x, 0, 1.8, 1.7, C.night); for (let j = 0; j < 4; j++) w.sheet('left', 2.3, x, 0.3 + j * 0.4, 1.8, 0.05, 'rgba(255,255,255,0.14)'); w.sheet('left', 2.3, x, 1.8, 1.8, 0.6, i === 1 ? C.sun : '#fff'); w.write('left', 2.3, x + 0.9, 2.1, n, 0.4); }); }, up(0.15));
    const X = U.lerp(9.4, 12.3, U.ease.inOut(T.p(t, p2, turn - p2))), Y = U.lerp(4.15, 2.95, U.ease.inOut(T.p(t, turn - 0.1, 0.5)));
    w.put([8.8, 3.55, 7, 1.2], 0.5, () => {
      w.block(8.8, 3.55, 0, 7, 1.2, 0.5, C.night); for (let x = (t * 1.7) % 0.55; x < 7; x += 0.55) w.face([[8.8 + x, 3.6, 0.5], [8.86 + x, 3.6, 0.5], [8.86 + x, 4.7, 0.5], [8.8 + x, 4.7, 0.5]], 'rgba(255,255,255,0.35)');
      for (let i = 0; i < 4; i++) { const x = 9.3 + ((t * 1.7 + i * 1.65) % 6); if (t < p2 || t > p3 || Math.abs(x - X) > 1.05) w.block(x - 0.35, 3.8, 0.5, 0.7, 0.7, 0.55, [C.sun, C.sand, C.clay, C.sea][i]); } if (t > p2 + 0.05 && t < p3 + 0.2 && Y > 3.6) w.parcel(X, Y, 0.5, 1, NAME);
    }, up(0.25)); if (t > p2 + 0.05 && t < p3 + 0.2 && Y <= 3.6) w.put([X - 0.5, Y - 0.5, 1, 0.98], 1, () => w.parcel(X, Y, 0.35, 1, NAME));
    // the van
    const v = U.lerp(15.2, 23.6, U.ease.inOut(T.p(t, p3 + 0.1, p4 - p3 + 0.1))), y = 6.3, jig = t > p3 && t < p4 ? Math.sin(t * 34) * 0.02 : 0;
    w.put([v, y, 3.4, 1.5], 1.8, () => {
      w.block(v, y, 0.35 + jig, 2.35, 1.5, 1.7, '#fffaf0'); w.block(v + 2.35, y, 0.35 + jig, 1.05, 1.5, 1.1, C.sun); w.sheet('left', y + 1.5, v + 2.55, 0.9, 0.6, 0.45, '#7cc7d6'); w.sheet('right', v + 3.4, y + 0.15, 0.9, 1.2, 0.45, '#5fa6bd'); w.sheet('left', y + 1.5, v, 0.75, 2.35, 0.95, C.clay); w.write('left', y + 1.5, v + 1.17, 1.24, 'توصيل', 0.66, '#fff');
      for (const x of [0.65, 2.7]) w.on('left', y + 1.5, v + x, 0.36, (c) => { for (const [r, f] of [[0.38, C.ink], [0.19, '#fffaf0']]) { c.fillStyle = f; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); } c.rotate(v * 2.7); c.fillStyle = C.ink; c.fillRect(-0.17, -0.03, 0.34, 0.06); });
    }, up(0.4));
    // home: a house with a dome, the driver, Amina, the parcel
    w.put([26, 0.9, 5, 2.8], 4.4, () => { w.block(26, 0.9, 0, 5, 2.8, 4, C.wall); w.block(25.9, 0.8, 4, 5.2, 3, 0.28, C.sea); w.ball(29.4, 2.2, 4.5, 0.9, '#8fdadb'); w.sheet('left', 3.7, 27, 0, 1.3, 2, C.teal); w.on('left', 3.7, 28, 1, (c) => { c.fillStyle = C.sun; c.beginPath(); c.arc(0, 0, 0.09, 0, 7); c.fill(); }); for (const [x, z] of [[29.2, 0.8], [27.1, 2.7], [29.2, 2.7]]) w.window('left', 3.7, x, z, 1, 0.85); w.window('right', 31, 1.8, 2.7, 1, 0.85); }, up(0.5));
    if (t > p4 - 0.2) { const k = U.ease.inOut(T.p(t, p4, 0.9)), x = U.lerp(25.4, 26.7, k); w.put([x - 0.3, 5.1, 0.6, 0.6], 1.2, () => w.person(x, 5.4, C.clay, k < 1 ? t * 13 : 0)); w.put([28.1, 4.1, 0.6, 0.6], 1.2, () => w.person(28.4, 4.4, C.sun, 0, '#1d3140'), T.p(t, p4 + 0.6, 0.4)); w.put([27.35, 5.3, 0.8, 0.8], 0.6, () => w.parcel(27.75, 5.7, 0, 0.8, NAME), T.p(t, p4 + 0.95, 0.4)); }
    [[7.3, 0.9, 1, 'cypress'], [7.2, 5.1, 0.7], [17.8, 1.4, 1.2, 'palm'], [19.7, 3.4, 0.9], [21.5, 1.3, 1.1, 'cypress'], [23.2, 4, 1, 'palm'], [32.7, 1.4, 1.2, 'cypress'], [32.7, 4.7, 1]].forEach(([x, z, k, kind]) => w.put([x - 0.3, z - 0.3, 0.6, 0.6], 1.3 * k, () => w.tree(x, z, k, kind), up(0.2 + x * 0.015)));
    w.show();

    // words
    w.veil(); w.title(['كيفاش توصلك', 'الطلبية؟'], 200, 90, Math.min((t + 0.35) / 0.5, 1 - T.p(t, p1 - 0.45, 0.25)));
    [['يغلفها البائع', p1, p2], ['تتفرز في المخزن', p2, p3], ['تطلع للطريق', p3, p4], ['توصل لدارك', p4, p5]].forEach(([s, a, z], i) => { const p = Math.min(T.p(t, a, 0.45), 1 - T.p(t, z - 0.4, 0.2)); if (p > 0) { w.steps(i + 1, 4, 112, p); w.title(s, 240, 82, p); } });
    const at = (x, q, z) => w.at(x, q, z); if (t < p2 - 0.3) { const q = at(4.45, 5.15, 2.5); w.label('باسمك', q[0], q[1] - 26, 46, T.p(t, T.word(1, 'اسمك'), 0.35), { pin: true }); }
    if (t < p5 - 0.3) { const q = at(26.7, 5.4, 2.1), pay = T.word(4, 'وتخلص'); w.label('ألو؟ راني قدام الباب', q[0] + 40, q[1] - 40, 36, Math.min(T.p(t, T.word(4, 'يعيطلك'), 0.35), 1 - T.p(t, pay - 0.1, 0.12)), { pin: true }); w.label('الدفع عند الاستلام', W / 2, 1000, 54, T.p(t, pay, 0.4), { bg: C.teal }); }
    w.title(['من الحانوت', 'لباب دارك'], 200, 98, T.p(t, p5 + 0.1, 0.5)); w.label('اشرح خدمتك هكذا', W / 2, 1010, 54, T.p(t, T.at(5, 0.7), 0.4), { bg: C.clay });
  }

  function sound(k) {
    const D = PLAYER.length, notes = ['C5', 'E5', 'G5', 'A5', 'G5', 'E5', 'D5', 'E5']; k.pad(0, D, { bpm: 96, vol: 0.8, chords: [['C3', 'G3', 'E4'], ['A2', 'E3', 'C4'], ['F2', 'C3', 'A3'], ['G2', 'D3', 'B3']] });
    for (let i = 0; i * 0.3125 < D - 1.6; i++) if (i % 8 !== 7) k.note(i * 0.3125, notes[(i * 3) % 8], { wave: 'pluck', len: 0.9, vol: 0.32, pan: i % 2 ? 0.3 : -0.3, room: 0.25 });
    for (let i = 0; i < 6; i++) k.hit('knock', i * 0.08, { vol: 0.5, pitch: 0.8 + i * 0.12, pan: i * 0.2 - 0.5 }); [p1, p2, p3, p4, p5].forEach((x, i) => { k.hit('whoosh', x - 0.4, { len: 0.75, vol: 0.4 }); k.hit('pop', x + 0.05, { vol: 0.7, pitch: 1 + i * 0.1 }); });
    k.hit('rip', p1 + 0.4, { vol: 0.8 }); k.hit('stamp', T.word(1, 'اسمك'), { vol: 0.7 }); for (let x = p2; x < p3 - 0.3; x += 0.32) k.hit('knock', x, { vol: 0.2, pitch: 0.6, small: true }); k.hit('bell', turn + 0.35, { vol: 0.6 });
    k.note(p3, 62, { to: 104, glide: 0.8, len: p4 - p3 + 0.3, wave: 'reed', hold: true, vol: 0.22 }); k.hit('ring', T.word(4, 'يعيطلك'), { vol: 0.8 }); k.hit('coin', T.word(4, 'وتخلص'), { vol: 0.9 }); k.hit('right', T.at(5, 0.7), { vol: 0.9 });
  }
  window.VIDEO = { width: 720, height: 1280, hires: KIT.hires, readsPixels: KIT.readsPixels, fonts: KIT.fonts, draw, sound };
})();
