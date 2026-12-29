# Arabic, Darja, and mixed text

The engine already draws Arabic correctly: joined letters, right to left, with an Arabic partner font for each style. These are the choices left to you.

**In code**
- Set `TXT.dir = 'rtl'` at the top of `video.js` when the video is in Arabic or Darja. Leave it out for French or English with a few Arabic words.
- Things flow the way people read: lists, steps, arrows and scene changes go right to left. `collage`, `woodblock` and the step dots do it by themselves; in `glass` let the camera's x go down; in `isometric` the floor may run either way, follow the scene. Charts keep time running left to right only if the audience reads them that way.
- To type text on, reveal it with a growing clip or whole words. Never draw letters one by one at separate positions, never add letter spacing, never curve text letter by letter.
- Arabic needs more height: line spacing 1.3 or more, and room under the baseline. Diacritics (shadda, tanwin) only where the meaning needs them.
- No italics for Arabic. Emphasis is weight, colour, size or the style's own mark (highlighter, stamp, ring).
- Measure real strings with `TXT.width`, `TXT.fit`, `TXT.wrap`. Do not guess widths from the Latin version: Arabic is often shorter and taller.
- The letter ڨ is missing from most display fonts. For the "g" sound write ق or گ, or write the word in Latin letters. For "v" ڤ is fine, for "p" پ is fine.

**Digits and units.** Algerians use 1 2 3, not ١ ٢ ٣. Thousands with a space: `TXT.num(12500)` gives 12 500. Money: `12 500 دج` in Arabic, `12 500 DA` in French. Keep a number and its unit on one line. Phone numbers as they write them: `0550 12 34 56`. Percentages, prices, dates and phone numbers inside Arabic text are kept in the right order for you.

**Darja in the script**
- Write how people talk, not translated fusha: علاش, كيفاش, بزاف, درك, برك, واش راك, ما تخسرش, جرب. Copy the user's own spelling and level. Algerian, not Moroccan, Tunisian or Egyptian.
- French words that Algerians really use stay (promo, livraison, commande, application). Write them in Latin letters on screen if that is how the audience reads them, in Arabic letters in `script.txt` if they are read aloud that way.
- Regional words: use what the user uses. If you do not know a word, ask instead of guessing.
- Mixed lines: put Latin words between Arabic ones, not at the very start, or check in a frame that the order reads right.
- You are not a native speaker. Say so once if you wrote Darja for them: "tell me any word you would not say".

**Tamazight.** Latin script (Tamaziɣt, letters like ɣ ɛ ḥ) draws correctly. Tifinagh (ⵜⴰⵎⴰⵣⵉⵖⵜ) has no bundled font: check a frame before promising it.

**Local sense.** Use the user's own facts for delivery, wilayas, cash on delivery (الدفع عند الاستلام) and opening days. Do not assume them.
