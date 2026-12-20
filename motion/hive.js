// Bees on their comb, and one who knows where the flowers are (strut.js's walking; viewer/comb.js's comb).
//   HIVES[name] -> { time, view, who: [{ name, body, score }...] }
import { FLIER } from "../bodies/flies.js";
const RATE = 120, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), many = (from, n, every, f) => Array.from({ length: n }, (_, i) => f(from + every * i, i)).flat();
export const HIVE = { teller: () => FLIER.bee('laden'), hearer: () => FLIER.bee('walks') };
/** A way gone by stretches of [how long (s), how fast (m/s), how it turns (rad/s)], one running into the next. -> path(t) -> [x, z, yaw] */
function gone([x, z, yaw], stretches, time) {
    const n = Math.ceil(time * RATE) + 2, fast = new Float64Array(n), turns = new Float64Array(n); let t = 0; for (const [long, v, w] of stretches) { for (let i = Math.round(t * RATE); i < Math.min(n, Math.round((t + long) * RATE)); i++) { fast[i] = v; turns[i] = w; } t += long; }
    const even = (A) => { const R = 14, K = Array.from({ length: 2 * R + 1 }, (_, i) => Math.exp(-(((i - R) / 6) ** 2))), s = K.reduce((a, b) => a + b); return A.map((_, i) => K.reduce((q, k, j) => q + k * (A[clamp(i + j - R, 0, n - 1)]), 0) / s); }, F = even(fast), W = even(turns), P = new Float64Array(3 * n);
    for (let i = 0; i < n; i++) { P.set([x, z, yaw], 3 * i); yaw += W[i] / RATE; x += Math.sin(yaw) * F[i] / RATE; z += Math.cos(yaw) * F[i] / RATE; }
    return (at) => { const f = clamp(at * RATE, 0, n - 1.001), i = Math.floor(f), u = f - i; return [0, 1, 2].map((e) => P[3 * i + e] + (P[3 * i + 3 + e] - P[3 * i + e]) * u); };
}
/** A dance: its stretches, and when each run of it is. `say`: 'R' a run, '<' '>' round again by its left or its right, a number: a wait. */
function danced(begin, before, say, { run = 1.9, speed = 0.68 } = {}) {
    const S = [...before], runs = []; let t = begin; const go = (...s) => { S.push(s); t += s[0]; };
    for (const c of say) { if (typeof c === 'number') go(c, 0, 0); else if (c === 'R' || c === 'r') { const k = c === 'r' ? 0.55 : 1; runs.push([t, t + run * k, k]); go(run * k, speed, 0); } else { const w = c === '<' ? 1 : -1, r = 0.62, v = 1.75, half = Math.PI * r / v; go(half, v, w * v / r); go(run * speed / v, v, 0); go(half, v, w * v / r); } }
    return { S, runs, till: t };
}
const D = 1.15, AT = [-0.6, -0.27], before = [[0.3, 0.6, 0], [1.5, 1.15, 0.22], [0.5, 0.1, 0], [1.6, 0.95, -0.2], [0.4, 0.7, 0.0], [3.7, 0, 0]];
const DANCE = danced(8, before, ['R', '>', 'R', '<', 'R', '>', 'R', '<', 1.6, 'R', '<', 'R', '<', 'R', '>', 10.2, 'R', '<', 'R', '>', 8, 'r']), [q0, q1, q2, q3, q4, q5, q6, q7, q8, q9] = DANCE.runs;
const START = (() => { const p = gone([0, 0, D], before, 8)(7.9); return [AT[0] - p[0], AT[1] - p[1], D - (p[2] - D)]; })();
const way = (t, x, z, yaw, over) => [t, x, z, yaw, over], feels = (t, n = 1) => [[t, n, 0.15]];
/** Her feeler cleaned: a foreleg over it and down along it, `n` times (the one on her right). */
const cleans = (t, n = 3) => ({ 'w1-': [[t, 1, 0.2], [t + 0.35 + 0.42 * n, 0, 0.2]], 's1-': many(t + 0.25, n, 0.42, (a) => [[a, 0.55, 0.18], [a + 0.21, -0.3, 0.18]]), 'o1-': many(t + 0.25, n, 0.42, (a) => [[a, 0.15, 0.18], [a + 0.21, 0.3, 0.18]]), pat: [[t, 0.55, 0.1], [t + 0.5 + 0.42 * n, 0, 0.2]], cock: [[t, 0.16, 0.2], [t + 0.5 + 0.42 * n, 0, 0.2]], nod: [[t, 0.2, 0.2], [t + 0.5 + 0.42 * n, 0.05, 0.2]] });
const all = (...sets) => { const out = {}; for (const s of sets) for (const [k, v] of Object.entries(s)) (out[k] ??= []).push(...v); for (const v of Object.values(out)) v.sort((a, b) => a[0] - b[0]); return out; };
const time = 76;
/** One of those all round, who are about their own work: it comes round again. And where each of them is at it, and how far on. */
export const BUSY = { time: 24, place: [way(0, 0, 0, 0, 0.1), way(3, 0.3, 0.2, 0.5, 0.8), way(6.5, 0.5, 0.75, 0.1, 1), way(11, 0.1, 0.9, -1.1, 1), way(14.5, -0.35, 0.6, -2.2, 1), way(19, -0.1, 0.05, -0.4, 1.2), way(21, 0, 0, 0, 0.8)], parts: all(cleans(8, 3), cleans(16.2, 2), {
    probe: [[0, 0.5, 0.1], [4, 1.0, 0.2], [6.4, 0.4, 0.3], [12, 1.1, 0.2], [15, 0.4, 0.3]], nod: [[0, 0.05, 0.1], [4, 0.35, 0.4], [6.3, 0, 0.3], [12, 0.4, 0.4], [14.3, 0.05, 0.3]], tip: [[4, 0.12, 0.4], [6.3, 0, 0.3], [12, 0.14, 0.4], [14.3, 0, 0.3]], jaw: many(4.4, 4, 0.45, (t) => [[t, 0.3, 0.15], [t + 0.22, 0.05, 0.15]]), look: [[1, -0.3, 0.3], [2.6, 0.2, 0.3], [4, 0, 0.3], [10, 0.4, 0.3], [11.5, 0, 0.3], [18.5, -0.35, 0.4], [20, 0, 0.3]], tail: many(0.5, 21, 1.1, (t, i) => [[t, i % 2 ? 0.08 : 0, 0.8]]) }) };
