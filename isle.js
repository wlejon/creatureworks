// One that is as big as a hill, and has been lying so long that it is one: a shell with a wood on it, eight legs under its rim, a neck, a head.
//   const I = hilled(score) -> { time, at(t) -> { body: [x, y, z, yaw, pitch, roll], head: [x, y, z, yaw, pitch, roll], neck: [[p]x4], legs: [{ hip, knee, foot, r }...], c(name), falls }, steps: [{ t, at }] }
// It goes ahead (+z). score: { time, walks: [[from, to, quarters of a stride]...], out: [[t, leg]...] when each foot comes out from under it, parts: { channel: keys } }
// channels: rise (0 lying, 1 standing), hx hy hz (where its head is: to its left, over the ground, ahead of its middle), look, nod, tilt, jaw, lid, ex, ey, pupil, breath, sway
import { acted } from "./cloth.js";
const TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), soft = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const SHELL = [3.0, 2.5, 4.0], STRIDE = 2.4, DOWN = 0.78, LEGS = [0, 1, 2, 3].flatMap((r) => [1, -1].map((s) => ({ s, r, z: 2.55 - 1.7 * r, x: 1.95 - 0.12 * Math.abs(r - 1.5), off: (((3 - r) * 0.25 + (s > 0 ? 0 : 0.5)) % 1) })));
const REST = { rise: 0, hx: 0, hy: 0.36, hz: 5.3, look: 0, nod: 0, tilt: 0, jaw: 0.02, lid: 1, ex: 0, ey: 0, pupil: 1, breath: 1, sway: 0 }, QUICK = { rise: 4, hx: 2.6, hy: 2.6, hz: 2.6, look: 3.2, nod: 3.5, tilt: 3, sway: 2, lid: 14, ex: 16, ey: 16, jaw: 6 };
export function hilled(score) {
    const rate = 60, act = acted({ ...score, place: [[0, 0, 0, 0]], before: 2 }, rate, REST, QUICK), walks = score.walks ?? [], outs = Object.fromEntries((score.out ?? []).map(([t, leg]) => [leg, t]));
    const now = (t) => { const f = clamp((t - act.from) * rate, 0, act.n - 1.001), i = Math.floor(f), u = f - i; return (k) => { const o = act.of[k]; return mix(act.A[i * act.wide + o], act.A[(i + 1) * act.wide + o], u); }; };
    // How many strides it has gone: it takes a while to be going, and to have stopped.
    const ramp = (u, e) => { const v = 1 / (1 - e); return u <= 0 ? 0 : u >= 1 ? 1 : u < e ? v * u * u / (2 * e) : u > 1 - e ? 1 - v * (1 - u) ** 2 / (2 * e) : v * (u - e / 2); };
    const gone = (t) => walks.reduce((s, [a, b, q]) => s + 0.25 * q * ramp((t - a) / (b - a), 0.16), 0), END = gone(1e9);
    const foot = (leg, i, t, g) => {
        const p = g + leg.off, n = Math.floor(p), f = p - n, first = Math.floor(leg.off), put = (m) => (m <= first ? 0 : clamp(m + 0.39 - leg.off, 0, END)) * STRIDE;
        let z = put(n), y = 0, x = leg.x + 0.35; if (f > DOWN && g < END - 1e-6 && g > 1e-6) { const u = (f - DOWN) / (1 - DOWN), e = soft(u); z = mix(z, put(n + 1), e); y = 0.5 * Math.sin(Math.PI * u) ** 1.2; }
        // Out from under itself, first.
        if (outs[i] !== undefined) { const u = clamp((t - outs[i]) / 1.5), e = soft(u); x = mix(1.1, x + 0.25 * Math.sin(Math.PI * u), e); y += 0.5 * Math.sin(Math.PI * soft(u)) ** 1.3 - 0.8 * (1 - soft(3 * u)); }
        return [leg.s * x, y, leg.z + z];
    };
    const at = (t) => {
        const c = now(t), g = gone(t), b = c('breath') * Math.sin(TAU * t / 7.5), pace = clamp((gone(t + 0.3) - gone(t - 0.3)) * 6), rise = c('rise'), sway = 0.035 * pace * Math.sin(TAU * g) + c('sway'), z = g * STRIDE;
        const body = [0.16 * pace * Math.sin(TAU * g + 0.5), mix(-0.12, 1.95, rise) + 0.035 * b + 0.05 * pace * Math.cos(2 * TAU * g), z, 0.02 * pace * Math.sin(TAU * g + 1), -0.03 * Math.sin(Math.PI * clamp(rise)) + 0.012 * pace * Math.sin(2 * TAU * g), sway];
        const on = (p) => { const cr = Math.cos(body[5]), sr = Math.sin(body[5]), x = p[0] * cr - p[1] * sr, y = p[0] * sr + p[1] * cr, cp = Math.cos(body[4]), sp = Math.sin(body[4]), Y = y * cp - p[2] * sp, Z = y * sp + p[2] * cp, cy = Math.cos(body[3]), sy = Math.sin(body[3]); return [x * cy + Z * sy + body[0], Y + body[1], Z * cy - x * sy + body[2]]; };
        const late = now(t - 0.25), bob = 0.07 * pace * Math.sin(2 * TAU * g - 1.2), head = [c('hx') + 0.6 * body[0], c('hy') + 0.03 * b * rise + bob, z + c('hz') + 0.1 * pace * Math.sin(2 * TAU * g), c('look') + 0.04 * pace * Math.sin(TAU * g), c('nod') + 0.04 * pace * Math.sin(2 * TAU * g), c('tilt')], H = (d) => { const cp = Math.cos(head[4]), sp = Math.sin(head[4]), cy = Math.cos(head[3]), sy = Math.sin(head[3]), Y = d[1] * cp - d[2] * sp, Z = d[1] * sp + d[2] * cp; return [head[0] + d[0] * cy + Z * sy, head[1] + Y, head[2] + Z * cy - d[0] * sy]; };
        const root = on([0, 0.02, 2.9]), back = H([0, 0.0, 0.1]), far = Math.hypot(...back.map((v, i) => v - root[i])), out = on([0, 0.02 - 0.12 * far, 2.9 + 0.5 * far]), into = H([0, 0.02, 0.1 - 0.45 * far]), tail = [on([0, -0.1, -3.2]), on([0, -0.15, -4.1]), on([0.25 * Math.sin(0.7 * t) * (0.2 + pace), mix(0.0, -0.5, rise), -4.9]), on([0.5 * Math.sin(0.7 * t - 0.6) * (0.2 + pace), mix(0.1, -0.75, rise), -5.6])]; for (const p of tail) p[1] = Math.max(0.16, p[1]);
        if (late('hy') < 0.6) out[1] = Math.max(out[1], 0.42); into[1] = Math.max(into[1], 0.42);
        const legs = LEGS.map((leg, i) => { const F = foot(leg, i, t, g), hip = on([leg.s * leg.x, 0.12, leg.z]), ankle = [F[0], F[1] + 0.3, F[2]], d = ankle.map((v, e) => v - hip[e]), l = Math.hypot(...d) || 1, A = 1.2, h =Math.sqrt(Math.max(0, A * A - l * l / 4)), w = d.map((v) => v / l), pole = [leg.s * 0.8, 0.25, leg.r < 2 ? 0.55 : -0.35], q = pole[0] * w[0] + pole[1] * w[1] + pole[2] * w[2], o = pole.map((v, e) => v - q * w[e]), m = Math.hypot(...o) || 1; return { hip, foot: F, ankle, knee: hip.map((v, e) => (v + ankle[e]) / 2 + o[e] / m * h) }; });
        return { body, head, neck: [root, out, into, back], tail, legs, c, on, H, gone: g, pace };
    };
    // When a foot comes down, and where.
    const steps = []; { let was = null; for (let s = 0; s < score.time * 30; s++) { const t = s / 30, g = gone(t), F = LEGS.map((l, i) => foot(l, i, t, g)); if (was) F.forEach((f, i) => { if (f[1] < 0.02 && was[i][1] >= 0.02 && was[i][1] < 0.4) steps.push({ t, at: [f[0], 0.05, f[2]], leg: i }); }); was = F; } }
    return { time: score.time, at, steps, now, gone, stride: STRIDE };
}
export const ISLES = {
    // It is out for a walk, and a small cloud sees it, and comes along; and rains, on it and on nobody else. It looks up. It looks round. It walks off, and the cloud runs after it.
    // It stops, and the cloud does not stop in time. Now it rains on its face. It blows it away; and goes on, dry. But every time it looks round the cloud is nearer, and does not move.
    // It has a long look at it. It lets itself down a little, and shuts its eyes: go on, then. And now see what comes up on its back.
    isle_rained: {
        time: 80, walks: [[-4, 8.5, 8], [15.5, 21.2, 6], [31.5, 38.2, 6], [65.5, 77, 8]],
        parts: {
            rise: [[-2, 1, 0.1], [51.6, 0.66, 2.4], [64.2, 1, 2.2]], hy: [[-2, 3.1, 0.1], [10.5, 3.6, 0.9], [12.6, 3.5, 1.2], [15.0, 2.9, 1], [22.0, 2.7, 0.6], [25.0, 3.4, 1.1], [26.3, 3.0, 0.4], [28.6, 3.3, 1.2], [32, 3.1, 1], [38.6, 3.4, 1.0], [41.2, 3.1, 0.9], [43.3, 3.4, 0.5], [45.6, 3.1, 0.9], [47.9, 3.3, 0.9], [52.2, 2.3, 2], [57.2, 2.9, 2], [66, 3.2, 2]], hz: [[-2, 6.0, 0.1], [10.5, 5.5, 0.9], [12.6, 4.7, 1.4], [15.0, 6.2, 1.1], [25.0, 5.4, 1.1], [26.3, 6.4, 0.35], [28, 5.9, 1.2], [38.6, 4.9, 1.1], [41.2, 6.0, 1.0], [43.3, 4.9, 0.6], [45.6, 6.0, 1.0], [47.9, 5.0, 1.0], [52.0, 5.9, 2]],
            hx: [[12.6, 2.1, 1.4], [15.0, 0, 1.1], [26.0, 0.1, 0.5], [38.6, 2.2, 1.1], [41.2, 0.1, 1.0], [43.3, 2.2, 0.6], [45.6, 0.1, 1.0], [47.9, 2.0, 1.0], [52, 0.3, 2]], look: [[3.4, 0.2, 1.5], [7, 0, 1.5], [12.6, 1.75, 1.4], [15.0, 0, 1.1], [17.6, 0.35, 0.8], [19.0, 0, 0.8], [25.6, 0.15, 0.5], [28.2, 0.1, 1], [38.6, 2.1, 1.1], [41.2, 0, 1.0], [43.3, 2.0, 0.6], [45.6, 0, 1.0], [47.9, 1.55, 1.0], [52, 0.1, 2]],
            nod: [[5, -0.05, 1], [10.5, -0.5, 0.8], [12.6, -0.42, 1.2], [15.0, 0.02, 1], [22.0, 0.3, 0.5], [25.0, -0.3, 1.0], [26.3, 0.0, 0.3], [28.4, -0.12, 1.2], [32, 0, 1], [38.6, 0.0, 1], [47.9, -0.12, 1], [50.4, 0.12, 0.6], [51.2, -0.1, 0.6], [52.2, 0.05, 1.5], [57.6, -0.42, 2], [66, -0.1, 2]], tilt: [[11.2, 0.16, 0.8], [12.6, 0, 1], [40, 0.14, 0.8], [41.2, 0, 0.6], [49, -0.2, 1], [51, 0, 1]], sway: [[26.1, 0.02, 0.4], [27, 0, 1]],
            lid: [[-2, 0.2, 0.1], [4, 0.9, 0.2], [4.3, 0.2, 0.3], [10.0, 1, 0.12], [10.3, 0.05, 0.25], [13.8, 0.45, 0.4], [15.0, 0.25, 0.4], [21.9, 1, 0.25], [24.2, 0.55, 0.5], [25.0, 0.3, 0.4], [26.2, 0.75, 0.2], [27.2, 0.2, 0.5], [29.4, 0.55, 0.8], [31.2, 0.25, 0.6], [36, 0.9, 0.2], [36.3, 0.25, 0.3], [39.0, 0.4, 0.4], [43.4, 0.05, 0.2], [44.6, 0.45, 0.5], [48.2, 0.2, 0.4], [49.6, 0.9, 0.2], [49.95, 0.1, 0.35], [52.4, 0.95, 1.2], [56.6, 0.3, 0.6], [58.6, 0.92, 1.2], [64.6, 0.25, 0.8], [70, 0.9, 0.2], [70.3, 0.25, 0.3], [75.5, 0.6, 1.5]],
            ex: [[4.6, 0.3, 0.4], [10.2, 0, 0.2], [13, 0.4, 0.4], [15.2, 0, 0.3], [17.0, 0.5, 0.3], [19.0, 0, 0.3], [35.4, 0.55, 0.3], [37.4, 0.1, 0.3], [39.4, 0.3, 0.3], [41.4, 0.4, 0.4], [43.6, 0.2, 0.2], [45.8, 0.5, 0.4], [48, 0.1, 0.3], [52, 0, 0.5]], ey: [[10.3, -0.4, 0.3], [14.6, 0, 0.4], [22.0, 0.2, 0.3], [25.0, -0.3, 0.4], [28, 0, 0.6], [48.2, -0.15, 0.4], [52, 0, 0.6], [56.8, -0.4, 0.4]], pupil: [[10.4, 1.2, 0.3], [14, 0.8, 0.6], [43.4, 1.25, 0.2], [46, 0.9, 0.5], [48.6, 1.35, 1.2], [56.6, 1.2, 1]],
            jaw: [[10.6, 0.12, 0.5], [12.4, 0.02, 0.6], [25.1, 0.45, 0.7], [26.2, 0.14, 0.15], [27.6, 0.03, 0.5], [51.4, 0.16, 0.8], [53.0, 0.03, 0.9], [59.0, 0.2, 1.2], [64.0, 0.04, 1]], breath: [[24.9, 2.5, 0.5], [27, 1, 1], [51.2, 2.4, 1], [54, 1, 1.5]],
        },
        // (The bow, and what comes up, are its doing.)
        cloud: {
            at: [[-2, -9, 9.5, -9], [1.2, -5, 9.2, -4, 3.4], [5.4, -2.5, 8.6, -0.5, 2.0], [8.3, 0, 7.3, 0, 1.7], [19.4, 0.1, 6.5, 6.1, 2.6], [26.35, 2.4, 6.6, 12.4, 1.1], [28.0, 2.6, 5.0, 12.4, 2.6], [31.8, 5.6, 4.4, 4.0, 4.0], [35.2, 5.4, 4.5, -4.2, 3.6], [41.5, 4.9, 4.9, -1.6, 1.5], [45.9, 4.6, 5.1, 1.2, 1.7], [49.0, 4.4, 4.6, 1.3, 1.5], [53.4, 2.2, 7.4, 1.0, 1.6], [55.0, 0, 7.5, 0, 1.6]],
            parts: {
                size: [[-2, 0.8, 0.1], [5.2, 0.9, 0.5], [9.6, 1.0, 0.8], [26.3, 0.6, 0.5], [28.4, 0.5, 2], [38.8, 0.45, 0.3], [41.6, 0.5, 0.8], [43.5, 0.42, 0.2], [46, 0.5, 1], [53.0, 0.8, 1.2], [55.4, 1.15, 1.4], [56.8, 1.05, 1]], dark: [[8.6, 0.7, 2], [26.5, 0.5, 1], [28.6, 0.95, 2], [52.8, 0.05, 1.6]], rain: [[10.0, 0.012, 0.1], [11.0, 0.7, 2.2], [26.3, 0, 0.15], [29.4, 0.015, 0.3], [31.6, 0, 0.3], [56.4, 0.55, 2], [74, 0.3, 4]],
                lag: [[-2, 0.4, 0.1], [15.6, 2.2, 2.0], [18.2, 0.6, 1.8], [26.3, 0, 1], [31.6, 0, 1], [65.4, 0.9, 1]], flat: [[26.35, 0.6, 0.2], [27.6, 0.25, 1], [29, 0.7, 2], [40.0, 0.9, 0.4], [48.6, 0.8, 1], [52.9, -0.1, 0.8], [54.6, 0, 1]], shake: [[38.9, 1, 0.2], [41, 0, 0.3], [43.5, 1.2, 0.1], [45.6, 0, 0.3], [48.4, 0.6, 0.3], [50.6, 0, 0.4]],
                wet: [[10.4, 1, 7], [30, 0.1, 12], [56.6, 0.9, 5]], bloom: [[57.2, 1, 7.5]], bow: [[59.5, 1, 5]],
            },
        },
        view: [[0, 0.2, 4.4, 0.5, 1.3], [6, 0.2, 4.8, 1.0, 1.25], [10, 0.4, 5.0, 1.8, 1.05], [13.0, 0.6, 5.0, 1.9, 1.0], [16.4, 0.4, 4.4, 2.2, 1.15], [20.4, 0.4, 4.2, 4.0, 0.95], [22.6, 0.4, 3.7, 6.0, 0.6], [25.4, 0.4, 3.8, 6.6, 0.66], [27.2, 0.8, 3.8, 8.2, 1.0], [30.6, 1.0, 3.7, 8.0, 1.0], [34.6, 0.8, 3.4, 2.6, 1.3], [39.0, 1.2, 3.6, 1.2, 1.15], [47.2, 2.0, 3.9, 2.0, 1.0], [49.6, 2.4, 4.0, 2.2, 0.84], [52.4, 1.6, 4.1, 2.4, 1.0], [56, 0.4, 4.8, 1.4, 1.25], [60.2, 0.4, 4.2, 2.6, 0.82], [63.4, 0.2, 4.6, 1.2, 1.1], [68, 0.0, 4.6, 0.8, 1.4], [80, 0.0, 4.6, 0.6, 1.6]],
        blows: [[26.3, 1.6, [0.3, 2.9, 8.0], [0.6, 0.5, 4.5]], [51.5, 0.5, [0.6, 2.3, 7.2], [0.2, -0.3, 1.2]]],
    },
    // One comes by, out of breath, and there is a place to lean on. It has a rest. Behind it, something opens an eye.
    // The hill gets up. It is a long time about it. It looks at the world, and down at who was leaning on it; and puts its head on the ground. And then one can see everything; and it goes.
    isle_wakes: {
        time: 76, walks: [[51, 72, 16]], out: [[20.6, 0], [21.3, 1], [21.9, 3], [22.3, 2], [23.0, 4], [23.4, 5], [24.0, 7], [24.3, 6]],
        parts: {
            rise: [[26.2, 0.1, 0.8], [27.4, 0.55, 2.2], [29.8, 1, 2.2]], hy: [[18.6, 0.75, 1.4], [24.0, 0.95, 2], [29.5, 2.6, 3], [34.0, 3.2, 1.5], [38.8, 2.2, 1.2], [40.0, 0.37, 2.2], [46.6, 1.2, 1.6], [48.0, 3.3, 2.6], [73.0, 2.9, 2]], hz: [[18.6, 5.4, 1.5], [29.5, 5.9, 3], [39.0, 6.5, 2.5], [47, 6.0, 3]], hx: [[34, -0.4, 1.6], [36, 0.3, 1.6], [38.8, 0.15, 1.5], [48, 0, 2]],
            look: [[19, 0.25, 1.2], [23, 0, 1.5], [32.6, -0.75, 1.5], [35.0, 0.7, 2.0], [37.6, 0.12, 1.2], [47, 0, 2], [55, 0.3, 2], [60, -0.25, 2.5], [65, 0, 2]], nod: [[18.8, -0.12, 1], [29.5, -0.15, 2], [33, 0.05, 1.5], [37.7, 0.6, 1.2], [40.3, 0.0, 1.6], [47, -0.08, 2], [53, 0.06, 2]], tilt: [[38, 0.16, 1], [40, 0, 1]],
            lid: [[11.4, 0.72, 0.9], [12.1, 0.8, 0.3], [12.7, 0.35, 0.9], [17.9, 1, 0.45], [18.5, 0.3, 0.6], [25.6, 0.9, 0.4], [26.4, 0.25, 0.6], [33.8, 1, 0.25], [34.1, 0.15, 0.3], [38.2, 1, 0.2], [38.5, 0.2, 0.3], [43.8, 1, 0.35], [44.4, 0.35, 0.5], [50, 1, 0.25], [50.35, 0.25, 0.4], [58, 1, 0.25], [58.4, 0.3, 0.4], [66, 1, 0.25], [66.4, 0.4, 0.5], [73.4, 0.65, 1.5]],
            ex: [[11, 0.0, 0.2], [13.2, 0.35, 0.35], [15.0, 0.1, 0.3], [16.3, 0.5, 0.3], [24, 0, 0.4], [33, -0.3, 0.3], [35.2, 0.3, 0.3], [37.8, 0, 0.3], [41, 0.1, 0.3], [43, -0.3, 0.4], [48, 0, 0.4]], ey: [[13.2, 0.05, 0.3], [34.4, -0.1, 0.4], [37.8, 0.4, 0.3], [43.2, -0.5, 0.4], [46.5, -0.35, 0.4], [51, 0, 0.5]], pupil: [[12.7, 0.75, 0.8], [15.2, 1.25, 0.4], [26, 0.85, 1]],
            jaw: [[14.1, 0.1, 0.4], [14.9, 0.02, 0.6], [31, 0.5, 1.4], [33.4, 0.05, 1.0], [45, 0.12, 0.6], [46.4, 0.03, 0.8]], breath: [[24.5, 2.2, 1], [33, 1, 2]], sway: [[26.6, 0.05, 0.8], [28.2, -0.045, 1.2], [30, 0.0, 1.5]],
        },
        // Where to look, and how near: [t, x, y, z, how much of it]; z goes with it.
        view: [[0, 1.4, 0.7, 7.2, 0.4], [10, 1.05, 0.42, 6.5, 0.27], [16, 1.2, 0.5, 6.8, 0.31], [19, 1.3, 0.8, 6.9, 0.46], [23.5, 0.4, 1.3, 4.0, 0.9], [29, 0.3, 1.8, 2.8, 1.0], [34.5, 0.2, 1.9, 4.4, 0.95], [38.6, 0.5, 1.6, 6.8, 0.8], [42.6, 0.4, 0.65, 8.1, 0.44], [46, 0.3, 0.85, 7.6, 0.4], [48.2, 0.2, 1.5, 7.0, 0.52], [51.5, 0.1, 2.9, 5.2, 0.62], [55, 0, 2.5, 2.4, 1.0], [58.5, 0, 2.5, 2.6, 1.0], [62, 0, 3.55, 6.5, 0.36], [67, 0, 3.5, 6.4, 0.36], [71.5, 0, 2.5, 2.4, 1.08], [76, 0, 2.6, 2.4, 1.16]],
        rider: { pip: 'pips_isle', on: 44.4, seat: [0, 0.235, 1.12] }, blows: [[14.2, 0.5]],
    },
};
