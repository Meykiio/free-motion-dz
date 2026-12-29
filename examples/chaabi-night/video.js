// Demo: an event poster that moves, in Darja. Each object is drawn once and takes some of each ink: sun, red, teal.
(function () {
  TXT.dir = 'rtl';
  const T = makeTimeline(TIMING, [{ id: 'hook', from: 0 }, { id: 'band', from: 1 }, { id: 'when', from: 2 }]), band = T.beat('band').start, night = T.beat('when').start;
  const beat = (t) => Math.exp(-((t * 2) % 1) * 5); // a pulse at 120 bpm, shared with the sound

  function mandole(p, x, y, k, turn, t) {
    p.at(x, y, turn, k, () => {
      p.rect(-21, -432, 42, 300, { red: 0.85, teal: 0.35, line: 8 }, 6); p.shape((c) => { c.moveTo(-27, -430); c.lineTo(-33, -524); c.quadraticCurveTo(0, -552, 33, -524); c.lineTo(27, -430); c.closePath(); }, { red: 1, line: 8 }); for (let i = 0; i < 8; i++) p.disc(i % 2 ? 42 : -42, -514 + (i >> 1) * 24, 9, { teal: 1 });
      p.shape((c) => { c.moveTo(0, -176); c.bezierCurveTo(84, -150, 158, -52, 154, 52); c.bezierCurveTo(150, 158, 70, 206, 0, 206); c.bezierCurveTo(-70, 206, -150, 158, -154, 52); c.bezierCurveTo(-158, -52, -84, -150, 0, -176); }, { sun: 1, red: p.fade(-120, -140, 140, 190, 0.08, 0.72), line: 11 });
      p.disc(0, 6, 58, { sun: 0.3, line: 5 }); p.disc(0, 6, 45, { teal: 1 }); p.rect(-64, 120, 128, 17, { teal: 1 }, 4); for (let i = 0; i < 8; i++) p.line((c) => { c.moveTo(-21, -404 + i * 33); c.lineTo(21, -404 + i * 33); }, 4);
      for (let i = -1.5; i < 2; i++) p.line((c) => { c.moveTo(i * 9, -428); c.quadraticCurveTo(i * 13 + Math.sin(t * 70 + i) * 4 * beat(t), -140, i * 17, 122); }, 2.6);
    });
  }
  function banjo(p, x, y, k, turn) {
    p.at(x, y, turn, k, () => {
      p.rect(-17, -404, 34, 290, { teal: 0.75, line: 7 }, 5); p.shape((c) => { c.moveTo(-20, -400); c.lineTo(-32, -474); c.lineTo(32, -474); c.lineTo(20, -400); c.closePath(); }, { sun: 1, line: 7 }); p.disc(0, 0, 130, { red: 1, line: 11 }); for (let i = 0; i < 14; i++) p.at(0, 0, i / 14 * 6.2832, 1, () => p.rect(107, -6, 20, 12, { sun: 1, line: 3 }, 3));
      p.disc(0, 0, 97, { sun: p.fade(-70, -70, 80, 80, 0, 0.5), line: 6 }); p.rect(-38, 40, 76, 12, { teal: 1 }, 3); for (let i = -1.5; i < 2; i++) p.line((c) => { c.moveTo(i * 7, -398); c.lineTo(i * 15, 44); }, 2.4);
    });
  }
  function darbuka(p, x, y, k, turn) {
    p.at(x, y, turn, k, () => {
      const body = (c) => { c.moveTo(-116, -118); c.bezierCurveTo(-116, -6, -44, 26, -44, 84); c.bezierCurveTo(-44, 130, -70, 160, -88, 192); c.lineTo(88, 192); c.bezierCurveTo(70, 160, 44, 130, 44, 84); c.bezierCurveTo(44, 26, 116, -6, 116, -118); c.closePath(); };
      p.shape(body, { red: p.fade(-110, 0, 110, 0, 0.55, 1), sun: 0.5, line: 11 }); p.clip(body, () => { for (let i = -3; i <= 3; i++) p.star(i * 38, -46, 21, { sun: 1, line: 3 }, 4, 0.42); p.rect(-130, 138, 260, 14, { teal: 1 }); }); p.shape((c) => c.ellipse(0, -120, 121, 35, 0, 0, 7), { sun: 0.22, line: 11 });
    });
  }
  // the neighbourhood at night: terraces, a dome, arches, lit windows
  function houma(p, t) {
    [[-20, 155, 235], [125, 125, 350], [240, 150, 215], [380, 130, 320], [500, 115, 200], [605, 150, 285]].forEach(([x, w, h], i) => {
      const y = 1130 - h, arch = (a, b, s) => (c) => { c.moveTo(a, b + s * 1.7); c.lineTo(a, b + s * 0.5); c.arc(a + s / 2, b + s * 0.5, s / 2, Math.PI, 0); c.lineTo(a + s, b + s * 1.7); c.closePath(); };
      if (i === 1 || i === 3) p.shape((c) => { c.arc(x + w / 2, y + 4, w * 0.36, Math.PI, 0); c.closePath(); }, { red: 1, line: 8 }); p.rect(x, y, w, h + 200, { teal: p.fade(0, y, 0, 1300, 0.04, 0.6), red: i % 2 ? 0.14 : 0, line: 8 }); if (i % 2 === 0) p.rect(x - 7, y - 16, w + 14, 22, { sun: 0.5, line: 7 });
      for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) { const a = x + 26 + q * (w - 84), b = y + 42 + r * 88; if (b < 1130) p.shape(arch(a, b, 32), U.rng(`w${i}${r}${q}`)() < 0.62 ? { sun: 1, red: 0.12, line: 5 } : { teal: 0.85 }); }
    });
  }
  const lamps = (p, y, t) => { const Y = (u) => y + 74 * Math.sin(u * Math.PI); p.line((c) => { for (let i = 0; i <= 24; i++) c.lineTo(i * 30, Y(i / 24)); }, 5); for (let i = 1; i < 10; i++) p.disc(i * 72, Y(i / 10) + 24, 17 + (i % 2) * beat(t) * 5, i % 2 ? { red: 1, line: 5 } : { sun: 1, line: 5 }); };

  const poster = (p, t) => { const b = beat(t); p.rays(360, 850, 0, 1000, 17, t * 0.1, { red: 0.9 }); p.rect(-60, -80, 840, 510, {}); p.disc(360, 850, 318 + b * 14, { sun: p.fade(100, 560, 600, 1150, 0.45, 1), line: 9 }); mandole(p, 330, 960 - b * 10, 0.97, 0.38 + Math.sin(t * 6.283) * 0.02, t); p.text('الشعبي', 350, 255, 205, { echo: 'red' }); p.text('يرجع للحومة', 360, 385, 88); };
  const trio = (p, t) => [['المندول', 'المندول', 0], ['البانجو', 'البانجو', 1], ['والدربوكة', 'الدربوكة', 2]].forEach(([w, s, i]) => {
    const u = U.clamp((t - T.word(1, w) + 0.15) / 0.35), k = U.ease.back(u), y = i * 427; if (u <= 0) return; p.shape((c) => c.rect(i === 1 ? 760 - 800 * k : -40, y + 4, 800 * k, 419), [{ sun: 1 }, { teal: 0.32 }, { red: 0.42, sun: 0.35 }][i]);
    if (i === 0) mandole(p, 212, 262, 0.63 * k, 1.13, t); if (i === 1) banjo(p, 508, 720, 0.9 * k, -0.8 + Math.sin(t * 6.283) * 0.03); if (i === 2) darbuka(p, 196, 1062 - beat(t) * 9, 0.95 * k, 0.1); if (u > 0.5) p.text(s, i === 1 ? 196 : 520, y + [352, 372, 246][i], 88, { clear: i === 2 });
  });
  const invite = (p, t) => {
    p.rect(-40, -40, 800, 1360, { teal: p.fade(0, 0, 0, 940, 0.78, 0.05) }); p.shape((c) => { c.arc(575, 705, 80, -1.75, 2.1); c.quadraticCurveTo(622, 712, 561, 626); c.closePath(); }, { sun: 1 }); houma(p, t); lamps(p, 60, t);
    p.rect(56, 160, 608, 420, { sun: 1, line: 11 }, 34); p.text('20:00', 352, 356, 194, { echo: 'red' }); p.text('الخميس، ساحة الحومة', 360, 460, 48); const k = U.ease.back(T.p(t, T.at(3), 0.4)); if (k > 0) p.at(360, 572, -0.045, k, () => { p.rect(-232, -54, 464, 108, { red: 1, line: 9 }, 10); p.text('والأتاي علينا', 0, 21, 62); });
  };

  function sound(k) {
    const D = PLAYER.length - 1.1; for (let i = 0; i * 2 < D; i++) [[0, 'dum', 1], [0.25, 'tek', 0.5], [0.5, 'tek', 0.8], [0.75, 'tek', 0.4], [1, 'dum', 0.9], [1.25, 'dum', 0.55], [1.5, 'tek', 0.9], [1.75, 'tek', 0.5]].forEach(([d, n, v]) => i * 2 + d < D && k.hit(n, i * 2 + d, { vol: v * 0.8, pan: n === 'tek' ? 0.25 : 0 }));
    const tune = ['A4', 'Bb4', 'C#5', 'D5', 'E5', 'D5', 'C#5', 'Bb4', 'A4', 'A4', 'G4', 'A4', 'Bb4', 'C#5', 'Bb4', 'A4']; for (let i = 0; i * 0.25 < D; i++) if (i % 8 !== 6) k.note(i * 0.25, tune[i % 16], { wave: 'pluck', len: 0.8, vol: i % 4 ? 0.85 : 1.15, dark: 0.25, pan: -0.25, room: 0.1 });
    for (let i = 0; i < D; i += 1) k.note(i, i % 4 < 2 ? 'A2' : 'D3', { wave: 'pluck', len: 1, vol: 0.9, dark: 0.7 }); ['A3', 'E4', 'A4', 'C#5'].forEach((n, i) => k.note(D + i * 0.03, n, { wave: 'pluck', len: 1.1, vol: 0.9 })); k.hit('dum', D, { vol: 1.2 });
    for (const c of [band, night]) k.hit('roll', c - 0.35, { len: 0.75, vol: 0.7 }); k.hit('stamp', T.at(3) + 0.1, { vol: 1 });
  }
  window.VIDEO = { width: 720, height: 1280, hires: KIT.hires, readsPixels: KIT.readsPixels, fonts: KIT.fonts, sound, draw: (ctx, W, HH, t) => KIT.press(ctx, W, HH, t, [{ from: 0, draw: poster }, { from: band, draw: trio }, { from: night, draw: invite }]) };
})();
