// {{NAME}}: {{STYLE}}, {{W}}x{{H}}. When things happen comes from timing.js, how they look comes from KIT (styles/{{STYLE}}/kit.js).
(function () {
  // TXT.dir = 'rtl'; // switch on for Arabic or Darja
  const T = makeTimeline(TIMING, [
    // one beat per idea, with the script lines it covers (numbers as printed by tools/timing.mjs)
    { id: 'hook', from: 0, to: 0 },
  ]);

  function draw(ctx, W, HH, t) {
    // paint the whole picture for second t
  }
  function sound(k) {
    // k.hit('pop', T.at(0), { vol: 0.8 });
  }
  window.VIDEO = { width: {{W}}, height: {{H}}, hires: KIT.hires, readsPixels: KIT.readsPixels, fonts: KIT.fonts, draw, sound };
})();
