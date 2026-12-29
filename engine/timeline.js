// timeline.js: every animation reads its time from here, so a new voiceover only means a new timing.js.
// window.TIMING is written by tools/timing.mjs: { mode, voice, duration, lines: [{ text, start, end, gap, words: [{ w, s, e }] }] }
(function () {
  window.makeTimeline = function (TIMING, BEATS) {
    const L = TIMING.lines, clean = (s) => String(s).toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[^\p{L}\p{N}]+/gu, '');
    const line = (i) => { if (!L[i]) throw new Error(`timing.js has no line ${i} (it has ${L.length}). Script and BEATS are out of step.`); return L[i]; };
    const T = { lines: L, end: TIMING.duration, voice: !!TIMING.voice, line };
    // seconds at fraction u of line i (0 = first word starts, 1 = last word ends)
    T.at = (i, u = 0) => U.lerp(line(i).start, line(i).end, u);
    // seconds when a word of line i is said. w = the word (or how it starts), or its index
    T.word = (i, w) => {
      const ws = line(i).words, k = clean(w);
      const hit = typeof w === 'number' ? ws[w] : ws.find((x) => clean(x.w) === k) || ws.find((x) => clean(x.w).startsWith(k)) || ws.find((x) => clean(x.w).includes(k));
      if (!hit) throw new Error(`line ${i} has no word "${w}". Its words: ${ws.map((x) => x.w).join(' | ')}`);
      return hit.s;
    };
    // progress 0..1 of an animation starting at second t0 and lasting d seconds
    T.p = (t, t0, d = 0.5) => U.clamp((t - t0) / d);
    // BEATS = [{ id, from: firstLine, to: lastLine }] -> T.beat(id) = { start, end, p(t) }. A beat holds until the next one starts.
    const B = {};
    (BEATS || []).forEach((b, i) => {
      const nx = BEATS[i + 1], start = i ? line(b.from).start : 0, end = nx ? line(nx.from).start : TIMING.duration;
      B[b.id] = { ...b, start, end, said: line(b.to ?? b.from).end, p: (t) => U.clamp((t - start) / (end - start)) };
    });
    T.beat = (id) => { if (!B[id]) throw new Error('no beat ' + id); return B[id]; };
    T.current = (t) => { let id = BEATS[0].id; for (const b of BEATS) if (t >= B[b.id].start) id = b.id; return id; };
    return T;
  };
})();
