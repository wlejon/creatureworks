// What a whistling throat does, read off a recording: each note's pitch and loudness along it, a few points each.
//   bro-headless --no-gpu --grant files tests/_smoke_app sound/trace.js -- <recording> <from, s> <to, s> <lowest, Hz> <highest, Hz> [dB under the loudest that still counts: 30] [out.json]
// -> notes: [{ t (s), long (s), of: [[ms, Hz, dB]...] }]: whistled() (songs.js) sounds them again.
const [file, from, to, lo, hi, under = '30', path] = bro.app.argv, clip = bro.ear.load(file), sr = clip.sampleRate, N = 1024, HOP = Math.round(sr * 0.002), FRAME = Math.round(sr * 0.0107);
const re = new Float64Array(N), im = new Float64Array(N), cut = clip.samples.subarray(Math.round(from * sr), Math.round(to * sr)), bin = sr / N, a = Math.max(2, Math.floor(lo / bin)), b = Math.min(N / 2 - 2, Math.ceil(hi / bin));
function fft() { for (let i = 1, j = 0; i < N; i++) { let k = N >> 1; for (; j & k; k >>= 1) j ^= k; j ^= k; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } } for (let n = 2; n <= N; n <<= 1) { const w = -2 * Math.PI / n; for (let i = 0; i < N; i += n) for (let k = 0; k < n / 2; k++) { const c = Math.cos(w * k), s = Math.sin(w * k), p = i + k, q = p + n / 2, x = re[q] * c - im[q] * s, y = re[q] * s + im[q] * c; re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; } } }
const F = []; for (let o = 0; o + FRAME < cut.length; o += HOP) {
    re.fill(0); im.fill(0); for (let i = 0; i < FRAME; i++) re[i] = cut[o + i] * (0.5 - 0.5 * Math.cos(2 * Math.PI * (i + 0.5) / FRAME)); fft();
    const m = (k) => Math.log(re[k] * re[k] + im[k] * im[k] + 1e-20), P = []; for (let k = a; k <= b; k++) { const v = m(k); if (v > m(k - 1) && v >= m(k + 1)) { const l = m(k - 1), r = m(k + 1), d = 0.5 * (l - r) / (l - 2 * v + r); P.push({ f: (k + d) * bin, db: 4.343 * (v - 0.25 * (l - r) * d) }); } }
    P.sort((x, y) => y.db - x.db); F.push(P.slice(0, 3));
}
const most = Math.max(...F.map((p) => p[0]?.db ?? -200)), least = most - Number(under), step = HOP / sr, live = [], done = [];
// Each loud enough peak goes on with the line nearest it in pitch; a line that finds none for 3 frames is a note.
for (const [i, P] of F.entries()) {
    const free = P.filter((p) => p.db > least);
    for (const L of live) { const e = L.of.at(-1), was = L.of.at(-2), guess = was && e[0] - was[0] === 1 ? e[1] + 0.7 * (e[1] - was[1]) : e[1]; let best = -1, near = 0.075; for (const [k, p] of free.entries()) { const d = Math.min(Math.abs(Math.log(p.f / guess)), Math.abs(Math.log(p.f / e[1]))); if (d < near) { near = d; best = k; } } if (best >= 0) { const [p] = free.splice(best, 1); L.of.push([i, p.f, p.db]); L.last = i; } }
    for (let k = live.length - 1; k >= 0; k--) if (i - live[k].last > 2) done.push(...live.splice(k, 1));
    // (A weaker one beside a loud one is its smear, unless it stands by itself.)
    for (const p of free) if (p === P[0] || p.db > P[0].db - 14) live.push({ of: [[i, p.f, p.db]], last: i });
}
done.push(...live); const notes = [];
/** The fewest points that keep within 1.2 % of its pitch and 2.5 dB. */
const thin = (A, i, j, keep) => { let worst = 1, at = -1; for (let k = i + 1; k < j; k++) { const u = (A[k][0] - A[i][0]) / (A[j][0] - A[i][0]), e = Math.max(Math.abs(Math.log(A[k][1] / (A[i][1] + (A[j][1] - A[i][1]) * u))) / 0.012, Math.abs(A[k][2] - (A[i][2] + (A[j][2] - A[i][2]) * u)) / 2.5); if (e > worst) { worst = e; at = k; } } if (at < 0) return; thin(A, i, at, keep); keep.add(at); thin(A, at, j, keep); };
for (const L of done.sort((x, y) => x.of[0][0] - y.of[0][0])) { const A = L.of; if (A.length < 8) continue; const keep = new Set([0, A.length - 1]); thin(A, 0, A.length - 1, keep); const t0 = A[0][0]; notes.push({ t: +(t0 * step).toFixed(3), long: +((A.at(-1)[0] - t0) * step).toFixed(3), of: [...keep].sort((x, y) => x - y).map((k) => [Math.round((A[k][0] - t0) * step * 1000), Math.round(A[k][1]), Math.round(A[k][2] - most)]) }); }
for (const n of notes) console.log(`TRACE ${n.t.toFixed(3)} +${n.long.toFixed(3)}: ${n.of.map((p) => p.join(' ')).join(' | ')}`);
if (path) require('fs').writeFileSync(path, JSON.stringify(notes));
