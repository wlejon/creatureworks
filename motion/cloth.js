// What moves those that are told by channels alone (the wraith, the cairn, the isle, the paper folk, the wire): keys, turns, and springs that draw a body toward what is asked of it.
//   acted(score, rate, REST, QUICK) -> { A (each channel at each step), of (which is where), n, from (s), wide }
// score: { time, before: s it stands before it begins, place: [[t, x, z, yaw]], wind: [[t, x, z, over]], parts: { channel: [[t, value, over]] } }; REST: its channels, and what each is when nothing is asked;
// QUICK: how fast (1/s) those go that do not swing past.
const mix = (a, b, t) => a + (b - a) * t; export const ease = (t) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };
export const keyed = (keys, rest) => (t) => { let v = rest; for (const [at, to, over = 0.5] of keys) { if (t <= at) break; v = mix(v, to, ease((t - at) / over)); } return v; };
export const mul = (a, b) => { const o = new Array(9); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o[3 * r + c] = a[3 * r] * b[c] + a[3 * r + 1] * b[3 + c] + a[3 * r + 2] * b[6 + c]; return o; }, app = (m, v) => [0, 1, 2].map((r) => m[3 * r] * v[0] + m[3 * r + 1] * v[1] + m[3 * r + 2] * v[2]), add = (a, b) => a.map((v, i) => v + b[i]);
export const rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }, ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }, rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };

/** Its body at a time: everything drawn in by springs, so that it overshoots a little and comes to rest. */
export function acted(score, rate, REST, QUICK) {
    const from = -(score.before ?? 1.5), n = Math.ceil((score.time - from) * rate) + 2, names = Object.keys(REST), ch = names.map((k) => keyed(score.parts?.[k] ?? [], REST[k])), all = [...ch], place = score.place ?? [[0, 0, 0, 0]], wind = score.wind ?? [];
    const way = (e) => (t) => { let v = place[0][e + 1] ?? 0; for (let i = 1; i < place.length; i++) { const a = place[i - 1], b = place[i]; if (t <= a[0]) break; v = mix(a[e + 1] ?? 0, b[e + 1] ?? 0, ease((t - a[0]) / (b[0] - a[0]))); } return v; }; all.push(way(0), way(1), way(2));
    const blown = (e) => keyed(wind.map(([t, x, z, over]) => [t, e ? z : x, over ?? 0.8]), 0); all.push(blown(0), blown(1)); names.push('x', 'z', 'yaw', 'wx', 'wz');
    const A = new Float32Array(n * names.length), v = new Float64Array(names.length), p = all.map((f) => f(0.1)), dt = 1 / rate, of = Object.fromEntries(names.map((k, i) => [k, i]));
    for (let s = 0; s < n; s++) { const t = from + s * dt; for (let k = 0; k < names.length; k++) { const to = all[k](Math.max(0.1, t)); /* (what is asked of it at 0 is so from the first) */ const w = QUICK[names[k]] ?? (names[k] === 'up' ? 6 : 9), z = QUICK[names[k]] ? 1 : 0.72, h = dt / 4; for (let q = 0; q < 4; q++) { v[k] += h * (w * w * (to - p[k]) - 2 * z * w * v[k]); p[k] += h * v[k]; } A[s * names.length + k] = p[k]; } }
    return { A, of, n, from, wide: names.length };
}
