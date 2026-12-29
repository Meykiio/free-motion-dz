// node tools/preview.mjs [port] : live player for every video in this repo (footage and voice need a server, not a double-click)
import fs from 'node:fs';
import path from 'node:path';
import { serve } from './lib/chrome.mjs';
import { ROOT } from './lib/util.mjs';
const s = await serve({ port: +process.argv[2] || 4800 });
for (const top of ['videos', 'examples']) for (const d of fs.readdirSync(path.join(ROOT, top))) if (fs.existsSync(path.join(ROOT, top, d, 'index.html'))) console.log(`${s.url}/${top}/${encodeURIComponent(d)}/`);
console.log('Serving. Ctrl+C to stop.');
