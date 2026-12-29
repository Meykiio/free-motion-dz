// sound.js: every sound is computed sample by sample, with no audio files. The whole score is mixed into one stereo track,
// so what the preview plays and what the MP4 contains are the same numbers.
//   VIDEO.sound = (k) => { k.hit('pop', 1.2, { vol: 0.8, pan: -0.3 }); k.note(2, 'A4', { wave: 'pluck' }); k.pad(0, 12); }
// small: true marks frequent little sounds: they step back when there is a voice, and pads and rooms go silent.
(function () {
  const SOUND = (window.SOUND = {}), TAU = Math.PI * 2, SEMI = { c: -9, d: -7, e: -5, f: -4, g: -2, a: 0, b: 2 };
  // 'A4' = 440, sharps 'C#5', flats 'Eb3', or a plain number of Hz
  const hz = (SOUND.hz = (n) => { if (typeof n === 'number') return n; const s = n.toLowerCase(), alt = s[1] === '#' ? 1 : s[1] === 'b' && s.length > 2 ? -1 : 0; return 440 * 2 ** ((SEMI[s[0]] + alt) / 12 + Number(s.slice(-1)) - 4); });

  function studio(sr, seconds, voice) {
    const N = Math.ceil(seconds * sr), L = new Float32Array(N), R = new Float32Array(N), E = new Float32Array(N), LEVEL = voice ? 0.75 : 1;
    // add one sound: gen(t) returns its sample at t seconds after its start
    const lay = (t0, len, o, gen) => {
      const v = (o.vol ?? 1) * LEVEL * (voice && o.small ? 0.5 : 1), a = (U.clamp(o.pan || 0, -1, 1) + 1) * Math.PI / 4, l = v * Math.cos(a) * 1.3, r = v * Math.sin(a) * 1.3, e = v * (o.room || 0), s = Math.round(t0 * sr), n = Math.round(len * sr);
      for (let i = 0; i < n; i++) { const x = gen(i / sr); if (s + i >= 0 && s + i < N) { L[s + i] += x * l; R[s + i] += x * r; E[s + i] += x * e; } }
    };
    // two-pole resonant filter: band, low or high
    const filter = (kind) => { let lo = 0, bd = 0; return (x, f, width) => { const g = 2 * Math.sin(Math.PI * Math.min(f, sr / 7) / sr); lo += g * bd; const hi = x - lo - width * bd; bd += g * hi; return kind === 'low' ? lo : kind === 'high' ? hi : bd * width; }; };
    const env = (t, len, at) => (t < at ? t / at : Math.exp(-5 * (t - at) / (len - at)) * Math.min(1, (len - t) * 60));

    // a pitched sound. wave: sine | soft | hollow | reed | pluck (a real plucked string). to = glide target
    function note(t0, pitch, o = {}) {
      const f0 = hz(pitch), f1 = o.to ? hz(o.to) : f0, len = o.len || 0.4, at = o.attack ?? 0.004, vol = { ...o, vol: (o.vol ?? 1) * 0.3 }; let ph = 0;
      if (o.wave === 'pluck') {
        const P = Math.max(2, Math.round(sr / f0)), str = new Float32Array(P), r = U.rng('s' + f0 + t0); let last = 0, j = 0; for (let i = 0; i < P; i++) { last = U.lerp(r() * 2 - 1, last, o.dark ?? 0.45); str[i] = last; }
        const damp = 0.5 ** (1 / (f0 * len * 0.22)); return lay(t0, len, vol, (t) => { const n = (j + 1) % P, x = str[j]; str[j] = (x + str[n]) * 0.5 * damp; j = n; return x * 2.2 * Math.min(1, (len - t) * 40); });
      }
      const W = { sine: (p) => Math.sin(p), soft: (p) => Math.sin(p) + Math.sin(p * 2) * 0.22 + Math.sin(p * 3) * 0.08, hollow: (p) => (Math.sin(p) + Math.sin(p * 3) / 3 + Math.sin(p * 5) / 5) * 0.8, reed: (p) => { let s = 0; for (let k = 1; k < 9; k++) s += Math.sin(p * k) / k; return s * 0.6; } }[o.wave || 'sine'];
      lay(t0, len, vol, (t) => { ph += TAU * f0 * (f1 / f0) ** Math.min(1, t / (o.glide || len)) / sr; return W(ph) * (o.hold ? Math.min(1, t / at, (len - t) / (len * 0.3)) : env(t, len, at)); });
    }
    // shaped noise: from/to = pitch of the band, width 0.1 (whistle) .. 2 (wide), swell = where it peaks (0..1), grit = rough texture
    function air(t0, o = {}) {
      const len = o.len || 0.3, r = U.rng('a' + t0 + (o.from || 0)), f = filter(o.kind || 'band'), a = o.from || 900, b = o.to || a, sw = o.swell ?? 0.02; let g = 1, next = 0;
      lay(t0, len, { ...o, vol: (o.vol ?? 1) * 0.55 }, (t) => { const u = t / len; if (o.grit && t >= next) { g = 1 - o.grit * r(); next = t + 0.008 + r() * 0.03; } return f(r() * 2 - 1, a * (b / a) ** u, o.width || 0.8) * g * (u < sw ? u / sw : ((1 - u) / (1 - sw)) ** (o.fall || 1.6)); });
    }
    // named sounds. o: vol, pan, small, len, pitch (1 = normal, 2 = an octave up)
    const HITS = {
      pop: (t, o, p) => note(t, 330 * p, { ...o, to: 760 * p, len: 0.09, glide: 0.05, wave: 'soft' }),
      tick: (t, o, p) => air(t, { ...o, len: 0.02, from: 5200 * p, width: 0.5 }),
      tap: (t, o, p) => { note(t, 980 * p, { ...o, len: 0.07, vol: o.vol * 0.5 }); air(t, { ...o, len: 0.015, from: 3000, vol: o.vol * 0.6 }); },
      knock: (t, o, p) => { note(t, 410 * p, { ...o, len: 0.08, wave: 'soft' }); note(t, 1130 * p, { ...o, len: 0.035, vol: o.vol * 0.4 }); },
      key: (t, o, p) => { air(t, { ...o, len: 0.03, from: 2300 * p, width: 0.7 }); note(t, 210, { ...o, len: 0.03, vol: o.vol * 0.4 }); },
      bell: (t, o, p) => [[1, 1, 1.5], [2.01, 0.4, 1], [2.99, 0.22, 0.6], [5.4, 0.1, 0.25]].forEach(([m, v, l]) => note(t, 784 * p * m, { room: 0.35, ...o, vol: o.vol * v * 0.7, len: l })),
      right: (t, o, p) => [0, 4, 7].forEach((s, i) => HITS.bell(t + i * 0.075, { ...o, vol: o.vol * 0.7 }, p * 2 ** (s / 12))),
      wrong: (t, o, p) => [0, 0.16].forEach((d, i) => note(t + d, 233 * p / (1 + i * 0.19), { ...o, wave: 'hollow', len: 0.2 + i * 0.1 })),
      thump: (t, o, p) => { note(t, 115 * p, { ...o, to: 46 * p, len: 0.32, glide: 0.12, vol: o.vol * 2.2 }); air(t, { ...o, kind: 'low', from: 420, len: 0.06, vol: o.vol * 0.8 }); },
      boom: (t, o, p) => { HITS.thump(t, o, p * 0.85); air(t, { room: 0.5, ...o, from: 1500, to: 240, len: 0.9, width: 1.2, vol: o.vol * 0.55, fall: 2.6 }); },
      stamp: (t, o, p) => { HITS.thump(t, { ...o, vol: o.vol * 0.7 }, 1.35 * p); air(t, { ...o, from: 1050, len: 0.07, width: 1.1, vol: o.vol * 0.9 }); },
      whoosh: (t, o, p) => air(t, { room: 0.15, ...o, len: o.len || 0.6, from: 260 * p, to: 1900 * p, swell: 0.62, width: 0.75, vol: o.vol * 0.8 }),
      slide: (t, o, p) => air(t, { ...o, len: o.len || 0.3, kind: 'low', from: 500 * p, to: 1300 * p, swell: 0.4, grit: 0.3, vol: o.vol * 0.4 }),
      paper: (t, o, p) => air(t, { ...o, len: o.len || 0.35, from: 2600 * p, to: 1700 * p, swell: 0.3, width: 1.3, grit: 0.9, vol: o.vol * 0.55 }),
      rip: (t, o, p) => air(t, { ...o, len: o.len || 0.28, from: 1300 * p, to: 3800 * p, swell: 0.7, width: 0.9, grit: 0.75, vol: o.vol * 0.7 }),
      land: (t, o, p) => { air(t, { ...o, kind: 'low', from: 800 * p, len: 0.09, vol: o.vol * 1.3 }); note(t, 145 * p, { ...o, to: 85, len: 0.09, vol: o.vol * 0.8 }); },
      pen: (t, o, p) => air(t, { ...o, len: o.len || 0.4, from: 2100 * p, to: 2500 * p, swell: 0.15, fall: 0.5, width: 0.45, grit: 0.7, vol: o.vol * 0.7 }),
      roll: (t, o, p) => { const l = o.len || 0.7; air(t, { ...o, kind: 'low', from: 380 * p, len: l, swell: 0.3, fall: 0.8, vol: o.vol * 1.1 }); for (let d = 0; d < l; d += 0.085) HITS.knock(t + d, { ...o, vol: o.vol * 0.13 }, 0.7); },
      ring: (t, o, p) => [0, 0.11, 0.22, 0.33].forEach((d, i) => note(t + d, (i % 2 ? 1180 : 1480) * p, { ...o, len: 0.1, hold: true, vol: o.vol * 0.35, wave: 'hollow' })),
      coin: (t, o, p) => { note(t, 1320 * p, { ...o, len: 0.08, wave: 'soft', vol: o.vol * 0.6 }); note(t + 0.07, 1980 * p, { ...o, len: 0.45, wave: 'soft', vol: o.vol * 0.6 }); },
      sparkle: (t, o, p) => { const r = U.rng('sp' + t); for (let i = 0; i < 7; i++) note(t + i * 0.045 + r() * 0.02, 1568 * p * 2 ** (r.pick([0, 2, 4, 7, 9, 12]) / 12), { room: 0.4, ...o, pan: r.range(-0.7, 0.7), len: 0.4, vol: o.vol * 0.22 }); },
      rise: (t, o, p) => { const l = o.len || 0.8; note(t, 170 * p, { ...o, to: 680 * p, len: l, attack: l * 0.9, wave: 'soft', vol: o.vol * 0.4 }); air(t, { ...o, len: l, from: 400, to: 3600, swell: 0.95, vol: o.vol * 0.4 }); },
      dum: (t, o, p) => { note(t, 128 * p, { ...o, to: 74 * p, len: 0.34, glide: 0.09, vol: o.vol * 2 }); air(t, { ...o, kind: 'low', from: 900, len: 0.025, vol: o.vol * 0.7 }); }, // hand drum, centre
      tek: (t, o, p) => { air(t, { ...o, from: 2700 * p, len: 0.06, width: 0.5, vol: o.vol }); note(t, 640 * p, { ...o, len: 0.05, vol: o.vol * 0.4 }); }, // hand drum, rim
      pour: (t, o, p) => { const l = o.len || 1.5, r = U.rng('w' + t); air(t, { ...o, len: l, from: 700 * p, to: 1700 * p, width: 0.35, swell: 0.08, fall: 0.35, grit: 0.35, vol: o.vol * 0.55 }); for (let d = 0.03; d < l - 0.08; d += 0.03 + r() * 0.07) { const f = (420 + 500 * d / l) * (0.8 + r() * 0.7); note(t + d, f, { ...o, to: f * 1.7, len: 0.045, vol: o.vol * 0.28 }); } },
    };
    const hit = (name, t, o = {}) => { if (!HITS[name]) throw new Error(`no sound called "${name}". There are: ${Object.keys(HITS).join(' ')}`); HITS[name](t, { ...o, vol: o.vol ?? 1 }, o.pitch || 1); };
    // soft chords under a part of the video. chords: one list of notes per bar
    function pad(t0, t1, o = {}) {
      if (voice) return; const bar = 240 / (o.bpm || 90), C = o.chords || [['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['C3', 'G3', 'E4'], ['G3', 'B3', 'D4']];
      for (let i = 0, t = t0; t < t1 - 0.2; i++, t += bar) C[i % C.length].forEach((n, j) => [-1, 1].forEach((d) => note(t, hz(n) * (1 + d * 0.0022), { len: Math.min(bar * 1.25, t1 - t), attack: bar * 0.3, hold: true, wave: 'soft', pan: (j - 1) * 0.35 * d, room: 0.3, vol: (o.vol ?? 1) * 0.085 })));
    }
    const room = (t0, t1, vol = 1) => { if (!voice) air(t0, { len: t1 - t0, kind: 'low', from: 260, swell: 0.1, fall: 0.3, vol: vol * 0.12 }); };
    // echo of a small room, soft limit, and a safe peak
    function finish() {
      const combs = [0.0297, 0.0371, 0.0411, 0.0437].map((s, i) => ({ b: new Float32Array(Math.round(s * sr)), i: 0, lp: 0, side: i % 2 }));
      for (let i = 0; i < N; i++) for (const c of combs) { const y = c.b[c.i]; c.lp += (y - c.lp) * 0.45; c.b[c.i] = E[i] + c.lp * 0.8; c.i = (c.i + 1) % c.b.length; if (c.side) L[i] += y * 0.35; else R[i] += y * 0.35; }
      let peak = 0; for (const side of [L, R]) side.forEach((v, i) => { side[i] = Math.tanh(v); if (Math.abs(side[i]) > peak) peak = Math.abs(side[i]); });
      const g = peak > 0.89 ? 0.89 / peak : 1; if (g < 1) for (let i = 0; i < N; i++) { L[i] *= g; R[i] *= g; } return { L, R, sr, peak };
    }
    return { hit, note, air, pad, room, finish, hz, voice, names: Object.keys(HITS) };
  }

  SOUND.render = (score, seconds, o = {}) => { const s = studio(o.rate || 48000, seconds, !!o.voice); score(s); return s.finish(); };
  // preview: play the finished mix from second `from`. Returns stop()
  let ac = null, last = null;
  SOUND.play = (score, seconds, from, o = {}) => {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
    if (!last || last.score !== score || last.voice !== !!o.voice) { const m = SOUND.render(score, seconds, { ...o, rate: ac.sampleRate }), b = ac.createBuffer(2, m.L.length, m.sr); b.copyToChannel(m.L, 0); b.copyToChannel(m.R, 1); last = { score, voice: !!o.voice, b }; }
    const src = ac.createBufferSource(); src.buffer = last.b; src.connect(ac.destination); src.start(0, Math.min(from, last.b.duration)); return () => { try { src.stop(); } catch { /* already over */ } };
  };
})();
