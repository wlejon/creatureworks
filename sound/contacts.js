// What of a body touches the ground in an act, read off its finished motion: where, how hard, how fast, how wide, for how long, and how it is drawn along. Nothing here knows what makes a sound, or whose body it is.
//   contacts({ all, count, rate, nb, AT, UP }, { pts, hard, W }, { ground: (x, z) => how high, or gap: ([x, y, z]) => how far off what is touched (a bough, a wall: under 0 inside), heavy: kg, long: m, near: how near is touching (m), most: how many moments a second are looked at }) ->
//     { hits: [{ t, at, bone, speed (m/s, into the ground), mass (kg behind it), wide (m), weight (N it comes to bear), stand (s), hard (it is horn that meets the ground) }...],
//       drags: [{ t, long, at, bone, wide, press (N), deep (m under the ground), hard, speed: [m/s, one each 1 / HZ s] }...], HZ }
import { carrier } from '../bodies/surface.js';
export const HZ = 120; const G = 9.81;

export function contacts({ all, count, rate, nb, AT, UP }, { pts, hard, W }, { ground = () => 0, gap = (p) => p[1] - ground(p[0], p[2]), heavy, long, near: NEAR = 0.006 * long, most = HZ }) {
    const every = Math.max(1, Math.round(rate / most)), hz = rate / every, n = Math.floor((count - 1) / every) + 1, { on } = carrier({ all, nb, AT, UP, every, n }), OFF = 1.8 * NEAR, volume = W.reduce((s, w) => s + Math.max(0, w[3]), 0) || 1;
    // (What is behind a part that strikes: itself, and most of each part it hangs from, less the further up: a limb comes down nearly stiff.)
    const own = W.map((w) => heavy * Math.max(0, w[3]) / volume), behind = (b) => { let m = 0, k = 1; for (let i = b, j = 0; i >= 0 && j < 6; i = UP[i], j++) { m += k * own[i]; k *= 0.7; } return Math.min(m, 0.3 * heavy); };
    // Of each bone at each moment: how near its lowest place is, how fast that goes down and along, how wide what touches is.
    const low = new Float32Array(n * nb), along = new Float32Array(n * nb), wide = new Float32Array(n * nb), horn = new Uint8Array(n * nb), X = new Float32Array(3 * n * nb), many = new Uint8Array(n);
    for (let b = 0; b < nb; b++) { if (!pts[b].length) { for (let s = 0; s < n; s++) low[s * nb + b] = 1e3; continue; } let was = null; for (let s = 0; s < n; s++) {
        const P = pts[b].map((p) => on(s, b, p)), i = s * nb + b; let m = 1e9, k = 0; for (const [j, q] of P.entries()) { q[3] = gap(q); if (q[3] < m) { m = q[3]; k = j; } } low[i] = m; horn[i] = hard[b][k]; X.set(P[k].slice(0, 3), 3 * i);
        // (All of it that touches, and the slowest of that: one that rolls over its heel does not slide.)
        if (m < OFF) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, v = 1e9; for (const [j, q] of P.entries()) if (q[3] < m + NEAR && q[3] < OFF) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); z0 = Math.min(z0, q[2]); z1 = Math.max(z1, q[2]); if (was) v = Math.min(v, hz * Math.hypot(q[0] - was[j][0], q[2] - was[j][2])); } wide[i] = Math.hypot(x1 - x0, z1 - z0); along[i] = v < 1e8 ? v : 0; }
        was = P;
    } }
    // When each touches: it must come near to touch, and go further to leave.
    const spells = []; for (let b = 0; b < nb; b++) { let from = -1; for (let s = 0; s <= n; s++) { const d = s < n ? low[s * nb + b] : 1e3; if (from < 0 && d < NEAR) from = s; else if (from >= 0 && d > OFF) { spells.push({ b, from, to: s - 1 }); from = -1; } } }
    // Parts that come down together, close by, are one thing coming down: a paw, not five toes.
    spells.sort((p, q) => p.from - q.from); const groups = []; for (const p of spells) { const at = [...X.subarray(3 * (p.from * nb + p.b), 3 * (p.from * nb + p.b) + 3)], near = groups.findLast((g) => p.from - g.from < 0.08 * hz && Math.hypot(at[0] - g.at[0], at[2] - g.at[2]) < 0.09 * long); if (near) { near.parts.push(p); near.to = Math.max(near.to, p.to); } else groups.push({ from: p.from, to: p.to, at, parts: [p] }); }
    for (const g of groups) for (let s = g.from; s <= g.to; s++) many[s] = Math.min(255, many[s] + 1);
    const hits = [], drags = []; for (const g of groups) {
        // How fast it came: the fastest it went down in the 40 ms before, of that part of it that came first.
        const first = g.parts[0], a = Math.max(0, g.from - Math.round(0.04 * hz)); let speed = 0; for (let s = a + 1; s <= g.from; s++) speed = Math.max(speed, (low[(s - 1) * nb + first.b] - low[s * nb + first.b]) * hz);
        // (All of a paw is as wide as its toes stand apart.)
        const mid = (g.from + Math.min(g.to, g.from + Math.round(0.12 * hz))) >> 1, P = g.parts.filter((p) => p.from <= mid && p.to >= mid).map((p) => [X[3 * (mid * nb + p.b)], X[3 * (mid * nb + p.b) + 2], wide[mid * nb + p.b]]); let w = 0; for (const p of P) for (const q of P) w = Math.max(w, Math.hypot(p[0] - q[0], p[1] - q[1]) + (p[2] + q[2]) / 2);
        const share = 1 / Math.max(1, many[mid]), last = g.parts.reduce((m, p) => (own[p.b] > own[m.b] ? p : m), first).b; g.wide = Math.max(0.004, w);
        if (g.from > 0 && speed > 0.03) hits.push({ t: g.from / hz, at: g.at, bone: first.b, speed, mass: behind(last), wide: g.wide, weight: heavy * G * share, stand: Math.max(0.05, (g.to - g.from) / hz), hard: !!horn[g.from * nb + first.b] });
        // Drawn along: for as long as the slowest of it that touches goes faster than a thing that stands.
        const v = [], d = []; for (let s = g.from; s <= g.to; s++) { let slow = 1e9, deep = 0; for (const p of g.parts) if (s >= p.from && s <= p.to) { slow = Math.min(slow, along[s * nb + p.b]); deep = Math.max(deep, -low[s * nb + p.b]); } v.push(slow < 1e8 ? slow : 0); d.push(deep); }
        // (A foot that comes down is still going, and goes again before it is off: where it stands for longer than that, it is a part of the step, and is heard in it already.)
        const least = 0.10, stands = v.filter((s) => s <= least).length; for (let i = 0; i < v.length; i++) if (v[i] > least) { let j = i, still = 0; while (j + 1 < v.length && still < 0.03 * hz) { j++; still = v[j] > least ? 0 : still + 1; } const piece = v.slice(i, j + 1 - still), steps = (i === 0 || i + piece.length >= v.length - 1) && piece.length < stands; if (piece.length >= 0.03 * hz && !steps) { const s = g.from + i, p = g.parts.find((q) => q.from <= s && q.to >= s) ?? first; drags.push({ t: s / hz, long: piece.length / hz, at: [...X.subarray(3 * (s * nb + p.b), 3 * (s * nb + p.b) + 3)], bone: p.b, wide: g.wide, /* (what bears weight stands still: what slides is pressed by no more than the part itself weighs and is thrown forward with; and what is down in the ground, a claw that digs, by what it takes to push that aside, some 50 kPa) */ press: Math.min(heavy * G * share, own[p.b] * (G + Math.max(...piece) / 0.1) + (horn[s * nb + p.b] ? 5e4 * g.wide * Math.max(0, ...d.slice(i, j + 1)) : 0)), deep: Math.max(...d.slice(i, j + 1)), hard: !!horn[s * nb + p.b], speed: piece }); } i = j; }
    }
    return { hits: hits.sort((p, q) => p.t - q.t), drags: drags.sort((p, q) => p.t - q.t), HZ: hz };
}