export const ROUND = [[-4.6, 1.9, 1.2, 3], [-3.3, 4.1, 2.6, 13], [3.9, -2.9, -0.6, 8], [1.6, -4.4, 0.4, 19], [-6.7, -2.6, 1.7, 16], [4.3, 5.2, -2.4, 1], [6.6, -0.6, -1.4, 11], [-1.3, 6.2, 3.0, 6], [-3.4, -4.9, 0.2, 22], [6.4, -5.0, -0.9, 14], [-5.0, 0.2, 0.4, 5], [-1.2, -4.0, -1.9, 10], [4.6, 2.9, -1.0, 17], [2.6, 5.6, 2.2, 21]];
/** The same places, all moved over. */
const over = (dx, dz, ways) => ways.map(([t, x, z, ...r]) => [t, x + dx, z + dz, ...r]);
export const HIVES = {
    // She comes in with both her baskets full, out of breath. Where have you been? She gives the first one a taste. Then she tells them: this way, and so far: look: and again: this way, and so far.
    // One has it at once, and is all feelers behind her. One has had a long day. One stands and looks. She says it again, and harder. The first is gone, that way. Then the second, as if it had been her idea.
    // The third goes: the other way. She stops. She comes back. (It is told again, only for her.) She tries it over, herself, a little. Oh: that way. And she is gone too.
    // And the one who knew cleans her feeler; and, since nobody is looking, dances it once more, a small one.
    bees_tell: {
        time, view: [[0, 1.0, -0.2, 0.2, 0.1], [1.8, 0.68, 0.1, 0.0, 2.2], [7.5, 1.03, 0.2, 0.75, 4], [32, 0.98, 0.2, 0.8, 4], [43.5, 1.0, -1.5, -0.75, 3.5], [50.5, 0.95, -0.7, -0.2, 3], [67, 0.6, 0.0, 0.0, 5]],
        who: [
            { name: 'she', body: 'teller', score: { time, path: gone(START, DANCE.S, time), parts: all({
                waggle: DANCE.runs.flatMap(([a, b, k], i) => [[a, k * (i < 4 ? 0.9 : i < 7 ? 1.25 : i < 9 ? 1 : 0.6), 0.12], [b - 0.1, 0, 0.12]]), buzz: DANCE.runs.flatMap(([a, b, k]) => [[a, k, 0.1], [b - 0.1, 0, 0.1]]), wings: [[0, 0.25, 0.1], [1.2, 0, 0.4], ...DANCE.runs.flatMap(([a, b, k]) => [[a, 0.22 * k, 0.15], [b - 0.1, 0, 0.3]])],
                tip: DANCE.runs.flatMap(([a, b]) => [[a, 0.08, 0.15], [b - 0.1, 0, 0.2]]), up: [[4.6, -0.03, 0.3], [7.6, 0, 0.3], ...DANCE.runs.flatMap(([a, b]) => [[a, -0.05, 0.2], [b, 0, 0.2]]), [58.5, 0.02, 0.5]],
                // (Between: her sides go in and out.)
                tail: [...many(0.4, 26, 0.29, (t, i) => [[t, i % 2 ? 0.14 : -0.02, 0.2]]), [8, 0.1, 0.2], ...many(q3[1] + 0.2, 13, 0.28, (t, i) => [[t, i % 2 ? 0.14 : -0.02, 0.2]]), [q4[0], 0.12, 0.2], ...many(q6[1] + 0.2, 30, 0.34, (t, i) => [[t, i % 2 ? 0.12 : 0, 0.24]]), [q7[0] - 0.4, 0.1, 0.3], [q8[1] + 1, 0, 1]],
                feel: [[0, 0.5, 0.1], [4.5, 0.1, 0.2], [8, 0.35, 0.2], [q3[1], 0.1, 0.3], [q4[0], 0.45, 0.2], [q6[1] + 1, 0.1, 0.4], [q7[0] - 2, 0.6, 0.2], [q8[1] + 1, 0.1, 0.5]], spread: [[0, 0.5, 0.1], [4.5, 0, 0.2], [8, 0.35, 0.2], [q6[1] + 1, 0, 0.4], [q7[0] - 2, 0.6, 0.2], [q8[1] + 1, 0.1, 0.6]],
                probe: [[0, 0.9, 0.1], [5, 1.2, 0.2], [7.6, 0.2, 0.2], [q3[1] + 0.3, 0.8, 0.2], [q4[0], 0.1, 0.2], [q6[1] + 0.4, 0.5, 0.3], [q7[0], 0.1, 0.2], [q8[1] + 0.5, 0.6, 0.3], [q9[0] - 2, 0.1, 0.5]],
                nod: [[4.7, 0.25, 0.3], [7.4, 0, 0.3], [q3[1] + 1, 0.15, 0.3], [q4[0] - 0.4, 0, 0.3], [q7[0] - 2.4, -0.1, 0.2], [q7[0], 0.05, 0.2], [q9[0] + 1.6, 0.2, 0.8]], jaw: [[5, 0.22, 0.3], [7.2, 0, 0.3]],
                look: [[4.6, -0.35, 0.3], [7.4, 0, 0.3], [q3[1] + 0.9, -0.45, 0.2], [q3[1] + 2, 0.4, 0.2], [q4[0] - 0.5, 0, 0.2], [q6[1] + 1.5, 0.35, 0.25], [q6[1] + 3.8, -0.35, 0.3], [q6[1] + 6.5, 0, 0.3], [q7[0] - 2.4, 0.5, 0.2], [q7[0] - 0.5, 0.1, 0.3], [q8[1] + 1, 0.4, 0.3], [q8[1] + 6.4, 0, 0.5], [q9[0] - 1.8, 0.45, 0.2], [q9[0] - 1.1, -0.45, 0.25], [q9[0] - 0.4, 0, 0.2]],
            }, cleans(q8[1] + 6.8)) } },
            // The first: all ears.
            { name: 'first', body: 'hearer', score: { time, place: [way(0, 1.5, -1.15, -1.5, 0.1), way(2.6, 1.3, -1.0, -1.35, 0.4), way(4.0, 0.82, -0.35, -1.45, 0.7), ...over(0.62, 0.25, [way(7.4, 1.75, 0.25, -1.75, 0.6), way(q0[1] - 0.5, 1.95, 0.5, -1.9, 0.5), way(q1[0] + 0.2, 1.85, 0.2, -1.8, 0.6), way(q2[0] - 0.4, 1.95, 0.55, -1.95, 0.6), way(q3[0] + 0.1, 1.85, 0.35, -1.9, 0.5), way(q3[1] + 0.8, 1.6, 0.35, -1.85, 0.6), way(q4[0] - 0.6, 1.95, 0.5, -1.9, 0.5),
                way(q5[0], 1.9, 0.35, -1.8, 0.5), way(q5[1] + 0.8, 2.0, 0.6, -2.0, 0.5), way(q6[0] + 0.9, 2.05, 0.6, -0.4, 0.55), way(q6[0] + 1.5, 2.1, 0.8, D, 0.5)]), way(q6[0] + 2.1, 9.5, 4.1, D, 4.6)], parts: {
                probe: [[0, 0.3, 0.1], [3.9, 1.2, 0.2], [7.5, 0.5, 0.2], ...[q0, q1, q2, q3, q4, q5].flatMap(([a, b]) => [[a, 1.2, 0.15], [b, 0.4, 0.3]])], feel: [[0, 0.1, 0.1], [3.9, -0.1, 0.2], [8, 0.2, 0.3], [q6[0] + 1, 0.9, 0.2]], spread: [[4, -0.1, 0.2], [8, 0.4, 0.3], [q6[0] + 1, 0.8, 0.2]],
                nod: [[4.1, 0.12, 0.2], [7.2, -0.05, 0.2], [q6[0] + 0.6, -0.2, 0.2]], jaw: [[4.8, 0.2, 0.2], [7.2, 0, 0.2]], look: [[4.4, -0.2, 0.3], [7.4, 0.1, 0.3], [q1[0], -0.25, 0.3], [q1[1], 0.3, 0.5], [q2[0], 0.1, 0.4], [q2[1], -0.3, 0.5], [q3[0], 0, 0.4], [q6[0] + 0.8, 0.3, 0.2], [q6[0] + 1.6, 0, 0.2]],
                wings: [[q6[0] + 1.6, 0.9, 0.3]], buzz: [[q6[0] + 1.5, 1, 0.2]], up: [[q6[0] + 1.6, 0.05, 0.3]], tip: [[q6[0] + 1.6, -0.1, 0.4]], tail: many(8, 40, 0.55, (t, i) => [[t, i % 2 ? 0.07 : 0, 0.4]]), fore: many(8.6, 6, 0.8, (t, i) => [[t, i % 2 ? 0.05 : 0, 0.3]]),
            } } },
            // The second has had a long day.
            { name: 'second', body: 'hearer', score: { time, place: over(-0.1, 0.5, [way(0, -0.9, 2.9, 2.6, 0.1), way(9.0, -0.6, 2.35, 2.5, 1.2), way(15.5, -0.45, 2.15, 2.75, 0.8), way(q3[1] + 1.2, -0.3, 2.0, 2.85, 0.8), way(q4[1], -0.55, 2.2, 2.9, 0.8), way(q6[1] + 0.8, -0.2, 2.1, 2.7, 0.8), way(q6[1] + 3.6, 0.1, 2.15, 1.6, 0.8), way(q6[1] + 5.2, 0.3, 2.2, D, 0.5), way(q6[1] + 6.0, 8.2, 5.7, D, 5.2)]), parts: all(cleans(2, 4), cleans(10.5, 3), {
                probe: [[0, 0.1, 0.1], [13, 0.5, 0.4], [q4[0], 1, 0.3], [q6[1], 0.5, 0.3]], feel: [[0, -0.2, 0.1], [9.2, 0.2, 0.3], [13, 0.1, 0.5], [q4[0], 0.5, 0.2], [q6[1] + 5, 0.8, 0.2]], spread: [[q4[0], 0.4, 0.3], [q6[1] + 5, 0.7, 0.3]],
                look: [[8.6, -0.5, 0.3], [9.8, 0, 0.3], [16.5, 0.3, 0.5], [q4[0] + 0.3, -0.25, 0.4], [q5[0], 0.25, 0.4], [q6[0], -0.25, 0.4], [q6[1] + 2, 0.45, 0.4], [q6[1] + 4.6, 0, 0.3]], up: [[0, -0.05, 0.1], [9, 0, 0.4], [13, -0.05, 0.6], [q4[0], 0.01, 0.3], [q6[1] + 5.4, 0.05, 0.2]],
                wings: [[q6[1] + 5.7, 0.9, 0.3]], buzz: [[q6[1] + 5.6, 1, 0.2]], tail: many(0.5, 30, 1.1, (t, i) => [[t, i % 2 ? 0.08 : 0, 0.8]]),
            }) } },
            // The third stands and looks.
            { name: 'third', body: 'hearer', score: { time, place: [way(0, -1.9, -2.5, 0.7, 0.1), way(10, -1.6, -2.25, 0.6, 0.8), way(18, -1.75, -2.2, 0.8, 0.8), way(q4[0] + 0.4, -1.6, -2.1, 0.65, 0.8), way(q6[1] + 1.2, -1.3, -1.95, 0.7, 0.7),
                // (Off, the wrong way. And stops.)
                way(q6[1] + 4.4, -1.45, -2.2, -0.8, 0.8), way(q6[1] + 5.1, -2.5, -2.0, -1.7, 1.3), way(q6[1] + 6.6, -3.5, -2.2, -1.7, 1.0), way(q6[1] + 8.4, -3.5, -2.2, -0.2, 0.7), way(q6[1] + 9.4, -3.4, -2.1, 1.1, 0.7), way(q6[1] + 10.3, -1.8, -1.75, 0.95, 1.6),
                // (And tries it.)
                way(q8[1] + 1.2, -1.5, -1.85, D, 0.6), way(q8[1] + 2.1, -0.7, -1.5, D, 1.2), way(q8[1] + 4.3, -0.55, -1.42, D, 0.3), way(q8[1] + 5.0, 7.5, 1.0, D, 5.0)], parts: {
                probe: [[0, 0.3, 0.1], [8, 0.6, 0.3], [q6[1], 0.2, 0.4], [q6[1] + 6.8, 0, 0.1], [q6[1] + 8.3, 0.9, 0.2], [q7[0], 0.5, 0.2], [q8[1] + 2, 0, 0.2], [q8[1] + 3.4, 0.8, 0.2]], feel: [[0, 0.1, 0.1], [8, 0.4, 0.3], [q6[1] + 6.7, 0.9, 0.12], [q6[1] + 8.4, 0.2, 0.3], [q7[0], 0.6, 0.3], [q8[1] + 2.1, 0.4, 0.2], [q8[1] + 4.2, 1, 0.12]], spread: [[8, 0.3, 0.3], [q6[1] + 6.7, 0.9, 0.12], [q6[1] + 8.4, 0.1, 0.3], [q8[1] + 4.2, 0.9, 0.12]],
                look: [[8.2, 0.2, 0.4], [q1[0], 0.35, 0.5], [q1[1], -0.1, 0.5], [q2[1], 0.35, 0.5], [q3[1], 0, 0.5], [q5[0], 0.3, 0.5], [q5[1], -0.1, 0.5], [q6[1] + 2, -0.4, 0.4], [q6[1] + 3.4, 0.3, 0.4], [q6[1] + 6.9, 0.5, 0.2], [q6[1] + 7.7, -0.5, 0.3], [q6[1] + 8.8, 0, 0.3], [q7[1], 0.3, 0.4], [q8[0], 0, 0.4]], cock: [[12, 0.25, 0.4], [16, -0.2, 0.4], [20, 0.1, 0.4], [q5[0], 0.28, 0.4], [q6[1] + 0.8, 0, 0.3], [q6[1] + 2.2, -0.2, 0.3], [q6[1] + 4, 0, 0.3], [q7[0] + 0.4, 0.3, 0.4], [q8[0] + 0.5, -0.2, 0.4], [q8[1] + 0.4, 0, 0.3]],
                waggle: [[q8[1] + 2.2, 0.55, 0.2], [q8[1] + 3.2, 0, 0.2]], buzz: [[q8[1] + 2.2, 0.6, 0.2], [q8[1] + 3.2, 0, 0.2], [q8[1] + 4.6, 1, 0.2]], wings: [[q8[1] + 2.2, 0.15, 0.2], [q8[1] + 3.2, 0, 0.2], [q8[1] + 4.7, 0.9, 0.3]], nod: [[q6[1] + 6.7, -0.25, 0.12], [q6[1] + 8, 0.1, 0.4], [q8[1] + 4.2, -0.3, 0.12]], up: [[q6[1] + 6.7, 0.05, 0.12], [q6[1] + 8.2, -0.03, 0.4], [q8[1] + 4.2, 0.07, 0.12]], tail: many(1, 24, 1.3, (t, i) => [[t, i % 2 ? 0.08 : 0, 0.9]]),
            } } },
        ],
    },
};
