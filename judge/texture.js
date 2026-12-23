// What a sound is like, as an ear has it: not only how its loudness is spread from low to high, but how each part of it comes and goes, how fast, and which parts of it do so together.
// Two sounds with the same spectrum are told apart by the rest (McDermott and Simoncelli 2011): rain made to rain's spectrum alone is a hiss.
//   described(samples, rate, { event }) -> Float64Array, always as long    event: one thing that happens at the clip's beginning (a hit, a step): how it dies away is told as well. Else a stretch of what goes on.
//   PARTS  -> { spectrum, moves, rates, together, dies }: from where to where in it each kind of thing is told; loudness itself is no part of it
//   crowd(list of descriptions, their kinds) -> { kinds, near(d) -> [[kind, how far]...] nearest first, odd(d, kind) -> how far it is from the middle of its kind }
// It imports nothing: the same in node and in bro.
export const BANDS = 30, LOW = 60, HIGH = 12000, EVERY = 500;   // bands, Hz; envelopes a second
const RATES = [[3, 6], [6, 12], [12, 24], [24, 48], [48, 96], [96, 190]], APART = [1, 2, 3, 5, 8, 12], SLICES = [0, 0.012, 0.03, 0.07, 0.15, 0.3, 0.5], GROUPS = 10;
const erb = (f) => 21.4 * Math.log10(1 + 0.00437 * f), hz = (e) => (10 ** (e / 21.4) - 1) / 0.00437;

const TURNS = new Map(), turns = (h, way) => { let t = TURNS.get(way * h); if (!t) { t = [new Float64Array(h), new Float64Array(h)]; for (let k = 0; k < h; k++) { t[0][k] = Math.cos(way * Math.PI * k / h); t[1][k] = Math.sin(way * Math.PI * k / h); } TURNS.set(way * h, t); } return t; };
/** In place, n a power of two; way: -1 there, 1 back (not divided by n). */
export function fft(re, im, way) {
    const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    for (let len = 2; len <= n; len <<= 1) { const h = len >> 1, [C, S] = turns(h, way); for (let i = 0; i < n; i += len) for (let k = 0; k < h; k++) { const p = i + k, q = p + h, x = re[q] * C[k] - im[q] * S[k], y = re[q] * S[k] + im[q] * C[k]; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; } }
}
/** How loud each band is over time (squared, EVERY a second): each band's part of the spectrum moved down to nothing and turned back, small. */
export function envelopes(x, rate) {
    let n = 1; while (n < x.length) n <<= 1; const re = new Float64Array(n), im = new Float64Array(n); re.set(x); fft(re, im, -1);
    const long = x.length / rate, out = [], step = rate / n, e0 = erb(LOW), wide = (erb(HIGH) - e0) / (BANDS + 1), many = Math.max(8, Math.floor(long * EVERY));
    for (let b = 0; b < BANDS; b++) {
        const lo = hz(e0 + b * wide), hi = hz(e0 + (b + 2) * wide), a = Math.max(1, Math.ceil(lo / step)), z = Math.min(n / 2 - 1, Math.floor(hi / step)); let m = 2; while (m < 2 * (z - a + 1) || m * step < 2 * EVERY) m <<= 1; if (m > n) m = n;
        const r = new Float64Array(m), i = new Float64Array(m); for (let k = a; k <= z; k++) { const w = Math.cos(Math.PI * ((erb(k * step) - e0) / wide - b - 1) / 2), j = k - a; r[j] = re[k] * w; i[j] = im[k] * w; } fft(r, i, 1);
        const e = new Float64Array(many), per = m * step / EVERY; for (let t = 0; t < many; t++) { const f = t * per, g = f + per; let s = 0, c = 0; for (let k = Math.floor(f); k < g && k < m; k++) { s += r[k] * r[k] + i[k] * i[k]; c++; } e[t] = 4 * s / Math.max(1, c) / (n * n); } out.push(e);
    } return out;
}
const nR = RATES.length, nT = APART.reduce((s, d) => s + BANDS - d, 0), nD = GROUPS * (SLICES.length - 2);
export const PARTS = { spectrum: [0, BANDS], moves: [BANDS, 4 * BANDS], rates: [4 * BANDS, 4 * BANDS + BANDS * nR], together: [4 * BANDS + BANDS * nR, 4 * BANDS + BANDS * nR + nT], dies: [4 * BANDS + BANDS * nR + nT, 4 * BANDS + BANDS * nR + nT + nD] };
const LONG = PARTS.dies[1];

