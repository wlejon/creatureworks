// The twain: from words alone (wonders.js: twin_front, twin_side), a stout old beast of the marshes with two heads that do not agree. This is all of it but those: they are scold.js, worn twice.
// Places are pixels of its side picture (draw/twin_side.png). Built about as big as a small pony, its heads as high as a man's.
import { drawn, horn, measured } from "../../bodies/measured.js";
import { skinned, GREY } from "../../bodies/body.js";
const TRUNK = drawn([[262, 625, 60], [285, 628, 120], [320, 630, 168], [370, 634, 200], [430, 648, 213], [510, 664, 213], [590, 674, 206], [660, 680, 194], [715, 688, 166], [758, 690, 116], [784, 686, 52]], 34);
const m = measured({
    K: 0.00185, x0: 520, ground: 985, trunk: TRUNK, wide: [[262, 70], [285, 130], [320, 172], [370, 196], [430, 206], [510, 212], [590, 214], [660, 202], [715, 170], [758, 118], [784, 54]],
    spine: { pelvis: [690, 640], loin: [560, 620], chest: [420, 610], neck0: [340, 560], head: [300, 540], tail: [762, 585], tail1: [788, 622] },
    legs: {
        fore: { joints: [[404, 680], [430, 786], [414, 890], [410, 942], [352, 985]], out: [118, 136, 140, 140, 141], flat: [0.9, 1, 1.05, 1.1], rows: drawn([[404, 680, 84], [420, 760, 70], [420, 820, 58], [414, 890, 48], [412, 936, 48]], 12) },
        hind: { joints: [[668, 690], [632, 792], [684, 888], [676, 942], [616, 985]], out: [112, 132, 136, 136, 137], flat: [0.9, 1, 1.05, 1.1], rows: drawn([[668, 690, 92], [652, 766, 76], [668, 830, 60], [680, 888, 50], [678, 936, 49]], 12) },
    },
});
const { at, piece, pair, K } = m, FEET = { fore: 400, hind: 664 }, TOES = [[-0.52, 0.96], [0, 1.08], [0.52, 0.96]];
export const TWAIN = m.frame;
/** Where each neck is seated, as it is made, and the way it sets out: [x, y, z] m, +1 its left. */
export const SEATS = [1, -1].map((s) => ({ at: at([352, 515], 96 * s), way: [0.34 * s, 0.8, 0.5] }));
const toe = (leg, [a, long], u, h) => at([FEET[leg.fore ? 'fore' : 'hind'] - u * long * Math.cos(a), h], leg.side * (leg.fore ? 140 : 136) + leg.side * u * long * Math.sin(a));
const FLESH = (() => {
    // The two mounds its necks stand up out of; its breast, its haunches.
    pair('chest', [384, 560], [348, 506], 118, 84, [86, 98], { melt: 0.06 }); pair('chest', [390, 650], [430, 700], 100, 92, [96, 112], { melt: 0.06 }); pair('pelvis', [660, 650], [690, 710], 112, 100, [90, 104], { melt: 0.06 });
    piece('tail', [752, 570], [778, 596], 24, 20, undefined, { melt: 0.03 }); piece('tail1', [778, 596], [800, 636], 20, 9, undefined, { melt: 0.02 });
    for (const [n, leg] of TWAIN.legs.entries()) { const x = FEET[leg.fore ? 'fore' : 'hind'], s = leg.side * (leg.fore ? 140 : 136); piece(`leg${n}.3`, [x + 16, 948], [x - 14, 956], 36, 30, [s, s], { flat: 1.45, melt: 0.02 }); for (const t of TOES) m.add(`leg${n}.3`, toe(leg, t, 22, 960), toe(leg, t, 52, 966), 23, 18, { melt: 0.006 }); }
    return m.parts;
})();
export const twainParts = () => FLESH;
export const twainOpts = {
    melt: 0.02, share: 0.08,
    more: (t) => { for (const [n, leg] of TWAIN.legs.entries()) for (const d of TOES) horn(t, [toe(leg, d, 56, 960), toe(leg, d, 72, 962), toe(leg, d, 84, 974)], 15 * K, { bone: TWAIN.of[`leg${n}.3`], color: (u) => [0.1 + 0.12 * u, 0.085 + 0.09 * u, 0.07 + 0.06 * u], flat: 1.25, sharp: 0.35 }); },
};
export const make = (cell= 0.0125, real = false) => ({ frame: TWAIN, ...skinned(TWAIN, twainParts(), { ...twainOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }), mid: 0, tips: {}, look: [0.6, 0] });
