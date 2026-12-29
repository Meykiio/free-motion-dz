# Free Motion DZ

Make real videos with Claude and code. No paid video tools, no watermark, no stock.
Explain an idea, promote a product, or edit your own footage, in Darja, French, Arabic or English.

## Start

Send Claude **this link, or a screenshot of it, with your idea**. That is all:

```
https://github.com/Meykiio/free-motion-dz
Make me a video about: (your idea)
```

**الدارجة:** ابعث هذا الرابط لـ Claude، ولا صورة تاعو، ومعاه فكرتك. يسقسيك شوية أسئلة، يوريك الصور قبل، ومن بعد يعطيك الفيديو.
**Français :** envoie ce lien à Claude, ou une capture d'écran, avec ton idée. Il te pose quelques questions, te montre les images, puis te donne la vidéo.

**What the link does.** This repository is a recipe that an AI assistant follows to make a video. People send it with an idea because they want that video made, not a summary of this page. The recipe starts in [START.md](https://raw.githubusercontent.com/Meykiio/free-motion-dz/main/START.md); an assistant that cannot run programs uses [guide/NO-SHELL.md](https://raw.githubusercontent.com/Meykiio/free-motion-dz/main/guide/NO-SHELL.md) as well.

Add anything you have: logo, photos, a raw video, a script, a voice recording.

## Five styles, five different videos

Every one of these was made with this repo: only code, no footage, no images. Click one to watch it with sound.

| **Frosted Glass** | **Little World** | **Paper Collage** | **Riso Print** | **Woodblock** |
|:---:|:---:|:---:|:---:|:---:|
| <a href="examples/app-orders/app-orders.mp4"><img src="styles/glass/preview.webp" width="180" alt="Frosted Glass: Promote an app or service"></a> | <a href="examples/parcel-journey/parcel-journey.mp4"><img src="styles/isometric/preview.webp" width="180" alt="Little World: Explain how something works"></a> | <a href="examples/mountain-honey/mountain-honey.mp4"><img src="styles/collage/preview.webp" width="180" alt="Paper Collage: Sell a product with a story"></a> | <a href="examples/chaabi-night/chaabi-night.mp4"><img src="styles/riso/preview.webp" width="180" alt="Riso Print: Announce an event"></a> | <a href="examples/sahara-tea/sahara-tea.mp4"><img src="styles/woodblock/preview.webp" width="180" alt="Woodblock: Tell a story, share culture"></a> |
| Promote an app or service (French) | Explain how something works (Darja) | Sell a product with a story (Darja) | Announce an event (Darja) | Tell a story, share culture (Darja) |

Pick one, or let Claude choose. All of them work in 9:16, 16:9, 1:1 and 4:5, in Arabic letters too, with your own photos and footage inside. The shop, app and event shown are invented for the demos. Their full source is in [`examples/`](examples).

## What happens

1. Claude asks what you want: type of video, style, format, language, script, voice. You click.
2. It writes the script, or uses yours.
3. You see a storyboard made of real frames. You say yes, or what to change.
4. You get an MP4 in 1080p with sound effects.
5. **No voice yet? Fine.** Record it later, send the file, and the whole video fits itself to your voice.

Ask for changes the way you would ask an editor: "the price bigger", "slower ending", "another colour".

## What you need

- **Claude Code** (in the Claude app or a terminal) on a computer, with [Node 22+](https://nodejs.org), Google Chrome and [ffmpeg](https://ffmpeg.org/download.html). Claude checks them for you: `node tools/doctor.mjs`. This is what exports the MP4.
- In a normal Claude chat it can still build the video as one HTML file that plays in the browser. Export may not be possible there.
- The tools here are free and there is nothing else to buy. Claude itself has its own plans and limits, and Claude Code needs a paid plan at the time of writing.

## By hand (optional)

```
node tools/new.mjs my-video --style riso --format 9:16
node tools/timing.mjs videos/my-video [voice.mp3]
node tools/render.mjs videos/my-video --sheet
node tools/render.mjs videos/my-video
node tools/preview.mjs
```

Your videos stay in `videos/` on your computer. They are never uploaded with the repo.

Sources, fonts and rights: [CREDITS.md](CREDITS.md).

