// A lynx of the northern woods, life size: 62 cm at its shoulder, a little more at its rump, a metre from nose to tail. What is built here is the animal under its winter
// coat, which adds two to six centimetres all round: long legs, the hind ones the longer; feet like snowshoes; a short round skull with a cat's broad muzzle; a stump of a tail.
import { frameOf } from "/lib/nature/beast.js";
import { drawn, horn } from "../../bodies/measured.js";
import { mouth } from "../../bodies/jaw.js";
import { pinna } from "../../bodies/pinna.js";
import { skinned, GREY } from "../../bodies/body.js";

/** Its head is laid out from its joint (where its skull sits on its neck): out, up, ahead (m). */
export const HEAD = [0, 0.665, 0.452];
const K = 1.06, hd = (x, y, z) => [K * x, HEAD[1] + K * y, HEAD[2] + K * z];
/** Millimetres of its head seen from its left, ahead and down being less and more: what jaw.js is told in. */
const at = ([x, y], out = 0) => hd(out / 1000, -y / 1000, -x / 1000);
const HINGE = [-38, 14];
const tail = [[0, 0.602, -0.415], [0, 0.592, -0.468], [0, 0.576, -0.518]], END = [0, 0.556, -0.566];
export const LYNX = frameOf({
    spine: [
        ['pelvis', [0, 0.575, -0.29], -1], ['loin', [0, 0.583, -0.1], 0], ['chest', [0, 0.548, 0.1], 1],
        ['neck0', [0, 0.557, 0.285], 2], ['neck1', [0, 0.612, 0.372], 3], ['head', HEAD, 4],
        ['ear+', hd(0.041, 0.067, 0.027), 5], ['ear-', hd(-0.041, 0.067, 0.027), 5], ['jaw', at(HINGE), 5],
        ...tail.map((p, i) => [`tail${i || ''}`, p, i ? 8 + i : 0]),
    ],
    fore: [[0.066, 0.488, 0.262], [0.074, 0.36, 0.165], [0.068, 0.135, 0.196], [0.068, 0.036, 0.215], [0.068, 0, 0.285]],
    hind: [[0.062, 0.535, -0.315], [0.083, 0.368, -0.196], [0.07, 0.196, -0.405], [0.07, 0.036, -0.352], [0.07, 0, -0.275]],
    neck: {},
});
/** Its left eye. */
export const EYE = { at: hd(0.0315, 0.0225, 0.1025), r: 0.0152 };
/** The line its lips meet on: from under its nose back, dipping under its whiskers' pads and up again to its corner. */
export const MOUTH = mouth({ at, K: K / 1000, line: [[-178, 17], [-148, 20], [-135, 23], [-122, 24.5], [-109, 24.5], [-98, 23]], hinge: HINGE, wide: 46, gap: 2.6, meets: true, groove: 4, lips: [[-158, 5], [-150, 13], [-142, 18.5], [-134, 22], [-126, 25], [-118, 29], [-110, 34], [-98, 40]] });

