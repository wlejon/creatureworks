// The shag: from words alone (wonders.js: shag_s), small, round, hung with hair, its snout too long for it and its ears too big. Its picture from the side is this body.
// Places are pixels of its side picture (draw/shag_s_11.png). Built some four times its size. Its snout is a chain of bones, as an elephant's trunk is; so is each ear.
import { drawn, measured, nail } from "../../bodies/measured.js";
import { skinned, GREY } from "../../bodies/body.js";
const TRUNK = drawn([[372, 372, 62], [400, 352, 78], [436, 345, 92], [480, 352, 105], [540, 366, 121], [600, 376, 138], [660, 382, 152], [720, 385, 159], [800, 389, 157], [860, 389, 150], [910, 392, 128], [950, 396, 92], [990, 400, 48], [1020, 408, 28], [1044, 422, 18], [1066, 440, 7]], 46);
const m = measured({
    K: 0.0029, x0: 690, ground: 590, trunk: TRUNK, wide: [[372, 78], [400, 92], [436, 99], [480, 102], [540, 110], [600, 124], [660, 140], [720, 148], [800, 150], [860, 144], [910, 120], [950, 86], [990, 46], [1020, 28], [1044, 18], [1066, 7]],
    spine: { pelvis: [900, 372], loin: [780, 366], chest: [650, 366], neck0: [560, 362], neck1: [490, 356], head: [425, 352], tail: [1010, 396], tail1: [1042, 414] },
    legs: {
        fore: { joints: [[682, 408], [694, 478], [682, 540], [678, 568], [636, 590]], out: [84, 96, 98, 98, 99], flat: [0.85, 1, 1.05, 1.1], rows: drawn([[682, 408, 62], [686, 450, 56], [686, 490, 47], [683, 530, 38], [680, 560, 36]], 10) },
        hind: { joints: [[926, 404], [900, 474], [934, 540], [928, 568], [884, 590]], out: [78, 98, 100, 100, 101], flat: [0.85, 1, 1.05, 1.1], rows: drawn([[926, 404, 74], [924, 450, 64], [926, 496, 50], [931, 534, 39], [929, 560, 37]], 10) },
    },
    more: [['trunk0', [346, 396], 0, 'head'], ['trunk1', [326, 436], 0, 'trunk0'], ['trunk2', [319, 474], 0, 'trunk1'], ['trunk3', [319, 506], 0, 'trunk2'], ['ear+', [484, 292], 88, 'head'], ['ear-', [484, 292], -88, 'head'], ['lobe+', [524, 344], 116, 'ear+'], ['lobe-', [524, 344], -116, 'ear-'], ['flap+', [522, 410], 124, 'lobe+'], ['flap-', [522, 410], -124, 'lobe-'], ['jaw', [402, 440], 0, 'head']],
});
const { at, piece, pair, K } = m, FEET = { fore: 672, hind: 922 }, TOES = [[-0.72, 0.94], [0, 1.06], [0.72, 0.94]] /* (well apart, or they are one lump under its hair) */;
export const SHAG = m.frame;
const toe = (leg, [a, long], u, h) => at([FEET[leg.fore ? 'fore' : 'hind'] - u * long * Math.cos(a), h], leg.side * (leg.fore ? 98 : 100) + leg.side * u * long * Math.sin(a));
const ENDS = [[0, 1], [0, -1], [1, 1], [1, -1]].flatMap(([fore, side]) => TOES.map((t) => [toe({ fore, side }, t, 28, 574), toe({ fore, side }, t, 38, 575)]));
/** How far a place is from the nearest of its toes' ends, in how thick they are. */
export const toward = (p) => Math.min(...ENDS.map(([a, b]) => { const d = b.map((v, k) => v - a[k]), w = p.map((v, k) => v - a[k]), u = Math.max(0, Math.min(1, (w[0] * d[0] + w[1] * d[1] + w[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2))); return Math.hypot(...w.map((v, k) => v - u * d[k])); })) / (14.5 * K);
/** Its snout, from between its eyes to its tip: [x, y, half thickness]. */
const SNOUT = drawn([[372, 372, 62], [352, 398, 56], [336, 426, 49], [326, 456, 44], [320, 482, 40], [318, 506, 33]], 14);
/** An ear: [x, y, out, half as broad, half as thick]. */
const EAR = drawn([[478, 288, 82, 17, 15], [506, 300, 104, 25, 15], [528, 336, 118, 33, 15], [530, 378, 124, 38, 15], [520, 418, 126, 39, 15], [502, 450, 124, 33, 14.5], [484, 472, 121, 20, 12]], 16);
const FLESH = (() => {
    const bones = [['trunk3', 498], ['trunk2', 470], ['trunk1', 432], ['trunk0', 394]], on = (y) => (bones.find(([, v]) => y >= v) ?? ['head'])[0];
    for (let i = 0; i + 1 < SNOUT.length; i++) { const [a, b] = [SNOUT[i], SNOUT[i + 1]]; piece(on((a[1] + b[1]) / 2), a, b, a[2], b[2], undefined, { flat: 1.26 + 0.034 * i, flatb: 1.26 + 0.034 * (i + 1), melt: 0.03, run: 12 }); }
    // Its cheeks, the pout of its mouth behind its snout, its chin.
    pair('head', [400, 388], [420, 420], 40, 32, [34, 40], { melt: 0.04 }); piece('jaw', [402, 440], [376, 462], 34, 21, undefined, { flat: 1.2, melt: 0.025 }); piece('jaw', [376, 462], [364, 468], 16, 13, undefined, { flat: 1.5, melt: 0.012 }); piece('jaw', [368, 478], [374, 480], 11, 10, undefined, { flat: 1.4, melt: 0.008 });
    // Its brow, over its eyes.
    pair('head', [370, 324], [396, 310], 20, 24, [60, 66], { melt: 0.035 });
    for (let i = 0; i + 1 < EAR.length; i++) { const [a, b] = [EAR[i], EAR[i + 1]], y = (a[1] + b[1]) / 2, x = y > 404 ? 'flap' : y > 340 ? 'lobe' : 'ear'; for (const s of [1, -1]) m.add(`${x}${s > 0 ? '+' : '-'}`, at(a, a[2] * s), at(b, b[2] * s), a[3], b[3], { flat: a[4] / a[3], flatb: b[4] / b[3], melt: i < 2 ? 0.02 : 0.006, run: 20 + s }); }
    pair('chest', [650, 420], [690, 440], 70, 64, [56, 70], { melt: 0.05 }); pair('pelvis', [900, 400], [930, 440], 74, 66, [58, 70], { melt: 0.05 });
    for (const [n, leg] of SHAG.legs.entries()) { const x = FEET[leg.fore ? 'fore' : 'hind'], s = leg.side * (leg.fore ? 98 : 100); piece(`leg${n}.3`, [x + 14, 566], [x - 12, 570], 26, 22, [s, s], { flat: 1.5, melt: 0.02 }); for (const t of TOES) m.add(`leg${n}.3`, toe(leg, t, 18, 572), toe(leg, t, 38, 575), 17, 14.5, { melt: 0.006 }); }
    return m.parts;
})();
export const shagParts = () => FLESH;
export const SHAG_EYE = { at: at([366, 356], 73), r: 24 * K };
export const shagOpts = {
    melt: 0.016, share: 0.06,
    more: (t) => { for (const s of [-1, 1]) t.ball([SHAG_EYE.at[0] * s, SHAG_EYE.at[1], SHAG_EYE.at[2]], [SHAG_EYE.r * 0.85, SHAG_EYE.r, SHAG_EYE.r * 0.95], [0, 0, 0]);
        for (const [n, leg] of SHAG.legs.entries()) for (const q of TOES) nail(t, toe(leg, q, 27, 573), toe(leg, q, 38, 574.5), 14.9 * K, { bone: SHAG.of[`leg${n}.3`], color: (u) => [0.20, 0.125, 0.090].map((v) => v * (0.75 + 0.55 * u)), wide: 0.80, thick: 0.09, over: 0.0, down: 1.62 }); }, // (broad, and down the front of the toe, as an elephant's)
};
export const make = (cell = 0.0125, real = false) => ({ frame: SHAG, ...skinned(SHAG, shagParts(), { ...shagOpts, cell, coat: () => [...GREY, 0], clay: real ? undefined : GREY }), mid: 0, tips: {}, look: [0.6, 0] });
