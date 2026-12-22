// A thorny devil, five times as large as life (a metre from its nose to its tail's end), standing on y = 0, going +z.
// Broad and low, its legs out to its sides, its head small and blunt; on its neck a knob with two thorns, which it shows for a head
// when it hides its own. Its bones are named as lib/rig.js and lib/crawl.js have them.
import { V, clamp, drawn, smooth } from '../../bodies/vec.js';
import { evened, neighbours, normalsOf, taubin } from '../../bodies/hide.js';
import { making } from '../../bodies/plain.js';
import { hangOf } from '../../lib/rig.js';

export const TAILS = 6, TAIL = [[0, 0.172, -0.290], [0, 0.166, -0.660]];
const tailAt = (u) => V.mix(TAIL[0], TAIL[1], u);
export const EYE = { at: [0.0435, 0.2140, 0.3020], way: V.unit([0.92, 0.20, 0.34]), r: 0.0140 };
/** Its legs on its left: hip, knee, ankle. */
export const LEG = { hind: [[0.066, 0.168, -0.200], [0.178, 0.192, -0.138], [0.222, 0.040, -0.212]], fore: [[0.082, 0.174, 0.128], [0.190, 0.186, 0.076], [0.226, 0.040, 0.142]] };
/** Its toes, from its ankle: which way each goes, and how long. */
export const TOES = { hind: [[-0.35, 0.034], [0.15, 0.046], [0.62, 0.050], [1.10, 0.044], [1.65, 0.032]], fore: [[-0.75, 0.032], [-0.28, 0.042], [0.18, 0.046], [0.66, 0.042], [1.20, 0.032]] };
export const toe = (end, s, k, u) => { const [a, l] = TOES[end][k], f = LEG[end][2]; return [s * (f[0] + Math.sin(a) * (0.014 + l * u)), 0.0135 - 0.0035 * u, f[2] + Math.cos(a) * (0.014 + l * u)]; };

export const BONES = [['pelvis', [0, 0.180, -0.200]], ['loin', [0, 0.185, -0.070]], ['chest', [0, 0.182, 0.060]], ['neck0', [0, 0.186, 0.175]], ['head', [0, 0.190, 0.232]], ['lid+', EYE.at], ['lid-', [-EYE.at[0], EYE.at[1], EYE.at[2]]]];
for (let i = 0; i < TAILS; i++) BONES.push([i ? `tail${i}` : 'tail', tailAt(i / TAILS)]);
for (const [l, [end, s]] of [['hind', 1], ['fore', 1], ['hind', -1], ['fore', -1]].entries()) for (let k = 0; k < 3; k++) BONES.push([`leg${l}.${k}`, [LEG[end][k][0] * s, LEG[end][k][1], LEG[end][k][2]]]);
export const NAMES = BONES.map(([n]) => n), AT = BONES.map(([, a]) => a),OF = Object.fromEntries(NAMES.map((n, i) => [n, i])), UP = hangOf(BONES);

/** Its trunk, from its tail's root to its neck: [z, its back, its belly, half its width]. */
export const TRUNK = drawn([[-0.310, 0.204, 0.138, 0.036], [-0.240, 0.236, 0.108, 0.070], [-0.160, 0.264, 0.086, 0.114], [-0.050, 0.278, 0.074, 0.146], [0.050, 0.271, 0.078, 0.140], [0.130, 0.252, 0.098, 0.104], [0.190, 0.236, 0.128, 0.064], [0.235, 0.232, 0.146, 0.048]], 28);

