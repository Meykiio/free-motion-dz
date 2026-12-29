# Riso Print
**Feel:** loud, joyful, printed by hand. Three real inks on cream paper, a little out of line, dots you can see.
**Moves:** the dots grow until the poster is there, things pulse with the music, the next sheet is fed from below one ink after the other.
**Letters:** Archivo Black (Arabic: Rubik Black), Space Mono (IBM Plex Sans Arabic) for facts.

```js
draw: (ctx, W, HH, t) => KIT.press(ctx, W, HH, t, [{ from: 0, draw: poster }, { from: T.beat('b').start, draw: details }])
const poster = (p, t) => {                                  // draw each thing once, say how much of each ink it takes (0..1)
  p.disc(360, 800, 300, { sun: 1, line: 9 });
  p.shape((c) => { c.moveTo(...); ... }, { sun: 1, red: p.fade(0, 0, 0, 400, 0.1, 0.8), line: 10 });
  p.text('BIG', 360, 260, 200, { echo: 'red' });
};
```
- Inks mix: sun + red = orange, sun + teal = green, red + teal = near black. 0.2 to 0.6 gives a dotted tint. `line` = teal outline.
- A shape covers what is under it; `over: true` lets inks mix instead. `p.rect(x, y, w, h, inks, radius) p.disc(x, y, r, inks) p.line(path, width, inks) p.star(x, y, r, inks, points, inner, turn) p.rays(x, y, r0, r1, n, turn, inks) p.loop(x, y, rx, ry, p, width, inks) p.arrow(from, bend, to, p, width, inks) p.clip(path, fn) p.at(x, y, turn, size, fn)`.
- `p.text(s, x, y, px, { ink, echo, clear, small, align })`. On a red or dark tint use `clear: true`.
- `p.photo(img, x, y, w, h, { fx, fy, zoom, contain })` separates a picture into the inks. Beautiful for food, clothes, streets. Tell the user that colours change.
- Options of `press`: `{ inks: { red: [r, g, b] }, top(p, t), intro: false }`. Swap one ink for the brand's colour, not all three.
- Outline what matters (8 to 11), leave paper showing, no thin grey details. Text under 28 px falls apart into dots.
- `Math.random` and `ctx` are not for you here: draw only with `p`.
- Sounds that fit: `roll stamp dum tek`, plucked `note`s. A rhythm at 120 bpm and things that pulse on it.
