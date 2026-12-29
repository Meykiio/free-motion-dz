# Writing the script

One idea per video. If they give five, pick the strongest and offer the rest as next videos.

**The first 2 seconds decide.** Open on the viewer's problem, a surprising true fact, a question they already ask themselves, or the result. Never open with "hello", the brand name, or "in this video". The first frame must already be interesting with the sound off, because it is also the cover.

| Type | Shape that works |
|---|---|
| Explain | Question or surprise → the usual belief → what really happens, one step at a time → the one line to remember |
| Promote | The viewer's problem, said the way they say it → what it costs them → the product solving it, shown → proof or detail that is true → price or offer if given → one action |
| Tell a story | Start at the tense moment → who and where → what went wrong → the turn → what it means |
| Announce | What and why you care → the details that matter (date, place, price) → what to do now |
| Own footage | Their best sentence first → the rest in order → stop when the point is made |

**Craft**
- Written to be said aloud. Short sentences, 4 to 12 words. One line of `script.txt` = one breath. Read it in your head at speaking pace.
- Concrete beats abstract: "93 degrees", "two minutes", "one kilo", not "optimal", "quickly", "high quality".
- Cut every line that could be in a competitor's video. Cut adjectives before facts.
- Each line must have something to **show**. If you cannot picture it, rewrite it.
- End on the takeaway or the action, one only: call, message, visit, order, follow. Not three.
- Facts: check anything you add from your own knowledge at a real source. If you cannot check it, leave it out or list it as an assumption with the storyboard.
- Their script "as it is" means as it is: fix only typing mistakes, and tell them. If it is too long for the length they chose, say so and offer a cut.
- About 2.3 spoken words per second. `tools/timing.mjs` prints the real length. Too long: cut words. Too short: add something worth saying, or without a voice use `--speed 0.85` so the screen is easier to read. Stay between 0.8 and 1.1.

**`script.txt` format.** One sentence per line. An empty line = a longer pause (use it where the scene changes). `[pause 1.5]` = that many seconds. Lines starting with `#` are notes.

**On screen is not the script.** With a voice: key words, labels and numbers only, never the full sentence. **Without a voice** the screen has to carry the whole story: then show short complete phrases, one at a time, hold each at least 0.3 s per word plus 0.7 s, and make sure someone with the sound off understands everything. If a voice is coming later, design for the voice, and make the key phrases strong enough to work until then.
