// A stag's antlers, about the joint his head turns on (as he is built: x to his left, y up, z ahead).
//   antlers() -> [{ line: [[x, y, z]...], r: [at each], beam?, burr?: how far along a beam its burr is (m) }]: both sides' beams and tines.
const mix = (a, b, t) => a + (b - a) * t;
function bent(raw, n) {
    return Array.from({ length: n + 1 }, (_, k) => { const t = k / n * (raw.length - 1), i = Math.min(raw.length - 2, Math.floor(t)), f = t - i, q = (j, c) => raw[Math.max(0, Math.min(raw.length - 1, j))][c]; return [0, 1, 2].map((c) => 0.5 * (2 * q(i, c) + (q(i + 1, c) - q(i - 1, c)) * f + (2 * q(i - 1, c) - 5 * q(i, c) + 4 * q(i + 1, c) - q(i + 2, c)) * f * f + (3 * q(i, c) - q(i - 1, c) - 3 * q(i + 1, c) + q(i + 2, c)) * f ** 3)); });
}
// (Its beam leaves the crown of his head going back and out, then rises and comes round forward; its tines reach ahead of it.)
const BEAM = [[0.032, 0.02, 0.03], [0.065, 0.1, -0.03], [0.17, 0.23, -0.11], [0.29, 0.38, -0.13], [0.35, 0.54, -0.07], [0.33, 0.66, 0.0]];
/** How far along its beam its burr is, the rough ring where it leaves his head. */
const BURR = 0.165;
const TINES = [
    // (These two spring from the beam close over its burr, clear of his brow: lower, they stood in his forehead by themselves.)
    [0.225, [[0.012, 0.004, 0.105], [0.018, 0.045, 0.235], [-0.002, 0.125, 0.31]], 0.0165],       // brow
    [0.31, [[0.02, 0.012, 0.09], [0.024, 0.06, 0.2], [0.002, 0.138, 0.262]], 0.0145],             // bez
    [0.55, [[0.02, 0.03, 0.08], [0.035, 0.1, 0.17], [0.02, 0.2, 0.22]], 0.0145],          // trez
    [0.86, [[0.05, 0.04, -0.03], [0.09, 0.12, -0.05], [0.1, 0.21, -0.03]], 0.0125],       // its crown's three, about the beam's own end
    [0.9, [[-0.01, 0.05, 0.05], [-0.04, 0.12, 0.1], [-0.09, 0.19, 0.12]], 0.0125],
];
export function antlers() {
    const out = [];
    for (const side of [1, -1]) {
        const put = (p) => [p[0] * side, p[1], p[2]], beam = bent(BEAM, 40), thick = (u) => mix(0.0265, 0.0145, Math.min(1, u * 1.1)) * (u > 0.86 ? mix(1, 0.12, ((u - 0.86) / 0.14) ** 1.3) : 1) * (1 + 0.35 * Math.exp(-(((u - BURR) / 0.018) ** 2)));
        // (Begun inside his head: it has no end to be seen.)
        const root = beam[0].map((v, c) => v - 3.2 * (beam[1][c] - v)); out.push({ side, beam: true, burr: [root, ...beam.slice(0, Math.round(40 * BURR) + 1)].reduce((s, p, i, A) => s + (i ? Math.hypot(...p.map((v, c) => v - A[i - 1][c])) : 0), 0) /* (m along it) */, line: [root, ...beam].map(put), r: [0.026, ...beam.map((_, k) => thick(k / 40))] });
        for (const [u, way, r0] of TINES) { const k = Math.round(u * 40), o = beam[k], line = bent([o, ...way.map((w) => o.map((v, c) => v + w[c]))], 18); out.push({ side, line: line.map(put), r: line.map((_, j) => mix(r0 * (1 + 0.35 * Math.exp(-j / 2)), 0.0016, (j / 18) ** 1.25)) }); }
    }
    return out;
}
/** Turned as a head is: nosed down by `nose`, rolled, then turned to `yaw`, and put at `at`. */
export function turned(p, { yaw, nose, roll, at }) {
    const [cz, sz, cx, sx, cy, sy] = [Math.cos(roll), Math.sin(roll), Math.cos(nose), Math.sin(nose), Math.cos(yaw), Math.sin(yaw)], x = cz * p[0] - sz * p[1], y0 = sz * p[0] + cz * p[1], y = cx * y0 - sx * p[2], z = sx * y0 + cx * p[2];
    return [cy * x + sy * z + at[0], y + at[1], -sy * x + cy * z + at[2]];
}
const cl = (v) => Math.max(0, Math.min(1, v));
/** How deep the one set is in the other at most (less than 0: how far off they are), each a list of { line, r } in the same space; and how many limbs touch. */
export function meeting(A, B, near = 0.004) {
    let deep = -Infinity, touch = 0;
    for (const a of A) for (const b of B) {
        let best = -Infinity;
        for (let i = 0; i + 1 < a.line.length; i++) for (let j = 0; j + 1 < b.line.length; j++) {
            const p = a.line[i], q = a.line[i + 1], r = b.line[j], o = b.line[j + 1], thick = a.r[i] + b.r[j], dx = p[0] - r[0], dy = p[1] - r[1], dz = p[2] - r[2]; if (dx * dx + dy * dy + dz * dz > 0.02) { if (best < -0.1) best = Math.max(best, thick - Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.06 > 0 ? -0.06 : -0.1); continue; }
            const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [o[0] - r[0], o[1] - r[1], o[2] - r[2]], A1 = u[0] ** 2 + u[1] ** 2 + u[2] ** 2, e = v[0] ** 2 + v[1] ** 2 + v[2] ** 2, f = v[0] * dx + v[1] * dy + v[2] * dz, g = u[0] * dx + u[1] * dy + u[2] * dz, m = u[0] * v[0] + u[1] * v[1] + u[2] * v[2], den = A1 * e - m * m;
            let x = den > 1e-14 ? cl((m * f - g * e) / den) : 0, y = (m * x + f) / e; if (y < 0) { y = 0; x = cl(-g / A1); } else if (y > 1) { y = 1; x = cl((m - g) / A1); }
            best = Math.max(best, thick - Math.hypot(dx + u[0] * x - v[0] * y, dy + u[1] * x - v[1] * y, dz + u[2] * x - v[2] * y));
        }
        deep = Math.max(deep, best); if (best > -near) touch++;
    }
    return { deep, touch };
}
