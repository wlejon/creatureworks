// Where a body's weight goes, worked out from where its feet stand: say when and where each foot is set down, and how high the body is to be; how it sways over one foot before it
// lifts the other, how it leans into a start and out of a stop, where a leap goes, all follow. None of it is posed.
//   footfalls({ L: [x, z, yaw], R: [...] }, moves, time) -> { L: [plant...], R: [...] }     each foot's stands, one after the other: { from, to, at: [x, z], yaw, high }
//     moves    [{ foot, lift, land, to: [x, z, yaw], high }...]: it leaves the ground at `lift` and is down again at `land`, having gone `high` (m) over it
//   weigh(feet, { time, high(t), hz, gravity, soft }) -> { at(t) -> its middle, [x, y, z]; push(t) -> what the ground gives it, of its weight, [x, y, z]; air: [[from, to]...]; under(t) }
//     high     how high its middle is while it stands (keys); off the ground it falls as a thing falls, from as high as that says it left to as high as that says it lands
//     soft     how long a foot takes to be stood on, and to be let go (s)
//   heft(parts, AT) -> of(pose) -> the middle of all of it;  balanced(path, middle, { time }) -> the path its trunk has to go for that middle to go as weigh() has it
//   follow(of, { time, hz, quick, loose }) -> at(t): what goes after `of(t)` (a number, or several) as a thing on a spring does. quick: how fast it would swing (Hz); loose: 1 comes to rest, 0.4 swings on
// How: on its feet a body goes as an upside down pendulum does, x'' = (what lifts it / how high it is) (x - where it is pressed from); that, all through the act at once, with both ends at rest, has one answer.
import { clamp, smooth } from '../bodies/vec.js';

export function footfalls(first, moves, time) {
    const feet = {}; for (const k of Object.keys(first)) { const [x, z, yaw = 0] = first[k]; feet[k] = [{ from: -10, to: time + 10, at: [x, z], yaw, high: 0 }]; }
    for (const m of [...moves].sort((a, b) => a.lift - b.lift)) { const l = feet[m.foot], was = l.at(-1); if (m.lift < was.from) throw new Error(`footfalls: ${m.foot} is lifted at ${m.lift} s, before it is down (${was.from} s)`); was.to = m.lift; l.push({ from: m.land, to: time + 10, at: [m.to[0], m.to[1]], yaw: m.to[2] ?? was.yaw, high: m.high ?? 0.1 }); }
    return feet;
}

export function weigh(feet, { time, high, hz = 240, gravity: G = 9.81, soft = 0.16 }) {
    const N = Math.ceil(time * hz) + 1, all = Object.values(feet), dt = 1 / hz, y = new Float64Array(N), up = new Float64Array(N), px = new Float64Array(N), pz = new Float64Array(N), flown = new Uint8Array(N);
    // How much each foot is stood on: all at once where it lands alone, taken over slowly from the one that bears it now.
    const down = (l, t) => { let w = 0; for (const s of l) if (t >= s.from && t <= s.to) { const d = Math.min(soft, 0.5 * (s.to - s.from)); w = Math.max(w, Math.min(smooth(s.from, s.from + d, t), smooth(s.to, s.to - d, t)) + 1e-5); } return w; }, on = (l, t) => l.find((s) => t >= s.from && t <= s.to);
    const under = (t) => { let X = 0, Z = 0, W = 0; for (const l of all) { const w = down(l, t); if (!w) continue; const s = on(l, t); X += w * s.at[0]; Z += w * s.at[1]; W += w; } return W ? [X / W, Z / W] : null; };
    for (let i = 0; i < N; i++) { const t = i * dt, p = under(t); y[i] = high(t); if (p) [px[i], pz[i]] = p; else flown[i] = 1; }
    // Off the ground: as a thing falls. Before it, its legs send it up; after, they take it: its height meets the fall's, speed for speed, within `load` and `take`.
    const air = []; for (let i = 0; i < N; i++) if (flown[i]) { let j = i; while (j + 1 < N && flown[j + 1]) j++; air.push([i - 1, j + 1]); i = j; }
    const join = (a, b, y0, v0, y1, v1) => { const T = (b - a) * dt; for (let i = a; i <= b; i++) { const u = (i - a) / (b - a), u2 = u * u, u3 = u2 * u; y[i] = (2 * u3 - 3 * u2 + 1) * y0 + (u3 - 2 * u2 + u) * T * v0 + (3 * u2 - 2 * u3) * y1 + (u3 - u2) * T * v1; } };
    for (const [a, b] of air) {
        const T = (b - a) * dt, y0 = high(a * dt), y1 = high(b * dt), v0 = (y1 - y0) / T + G * T / 2, v1 = v0 - G * T; for (let i = a; i <= b; i++) { const s = (i - a) * dt; y[i] = y0 + v0 * s - G * s * s / 2; }
        const load = Math.max(0, a - Math.round(0.20 * hz)), take = Math.min(N - 1, b + Math.round(0.24 * hz)), slope = (i) => (high((i + 1) * dt) - high((i - 1) * dt)) * hz / 2; join(load, a, high(load * dt), slope(load), y0, v0); join(b, take, y1, v1, high(take * dt), slope(take));
    }
    for (let i = 1; i < N - 1; i++) up[i] = (y[i + 1] - 2 * y[i] + y[i - 1]) * hz * hz; up[0] = up[1]; up[N - 1] = up[N - 2];
    // (A fall's ends are one step wide: what is pushed there is taken over a few.)
    const lifted = new Float64Array(N); for (let i = 0; i < N; i++) { let s = 0, n = 0; for (let k = -6; k <= 6; k++) { const j = clamp(i + k, 0, N - 1); s += up[j]; n++; } lifted[i] = flown[i] ? 0 : clamp((G + s / n) / Math.max(0.1, y[i]), 0.5, 80); }
    const solve = (p) => { // (x[i-1] - (2 + k) x[i] + x[i+1] = -k p[i]; at both ends it stands over its feet)
        const c = new Float64Array(N), d = new Float64Array(N), x = new Float64Array(N); c[0] = 0; d[0] = p[0]; for (let i = 1; i < N - 1; i++) { const k = lifted[i] * dt * dt, m = -(2 + k) - c[i - 1]; c[i] = 1 / m; d[i] = (-k * p[i] - d[i - 1]) / m; } x[N - 1] = p[N - 1]; for (let i = N - 2; i >= 0; i--) x[i] = d[i] - c[i] * x[i + 1]; return x; };
    const x = solve(px), z = solve(pz), read = (A, t) => { const f = clamp(t * hz, 0, N - 1.001), i = Math.floor(f); return A[i] + (f - i) * (A[i + 1] - A[i]); }, bend = (A, t) => { const h = 6 * dt; return (read(A, t + h) - 2 * read(A, t) + read(A, t - h)) / (h * h); };
    return { at: (t) => [read(x, t), read(y, t), read(z, t)], push: (t) => [bend(x, t) / G, 1 + bend(y, t) / G, bend(z, t) / G], air: air.map(([a, b]) => [a * dt, b * dt]), under };
}

