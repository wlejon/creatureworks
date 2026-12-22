// The croon: from words alone (wonders.js: CROON), a beast of the fen that sits as a toad sits and sings. No neck; a third of it is head, and most of that is mouth.
// Places are pixels of its side picture (draw/croon_11.png), its mouth drawn longer than there. Its hind legs lie folded beside it, heels down, and open out to their whole length in a leap.
// The bag under its chin is a ball on a bone of its own, `sac`: lib/look/life.js fills it.
import { mouth } from "../../bodies/jaw.js";
import { lids } from "../../bodies/lids.js";
import { drawn, horn, measured } from "../../bodies/measured.js";
import { skinned, GREY } from "../../bodies/body.js";
const HINGE = [452, 352];
const TRUNK = drawn([[455, 345, 104], [500, 385, 138], [560, 440, 160], [640, 510, 172], [720, 580, 176], [800, 640, 172], [860, 680, 158], [905, 705, 128], [950, 722, 92], [990, 745, 52], [1030, 768, 30], [1070, 778, 17], [1102, 768, 5]], 30);
const m = measured({
    K: 0.0023, x0: 700, ground: 856, trunk: TRUNK, wide: [[455, 136], [500, 156], [560, 176], [640, 190], [720, 200], [800, 202], [860, 188], [905, 156], [950, 110], [990, 60], [1030, 32], [1070, 18], [1102, 5]],
    spine: { pelvis: [900, 660], loin: [770, 560], chest: [630, 460], neck0: [535, 400], neck1: [478, 362], head: [440, 335], tail: [990, 745], tail1: [1045, 775] },
    legs: {
        fore: { joints: [[560, 500], [600, 650], [492, 782], [462, 818], [398, 850]], out: [165, 205, 196, 194, 194], flat: [0.95, 0.95, 1, 1.15], rows: drawn([[560, 500, 92], [585, 575, 86], [592, 640, 72], [560, 700, 58], [520, 750, 48], [492, 785, 42], [470, 815, 36]], 14) },
        hind: { joints: [[900, 680], [735, 700], [866, 812], [722, 830], [650, 850]], out: [150, 232, 236, 244, 250], flat: [0.9, 0.9, 1.15, 1.3], rows: drawn([[900, 690, 112], [830, 695, 100], [765, 700, 76], [748, 715, 58], [790, 758, 46], [840, 795, 40], [866, 818, 34], [810, 826, 29], [750, 830, 28], [715, 833, 26]], 18) },
    },
    more: [['jaw', HINGE, 0, 'head'], ['sac', [330, 412], 0, 'jaw']],
});
const { at, piece, pair, K } = m, SIDES = [1, -1];
export const CROON = m.frame;
export const CROON_EYE = { at: at([352, 240], 98), r: 45 * K };
const M = mouth({ at, K, line: [[130, 344], [176, 344], [240, 350], [310, 356], [372, 355], [418, 344]], hinge: HINGE, wide: 190, gap: 3, meets: true, groove: 7, deep: [470, 80], lips: [[144, 48], [173, 88], [202, 118], [231, 142], [260, 159], [288, 169], [317, 175], [346, 178], [375, 179], [404, 178], [432, 172], [461, 168]] });
export const CROON_MOUTH = M, CROON_SAC = { at: at([300, 432]), r: 72 * K };
const FEET = { fore: { at: [462, 832], out: 194, toes: [-1.5, -0.5, 0.5, 1.5], fan: 0.36, r: 17, long: 74 }, hind: { at: [716, 836], out: 244, toes: [-1.5, -0.5, 0.5, 1.5], fan: 0.26, r: 15, long: 84 } };
const toe = (leg, d, u, h) => { const f = FEET[leg.fore ? 'fore' : 'hind'], a = f.fan * d, r = 1 - 0.06 * Math.abs(d); return at([f.at[0] - u * r * Math.cos(a), h], leg.side * (f.out + 15 * d + u * r * Math.sin(a))); };
/** The knobs down its back, in two rows, each a bud on a short neck: [x, y, out, how big]. */
export const KNOBS = [[498, 250, 46, 15], [566, 272, 60, 20], [640, 312, 72, 24], [716, 364, 80, 27], [792, 420, 84, 29], [866, 482, 82, 28], [936, 548, 74, 26], [992, 620, 58, 22], [1012, 686, 36, 17]];
const FLESH = (() => {
    const run = (bone, rows, n, also) => { const L = drawn(rows, n); for (let i = 0; i + 1 < L.length; i++) { const [a, b] = [L[i], L[i + 1]]; piece(bone, a, b, a[2], b[2], undefined, { flat: a[3] / a[2], flatb: b[3] / b[2], ...also }); } };
    // Its head: a broad wedge, flat over its mouth, out to its lips' whole width all the way back.
    run('head', [[450, 318, 92, 146], [400, 306, 78, 156], [340, 298, 62, 152], [280, 296, 54, 134], [230, 296, 48, 108], [206, 302, 40, 80]], 6, { melt: 0.03, run: 10 });
    run('head', [[446, 324, 38, 164], [380, 324, 36, 168], [310, 322, 33, 158], [250, 318, 30, 132], [208, 314, 26, 98], [192, 314, 21, 64]], 6, { melt: 0.026, run: 11 });                 // its upper lip
    // (Its lips' very edges, a roll along each, widest close by the line they meet on.)
    const LINE = [[446, 338, 150], [400, 349, 162], [372, 355, 164], [310, 356, 154], [240, 350, 122], [206, 347, 92], [184, 345, 60]];
    run('head', LINE.map(([x, y, w]) => [x, y - 13, 15, w]), 9, { melt: 0.014, run: 12 }); run('jaw', [...LINE, [166, 344, 48]].map(([x, y, w]) => [x, y + 14, 15, w + 3]), 10, { melt: 0.014, run: 13 });
    pair('head', [226, 262], [244, 258], 20, 17, [34, 36], { melt: 0.018 });                                                                                       // its nostrils' rims
    for (const s of SIDES) m.add('head', at([204, 256], 40 * s), at([232, 262], 34 * s), 7.5, 5, { cut: true, melt: 0.005 });
    // What its eyes stand up in, the heavy brow over each, and the bag of skin beneath.
    pair('head', [376, 246], [396, 266], 50, 52, [86, 84], { melt: 0.03 }); pair('head', [366, 196], [404, 212], 10, 16, [84, 92], { melt: 0.026 });
    pair('head', [308, 282], [352, 296], 12, 14, [118, 136], { melt: 0.014 });
    // Its drum, behind its eye; the fold that runs back from it over its shoulder.
    pair('neck1', [440, 296], [500, 330], 26, 34, [132, 150], { melt: 0.03 }); pair('neck0', [500, 330], [556, 400], 34, 40, [150, 168], { melt: 0.034 });
    // Its jaw: a shovel, its lip standing out before the upper one. The bag.
    run('jaw', [[446, 392, 44, 150], [380, 396, 42, 156], [310, 390, 37, 146], [250, 382, 31, 122], [204, 374, 26, 90], [174, 367, 20, 58]], 6, { melt: 0.024, run: 14 });
    run('jaw', [[440, 374, 26, 166], [350, 380, 25, 168], [280, 376, 23, 148], [222, 369, 21, 114], [182, 363, 19, 76], [164, 361, 16, 46]], 6, { melt: 0.016, run: 15 });
    piece('sac', [318, 418], [292, 432], 74, 64, undefined, { flat: 1.34, flatb: 1.3, melt: 0.03, run: 16 });
    // Folds of its throat, down to its breast.
    for (const [x, y, r, w] of [[396, 452, 40, 132], [432, 500, 42, 142], [470, 552, 44, 146]]) piece(x < 440 ? 'neck1' : x < 460 ? 'neck0' : 'chest', [x, y], [x + 44, y + 12], r, r + 10, undefined, { flat: w / r, flatb: (w + 14) / (r + 10), melt: 0.014 });
    piece('chest', [540, 600], [640, 690], 100, 106, undefined, { flat: 1.45, melt: 0.05 }); piece('loin', [690, 720], [820, 742], 104, 96, undefined, { flat: 1.65, melt: 0.05 });
    for (const [x, y, out, r] of KNOBS) for (const s of SIDES) { const b = x < 520 ? 'neck0' : x < 680 ? 'chest' : x < 830 ? 'loin' : 'pelvis'; piece(b, [x - 0.35 * r, y + 0.9 * r], [x + 0.1 * r, y - 0.1 * r], 0.72 * r, r, [out * s, (out + 2) * s], { melt: 0.012, run: 40 }); }
    for (const [n, leg] of CROON.legs.entries()) {
        const f = FEET[leg.fore ? 'fore' : 'hind'], y = f.at[1], s = leg.side;
        for (const [i, d] of f.toes.entries()) { m.add(`leg${n}.3`, toe(leg, d, -10, y - 6), toe(leg, d, 0.6 * f.long, y + 4), f.r + 1, f.r - 2, { melt: 0.01, run: 50 + 4 * n + i }); m.add(`leg${n}.3`, toe(leg, d, 0.6 * f.long, y + 4), toe(leg, d, f.long, 840), f.r - 2, f.r, { melt: 0.006, run: 50 + 4 * n + i }); }
        if (leg.fore) {
            piece(`leg${n}.0`, [545, 470], [580, 560], 66, 58, [178 * s, 204 * s], { melt: 0.03, mid: 70 * K }); piece(`leg${n}.1`, [586, 655], [530, 730], 48, 34, [214 * s, 206 * s], { melt: 0.016, mid: 52 * K });
        } else {
            piece(`leg${n}.0`, [880, 650], [770, 672], 78, 60, [196 * s, 234 * s], { melt: 0.03, mid: 82 * K }); piece(`leg${n}.1`, [770, 728], [826, 780], 40, 32, [250 * s, 248 * s], { melt: 0.014, mid: 46 * K });
        }
    }
    return m.parts;
})();
export const croonParts = () => [...FLESH, ...M.cuts];
export const croonOpts = {
    melt: 0.016, share: 0.06,
    more: (t) => {
        const { of } = CROON, E = CROON_EYE;
        for (const s of SIDES) t.ball([E.at[0] * s, E.at[1], E.at[2]], [E.r, E.r, E.r], [0, 0, 0]);
        for (const s of SIDES) lids(t, s, { at: E.at, r: E.r, way: [0.82, 0.12, 0.57], bone: of.head, rim: [0.3, 0.2, 0.06], skin: [0.05, 0.06, 0.025], tilt: 0.06, open: [0.62, 0.8], long: 1.35, reach: 1.55, round: 3.14 /* (its eyes stand clear of its head: from beyond, the bare backs of the balls were seen) */, thick: 0.06 });
        M.tongue(t, horn, { of, from: 440, to: 226, r: 30, color: () => [0.5, 0.16, 0.14] });
    },
};
export const make = (cell = 0.0125, real = false) => ({ ...CROON_MOUTH.hang({ frame: CROON, ...skinned(CROON, croonParts(), { ...croonOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: CROON_MOUTH, mid: 0, tips: {}, look: [0.8, 0] });
