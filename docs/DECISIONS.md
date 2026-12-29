# Decisions
- **Rewritten from scratch (2026-12-29).** The first version was built on third-party style code without a clear licence. Engine, sounds, styles and guides are now our own, checked by comparing runs of tokens with the old files.
- **Kits, not pasted prompts.** Claude loads drawing tools from files instead of retyping them: fewer tokens, and textures cannot be simplified on the way.
- **Sound is computed, not scheduled.** One function mixes the score into samples, so preview and MP4 are identical.
- **Riso: draw once, name the inks.** The press separates the plates. Drawing three times per frame was the main source of mistakes.
- **Drive the installed Chrome directly, no puppeteer.** Nothing to install or break for a beginner.
- **Arabic partner fonts under the Latin family name** (`unicode-range`). Every existing drawing function gets correct Arabic with no change.
- **Timing is data (`timing.js`).** Voice alignment uses pauses plus the known script, because speech recognition is weak on Darja.
- **Only riso works pixel by pixel** (at 720, enlarged to 1080). The others draw sharp at the final size.
- **Footage becomes JPEG frames.** Exact, repeatable frames, at the price of disk space (about 3 to 6 MB per second).
