// node tools/bundle.mjs videos/x   -> out/<name>.html : one file with the player, fonts, pictures and voice inside. Opens anywhere, no server.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, args, die, project } from './lib/util.mjs';
const { pos } = args(), dir = project(pos[0]), name = path.basename(dir), MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.gif': 'image/gif', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.woff2': 'font/woff2' };
const uri = (f) => `data:${MIME[path.extname(f).toLowerCase()] || 'application/octet-stream'};base64,${fs.readFileSync(f).toString('base64')}`, read = (f) => fs.readFileSync(f, 'utf8');
let html = read(path.join(dir, 'index.html')); const video = read(path.join(dir, 'video.js')), files = {};
if (fs.existsSync(path.join(dir, 'media', 'clips.js'))) die('this video uses footage, which is too heavy for one HTML file. Render the MP4 instead.');
for (const f of fs.readdirSync(path.join(dir, 'media'))) if (MIME[path.extname(f).toLowerCase()]) files['media/' + f] = uri(path.join(dir, 'media', f));
const tj = path.join(dir, 'timing.js'), voice = fs.existsSync(tj) && /"voice": "([^"]+)"/.exec(read(tj))?.[1]; if (voice) files[voice] = uri(path.join(dir, voice));
const kit = /styles\/([a-z-]+)\/kit\.js/.exec(html)?.[1], used = video + (kit ? read(path.join(ROOT, 'styles', kit, 'kit.js')) : ''), fdir = path.join(ROOT, 'engine', 'fonts');
const css = read(path.join(fdir, 'fonts.css')).split('\n').filter((l) => { const m = /font-family:"([^"]+)"/.exec(l); return m && used.includes(m[1]); }).map((l) => l.replace(/url\(([^)]+)\)/, (_, f) => `url(${uri(path.join(fdir, f))})`)).join('\n');
const safe = (s) => s.replace(/<\/script/gi, '<\\/script');
html = html.replace(/<link[^>]*fonts\.css[^>]*>/, () => `<style>${css}</style>\n<script>window.BUNDLE = ${JSON.stringify(files)};</script>`)
  .replace(/<script src="([^"]+)"[^>]*><\/script>/g, (_, s) => { const f = path.resolve(dir, s); return fs.existsSync(f) ? `<script>\n${safe(read(f))}\n</script>` : ''; });
fs.mkdirSync(path.join(dir, 'out'), { recursive: true }); const o = path.join(dir, 'out', name + '.html'); fs.writeFileSync(o, html);
console.log(`wrote ${o}  ${(fs.statSync(o).size / 1e6).toFixed(1)} MB. Double-click it to play. "Load voiceover" adds or replaces the voice.`);
