// Limbs without bones, as matter: an octopus's arms, a trunk, a tentacle, a tongue. Each is a row of joints with some thickness, that goes after the shape it means to have, late and softly, as in water;
// it keeps its length but for what muscle gives, bends no sharper than it is thick, holds on by its suckers where it is told to and there does not slide at all, and does not go through the ground, the body, itself or another.
// (motion/limp.js is a smaller one, on a level floor, each arm held at one place. motion/arms.js says where such arms are set and when they let go.)
//   const it = limbs({ limbs: [{ lengths: [m...], thick: [m...], sole: [m...] }...], ground: { high(x, z), way(x, z) }, weight, stretch: [least, most], steps })
//     lengths   of each link, root to tip (n of them, n + 1 joints); thick: half through at each joint; sole: how far its middle is over what it stands on, at each joint (its suckers are under it)
//     ground    how high it is at a place, and the way it faces there ([x, y, z], unit)
//     weight    what is left of its weight in what it is in (m/s2; 0.35, in water)
//   it.step(dt, now)        now: { limbs: [{ line, firm, grip }...], balls: [[x, y, z, r]...], t (s: what its judge calls it) }
//     line      3 (n + 1) numbers: the shape it means to have; joints 0 and 1 are its body's, and are put there
//     firm      how hard each joint goes after it (1/s: 4 lets it hang, 30 is quick)
//     grip      1 where its suckers may hold: a joint that comes to touch the ground is held there, still, until this is 0 or it is torn off
//     balls     what of the body it keeps out of
//     thin      how thick each joint of all of them is now, of what it was made (n + 1 numbers, or none: 1): limbs drawn together into one bundle press each other thin
//   it.at[l]    its joints now (3 (n + 1) numbers); it.held[l][k] whether joint k holds; it.touch(l, k) how far its sole is off the ground
//   it.judge    { deepest: [m, when, which], torn, longest, shortest: [times, when, which] }: how far two of them were in each other at worst; what let go because it was pulled off; how far it was drawn out and pressed together; slips: which two were caught in each other and let through, when (judge/boneless.js tells it)
//   faced(it, l, up0, was, share)       -> how each link is turned about itself, as angles kept from one moment to the next, and its frames: [{ ahead, up, aside }...]: its soles to what they touch, or into the curl it makes, and no more twist than that takes
import { V } from '../bodies/vec.js';
/** How far two are pushed off each other at once, at most (m, some twenty times a moment: more, and what was caught is thrown). */
const PUSH = 0.0015;

