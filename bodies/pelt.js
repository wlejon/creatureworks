// A coat of real hair on a skin, as hide.js has scales: every hair a strand, planted, combed, cut and coloured by one function of
// the creature's own, and held by the bones that hold the skin under it. lib/look/pelt.js draws it.
//
//   const coat = pelt({ P, N, I, W, B }, say, { more, hairs, cards, seed })      over a plain skin (its places, normals, triangles, and its bones' weights and
//                                                                  numbers, four a vertex; start and to, hide.js's neighbours(), if it has them)
//   -> { P, N, C, U, T, I, W, B, count }                           numbers alone, so that kept() can keep them (some 1 KB a card)
//
// `say(p, n, bone, rnd, v)` is asked for each hair: where it stands (as made, metres), how the skin faces there, the number of the bone that holds
// that most, rnd(): 0..1, another each time (for what differs from hair to hair), and v: which of the skin's places is nearest (for what is worked out
// by place beforehand). It is asked once for each triangle too, for `many` (rnd() is then 0.5). It gives
// null (nothing grows), or
//   { long      how long (m). None: nothing grows just there, but `many` holds for what is round it
//     way       which way it is combed, any length: what of it goes into the skin is taken out
//     tip, root its colour (linear) at its end and at its foot (half of tip)
//     many      cards to a square millimetre, each of four hairs (1; about 4 on a face, where they are short)
//     lift      how far up it stands off the skin (rad, 0.30)
//     wide      how thick, by a guard hair of the body (1; 0.3 on a face)
//     band      0..1: how plainly it is banded across its middle, in the coat's one band colour (0: lib/look/pelt.js's `band`)
//     draw      0..1: how far the ends of a lock are drawn together (0.5; 0.7 shaggy, 0.3 sleek)
//     mess      how far hairs and locks stray from how they are combed (0.5; 1 shaggy, 0.3 sleek)
//     curl      how far it winds about its own way, by its length (0; 0.1 wavy, 0.3 woolly)
//     under     0..1: the share of it that is undercoat, half as long, finer lying and not banded (0.2) }
// hairs: so many times as many as `many` says (1), each the wider the fewer; or cards: how many in all, by which `many` is then only shared out (one much
// bigger than a badger, which has 800,000, is to say this).
// `more(rnd)` gives hairs put where they are wanted, after the rest: [{ p, n, bone, long, way, ... }], all as above (an ear's rim, lids, a tuft).
import { V, clamp, smooth, random } from './vec.js';
import { neighbours } from './hide.js';

const PAIRS = 5, S = 2 * PAIRS, RINGS = [0, 0.25, 0.52, 0.78, 1], WIDE = [0.85, 1, 0.95, 0.78, 0.40];
/** A lock's middle nearest a place, of locks `size` across: one in each cell, set anywhere in it. -> [x, y, z, four numbers of its own] */
const locks = (seed) => { const h = (x, y, z, k) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177) ^ Math.imul(k + seed, 97531); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
    return (px, py, pz, size) => { const X = Math.floor(px / size), Y = Math.floor(py / size), Z = Math.floor(pz / size); let best = 1e9, bx = 0, by = 0, bz = 0, cx = 0, cy = 0, cz = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const a = X + i, b = Y + j, c = Z + k, x = (a + h(a, b, c, 1)) * size, y = (b + h(a, b, c, 2)) * size, z = (c + h(a, b, c, 3)) * size, d = (x - px) ** 2 + (y - py) ** 2 + (z - pz) ** 2; if (d < best) { best = d; bx = x; by = y; bz = z; cx = a; cy = b; cz = c; } } return [bx, by, bz, h(cx, cy, cz, 4) - 0.5, h(cx, cy, cz, 5) - 0.5, h(cx, cy, cz, 6) - 0.5, h(cx, cy, cz, 7)]; }; };
/** How many cards one mesh, and kept(), have room for. */
const MOST = 1900000, HALF = () => 0.5;
/** What skin looks like under hair that say() told of: seen only where the coat parts. */
export const skinUnder = (g) => V.mix(V.mul(g.tip, 0.62), V.mul(g.root ?? V.mul(g.tip, 0.5), 0.42), clamp((g.band ?? 0) + smooth(0.010, 0.025, g.long)));

