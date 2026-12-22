// Its coat as real strands, set on its skin: each a card of five pairs of places that look.js turns to the eye and parts into
// four hairs. Hairs stand in locks, small ones in large: each lock has a middle, and its hairs lean together and draw in to
// that toward their ends, so that the coat lies in points with depth between. Every pair of a hair is held as the skin under
// it is, so that a long one bends with the body it lies on.
import { V, clamp, smooth, random } from '../../bodies/vec.js';
import { AT, EYE, NAMES, OF } from './body.js';
import { NOSE, earAt, earWay, lidAt } from './head.js';
import { BLACK, BROWN, CREAM, WHITE, groom, inMouth } from './groom.js';

const PAIRS = 5, S = 2 * PAIRS, RINGS = [0, 0.25, 0.52, 0.78, 1], WIDE = [0.85, 1, 0.95, 0.78, 0.40];
/** A lock's middle nearest a place, of locks `size` across: one in each cell, set anywhere in it. -> [x, y, z, four numbers of its own] */
const locks = (seed) => { const h = (x, y, z, k) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177) ^ Math.imul(k + seed, 97531); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    return (px, py, pz, size) => { const X = Math.floor(px / size), Y = Math.floor(py / size), Z = Math.floor(pz / size); let best = 1e9, bx = 0, by = 0, bz = 0, cx = 0, cy = 0, cz = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const a = X + i, b = Y + j, c = Z + k, x = (a + h(a, b, c, 1)) * size, y = (b + h(a, b, c, 2)) * size, z = (c + h(a, b, c, 3)) * size, d = (x - px) ** 2 + (y - py) ** 2 + (z - pz) ** 2; if (d < best) { best = d; bx = x; by = y; bz = z; cx = a; cy = b; cz = c; } } return [bx, by, bz, h(cx, cy, cz, 4) - 0.5, h(cx, cy, cz, 5) - 0.5, h(cx, cy, cz, 6) - 0.5, h(cx, cy, cz, 7)]; }; };