export function limbs({ limbs: list, ground, weight = 0.35, stretch = [0.84, 1.22], steps = 8, rounds = 3, drag = 5 }) {
    const L = list.map((l, i) => { const n = l.lengths.length + 1; return { ...l, i, n, x: new Float64Array(3 * n), v: new Float64Array(3 * n), o: new Float64Array(3 * n), a: new Float64Array(3 * n), b: new Float64Array(3 * n), pin: new Float64Array(3 * n), held: new Uint8Array(n), sore: new Uint8Array(n), curl: l.lengths.map((d, k) => (k ? Math.cos(Math.min(0.62, 0.5 * (0.5 * (d + l.lengths[k - 1])) / (1.25 * l.thick[k]))) : 1)) }; });
    let begun = false, balls = [], close = [], clock = 0; const judge = { deepest: [0, 0, ''], torn: 0, longest: [1, 0, ''], shortest: [1, 0, ''], pulls: [], slips: [] };
    /** Two joints brought to d apart, or not nearer, or not further. */
    const tie = (x, i, j, d, wi, wj, only, how) => { const p = x[j] - x[i], q = x[j + 1] - x[i + 1], r = x[j + 2] - x[i + 2], l = Math.sqrt(p * p + q * q + r * r) || 1e-9, w = wi + wj; if (w <= 0 || (only > 0 && l >= d) || (only < 0 && l <= d)) return; const m = how * (l - d) / l / w; x[i] += p * m * wi; x[i + 1] += q * m * wi; x[i + 2] += r * m * wi; x[j] -= p * m * wj; x[j + 1] -= q * m * wj; x[j + 2] -= r * m * wj; };
    /** The nearest places of two links (from p and q on): how far along each, and how far apart. */
    const near = [0, 0, 0], nearest = (X, i, Y, j) => {
        const ux = X[i + 3] - X[i], uy = X[i + 4] - X[i + 1], uz = X[i + 5] - X[i + 2], vx = Y[j + 3] - Y[j], vy = Y[j + 4] - Y[j + 1], vz = Y[j + 5] - Y[j + 2], wx = X[i] - Y[j], wy = X[i + 1] - Y[j + 1], wz = X[i + 2] - Y[j + 2], a = ux * ux + uy * uy + uz * uz, b = ux * vx + uy * vy + uz * vz, c = vx * vx + vy * vy + vz * vz, d = ux * wx + uy * wy + uz * wz, e = vx * wx + vy * wy + vz * wz, D = a * c - b * b;
        let s = D > 1e-12 ? (b * e - c * d) / D : 0; s = s < 0 ? 0 : s > 1 ? 1 : s; let t = (b * s + e) / (c || 1e-12); if (t < 0) { t = 0; s = -d / (a || 1e-12); } else if (t > 1) { t = 1; s = (b - d) / (a || 1e-12); } s = s < 0 ? 0 : s > 1 ? 1 : s; const x = wx + s * ux - t * vx, y = wy + s * uy - t * vy, z = wz + s * uz - t * vz; near[0] = s; near[1] = t; near[2] = Math.sqrt(x * x + y * y + z * z); };
    /** Every two links that may come to touch before the next moment. (Links near each other on one limb are kept apart by how sharply it may bend.) */
    const look = () => { close = []; for (const A of L) for (const B of L) { if (B.i < A.i) continue; for (let i = 1; i + 1 < A.n; i++) { const p = 3 * i, reach = 0.5 * A.lengths[i] + A.thick[i] + 0.006, mx = 0.5 * (A.x[p] + A.x[p + 3]), my = 0.5 * (A.x[p + 1] + A.x[p + 4]), mz = 0.5 * (A.x[p + 2] + A.x[p + 5]); for (let j = A === B ? i + 4 : 1; j + 1 < B.n; j++) { if (A !== B && i < 3 && j < 3) continue; const q = 3 * j, d = reach + 0.5 * B.lengths[j] + B.thick[j], x = 0.5 * (B.x[q] + B.x[q + 3]) - mx, y = 0.5 * (B.x[q + 1] + B.x[q + 4]) - my, z = 0.5 * (B.x[q + 2] + B.x[q + 5]) - mz; if (x * x + y * y + z * z < d * d) close.push(A, i, B, j); } } } };
    let thin = null; const wide = (A, i, s) => (thin ? A.thick[i] * thin[i] * (1 - s) + A.thick[i + 1] * thin[i + 1] * s : A.thick[i] * (1 - s) + A.thick[i + 1] * s);
    // (Two that are caught in each other so that one is drawn out by it slip by each other, until they are clear: nothing soft is pulled in two for that. The judge is told of each.)
    const slips = new Uint8Array(L.length ** 2), met = new Uint8Array(L.length ** 2);
    const apart = (last) => { for (let c = 0; c < close.length; c += 4) { const A = close[c], i = close[c + 1], B = close[c + 2], j = close[c + 3], X = A.x, Y = B.x, p = 3 * i, q = 3 * j; nearest(X, p, Y, q); const [s, t, l] = near; let r = wide(A, i, s) + wide(B, j, t); if (A === B) { let along = 0; for (let k = i; k < j; k++) along += A.lengths[k]; r = Math.min(r, 0.6 * along); } else if (i < 6 && j < 6) r *= 0.86 + 0.02 * Math.min(i, j); /* (they come out of one crown, side by side) */ if (l >= r) continue;
        const two = A.i * L.length + B.i;
        if (last) { if (r - l > judge.deepest[0]) judge.deepest = [r - l, clock, `${A.i}.${i} in ${B.i}.${j}`]; met[two] = 1; if (Math.max(A.drawn, B.drawn) > 1.16 * stretch[1] && r - l > 0.0005) { if (!slips[two]) judge.slips.push(`${clock.toFixed(1)} s, ${A.i} by ${B.i}`); slips[two] = 8; } continue; }
        if (slips[two]) continue;
        const x = (X[p] + s * (X[p + 3] - X[p]) - Y[q] - t * (Y[q + 3] - Y[q])) / (l || 1e-9), y = (X[p + 1] + s * (X[p + 4] - X[p + 1]) - Y[q + 1] - t * (Y[q + 4] - Y[q + 1])) / (l || 1e-9), z = (X[p + 2] + s * (X[p + 5] - X[p + 2]) - Y[q + 2] - t * (Y[q + 5] - Y[q + 2])) / (l || 1e-9);
        const w0 = i < 2 || A.held[i] ? 0 : 1 - s, w1 = i < 1 || A.held[i + 1] ? 0 : s, w2 = j < 2 || B.held[j] ? 0 : 1 - t, w3 = j < 1 || B.held[j + 1] ? 0 : t, sum = w0 * (1 - s) + w1 * s + w2 * (1 - t) + w3 * t; if (sum < 1e-6) continue; const m = Math.min(PUSH, 0.6 * (r - l)) / Math.max(sum, 0.2); /* (or a joint that is hardly touched, the others held, is thrown a hand's breadth) */
        X[p] += x * m * w0; X[p + 1] += y * m * w0; X[p + 2] += z * m * w0; X[p + 3] += x * m * w1; X[p + 4] += y * m * w1; X[p + 5] += z * m * w1; Y[q] -= x * m * w2; Y[q + 1] -= y * m * w2; Y[q + 2] -= z * m * w2; Y[q + 3] -= x * m * w3; Y[q + 4] -= y * m * w3; Y[q + 5] -= z * m * w3; } if (last) for (let k = 0; k < met.length; k++) { if (slips[k] && !met[k]) slips[k]--; met[k] = 0; } };
    const off = (A, k, x, y, z) => (y - ground.high(x, z)) * ground.way(x, z)[1] - A.sole[k];
    const out = (A) => { const X = A.x, n = A.n;
        for (let k = 2; k < n; k++) { if (A.held[k]) continue; const i = 3 * k; const N = ground.way(X[i], X[i + 2]), g = (X[i + 1] - ground.high(X[i], X[i + 2])) * N[1] - A.sole[k]; if (g < 0) { X[i] -= g * N[0]; X[i + 1] -= g * N[1]; X[i + 2] -= g * N[2]; }
            // (Between two joints as well: an edge of rock would come up through it there.)
            const j = i - 3, mx = 0.5 * (X[i] + X[j]), mz = 0.5 * (X[i + 2] + X[j + 2]), M = ground.way(mx, mz), h = (0.5 * (X[i + 1] + X[j + 1]) - ground.high(mx, mz)) * M[1] - 0.92 * A.sole[k]; if (h < 0) { X[i] -= h * M[0]; X[i + 1] -= h * M[1]; X[i + 2] -= h * M[2]; if (k > 2 && !A.held[k - 1]) { X[j] -= h * M[0]; X[j + 1] -= h * M[1]; X[j + 2] -= h * M[2]; } } }
        if (balls.length) for (let k = 3; k < n; k++) { if (A.held[k]) continue; const i = 3 * k; for (const [bx, by, bz, br] of balls) { const x = X[i] - bx, y = X[i + 1] - by, z = X[i + 2] - bz, r = br + A.thick[k], d = x * x + y * y + z * z; if (d < r * r) { const l = Math.sqrt(d) || 1e-9, m = Math.min(PUSH, r - l) / l; X[i] += x * m; X[i + 1] += y * m; X[i + 2] += z * m; } } } };
    return {
        at: L.map((l) => l.x), held: L.map((l) => l.held), judge, list: L, ground: ground.way, touch: (l, k) => off(L[l], k, L[l].x[3 * k], L[l].x[3 * k + 1], L[l].x[3 * k + 2]),
        step(dt, now) {
            balls = now.balls ?? []; thin = now.thin ?? null; clock = now.t ?? clock + dt; L.forEach((A, l) => { A.a.set(A.b); A.b.set(now.limbs[l].line); }); if (!begun) { begun = true; for (const A of L) { A.x.set(A.b); A.a.set(A.b); } } look(); const h = dt / steps;
            for (let l = 0; l < L.length; l++) { const A = L[l], g = now.limbs[l].grip; for (let k = 0; k < A.n; k++) if (A.held[k] && !g[k]) A.held[k] = 0; }
            for (let s = 1; s <= steps; s++) {
                const u = s / steps;
                for (let l = 0; l < L.length; l++) { const A = L[l], { firm } = now.limbs[l], X = A.x, U = A.v, G = A.b, F = A.a; A.o.set(X);
                    for (let k = 0; k < A.n; k++) { const i = 3 * k; if (k < 2) { for (let c = i; c < i + 3; c++) X[c] = F[c] + (G[c] - F[c]) * u; continue; } if (A.held[k]) { for (let c = 0; c < 3; c++) { X[i + c] = A.pin[i + c]; U[i + c] = 0; } continue; } const w = firm[k], q = 1 / (1 + (2 * w + drag) * h + w * w * h * h);
                        for (let c = i; c < i + 3; c++) { const go = (G[c] - F[c]) / dt; U[c] = (U[c] + w * w * h * (F[c] + (G[c] - F[c]) * u - X[c]) + 2 * w * h * go - (c === i + 1 ? weight * h : 0)) * q; X[c] += U[c] * h; } } }
                for (let r = 0; r < rounds; r++) {
                    for (const A of L) { const X = A.x, D = A.lengths, H = A.held, G = A.b;
                        for (let k = 2; k < A.n; k++) { const i = 3 * k, wj = H[k] ? 0 : 1, wi = k < 3 || H[k - 1] ? 0 : 1; tie(X, i - 3, i, D[k - 1], wi, wj, 0, 0.35); tie(X, i - 3, i, D[k - 1] * stretch[1], wi, wj, -1, 1); tie(X, i - 3, i, D[k - 1] * stretch[0], wi, wj, 1, 1); if (k > 2) tie(X, i - 6, i, A.curl[k - 1] * (D[k - 2] + D[k - 1]), k < 4 || H[k - 2] ? 0 : 1, wj, 1, 0.8);
                            // (It is one soft rod: each joint is drawn to where the two beside it would have it, bent as it means to be.)
                            if (k + 1 < A.n && !H[k]) { const e = r ? 0 : 0.10; if (e) for (let c = i; c < i + 3; c++) X[c] += e * (0.5 * (X[c - 3] + X[c + 3]) + G[c] - 0.5 * (G[c - 3] + G[c + 3]) - X[c]); } }
                        out(A); }
                    apart(false); }
                for (const A of L) { const X = A.x, U = A.v, O = A.o; for (let c = 6; c < 3 * A.n; c++) { const v = (X[c] - O[c]) / h; U[c] += 0.5 * (v - U[c]); if (U[c] > 5) U[c] = 5; else if (U[c] < -5) U[c] = -5; } }
            }
            // (What is pulled further than it can be drawn out comes off, the nearest to its root first: from its root, or from where it holds before that.)
            for (const A of L) { const X = A.x; let long = A.lengths[0] + A.lengths[1]; let from = 0; for (let k = 3; k < A.n; k++) { long += A.lengths[k - 1]; if (!A.held[k]) continue; const c = Math.hypot(X[3 * k] - X[3 * from], X[3 * k + 1] - X[3 * from + 1], X[3 * k + 2] - X[3 * from + 2]); if (c < (1 + 0.5 * (stretch[1] - 1)) * long || from === k - 1) { from = k; long = 0; continue; } A.held[k] = 0; judge.torn++; } }
            L.forEach((A, l) => { const g = now.limbs[l].grip, X = A.x; A.drawn = 1; for (let k = 2; k < A.n; k++) { const i = 3 * k; const len = Math.hypot(X[i] - X[i - 3], X[i + 1] - X[i - 2], X[i + 2] - X[i - 1]) / A.lengths[k - 1]; if (len > A.drawn) A.drawn = len; if (len > judge.longest[0]) judge.longest = [len, clock, `${l}.${k}`]; if (len > stretch[1] * 1.12) { const s = `${clock.toFixed(1)} s, limb ${l}`, was = judge.pulls.slice(-8).some((q) => q.startsWith(s)); if (!was) judge.pulls.push(`${s} joint ${k}: ${len.toFixed(2)}${A.held[k] ? ', which holds' : ''}${A.held[k - 1] ? ', the one before it holds' : ''}`); } if (len < judge.shortest[0]) judge.shortest = [len, clock, `${l}.${k}`];
                // (So does one that holds while what comes after it is drawn away from it, if that lasts.)
                if (A.held[k - 1] && !A.held[k] && len > 1.05 * stretch[1]) { if (++A.sore[k] > 5 || len > 1.25 * stretch[1]) { A.held[k - 1] = 0; A.sore[k] = 0; judge.torn++; } } else A.sore[k] = 0;
                if (A.held[k] && !A.held[k - 1] && len > 1.03 * stretch[1]) { A.held[k] = 0; judge.torn++; continue; } if (g[k] && !A.held[k] && len < stretch[1] && off(A, k, X[i], X[i + 1], X[i + 2]) < 0.0016) { A.held[k] = 1; A.pin.set(X.subarray(i, i + 3), i); } } }); look(); apart(true);        },
    };
}