export function described(x, rate, { event = false } = {}) {
    const E = envelopes(x, rate), T = E[0].length, out = new Float64Array(LONG); let top = 0; for (const e of E) for (const v of e) top = Math.max(top, v); const floor = top * (event ? 10 ** -4.5 : 1e-7) + 1e-30;   // (70 dB under its loudest: what is less is not heard beside it. A hit, 45: what is under that is the place it was recorded in, and it would be known by its wind.)
    const level = E.map((e) => 10 * Math.log10(e.reduce((s, v) => s + v, 0) / T + floor)), middle = level.reduce((s, v) => s + v, 0) / BANDS; level.forEach((v, b) => { out[b] = v - middle; });
    // (An ear hears loudness, not power: some 0.3 of it.)
    const L = E.map((e) => e.map((v) => (v + floor) ** 0.15)), mean = L.map((l) => l.reduce((s, v) => s + v, 0) / T), sd = L.map((l, b) => Math.sqrt(l.reduce((s, v) => s + (v - mean[b]) ** 2, 0) / T) + 1e-12);
    let n = 1; while (n < T) n <<= 1; const step = EVERY / n;
    for (let b = 0; b < BANDS; b++) {
        let s3 = 0, s4 = 0; const re = new Float64Array(n), im = new Float64Array(n); for (let t = 0; t < T; t++) { const u = (L[b][t] - mean[b]) / sd[b]; s3 += u ** 3; s4 += u ** 4; re[t] = u * (0.5 - 0.5 * Math.cos(2 * Math.PI * (t + 0.5) / T)); }
        out[BANDS + b] = Math.log(sd[b] / mean[b] + 1e-3); out[2 * BANDS + b] = Math.sign(s3) * Math.log1p(Math.abs(s3 / T)); out[3 * BANDS + b] = Math.log(s4 / T);
        fft(re, im, -1); const p = RATES.map(([f, g]) => { let s = 1e-9; for (let k = Math.max(1, Math.ceil(f / step)); k < g / step && k < n / 2; k++) s += re[k] ** 2 + im[k] ** 2; return s; }), all = p.reduce((s, v) => s + v, 0); p.forEach((v, r) => { out[PARTS.rates[0] + b * nR + r] = Math.log(v / all + 1e-4); });
    }
    let o = PARTS.together[0]; for (const d of APART) for (let b = 0; b + d < BANDS; b++) { let s = 0; for (let t = 0; t < T; t++) s += (L[b][t] - mean[b]) * (L[b + d][t] - mean[b + d]); out[o++] = Math.atanh(Math.max(-0.98, Math.min(0.98, s / T / sd[b] / sd[b + d]))); }
    // How it dies away: each slice of time against its first, a few bands together.
    if (event) for (let g = 0; g < GROUPS; g++) { const S = SLICES.slice(1).map((to, k) => { const a = Math.round(SLICES[k] * EVERY), z = Math.min(T, Math.round(to * EVERY)); let s = 0, c = 0; for (let b = 3 * g; b < 3 * g + 3; b++) for (let t = a; t < z; t++) { s += E[b][t]; c++; } return c ? 10 * Math.log10(s / c + floor) : 10 * Math.log10(floor); }); for (let k = 1; k < S.length; k++) out[PARTS.dies[0] + g * (S.length - 1) + k - 1] = (S[k] - S[0]) / 10; }
    return out;
}

