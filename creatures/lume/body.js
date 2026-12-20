// The lume: from words alone (wonders.js: lume_a), a lean thing that hunts by night and speaks with the light in its skin. Its pictures from the side and above are this body.
// Places are pixels of its side picture (draw/lume_grey_side.png).
import { drawn, horn, measured } from "../../bodies/measured.js";
import { mouth } from "../../bodies/jaw.js";
import { skinned, GREY } from "../../bodies/body.js";
const TRUNK = [...drawn([[268, 290, 36], [300, 299, 32], [340, 313, 30], [380, 328, 33], [420, 338, 42], [460, 342, 58], [500, 344, 68], [560, 347, 67], [620, 345, 56], [680, 333, 41], [740, 326, 36], [800, 329, 35], [850, 331, 25]], 30), ...drawn([[890, 333, 16], [960, 338, 9.5], [1030, 344, 7.5], [1100, 350, 6.2], [1180, 358, 5.2], [1250, 365, 4.2], [1306, 371, 2.6]], 18)];
const m = measured({
    K: 0.0032, x0: 660, ground: 584, trunk: TRUNK, wide: [[268, 28], [300, 24], [340, 22], [380, 25], [420, 33], [460, 44], [500, 50], [560, 50], [620, 44], [680, 37], [740, 36], [800, 40], [850, 27], [890, 15], [960, 9.5], [1306, 2.6]],
    spine: { pelvis: [800, 326], loin: [690, 324], chest: [545, 325], neck0: [430, 332], neck1: [375, 324], neck2: [318, 305], head: [268, 288], tail: [862, 331], tail1: [925, 336], tail2: [990, 341], tail3: [1060, 347], tail4: [1130, 353], tail5: [1195, 360], tail6: [1255, 366] },
    legs: {
        fore: { joints: [[488, 326], [518, 452], [486, 528], [462, 563], [424, 584]], out: [38, 45, 46, 46, 47], flat: [0.62, 0.85, 1, 1.1], rows: drawn([[488, 326, 40], [492, 362, 37], [500, 402, 26], [510, 434, 17], [517, 456, 14], [506, 480, 12], [490, 518, 9], [474, 544, 8.4], [462, 563, 9]], 16) },
        hind: { joints: [[822, 330], [812, 408], [868, 474], [862, 556], [832, 584]], out: [32, 44, 45, 46, 47], flat: [0.66, 0.8, 0.95, 1.1], rows: drawn([[822, 330, 38], [822, 362, 35], [820, 396, 25], [838, 430, 17], [860, 462, 12], [868, 480, 10.5], [867, 505, 8.4], [865, 535, 8], [862, 556, 9]], 16) },
    },
    more: [['ear+', [292, 268], 14, 'head'], ['ear-', [292, 268], -14, 'head'], ['jaw', [222, 311], 0, 'head']],
});
export const LUME_MOUTH = mouth({ at: m.at, K: m.K, line: [[92, 345], [112, 343], [135, 339], [160, 333.5], [184, 327], [200, 321]], hinge: [222, 311], wide: 44, gap: 1.9, meets: true, lips: [[97, 4.8], [108, 8.3], [119, 10.6], [141, 12.4], [162, 15.3], [184, 18.8], [195, 20.9], [205, 26]] });
const { at, piece, pair, K } = m, FEET = { fore: [462, 567], hind: [861, 562] }, TOES = [[-0.42, 0.92], [-0.02, 1.08], [0.4, 0.94]];
export const LUME = m.frame;
const toe = (leg, [a, long], u, h) => { const [x] = FEET[leg.fore ? 'fore' : 'hind']; return at([x - u * long * Math.cos(a), h], leg.side * ((leg.fore ? 46 : 46) + u * long * Math.sin(a))); };
const FLESH = (() => {
    // Its head: a long wedge, broad behind the eyes, a ridge of brow over each running out along its nose.
    piece('head', [262, 288], [222, 299], 35, 30, undefined, { flat: 0.84, flatb: 0.8, melt: 0.02, run: 10 }); piece('head', [222, 299], [180, 314], 30, 22, undefined, { flat: 0.8, flatb: 0.78, melt: 0.02, run: 10 }); piece('head', [180, 314], [140, 328], 22, 13.5, undefined, { flat: 0.78, flatb: 0.86, melt: 0.014, run: 10 }); piece('head', [140, 328], [107, 341], 13.5, 7, undefined, { flat: 0.86, flatb: 1.05, melt: 0.01, run: 10 });
    piece('head', [226, 316], [168, 333], 17, 11, undefined, { flat: 1.05, melt: 0.012, run: 11 }); piece('head', [168, 333], [112, 346], 11, 5.2, undefined, { flat: 1, flatb: 1.15, melt: 0.01, run: 11 });
    pair('head', [206, 285], [172, 301], 7.5, 5, [18, 13], { melt: 0.009 }); pair('head', [172, 301], [128, 328], 5, 2.6, [12, 6], { melt: 0.008 }); pair('head', [238, 306], [214, 314], 12, 8, [20, 17], { melt: 0.014 });   // brow, ridge, cheek
    m.parts.push(...LUME_MOUTH.cuts);
    // Shoulder blade, breast, haunch; the cords of its neck.
    pair('chest', [510, 292], [486, 352], 22, 26, [24, 34], { melt: 0.03 }); pair('chest', [476, 372], [470, 396], 22, 15, [18, 12], { melt: 0.03 }); pair('pelvis', [786, 312], [822, 346], 26, 30, [24, 30], { flat: 0.8, melt: 0.03 }); pair('neck1', [330, 296], [420, 320], 8, 14, [14, 24], { melt: 0.018 });
    for (const [n, leg] of LUME.legs.entries()) for (const t of TOES) { const y = FEET[leg.fore ? 'fore' : 'hind'][1]; m.add(`leg${n}.3`, toe(leg, t, -3, y), toe(leg, t, 18, y + 6), 6.6, 5, { melt: 0.008 }); m.add(`leg${n}.3`, toe(leg, t, 18, y + 6), toe(leg, t, 38, 580), 5, 4, { melt: 0.004 }); }
    for (const [n, leg] of LUME.legs.entries()) { const L = leg.fore ? [[486, 526], [482, 534]] : [[874, 470], [872, 478]]; piece(`leg${n}.2`, L[0], L[1], 9.5, 8.5, [46 * leg.side, 46 * leg.side], { melt: 0.008 }); }
    return m.parts;
})();
export const lumeParts = () => FLESH;
export const LUME_EYE = { at: at([176, 307], 15.5), r: 8.2 * K };
/** The blades of its crest: [root x, y, out], [its middle], [tip], how broad. Each side's four go with that ear's bone, so that it opens and shuts. */
const BLADES = [[[270, 262, 8], [300, 232, 16], [341, 196, 24], 10], [[284, 264, 13], [328, 236, 26], [390, 198, 40], 11.5], [[296, 272, 17], [344, 252, 34], [413, 221, 54], 11], [[304, 284, 19], [352, 272, 38], [425, 249, 62], 9.5]];
export const lumeOpts = {
    melt: 0.012, share: 0.05,
    more: (t) => {
        const { of, legs } = LUME;
        for (const s of [-1, 1]) t.ball([LUME_EYE.at[0] * s, LUME_EYE.at[1], LUME_EYE.at[2]], [LUME_EYE.r * 0.8, LUME_EYE.r, LUME_EYE.r * 1.15], [0, 0, 0]);
        LUME_MOUTH.tongue(t, horn, { of, from: 194, to: 122, r: 3.2, color: () => [0.2, 0.05, 0.16] });
        LUME_MOUTH.teeth(t, horn, { of, r: 1.1, color: () => [0.62, 0.6, 0.66], row: [[112, 5, 6], [120, 6.6, 8], [130, 8, 5.5], [140, 9.5, 8], [150, 11, 5], [160, 12.5, 6], [171, 14, 4.5]], below: [[116, 5, 6.5], [125, 6.4, 5], [135, 8, 6.5], [146, 9.5, 4.5], [156, 11, 5]] });
        for (const s of [1, -1]) for (const [a, b, c, w] of BLADES) horn(t, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], b, c].map(([x, y, o]) => at([x, y], o * s)), w * 0.3 * K, { bone: of[s > 0 ? 'ear+' : 'ear-'], color: (u) => [0.03 + 0.05 * u, 0.03 + 0.1 * u, 0.06 + 0.22 * u], flat: 3.1, across: [0.25 * s, 0.75, 0.6], sharp: 0.62, U: 20, V: 12 });
        for (const leg of legs) for (const e of TOES) horn(t, [toe(leg, e, 36, 580), toe(leg, e, 44, 578.5), toe(leg, e, 54, 584)], 2.9 * K, { bone: leg.bone + 3, color: () => [0.03, 0.028, 0.04], U: 6, V: 8 });
    },
};
export const make = (cell = 0.0075, real = false) => ({ ...LUME_MOUTH.hang({ frame: LUME, ...skinned(LUME, lumeParts(), { ...lumeOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: LUME_MOUTH, mid: -0.12, tips: {}, look: [0.75, -0.12] });
