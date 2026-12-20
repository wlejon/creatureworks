// A body as something to lie against: its trunk as it stands now, a row of balls joined by cones, so that what hangs by it or crawls on it goes round it.
//   solid(body, rows) -> { put(M, at, [x, y, z], fluff): where its bones are; out(P, i, r): moves the point at P[i..i+2], r thick, out of it -> how deep it was }
export function solid(body, rows = 22) {
    const { first, n, m } = body.trunk, { positions: P, bone, bone2, blend, puff } = body, rest = body.bones.map((b) => b.at), L = [];
    for (let j = 0; j < rows; j++) L.push(first + Math.round((0.02 + 0.96 * j / (rows - 1)) * n) * m);
    const step = Math.max(1, Math.round(m / 12)), coat = 0.6 * (body.look?.coat?.length ?? 0), S = new Float64Array(4 * rows), V = [0, 0, 0];
    const placed = (i, M, at) => { const o = 3 * i, w = blend ? blend[i] : 0; V[0] = V[1] = V[2] = 0; for (let s = 0; s < (w > 0 ? 2 : 1); s++) { const b = s ? bone2[i] : bone[i], k = s ? w : 1 - w, r = rest[b], B = M[b], T = at[b], x = P[o] - r[0], y = P[o + 1] - r[1], z = P[o + 2] - r[2]; for (let e = 0; e < 3; e++) V[e] += k * (B[3 * e] * x + B[3 * e + 1] * y + B[3 * e + 2] * z + T[e]); } return V; };
    return {
        spheres: S,
        put(M, at, by = [0, 0, 0], fluff = 0) {
            for (let j = 0; j < rows; j++) {
                const ring = []; let c = [0, 0, 0]; for (let i = 0; i < m; i += step) { const v = [...placed(L[j] + i, M, at)]; ring.push(v); for (let e = 0; e < 3; e++) c[e] += v[e]; }
                c = c.map((v) => v / ring.length); let r = 0; for (const v of ring) r += Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]) / ring.length;
                for (let e = 0; e < 3; e++) S[4 * j + e] = c[e] + by[e]; S[4 * j + 3] = r + coat + (puff ? puff.much * fluff * puff.share[L[j] - puff.from] : 0);
            }
        },
        out(Q, i, thick) {
            let deep = 0, n0 = 0, n1 = 0, n2 = 0;
            for (let j = 0; j + 1 < rows; j++) {
                const a = 4 * j, b = a + 4, dx = S[b] - S[a], dy = S[b + 1] - S[a + 1], dz = S[b + 2] - S[a + 2], x = Q[i] - S[a], y = Q[i + 1] - S[a + 1], z = Q[i + 2] - S[a + 2], u = Math.max(0, Math.min(1, (x * dx + y * dy + z * dz) / (dx * dx + dy * dy + dz * dz || 1))), p = x - u * dx, q = y - u * dy, s = z - u * dz, d = Math.hypot(p, q, s) || 1e-6, in_ = S[a + 3] + u * (S[b + 3] - S[a + 3]) + thick - d;
                if (in_ > deep) { deep = in_; n0 = p / d; n1 = q / d; n2 = s / d; }
            }
            if (deep > 0) { Q[i] += deep * n0; Q[i + 1] += deep * n1; Q[i + 2] += deep * n2; }
            return deep;
        },
    };
}