/** skin: skinOf()'s -> { P, N, C, U, T, I, W, B, count } */
export function strands({ P, N, I, W, B, start, to }, { hairs = 1, seed = 7 } = {}) {
    const rnd = random(seed), list = [], put = (p, n, g, v, bone) => { if (Number.isFinite(p[0] + n[0] + g.way[0] + g.way[1] + g.way[2])) list.push({ p, n, g, v, bone }); };
    // How many to a square millimetre: most on its face, where they are short.
    for (let t = 0; t < I.length; t += 3) {
        const a = I[t], b = I[t + 1], c = I[t + 2], A = [P[3 * a], P[3 * a + 1], P[3 * a + 2]], E = [P[3 * b] - A[0], P[3 * b + 1] - A[1], P[3 * b + 2] - A[2]], F = [P[3 * c] - A[0], P[3 * c + 1] - A[1], P[3 * c + 2] - A[2]], area = V.len(V.cross(E, F)) / 2, name = NAMES[B[4 * a]], z = A[2], y = A[1];
        const thick = 0.92 + 3.4 * smooth(0.235, 0.320, z) + 2.2 * smooth(0.330, 0.365, z) + (name.startsWith('leg') ? 1.3 * smooth(0.13, 0.08, y) : 0), want0 = area * 1e6 * thick * hairs, want = Math.floor(want0) + (rnd() < want0 % 1 ? 1 : 0);
        for (let h = 0; h < want; h++) {
            let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const k = 1 - u - v, p = [A[0] + u * E[0] + v * F[0], A[1] + u * E[1] + v * F[1], A[2] + u * E[2] + v * F[2]], n = V.unit([0, 1, 2].map((e) => k * N[3 * a + e] + u * N[3 * b + e] + v * N[3 * c + e]));
            if (Math.hypot(p[0] / 0.0122, (p[1] - NOSE[1]) / 0.0088, (p[2] - NOSE[2]) / 0.0132) < 1 || (z > 0.29 && inMouth(p, n, name) > 0.3) || (p[1] < 0.006 && n[1] < -0.6)) continue;
            const eye = Math.hypot(Math.abs(p[0]) - EYE.at[0], p[1] - EYE.at[1], p[2] - EYE.at[2]); if (eye < 1.20 * EYE.r) continue; put(p, n, groom(p, n, name, 2 * rnd() - 1),k > u ? (k > v ? a : c) : u > v ? b : c);
        }
    }
    // On its lids, black and short.
    for (const s of [1, -1]) for (let h = 0; h < 2600 * hairs; h++) { const up = rnd() < 0.55, f = 1.96 * (rnd() - 0.5), t = 0.10 + 0.75 * rnd(), p = lidAt(s, up, f, t), at = [EYE.at[0] * s, EYE.at[1], EYE.at[2]], n = V.unit(V.sub(p, at)), away = V.unit(V.sub(lidAt(s, up, f, t + 0.05), p)); put(p, n, { long: 0.0018 + 0.0024 * t, way: V.add(away, [0.3 * (rnd() - 0.5), 0.3 * (rnd() - 0.5), -0.35]), lift: 0.24, root: BLACK, tip: BLACK, band: 0, wide: 0.30, draw: 0.1, mess: 0.4, under: 0 }, 0, OF[`lid${s > 0 ? 'L' : 'R'}${up ? 'U' : 'D'}`]); }
    // On its ears: black behind and at their feet, a white rim, a dusky thin fringe inside.
    for (const s of [1, -1]) { const f = earAt(s), bone = s > 0 ? OF.earL : OF.earR; for (let h = 0; h < 11000 * hairs; h++) {
        const kind = rnd(), rim = kind < 0.42, inside = !rim && kind < 0.62, u = rim ? 0.30 + 0.698 * rnd() ** 0.6 : 0.98 * rnd(), v = rim ? (rnd() < 0.5 ? -1 : 1) * (1 - 0.10 * rnd()) : 2 * rnd() - 1, n0 = earWay(s, u, v), up = V.unit(V.sub(f(Math.min(1, u + 0.04), v), f(Math.max(0, u - 0.02), v))), out = V.unit(V.sub(f(u, v), f(u, 0.6 * v))), n = rim ? V.unit(V.add(V.add(V.mul(out, 0.9), V.mul(up, 0.9 * smooth(0.55, 0.95, u))), V.mul(n0, 1.8 * (rnd() - 0.5)))) : inside ? n0 : V.mul(n0, -1), white = rim ? smooth(0.42, 0.62, u) : smooth(0.80, 0.95, u) * 0.8, tip = V.mix(BLACK, WHITE, white);
        put(V.add(f(u, v), V.mul(n, 0.0010)), n, { long: (rim ? 0.0062 : inside ? 0.0055 : 0.0068) * (0.8 + 0.4 * rnd()), way: V.add(up, V.mul(out, rim ? 0.35 : inside ? -0.5 : 0.1)), lift: rim ? 0.32 : 0.24, tip: inside ? V.mix(BROWN, CREAM, 0.4 * rnd()) : tip, root: V.mul(tip, 0.75), band: 0, wide: 0.36, draw: 0.25, mess: 0.5, under: 0 }, 0, bone); } }

    const m = list.length, hp = new Float32Array(3 * S * m), hn = new Float32Array(3 * S * m), hc = new Float32Array(4 * S * m), hu = new Float32Array(2 * S * m), ht = new Float32Array(4 * S * m), hw = new Float32Array(4 * S * m), hb = new Uint32Array(4 * S * m), hi = new Uint32Array(6 * (PAIRS - 1) * m), small = locks(3), great = locks(11);
    for (let h = 0; h < m; h++) {
        const { p, n, g, v, bone } = list[h], soft = rnd() < g.under, size = 0.0021 * 2 ** Math.round(Math.log2(clamp(0.135 * g.long, 0.0014, 0.0084) / 0.0021)), a = small(p[0], p[1], p[2], size), b = great(p[0], p[1], p[2], 3.1 * size), mess = g.mess * (soft ? 1.5 : 1), j = 0.24 * mess;
        // (Toward its lock's middle, along the skin.)
        let mx = a[0] - p[0], my = a[1] - p[1], mz = a[2] - p[2], gx = b[0] - p[0], gy = b[1] - p[1], gz = b[2] - p[2]; { const d = mx * n[0] + my * n[1] + mz * n[2], q = gx * n[0] + gy * n[1] + gz * n[2]; mx -= d * n[0]; my -= d * n[1]; mz -= d * n[2]; gx -= q * n[0]; gy -= q * n[1]; gz -= q * n[2]; }
        const w0 = V.unit(g.way); let way = [w0[0] + mess * (0.22 * a[3] + 0.42 * b[3]) + j * (rnd() - 0.5), w0[1] + mess * (0.22 * a[4] + 0.42 * b[4]) + j * (rnd() - 0.5), w0[2] + mess * (0.22 * a[5] + 0.42 * b[5]) + j * (rnd() - 0.5)]; { const d = V.dot(way, n); way = V.unit([way[0] - n[0] * d, way[1] - n[1] * d, way[2] - n[2] * d]); }
        const L = g.long * (soft ? 0.50 + 0.2 * rnd() : (0.70 + 0.34 * rnd()) * (0.86 + 0.24 * b[6]) * (rnd() < 0.05 ? 1.2 : 1)), lift = g.lift * (0.80 + 0.35 * rnd() + 0.45 * (a[6] - 0.5)), fine = smooth(0.016, 0.008, g.long), shade = 0.84 + (0.14 + 0.16 * fine) * a[6] + 0.12 * b[6] + (0.10 + 0.42 * fine) * (rnd() - 0.5) - 0.06 * fine, width = 0.00047 * g.wide * (0.8 + 0.4 * rnd()) * (1 + 9 * L) * (soft ? 1.3 : 1) / Math.sqrt(Math.min(1, hairs)), sl = Math.sin(lift), cl = Math.cos(lift), long = smooth(0.012, 0.030, L), curl = (0.05 + 0.13 * long) * (rnd() - 0.5) * (soft ? 2.2 : 1), bury = L < 0.013 ? 0.0003 : -0.0008, draw = soft ? 0.3 * g.draw : g.draw, sag = 0.13 * L * long, band = soft ? 0 : g.band; let foot = v;
        for (let r = 0; r < PAIRS; r++) {
            const u = RINGS[r], out = sl * (u - 0.46 * u * u) * 1.25, ahead = cl * (0.72 * u + 0.28 * u * u), rise = sl * (1 - 0.85 * u), k = smooth(0.10, 0.60, u), pull = draw * Math.pow(u, 1.5) * 0.92, all = 0.30 * draw * u * u * long;
            for (let side = 0; side < 2; side++) {
                const o = S * h + 2 * r + side; for (let e = 0; e < 3; e++) { hp[3 * o + e] = p[e] + n[e] * bury + L * (way[e] * ahead + n[e] * out + curl * u * u * n[(e + 1) % 3]) + (e === 0 ? mx : e === 1 ? my : mz) * pull + (e === 0 ? gx : e === 1 ? gy : gz) * all - (e === 1 ? sag * u * u : 0); hn[3 * o + e] = n[e]; ht[4 * o + e] = way[e] * cl + n[e] * rise; hc[4 * o + e] = (g.root[e] + (g.tip[e] - g.root[e]) * k) * shade; }
                ht[4 * o + 3] = band; hc[4 * o + 3] = u; hu[2 * o] = (side ? 1 : -1) * width * WIDE[r]; hu[2 * o + 1] = L;
                if (bone !== undefined) { hb[4 * o] = bone; hw[4 * o] = 1; continue; }
                if (side === 0 && r > 0 && L > 0.010) { const x = p[0] + way[0] * L * u * 0.9, y = p[1] + way[1] * L * u * 0.9, z = p[2] + way[2] * L * u * 0.9; for (let step = 0, near = (P[3 * foot] - x) ** 2 + (P[3 * foot + 1] - y) ** 2 + (P[3 * foot + 2] - z) ** 2; step < 30; step++) { let best = foot; for (let q = start[foot]; q < start[foot + 1]; q++) { const c = to[q], d = (P[3 * c] - x) ** 2 + (P[3 * c + 1] - y) ** 2 + (P[3 * c + 2] - z) ** 2; if (d < near) { near = d; best = c; } } if (best === foot) break; foot = best; } }
                for (let e = 0; e < 4; e++) { hb[4 * o + e] = B[4 * foot + e]; hw[4 * o + e] = W[4 * foot + e]; }
            }
        }
        for (let r = 0; r + 1 < PAIRS; r++) { const o = S * h + 2 * r, q = 6 * ((PAIRS - 1) * h + r); hi[q] = o; hi[q + 1] = o + 1; hi[q + 2] = o + 2; hi[q + 3] = o + 1; hi[q + 4] = o + 3; hi[q + 5] = o + 2; }
    }
    return { P: hp, N: hn, C: hc, U: hu, T: ht, I: hi, W: hw, B: hb, count: m };
}
/** What colour its skin is, seen only between the hairs, in its mouth and on its soles. */
export function skinColours({ P, N, B }) {
    const n = P.length / 3, C = new Float32Array(4 * n), PAD = [0.040, 0.030, 0.027], GUM = [0.20, 0.070, 0.062];
    for (let v = 0; v < n; v++) { const p = [P[3 * v], P[3 * v + 1], P[3 * v + 2]], q = [N[3 * v], N[3 * v + 1], N[3 * v + 2]], name = NAMES[B[4 * v]], g = groom(p, q, name); let c = V.mix(V.mul(g.tip, 0.62), V.mul(g.root, 0.42), clamp(g.band + smooth(0.010, 0.025, g.long))); const inside = inMouth(p, q, name); c = V.mix(c, PAD, smooth(0.0, 0.08, inside)); c = V.mix(c, GUM, smooth(0.35, 0.95, inside)); c = V.mix(c, [0.010, 0.008, 0.008], smooth(0.0165, 0.0130, V.len(V.sub(p, NOSE)))); c = V.mix(c, [0.014, 0.011, 0.010], smooth(0.0215, 0.0150, Math.hypot(Math.abs(p[0]) - EYE.at[0], p[1] - EYE.at[1], p[2] - EYE.at[2]))); c = V.mix(c, PAD, smooth(-0.4, -0.7, q[1]) * smooth(0.014, 0.008, p[1])); for (let e = 0; e < 3; e++) C[4 * v + e] = c[e]; C[4 * v + 3] = 1; }
    return C;
}
void AT;
