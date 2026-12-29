# Woodblock
**Feel:** precious, slow, a story someone carved. Flat colours with dark outlines, wood grain, scooped name plates, eight-pointed star stamps.
**Moves:** one long print unrolls right to left, the way Arabic reads; carved star posts part the scenes. Water rolls, steam rises, stamps press down.
**Letters:** Noto Serif bold, Arabic in Amiri Bold.

```js
KIT.print(ctx, W, HH, t, { keys: [[0, 0], [t1 - 0.5, 0], [t1 + 0.4, 1]], panels: [first, second], sky: ['#8fb2ad', '#f0dcb0', '#f0cf9d'] }); // keys: [second, panel in view]
const first = (b, x) => {                                    // the panel runs from x to x + b.W
  b.sun(x + 500, 600, 150); b.hills(x - 40, b.W + 80, 1000, [[0.3, 210], [0.7, 60], [1, 150]], '#f0c27c', '#cf8440');
  b.cut((q) => { q.moveTo(x + 100, 900); ... }, b.grade(700, 900, b.C.blue, b.C.deep));   // colour plus carved outline: use it for every object
  b.plaque('...', x + 360, 185, 120, T.p(b.t, a));
};
```
- Nature: `b.sea(y, x0, x1) b.wave(x, y, w, h) b.cloud b.sun b.hills(x, w, y, [[0..1, height]], top, foot)`. Marks: `b.stamp('ok' | 'no' | '3', x, y, size, p) b.thread(a, bend, z, p) b.ring b.line(path, width, colour)`. `b.photo(img, x, y, w, h, { strength })`.
- `b.c` is the drawing context, `b.t` the time, `b.C` the palette. Stay in the palette. Flat shapes: no glow, no blur, no soft shadows.
- Draw Algeria when the story is Algerian: dunes, Djurdjura, the Casbah, palms, zellige, a brass tray.
- Few, large things. Name plates stay short: one to three words.
- `ltr: true` travels left to right for French and English stories.
- Sounds that fit: `paper stamp pour bell`, wind made with `k.air`, slow plucked `note`s.
