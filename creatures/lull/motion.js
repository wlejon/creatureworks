// Lull's way over the water, worked out whole: bake() -> its bones and its veils, 60 a second.
// Its body goes where its nose has been, a slow wave running down it. Its veils are not posed: each ray is a chain, held at its root, stiff there and
// loose at its end, tied to the next, dragged through the air; what they do comes of where it goes.
import { V, clamp, facing, keys, smooth, turn } from '../../bodies/vec.js';
import { AT, HEAD, LINK, LONG as BODY, VEILS, girth } from './body.js';
export const LONG = 25, RATE = 60, BEAT = 0.40;     // (BEAT: its strokes a second)
/** Where it drinks; where it is seen from; the star it drinks, straight up out of the water there; when each swallow goes. */
export const DRINK = [-1.30, 0, 0.10], SEEN = [0.42, 1.30, 3.88], STAR = V.unit([DRINK[0] - SEEN[0], SEEN[1], DRINK[2] - SEEN[2]]), GULPS = [9.35, 10.15, 10.95], RINGS = [[DRINK[0], DRINK[2], 8.75, 1], [DRINK[0], DRINK[2], 10.2, 0.45], [DRINK[0], DRINK[2], 11.75, 0.9]];

// ── Its way: a line in the air, by length ────────────────────────────────────
const far = (d) => V.add(SEEN, V.mul(STAR, d)), POINTS = [[-3.0, 1.6, -22], [-1.9, 1.30, -16], [-1.6, 1.00, -11], [-2.6, 0.72, -7.2], [-4.2, 0.60, -4.4], [-4.75, 0.66, -2.1], [-3.95, 0.72, -0.35], [-2.75, 0.55, 0.22], [-1.86, 0.24, 0.24], [DRINK[0], 0.020, DRINK[2]], [-0.72, 0.22, -0.16], [0.02, 0.62, -0.85], [0.18, 0.95, -1.95], [-0.70, 1.08, -2.75], [-2.05, 1.18, -2.55], [-2.95, 1.32, -1.50], [-2.55, 1.56, -0.25], [-1.25, 1.88, 0.15], [-0.25, 2.30, -0.75], [-0.75, 2.95, -2.05], far(8.6), far(13), far(20), far(32), far(52), far(80)];
const TABLE = (() => { const raw = [], n = POINTS.length; for (let i = 0; i + 1 < n; i++) for (let k = 0; k < 60; k++) { const t = k / 60, [a, b, c, d] = [-1, 0, 1, 2].map((e) => POINTS[clamp(i + e, 0, n - 1)]), knot = (p, q) => Math.sqrt(Math.max(1e-6, V.len(V.sub(q, p)))), t1 = knot(a, b), t2 = t1 + knot(b, c), t3 = t2 + knot(c, d), x = t1 + (t2 - t1) * t, w = (p, q, u, v) => V.add(V.mul(p, (v - x) / (v - u)), V.mul(q, (x - u) / (v - u))); const A1 = w(a, b, 0, t1), A2 = w(b, c, t1, t2), A3 = w(c, d, t2, t3), B1 = w(A1, A2, 0, t2), B2 = w(A2, A3, t1, t3); raw.push({ p: w(B1, B2, t1, t2), i: i + t }); }
    let S = 0; const out = [{ s: 0, p: raw[0].p, i: 0 }]; for (let k = 1; k < raw.length; k++) { S += V.len(V.sub(raw[k].p, raw[k - 1].p)); out.push({ s: S, p: raw[k].p, i: raw[k].i }); } return out; })();
const on = (s) => { let a = 0, b = TABLE.length - 1; s = clamp(s, 0, TABLE[b].s); while (b - a > 1) { const m = (a + b) >> 1; if (TABLE[m].s <= s) a = m; else b = m; } const u = (s - TABLE[a].s) / (TABLE[b].s - TABLE[a].s || 1); return V.mix(TABLE[a].p, TABLE[b].p, u); };
const SD = TABLE.find((q) => q.i >= 9).s, END = TABLE[TABLE.length - 1].s;
/** How far along it its nose is. It comes in slow strokes, glides, all but stops to drink, and goes as if it weighed less. */
const along = keys([-6, SD - 15.5], [0, SD - 9.6], [4.6, SD - 3.6], [7.2, SD - 0.62], [8.7, SD - 0.004], [11.6, SD + 0.012], [12.6, SD + 0.55], [15.0, SD + 3.1], [18.2, SD + 7.6], [20.8, SD + 14], [LONG, END - 1]);
/** How wide it holds its veils: widest as the light goes through it. */
export const flare = keys([-6, 0], [6.6, 0], [8.4, 0.30], [11.2, 0.25], [12.4, 1], [16.0, 0.8], [18.5, 0]), stroke = keys([-6, 1], [6.2, 0.9], [7.8, 0.25], [11.4, 0.2], [12.6, 1.2], [LONG, 1]);

