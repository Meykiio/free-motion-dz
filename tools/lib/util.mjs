// Shared by the tools: arguments, paths, ffmpeg. No npm packages anywhere in this repo.
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const die = (msg) => { console.error('ERROR: ' + msg); process.exit(1); };
export function args(valued = []) {
  const pos = [], opt = {}, a = process.argv.slice(2);
  for (let i = 0; i < a.length; i++) {
    if (!a[i].startsWith('--')) { pos.push(a[i]); continue; }
    const [k, v] = a[i].slice(2).split(/=(.*)/s);
    if (v !== undefined) opt[k] = v; else if (valued.includes(k)) { if (a[i + 1] === undefined) die(`--${k} needs a value`); opt[k] = a[++i]; } else opt[k] = true;
  }
  return { pos, opt };
}
export function project(p) {
  if (!p) die('which video? Example: videos/my-video');
  const dir = [path.resolve(p), path.join(ROOT, p), path.join(ROOT, 'videos', p)].find((d) => fs.existsSync(path.join(d, 'index.html')));
  if (!dir) die(`no video project at "${p}" (looking for index.html). Create one with tools/new.mjs`);
  if (path.relative(ROOT, dir).startsWith('..')) die('the video project must live inside this repo (videos/...)');
  return dir;
}
export const FFMPEG = process.env.FFMPEG_PATH || 'ffmpeg';
export const FFPROBE = process.env.FFPROBE_PATH || (process.env.FFMPEG_PATH ? process.env.FFMPEG_PATH.replace(/ffmpeg(\.exe)?$/i, 'ffprobe$1') : 'ffprobe');
export const has = (cmd) => { const r = spawnSync(cmd, ['-version'], { encoding: 'utf8' }); return r.status === 0 ? r.stdout.split('\n')[0] : null; };
export function ffmpeg(a, { input, soft } = {}) { // soft: return false instead of stopping
  const r = spawnSync(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', ...a], { input, maxBuffer: 1 << 30 });
  if (r.error) die('ffmpeg not found. Run: node tools/doctor.mjs');
  if (r.status !== 0 && soft) return false;
  if (r.status !== 0) die('ffmpeg failed:\n' + r.stderr);
  return r.stdout;
}
export function ffmpegPipe(a) {
  const p = spawn(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', ...a], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => { p.on('error', rej); p.on('close', (c) => (c ? rej(new Error('ffmpeg stopped with code ' + c + ' (its message is above)')) : res())); });
  const gone = done.then(() => { throw new Error('ffmpeg closed early'); }); done.catch(() => {}); gone.catch(() => {}); // so a dead ffmpeg is an error, never a hang p.stdin.on('error', () => {});
  return { done, end: () => { p.stdin.end(); return done; }, write: (b) => Promise.race([gone, new Promise((r) => (p.stdin.write(b) ? r() : p.stdin.once('drain', r)))]) };
}
export function probe(file) {
  const r = spawnSync(FFPROBE, ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file], { encoding: 'utf8' });
  if (r.status !== 0 && soft) return false;
  if (r.status !== 0) die(`cannot read ${file}: ${r.stderr || r.error}`);
  const j = JSON.parse(r.stdout), v = j.streams.find((s) => s.codec_type === 'video'), au = j.streams.find((s) => s.codec_type === 'audio');
  return { duration: +j.format.duration, v, audio: au };
}
export const AUDIO = ['.mp3', '.wav', '.m4a', '.aac', '.ogg', '.opus', '.flac', '.webm', '.mp4', '.mov'];
