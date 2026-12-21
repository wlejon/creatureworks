// A red fox, life size: 0.4 m at its withers, 1 m from its nose to the tip of its brush. Built to what its picture measures
// (draw/fox_c_side.png: maps/fox_side_read.json, read by pictures/readout.js); its legs by eye, where the far legs lie behind the near.
// Its mouth does not open: its muzzle and jaw are one.
import { drawn, measured, horn } from "../../bodies/measured.js";
import { lids } from "../../bodies/lids.js";
import { pinna } from "../../bodies/pinna.js";
import { skinned, GREY } from "../../bodies/body.js";
// Its neck, trunk and brush: [x, y, half as thick] (its ruff and its brush are fur, and as thick as they are seen).
const TRUNK = drawn([[272, 300, 50], [300, 324, 72], [325, 345, 82], [350, 362, 87], [376, 379, 88], [407, 392, 90], [437, 399, 93], [470, 404, 95], [530, 404, 93], [590, 400, 91], [650, 393, 86], [710, 385, 76], [742, 379, 63], [772, 373, 51],
    [800, 366, 40], [822, 369, 36], [848, 380, 44], [876, 394, 50], [906, 404, 52], [936, 412, 55], [969, 417, 53], [1000, 418, 52], [1030, 416, 50], [1060, 411, 46], [1090, 406, 40], [1118, 401, 27], [1140, 398, 13], [1150, 397, 5]], 60);