export function pelt(skin, say, { more, hairs = 1, cards = 0, seed = 7 } = {}) {
    const { P, N, I, W, B } = skin, { start, to } = skin.start ? skin : neighbours(I, P.length / 3), rnd = random(seed), list = [];
    const put = (p, n, g, v, bone) => { if (Number.isFinite(p[0] + n[0] + g.way[0] + g.way[1] + g.way[2])) list.push({ p, n, g, v, bone }); }, most = (v) => { let k = 0; for (let j = 1; j < 4; j++) if (W[4 * v + j] > W[4 * v + k]) k = j; return B[4 * v + k]; };
    const corners = (t) => { const a = I[t], b = I[t + 1], c = I[t + 2], A = [P[3 * a], P[3 * a + 1], P[3 * a + 2]]; return [A, [P[3 * b] - A[0], P[3 * b + 1] - A[1], P[3 * b + 2] - A[2]], [P[3 * c] - A[0], P[3 * c + 1] - A[1], P[3 * c + 2] - A[2]]]; };
    // How many each triangle would have; and all of them, if so many are not to be.
    const wants = new Float64Array(I.length / 3); let sum = 0;
    for (let t = 0; t < I.length; t += 3) { const a = I[t], [A, E, F] = corners(t), here = say(A, [N[3 * a], N[3 * a + 1], N[3 * a + 2]], most(a), HALF, a); sum += wants[t / 3] = here ? V.len(V.cross(E, F)) / 2 * 1e6 * (here.many ?? 1) : 0; }
    if (cards) hairs = cards / sum; if (sum * hairs > MOST) throw new Error(`pelt: ${Math.round(sum * hairs)} cards, and there is room for ${MOST}: say how many in all, { cards: 800000 }, or less with many or hairs`);
    for (let t = 0; t < I.length; t += 3) {
        const a = I[t], b = I[t + 1], c = I[t + 2], [A, E, F] = corners(t), bone = most(a), want0 = wants[t / 3] * hairs, want = Math.floor(want0) + (rnd() < want0 % 1 ? 1 : 0);
        for (let h = 0; h < want; h++) {
            let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const k = 1 - u - v, p = [A[0] + u * E[0] + v * F[0], A[1] + u * E[1] + v * F[1], A[2] + u * E[2] + v * F[2]], n = V.unit([0, 1, 2].map((e) => k * N[3 * a + e] + u * N[3 * b + e] + v * N[3 * c + e]));
            const near = k > u ? (k > v ? a : c) : u > v ? b : c, g = say(p, n, bone, rnd, near); if (g?.long > 0) put(p, n, g, near);
        }
    }
    for (const { p, n, bone, ...g } of more?.(rnd) ?? []) put(p, n, g, 0, bone);

    const m = list.length, hp = new Float32Array(3 * S * m), hn = new Float32Array(3 * S * m), hc = new Float32Array(4 * S * m), hu = new Float32Array(2 * S * m), ht = new Float32Array(4 * S * m), hw = new Float32Array(4 * S * m), hb = new Uint32Array(4 * S * m), hi = new Uint32Array(6 * (PAIRS - 1) * m), small = locks(3), great = locks(11);
    for (let h = 0; h < m; h++) {
        const { p, n, g, v, bone } = list[h], { tip, root = V.mul(tip, 0.5), curl: winds = 0 } = g, soft = rnd() < (g.under ?? 0.2), size = 0.0021 * 2 ** Math.round(Math.log2(clamp(0.135 * g.long, 0.0014, 0.0084) / 0.0021)), a = small(p[0], p[1], p[2], size), b = great(p[0], p[1], p[2], 3.1 * size), mess = (g.mess ?? 0.5) * (soft ? 1.5 : 1), j = 0.24 * mess;
        // (Toward its lock's middle, along the skin: small locks stand in great ones.)
        let mx = a[0] - p[0], my = a[1] - p[1], mz = a[2] - p[2], gx = b[0] - p[0], gy = b[1] - p[1], gz = b[2] - p[2]; { const d = mx * n[0] + my * n[1] + mz * n[2], q = gx * n[0] + gy * n[1] + gz * n[2]; mx -= d * n[0]; my -= d * n[1]; mz -= d * n[2]; gx -= q * n[0]; gy -= q * n[1]; gz -= q * n[2]; }
        const w0 = V.unit(g.way); let way = [w0[0] + mess * (0.22 * a[3] + 0.42 * b[3]) + j * (rnd() - 0.5), w0[1] + mess * (0.22 * a[4] + 0.42 * b[4]) + j * (rnd() - 0.5), w0[2] + mess * (0.22 * a[5] + 0.42 * b[5]) + j * (rnd() - 0.5)]; { const d = V.dot(way, n); way = V.unit([way[0] - n[0] * d, way[1] - n[1] * d, way[2] - n[2] * d]); }
        const L = g.long * (soft ? 0.50 + 0.2 * rnd() : (0.70 + 0.34 * rnd()) * (0.86 + 0.24 * b[6]) * (rnd() < 0.05 ? 1.2 : 1)), lift = (g.lift ?? 0.30) * (0.80 + 0.35 * rnd() + 0.45 * (a[6] - 0.5)), fine = smooth(0.016, 0.008, g.long), shade = 0.84 + (0.14 + 0.16 * fine) * a[6] + 0.12 * b[6] + (0.10 + 0.42 * fine) * (rnd() - 0.5) - 0.06 * fine, width = 0.00047 * (g.wide ?? 1) * (0.8 + 0.4 * rnd()) * (1 + 9 * L) * (soft ? 1.3 : 1) / Math.sqrt(Math.min(1, hairs)), sl = Math.sin(lift), cl = Math.cos(lift), long = smooth(0.012, 0.030, L), curl = (0.05 + 0.13 * long) * (rnd() - 0.5) * (soft ? 2.2 : 1), bury = L < 0.013 ? 0.0003 : -0.0008, drawn = g.draw ?? 0.5, draw = soft ? 0.3 * drawn : drawn, sag = 0.13 * L * long, band = soft ? 0 : g.band ?? 0; let foot = v;
        // (One that winds goes round its own way, with the rest of its lock.)
        const side3 = winds ? V.cross(n, way) : null, turn0 = 6.283 * a[6];
        for (let r = 0; r < PAIRS; r++) {
            const u = RINGS[r], out = sl * (u - 0.46 * u * u) * 1.25, ahead = cl * (0.72 * u + 0.28 * u * u), rise = sl * (1 - 0.85 * u), k = smooth(0.10, 0.60, u), pull = draw * Math.pow(u, 1.5) * 0.92, all = 0.30 * draw * u * u * long, cw = winds * u * Math.cos(turn0 + 8 * u), sw = winds * u * Math.sin(turn0 + 8 * u);
            for (let side = 0; side < 2; side++) {
                const o = S * h + 2 * r + side; for (let e = 0; e < 3; e++) { hp[3 * o + e] = p[e] + n[e] * bury + L * (way[e] * ahead + n[e] * out + curl * u * u * n[(e + 1) % 3]) + (e === 0 ? mx : e === 1 ? my : mz) * pull + (e === 0 ? gx : e === 1 ? gy : gz) * all - (e === 1 ? sag * u * u : 0) + (winds ? L * (side3[e] * cw + n[e] * 0.5 * (sw + winds * u)) : 0); hn[3 * o + e] = n[e]; ht[4 * o + e] = way[e] * cl + n[e] * rise; hc[4 * o + e] = (root[e] + (tip[e] - root[e]) * k) * shade; }
                ht[4 * o + 3] = band; hc[4 * o + 3] = u; hu[2 * o] = (side ? 1 : -1) * width * WIDE[r]; hu[2 * o + 1] = L;
                if (bone !== undefined) { hb[4 * o] = bone; hw[4 * o] = 1; continue; }
                // (Held as the skin under this much of it is, found by going from place to place over that: so a long hair bends with the body it lies on.)
                if (side === 0 && r > 0 && L > 0.010) { const x = p[0] + way[0] * L * u * 0.9, y = p[1] + way[1] * L * u * 0.9, z = p[2] + way[2] * L * u * 0.9; for (let step = 0, near = (P[3 * foot] - x) ** 2 + (P[3 * foot + 1] - y) ** 2 + (P[3 * foot + 2] - z) ** 2; step < 30; step++) { let best = foot; for (let q = start[foot]; q < start[foot + 1]; q++) { const c = to[q], d = (P[3 * c] - x) ** 2 + (P[3 * c + 1] - y) ** 2 + (P[3 * c + 2] - z) ** 2; if (d < near) { near = d; best = c; } } if (best === foot) break; foot = best; } }
                for (let e = 0; e < 4; e++) { hb[4 * o + e] = B[4 * foot + e]; hw[4 * o + e] = W[4 * foot + e]; }
            }
        }
        for (let r = 0; r + 1 < PAIRS; r++) { const o = S * h + 2 * r, q = 6 * ((PAIRS - 1) * h + r); hi[q] = o; hi[q + 1] = o + 1; hi[q + 2] = o + 2; hi[q + 3] = o + 1; hi[q + 4] = o + 3; hi[q + 5] = o + 2; }
    }
    return { P: hp, N: hn, C: hc, U: hu, T: ht, I: hi, W: hw, B: hb, count: m };
}
