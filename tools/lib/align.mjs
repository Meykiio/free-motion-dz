// Pure functions behind timing.mjs (tested in tests/). Times are seconds.
const AR = /[\u0600-\u06FF]/, MARKS = /[\u064B-\u065F\u0670\u0640]/g;
// how long a word takes to say, in arbitrary units: letters, with digits counted as the words they are read as
const weight = (w) => { const s = w.replace(MARKS, ''), d = (s.match(/\d/g) || []).length, l = (s.match(/\p{L}/gu) || []).length; return Math.max(1.5, l * (AR.test(s) ? 1.18 : 1) + d * 3.2 + (/[%$€]|DA|دج/.test(s) ? 3 : 0)); };
const CPS = 14.5; // units per second at a natural, energetic narration pace

export function parseScript(txt) {
  const out = []; let gap = 0;
  for (const rawLine of txt.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const line = rawLine.trim(); if (line.startsWith('#')) continue;
    if (!line) { if (out.length) gap = Math.max(gap, 0.6); continue; }
    const p = /^\[pause\s+([\d.]+)\]$/i.exec(line); if (p) { gap = Math.max(gap, +p[1]); continue; }
    out.push({ text: line, gap }); gap = 0;
  }
  return out;
}
const tokens = (text) => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
const units = (text) => tokens(text).reduce((a, w) => a + weight(w), 0);
function spread(text, start, end, active) { // give each word its share of the time in which there is actually sound
  const ws = tokens(text), tot = ws.reduce((a, w) => a + weight(w), 0), segs = active && active.length ? active : [[start, end]], len = segs.reduce((a, [x, y]) => a + y - x, 0);
  const at = (u) => { let r = u * len; for (const [x, y] of segs) { if (r <= y - x + 1e-9) return x + r; r -= y - x; } return segs.at(-1)[1]; };
  let acc = 0; return ws.map((w) => { const s = at(acc / tot + 1e-7); acc += weight(w); return { w, s, e: at(acc / tot) }; });
}
export function estimate(script, speed = 1) {
  let t = 0.3; return script.map((l, i) => {
    t += i ? Math.max(0.28, l.gap) : 0; const d = Math.max(0.9, units(l.text) / CPS / speed), start = t; t += d;
    return { text: l.text, start, end: t, words: spread(l.text, start, t) };
  });
}
// where is someone speaking? energy in 10 ms steps against a threshold that adapts to the recording's own noise
export function speech(pcm, sr = 16000) {
  const hop = sr / 100, n = Math.floor(pcm.length / hop), db = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < hop; k++) { const v = pcm[i * hop + k] / 32768; s += v * v; } db[i] = 10 * Math.log10(s / hop + 1e-10); }
  const sorted = [...db].sort((a, b) => a - b), q = (p) => sorted[Math.min(n - 1, Math.floor(p * n))] ?? -100, lo = q(0.05), hi = q(0.9), thr = Math.max(-55, Math.min(hi - 12, lo + (hi - lo) * 0.35));
  const segs = []; let a = -1, quiet = 0;
  for (let i = 0; i <= n; i++) {
    const on = i < n && db[i] > thr;
    if (on) { if (a < 0) a = i; quiet = 0; } else if (a >= 0 && (++quiet >= 9 || i === n)) { const b = i - quiet + 1; if (b - a >= 6) segs.push([a / 100, b / 100]); a = -1; quiet = 0; }
  }
  return { segments: segs, duration: pcm.length / sr };
}
// match N known lines to the recording: pick N-1 of its pauses, in order, so each line gets about its share of the speech
export function align(script, { segments: S, duration }) {
  const N = script.length, U = script.map((l) => units(l.text)), total = U.reduce((a, b) => a + b, 0), said = S.reduce((a, [x, y]) => a + y - x, 0), rate = said / total;
  const cum = [0]; S.forEach(([x, y]) => cum.push(cum.at(-1) + y - x));
  let cuts, note = '';
  if (S.length >= N) {
    const G = S.length, INF = 1e18, cost = Array.from({ length: N + 1 }, () => new Float64Array(G + 1).fill(INF)), from = Array.from({ length: N + 1 }, () => new Int32Array(G + 1)); cost[0][0] = 0;
    for (let i = 1; i <= N; i++) for (let j = i; j <= G - (N - i); j++) for (let k = i - 1; k < j; k++) {
      if (cost[i - 1][k] >= INF) continue;
      const want = U[i - 1] * rate, err = (cum[j] - cum[k] - want) / (0.35 * want + 0.25), pause = j < G ? S[j][0] - S[j - 1][1] : 1, c = cost[i - 1][k] + err * err - 1.6 * Math.log(Math.min(1.2, pause) / 0.2);
      if (c < cost[i][j]) { cost[i][j] = c; from[i][j] = k; }
    }
    cuts = [G]; for (let i = N, j = G; i > 0; i--) { j = from[i][j]; cuts.unshift(j); }
  } else note = `only ${S.length} pauses-separated pieces were heard for ${N} lines, so the line breaks are proportional guesses. Listen to a few, or get an SRT and pass --srt.`;
  let acc = 0; const lines = script.map((l, i) => {
    let act;
    if (cuts) act = S.slice(cuts[i], cuts[i + 1]);
    else { const a = acc * rate, b = (acc += U[i]) * rate; act = S.map(([x, y], k) => [Math.max(x, x + a - cum[k]), Math.min(y, x + b - cum[k])]).filter(([x, y]) => y - x > 0.01); }
    const start = act[0][0], end = act.at(-1)[1]; return { text: l.text, start, end, words: spread(l.text, start, end, act), ratio: (act.reduce((s, [x, y]) => s + y - x, 0)) / (U[i] * rate) };
  });
  const odd = lines.map((l, i) => [l, i]).filter(([l]) => l.ratio > 1.7 || l.ratio < 0.55).map(([, i]) => i);
  if (!note && odd.length) note = `line(s) ${odd.join(', ')} got an unusual share of the recording. Was the script read exactly as written? Fix script.txt to match what was said and run again.`;
  return { lines, note, duration };
}
const sec = (s) => { const m = /(?:(\d+):)?(\d+):(\d+)[.,](\d+)/.exec(s); return (+m[1] || 0) * 3600 + +m[2] * 60 + +m[3] + +`0.${m[4]}`; };
// SRT, or whisper JSON ({segments:[{start,end,text,words:[{word,start,end}]}]}). If the script has the same number of lines, its spelling wins.
export function parseTimed(txt, script = []) {
  let L; txt = txt.replace(/^\uFEFF/, '').trim();
  if (/^[[{]/.test(txt)) {
    let j; try { j = JSON.parse(txt); } catch { j = txt.split('\n').filter(Boolean).map((l) => JSON.parse(l)); }
    const segs = Array.isArray(j) ? j : j.segments; if (!segs) throw new Error('no "segments" in the transcript JSON');
    L = segs.map((s) => ({ text: s.text.trim(), start: s.start, end: s.end, words: s.words?.length ? s.words.map((w) => ({ w: (w.word ?? w.w).trim(), s: w.start ?? w.s, e: w.end ?? w.e })) : spread(s.text, s.start, s.end) }));
  } else L = txt.split(/\r?\n\r?\n+/).map((b) => { const r = b.split(/\r?\n/), k = r.findIndex((x) => x.includes('-->')); if (k < 0) return null; const [a, z] = r[k].split('-->').map(sec), text = r.slice(k + 1).join(' ').trim(); return text ? { text, start: a, end: z, words: spread(text, a, z) } : null; }).filter(Boolean);
  L = L.filter((l) => l.words.length); if (!L.length) throw new Error('no timed lines found in the transcript');
  if (script.length === L.length) L = L.map((l, i) => (tokens(script[i].text).length === l.words.length ? { ...l, text: script[i].text, words: l.words.map((w, k) => ({ ...w, w: tokens(script[i].text)[k] })) } : { ...l, text: script[i].text, words: spread(script[i].text, l.start, l.end) }));
  return L;
}
export function toSrt(lines) {
  const f = (t) => { const ms = Math.round(t * 1000), p = (n, w = 2) => String(n).padStart(w, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
  return lines.map((l, i) => `${i + 1}\n${f(l.start)} --> ${f(l.end)}\n${l.text}\n`).join('\n');
}
