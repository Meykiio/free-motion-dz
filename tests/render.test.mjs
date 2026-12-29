// End to end, one per style: scaffold, time, draw, export a second of video. Needs Chrome and ffmpeg (about a minute).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { FFMPEG, ROOT, probe } from '../tools/lib/util.mjs';

const run = (...a) => execFileSync(process.execPath, a, { cwd: ROOT, encoding: 'utf8' });
const DRAW = {
  glass: `const g = KIT.stage(c, W, HH, t); g.panel(40, 200, W - 80, 400, 1, () => { g.photo(IMG, 80, 420, 200, 140); g.bars(320, 420, 300, 120, [0.4, 1], null, 1); }); g.title('السر في الماء', W / 2, 340, 70, 1, { mark: 'الماء' });`,
  isometric: `const w = KIT.world(c, W, HH, t, { cam: [[0, 5, 5, 1, 50]], size: [10, 10] }); w.put([3, 3, 3, 3], 2, () => { w.block(3, 3, 0, 3, 3, 2, KIT.C.clay); w.picture('left', 6, 3.3, 0.3, 2, 1.4, IMG); }); w.show(); w.title('السر في الماء', 240, 70, 1);`,
  riso: `KIT.press(c, W, HH, t, [{ from: 0, draw: (p) => { p.photo(IMG, 100, 600, 300, 200); p.text('السر في الماء', W / 2, 500, 80, { echo: 'red' }); } }]);`,
  woodblock: `KIT.print(c, W, HH, t, { keys: [[0, 0]], panels: [(b, x) => { b.sea(1000, x, x + W); b.wave(x + 300, 1050, 380, 380); b.photo(IMG, x + 400, 450, 200, 160); b.plaque('السر في الماء', x + 360, 300, 60); }] });`,
  collage: `KIT.table(c, W, HH, t).pages([{ from: 0, draw: (b) => { b.paper(); const s = b.strip('السر في الماء', { px: 90, mark: 'الماء' }); b.put(b.photo('p', IMG, 300, 200), 0, 200); b.put(s, 0, 0, { on: () => b.shine(s, 1) }); } }]);`,
};
for (const id of Object.keys(DRAW)) test(id, () => {
  const name = 'test-' + id, dir = path.join(ROOT, 'videos', name); fs.rmSync(dir, { recursive: true, force: true });
  try {
    run('tools/new.mjs', name, '--style', id); fs.writeFileSync(path.join(dir, 'script.txt'), 'السر في الماء.\n'); run('tools/timing.mjs', dir);
    execFileSync(FFMPEG, ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc=s=320x240', '-frames:v', '1', path.join(dir, 'media', 'p.png')]);
    fs.writeFileSync(path.join(dir, 'video.js'), `TXT.dir = 'rtl'; window.VIDEO = { width: 720, height: 1280, hires: KIT.hires, readsPixels: KIT.readsPixels, fonts: KIT.fonts, draw(c, W, HH, t) { const IMG = MEDIA.image('media/p.png'); ${DRAW[id]} }, sound(k) { k.names.forEach((n, i) => k.hit(n, i * 0.05)); k.note(0.2, 'A4', { wave: 'pluck' }); k.pad(0, 2); } };`);
    assert.match(run('tools/render.mjs', dir, '--check'), /^0 finding/m);
    run('tools/render.mjs', dir, '--from', '1', '--to', '1.5'); const p = probe(path.join(dir, 'out', name + '.mp4'));
    assert.deepEqual([p.v.width, p.v.height, +p.v.nb_frames, !!p.audio], [1080, 1920, 15, true]);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
