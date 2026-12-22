// A coat of real strands on a creature's skin, wherever carry.bk puts that: each a card rooted in one triangle of it, combed, cut and coloured by where it grows, turned to
// the eye and parted into seven hairs (strand.bk).
// Long hair hangs by the world's down as what it grows on turns, and swings as that goes about (hang.bk, hung.bk): `soft` says that some of it is so long.
//   strands(scene, { cover, has, bones, hair, drawn, eye, lidded, tip, scale, hook, grain, hang, keep }) -> { node, count, soft, limp, destroy() }
// cover: covers(has, bones, hair), which is null of one that no strands grow on.
// has: its lists as viewer/wear.js leaves them (colors' 4th: how long its hair is there, of hair.length); eye: [x, y, z, how wide]; lidded: its lids (lids.js: `out`, how far out they reach, of that; `skin`), which its hair grows on too; tip: its muzzle's end, as it was made.
// hair: its coat.js's, and of that, if it says so: strands (how many cards), lift (how far up its hairs stand off it, rad), longer (a strand's length, of its coat's depth), tick (how many of
// its hairs are banded pale, 0..1), mess (how far they stray from how they are combed, 1), falls (0..1: long hair that is combed to hang as it stands, down its sides and off its belly, and does not lie back along it), locks (0..1: how far the ends of a lock draw together, 0.42), thin (how wide each strand is, 1), whiskers ({ at: the front of
// their rows on its left lip, wide: [how high, how far back] those go, many: to a side, long: the longest, way: out from there, thick: of a hair's length, color }),
// combs ([{ at, r, way, much }]: within r (m) of `at` it is combed `way`, by `much`, 0..1, and not as that part of it is by itself), tufts ([{ at, r, many, long, way, spread, wide, bend, color, tip? }]: hairs apart
// from its coat, rooted within r of `at`, on its ears too: an ear's tuft, a beard, a lock). What they say is of its left side (x + or 0), and is so on its right.
// keep: a file its hairs are kept in once they are grown (kept.js), which takes seconds: they are read from there while all they are made of is the same (this file, its skin, its lids, what its hair says), and grown anew when any of it is not.
import { kept, madeOf } from "./kept.js";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** How long a hair is (m) that begins to hang by its own weight, and how long one is that hangs as it will. */
export const LIMP = [0.045, 0.115];
const RINGS = [0, 0.4, 0.76, 1], WIDE = [0.85, 1, 0.85, 0.45], S = 8, BITS = 6;
/** The next of a run of numbers, 0..1, kept in S. */
const next = (S) => { S[0] = (S[0] * 1664525 + 1013904223) >>> 0; return S[0] / 4294967296; };
const hashed = (x, y, z, k) => { let q = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177) ^ Math.imul(k, 97531); q = Math.imul(q ^ (q >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; };
/** What each bone's skin is part of: 0 its trunk, 1 a leg, 2 its head, 3 its neck, 4 its tail, 5 an ear; and for a tail's or an ear's, the way along it. */
function parts(bones) {
    const at = Object.fromEntries(bones), names = bones.map(([b]) => b), unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };
    return bones.map(([b, p], i) => {
        const kind = /^(leg|arm|fore|hand)/.test(b) ? 1 : /^(head|jaw|crown|snout)/.test(b) ? 2 : /^neck/.test(b) ? 3 : /^tail/.test(b) ? 4 : /^ear/.test(b) ? 5 : 0; let way = null;
        if (kind === 4) { const next = names.find((n, k) => k > i && /^tail/.test(n)), before = names.filter((n, k) => k < i && /^tail/.test(n)).at(-1); way = next ? unit(at[next].map((v, e) => v - p[e])) : before ? unit(p.map((v, e) => v - at[before][e])) : [0, -0.5, -1]; }
        return { kind, way, at: p };
    });
}
/** How much of it there is to cover (`area`, of each triangle), how long its hair is there (`much`) and on the whole (`mean`), and how tall it is; null, of one that no strands grow on. */
export function covers({ place: P, colors: C, bone: B, triangles: I, eye: wet }, bones, hair) {
    const M = I.length / 3, long = hair.length * (hair.longer ?? 1.5), part = parts(bones), area = new Float32Array(M), much = new Float32Array(M); let all = 0, mean = 0;
    for (let t = 0; t < M; t++) {
        const a = I[3 * t], b = I[3 * t + 1], c = I[3 * t + 2]; if (wet[a]) continue; const L = (C[4 * a + 3] + C[4 * b + 3] + C[4 * c + 3]) / 3 * long; if (L < 0.02 * long || (P[4 * a + 3] < 0.5 && part[B[4 * a]].kind !== 5)) continue;
        const u = [0, 1, 2].map((e) => P[4 * b + e] - P[4 * a + e]), v = [0, 1, 2].map((e) => P[4 * c + e] - P[4 * a + e]); area[t] = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 2; all += area[t]; mean += area[t] * L; much[t] = L;
    }
    if (!(all > 0)) return null; mean /= all;
    // (A horse's, so short for its height that no hair of it is seen apart from the rest, is none of this: it is drawn in shells.)
    let low = Infinity, high = -Infinity; for (let i = 1; i < P.length; i += 4) { low = Math.min(low, P[i]); high = Math.max(high, P[i]); } const shaggy = smooth(0.004, 0.022, mean / (high - low)); return shaggy < 0.2 ? null : { area, much, mean, tall: high - low, shaggy };
}
/** The hairs of a coat that `cards` (each the triangle it is in) says, from one of them to another. `so`: how many are kept, and how long the longest is. (Hundreds of thousands: numbers alone, and nothing made for one hair.) */
function plant({ P, F, C, B, W, I, much, seed, tip, eye, on, long, grown, mess, lifted, ticked, uneven, deep, falls, locked, thin, bare, rims, flat, clear, hp, hn, hc, hu, ht, hi, roots, kinds, ways, ats, combs }, cards, from, to, so) {
    const ex = eye[0], ey = eye[1], ez = eye[2], er = eye[3], tx = tip[0], ty = tip[1], tz = tip[2]; let kept = so[0], longest = so[1];
    for (let card = from; card < to; card++) {
        const t = cards[card], i0 = I[3 * t], i1 = I[3 * t + 1], i2 = I[3 * t + 2], o0 = 4 * i0, o1 = 4 * i1, o2 = 4 * i2; let a = next(seed), b = next(seed); if (a + b > 1) { a = 1 - a; b = 1 - b; } const z = 1 - a - b;
        const px = z * P[o0] + a * P[o1] + b * P[o2], py = z * P[o0 + 1] + a * P[o1 + 1] + b * P[o2 + 1], pz = z * P[o0 + 2] + a * P[o1 + 2] + b * P[o2 + 2]; let nx = z * F[o0] + a * F[o1] + b * F[o2], ny = z * F[o0 + 1] + a * F[o1 + 1] + b * F[o2 + 1], nz = z * F[o0 + 2] + a * F[o1 + 2] + b * F[o2 + 2];
        let cr = z * C[o0] + a * C[o1] + b * C[o2], cg = z * C[o0 + 1] + a * C[o1 + 1] + b * C[o2 + 1], cb = z * C[o0 + 2] + a * C[o1 + 2] + b * C[o2 + 2]; const ln = Math.hypot(nx, ny, nz); if (!(ln > 1e-6)) continue; nx /= ln; ny /= ln; nz /= ln;
        let L = (z * C[o0 + 3] + a * C[o1 + 3] + b * C[o2 + 3]) * long * (0.62 + 0.52 * next(seed)); L *= next(seed) < 0.06 ? 1.22 : 1; const off = er > 0 ? Math.hypot(Math.abs(px) - ex, py - ey, pz - ez) / er : 9, lids = i0 >= on; let fine = thin; if (!lids && off < bare) continue; L *= 1 - 0.6 * smooth(2.6, 1.2, off);
        const rim = lids ? z * rims[i0 - on] + a * rims[i1 - on] + b * rims[i2 - on] : 0;
        if (lids) { const k = 0.94 * smooth(0.14, 0.06, rim); fine *= 0.3 + 0.55 * smooth(0.05, 0.35, rim); L = Math.min(L, er * (0.11 + 0.75 * rim) * (0.75 + 0.5 * next(seed))); cr *= 1 - k; cg *= 1 - k; cb *= 1 - k; }
        if (L < 0.015 * long) continue;
        // The way it is combed: back along its trunk and a little down, down its legs, away from its muzzle over its face, along its tail and its ears.
        let x = 0, y = 0, q = 0, legs = 0, headed = 0;
        for (let k = 0; k < 4; k++) {
            const w = W[o0 + k]; if (!(w > 0)) continue; const bone = B[o0 + k], kind = kinds[bone];
            if (kind === 1) { legs += w; y -= w; q -= 0.28 * w; } else if (kind === 2) { const dx = px - tx, dy = 0.8 * (py - ty), dz = pz - tz, l = Math.hypot(dx, dy, dz) || 1; x += w * dx / l; y += w * dy / l; q += w * dz / l; headed += w; }
            else if (kind === 3) { y -= 0.55 * w; q -= 0.9 * w; } else if (kind === 4) { x += w * ways[3 * bone]; y += w * ways[3 * bone + 1]; q += w * ways[3 * bone + 2]; } else if (kind === 5) { const dx = px - ats[3 * bone], dy = py - ats[3 * bone + 1], dz = pz - ats[3 * bone + 2], l = Math.hypot(dx, dy, dz) || 1; x += w * dx / l; y += w * dy / l; q += w * dz / l; headed += w; } else { y -= 0.3 * w; q -= w; }
        }
        if (lids) { const l = Math.hypot(x, y, q) || 1, o = 1.1 * smooth(0.7, 0.1, rim) / (off * er); x = x / l + o * (px - Math.sign(px) * ex); y = y / l + o * (py - ey); q = q / l + o * (pz - ez); }
        // (One whose hair falls: down its sides, whatever part of it that is, and only a little back.)
        if (falls) { const l = Math.hypot(x, y, q) || 1, k = falls * (1 - headed); x = (1 - k) * x / l; y = (1 - k) * y / l - k; q = (1 - k) * q / l - 0.22 * k; }
        for (let m = 0; m < combs.length; m += 9) {
            const d = Math.hypot(Math.abs(px) - combs[m], py - combs[m + 1], pz - combs[m + 2]) / combs[m + 3]; if (d >= 1) continue; const k = combs[m + 7] * smooth(1, 0.45, d), l = Math.hypot(x, y, q) || 1, g = combs[m + 8]; x = (1 - k) * x / l + k * combs[m + 4] * Math.sign(px || 1) / g; y = (1 - k) * y / l + k * combs[m + 5] / g; q = (1 - k) * q / l + k * combs[m + 6] / g;
        }
        // Locks, small in large: the hairs of one place lean alike, and draw a little together at their ends.
        const s1 = clamp(0.26 * L, 0.03 * long, 0.2 * long), s2 = 3.4 * s1, X = Math.floor(px / s1 + 0.5 * (next(seed) - 0.5)), Y = Math.floor(py / s1 + 0.5 * (next(seed) - 0.5)), Z = Math.floor(pz / s1 + 0.5 * (next(seed) - 0.5)), X2 = Math.floor(px / s2 + 0.35 * (next(seed) - 0.5)), Y2 = Math.floor(py / s2 + 0.35 * (next(seed) - 0.5)), Z2 = Math.floor(pz / s2 + 0.35 * (next(seed) - 0.5));
        const l0 = Math.hypot(x, y, q) || 1; let wx = x / l0 + mess * (0.26 * (hashed(X, Y, Z, 0) - 0.5) + 0.36 * (hashed(X2, Y2, Z2, 5) - 0.5) + 0.3 * (next(seed) - 0.5)), wy = y / l0 + mess * (0.26 * (hashed(X, Y, Z, 1) - 0.5) + 0.36 * (hashed(X2, Y2, Z2, 6) - 0.5) + 0.3 * (next(seed) - 0.5)), wz = q / l0 + mess * (0.26 * (hashed(X, Y, Z, 2) - 0.5) + 0.36 * (hashed(X2, Y2, Z2, 7) - 0.5) + 0.3 * (next(seed) - 0.5));
        const dn = wx * nx + wy * ny + wz * nz; wx -= dn * nx; wy -= dn * ny; wz -= dn * nz; const lw = Math.hypot(wx, wy, wz); if (!(lw > 1e-5)) continue; wx /= lw; wy /= lw; wz /= lw;
        const hangs = 0.6 * falls * Math.min(1, L / (0.5 * long));   // (how far it bends down by its own weight)
        // Its triangle's own frame, as strand.bk works it out again of where that is now: out of it, along its first side, across.
        let ax = P[o1] - P[o0], ay = P[o1 + 1] - P[o0 + 1], az = P[o1 + 2] - P[o0 + 2]; const d1 = ax * nx + ay * ny + az * nz; ax -= d1 * nx; ay -= d1 * ny; az -= d1 * nz; const l1 = Math.hypot(ax, ay, az); if (!(l1 > 1e-9)) continue; ax /= l1; ay /= l1; az /= l1;
        const bx = ny * az - nz * ay, by = nz * ax - nx * az, bz = nx * ay - ny * ax, w1 = wx * ax + wy * ay + wz * az, w2 = wx * bx + wy * by + wz * bz;
        const big = 1 / (grown * much[t]), wide = fine * Math.min(0.62 * Math.sqrt(big), flat * L) * (0.8 + 0.4 * next(seed)), lift = lifted * (0.75 + 0.55 * next(seed)) * (1 - 0.35 * legs), sl = Math.sin(lift), cl = Math.cos(lift), curl = 0.22 * (next(seed) - 0.5) + 0.14 * (hashed(X, Y, Z, 9) - 0.5), shade = 1 + uneven * (0.16 * hashed(X, Y, Z, 3) + 0.14 * hashed(X2, Y2, Z2, 4) - 0.15 + 0.1 * (next(seed) - 0.5));
        // (To its lock's middle, along its skin.)
        const gx = (X + 0.5) * s1 - px, gy = (Y + 0.5) * s1 - py, gz = (Z + 0.5) * s1 - pz, g1 = locked * (gx * ax + gy * ay + gz * az), g2 = locked * (gx * bx + gy * by + gz * bz), h = kept++, R = 12 * h; if (L > longest) longest = L;
        // Its root (strands()'s `rooted`, without its lists).
        const tr = nx + ay + bz; let q0 = 0, q1 = 0, q2 = 0, q3 = 0; if (tr > 0) { q0 = az - by; q1 = bx - nz; q2 = ny - ax; q3 = 1 + tr; } else if (nx > ay && nx > bz) { q0 = 1 + nx - ay - bz; q1 = ny + ax; q2 = nz + bx; q3 = az - by; } else if (ay > bz) { q0 = ny + ax; q1 = 1 - nx + ay - bz; q2 = az + by; q3 = bx - nz; } else { q0 = nz + bx; q1 = az + by; q2 = 1 - nx - ay + bz; q3 = ny - ax; }
        const ql = Math.hypot(q0, q1, q2, q3); roots[R] = i0; roots[R + 1] = i1; roots[R + 2] = i2; roots[R + 3] = a; roots[R + 4] = b; roots[R + 5] = next(seed); roots[R + 6] = next(seed); roots[R + 7] = ticked * (1 - 0.6 * legs); roots[R + 8] = q0 / ql; roots[R + 9] = q1 / ql; roots[R + 10] = q2 / ql; roots[R + 11] = q3 / ql;
        for (let r = 0; r < 4; r++) {
            const u = RINGS[r], drop = hangs * L * u * u, up = Math.max(0, L * sl * (u - 0.45 * u * u) * 1.25 - drop * ny), along = L * cl * (0.7 * u + 0.3 * u * u), rise = sl * (1 - 0.8 * u), k = smooth(0.05, 0.6, u), dark = (1 - (0.06 + 0.44 * deep) * (1 - k)) * shade;
            for (let side = 0; side < 2; side++) {
                const o = S * h + 2 * r + side; hp[3 * o] = up + clear * L; hp[3 * o + 1] = w1 * along - w2 * curl * L * u * u + g1 * u * u - drop * ay; hp[3 * o + 2] = w2 * along + w1 * curl * L * u * u + g2 * u * u - drop * by; hn[3 * o] = 1;
                ht[4 * o] = rise + 2 * hangs * u * Math.max(0, -ny); ht[4 * o + 1] = w1 * cl - 2 * hangs * u * ay; ht[4 * o + 2] = w2 * cl - 2 * hangs * u * by; ht[4 * o + 3] = 1; hc[4 * o] = cr * dark; hc[4 * o + 1] = cg * dark; hc[4 * o + 2] = cb * dark; hc[4 * o + 3] = u; hu[2 * o] = (side ? 1 : -1) * wide * WIDE[r]; hu[2 * o + 1] = L;
            }
        }
        for (let r = 0; r < 3; r++) { const o = S * h + 2 * r, j = 18 * h + 6 * r; hi[j] = o; hi[j + 1] = o + 1; hi[j + 2] = o + 2; hi[j + 3] = o + 2; hi[j + 4] = o + 1; hi[j + 5] = o + 3; }
    }
    so[0] = kept; so[1] = longest;
}
/** How far off q the middle of triangle t is, squared. */
function far(P, I, t, q) { const i = 4 * I[3 * t], j = 4 * I[3 * t + 1], k = 4 * I[3 * t + 2]; let d = 0; for (let e = 0; e < 3; e++) d += ((P[i + e] + P[j + e] + P[k + e]) / 3 - q[e]) ** 2; return d; }
/** The dry triangles within `least` of a place. */
function close(P, I, wet, q, least) { const out = [], M = wet.length, all = I.length / 3; for (let t = 0; t < all; t++) { const i = I[3 * t]; if (i < M && !wet[i] && far(P, I, t, q) < least * least) out.push(t); } return out; }
/** The triangle of skin nearest a place, on side s. */
function nearest(P, I, wet, M, s, q) {
    let best = -1, near = Infinity, [x, y, z] = q; for (let t = 0; t < M; t++) { const i = I[3 * t]; if (wet[i] || P[4 * i + 3] < 0.5 || P[4 * i] * s <= 0) continue; const d = (P[4 * i] - x) ** 2 + (P[4 * i + 1] - y) ** 2 + (P[4 * i + 2] - z) ** 2; if (d < near) { near = d; best = t; } } return best;
}
/** The lists of a coat's cards, in the order they are kept in, and how many numbers of each a card has. */
const LISTS = [['hp', 3 * S], ['hn', 3 * S], ['hc', 4 * S], ['hu', 2 * S], ['ht', 4 * S], ['hi', 18], ['roots', 12]];
/** How dark a coat is down at its roots, by how long it is for how tall what wears it. */
const darkened = (mean, tall) => smooth(0.012, 0.07, mean / tall);
/** All its hairs: LISTS by name; and `about` them, their count, how long the longest is, and how much there was to cover (`sum`). */
function grow({ cover, has, bones, hair, eye, lidded, tip }) {
    let { place: P, faces: F, colors: C, bone: B, weight: W, triangles: I } = has, { much } = cover, sum = 0; const { area, mean, tall, shaggy } = cover, wet = has.eye, M = I.length / 3, long = hair.length * (hair.longer ?? 1.5), part = parts(bones), headed = bones.find(([b]) => b === 'head');
    const seed = new Float64Array([7]), random = () => next(seed);
    // How thick each part of it is grown: close where it is short, and on its head, which is what is looked at.
    for (let t = 0; t < M; t++) if (area[t]) { const k = part[B[4 * I[3 * t]]].kind; much[t] = (k === 2 || k === 5 ? 3 : k === 3 ? 1.4 : 1) * clamp(Math.sqrt(mean / much[t]), 0.7, 2.2); sum += area[t] * much[t]; }
    const want = hair.strands ?? 260000, grown = want / sum, cards = []; for (let t = 0; t < M; t++) if (area[t]) { let k = area[t] * much[t] * grown; k = Math.floor(k) + (random() < k % 1 ? 1 : 0); for (; k > 0; k--) cards.push(t); }
    // (And on its lids, whose places follow its skin's: as thick when they are drawn out over its eyes, short toward their rims, combed away from those.)
    const on = P.length / 4, lid = lidded?.skin, LONG = (rim) => eye[3] * (0.11 + 0.75 * rim);
    if (lid) {
        const join = (A, B) => { const o = new A.constructor(A.length + B.length); o.set(A); o.set(B, A.length); return o; }; P = join(P, lid.place); F = join(F, lid.faces); C = join(C, lid.colors); B = join(B, lid.bone); W = join(W, lid.weight); I = join(I, lid.triangles); much = join(much, new Float32Array(lid.wide.length));
        for (let t = M; t < much.length; t++) {
            const v = [0, 1, 2].map((e) => I[3 * t + e]), rim = v.reduce((s, i) => s + lid.rim[i - on] / 3, 0), L = Math.min(v.reduce((s, i) => s + C[4 * i + 3] / 3, 0) * long, LONG(rim)); if (rim < 0.04 || rim > 0.93 || L < 0.02 * long) continue;
            much[t] = 3 * clamp(Math.sqrt(mean / L), 0.7, 2.6); let k = 1.7 * lid.wide[t - M] * much[t] * grown; k = Math.floor(k) + (random() < k % 1 ? 1 : 0); for (; k > 0; k--) cards.push(t);
        }
    }
    const tufts = hair.tufts ?? [], combs = hair.combs ?? [], m = cards.length + 2 * BITS * (hair.whiskers ? hair.whiskers.many ?? 14 : 0) + 2 * tufts.reduce((v, f) => v + f.many, 0), hp = new Float32Array(3 * S * m), hn = new Float32Array(3 * S * m), hc = new Float32Array(4 * S * m), hu = new Float32Array(2 * S * m), ht = new Float32Array(4 * S * m), hi = new Uint32Array(18 * m), roots = new Float32Array(12 * m);
    /** What strand.bk is told of card h's root: its triangle, where in that, its own two numbers, how banded; and its triangle's frame (out of it, along it, across) as one turn. */
    const rooted = (h, about, [a, b, c], [d, e, f], [g, i, j]) => {
        const t = a + e + j, q = t > 0 ? [f - i, g - c, b - d, 1 + t] : a > e && a > j ? [1 + a - e - j, b + d, c + g, f - i] : e > j ? [b + d, 1 - a + e - j, f + i, g - c] : [c + g, f + i, 1 - a - e + j, b - d], l = Math.hypot(...q);
        roots.set(about, 12 * h); for (let k = 0; k < 4; k++) roots[12 * h + 8 + k] = q[k] / l;
    };
    // (The shorter for how big it is, the flatter and more even a coat lies.)
    const mix = (a, b) => a + (b - a) * shaggy, mess = hair.mess ?? mix(0.35, 1), lifted = hair.lift ?? mix(0.13, 0.34), ticked = hair.tick ?? mix(0, 0.22), uneven = mix(0.35, 1), deep = darkened(mean, tall);
    let kept = 0, longest = 0;
    // Whiskers: each stiff, out to its side from a row on its lip.
    for (const s of hair.whiskers ? [1, -1] : []) {
        const { at, wide: [high, deepIn] = [0.02, 0.03], many = 14, long: l, way: out = [1, 0, 0.1], thick = 0.012, color = [0.03, 0.022, 0.016] } = hair.whiskers;
        for (let w = 0; w < many; w++) {
            const q = [s * at[0], at[1] + high * (random() - 0.5), at[2] - deepIn * (w / many)], best = nearest(P, I, wet, M, s, q);
            const i0 = I[3 * best], i1 = I[3 * best + 1], i2 = I[3 * best + 2], f = [0, 1, 2].map((e) => F[4 * i0 + e]), a = [0, 1, 2].map((e) => P[4 * i1 + e] - P[4 * i0 + e]), d = a[0] * f[0] + a[1] * f[1] + a[2] * f[2]; let k1 = a.map((v, e) => v - d * f[e]); const kl = Math.hypot(...k1); k1 = k1.map((v) => v / kl);
            const k2 = [f[1] * k1[2] - f[2] * k1[1], f[2] * k1[0] - f[0] * k1[2], f[0] * k1[1] - f[1] * k1[0]], L = l * (0.55 + 0.45 * w / many) * (0.8 + 0.3 * random()), v = [s * out[0], out[1] + 0.7 * (random() - 0.45), out[2] - 0.7 * (w / many) + 0.3 * (random() - 0.5)], vl = Math.hypot(...v), to = [f, k1, k2].map((x) => (x[0] * v[0] + x[1] * v[1] + x[2] * v[2]) / vl), sag = [f, k1, k2].map((x) => -x[1]), own = [random(), random()]; to[0] = Math.max(0.38, to[0]);
            // (Long for how it bends: several cards end to end, or it is seen to be of three straight bits.)
            for (let c = 0; c < BITS; c++) { const h = kept++; rooted(h, [i0, i1, i2, 0.33, 0.33, ...own, 2], f, k1, k2);
            for (let r = 0; r < 3; r++) { const o = S * h + 2 * r; hi.set([o, o + 1, o + 2, o + 2, o + 1, o + 3], 18 * h + 6 * r); }
            for (let r = 0; r < 4; r++) for (let side = 0; side < 2; side++) { const u = (c + r / 3) / BITS, o = S * h + 2 * r + side; for (let e = 0; e < 3; e++) { hp[3 * o + e] = L * (to[e] * u + 0.16 * sag[e] * u * u); ht[4 * o + e] = to[e] + 0.32 * sag[e] * u; hc[4 * o + e] = color[e]; } hn[3 * o] = 1; ht[4 * o + 3] = 1; hc[4 * o + 3] = u; hu[2 * o] = (side ? 1 : -1) * thick * long * (1 - 0.85 * u); hu[2 * o + 1] = L; } }
        }
    }
    // Tufts: hairs of their own, from wherever its skin (an ear's leaf too) is nearest the places they are said to stand on.
    for (const { at, r, many, long: l, way: out, spread = 0.3, wide = 0.0012, bend: droop = 0.1, color, tip: ends = color } of tufts) for (const s of [1, -1]) {
        const o = [s * at[0], at[1], at[2]];
        let least = 1.5 * r, by = []; for (let tries = 0; tries < 6 && !by.length; tries++, least *= 2) by = close(P, I, wet, o, least);
        if (!by.length) continue;
        for (let w = 0; w < many; w++) {
            const q = o.map((v) => v + 2 * r * (random() - 0.5)); let t = by[0], near = Infinity; for (const u of by) { const d = far(P, I, u, q); if (d < near) { near = d; t = u; } }
            const i0 = I[3 * t], i1 = I[3 * t + 1], i2 = I[3 * t + 2], f = [0, 1, 2].map((e) => F[4 * i0 + e]), a = [0, 1, 2].map((e) => P[4 * i1 + e] - P[4 * i0 + e]), d = a[0] * f[0] + a[1] * f[1] + a[2] * f[2], k0 = a.map((v, e) => v - d * f[e]), kl = Math.hypot(...k0) || 1, k1 = k0.map((v) => v / kl), k2 = [f[1] * k1[2] - f[2] * k1[1], f[2] * k1[0] - f[0] * k1[2], f[0] * k1[1] - f[1] * k1[0]];
            const v = [s * out[0], out[1], out[2]].map((c) => c + 2 * spread * (random() - 0.5)), vl = Math.hypot(...v), to = [f, k1, k2].map((x) => (x[0] * v[0] + x[1] * v[1] + x[2] * v[2]) / vl), sag = [f, k1, k2].map((x) => -x[1]), L = l * (0.45 + 0.55 * Math.sqrt(random())), bend = droop * random(), h = kept++;
            const u1 = random(), u2 = random() * (1 - u1); rooted(h, [i0, i1, i2, u1, u2, random(), random(), 0], f, k1, k2); longest = Math.max(longest, L);
            for (let g = 0; g < 4; g++) for (let side = 0; side < 2; side++) { const u = RINGS[g], j = S * h + 2 * g + side; for (let e = 0; e < 3; e++) { hp[3 * j + e] = L * (to[e] * u + bend * sag[e] * u * u); ht[4 * j + e] = to[e] + 2 * bend * sag[e] * u; hc[4 * j + e] = color[e] + (ends[e] - color[e]) * u; } hn[3 * j] = 1; ht[4 * j + 3] = 1; hc[4 * j + 3] = u; hu[2 * j] = (side ? 1 : -1) * wide * WIDE[g]; hu[2 * j + 1] = L; }
            for (let g = 0; g < 3; g++) { const j = S * h + 2 * g; hi.set([j, j + 1, j + 2, j + 2, j + 1, j + 3], 18 * h + 6 * g); }
        }
    }
    // Its coat, a few hundred at a time: a function gone into again and again is soon made fast, where one long loop, gone into once, is slow to its end.
    const coat = {
        P, F, C, B, W, I, much, seed, tip, eye, on, long, grown, mess, lifted, ticked, uneven, deep, falls: hair.falls ?? 0, locked: hair.locks ?? 0.42, thin: hair.thin ?? 1, bare: Math.max(1.12, 0.7 * (lidded?.out ?? 0)), rims: lid ? Float64Array.from(lid.rim) : new Float64Array(0), flat: mix(0.34, 0.16), clear: mix(0.09, -0.012), hp, hn, hc, hu, ht, hi, roots,
        kinds: Int32Array.from(part, (o) => o.kind), ways: Float64Array.from(part.flatMap((o) => o.way ?? [0, 0, 0])), ats: Float64Array.from(part.flatMap((o) => o.at.slice(0, 3))), combs: Float64Array.from(combs.flatMap(({ at, r, way, much: k = 1 }) => [...at.slice(0, 3), r, ...way.slice(0, 3), k, Math.hypot(...way)])),
    }, cardsOf = Uint32Array.from(cards), so = new Float64Array([kept, longest]);
    for (let from = 0; from < cardsOf.length; from += 256) plant(coat, cardsOf, from, Math.min(cardsOf.length, from + 256), so);
    const lists = { hp, hn, hc, hu, ht, hi, roots }; for (const [k, wide] of LISTS) lists[k] = lists[k].subarray(0, wide * so[0]);
    return { about: { count: so[0], longest: so[1], sum }, lists };
}
export function strands(scene, { cover, has, bones, hair, drawn, eye, lidded = null, tip, scale = 1, hook, grain, hang, judged = false, keep = null }) {
    const lid = lidded?.skin, name = keep && madeOf(import.meta.url, [bones, hair, [...eye], tip, lidded?.out ?? null], [...['place', 'faces', 'colors', 'bone', 'weight', 'triangles', 'eye'].map((k) => has[k]), ...(lid ? Object.values(lid) : [])]);
    const { lists: { hp, hn, hc, hu, ht, hi, roots }, about: { count, longest, sum } } = kept(keep, name, () => grow({ cover, has, bones, hair, eye, lidded, tip })), { mean, tall, shaggy } = cover, want = hair.strands ?? 260000, on = has.place.length / 4, uneven = 0.35 + (1 - 0.35) * shaggy, deep = darkened(mean, tall);
    const node = scene.createMesh({ name: 'coat', data: new Mesh({ positions: hp, normals: hn, colors: hc, uvs: hu, tangents: ht, indices: hi }), roughness: 0.55, metallic: 0, twoSided: true, castsShadow: false, cullMargin: 9 });
    const root = bro.kernel.createBuffer(roots); node.setScale(scale, scale, scale);
    // (`near`: how far off, m, its cards are still parted into single hairs: by how wide one is. `limp`: how long, as it is drawn, hair begins to hang by its own weight, and how long it does nothing else (LIMP), and how many places its bones hold: hang.bk. A coat with none so long goes without, and costs what it did.)
    const soft = longest * scale > LIMP[0] * 1.15, limp = soft ? [LIMP[0] / scale, LIMP[1] / scale, on, 0] : [0, 0, 0, 0];
    node.setShader({ module: hook, file: 'strand.bk', modules: { grain, hang }, uniforms: { near: 290 * Math.sqrt(sum / want) * scale, short: mean, stir: 0.03, uneven, deep, limp } }); node.setShaderBuffer('drawn', drawn); node.setShaderBuffer('roots', root);
    // (For what judges its hairs, judge/judgehair.js: their roots and their shapes, as strand.bk has them.)
    return { node, count, soft, limp, told: judged ? { roots, shape: hp, sizes: hu, along: hc } : null, destroy() { node.destroy(); root.destroy(); } };
}
