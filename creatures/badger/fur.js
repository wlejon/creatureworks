// Where its coat grows and how thick: groom.js's say over its skin, bare on its nose, its soles, in its mouth and round its
// eyes; and the hairs of its lids and ears, put by hand. bodies/pelt.js makes the strands of it.
import { V, clamp, smooth } from '../../bodies/vec.js';
import { pelt, skinUnder } from '../../bodies/pelt.js';
import { EYE, NAMES, OF } from './body.js';
import { NOSE, earAt, earWay, lidAt } from './head.js';
import { BLACK, BROWN, CREAM, WHITE, groom, inMouth } from './groom.js';

/** skin: skinOf()'s -> its strands */
export const strands = (skin, { hairs = 1, seed = 7 } = {}) => pelt(skin, (p, n, bone, rnd) => {
    // How many to a square millimetre: most on its face, where they are short.
    const [, y, z] = p, name = NAMES[bone], many = 0.92 + 3.4 * smooth(0.235, 0.320, z) + 2.2 * smooth(0.330, 0.365, z) + (name.startsWith('leg') ? 2.4 * smooth(0.13, 0.08, y) : 0);
    if (Math.hypot(p[0] / 0.0122, (y - NOSE[1]) / 0.0088, (z - NOSE[2]) / 0.0132) < 1 || (z > 0.29 && inMouth(p, n, name) > 0.3) || (y < 0.006 && n[1] < -0.6) || Math.hypot(Math.abs(p[0]) - EYE.at[0], y - EYE.at[1], z - EYE.at[2]) < 1.20 * EYE.r) return { many };
    return { ...groom(p, n, name, 2 * rnd() - 1), many };
}, { hairs, seed, more: (rnd) => [...lids(rnd, hairs), ...ears(rnd, hairs)] });
/** On its lids, black and short. */
function lids(rnd, hairs) {
    const out = []; for (const s of [1, -1]) for (let h = 0; h < 2600 * hairs; h++) { const up = rnd() < 0.55, f = 1.96 * (rnd() - 0.5), t = 0.10 + 0.75 * rnd(), p = lidAt(s, up, f, t), at = [EYE.at[0] * s, EYE.at[1], EYE.at[2]], n = V.unit(V.sub(p, at)), away = V.unit(V.sub(lidAt(s, up, f, t + 0.05), p)); out.push({ p, n, bone: OF[`lid${s > 0 ? 'L' : 'R'}${up ? 'U' : 'D'}`], long: 0.0018 + 0.0024 * t, way: V.add(away, [0.3 * (rnd() - 0.5), 0.3 * (rnd() - 0.5), -0.35]), lift: 0.24, root: BLACK, tip: BLACK, wide: 0.30, draw: 0.1, mess: 0.4, under: 0 }); }
    return out;
}
/** On its ears: black behind and at their feet, a white rim, a dusky thin fringe inside. */
function ears(rnd, hairs) {
    const all = []; for (const s of [1, -1]) { const f = earAt(s), bone = s > 0 ? OF.earL : OF.earR; for (let h = 0; h < 11000 * hairs; h++) {
        const kind = rnd(), rim = kind < 0.42, inside = !rim && kind < 0.62, u = rim ? 0.30 + 0.698 * rnd() ** 0.6 : 0.98 * rnd(), v = rim ? (rnd() < 0.5 ? -1 : 1) * (1 - 0.34 * rnd() ** 1.6) : 2 * rnd() - 1, n0 = earWay(s, u, v), up = V.unit(V.sub(f(Math.min(1, u + 0.04), v), f(Math.max(0, u - 0.02), v))), out = V.unit(V.sub(f(u, v), f(u, 0.6 * v))), n = rim ? V.unit(V.add(V.add(V.mul(out, 0.9), V.mul(up, 0.9 * smooth(0.55, 0.95, u))), V.mul(n0, 2.6 * (rnd() - 0.5)))) : inside ? n0 : V.mul(n0, -1), own = rnd(), white = rim ? smooth(0.42, 0.66, u) * (own < 0.22 ? 0.25 : 0.62 + 0.38 * own) : smooth(0.74, 0.97, u) * 0.7 * own, tip = V.mix(BLACK, V.mix(WHITE, CREAM, 0.5 * rnd()), white);    // (its rim: white hairs with some dusky ones among them, of every length: no wire)
        all.push({ p: V.add(f(u, v), V.mul(n, 0.0010)), n, bone, long: rim ? 0.0035 + 0.0085 * rnd() ** 1.7 : (inside ? 0.0075 : 0.0068) * (0.7 + 0.6 * rnd()), way: V.add(up, V.mul(out, rim ? 0.9 * rnd() - 0.1 : inside ? -0.5 : 0.1)), lift: rim ? 0.20 + 0.35 * rnd() : 0.24, tip: inside ? V.mix(BROWN, CREAM, 0.4 * rnd()) : tip, root: V.mul(tip, 0.75), wide: 0.36, draw: 0.25, mess: 0.5, under: 0 }); } }
    return all;
}
/** What colour its skin is, seen only between the hairs, in its mouth and on its soles. */
export function skinColours({ P, N, B }) {
    const n = P.length / 3, C = new Float32Array(4 * n), PAD = [0.040, 0.030, 0.027], GUM = [0.20, 0.070, 0.062];
    for (let v = 0; v < n; v++) { const p = [P[3 * v], P[3 * v + 1], P[3 * v + 2]], q = [N[3 * v], N[3 * v + 1], N[3 * v + 2]], name = NAMES[B[4 * v]], inside = inMouth(p, q, name); let c = skinUnder(groom(p, q, name)); c = V.mix(c, PAD, smooth(0.0, 0.08, inside)); c = V.mix(c, GUM, smooth(0.35, 0.95, inside)); c = V.mix(c, [0.010, 0.008, 0.008], smooth(0.0165, 0.0130, V.len(V.sub(p, NOSE)))); c = V.mix(c, [0.014, 0.011, 0.010], smooth(0.0215, 0.0150, Math.hypot(Math.abs(p[0]) - EYE.at[0], p[1] - EYE.at[1], p[2] - EYE.at[2]))); c = V.mix(c, PAD, smooth(-0.4, -0.7, q[1]) * smooth(0.014, 0.008, p[1])); for (let e = 0; e < 3; e++) C[4 * v + e] = c[e]; C[4 * v + 3] = 1; }
    return C;
}
void clamp;
