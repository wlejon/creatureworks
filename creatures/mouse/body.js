// A wood mouse, built to its pictures (draw/mouse_c_*.png) at 1.5 m from nose to rump (it is 9 cm): an egg
// of a body on folded legs, long hind feet, big thin ears, its tail as long as itself, of seven bones.
import { frameOf } from "/lib/nature/beast.js";
import { horn } from "../../bodies/measured.js";
import { nose } from "../../bodies/nose.js";
import { pinna } from "../../bodies/pinna.js";
import { skinned, GREY } from "../../bodies/body.js";
import { freed } from "../../bodies/parted.js";
const tail = Array.from({ length: 7 }, (_, i) => [0, 0.2 - 0.13 * (1 - Math.exp(-i / 2)), -0.66 - 0.165 * i]), END = [0, 0.06, -1.86];
export const MOUSE = frameOf({
    spine: [
        ['pelvis', [0, 0.42, -0.42], -1], ['loin', [0, 0.48, -0.16], 0], ['chest', [0, 0.45, 0.08], 1],
        ['neck0', [0, 0.45, 0.28], 2], ['head', [0, 0.5, 0.42], 3],
        ['ear+', [0.1, 0.6, 0.43], 4], ['ear-', [-0.1, 0.6, 0.43], 4],
        ...tail.map((at, i) => [`tail${i || ''}`, at, i ? 6 + i : 0]),
    ],
    fore: [[0.11, 0.38, 0.27], [0.15, 0.24, 0.13], [0.145, 0.075, 0.25], [0.145, 0.025, 0.31], [0.145, 0, 0.38]],
    hind: [[0.12, 0.39, -0.44], [0.2, 0.24, -0.18], [0.17, 0.075, -0.47], [0.17, 0.025, -0.25], [0.17, 0, -0.16]],
    neck: {},
});
export function mouseParts() {
    const p = [], of = MOUSE.of, add = (bone, a, b, ra, rb, more = {}) => p.push({ bone: of[bone], a, b, ra, rb, melt: 0.035, ...more });
    const S = [[-0.6, 0.45, 0.17, 0.13], [-0.46, 0.585, 0.15, 0.215], [-0.28, 0.66, 0.16, 0.25], [-0.08, 0.675, 0.18, 0.245], [0.12, 0.655, 0.2, 0.21], [0.28, 0.63, 0.25, 0.17], [0.4, 0.625, 0.33, 0.14]];
    for (let i = 0; i + 1 < S.length; i++) { const at = ([z, t, b]) => [0, (t + b) / 2, z], r = ([, t, b]) => (t - b) / 2, z = (S[i][0] + S[i + 1][0]) / 2; add(z < -0.3 ? 'pelvis' : z < -0.03 ? 'loin' : z < 0.3 ? 'chest' : 'neck0', at(S[i]), at(S[i + 1]), r(S[i]), r(S[i + 1]), { flat: (S[i][3] / r(S[i]) + S[i + 1][3] / r(S[i + 1])) / 2, melt: 0.012 }); }
    add('head', [0, 0.5, 0.43], [0, 0.485, 0.58], 0.14, 0.105, { flat: 0.98 });
    add('head', [0, 0.485, 0.58], [0, 0.45, 0.74], 0.105, 0.048, { flat: 0.85 });
    add('head', [0, 0.45, 0.75], [0, 0.452, 0.772], 0.034, 0.028, { melt: 0.012 });
    add('head', [0, 0.41, 0.56], [0, 0.405, 0.67], 0.055, 0.03, { melt: 0.02 });
    [...tail, END].slice(0, -1).forEach((a, i) => add(`tail${i || ''}`, i ? a : [0, 0.25, -0.58], tail[i + 1] ?? END, i ? 0.04 - 0.0035 * i : 0.065, 0.04 - 0.0035 * (i + 1), { melt: i ? 0.003 : 0.02 }));
    for (const [s, l] of [[1, 0], [-1, 2]]) {
        const F = MOUSE.legs[l + 1].at, H = MOUSE.legs[l].at, f = (i) => `leg${l + 1}.${i}`, h = (i) => `leg${l}.${i}`;
        add('chest', [0.09 * s, 0.5, 0.2], F[0], 0.1, 0.085, { flat: 0.8 });
        add(f(0), F[0], F[1], 0.085, 0.062); add(f(1), F[1], F[2], 0.06, 0.03); add(f(2), F[2], F[3], 0.03, 0.028, { melt: 0.012 });
        add(h(0), H[0], H[1], 0.16, 0.085, { flat: 0.75 }); add(h(1), H[1], H[2], 0.075, 0.034); add(h(2), H[2], H[3], 0.036, 0.034, { melt: 0.015 });
        for (const d of [-0.05, -0.018, 0.018, 0.05]) add(f(3), F[3], [F[3][0] + d, 0.016, F[4][2] - 6 * d * d], 0.022, 0.012, { melt: 0.006 });
        for (const d of [-0.06, -0.03, 0, 0.03, 0.06]) add(h(3), H[3], [H[3][0] + d, 0.016, H[4][2] + 0.03 - 9 * d * d], 0.026, 0.013, { melt: 0.006 });
    }
    return p;
}
/** Its nose: a pink knob that stands out of its fur, its nostrils commas that open to its sides, a cleft down from between them. (Its flesh was fitted, and nothing is cut out of it: the knob is thicker than its holes are deep.) */
const NOSE = nose({ from: [0, 0.450, 0.742], bone: MOUSE.of.head, lip: () => 0.3, onLip: false, edge: [[-52, 5], [-38, 12], [-22, 32], [-6, 54], [10, 60], [26, 54], [40, 36], [50, 10]], holes: [[21, 0, 7.5], [33, -1, 7], [45, 6, 3.5]], deep: 0.0075, rim: 0.0022, proud: 0.0075, groove: 0.0035, color: [0.3, 0.145, 0.12], inside: [0.022, 0.007, 0.006] });
/** Its claws: small, thin, bent, pale as a fingernail; one out of the end of each toe. (Where the toes end, and how thick: mouseParts.) */
const claws = (tools) => { for (const [s, l] of [[1, 0], [-1, 2]]) for (const [n, toes, reach, bow, r] of [[l + 1, [-0.05, -0.018, 0.018, 0.05], 0, 6, 0.012], [l, [-0.06, -0.03, 0, 0.03, 0.06], 0.03, 9, 0.013]]) {
    const at = MOUSE.legs[n].at; for (const d of toes) { const x = at[3][0] + d, z = at[4][2] + reach - bow * d * d, out = 3.2 * d; horn(tools, [[x, 0.018, z + 0.001], [x + 0.010 * out, 0.0195, z + 0.012], [x + 0.019 * out, 0.0145, z + 0.0215], [x + 0.023 * out, 0.0065, z + 0.027]], 0.0050, { bone: MOUSE.of[`leg${n}.3`], color: (u) => [0.34 - 0.10 * u, 0.215 - 0.05 * u, 0.165 - 0.03 * u], sharp: 0.62, U: 9, V: 12 }); } } };
