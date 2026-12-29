# Free Motion DZ

## Current State (2026-12-29)
- Works: our own engine, sound kit and 5 styles, each with a demo. Arabic, 4 formats, voice added later, raw footage, 1080p export. Tests: `node --test` (Chrome and ffmpeg needed).
- Entry: a pasted link or a screenshot, handled at the top of `README.md` and `START.md`.
- Repo is public. Not tested: the real Claude phone app.
- Next: feedback from the first real videos. Ideas: docs/LATER.md.

## What it is
A repo an agent reads to make a video for a non-developer. `START.md` is the product: everything else serves it.

| Path | Role |
|---|---|
| `START.md`, `guide/` | What Claude follows. Loaded only when needed, to save the user's tokens |
| `styles/<id>/` | `kit.js` drawing tools, `STYLE.md` how to use them, previews |
| `engine/` | `core` maths, `sound` synthesiser, `text` Arabic, `timeline`, `media`, `player`, `lint` checks, `fonts/` |
| `tools/` | No npm packages: Node, the installed Chrome, ffmpeg |
| `examples/<name>/` | One finished video per style: source and a small MP4. The previews are made from them |
| `videos/` | User projects, ignored by git |

## Rules for changing it
- Everything is written here. Never paste code or prompts from someone else's style pack.
- No dependencies. No em-dash characters. Files stay under 250 lines.
- `guide/NO-SHELL.md` loads `engine/` and `styles/` from a CDN by version (`@1`). After changing them, publish a new tag (`git tag v1.0.1 && git push --tags`); a breaking change needs v2 and a new number in that file.
- A user must never need to edit code.
