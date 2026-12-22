// The hairs of a creature of pieces (bugs.js, flies.js): each a thin spike of its own, bent over, rooted where its skin says it is hairy (its colours' 4th, 0..1).
//   fuzz(body, normals) -> body with them on it: { ...body, normals, hairs: the first vertex of theirs }
// look.hair: { many, long (where it is hairiest, m), thick (m), lean (how far over they lie, 0..), mess, light (their colour's, against the skin's under them), pale (0..1: how far that fades to straw, most at their tips) }
const mix = (a, b, t) => a + (b - a) * t, unit = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const VERTS = 7, TRIS = [0, 3, 1, 1, 3, 4, 1, 4, 2, 2, 4, 5, 2, 5, 0, 0, 5, 3, 3, 6, 4, 4, 6, 5, 5, 6, 3];

export function fuzz(body, N) {
    const { positions: P, indices: I, colors: C, uvs, bone, bone2, blend, kind, bones, look } = body, { many = 40000, long = 0.05, thick = 0.0014, lean = 0.7, mess = 0.5, light = 1, pale = 0 } = look.hair, n = P.length / 3; let seed = 7; const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    // (Along a limb they lie to its tip; on its body, to its tail.)
    const ways = bones.map((b, i) => { const next = bones.findIndex((o) => o.parent === i), on = /\.|feel|palp|trail/.test(b.name) || /^(fore|mid|hind)[+-]/.test(b.name); if (!on) return [0, -0.25, -1]; const [p, q] = next >= 0 ? [b.at, bones[next].at] : [bones[b.parent]?.at ?? b.at, b.at]; return unit(q.map((v, a) => v - p[a])); });
    const T = I.length / 3, sum = new Float64Array(T); let all = 0;
    for (let t = 0; t < T; t++) {
        const [a, b, c] = [I[3 * t], I[3 * t + 1], I[3 * t + 2]], h = (C[4 * a + 3] + C[4 * b + 3] + C[4 * c + 3]) / 3;
        if (kind[a] === 0 && h > 0.02) all += Math.hypot(...cross([0, 1, 2].map((e) => P[3 * b + e] - P[3 * a + e]), [0, 1, 2].map((e) => P[3 * c + e] - P[3 * a + e]))) * Math.min(1, 0.25 + 1.5 * h);
        sum[t] = all;
    }
    if (!(all > 0)) return { ...body, normals: N, hairs: n };
    const grow = (A, by, Kind = Float32Array) => { const o = new Kind(A.length + by * VERTS * many); o.set(A); return o; };
    const p2 = grow(P, 3), n2 = grow(N, 3), c2 = grow(C, 4), u2 = grow(uvs, 2), b1 = grow(bone, 1, Uint32Array), b2 = grow(bone2 ?? bone, 1, Uint32Array), bl = grow(blend ?? new Float32Array(n), 1), k2 = grow(kind, 1, Uint8Array), i2 = new Uint32Array(I.length + TRIS.length * many); i2.set(I);
    for (let k = 0, t = 0; k < many; k++) {
        const to = (k + random()) / many * all; while (sum[t] < to && t < T - 1) t++;
        const v = [I[3 * t], I[3 * t + 1], I[3 * t + 2]], r = Math.sqrt(random()), s = random(), w = [1 - r, r * (1 - s), r * s], of = (A, m, e) => w[0] * A[m * v[0] + e] + w[1] * A[m * v[1] + e] + w[2] * A[m * v[2] + e];
        const at = [of(P, 3, 0), of(P, 3, 1), of(P, 3, 2)], out = unit([of(N, 3, 0), of(N, 3, 1), of(N, 3, 2)]), h = of(C, 4, 3), way = ways[bone[v[0]]], up = way[0] * out[0] + way[1] * out[1] + way[2] * out[2];
        // (In tufts: near ones lean alike.)
        const g = 34, tuft = [Math.sin(g * at[1] + 2 * Math.sin(1.3 * g * at[2])), Math.sin(1.1 * g * at[2] + 2 * Math.sin(g * at[0])), Math.sin(0.9 * g * at[0] + 2 * Math.sin(1.2 * g * at[1]))];
        const d = unit([0, 1, 2].map((e) => out[e] + 0.6 * lean * (way[e] - up * out[e]) + mess * (0.35 * tuft[e] + 0.9 * (random() - 0.5)))), far = unit([0, 1, 2].map((e) => d[e] + 0.75 * lean * (way[e] - up * out[e]) + (e === 1 ? -0.15 : 0)));
        const L = long * (0.12 + 0.88 * h) * (0.55 + 0.6 * random()), x = unit(cross(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), y = cross(d, x), o = n + VERTS * k, tone = light * (0.75 + 0.5 * random()), turn = 6.283 * random(), half = 0.5 * thick * Math.min(1, 0.45 + L / long);
        const grey = (of(C, 4, 0) + of(C, 4, 1) + of(C, 4, 2)) / 3 * 1.35, shade = 0.5 + random();
        for (let q = 0; q < VERTS; q++) {
            const ring = q < 3 ? 0 : q < 6 ? 1 : 2, a = turn + q % 3 * 2.0944, R = ring === 0 ? half : ring === 1 ? 0.8 * half : 0, around = [0, 1, 2].map((e) => x[e] * Math.cos(a) + y[e] * Math.sin(a)), c = [0.35, 0.95, 1.3][ring] * tone;
            for (let e = 0; e < 3; e++) { p2[3 * (o + q) + e] = at[e] - 0.02 * L * out[e] * (ring === 0 ? 1 : 0) + (ring > 0 ? 0.5 * L * d[e] : 0) + (ring > 1 ? 0.5 * L * far[e] : 0) + R * around[e]; c2[4 * (o + q) + e] = Math.min(0.9, c * mix(of(C, 4, e), grey * [1.12, 1, 0.8][e], pale * [0.5, 0.8, 1][ring] * shade)); }
            n2.set(unit([0, 1, 2].map((e) => 0.8 * out[e] + (ring < 2 ? 0.55 * around[e] : 0.3 * d[e]))), 3 * (o + q)); u2[2 * (o + q)] = ring / 2;
            b1[o + q] = bone[v[0]]; b2[o + q] = (bone2 ?? bone)[v[0]]; bl[o + q] = blend?.[v[0]] ?? 0; k2[o + q] = 255;
        }
        for (let q = 0; q < TRIS.length; q++) i2[I.length + TRIS.length * k + q] = o + TRIS[q];
    }
    // (The skin itself is darker down between them.)
    for (let i = 0; i < n; i++) if (kind[i] === 0) { const k = mix(1, 0.4, Math.min(1, 2 * C[4 * i + 3])); for (let e = 0; e < 3; e++) c2[4 * i + e] *= k; c2[4 * i + 3] = 0; }
    return { ...body, positions: p2, normals: n2, indices: i2, colors: c2, uvs: u2, bone: b1, bone2: b2, blend: bl, kind: k2, hairs: n };
}