/** Each link's own frame. up0: the way its back is at its root; was: its angles a moment ago (kept here: a Float64Array as long as it has links); share: how much of a change is taken up each moment. */
export function faced(it, l, up0, was, share = 0.3) {
    const A = it.list[l], X = A.x, n = A.n - 1, F = [], want = new Float64Array(n), hold = new Float64Array(n), at = (k) => [X[3 * k], X[3 * k + 1], X[3 * k + 2]], D = Array.from({ length: n }, (_, k) => V.unit(V.sub(at(k + 1), at(k)))); let up = up0;
    for (let k = 0; k < n; k++) { const d = D[k], q = k ? D[k - 1] : d, c = V.cross(q, d), f = V.dot(q, d); if (k && f > -0.99) { const g = V.dot(c, up) / (1 + f); up = V.add(V.add(V.mul(up, f), V.cross(c, up)), V.mul(c, g)); } up = V.unit(V.sub(up, V.mul(d, V.dot(up, d)))); F.push({ ahead: d, up });
        const gap = 0.5 * (it.touch(l, k) + it.touch(l, k + 1)), low = Math.max(0, 1 - Math.max(0, gap) / 0.02), m = V.mul(V.add(at(k), at(k + 1)), 0.5), N = it.ground(m[0], m[2]), bend = V.mul(V.sub(D[Math.min(n - 1, k + 2)], D[Math.max(0, k - 2)]), -1), much = V.len(bend); let to = V.mul(N, 2.2 * low * low * (A.held[k] || A.held[k + 1] ? 3 : 1)); if (k > 2) to = V.add(to, V.mul(bend, 0.5 * Math.min(1, much) * (1 - low))); to = V.sub(to, V.mul(d, V.dot(to, d))); const big = V.len(to); if (big < 1e-5) continue;
        let a = Math.atan2(V.dot(V.cross(up, to), d), V.dot(up, to)); a -= 2 * Math.PI * Math.round((a - was[k]) / (2 * Math.PI)); want[k] = a; hold[k] = big; }
    // (As little twist from link to link as all of those wishes let it have: a row of springs, worked out at once.)
    const b = new Float64Array(n), y = new Float64Array(n), S = 1.6, K = 0.25; for (let k = 0; k < n; k++) { const own = hold[k] + K + S + (k + 1 < n ? S : 0) + (k ? 0 : 20); let r = hold[k] * want[k] + K * was[k]; if (k) { const m = S / b[k - 1]; b[k] = own - S * m; y[k] = r + m * y[k - 1]; } else { b[k] = own; y[k] = r; } }
    for (let k = n - 1; k >= 0; k--) want[k] = (y[k] + (k + 1 < n ? S * want[k + 1] : 0)) / b[k];
    // (One that holds is not rolled over where it lies: it turns as slowly as its suckers let it.)
    for (let k = 0; k < n; k++) { const most = A.held[k] || A.held[k + 1] ? 0.022 : 0.11, turn = (want[k] - was[k]) * share; was[k] += turn > most ? most : turn < -most ? -most : turn; const { ahead, up: u } = F[k], c = Math.cos(was[k]), s = Math.sin(was[k]); F[k].up = V.add(V.mul(u, c), V.mul(V.cross(ahead, u), s)); F[k].aside = V.cross(F[k].up, ahead); } return F;
}
