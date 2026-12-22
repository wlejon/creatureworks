// Birds: a body whose skin bends over its bones under a coat of fine feathers, wings and a tail of feathers each on a bone of its own, scaled legs.
//   BIRD[name]() -> what BUG's give, and rig: what perch.js needs to place its bones
// (The round European robin this one replaced: film/old/birds_round_robin.js.)
import { mix, smooth, over, gauss } from "./bugs.js";
import { FLOCK } from "./flock.js";
import { FANCY } from "./fancy.js";
import { across, bird, eyes, fine, finish, legs, neck, points, tail, trunk, wings } from "./plume.js";
import { PLAIN } from "./dress.js";

const shade = (c, g) => c.map((v) => v * (0.82 + 0.3 * g));
export const BIRD = {
    ...FLOCK, ...FANCY,
    // An American robin, 1.4 m from its bill to its tail (it is 25 cm), its outline measured off draw/amrobin_side.png and amrobin_front.png.
    robin() {
        const m = bird(), { hang, turned } = m, SLATE = [0.07, 0.072, 0.078], DARK = [0.026, 0.026, 0.029], HEAD = [0.017, 0.017, 0.019], BRICK = [0.34, 0.088, 0.016], WHITE = [0.42, 0.41, 0.39], BILL = [0.5, 0.27, 0.025];
        hang('body', [0, 0.52, -0.03]); neck(m, [0, 0.71, 0.145], [0, 0.9, 0.215]); hang('jaw', [0, 0.928, 0.31], 'head'); hang('tail', [0, 0.4, -0.4], 'body');
        const R = [[0, 0.365, -0.54, 0.025, 0.02], [0, 0.38, -0.46, 0.065, 0.05, 0.055], [0, 0.395, -0.35, 0.115, 0.1, 0.11], [0, 0.425, -0.22, 0.165, 0.152, 0.16], [0, 0.49, -0.07, 0.205, 0.2, 0.21], [0, 0.605, 0.075, 0.212, 0.195, 0.2], [0, 0.73, 0.16, 0.18, 0.152, 0.158], [0, 0.825, 0.195, 0.13, 0.112, 0.114], [0, 0.887, 0.215, 0.096, 0.09, 0.09], [0, 0.932, 0.25, 0.08, 0.073, 0.075], [0, 0.946, 0.3, 0.053, 0.048, 0.05], [0, 0.94, 0.338, 0.012, 0.01, 0.01]];
        const E = [0.955, 0.262];
        const skin = trunk(m, R, [0.5, 0.8, 0.12], (t, a, p) => {
            const up = Math.sin(a), f = fine(p, 11), g = 0.5 + 0.5 * fine(p, 60), x = Math.abs(p[0]);
            // Slate over its back; its breast and flanks brick; white behind its legs; its head near black, its throat streaked.
            const hood = smooth(0.79, 0.83, p[1] + 0.7 * (p[2] - 0.275) + 0.012 * f), under = smooth(0.2, 0.02, up + 0.08 * f), vent = smooth(-0.17, -0.25, p[2] + 0.02 * f);
            let c = over(SLATE, DARK, 0.3 * g); c = over(c, over(BRICK, [0.24, 0.05, 0.008], 0.6 * g), under); c = over(c, WHITE, smooth(-0.35, -0.6, up) * vent); c = over(c, SLATE, Math.max(smooth(-0.6, -0.35, up) * vent, smooth(-0.37, -0.41, p[2]))); /* (its hind end comes out over its tail's root as that goes up) */ c = over(c, HEAD, hood);
            c = over(c, WHITE, 0.8 * hood * smooth(-0.35, -0.6, up) * smooth(0.96, 0.9, t) * smooth(0.25, 0.75, Math.sin(30 * a + 3 * f)));
            // (A broken white ring about its eye, open before and behind it; a short white line from its bill.)
            const dy = p[1] - E[0], dz = p[2] - E[1], near = Math.hypot(dy, dz), side = smooth(0.03, 0.045, x), ring = side * smooth(0.017, 0.02, near) * smooth(0.035, 0.03, near) * smooth(0.35, 0.6, Math.abs(dy) / (near + 1e-6)); c = over(c, [0.6, 0.59, 0.56], 0.95 * ring);
            return { c: shade(c, g), h: t > 0.975 ? 0.1 : (1 - side * smooth(0.058, 0.046, near)) * mix(1, 0.3, smooth(0.66, 0.85, t)) * smooth(0, 0.08, t) };
        });
        // Its bill: two halves, the lower on its jaw.
        const horn = (t, a, p) => ({ c: over(BILL, [0.05, 0.035, 0.02], 0.8 * smooth(0.425, 0.455, p[2])) });
        turned('head', [[0, 0.944, 0.3, 0.032, 0.026, 0.012], [0, 0.944, 0.34, 0.021, 0.018, 0.006], [0, 0.941, 0.395, 0.013, 0.014, 0.005], [0, 0.932, 0.443, 0.006, 0.008, 0.004], [0, 0.924, 0.46, 0.002, 0.002]], horn, { n: 34, m: 24 });
        turned('jaw', [[0, 0.936, 0.3, 0.03, 0.008, 0.02], [0, 0.937, 0.34, 0.019, 0.005, 0.012], [0, 0.934, 0.395, 0.011, 0.004, 0.008], [0, 0.926, 0.445, 0.002, 0.002]], horn, { n: 30, m: 24 });
        eyes(m, skin, { y: E[0], z: E[1], r: 0.032, open: 0.0148, rise: 0.0006, wide: 0.0045, ring: [0.03, 0.012, 0.006], pupil: 0.62, lid: [0.03, 0.028, 0.028] });
        // Its wings, as long as its back: nine great feathers on its hand, nine on its forearm, and rows over their roots, smaller and smaller to its shoulder.
        const F = [], ink = (dark, tone, kind = 3) => ({ kind, color: over(DARK, SLATE, dark), tone });
        for (let i = 8; i >= 0; i--) { const low = 0.036 + 0.005 * i, long = [0.55, 0.585, 0.62, 0.655, 0.69, 0.725, 0.755, 0.78, 0.765][i]; F.push({ on: 'hand', u: (i + 0.5) / 9, shut: points(low, long, mix(-0.1, -0.07, i / 8)), spread: mix(-80, -12, (i / 8) ** 1.1), up: 0, low, rise: 0.02, long, wide: 0.08, lead: mix(0.4, 0.22, i / 8), tip: 0.5, bends: 1, ...ink(0.15, 0.7) }); }
        for (let i = 0; i < 9; i++) F.push({ on: 'fore', u: i / 9, shut: -100 - 0.9 * i, spread: -84 - 4 * i, up: 0.006, low: mix(0.07, -0.026, i / 8), rise: 0.027, long: i < 6 ? 0.5 - 0.006 * i : mix(0.46, 0.36, (i - 6) / 2), wide: i < 6 ? 0.08 : 0.1, lead: 0.42, tip: i < 6 ? 0.3 : 0.45, ...ink(i < 6 ? 0.3 : 0.6, 0.6, i < 6 ? 3 : 2) });
        for (const [n, long, rise, back, dark, from, round] of [[9, 0.24, 0.032, 0.0, 0.45, 40, 0], [10, 0.165, 0.034, 0.015, 0.75, 60, 0.04], [10, 0.12, 0.034, 0.04, 0.85, 80, 0.12], [9, 0.1, 0.032, 0.068, 0.95, 100, 0.25], [8, 0.09, 0.029, 0.094, 1, 120, 0.42], [6, 0.08, 0.025, 0.117, 1, 140, 0.62]]) for (let i = 0; i < n; i++) F.push({ on: 'cover', u: 0.1 + 0.5 * i / n, shut: -99 - 1.2 * i, spread: -75 - 4 * i, up: 0.012, back, low: across(i, n, 0.5 * (from / 20 % 2), 0.072, -0.045, round), rise, long: long * (1 - 0.02 * i), wide: 0.07, lead: 0.5, tip: 0.55, ...ink(dark, 0.5, 2) });
        wings(m, { feathers: F });
        const rump = turned('tail', [[0, 0.4, -0.27, 0.03, 0.02], [0, 0.4, -0.34, 0.1, 0.06, 0.07], [0, 0.4, -0.46, 0.085, 0.04, 0.06], [0, 0.4, -0.58, 0.06, 0.02, 0.036], [0, 0.398, -0.68, 0.01, 0.006]], (t, a, p) => ({ c: shade(over(WHITE, SLATE, Math.max(smooth(-0.75, -0.45, Math.sin(a) + 0.1 * fine(p, 20)), smooth(0.5, 0.7, t))), 0.5 + 0.5 * fine(p, 60)), h: smooth(1, 0.7, t) }), { n: 50, m: 40 });
        const T = tail(m, { n: 12, at: [0, 0.4, -0.4], slope: -0.42, long: (q) => 0.5 - 0.005 * q, wide: 0.075, lead: 0.5, wear: (i, q) => ({ kind: Math.abs(q) > 4.6 ? 7 : 3, color: over(DARK, SLATE, 0.2), tone: 0.3 }) });
        const hip = [0.09, 0.38, -0.05], foot = [0.1, 0.02, 0], leg = [0.22, 0.28], toes = [{ turn: 0, long: 0.15 }, { turn: 25, long: 0.118 }, { turn: -25, long: 0.118 }, { turn: 4, long: 0.1, back: true }];
        const thighs = legs(m, { hip, foot, leg, toes, thick: 0.0098, thigh: [[0, 0.06], [0.3, 0.058], [0.6, 0.038], [0.85, 0.02], [1, 0.014]], down: (t, a, p) => ({ c: shade(over(over(BRICK, SLATE, 0.35 + 0.65 * smooth(0.1, 0.5, t)), [0.12, 0.118, 0.115], smooth(0.4, 0.8, t)), 0.5 + 0.5 * fine(p, 40)), h: 0.75 * smooth(0.97, 0.75, t) }), color: [0.115, 0.07, 0.045], dark: [0.05, 0.03, 0.02] });
        const coat = (t, up, p, c) => {
            const near = Math.hypot(p[1] - E[0], p[2] - E[1]), side = Math.abs(p[0]) > 0.03; if ((side && near < 0.0185) || t < 0.004) return null;
            if (p[2] > 0.306) return { long: 0.02, wide: 0.34, rise: 0.0014, sink: 0.0006, kind: 0, tone: 0.2, soft: 0.3 }; // (bristles about its bill)
            if (side && near < 0.042) return { long: 0.017, wide: 0.5, rise: 0.0012, sink: 0.0006, kind: 6, soft: 0.3 }; // (the ring about its eye)
            const head = smooth(0.6, 0.76, t), low = smooth(0.1, -0.7, up), throat = smooth(0.79, 0.83, p[1] + 0.7 * (p[2] - 0.275)) * smooth(-0.3, -0.5, up) * smooth(0.97, 0.94, t) > 0.5, long = mix(mix(0.082, 0.115, low * smooth(0.65, 0.4, t)), 0.03, head);
            return { long, wide: mix(0.52, 0.42, head), rise: mix(0.1, 0.08, head) * long, sink: 0.05 * long, tip: 0.6, tone: 0.5, kind: 0, soft: mix(mix(0.6, 1, low), 0.55, head), ...(throat ? { kind: 1, color: HEAD, tone: 0.95 } : {}) };
        };
        return finish(m, skin, { y: 0.52, z: -0.14, fov: 10.5, rough: 0.75, dye: PLAIN }, { hip, foot, leg, toes, bill: [0, 0.026, 0.243], folds: { throat: [[0, 0.875, 0.303], [0, 0.69, 0.305]], nape: [[0, 0.975, 0.175], [0, 0.8, 0.02]] }, lids: [1.0, 0], tail: T, wing: { at: [0.13, 0.75, 0.13], shutAt: [0.22, 0.685, 0.1], arm: [0.17, 0.21, 0.17], lie: [78, 34, 2], pads: [], feathers: F } }, {
            wears: { name: 'robin', body: coat, fluff: 1.05 /* (ruffled all the way its feathers ride out over each other, not up like slats with its skin between) */, pieces: [...thighs.map((q) => [q, (t) => (t < 0.93 ? { long: mix(0.06, 0.035, t), wide: 0.45, rise: 0.004, sink: 0.002, soft: 1 } : null)]), [rump, (t) => (t < 0.85 ? { long: 0.09, wide: 0.5, rise: 0.006, tone: 0.5, soft: 0.6 } : null)]] }, over: 0.004, much: 0.032, share: (t) => mix(1, 0.2, smooth(0.6, 0.8, t)) * smooth(0, 0.12, t),
        });
    },
};
