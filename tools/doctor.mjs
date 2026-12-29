// node tools/doctor.mjs : is this computer ready to render?
import { findChrome } from './lib/chrome.mjs';
import { has, FFMPEG, FFPROBE } from './lib/util.mjs';
const os = process.platform, tip = { win32: 'winget install Gyan.FFmpeg', darwin: 'brew install ffmpeg', linux: 'sudo apt install ffmpeg' }[os] || 'install ffmpeg';
const node = +process.versions.node.split('.')[0] >= 22, chrome = findChrome(), ff = has(FFMPEG), fp = has(FFPROBE);
console.log(`${node ? 'OK ' : 'NO '} Node ${process.versions.node}${node ? '' : '  -> version 22 or newer is needed (nodejs.org)'}`);
console.log(chrome ? `OK  Browser: ${chrome}` : 'NO  Browser  -> install Google Chrome, or set CHROME_PATH');
console.log(ff && fp ? `OK  ${ff.slice(0, 60)}` : `NO  ffmpeg  -> ${tip}  (then open a new terminal)`);
console.log(node && chrome && ff && fp ? '\nReady to render MP4.' : '\nNot ready yet. Ask the user before installing anything. Without Chrome or ffmpeg you can still deliver a single HTML file (tools/bundle.mjs).');
process.exit(node && chrome && ff && fp ? 0 : 1);
