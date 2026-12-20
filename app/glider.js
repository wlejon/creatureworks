// The glider: an invented beast of sea cliffs, as heavy as a bear, built to its pictures (draw/glider_e, _front, _above). Life size.
// High at the shoulder, low at the rump; a long flat head, wide as a shovel, its eyes out on its sides; thick short legs and clawed
// feet; a heavy tail, deep and narrow. Its third pair of limbs, its arms, are bones here and no more: they and the skin they
// spread are made apart (wing.js) and come out from under its mane.
import { frameOf } from "/lib/nature/beast.js";
const tail = [[0, 0.8, -0.74], [0, 0.72, -0.94], [0, 0.63, -1.14], [0, 0.55, -1.34]], END = [0, 0.49, -1.56];
/** Its left arm, spread: shoulder, elbow, wrist, the knuckle of its long finger, and that finger's tip. */
export const ARM = [[0.17, 1.2, 0.2], [0.78, 1.3, 0.02], [1.62, 1.3, 0.36], [2.45, 1.27, 0.1], [3.1, 1.22, -0.3]];
export const GLIDER = frameOf({
    spine: [
        ['pelvis', [0, 0.82, -0.46], -1], ['loin', [0, 0.92, -0.14], 0], ['chest', [0, 1.0, 0.16], 1],
        ['neck0', [0, 1.08, 0.5], 2], ['neck1', [0, 1.13, 0.68], 3], ['head', [0, 1.15, 0.86], 4],
        ...tail.map((at, i) => [`tail${i || ''}`, at, i ? 5 + i : 0]),
        ...[['+', 1], ['-', -1]].flatMap(([k, s], j) => ['arm', 'elbow', 'wrist', 'finger'].map((n, i) => [`${n}${k}`, [ARM[i][0] * s, ARM[i][1], ARM[i][2]], i ? 9 + 4 * j + i : 2])),
    ],
    fore: [[0.2, 0.88, 0.42], [0.25, 0.5, 0.3], [0.235, 0.14, 0.37], [0.235, 0.055, 0.42], [0.235, 0, 0.56]],
    hind: [[0.17, 0.74, -0.46], [0.24, 0.43, -0.26], [0.215, 0.14, -0.53], [0.215, 0.055, -0.46], [0.215, 0, -0.32]],
    neck: {},
});
export function gliderParts() {
    const p = [], of = GLIDER.of, add = (bone, a, b, ra, rb, more = {}) => p.push({ bone: of[bone], a, b, ra, rb, melt: 0.035, ...more });
    // Its trunk and neck: [z, top, bottom, half width].
    const S = [[-0.8, 0.9, 0.62, 0.1], [-0.66, 1.03, 0.55, 0.19], [-0.46, 1.12, 0.5, 0.245], [-0.16, 1.2, 0.5, 0.275], [0.12, 1.31, 0.52, 0.29], [0.36, 1.37, 0.62, 0.275], [0.56, 1.34, 0.78, 0.225], [0.74, 1.28, 0.91, 0.185], [0.9, 1.24, 0.99, 0.165]];
    // (Drawn out into many, through a smooth curve: few and straight, each join is a ring round it.)
    const rows = S.splice(0), N = 30;
    for (let k = 0; k <= N; k++) {
        const f = k / N * (rows.length - 1), i = Math.min(rows.length - 2, Math.floor(f)), t = f - i, [a, b, c, d] = [-1, 0, 1, 2].map((e) => rows[Math.max(0, Math.min(rows.length - 1, i + e))]);
        S.push(b.map((v, j) => v + 0.5 * t * (c[j] - a[j] + t * (2 * a[j] - 5 * v + 4 * c[j] - d[j] + t * (3 * (v - c[j]) + d[j] - a[j])))));
    }
    for (let i = 0; i + 1 < S.length; i++) {
        const at = ([z, t, b]) => [0, (t + b) / 2, z], r = ([, t, b]) => (t - b) / 2, z = (S[i][0] + S[i + 1][0]) / 2;
        add(z < -0.3 ? 'pelvis' : z < 0.0 ? 'loin' : z < 0.45 ? 'chest' : z < 0.62 ? 'neck0' : 'neck1', at(S[i]), at(S[i + 1]), r(S[i]), r(S[i + 1]), { flat: (S[i][3] / r(S[i]) + S[i + 1][3] / r(S[i + 1])) / 2, melt: 0.012 });
    }
    // Its head: low and broad, widest behind the eyes, its muzzle a blunt shovel; its lower jaw a shade shorter and narrower.
    add('head', [0, 1.14, 0.9], [0, 1.145, 1.08], 0.12, 0.118, { flat: 1.72 });
    add('head', [0, 1.145, 1.08], [0, 1.115, 1.32], 0.114, 0.076, { flat: 1.9 });
    add('head', [0, 1.115, 1.32], [0, 1.095, 1.49], 0.076, 0.05, { flat: 2.2, up: 0.9 });
    add('head', [0, 1.045, 0.94], [0, 1.03, 1.18], 0.09, 0.056, { flat: 2.0, melt: 0.02 });
    add('head', [0, 1.03, 1.18], [0, 1.035, 1.45], 0.056, 0.034, { flat: 2.6, melt: 0.01 });
    [...tail, END].slice(0, -1).forEach((a, i) => add(`tail${i || ''}`, i ? a : [0, 0.78, -0.66], tail[i + 1] ?? END, [0.135, 0.105, 0.08, 0.056][i], [0.105, 0.08, 0.056, 0.025][i], { flat: [0.8, 0.7, 0.6, 0.5][i], melt: i ? 0.006 : 0.035 }));
    for (const [s, l] of [[1, 0], [-1, 2]]) {
        const m = (x, y, z) => [s * x, y, z], F = GLIDER.legs[l + 1].at, H = GLIDER.legs[l].at, f = (i) => `leg${l + 1}.${i}`, h = (i) => `leg${l}.${i}`;
        add('head', m(0.13, 1.09, 0.96), m(0.165, 1.085, 1.05), 0.08, 0.06);                      // the hinge of its jaw
        add('head', m(0.14, 1.19, 1.08), m(0.135, 1.175, 1.2), 0.05, 0.03, { melt: 0.03 });       // the ridge over its eye
        add('chest', m(0.14, 1.2, 0.16), m(0.2, 1.06, 0.3), 0.12, 0.13, { flat: 0.8 });           // what moves its arm
        add('chest', m(0.15, 1.08, 0.34), F[0], 0.15, 0.15, { flat: 0.8 });                       // shoulder blade
        add(f(0), F[0], F[1], 0.145, 0.1, { flat: 0.85 }); add(f(1), F[1], F[2], 0.098, 0.058, { mid: 0.094 }); add(f(2), F[2], F[3], 0.06, 0.058, { melt: 0.02 });
        add('pelvis', m(0.1, 0.9, -0.5), H[0], 0.14, 0.17, { flat: 0.8 });                        // haunch
        add(h(0), H[0], H[1], 0.175, 0.102, { flat: 0.8 }); add(h(1), H[1], H[2], 0.1, 0.052, { mid: 0.088 }); add(h(2), H[2], H[3], 0.055, 0.056, { melt: 0.02 });
        // (Four toes, spread, knuckled, each with a hooked claw.)
        for (const [n, A, long] of [[f(3), F, 1], [h(3), H, 0.92]]) for (const [i, d] of [-1.5, -0.5, 0.5, 1.5].entries()) {
            const a = 0.24 * d + 0.06 * s, r = (1 - 0.06 * Math.abs(d)) * long, at = (u, y) => [A[3][0] + 0.022 * d + u * r * Math.sin(a), y, A[3][2] + u * r * Math.cos(a)];
            add(n, at(0, 0.052), at(0.075, 0.058), 0.04, 0.031, { melt: 0.014 }); add(n, at(0.075, 0.058), at(0.145, 0.024), 0.031, 0.022, { melt: 0.006 });
        }
    }
    return p;
}
/** Where its eyes are, its claws' roots and ways: for what is put on it. */
export const EYE = { at: [0.183, 1.16, 1.15], r: 0.032 };
export const gliderOpts = {
    melt: 0.016, share: 0.055,
    more: ({ ball, sheet, vertex }) => {
        for (const s of [-1, 1]) ball([EYE.at[0] * s, EYE.at[1], EYE.at[2]], [EYE.r, EYE.r, EYE.r], [0, 0, 0]);
        // Its claws: hooked cones, dark, pale at their tips.
        for (const leg of GLIDER.legs) {
            const A = leg.at, s = leg.side, long = leg.fore ? 1 : 0.92, bone = leg.bone + 3;
            for (const d of [-1.5, -0.5, 0.5, 1.5]) {
                const a = 0.24 * d + 0.06 * s, r = (1 - 0.06 * Math.abs(d)) * long, way = [Math.sin(a), 0, Math.cos(a)], side = [way[2], 0, -way[0]], root = [A[3][0] + 0.022 * d + 0.142 * r * way[0], 0.03, A[3][2] + 0.142 * r * way[2]], U = 10, V = 10;
                sheet(Array.from({ length: U + 1 }, (_, j) => Array.from({ length: V + 1 }, (_, i) => {
                    const u = j / U, v = i / V * 2 * Math.PI, w = 0.0135 * (1 - u) ** 0.7 + 0.0004, out = 0.062 * u, y = 0.006 * Math.sin(Math.PI * u) - 0.026 * u * u, n = [side[0] * Math.cos(v), Math.sin(v), side[2] * Math.cos(v)];
                    return vertex(root.map((x, k) => x + way[k] * out + (k === 1 ? y : 0) + n[k] * w * (k === 1 ? 1.25 : 0.8)), n, [0.02 + 0.2 * u * u, 0.017 + 0.17 * u * u, 0.015 + 0.13 * u * u], 0, bone);
                })));
            }
        }
    },
};
