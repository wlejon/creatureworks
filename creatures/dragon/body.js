// The great dragon: from words alone (wonders.js: great_a). Its picture from the side and from above, measured (maps/great_{side,above}_read.json), is this body.
// Places are pixels of its side picture. Its wings are made apart (wing.js), their lengths from the same two pictures.
import { drawn, evened, horn, measured, read } from "../../bodies/measured.js";
import { mouth } from "../../bodies/jaw.js";
import { skinned, GREY } from "../../bodies/body.js";
const S = read('great_side'), A = read('great_above').spine, UP = 1.59;   // (its picture from above is that much smaller)
/** How wide it is, from above; across its wings and its thighs, where that cannot be seen, by eye. */
const WIDE = [[137, 8], [152, 16], [197, 26], [222, 30], [253, 30], [300, 30], [330, 35], [370, 46], [400, 55], [440, 61], [480, 63], [520, 63], [560, 60], [600, 58], [640, 56], [690, 47], ...A.filter(([, y]) => y >= 440).map(([, y, r]) => [137 + (y - 57) * UP, r * UP])];
const NECK = evened(S.neck, 2).reverse(), TAIL = evened(S.tail, 2).map(([x, y, r]) => [x, y, Math.max(1.5, r)]);
const TRUNK = [...NECK, ...drawn([[365, 466, 46], [400, 478, 57], [445, 487, 61], [500, 491, 58], [555, 491, 52], [605, 486, 49], [650, 483, 46]], 14), ...TAIL];
const m = measured({
    K: 0.0045, x0: 540, ground: 703, wide: WIDE, trunk: TRUNK,
    spine: { pelvis: [640, 480], loin: [560, 488], chest: [470, 488], neck0: [368, 468], neck1: [336, 424], neck2: [320, 366], neck3: [294, 320], head: [240, 290], tail: [700, 490], tail1: [790, 511], tail2: [880, 538], tail3: [970, 566], tail4: [1050, 603], tail5: [1130, 649] },
    legs: {
        fore: { joints: [[408, 488], [446, 568], [415, 655], [405, 688], [380, 703]], out: [58, 70, 74, 76, 78], rows: [[408, 488, 36], ...evened(S.fore, 1, 1)], flat: [0.8, 0.8, 0.9, 1.2] },
        hind: { joints: [[640, 480], [656, 562], [760, 606], [746, 686], [712, 703]], out: [42, 70, 72, 74, 76], rows: [[640, 480, 50], ...evened(S.hind, 1, 1)], flat: [0.72, 0.75, 0.85, 1.15] },
    },
    more: [['ear+', [236, 270], 12, 'head'], ['ear-', [236, 270], -12, 'head'], ['jaw', [230, 299], 0, 'head']],
});
export const DRAGON_MOUTH = mouth({ at: m.at, K: m.K, line: [[134, 305], [152, 304.5], [180, 303.5], [200, 301], [214, 297]], hinge: [230, 299], wide: 34, gap: 2.1, meets: true, lips: [[138, 0.1], [141, 3.5], [146, 7.5], [154, 10], [170, 12.5], [186, 16], [202, 21], [218, 25]] });
const { at, piece, pair, K } = m;
export const DRAGON = m.frame;
const FLESH = (() => {
    // Its head: a long wedge, its brow a hard ridge, its jaw heavy at its hinge.
    piece('head', [246, 290], [212, 284], 25, 22, undefined, { flat: 1.05, melt: 0.016 }); piece('head', [212, 284], [176, 291], 19, 12.5, undefined, { flat: 1.15, melt: 0.012 }); piece('head', [176, 291], [149, 298], 12.5, 9.5, undefined, { flat: 1.2, melt: 0.012 });
    piece('jaw', [222, 305], [180, 311], 12, 8, undefined, { flat: 1.7, melt: 0.012 }); piece('jaw', [180, 311], [152, 312.5], 8, 6.2, undefined, { flat: 1.7, melt: 0.006 });
    pair('head', [228, 300], [206, 303], 14, 10, [16, 17], { melt: 0.016 }); pair('head', [222, 268], [203, 273.5], 6.5, 6, [15, 18], { melt: 0.008, run: 31 }); pair('head', [203, 273.5], [184, 281.5], 6, 3, [18, 12], { melt: 0.008, run: 31 }); pair('head', [209, 290], [190, 289.5], 3.4, 2.6, [17, 14.5], { melt: 0.006 }); pair('head', [184, 284], [157, 290.5], 3, 2.6, [5, 5], { melt: 0.01 }); pair('head', [213, 291], [184, 297], 6, 4, [20, 13], { melt: 0.012 });
    pair('head', [150.5, 290.5], [160, 288.5], 4.6, 3, [6.5, 8.5], { melt: 0.006 }); pair('head', [236, 274], [245, 266], 11, 8, [12, 15], { melt: 0.012 });
    // What lifts its wings and what drives its legs.
    pair('chest', [430, 452], [480, 448], 33, 26, [34, 30], { flat: 0.8, melt: 0.04 }); pair('chest', [396, 500], [424, 470], 34, 34, [44, 44], { flat: 0.8, melt: 0.03 }); pair('chest', [404, 494], [416, 522], 33, 26, [58, 64], { flat: 0.8, melt: 0.02 });
    pair('pelvis', [618, 472], [652, 490], 46, 46, [30, 44], { flat: 0.75, melt: 0.04 }); piece('chest', [392, 520], [450, 530], 20, 22, undefined, { flat: 1.1, melt: 0.04 });
    for (const [n, leg] of DRAGON.legs.entries()) {
        const [x, y] = leg.fore ? [402, 690] : [742, 688], out = leg.fore ? 76 : 74, s = leg.side, big = leg.fore ? 1 : 1.08;
        for (const d of [-1.5, -0.5, 0.5, 1.5]) { const a = 0.3 * d, r = big * (1 - 0.06 * Math.abs(d)), to = (u, h) => at([x - u * r * Math.cos(a), h], out * s + 4 * d + u * r * Math.sin(a)); m.add(`leg${n}.3`, to(0, y), to(17, y + 1), 8.5, 6.5, { melt: 0.01 }); m.add(`leg${n}.3`, to(17, y + 1), to(28, y + 8), 6.5, 5, { melt: 0.005 }); }
    }
    m.parts.push(...DRAGON_MOUTH.cuts);
    return m.parts;
})();
export const dragonParts = () => FLESH;
/** Spikes down its back, [where along it (x, y), how long]: those of its picture, and between its wings the same again. */
const SPIKES = [[262, 276, 12], [284, 288, 20], [303, 303, 22], [318, 322, 23], [328, 343, 22], [336, 364, 22], [345, 384, 22], [355, 402, 20], [368, 417, 19], [390, 424, 19], [415, 428, 19], [442, 428, 18], [470, 431, 18], [498, 433, 18], [526, 435, 18], [555, 438, 18], [583, 438, 18], [612, 437, 18], [640, 438, 18], [668, 444, 20], [696, 450, 22], [730, 458, 27], [762, 467, 26], [794, 478, 30], [826, 494, 22], [860, 507, 27], [893, 518, 21], [926, 531, 21], [956, 543, 17], [982, 552, 16], [1008, 561, 18], [1034, 575, 13], [1062, 595, 12], [1088, 615, 9]];
export const DRAGON_EYE = { at: at([198, 283], 15.5), r: 5.5 * K };
const BONE = (u) => [0.05 + 0.3 * u, 0.042 + 0.25 * u, 0.035 + 0.17 * u], TOOTH = (u) => [0.36 + 0.3 * u, 0.28 + 0.3 * u, 0.16 + 0.28 * u], CLAW = (u) => [0.02 + 0.16 * u * u, 0.017 + 0.13 * u * u, 0.015 + 0.1 * u * u];
export const dragonOpts = {
    melt: 0.014, share: 0.05,
    more: (t) => {
        const { of, legs } = DRAGON, both = (line, r, o) => { for (const s of [1, -1]) horn(t, line.map(([x, y, out]) => at([x, y], out * s)), r * K, { color: BONE, ...o, bone: of[o.bone ?? 'head'] }); };
        for (const s of [-1, 1]) t.ball([DRAGON_EYE.at[0] * s, DRAGON_EYE.at[1], DRAGON_EYE.at[2]], [DRAGON_EYE.r, DRAGON_EYE.r, DRAGON_EYE.r], [0, 0, 0]);
        // Its teeth: a pair of fangs near its nose, then a saw of smaller ones; those below stand between.
        DRAGON_MOUTH.teeth(t, horn, { of, color: TOOTH, r: 1.35, /* (over its lips, as a crocodile's) */ root: 3.5, row: [[144, 6.9, 4], [149, 9.1, 8], [155.5, 10.1, 4.5], [160.5, 10.8, 5], [166, 11.6, 5.5], [172, 12.6, 5.5], [178, 14.1, 5], [184, 15.7, 4.5], [190, 17.6, 4], [196, 19.6, 3.5]], below: [[146.6, 8.2, 4.5], [152.2, 9.9, 7], [158, 10.5, 4], [163.5, 11.2, 4], [169, 12.1, 4], [175, 13.3, 4], [181, 14.8, 3.5], [187, 16.5, 3]] });
        DRAGON_MOUTH.tongue(t, horn, { of, from: 208, to: 157, r: 3.2 });
        // Its crown: two great horns swept back, and three lesser behind each; a spike at its jaw, its beard, its chin.
        both([[236, 274, 13], [254, 254, 20], [275, 236, 25], [298, 216, 27]], 9, { rings: 0.05 }); both([[242, 280, 18], [258, 270, 25], [280, 262, 30]], 6.5, {}); both([[240, 290, 22], [256, 287, 31], [274, 288, 37]], 5.5, {}); both([[230, 303, 22], [242, 308, 30], [256, 316, 35]], 5, {});
        both([[204, 310, 8], [209, 322, 10], [219, 338, 10]], 5, {}); horn(t, [[168, 313], [161, 320], [158, 330]].map((p) => at(p)), 4.5 * K, { bone: of.head, color: BONE }); both([[206, 272, 13], [214, 265, 17], [224, 260, 20]], 4, {});
        for (const [x, y, long] of SPIKES) {
            const i = m.near([x, y]), [a, b] = [TRUNK[Math.max(0, i - 1)], TRUNK[Math.min(TRUNK.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), back = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], up = [back[1], -back[0]], [, , r] = TRUNK[i], c = TRUNK[i];
            const go = (u, v) => at([c[0] + up[0] * (r - 5 + u) + back[0] * v, c[1] + up[1] * (r - 5 + u) + back[1] * v]);
            horn(t, [go(0, -2), go(long * 0.55, 3), go(long + 5, 13)], 3.1 * K * (long / 20) ** 0.5, { bone: of[m.boneAt(i)], color: BONE, flat: 2.8, across: [0, -back[1], -back[0]], sharp: 0.75 });
        }
        for (const [n, leg] of legs.entries()) {
            const fore = leg.fore, [x, y] = fore ? [402, 690] : [742, 688], out = fore ? 76 : 74, s = leg.side, big = fore ? 1 : 1.08;
            for (const d of [-1.5, -0.5, 0.5, 1.5]) { const a = 0.3 * d, r = big * (1 - 0.06 * Math.abs(d)), to = (u, h) => at([x - u * r * Math.cos(a), h], out * s + 4 * d + u * r * Math.sin(a)); horn(t, [to(27, y + 5), to(36, y + 5), to(45, y + 14)], 3.6 * K, { bone: leg.bone + 3, color: CLAW }); }
            const spur = fore ? [[[452, 566], [464, 558], [476, 541], 6, 1], [[430, 612], [443, 607], [458, 602], 4, 1], [[424, 634], [434, 632], [446, 630], 3, 1]] : [[[768, 598], [776, 590], [780, 573], 7, 1], [[716, 572], [730, 566], [740, 568], 4, 1], [[752, 664], [762, 668], [770, 676], 3, 2]];
            for (const [p, q, e, r, k] of spur) horn(t, [p, q, e].map((v) => at(v, (k === 2 ? 73 : 71) * s)), r * K, { bone: leg.bone + k, color: BONE, flat: 0.7 });
        }
    },
};
export const make = (cell = 0.0125, real = false) => ({ ...DRAGON_MOUTH.hang({ frame: DRAGON, ...skinned(DRAGON, dragonParts(), { ...dragonOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }) }), mouth: DRAGON_MOUTH, mid: -0.65, tips: {}, look: [1.0, -0.65] });
