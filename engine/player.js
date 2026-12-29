// player.js: the preview player, and the hooks the renderer uses. Loaded last, after video.js.
// window.VIDEO = { width, height, hires, readsPixels, fonts: ['800 60px "Inter"'], sample: 'letters used on screen',
//                  duration?, draw(ctx, W, H, t), sound(k) }
(function () {
  const V = window.VIDEO, W = V.width, HH = V.height, qs = new URLSearchParams(location.search), rendering = qs.has('render');
  const voicePath = window.TIMING && TIMING.voice;
  const cv = document.createElement('canvas'); let S = 1;
  const size = (k) => { S = k; cv.width = Math.round(W * k); cv.height = Math.round(HH * k); };
  size(1);
  const ctx = cv.getContext('2d', { willReadFrequently: rendering || !!V.readsPixels });
  // every frame starts from a clean context, so nothing leaks from the frame before
  const draw = (t) => { ctx.reset ? ctx.reset() : (cv.width = cv.width); ctx.save(); ctx.scale(S, S); V.draw(ctx, W, HH, t); ctx.restore(); };
  const LEN = V.duration || TIMING.duration, score = V.sound || (() => {});
  // draw the frame at t; if it needed pictures that were still loading, wait and draw it again
  const show1 = async (t) => { for (let i = 0; i < 6; i++) { draw(t); if (!(await MEDIA.settle())) return; } };
  window.PLAYER = { canvas: cv, ctx, size, show: show1, length: LEN, score, hires: !!V.hires, W, H: HH };
  window.READY = (async () => {
    const text = (V.sample || '') + ' ' + (window.TIMING ? TIMING.lines.map((l) => l.text).join(' ') : '') + ' AaZz09';
    for (const f of V.fonts || []) {
      const got = await document.fonts.load(f, text);
      if (!got.length) throw new Error(`font not found: ${f}. Use a family from engine/fonts/fonts.css.`);
    }
    await document.fonts.ready; await show1(0);
  })();
  if (rendering) { document.body.appendChild(cv); return; }

  // ---------- preview UI ----------
  document.head.insertAdjacentHTML('beforeend', `<style>html,body{margin:0;height:100%;background:#111;color:#eee;font:14px system-ui}body{display:flex;flex-direction:column}
  #st{flex:1;min-height:0;display:flex;align-items:center;justify-content:center}#st canvas{max-width:100%;max-height:100%}
  #bar{display:flex;gap:10px;align-items:center;padding:10px;flex-wrap:wrap}#bar input[type=range]{flex:1;min-width:120px}#bar button,#bar label{min-height:44px;padding:0 14px;background:#2a2a2a;color:#eee;border:0;border-radius:8px;display:flex;align-items:center;cursor:pointer}</style>`);
  document.body.insertAdjacentHTML('beforeend', `<div id="st"></div><div id="bar"><button id="pp">Play</button><input id="sk" type="range" min="0" max="${LEN}" step="0.01" value="0" aria-label="Seek"><span id="tm"></span><button id="sn">Sound: on</button><button id="lp">Loop: on</button><label>Load voiceover<input id="vf" type="file" accept="audio/*" hidden></label></div>`);
  const $ = (id) => document.getElementById(id); $('st').appendChild(cv);
  let t = 0, playing = false, sound = true, loop = true, audio = null, stop = null, t0 = 0, busy = false;
  const setVoice = (src) => { audio = new Audio(src); audio.onerror = () => { audio = null; }; };
  if (voicePath) setVoice((window.BUNDLE && BUNDLE[voicePath]) || voicePath);
  const load = (f) => { if (f) { pause(); setVoice(URL.createObjectURL(f)); } };
  const now = () => (audio && !audio.paused && !audio.ended ? audio.currentTime : (performance.now() - t0) / 1000);
  function hush() { if (stop) { stop(); stop = null; } }
  function play() {
    if (t >= LEN - 0.05) t = 0; playing = true; t0 = performance.now() - t * 1000; $('pp').textContent = 'Pause';
    if (audio && !(t >= audio.duration)) { audio.currentTime = t; audio.muted = !sound; audio.play().catch(() => {}); }
    hush(); if (sound) stop = SOUND.play(score, LEN, t, { voice: !!audio });
  }
  function pause() { playing = false; $('pp').textContent = 'Play'; hush(); if (audio) audio.pause(); }
  $('pp').onclick = () => (playing ? pause() : play());
  $('sk').oninput = (e) => { const was = playing; pause(); t = +e.target.value; show().then(() => was && play()); };
  $('sn').onclick = () => { sound = !sound; $('sn').textContent = 'Sound: ' + (sound ? 'on' : 'off'); if (playing) { pause(); play(); } };
  $('lp').onclick = () => { loop = !loop; $('lp').textContent = 'Loop: ' + (loop ? 'on' : 'off'); };
  $('vf').onchange = (e) => load(e.target.files[0]);
  document.ondragover = (e) => e.preventDefault(); document.ondrop = (e) => { e.preventDefault(); load(e.dataTransfer.files[0]); };
  document.onkeydown = (e) => { if (e.code === 'Space') { e.preventDefault(); $('pp').click(); } };
  async function show() { if (busy) return; busy = true; await show1(t); $('sk').value = t; $('tm').textContent = `${t.toFixed(1)} / ${LEN.toFixed(1)} s`; busy = false; }
  async function tick() { if (playing) { t = now(); if (t >= LEN) { pause(); t = loop ? 0 : LEN; if (loop) play(); } await show(); } requestAnimationFrame(tick); }
  READY.then(show).then(tick).catch((e) => { document.body.insertAdjacentHTML('afterbegin', `<pre style="color:#ff8a80;padding:12px;white-space:pre-wrap">${String(e.stack || e).replace(/</g, '&lt;')}</pre>`); });
})();
