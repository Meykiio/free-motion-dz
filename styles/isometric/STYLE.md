# Little World
**Feel:** friendly and clear. A sunny miniature on a floating slab: clay, sun yellow, teal, cream. Clouds drift under it.
**Moves:** the camera dives in and travels along one floor, buildings rise, people walk, belts and vans run. Follow one thing from start to end.
**Letters:** Inter 800, Arabic in Cairo, dark ink on a sky veil at the top.

```js
const w = KIT.world(ctx, W, HH, t, { cam: [[t1, 17, 4.5, 1, 25], [t1 + 1, 4, 4, 1.7, 74]], size: [34, 9], zones: [[x, y, w, d, '#cfe9e4']], ground(w) {} }); // cam: [second, x, y, z, pixels per unit]
w.put([2, 1, 5, 2.6], 3.3, () => { w.block(2, 1, 0, 5, 2.6, 3.1, KIT.C.wall); w.window('left', 3.6, 3, 1); }, T.p(t, a));  // footprint [x, y, width, depth], height, drawing, growth
w.show();                                                  // sky, slab, shadows, then everything back to front
w.veil(); w.title('...', 240, 82, T.p(t, a)); w.label('...', ...w.at(4, 5, 2.5), 46, T.p(t, b), { pin: true });
```
- `x` runs down-right, `y` down-left, `z` up. You see the `'left'` wall (at `y + depth`) and the `'right'` wall (at `x + width`).
- Solids: `w.block(x, y, z, a, b, h, colour)`, `w.can(x, y, z, r, h, colour, topRadius)`, `w.ball`, `w.face(points, fill)`. On walls: `w.sheet(side, d, u, z, a, h, fill)`, `w.window`, `w.awning`, `w.write(side, d, u, z, text, size, colour)`, `w.picture(side, d, u, z, a, h, img)`, `w.on(side, d, u, z, c => ...)` for anything flat.
- Props: `w.tree(x, y, size, 'round' | 'palm' | 'cypress')`, `w.person(x, y, colour, step)`, `w.parcel(x, y, z, size, name)`. Words: `w.title w.label w.steps(n, total, y, p) w.path(a, bend, b, p)`.
- Draw things inside one `put` if they stand on each other. Different `put` footprints must not overlap.
- Camera `z` is the height it looks at: 0 to 3. More `z` moves the scene down in the frame and leaves room for a title.
- A wheel or a round sign: `w.on(side, d, u, z, (c) => { c.arc(0, 0, r, 0, 7); c.fill(); })`. For a thick one, draw two a little apart.
- 9:16 is narrow: come close (60 to 80 pixels per unit) on one place at a time, wide shots only to open and close.
- Build the user's real thing from several solids, so its owner recognises it. No anonymous boxes.
- Sounds that fit: `knock pop bell coin ring roll`, plucked `note`s.
