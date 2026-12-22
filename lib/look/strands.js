// A coat of real strands on a creature's skin, wherever carry.bk puts that: each a card rooted in one triangle of it, combed, cut and coloured by where it grows, turned to
// the eye and parted into seven hairs (strand.bk).
//   strands(scene, { cover, has, bones, hair, drawn, eye, lidded, tip, scale, hook, grain }) -> { node, count, destroy() }
// cover: covers(has, bones, hair), which is null of one that no strands grow on.
// has: its lists as viewer/wear.js leaves them (colors' 4th: how long its hair is there, of hair.length); eye: [x, y, z, how wide]; lidded: its lids (lids.js: `out`, how far out they reach, of that; `skin`), which its hair grows on too; tip: its muzzle's end, as it was made.
// hair: its coat.js's, and of that, if it says so: strands (how many cards), lift (how far up its hairs stand off it, rad), longer (a strand's length, of its coat's depth), tick (how many of
// its hairs are banded pale, 0..1), mess (how far they stray from how they are combed, 1), falls (0..1: long hair that hangs, down its sides and off its belly, and does not lie back along it; it swings as it goes), locks (0..1: how far the ends of a lock draw together, 0.42), thin (how wide each strand is, 1), whiskers ({ at: the front of
// their rows on its left lip, wide: [how high, how far back] those go, many: to a side, long: the longest, way: out from there, thick: of a hair's length, color }),
// combs ([{ at, r, way, much }]: within r (m) of `at` it is combed `way`, by `much`, 0..1, and not as that part of it is by itself), tufts ([{ at, r, many, long, way, spread, wide, bend, color, tip? }]: hairs apart
// from its coat, rooted within r of `at`, on its ears too: an ear's tuft, a beard, a lock). What they say is of its left side (x + or 0), and is so on its right.
const TAU = 2 * Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const RINGS = [0, 0.4, 0.76, 1], WIDE = [0.85, 1, 0.85, 0.45], S = 8, BITS = 6;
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
export function strands(scene, { cover, has, bones, hair, drawn, eye, lidded = null, tip, scale = 1, hook, grain }) {
    let { place: P, faces: F, colors: C, bone: B, weight: W, triangles: I } = has, { much } = cover, sum = 0; const { area, mean, tall, shaggy } = cover, wet = has.eye, M = I.length / 3, long = hair.length * (hair.longer ?? 1.5), part = parts(bones), headed = bones.find(([b]) => b === 'head');
    let seed = 7; const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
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
    const tufts = hair.tufts ?? [], combs = hair.combs ?? [], m = cards.length + 2 * BITS * (hair.whiskers ? hair.whiskers.many ?? 14 : 0) + 2 * tufts.reduce((v, f) => v + f.many, 0), hp = new Float32Array(3 * S * m), hn = new Float32Array(3 * S * m), hc = new Float32Array(4 * S * m), hu = new Float32Array(2 * S * m), ht = new Float32Array(4 * S * m), hi = new Uint32Array(18 * m), roots = new Float32Array(8 * m);
    // (The shorter for how big it is, the flatter and more even a coat lies.)
    const mix = (a, b) => a + (b - a) * shaggy, mess = hair.mess ?? mix(0.35, 1), lifted = hair.lift ?? mix(0.13, 0.34), ticked = hair.tick ?? mix(0, 0.22), uneven = mix(0.35, 1), deep = smooth(0.012, 0.07, mean / tall);   // (deep: how dark it is down at its roots)
    const falls = hair.falls ?? 0, locked = hair.locks ?? 0.42, headed0 = (t) => { let s = 0; for (let k = 0; k < 4; k++) if ([2, 5].includes(part[B[4 * I[3 * t] + k]].kind)) s += W[4 * I[3 * t] + k]; return s; };
    let kept = 0; const p = [0, 0, 0], n = [0, 0, 0], c = [0, 0, 0, 0], e1 = [0, 0, 0], e2 = [0, 0, 0], way = [0, 0, 0];
    // Whiskers: each stiff, out to its side from a row on its lip.
    for (const s of hair.whiskers ? [1, -1] : []) {
        const { at, wide: [high, deepIn] = [0.02, 0.03], many = 14, long: l, way: out = [1, 0, 0.1], thick = 0.012, color = [0.03, 0.022, 0.016] } = hair.whiskers;
        for (let w = 0; w < many; w++) {
            const q = [s * at[0], at[1] + high * (random() - 0.5), at[2] - deepIn * (w / many)]; let best = -1, near = Infinity;
            for (let t = 0; t < M; t++) { const i = I[3 * t]; if (wet[i] || P[4 * i + 3] < 0.5 || P[4 * i] * s <= 0) continue; const d = (P[4 * i] - q[0]) ** 2 + (P[4 * i + 1] - q[1]) ** 2 + (P[4 * i + 2] - q[2]) ** 2; if (d < near) { near = d; best = t; } }
            const i0 = I[3 * best], i1 = I[3 * best + 1], i2 = I[3 * best + 2], f = [0, 1, 2].map((e) => F[4 * i0 + e]), a = [0, 1, 2].map((e) => P[4 * i1 + e] - P[4 * i0 + e]), d = a[0] * f[0] + a[1] * f[1] + a[2] * f[2]; let k1 = a.map((v, e) => v - d * f[e]); const kl = Math.hypot(...k1); k1 = k1.map((v) => v / kl);
            const k2 = [f[1] * k1[2] - f[2] * k1[1], f[2] * k1[0] - f[0] * k1[2], f[0] * k1[1] - f[1] * k1[0]], L = l * (0.55 + 0.45 * w / many) * (0.8 + 0.3 * random()), v = [s * out[0], out[1] + 0.7 * (random() - 0.45), out[2] - 0.7 * (w / many) + 0.3 * (random() - 0.5)], vl = Math.hypot(...v), to = [f, k1, k2].map((x) => (x[0] * v[0] + x[1] * v[1] + x[2] * v[2]) / vl), sag = [f, k1, k2].map((x) => -x[1]), own = [random(), random()]; to[0] = Math.max(0.38, to[0]);
            // (Long for how it bends: several cards end to end, or it is seen to be of three straight bits.)
            for (let c = 0; c < BITS; c++) { const h = kept++; roots.set([i0, i1, i2, 0.33, 0.33, ...own, 2], 8 * h);
            for (let r = 0; r < 3; r++) { const o = S * h + 2 * r; hi.set([o, o + 1, o + 2, o + 2, o + 1, o + 3], 18 * h + 6 * r); }
            for (let r = 0; r < 4; r++) for (let side = 0; side < 2; side++) { const u = (c + r / 3) / BITS, o = S * h + 2 * r + side; for (let e = 0; e < 3; e++) { hp[3 * o + e] = L * (to[e] * u + 0.16 * sag[e] * u * u); ht[4 * o + e] = to[e] + 0.32 * sag[e] * u; hc[4 * o + e] = color[e]; } hn[3 * o] = 1; ht[4 * o + 3] = 1; hc[4 * o + 3] = u; hu[2 * o] = (side ? 1 : -1) * thick * long * (1 - 0.85 * u); hu[2 * o + 1] = L; } }
        }
    }
    // Tufts: hairs of their own, from wherever its skin (an ear's leaf too) is nearest the places they are said to stand on.
    for (const { at, r, many, long: l, way: out, spread = 0.3, wide = 0.0012, bend: droop = 0.1, color, tip: ends = color } of tufts) for (const s of [1, -1]) {
        const o = [s * at[0], at[1], at[2]], close = [], far = (t, q) => { const i = I[3 * t], j = I[3 * t + 1], k = I[3 * t + 2]; let d = 0; for (let e = 0; e < 3; e++) d += ((P[4 * i + e] + P[4 * j + e] + P[4 * k + e]) / 3 - q[e]) ** 2; return d; };
        let least = 1.5 * r; for (let tries = 0; tries < 6 && !close.length; tries++, least *= 2) for (let t = 0; t < M; t++) if (!wet[I[3 * t]] && far(t, o) < least * least) close.push(t);
        if (!close.length) continue;
        for (let w = 0; w < many; w++) {
            const q = o.map((v) => v + 2 * r * (random() - 0.5)); let t = close[0], near = Infinity; for (const u of close) { const d = far(u, q); if (d < near) { near = d; t = u; } }
            const i0 = I[3 * t], i1 = I[3 * t + 1], i2 = I[3 * t + 2], f = [0, 1, 2].map((e) => F[4 * i0 + e]), a = [0, 1, 2].map((e) => P[4 * i1 + e] - P[4 * i0 + e]), d = a[0] * f[0] + a[1] * f[1] + a[2] * f[2], k0 = a.map((v, e) => v - d * f[e]), kl = Math.hypot(...k0) || 1, k1 = k0.map((v) => v / kl), k2 = [f[1] * k1[2] - f[2] * k1[1], f[2] * k1[0] - f[0] * k1[2], f[0] * k1[1] - f[1] * k1[0]];
            const v = [s * out[0], out[1], out[2]].map((c) => c + 2 * spread * (random() - 0.5)), vl = Math.hypot(...v), to = [f, k1, k2].map((x) => (x[0] * v[0] + x[1] * v[1] + x[2] * v[2]) / vl), sag = [f, k1, k2].map((x) => -x[1]), L = l * (0.45 + 0.55 * Math.sqrt(random())), bend = droop * random(), h = kept++;
            const u1 = random(), u2 = random() * (1 - u1); roots.set([i0, i1, i2, u1, u2, random(), random(), 0], 8 * h);
            for (let g = 0; g < 4; g++) for (let side = 0; side < 2; side++) { const u = RINGS[g], j = S * h + 2 * g + side; for (let e = 0; e < 3; e++) { hp[3 * j + e] = L * (to[e] * u + bend * sag[e] * u * u); ht[4 * j + e] = to[e] + 2 * bend * sag[e] * u; hc[4 * j + e] = color[e] + (ends[e] - color[e]) * u; } hn[3 * j] = 1; ht[4 * j + 3] = 1; hc[4 * j + 3] = u; hu[2 * j] = (side ? 1 : -1) * wide * WIDE[g]; hu[2 * j + 1] = L; }
            for (let g = 0; g < 3; g++) { const j = S * h + 2 * g; hi.set([j, j + 1, j + 2, j + 2, j + 1, j + 3], 18 * h + 6 * g); }
        }
    }
    for (const t of cards) {
        const i0 = I[3 * t], i1 = I[3 * t + 1], i2 = I[3 * t + 2]; let a = random(), b = random(); if (a + b > 1) { a = 1 - a; b = 1 - b; } const z = 1 - a - b;
        for (let e = 0; e < 3; e++) { p[e] = z * P[4 * i0 + e] + a * P[4 * i1 + e] + b * P[4 * i2 + e]; n[e] = z * F[4 * i0 + e] + a * F[4 * i1 + e] + b * F[4 * i2 + e]; } for (let e = 0; e < 4; e++) c[e] = z * C[4 * i0 + e] + a * C[4 * i1 + e] + b * C[4 * i2 + e];
        const ln = Math.hypot(n[0], n[1], n[2]); if (!(ln > 1e-6)) continue; n[0] /= ln; n[1] /= ln; n[2] /= ln;
        let L = c[3] * long * (0.62 + 0.52 * random()) * (random() < 0.06 ? 1.22 : 1); const off = eye[3] > 0 ? Math.hypot(Math.abs(p[0]) - eye[0], p[1] - eye[1], p[2] - eye[2]) / eye[3] : 9, lids = i0 >= on; let fine = hair.thin ?? 1; if (!lids && off < Math.max(1.12, 0.7 * (lidded?.out ?? 0))) continue; L *= 1 - 0.6 * smooth(2.6, 1.2, off);
        if (lids) { const rim = z * lid.rim[i0 - on] + a * lid.rim[i1 - on] + b * lid.rim[i2 - on], k = 0.94 * smooth(0.14, 0.06, rim); fine *= 0.3 + 0.55 * smooth(0.05, 0.35, rim); L = Math.min(L, LONG(rim) * (0.75 + 0.5 * random())); c[0] *= 1 - k; c[1] *= 1 - k; c[2] *= 1 - k; }
        if (L < 0.015 * long) continue;
        // The way it is combed: back along its trunk and a little down, down its legs, away from its muzzle over its face, along its tail and its ears.
        let x = 0, y = 0, q = 0, sh = 0, legs = 0;
        for (let k = 0; k < 4; k++) {
            const w = W[4 * i0 + k]; if (!(w > 0)) continue; const o = part[B[4 * i0 + k]];
            if (o.kind === 1) { legs += w; x += 0; y -= w; q -= 0.28 * w; } else if (o.kind === 2) { const dx = p[0] - tip[0], dy = 0.8 * (p[1] - tip[1]), dz = p[2] - tip[2], l = Math.hypot(dx, dy, dz) || 1; x += w * dx / l; y += w * dy / l; q += w * dz / l; }
            else if (o.kind === 3) { y -= 0.55 * w; q -= 0.9 * w; } else if (o.kind === 4) { x += w * o.way[0]; y += w * o.way[1]; q += w * o.way[2]; } else if (o.kind === 5) { const dx = p[0] - o.at[0], dy = p[1] - o.at[1], dz = p[2] - o.at[2], l = Math.hypot(dx, dy, dz) || 1; x += w * dx / l; y += w * dy / l; q += w * dz / l; } else { y -= 0.3 * w; q -= w; }
        }
        if (lids) { const l = Math.hypot(x, y, q) || 1, o = 1.1 * smooth(0.7, 0.1, z * lid.rim[i0 - on] + a * lid.rim[i1 - on] + b * lid.rim[i2 - on]) / (off * eye[3]); x = x / l + o * (p[0] - Math.sign(p[0]) * eye[0]); y = y / l + o * (p[1] - eye[1]); q = q / l + o * (p[2] - eye[2]); }
        // (One whose hair falls: down its sides, whatever part of it that is, and only a little back.)
        if (falls) { const l = Math.hypot(x, y, q) || 1, k = falls * (1 - headed0(t)); x = (1 - k) * x / l; y = (1 - k) * y / l - k; q = (1 - k) * q / l - 0.22 * k; }
        for (const { at, r, way: to, much: k0 = 1 } of combs) {
            const d = Math.hypot(Math.abs(p[0]) - at[0], p[1] - at[1], p[2] - at[2]) / r; if (d >= 1) continue; const k = k0 * smooth(1, 0.45, d), l = Math.hypot(x, y, q) || 1, g = Math.hypot(...to); x = (1 - k) * x / l + k * to[0] * Math.sign(p[0] || 1) / g; y = (1 - k) * y / l + k * to[1] / g; q = (1 - k) * q / l + k * to[2] / g;
        }
        // Locks, small in large: the hairs of one place lean alike, and draw a little together at their ends.
        const s1 = clamp(0.26 * L, 0.03 * long, 0.2 * long), jit = () => random() - 0.5, X = p.map((v) => Math.floor(v / s1 + 0.5 * jit())), Y = p.map((v) => Math.floor(v / (3.4 * s1) + 0.35 * jit())), lean = (e) => mess * (0.26 * (hashed(X[0], X[1], X[2], e) - 0.5) + 0.36 * (hashed(Y[0], Y[1], Y[2], e + 5) - 0.5) + 0.3 * jit());
        const l0 = Math.hypot(x, y, q) || 1; way[0] = x / l0 + lean(0); way[1] = y / l0 + lean(1); way[2] = q / l0 + lean(2); const dn = way[0] * n[0] + way[1] * n[1] + way[2] * n[2]; for (let e = 0; e < 3; e++) way[e] -= dn * n[e]; const lw = Math.hypot(way[0], way[1], way[2]); if (!(lw > 1e-5)) continue; for (let e = 0; e < 3; e++) way[e] /= lw;
        const hangs = 0.6 * falls * Math.min(1, L / (0.5 * long));   // (how far it bends down by its own weight)
        // Its triangle's own frame, as strand.bk works it out again of where that is now: out of it, along its first side, across.
        for (let e = 0; e < 3; e++) e1[e] = P[4 * i1 + e] - P[4 * i0 + e]; const d1 = e1[0] * n[0] + e1[1] * n[1] + e1[2] * n[2]; for (let e = 0; e < 3; e++) e1[e] -= d1 * n[e]; const l1 = Math.hypot(e1[0], e1[1], e1[2]); if (!(l1 > 1e-9)) continue; for (let e = 0; e < 3; e++) e1[e] /= l1;
        e2[0] = n[1] * e1[2] - n[2] * e1[1]; e2[1] = n[2] * e1[0] - n[0] * e1[2]; e2[2] = n[0] * e1[1] - n[1] * e1[0]; const w1 = way[0] * e1[0] + way[1] * e1[1] + way[2] * e1[2], w2 = way[0] * e2[0] + way[1] * e2[1] + way[2] * e2[2];
        const big = 1 / (grown * much[t]), wide = fine * Math.min(0.62 * Math.sqrt(big), mix(0.34, 0.16) * L) * (0.8 + 0.4 * random()), lift = lifted * (0.75 + 0.55 * random()) * (1 - 0.35 * legs), sl = Math.sin(lift), cl = Math.cos(lift), curl = 0.22 * jit() + 0.14 * (hashed(X[0], X[1], X[2], 9) - 0.5), shade = 1 + uneven * (0.16 * hashed(X[0], X[1], X[2], 3) + 0.14 * hashed(Y[0], Y[1], Y[2], 4) - 0.15 + 0.1 * jit());
        // (To its lock's middle, along its skin.)
        const g = [0, 1, 2].map((e) => (X[e] + 0.5) * s1 - p[e]), g1 = locked * (g[0] * e1[0] + g[1] * e1[1] + g[2] * e1[2]), g2 = locked * (g[0] * e2[0] + g[1] * e2[1] + g[2] * e2[2]), h = kept++;
        roots.set([i0, i1, i2, a, b, random(), random(), ticked * (1 - 0.6 * legs)], 8 * h);
        for (let r = 0; r < 4; r++) {
            const u = RINGS[r], drop = hangs * L * u * u, up = Math.max(0, L * sl * (u - 0.45 * u * u) * 1.25 - drop * n[1]), on = L * cl * (0.7 * u + 0.3 * u * u), rise = sl * (1 - 0.8 * u), k = smooth(0.05, 0.6, u), dark = (1 - (0.06 + 0.44 * deep) * (1 - k)) * shade;
            for (let side = 0; side < 2; side++) {
                const o = S * h + 2 * r + side; hp[3 * o] = up + mix(0.09, -0.012) * L; hp[3 * o + 1] = w1 * on - w2 * curl * L * u * u + g1 * u * u - drop * e1[1]; hp[3 * o + 2] = w2 * on + w1 * curl * L * u * u + g2 * u * u - drop * e2[1]; hn[3 * o] = 1;
                ht[4 * o] = rise + 2 * hangs * u * Math.max(0, -n[1]); ht[4 * o + 1] = w1 * cl - 2 * hangs * u * e1[1]; ht[4 * o + 2] = w2 * cl - 2 * hangs * u * e2[1]; ht[4 * o + 3] = 1; hc[4 * o] = c[0] * dark; hc[4 * o + 1] = c[1] * dark; hc[4 * o + 2] = c[2] * dark; hc[4 * o + 3] = u; hu[2 * o] = (side ? 1 : -1) * wide * WIDE[r]; hu[2 * o + 1] = L;
            }
        }
        for (let r = 0; r < 3; r++) { const o = S * h + 2 * r; hi.set([o, o + 1, o + 2, o + 2, o + 1, o + 3], 18 * h + 6 * r); }
    }
    const node = scene.createMesh({ name: 'coat', data: new Mesh({ positions: hp.subarray(0, 3 * S * kept), normals: hn.subarray(0, 3 * S * kept), colors: hc.subarray(0, 4 * S * kept), uvs: hu.subarray(0, 2 * S * kept), tangents: ht.subarray(0, 4 * S * kept), indices: hi.subarray(0, 18 * kept) }), roughness: 0.55, metallic: 0, twoSided: true, castsShadow: false, cullMargin: 9 });
    const root = bro.kernel.createBuffer(roots.subarray(0, 8 * kept)); node.setScale(scale, scale, scale);
    // (`near`: how far off, m, its cards are still parted into single hairs: by how wide one is.)
    node.setShader({ module: hook, file: 'strand.bk', modules: { grain }, uniforms: { near: 290 * Math.sqrt(sum / want) * scale, short: mean, stir: 0.03, uneven, deep, ...Object.fromEntries(['trunk_at', 'head_at','swing_a', 'swing_b', 'swung_a', 'swung_b'].map((k) => [k, [0, 0, 0, 0]])) } }); node.setShaderBuffer('drawn', drawn); node.setShaderBuffer('roots', root);
    // (One whose hair falls: it swings. A weight on a spring behind its trunk and one behind its head, told where it has got to: `swing(at, t, [x, y, z], yaw)`, its bones as furred.js has them, when that is, and where it stands.
    // Gone back in time, or on by more than a quarter of a second, it hangs still.)
    let swing = null;
    if (falls) {
        const chest = Math.max(0, bones.findIndex(([b]) => /^(pelvis|chest)$/.test(b))), tops = headed ? bones.indexOf(headed) : chest, two = [chest, tops].map((b) => ({ b, was: null, off: [0, 0, 0], v: [0, 0, 0], speed: null })); let last = null;
        swing = (at, t, [X, Y, Z], yaw) => {
            const c = Math.cos(yaw), s = Math.sin(yaw), dt = last === null ? 9 : t - last, still = !(dt >= 0 && dt < 0.25); last = t; const before = two.map((w) => w.now ?? [0, 0, 0]);
            for (const w of two) {
                const p = [at[16 * w.b + 12] * scale, at[16 * w.b + 13] * scale, at[16 * w.b + 14] * scale], here = [X + c * p[0] + s * p[2], Y + p[1], Z - s * p[0] + c * p[2]]; w.at = p.map((v) => v / scale);
                if (still || !w.was) { w.off = [0, 0, 0]; w.v = [0, 0, 0]; w.speed = null; } else if (dt > 1e-4) {
                    const speed = here.map((v, e) => (v - w.was[e]) / dt), push = w.speed ? speed.map((v, e) => clamp((v - w.speed[e]) / dt, -12, 12)) : [0, 0, 0], many = Math.ceil(dt / 0.005), h = dt / many; w.speed = speed;
                    // (Its hair's own time is about half a second; the air holds it back too, by how fast it goes.)
                    for (let i = 0; i < many; i++) for (let e = 0; e < 3; e++) { w.v[e] += h * (-150 * w.off[e] - 7 * w.v[e] - push[e] - 3.5 * speed[e]); w.off[e] += h * w.v[e]; }
                }
                w.was = here; const l = Math.hypot(...w.off) / scale, most = 0.42 * long, k = l > 1e-9 ? most * Math.tanh(l / most) / l / scale : 0; w.now = [(c * w.off[0] - s * w.off[2]) * k, w.off[1] * k, (s * w.off[0] + c * w.off[2]) * k];
            }
            node.setShaderUniform('trunk_at', [...two[0].at, 1.1 * long]); node.setShaderUniform('head_at',[...two[1].at, 0]); two.forEach((w, i) => { node.setShaderUniform(i ? 'swing_b' : 'swing_a', [...w.now, 0]); node.setShaderUniform(i ? 'swung_b' : 'swung_a', [...(still ? w.now : before[i]), 0]); });
        };
    }
    return { node, count: kept, swing, destroy() { node.destroy(); root.destroy(); } };
}
