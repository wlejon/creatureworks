// The giant: from words alone (wonders.js: giant_a), as if grown out of a hillside: stands up on two feet, has hands, a great nose, a belly, hardly a neck. Built some 2.3 m tall; it is ten times that.
// Places are pixels of its side picture (draw/giant_side.png, seen 928 wide); how far out things are is from its front (draw/giant_a_3.png, 0.906 of it).
import { drawn, horn, measured } from "./measured.js";
import { mouth } from "./jaw.js";
import { fern, mushroom } from "./moss.js";
// (Its arms are held further out than they hang, clear of its thighs: what touches as it is made is one skin.)
const away = (y, out) => { const t = Math.max(0, Math.min(1, (y - 380) / 300)); return out + 52 * t * t * (3 - 2 * t); };
const SIDES = [1, -1], both = (name, p, out, from) => SIDES.map((s) => [`${name}${s > 0 ? '+' : '-'}`, p, away(p[1], out) * s, /^(chest|head)$/.test(from) ? from : `${from}${s > 0 ? '+' : '-'}`]);
const LEG = { joints: [[525, 640], [498, 778], [530, 962], [425, 1014], [350, 1034]], out: [98, 130, 120, 138, 148] };
const m = measured({
    K: 0.00235, x0: 525, ground: 1046, trunk: [], wide: [], spine: { pelvis: [525, 640], loin: [532, 540], chest: [532, 400], neck0: [512, 245], head: [450, 195] },
    legs: { hind: { ...LEG, flat: [0.86, 0.82, 0.86, 1], rows: drawn([[522, 640, 96], [506, 700, 92], [498, 775, 88], [510, 850, 80], [521, 915, 67], [530, 966, 60]], 14) } },
    more: [['jaw', [402, 214], 0, 'head'], ['nose', [352, 152], 0, 'head'], ['nose1', [330, 188], 0, 'nose'], ['ear+', [436, 140], 72, 'head'], ['ear-', [436, 140], -72, 'head'], ['belly', [480, 540], 0, 'loin'], ['gum', [336, 240], 0, 'head'], ['gumj', [336, 246], 0, 'jaw'],
        ...both('arm', [538, 250], 176, 'chest'), ...both('fore', [564, 466], 244, 'arm'), ...both('hand', [532, 664], 300, 'fore'),
        ...both('a', [474, 784], 334, 'hand'), ...both('b', [518, 790], 338, 'hand'), ...both('c', [558, 780], 332, 'hand'), ...both('a1', [468, 838], 320, 'a'), ...both('b1', [518, 842], 324, 'b'), ...both('c1', [562, 820], 320, 'c'), ...both('thumb', [486, 712], 284, 'hand'), ...both('thumb1', [452, 764], 262, 'thumb')],
});
const { at, piece, pair, K } = m;
export const GIANT = m.frame;
export const GIANT_MOUTH = mouth({ at, K, line: [[296, 256], [312, 251], [328, 242], [342, 229], [352, 216]], hinge: [402, 214], wide: 60, gap: 1.8 });
/** Its trunk, from its shoulders down: [y, x of its middle, half its depth, half its width]. */
const TRUNK = drawn([[186, 500, 66, 92], [235, 520, 104, 150], [300, 520, 130, 172], [380, 508, 144, 178], [460, 500, 152, 180], [530, 506, 150, 184], [600, 510, 138, 182], [660, 512, 108, 160], [705, 514, 72, 112]], 26);
const ARM = { rows: drawn([[238, 534, 84, 72, 182], [300, 540, 82, 66, 196], [370, 552, 72, 56, 216], [440, 561, 66, 55, 236], [500, 560, 70, 62, 252], [560, 551, 66, 60, 270], [620, 538, 55, 52, 290], [668, 530, 50, 46, 302]], 22) };
const FLESH = (() => {
    const on = (y) => (y > 610 ? 'pelvis' : y > 470 ? 'loin' : y > 222 ? 'chest' : 'neck0');
    for (let i = 0; i + 1 < TRUNK.length; i++) { const [a, b] = [TRUNK[i], TRUNK[i + 1]]; piece(on((a[0] + b[0]) / 2), [a[1], a[0]], [b[1], b[0]], a[2], b[2], undefined, { flat: a[3] / a[2], flatb: b[3] / b[2], melt: 0.03, run: 1 }); }
    // Its belly, that goes on when it has stopped; its breast; its shoulder blades; its seat.
    piece('belly', [452, 470], [440, 560], 124, 148, undefined, { flat: 1.16, flatb: 1.14, melt: 0.06, run: 2 }); piece('belly', [440, 560], [468, 630], 148, 112, undefined, { flat: 1.14, flatb: 1.2, melt: 0.06, run: 2 });
    pair('chest', [430, 345], [440, 300], 66, 70, [72, 84], { flat: 1.2, melt: 0.05 }); pair('chest', [590, 280], [596, 380], 52, 50, [84, 78], { melt: 0.06 }); pair('pelvis', [590, 610], [576, 665], 66, 62, [66, 72], { melt: 0.05 });
    // Its neck and its head: a round skull, a long face, heavy jaws.
    piece('neck0', [512, 225], [450, 196], 92, 78, undefined, { flat: 1.15, flatb: 1.05, melt: 0.05 });
    piece('head', [430, 142], [418, 150], 70, 72, undefined, { flat: 1.0, melt: 0.03 }); piece('head', [418, 160], [388, 208], 70, 54, undefined, { flat: 1.06, flatb: 1.3, melt: 0.04 }); piece('head', [386, 222], [352, 238], 50, 36, undefined, { flat: 1.45, flatb: 1.5, melt: 0.03 }); piece('head', [400, 236], [366, 250], 42, 32, undefined, { flat: 1.6, flatb: 1.55, melt: 0.03 });
    pair('head', [372, 108], [380, 112], 15, 14, [14, 52], { melt: 0.022 }); pair('head', [372, 176], [388, 196], 26, 32, [44, 54], { melt: 0.03 });   // its brow, its cheeks
    piece('head', [372, 122], [352, 152], 20, 25, undefined, { flat: 0.95, melt: 0.022, run: 4 }); piece('nose', [352, 152], [334, 182], 25, 33, undefined, { flat: 0.98, flatb: 1.08, melt: 0.018, run: 4 }); piece('nose1', [334, 182], [322, 206], 33, 30, undefined, { flat: 1.08, flatb: 1.16, melt: 0.012, run: 4 });
    pair('nose1', [326, 206], [332, 210], 16, 15, [24, 27], { melt: 0.01 });                                   // its nostrils' wings
    m.parts.push(...GIANT_MOUTH.cuts);
    for (const s of SIDES) { const g = s > 0 ? '+' : '-'; for (const [a, b, r, q, o, p] of [[[440, 120], [430, 112], 10, 10, 76, 92], [[430, 112], [424, 134], 10, 9, 92, 98], [[424, 134], [432, 160], 9, 11, 98, 88], [[432, 160], [442, 162], 11, 9, 88, 74], [[440, 138], [430, 138], 16, 15, 74, 84]]) piece(`ear${g}`, a, b, r, q, [o * s, p * s], { melt: 0.01, flat: 0.7, flatb: 0.7 }); }
    // Its arms; its hands: a broad palm, three thick fingers and a thumb, each bent a little as a hand at rest is.
    for (const s of SIDES) {
        const g = s > 0 ? '+' : '-', P = (n, p, q, r, e, o, u, also) => piece(`${n}${g}`, p, q, r, e, [away(p[1], o) * s, away(q[1], u) * s], also);
        for (let i = 0; i + 1 < ARM.rows.length; i++) { const [a, b] = [ARM.rows[i], ARM.rows[i + 1]], y = (a[0] + b[0]) / 2; P(y > 466 ? 'fore' : 'arm', [a[1], a[0]], [b[1], b[0]], a[2], b[2], a[4], b[4], { flat: a[3] / a[2], flatb: b[3] / b[2], melt: 0.03, run: s > 0 ? 5 : 6 }); }
        P('hand', [530, 668], [516, 728], 48, 56, 302, 320, { flat: 0.86, flatb: 0.62, melt: 0.02, run: s > 0 ? 7 : 8 }); P('hand', [516, 728], [516, 776], 56, 58, 320, 334, { flat: 0.62, flatb: 0.46, melt: 0.02, run: s > 0 ? 7 : 8 });
        for (const [n, p, q, e, o, u, v, r] of [['a', [474, 784], [468, 838], [470, 884], 334, 320, 292, 24], ['b', [518, 790], [518, 846], [518, 896], 338, 324, 294, 25], ['c', [558, 780], [562, 826], [560, 866], 332, 320, 296, 22]]) { P(n, p, q, r, r * 0.95, o, u, { melt: 0.008, run: 20 + n.charCodeAt(0) + (s > 0 ? 0 : 10) }); P(`${n}1`, q, e, r * 0.95, r * 0.78, u, v, { melt: 0.008, run: 20 + n.charCodeAt(0) + (s > 0 ? 0 : 10) }); }
        P('hand', [512, 700], [488, 716], 36, 33, 300, 284, { melt: 0.02 }); P('thumb', [486, 712], [452, 764], 31, 26, 284, 262, { melt: 0.014, run: s > 0 ? 11 : 12 }); P('thumb1', [452, 764], [440, 814], 26, 21, 262, 256, { melt: 0.01, run: s > 0 ? 11 : 12 });
    }
    // Its feet: a round heel, broad before, four toes.
    for (const [n, leg] of GIANT.legs.entries()) {
        const s = leg.side, P = (b, p, q, r, e, o, u, also) => piece(`leg${n}.${b}`, p, q, r, e, [o * s, u * s], also);
        P(2, [548, 1000], [528, 985], 46, 56, 116, 118, { melt: 0.03 }); P(2, [548, 1004], [470, 1006], 42, 40, 116, 126, { flat: 1.15, flatb: 1.5, melt: 0.03 }); P(2, [520, 970], [452, 1002], 52, 38, 119, 130, { flat: 1.05, flatb: 1.7, melt: 0.03 }); P(2, [470, 1008], [428, 1016], 38, 29, 126, 134, { flat: 1.6, flatb: 2.4, melt: 0.02 });
        for (const [a, x, r] of [[96, 352, 25], [128, 350, 22], [156, 360, 20], [180, 376, 18]]) { P(3, [424, 1046 - r * 1.06], [x + 20, 1046 - r * 1.04], r, r, a + 4, a, { melt: 0.01, run: 60 + a + n }); P(3, [x + 20, 1046 - r * 1.04], [x + 6, 1046 - r * 0.96], r, r * 0.9, a, a - 1, { melt: 0.01, run: 60 + a + n }); }
    }
    return m.parts;
})();
export const giantParts = () => FLESH;
export const GIANT_EYE = { at: at([371, 133], 31), r: 13.5 * K };
const NAIL = [0.16, 0.13, 0.09];
export const giantOpts = {
    melt: 0.016, share: 0.07,
    more: (t) => {
        // Its shoulders' own garden: what has seeded itself where it is green and it never reaches.
        const grown = (f, ...all) => all.forEach(([bone, at, up, also], i) => f(t, { bone: GIANT.of[bone], at, up, seed: i + 1, ...also }));
        grown(fern, ['chest', [0.232, 2.09, -0.04], [0.45, 0.85, -0.3], { long: 0.36, fronds: 9 }], ['chest', [0.13, 2.065, -0.15], [0.1, 0.75, -0.65], { long: 0.27, fronds: 8 }], ['arm+', [0.4, 2.08, -0.03], [0.1, 1, 0], { long: 0.25, fronds: 8 }], ['chest', [-0.2, 2.075, -0.12], [-0.35, 0.8, -0.5], { long: 0.3, fronds: 8 }]);
        grown(mushroom, ...[['arm+', [0.47, 2.07, 0.03], [0.3, 0.95, 0.1], { tall: 0.13, wide: 0.05 }], ['arm+', [0.5, 2.06, -0.02], [0.4, 0.9, 0], { tall: 0.1, wide: 0.035 }], ['arm+', [0.46, 2.075, 0.08], [0.2, 0.9, 0.35], { tall: 0.09, wide: 0.03 }], ['chest', [-0.24, 2.07, -0.1], [-0.4, 0.8, -0.4], { tall: 0.14, wide: 0.055 }], ['chest', [-0.29, 2.04, -0.14], [-0.4, 0.75, -0.5], { tall: 0.11, wide: 0.038 }], ['chest', [-0.25, 2.04, -0.17], [-0.3, 0.7, -0.6], { tall: 0.1, wide: 0.032 }], ['chest', [0.31, 2.03, -0.14], [0.3, 0.7, -0.6], { tall: 0.11, wide: 0.04 }]]);
        const { of } = GIANT, E = GIANT_EYE; for (const s of SIDES) t.ball([E.at[0] * s, E.at[1], E.at[2]], [E.r, E.r, E.r], [0, 0, 0]);
        // Blunt old teeth, far apart, below; two above.
        GIANT_MOUTH.teeth(t, horn, { of, r: 4.2, gums: [of.gum, of.gumj], root: 6, sharp: 0.35, color: () => [0.42, 0.34, 0.2], row: [[331, 9, 9], [335, 24, 8], [342, 37, 7]], below: [[331, 15, 10], [336, 30, 9], [344, 41, 7]] });
        GIANT_MOUTH.tongue(t, horn, { of, from: 372, to: 332, r: 11, color: () => [0.2, 0.045, 0.045] });
        // Nails on its toes, broad and thick as bark. (None on its fingers: pieces of their own there stand off the skin as its muscles swell it.)
        for (const [n, leg] of GIANT.legs.entries()) for (const [a, x, r] of [[96, 352, 25], [128, 350, 22], [156, 360, 20], [180, 376, 18]]) horn(t, [at([x + 26, 1046 - r * 2.0], a * leg.side), at([x + 10, 1046 - r * 1.92], a * leg.side), at([x - 8, 1046 - r * 1.2], (a - 1) * leg.side)], r * 0.62 * K, { bone: of[`leg${n}.3`], color: () => NAIL, flat: 1.15, sharp: 0.14, U: 6, V: 10 });
    },
};
