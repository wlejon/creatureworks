// The drifter's mouth, finer than its body's cells: its lips, one soft rim that runs the whole way round, from its nose to the corner, round the corner and back along its lower jaw, laid on its
// face as that is before the mouth is cut into it (jaw.js cuts it; the ragged edge the cut leaves lies inside the rim); and the comb it sieves the clouds with, hung from its gum inside them.
//   const F = rim({ at, K, lip, flesh, middle, corner, floor })
//     lip(z): how high its lips meet; flesh(): its flesh, not cut yet { positions, indices }; middle: the pixel along it that what is round its mouth is seen from; corner: the pixel its lips end at;
//     floor(x): how far below its lips the floor of its mouth is (pixels); eye: how far along it its eye is (z, m)
//   F.lips(tools, bones: { up, low }) and F.comb(tools, horn, { bone, ... }): put them on;   F.held(body): the same body, its lips' corner held between its head and its jaw
//   F.within([x, y, z]): how far in from its lips a place is (m; less than 0: out of its mouth)
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
const add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };
import { drawn } from "../../bodies/measured.js";
/** Across a lip, from under the skin of its face, over its edge, to its gum: [how far out, how far from where the lips meet (mm), how much it is laid on its face (0: on the line of its lips)]. */
const ACROSS = drawn([[-7, 82, 1], [-2, 68, 1], [0.1, 53, 1], [1, 38, 1], [1.7, 24, 1], [2.1, 14, 1], [2, 6, 1], [0.2, 0.6, 1],[-3.8, -2, 0.6], [-8.5, -1.6, 0], [-12.5, 1.5, 0], [-15.5, 7, 0], [-17, 15, 0], [-18, 26, 0]], 36);
const STEP = 0.004, FAN = 16;

