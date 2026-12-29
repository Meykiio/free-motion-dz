// node tools/new.mjs <name> --style glass --format 9:16      creates videos/<name>/ ready to fill in
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, args, die } from './lib/util.mjs';
const { pos, opt } = args(['style', 'format']), styles = fs.readdirSync(path.join(ROOT, 'styles')).filter((d) => fs.existsSync(path.join(ROOT, 'styles', d, 'kit.js')));
const slug = (pos[0] || '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, ''); if (!slug) die('give it a short name in Latin letters, e.g. node tools/new.mjs coffee-promo --style riso --format 9:16');
if (!styles.includes(opt.style)) die(`--style must be one of: ${styles.join(', ')}`);
const size = { '9:16': [720, 1280], '16:9': [1280, 720], '1:1': [900, 900], '4:5': [864, 1080] }[opt.format || '9:16']; if (!size) die('--format must be 9:16, 16:9, 1:1 or 4:5');
const dir = path.join(ROOT, 'videos', slug); if (fs.existsSync(dir)) die(`videos/${slug} already exists`);
fs.mkdirSync(path.join(dir, 'media'), { recursive: true });
for (const f of fs.readdirSync(path.join(ROOT, 'template'))) fs.writeFileSync(path.join(dir, f), fs.readFileSync(path.join(ROOT, 'template', f), 'utf8').replaceAll('{{STYLE}}', opt.style).replaceAll('{{W}}', size[0]).replaceAll('{{H}}', size[1]).replaceAll('{{NAME}}', slug));
console.log(`created videos/${slug}  (${opt.style}, ${size.join('x')})
next: 1. write videos/${slug}/script.txt, one spoken sentence per line
      2. node tools/timing.mjs videos/${slug}            (add the voice file at the end if there is one)
      3. write the scenes in videos/${slug}/video.js     (read styles/${opt.style}/STYLE.md first)`);