function parts() {
    const L = [], put = (bone, a, b, ra, rb, more = {}) => L.push({ a, b, ra, rb, bone: OF[bone], ...more }), both = (bone, a, b, ra, rb, more) => { for (const s of [1, -1]) put(typeof bone === 'string' ? bone : bone[s > 0 ? 0 : 1], [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], ra, rb, more); };
    const r = ([, t, b]) => (t - b) / 2, mid = ([z, t, b]) => [0, (t + b) / 2, z], trunk = (z) => (z < -0.135 ? 'pelvis' : z < 0 ? 'loin' : z < 0.150 ? 'chest' : 'neck0');
    for (let i = 0; i + 1 < TRUNK.length; i++) { const a = TRUNK[i], b = TRUNK[i + 1]; put(trunk((a[0] + b[0]) / 2), mid(a), mid(b), r(a), r(b), { flat: a[3] / r(a), flatb: b[3] / r(b), melt: 0.022, run: 1 }); }
    // The knob on its neck, that it shows for a head.
    put('neck0', [0, 0.246, 0.140], [0, 0.272, 0.178], 0.034, 0.031, { flat: 1.20, melt: 0.016 });
    // Its head: short, blunt, square across its brows.
    put('head', [0, 0.190, 0.232], [0, 0.196, 0.300], 0.046, 0.041, { flat: 1.10, flatb: 1.12, square: 0.25, melt: 0.016 });
    put('head', [0, 0.196, 0.300], [0, 0.187, 0.366], 0.041, 0.0215, { flat: 1.12, flatb: 1.35, square: 0.30, melt: 0.012 });
    put('head', [0, 0.166, 0.240], [0, 0.170, 0.352], 0.030, 0.017, { flat: 1.25, flatb: 1.45, melt: 0.012 });
    both('head', [0.026, 0.232, 0.262], [0.029, 0.229, 0.318], 0.0165, 0.0115, { melt: 0.010 });
    both('head', [EYE.at[0] - 0.004, EYE.at[1], EYE.at[2]], [EYE.at[0] - 0.001, EYE.at[1], EYE.at[2]], EYE.r + 0.0035, EYE.r + 0.0025, { melt: 0.006 });
    both('head', V.add(EYE.at, V.mul(EYE.way, 0.010)), V.add(EYE.at, V.mul(EYE.way, 0.030)), EYE.r * 0.78, EYE.r * 1.25, { cut: true, melt: 0.004 });
    // Its legs, thick for their length; its toes short.
    for (const [end, a, b] of [['hind', 0, 2], ['fore', 1, 3]]) { const [h, k, f] = LEG[end], n = (i) => [`leg${a}.${i}`, `leg${b}.${i}`], hind = end === 'hind' ? 1 : 0;
        both(n(0), h, k, 0.040 + 0.004 * hind, 0.0265, { mid: 0.038 + 0.004 * hind, melt: 0.020 });
        both(n(1), k, V.mix(k, f, 0.92), 0.0265, 0.0185, { mid: 0.0275, melt: 0.012 });
        both(n(2), V.mix(k, f, 0.94), [f[0], 0.020, f[2] + 0.006], 0.0185, 0.0185, { flat: 1.15, melt: 0.010 });
        for (let q = 0; q < 5; q++) both(n(2), toe(end, 1, q, -0.25), toe(end, 1, q, 0.95), 0.0110, 0.0078, { melt: 0.004, run: 30 + q + 10 * hind }); }
    for (let i = 0; i < TAILS; i++) { const w = (u) => 0.010 + 0.027 * Math.pow(1 - u, 0.9); put(i ? `tail${i}` : 'tail', tailAt(i / TAILS), tailAt((i + 1) / TAILS), w(i / TAILS), w((i + 1) / TAILS), { flat: 1.08, melt: 0.018, run: 3 }); }
    return L;
}

/** Its plain skin: { P, N, I, W, B }. */
export function skinOf(cell = 0.0050) {
    const made = bro.creature.flesh(parts(), { cell, melt: 0.010, share: 0.034, parents: UP }), P = Float32Array.from(made.positions), I = Uint32Array.from(made.indices), near = neighbours(I, P.length / 3), fine = (0.005 / cell) ** 2, name = (v) => NAMES[made.bones[4 * v]];
    taubin(P, near, (v) => (/\.2$/.test(name(v)) ? 0.4 : 1), Math.round(8 * fine));
    const { W, B } = evened(made.weights, made.bones, NAMES.length, near, (v) => { const k = name(v); return Math.round(fine * (k === 'head' ? 6 + 40 * smooth(0.27, 0.22, P[3 * v + 2]) : /\.2$/.test(k) ? 5 : k.startsWith('leg') ? 16 : k.startsWith('tail') ? 26 : 46)); });
    return { P, N: normalsOf(P, I), I, W, B };
}
export const make = making({ names: NAMES, at: BONES.map(([, a]) => a), up: UP, skinOf, parts });
export const tailRound = (z) => 0.010 + 0.027 * Math.pow(1 - clamp((z - TAIL[0][2]) / (TAIL[1][2] - TAIL[0][2])), 0.9);
