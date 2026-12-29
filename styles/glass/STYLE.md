# Frosted Glass
**Feel:** premium, calm, modern. Thick clear panels float over a slow river of colour; fine light strings behind them show that the glass really bends what is behind.
**Moves:** the camera glides from board to board, panels swing up, messages pop, bars grow, light runs along a curve to the next board.
**Letters:** Inter 800, Arabic in Cairo. White, with one word in the accent colour.

```js
const g = KIT.stage(ctx, W, HH, t, { cam: [[t1, 360, 640, 1], [t1 + 0.9, 1240, 640, 1]], palette: ['#12b5a6', '#2f6bff', '#ff6256'] }); // cam: [second, centre x, centre y, zoom]
g.world(() => {                                              // board n sits 880 further along x (go down instead of up for Arabic)
  g.title(['line one', 'line two'], 360, 240, 72, T.p(t, a), { mark: 'one' });
  g.panel(50, 420, 620, 600, T.p(t, a), () => { /* contents, in the same coordinates */ });
});
g.top(50, 965, 620, 150, T.p(t, end), () => g.title('...', 360, 1068, 84)); // glass over the finished picture
```
- `g.tile(x, y, w, h, r, colour)` rows and bubbles. `g.text(s, x, y, px, { weight, align, col })`. `g.pill(s, x, y, px, colour, p)`. `g.disc(x, y, r, colour, letter)`. `g.bars(x, y, w, h, [0..1], labels, p, colour)`. `g.beam(from, bend, to, p, c1, c2)`. `g.photo(img, x, y, w, h, { contain, fx, fy, zoom })`. `g.glass(x, y, w, h, r)` without the entrance. Colours in `KIT.C`.
- `palette`: 3 to 5 colours, a brand's own work well. `base` = the dark one between them.
- A panel needs a real little interface inside: rows, a chart, a product picture. One lonely word on a panel is unfinished.
- Keep a third of the frame free of glass, or the depth is lost. Keep words off the brightest spots.
- Sounds that fit: `tap pop bell whoosh right sparkle`, a soft `pad`.
