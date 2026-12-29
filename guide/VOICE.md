# Voice

`tools/timing.mjs` turns a voice into `timing.js`. All animation reads from it, so a new voice never means new scenes.

**A recording, and the script it was read from** (the normal case, any language, Darja included)
```
node tools/timing.mjs videos/<name> path/to/voice.mp3
```
It listens for the pauses and fits the known lines to them, so it does not need to understand the language. Read what it prints: each line with its start and end. If it prints `CHECK`, the reading probably differs from the script: ask the user what they changed, correct `script.txt`, run again. Word times inside a line are estimates (usually within 0.2 s): put the most important hits on the start of a line.

**A recording without a script.** Someone has to write down what is said. In this order:
1. Ask the user to paste it, or an SRT from CapCut or any caption app. Fastest and most accurate for Darja.
2. A local transcriber if one is installed (`whisper`, `faster-whisper`, or an ffmpeg with the `whisper` filter). Models are large downloads: ask first, say the size. Transcription of Darja makes mistakes, so show the user the text and correct it.
Then use the text as `script.txt`, or pass the file: `--srt captions.srt` (also accepts Whisper JSON with word times, the most exact option).

**No recording yet.** Run it without a file. Lengths are estimated at a natural pace. Design as usual, deliver, and give them `captions.srt` to read from.

**When the voice arrives later**
1. Run the command with the file. `video.js` stays untouched.
2. `--check` and `--sheet` again: a line may now be much shorter or longer. Fix only animations that no longer fit, by making them relative to the line, not by adding numbers.
3. Export. The voice is mixed on top and the effects duck under it by themselves.

**No voice at all.** Effects play at full level, and add a soft pad or a small plucked tune (`guide/BUILD.md`, Sound). If they send their own music: `--music file.mp3`. Remind them once that they need the right to use it. Trending sounds are better added inside TikTok or Instagram.

**A bad recording** (noise, echo, very quiet): the level is evened out automatically, noise is not. Say it honestly and suggest recording again under a blanket or in a car, phone 20 cm away. That beats any repair.

Do not clone or imitate anyone's voice.
