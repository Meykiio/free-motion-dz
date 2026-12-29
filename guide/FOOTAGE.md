# Editing the user's own footage

The original file is never changed. The tool cuts it, turns it into frames the video can draw, and makes its sound the voice track.

**1. Know the material**
```
node tools/footage.mjs videos/<name> raw.mp4 --list
```
Look at it: grab a few frames with ffmpeg (`-ss 3 -frames:v 1`). Where is the face? Is there room around it? Landscape or portrait? What is said? (No transcript: see "A recording without a script" in `guide/VOICE.md`.)

**2. Choose the cut.** You are the editor: keep what serves the point. Drop false starts, repeats, "euh", dead air, the walk to the camera. Never cut in a way that changes what the person means. Then one of:
```
node tools/footage.mjs videos/<name> raw.mp4 --keep 3.2-8.4,11-19.5     # your selection, in any order
node tools/footage.mjs videos/<name> raw.mp4 --auto                     # only remove silences
node tools/footage.mjs videos/<name> raw.mp4 --all --name product       # b-roll, no cuts
```
Cut in the silences that `--list` shows, about 0.1 s before the first word and after the last.

**3. Lock the timing to its sound**
Put the kept sentences in `script.txt`, then `node tools/timing.mjs videos/<name> videos/<name>/host.wav`.
Second `t` of the video is now second `t` of the clip: `MEDIA.clip('host', t)`. Lips stay in sync as long as you always use that `t`. End on the last words: set `duration` in `VIDEO` to the clip's length (printed by the tool, or `CLIPS.host.duration`) unless an end card follows.

**4. Design around the person.** The footage leads, the style supports. Mix three states and never stay in one for more than about 6 s:
- **Person full frame**: fill the frame with `MEDIA.cover(ctx, MEDIA.clip('host', t), 0, 0, W, HH, { fx, fy, zoom })`, the style's labels and marks on top.
- **Person in the style's frame** with words, numbers or drawings beside or under it: `g.photo` (glass), `b.frame` + `b.play` (collage), `w.picture` (isometric), `p.photo` (riso), `b.photo` (woodblock).
- **Full style scene** (no person) while the voice goes on: for the thing being explained, a number, a list, a product.

Rules that make it look edited by a person:
- Hide every jump cut (the tool prints their times): change state there, or change `zoom` by at least 12% (1 → 1.15).
- Keep the face clear. Nothing over eyes or mouth, no text on the face. `fx, fy` = the face's position in the source, 0 to 1.
- Punch in slowly on the important sentence (zoom 1 → 1.06 over the line), not all the time.
- Skin stays natural. `glass`, `isometric` and `collage` keep footage in its real colours. `riso` prints it in three inks and `woodblock` cuts it into flat tones (`strength` 0 to 1): lovely for short moments, tiring for a whole talking video. Tell the user before choosing it for a face.
- Captions are not added unless they ask. If they do: 2 to 5 words at a time from `TIMING`, 44 px or more, in the style's own label, always in the same place.

**Product or b-roll clips.** Same tool, `--name` for each. They have their own clock: `MEDIA.clip('product', t - T.beat('demo').start)`. The clip freezes on its last frame when it ends, so check that it is long enough. Use `--mute` unless its sound matters.
