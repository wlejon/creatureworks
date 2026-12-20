// The nearest of many places to one, quickly: they are put by the small cell each is in, and it is looked for in wider and wider rings about it.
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
