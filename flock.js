// A murmuration: some thousands of birds, each minding only the few about it, and one mind that has no body of its own but them.
//   flocked(score, birds) -> { frames (Int16, [x, y, z, fright] a bird a step, in 1/256 m), steps, rate, falcon(t), N, stats }
// What the flock means is said by `will`: where it would be, how big it would be each way ([t, x, y, z, rx, ry, rz, turn, over]), and how hard it goes round (turn, m/s: its birds about its upright middle).
// Each bird keeps off those too near, goes the way they go, and is drawn in when it is out of the shape. A fright goes from bird to bird, and turns them over as it goes: a dark wave through the flock.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (t) => { const u = clamp(t, 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, t) => a + (b - a) * t;
const seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const keyed = (K) => { const w = K[0].length - 1; return (t) => { let v = K[0].slice(1, w); for (const k of K.slice(1)) { if (t <= k[0]) break; const u = ease((t - k[0]) / k[w]); v = v.map((a, e) => mix(a, k[e + 1], u)); } return v; }; };
/** A way through places at times, smooth. */
const through = (K) => (t) => { let i = 0; while (i + 2 < K.length && K[i + 1][0] <= t) i++; const p = (j) => K[clamp(j, 0, K.length - 1)], a = p(i), b = p(i + 1), h = b[0] - a[0] || 1, u = clamp((t - a[0]) / h, 0, 1), m = (j, e) => { const x = p(j - 1), y = p(j + 1); return (y[e] - x[e]) / (y[0] - x[0] || 1); }; return [1, 2, 3].map((e) => (2 * u ** 3 - 3 * u * u + 1) * a[e] + (u ** 3 - 2 * u * u + u) * h * m(i, e) + (3 * u * u - 2 * u ** 3) * b[e] + (u ** 3 - u * u) * h * m(i + 1, e)); };
export const N = 3200, RATE = 15, STEP = 30;
export const FLOCKS = {
    // They come in from three sides in the last of the light, and where they meet there is suddenly one thing, and it is pleased with itself: it stretches, folds, pours through its own middle.
    // Then there is a falcon over it. It draws itself in. She comes down at it: it opens, and she goes through a hole. She comes again, and it parts in two, and shuts behind her.
    // And then it has had enough. It stands up, as tall as a tower, and leans over her; and she goes, and it goes after her, a little way. It spreads itself out, and turns, and breathes.
    // It is nearly dark. A thread of it goes down into the reeds; and then all of it, round and round, as if a plug were out. A few are late.
    flock_minds: {
        time: 78, seed: 5,
        from: [{ share: 0.5, at: [-75, 20, -30], size: [9, 3, 6], joins: 5 }, { share: 0.32, at: [85, 9, -10], size: [8, 2, 5], joins: 7 }, { share: 0.18, at: [10, 34, -110], size: [6, 3, 6], joins: 9 }],
        will: [[0, -14, 13, 0, 7, 3.5, 5, 0, 1], [5, 0, 13, 0, 8, 4, 6, 2, 3], [10, 6, 15, -2, 12, 3, 5, 3, 3], [13.5, -5, 13, 0, 5, 7.5, 5, 4, 2.5], [17, -7, 16, 0, 13, 2.6, 5, 1, 3], [21, 4, 12, 0, 9, 4.5, 6, 3, 3],
            [25.6, 1, 11, 0, 4.2, 3.8, 4.2, 5, 1.6], [30.5, 0, 12, 0, 8, 4.5, 6, 3, 2.5], [34.8, 1, 10, 0, 5, 3.5, 4.5, 4, 1.6], [39.5, -3, 10, 0, 7, 4, 5, 2, 2], [42.5, -4, 12.5, 0, 2.2, 10, 2.2, 5, 3.2], [47, 3, 13, 0, 3.4, 9, 3, 4, 2], [49.6, 15, 14, 0, 9, 5, 5, 0, 2.4], [54, 2, 14, 0, 14, 4.5, 7, 3, 4], [60, -2, 12, 0, 9, 4, 7, 5, 3], [64, 0, 10, 0, 6, 5, 6, 6, 4]],
        falcon: [[0, -30, 70, -80], [23, -26, 46, -30], [26.5, -14, 30, -8], [28.2, -2, 15, -1], [29.3, 7, 4.5, 4], [31.2, 18, 14, 2], [33.6, 14, 28, -6], [35.8, 3, 24, -4], [37.2, 0, 10, 0], [38.2, -6, 4, 3], [40, -15, 10, 1], [42.5, -8, 16, 8], [45, 5, 15, 9], [47, 13, 12, 5], [49, 24, 13, 0], [52, 46, 18, -14], [58, 100, 30, -50], [80, 260, 40, -90]],
        // When they go down, where, and over how long.
        roost: { from: 59, over: 14, at: [-1, 0, 2], late: 0.012 },
    },
};
export function flocked(S, n = N) {
    const random = seeded(S.seed), some = () => random() + random() - 1, will = keyed(S.will), hawk = through(S.falcon), dt = 1 / STEP, every = STEP / RATE, steps = Math.floor(S.time * RATE) + 4, frames = new Int16Array(4 * n * steps);
    const P = new Float64Array(3 * n), V = new Float64Array(3 * n), A = new Float64Array(3 * n), fright = new Float32Array(n), was = new Float32Array(n), joins = new Float32Array(n), goes = new Float32Array(n), down = new Uint8Array(n), own = new Float32Array(n), home = [];
    { let i = 0; for (const [g, { share, at, size, joins: j }] of S.from.entries()) { const last = g === S.from.length - 1 ? n : Math.min(n, i + Math.round(share * n)); for (; i < last; i++) { for (let e = 0; e < 3; e++) { P[3 * i + e] = at[e] + size[e] * some() * 1.4; V[3 * i + e] = -0.1 * at[e] * (e === 1 ? 0 : 1) + some(); } joins[i] = j; home[i] = g; own[i] = random(); const u = random(); goes[i] = S.roost ? (random() < S.roost.late ? S.roost.from + S.roost.over + 1.5 * random() : S.roost.from + S.roost.over * (0.75 * u ** 0.75)) : 1e9; } } }
    const place = new Float32Array(3 * n); for (let i = 0; i < n; i++) { let p; do p = [2 * random() - 1, 2 * random() - 1, 2 * random() - 1]; while (Math.hypot(...p) > 1); place.set(p, 3 * i); }
    // (Who is near whom: they are sorted into boxes, each step.)
    const CELL = 1.7, SIDE = 64, boxes = new Int32Array(SIDE ** 3 + 1), order = new Int32Array(n), inBox = new Int32Array(n), wrap = (v) => ((Math.floor(v / CELL) % SIDE) + SIDE) % SIDE;
    const sort = () => { boxes.fill(0); for (let i = 0; i < n; i++) { const b = (wrap(P[3 * i]) * SIDE + wrap(P[3 * i + 1])) * SIDE + wrap(P[3 * i + 2]); inBox[i] = b; boxes[b + 1]++; } for (let b = 0; b < SIDE ** 3; b++) boxes[b + 1] += boxes[b]; const at = boxes.slice(0, -1); for (let i = 0; i < n; i++) order[at[inBox[i]]++] = i; };
    const stats = { fastest: 0, nearest: 9, hawkNear: 9, lowest: 9, hit: 0 };
    /** What all of them together lack of where the one mind would be, and of how it would go. */
    const G = [0, 0, 0], gather = (t, W, soon) => { const m = [0, 0, 0, 0, 0, 0]; let c = 0; for (let i = 0; i < n; i++) if (!down[i] && t < goes[i] && t > joins[i]) { c++; for (let e = 0; e < 3; e++) { m[e] += P[3 * i + e]; m[3 + e] += V[3 * i + e]; } } for (let e = 0; e < 3; e++) G[e] = c ? clamp(2.6 * (W[e] - m[e] / c) + 3.4 * ((soon[e] - W[e]) / 0.1 - m[3 + e] / c), -14, 14) : 0; };
    const one = (i, t, W, H, HV, k) => {
        const a = 3 * i, x = P[a], y = P[a + 1], z = P[a + 2]; let ax = 0, ay = 0, az = 0, mx = 0, my = 0, mz = 0, vx = 0, vy = 0, vz = 0, count = 0, most = 0, close = 9;
        const bx = wrap(x), by = wrap(y), bz = wrap(z);
        for (let p = -1; p <= 1; p++) for (let q = -1; q <= 1; q++) for (let r = -1; r <= 1; r++) {
            const b = (((bx + p + SIDE) % SIDE) * SIDE + (by + q + SIDE) % SIDE) * SIDE + (bz + r + SIDE) % SIDE, end = boxes[b + 1]; let e = boxes[b]; if (end - e > 5) e += (i + k) % (end - e - 4); const till = Math.min(end, e + 5);
            for (; e < till; e++) {
                const j = order[e]; if (j === i || down[j]) continue; const o = 3 * j, dx = P[o] - x, dy = P[o + 1] - y, dz = P[o + 2] - z, d2 = dx * dx + dy * dy + dz * dz; if (d2 > 4 || d2 < 1e-9) continue;
                const d = Math.sqrt(d2); if (d < 0.85) { const f = (0.85 - d) / 0.85 / d; ax -= 46 * f * dx; ay -= 46 * f * dy; az -= 46 * f * dz; } if (d < close) close = d;
                mx += dx; my += dy; mz += dz; vx += V[o]; vy += V[o + 1]; vz += V[o + 2]; count++; if (was[j] - 0.055 * d > most) most = was[j] - 0.055 * d;
            }
        }
        if (close < stats.nearest) stats.nearest = close;
        let sx = V[a], sy = V[a + 1], sz = V[a + 2];
        if (count) { ax += 1.1 * mx / count + 2.6 * (vx / count - sx); ay += 1.1 * my / count + 2.6 * (vy / count - sy); az += 1.1 * mz / count + 2.6 * (vz / count - sz); }
        // (A fright is caught from the next bird, and worn off.)
        let f = Math.max(0, was[i] - 1.7 * dt); if (most > 0.3 && was[i] < 0.12) f = Math.max(f, most);
        const near = joins[i] > t ? 0 : ease((t - joins[i]) / 3), going = t > goes[i] && S.roost;
        let cx = W[0], cy = W[1], cz = W[2], rx = W[3], ry = W[4], rz = W[5]; const turn = W[6];
        if (going) { const R = S.roost.at, u = clamp((t - goes[i]) / 3.2, 0, 1), high = mix(W[1], 0, ease(u)); cx = R[0] + 0.5 * Math.sin(1.1 * t); cz = R[2] + 0.5 * Math.cos(0.9 * t); cy = high; rx = rz = mix(5, 0.5, u); ry = 1; }
        // (It is never a plain one: it leans, and a wave goes along it.)
        else { const lx = x - cx, lz = z - cz, fl = Math.min(1, rx / 7); cy += near * fl * (0.42 * Math.sin(0.37 * t + 1) * lx + 1.9 * Math.sin(0.42 * lx + 0.2 * lz - 1.15 * t) + 0.25 * lz * Math.sin(0.29 * t)); cx += near * (1 - fl) * 1.8 * Math.sin(0.5 * (y - cy) - 1.4 * t); }
        // Into the shape that is meant: pushed the harder the further out of it; and round it.
        const ox = (x - cx) / rx, oy = (y - cy) / ry, oz = (z - cz) / rz, out = Math.sqrt(ox * ox + oy * oy + oz * oz), hard = going ? 13 : mix(5, 15, near), pull = hard * clamp(out - (going ? 0.2 : 0.75), 0, 1.6) / (out || 1);
        const lx = x - cx, lz = z - cz, flat = Math.hypot(lx, lz) || 1, spin = going ? 5 : 0.45 * turn * near; const fx = ox * pull, fy = oy * pull * 1.1, fz = oz * pull; ax -= fx; ay -= fy; az -= fz;
        ax += 0.9 * (-lz / flat) * spin; az += 0.9 * (lx / flat) * spin;
        // (Each has its own place in the shape, that it keeps to loosely, and more as to height, or the shape would be a sheet: they would all lie at its middle.)
        if (!going && near) { const q = 3 * i, k1 = 0.7 * near, k2 = 2.6 * near; ax += clamp(k1 * (cx + rx * 0.8 * place[q] - x), -7, 7); ay += clamp(k2 * (cy + ry * 0.85 * place[q + 1] - y) - 1.6 * near * sy, -16, 16); az += clamp(k1 * (cz + rz * 0.8 * place[q + 2] - z), -7, 7); }
        // (All of them go no more one way than the one mind does: else they are a thing on a string, over and back.)
        if (!going) { ax += G[0] * near; ay += G[1] * near; az += G[2] * near; }
        // Its own small mind.
        ax += 2.2 * Math.sin(1.3 * t + 40 * own[i]); ay += 1.4 * Math.sin(1.7 * t + 71 * own[i]); az += 2.2 * Math.cos(1.1 * t + 53 * own[i]);
        // From the falcon: aside from the way she goes, the nearer the harder.
        const hx = x - H[0], hy = y - H[1], hz = z - H[2], h = Math.sqrt(hx * hx + hy * hy + hz * hz); if (h < stats.hawkNear) stats.hawkNear = h; if (h < 0.3) stats.hit++;
        if (h < 7.5 && !(t > S.bold?.[0] && t < S.bold?.[1])) { const g = (1 - h / 7.5) ** 1.3, s = Math.hypot(...HV) || 1, along = (hx * HV[0] + hy * HV[1] + hz * HV[2]) / s, px = hx - along * HV[0] / s, py = hy - along * HV[1] / s, pz = hz - along * HV[2] / s, l = Math.hypot(px, py, pz) || 1; ax += 95 * g * (px / l + 0.25 * hx / h); ay += 95 * g * (py / l + 0.25 * hy / h); az += 95 * g * (pz / l + 0.25 * hz / h); if (h < 6 && was[i] < 0.5) f = 1; }
        fright[i] = f;
        if (y < 2.2 && !going) ay += 14 * (2.2 - y);
        // No harder than a starling can, nor faster, nor slower.
        const most2 = 26 + 30 * f, l = Math.sqrt(ax * ax + ay * ay + az * az); if (l > most2) { const s = most2 / l; ax *= s; ay *= s; az *= s; }
        A[a] += (ax - A[a]) * 0.35; A[a + 1] += (ay - A[a + 1]) * 0.35; A[a + 2] += (az - A[a + 2]) * 0.35;
        sx += A[a] * dt; sy += A[a + 1] * dt; sz += A[a + 2] * dt; const v = Math.sqrt(sx * sx + sy * sy + sz * sz) || 1e-6, far = Math.min(1, Math.max(0, out - 1.5) / 4), cruise = going ? 7 : 8 + 6 * far * (1 - near) + 3 * f + 4 * far, to = Math.min(21, v + (clamp(v, 0.82 * cruise, 1.25 * cruise) - v) * 0.16); sy *= 0.997;
        V[a] = sx / v * to; V[a + 1] = sy / v * to; V[a + 2] = sz / v * to;
        if (to > stats.fastest) stats.fastest = to;
    };
    const move = (i, t) => { const a = 3 * i; if (down[i]) return; for (let e = 0; e < 3; e++) P[a + e] += V[a + e] * dt; if (P[a + 1] < stats.lowest) stats.lowest = P[a + 1]; if (t > goes[i] && P[a + 1] < 0.5) down[i] = 1; };
    const keep = (s) => { for (let i = 0; i < n; i++) { const o = 4 * (s * n + i), a = 3 * i; for (let e = 0; e < 3; e++) frames[o + e] = clamp(Math.round(256 * P[a + e]), -32767, 32767); frames[o + 3] = down[i] ? -256 : Math.round(256 * fright[i]); } };
    const spread = [];
    for (let k = 0; k < steps * every; k++) {
        const t = k * dt; if (k % every === 0) { keep(k / every); if (k % (STEP * 3) === 0) { const m = [0, 0, 0], v = [0, 0, 0]; let c = 0; for (let i = 0; i < n; i++) if (!down[i]) { c++; for (let e = 0; e < 3; e++) m[e] += P[3 * i + e]; } for (let e = 0; e < 3; e++) m[e] /= c || 1; for (let i = 0; i < n; i++) if (!down[i]) for (let e = 0; e < 3; e++) v[e] += (P[3 * i + e] - m[e]) ** 2; spread.push([t, c, ...m, ...v.map((q) => Math.sqrt(q / (c || 1)))]); } }
        sort(); was.set(fright); const W = will(t), soon = will(t + 0.1); gather(t, W, soon); const H = hawk(t), K = hawk(t + 0.05), HV = H.map((v, e) => (K[e] - v) / 0.05); for (let i = 0; i < n; i++) if (!down[i]) one(i, t, W, H, HV, k); for (let i = 0; i < n; i++) move(i, t);
    }
    let left = 0; for (let i = 0; i < n; i++) if (!down[i]) left++;
    return { frames, steps, rate: RATE, time: S.time, N: n, falcon: hawk, stats: { ...stats, left }, spread };
}
export const falconOf = (S) => through(S.falcon);
