# Paper Collage
**Feel:** warm, human, a bit cheeky. A table where someone cut, tore, taped and marked paper to make a point.
**Moves:** paper lands by hand in small steps, the highlighter sweeps, a fat pen circles. Scenes change when a new torn sheet slides over the old one.
**Letters:** Anton (Arabic: Lalezar) on strips, Oswald (Changa) for labels, Libre Baskerville (Amiri) for newspaper.

```js
draw: (ctx, W, HH, t) => KIT.table(ctx, W, HH, t).pages([{ from: 0, draw: one }, { from: T.beat('b').start - 0.2, draw: two }])
const one = (b, t) => {                                    // (0, 0) is the middle: x -360..360, y -640..640 in 9:16
  b.paper(); b.shape(200, -400, 500, 600, b.C.brick, { torn: 'lb', rot: 0.05 });        // big colours at the back first
  const s = b.strip('BIG WORDS', { px: 110, mark: 'WORDS' });
  b.put(s, 0, -430, { rot: -0.03, at: T.at(0), from: 'left', on: () => b.shine(s, T.p(t, T.at(0) + 0.4)) });
};
```
- `b.put(piece, x, y, { rot, k, at, from, on })`: `at` = second it lands (leave out: already there), `from` = `left right up down` or from above. `on` draws live things on the piece.
- Pieces: `b.strip(text, { px, bg, fg, font: 'label' | 'serif', torn, mark })`, `b.photo(key, img, w, h, { look: 'press' | 'colour' })` (null while loading, `put` accepts that), `b.framed(key, w, h, canvas)`, `b.cutting({ name, head: [], line, mark })`, and your own: `b.keep('jar', () => b.piece(w, h, (c) => { ... }))`, painted once around (0, 0).
- Inside a piece: `b.sheet(c, b.outline(w, h, 'tb', seed), colour, { torn, lift })` lays paper. `b.press(w, h, (c, w, h) => ...)` turns your drawing in `b.grey(0..1)` into a press photo.
- Live: `b.shine b.tape(x, y, w, rot) b.pen(points, p, width, colour) b.around(x, y, rx, ry) b.curve(a, m, z) b.arrow`. Footage: `b.put(b.frame(560, 600), 0, 0, { on: () => b.play(MEDIA.clip('host', t), 560, 600) })`.
- Fill the table: two or three big colours, one hero picture or prop, tape, overlaps, things leaving the frame. One strip on bare paper is unfinished.
- One highlight per scene. Invented newspaper names only, and never pass an invented cutting off as a source.
- Sounds that fit: `land slide pen rip stamp paper`.
