# No computer to run things on (a chat, often on a phone)

The user still gets their video: **one small HTML file** that plays it, with sound, full of their content. Say early and simply what is different: "Here I can make the video as a page that plays in your browser. To get an MP4, open Claude Code on a computer with the same link, or record your screen."

1. **Look for a sandbox first.** If you can run code, try `git clone https://github.com/Meykiio/free-motion-dz` and `node tools/doctor.mjs`. Ready: follow `START.md` normally. No Chrome: do everything except `render.mjs` and deliver `node tools/bundle.mjs videos/<name>`.
2. **No sandbox:** read these pages, they are short: `https://raw.githubusercontent.com/Meykiio/free-motion-dz/main/START.md`, `https://raw.githubusercontent.com/Meykiio/free-motion-dz/main/styles/INDEX.md`, `https://raw.githubusercontent.com/Meykiio/free-motion-dz/main/guide/BUILD.md`, then for the chosen style `https://raw.githubusercontent.com/Meykiio/free-motion-dz/main/styles/<id>/STYLE.md`, `https://raw.githubusercontent.com/Meykiio/free-motion-dz/main/styles/<id>/kit.js` and its example's `video.js` (`https://raw.githubusercontent.com/Meykiio/free-motion-dz/main/examples/app-orders/video.js` for `glass`, and so on).
   A page may come back shortened or summarised. Ask for the exact text again, in parts if needed; `kit.js` is the one you need word for word.
3. **Cannot open any link?** Ask the user to paste the text of `https://raw.githubusercontent.com/Meykiio/free-motion-dz/main/START.md`. Do not pretend you read the repo, and do not rebuild its tools from imagination.
4. Ask the questions of `START.md`, step 2. Then work out the times yourself: about 2.3 words a second, 0.3 s between lines, 0.6 s between scenes.
5. Deliver this file. The tools load by themselves from the repo, so you write only the two parts in the middle:
```html
<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>My video</title>
<link rel="stylesheet" crossorigin href="https://cdn.jsdelivr.net/gh/Meykiio/free-motion-dz@1/engine/fonts/fonts.css"></head><body>
<script src="https://cdn.jsdelivr.net/gh/Meykiio/free-motion-dz@1/engine/core.js"></script><script src="https://cdn.jsdelivr.net/gh/Meykiio/free-motion-dz@1/engine/sound.js"></script><script src="https://cdn.jsdelivr.net/gh/Meykiio/free-motion-dz@1/engine/text.js"></script>
<script src="https://cdn.jsdelivr.net/gh/Meykiio/free-motion-dz@1/engine/timeline.js"></script><script src="https://cdn.jsdelivr.net/gh/Meykiio/free-motion-dz@1/engine/media.js"></script><script src="https://cdn.jsdelivr.net/gh/Meykiio/free-motion-dz@1/styles/STYLE_ID/kit.js"></script>
<script>window.TIMING = { mode: 'estimate', voice: null, duration: 6.2, lines: [
  { text: 'First sentence', start: 0.3, end: 1.4, words: [{ w: 'First', s: 0.3, e: 0.8 }, { w: 'sentence', s: 0.8, e: 1.4 }] } ] };</script>
<script>/* the whole of video.js */</script>
<script src="https://cdn.jsdelivr.net/gh/Meykiio/free-motion-dz@1/engine/player.js"></script></body></html>
```
   Pictures: put them in the file as data, `window.BUNDLE = { 'media/logo.png': 'data:image/png;base64,...' }`, before `media.js`.
6. It needs internet to open. If you show it as an artifact and it stays empty, the artifact blocks outside files: give it as a file to download and open in Chrome.
7. There is no `captions.srt` here: if they want to record a voice, put the lines with their times in your message.
8. You may not see the result. Say so, and ask for a screenshot of anything that looks wrong. The "Load voiceover" button plays their own recording over it.
