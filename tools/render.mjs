// node tools/render.mjs videos/my-video [options]
//   (nothing)            finished MP4 with sound        -> videos/my-video/out/<name>.mp4
//   --draft              quick, small MP4 to check motion (15 fps)
//   --sheet [t1,t2,..]   contact sheet of still frames  -> out/sheet.jpg (or out/frames.jpg when you give the times)
//   --still 3.2          one full-size frame            -> out/still-3.2.jpg
//   --check              list text that is cut off or too small, slow frames, errors
//   --from 4 --to 7      only that part     --fps 30     --short 1080 (size of the short side)
//   --voice file  --music file  --out file   (a voice registered by timing.mjs is used automatically)
import fs from 'node:fs';
import path from 'node:path';
import { openPage, serve } from './lib/chrome.mjs';
import { ROOT, args, die, ffmpeg, ffmpegPipe, project } from './lib/util.mjs';

const { pos, opt } = args(['still', 'from', 'to', 'fps', 'short', 'voice', 'music', 'out', 'crf']);
const dir = project(pos[0]), name = path.basename(dir), out = path.join(dir, 'out'); fs.mkdirSync(out, { recursive: true });
let sink = null, wav = null, retries = 0;
const taken = new Map(); // upload number -> its promise: a retried upload is never counted twice
const srv = await serve({ onPost: (u, b) => {
  const [what, n] = u.slice(3).split('?'), id = +n; if (taken.has(id)) { retries++; return taken.get(id); }
  const p = what === 'frame' ? sink(b) : ((wav = b), Promise.resolve()); taken.set(id, p); taken.delete(id - 8); return p;
} });
const url = `${srv.url}/${path.relative(ROOT, dir).split(path.sep).map(encodeURIComponent).join('/')}/index.html?render`;
const page = await openPage(url);
const quit = async (code = 0) => { await page.close(); srv.close(); process.exit(code); };
try {
  if (page.errors.length) throw new Error('the page has an error:\n' + page.errors.join('\n'));
  await page.run('READY');
  const m = await page.run(`({ W: PLAYER.W, H: PLAYER.H, hires: PLAYER.hires, D: PLAYER.length, voice: (window.TIMING && TIMING.voice) || null, ends: window.TIMING ? TIMING.lines.map(l => [l.start, l.end]) : [] })`);
  const D = m.D; if (!(D > 0)) throw new Error('the video has no length: run tools/timing.mjs');
  // grab(): draw the frame at t and hand it to this process as a near-lossless JPEG (raw pixels take a third longer)
  await page.run(`window.__n = 0; window.__send = async (what, body) => { const id = ++__n; for (let k = 0; ; k++) { try { const r = await fetch('/__' + what + '?' + id, { method: 'POST', body }); if (!r.ok) throw new Error('the renderer refused a frame: ' + await r.text()); return; } catch (e) { if (k >= 5) throw e; await new Promise((z) => setTimeout(z, 200 * (k + 1))); } } };
    window.__grab = async (t) => { await PLAYER.show(t); const c = PLAYER.canvas; await __send('frame', await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.97))); };`);
  const pics = (fps = 1) => ['-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-'];
  const auto = () => (m.ends.length ? m.ends.flatMap(([a, b]) => (b - a > 2.5 ? [a + (b - a) * 0.35, b - 0.32] : [b - 0.32])) : Array.from({ length: 12 }, (_, i) => (D * (i + 0.6)) / 12)), first = () => [0.03, ...auto()];

  if (opt.check) {
    await page.run(`new Promise((r, j) => { const s = document.createElement('script'); s.src = '/engine/lint.js'; s.onload = r; s.onerror = j; document.head.appendChild(s); })`);
    const ts = [...auto(), D - 0.05], slow = [];
    for (const t of ts) { const ms = await page.run(`(async () => { LINT.at(${t}); const a = performance.now(); await PLAYER.show(${t}); return performance.now() - a; })()`); slow.push(ms); }
    const same = await page.run(`(async () => { const g = async (t) => { await PLAYER.show(t); return PLAYER.ctx.getImageData(0, 0, PLAYER.W, PLAYER.H).data; }; const t = ${ts[ts.length >> 1]}; const a = await g(t); await g(0.5); const b = await g(t); let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 3) n++; return n; })()`);
    const rep = await page.run('LINT.report()');
    for (const r of rep) console.log(`${r.kind.padEnd(6)} at ${r.t}s  ${r.msg}`);
    if (same > 50) console.log(`RANDOM the frame at the same time is not always the same (${same} pixels differ): something uses Math.random, or keeps state between frames`);
    for (const w of page.warnings) console.log('NOTE   ' + w);
    const avg = slow.slice(1).reduce((a, b) => a + b, 0) / Math.max(1, slow.length - 1);
    console.log(`\n${rep.length + (same > 50 ? 1 : 0)} finding(s) over ${ts.length} moments. ${Math.round(avg)} ms per frame, so the full render takes about ${Math.max(1, Math.round((D * 30 * (avg + 45)) / 60000))} min.`);
    console.log('This only reads text. It cannot see shapes, labels touching their border, or an ugly layout. Now look at the pictures: node tools/render.mjs ' + pos[0] + ' --sheet');
  } else if (opt.sheet || opt.still) {
    const ts = opt.still ? [+opt.still] : (pos[1] ? pos[1].split(',').map(Number) : first()).slice(0, 24);
    const file = opt.out || path.join(out, opt.still ? `still-${opt.still}.jpg` : pos[1] ? 'frames.jpg' : 'sheet.jpg');
    const cols = m.W >= m.H ? Math.min(3, ts.length) : Math.min(6, ts.length), cw = m.W >= m.H ? 640 : 330;
    const vf = opt.still ? 'null' : `scale=${cw}:-2,tile=${cols}x${Math.ceil(ts.length / cols)}:padding=8:color=0x222222`;
    const bufs = []; sink = async (b) => { bufs.push(b); };
    for (const t of ts) await page.run(`__grab(${t})`);
    ffmpeg([...pics(), '-vf', vf, '-frames:v', '1', '-q:v', '2', '-update', '1', file], { input: Buffer.concat(bufs) });
    console.log(`wrote ${file}\n${ts.map((t, i) => `${i + 1}: ${t.toFixed(2)}s`).join('   ')}`);
  } else {
    const draft = !!opt.draft, fps = +(opt.fps || (draft ? 15 : 30)), short = +(opt.short || (draft ? 480 : 1080)), k = short / Math.min(m.W, m.H);
    // styles that repaint every pixel are drawn at their native size and enlarged; the others are drawn sharp at the final size
    const S = m.hires && k > 1 ? k : 1; if (S !== 1) await page.run(`PLAYER.size(${S})`);
    const w = Math.round(m.W * S), h = Math.round(m.H * S), even = (v) => 2 * Math.round(v / 2), from = +(opt.from || 0), to = Math.min(+(opt.to || D), D), n = Math.max(1, Math.round((to - from) * fps));
    const file = opt.out ? path.resolve(opt.out) : path.join(out, `${name}${draft ? '-draft' : ''}.mp4`), silent = path.join(out, '.video.mp4'), fx = path.join(out, '.effects.wav');
    const enc = ffmpegPipe([...pics(fps), '-vf', `scale=${even(m.W * k)}:${even(m.H * k)}:flags=lanczos:in_range=full:in_color_matrix=bt601:out_range=tv:out_color_matrix=bt709,format=yuv420p`, '-c:v', 'libx264', '-preset', draft ? 'veryfast' : 'medium', '-crf', String(opt.crf || (draft ? 26 : 20)), '-maxrate', '10M', '-bufsize', '20M', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', silent]);
    sink = enc.write; const t0 = Date.now(); let last = 0;
    for (let i = 0; i < n; i++) {
      await page.run(`__grab(${from + i / fps})`);
      if (Date.now() - last > 10000) { last = Date.now(); console.log(`frame ${i + 1}/${n}  about ${Math.ceil(((Date.now() - t0) / (i + 1)) * (n - i - 1) / 1000)}s left`); }
    }
    await enc.end();
    const voice = opt.voice ? path.resolve(opt.voice) : m.voice ? path.join(dir, m.voice) : null, music = opt.music ? path.resolve(opt.music) : null;
    for (const f of [voice, music]) if (f && !fs.existsSync(f)) throw new Error('audio file not found: ' + f);
    await page.run(`(async () => { const m = SOUND.render(PLAYER.score, PLAYER.length, { voice: ${!!voice} }), f = new Float32Array(m.L.length * 2); m.L.forEach((v, i) => { f[2 * i] = v; f[2 * i + 1] = m.R[i]; }); await __send('wav', f.buffer); })()`);
    fs.writeFileSync(fx + '.raw', wav); ffmpeg(['-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', fx + '.raw', fx]);
    // the mix: a cleaned, levelled voice on top; effects and music step down while someone speaks
    const len = (to - from).toFixed(3), inp = ['-ss', String(from), '-i', fx], g = [], layers = [], add = (f, loop) => { inp.push(...(loop ? ['-stream_loop', '-1'] : []), '-ss', String(from), '-i', f); return inp.filter((x) => x === '-i').length; };
    const fit = `aresample=48000,apad=whole_dur=${len},atrim=end=${len}`, keys = voice ? ['k1', ...(music ? ['k2'] : [])] : [];
    if (voice) { g.push(`[${add(voice)}:a]highpass=f=75,loudnorm=I=-15:TP=-2,${fit},asplit=${keys.length + 1}[say]${keys.map((k) => `[${k}]`).join('')}`); layers.push('[say]'); }
    g.push(`[1:a]${fit},volume=${voice ? 0.55 : music ? 0.8 : 1}${voice ? `[e0];[e0][k1]sidechaincompress=threshold=0.03:ratio=4:attack=30:release=350` : ''}[eff]`); layers.push('[eff]');
    if (music) { g.push(`[${add(music, true)}:a]${fit},loudnorm=I=${voice ? -30 : -19}:TP=-4,aresample=48000,afade=t=out:st=${Math.max(0, to - from - 1.5)}:d=1.5${voice ? `[m0];[m0][k2]sidechaincompress=threshold=0.03:ratio=5:attack=40:release=500` : ''}[mus]`); layers.push('[mus]'); }
    g.push(`${layers.join('')}amix=inputs=${layers.length}:normalize=0:duration=longest,loudnorm=I=${voice || music ? -15 : -17}:TP=-1.5,aresample=48000,alimiter=limit=0.72:level=false[a]`);
    const mux = (graph, soft) => ffmpeg(['-i', silent, ...inp, '-filter_complex', graph, '-map', '0:v', '-map', '[a]', '-t', len, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', file], { soft });
    // loudness normalising breaks on pure silence (a video or a part without any sound): mix without it then
    if (mux(g.join(';'), true) === false) mux(g.join(';').replace(/loudnorm=[^,;[]+/g, 'anull'));
    for (const f of [silent, fx, fx + '.raw']) fs.rmSync(f, { force: true });
    console.log(`wrote ${file}  ${even(m.W * k)}x${even(m.H * k)}, ${len}s, ${fps} fps, voice: ${voice ? path.basename(voice) : 'none'}, music: ${music ? path.basename(music) : 'none'}, in ${Math.round((Date.now() - t0) / 1000)}s${retries ? ` (${retries} uploads retried)` : ''}`);
    for (const w2 of page.warnings) console.log('NOTE ' + w2);
  }
  await quit(0);
} catch (e) { console.error('ERROR: ' + (e.message || e)); for (const x of page.errors) console.error(x); await quit(1); }