const WIDE = [[272, 36], [320, 50], [380, 58], [440, 62], [530, 62], [620, 58], [700, 54], [772, 46], [800, 34], [822, 30], [870, 38], [950, 44], [1040, 40], [1118, 24], [1150, 5]];
// Its skull narrowing to its muzzle, and its jaw under that: [x, y, half as thick, how much wider than thick].
const HEAD = [[268, 262, 44, 1.05], [240, 260, 44, 1.12], [212, 268, 38, 1.2], [186, 283, 27, 1.2], [160, 296, 19, 1.15], [135, 303, 14, 1.1], [116, 306, 10, 1.05]];
const JAW = [[214, 318, 15, 1.0], [180, 320, 12, 1.05], [150, 320, 10, 1.1], [124, 316, 7.5, 1.15]];
const LEGS = {
    fore: { joints: [[412, 405], [440, 512], [432, 652], [429, 708], [398, 745]], out: [42, 44, 40, 40, 42], flat: [0.8, 0.85, 1, 1.15],
        rows: drawn([[412, 405, 50], [426, 455, 44], [440, 500, 36], [439, 540, 27], [435, 600, 22], [432, 650, 17], [430, 690, 15], [428, 712, 16], [414, 732, 17], [400, 742, 12]], 24) },
    hind: { joints: [[765, 382], [748, 505], [838, 605], [836, 704], [802, 745]], out: [42, 48, 42, 42, 44], flat: [0.62, 0.7, 0.85, 1.15],
        rows: drawn([[765, 382, 66], [756, 440, 64], [752, 500, 50], [770, 540, 34], [800, 572, 25], [834, 604, 18], [837, 650, 15], [836, 704, 15], [818, 732, 17], [804, 742, 12]], 26) },
};
/** Its numbers as they are, in draw/fox_c_side.png's pixels: what pictures/fit.js starts from. */
export const ROWS = { picture: 'draw/fox_c_side.png', trunk: TRUNK, wide: WIDE, head: HEAD, jaw: JAW, legs: LEGS, ear: [[228, 236, 20], [222, 190, 13], [216, 140, 2]] };
const m = measured({
    K: 0.00095, x0: 600, ground: 748, trunk: TRUNK, wide: WIDE, melts: 0.012,
    spine: { pelvis: [772, 348], loin: [660, 345], chest: [500, 352], neck0: [385, 335], neck1: [310, 292], head: [240, 262], tail: [822, 352], tail1: [880, 384], tail2: [950, 404], tail3: [1030, 412], tail4: [1100, 402] },
    legs: LEGS,
    more: [['ear+', [228, 222], 24, 'head'], ['ear-', [228, 222], -24, 'head']],
});
const { at, piece, pair, K } = m;
export const FOX = m.frame;
const FLESH = (() => {
    const H = { melt: 0.02, run: 12 }, head = (a, b, ra, rb, flat, flatb = flat, also) => piece('head', a, b, ra, rb, undefined, { flat, flatb, ...H, ...also });
    // Its skull, narrowing to its muzzle; its nose; its jaw and chin under that; the ruff of its cheeks behind its jaw.
    const along = (rows, N, run) => { const L = drawn(rows, N); for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]]; head(a, b, a[2], b[2], a[3], b[3], { run }); } };
    along(HEAD, 14, 12);
    head([112, 305], [105, 305], 8, 6.5, 1.2, 1.2, { melt: 0.006, run: 15 });
    along(JAW, 8, 13);
    pair('head', [244, 298], [218, 314], 22, 16, [22, 20], { melt: 0.03 });              // its ruffed cheeks
    pair('head', [206, 254], [188, 262], 7, 5.5, [25, 22], { melt: 0.012 });             // over its eyes
    // What moves it: its shoulder blades and the flesh behind its upper arms; its haunches.
    pair('chest', [440, 340], [418, 430], 34, 30, [36, 40], { flat: 0.75, melt: 0.035 }); pair('chest', [450, 430], [446, 490], 30, 24, [44, 44], { flat: 0.75, melt: 0.03 });
    pair('pelvis', [770, 350], [790, 420], 46, 42, [38, 42], { flat: 0.8, melt: 0.035 });
    return m.parts;
})();
export const foxParts = () => FLESH;
export const FOX_EYE = { at: at([196, 266], 28), r: 0.0085 };
/** A paw: four toes round a pad, claws at their ends. */
function paw(t, leg, n) {
    const fore = leg.fore, J = fore ? [[429, 708], [398, 745]] : [[836, 704], [802, 745]], out = (fore ? 41 : 43) * leg.side, bone = FOX.of[`leg${n}.3`];
    // (The pad under them all, then each toe as long as it is round.)
    t.ball(at([J[1][0] + 14, 736], out), [13 * K, 9 * K, 17 * K], [0, 0, 0], bone);
    for (const [k, dx] of [[-1.5, 2], [-0.5, 6], [0.5, 6], [1.5, 2]]) {
        const toe = [J[1][0] - 6 + dx, 737], side = out + 8.5 * k;
        t.ball(at(toe, side), [8 * K, 8 * K, 11 * K], [0, 0, 0], bone);
        horn(t, [at([toe[0] - 9, 741], side), at([toe[0] - 15, 746], side)], 1.8 * K, { bone, color: () => [0.02, 0.018, 0.016], sharp: 1 });
    }
}
export const foxOpts = {
    melt: 0.01, share: 0.06,
    more: (t) => {
        for (const s of [-1, 1]) t.ball([FOX_EYE.at[0] * s, FOX_EYE.at[1], FOX_EYE.at[2]], [FOX_EYE.r, FOX_EYE.r, FOX_EYE.r], [0, 0, 0]);
        // (Its eye slanted, almond, rimmed black.)
        for (const s of [-1, 1]) lids(t, s, { ...FOX_EYE, way: [0.75, 0.05, 0.66], bone: FOX.of.head, rim: [0.006, 0.005, 0.0045], skin: [0.09, 0.035, 0.012], tilt: 0.35, open: [0.42, 0.5], long: 1.5, thick: 0.08 });
        // (Large upright ears: black at their backs, pale fur in them.)
        const ear = pinna(t, FOX); for (const side of [-1, 1]) ear({ side, way: [side * 0.25, 0.94, 0.22], wide: [side * 0.8, 0, -0.55], long: 0.085, half: 0.03, cup: 0.016, point: 0.8, inner: (u) => [0.32, 0.26, 0.2].map((v) => v * (0.5 + 0.6 * Math.abs(u))), outer: [0.012, 0.009, 0.008] });
        for (const [n, leg] of FOX.legs.entries()) paw(t, leg, n);
    },
};
export const make = (cell = 0.006, real = false) => ({ frame: FOX, ...skinned(FOX, foxParts(), { ...foxOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }), mid: 0.06, tips: {}, look: [0.3, 0.1, 1.2] });
