// A wolf spider with her young on her back, as they ride; and those who fell off. (Her own acting is strut.js's.)
//   brooding(body, name) -> { time, S, score, n, at(t) (hers, as strutting's), young(t, A) -> { rows: 16 numbers each (12 of place, then: steps, how hard, waving, curled), where: [[x, y, z]...] }, SIZE }
import { strutting } from "./strut.js";
const TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seeded = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((e) => e / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mid = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const keyed = (keys, first = 0) => (t) => { let v = first; for (const [a, to, over = 0.2] of keys) { if (t <= a) break; v = mix(v, to, ease((t - a) / over)); } return v; };
const R = Math.PI / 2, taps = (leg, t, n, every = 0.34) => Array.from({ length: n }, (_, i) => [[t + every * i, -1.5, 0.5 * every], [t + every * (i + 0.5), -0.75, 0.45 * every]]).flat();
// Their mother's tail, from its front to its end: [z, y of its middle, half its width, its height over the middle].
const TAIL = [[-0.01, 0.365, 0.12, 0.09], [-0.1, 0.37, 0.19, 0.145], [-0.22, 0.365, 0.222, 0.165], [-0.34, 0.35, 0.205, 0.15], [-0.45, 0.325, 0.14, 0.11], [-0.5, 0.31, 0.09, 0.08]];
const on = (z, a) => { let i = 0; while (i < TAIL.length - 2 && z < TAIL[i + 1][0]) i++; const p = TAIL[i], q = TAIL[i + 1], u = clamp((z - p[0]) / (q[0] - p[0])), [, y, w, h] = p.map((v, e) => mix(v, q[e], u)), slope = (q[3] - p[3]) / (q[0] - p[0]); return { p: [w * Math.cos(a), y + h * Math.sin(a), z], n: unit([Math.cos(a) / w, Math.sin(a) / h, -slope / h]) }; };
export const SIZE = 0.1;
export const BROODS = {
    // She goes about with all of them on her back. Something makes her start; and two are not there any more.
    // She goes on a little way. She stops. (She counts them.) She counts them. Then she is round, and back, and looks, with all her eyes; and there is somebody very small, jumping up and down.
    // They look at each other. She puts a foot out, and it comes up by that, and the others have to move along. Off they go. And then, when she is gone, what looked like a bit of dead moss has legs.
    spider_counts: {
        time: 63,
        view: [[0, 1, -0.5, 0.42, 1], [5.9, 0.5, -1.3, 0.16, 1.4, 0.42], [12.0, 0.95, 0.05, 0.4, 1.6], [17.6, 0.95, -0.25, 0.38, 1.6], [21.6, 0.66, -0.95, 0.2, 2.2, 0.42], [28.6, 0.66, -0.75, 0.36, 2.2, 0.1], [32.6, 0.95, -0.1, 0.42, 2.0], [39.0, 0.42, -1.82, 0.14, 2.4, 0.12], [46.2, 0.82, -0.95, 0.34, 1.4], [55.6, 0.95, 0.2, 0.42, 1.8]],
        place: [[0, -3.7, 0, 1.45], [0.4, -2.3, 0, 1.45, 2.6], [3.6, -1.3, 0, 1.5, 1.6], [5.6, -1.2, 0, 0.8, 0.12], [5.95, -0.95, 0, 1.75, 0.12], [8.4, 0.25, 0, 1.5, 2.2], [11.2, 0.85, 0, 1.5, 1.3],
            [15.6, 0.85, 0, 0.4, 0.12], [16.3, 0.8, 0, -0.8, 0.14], [17.2, 0.55, 0, -1.5, 0.3], [18.8, 0.2, 0.02, -1.5, 0.25], [20.6, 0.15, 0.04, -1.25, 0.1], [21.7, -0.12, 0.12, -1.2, 0.24], [34.4, -0.1, 0.1, 0.2, 0.16], [35.2, -0.05, 0.05, 1.45, 0.2], [36.4, 1.2, 0, 1.5, 2.2], [38.8, 3.9, 0, 1.5, 3.4],
            [43.2, 3.9, 0, -1.5, 0.4], [45.7, 0.9, 0, -1.5, 1.5], [47.8, -0.3, -0.06, -1.5, 0.7], [54.2, -0.28, -0.04, 0.1, 0.16], [54.9, -0.2, 0, 1.5, 0.2], [55.8, 0.75, 0, 1.5, 1.4], [60.2, 3.9, 0, 1.5, 3.0]],
        parts: {
            up: [[5.55, -0.06, 0.06], [5.8, 0.05, 0.08], [6.6, 0, 0.5], [12.6, 0.05, 0.4], [14.9, 0.1, 0.08], [17.2, 0.02, 0.3], [18.9, -0.04, 0.3], [20.5, 0.07, 0.1], [22, 0, 0.4], [25.0, -0.02, 0.4], [26.4, -0.11, 0.8], [32.4, 0.03, 0.8], [36, 0, 0.5], [47.6, -0.02, 0.3], [49.4, -0.11, 0.6], [53, 0.03, 0.6], [57.5, 0.05, 0.3], [59.2, -0.03, 0.15], [59.45, 0.05, 0.15], [59.8, 0, 0.3]],
            tip: [[5.55, 0.08, 0.06], [5.85, -0.1, 0.1], [7, 0, 0.5], [14.9, -0.12, 0.1], [17.2, 0.06, 0.3], [18.9, 0.12, 0.2], [20.5, -0.04, 0.1], [22.2, 0.14, 0.6], [26.4, 0.06, 0.6], [32.4, 0, 0.8], [47.9, 0.14, 0.4], [53, 0, 0.6]],
            roll: [[15.1, 0.1, 0.1], [19.2, 0.18, 0.12], [19.9, -0.16, 0.14], [20.5, 0, 0.1], [23.0, 0.2, 0.2], [24.4, -0.14, 0.2], [25.2, 0, 0.3], [26.5, 0.16, 0.8], [32.4, 0, 0.6], [48.4, 0.18, 0.2], [49.4, 0.14, 0.6], [53, 0, 0.6]],
            tail: [[12.8, 0.22, 0.5], [14.9, 0.05, 0.1], [17.2, 0, 0.3], [32.9, 0.2, 0.3], [34, 0, 0.3], [57.4, 0.22, 0.3], [59.2, 0, 0.3]], wag: [[33.0, 0.22, 0.14], [33.2, -0.22, 0.16], [33.4, 0.22, 0.16], [33.6, -0.18, 0.16], [33.85, 0, 0.2], [13.1, 0.1, 0.4], [14.8, 0, 0.1]].sort((a, b) => a[0] - b[0]),
            quiver: [[33, 0.6, 0.1], [33.8, 0, 0.2]], drum: [[1.2, 0.5, 0.3], [5.5, 0, 0.05], [8.6, 0.4, 0.3], [12.6, 0.9, 0.2], [14.8, 0, 0.05], [19, 0.6, 0.1], [20.4, 0, 0.1], [23, 0.35, 0.4], [26.2, 0.7, 0.4], [33, 0, 0.3], [48.6, 0.6, 0.3], [53, 0, 0.3], [57.4, 0.9, 0.2], [59.1, 0, 0.1]], palps: [[5.55, 0.9, 0.06], [6.4, 0, 0.5]],
            'w3-': [[12.7, 1, 0.25], [14.9, 0, 0.5], [57.3, 1, 0.2], [59.2, 0, 0.3]], 's3-': [...taps(3, 13.1, 5), [14.85, 0, 0.1], ...taps(3, 57.6, 4), [59.1, 0, 0.1]],
            'w1+': [[24.9, 1, 0.3], [25.9, 0, 0.35], [48.6, 1, 0.2], [49.2, 0, 0.3]], 's1+': [[24.5, -0.75, 0.2], [25.9, -0.9, 0.3]],
        },
        // Who fell: where on her (z, round: 0 her left side .. pi her right), when; then on the ground: goes [[t, x, z, which way, over]], lies on its back till `flips`, hops, waves, curled; and up her leg by t0..t1.
        lost: [
            { z: -0.2, a: 2.55, falls: 5.72, to: [-1.42, 0.46], flips: 7.9, goes: [[8.9, null, null, 2.4, 0.08], [9.5, null, null, 0.7, 0.08], [10.0, -1.22, 0.4, 1.5, 0.3], [11.0, -1.08, 0.4, 1.5, 0.25]], hops: [[17.9, 0.12], [18.3, 0.12], [18.7, 0.18], [19.15, 0.18], [19.6, 0.22], [20.1, 0.26]], waves: [[11.6, 1, 0.1], [14, 0, 0.2], [17.8, 1, 0.1], [21.2, 0, 0.15], [23.6, 1, 0.12], [24.8, 0, 0.2], [27.0, 0.7, 0.1], [27.6, 0, 0.1]], curls: [[5.75, 0.5, 0.1], [6.3, 0, 0.2]], leg: 'leg1+', climbs: [28.0, 32.2] },
            { z: -0.36, a: 2.2, falls: 5.76, to: [-1.95, 0.1], flips: 42.6, goes: [[43.5, null, null, 2.6, 0.08], [44.1, null, null, 0.4, 0.08], [44.7, null, null, 1.5, 0.08], [45.2, -1.75, 0.14, 1.5, 0.35]], hops: [[46.1, 0.12], [46.5, 0.2]], waves: [[45.8, 1, 0.1], [47.4, 0, 0.1], [48.2, 0.8, 0.1], [49, 0, 0.1]], curls: [[5.76, 1, 0.06], [41.4, 0.55, 0.2], [41.7, 1, 0.1], [42.1, 0, 0.3]], leg: 'leg1+', climbs: [50.0, 53.0] },
        ],
        // When those on her back have reason to stir (how hard).
        stirs: [[0, 0.15], [5.6, 1, 0.1], [7.4, 0.15, 1], [12.8, 0.8, 0.3], [15, 0, 0.05], [17, 0.15, 0.5], [31, 1, 0.5], [33.8, 0.15, 0.6], [52, 1, 0.4], [54.4, 0.15, 0.6], [57.5, 0.8, 0.2], [59.2, 0.1, 0.1]],
    },
};
export function brooding(body, name) {
    const score = BROODS[name], S = strutting(body, score), { time } = score, random = seeded(11), n = 64, of = (k) => body.bones.findIndex((b) => b.name === k), TAILS = of('abdomen'), stirs = keyed(score.stirs);
    // (Each in a place of its own: none nearer another than it must be.)
    const seats = score.lost.map(({ z, a }) => ({ z, a })); for (let tries = 0, near = 0.066; seats.length < n && tries < 20000; tries++) { const s = { z: -0.02 - 0.45 * random(), a: 0.16 + (Math.PI - 0.32) * random() }, p = on(s.z, s.a).p; if (seats.every((q) => Math.hypot(...sub(on(q.z, q.a).p, p)) > near)) seats.push(s); if (tries % 2000 === 1999) near *= 0.93; }
    const young = seats.map((s, i) => ({ ...s, size: 0.85 + 0.3 * random(), way: TAU * random(), late: random(), lost: score.lost[i] ? { ...score.lost[i] } : null }));
    const ways = (A, b, v) => { const o = 16 * b; return [0, 1, 2].map((e) => A[o + e] * v[0] + A[o + 4 + e] * v[1] + A[o + 8 + e] * v[2]); };
    /** Riding: where, which way is up, which way it looks. */
    const rides = (y, t, A) => {
        // (They stir in little runs, each in its own time.)
        const k = 1.3 * t + 9 * y.late, j = Math.floor(k), u = ease((k - j) * 3), go = stirs(t), step = (q) => Math.sin(12.9898 * (q + 31 * y.late)) , d = 0.14 * mix(step(j), step(j + 1), u) * Math.min(1, go + 0.2), moving = (k - j) < 0.33 ? Math.min(1, 1.4 * go) : 0;
        const { p, n: up } = on(clamp(y.z + 0.16 * d, -0.47, -0.02), clamp(y.a + d, 0.1, Math.PI - 0.1)), way = y.way * 0.35 + 0.8 * d, f = [Math.sin(way), 0, Math.cos(way)];
        return { p: S.where(A, 'abdomen', add(p, up, 0.014)), n: unit(ways(A, TAILS, up)), f: ways(A, TAILS, f), steps: 6 * k, hard: moving, wave: 0, curl: 0 };
    };
    for (const y of young) if (y.lost) {
        const l = y.lost, A = S.at(l.falls), s = rides(y, l.falls, A); l.from = s; l.lands = l.falls + 0.36; let p = [...l.to, 1.2]; l.keys = [[0, ...p, 0.01]]; for (const [t, x, z, way, over] of l.goes) { p = [x ?? p[0], z ?? p[1], way]; l.keys.push([t, ...p, over]); }
        // (To her foot, where she has put it.)
        const foot = tipOf(S.at(l.climbs[0] - 0.02), l.leg), was = p, way = Math.atan2(foot[0] - was[0], foot[2] - was[1]), off = [foot[0] - 0.05 * Math.sin(way), foot[2] - 0.05 * Math.cos(way)]; l.keys.push([l.climbs[0] - 1.5, was[0], was[1], way, 0.1], [l.climbs[0] - 1.25, mix(was[0], off[0], 0.75), mix(was[1], off[1], 0.75), way, 0.3], [l.climbs[0] - 0.35, ...off, way, 0.22]);
        l.wave = keyed(l.waves); l.curl = keyed(l.curls);
    }
    function tipOf(A, leg) { const l = body.legs.find((q) => q.name === leg), b = l.bone + 3, r = sub(l.tip, body.bones[b].at); return add([A[16 * b + 12], A[16 * b + 13], A[16 * b + 14]], ways(A, b, r)); }
    const ground = (l, t) => { let p = l.keys[0].slice(1, 4); let pace = 0; for (const [at, x, z, way, over] of l.keys.slice(1)) { if (t <= at) break; const u = (t - at) / over; if (u < 1) pace = Math.min(1, 12 * Math.hypot(x - p[0], z - p[1]) + 0.6 * Math.abs(way - p[2])); p = [mix(p[0], x, ease(u)), mix(p[1], z, ease(u)), mix(p[2], way, ease(u))]; } return { x: p[0], z: p[1], way: p[2], pace }; };
    const strays = (y, t, A) => {
        const l = y.lost; if (t < l.falls || t >= l.climbs[1]) return rides(y, t, A); const g = ground(l, t), floor = 0.028;
        if (t < l.climbs[0]) {
            // (Over and over through the air; on its back, kicking; and with a jump, up.)
            const u = clamp((t - l.falls) / 0.36), q = u < 1 ? add(mid(l.from.p, [l.to[0], floor, l.to[1]], u), [0, 4 * 0.1 * u * (1 - u), 0]) : [g.x, floor, g.z], f = clamp((t - l.flips) / 0.26), over = u < 1 ? Math.PI * u * 3 : Math.PI * (1 - ease(f)); if (f > 0 && f < 1) q[1] += 0.4 * f * (1 - f); let up = 0; for (const [h, high] of l.hops) { const v = (t - h) / Math.sqrt(8 * high / 9.81); if (v > 0 && v < 1) up = 4 * high * v * (1 - v); } q[1] += up;
            const rock = over > 3 && u >= 1 ? 0.25 * Math.sin(9 * t) * (1 - l.curl(t)) : 0, w = [Math.sin(g.way), 0, Math.cos(g.way)], side = [w[2], 0, -w[0]], a = over + rock, n3 = add([0, Math.cos(a), 0], side, Math.sin(a)); if (over > 1.5) q[1] += 0.012; return { p: q, n: n3, f: w, steps: 34 * t, hard: Math.max(g.pace, over > 1.6 && t < l.flips ? 1 : 0), wave: l.wave(t), curl: Math.max(l.curl(t), up > 0.01 ? 0.25 : 0) };
        }
        // Up by her foot, her shin, her thigh, over her shoulder, along her back: to where it was.
        const b = body.legs.find((q) => q.name === l.leg).bone, J = [3, 2, 1].map((k) => [A[16 * (b + k) + 12], A[16 * (b + k) + 13], A[16 * (b + k) + 14]]), home = rides(y, t, A), s = y.lost.leg.endsWith('+') ? 1 : -1, path = [tipOf(A, l.leg), ...J, S.where(A, 'chest', [0.1 * s, 0.43, 0.24]), S.where(A, 'abdomen', [0.05 * s, 0.46, -0.02]), home.p], len = path.slice(1).map((p, i) => Math.hypot(...sub(p, path[i]))), all = len.reduce((x, v) => x + v, 0);
        const spot = (d) => { d = clamp(d, 0, all); let i = 0; while (i < len.length - 1 && d > len[i]) d -= len[i++]; return mid(path[i], path[i + 1], d / len[i]); }, v = (t - l.climbs[0]) / (l.climbs[1] - l.climbs[0]), beats = 5, d = all * (Math.floor(beats * v) + ease((beats * v % 1) * 1.5)) / beats, p = spot(d), way = unit(sub(spot(d + 0.05), spot(d - 0.05))), out = unit(add([0, 1, 0], unit([path[0][0] - path[3][0], 0, path[0][2] - path[3][2]]), clamp(1 - 1.4 * d / all) * 0.8)), n0 = unit(add(out, way, -dot(out, way))), w = ease((v - 0.85) / 0.15), w0 = ease(v / 0.06), g0 = [Math.sin(g.way), 0, Math.cos(g.way)];
        return { p: add(mid([g.x, floor, g.z], p, w0), n0, 0.03 * w0 * (1 - w)), n: unit(mid(mid([0, 1, 0], n0, w0), home.n, w)), f: unit(mid(mid(g0, way, w0), home.f, w)), steps: 34 * t, hard: (beats * v % 1) < 0.66 ? 1 : 0, wave: 0, curl: 0 };
    };
    const rows = new Float32Array(16 * n);
    return {
        time, S, score, n, SIZE, at: S.at,
        young(t, A) {
            const where = []; young.forEach((y, i) => { const q = y.lost ? strays(y, t, A) : rides(y, t, A), z = unit(add(q.f, q.n, -dot(q.f, q.n))), x = cross(q.n, z), k = y.size * SIZE; where.push(q.p); rows.set([x[0] * k, q.n[0] * k, z[0] * k, q.p[0], x[1] * k, q.n[1] * k, z[1] * k, q.p[1], x[2] * k, q.n[2] * k, z[2] * k, q.p[2], q.steps + 40 * y.late, q.hard, q.wave, q.curl], 16 * i); }); return { rows, where };
        },
    };
}
