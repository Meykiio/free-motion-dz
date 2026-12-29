# Building the video

## The project
You write one file by hand: `videos/<name>/video.js`. It ends with
```js
window.VIDEO = { width, height, hires: KIT.hires, readsPixels: KIT.readsPixels, fonts: KIT.fonts,
  draw(ctx, W, HH, t) { /* the whole picture at second t */ }, sound(k) { /* all sounds */ } };
```
Fonts you use beyond the kit's go into `fonts`. `duration` is optional. Watch it live: `node tools/preview.mjs`.

**What you have:** `KIT` the style's tools (list in its `STYLE.md`). `U` maths, easing, seeded random, colour, camera keys (`engine/core.js`). `T` times. `TXT` text that is safe for Arabic: `width fit wrap num isArabic`. `MEDIA` the user's pictures and clips: `image clip cover contain`. Never edit `engine/` or a `kit.js` for one video; draw new things in `video.js` in the same material.

**Start from a finished one.** Read the `video.js` of your style's example (`styles/INDEX.md`). It shows how scenes, times, drawing and sound fit together. Take the method. The subject, the words and the layout must be the user's own.

## Time
```js
const T = makeTimeline(TIMING, [{ id: 'hook', from: 0 }, { id: 'problem', from: 1, to: 2 }]);   // script line numbers
T.beat('problem').start   T.word(2, 'price')   T.at(2, 0.5)   T.p(t, T.word(2, 'price'), 0.4)   // the last one: 0..1 over 0.4 s
```
- **When** something happens is always asked from `T`. A plain number is only for **how long** it takes. This is why a voice can arrive later and nothing breaks.
- Show a thing as its word is said, or a blink before (up to 0.2 s). Being late feels like a mistake.
- Use the whole sentence: add to the picture while the idea is explained, then let it rest until the voice moves on. The pauses are for changing scene.
- Something already moves on the first frame. The last picture stays about a second after the last word.

## Scenes
- Ask of every new line: same place, or somewhere new? Same place: let things move, grow or turn into the next idea. Somewhere new (another subject, before and after, a surprise): use the style's own scene change.
- Three to six scenes for 20 to 40 seconds. In each, something worth seeing happens every 2 or 3 seconds.
- One star per moment. The rest waits, or steps back.

## Frame sizes
| Format | W x H | Compose like this |
|---|---|---|
| 9:16 | 720 x 1280 | Stack top to bottom, subject 85 to 95% of the width. Keep the words that matter between y 150 and y 1010 (from the top), and out of the right 110 px below y 640: the apps put their buttons and captions there |
| 16:9 | 1280 x 720 | Side by side, as in the reference |
| 1:1, 4:5 | 900 x 900, 864 x 1080 | One centred idea, margins of 60 |

Never squeeze the wide reference layout into a tall frame: re-stage it. Place things from `W` and `HH` when the format may change.
**Minimum text size:** headline 64 (9:16) or 44 (16:9), any label the story needs 28, key number 120 or 64. Bigger is nearly always better on a phone. Use `TXT.fit` so nothing runs out of the frame.
Fill the frame. Empty space is fine around one strong thing, not around one small thing.

## The user's pictures
Copy files into `videos/<name>/media/`. `MEDIA.image('media/logo.png')` returns null until loaded, and the player redraws by itself: just skip drawing when null. Use the kit's own picture tool so they belong to the style. Logos: `MEDIA.contain`, untouched colours, clear space around, at the end or small in a corner. Brand colours: pass them where the kit allows (see `STYLE.md`), keep the style's own neutrals. A cut-out product needs a transparent PNG: if theirs has a background, put it in a frame instead of faking a cut-out.

## Sound
`sound(k)` places sounds at the same `T` times as the picture:
```js
k.hit('stamp', T.word(2, 'price'), { vol: 0.8, pan: -0.3, pitch: 1.2 });          // pan -1 left .. 1 right, small: true for frequent little ones
k.note(1.5, 'A4', { wave: 'pluck', len: 1, vol: 0.6 });                             // wave: sine soft hollow reed pluck. to: 'A5' glides
k.air(2, { from: 300, to: 900, len: 2, width: 0.6, vol: 0.3 });                      // wind, breath, water
k.pad(0, PLAYER.length, { bpm: 90, vol: 0.9, chords: [['D3', 'A3', 'F4'], ['G2', 'D3', 'B3']] });   // soft chords
```
Hits: `pop tick tap knock key bell right wrong thump boom stamp whoosh slide paper rip land pen roll ring coin sparkle rise dum tek pour`.
- Give a sound to what lands, turns, opens or is said to matter. Two or three big ones in the whole video.
- With a voice, pads go silent and small sounds step back by themselves. Without one, a pad or a little plucked tune keeps the video alive.
- You cannot hear it. Say so, and ask the user to listen once.

## Judge it
Look at the frames as the viewer, at phone size. Fix every "no":
1. First frame: would I stop scrolling? Do I know what it is about with the sound off?
2. Each frame: is there one clear thing to look at, big enough, in under a second?
3. Does it look like the real medium, next to `preview.jpg`? Texture, depth, shadows, finishing all there?
4. Is every word right: spelling, joined Arabic letters, right order, right language, nothing cut off, nothing overlapping?
5. Is the subject drawn so its owner would recognise it? Not a generic circle or box standing in for the real thing?
6. Does anything touch a border it should clear: text and its label, a label and the frame edge?
7. In the middle of movements and scene changes: no jumps, empty frames, or things popping out of nowhere?
8. Is every number and claim one the user gave or you checked? Nothing left over from the example?
9. Does the ending say one thing, hold long enough to read, and look good as a still?

If something is only "fine", that is the next thing to improve. Fix the weakest beat first.