export const mouseOpts = { melt: 0.014, share: 0.05, more: ({ ball, ear, sheet, vertex }) => { claws({ sheet, vertex }); for (const s of [-1, 1]) { ball([0.094 * s, 0.53, 0.6], [0.022, 0.027, 0.029], [0, 0, 0]); ear({ side: s, way: [0.5 * s, 0.83, -0.22], wide: [0.35 * s, 0, 0.94], long: 0.175, half: 0.085, cup: 0.035, inner: (u) => [0.3 - 0.1 * u * u, 0.17 - 0.07 * u * u, 0.14 - 0.06 * u * u], outer: [0.12, 0.07, 0.052] }); } NOSE.lay({ sheet, vertex }, mouseParts().filter((p) => p.bone === MOUSE.of.head && Math.max(p.a[2], p.b[2]) > 0.65), { melt: 0.014, share: 0.05 }); } };
// (freed: it stands folded, its knees right over its toes, which would take the skin there with them.)
export const make = (cell = 0.0125, real = false) => ({ ...freed({ frame: MOUSE, ...skinned(MOUSE, mouseParts(), { ...mouseOpts, more: (t) => mouseOpts.more({ ...t, ear: pinna(t, MOUSE) }), cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mid: -0.52, tips: {}, look: [0.5, -0.52] });
