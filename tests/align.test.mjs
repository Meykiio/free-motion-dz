// node --test
import assert from 'node:assert/strict';
import test from 'node:test';
import { align, estimate, parseScript, parseTimed, speech, toSrt } from '../tools/lib/align.mjs';

const SCRIPT = 'علاش قهوتك تطلع مرّة كل صباح؟\nالسر في الماء.\n\n[pause 1.5]\n# note\nخلي الماء يهبط لـ 93 درجة.\nجربها غدوة.';
test('script: sentences, pauses, notes', () => {
  const s = parseScript(SCRIPT); assert.equal(s.length, 4); assert.deepEqual(s.map((l) => l.gap), [0, 0, 1.5, 0]);
});
test('estimate: in order, words inside their line, pauses kept, speed works', () => {
  const s = parseScript(SCRIPT), L = estimate(s);
  L.forEach((l, i) => { assert.ok(l.end > l.start); if (i) assert.ok(l.start > L[i - 1].end); l.words.forEach((w, k) => { assert.ok(w.s >= l.start - 1e-6 && w.e <= l.end + 1e-6 && w.e > w.s); if (k) assert.ok(w.s >= l.words[k - 1].e - 1e-6); }); });
  assert.ok(Math.abs(L[2].start - L[1].end - 1.5) < 1e-6); assert.ok(estimate(s, 1.3).at(-1).end < L.at(-1).end);
});
// a fake recording: tone bursts for speech, faint noise for silence
const record = (parts, sr = 16000) => { const n = Math.round(parts.reduce((a, [d]) => a + d, 0) * sr), pcm = new Int16Array(n); let i = 0; for (const [d, on] of parts) for (let k = 0; k < Math.round(d * sr) && i < n; k++, i++) pcm[i] = on ? 9000 * Math.sin(i * 0.12) : 20 * Math.sin(i * 1.7); return pcm; };
test('align: finds the line breaks even when lines have pauses inside them', () => {
  const s = parseScript(SCRIPT), d = estimate(s).map((l) => l.end - l.start), a = 1.18; // read slower than estimated
  const parts = [[0.4, 0], [d[0] * a * 0.5, 1], [0.15, 0], [d[0] * a * 0.5, 1], [0.6, 0], [d[1] * a, 1], [0.9, 0], [d[2] * a, 1], [0.5, 0], [d[3] * a, 1], [0.7, 0]];
  const { lines, note } = align(s, speech(record(parts))); assert.equal(note, '');
  const t1 = 0.4 + d[0] * a + 0.15 + 0.6, t2 = t1 + d[1] * a + 0.9, t3 = t2 + d[2] * a + 0.5;
  [0.4, t1, t2, t3].forEach((t, i) => assert.ok(Math.abs(lines[i].start - t) < 0.06, `line ${i}: ${lines[i].start} should be ${t}`));
});
test('align: warns when it has to guess', () => {
  const r = align(parseScript(SCRIPT), speech(record([[0.2, 0], [6, 1], [0.3, 0]]))); assert.equal(r.lines.length, 4); assert.match(r.note, /proportional/);
});
test('SRT round trip, and whisper JSON with the script\'s own spelling', () => {
  const L = estimate(parseScript(SCRIPT)), back = parseTimed(toSrt(L)); assert.equal(back.length, 4); assert.ok(Math.abs(back[2].start - L[2].start) < 0.002);
  const j = JSON.stringify({ segments: [{ start: 1, end: 2, text: ' jarbha ghodwa', words: [{ word: ' jarbha', start: 1, end: 1.4 }, { word: 'ghodwa', start: 1.5, end: 2 }] }] });
  const [l] = parseTimed(j, [{ text: 'جربها غدوة.' }]); assert.equal(l.words[1].w, 'غدوة.'); assert.equal(l.words[1].s, 1.5);
});
