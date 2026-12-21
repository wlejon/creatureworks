// A body as tubes along chains (its neck, trunk and tail, its head, its legs), for pictures/fit.js to fit to pictures' outlines. Each chain is
// stations along it. Each station has a centre C, shared by every layer of the body (its bones, its flesh, its coat), and for each layer the
// reach of its top U and of its bottom D (across the chain, in the picture's plane) and its half-width W (out of it). A ring's vertex at angle a
// is C + max(cos a, 0) U + max(-cos a, 0) D + sin a W: linear in them all, so a layer's mesh is Mc C + Mr R (C: the centres, a row of 3 each;
// R: that layer's U, D and W, three rows of 3 a station), and C and the R of each layer, fitted, are the body's numbers.
//   const T = tubes(chains, { frame: [1216, 832], ring: 16 })
//     chains: [{ name, rows: [[x, y, top, bottom, wide, out]...] (picture px; top/bottom across it, wide/out half its width and how far out of
//     the middle), stations, stiff (how much more its bends cost than a trunk's, 1), pin ([[station, weight]...]: held where it began) }]
//     -> { Mc (V x Kc), Mr (V x Kr), C0 (Kc x 3), R0 (Kr x 3), faces, Sc / Sr (each chain's second differences of C / of R), Dr (first
//        differences of R), N0 (Kr x 3: each R row's own outward way, so that R * N0 summed across is how far it reaches), V, Kc, Kr, of,
//        px(C, R) -> each chain's stations in px: [x, y, top, bottom, wide, out] }
// World: the frame's middle at 0, 1 = half its height, y up; x across, z out of the picture towards whoever looks at it.

const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** A line of rows resampled to n stations evenly along it. */
function resample(rows, n) {
    const s = [0]; for (let i = 1; i < rows.length; i++) s.push(s[i - 1] + Math.hypot(rows[i][0] - rows[i - 1][0], rows[i][1] - rows[i - 1][1]));
    const out = [];
    for (let k = 0; k < n; k++) {
        const at = s.at(-1) * k / (n - 1); let i = 0; while (i < rows.length - 2 && s[i + 1] < at) i++;
        out.push(lerp(rows[i], rows[i + 1], (at - s[i]) / Math.max(1e-9, s[i + 1] - s[i])));
    }
    return out;
}
/** A dense matrix of rows x cols from [row, col, value] cells. */
const dense = (rows, cols, cells) => { const m = new Float32Array(rows * cols); for (const [r, c, v] of cells) m[r * cols + c] += v; return m; };

export function tubes(chains, { frame = [1216, 832], ring = 16 } = {}) {
    const [FW, FH] = frame, half = FH / 2, w = ([x, y]) => [(x - FW / 2) / half, (half - y) / half];
    const of = [], C0 = [], R0 = [], N0 = [], mc = [], mr = [], faces = [], sc = [], sr = [], dr = [], pin = [];
    let V = 0;
    for (const c of chains) {
        const st = resample(c.rows, c.stations), fc = C0.length, fr = R0.length;
        st.forEach((r, i) => {
            const [x, y] = w(r), a = w(st[Math.max(0, i - 1)]), b = w(st[Math.min(st.length - 1, i + 1)]);
            let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
            let px = -ty, py = tx; if (px * -0.3 + py < 0) { px = -px; py = -py; }      // (across it: up, or forward, as it runs)
            C0.push([x, y, (r[5] ?? 0) / half]);
            R0.push([px * r[2] / half, py * r[2] / half, 0], [-px * r[3] / half, -py * r[3] / half, 0], [0, 0, r[4] / half]);
            N0.push([px, py, 0], [-px, -py, 0], [0, 0, 1]);
        });
        const n = st.length, v0 = V;
        for (let i = 0; i < n; i++) for (let k = 0; k < ring; k++) {
            const t = 2 * Math.PI * k / ring, co = Math.cos(t), si = Math.sin(t), q = fr + 3 * i;
            mc.push([V, fc + i, 1]); if (co > 1e-6) mr.push([V, q, co]); if (co < -1e-6) mr.push([V, q + 1, -co]); if (Math.abs(si) > 1e-6) mr.push([V, q + 2, si]);
            V++;
        }
        for (let i = 0; i + 1 < n; i++) for (let k = 0; k < ring; k++) {
            const a = v0 + i * ring + k, b = v0 + i * ring + (k + 1) % ring, cc = a + ring, d = b + ring;
            faces.push(a, cc, b, b, cc, d);
        }
        // (Its two ends closed, each by a fan round its centre.)
        for (const [i, flip] of [[0, false], [n - 1, true]]) {
            const mid = V++; mc.push([mid, fc + i, 1]);
            for (let k = 0; k < ring; k++) { const a = v0 + i * ring + k, b = v0 + i * ring + (k + 1) % ring; faces.push(...(flip ? [mid, a, b] : [mid, b, a])); }
        }
        // (Its bends, weighed by how stiff it is said to be: a squared cost, so each row by the root of it.)
        const k = Math.sqrt(c.stiff ?? 1);
        for (let i = 1; i + 1 < n; i++) {
            sc.push([[fc + i - 1, k], [fc + i, -2 * k], [fc + i + 1, k]]);
            for (let j = 0; j < 3; j++) sr.push([[fr + 3 * (i - 1) + j, k], [fr + 3 * i + j, -2 * k], [fr + 3 * (i + 1) + j, k]]);
        }
        for (let i = 1; i < n; i++) for (let j = 0; j < 3; j++) dr.push([[fr + 3 * (i - 1) + j, -1], [fr + 3 * i + j, 1]]);
        // (A station held where it began: what no outline can say, as where a leg joins a body that covers it.)
        for (const [i, wt] of c.pin ?? []) pin.push([fc + (i < 0 ? n + i : i), Math.sqrt(wt)]);
        of.push({ name: c.name, fc, fr, stations: n });
    }
    const Kc = C0.length, Kr = R0.length, op = (rows, K) => dense(rows.length, K, rows.flatMap((row, s) => row.map(([q, x]) => [s, q, x])));
    /** C and one layer's R (Float32Arrays of K x 3) back to each chain's stations in px: [x, y, top, bottom, wide, out]. */
    const px = (C, R) => Object.fromEntries(of.map(({ name, fc, fr, stations }) => [name, Array.from({ length: stations }, (_, i) => {
        const c = [0, 1, 2].map((d) => C[(fc + i) * 3 + d]), g = (j) => [0, 1, 2].map((d) => R[(fr + 3 * i + j) * 3 + d]), [U, D, W] = [0, 1, 2].map(g);
        return [c[0] * half + FW / 2, half - c[1] * half, Math.hypot(U[0], U[1]) * half, Math.hypot(D[0], D[1]) * half, Math.abs(W[2]) * half, c[2] * half].map((v) => Math.round(v * 10) / 10);
    })]));
    return {
        Mc: dense(V, Kc, mc), Mr: dense(V, Kr, mr), C0: new Float32Array(C0.flat()), R0: new Float32Array(R0.flat()), N0: new Float32Array(N0.flat()),
        faces: new Int32Array(faces), Sc: op(sc, Kc), Sr: op(sr, Kr), Dr: op(dr, Kr), sRows: [sc.length, sr.length, dr.length], V, Kc, Kr, of, px, half,
        // (Pc C - P0: how far each held station is from where it began, weighed.)
        Pc: op(pin.map(([q, k]) => [[q, k]]), Kc), P0: new Float32Array(pin.flatMap(([q, k]) => C0[q].map((v) => v * k))), pins: pin.length,
    };
}