/** Its body at t: a place and a turn for its head and each link. */
export function body(t) {
    const S = along(t), calm = 0.35 + 0.65 * stroke(t), at = (s) => { const c = on(S - s), a = on(S - s + 0.05), b = on(S - s - 0.05), d = V.unit(V.sub(a, b)), side = V.unit(V.cross([0, 1, 0], d)), w = 2 * Math.PI * (BEAT * t - s / 1.55), big = calm * (0.004 + 0.085 * smooth(0.25, 2.2, s) ** 1.2); const p = V.add(V.add(c, V.mul(side, big * Math.sin(w))), [0, 0.45 * big * Math.sin(w + 1.1) + 0.006 * Math.sin(1.3 * t), 0]);
        // (No part of it goes into the water: it is carried over by as much as it is thick.)
        const keep = 0.015 + 1.15 * girth(s)[0] * smooth(0.02, 0.5, s) + 0.10 * smooth(0.1, 0.6, s) * (1 - smooth(1.2, 2.2, s)), over = p[1] - keep, k = 0.03; p[1] = s < 0.02 ? Math.max(p[1], 0.004) : keep + (over > 0.2 ? over : k * Math.log(1 + Math.exp(clamp(over / k, -30, 30)))) * 1; return p; };
    const lean = (s) => { const a = on(S - s + 0.40), b = on(S - s), c = on(S - s - 0.40); return V.mul(V.add(V.sub(a, V.mul(b, 2)), c), 1 / 0.16); }, turned = (p, q, s) => facing(V.sub(p, q), V.unit(V.add([0, 1, 0], V.mul(lean(s), 0.42))));
    const P = [], R = [], nose = at(0), nape = at(HEAD), H = turned(nose, nape, 0.12); P.push(V.add(nape, V.mul(V.unit(V.sub(nose, nape)), HEAD - 0.17))); R.push(H);
    for (let i = 0; i < LINK.length; i++) { const s = LINK[i], h = 0.03, to = at(s); P.push(i ? V.add(P[i], V.mul(V.unit(V.sub(to, P[i])), LINK[i] - LINK[i - 1])) : to); R.push(turned(at(s - h), at(Math.min(BODY + 0.05, s + h)), s)); } return { P, R };
}
const holdOf = ({ P, R }, s) => { if (s < HEAD) return { p: V.add(P[0], turn(R[0], [0, 0, 0.17 - s])), r: R[0] }; const f = (s - HEAD) / (BODY - HEAD) * (LINK.length - 1), i = Math.min(LINK.length - 2, Math.floor(f)), u = f - i; return { p: V.mix(P[1 + i], P[2 + i], u), r: u < 0.5 ? R[1 + i] : R[2 + i], r2: [R[1 + i], R[2 + i], u] }; };

