// Lull's way over the water, worked out whole: bake() -> its bones and its veils, 60 a second.
// Its body goes where its nose has been, a slow wave running down it. Its veils are not posed: they are chains (motion/chains.js) dragged through the air by
// what they are rooted in, and what they do comes of where it goes.
import { V, clamp, facing, keys, smooth, turn } from '../../bodies/vec.js';
import { chains } from '../../motion/chains.js';
import { wayThrough } from '../../motion/ways.js';
import { AT, HEAD, LINK, LONG as BODY, VEILS, girth } from './body.js';
export const LONG = 25, RATE = 60, BEAT = 0.40;     // (BEAT: its strokes a second)
/** What its act is worked out from: when one of them changes it is worked out again. */
export const FROM = ['creatures/lull/motion.js', 'creatures/lull/body.js', 'motion/chains.js', 'motion/ways.js', 'bodies/vec.js'];
/** Where it drinks; where it is seen from; the star it drinks, straight up out of the water there; when each swallow goes. */
export const DRINK = [-1.30, 0, 0.10], SEEN = [0.42, 1.30, 3.88], STAR = V.unit([DRINK[0] - SEEN[0], SEEN[1], DRINK[2] - SEEN[2]]), GULPS = [9.35, 10.15, 10.95], RINGS = [[DRINK[0], DRINK[2], 8.75, 1], [DRINK[0], DRINK[2], 10.2, 0.45], [DRINK[0], DRINK[2], 11.75, 0.9]];
/** For what is heard of it (sound/touched.js): under it is water; one stands where it is seen from as it goes up; a still lake, with hills about it. */
export const MADE = () => 'water', EAR = SEEN, PLACE = { around: [['wind', 26, -0.3], ['waves', 24, 0.3]], space: { gone: 0.3, about: 0.03, far: [[1.3, 0.020], [2.1, 0.014]] } };

// ── Its way: a line in the air, by length ────────────────────────────────────
const far = (d) => V.add(SEEN, V.mul(STAR, d)), WAY = wayThrough([[-3.0, 1.6, -22], [-1.9, 1.30, -16], [-1.6, 1.00, -11], [-2.6, 0.72, -7.2], [-4.2, 0.60, -4.4], [-4.75, 0.66, -2.1], [-3.95, 0.72, -0.35], [-2.75, 0.55, 0.22], [-1.86, 0.24, 0.24], [DRINK[0], 0.020, DRINK[2]], [-0.72, 0.22, -0.16], [0.02, 0.62, -0.85], [0.18, 0.95, -1.95], [-0.70, 1.08, -2.75], [-2.05, 1.18, -2.55], [-2.95, 1.32, -1.50], [-2.55, 1.56, -0.25], [-1.25, 1.88, 0.15], [-0.25, 2.30, -0.75], [-0.75, 2.95, -2.05], far(8.6), far(13), far(20), far(32), far(52), far(80)]);
const on = WAY.at, SD = WAY.to(9), END = WAY.long;
/** How far along it its nose is. It comes in slow strokes, glides, all but stops to drink, and goes as if it weighed less. */
const along = keys([-6, SD - 15.5], [0, SD - 9.6], [4.6, SD - 3.6], [7.2, SD - 0.62], [8.7, SD - 0.004], [11.6, SD + 0.012], [12.6, SD + 0.55], [15.0, SD + 3.1], [18.2, SD + 7.6], [20.8, SD + 14], [LONG, END - 1]);
/** How wide it holds its veils: widest as the light goes through it. */
export const flare = keys([-6, 0], [6.6, 0], [8.4, 0.30], [11.2, 0.25], [12.4, 1], [16.0, 0.8], [18.5, 0]), stroke = keys([-6, 1], [6.2, 0.9], [7.8, 0.25], [11.4, 0.2], [12.6, 1.2], [LONG, 1]);

/** Where that way is for what follows `s` behind its nose: its neck goes where its nose went, and the rest cuts the corners, more and more toward its tail, for a body is not a thread through a hole. */
const ROUND = [[-1, 0.10], [-0.6, 0.20], [-0.2, 0.20], [0.2, 0.20], [0.6, 0.20], [1, 0.10]], after = (d, s) => { const wide = 0.30 * smooth(0.35, 1.5, s); if (wide < 1e-4) return on(d); let p = [0, 0, 0]; for (const [k, w] of ROUND) p = V.add(p, V.mul(on(d + k * wide), w)); return p; };

