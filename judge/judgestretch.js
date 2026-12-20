// Finds where a creature's skin is pulled long, squeezed flat or wrung in an act, against how it was made: which part, when, how much of it. (A joint that closes squeezes the skin in its fold: that is no fault. A limb that is wrung thin, a neck drawn out like a hose, a pattern smeared down a leg are.)
//   bro-headless --no-gpu --grant files tests/_smoke_app judge/judgestretch.js -- <home> <act> [moments a second] [from] [to]
// For each part: how much of its skin is drawn longer than LONG times (at its worst), and when; how long the longest twentieth of it is drawn then; and how much of its own area it has left where it has least.
const [home, name, often = '2', from = '0', to = '1e9'] = bro.app.argv, say = (s) => console.log(`COURSE ${s}`), LONG = 1.6, FLAT = 0.35; const { skinned } = await import('../motion/skinned.js');
const K = skinned(home, name), { L, G, all, nb, n, p, edge, carry, W } = K, only = new Uint8Array(n);
// (Every so many of its pieces are enough: some twenty thousand.)
const each = Math.max(1, Math.round(K.I.length / 3 / 20000)), I = new Uint32Array(3 * Math.floor(K.I.length / 3 / each)); for (let t = 0; t < I.length / 3; t++) for (let e = 0; e < 3; e++) { const i = I[3 * t + e] = K.I[3 * each * t + e]; only[i] = 1; }
const T = I.length / 3, parts = W.bones.map(([b]) => b), of = new Uint8Array(T), rest = new Float32Array(4 * T), area0 = new Float64Array(parts.length), q = L.place;
// How each piece of it lies as it is made, in its own plane: its way there from that of its edges.
for (let t = 0; t < T; t++) {
    const a = 4 * I[3 * t], b = 4 * I[3 * t + 1], c = 4 * I[3 * t + 2], u = [0, 1, 2].map((e) => q[b + e] - q[a + e]), v = [0, 1, 2].map((e) => q[c + e] - q[a + e]), lu = Math.hypot(...u) || 1e-9, x = (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / lu, y = Math.sqrt(Math.max(1e-16, v[0] ** 2 + v[1] ** 2 + v[2] ** 2 - x * x));
    of[t] = L.bone[4 * I[3 * t]]; rest.set([1 / lu, -x / (lu * y), 1 / y, 0.5 * lu * y], 4 * t); area0[of[t]] += 0.5 * lu * y;
}
const worst = parts.map(() => ({ long: 0, at: 0, how: 1, flat: 0, when: 0, least: 9, then: 0 })), bins = new Float64Array(64 * parts.length); let looked = 0;
for (let t = Number(from); t <= Math.min(Number(to), G.time); t += 1 / Number(often)) {
    const s = Math.min(G.steps - 1, Math.round(t * G.rate)); carry(all.subarray(G.wide * s, G.wide * s + 16 * nb), only); looked++; bins.fill(0); const long = new Float64Array(parts.length), flat = new Float64Array(parts.length), area = new Float64Array(parts.length);
    for (let k = 0; k < T; k++) {
        const a = 3 * I[3 * k], b = 3 * I[3 * k + 1], c = 3 * I[3 * k + 2], i = rest[4 * k], j = rest[4 * k + 1], m = rest[4 * k + 2], A = rest[4 * k + 3], w = of[k]; let xx = 0, yy = 0, xy = 0;
        for (let e = 0; e < 3; e++) { const u = p[b + e] - p[a + e], v = p[c + e] - p[a + e], X = u * i, Y = u * j + v * m; xx += X * X; yy += Y * Y; xy += X * Y; }
        const h = (xx + yy) / 2, d = Math.sqrt(((xx - yy) / 2) ** 2 + xy * xy), most = Math.sqrt(h + d), least = Math.sqrt(Math.max(0, h - d)); if (most > LONG) long[w] += A; if (least < FLAT) flat[w] += A; area[w] += A * most * least; bins[64 * w + Math.min(63, Math.floor(16 * most))] += A;
    }
    for (const [w, o] of worst.entries()) {
        if (!area0[w]) continue; if (long[w] / area0[w] > o.long) { o.long = long[w] / area0[w]; o.at = t; let sum = 0, b = 63; while (b > 0 && (sum += bins[64 * w + b]) < 0.05 * area0[w]) b--; o.how = (b + 0.5) / 16; }
        if (flat[w] / area0[w] > o.flat) { o.flat = flat[w] / area0[w]; o.when = t; } if (area[w] / area0[w] < o.least) { o.least = area[w] / area0[w]; o.then = t; }
    }
}
const pc = (v) => `${Math.round(100 * v)}%`, told = worst.map((o, w) => ({ ...o, w, cm: 1e4 * area0[w] * each })).filter((o) => o.cm > 1e6 * edge * edge).map((o) => ({ ...o, bad: Math.max(o.long / 0.12, (0.75 - o.least) / 0.1, o.flat / 0.2) })).sort((a, b) => b.bad - a.bad);
for (const o of told.slice(0, 6)) if (o.bad > 1) say(`${name}:   ${parts[o.w]}: ${pc(o.long)} of it drawn long, a twentieth ${o.how.toFixed(1)} times, at ${o.at.toFixed(2)}; ${pc(o.flat)} squeezed flat at ${o.when.toFixed(2)}; ${pc(o.least)} of its area at ${o.then.toFixed(2)}`);
say(`${name}: skin ${told.length && told[0].bad > 1 ? `worst ${told[0].bad.toFixed(1)} (${parts[told[0].w]})` : 'lies well'}, ${looked} moments`);