export function rim({ at, K, lip, flesh, middle, corner, floor, eye }) {
    const zc = at([middle, 0])[2], ze = at([corner, 0])[2], back = (z) => (at([0, 0])[2] - z) / K; let made = null;
    const work = () => {
        if (made) return made;
        const body = flesh(), bvh = new MeshBVH(new Mesh({ positions: body.positions, indices: body.indices }), 8);
        /** How far out its face is, that way (d: along the ground) from its middle, at that height. */
        const far = (dx, dz, y) => bvh.raycast([0, y, zc], [dx, 0, dz], 1)?.distance ?? 0.1;
        // The line of its lips on its left, from before its nose to the corner: by how far round it is, then evenly by length.
        const N = 240, wide = Array.from({ length: N + 1 }, (_, i) => { const a = i / N * 2.6, d = [Math.sin(a), Math.cos(a)]; let r = 0.2; for (let k = 0; k < 4; k++) r = far(d[0], d[1], lip(zc + r * d[1])); return r; });
        const even = wide.map((_, i) => { let s = 0, w = 0; for (let k = -9; k <= 9; k++) { const g = Math.exp(-((k / 4.5) ** 2)); s += g * wide[Math.min(N, Math.abs(i + k))]; w += g; } return s / w; });
        const spot = (i) => { const a = i / N * 2.6, r = even[i], z = zc + r * Math.cos(a); return [r * Math.sin(a), lip(z), z]; };
        const line = [spot(0)], left = []; for (let i = 1; i <= N; i++) { const p = spot(i), q = line.at(-1); if (p[2] < ze) { line.push(add(q, sub(p, q), (q[2] - ze) / (q[2] - p[2]))); break; } line.push(p); }
        const long = [0]; for (let i = 1; i < line.length; i++) long.push(long[i - 1] + Math.hypot(...sub(line[i], line[i - 1])));
        const n = Math.round(long.at(-1) / STEP); for (let k = 0, i = 0; k <= n; k++) { const s = k / n * long.at(-1); while (i + 2 < line.length && long[i + 1] < s) i++; left.push(add(line[i], sub(line[i + 1], line[i]), (s - long[i]) / (long[i + 1] - long[i]))); }
        // (Its height is a line of a few straight pieces: evened.)
        for (let r = 0; r < 60; r++) { const y = left.map((p) => p[1]); for (let k = 1; k < n; k++) left[k][1] = (y[k - 1] + 2 * y[k] + y[k + 1]) / 4; }
        return (made = { far, even, N, left, n, step: long.at(-1) / n });
    };
    /** All the way round: each place on that line, which way is out, which way its lip stands from the other, how much of its jaw's it is, how thick there, and how much room there is on its face for its rim to run out in (less under its eye). */
    const round = () => {
        const { left, n, step } = work(), half = [];
        const frame = (k) => { const t = unit(sub(left[Math.min(n, k + 1)], k ? left[k - 1] : [-left[1][0], left[1][1], left[1][2]])), out = unit([-t[2], 0, t[0]]); return { t, out: k ? out : [0, 0, 1], up: unit(sub([0, 1, 0], t.map((v) => v * t[1]))) }; };
        const jaw = (k, low) => { const u = 1 - smooth(0, 0.05, (n - k) * step); return low ? 1 - 0.6 * u : 0.4 * u; }, size = (k) => mix(0.42, 1, smooth(0, 0.11, (n - k) * step));
        for (let k = 0; k <= n; k++) { const { out, up } = frame(k); half.push({ p: left[k], out, v: up, jaw: jaw(k, false), size: size(k), room: Math.min(1 - 0.75 * Math.exp(-(((left[k][2] - eye) / 0.05) ** 2)), mix(0.65, 1, smooth(0, 0.07, (n - k) * step))) }); }
        const { t, out, up } = frame(n); for (let i = 1; i < FAN; i++) { const a = i / FAN * Math.PI; half.push({ p: left[n], out, v: add(up.map((c) => c * Math.cos(a)), t, Math.sin(a)), jaw: 0.4, size: size(n), room: 0.65 }); }
        for (let k = n; k >= 0; k--) { const { out, up } = frame(k); half.push({ p: left[k], out, v: up.map((v) => -v), jaw: jaw(k, true), size: size(k), room: mix(0.65, 0.85, smooth(0, 0.07, (n - k) * step)) }); }
        const over = ([x, y, z]) => [-x, y, z];
        return [...half, ...half.slice(1, -1).reverse().map((h) => ({ ...h, p: over(h.p), out: over(h.out), v: over(h.v) }))];
    };
    let laid = [];
    return {
        lips({ sheet, vertex }, { up, low }) {
            const { far } = work(), ring = round(), R = ring.length, J = ACROSS.length, color = [0.5, 0.55, 0.58]; laid = [];
            const across = (flush) => ACROSS.map(([over, h, on]) => {
                const o = flush && on > 0 ? 0 : over;
                const Q = ring.map((r) => add(r.p, r.v, (h - (on > 0 ? smooth(20, 82, h) * (h - 20) * (1 - r.room) : 0)) * (0.7 + 0.3 * r.size) / 1000)), D = Q.map((q, i) => { const d = Math.hypot(q[0], q[2] - zc); return { d: [q[0] / d, (q[2] - zc) / d], r: on > 0 ? far(q[0] / d, (q[2] - zc) / d, q[1]) : 0 }; });
                // (Its face is cut from cells: what is laid on it is not to show them.)
                const r = D.map((_, i) => { let s = 0, w = 0; for (let k = -6; k <= 6; k++) { const g = Math.exp(-((k / 3) ** 2)); s += g * D[(i + k + R) % R].r; w += g; } return s / w; });
                return ring.map((a, i) => { const plain = add(Q[i], a.out, o * a.size / 1000); if (!(on > 0)) return plain; const f = add([D[i].d[0] * r[i], Q[i][1], zc + D[i].d[1] * r[i]], a.out, (o < 0 && h > 20 ? o : o * a.size) / 1000); return plain.map((v, k) => mix(v, f[k], on)); });
            });
            const rows = across(false), bare = across(true), faces = (A, j, i) => unit(cross(sub(A[j][(i + 1) % R], A[j][(i + R - 1) % R]), sub(A[Math.min(J - 1, j + 1)][i], A[Math.max(0, j - 1)][i])));
            // (Where it goes in under its face's skin it is lit as that skin is, or a line shows there.)
            const face = (j, i) => { const u = ACROSS[j][2] > 0 ? smooth(15, 32, ACROSS[j][1]) : 0; return unit(faces(rows, j, i).map((v, k) => mix(v, u ? faces(bare, j, i)[k] : 0, u))); }, way = Math.sign(dot(face(12, 20), ring[20].out));
            sheet(rows.map((row, j) => Array.from({ length: R + 1 }, (_, k) => { const i = k % R, id = vertex(row[i], face(j, i).map((v) => v * way), color, 0, ring[i].jaw < 0.5 ? up : low); laid.push([id, ring[i].jaw, up, low]); return id; })), way < 0);
        },
        /** (`many` to a side; `inset`: how far in from its lips it hangs; `root`: how far up in its gum it begins; `short`: how far off the floor it ends; pixels.) */
        comb(t, horn, { bone, many = 170, inset = 10, root = 8, short = 2.5, color }) {
            const { left, n } = work(), rowOf = []; for (let k = 0; k <= n; k++) { const p = left[k], a = left[Math.max(0, k - 1)], b = left[Math.min(n, k + 1)], d = unit(sub(b, k ? a : [-b[0], b[1], b[2]])), out = k ? [-d[2], 0, d[0]] : [0, 0, 1]; rowOf.push({ p: add(p, out, -inset * K * mix(1.35, 1, smooth(0, 0.1, p[0]))), out }); }
            const long = [0]; for (let k = 1; k <= n; k++) long.push(long[k - 1] + Math.hypot(...sub(rowOf[k].p, rowOf[k - 1].p)));
            const end = long[rowOf.findLastIndex(({ p }) => p[2] > ze + 0.022)], from = 0.004;
            for (let i = 0, k = 0; i < many; i++) {
                const r1 = Math.sin(i * 12.9 + 3) * 43758.5, own = r1 - Math.floor(r1), s = mix(from, end, i / (many - 1)); while (k + 1 < n && long[k + 1] < s) k++; const u = (s - long[k]) / (long[k + 1] - long[k]), p = add(rowOf[k].p, sub(rowOf[k + 1].p, rowOf[k].p), u), out = unit(add(rowOf[k].out, sub(rowOf[k + 1].out, rowOf[k].out), u));
                // (Even along its lower edge, a little frayed; shorter to the corner, and to its nose.)
                const x = back(p[2]), deep = (floor(x) - short) * smooth(end + 0.012, end - 0.09, s) * (0.965 + 0.035 * own), top = lip(p[2]) + root * K, all = deep + root;
                for (const g of [1, -1]) horn(t, [0, 0.35, 0.72, 1].map((v) => { const w = v * all * K, q = add([p[0], top - w, p[2]], out, (own - 0.5) * 0.0012 * v + 0.05 * w); return [g * q[0], q[1], q[2] - 0.05 * w]; }), 0.00085, { bone, flat: 6.5, across: [g * out[0], 0, out[2]], color: (v) => color(v, own), sharp: 0.34, U: 7, V: 6 });
            }
        },
        held(body) {
            const { skin, frame } = body, W = Float32Array.from(skin.boneWeights), B = Uint32Array.from(skin.boneIndices), AT = frame.at, inverse = new Float32Array(16 * AT.length);
            for (const [i, jaw, up, low] of laid) { const most = jaw >= 0.5; W.set([most ? jaw : 1 - jaw, most ? 1 - jaw : jaw, 0, 0], 4 * i); B.set([most ? low : up, most ? up : low, 0, 0], 4 * i); }
            for (const [i, p] of AT.entries()) { for (const d of [0, 5, 10, 15]) inverse[16 * i + d] = 1; for (const j of [0, 1, 2]) inverse[16 * i + 12 + j] = -p[j]; }
            return { ...body, skin: new bro.rigging.SkinData({ boneWeights: W, boneIndices: B, inverseBindMatrices: inverse, boneCount: AT.length }) };
        },
        within([x, , z]) { const { even, N } = work(), a = Math.min(N - 1e-6, Math.atan2(Math.abs(x), z - zc) / 2.6 * N), i = Math.floor(a); return mix(even[i], even[i + 1], a - i) - Math.hypot(x, z - zc); },
    };
}
