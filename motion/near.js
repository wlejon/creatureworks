// The nearest of many to a place, quickly: `nearest` of places, `nearestFace` of faces.
/** How far a place is from a face (three places' numbers in p), squared. */
const toFace = (p, a, b, c, x, y, z) => {
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], wx = x - p[a], wy = y - p[a + 1], wz = z - p[a + 2];
    const uu = ux * ux + uy * uy + uz * uz, vv = vx * vx + vy * vy + vz * vz, uv = ux * vx + uy * vy + uz * vz, uw = ux * wx + uy * wy + uz * wz, vw = vx * wx + vy * wy + vz * wz, D = uu * vv - uv * uv;
    const off = (s, t) => (wx - s * ux - t * vx) ** 2 + (wy - s * uy - t * vy) ** 2 + (wz - s * uz - t * vz) ** 2, held = (v) => Math.max(0, Math.min(1, v));
    if (D > 1e-20) { const s = (vv * uw - uv * vw) / D, t = (uu * vw - uv * uw) / D; if (s >= 0 && t >= 0 && s + t <= 1) return off(s, t); }
    // (Past its edges: the nearest of the three.)
    const s = uu > 0 ? held(uw / uu) : 0, t = vv > 0 ? held(vw / vv) : 0, ee = uu + vv - 2 * uv, e = ee > 0 ? held((vw - uw + uu - uv) / ee) : 0;
    return Math.min(off(s, 0), off(0, t), off(1 - e, e));
};
/** The nearest of many faces to a place, as `nearest` is of places (a long face may lie close by where none of its corners does). `I`: the faces, three places each; those with all three in `is` are looked at. -> (x, y, z) => how far, or Infinity if none is within `most`. */
export function nearestFace(p, I, is, box, most, wide = most / 5) {
    const from = box.map(([l]) => l - most), [a, b, c] = box.map(([l, h]) => Math.max(1, Math.ceil((h - l + 2 * most) / wide))), many = [a, b, c], first = new Int32Array(a * b * c).fill(-1), next = [], which = [], rings = Math.ceil(most / wide), cell = (v, e) => Math.floor((v - from[e]) / wide);
    for (let t = 0; t < I.length; t += 3) {
        if (!(is[I[t]] && is[I[t + 1]] && is[I[t + 2]])) continue; const o = [3 * I[t], 3 * I[t + 1], 3 * I[t + 2]], s = [0, 1, 2].map((e) => [Math.max(0, cell(Math.min(p[o[0] + e], p[o[1] + e], p[o[2] + e]), e)), Math.min(many[e] - 1, cell(Math.max(p[o[0] + e], p[o[1] + e], p[o[2] + e]), e))]);
        for (let x = s[0][0]; x <= s[0][1]; x++) for (let y = s[1][0]; y <= s[1][1]; y++) for (let z = s[2][0]; z <= s[2][1]; z++) { const k = (x * b + y) * c + z; next.push(first[k]); which.push(t); first[k] = next.length - 1; }
    }
    // (`within`: nothing further off than that is wanted, which is quicker.)
    return (x, y, z, within = most) => {
        const X = cell(x, 0), Y = cell(y, 1), Z = cell(z, 2); let best = Math.min(most, within) ** 2, found = false;
        for (let r = 0; r <= rings; r++) {
            if (r > 1 && best <= ((r - 1) * wide) ** 2) break;
            for (let u = Math.max(0, X - r); u <= Math.min(a - 1, X + r); u++) for (let v = Math.max(0, Y - r); v <= Math.min(b - 1, Y + r); v++) {
                const edge = Math.abs(u - X) === r || Math.abs(v - Y) === r, step = edge || r === 0 ? 1 : 2 * r;
                for (let w = Z - r; w <= Z + r; w += step) { if (w < 0 || w >= c) continue; for (let i = first[(u * b + v) * c + w]; i >= 0; i = next[i]) { const t = which[i], d = toFace(p, 3 * I[t], 3 * I[t + 1], 3 * I[t + 2], x, y, z); if (d < best) { best = d; found = true; } } }
            }
        }
        return found ? Math.sqrt(best) : Infinity;
    };
}
// (Places: they are put by the small cell each is in, and it is looked for in wider and wider rings about it.)
/** `p`: the places, `is`: a byte for each (those wanted), `box`: [[least, most] x3], none further out than `most` of it is kept. -> (x, y, z) => [which, how far], or [-1, Infinity] if none is within `most`. */
export function nearest(p, is, box, most, wide = most / 5) {
    const n = is.length, from = box.map(([l]) => l - most), many = box.map(([l, h]) => Math.max(1, Math.ceil((h - l + 2 * most) / wide))), [a, b, c] = many, first = new Int32Array(a * b * c).fill(-1), next = new Int32Array(n).fill(-1), rings = Math.ceil(most / wide);
    const cell = (v, e) => Math.floor((v - from[e]) / wide);
    for (let i = 0; i < n; i++) { if (!is[i]) continue; const x = cell(p[3 * i], 0), y = cell(p[3 * i + 1], 1), z = cell(p[3 * i + 2], 2); if (x < 0 || y < 0 || z < 0 || x >= a || y >= b || z >= c) continue; const k = (x * b + y) * c + z; next[i] = first[k]; first[k] = i; }
    return (x, y, z) => {
        const X = cell(x, 0), Y = cell(y, 1), Z = cell(z, 2); let best = most * most, who = -1;
        for (let r = 0; r <= rings; r++) {
            if (r > 1 && best <= ((r - 1) * wide) ** 2) break;
            for (let u = Math.max(0, X - r); u <= Math.min(a - 1, X + r); u++) for (let v = Math.max(0, Y - r); v <= Math.min(b - 1, Y + r); v++) {
                const edge = Math.abs(u - X) === r || Math.abs(v - Y) === r, step = edge || r === 0 ? 1 : 2 * r;
                for (let w = Z - r; w <= Z + r; w += step) { if (w < 0 || w >= c) continue; for (let i = first[(u * b + v) * c + w]; i >= 0; i = next[i]) { const d = (p[3 * i] - x) ** 2 + (p[3 * i + 1] - y) ** 2 + (p[3 * i + 2] - z) ** 2; if (d < best) { best = d; who = i; } } }
            }
        }
        return who < 0 ? [-1, Infinity] : [who, Math.sqrt(best)];
    };
}
