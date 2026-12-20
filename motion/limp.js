// Arms as matter: each goes after the shape it means to have (reach.js), late and heavy as in water, and keeps its length, bends no further than it can, and stays out of the ground, the head and the other arms.
//   limp({ arms, links, lengths: [[m...]...], thick: [m...], bend (rad, the most at a joint), follow: [root, tip] (1/s), steps }) -> { step(dt, wants, head, floor), at: Float64Array }
//   wants: each arm's { line: [[x, y, z]...], pins: [{ at, to, k }] }       head: (x, y, z, r) -> [x, y, z] out of it, or null
export function limp({ arms, links, lengths, thick, bend = 0.85, take = 0.3, follow = [22, 8], steps = 4, rounds = 7, floor = 0.9 }) {
    const n = links + 1, N = arms * n, X = new Float64Array(3 * N), V = new Float64Array(3 * N), O = new Float64Array(3 * N), W = new Float64Array(3 * N), A = new Float64Array(3 * N), near = Math.cos(bend / 2), at = (a, k) => 3 * (a * n + k); let begun = false;
    const apart = (i, j, l, wi, wj, only) => { const x = X[j] - X[i], y = X[j + 1] - X[i + 1], z = X[j + 2] - X[i + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-9; if (only && d >= l) return; const m = (d - l) / d / (wi + wj); X[i] += x * m * wi; X[i + 1] += y * m * wi; X[i + 2] += z * m * wi; X[j] -= x * m * wj; X[j + 1] -= y * m * wj; X[j + 2] -= z * m * wj; };
    return {
        at: X,
        step(dt, wants, head) {
            W.set(A); for (let a = 0; a < arms; a++) for (let k = 0; k < n; k++) { const p = wants[a].line[k], i = at(a, k); A[i] = p[0]; A[i + 1] = p[1]; A[i + 2] = p[2]; }
            if (!begun) { begun = true; X.set(A); W.set(A); }
            const h = dt / steps;
            for (let s = 1; s <= steps; s++) {
                const u = s / steps; O.set(X);
                for (let a = 0; a < arms; a++) for (let k = 0; k < n; k++) { const w = follow[0] + (follow[1] - follow[0]) * k / links, g = 1 / (1 + 2 * w * h + w * w * h * h), i = at(a, k); for (let c = i; c < i + 3; c++) { const want = W[c] + (A[c] - W[c]) * u; V[c] = (V[c] + w * w * h * (want - X[c])) * g; X[c] += V[c] * h; } }
                for (let r = 0; r < rounds; r++) {
                    for (let a = 0; a < arms; a++) {
                        const L = lengths[a], i0 = at(a, 0); for (let c = 0; c < 6; c++) X[i0 + c] = W[i0 + c] + (A[i0 + c] - W[i0 + c]) * u;   // (its root, and the way it leaves it, are the body's)
                        for (let k = 2; k < n; k++) { const i = at(a, k), q = near * (L[k - 2] + L[k - 1]); apart(i - 6, i, q, k > 3 ? 1 : 0.02, 1, true); apart(i - 3, i, L[k - 1], k > 2 ? 0.9 : 0.001, 1); }
                        for (let k = 3; k < n; k++) { const i = at(a, k), low = floor * thick[k]; const out = head && k > 4 && head(X[i], X[i + 1], X[i + 2], thick[k]); if (out) { X[i] = out[0]; X[i + 1] = out[1]; X[i + 2] = out[2]; } if (X[i + 1] < low) X[i + 1] = low; }
                        for (const p of wants[a].pins) if (p.k > 0) { const i = at(a, p.at), k = p.k > 0.995 ? 1 : 0.5 * p.k * p.k; for (let c = 0; c < 3; c++) X[i + c] += (p.to[c] - X[i + c]) * k; }
                    }
                    if (r % 3 === 1) for (let a = 0; a < arms; a++) for (let b = a + 1; b < arms; b++) for (let k = 3; k < n; k++) { const i = at(a, k), x = X[i], y = X[i + 1], z = X[i + 2]; for (let m = 3; m < n; m++) { const j = at(b, m), l = 0.95 * (thick[k] + thick[m]), dx = X[j] - x, dy = X[j + 1] - y, dz = X[j + 2] - z; if (dx * dx + dy * dy + dz * dz < l * l) apart(i, j, l, 0.5, 0.5); } }
                }
                // (Every length as it is, root to tip, at the very end.)
                for (let a = 0; a < arms; a++) for (let k = 1; k < n; k++) { const i = at(a, k), j = i - 3, d = Math.sqrt((X[i] - X[j]) ** 2 + (X[i + 1] - X[j + 1]) ** 2 + (X[i + 2] - X[j + 2]) ** 2) || 1e-9, m = lengths[a][k - 1] / d; for (let c = 0; c < 3; c++) X[i + c] = X[j + c] + (X[i + c] - X[j + c]) * m; }
                // (What it is stopped by takes of its speed, not all at once: it is soft.)
                for (let c = 0; c < 3 * N; c++) { const v = (X[c] - O[c]) / h; V[c] = Math.max(-6, Math.min(6, V[c] + take * (v - V[c]))); }
            }
        },
    };
}
