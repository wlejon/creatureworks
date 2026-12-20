// The drifter: from words alone (wonders.js: sky_a), an enormous gentle thing with no legs that swims in the air. Its pictures from the side and above are this body.
// Its two pairs of fins are its frame's legs, held out to its sides (its fores the long ones): what carries, shades and shows a leg does so for them.
// Places are pixels of its side picture (draw/sky_grey_side.png). Built a thirtieth of its size.
import { drawn, horn, measured } from "./measured.js";
import { mouth } from "./jaw.js";
const TRUNK = drawn([[94, 374, 17], [110, 372, 33], [134, 370, 43], [200, 366, 54], [280, 365, 61], [360, 367, 71], [450, 371, 76], [560, 375, 75], [680, 378, 66], [800, 382, 55], [900, 386, 45], [1000, 392, 34], [1080, 398, 24], [1130, 403, 18], [1180, 405, 11]], 56);
const m = measured({
    K: 0.0026, x0: 560, ground: 720, trunk: TRUNK, wide: [[94, 22], [110, 40], [134, 55], [187, 76], [279, 94], [370, 106], [462, 112], [645, 106], [828, 84], [1011, 56], [1084, 46], [1130, 40], [1180, 22]],
    spine: { pelvis: [640, 377], loin: [540, 374], chest: [440, 370], neck0: [345, 367], neck1: [285, 365], neck2: [232, 366], head: [190, 367], tail: [735, 380], tail1: [825, 383], tail2: [905, 386], tail3: [985, 391], tail4: [1055, 396], tail5: [1120, 402] },
    legs: {
        fore: { joints: [[392, 388], [404, 392], [428, 398], [474, 404], [548, 412]], out: [84, 205, 340, 470, 600], rows: [] },
        hind: { joints: [[858, 396], [872, 399], [896, 402], [928, 405], [968, 409]], out: [62, 112, 166, 218, 268], rows: [] },
    },
    more: [['ear+', [150, 408], 34, 'head'], ['ear-', [150, 408], -34, 'head'], ['jaw', [232, 392], 0, 'head'], ['fluke+', [1150, 404], 34, 'tail5'], ['fluke-', [1150, 404], -34, 'tail5']],
});
export const DRIFTER_MOUTH = mouth({ at: m.at, K: m.K, line: [[78, 387], [100, 388.5], [130, 390], [165, 391.5], [196, 389], [214, 383]], hinge: [232, 390], wide: 92, gap: 2.6 });
const { at, pair, K } = m;
export const DRIFTER = m.frame;
/** A fin: down its middle, [x, y, out, half its breadth, half its thickness]. */
const FORE = drawn([[400, 386, 66, 52, 22], [404, 390, 130, 54, 19], [412, 393, 205, 52, 15.5], [428, 398, 300, 46, 12.5], [452, 402, 395, 38, 10], [484, 406, 485, 28, 8], [522, 410, 560, 17, 6], [556, 413, 606, 7, 3.6]], 22);
const HIND = drawn([[862, 394, 48, 30, 13], [872, 398, 100, 32, 10.5], [890, 401, 155, 27, 8.5], [916, 404, 205, 19, 6.5], [946, 407, 245, 11, 4.8], [972, 409, 270, 5, 3]], 12);
const FLUKE = drawn([[1122, 403, 12, 26, 15], [1146, 404, 48, 40, 11.5], [1178, 405, 100, 42, 9], [1216, 405, 156, 34, 7], [1254, 404, 206, 22, 5.2], [1290, 402, 246, 9, 3.2]], 12);
const FLESH = (() => {
    const fin = (row, bone, run, melt) => { for (let i = 0; i + 1 < row.length; i++) { const [a, b] = [row[i], row[i + 1]]; for (const s of [1, -1]) { m.add(bone((a[2] + b[2]) / 2, s), at(a, a[2] * s), at(b, b[2] * s), a[4], b[4], { flat: a[3] / a[4], flatb: b[3] / b[4], melt: i < 3 ? melt : 0.008, run: run + (s > 0 ? 0 : 1) }); } } };
    const along = (out) => (o, s) => { const n = DRIFTER.legs.findIndex((l) => l.side === s && l.fore === out.fore); let k = 0; while (k < 3 && o > out.at[k + 1]) k++; return `leg${n}.${k}`; };
    fin(FORE, along({ fore: true, at: [84, 205, 340, 470] }), 20, 0.05); fin(HIND, along({ fore: false, at: [62, 112, 166, 218] }), 22, 0.03); fin(FLUKE, (o, s) => (o < 40 ? 'tail5' : s > 0 ? 'fluke+' : 'fluke-'), 24, 0.03);
    // The muscle that works each great fin, and its brow.
    pair('chest', [380, 372], [450, 378], 42, 34, [64, 66], { melt: 0.06 }); pair('head', [150, 352], [196, 350], 15, 17, [48, 60], { melt: 0.035 });
    m.parts.push(...DRIFTER_MOUTH.cuts);
    return m.parts;
})();
export const drifterParts = () => FLESH;
/** Its eyes, three to a side: the middle one, that sees and shows what it feels, and a small one before and behind it. */
export const DRIFTER_EYE = { at: at([160, 366], 62), r: 12.5 * K };
const BEADS = [[[124, 364], 44, 6], [[200, 356], 72, 6.5]];
/** The feelers of its chin: [its root .. its tip] (x, y, how far out), and how thick. */
const FEELERS = [[[[138, 410, 30], [146, 446, 42], [176, 486, 52], [232, 516, 58], [300, 530, 58]], 4.4], [[[160, 414, 44], [172, 440, 58], [204, 466, 70], [250, 482, 78]], 3.6], [[[120, 408, 18], [122, 434, 24], [140, 462, 30], [176, 486, 32]], 3.2]];
export const drifterOpts = {
    melt: 0.014, share: 0.07,
    more: (t) => {
        const { of } = DRIFTER, E = DRIFTER_EYE;
        for (const s of [-1, 1]) { t.ball([E.at[0] * s, E.at[1], E.at[2]], [E.r * 0.85, E.r, E.r], [0, 0, 0]); for (const [p, out, r] of BEADS) t.ball(at(p, out * s), [r * K * 0.8, r * K, r * K], [0, 0, 0]); }
        DRIFTER_MOUTH.tongue(t, horn, { of, from: 206, to: 112, r: 9, color: () => [0.36, 0.1, 0.12] });
        for (const s of [1, -1]) for (const [line, r] of FEELERS) horn(t, line.map(([x, y, out]) => at([x, y], out * s)), r * K, { bone: of[s > 0 ? 'ear+' : 'ear-'], color: (u) => [0.06 + 0.5 * u * u, 0.085 + 0.42 * u * u, 0.12 + 0.3 * u * u], sharp: 0.55, U: 24, V: 8 });
    },
};
