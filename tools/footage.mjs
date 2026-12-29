// The user's own raw video, made ready for the canvas: cut, 30 fps frames, and its sound as the voice track.
//   node tools/footage.mjs videos/x raw.mp4 --list                          speech and silence, to decide the cuts
//   node tools/footage.mjs videos/x raw.mp4 --auto                          cut silences only
//   node tools/footage.mjs videos/x raw.mp4 --keep 1.2-8.4,11-19.5          keep exactly these parts, in this order
//   node tools/footage.mjs videos/x raw.mp4 --all                           keep everything (product shots, b-roll)
// Options: --name host   --short 720 (frame size)   --mute (do not write its sound)   --max-gap 0.35 (silence kept by --auto)
// After it, second t of the cut clip is MEDIA.clip('host', t). The original file is never changed.
import fs from 'node:fs';
import path from 'node:path';
import { args, die, ffmpeg, probe, project } from './lib/util.mjs';
import { speech } from './lib/align.mjs';

const { pos, opt } = args(['keep', 'name', 'short', 'max-gap']), dir = project(pos[0]), src = path.resolve(pos[1] || ''); if (!pos[1] || !fs.existsSync(src)) die('raw video not found: ' + src);
const name = opt.name || 'host'; if (!/^[a-z0-9-]+$/.test(name)) die('--name: lowercase letters, digits and dashes only');
const info = probe(src), D = info.duration; if (!info.v) die('that file has no picture');
const listen = () => { if (!info.audio) return []; const b = ffmpeg(['-i', src, '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le', '-']); return speech(new Int16Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~1)))).segments; };
const merge = (segs, gap, pad = 0.12) => { const o = []; for (const [a, b] of segs) { const s = Math.max(0, a - pad), e = Math.min(D, b + pad); if (o.length && s - o.at(-1)[1] < gap) o.at(-1)[1] = e; else o.push([s, e]); } return o; };
if (opt.list) {
  const rot = info.v.side_data_list?.find((x) => x.rotation)?.rotation || 0, [w, h] = Math.abs(rot) % 180 === 90 ? [info.v.height, info.v.width] : [info.v.width, info.v.height];
  console.log(`${path.basename(src)}: ${w}x${h}, ${D.toFixed(1)}s, ${info.audio ? 'with sound' : 'NO sound'}`);
  let end = 0; for (const [a, b] of merge(listen(), 0.25, 0)) { if (a - end > 0.25) console.log(`   silence ${end.toFixed(2)}-${a.toFixed(2)}`); console.log(`speech  ${a.toFixed(2)}-${b.toFixed(2)}`); end = b; }
  process.exit(0);
}
let keep;
if (opt.keep) keep = opt.keep.split(',').map((p) => { const m = /^\s*([\d.]+)\s*-\s*([\d.]+)\s*$/.exec(p); if (!m || +m[2] <= +m[1]) die('bad --keep part: ' + p); return [+m[1], Math.min(+m[2], D)]; });
else if (opt.auto) { keep = merge(listen(), +(opt['max-gap'] || 0.35)); if (!keep.length) die('no speech heard. Use --keep or --all.'); } else if (opt.all) keep = [[0, D]]; else die('choose --list, --auto, --keep or --all');
const fps = 30; keep = keep.map(([a, b]) => [a, a + Math.max(1, Math.round((b - a) * fps)) / fps]); // whole frames, so picture and sound stay locked
const short = +(opt.short || 720), hdr = /arib-std-b67|smpte2084/.test(info.v.color_transfer || ''), out = path.join(dir, 'media', name);
const tone = hdr ? 'zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,' : '', g = [], sound = info.audio && !opt.mute;
keep.forEach(([a, b], i) => {
  const n = Math.round((b - a) * fps), d = (n / fps).toFixed(6);
  g.push(`[0:v]trim=start=${a}:duration=${(+d + 0.2).toFixed(6)},setpts=PTS-STARTPTS,fps=${fps},tpad=stop_mode=clone:stop=${fps},trim=end_frame=${n},setpts=PTS-STARTPTS[v${i}]`);
  if (sound) g.push(`[0:a]atrim=start=${a}:duration=${d},asetpts=PTS-STARTPTS,aresample=48000,apad=whole_dur=${d},atrim=duration=${d},afade=t=in:d=0.012,afade=t=out:st=${(+d - 0.012).toFixed(6)}:d=0.012[a${i}]`);
});
g.push(`${keep.map((_, i) => `[v${i}]${sound ? `[a${i}]` : ''}`).join('')}concat=n=${keep.length}:v=1:a=${sound ? 1 : 0}[vc]${sound ? '[ac]' : ''}`, `[vc]${tone}scale='if(lt(iw,ih),${short},-2)':'if(lt(iw,ih),-2,${short})':flags=lanczos,setsar=1[vo]`);
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
ffmpeg(['-i', src, '-filter_complex', g.join(';'), '-map', '[vo]', '-q:v', '3', '-fps_mode', 'passthrough', path.join(out, '%05d.jpg'), ...(sound ? ['-map', '[ac]', path.join(dir, `${name}.wav`)] : [])]);
const files = fs.readdirSync(out).sort(), size = probe(path.join(out, files[0])).v, cj = path.join(dir, 'media', 'clips.js');
const clips = fs.existsSync(cj) ? JSON.parse(/= (\{[\s\S]*\});/.exec(fs.readFileSync(cj, 'utf8'))[1]) : {}; let t = 0;
clips[name] = { fps, frames: files.length, w: size.width, h: size.height, duration: files.length / fps, cuts: keep.map(([a, b]) => { const r = { at: +t.toFixed(3), from: +a.toFixed(3), to: +b.toFixed(3) }; t += b - a; return r; }) };
fs.writeFileSync(cj, `// written by tools/footage.mjs\nwindow.CLIPS = ${JSON.stringify(clips, null, 1)};\n`);
console.log(`clip "${name}": ${files.length} frames, ${(files.length / fps).toFixed(2)}s, ${size.width}x${size.height}${hdr ? ', HDR converted' : ''}, from ${D.toFixed(1)}s of raw video in ${keep.length} part(s)`);
console.log('jump cuts at: ' + clips[name].cuts.slice(1).map((c) => c.at + 's').join(', '));
if (sound) console.log(`sound: ${path.relative(process.cwd(), path.join(dir, name + '.wav'))}\nnext: write what is said in script.txt (one sentence per line), then node tools/timing.mjs ${pos[0]} ${path.relative(process.cwd(), path.join(dir, name + '.wav'))}`);
