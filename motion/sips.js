// A hummingbird at the trumpets of a vine that climbs a cane: it goes from one to the next round the cane, its bill down each of them, and waits on a bud.
//   SIPS[name]: the score;   sipping(body, name) -> soar.js's motion, and { flowers, open(i, t), nudge(i, t), middle(t), zoom(t), S, tip(t) -> where its bill ends, along(i, t) -> how deep that is in flower i (m) }
//   blossom(u, v, open) -> a place on a flower's petals as it was made: its stalk at 0, its mouth to +z (viewer/trumpets.bk does the same on the GPU)
//
// It is told where it is by the cane: round it (degrees), how far its bill's end is from where a flower's throat begins (m), how high. So long as it faces the cane its bill goes straight into whatever is there.
import { app, mul, rx, ry } from "./gait.js";
import { soar } from "./soar.js";
import { SOAR } from "../acts/birdspecs.js";
const RAD = Math.PI / 180, mix = (a, b, u) => a + (b - a) * u, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// (Away and to rest without a jerk at either end.)
const ease = (u) => { u = clamp(u); return u * u * u * (10 + u * (6 * u - 15)); };
/** [t, value, over]: begins at t. Ones that overlap add up, so that it need not stop between them. */
const keyed = (K) => (t) => { let v = K[0][1]; for (let i = 1; i < K.length; i++) v += (K[i][1] - K[i - 1][1]) * ease((t - K[i][0]) / K[i][2]); return v; };
/** How long a flower's tube is, where its lobes begin, and how far out from the cane it starts. */
export const TUBE = 0.86, LOBES = 0.7, ROOT = 0.3, CANE = 0.085;
export function blossom(u, v, open) {
    const s = Math.min(1, v / LOBES), full = 0.046 + 0.085 * s ** 1.5 + 0.018 * Math.sin(Math.PI * s) ** 2; let r = full * mix(0.8, 1, open), z = TUBE * mix(0.86, 1, open) * s;
    if (v > LOBES) { const w = (v - LOBES) / (1 - LOBES), lobe = Math.sqrt(Math.abs(Math.cos(2.5 * u))), long = mix(0.2, 0.11 + 0.15 * lobe, open), turn = mix(-1.7, 1.95 + 0.25 * lobe, open), a = (Math.abs(turn) < 0.02 ? 0.02 : turn), b = a * w; r += long * (1 - Math.cos(b)) / a; z += long * Math.sin(b) / a; }
    return [Math.max(0.002, r) * Math.cos(u), Math.max(0.002, r) * Math.sin(u), z];
}
export const SIPS = {
    hummingbird_sips: {
        time: 33,
        // round: which side of the cane it is on; high: its mouth; droops: how far its mouth hangs (degrees)
        flowers: [{ round: 0, high: 1.62, droops: 14 }, { round: 142, high: 2.3, droops: 10 }, { round: 38, high: 2.62, droops: 4, opens: [[0, 0], [20.6, 0.16, 0.35], [21.15, 1, 0.5]] }, { round: 88, high: 3.1, droops: 18 }, { round: 186, high: 1.25, droops: 16 }, { round: 70, high: 1.0, droops: 8, opens: [[0, 0]] }],
        // Where it goes: [t, value, over].
        round: [[0, -64], [0.2, 0, 1.5], [8.3, 142, 1.9], [14.7, 38, 1.7], [28.4, -30, 1.3]],
        out: [[0, 9], [0.2, 0.75, 1.5], [3.0, -0.3, 0.75], [4.6, -0.22, 0.3], [5.0, -0.31, 0.35], [7.2, 0.9, 0.7], [8.4, 1.15, 0.9], [9.7, 0.6, 0.8], [10.7, -0.3, 0.7], [12.5, -0.2, 0.25], [12.8, -0.31, 0.3], [13.9, 1.0, 0.7], [15.6, 0.42, 0.8], [17.1, 0.0, 0.55], [17.75, 0.3, 0.45], [18.85, 0.0, 0.22], [19.1, 0.12, 0.2], [19.35, 0.0, 0.2], [19.6, 0.34, 0.4], [21.2, 1.35, 0.32], [23.0, 0.55, 1.1], [24.3, -0.31, 0.8], [25.7, -0.2, 0.25], [26.0, -0.31, 0.3], [27.6, 0.8, 0.6], [28.5, 11, 1.5]],
        high: [[0, 3.2], [0.2, 1.62, 1.5], [8.3, 2.3, 1.9], [14.7, 2.62, 1.6], [21.2, 2.78, 0.32], [23.0, 2.62, 1.1], [28.4, 4.4, 1.4]],
        tips: [[0, 0], [2.2, 14, 0.6], [7.3, 0, 0.6], [9.8, 10, 0.6], [14.0, 0, 0.6], [15.8, 4, 0.6], [17.8, -10, 0.4], [18.7, 4, 0.2], [20.0, -14, 0.4], [22.6, 4, 0.7], [27.8, 0, 0.5]],   // how far up its bill points
        // (As it goes off it has turned that way first.)
        turns: [[0, 64], [0.7, 0, 1.0], [28.1, 150, 0.7]],
        loose: [[0, 1], [2.4, 0, 0.5], [7.4, 1, 0.5], [10.1, 0, 0.5], [14.0, 1, 0.5], [16.5, 0, 0.4], [19.6, 1, 0.5], [23.7, 0, 0.5], [27.8, 1, 0.5]],
        moves: {
            yaw: [[7.75, 20, 0.12], [7.95, -18, 0.1], [8.1, 14, 0.1], [8.25, 0, 0.1], [14.3, -24, 0.12], [14.75, 0, 0.12], [20.0, 22, 0.12], [20.55, -16, 0.14], [20.8, 0, 0.12], [22.2, 12, 0.1], [22.6, 0, 0.12]],
            roll: [[16.2, 18, 0.14], [16.8, -12, 0.16], [17.05, 0, 0.12], [18.1, -24, 0.16], [18.6, 0, 0.12], [20.3, 14, 0.12], [20.8, 0, 0.12], [22.25, -16, 0.14], [23.2, 0, 0.2]],
            nose: [[0, -24, 0.01], [1.1, -42, 0.5], [3.1, -36, 0.4], [7.3, -44, 0.4], [10.8, -36, 0.4], [14.0, -44, 0.4], [21.2, -62, 0.14], [21.8, -42, 0.5], [24.4, -36, 0.4], [27.7, -44, 0.3], [28.3, -18, 0.5]],
            fan: [[1.2, 11, 0.16], [1.9, 1.5, 0.3], [7.4, 8, 0.16], [7.9, 1.5, 0.3], [14.0, 8, 0.16], [14.5, 1.5, 0.3], [21.22, 15, 0.1], [22.5, 1.5, 0.5]], tilt: [[1.2, 22, 0.2], [1.9, 0, 0.3], [7.4, 14, 0.18], [7.9, 0, 0.3], [21.22, 30, 0.12], [22.3, 0, 0.4]],
            gape: [[17.2, 0, 0.1], [21.2, 9, 0.08], [22.1, 0, 0.2]], fluff: [[0, 0, 0.1], [5.4, 0.35, 0.5], [7.2, 0, 0.2], [11.6, 0.35, 0.5], [13.9, 0, 0.2], [25.4, 0.5, 0.6], [27.6, 0, 0.2]],
        },
        flicks: [[2.35, 'blink', 1, 0.12], [5.9, 'blink', 1, 0.2], [7.9, 'blink', 1, 0.12], [12.0, 'blink', 1, 0.2], [14.35, 'blink', 1, 0.12], [16.5, 'blink', 1, 0.12], [18.25, 'blink', 1, 0.12], [20.15, 'blink', 1, 0.1], [20.4, 'blink', 1, 0.1], [22.4, 'blink', 1, 0.12], [26.6, 'blink', 1, 0.3], [3.9, 'tilt', -9, 0.3], [5.2, 'fan', 5, 0.25], [11.4, 'tilt', -9, 0.3], [12.9, 'fan', 5, 0.25], [25.0, 'tilt', -9, 0.3], [26.2, 'fan', 5, 0.25]],
        // What it says ([t, how many chips]), and what gives under its bill ([t, how hard]); `springs`: its bud does.
        chips: [[1.75, 1], [7.85, 2], [14.4, 1], [20.1, 1], [20.45, 2], [21.45, 5], [22.5, 1], [28.2, 4]], taps: [[17.62, 0.7], [19.02, 0.8], [19.5, 1]], springs: 21.1,
        // What is looked at: [t, how near (1: as it is first), up or down (m), over].
        view: [[0, 1, 0, 1], [2.2, 0.72, 0, 1.4], [7.4, 1, 0, 1.2], [10.2, 0.72, 0, 1.4], [14.0, 0.92, 0, 1.2], [16.2, 0.66, 0, 1.2], [21.2, 0.9, 0, 0.5], [23.6, 0.66, 0, 1.4], [27.9, 1.1, 0, 1.2]],
    },
};
export function sipping(body, name) {
    const S = SIPS[name], K = Object.fromEntries(['round', 'out', 'high', 'tips', 'turns', 'loose'].map((k) => [k, keyed(S[k])])), base = SOAR.hummingbird;
    const faces = (round, up) => { const a = round * RAD, b = up * RAD; return [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)]; };
    // A flower: where it starts, which way it points (out, its mouth down), where its throat is.
    const flowers = S.flowers.map((f) => { const way = faces(f.round, f.droops).map((v) => -v), throat = add([-(ROOT) * Math.sin(f.round * RAD), f.high + TUBE * Math.sin(f.droops * RAD), -(ROOT) * Math.cos(f.round * RAD)], way, TUBE); return { ...f, way, throat, from: sub(throat, way.map((v) => v * TUBE)) }; });
    const opens = S.flowers.map((f) => (f.opens ? keyed(f.opens) : () => 1));
    const rest = (n) => body.bones.find((b) => b.name === n).at, { rig } = body, bill = rig.bill;
    /** Where its body is to be for its bill to end at `out` from the throat on this side of the cane. */
    const went = (t) => {
        const round = K.round(t), up = K.tips(t), way = faces(round, up), far = ROOT + TUBE, high = K.high(t), mouth = [-far * Math.sin(round * RAD), high, -far * Math.cos(round * RAD)], tip = add(mouth, way, -K.out(t));
        // (Its head is held where its body at its set pitch has it: soar.js's.)
        const nose = F ? F.val('nose', t) : 0, head = add(rig.middle, app(mul(ry(round * RAD), rx(nose * RAD)), sub(rest('head'), rig.middle))), reach = app(mul(ry(round * RAD), rx(-up * RAD)), bill); return sub(sub(tip, head), reach);
    };
    let F = null; const e = 0.03, at = (t) => went(clamp(t, 0, S.time));
    const way = (t) => {
        const turned = K.round(t) + K.turns(t), p = at(t), a = add(at(t - e), at(t + e)).map((v, i) => (v - 2 * p[i]) / (e * e)), v = sub(at(t + e), at(t - e)).map((q) => q / (2 * e)), s = Math.sin(turned * RAD), c = Math.cos(turned * RAD), on = (w) => [w[0] * s + w[2] * c, w[0] * c - w[2] * s];
        // (It leans the way it is driven, and into the air it goes through; it is small, and quick: a little does for much.)
        const [fa, sa] = on(a), [fv, sv] = on(v), soft = (x, most) => most * Math.tanh(x / most); return { p, heading: turned, nose: soft(1.1 * fa + 4.5 * fv, 34), bank: soft(-1.3 * sa - 5 * sv, 38), pitch: -K.tips(t), loose: K.loose(t) };
    };
    const spec = { ...base, time: S.time, beats: Math.round(S.time * base.beats / base.time), sway: Object.fromEntries(Object.entries(base.sway).map(([k, w]) => [k, w.map(([m, p, n]) => [m, p, Math.round(n * S.time / base.time)])])), base: { ...base.base }, moves: S.moves, flicks: S.flicks, way };
    F = soar(body, spec); const head = F.index.head, view = S.view;
    const tip = (t) => { const { M, at } = F.pose(t); return add(at[head], app(M[head], bill)); };
    const along = (i, t) => dot(sub(tip(t), flowers[i].throat), flowers[i].way.map((v) => -v));
    /** How far a flower is pushed back by it, and swings after it has gone (degrees): `t` seconds in. */
    const pokes = S.out.flatMap(([t, to, over], i) => (i && to <= 0 && S.out[i - 1][1] > 0.05 ? [[t + 0.8 * over, 1]] : i && to > 0.25 && S.out[i - 1][1] <= 0.02 ? [[t + 0.3 * over, -1]] : []));
    const who = (t) => { const r = K.round(t); return flowers.reduce((b, f, i) => { const off = Math.abs(((r - f.round + 540) % 360) - 180); return off < b[1] ? [i, off] : b; }, [0, 999])[0]; };
    const swings = pokes.map(([t, s]) => ({ t, s, i: who(t) }));
    const nudge = (i, t) => { let b = 0.8 * Math.sin(1.1 * t + 2 * i) + 0.4 * Math.sin(2.7 * t + i); for (const q of swings) if (q.i === i && t > q.t) { const u = t - q.t; b += 5 * q.s * Math.exp(-2.4 * u) * Math.sin(13 * u); } if (i === 2 && t > 21.2) { const u = t - 21.2; b += 7 * Math.exp(-2.2 * u) * Math.sin(15 * u); } return b; };
    const seen = (t) => { let v = view[0].slice(1, 3); for (const [a, n, h, over] of view.slice(1)) { const w = ease((t - a) / over); v = [mix(v[0], n, w), mix(v[1], h, w)]; } return v; };
    // (What is looked at: between the cane and where it would be if it were near.)
    const middle = (t) => { let w = 0, y = 0; for (let i = -6; i <= 6; i++) { const k = Math.exp(-((i / 3) ** 2)); w += k; y += k * Math.min(2.75, K.high(clamp(t + 0.09 * i, 0, S.time))); } const r = K.round(t) * RAD, d = 1.15; return [-d * Math.sin(r), y / w + seen(t)[1], -d * Math.cos(r)]; };
    /** How hard its wings work as they are heard from here (0..1): harder as it is driven, hardly at all when it is far off. */
    const beating = (t) => { const a = at(t - e), b = at(t), c = at(t + e), v = Math.hypot(...sub(c, a)) / (2 * e), g = Math.hypot(...add(add(a, c), b, -2)) / (e * e); return Math.min(1, 0.42 + 0.05 * v + 0.006 * g) / (1 + (Math.max(0, K.out(t) - 1) / 2) ** 2); };
    return { ...F, beating, spec, S, time: S.time, flowers, open: (i, t) => opens[i](t), nudge, middle, zoom: (t) => seen(t)[0], tip, along, K };
}
