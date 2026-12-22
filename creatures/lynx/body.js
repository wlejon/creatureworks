// A lynx of the northern woods, life size: 62 cm at its shoulder, a little more at its rump, a metre from nose to tail. What is built here is the animal under its winter
// coat, which adds two to six centimetres all round: long legs, the hind ones the longer; feet like snowshoes; a short round skull with a cat's broad muzzle; a stump of a tail.
import { frameOf } from "/lib/nature/beast.js";
import { drawn, horn } from "../../bodies/measured.js";
import { mouth } from "../../bodies/jaw.js";
import { freed } from "../../bodies/parted.js";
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
    // (Its thigh and its shank as long as each other, its knee well open as it stands: built folded, it would go about on folded legs, however its gaits are told.)
    hind: [[0.062, 0.548, -0.315], [0.083, 0.37, -0.234], [0.07, 0.178, -0.357], [0.07, 0.036, -0.337], [0.07, 0, -0.26]],
    neck: {},
});
/** Its left eye. */
export const EYE = { at: hd(0.0318, 0.0215, 0.0942), r: 0.0172 };
/** How far one of its toes is from the next, at the root (m). */
export const TOES = 0.0245;
/** The line its lips meet on: from under its nose back, dipping under its whiskers' pads and up again to its corner. */
const cut = { at, K: K / 1000, line: [[-178, 15], [-150, 17.5], [-143, 19.5], [-134, 22.5], [-122, 23.8], [-109, 22.8], [-98, 19.5]], hinge: HINGE, wide: 34, gap: 1.5, meets: true, groove: 6.5, deep: [-74, 13] };
export const MOUTH = mouth({ ...cut, lips: [[-158, 1], [-140, 8], [-132, 13], [-126, 15.5], [-118, 17.5], [-110, 19], [-98, 20]] });
/** The same, for the roof of it: its upper lips lie further out than its chin's do. */
export const ROOF = mouth({ ...cut, lips: [[-158, 2], [-150, 8], [-142, 14.5], [-134, 18.5], [-126, 21], [-118, 22.5], [-110, 23], [-98, 23]] });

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
    head([0, 0.026, 0.01], [0, 0.0315, 0.056], 0.051, 0.0485, { flat: 1.06 });
    head([0, 0.033, 0.066], [0, 0.0245, 0.096], 0.0425, 0.0265, { flat: 1.04 });
    head([0, 0.021, 0.102], [0, 0.0045, 0.137], 0.0225, 0.0145, { flat: 0.9, melt: 0.008 });             // the bridge of its nose
    // (Its muzzle and its chin each go on past the line its lips meet on, into the other: were they only to touch there, its lips would be two rounds with a valley between.)
    head([0, -0.01, 0.08], [0, -0.0125, 0.124], 0.0275, 0.018, { flat: 1.04, melt: 0.008 });          // its muzzle
    head([0, -0.028, 0.034], [0, -0.0295, 0.092], 0.0235, 0.0155, { flat: 1.05 });                      // under its jaw
    head([0, -0.0295, 0.096], [0, -0.0305, 0.121], 0.0148, 0.0122, { flat: 1, melt: 0.006 });          // its chin
    head([0, 0.0035, 0.139], [0, 0.0005, 0.1515], 0.0085, 0.0074, { flat: 1.55, melt: 0.003 });          // its nose's leather
    head([0, -0.004, 0.139], [0, -0.0145, 0.1415], 0.006, 0.0048, { flat: 0.9, melt: 0.003 });          // and down from it to its lip
    two((m, s) => {
        head(m(0.0155, -0.0125, 0.112), m(0.0136, -0.0145, 0.134), 0.0175, 0.0146, { melt: 0.003 });   // the pads its whiskers grow from
        head(m(0.0475, 0.0045, 0.036), m(0.0405, 0.0015, 0.082), 0.0165, 0.0112, { melt: 0.007 });       // its cheekbone's arch, that stands out under its eye and back from it
        head(m(0.033, -0.014, 0.022), m(0.027, -0.022, 0.068), 0.027, 0.0165);                           // what shuts its jaw
        head(m(0.018, 0.0462, 0.098), m(0.043, 0.0445, 0.08), 0.009, 0.0095, { melt: 0.008 });      // its brow, a ridge that its eye lies under
        head(m(0.034, 0.052, 0.012), m(0.0435, 0.068, 0.016), 0.024, 0.0155, { melt: 0.014 });           // what its ears stand on
        // (The split between them, from its nose down, wider where the lips fall away from it.)
        if (s > 0) p.push({ cut: true, bone: of.head, a: hd(0, -0.0115, 0.148), b: hd(0, -0.0205, 0.1465), ra: K * 0.0034, rb: K * 0.0068, melt: 0.002 });
        // (The hollow its eye lies in, and round it, last, the rims of that.)
        const [ex, ey, ez] = [0.0315, 0.0215, 0.0985];
        p.push({ cut: true, bone: of.head, a: hd(...m(ex + 0.0025, ey, ez + 0.008)), b: hd(...m(ex + 0.008, ey, ez + 0.026)), ra: 0.0148, rb: 0.021, melt: 0.006 });
        const l = s > 0 ? 0 : 2, F = LYNX.legs[l + 1].at, H = LYNX.legs[l].at, f = (i) => `leg${l + 1}.${i}`, h = (i) => `leg${l}.${i}`;
        add('chest', m(0.036, 0.6, 0.185), F[0], 0.05, 0.053, { flat: 0.62 });                             // its shoulder blade
        add(f(0), F[0], F[1], 0.055, 0.036, { flat: 0.76, mid: 0.05 });
        add(f(0), m(0.062, 0.5, 0.172), m(0.074, 0.385, 0.15), 0.045, 0.028, { flat: 0.68 });              // behind its upper arm
        add(f(1), F[1], F[2], 0.034, 0.021, { mid: 0.0305, melt: 0.014 });
        add(f(2), F[2], F[3], 0.0225, 0.0225, { melt: 0.01 });
        add('pelvis', m(0.036, 0.612, -0.27), H[0], 0.062, 0.07, { flat: 0.72 });                          // its haunch
        add(h(0), H[0], H[1], 0.076, 0.042, { flat: 0.62, mid: 0.062 });
        add(h(0), m(0.062, 0.525, -0.36), m(0.079, 0.365, -0.302), 0.05, 0.034, { flat: 0.62 });           // the back of its thigh, down to its calf
        add('loin', m(0.066, 0.46, -0.17), m(0.08, 0.41, -0.215), 0.034, 0.027, { flat: 0.5 });            // the fold from its flank to its knee
        add(h(1), H[1], H[2], 0.042, 0.0195, { mid: 0.037, flat: 0.82, melt: 0.016 });
        add(h(1), m(0.079, 0.3, -0.32), m(0.07, 0.194, -0.37), 0.0165, 0.0115, { melt: 0.014 });        // its heel's tendon
        add(h(2), H[2], H[3], 0.0205, 0.0215, { melt: 0.01 });
        // Its feet: broad and flat, four round toes each, spread, the middle ones the further out; a pad behind them.
        for (const [J, bone, k] of [[F, f(3), 1.06], [H, h(3), 1]]) {
            add(bone, [J[3][0], 0.029, J[3][2] - 0.01], [J[3][0], 0.0235, J[3][2] + 0.028], 0.0265 * k, 0.0222 * k, { flat: 1.5, melt: 0.01 });
            for (const d of [-1.5, -0.5, 0.5, 1.5]) { const w = TOES * d * k, far = (0.08 - 0.0085 * d * d) * k; add(bone, [J[3][0] + 0.8 * w, 0.0275, J[3][2] + 0.03], [J[3][0] + 1.12 * w, 0.0158, J[3][2] + far], 0.0128 * k, 0.0146 * k, { mid: 0.0142 * k, melt: 0.002 }); }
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
        // (Its tongue is humped at its root and lifts toward its end, which curls up: as it yawns.)
        horn(t, [[-72, 4], [-90, 11], [-104, 9.5], [-114, 9.5], [-120.5, 12.5]].map(([x, up]) => { const [, , z] = at([x, 0]); return [0, MOUTH.lip(z) + up * K / 1000, z]; }), 5.6 * K / 1000, { bone: LYNX.of.jaw, color: (u) => [0.36 + 0.06 * u, 0.2 + 0.05 * u, 0.195 + 0.05 * u], flat: 2, sharp: 0.3, blunt: true, U: 14, V: 14 });
        const upper = [[-132, 2.6, 2.4], [-131, 6.5, 2.8], [-126, 11.5, 14], [-110, 15.5, 5], [-101, 17.5, 7]], lower = [[-128.5, 1.9, 2.2], [-127.5, 4.6, 2.4], [-126, 7.8, 11], [-112, 10.8, 4.5], [-104, 12.8, 6]];
        MOUTH.teeth(t, horn, { of: LYNX.of, r: 1.9, root: 3, sharp: 0.7, color: (u) => [0.62 - 0.1 * (1 - u), 0.56 - 0.14 * (1 - u), 0.42 - 0.16 * (1 - u)], row: upper, below: lower });
    },
};
// (freed: its tail hangs against its rump, which would hold on to the end of it as it lifts.)
export const make = (cell = 0.0085, real = false) => ({ ...freed(MOUTH.hang({ frame: LYNX, ...skinned(LYNX, [...parts(), ...MOUTH.cuts], { ...opts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) })), mouth: MOUTH, mid: 0, tips: {}, look: [0.42, 0.02] });
