// What goes up from a candle that has just gone out: a body of smoke, on the thread it comes up by (viewer/smoke.js, smoke.bk draw it).
//   smoking(name) -> { time, score, nodes(t) -> 12 numbers a node, N, head(t), seed(t), ... }
// A node: where, how wide; the way it goes there, how far along it is (m); how loose (0 one thing, 1 blown to rags), how thick, -, -.
import { moved } from "./act.js";
const TAU = 2 * Math.PI, mix = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]), sub = (a, b) => a.map((v, i) => v - b[i]), len = (a) => Math.hypot(...a), lerp = (a, b, t) => a.map((v, i) => mix(v, b[i], t)), unit = (a) => { const l = len(a) || 1; return a.map((v) => v / l); };
/** Places by [when, x, y, z, how long it takes]: each from wherever it has come to. */
const way = (K) => (t) => { let p = K[0].slice(1, 4); for (let i = 1; i < K.length; i++) { const [at, x, y, z, over] = K[i]; if (t <= at) break; p = lerp(p, [x, y, z], ease((t - at) / over)); } return p; };
const bezier = (a, b, c, d, u) => { const v = 1 - u; return a.map((_, i) => v * v * v * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u * u * u * d[i]); };
/** The wick's end. */
export const WICK = [0, 0.64, 0];
export const SMOKES = {
    // A draught, and the candle is out. What was going to be nothing goes up, and gathers, and opens its eyes. It has hands! Look: it can see through them.
    // Something comes down the moonlight, a seed, all down and air. It puts out a hand, and the hand goes through it and comes to pieces. It puts it together again.
    // It is quick, with both: they burst on each other, and the seed is knocked away and sinks, to where the wick still burns. It has no way to hold anything.
    // It puts its hands under it, and does nothing, and what is warm in it goes up: and the seed goes up. So that is how. It has it up and down, and round its head.
    // But it lasts as long as the ember does. It looks down at that; it looks at the seed, and at the window. Then it goes, all of it, at once, and takes it there.
    smoke_holds: {
        time: 66, view: [[0, 0.62, 0.0, 0.75, 0.0], [5.6, 0.9, 0.0, 1.2, 0, 5], [13.0, 0.95, -0.1, 1.55, 0.0, 3], [17.6, 0.74, 0.05, 1.5, 0.15, 3], [29.4, 0.66, 0.06, 1.15, 0.15, 3], [34.0, 0.84, 0, 1.5, 0.1, 3], [48.6, 0.75, 0, 1.35, 0.1, 2.5], [53.4, 1.12, -0.35, 1.7, -0.4, 3.5], [60.5, 0.8, 0.0, 0.95, 0, 5]],
        parts: {
            flame: [[-1, 1, 0.1], [3.6, 0.45, 0.15], [4.0, 0.9, 0.25], [5.0, 0, 0.3]], ember: [[-1, 0.8, 0.1], [5.0, 1, 0.1], [38, 0.75, 8], [46.2, 0.4, 2.5], [50.5, 0.2, 3], [57.5, 0, 1.2]],
            thread: [[5.0, 1, 0.6], [54.2, 0.0, 1.0]], body: [[6.8, 1, 5.2]], arms: [[9.6, 1, 3]], thin: [[49.5, 0.25, 3], [55.5, 0.7, 2.5], [57.8, 1, 2.6]], foot: [[52.8, 1, 2.6]],
            lid: [[-1, 1, 0.1], [10.6, 0.5, 0.7], [11.6, 0.85, 0.3], [12.2, 0, 0.4], [21.0, -0.25, 0.1], [22.6, 0.1, 0.5], [26.35, 0.95, 0.08], [26.9, -0.2, 0.2], [28.6, 0.35, 0.8], [31.2, 0, 0.3], [33.4, -0.3, 0.6], [36.5, 0.1, 1], [42.4, 0.55, 1], [44.6, 0.1, 0.5], [48.6, 0.3, 1], [51.6, 0.0, 0.5], [52.9, 0.5, 1]],
            wide: [[21.0, 0.35, 0.1], [22.8, 0, 0.5], [33.4, 0.35, 0.6], [36, 0.1, 1.5], [44.8, 0, 1]],
            burstl: [[21.15, 1, 0.12], [22.7, 0, 1.6], [26.3, 1, 0.08], [28.2, 0, 2]], burstr: [[26.3, 1, 0.08], [28.2, 0, 2]],
            mind: [[16.2, 1, 0.5], [21.5, 0.2, 0.3], [23.6, 1, 0.5], [26.4, 0.3, 0.1], [27.4, 1, 0.6], [46.5, 0, 0.6], [48.4, 1, 0.6], [50.0, 0, 0.5], [51.5, 1, 0.5]],
            yaw: [[12.4, 0.45, 0.5], [13.9, -0.4, 0.6], [15.4, 0, 0.5], [21.5, 0.35, 0.3], [46.5, 0.0, 0.6], [50.0, -2.2, 0.8]], nod: [[-1, 0.3, 0.1], [12.4, 0.5, 0.5], [13.9, 0.5, 0.6], [15.4, 0, 0.5], [21.5, 0.35, 0.3], [23, 0, 0.6], [46.5, 0.95, 0.6], [48.4, 0.1, 0.5], [50.0, -0.35, 0.8]],
            tilt: [[12.6, 0.15, 0.4], [14.0, -0.2, 0.5], [15.6, 0, 0.5], [17.6, 0.25, 0.8], [20.4, 0, 0.4], [28.6, -0.3, 1], [31.2, 0, 0.3], [35.2, 0.25, 1], [38, -0.2, 1.2], [41, 0, 1], [48.8, 0.25, 1.2], [51.6, 0, 0.5]],
        },
        chest: [[0, 0, 0.8, 0], [6.4, 0.02, 1.22, 0, 5.5], [12.2, 0.0, 1.2, 0.04, 1], [17.6, 0.06, 1.24, 0.04, 1.6], [20.2, -0.02, 1.25, 0.1, 0.8], [21.2, 0.08, 1.2, -0.05, 0.25], [23.0, 0.03, 1.2, 0.02, 1.2], [25.4, -0.05, 1.1, -0.05, 0.6], [26.1, 0.08, 1.26, 0.12, 0.2], [26.5, 0.02, 1.25, -0.08, 0.4], [28.4, 0.0, 1.05, 0.0, 2], [31.2, 0.04, 1.0, 0.02, 0.8], [34, 0, 1.18, 0.02, 2.5], [38, 0.05, 1.24, 0.02, 2], [41, -0.05, 1.22, 0.02, 2], [46.2, 0, 1.14, 0.02, 1.5], [50.2, 0.06, 1.06, 0.08, 1.4], [52.2, -0.3, 1.7, -0.5, 1.7], [53.8, -0.8, 2.2, -1.6, 2.2], [56, -1.2, 2.9, -4.2, 5]],
        // (From its chest.)
        head: [[0, 0.0, 0.3, 0.02], [6.4, 0.0, 0.42, 0.08, 5], [12.2, 0.04, 0.4, 0.12, 0.6], [15.4, 0, 0.46, 0.08, 0.6], [17.6, -0.05, 0.47, 0.1, 1], [21.2, 0.05, 0.46, 0.0, 0.25], [23, 0, 0.42, 0.1, 1], [25.4, -0.02, 0.36, 0.12, 0.6], [26.5, 0.02, 0.48, 0.02, 0.3], [28.4, 0.05, 0.34, 0.16, 1.4], [31.2, 0.06, 0.36, 0.2, 0.6], [34, 0, 0.45, 0.08, 2], [46.4, 0.03, 0.36, 0.18, 1], [48.4, 0, 0.42, 0.1, 1], [50.0, -0.03, 0.46, 0.0, 0.8], [52.2, -0.2, 0.42, -0.2, 1.2]],
        left: [[0, 0.1, 0.9, 0.1], [9.6, 0.3, 1.1, 0.2, 2.5], [12.3, 0.22, 1.45, 0.42, 0.9], [13.8, 0.36, 1.12, 0.25, 0.9], [17.4, 0.3, 1.1, 0.25, 1], [19.9, 0.12, 1.5, 0.35, 0.8], [20.9, 0.02, 1.68, 0.36, 0.22], [21.15, 0.32, 1.85, 0.3, 0.2], [21.8, 0.28, 1.45, 0.42, 0.9], [23.6, 0.36, 1.2, 0.28, 1.2], [25.3, 0.5, 1.5, 0.3, 0.6], [26.15, 0.28, 1.46, 0.36, 0.14], [26.6, 0.4, 1.2, 0.2, 0.8], [28.4, 0.22, 0.9, 0.22, 1.8], [31.4, 0.17, 0.78, 0.3, 0.6], [33.2, 0.16, 1.05, 0.34, 2.2], [35.6, 0.16, 1.5, 0.3, 1.6], [37.4, 0.18, 1.1, 0.34, 1.4], [39.2, 0.22, 1.45, 0.3, 1], [41.5, 0.16, 1.3, 0.34, 1.2], [46.2, 0.15, 1.18, 0.36, 1], [50.2, 0.13, 1.1, 0.36, 1.4], [52.0, -0.35, 2.15, -0.45, 1.8], [53.8, -0.75, 2.6, -1.8, 2], [56, -1.1, 3.2, -4.4, 5]],
        right: [[0, -0.1, 0.9, 0.1], [9.6, -0.3, 1.1, 0.2, 2.5], [12.3, -0.34, 1.12, 0.24, 0.9], [13.8, -0.24, 1.45, 0.42, 0.9], [15.6, -0.32, 1.08, 0.22, 1.2], [23.6, -0.34, 1.15, 0.25, 1], [25.3, 0.02, 1.48, 0.35, 0.6], [26.15, 0.22, 1.46, 0.38, 0.14], [26.6, -0.05, 1.2, 0.25, 0.8], [28.4, -0.2, 0.9, 0.2, 1.8], [31.4, -0.02, 0.78, 0.32, 0.6], [33.2, -0.03, 1.05, 0.36, 2.2], [35.6, -0.12, 1.2, 0.28, 1.6], [37.4, -0.14, 1.1, 0.34, 1.4], [39.2, -0.2, 1.2, 0.28, 1], [41.5, -0.16, 1.3, 0.34, 1.2], [46.2, -0.1, 1.18, 0.36, 1], [50.2, -0.1, 1.1, 0.36, 1.4], [52.0, -0.6, 2.1, -0.5, 1.8], [53.8, -0.95, 2.55, -1.85, 2], [56, -1.4, 3.1, -4.4, 5]],
        seed: [[0, -1.3, 3.4, -4.4], [11.8, -0.92, 2.78, -1.75, 2.8], [13.6, -0.2, 2.25, -0.2, 4], [17.6, -0.04, 1.78, 0.36, 3.4], [21.0, 0.3, 2.0, 0.42, 0.7], [21.8, 0.2, 1.66, 0.38, 3.6], [26.2, 0.42, 1.2, 0.4, 0.5], [26.8, 0.2, 0.98, 0.3, 3], [29.6, 0.07, 0.93, 0.28, 2.6], [33.0, 0.07, 1.3, 0.36, 2.4], [35.6, 0.05, 1.72, 0.36, 1.8], [37.4, 0.03, 1.38, 0.38, 1.6], [39.2, 0.28, 1.95, 0.16, 0.9], [39.9, 0.02, 2.02, -0.14, 0.8], [40.5, -0.26, 1.9, 0.12, 0.8], [41.2, 0, 1.56, 0.4, 1.4], [46.2, 0.02, 1.44, 0.4, 1], [50.2, 0.02, 1.34, 0.4, 1.4], [51.9, -0.45, 2.3, -0.5, 1.9], [53.6, -0.75, 2.62, -1.9, 2.2], [55.5, -1.1, 3.2, -4.5, 8]],
        // [when, how hard]: it is tumbled.
        tumbles: [[21.0, 5], [26.2, 6], [39.2, 2], [51.9, 2.5]],
    },
};
const SP = 18, NECK = 4, SKULL = 3, EAR = 4, ARM = 6, FING = 3;
export const N = SP + NECK + SKULL + 2 * EAR + 2 * (ARM + 2 * FING);
/** Which limb a node is of: its trunk and neck, its skull (each bit by itself), an ear, an arm, a finger. */
const limb = (i) => { if (i < SP + NECK) return 0; i -= SP + NECK; if (i < SKULL) return 1 + i; i -= SKULL; if (i < 2 * EAR) return 10 + Math.floor(i / EAR); i -= 2 * EAR; const s = Math.floor(i / (ARM + 2 * FING)), j = i % (ARM + 2 * FING); return 20 + 10 * s + (j < ARM ? 0 : 1 + Math.floor((j - ARM) / 2)); };
export function smoking(name) {
    const score = SMOKES[name], { time } = score, ch = {}; for (const [k, K] of Object.entries(score.parts)) ch[k] = moved(K, { from: 0, to: time, loose: 0.8 }); const val = (k, t) => ch[k](clamp(t, 0, time));
    const C = way(score.chest), Hd = way(score.head), Lh = way(score.left), Rh = way(score.right), Sd = way(score.seed);
    const drift = (t, k, a) => [a * (Math.sin(0.83 * t + k) + 0.5 * Math.sin(1.9 * t + 2 * k)), 0.6 * a * Math.sin(1.1 * t + 1.7 * k), a * Math.sin(0.71 * t + 2.3 * k)];
    const chest = (t) => add(C(t), drift(t, 0, 0.018)), head = (t) => add(add(C(t - 0.12), Hd(t)), drift(t, 1, 0.016)), hand = (t, s) => add((s > 0 ? Lh : Rh)(t), drift(t, 2 + s, 0.014));
    const seed = (t) => { const p = add(Sd(t), drift(1.3 * t, 5, 0.022)); let turn = 0.5 * t, tip = 0.2 * Math.sin(1.7 * t); for (const [a, hard] of score.tumbles) if (t > a) { const u = t - a, q = 1 - Math.exp(-1.5 * u); turn += hard * q; tip += hard * 0.45 * Math.sin(5 * u) * Math.exp(-1.6 * u); } return { at: p, turn, tip }; };
    /** The way its head looks: at the seed, or as it is told. */
    const looks = (t) => {
        // (Over the moments about now: as it goes by behind, its head comes round the other way, and takes its time.)
        const h = head(t), k = val('mind', t); let y = 0, n = 0, all = 0; for (let i = -5; i <= 5; i++) { const d = sub(seed(t - 0.1 + 0.07 * i).at, head(t + 0.07 * i)), w = 1 + Math.cos(Math.PI * i / 6); all += w; y += w * clamp(Math.atan2(d[0], d[2]), -1.4, 1.4); n -= w * Math.atan2(d[1], Math.hypot(d[0], d[2])); } y /= all; n /= all; return { at: h, yaw: mix(val('yaw', t), clamp(y, -2.4, 2.4), k), nod: mix(val('nod', t), clamp(n, -0.9, 1.0), k), tilt: val('tilt', t), lid: val('lid', t), wide: val('wide', t) }; };
    const turned = ({ yaw, nod, tilt }, [x, y, z]) => { const a = x * Math.cos(tilt) - y * Math.sin(tilt), b = x * Math.sin(tilt) + y * Math.cos(tilt), c = b * Math.cos(nod) - z * Math.sin(nod), d = b * Math.sin(nod) + z * Math.cos(nod); return [a * Math.cos(yaw) + d * Math.sin(yaw), c, -a * Math.sin(yaw) + d * Math.cos(yaw)]; };
    const out = new Float32Array(12 * N);
    const nodes = (t) => {
        const grown = val('body', t), thread = val('thread', t), arms = val('arms', t), gone = val('thin', t), left = 1 - 0.9 * gone, foot = val('foot', t); let n = 0; const P = [];
        const put = (p, r, loose, thick, along) => { P.push({ p, r, loose, thick, along }); n++; };
        // --- the thread it comes up by, waving more the higher it is, then its body ---
        const c = chest(t), base = add(lerp(WICK, add(C(t - 0.9), [0, -0.35, 0]), ease(foot)), [0, 0, 0]), from = chest(t - 0.5), tall = Math.max(0.1, c[1] - base[1]); let gonefar = 0;
        for (let i = 0; i < SP; i++) {
            const u = i / (SP - 1), late = chest(t - 0.6 * (1 - u)), p = bezier(base, add(base, [0, 0.4 * tall, 0]), add(lerp(from, c, 0.6), [0.04 * Math.sin(0.9 * t), -0.36 * tall, 0.03]), lerp(late, c, u), u), w = (0.035 + 0.02 * grown) * Math.sin(Math.PI * Math.min(1, 1.05 * u)) * (0.3 + u), a = 8.5 * u - 2.6 * t; p[0] += w * Math.sin(a); p[2] += 0.8 * w * Math.cos(0.83 * a + 1);
            const r = mix(0.014, mix(0.035, 0.098, grown), u ** 1.5), up = thread * ease((t - 5.0) * 0.55 / Math.max(0.05, u) - 0.1); put(p, r * (1 + 0.5 * gone), mix(0.55 * (1 - grown) * u, 0.12, grown) + gone * 0.7 + 0.35 * foot * (1 - u), up * left * mix(0.8, 1, u) * mix(1, 1 - 0.85 * ease(foot * 1.4 - 0.6 * u), 1), gonefar); gonefar += tall / SP * 1.1;
        }
        // --- its neck and head ---
        const L = looks(t), h = L.at, see = t > 5 ? ease((grown - 0.25) / 0.6) : 0; for (let i = 1; i <= NECK; i++) { const u = i / (NECK + 0.6), p = bezier(c, add(c, [0, 0.16, -0.02]), add(h, turned(L, [0, -0.14, -0.1])), h, u); put(p, mix(0.085, 0.066, u) * grown + 0.012, 0.1 + gone, grown * left, gonefar + 0.3 * u); }
        for (const [off, r, k] of [[[0, 0.01, -0.02], 0.118, 1], [[0, -0.015, 0.06], 0.085, 1], [[0, -0.035, 0.115], 0.045, 0.9]]) put(add(h, turned(L, off)), r * mix(0.5, 1, grown), 0.03 + 0.8 * gone + 0.4 * (1 - grown), see * k * left, gonefar + 0.36);
        for (const s of [1, -1]) for (let i = 0; i < EAR; i++) { const u = (i + 1) / EAR, b = looks(t - 0.22 * u), p = add(b.at, turned({ ...b, tilt: b.tilt }, [s * (0.05 + 0.05 * u), 0.07 + 0.17 * u - 0.06 * u * u, -0.03 - 0.15 * u * u])); p[0] += 0.02 * u * Math.sin(3.1 * t - 2.4 * u + s); put(p, mix(0.036, 0.01, u), 0.1 + 0.5 * u + gone, see * left * mix(0.9, 0.5, u), gonefar + 0.4 + 0.25 * u); }
        // --- its arms: each from its shoulder by its elbow, late behind its hand; three fingers ---
        for (const s of [1, -1]) {
            const b = clamp(val(s > 0 ? 'burstl' : 'burstr', t)), S = add(c, [0.085 * s, 0.07, 0.01]), q = hand(t, s), old = hand(t - 0.16, s), elbow = add(lerp(S, old, 0.5), [0.1 * s, -0.13, -0.05]), d = unit(sub(q, elbow));
            for (let i = 0; i < ARM; i++) { const u = (i + 0.4) / (ARM - 0.6), p = bezier(S, elbow, lerp(elbow, old, 0.5), q, u); put(p, mix(0.052, 0.026, u) * (1 + 0.6 * b * u), 0.1 + 0.8 * b * ease(1.6 * u - 0.3) + gone, arms * left * (1 - 0.35 * b * u), 0.9 + 0.5 * u); }
            const side = unit([d[2], 0, -d[0]]), up = unit([side[1] * d[2] - side[2] * d[1], side[2] * d[0] - side[0] * d[2], side[0] * d[1] - side[1] * d[0]]), cup = clamp(1 - Math.abs(d[1]) * 0.8) * 0.5;
            for (const f of [-1, 0, 1]) for (let i = 0; i < 2; i++) { const u = (i + 0.7) / 1.7, l = (f ? 0.095 : 0.115) * u, fly = b * 0.16 * u, p = add(add(add(q, d, l + fly), side, 0.042 * f * (0.5 + u) + 0.5 * fly * f), up, -0.05 * cup * u * u + 0.5 * fly * Math.sin(3 * f + s)); put(p, mix(0.021, 0.012, i) * (1 + 1.2 * b), 0.08 + 0.85 * b + gone, arms * left * (1 - 0.6 * b), 1.4 + 0.15 * u); }
        }
        // (Each reaches half way to those next to it on its own limb.)
        for (let i = SP + NECK + 1; i < n; i++) if (limb(i) === limb(i - 1)) P[i].along = P[i - 1].along + len(sub(P[i].p, P[i - 1].p));
        for (let i = 0; i < n; i++) { const a = P[i], next = P[i + 1], last = P[i - 1], b = next && limb(i) === limb(i + 1) ? next.p : a.p, e = last && limb(i) === limb(i - 1) ? last.p : a.p, d = sub(b, e), l = len(d); out.set([...a.p, a.thick > 0.004 ? Math.max(0.004, a.r) : 0, ...(l > 1e-5 ? unit(d) : [0, 1, 0]), a.along, clamp(a.loose), clamp(a.thick), 0.5 * Math.min(0.2, b === a.p || e === a.p ? l : l / 2), 0], 12 * i); } return out;
    };
    const view = (t) => { let v = score.view[0].slice(1, 5); for (const [a, near, x, y, z, over] of score.view.slice(1)) { if (t <= a) break; const w = ease((t - a) / over), k = [near, x, y, z]; v = v.map((q, i) => q + (k[i] - q) * w); } return v; };
    return { time, score, N, nodes, looks, head, hand, chest, seed, val, view };
}