export function bake() {
    const N = LONG * RATE + 1, B = AT.length, all = new Float32Array(16 * B * N), STEPS = 2, dt = 1 / (RATE * STEPS), nose = new Float32Array(3 * N), chest = new Float32Array(3 * N), judge = { deepest: 1, stretched: 0 };
    const V0 = VEILS.map((veil) => { const R = veil.rays.length, K = veil.K, p = new Float32Array(3 * R * K); return { ...veil, R, p, q: new Float32Array(p.length), t: new Float32Array(p.length), film: new Float32Array(p.length * N) }; });
    // (So thin a thing in the air is nearly all drag: it is carried, and does not swing on.)
    const damp = Math.exp(-14 * dt);
    const step = (t, first) => { const b = body(t), open = flare(t), beat = stroke(t);
        for (const veil of V0) { const { R, K, p, q, rays, t: rest } = veil;
            for (let i = 0; i < R; i++) { const g = rays[i], h = holdOf(b, g.s), u = R > 1 ? i / (R - 1) : 0, ds = g.long / (K - 1); let out = g.out, back = g.back * (veil.feeler ? 1 : 1 - (veil.side ? 0.10 : 0.42) * open) + (veil.side && !veil.feeler ? 0.85 * (1 - 0.45 * u) * smooth(6.9, 8.3, t) * (1 - smooth(11.3, 12.5, t)) : 0);
                const root = V.add(h.p, turn(h.r, g.root)); let o = 3 * i * K;
                // Its breast veils are swum with: down and up, their hind rays late; the others lean a little side to side as its wave goes by.
                if (veil.feeler) { back += 0.10 * Math.sin(1.7 * t + veil.side) + 0.35 * smooth(6.8, 8.3, t) * (1 - smooth(11.6, 12.4, t)); } else if (veil.side) { const a = 0.22 + 0.55 * open + (0.46 * beat) * Math.sin(2 * Math.PI * BEAT * t - 1.3 * u); out = [veil.side * Math.cos(a), Math.sin(a), 0]; } else { const a = 0.22 * Math.sin(2 * Math.PI * BEAT * t - 5.5 * u + 0.8); out = [Math.sin(a), Math.cos(a) * g.out[1], 0]; }
                const way = [0, 0, 0]; let px = root[0], py = root[1], pz = root[2]; rest[o] = px; rest[o + 1] = py; rest[o + 2] = pz; const dirs = [];
                for (let k = 1; k < K; k++) { const y = k / (K - 1), a = back + (veil.feeler ? 1.35 * y * y : 0.30 * y), c = Math.cos(a), s = Math.sin(a); way[0] = out[0] * c; way[1] = out[1] * c; way[2] = -s; const d = turn(h.r, way); dirs.push(d); px += d[0] * ds; py += d[1] * ds; pz += d[2] * ds; const e = o + 3 * k; rest[e] = px; rest[e + 1] = py; rest[e + 2] = pz; }
                p[o] = root[0]; p[o + 1] = root[1]; p[o + 2] = root[2]; if (first) { for (let k = 1; k < K; k++) for (let e = 0; e < 3; e++) p[o + 3 * k + e] = q[o + 3 * k + e] = rest[o + 3 * k + e]; }
                for (let k = 1; k < K; k++) { const e = o + 3 * k, y = k / (K - 1), d = dirs[k - 1], stiff = veil.feeler ? 0.30 * (1 - y) ** 1.2 + 0.03 : 0.42 * (1 - y) ** 3 + 0.0035 + 0.016 * open * (1 - y);
                    const sway = 0.35 * y * dt * dt, wind = [sway * Math.sin(1.9 * p[e + 1] + 1.1 * t + 2 * p[e + 2]), sway * (Math.sin(1.4 * p[e] + 0.8 * t) - 0.55), sway * Math.sin(1.7 * p[e] + 1.3 * t)];
                    for (let c = 0; c < 3; c++) { const now = p[e + c]; let next = now + (now - q[e + c]) * damp + wind[c]; q[e + c] = now; next += (p[e - 3 + c] + d[c] * ds - next) * stiff; p[e + c] = next; } } }
            const straight = () => { for (let i = 0; i < R; i++) { const ds = rays[i].long / (K - 1); for (let k = 1; k < K; k++) { const e = 3 * (i * K + k); if (p[e + 1] < 0.010) p[e + 1] = 0.010; const x = p[e] - p[e - 3], y = p[e + 1] - p[e - 2], z = p[e + 2] - p[e - 1], l = Math.sqrt(x * x + y * y + z * z) || 1, f = ds / l; p[e] = p[e - 3] + x * f; p[e + 1] = p[e - 2] + y * f; p[e + 2] = p[e - 1] + z * f; } } };
            straight(); for (let pass = 0; pass < 3; pass++) { for (let i = 0; i + 1 < R; i++) for (let k = 1; k < K; k++) { const a = 3 * (i * K + k), c = a + 3 * K, rx0 = rest[a] - rest[c], ry0 = rest[a + 1] - rest[c + 1], rz0 = rest[a + 2] - rest[c + 2], r = Math.sqrt(rx0 * rx0 + ry0 * ry0 + rz0 * rz0), x = p[c] - p[a], y = p[c + 1] - p[a + 1], z = p[c + 2] - p[a + 2], l = Math.sqrt(x * x + y * y + z * z) || 1e-6, want = l > 1.08 * r ? 1.08 * r : l < 0.7 * r ? 0.7 * r : l, f = 0.42 * (l - want) / l; p[a] += x * f; p[a + 1] += y * f; p[a + 2] += z * f; p[c] -= x * f; p[c + 1] -= y * f; p[c + 2] -= z * f; } straight(); } }
        return b; };
    for (let k = 0; k < 4 * RATE; k++) step(-4 + k / RATE, k === 0);
    for (let f = 0; f < N; f++) { let b; for (let s = 0; s < STEPS; s++) b = step((f - 1 + (s + 1) / STEPS) / RATE, false);
        for (let i = 0; i < B; i++) { const m = b.R[i], d = V.sub(b.P[i], turn(m, AT[i])), o = 16 * (B * f + i); for (let a = 0; a < 3; a++) { all[o + 4 * a] = m[a]; all[o + 4 * a + 1] = m[3 + a]; all[o + 4 * a + 2] = m[6 + a]; all[o + 12 + a] = d[a]; } all[o + 15] = 1; if (i > 1) judge.deepest = Math.min(judge.deepest, b.P[i][1] - girth(LINK[i - 1])[0]); if (i > 1) { const gap = V.len(V.sub(b.P[i], b.P[i - 1])) / (LINK[1] - LINK[0]); judge.stretched = Math.max(judge.stretched, Math.abs(gap - 1)); } }
        nose.set(V.add(b.P[0], turn(b.R[0], [0, 0, 0.17])), 3 * f); chest.set(b.P[9], 3 * f); for (const v of V0) v.film.set(v.p, v.p.length * f); }
    return { count: N, bones: B, all, nose, chest, veils: V0.map(({ name, R, K, film, feeler, side, rays }) => ({ name, R, K, film, feeler, side, rays })), judge };
}
