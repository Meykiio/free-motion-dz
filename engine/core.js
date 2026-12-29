// core.js: the small maths every style shares. Global U.
(function () {
  const U = (window.U = {});
  U.clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
  U.lerp = (a, b, u) => a + (b - a) * u;
  // eased progress 0..1. out = quick then calm, inOut = camera moves, back = lands with a little spring
  U.ease = {
    in: (u) => u * u * u * u,
    out: (u) => (u >= 1 ? 1 : 1.001 * (1 - Math.pow(2, -10 * u))),
    inOut: (u) => u * u * u * (u * (6 * u - 15) + 10),
    back: (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-6.2 * u) * Math.cos(8.6 * u) * (1 - u * u * u)),
  };
  // keyframes [[t, a, b, ...], ...] -> eased values at second t. Every camera in this repo is one of these
  U.keys = (K, t) => {
    let i = K.findIndex((k) => k[0] > t); if (i < 0) return K.at(-1).slice(1); if (i === 0) return K[0].slice(1);
    const a = K[i - 1], b = K[i], u = U.ease.inOut((t - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => U.lerp(v, b[j + 1], u));
  };
  // seeded random: the same seed always gives the same row of numbers
  U.rng = (seed = 1) => {
    let x = 2463534242; for (const ch of String(seed)) x = (x ^ (ch.charCodeAt(0) * 2654435)) * 48271 % 2147483647 | 1;
    const r = () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; };
    for (let i = 0; i < 6; i++) r();
    r.range = (a, b) => a + (b - a) * r(); r.int = (a, b) => a + Math.floor(r() * (b - a + 1)); r.pick = (list) => list[Math.floor(r() * list.length)];
    return r;
  };
  // smooth value noise, about -1..1. noise(x, y) or noise.layers(x, y, n) for a richer one
  U.noise = (seed = 1) => {
    const r = U.rng('n' + seed), T = Float32Array.from({ length: 4096 }, () => r() * 2 - 1), at = (i, j) => T[(i * 57 + j * 131 + ((i * j) & 63) * 7) & 4095], s = (u) => u * u * (3 - 2 * u);
    const n = (x, y = 0) => { const i = Math.floor(x), j = Math.floor(y), u = s(x - i), v = s(y - j); return U.lerp(U.lerp(at(i, j), at(i + 1, j), u), U.lerp(at(i, j + 1), at(i + 1, j + 1), u), v); };
    n.layers = (x, y, k = 3) => { let sum = 0, w = 1, tot = 0; for (let i = 0; i < k; i++) { sum += n(x * (1 << i) + i * 19, y * (1 << i) - i * 7) * w; tot += w; w *= 0.55; } return sum / tot; };
    return n;
  };
  // colours: '#rrggbb' or [r, g, b]
  U.rgb = (c) => (Array.isArray(c) ? c : [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  U.css = (c, a = 1) => { const [r, g, b] = U.rgb(c).map(Math.round); return `rgba(${r}, ${g}, ${b}, ${a})`; };
  U.mix = (a, b, u) => { const p = U.rgb(a), q = U.rgb(b); return p.map((v, i) => U.lerp(v, q[i], u)); };
  U.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  // text shortcut: U.text(ctx, 'hello', x, y, '800 40px "Inter"', colour, align)
  U.text = (c, s, x, y, font, col, align = 'left', base = 'alphabetic') => { c.font = font; c.fillStyle = col; c.textAlign = align; c.textBaseline = base; c.fillText(s, x, y); };
  // point at u along a curve a -> (bend) -> b, and a curve drawn up to progress p
  U.bend = (a, m, b, u) => { const p = U.lerp(a[0], m[0], u), q = U.lerp(a[1], m[1], u), r = U.lerp(m[0], b[0], u), s = U.lerp(m[1], b[1], u); return [U.lerp(p, r, u), U.lerp(q, s, u)]; };
  U.trace = (c, at, p, n = 36) => { c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(...at((p * i) / n)); };
})();