/** Its body at t: a place and a turn for its head and each link. */
export function body(t) {
    const S = along(t), calm = 0.35 + 0.65 * stroke(t), at = (s) => { const c = after(S - s, s), a = after(S - s + 0.05, s), b = after(S - s - 0.05, s), d = V.unit(V.sub(a, b)), side = V.unit(V.cross([0, 1, 0], d)), w = 2 * Math.PI * (BEAT * t - s / 1.55), big = calm * (0.004 + 0.085 * smooth(0.25, 2.2, s) ** 1.2); const p = V.add(V.add(c, V.mul(side, big * Math.sin(w))), [0, 0.45 * big * Math.sin(w + 1.1) + 0.006 * Math.sin(1.3 * t), 0]);
        // (No part of it goes into the water: it is carried over by as much as it is thick.)
        const keep = 0.015 + 1.15 * girth(s)[0] * smooth(0.02, 0.5, s) + 0.10 * smooth(0.1, 0.6, s) * (1 - smooth(1.2, 2.2, s)), over = p[1] - keep, k = 0.03; p[1] = s < 0.02 ? Math.max(p[1], 0.004) : keep + (over > 0.2 ? over : k * Math.log(1 + Math.exp(clamp(over / k, -30, 30)))) * 1; return p; };
    const lean = (s) => { const a = on(S - s + 0.40), b = on(S - s), c = on(S - s - 0.40); return V.mul(V.add(V.sub(a, V.mul(b, 2)), c), 1 / 0.16); }, turned = (p, q, s) => facing(V.sub(p, q), V.unit(V.add([0, 1, 0], V.mul(lean(s), 0.42))));
    const P = [], R = [], nose = at(0), nape = at(HEAD), H = turned(nose, nape, 0.12); P.push(V.add(nape, V.mul(V.unit(V.sub(nose, nape)), HEAD - 0.17))); R.push(H);
    for (let i = 0; i < LINK.length; i++) { const s = LINK[i], h = 0.03, to = at(s); P.push(i ? V.add(P[i], V.mul(V.unit(V.sub(to, P[i])), LINK[i] - LINK[i - 1])) : to); R.push(turned(at(s - h), at(Math.min(BODY + 0.05, s + h)), s)); } return { P, R };
}
const holdOf = ({ P, R }, s) => { if (s < HEAD) return { p: V.add(P[0], turn(R[0], [0, 0, 0.17 - s])), r: R[0] }; const f = (s - HEAD) / (BODY - HEAD) * (LINK.length - 1), i = Math.min(LINK.length - 2, Math.floor(f)), u = f - i; return { p: V.mix(P[1 + i], P[2 + i], u), r: u < 0.5 ? R[1 + i] : R[2 + i] }; };

/** How ray i of a veil is held at t, its body being b. Its breast veils are swum with: down and up, their hind rays late; the others lean a little side to side as its wave goes by. */
function holds(veil, i, t, b) {
    const g = veil.rays[i], h = holdOf(b, g.s), u = veil.R > 1 ? i / (veil.R - 1) : 0, open = flare(t), w = 2 * Math.PI * BEAT * t, held = { root: V.add(h.p, turn(h.r, g.root)), turn: h.r };
    if (veil.feeler) { const lie = g.back + 0.10 * Math.sin(1.7 * t + veil.side) + 0.35 * smooth(6.8, 8.3, t) * (1 - smooth(11.6, 12.4, t)); return { ...held, out: g.out, back: (y) => lie + 1.35 * y * y }; }
    const folds = veil.side ? 0.85 * (1 - 0.45 * u) * smooth(6.9, 8.3, t) * (1 - smooth(11.3, 12.5, t)) : 0, lie = g.back * (1 - (veil.side ? 0.10 : 0.42) * open) + folds, a = veil.side ? 0.22 + 0.55 * open + 0.46 * stroke(t) * Math.sin(w - 1.3 * u) : 0.22 * Math.sin(w - 5.5 * u + 0.8);
    return { ...held, out: veil.side ? [veil.side * Math.cos(a), Math.sin(a), 0] : [Math.sin(a), Math.cos(a) * g.out[1], 0], back: (y) => lie + 0.30 * y };
}

export function bake() {
    const N = LONG * RATE + 1, B = AT.length, all = new Float32Array(16 * B * N), STEPS = 2, nose = new Float32Array(3 * N), chest = new Float32Array(3 * N), judge = { deepest: 1, stretched: 0 }; let b, open = 0;
    const { veils, step } = chains(VEILS, { dt: 1 / (RATE * STEPS), floor: 0.010, steady: 0.9, aim: (veil, i, t) => holds(veil, i, t, b),
        stiff: (veil, y) => (veil.feeler ? 0.30 * (1 - y) ** 1.2 + 0.03 : 0.42 * (1 - y) ** 3 + 0.0035 + 0.016 * open * (1 - y)),
        wind: (p, e, y, t) => [0.35 * y * Math.sin(1.9 * p[e + 1] + 1.1 * t + 2 * p[e + 2]), 0.35 * y * (Math.sin(1.4 * p[e] + 0.8 * t) - 0.55), 0.35 * y * Math.sin(1.7 * p[e] + 1.3 * t)] });
    const go = (t, first) => { b = body(t); open = flare(t); step(t, first); }, films = veils.map((v) => new Float32Array(v.p.length * N));
    for (let k = 0; k < 4 * RATE * STEPS; k++) go(-4 + k / (RATE * STEPS), k === 0);
    for (let f = 0; f < N; f++) { for (let s = 0; s < STEPS; s++) go((f - 1 + (s + 1) / STEPS) / RATE, false);
        for (let i = 0; i < B; i++) { const m = b.R[i], d = V.sub(b.P[i], turn(m, AT[i])), o = 16 * (B * f + i); for (let a = 0; a < 3; a++) { all[o + 4 * a] = m[a]; all[o + 4 * a + 1] = m[3 + a]; all[o + 4 * a + 2] = m[6 + a]; all[o + 12 + a] = d[a]; } all[o + 15] = 1; if (i > 1) judge.deepest = Math.min(judge.deepest, b.P[i][1] - girth(LINK[i - 1])[0]); if (i > 1) { const gap = V.len(V.sub(b.P[i], b.P[i - 1])) / (LINK[1] - LINK[0]); judge.stretched = Math.max(judge.stretched, Math.abs(gap - 1)); } }
        nose.set(V.add(b.P[0], turn(b.R[0], [0, 0, 0.17])), 3 * f); chest.set(b.P[9], 3 * f); veils.forEach((v, i) => films[i].set(v.p, v.p.length * f)); }
    return { count: N, bones: B, all, nose, chest, veils: veils.map(({ name, R, K, feeler, side, rays }, i) => ({ name, R, K, film: films[i], feeler, side, rays })), judge };
}