function parts() {
    const p = [], of = LYNX.of, add = (bone, a, b, ra, rb, more = {}) => p.push({ bone: of[bone], a, b, ra, rb, melt: 0.024, ...more });
    const head = (a, b, ra, rb, more) => add('head', hd(...a), hd(...b), K * ra, K * rb, { melt: 0.012, ...more }), two = (f) => { for (const s of [1, -1]) f((x, y, z) => [s * x, y, z], s); };
    // Its trunk and neck: [z, top, bottom, half as wide].
    const S = drawn([[-0.425, 0.606, 0.515, 0.036], [-0.385, 0.636, 0.462, 0.066], [-0.3, 0.65, 0.425, 0.088], [-0.19, 0.647, 0.43, 0.086], [-0.06, 0.634, 0.41, 0.089], [0.07, 0.625, 0.383, 0.096], [0.18, 0.626, 0.366, 0.097], [0.27, 0.63, 0.386, 0.088], [0.34, 0.64, 0.452, 0.07], [0.4, 0.685, 0.525, 0.059], [0.455, 0.716, 0.592, 0.053]], 34);
    for (let i = 0; i + 1 < S.length; i++) {
        const mid = ([z, t, b]) => [0, (t + b) / 2, z], r = ([, t, b]) => (t - b) / 2, z = (S[i][0] + S[i + 1][0]) / 2;
        add(z < -0.2 ? 'pelvis' : z < 0 ? 'loin' : z < 0.275 ? 'chest' : z < 0.36 ? 'neck0' : 'neck1', mid(S[i]), mid(S[i + 1]), r(S[i]), r(S[i + 1]), { flat: (S[i][3] / r(S[i]) + S[i + 1][3] / r(S[i + 1])) / 2, melt: 0.01 });
    }
    add('chest', [0, 0.43, 0.3], [0, 0.4, 0.18], 0.036, 0.03, { flat: 0.8 });                           // its breastbone
    [...tail, END].slice(0, -1).forEach((a, i) => add(`tail${i || ''}`, i ? a : [0, 0.6, -0.39], tail[i + 1] ?? END, 0.03 - 0.005 * i, 0.025 - 0.0045 * i, { melt: i ? 0.004 : 0.02 }));
    // Its skull: round, short, wide at its cheekbones; its brow runs down to its nose with a little step in it.
    head([0, 0.026, 0.012], [0, 0.034, 0.066], 0.052, 0.052, { flat: 1.06 });
    head([0, 0.036, 0.078], [0, 0.026, 0.1], 0.042, 0.029, { flat: 1.04 });
    head([0, 0.021, 0.106], [0, 0.0045, 0.137], 0.0225, 0.0155, { flat: 0.94, melt: 0.01 });             // the bridge of its nose
    // (Its muzzle and its chin each go on past the line its lips meet on, into the other: were they only to touch there, its lips would be two rounds with a valley between.)
    head([0, -0.011, 0.084], [0, -0.0125, 0.122], 0.035, 0.0225, { flat: 1.02, melt: 0.01 });            // its muzzle
    head([0, -0.028, 0.036], [0, -0.0295, 0.094], 0.026, 0.0205, { flat: 1.3 });                         // under its jaw
    head([0, -0.029, 0.096], [0, -0.0295, 0.1205], 0.0195, 0.0148, { flat: 1.15, melt: 0.008 });         // its chin
    head([0, 0.0035, 0.139], [0, 0.0005, 0.1515], 0.0085, 0.0074, { flat: 1.55, melt: 0.003 });          // its nose's leather
    head([0, -0.004, 0.139], [0, -0.0125, 0.1445], 0.0065, 0.005, { flat: 0.9, melt: 0.004 });           // and down from it to its lip
    two((m, s) => {
        head(m(0.0125, -0.013, 0.112), m(0.0118, -0.0145, 0.1305), 0.0178, 0.0148, { melt: 0.0045 });    // the pads its whiskers grow from
        head(m(0.044, 0.004, 0.046), m(0.036, -0.0015, 0.09), 0.0215, 0.0135);                           // its cheekbone
        head(m(0.033, -0.014, 0.028), m(0.028, -0.023, 0.074), 0.028, 0.018);                            // what shuts its jaw
        head(m(0.021, 0.052, 0.1), m(0.04, 0.046, 0.086), 0.0105, 0.0105, { melt: 0.009 });              // its brow
        head(m(0.034, 0.052, 0.012), m(0.0435, 0.068, 0.016), 0.024, 0.0155, { melt: 0.014 });           // what its ears stand on
        // (The hollow its eye lies in, and round it, last, the rims of that.)
        const [ex, ey, ez] = [0.0315, 0.0225, 0.1025];
        p.push({ cut: true, bone: of.head, a: hd(...m(ex + 0.0025, ey, ez + 0.008)), b: hd(...m(ex + 0.008, ey, ez + 0.026)), ra: 0.0125, rb: 0.018, melt: 0.006 });
        const l = s > 0 ? 0 : 2, F = LYNX.legs[l + 1].at, H = LYNX.legs[l].at, f = (i) => `leg${l + 1}.${i}`, h = (i) => `leg${l}.${i}`;
        add('chest', m(0.036, 0.6, 0.185), F[0], 0.05, 0.053, { flat: 0.62 });                             // its shoulder blade
        add(f(0), F[0], F[1], 0.055, 0.036, { flat: 0.76, mid: 0.05 });
        add(f(0), m(0.062, 0.5, 0.172), m(0.074, 0.385, 0.15), 0.045, 0.028, { flat: 0.68 });              // behind its upper arm
        add(f(1), F[1], F[2], 0.034, 0.021, { mid: 0.0305, melt: 0.014 });
        add(f(2), F[2], F[3], 0.0225, 0.0225, { melt: 0.01 });
        add('pelvis', m(0.036, 0.612, -0.27), H[0], 0.062, 0.07, { flat: 0.72 });                          // its haunch
        add(h(0), H[0], H[1], 0.076, 0.042, { flat: 0.62, mid: 0.062 });
        add(h(0), m(0.062, 0.525, -0.36), m(0.08, 0.36, -0.262), 0.05, 0.031, { flat: 0.62 });             // the back of its thigh
        add('loin', m(0.066, 0.46, -0.15), m(0.08, 0.4, -0.195), 0.036, 0.03, { flat: 0.5 });              // the fold from its flank to its knee
        add(h(1), H[1], H[2], 0.042, 0.0195, { mid: 0.034, flat: 0.82, melt: 0.014 });
        add(h(1), m(0.079, 0.31, -0.275), m(0.07, 0.212, -0.417), 0.0135, 0.0115, { melt: 0.012 });        // its heel's tendon
        add(h(2), H[2], H[3], 0.0205, 0.0215, { melt: 0.01 });
        // Its feet: four round toes each, spread, the middle ones the further out; a pad behind them.
        for (const [J, bone, k] of [[F, f(3), 1.06], [H, h(3), 1]]) {
            add(bone, [J[3][0], 0.032, J[3][2] - 0.008], [J[3][0], 0.03, J[3][2] + 0.03], 0.029 * k, 0.029 * k, { flat: 1.24, melt: 0.012 });
            for (const d of [-1.5, -0.5, 0.5, 1.5]) { const w = 0.0195 * d * k, far = (0.076 - 0.0085 * d * d) * k; add(bone, [J[3][0] + 0.75 * w, 0.032, J[3][2] + 0.028], [J[3][0] + 1.12 * w, 0.0185, J[3][2] + far], 0.0165 * k, 0.0172 * k, { melt: 0.0045 }); }
        }
    });
    return p;
}
const opts = {
    melt: 0.011, share: 0.045,
    more: (t) => {
        const ear = pinna(t, LYNX);
        for (const s of [-1, 1]) {
            t.ball([EYE.at[0] * s, EYE.at[1], EYE.at[2]], [EYE.r, EYE.r, EYE.r], [0, 0, 0]);
            // (Open ahead and a little out. Its tufts are strands: coat.js.)
            ear({ side: s, way: [0.27 * s, 0.95, -0.1], wide: [0.88 * s, -0.24, -0.38], long: 0.083, half: 0.0335, cup: 0.024, point: 0.86, stem: 0.3, root: 0.2, thick: 0.0035, ridge: 0.06, hairy: 1, inner: (u) => [0.36, 0.235, 0.19].map((v) => v * (0.75 + 0.25 * Math.abs(u))), outer: 'coat' });
        }
        MOUTH.tongue(t, horn, { of: LYNX.of, from: -76, to: -130, r: 6, color: () => [0.36, 0.1, 0.095] });
        const upper = [[-132, 2.6, 2.4], [-131, 6.5, 2.8], [-126, 11.5, 14], [-110, 15.5, 5], [-101, 17.5, 7]], lower = [[-133, 2.2, 2.2], [-132, 5.4, 2.4], [-130.5, 9, 11], [-114, 12.5, 4.5], [-105, 14.5, 6]];
        MOUTH.teeth(t, horn, { of: LYNX.of, r: 1.9, root: 3, sharp: 0.7, color: (u) => [0.62 - 0.1 * (1 - u), 0.56 - 0.14 * (1 - u), 0.42 - 0.16 * (1 - u)], row: upper, below: lower });
    },
};
export const make = (cell = 0.0085, real = false) => ({ ...MOUTH.hang({ frame: LYNX, ...skinned(LYNX, [...parts(), ...MOUTH.cuts], { ...opts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: MOUTH, mid: 0, tips: {}, look: [0.42, 0.02] });