/** The loudest `long` seconds of a clip, for what goes on: [from, to] in samples. */
export function fullest(x, rate, long) { const n = Math.round(long * rate); if (x.length <= n) return [0, x.length]; const h = Math.round(0.1 * rate), P = []; for (let i = 0; i + h <= x.length; i += h) { let s = 0; for (let k = i; k < i + h; k++) s += x[k] * x[k]; P.push(s); } const m = Math.floor(n / h); let s = 0, best = -1, at = 0; for (let i = 0; i < P.length; i++) { s += P[i] - (i >= m ? P[i - m] : 0); if (i >= m - 1 && s > best) { best = s; at = i - m + 1; } } return [at * h, at * h + n]; }

/** Kinds told apart by all that is told of them: how far one is from the middle of a kind is counted in how much those of one kind differ among themselves, whatever goes together counted once.
 *  use: names of PARTS, if not all; ease: 0..1, how little is trusted of what goes with what (many things are told, and there may be few to learn from). */
export function crowd(D, of, { use = Object.keys(PARTS), ease = 0.7 } = {}) {
    const at = use.flatMap((k) => Array.from({ length: PARTS[k][1] - PARTS[k][0] }, (_, i) => PARTS[k][0] + i)), m = at.length, kinds = [...new Set(of)], M = kinds.map(() => new Float64Array(m)), n = kinds.map(() => 0), which = of.map((k) => kinds.indexOf(k));
    D.forEach((d, i) => { n[which[i]]++; at.forEach((a, j) => { M[which[i]][j] += d[a]; }); }); M.forEach((v, k) => { for (let j = 0; j < m; j++) v[j] /= n[k]; });
    // (Each kind counts alike, however many there are of it.)
    const S = Array.from({ length: m }, () => new Float64Array(m)), v = new Float64Array(m); D.forEach((d, i) => { const k = which[i], w = 1 / n[k] / kinds.length; for (let j = 0; j < m; j++) v[j] = d[at[j]] - M[k][j]; for (let a = 0; a < m; a++) { const r = S[a], q = w * v[a]; for (let b = 0; b <= a; b++) r[b] += q * v[b]; } });
    const own = S.map((r, a) => r[a] + 1e-4); for (let a = 0; a < m; a++) for (let b = 0; b <= a; b++) S[a][b] = a === b ? own[a] : S[a][b] * (1 - ease);
    for (let a = 0; a < m; a++) for (let b = 0; b <= a; b++) { let s = S[a][b]; const A = S[a], B = S[b]; for (let k = 0; k < b; k++) s -= A[k] * B[k]; S[a][b] = a === b ? Math.sqrt(Math.max(1e-9, s)) : s / S[b][b]; }
    const flat = new Float64Array(m * (m + 1) / 2); S.forEach((r, a) => flat.set(r.subarray(0, a + 1), a * (a + 1) / 2)); const c = { kinds, at, flat, centres: [] }; c.centres = M.map((v) => evened(c, v)); return asked(c);
}
/** What is told, turned so that each number of it differs by one within a kind and none goes with another: distances are then plain ones. */
function evened({ flat, at }, v) { const m = at.length, y = new Float64Array(m); for (let a = 0, o = 0; a < m; o += ++a) { let u = v[a]; for (let k = 0; k < a; k++) u -= flat[o + k] * y[k]; y[a] = u / flat[o + a]; } return y; }
/** A crowd to be asked, from its bare numbers (kinds, at, flat, centres: they can be sent to a worker). even(d): see evened; from(e, kind): how far one so turned is from the middle of a kind. */
export function asked(c) {
    const m = c.at.length, even = (d) => evened(c, c.at.map((a) => d[a])), from = (e, kind) => { const q = c.centres[c.kinds.indexOf(kind)]; let s = 0; for (let a = 0; a < m; a++) s += (e[a] - q[a]) ** 2; return Math.sqrt(s / m); };
    return { ...c, even, from, bare: c, odd: (d, kind) => from(even(d), kind), near: (d) => { const e = even(d); return c.kinds.map((k) => [k, from(e, k)]).sort((a, b) => a[1] - b[1]); } };
}
