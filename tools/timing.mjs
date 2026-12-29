// Writes timing.js, the one place every animation takes its time from.
//   node tools/timing.mjs videos/x                       no voice yet: natural reading speed, estimated
//   node tools/timing.mjs videos/x voice.mp3             align script.txt to the recording (works for Darja: it listens for pauses, not words)
//   node tools/timing.mjs videos/x voice.mp3 --srt a.srt exact times from a transcript (SRT, or whisper JSON with words)
// Options: --speed 1.1 (faster estimate)   --tail 1.2 (seconds kept after the last word)
import fs from 'node:fs';
import path from 'node:path';
import { args, die, ffmpeg, project } from './lib/util.mjs';
import { align, estimate, parseScript, parseTimed, speech, toSrt } from './lib/align.mjs';

const { pos, opt } = args(['srt', 'speed', 'tail']), dir = project(pos[0]), tail = +(opt.tail || 1.2), sp = path.join(dir, 'script.txt');
const script = fs.existsSync(sp) ? parseScript(fs.readFileSync(sp, 'utf8')) : [];
let lines, voice = null, mode = 'estimate', note = '';
if (pos[1]) {
  const src = path.resolve(pos[1]); if (!fs.existsSync(src)) die('voice file not found: ' + src);
  if (path.dirname(src) === dir) voice = path.basename(src); else { voice = 'voice' + path.extname(src).toLowerCase(); fs.copyFileSync(src, path.join(dir, voice)); }
  const pcm = ffmpeg(['-i', path.join(dir, voice), '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le', '-']), heard = speech(new Int16Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + (pcm.length & ~1))));
  if (!heard.segments.length) die('no speech heard in ' + voice);
  if (opt.srt) { lines = parseTimed(fs.readFileSync(path.resolve(opt.srt), 'utf8'), script); mode = 'transcript'; }
  else {
    if (!script.length) die('script.txt is empty. Write what is said in the recording, one sentence per line, or pass --srt.');
    const r = align(script, heard); lines = r.lines; mode = 'aligned'; note = r.note;
  }
  lines.duration = Math.max(heard.duration, lines.at(-1).end + tail);
} else {
  if (!script.length) die(`write ${path.relative(process.cwd(), sp)} first, one spoken sentence per line`);
  lines = estimate(script, +(opt.speed || 1)); lines.duration = lines.at(-1).end + tail + 0.3;
}
const r2 = (v) => Math.round(v * 1000) / 1000;
const T = { mode, voice, duration: r2(lines.duration), lines: lines.map((l) => ({ text: l.text, start: r2(l.start), end: r2(l.end), words: l.words.map((w) => ({ w: w.w, s: r2(w.s), e: r2(w.e) })) })) };
fs.writeFileSync(path.join(dir, 'timing.js'), `// written by tools/timing.mjs (${mode}). Do not edit by hand: change script.txt or the voice and run it again.\nwindow.TIMING = ${JSON.stringify(T, null, 1)};\n`);
fs.writeFileSync(path.join(dir, 'captions.srt'), toSrt(T.lines));
console.log(`${mode}: ${T.lines.length} lines, ${T.duration}s total${voice ? ', voice ' + voice : ''}`);
T.lines.forEach((l, i) => console.log(`${String(i).padStart(2)}  ${l.start.toFixed(2).padStart(6)} - ${l.end.toFixed(2).padStart(6)}  ${l.text}`));
if (note) console.log('\nCHECK: ' + note);
if (!voice) console.log('\nNo voice yet. captions.srt doubles as the reading guide for recording. Later: node tools/timing.mjs ' + pos[0] + ' <voice file>');