/** What each bone's part weighs and where its middle is as made, by its volume: from a body's parts() (round-ended rods), UP and AT. of({ R, P }) -> the middle of all of it, posed so. */
export function heft(parts, AT) {
    const L = parts.filter((p) => !p.cut).map(({ a, b, ra, rb, bone }) => { const h = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), m = Math.PI * (h * (ra * ra + ra * rb + rb * rb) / 3 + (ra ** 3 + rb ** 3) / 1.5); return { bone, m, at: [0, 1, 2].map((e) => (a[e] + b[e]) / 2 - AT[bone][e]) }; }), all = L.reduce((s, l) => s + l.m, 0);
    return ({ R, P }) => { const c = [0, 0, 0]; for (const { bone, m, at: [x, y, z] } of L) { const r = R[bone], p = P[bone]; for (let e = 0; e < 3; e++) c[e] += m / all * (p[e] + r[3 * e] * x + r[3 * e + 1] * y + r[3 * e + 2] * z); } return c; };
}
/** The same way gone, but by the middle of all that it is, its head and its legs too, not of its trunk alone. middle(t, path): where that is with its trunk going by `path`; twice over, since how it
 *  leans goes with how it is pushed. On its feet its height stays as said; in the air all of it falls as one. */
export function balanced(path, middle, { time, hz = 60, times = 2 }) {
    const n = Math.ceil(time * hz) + 2; let now = path;
    for (let k = 0; k < times; k++) {
        const off = Array.from({ length: n }, (_, i) => { const t = Math.min(time, i / hz), c = middle(t, now), p = now.at(t); return [c[0] - p[0], c[1] - p[1], c[2] - p[2]]; }), read = (t, e) => { const f = clamp(t * hz, 0, n - 1.001), i = Math.floor(f); return off[i][e] + (f - i) * (off[i + 1][e] - off[i][e]); };
        now = { ...path, at: (t) => { const [x, y, z] = path.at(t), a = path.air.find(([p, q]) => t > p && t < q); return [x - read(t, 0), a ? y - read(t, 1) + read(a[0], 1) + (t - a[0]) / (a[1] - a[0]) * (read(a[1], 1) - read(a[0], 1)) : y, z - read(t, 2)]; } };
    }
    return now;
}

export function follow(of, { time, hz = 240, quick = 2, loose = 0.7, from = 0 }) {
    const n = Math.ceil((time - from) * hz) + 2, a0 = [of(from)].flat(), K = a0.length, A = new Float64Array(n * K), v = new Float64Array(K), w = 2 * Math.PI * quick, dt = 1 / hz; A.set(a0);
    for (let i = 1; i < n; i++) { const to = [of(from + i * dt)].flat(); for (let k = 0; k < K; k++) { const x = A[(i - 1) * K + k]; v[k] += (w * w * (to[k] - x) - 2 * loose * w * v[k]) * dt; A[i * K + k] = x + v[k] * dt; } }
    return (t) => { const f = clamp((t - from) * hz, 0, n - 1.001), i = Math.floor(f), o = []; for (let k = 0; k < K; k++) o.push(A[i * K + k] + (f - i) * (A[(i + 1) * K + k] - A[i * K + k])); return K === 1 ? o[0] : o; };
}
