// A dragonfly over still water, and the one in it (mirror.js): the second does as the first does, upside down, until it does not.
//   mirrored(body, name) -> { time, score, at(t, wings) -> his bones, 16 numbers each; other(t, wings) -> its, under the water; REED(u, way) ; rings; bends(t) }
// score: { time, him, it: { channel keys }, own: [[t, 0 does as he does .. 1 goes its own way, over]...], there: [[t, 0..1, over]] (how much of it there is), rings: [[x, z, t, how hard]...], view }
//   channels: at [t, [x, y, z], over], yaw, pitch, roll, look (its left), nod (down), cock, curl (its tail up), wag, beat (0 wings held .. 1 flying), droop (held wings down), sits (0..1, on the reed)
import { app, mul, rx, ry, rz } from "./gait.js"; import { flight } from "./flight.js"; import { FLY } from "../acts/flyspecs.js";
const TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (u) => { u = clamp(u); return u * u * u * (10 + u * (6 * u - 15)); };
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((e) => e / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const flip = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]], made = (x, y, z) => [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]];
/** Between two ways round, the straight way. */
const between = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; const q = a.map((v, i) => mix(v, b[i], k)), z = unit([q[2], q[5], q[8]]), y0 = [q[1], q[4], q[7]], y = unit(add(y0, z, -dot(y0, z))); return made(cross(y, z), y, z); };
/** Keys gone through one after another; numbers, or places. */
const keyed = (keys, first) => (t) => { let v = first; for (const [a, to, over = 0.3] of keys ?? []) { if (t <= a) break; const u = ease((t - a) / over); v = Array.isArray(to) ? v.map((e, i) => mix(e, to[i], u)) : mix(v, to, u); } return v; };
/** The reed he sits on: where it is `u` (0..1) up it, bent by `a`. */
export const REED = (u, a = 0) => [1.25 - 0.72 * u ** 1.6 + (a - 0.04) * u * u * 1.1, 2.45 * u * (1 - 0.03 * u), -0.22 + 0.12 * u];
const SEAT = 0.56;
const zig = (t, n, every, f) => Array.from({ length: n }, (_, i) => f(t + every * i, i));
export const MIRRORS = {
    // Very early. He comes to look at the water; and there is somebody in it.
    // Up, quickly! Then down again, slowly. He puts his head on one side: so does the other. Left; left. Right; right. He goes away, and turns round all at once: and it was not quite in time.
    // They look at each other a good while. Then it puts its head on one side, and he has not. So they may as well play.
    // He comes down to it, nearer, nearer, until they touch; and it goes to pieces, and there is only water.
    // He looks for it. He sits on his reed with his wings let down. There is the reed, in the water, and nobody on it. Then somebody comes and sits there.
    dragonfly_meets: {
        time: 66,
        view: [[0, 1.3, 0, 0.1], [9, 1.12, -0.1, 0.02, 2.5], [21, 1.0, -0.1, -0.02, 2.5], [28, 1.35, 0, 0.0, 1.5], [36, 0.8, -0.1, 0, 2.8], [40, 1.2, 0, 0.0, 2.2], [44.6, 1.5, 0.4, 0.05, 2.0], [47.2, 1.1, 0.75, 0.0, 3], [55.4, 1.35, 0.05, 0.0, 2], [61.6, 1.1, 0.1, -0.1, 1.5]],
        rings: [[-0.05, 0.1, 39.4, 1], [0.02, 0.12, 39.75, 0.5]],
        him: {
            at: [[0, [-5, 1.5, -1.6], 0.01], [1.6, [-1.2, 0.95, -0.1], 0.9], [4.2, [0.75, 0.85, 0.1], 0.5], [6.2, [-0.15, 0.7, 0.1], 0.45], [8.5, [-0.2, 1.35, -0.1], 0.28], [10.6, [-0.1, 0.62, 0.1], 2.2],
                [15.2, [-0.85, 0.62, 0.1], 0.22], [16.2, [0.65, 0.62, 0.1], 0.28], [17.1, [0.65, 0.95, 0.1], 0.2], [17.7, [-0.1, 0.55, 0.1], 0.3], [19.0, [-1.3, 0.75, 0.0], 0.9], [20.35, [-0.75, 0.6, 0.1], 0.3], [23.2, [-0.15, 0.55, 0.1], 1.2],
                [26.4, [-0.3, 0.95, 0.0], 0.24],
                ...zig(28.4, 12, 0.5, (t, i) => [t, [1.0 * Math.cos(1.0 * i + 2.4), 0.72 + 0.22 * Math.sin(1.9 * i), 0.55 * Math.sin(1.0 * i + 2.4)], 0.62]), [34.6, [-0.05, 0.6, 0.1], 0.8], [36.2, [-0.05, 0.4, 0.1], 1.4], [38.2, [-0.05, 0.19, 0.1], 1.2],
                [39.55, [-0.1, 0.7, -0.05], 0.4], [41.2, [-0.7, 0.45, 0.1], 0.35], [42.4, [0.45, 0.42, 0.15], 0.4], [43.8, [0.2, 0.75, 0], 0.8], [45.0, [0.9, 1.05, -0.1], 1.0],
                [55.0, [0.5, 1.15, 0.1], 0.5], [56.0, [-0.1, 0.6, 0.1], 0.6], [57.2, [-0.8, 0.9, 0], 0.3], [58, [0.7, 0.7, 0], 0.4], [58.8, [0.0, 0.5, 0.1], 0.5], [61.2, [1.2, 1.2, -0.3], 0.5], [62, [6, 3.4, -2.4], 1.2]],
            yaw: [[-1, 1.2, 0.01], [4.1, 1.9, 0.15], [5.6, 0.5, 0.2], [6.2, -0.6, 0.2], [8.5, 0.9, 0.25], [10.6, 1.35, 1.4], [18.6, -1.5, 0.3], [20.2, 1.25, 0.18], [26.4, 0.6, 0.2], [28.4, 1.2, 0.4], ...zig(28.9, 11, 0.5, (t, i) => [t, 1.2 - 1.0 * i, 0.7]), [34.6, 1.35 - 4 * Math.PI, 1.0], [39.5, 0.8 - 4 * Math.PI, 0.3], [41.2, -0.9 - 4 * Math.PI, 0.2], [42.4, 1.3 - 4 * Math.PI, 0.2], [45, -0.6 - 4 * Math.PI, 0.6], [55.1, -0.4 - 4 * Math.PI, 0.4], [56, 0.9 - 4 * Math.PI, 0.5], [61.2, 1.9 - 4 * Math.PI, 0.3]],
            pitch: [[6.8, 0.22, 0.3], [8.5, -0.25, 0.15], [9, 0.25, 0.5], [17.9, 0.22, 0.3], [18.7, 0, 0.3], [20.5, 0.22, 0.3], [26.4, -0.2, 0.15], [27, 0.1, 0.4], [34.8, 0.25, 0.6], [38.4, 0.42, 0.8], [39.5, -0.3, 0.12], [40.2, 0.3, 0.4], [44, 0.1, 0.5], [56.2, 0.25, 0.5], [61.2, -0.1, 0.3]],
            roll: [[12.2, 0.2, 0.3], [13.0, -0.2, 0.35], [13.8, 0, 0.3]],
            look: [[3.0, 0.5, 0.2], [3.7, -0.4, 0.2], [4.3, 0, 0.2], [5.0, 0.6, 0.2], [5.7, 0, 0.2], [41.7, 0.5, 0.15], [42.2, -0.4, 0.15], [42.9, 0.4, 0.15], [43.6, 0, 0.2], [51.4, 0.2, 0.1], [62, 0, 0.2]], nod: [[6.5, 0.5, 0.12], [8.5, 0, 0.1], [9.2, 0.55, 0.3], [19, 0, 0.2], [20.3, 0.5, 0.1], [26.4, 0.1, 0.1], [27.2, 0.5, 0.3], [28.4, 0.2, 0.3], [34.8, 0.45, 0.5], [39.5, 0, 0.1], [40.2, 0.6, 0.2], [44, 0.1, 0.3], [47.6, 0.65, 1.2], [53.1, 0.1, 0.1], [53.9, 0.5, 0.12], [55, 0.1, 0.2], [56.2, 0.5, 0.3], [61, 0, 0.2]],
            cock: [[11.6, 0.5, 0.18], [12.9, -0.5, 0.2], [14.2, 0, 0.18], [21.4, 0.0, 0.1], [40.8, 0.4, 0.15], [41.6, -0.3, 0.2], [42.4, 0, 0.2], [47.7, 0.25, 1], [53.1, 0, 0.1], [53.9, -0.4, 0.14], [54.8, 0, 0.1], [59.3, 0.5, 0.15], [60.4, 0, 0.15]],
            curl: [[8.5, 0.5, 0.2], [9.4, 0.05, 0.6], [26.4, 0.5, 0.2], [27.2, 0, 0.5], [38, -0.35, 0.8], [39.5, 0.5, 0.2], [40.5, 0, 0.5], [46.6, -0.5, 2.2], [53.1, 0.35, 0.15], [54, 0.1, 0.4], [55, 0, 0.4]], wag: zig(23.6, 5, 0.2, (t, i) => [t, i % 2 ? -0.3 : 0.3, 0.18]).map(([t, v, o]) => [t + 35.6, v, o]).concat([[60.3, 0, 0.2]]),
            beat: [[45.9, 0, 0.35], [53.4, 0.5, 0.1], [53.7, 0, 0.15], [54.85, 1, 0.15]], droop: [[46.1, 0.1, 0.1], [47.0, 0.62, 1.8], [53.05, -0.2, 0.12], [54.6, 0, 0.2]], sits: [[45.0, 1, 0.9], [54.95, 0, 0.3]],
        },
        own: [[18.9, 1, 0.1], [21.0, 0, 0.3], [23.9, 1, 0.2], [28.2, 0, 0.5], [39.9, 1, 0.3], [56.0, 0, 0.6], [61.15, 1, 0.1]],
        there: [[39.45, 0, 1.6], [48.9, 1, 0.3]],
        it: {
            // (Late in turning round; its head on one side, and then a wave of its tail; home again by way of nowhere; and at the end it looks after him, and at us.)
            at: [[18, [-0.1, 0.55, 0.1], 0.3], [19.0, [-1.0, 0.7, 0.0], 0.9], [20.75, [-0.75, 0.6, 0.1], 0.25], [23.2, [-0.15, 0.55, 0.1], 1.2], [25.8, [-0.15, 0.38, 0.1], 0.3], [26.4, [-0.1, 0.32, 0.1], 0.5], [28.0, [-0.3, 0.8, 0.0], 0.4], [40, [-3.6, 1.3, -0.8], 0.4], [49.4, [0.1, 0.75, 0.2], 1.2], [51.0, [0.9, 1.05, -0.1], 0.8], [55.0, [0.5, 1.15, 0.1], 0.5], [56.0, [-0.1, 0.6, 0.1], 0.6], [58, [0.0, 0.5, 0.1], 0.5], [62.6, [0.2, 0.42, 0.25], 0.8], [64.6, [5.6, 2.2, -1.6], 1.1]],
            yaw: [[18.6, -1.5, 0.3], [20.65, 1.25, 0.18], [40, 1.3, 0.2], [50.9, -0.6, 0.6], [55.1, -0.4, 0.4], [56, 0.9, 0.5], [62.8, 0.25, 0.4], [64.4, 1.8, 0.25]], pitch: [[18.7, 0, 0.3], [21, 0.22, 0.3], [28, 0.1, 0.3], [56.2, 0.25, 0.5], [61.4, -0.25, 0.4], [62.8, 0.1, 0.4]],
            look: [[19.5, -0.7, 0.3], [20.4, 0, 0.15], [51.9, 0.5, 0.2], [53, 0.0, 0.2]], nod: [[21, 0.5, 0.1], [28, 0.2, 0.3], [49.6, 0, 0.1], [52.2, 0.55, 0.3], [56.2, 0.5, 0.3], [61.3, -0.4, 0.3], [62.9, 0.1, 0.3]], cock: [[24.2, 0.6, 0.16], [25.4, 0.0, 0.14], [27, -0.5, 0.14], [27.7, 0, 0.14], [53.9, -0.4, 0.14], [54.8, 0, 0.1], [63.1, 0.55, 0.16], [64.1, 0, 0.15]], wag: [...zig(25.9, 5, 0.17, (t, i) => [t, i % 2 ? -0.6 : 0.6, 0.15]), [26.8, 0, 0.2]],
            curl: [[25.6, 0.3, 0.2], [27, 0, 0.3], [54, 0.1, 0.4]], roll: [], beat: [[51.9, 0, 0.35], [52.7, 0.6, 0.08], [53.0, 0, 0.12], [54.85, 1, 0.15]], droop: [[53, -0.1, 0.1], [54.6, 0, 0.2]], sits: [[51.0, 1, 0.8], [54.95, 0, 0.3]],
        },
    },
};
const NAMES = ['yaw', 'pitch', 'roll', 'look', 'nod', 'cock', 'curl', 'wag', 'beat', 'droop', 'sits'];
export function mirrored(body, name) {
    const score = MIRRORS[name], { time } = score, { bones, wings } = body, nb = bones.length, F = flight(body, { ...FLY.dragonfly, go: {}, sway: {}, turn: {}, thrown: {}, bob: 0 }), of = (n) => bones.findIndex((b) => b.name === n), winged = new Map(wings.flatMap((w) => w.bones.map((b, k) => [b, { w, k }])));
    const channels = (keys) => ({ at: keyed(keys.at, keys.at[0][1]), ...Object.fromEntries(NAMES.map((n) => [n, keyed(keys[n], n === 'beat' ? 1 : 0)])) }), him = channels(score.him), it = channels(score.it), own = keyed(score.own, 0), there = keyed(score.there, 1);
    // (It hangs: never quite still.)
    const hover = (t, s) => [0.018 * Math.sin(2.1 * t + s) + 0.01 * Math.sin(5.3 * t + 2 * s), 0.02 * Math.sin(2.7 * t + 1 + s), 0.014 * Math.sin(1.7 * t + 2 + s)];
    const his = (n, t) => him[n](t), its = (n, t) => { const k = own(t); if (k <= 0) return him[n](t); const a = it[n](t); if (k >= 1) return a; const b = him[n](t); if (n === 'yaw') { const d = a - b; return b + k * (d - TAU * Math.round(d / TAU)); } return Array.isArray(a) ? a.map((v, i) => mix(b[i], v, k)) : mix(b, a, k); };
    // (The reed gives as it is sat on, and springs back as it is let go.)
    const spring = (sits) => { const ons = []; for (const [t, to, over] of sits) ons.push([t + 0.72 * over, to > 0 ? 1 : -0.7]); return (t) => ons.reduce((s, [a, k]) => (t > a ? s + k * 0.1 * Math.exp(-1.7 * (t - a)) * Math.sin(8 * (t - a)) : s), 0); }, bendHis = spring(score.him.sits), bendIts = spring(score.it.sits), still = (t) => 0.008 * Math.sin(0.9 * t);
    const bends = (t) => { const k = own(t); return [bendHis(t) + still(t), mix(bendHis(t), bendIts(t), k) + still(t)]; };
    /** One of them, above the water: `say(channel, t)`, its bones. */
    const pose = (say, t, wingT, bend, seed) => {
        const L = F.at(((wingT % F.time) + F.time) % F.time), v = Object.fromEntries(NAMES.map((n) => [n, say(n, t)])), h = 0.05, place = (u) => say('at', u), p0 = place(t - h), p1 = place(t), p2 = place(t + h), acc = p1.map((e, i) => (p2[i] - 2 * e + p0[i]) / (h * h)), cy = Math.cos(v.yaw), sy = Math.sin(v.yaw), ahead = acc[0] * sy + acc[2] * cy, aside = acc[0] * cy - acc[2] * sy, lean = (a) => 0.5 * Math.tanh(a * 0.02);
        let R = mul(ry(v.yaw), mul(rz(v.roll - lean(aside)), rx(v.pitch * 0.6 + lean(ahead)))), P = add(p1, hover(t, seed), 1 - v.sits);
        if (v.sits > 0) { const q = REED(SEAT, bend), T = unit(sub(REED(SEAT + 0.02, bend), REED(SEAT - 0.02, bend))), up = unit(add([0.25, 0.6, 0.75], T, -dot([0.25, 0.6, 0.75], T))), S = made(cross(up, T), up, T), at = add(q, app(S, [0, 0.135, -0.14])); P = P.map((e, i) => mix(e, at[i], v.sits)); R = between(R, S, v.sits); }
        const back = flip([L[0], L[4], L[8], L[1], L[5], L[9], L[2], L[6], L[10]]), M = new Array(nb), O = new Array(nb), out = new Float32Array(16 * nb);
        for (let i = 0; i < nb; i++) {
            const b = bones[i]; if (b.parent < 0) { M[i] = R; O[i] = P; continue; }
            const wing = winged.get(i);
            if (wing) { const o = 16 * i, local = mul(back, [L[o], L[o + 4], L[o + 8], L[o + 1], L[o + 5], L[o + 9], L[o + 2], L[o + 6], L[o + 10]]), s = wing.w.side, held = mul(rz(-s * (v.droop * (1 + 0.15 * wing.k) - 0.06)), ry(s * (0.1 + 0.5 * Math.max(0, v.droop)))), m = mul(R, between(held, local, v.beat)); M[i] = m; O[i] = wing.k ? add(O[i - 1], app(M[i - 1], sub(b.at, bones[i - 1].at))) : add(P, app(R, sub(b.at, bones[wing.w.on].at))); continue; }
            const up = M[b.parent]; let m = null; if (b.name === 'head') m = mul(ry(v.look), mul(rx(v.nod), rz(v.cock))); else if (b.name.startsWith('ab')) m = mul(rx(v.curl * 0.3 + 0.012 * Math.sin(5 * t - 0.6 * Number(b.name[2]))), ry(v.wag * 0.35));
            M[i] = m ? mul(up, m) : up; O[i] = add(O[b.parent], app(up, sub(b.at, bones[b.parent].at)));
        }
        for (let i = 0; i < nb; i++) { const m = M[i]; out.set([m[0], m[3], m[6], 0, m[1], m[4], m[7], 0, m[2], m[5], m[8], 0, ...O[i], 1], 16 * i); } return out;
    };
    // (Seen in water: its left is his right; each bone is the other side's, turned over.)
    const twin = bones.map((b) => { const n = b.name.includes('+') ? b.name.replace('+', '-') : b.name.replace('-', '+'), i = of(n); return i < 0 ? of(b.name) : i; });
    /** How the water lies at a place: its slope. */
    const slope = (x, z, t) => { let sx = 0.05 * Math.sin(2.3 * x + 1.1 * t) * Math.sin(3.1 * z - 0.7 * t), sz = 0.05 * Math.sin(2.9 * z + 0.9 * t + x); for (const [a, b, t0, hard] of score.rings) { const u = t - t0; if (u <= 0) continue; const dx = x - a, dz = z - b, d = Math.hypot(dx, dz) + 1e-4, g = hard * Math.exp(-u / 2.2) * Math.exp(-(((d - 0.75 * u) / (0.35 + 0.28 * u)) ** 2)) * Math.sin(16 * (d - 0.75 * u)); sx += g * dx / d; sz += g * dz / d; } return [sx, sz]; };
    const other = (t, wingT = t) => {
        const A = pose(its, t, wingT, bends(t)[1], own(t) > 0.5 ? 0 : 0), out = new Float32Array(16 * nb), k = there(t), gone = 1 - k;
        for (let i = 0; i < nb; i++) {
            const s = 16 * twin[i], o = 16 * i; for (let c = 0; c < 3; c++) for (let e = 0; e < 3; e++) out[o + 4 * c + e] = Math.max(0.001, k) * A[s + 4 * c + e] * (e === 1 ? -1 : 1) * (c === 0 ? -1 : 1);
            const x = A[s + 12], y = A[s + 13], z = A[s + 14], [a, b] = slope(x, z, t), far = 0.12 + 0.35 * y, r = Math.sin(91.7 * i) ; out[o + 12] = x + a * far + gone * 0.5 * r; out[o + 13] = -y - 0.4 * gone * (0.5 + Math.abs(r)) + 0.25 * b * far; out[o + 14] = z + b * far + gone * 0.5 * Math.sin(47.3 * i); out[o + 15] = 1;
        }
        return out;
    };
    return { time, score, F, bends, slope, there, at: (t, wingT = t) => pose(his, t, wingT, bends(t)[0], 0), other, beating: (t) => him.beat(t), channels: { his, its, own } };
}
