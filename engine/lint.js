// lint.js: loaded by "render.mjs --check". Watches the text drawn at each checked time and reports what a viewer would trip over.
(function () {
  const P = CanvasRenderingContext2D.prototype, W = PLAYER.W, HH = PLAYER.H, main = PLAYER.ctx, seen = new Map(); let t = 0;
  const cjk = /[\u3040-\u30FF\u4E00-\u9FFF]/;
  const add = (kind, msg) => { const k = kind + msg; if (!seen.has(k)) seen.set(k, { kind, msg, t: +t.toFixed(2) }); };
  for (const name of ['fillText', 'strokeText']) {
    const orig = P[name];
    P[name] = function (s, x, y, ...r) {
      const str = String(s).trim();
      if (str.length > 1 && this.globalAlpha > 0.6) {
        const m = this.getTransform(), px = parseFloat((/([\d.]+)px/.exec(this.font) || [0, 0])[1]), k = Math.hypot(m.c, m.d), eff = px * k, q = this.measureText(s);
        const onMain = this === main || (this.canvas.width === main.canvas.width && this.canvas.height === main.canvas.height);
        if (onMain) {
          const S = main.canvas.width / W, pts = [[-q.actualBoundingBoxLeft, 0], [q.actualBoundingBoxRight, 0]].map(([dx]) => [(m.a * (x + dx) + m.c * y + m.e) / S, (m.b * (x + dx) + m.d * y + m.f) / S]);
          const x0 = Math.min(pts[0][0], pts[1][0]), x1 = Math.max(pts[0][0], pts[1][0]), y0 = pts[0][1];
          const inView = x1 > 0 && x0 < W && y0 > 0 && y0 < HH;
          if (inView && (x0 < 8 || x1 > W - 8)) add('CUT', `"${str}" runs off the side of the frame`);
          if (inView && eff / S < 26) add('SMALL', `"${str}" is ${Math.round(eff / S)}px (keep story text at 28px or more)`);
        }
        if (cjk.test(str)) add('GLYPH', `"${str}" has Japanese or Chinese characters: only right if the user asked for them`);
      }
      return orig.call(this, s, x, y, ...r);
    };
  }
  window.LINT = { at: (v) => { t = v; }, report: () => [...seen.values()] };
})();
