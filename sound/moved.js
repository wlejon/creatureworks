// What a body is heard to do by moving, without touching anything but the air and itself: read off its finished motion, as what it touches is (contacts.js).
//   moved({ all, count, rate, nb, AT, UP }, { pts }) -> { air: { p, hz } (each over time, HZ of them a second), turns, path: [x, y, z...], HZ }
//     air: p, how loud (Pa, at 1 m) what goes through the air is, all of it together; hz, how high. A thing of length L and thickness d that goes at U sheds eddies at 0.2 U / d, and pushes back on the air with each:
//          p = 1.2 C 0.2 U^3 sqrt(L 3d) / (4 c r)   (Curle 1955, for a thing shorter than its sound: C, how much its push comes and goes: some 0.3 for a long smooth rod, less where it is short and has an end, as a limb is: 0.1, an estimate)
//     turns: how fast its joints turn (rad/s), each by how much of the body's outside is about it: how fast what it wears goes past itself
// Known, not found from recordings; no more than an estimate for a wing, whose edge is thinner than what is behind it.
import { carrier } from '../bodies/surface.js';
export const HZ = 60; const C = 0.1, SOUND = 343, LOW = 30;
const len = (v) => Math.hypot(v[0], v[1], v[2]);
/** How loud (Pa, at 1 m) a thing L long and D thick is that goes through the air at U. (Of what is too slow to be heard, a chest's at a gallop is 5 Hz, only what is left of it at LOW: it falls 9 dB an octave, so what is over that is less by f / LOW.) */
export const shed = (U, L, D) => Math.min(1, 0.2 * U / D / LOW) * 1.2 * C * 0.2 * U ** 3 * Math.sqrt(L * Math.min(L, 3 * D)) / (4 * SOUND);

export function moved({ all, count, rate, nb, AT, UP }, { pts }) {
    const every = Math.max(1, Math.round(rate / HZ)), hz = rate / every, n = Math.floor((count - 1) / every) + 1, { o, on } = carrier({ all, nb, AT, UP, every, n }), power = new Float64Array(n), high = new Float64Array(n), turns = new Float32Array(n); let outside = 0;
    for (let b = 0; b < nb; b++) {
        if (pts[b].length < 4) continue; const mid = [0, 1, 2].map((e) => pts[b].reduce((s, p) => s + p[e], 0) / pts[b].length);
        // (How long, how wide, how thick it is: along its own longest way, and across it.)
        const far = pts[b].reduce((m, p) => { const d = p.map((v, e) => v - mid[e]); return len(d) > len(m) ? d : m; }, [0, 0, 1e-6]), way = far.map((v) => v / len(far)), along = pts[b].map((p) => p.reduce((s, v, e) => s + (v - mid[e]) * way[e], 0)), L = Math.max(...along) - Math.min(...along);
        const rest = pts[b].map((p, i) => p.map((v, e) => v - mid[e] - along[i] * way[e])), wideTo = rest.reduce((m, d) => (len(d) > len(m) ? d : m), [1e-6, 0, 0]), side = wideTo.map((v) => v / len(wideTo)), thick = [way[1] * side[2] - way[2] * side[1], way[2] * side[0] - way[0] * side[2], way[0] * side[1] - way[1] * side[0]], span = (w) => { const l = pts[b].map((p) => p.reduce((s, v, e) => s + (v - mid[e]) * w[e], 0)); return Math.max(...l) - Math.min(...l); }, D = Math.max(0.002, span(thick)), wide = Math.max(D, span(side)), area = L * wide; outside += area;
        const tip = mid.map((v, e) => v + 0.35 * far[e]), up = UP[b], was = { p: null }; for (let s = 0; s < n; s++) {
            const p = on(s, b, tip); if (was.p) { const v = p.map((x, e) => (x - was.p[e]) * hz), U = len(v); if (U > 0.3 && U < 200) { const q = shed(U, L, D); power[s] += q * q; high[s] += q * q * Math.log(0.2 * U / D); } } was.p = p;
            // (How far it has turned against what it hangs from, since the last.)
            if (up >= 0 && s) { const rel = (k) => { const [i, j] = [o(k, b), o(k, up)], R = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { let v = 0; for (let e = 0; e < 3; e++) v += all[j + 4 * r + e] * all[i + 4 * c + e]; R.push(v); } return R; }, A = rel(s - 1), B = rel(s); let t = 0, a = 0, z = 0; for (let i = 0; i < 9; i++) { t += A[i] * B[i]; a += A[i] ** 2; z += B[i] ** 2; } turns[s] += area * hz * Math.acos(Math.max(-1, Math.min(1, (3 * t / Math.sqrt(a * z || 1) - 1) / 2))); }
        }
    }
    // (Where it is, all along: the middle of all its parts.)
    const path = new Float32Array(3 * n), told = pts.map((l, b) => [b, l]).filter(([, l]) => l.length); for (let s = 0; s < n; s++) for (const [b, l] of told) { const q = on(s, b, l[0]); for (let e = 0; e < 3; e++) path[3 * s + e] += q[e] / told.length; }
    const p = Float32Array.from(power, Math.sqrt), h = Float32Array.from(power, (e, i) => (e > 0 ? Math.min(6000, Math.max(30, Math.exp(high[i] / e))) : 100)); for (let i = 0; i < n; i++) turns[i] /= outside || 1;
    if (n > 1) { p[0] = p[1]; h[0] = h[1]; turns[0] = turns[1]; } return { air: { p, hz: h }, turns, path, HZ: hz };
}
