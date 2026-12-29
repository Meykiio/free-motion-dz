// text.js: makes every canvas text call safe for Arabic, so the style kits work in Arabic without changes.
// - Arabic strings are drawn right-to-left; letterSpacing is dropped for them (it breaks the joined letters).
// - "start"/"end" keep their left/right meaning, so a layout written for Latin text does not jump.
// The Arabic letters themselves come from engine/fonts/fonts.css: each Latin family has an Arabic partner font.
(function () {
  const AR = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  const STRONG = /[A-Za-z\u00C0-\u024F\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
  const TXT = (window.TXT = {});
  TXT.isArabic = (s) => AR.test(String(s));
  // base direction follows the first strong letter, unless the video says otherwise with TXT.dir = 'rtl' | 'ltr'
  TXT.dirOf = (s) => {
    if (!TXT.isArabic(s)) return 'ltr';
    if (TXT.dir) return TXT.dir;
    const m = STRONG.exec(String(s)); return m && AR.test(m[0]) ? 'rtl' : 'ltr';
  };
  // inside Arabic, "100%" would show as "%100" and "0550 12 34 56" with its groups reversed: isolate such numbers left-to-right
  const NUM = /[+\-]?\d(?:[\d\u00A0 .,:\/\-]*\d)?(?:\s?[%°])?/g;
  TXT.bidi = (s) => String(s).replace(NUM, (m) => (/^\d+$/.test(m) ? m : `\u2066${m}\u2069`));
  const P = CanvasRenderingContext2D.prototype;
  for (const name of ['fillText', 'strokeText', 'measureText']) {
    const orig = P[name];
    P[name] = function (s, ...rest) {
      if (!TXT.isArabic(s)) return orig.call(this, s, ...rest);
      s = TXT.bidi(s);
      const ls = this.letterSpacing, dir = this.direction, al = this.textAlign;
      this.direction = TXT.dirOf(s);
      if (al === 'start') this.textAlign = 'left'; else if (al === 'end') this.textAlign = 'right';
      if (ls && ls !== '0px') this.letterSpacing = '0px';
      try { return orig.call(this, s, ...rest); } finally { this.direction = dir; this.textAlign = al; if (ls && ls !== '0px') this.letterSpacing = ls; }
    };
  }
  let M = null;
  const mctx = () => M || (M = document.createElement('canvas').getContext('2d'));
  TXT.width = (s, font) => { const c = mctx(); c.font = font; return c.measureText(s).width; };
  // largest size (px) at which every line fits maxW. font has {} where the size goes: '800 {}px "Inter"'
  TXT.fit = (lines, font, maxW, max, min = 28) => {
    const list = [].concat(lines); let px = max;
    const widest = (p) => Math.max(...list.map((s) => TXT.width(s, font.replace('{}', p))));
    const w = widest(max); if (w > maxW) px = Math.floor(max * maxW / w);
    if (px < min) console.warn(`TEXT TOO LONG: "${list.join(' / ')}" would need ${px}px to fit ${Math.round(maxW)}px. Shorten it or wrap it.`);
    return Math.max(px, min);
  };
  // greedy word wrap -> array of lines (works on Arabic: it splits on spaces, never inside a word)
  TXT.wrap = (text, font, maxW) => {
    const out = []; let line = '';
    for (const w of String(text).split(/\s+/).filter(Boolean)) { const next = line ? line + ' ' + w : w; if (line && TXT.width(next, font) > maxW) { out.push(line); line = w; } else line = next; }
    if (line) out.push(line); return out;
  };
  // Algerian usage: Western digits (0-9), space between thousands: 12 500
  TXT.num = (n) => { let s = String(Math.round(n)), out = ''; while (s.length > 3) { out = '\u00A0' + s.slice(-3) + out; s = s.slice(0, -3); } return s + out; };
})();
