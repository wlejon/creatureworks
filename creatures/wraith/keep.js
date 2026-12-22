// The wraith's strips kept on their own side of its cloak. (Its threads are up to three centimetres apart: what is held off the threads alone slips between them.)
//   keeper({ M, R, from, many, RAG, wide, step }) -> { look(X, N), hold(X, Y, N), out }
//     look: now and then: which side of the cloak each thread of each strip is on, followed from its root (which is in it): through a face of the cloak is to the other side, round its edge is not.
//     hold: each small step: each stays on its side of the cloak where that is nearest, and one that has got through is drawn back through it. (X, N: where the threads are and how the cloak faces; Y: where they were.)
const CELL = 0.055, CELLS = 1 << 15, OFF = 0.013, SEE = 0.06;
export function keeper({ M, R, from, many, RAG, wide, step }) {
    const n = 3 * many * RAG, guard = new Int32Array(n).fill(-1), side = new Int8Array(n), lost = new Uint8Array(n), back = new Int32Array(n), faces = new Int32Array(6 * (M - 1) * (R - 1)), head = new Int32Array(CELLS), next = new Int32Array(1 << 19), tri = new Int32Array(1 << 19), seen = new Int32Array(faces.length / 3), near = new Int32Array(CELLS), after = new Int32Array(M * R), it = { out: 0 }; let stamp = 0;
    { let k = 0; for (let j = 0; j + 1 < R; j++) for (let i = 0; i + 1 < M; i++) { const a = j * M + i; faces.set([a, a + M, a + 1, a + 1, a + M, a + M + 1], k); k += 6; } }
    const hash = (x, y, z) => ((Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) >>> 0) & (CELLS - 1), f = (v) => Math.floor(v / CELL);
    const lay = (X) => {
        // (Only what is about the strips.)
        const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = from; i < from + n; i++) for (let e = 0; e < 3; e++) { const v = X[3 * i + e]; if (v < lo[e]) lo[e] = v; if (v > hi[e]) hi[e] = v; }
        const [ax, ay, az] = lo.map((v) => v - SEE), [bx, by, bz] = hi.map((v) => v + SEE); head.fill(-1); near.fill(-1); let m = 0;
        for (let i = 0; i < M * R; i++) { const p = 3 * i, x = X[p], y = X[p + 1], z = X[p + 2]; if (x < ax || x > bx || y < ay || y > by || z < az || z > bz) continue; const h = hash(f(x), f(y), f(z)); after[i] = near[h]; near[h] = i; }
        for (let t = 0; t < seen.length; t++) { const a = 3 * faces[3 * t], b = 3 * faces[3 * t + 1], c = 3 * faces[3 * t + 2]; if (X[a] < ax || X[a] > bx || X[a + 1] < ay || X[a + 1] > by || X[a + 2] < az || X[a + 2] > bz) continue;
            const x0 = f(Math.min(X[a], X[b], X[c])), x1 = f(Math.max(X[a], X[b], X[c])), y0 = f(Math.min(X[a + 1], X[b + 1], X[c + 1])), y1 = f(Math.max(X[a + 1], X[b + 1], X[c + 1])), z0 = f(Math.min(X[a + 2], X[b + 2], X[c + 2])), z1 = f(Math.max(X[a + 2], X[b + 2], X[c + 2]));
            for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) { if (m >= next.length) return; const h = hash(x, y, z); tri[m] = t; next[m] = head[h]; head[h] = m++; } } };
    /** The faces a line goes through: how many, and the last of them (`it.t`). */
    const through = (X, i, k) => {
        const p = 3 * i, q = 3 * k, ax = X[p], ay = X[p + 1], az = X[p + 2], dx = X[q] - ax, dy = X[q + 1] - ay, dz = X[q + 2] - az, x1 = f(Math.max(ax, ax + dx)), y1 = f(Math.max(ay, ay + dy)), z1 = f(Math.max(az, az + dz)); let m = 0, last = -1; stamp++;
        for (let x = f(Math.min(ax, ax + dx)); x <= x1; x++) for (let y = f(Math.min(ay, ay + dy)); y <= y1; y++) for (let z = f(Math.min(az, az + dz)); z <= z1; z++) for (let e = head[hash(x, y, z)]; e >= 0; e = next[e]) {
            const t = tri[e]; if (seen[t] === stamp) continue; seen[t] = stamp; const a = 3 * faces[3 * t], b = 3 * faces[3 * t + 1], c = 3 * faces[3 * t + 2], ux = X[b] - X[a], uy = X[b + 1] - X[a + 1], uz = X[b + 2] - X[a + 2], vx = X[c] - X[a], vy = X[c + 1] - X[a + 1], vz = X[c + 2] - X[a + 2];
            const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, d = dx * nx + dy * ny + dz * nz; if (Math.abs(d) < 1e-14) continue; const w = ((X[a] - ax) * nx + (X[a + 1] - ay) * ny + (X[a + 2] - az) * nz) / d; if (w < 0 || w >= 1) continue;
            const hx = ax + w * dx - X[a], hy = ay + w * dy - X[a + 1], hz = az + w * dz - X[a + 2], l = nx * nx + ny * ny + nz * nz, u = ((hy * vz - hz * vy) * nx + (hz * vx - hx * vz) * ny + (hx * vy - hy * vx) * nz) / l, v = ((uy * hz - uz * hy) * nx + (uz * hx - ux * hz) * ny + (ux * hy - uy * hx) * nz) / l; if (u < 0 || v < 0 || u + v > 1) continue; m++; last = t; }
        it.t = last; return m; };
    const apartBy = (X, i, c) => { const p = 3 * i, q = 3 * c, x = X[p] - X[q], y = X[p + 1] - X[q + 1], z = X[p + 2] - X[q + 2]; return x * x + y * y + z * z; }, above = (X, N, i, c) => { const p = 3 * i, q = 3 * c; return (X[p] - X[q]) * N[q] + (X[p + 1] - X[q + 1]) * N[q + 1] + (X[p + 2] - X[q + 2]) * N[q + 2]; };
    /** From one thread of the cloak to whichever beside it is nearer, and on. */
    const climb = (X, i, c, most) => { let best = apartBy(X, i, c); for (let k = 0; k < most; k++) { const y = Math.floor(c / M), x = c - y * M; let to = c; for (const [ok, o] of [[x > 0, -1], [x + 1 < M, 1], [y > 0, -M], [y + 1 < R, M]]) if (ok) { const d = apartBy(X, i, c + o); if (d < best) { best = d; to = c + o; } } if (to === c) break; c = to; } return c; };
    const nearest = (X, i) => { const p = 3 * i, x = f(X[p]), y = f(X[p + 1]), z = f(X[p + 2]); let best = SEE * SEE, c = -1; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let k = near[hash(x + dx, y + dy, z + dz)]; k >= 0; k = after[k]) { const d = apartBy(X, i, k); if (d < best) { best = d; c = k; } } return c; };
    return Object.assign(it, {
        look(X, N) {
            lay(X); it.out = 0;
            for (let q = 0; q < many; q++) for (let i = 0; i < 3; i++) { let out = false, by = -1, good = 0, root = from + 3 * q * RAG + i;
                for (let k = 0; k < RAG; k++) { const h = 3 * (q * RAG + k) + i, p = from + h; if (k && through(X, p - 3, p) & 1) { out = !out; if (out) { by = faces[3 * it.t]; good = above(X, N, p - 3, by) >= 0 ? 1 : -1; } }
                    if (k < 1) { guard[h] = -1; continue; }
                    lost[h] = out ? Math.min(60, lost[h] + 1) : 0;
                    if (out) { it.out++; guard[h] = by = climb(X, p, by, 40); side[h] = good; back[h] = root; } else root = p;
                    if (out) continue;
                    const c = nearest(X, p); guard[h] = c; if (c >= 0) side[h] = above(X, N, p, c) >= 0 ? 1 : -1; } } },
        hold(X, Y, N) {
            for (let h = 0; h < n; h++) { let c = guard[h]; const i = from + h;
                // (What is out is drawn in by the way it came, after the last of it that is not: the harder the longer it has been.)
                if (lost[h]) for (let e = 0; e < 3; e++) { const g = Math.min(0.2, 0.02 + 0.012 * lost[h]) * (X[3 * back[h] + e] - X[3 * i + e]); X[3 * i + e] += g; Y[3 * i + e] += 0.7 * g; }
                if (c < 0) continue; c = guard[h] = climb(X, i, c, 2); const p = 3 * i, q = 3 * c, d = apartBy(X, i, c), s = above(X, N, i, c), y = Math.floor(c / M), x = c - y * M, w = Math.max(wide[y], step), flat = d - s * s; if (flat > w * w) continue;
                // (Past the edge of the cloak it is free to go round.)
                if (x === 0 || x === M - 1 || y === R - 1) { const o = 3 * (x === 0 ? c + 1 : x === M - 1 ? c - 1 : c - M); if ((X[p] - X[q]) * (X[o] - X[q]) + (X[p + 1] - X[q + 1]) * (X[o + 1] - X[q + 1]) + (X[p + 2] - X[q + 2]) * (X[o + 2] - X[q + 2]) < 0) continue; }
                const gap = side[h] * s; if (gap >= OFF) continue; const g = side[h] * (lost[h] ? Math.min(OFF - gap, 0.003 + 0.0005 * lost[h]) : Math.max(-gap, 0) + Math.min(OFF - Math.max(gap, 0), 0.0012)); for (let e = 0; e < 3; e++) { X[p + e] += g * N[q + e]; Y[p + e] += 0.85 * g * N[q + e]; } } },
    });
}
