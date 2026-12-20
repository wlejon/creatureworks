// A butterfly and the case it was in (viewer/hatch.js draws the case). hatching(body, name) -> { time, at(t) -> 16 numbers a bone, shell(t) -> { clear, open, empty, swing }, young(t), view, said }
// Its body hangs, and is turned end over end by `pitch` (rad: 1.57 nose down, 3.14 on its back under what it holds, 4.71 nose up, 6.28 level); its feet hold to the case where `grips` says, until they let go.
// wings: grown (0 as they come out, 1 as long as they are to be), limp (how they hang), open (0 shut over its back .. 1 out flat), beat (how hard they go, `rate` a second)
import { app, mul, rx, ry, rz } from "./gait.js"; import { moved } from "./act.js";
const TAU = 2 * Math.PI, PI = Math.PI, mix = (a, b, t) => a + (b - a) * t, clamp = (v) => Math.max(0, Math.min(1, v)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), len = (a) => Math.hypot(...a), unit = (a) => { const l = len(a) || 1; return a.map((v) => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const many = (from, n, every, f) => Array.from({ length: n }, (_, i) => f(from + every * i, i)).flat();
/** The case: hung from its top, its radius by how far down it. */
export const CASE = { top: 3.0, long: 0.74, r: (v) => 0.155 * Math.sqrt(clamp(v / 0.12)) * (v < 0.36 ? 1 + 0.12 * Math.sin(PI * v / 0.72) : 1.12 - 0.1 * (v - 0.36)) * Math.sqrt(clamp(1 - Math.max(0, (v - 0.55) / 0.45) ** 2.4)) };
/** A place on it, on the side it split: how far down, how far round to its left. */
const on = (v, round) => { const r = CASE.r(v); return [r * Math.sin(round), CASE.top - 0.04 - (CASE.long - 0.04) * v, -r * Math.cos(round)]; };
/** The shortest turn that takes one way into another. */
const toward = (a, b) => { const c = cross(a, b), s = len(c), d = dot(a, b); if (s < 1e-6) return [1, 0, 0, 0, 1, 0, 0, 0, 1]; const [x, y, z] = c.map((v) => v / s), k = 1 - d; return [d + x * x * k, x * y * k - z * s, x * z * k + y * s, y * x * k + z * s, d + y * y * k, y * z * k - x * s, z * x * k - y * s, z * y * k + x * s, d + z * z * k]; };
const N = ['x', 'y', 'z', 'pitch', 'yaw', 'roll', 'look', 'nod', 'cock', 'feel+', 'feel-', 'part', 'curl', 'swell', 'grown', 'limp', 'open', 'beat', 'clear', 'split', 'empty', 'swingx', 'swingz', 'shiver'];
const PUMPS = Array.from({ length: 13 }, (_, i) => 31 + 1.18 * i + 0.016 * i * i);
export const HATCH = {
    // A case hangs there. It has been green for ten days; and goes dark; and then one can see in. Something in there has thought of something. It thinks of it again. It comes apart.
    // Head first. It had not known it was going to fall out of it. It holds on, upside down, to the only thing it has ever known; it is wet; what are those? It climbs round, and hangs. There are two wet rags on its back.
    // It leans on them, from the inside, over and over; and they come down, and down. And they are dry. It opens them, to see. (They go on and on.) It shuts them, quick. It opens them.
    // Then it shakes all over; and lets go of it; and drops; and does not drop.
    hatch_first: {
        time: 78, rate: 5.4,
        view: [[0, 1.0, 0, -0.05, 0, 1], [10, 0.76, 0, 0.08, 0, 6], [18.5, 1.02, 0, -0.1, 0, 3], [28.5, 0.8, 0, -0.12, 0, 3], [37, 1.05, 0, -0.3, -0.1, 7], [51, 1.24, 0, -0.2, -0.1, 5], [67.5, 1.7, 0, -0.1, 0, 3], [71, 2.2, 0.2, 0.2, 0, 4]],
        parts: {
            y: [[0, 2.5, 0.1], [12.2, 2.485, 0.12], [12.5, 2.5, 0.3], [14.0, 2.48, 0.15], [14.5, 2.5, 0.3], [16.6, 2.45, 0.3], [17.6, 2.42, 0.5], [18.6, 2.435, 0.5], [20.2, 2.29, 0.5], [21.4, 2.1, 0.35], [22.6, 2.12, 0.5], [25.3, 2.1, 0.5], [26.4, 2.2, 0.9], [27.6, 2.33, 0.9], ...many(31, 13, 1.23, (t) => [[t, 2.322, 0.4], [t + 0.55, 2.33, 0.4]]), [67.9, 2.31, 0.4], [68.6, 2.34, 0.12], [68.75, 1.72, 0.42], [69.3, 2.5, 1.1], [70.6, 3.1, 1.5], [72.3, 4.3, 2.2], [74.6, 6.5, 3.4]],
            z: [[0, 0.02, 0.1], [16.8, 0, 0.3], [20.2, -0.03, 0.5], [21.4, -0.04, 0.3], [25.3, -0.12, 0.8], [26.4, -0.24, 0.8], [27.6, -0.265, 0.8], [68.6, -0.3, 0.15], [68.75, -0.72, 0.7], [69.5, -1.3, 1.0], [70.7, -2.2, 1.8], [72.5, -3.2, 2.2], [74.6, -7.5, 3.4]],
            x: [[68.75, 0.1, 0.6], [69.5, 0.7, 1.0], [70.7, 0.3, 1.6], [72.4, 1.6, 2.2], [74.6, 5.4, 3.4]],
            pitch: [[0, PI / 2, 0.1], [17, 1.64, 0.4], [20.2, 1.85, 0.5], [21.4, 3.05, 0.55], [22.7, 2.9, 0.7], [23.8, 3.14, 0.7], [25.2, 3.9, 0.9], [26.4, 4.5, 0.9], [27.6, 4.68, 0.8], [40, 4.74, 1], [57.2, 4.62, 1.2], [60.4, 4.72, 1], [68.2, 4.6, 0.4], [68.72, 5.5, 0.5], [69.4, 5.75, 0.7], [70.6, 5.95, 1], [72.5, 5.8, 1]],
            yaw: [[68.72, 2.2, 0.75], [69.8, 2.75, 1.0], [71.0, 1.9, 1.2], [72.4, 2.4, 1.2]], roll: [[21.5, 0.1, 0.4], [22.4, -0.08, 0.5], [23.4, 0, 0.5], [26.0, 0.12, 0.4], [26.9, -0.1, 0.4], [27.8, 0, 0.4], [70.9, 0.35, 0.6], [72.2, -0.2, 0.8], [73.6, 0, 1]],
            look: [[22.6, 0.4, 0.4], [23.6, -0.45, 0.5], [24.8, 0, 0.4], [28.6, 0.6, 0.3], [29.9, -0.6, 0.5], [30.8, 0, 0.3], [44, 0.45, 0.5], [46.2, -0.4, 0.5], [48, 0, 0.5], [54.0, 0.55, 0.4], [55.4, -0.5, 0.5], [56.6, 0, 0.4], [64.9, 0.3, 0.5], [66.4, 0, 0.4]],
            nod: [[17, -0.15, 0.3], [20.4, 0, 0.3], [22.8, 0.3, 0.4], [25.0, 0, 0.4], [28.5, 0.1, 0.3], [53.8, 0.1, 0.4], [57.4, -0.25, 0.8], [60.6, 0, 0.6], [64.7, -0.2, 0.5], [68.6, 0, 0.2]], cock: [[28.8, 0.25, 0.4], [30, -0.25, 0.5], [30.9, 0, 0.3], [54.1, 0.2, 0.4], [55.6, -0.15, 0.4], [56.8, 0, 0.4]],
            // (1: laid back along it, as they were in there.)
            'feel+': [[0, 1, 0.1], [20.9, 0.75, 0.4], [23.3, 0.2, 0.3], [24.1, 0.35, 0.3], [28.2, -0.1, 0.3], [29.5, 0.15, 0.4], [43.5, 0.3, 0.4], [44.6, 0, 0.4], [54, 0.3, 0.3], [55, -0.1, 0.4], [68.6, 0.4, 0.2], [69.4, 0.1, 0.5]], 'feel-': [[0, 1, 0.1], [21.1, 0.85, 0.4], [24.4, 0.7, 0.15], [24.7, 0.85, 0.15], [25.0, 0.6, 0.15], [25.25, 0.1, 0.14], [26, 0.3, 0.4], [28.4, 0, 0.3], [29.3, 0.25, 0.4], [44, 0.1, 0.4], [54.4, 0.2, 0.3], [55.4, 0, 0.4], [68.6, 0.4, 0.2], [69.4, 0.1, 0.5]], part: [[0, -0.6, 0.1], [24, 0.1, 0.5], [28, 0.5, 0.5], [57, 0.8, 1], [61, 0.3, 0.6], [68.6, 0.1, 0.2], [70, 0.4, 0.6]],
            curl: [[0, 0.02, 0.1], [16.6, 0.12, 0.2], [17.7, 0, 0.4], [20.4, -0.1, 0.4], [21.5, 0.35, 0.3], [22.6, -0.1, 0.5], [23.7, 0.15, 0.5], [27.5, 0.1, 0.6], ...PUMPS.flatMap((t) => [[t, 0.3, 0.35], [t + 0.5, 0.04, 0.45]]), [48, 0.08, 0.6], [68.5, 0.3, 0.2], [69.2, 0.0, 0.5]], swell: [[0, 0.5, 0.1], [21, 1, 0.5], ...PUMPS.flatMap((t, i) => [[t, 0.75 - 0.06 * i, 0.35], [t + 0.5, 0.95 - 0.07 * i, 0.45]]), [48, 0, 1]],
            grown: [[0, 0, 0.1], ...PUMPS.map((t, i) => [t + 0.1, ease((i + 1) / 13) * 0.98 + 0.02 * (i === 12), 0.95])], limp: [[0, 1, 0.1], [36, 0.95, 2], [42, 0.55, 5], [48.5, 0, 4]],
            open: [[0, 0, 0.1], [51.3, 0.22, 0.16], [51.62, 0, 0.22], [57.2, 0.97, 2.8], [61.5, 0.04, 0.35], [62.6, 0.9, 1.0], [64.3, 0.12, 0.7], [65.4, 0.8, 0.7], [66.5, 0.06, 0.6], [68.62, 0.35, 0.1]],
            beat: [[68.6, 1, 0.12]], shiver: [[12.2, 1, 0.1], [12.5, 0, 0.2], [14.0, 1, 0.1], [14.5, 0, 0.3], [16.5, 0.7, 0.2], [17.6, 0, 0.3], [20, 0.7, 0.2], [20.9, 0, 0.3], [66.9, 1, 0.5], [68.5, 0, 0.15]],
            clear: [[2.5, 1, 7]], split: [[16.5, 0.12, 0.2], [17.4, 0.25, 0.3], [20.1, 0.6, 0.35], [21.3, 1, 0.3], [23, 0.75, 1], [30, 0.6, 2]], empty: [[20.2, 1, 1.6]],
            swingx: [[12.15, 0.05, 0.12], [12.6, 0, 0.3], [14.0, -0.07, 0.12], [14.5, 0, 0.3], [16.6, 0.05, 0.2], [17.2, 0, 0.3], [20.4, 0.05, 0.3], [21.5, -0.12, 0.25], [22.2, 0.08, 0.4], [23.0, -0.04, 0.4], [23.8, 0, 0.4], [26.5, -0.05, 0.5], [51.2, 0.06, 0.3], [52.4, 0, 0.6], [68.65, 0.24, 0.1], [69.0, -0.18, 0.3], [69.5, 0.12, 0.35], [70, -0.07, 0.35], [70.5, 0.03, 0.4], [71, 0, 0.4]], swingz: [[12.2, 0.04, 0.15], [12.7, 0, 0.3], [21.5, 0.06, 0.3], [22.4, -0.05, 0.5], [23.5, 0, 0.5], [51.2, 0.08, 0.35], [52.3, -0.03, 0.6], [53.3, 0, 0.6]],
        },
        // leg: [when it takes hold, where (how far down, how far round), how long it takes to get there]...
        grips: { 'mid+': [[21.0, 0.97, 0.9, 0.3], [25.1, 0.93, 0.5, 0.35], [26.2, 0.8, 0.45, 0.4], [27.4, 0.66, 0.42, 0.4]], 'mid-': [[21.15, 0.97, -0.9, 0.3], [25.6, 0.9, -0.5, 0.35], [26.7, 0.72, -0.42, 0.4], [27.8, 0.64, -0.4, 0.35]], 'hind+': [[21.3, 0.985, 2.4, 0.35], [25.3, 0.98, 0.9, 0.35], [26.9, 0.86, 0.5, 0.4]], 'hind-': [[21.5, 0.985, -2.4, 0.35], [25.9, 0.97, -0.9, 0.35], [27.2, 0.84, -0.5, 0.4]] },
        lets: 68.6,
    },
};
export function hatching(body, name) {
    const score = HATCH[name], { bones, wings } = body, time = score.time, nb = bones.length, of = (n) => bones.findIndex((b) => b.name === n), ch = Object.fromEntries(N.map((n) => [n, moved(score.parts[n], { from: 0, to: time, quick: 1, loose: n === 'grown' || n === 'clear' || n === 'empty' || n === 'pitch' ? 0.95 : n.startsWith('swing') ? 0.4 : 0.62 })])), winged = new Map(wings.flatMap((w) => w.bones.map((b, k) => [b, { w, k }])));
    const legs = Object.keys(score.grips).map((n) => { const i = of(`${n}0`), P = [0, 1, 2].map((k) => bones[i + k].at), s = P[0][0] > 0 ? 1 : -1; P.push([n.startsWith('mid') ? 0.035 * s : 0.028 * s, bones[0].at[1] - (n.startsWith('mid') ? 0.08 : 0.07), n.startsWith('mid') ? -0.17 : -0.25]); return { n, i, P, s, long: [0, 1, 2].map((k) => len(sub(P[k + 1], P[k]))) }; }), leg = new Map(legs.flatMap((l) => [0, 1, 2].map((k) => [l.i + k, l]))), said = { short: [0, 0, ''] };
    const root = bones[0].at, top = [0, CASE.top, 0];
    /** How the case hangs: turned about what it hangs from. */
    const swing = (t) => mul(rx(ch.swingx(t) + 0.012 * Math.sin(1.1 * t) + 0.008 * Math.sin(2.3 * t + 1)), rz(ch.swingz(t) + 0.016 * Math.sin(0.83 * t + 2)));
    const hung = (t, p) => add(top, app(swing(t), sub(p, top)));
    const wingOf = (M, { side, set }, k, t) => {
        const hind = set === 'hind', late = t - 0.018 * k, open = clamp(ch.open(late) * (1 + 0.05)), beat = clamp(ch.beat(t)), g = clamp(ch.grown(t - (hind ? 0.25 : 0))), limp = ch.limp(t), young = 1 - g;
        // (Wet, they are moved by whatever moves it; and beating, the tip goes after the root.)
        const sway = limp * 0.25 * (ch.swingz(t - 0.1 - 0.05 * k) * side + 0.5 * ch.roll(t - 0.1 - 0.05 * k) * side) + 0.02 * young * Math.sin(1.7 * t + k) * k * 0.4, th = TAU * score.rate * (t - score.lets) - 0.34 * k + (hind ? -0.3 : 0);
        const phi = mix(mix(hind ? 1.49 : 1.53, 0.08, open) + (k ? 0 : 0.035 * ch.shiver(t) * Math.sin(TAU * 19 * t)), 0.42 + 1.02 * Math.cos(th), beat) + sway, sweep = mix(mix(hind ? 0.5 : 0.78, hind ? 0.12 : 0.1, open), 0.06 + 0.12 * Math.sin(th), beat) + limp * (0.22 + 0.09 * k) * (hind ? 0.7 : 1), out = ease((t - 20.6) / 2), gs = mix(0.1 + 0.14 * out, 1, g), gc = mix(0.3 + 0.12 * out, 1, g), C = Math.cos(phi), S = Math.sin(phi), c0 = Math.cos(sweep), s0 = Math.sin(sweep), tw = beat * 0.45 * Math.sin(th - 0.3 * k);
        let s = [c0 * C, c0 * S, -s0], c = [s0 * C, s0 * S, c0], y = cross(c, s); if (tw) { const a = Math.cos(tw), b = Math.sin(tw), q = c; c = add(q.map((v) => v * a), y, b); y = cross(c, s); }
        s = s.map((v) => v * gs); c = c.map((v) => v * gc); return mul(M, side > 0 ? [s[0], y[0], c[0], s[1], y[1], c[1], s[2], y[2], c[2]] : [s[0], -y[0], -c[0], -s[1], y[1], c[1], -s[2], y[2], c[2]]);
    };
    const at = (t) => {
        t = Math.max(0, Math.min(time - 1e-3, t)); const M = new Array(nb), P = new Array(nb), out = new Float32Array(16 * nb), free = ease((t - score.lets) / 0.35), W = swing(t), shake = ch.shiver(t) * Math.sin(TAU * 19 * t);
        const own = mul(ry(ch.yaw(t)), mul(rx(ch.pitch(t)), rz(ch.roll(t) + 0.015 * shake))), p = [ch.x(t), ch.y(t) + free * 0.06 * Math.sin(TAU * score.rate * (t - score.lets) - 1.2), ch.z(t)];
        M[0] = free < 1 ? mul(free > 0 ? own : mul(W, own), [1, 0, 0, 0, 1, 0, 0, 0, 1]) : own; P[0] = add(hung(t, p).map((v) => v * (1 - free)), p, free);
        if (free > 0 && free < 1) { const A = mul(W, own), B = own, y = unit([1, 4, 7].map((e) => mix(A[e], B[e], free))), z0 = [2, 5, 8].map((e) => mix(A[e], B[e], free)), x = unit(cross(y, z0)), z = cross(x, y); M[0] = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }
        for (let i = 1; i < nb; i++) {
            const b = bones[i], w = winged.get(i), q = b.parent; if (leg.has(i)) continue;
            if (w) { P[i] = w.k ? add(P[i - 1], app(M[i - 1], sub(b.at, bones[i - 1].at))) : add(P[0], app(M[0], sub(b.at, root))); M[i] = wingOf(M[0], w.w, w.k, t); continue; }
            let m = null; const s = b.name.includes('+') ? 1 : -1, big = 1 + 0.3 * ch.swell(t);
            if (b.name === 'head') m = mul(ry(ch.look(t)), mul(rx(ch.nod(t)), rz(ch.cock(t))));
            else if (b.name.startsWith('feel')) { const a = ch[b.name.slice(0, 5)](t), k = Number(b.name[5]); m = k ? rx(0.25 * a + 0.08 * Math.sin(2.1 * t + s)) : mul(ry(s * (0.3 * ch.part(t) * (1 - a) + 0.55 * a * a)), rx(2.7 * a+ 0.04 * Math.sin(1.6 * t + 2 * s) + 0.1 * (1 - a))); }
            else if (b.name === 'ab0') m = mul(rx(0.6 * ch.curl(t)), [big, 0, 0, 0, big, 0, 0, 0, 1 - 0.08 * ch.swell(t)]);
            else if (b.name === 'ab1') m = rx(ch.curl(t));
            P[i] = add(P[q], app(M[q], sub(b.at, bones[q].at))); M[i] = m ? mul(M[q], m) : M[q];
        }
        // Its legs: each from where it hangs on to what it holds.
        for (const l of legs) {
            const R = l.P.map((p) => add(P[0], app(M[0], sub(p, root)))), G = score.grips[l.n]; let to = R[3];
            for (const [a, v, round, over] of G) { if (t <= a) break; const u = ease((t - a) / over), g = hung(t, on(v, round)); to = add(to.map((q) => q * (1 - u)), g, u); to = add(to, [0, 0, -0.07 * Math.sin(PI * u)]); }
            const off = ease((t - score.lets + 0.02) / 0.3); to = add(to.map((q) => q * (1 - off)), R[3], off); const held = t > G[0][0] + G[0][3] && off === 0, total = l.long[0] + l.long[1] + l.long[2], far = len(sub(to, R[0])); if (far > total * 0.985) { if (held && far - total > said.short[0]) said.short = [far - total, t, l.n]; to = add(R[0], unit(sub(to, R[0])), total * 0.985); }
            // (Its knee out and up from it.)
            const out = app(M[0], [l.s * 0.9, -0.1, 0.35]), busy = ease((t - G[0][0]) / 0.3) * (1 - off), J = R.map((p, k) => (k === 1 || k === 2 ? add(p, out, 0.05 * busy) : p)); J[3] = to;
            for (let n = 0; n < 14; n++) { J[3] = to; for (let k = 2; k >= 0; k--) J[k] = add(J[k + 1], unit(sub(J[k], J[k + 1])), l.long[k]); J[0] = R[0]; for (let k = 0; k < 3; k++) J[k + 1] = add(J[k], unit(sub(J[k + 1], J[k])), l.long[k]); }
            for (let k = 0; k < 3; k++) { P[l.i + k] = J[k]; M[l.i + k] = mul(toward(unit(sub(R[k + 1], R[k])), unit(sub(J[k + 1], J[k]))), M[0]); }
        }
        for (let i = 0; i < nb; i++) { const m = M[i]; out.set([m[0], m[3], m[6], 0, m[1], m[4], m[7], 0, m[2], m[5], m[8], 0, ...P[i], 1], 16 * i); } return out;
    };
    const view = (t) => { let v = score.view[0].slice(1, 5); for (const [a, ...k] of score.view.slice(1)) { if (t <= a) break; const w = ease((t - a) / k[4]); v = v.map((q, i) => mix(q, k[i], w)); } return v; };
    return { time, at, ch, legs, said, score, swing, young: (t) => 1 - clamp(ch.grown(t)), shell: (t) => ({ clear: clamp(ch.clear(t)), open: Math.max(0, ch.split(t)), empty: clamp(ch.empty(t)), swing: swing(t) }), view };
}
