// media.js: the user's own images and footage, usable inside a synchronous draw().
// draw() asks for a picture; if it is not loaded yet the player waits for it and draws the same frame again.
//   MEDIA.image('media/logo.png')        -> image or null
//   MEDIA.clip('host', seconds)          -> that exact frame of a clip prepared with tools/footage.mjs, or null
//   MEDIA.cover(ctx, img, x, y, w, h, { fx, fy, zoom })   crop to fill (fx, fy = the point to keep, 0..1)
//   MEDIA.contain(ctx, img, x, y, w, h)  whole picture, no crop (logos, product cut-outs)
//   MEDIA.canvas(img, w, h, o)           -> cropped copy as a canvas (cached), for makePrint(), plates...
(function () {
  const MEDIA = (window.MEDIA = { pending: [] }), cache = new Map(), crops = new Map(), MAX = 90;
  function get(path, keep) {
    let e = cache.get(path);
    if (!e) {
      const img = new Image(); e = { img, ok: false, keep };
      e.wait = new Promise((res, rej) => { img.onload = () => { e.ok = true; res(); }; img.onerror = () => rej(new Error('cannot load ' + path)); });
      e.wait.catch(() => {}); img.src = (window.BUNDLE && window.BUNDLE[path]) || path; cache.set(path, e);
      if (!keep) { const old = [...cache].filter(([, v]) => !v.keep && v.ok); for (let i = 0; i < old.length - MAX; i++) cache.delete(old[i][0]); }
    }
    if (!e.ok) { MEDIA.pending.push(e.wait); return null; }
    return e.img;
  }
  MEDIA.image = (path) => get(path, true);
  MEDIA.clip = (name, t) => {
    const c = (window.CLIPS || {})[name]; if (!c) throw new Error(`no clip "${name}". Run tools/footage.mjs first (it writes media/clips.js).`);
    const f = (i) => `media/${name}/${String(U.clamp(i, 1, c.frames)).padStart(5, '0')}.jpg`, i = Math.floor(t * c.fps + 1e-4) + 1;
    return get(f(i));
  };
  MEDIA.settle = async () => { const p = MEDIA.pending; MEDIA.pending = []; await Promise.all(p); return p.length; };
  const box = (img) => [img.naturalWidth || img.width, img.naturalHeight || img.height];
  MEDIA.cover = (ctx, img, x, y, w, h, o = {}) => {
    if (!img) return; const [iw, ih] = box(img), k = Math.max(w / iw, h / ih) * (o.zoom || 1), sw = w / k, sh = h / k;
    ctx.drawImage(img, U.clamp((o.fx ?? 0.5) * iw - sw / 2, 0, iw - sw), U.clamp((o.fy ?? 0.5) * ih - sh / 2, 0, ih - sh), sw, sh, x, y, w, h);
  };
  MEDIA.contain = (ctx, img, x, y, w, h) => {
    if (!img) return; const [iw, ih] = box(img), k = Math.min(w / iw, h / ih); ctx.drawImage(img, x + (w - iw * k) / 2, y + (h - ih * k) / 2, iw * k, ih * k);
  };
  MEDIA.canvas = (img, w, h, o = {}) => {
    if (!img) return null; const key = [img.src, w, h, o.fx, o.fy, o.zoom, o.contain].join('|'); if (crops.has(key)) return crops.get(key);
    const c = U.canvas(w, h), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    if (o.contain) MEDIA.contain(x, img, 0, 0, w, h); else MEDIA.cover(x, img, 0, 0, w, h, o);
    crops.set(key, c); if (crops.size > 60) crops.delete(crops.keys().next().value); return c;
  };
})();
